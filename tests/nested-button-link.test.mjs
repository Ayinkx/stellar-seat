// Regression check: no <Button> (without asChild) may be rendered inside a
// <Link> or <a>, since a <button> inside an <a> is invalid HTML and creates two
// focus stops. Dependency-free: it scans the source of every .tsx file under
// src/, the same way the other tests in this folder inspect source.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../src", import.meta.url));

function tsxFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return tsxFiles(path);
    return entry.name.endsWith(".tsx") ? [path] : [];
  });
}

// Returns the <Button> tags in `source` that do not use asChild, as the
// opening-tag text, plus whether the file has a raw <button> element.
function unsafeButtons(source) {
  const tags = [];
  const button = /<Button\b(?:(?!\/?>)[\s\S])*?(\/?>)/g;
  let inner;
  while ((inner = button.exec(source)) !== null) {
    if (!/\basChild\b/.test(inner[0])) tags.push(inner[0]);
  }
  return { tags, rawButton: /<button\b/.test(source) };
}

// Maps each locally imported name in `source` to the file it resolves to.
// Only "@/..." aliases and relative paths are followed; other packages are
// not part of this repository.
function localImports(file, source) {
  const names = new Map();
  const statement = /import\s+([\s\S]*?)\s+from\s+["']([^"']+)["']/g;
  let match;
  while ((match = statement.exec(source)) !== null) {
    const [, clause, specifier] = match;
    let base;
    if (specifier.startsWith("@/")) base = join(ROOT, specifier.slice(2));
    else if (specifier.startsWith("."))
      base = resolve(dirname(file), specifier);
    else continue;
    const candidates = [
      base,
      `${base}.tsx`,
      `${base}.ts`,
      join(base, "index.tsx"),
    ];
    const target = candidates.find(
      (c) => existsSync(c) && statSync(c).isFile(),
    );
    if (!target) continue;
    const local = [];
    const def = clause.match(/^(\w+)/);
    if (def && def[1] !== "type") local.push(def[1]);
    const named = clause.match(/\{([^}]*)\}/);
    if (named) {
      for (const part of named[1].split(",")) {
        const name = part
          .trim()
          .split(/\s+as\s+/)
          .pop();
        if (name) local.push(name);
      }
    }
    for (const name of local) names.set(name, target);
  }
  return names;
}

// Returns [line, description] for every <Link> or <a> element whose content
// contains a <Button> that does not use asChild, either directly or through a
// component imported from this repository that renders one.
function nestedButtons(file, source) {
  const found = [];
  const imports = localImports(file, source);
  const open = /<(Link|a)\b[^>]*>/g;
  let match;
  while ((match = open.exec(source)) !== null) {
    if (match[0].endsWith("/>")) continue;
    const tag = match[1];
    const close = source.indexOf(`</${tag}>`, open.lastIndex);
    if (close === -1) continue;
    const content = source.slice(open.lastIndex, close);
    const line = source.slice(0, match.index).split("\n").length;
    if (unsafeButtons(content).tags.length > 0) {
      found.push(`line ${line}: <${tag}> contains <Button>`);
    }
    const component = /<([A-Z]\w*)\b/g;
    let used;
    while ((used = component.exec(content)) !== null) {
      const name = used[1];
      if (name === "Link" || name === "Button" || !imports.has(name)) continue;
      const target = readFileSync(imports.get(name), "utf8");
      const { tags, rawButton } = unsafeButtons(target);
      if (tags.length > 0 || rawButton) {
        found.push(
          `line ${line}: <${tag}> contains <${name}>, which renders a button`,
        );
      }
    }
  }
  return found;
}

test("no <Button> nested inside <Link> or <a> under src/", () => {
  const problems = [];
  for (const file of tsxFiles(ROOT)) {
    const source = readFileSync(file, "utf8");
    for (const problem of nestedButtons(file, source)) {
      problems.push(`${relative(ROOT, file)} ${problem}`);
    }
  }
  assert.deepEqual(
    problems,
    [],
    `Button nested inside a link (use <Button asChild><Link/></Button>):\n${problems.join("\n")}`,
  );
});
