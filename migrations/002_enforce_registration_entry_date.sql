DO $$
BEGIN
  ALTER TABLE speiseplan_eintrag
    ADD CONSTRAINT speiseplan_eintrag_id_tag_unique UNIQUE (id, tag);
EXCEPTION
  WHEN duplicate_table THEN NULL;
  WHEN duplicate_object THEN NULL;
END
$$;

UPDATE voranmeldung AS registration
SET tag = entry.tag
FROM speiseplan_eintrag AS entry
WHERE registration.speiseplan_eintrag_id = entry.id
  AND registration.tag <> entry.tag;

DELETE FROM voranmeldung AS duplicate
WHERE duplicate.id IN (
  SELECT current.id
  FROM voranmeldung AS current
  JOIN voranmeldung AS earlier
    ON earlier.kennung = current.kennung
   AND earlier.tag = current.tag
   AND earlier.id < current.id
);

DO $$
BEGIN
  ALTER TABLE voranmeldung
    ADD CONSTRAINT voranmeldung_entry_tag_matches
    FOREIGN KEY (speiseplan_eintrag_id, tag)
    REFERENCES speiseplan_eintrag(id, tag)
    ON DELETE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END
$$;
