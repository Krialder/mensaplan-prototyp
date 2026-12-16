# Datenmodell (K05)

```mermaid
erDiagram
    ZUTAT {
        uuid id PK
        string name
        enum einheit "GRAMM|MILLILITER|STUECK"
    }

    ALLERGEN {
        uuid id PK
        string name
    }

    REZEPT {
        uuid id PK
        string code UK
        string name
    }

    REZEPT_ZUTAT {
        uuid rezept_id PK, FK
        uuid zutat_id PK, FK
        decimal menge
        string menge_einheit_snapshot
    }

    ZUTAT_ALLERGEN {
        uuid zutat_id PK, FK
        uuid allergen_id PK, FK
    }

    SPEISEPLAN {
        uuid id PK
        date gueltig_ab
        date gueltig_bis
        enum status "ENTWURF|FREIGEGEBEN"
    }

    SPEISEPLAN_EINTRAG {
        uuid id PK
        uuid speiseplan_id FK
        uuid rezept_id FK
        date tag
        int geplante_portionen
    }

    VORANMELDUNG {
        uuid id PK
        uuid speiseplan_eintrag_id FK
        string kennung "Cookie-Kennung"
        date tag
        timestamp erstellt_am
    }

    REZEPT ||--|{ REZEPT_ZUTAT : hat
    ZUTAT ||--o{ REZEPT_ZUTAT : ist_in
    ZUTAT ||--o{ ZUTAT_ALLERGEN : traegt
    ALLERGEN ||--o{ ZUTAT_ALLERGEN : gehoert_zu
    SPEISEPLAN ||--|{ SPEISEPLAN_EINTRAG : enthaelt
    REZEPT ||--o{ SPEISEPLAN_EINTRAG : wird_geplant
    SPEISEPLAN_EINTRAG ||--o{ VORANMELDUNG : hat
```

Zusätzliche Datenbank-Constraints (außerhalb der Mermaid-ER-Syntax):

- `REZEPT_ZUTAT`: Primärschlüssel aus (`rezept_id`, `zutat_id`)
- `ZUTAT_ALLERGEN`: Primärschlüssel aus (`zutat_id`, `allergen_id`)
- `SPEISEPLAN_EINTRAG`: Unique (`speiseplan_id`, `tag`, `rezept_id`)
- `VORANMELDUNG`: Unique (`kennung`, `tag`)
- `VORANMELDUNG`: (`speiseplan_eintrag_id`, `tag`) referenziert
  (`SPEISEPLAN_EINTRAG.id`, `SPEISEPLAN_EINTRAG.tag`) als Composite-Fremdschlüssel

## Beispiel: Gericht G03 passt vollständig ins Modell

Gericht aus `docs/testdata/Testdaten.json`: **G03 Hähnchenschnitzel mit Kartoffelsalat**.

- `REZEPT`: `code = "G03"`, `name = "Hähnchenschnitzel mit Kartoffelsalat"`
- `REZEPT_ZUTAT`: u. a. Hähnerei mit `menge = 1`, `menge_einheit_snapshot = "STUECK"`
- `ZUTAT_ALLERGEN`: z. B. Weizen-Paniermehl → Gluten, Hähnerei → Eier, Senf → Senf
- `SPEISEPLAN_EINTRAG`: Mittwoch, geplante Portionen 260
- `VORANMELDUNG`: pro `kennung` und `tag` höchstens ein Datensatz (`UK kennung,tag`)

## Spätere Erweiterung (gestrichelt)

```mermaid
flowchart LR
    BENUTZER[Benutzer]
    ROLLE[Rolle]
    FEEDBACK[Feedback]
    VORANMELDUNG[Voranmeldung]

    BENUTZER -. kann_haben .- ROLLE
    BENUTZER -. gibt_ab .- FEEDBACK
    FEEDBACK -. bezieht_sich_auf .- REZEPT
    BENUTZER -. optionale_user_id .- VORANMELDUNG
```
