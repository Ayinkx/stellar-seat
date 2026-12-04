// Regression check: removeTicketCategory must refuse to hard-delete an asset
// that is tokenized or has an auction, since AssetAuction.assetId and
// Bid.assetAuction use the default Restrict delete and would fail with a
// foreign-key error (or orphan on-chain tickets). The procedure is run for real
// against an in-memory fake database. The router is transpiled with the
// repo's TypeScript and its external imports are replaced with stubs, so no
// database or network is needed.
import { test } from "node:test";
import { register } from "node:module";
import assert from "node:assert/strict";
import { fileURLToPath, pathToFileURL } from "node:url";
import { readFileSync } from "node:fs";

// Module hooks: map the app's imports to stubs and transpile .ts on load.
const TS_URL = pathToFileURL(
  fileURLToPath(
    new URL("../node_modules/typescript/lib/typescript.js", import.meta.url),
  ),
).href;
const HOOKS = `
import ts from "${TS_URL}";
import { readFileSync } from "node:fs";
const stubs = {
  "~/server/api/trpc": \`
    const builder = {
      input() { return this; },
      query(fn) { return fn; },
      mutation(fn) { return fn; },
    };
    export const publicProcedure = builder;
    export const protectedProcedure = builder;
    export const createTRPCRouter = (routes) => routes;
  \`,
  "~/env": "export const env = {};",
  "@trpc/server": \`
    export class TRPCError extends Error {
      constructor({ message, code }) { super(message); this.code = code; }
    }
  \`,
  "@prisma/client": \`
    export const Prisma = { TransactionIsolationLevel: { Serializable: "Serializable" } };
  \`,
  "@stellar/stellar-sdk": \`
    export const Asset = {};
    export const Horizon = { Server: class {} };
  \`,
};
export async function resolve(specifier, context, next) {
  if (specifier in stubs) {
    return {
      url: "data:text/javascript," + encodeURIComponent(stubs[specifier]),
      shortCircuit: true,
    };
  }
  if (specifier.startsWith("~/")) {
    const file = new URL("../src/" + specifier.slice(2) + ".ts", import.meta.url);
    return { url: file.href, shortCircuit: true };
  }
  return next(specifier, context);
}
export async function load(url, context, next) {
  if (url.endsWith(".ts")) {
    const source = readFileSync(new URL(url), "utf8");
    const out = ts.transpileModule(source, {
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    });
    return { format: "module", source: out.outputText, shortCircuit: true };
  }
  return next(url, context);
}
`;
register("data:text/javascript," + encodeURIComponent(HOOKS));

const { eventsRouter } = await import(
  new URL("../src/server/api/routers/event.ts", import.meta.url).href
);

// Builds a fake db. `asset` is the row returned by findUniqueOrThrow (or null),
// `auctionCount` is what assetAuction.count reports.
function fakeDb({ asset, auctionCount = 0 }) {
  const calls = { deleted: [], txOptions: undefined };
  const tx = {
    asset: {
      findUniqueOrThrow: async () => asset,
      delete: async ({ where }) => {
        calls.deleted.push(where.id);
        return { ...asset, id: where.id };
      },
    },
    assetAuction: {
      count: async () => auctionCount,
    },
  };
  const db = {
    ...tx,
    $transaction: async (fn, options) => {
      calls.txOptions = options;
      return fn(tx);
    },
  };
  return { db, calls };
}

async function removeCategory(db, publicKey = "GDIST") {
  return eventsRouter.removeTicketCategory({
    ctx: { db },
    input: { publicKey, id: "asset-1" },
  });
}

async function errorOf(promise) {
  try {
    await promise;
  } catch (err) {
    return err;
  }
  return undefined;
}

const base = { id: "asset-1", distributor: "GDIST", address: null };

test("removeTicketCategory rejects tokenized assets with BAD_REQUEST", async () => {
  const { db, calls } = fakeDb({
    asset: { ...base, address: "CTOKEN" },
  });
  const err = await errorOf(removeCategory(db));
  assert.ok(
    err && err.code === "BAD_REQUEST",
    "removeTicketCategory must reject tokenized assets (asset.address set) with BAD_REQUEST",
  );
  assert.deepEqual(calls.deleted, [], "a tokenized asset must not be deleted");
});

test("removeTicketCategory rejects assets with auctions with BAD_REQUEST", async () => {
  const { db, calls } = fakeDb({ asset: base, auctionCount: 2 });
  const err = await errorOf(removeCategory(db));
  assert.ok(
    err && err.code === "BAD_REQUEST",
    "removeTicketCategory must reject assets that have auctions (assetAuction) with BAD_REQUEST",
  );
  assert.deepEqual(
    calls.deleted,
    [],
    "an asset with auctions must not be deleted",
  );
});

test("removeTicketCategory still deletes a clean, never-tokenized category", async () => {
  const { db, calls } = fakeDb({ asset: base, auctionCount: 0 });
  const result = await removeCategory(db);
  assert.deepEqual(calls.deleted, ["asset-1"]);
  assert.equal(result.id, "asset-1");
});

test("removeTicketCategory refuses a non-distributor with UNAUTHORIZED", async () => {
  const { db, calls } = fakeDb({ asset: base });
  const err = await errorOf(removeCategory(db, "GOTHER"));
  assert.equal(err?.code, "UNAUTHORIZED");
  assert.deepEqual(calls.deleted, []);
});

test("removeTicketCategory runs its check and delete in a Serializable transaction", async () => {
  const { db, calls } = fakeDb({ asset: base });
  await removeCategory(db);
  assert.equal(
    calls.txOptions?.isolationLevel,
    "Serializable",
    "removeTicketCategory must run its check and delete in a Serializable transaction",
  );
});
