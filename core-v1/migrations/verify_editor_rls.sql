-- Run only against a disposable database after both migrations.
-- Run as an operator able to SET ROLE melte_core_app. All fixtures roll back.
BEGIN;
SET LOCAL search_path=melte_core_v1,pg_catalog;
SET LOCAL ROLE melte_core_app;
SELECT set_config('melte.role','admin',true);
INSERT INTO wedding(id,composition,data,start,expires,published) VALUES
 ('phase3-fiction-a','black-tie.editorial','{}','2030-01-01T10:00:00Z','2031-07-01T10:00:00Z',0),
 ('phase3-fiction-b','after-midnight.vow','{}','2030-01-02T10:00:00Z','2031-07-02T10:00:00Z',0);

SELECT set_config('melte.role','couple',true),set_config('melte.wedding','phase3-fiction-a',true);
INSERT INTO editor_draft(wedding,revision,data) VALUES ('phase3-fiction-a',1,'{}');
INSERT INTO editor_photo(wedding,id,content) VALUES ('phase3-fiction-a','photo-a',decode('ffd8','hex'));

SELECT set_config('melte.wedding','phase3-fiction-b',true);
INSERT INTO editor_draft(wedding,revision,data) VALUES ('phase3-fiction-b',1,'{}');
DO $$
BEGIN
 IF (SELECT count(*) FROM editor_draft) <> 1
 OR EXISTS(SELECT 1 FROM editor_draft WHERE wedding='phase3-fiction-a')
 OR EXISTS(SELECT 1 FROM editor_photo) THEN RAISE EXCEPTION 'Editor tenant isolation failure'; END IF;
 UPDATE editor_draft SET revision=2 WHERE wedding='phase3-fiction-a';
 IF FOUND THEN RAISE EXCEPTION 'Editor cross-tenant update permitted'; END IF;
 BEGIN
  INSERT INTO editor_photo(wedding,id,content) VALUES ('phase3-fiction-a','photo-cross',decode('ffd8','hex'));
  RAISE EXCEPTION 'Editor cross-tenant insert permitted';
 EXCEPTION WHEN insufficient_privilege THEN NULL;
 END;
END $$;

DO $$
DECLARE tested_role TEXT;
BEGIN
 FOREACH tested_role IN ARRAY ARRAY['guest','service','admin',''] LOOP
  PERFORM set_config('melte.role',tested_role,true);
  PERFORM set_config('melte.wedding','phase3-fiction-a',true);
  IF EXISTS(SELECT 1 FROM editor_draft) OR EXISTS(SELECT 1 FROM editor_photo) THEN
   RAISE EXCEPTION 'Editor access from unauthorized role %',tested_role;
  END IF;
 END LOOP;
END $$;

SELECT set_config('melte.role','couple',true),set_config('melte.wedding','phase3-fiction-a',true);
DO $$ BEGIN
 IF (SELECT count(*) FROM editor_draft) <> 1 OR (SELECT count(*) FROM editor_photo) <> 1 THEN
  RAISE EXCEPTION 'Editor access denied for wedding owner';
 END IF;
END $$;
SELECT 'PASS: editor draft and photo role and tenant isolation' AS result;
ROLLBACK;
