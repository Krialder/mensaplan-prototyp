# Projekt

- Next.js App Router mit TypeScript
- PostgreSQL läuft über Docker Compose
- Änderungen erfolgen auf einer eigenen Karte/Branch
- In `main` kommen Änderungen nur über einen von einer anderen Person geprüften Pull Request

# Verbotene Änderungen

- Passwörter, Zugangsdaten oder andere Secrets dürfen nicht in Code, Commits oder Konfigurationen eingecheckt werden
- Bestehende oder vorhandene Tests dürfen nicht gelöscht oder abgeschwächt werden
- Neue Abhängigkeiten werden nur mit begründetem Bedarf ergänzt

# Lokale Befehle

- `npm install`
- `npm run dev`
- `npm run lint`
- `npm test`
- `npm run build`
- `docker compose up -d`

## Verwaltungsschutz (K10)

- Für den Verwaltungsbereich gibt es genau eine zentrale Prüffunktion: `requireRole` in `/home/runner/work/mensaplan-prototyp/mensaplan-prototyp/src/lib/auth.ts`.
- Jede Seite unter `/verwaltung` und jede Serverfunktion dieses Bereichs ruft diese Prüffunktion serverseitig auf.
