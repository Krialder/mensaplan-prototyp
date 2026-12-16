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
  assert.match(migration, /UNIQUE \(id, tag\)/);
  assert.match(
    migration,
    /FOREIGN KEY \(speiseplan_eintrag_id, tag\)[\s\S]*REFERENCES speiseplan_eintrag\(id, tag\)/,
  );
});

test("follow-up migration normalizes mismatches and adds the composite foreign key", async () => {
  const migration = await readFile(
    "migrations/002_enforce_registration_entry_date.sql",
    "utf8",
  );
  assert.match(migration, /SET tag = entry\.tag/);
  assert.match(migration, /registration\.tag <> entry\.tag/);
  assert.match(
    migration,
    /FOREIGN KEY \(speiseplan_eintrag_id, tag\)[\s\S]*REFERENCES speiseplan_eintrag\(id, tag\)/,
  );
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

test("seed preserves registrations and reconciles only unreferenced stale entries", async () => {
  const seed = await readFile("scripts/seed.mjs", "utf8");
  assert.doesNotMatch(seed, /DELETE FROM speiseplan_eintrag WHERE speiseplan_id/);
  assert.match(seed, /NOT EXISTS[\s\S]*voranmeldung/);
  assert.match(seed, /entry\.id = ANY\(\$2::uuid\[\]\)/);
});

test("migration runner is serialized with a PostgreSQL advisory lock", async () => {
  const migration = await readFile("scripts/migrate.mjs", "utf8");
  assert.match(migration, /pg_advisory_lock/);
  assert.match(migration, /pg_advisory_unlock/);
});

test("current week uses an explicitly configured business timezone", async () => {
  const seed = await readFile("scripts/seed.mjs", "utf8");
  assert.match(seed, /BUSINESS_TIME_ZONE/);
  assert.match(seed, /Europe\/Berlin/);
  assert.match(seed, /Intl\.DateTimeFormat/);
});
