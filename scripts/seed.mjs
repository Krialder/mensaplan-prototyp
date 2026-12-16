import pg from "pg";

try {
  process.loadEnvFile(".env");
} catch {
  // .env is optional; Docker Compose and shell variables can provide settings.
}

const { Client } = pg;
const databaseUrl =
  process.env.DATABASE_URL ??
  `postgresql://${process.env.POSTGRES_USER ?? "mensaplan"}:${process.env.POSTGRES_PASSWORD ?? "mensaplan"}@localhost:5432/${process.env.POSTGRES_DB ?? "mensaplan"}`;

const allergens = [
  "Gluten (Weizen)",
  "Krebstiere",
  "Eier",
  "Fisch",
  "Erdnüsse",
  "Soja",
  "Milch / Laktose",
  "Schalenfrüchte",
  "Sellerie",
  "Senf",
  "Sesam",
  "Schwefeldioxid / Sulfit",
  "Lupinen",
  "Weichtiere",
];

const dishes = [
  {
    code: "G01",
    name: "Gemüse-Curry mit Basmatireis",
    ingredients: [
      ["Basmatireis (trocken)", "80", "GRAMM", []],
      ["Kokosmilch", "120", "GRAMM", []],
      ["Kichererbsen (gegart)", "70", "GRAMM", []],
      ["Paprika", "60", "GRAMM", []],
      ["Brokkoli", "80", "GRAMM", []],
      ["Currypaste", "10", "GRAMM", []],
    ],
  },
  {
    code: "G02",
    name: "Überbackene Käsespätzle mit Röstzwiebeln",
    ingredients: [
      ["Spätzle (frisch)", "220", "GRAMM", ["Gluten (Weizen)", "Eier"]],
      ["Bergkäse (gerieben)", "60", "GRAMM", ["Milch / Laktose"]],
      ["Sahne", "50", "GRAMM", ["Milch / Laktose"]],
      ["Röstzwiebeln", "20", "GRAMM", []],
      ["Butter", "10", "GRAMM", ["Milch / Laktose"]],
    ],
  },
  {
    code: "G03",
    name: "Hähnchenschnitzel mit Kartoffelsalat",
    ingredients: [
      ["Hähnchenbrustfilet", "140", "GRAMM", []],
      ["Hühnerei", "1", "STUECK", ["Eier"]],
      ["Paniermehl (Weizen)", "30", "GRAMM", ["Gluten (Weizen)"]],
      ["Kartoffeln (festkochend)", "200", "GRAMM", []],
      ["Senf (mittelscharf)", "15", "GRAMM", ["Senf"]],
      ["Rapsöl", "20", "GRAMM", []],
    ],
  },
  {
    code: "G04",
    name: "Spaghetti Bolognese",
    ingredients: [
      ["Spaghetti (Hartweizen)", "110", "GRAMM", ["Gluten (Weizen)"]],
      ["Rinderhackfleisch", "100", "GRAMM", []],
      ["Passierte Tomaten", "130", "GRAMM", []],
      ["Staudensellerie", "25", "GRAMM", ["Sellerie"]],
      ["Karotten", "30", "GRAMM", []],
    ],
  },
  {
    code: "G05",
    name: "Seelachsfilet in Senf-Dill-Sauce mit Salzkartoffeln",
    ingredients: [
      ["Seelachsfilet", "150", "GRAMM", ["Fisch"]],
      ["Salzkartoffeln", "220", "GRAMM", []],
      ["Sahne", "60", "GRAMM", ["Milch / Laktose"]],
      ["Senf", "12", "GRAMM", ["Senf"]],
      ["Dill (frisch)", "5", "GRAMM", []],
    ],
  },
  {
    code: "G06",
    name: "Erdnuss-Tofu-Pfanne mit Vollkornreis",
    ingredients: [
      ["Naturtofu", "120", "GRAMM", ["Soja"]],
      ["Vollkornreis (trocken)", "80", "GRAMM", []],
      ["Erdnussmus", "25", "GRAMM", ["Erdnüsse"]],
      ["Sojasauce", "15", "GRAMM", ["Soja", "Gluten (Weizen)"]],
      ["Sesamöl", "8", "GRAMM", ["Sesam"]],
      ["Zuckerschoten", "70", "GRAMM", []],
    ],
  },
];

function currentWeek(
  now = new Date(),
  timeZone = process.env.BUSINESS_TIME_ZONE ?? "Europe/Berlin",
) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const values = Object.fromEntries(
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value]),
  );
  const monday = new Date(
    Date.UTC(
      Number(values.year),
      Number(values.month) - 1,
      Number(values.day),
    ),
  );
  const day = monday.getUTCDay();
  monday.setUTCDate(monday.getUTCDate() - (day === 0 ? 6 : day - 1));
  const sunday = new Date(monday);
  sunday.setUTCDate(sunday.getUTCDate() + 6);
  return [
    monday.toISOString().slice(0, 10),
    sunday.toISOString().slice(0, 10),
  ];
}

const client = new Client({ connectionString: databaseUrl });
await client.connect();

try {
  await client.query("BEGIN");

  for (const name of allergens) {
    await client.query(
      "INSERT INTO allergen (name) VALUES ($1) ON CONFLICT (name) DO NOTHING",
      [name],
    );
  }

  for (const dish of dishes) {
    const recipe = await client.query(
      `INSERT INTO rezept (code, name) VALUES ($1, $2)
       ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [dish.code, dish.name],
    );
    const recipeId = recipe.rows[0].id;

    await client.query("DELETE FROM rezept_zutat WHERE rezept_id = $1", [
      recipeId,
    ]);

    for (const [ingredientName, amount, unit, allergenNames] of dish.ingredients) {
      const ingredient = await client.query(
        `INSERT INTO zutat (name, einheit) VALUES ($1, $2)
         ON CONFLICT (name) DO UPDATE SET einheit = EXCLUDED.einheit
         RETURNING id`,
        [ingredientName, unit],
      );
      const ingredientId = ingredient.rows[0].id;

      await client.query(
        `INSERT INTO rezept_zutat
           (rezept_id, zutat_id, menge, menge_einheit_snapshot)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (rezept_id, zutat_id) DO UPDATE
         SET menge = EXCLUDED.menge,
             menge_einheit_snapshot = EXCLUDED.menge_einheit_snapshot`,
        [recipeId, ingredientId, amount, unit],
      );

      await client.query(
        "DELETE FROM zutat_allergen WHERE zutat_id = $1",
        [ingredientId],
      );
      for (const allergenName of allergenNames) {
        await client.query(
          `INSERT INTO zutat_allergen (zutat_id, allergen_id)
           SELECT $1, id FROM allergen WHERE name = $2
           ON CONFLICT DO NOTHING`,
          [ingredientId, allergenName],
        );
      }
    }
  }

  const [gueltigAb, gueltigBis] = currentWeek();
  const plan = await client.query(
    `INSERT INTO speiseplan (gueltig_ab, gueltig_bis, status)
     VALUES ($1, $2, 'FREIGEGEBEN')
     ON CONFLICT (gueltig_ab, gueltig_bis) DO UPDATE
     SET status = 'FREIGEGEBEN'
     RETURNING id`,
    [gueltigAb, gueltigBis],
  );
  const planId = plan.rows[0].id;

  const monday = new Date(`${gueltigAb}T00:00:00Z`);
  const offers = [
    [0, "G01", 180],
    [0, "G04", 240],
    [1, "G02", 210],
    [1, "G05", 150],
    [2, "G06", 160],
    [2, "G03", 260],
    [3, "G01", 170],
    [3, "G02", 200],
    [4, "G05", 190],
    [4, "G04", 220],
  ];

  const entryIds = [];
  for (const [dayOffset, recipeCode, portions] of offers) {
    const day = new Date(monday);
    day.setUTCDate(day.getUTCDate() + dayOffset);
    const entry = await client.query(
      `INSERT INTO speiseplan_eintrag
         (speiseplan_id, rezept_id, tag, geplante_portionen)
       SELECT $1, id, $2, $3 FROM rezept WHERE code = $4
       ON CONFLICT (speiseplan_id, tag, rezept_id) DO UPDATE
       SET geplante_portionen = EXCLUDED.geplante_portionen
       RETURNING id`,
      [
        planId,
        day.toISOString().slice(0, 10),
        portions,
        recipeCode,
      ],
    );
    entryIds.push(entry.rows[0].id);
  }

  await client.query(
    `DELETE FROM speiseplan_eintrag AS entry
     WHERE entry.speiseplan_id = $1
       AND NOT (entry.id = ANY($2::uuid[]))
       AND NOT EXISTS (
         SELECT 1
         FROM voranmeldung AS registration
         WHERE registration.speiseplan_eintrag_id = entry.id
       )`,
    [planId, entryIds],
  );

  await client.query("COMMIT");
  console.log(
    `Seed complete: 6 dishes, 14 allergens, released plan ${gueltigAb}–${gueltigBis}`,
  );
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  await client.end();
}
