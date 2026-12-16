-- Run after migration using a database operator able to SET ROLE melte_core_app.
-- Synthetic fixtures only. No test rows persist. No API credentials required.
BEGIN;
SET LOCAL search_path=melte_core_v1,pg_catalog;
SET LOCAL ROLE melte_core_app;
SELECT set_config('melte.role','admin',true);
INSERT INTO wedding(id,composition,data,start,expires,published) VALUES
 ('phase2-smoke-a','black-tie.editorial','{}','2030-01-01T10:00:00Z','2031-07-01T10:00:00Z',1),
 ('phase2-smoke-b','after-midnight.vow','{}','2030-01-02T10:00:00Z','2031-07-02T10:00:00Z',1);
INSERT INTO invitation(wedding,id,name,seats) VALUES
 ('phase2-smoke-a','g1','Demo A',2),('phase2-smoke-a','g2','Demo B',1),('phase2-smoke-b','g1','Demo C',1);
INSERT INTO menu(wedding,id,label) VALUES ('phase2-smoke-a','m1','standard'),('phase2-smoke-b','m1','standard');
INSERT INTO attendee(wedding,group_id,slot,name,status,menu_id,allergy) VALUES
 ('phase2-smoke-a','g1',0,'Persona ficticia A','yes','m1','Demo allergy'),
 ('phase2-smoke-a','g2',0,'Persona ficticia B','yes','m1','Demo allergy'),
 ('phase2-smoke-b','g1',0,'Persona ficticia C','yes','m1','Demo allergy');
INSERT INTO memory(wedding,group_id,id,kind,body,unlock) VALUES ('phase2-smoke-a','g1','x','message','Synthetic','2030-01-01T10:00:00Z');
INSERT INTO photo(wedding,group_id,id,mime,state) VALUES ('phase2-smoke-a','g1','p','image/jpeg','pending');
SELECT set_config('melte.role','guest',true),set_config('melte.wedding','phase2-smoke-a',true),set_config('melte.group','g1',true);
DO $$ BEGIN
 IF (SELECT count(*) FROM wedding) <> 1 OR (SELECT count(*) FROM attendee) <> 1
 OR EXISTS(SELECT 1 FROM attendee WHERE wedding='phase2-smoke-b' OR group_id='g2')
 OR (SELECT count(*) FROM invitation) <> 1 THEN RAISE EXCEPTION 'Guest isolation failure'; END IF;
END $$;
SELECT set_config('melte.role','service',true);
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM attendee) OR EXISTS(SELECT 1 FROM memory) OR EXISTS(SELECT 1 FROM photo) THEN RAISE EXCEPTION 'Service privacy failure'; END IF;
END $$;
SELECT set_config('melte.role','couple',true);
DO $$ BEGIN
 IF (SELECT count(*) FROM attendee) <> 2 OR (SELECT count(*) FROM wedding) <> 1 THEN RAISE EXCEPTION 'Couple isolation failure'; END IF;
END $$;
SELECT set_config('melte.role','',true),set_config('melte.wedding','',true),set_config('melte.group','',true);
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM wedding) OR EXISTS(SELECT 1 FROM attendee) THEN RAISE EXCEPTION 'Missing context failure'; END IF;
END $$;
SELECT 'PASS: tenant isolation, group isolation, service privacy, no scope' AS result;
ROLLBACK;
