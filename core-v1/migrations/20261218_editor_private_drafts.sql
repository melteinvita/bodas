BEGIN;
CREATE TABLE melte_core_v1.editor_draft (
    wedding TEXT PRIMARY KEY NOT NULL REFERENCES melte_core_v1.wedding(id) ON DELETE CASCADE,
    revision BIGINT NOT NULL CHECK (revision > 0),
    data TEXT NOT NULL
);
CREATE TABLE melte_core_v1.editor_photo (
    wedding TEXT NOT NULL REFERENCES melte_core_v1.wedding(id) ON DELETE CASCADE,
    id TEXT NOT NULL,
    content BYTEA NOT NULL CHECK (octet_length(content) BETWEEN 1 AND 2000000),
    created TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (wedding,id)
);
DO $$
DECLARE relation TEXT;
BEGIN
    FOREACH relation IN ARRAY ARRAY['editor_draft','editor_photo'] LOOP
        EXECUTE format('ALTER TABLE melte_core_v1.%I ENABLE ROW LEVEL SECURITY',relation);
        EXECUTE format('ALTER TABLE melte_core_v1.%I FORCE ROW LEVEL SECURITY',relation);
        EXECUTE format('REVOKE ALL ON melte_core_v1.%I FROM PUBLIC, anon, authenticated',relation);
        EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON melte_core_v1.%I TO melte_core_app',relation);
        EXECUTE format(
            'CREATE POLICY couple_draft ON melte_core_v1.%I FOR ALL TO melte_core_app
             USING (wedding = current_setting(''melte.wedding'', true) AND current_setting(''melte.role'', true) = ''couple'')
             WITH CHECK (wedding = current_setting(''melte.wedding'', true) AND current_setting(''melte.role'', true) = ''couple'')',
            relation);
    END LOOP;
END $$;
COMMIT;
