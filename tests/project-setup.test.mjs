import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("Next.js is pinned to the required version", async () => {
  const pkg = JSON.parse(await readFile("package.json", "utf8"));
  assert.equal(pkg.dependencies.next, "16.5.2");
});

test("environment files are ignored", async () => {
  const gitignore = await readFile(".gitignore", "utf8");
  assert.match(gitignore, /^\.env$/m);
});

test("CLAUDE.md forbids secrets and deleting tests", async () => {
  const claude = await readFile("CLAUDE.md", "utf8");
  assert.match(claude, /Passwörter|Zugangsdaten|Secrets/i);
  assert.match(claude, /Tests dürfen nicht gelöscht|nicht gelöscht oder abgeschwächt werden/i);
});

test("CI runs lint, tests, and build", async () => {
  const workflow = await readFile(".github/workflows/ci.yml", "utf8");
  assert.match(workflow, /npm run lint/);
  assert.match(workflow, /npm test/);
  assert.match(workflow, /npm run build/);
});
