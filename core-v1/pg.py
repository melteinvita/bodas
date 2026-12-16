"""PostgreSQL adapter, private schema and server-scoped RLS; development only."""
from contextlib import contextmanager
import pathlib,sqlite3
import psycopg
from core import Core
class Row(dict):
    def __getitem__(self,k):
        return list(self.values())[k] if isinstance(k,int) else super().__getitem__(k)
def row_factory(cursor):
    columns=[x.name for x in cursor.description] if cursor.description else []
    return lambda values:Row(zip(columns,values))
class Conn:
    def __init__(self,c):self.c=c
    def execute(self,query,args=()):
        # CORE uses qmark parameters only outside SQL literals.
        return self.c.execute(query.replace("?","%s"),args)
    def set_token(self,digest):
        self.c.execute("SELECT set_config('melte.token_hash',%s,true)",(digest,))
    def set_context(self,role,wedding,group):
        for key,val in (("role",role),("wedding",wedding or ""),("group",group or "")):
            self.c.execute("SELECT set_config(%s,%s,true)",("melte."+key,val))
class PgCore(Core):
    def __init__(self,dsn,media=None,photo_store=None):
        self.dsn=dsn
        if photo_store is None:
            from photo_store import LocalPhotoStore
            self.media=pathlib.Path(media);self.media.mkdir(exist_ok=True)
            photo_store=LocalPhotoStore(self.media)
        self.photo_store=photo_store
    def assert_runtime_role(self):
        # A server login must be unprivileged and inherit the CORE role, never postgres/service_role.
        with psycopg.connect(self.dsn,row_factory=row_factory) as c:
            r=c.execute("SELECT current_user AS login, rolsuper, rolbypassrls, rolcreaterole, rolcreatedb, pg_has_role(current_user,'melte_core_app','USAGE') AS core_member FROM pg_roles WHERE rolname=current_user").fetchone()
            if not r or r["login"] in ("postgres","service_role","authenticator","anon","authenticated") or any(r[k] for k in ("rolsuper","rolbypassrls","rolcreaterole","rolcreatedb")) or not r["core_member"]:
                raise RuntimeError("Unsafe or unauthorized CORE database role")
    @contextmanager
    def tx(self):
        with psycopg.connect(self.dsn,row_factory=row_factory) as c:
            try:
                with c.transaction():
                    c.execute("SET LOCAL search_path=melte_core_v1,pg_catalog")
                    # Serialize development transactions for parity with SQLite BEGIN IMMEDIATE.
                    # Replace with tenant/row locking before scale.
                    c.execute("SELECT pg_advisory_xact_lock(882731)")
                    yield Conn(c)
            except psycopg.IntegrityError as e:
                raise sqlite3.IntegrityError("constraint violation") from e
