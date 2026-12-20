PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS wedding(id TEXT PRIMARY KEY, composition TEXT NOT NULL, data TEXT NOT NULL, start TEXT NOT NULL, expires TEXT NOT NULL, published INTEGER NOT NULL DEFAULT 0 CHECK(published IN(0,1)), created TEXT DEFAULT CURRENT_TIMESTAMP, modified TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS credential(hash TEXT PRIMARY KEY, role TEXT NOT NULL CHECK(role IN('admin','couple','guest','service')), wedding TEXT REFERENCES wedding(id) ON DELETE CASCADE, group_id TEXT, expires TEXT NOT NULL, revoked INTEGER NOT NULL DEFAULT 0, CHECK((role='admin' AND wedding IS NULL) OR (role!='admin' AND wedding IS NOT NULL)), CHECK((role='guest')=(group_id IS NOT NULL)));
CREATE TABLE IF NOT EXISTS invitation(wedding TEXT NOT NULL REFERENCES wedding(id) ON DELETE CASCADE, id TEXT NOT NULL, name TEXT NOT NULL, seats INTEGER NOT NULL CHECK(seats BETWEEN 1 AND 20), PRIMARY KEY(wedding,id));
CREATE TABLE IF NOT EXISTS menu(wedding TEXT NOT NULL REFERENCES wedding(id) ON DELETE CASCADE,id TEXT NOT NULL,label TEXT NOT NULL, PRIMARY KEY(wedding,id));
CREATE TABLE IF NOT EXISTS attendee(wedding TEXT NOT NULL, group_id TEXT NOT NULL, slot INTEGER NOT NULL CHECK(slot BETWEEN 0 AND 19), name TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN('yes','no','pending')), menu_id TEXT, allergy TEXT NOT NULL DEFAULT '', PRIMARY KEY(wedding,group_id,slot), FOREIGN KEY(wedding,group_id) REFERENCES invitation(wedding,id) ON DELETE CASCADE, FOREIGN KEY(wedding,menu_id) REFERENCES menu(wedding,id));
CREATE TABLE IF NOT EXISTS dining_table(wedding TEXT NOT NULL REFERENCES wedding(id) ON DELETE CASCADE,id TEXT NOT NULL,label TEXT NOT NULL,capacity INTEGER NOT NULL CHECK(capacity>0), PRIMARY KEY(wedding,id));
CREATE TABLE IF NOT EXISTS seating(wedding TEXT NOT NULL, group_id TEXT NOT NULL, slot INTEGER NOT NULL, table_id TEXT NOT NULL, PRIMARY KEY(wedding,group_id,slot), FOREIGN KEY(wedding,group_id,slot) REFERENCES attendee(wedding,group_id,slot) ON DELETE CASCADE, FOREIGN KEY(wedding,table_id) REFERENCES dining_table(wedding,id) ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS song(wedding TEXT NOT NULL,group_id TEXT NOT NULL,title TEXT NOT NULL,artist TEXT NOT NULL,normalized TEXT NOT NULL,created TEXT DEFAULT CURRENT_TIMESTAMP,PRIMARY KEY(wedding,group_id,normalized),FOREIGN KEY(wedding,group_id) REFERENCES invitation(wedding,id) ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS memory(wedding TEXT NOT NULL,group_id TEXT NOT NULL,id TEXT NOT NULL,kind TEXT NOT NULL CHECK(kind IN('message','capsule')),body TEXT NOT NULL,unlock TEXT NOT NULL,created TEXT DEFAULT CURRENT_TIMESTAMP,PRIMARY KEY(wedding,id),FOREIGN KEY(wedding,group_id) REFERENCES invitation(wedding,id) ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS photo(wedding TEXT NOT NULL,group_id TEXT NOT NULL,id TEXT NOT NULL,mime TEXT NOT NULL,state TEXT NOT NULL DEFAULT 'pending' CHECK(state IN('pending','approved','rejected')),created TEXT DEFAULT CURRENT_TIMESTAMP,PRIMARY KEY(wedding,id),FOREIGN KEY(wedding,group_id) REFERENCES invitation(wedding,id) ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS thanks(wedding TEXT NOT NULL REFERENCES wedding(id) ON DELETE CASCADE,group_id TEXT NOT NULL,body TEXT NOT NULL,publish TEXT NOT NULL,PRIMARY KEY(wedding,group_id),FOREIGN KEY(wedding,group_id) REFERENCES invitation(wedding,id) ON DELETE CASCADE);
CREATE INDEX IF NOT EXISTS seating_capacity ON seating(wedding,table_id);
CREATE INDEX IF NOT EXISTS memory_unlock ON memory(wedding,unlock);
CREATE INDEX IF NOT EXISTS photo_state ON photo(wedding,state);

CREATE TABLE IF NOT EXISTS editor_draft (
    wedding TEXT PRIMARY KEY NOT NULL REFERENCES wedding(id) ON DELETE CASCADE,
    revision INTEGER NOT NULL CHECK (revision > 0),
    data TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS editor_photo (
    wedding TEXT NOT NULL REFERENCES wedding(id) ON DELETE CASCADE,
    id TEXT NOT NULL,
    content BLOB NOT NULL CHECK (length(content) BETWEEN 1 AND 2000000),
    created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (wedding,id)
);
CREATE TABLE IF NOT EXISTS editor_publication (
    wedding TEXT PRIMARY KEY NOT NULL REFERENCES wedding(id) ON DELETE CASCADE,
    revision INTEGER NOT NULL CHECK (revision > 0),
    data TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS editor_published_photo (
    wedding TEXT NOT NULL REFERENCES editor_publication(wedding) ON DELETE CASCADE,
    id TEXT NOT NULL,
    content BLOB NOT NULL CHECK (length(content) BETWEEN 1 AND 2000000),
    PRIMARY KEY (wedding,id)
);
