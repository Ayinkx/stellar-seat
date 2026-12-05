// Regression check for the passkey route: the profile page must not render the
// wallet for unauthenticated visitors, and the Corbado project ID must come from
// environment configuration rather than a literal in the client bundle.
// Dependency-free: it inspects the route sources, as the repo has no test runner
// or Corbado fixture.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("passkey route guards auth and reads the Corbado project ID from env", () => {
  const page = read("src/app/passkey/page.tsx").replace(/^\s*\/\/.*$/gm, "");

  assert.match(
    page,
    /if\s*\(\s*loading\s*\)\s*\{[^}]*return\b/,
    "passkey page must return a loading view while loading",
  );

  assert.match(
    page,
    /useEffect\(\(\)\s*=>\s*\{[^}]*(router\.(replace|push)|redirect)\(\s*["'`]\/passkey\/signin["'`]/,
    "passkey page must redirect unauthenticated visitors to /passkey/signin from an effect",
  );

  // The signed-out branch must return before the wallet is rendered, so a
  // logged-out visitor never reaches <StellarWallet />.
  const signedOutReturn = page.search(
    /if\s*\(\s*signedOut\s*\)\s*\{[^}]*return\s+null/,
  );
  const walletRender = page.indexOf("<StellarWallet");
  assert.notEqual(
    signedOutReturn,
    -1,
    "passkey page must return null for signed-out visitors",
  );
  assert.ok(
    walletRender === -1 || signedOutReturn < walletRender,
    "passkey page must not render the wallet before the signed-out guard",
  );

  const layout = read("src/app/passkey/layout.tsx");
  assert.doesNotMatch(
    layout,
    /pro-\d+/,
    "passkey layout must not hardcode the Corbado project ID",
  );
  assert.match(
    layout,
    /projectId=\{env\.NEXT_PUBLIC_CORBADO_PROJECT_ID\}/,
    "passkey layout must read projectId from env.NEXT_PUBLIC_CORBADO_PROJECT_ID",
  );
  assert.match(
    read("src/env.js"),
    /NEXT_PUBLIC_CORBADO_PROJECT_ID/,
    "src/env.js must declare NEXT_PUBLIC_CORBADO_PROJECT_ID",
  );
});
