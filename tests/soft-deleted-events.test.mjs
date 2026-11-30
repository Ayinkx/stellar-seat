// Regression check: soft-deleted events (Event.deletedAt set) must be excluded
// from the asset, offer, analytics and marketplace reads. Dependency-free: it
// inspects each procedure's source, since the repo has no test runner or
// database fixture for an end-to-end soft-delete test.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const FILTER = "deletedAt: null";

// Reads a router file with full-line comments removed, so commented-out code
// cannot satisfy a check.
const readRouter = (file) =>
  readFileSync(
    new URL(`../src/server/api/routers/${file}`, import.meta.url),
    "utf8",
  ).replace(/^\s*\/\/.*$/gm, "");

// Returns the source of one procedure: from its name up to the next procedure.
function procedureBody(source, name) {
  const start = source.indexOf(`${name}: publicProcedure`);
  assert.notEqual(start, -1, `procedure ${name} not found`);
  const next = source.indexOf(
    ": publicProcedure",
    start + name.length + 1,
  );
  return source.slice(start, next === -1 ? undefined : next);
}

// Returns the text inside the brace block that follows the first `marker`.
function blockAfter(text, marker) {
  const at = text.indexOf(marker);
  assert.notEqual(at, -1, `${marker} not found`);
  const open = text.indexOf("{", at);
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === "{") depth++;
    else if (text[i] === "}" && --depth === 0) return text.slice(open + 1, i);
  }
  assert.fail(`unbalanced braces after ${marker}`);
}

const message = (file, procedure) =>
  `${file} ${procedure} must filter soft-deleted events (${FILTER})`;

test("event reads exclude soft-deleted events", () => {
  // Event-level queries: the filter must be in the where clause of the event call.
  const eventReads = [
    ["analytics.ts", "sales", "ctx.db.event.findMany"],
    ["asset.ts", "list", "ctx.db.event.findFirstOrThrow"],
    ["stellar-offer.ts", "offers", "ctx.db.event.findUnique"],
  ];
  for (const [file, procedure, call] of eventReads) {
    const body = procedureBody(readRouter(file), procedure);
    const callAt = body.indexOf(call);
    assert.notEqual(callAt, -1, `${call} not found in ${file} ${procedure}`);
    const where = blockAfter(body.slice(callAt), "where:");
    assert.ok(where.includes(FILTER), message(file, procedure));
  }

  // Auction query: the filter must sit inside the asset.event relation filter.
  const marketplace = procedureBody(readRouter("marketplace.ts"), "searchAuctions");
  const assetFilter = blockAfter(marketplace, "asset: {");
  const eventFilter = blockAfter(assetFilter, "event: {");
  assert.ok(
    eventFilter.includes(FILTER),
    message("marketplace.ts", "searchAuctions"),
  );
});
