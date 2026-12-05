// Regression check for issue #17: navigation must stay reachable below the sm
// breakpoint. Dependency-free: it inspects the component sources, since the
// repo has no component test runner or browser fixture.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8").replace(
    /^\s*\/\/.*$/gm,
    "",
  );

const navbar = read("src/app/_components/navbar.tsx");
const footer = read("src/components/components/footer.tsx");
const sidebar = read("src/app/account/components/sidebar.tsx");

// Returns the hrefs of the menu: the `sections` array plus the `mobileSections`
// array (which spreads `sections` and adds the rest) in navbar.tsx.
function mobileHrefs(source) {
  const start = source.indexOf("const mobileSections");
  assert.notEqual(start, -1, "mobileSections list not found in navbar.tsx");
  const sectionsStart = source.indexOf("const sections");
  assert.notEqual(sectionsStart, -1, "sections list not found in navbar.tsx");
  const block = source.slice(sectionsStart, source.indexOf("];", sectionsStart))
    + source.slice(start, source.indexOf("];", start));
  return [...block.matchAll(/href:\s*"([^"]+)"/g)].map((m) => m[1]);
}

test("a mobile-only header with a menu button is rendered below sm", () => {
  assert.match(navbar, /flex h-16 items-center justify-between[^"]*sm:hidden/);
  assert.match(navbar, /aria-label="Open menu"/);
  assert.match(navbar, /<SheetTrigger asChild>/);
});

test("the desktop header is hidden below sm and shown from sm up", () => {
  assert.match(navbar, /hidden h-16 items-center[^"]*sm:flex/);
});

test("the mobile menu lists Events, Wallet, Pricing, My Tickets and Contact", () => {
  const hrefs = mobileHrefs(navbar);
  for (const href of ["/events", "/wallet", "/pricing", "/my-tickets", "/contact"]) {
    assert.ok(hrefs.includes(href), `mobile menu is missing ${href}`);
  }
});

test("the mobile menu includes every shared sidebar link", () => {
  const sidebarHrefs = [...sidebar.matchAll(/<Link href="([^"?]+)/g)].map(
    (m) => m[1],
  );
  const shared = ["/events", "/wallet", "/my-tickets"].filter((h) =>
    sidebarHrefs.includes(h),
  );
  assert.equal(shared.length, 3, "sidebar no longer links to all shared pages");
  const hrefs = mobileHrefs(navbar);
  for (const href of shared) {
    assert.ok(hrefs.includes(href), `mobile menu drifted from sidebar: ${href}`);
  }
});

test("the header is only sticky from sm up, so it cannot stack over page sticky bars", () => {
  assert.doesNotMatch(navbar, /className="sticky top-0/);
  assert.match(navbar, /sm:sticky sm:top-0/);
});

test("the footer is no longer hidden below sm", () => {
  assert.doesNotMatch(footer, /\bhidden\b/);
  assert.doesNotMatch(footer, /\bsm:flex\b/);
});
