// Regression check: mutation success handlers must update the UI by invalidating
// tRPC queries, not by reloading the whole page (which also discards the success
// toast) or by calling router.refresh(). Dependency-free: it inspects source files.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const APP_DIR = join(ROOT, "src", "app");

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (/\.(tsx?|jsx?)$/.test(entry.name)) out.push(full);
  }
  return out;
}

// Strip full-line comments so commented-out code cannot hide or fake a call.
function codeOf(file) {
  return readFileSync(file, "utf8").replace(/^\s*\/\/.*$/gm, "");
}

const HANDLER_FILES = {
  "src/app/account/events/[id]/components/ticket-type-to-asset-form.tsx": [
    "ctx.asset.list.invalidate",
  ],
  "src/app/events/[id]/purchase/page.tsx": [
    "ctx.asset.list.invalidate",
    "ctx.stellarAccountRouter.details.invalidate",
  ],
  "src/app/secondary-market/[auction_id]/page.tsx": [
    "ctx.stellarAccountRouter.details.invalidate",
    "ctx.marketplace.getAuction.invalidate",
  ],
};

test("no mutation handler under src/app reloads the page or calls router.refresh", () => {
  const reloadFiles = [];
  const refreshFiles = [];
  for (const file of walk(APP_DIR)) {
    const code = codeOf(file);
    const rel = relative(ROOT, file).split(sep).join("/");
    const reloads = code.match(/window\.location\.reload\(\)/g) ?? [];
    for (let i = 0; i < reloads.length; i++) reloadFiles.push(rel);
    const refreshes = code.match(/router\.refresh\(\)/g) ?? [];
    for (let i = 0; i < refreshes.length; i++) refreshFiles.push(rel);
  }
  assert.equal(
    reloadFiles.length,
    0,
    `${reloadFiles.length} window.location.reload() call(s) remain in src/app: ${reloadFiles.join(", ")}`,
  );
  assert.equal(
    refreshFiles.length,
    0,
    `${refreshFiles.length} router.refresh() call(s) remain in src/app: ${refreshFiles.join(", ")}`,
  );
});

test("mutation handlers invalidate the queries they affect", () => {
  const missing = [];
  for (const [file, needles] of Object.entries(HANDLER_FILES)) {
    const code = codeOf(join(ROOT, file));
    for (const needle of needles) {
      if (!code.includes(needle)) missing.push(`${file}: ${needle}`);
    }
  }
  assert.deepEqual(
    missing,
    [],
    `missing query invalidations: ${missing.join("; ")}`,
  );
});
