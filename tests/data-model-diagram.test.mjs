import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("ER diagram for K05 exists with required entities", async () => {
  const diagram = await readFile("docs/datenmodell-er.md", "utf8");

  for (const entity of [
    "ZUTAT",
    "ALLERGEN",
    "REZEPT",
    "REZEPT_ZUTAT",
    "SPEISEPLAN",
    "SPEISEPLAN_EINTRAG",
    "VORANMELDUNG",
  ]) {
    assert.match(diagram, new RegExp(`\\b${entity}\\b`));
  }
});

test("ER diagram constrains pre-registration to one per Kennung and day", async () => {
  const diagram = await readFile("docs/datenmodell-er.md", "utf8");
  assert.match(diagram, /UK kennung,tag/);
});

test("ER diagram captures one sample dish from test data", async () => {
  const diagram = await readFile("docs/datenmodell-er.md", "utf8");
  assert.match(diagram, /G03 Hähnchenschnitzel mit Kartoffelsalat/);
  assert.match(diagram, /menge = 1/);
  assert.match(diagram, /STUECK/);
});

test("future user/role/feedback extension is shown as dashed", async () => {
  const diagram = await readFile("docs/datenmodell-er.md", "utf8");
  assert.match(diagram, /BENUTZER/);
  assert.match(diagram, /ROLLE/);
  assert.match(diagram, /FEEDBACK/);
  assert.match(diagram, /-\./);
});
