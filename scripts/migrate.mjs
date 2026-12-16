import fs from "node:fs/promises";
import path from "node:path";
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

const client = new Client({ connectionString: databaseUrl });

await client.connect();
try {
  await client.query(
    "SELECT pg_advisory_lock(hashtext('mensaplan-migrations'))",
  );

  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name text PRIMARY KEY,
      applied_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const migrationsDirectory = path.resolve("migrations");
  const migrations = (await fs.readdir(migrationsDirectory))
    .filter((file) => file.endsWith(".sql"))
    .sort();

  for (const migration of migrations) {
    const applied = await client.query(
      "SELECT 1 FROM schema_migrations WHERE name = $1",
      [migration],
    );
    if (applied.rowCount > 0) continue;

    const sql = await fs.readFile(
      path.join(migrationsDirectory, migration),
      "utf8",
    );
    await client.query("BEGIN");
    try {
      await client.query(sql);
      await client.query(
        "INSERT INTO schema_migrations (name) VALUES ($1)",
        [migration],
      );
      await client.query("COMMIT");
      console.log(`Applied migration ${migration}`);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  }
} finally {
  await client.query(
    "SELECT pg_advisory_unlock(hashtext('mensaplan-migrations'))",
  );
  await client.end();
}
