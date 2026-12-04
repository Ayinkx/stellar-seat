// Regression check: XLM prices must keep their fraction digits (99.99 must not
// round to 100). The helper is TypeScript, so it is transpiled with the
// repo's own `typescript` package and evaluated here.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ts = require("typescript");

const source = readFileSync(
  new URL("../src/lib/format-xlm.ts", import.meta.url),
  "utf8",
);
const { outputText } = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020,
  },
});
const exports = {};
new Function("exports", outputText)(exports);
const { formatXlm } = exports;

test("formatXlm keeps 99.99 as 99.99", () => {
  assert.equal(formatXlm(99.99), "99.99");
});

test("formatXlm groups thousands and pads to 2 decimals", () => {
  assert.equal(formatXlm(1234.5), "1,234.50");
});

test("formatXlm renders 0.5 as 0.50", () => {
  assert.equal(formatXlm(0.5), "0.50");
});

// Wiring check: each XLM price display must go through formatXlm and must not
// reintroduce an inline toLocaleString. The components need tRPC and Next
// runtime, so their source is inspected instead of rendered.
const SCREENS = [
  "src/app/events/components/ticket-category-card.tsx",
  "src/app/events/[id]/page.tsx",
  "src/app/events/[id]/purchase/page.tsx",
];

for (const file of SCREENS) {
  test(`${file} formats XLM through formatXlm`, () => {
    const source = readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
    assert.match(source, /import \{ formatXlm \} from "~\/lib\/format-xlm";/);
    assert.match(source, /formatXlm\(/);
  });
}

test("ticket category card calls formatXlm on the price", () => {
  const source = readFileSync(
    new URL(
      "../src/app/events/components/ticket-category-card.tsx",
      import.meta.url,
    ),
    "utf8",
  );
  assert.match(source, /formatXlm\(category\.pricePerUnit\)/);
  assert.doesNotMatch(source, /maximumSignificantDigits/);
});
