CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
BEGIN
  CREATE TYPE einheit AS ENUM ('GRAMM', 'MILLILITER', 'STUECK');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END
$$;

DO $$
BEGIN
  CREATE TYPE speiseplan_status AS ENUM ('ENTWURF', 'FREIGEGEBEN');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END
$$;

CREATE TABLE IF NOT EXISTS zutat (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  einheit einheit NOT NULL
);

CREATE TABLE IF NOT EXISTS allergen (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS rezept (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL
);

CREATE TABLE IF NOT EXISTS rezept_zutat (
  rezept_id uuid NOT NULL REFERENCES rezept(id) ON DELETE CASCADE,
  zutat_id uuid NOT NULL REFERENCES zutat(id) ON DELETE CASCADE,
  menge numeric NOT NULL,
  menge_einheit_snapshot text NOT NULL,
  PRIMARY KEY (rezept_id, zutat_id)
);

CREATE TABLE IF NOT EXISTS zutat_allergen (
  zutat_id uuid NOT NULL REFERENCES zutat(id) ON DELETE CASCADE,
  allergen_id uuid NOT NULL REFERENCES allergen(id) ON DELETE CASCADE,
  PRIMARY KEY (zutat_id, allergen_id)
);

CREATE TABLE IF NOT EXISTS speiseplan (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gueltig_ab date NOT NULL,
  gueltig_bis date NOT NULL,
  status speiseplan_status NOT NULL,
  UNIQUE (gueltig_ab, gueltig_bis)
);

CREATE TABLE IF NOT EXISTS speiseplan_eintrag (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  speiseplan_id uuid NOT NULL REFERENCES speiseplan(id) ON DELETE CASCADE,
  rezept_id uuid NOT NULL REFERENCES rezept(id) ON DELETE CASCADE,
  tag date NOT NULL,
  geplante_portionen integer NOT NULL,
  UNIQUE (speiseplan_id, tag, rezept_id),
  UNIQUE (id, tag)
);

CREATE TABLE IF NOT EXISTS voranmeldung (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  speiseplan_eintrag_id uuid NOT NULL REFERENCES speiseplan_eintrag(id) ON DELETE CASCADE,
  kennung text NOT NULL,
  tag date NOT NULL,
  erstellt_am timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (kennung, tag),
  FOREIGN KEY (speiseplan_eintrag_id, tag)
    REFERENCES speiseplan_eintrag(id, tag)
    ON DELETE CASCADE
);
