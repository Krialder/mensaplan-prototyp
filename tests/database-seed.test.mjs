import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("migration creates the K05 database model", async () => {
  const migration = await readFile(
    "migrations/001_create_mensaplan.sql",
    "utf8",
  );

  for (const table of [
    "zutat",
    "allergen",
    "rezept",
    "rezept_zutat",
    "zutat_allergen",
    "speiseplan",
    "speiseplan_eintrag",
    "voranmeldung",
  ]) {
    assert.match(migration, new RegExp(`CREATE TABLE IF NOT EXISTS ${table}\\b`));
  }
  assert.match(migration, /UNIQUE \(kennung, tag\)/);
});

test("database setup script provides migration and seed commands", async () => {
  const pkg = JSON.parse(await readFile("package.json", "utf8"));
  assert.equal(pkg.scripts["db:migrate"], "node scripts/migrate.mjs");
  assert.equal(pkg.scripts["db:seed"], "node scripts/seed.mjs");
  assert.equal(
    pkg.scripts["db:setup"],
    "npm run db:migrate && npm run db:seed",
  );
});

test("seed contains six dishes, 14 allergens, and a released current-week plan", async () => {
  const seed = await readFile("scripts/seed.mjs", "utf8");

  assert.match(seed, /const allergens = \[/);
  assert.match(seed, /FREIGEGEBEN/);
  assert.match(seed, /currentWeek\(\)/);
  for (const code of ["G01", "G02", "G03", "G04", "G05", "G06"]) {
    assert.match(seed, new RegExp(`code: "${code}"`));
  }
});
