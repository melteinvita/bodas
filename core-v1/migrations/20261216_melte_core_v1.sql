-- CORE v1 initial migration. Intended for original Supabase project, after inspection.
-- Fails if schema or role already exists; never modifies legacy application tables.
CREATE ROLE melte_core_app NOLOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
-- Private schema; no Data API exposure.
CREATE SCHEMA melte_core_v1;
REVOKE ALL ON SCHEMA melte_core_v1 FROM PUBLIC;
SET search_path=melte_core_v1,pg_catalog;
CREATE TABLE IF NOT EXISTS wedding(id TEXT PRIMARY KEY, composition TEXT NOT NULL, data TEXT NOT NULL, start TEXT NOT NULL, expires TEXT NOT NULL, published INTEGER NOT NULL DEFAULT 0 CHECK(published IN(0,1)), created TEXT DEFAULT (CURRENT_TIMESTAMP::text), modified TEXT DEFAULT (CURRENT_TIMESTAMP::text));
CREATE TABLE IF NOT EXISTS credential(hash TEXT PRIMARY KEY, role TEXT NOT NULL CHECK(role IN('admin','couple','guest','service')), wedding TEXT REFERENCES wedding(id) ON DELETE CASCADE, group_id TEXT, expires TEXT NOT NULL, revoked INTEGER NOT NULL DEFAULT 0, CHECK((role='admin' AND wedding IS NULL) OR (role!='admin' AND wedding IS NOT NULL)), CHECK((role='guest')=(group_id IS NOT NULL)));
CREATE TABLE IF NOT EXISTS invitation(wedding TEXT NOT NULL REFERENCES wedding(id) ON DELETE CASCADE, id TEXT NOT NULL, name TEXT NOT NULL, seats INTEGER NOT NULL CHECK(seats BETWEEN 1 AND 20), PRIMARY KEY(wedding,id));
CREATE TABLE IF NOT EXISTS menu(wedding TEXT NOT NULL REFERENCES wedding(id) ON DELETE CASCADE,id TEXT NOT NULL,label TEXT NOT NULL, PRIMARY KEY(wedding,id));
CREATE TABLE IF NOT EXISTS attendee(wedding TEXT NOT NULL, group_id TEXT NOT NULL, slot INTEGER NOT NULL CHECK(slot BETWEEN 0 AND 19), name TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN('yes','no','pending')), menu_id TEXT, allergy TEXT NOT NULL DEFAULT '', PRIMARY KEY(wedding,group_id,slot), FOREIGN KEY(wedding,group_id) REFERENCES invitation(wedding,id) ON DELETE CASCADE, FOREIGN KEY(wedding,menu_id) REFERENCES menu(wedding,id));
CREATE TABLE IF NOT EXISTS dining_table(wedding TEXT NOT NULL REFERENCES wedding(id) ON DELETE CASCADE,id TEXT NOT NULL,label TEXT NOT NULL,capacity INTEGER NOT NULL CHECK(capacity>0), PRIMARY KEY(wedding,id));
CREATE TABLE IF NOT EXISTS seating(wedding TEXT NOT NULL, group_id TEXT NOT NULL, slot INTEGER NOT NULL, table_id TEXT NOT NULL, PRIMARY KEY(wedding,group_id,slot), FOREIGN KEY(wedding,group_id,slot) REFERENCES attendee(wedding,group_id,slot) ON DELETE CASCADE, FOREIGN KEY(wedding,table_id) REFERENCES dining_table(wedding,id) ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS song(wedding TEXT NOT NULL,group_id TEXT NOT NULL,title TEXT NOT NULL,artist TEXT NOT NULL,normalized TEXT NOT NULL,created TEXT DEFAULT (CURRENT_TIMESTAMP::text),PRIMARY KEY(wedding,group_id,normalized),FOREIGN KEY(wedding,group_id) REFERENCES invitation(wedding,id) ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS memory(wedding TEXT NOT NULL,group_id TEXT NOT NULL,id TEXT NOT NULL,kind TEXT NOT NULL CHECK(kind IN('message','capsule')),body TEXT NOT NULL,unlock TEXT NOT NULL,created TEXT DEFAULT (CURRENT_TIMESTAMP::text),PRIMARY KEY(wedding,id),FOREIGN KEY(wedding,group_id) REFERENCES invitation(wedding,id) ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS photo(wedding TEXT NOT NULL,group_id TEXT NOT NULL,id TEXT NOT NULL,mime TEXT NOT NULL,state TEXT NOT NULL DEFAULT 'pending' CHECK(state IN('pending','approved','rejected')),created TEXT DEFAULT (CURRENT_TIMESTAMP::text),PRIMARY KEY(wedding,id),FOREIGN KEY(wedding,group_id) REFERENCES invitation(wedding,id) ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS thanks(wedding TEXT NOT NULL REFERENCES wedding(id) ON DELETE CASCADE,group_id TEXT NOT NULL,body TEXT NOT NULL,publish TEXT NOT NULL,PRIMARY KEY(wedding,group_id),FOREIGN KEY(wedding,group_id) REFERENCES invitation(wedding,id) ON DELETE CASCADE);
CREATE INDEX IF NOT EXISTS seating_capacity ON seating(wedding,table_id);
CREATE INDEX IF NOT EXISTS memory_unlock ON memory(wedding,unlock);
CREATE INDEX IF NOT EXISTS photo_state ON photo(wedding,state);

-- Only the trusted backend role receives table privileges.
GRANT USAGE ON SCHEMA melte_core_v1 TO melte_core_app;
GRANT SELECT,INSERT,UPDATE,DELETE ON ALL TABLES IN SCHEMA melte_core_v1 TO melte_core_app;
ALTER TABLE credential ENABLE ROW LEVEL SECURITY;
ALTER TABLE credential FORCE ROW LEVEL SECURITY;
CREATE POLICY credential_access ON credential FOR ALL TO melte_core_app
USING (hash=current_setting('melte.token_hash',true) OR current_setting('melte.role',true)='admin' OR (current_setting('melte.role',true)='couple' AND wedding=current_setting('melte.wedding',true)))
WITH CHECK (current_setting('melte.role',true)='admin' OR (current_setting('melte.role',true)='couple' AND wedding=current_setting('melte.wedding',true) AND role IN ('guest','service')));
ALTER TABLE wedding ENABLE ROW LEVEL SECURITY;
ALTER TABLE wedding FORCE ROW LEVEL SECURITY;
CREATE POLICY wedding_scope ON wedding FOR ALL TO melte_core_app
USING (current_setting('melte.role',true)='admin' OR id=current_setting('melte.wedding',true))
WITH CHECK (current_setting('melte.role',true)='admin' OR (id=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='couple'));
ALTER TABLE invitation ENABLE ROW LEVEL SECURITY;
ALTER TABLE invitation FORCE ROW LEVEL SECURITY;
CREATE POLICY invitation_tenant ON invitation FOR ALL TO melte_core_app USING (current_setting('melte.role',true)='admin' OR (wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='couple') OR (wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='guest' AND id=current_setting('melte.group',true))) WITH CHECK (current_setting('melte.role',true)='admin' OR (wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='couple'));
ALTER TABLE menu ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu FORCE ROW LEVEL SECURITY;
CREATE POLICY menu_tenant ON menu FOR ALL TO melte_core_app USING (current_setting('melte.role',true)='admin' OR wedding=current_setting('melte.wedding',true)) WITH CHECK (current_setting('melte.role',true)='admin' OR (wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='couple'));
ALTER TABLE attendee ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendee FORCE ROW LEVEL SECURITY;
CREATE POLICY attendee_tenant ON attendee FOR ALL TO melte_core_app USING (current_setting('melte.role',true)='admin' OR (wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='couple') OR (wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='guest' AND group_id=current_setting('melte.group',true))) WITH CHECK (current_setting('melte.role',true)='admin' OR (wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='couple') OR (wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='guest' AND group_id=current_setting('melte.group',true)));
ALTER TABLE dining_table ENABLE ROW LEVEL SECURITY;
ALTER TABLE dining_table FORCE ROW LEVEL SECURITY;
CREATE POLICY dining_table_tenant ON dining_table FOR ALL TO melte_core_app USING (current_setting('melte.role',true)='admin' OR (wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='couple')) WITH CHECK (current_setting('melte.role',true)='admin' OR (wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='couple'));
ALTER TABLE seating ENABLE ROW LEVEL SECURITY;
ALTER TABLE seating FORCE ROW LEVEL SECURITY;
CREATE POLICY seating_tenant ON seating FOR ALL TO melte_core_app USING (current_setting('melte.role',true)='admin' OR (wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='couple') OR (wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='guest' AND group_id=current_setting('melte.group',true))) WITH CHECK (current_setting('melte.role',true)='admin' OR (wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='couple'));
ALTER TABLE song ENABLE ROW LEVEL SECURITY;
ALTER TABLE song FORCE ROW LEVEL SECURITY;
CREATE POLICY song_tenant ON song FOR ALL TO melte_core_app USING (current_setting('melte.role',true)='admin' OR (wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='couple') OR (wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='guest' AND group_id=current_setting('melte.group',true))) WITH CHECK (current_setting('melte.role',true)='admin' OR (wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='couple') OR (wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='guest' AND group_id=current_setting('melte.group',true)));
ALTER TABLE memory ENABLE ROW LEVEL SECURITY;
ALTER TABLE memory FORCE ROW LEVEL SECURITY;
CREATE POLICY memory_tenant ON memory FOR ALL TO melte_core_app USING ((current_setting('melte.role',true)='admin' OR (wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='couple')) AND unlock::timestamptz<=CURRENT_TIMESTAMP OR (wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='guest' AND group_id=current_setting('melte.group',true))) WITH CHECK (current_setting('melte.role',true)='admin' OR (wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='couple') OR (wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='guest' AND group_id=current_setting('melte.group',true)));
ALTER TABLE photo ENABLE ROW LEVEL SECURITY;
ALTER TABLE photo FORCE ROW LEVEL SECURITY;
CREATE POLICY photo_tenant ON photo FOR ALL TO melte_core_app USING (current_setting('melte.role',true)='admin' OR (wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='couple') OR (wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='guest' AND group_id=current_setting('melte.group',true)) OR (wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true) IN ('guest','service') AND state='approved')) WITH CHECK (current_setting('melte.role',true)='admin' OR (wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='couple') OR ((wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='guest' AND group_id=current_setting('melte.group',true)) AND state='pending'));
ALTER TABLE thanks ENABLE ROW LEVEL SECURITY;
ALTER TABLE thanks FORCE ROW LEVEL SECURITY;
CREATE POLICY thanks_tenant ON thanks FOR ALL TO melte_core_app USING (current_setting('melte.role',true)='admin' OR (wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='couple') OR ((wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='guest' AND group_id=current_setting('melte.group',true)) AND publish::timestamptz<=CURRENT_TIMESTAMP)) WITH CHECK (current_setting('melte.role',true)='admin' OR (wedding=current_setting('melte.wedding',true) AND current_setting('melte.role',true)='couple'));

-- Supabase API roles do not receive direct access to private tables.
REVOKE ALL ON SCHEMA melte_core_v1 FROM anon, authenticated, service_role;
REVOKE ALL ON ALL TABLES IN SCHEMA melte_core_v1 FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA melte_core_v1 FROM PUBLIC, anon, authenticated, service_role;
RESET search_path;
