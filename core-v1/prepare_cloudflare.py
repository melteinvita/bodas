"""Prepare an isolated worker bundle; never deploy or read approved invitation HTML."""
import json
import os
from pathlib import Path
import shutil
import re

root = Path(__file__).resolve().parent
out = root / "cloudflare_build"
out.mkdir(exist_ok=True)
for name in ("api.py", "editor.py", "editor_fields.py", "editor_publication.py", "pg.py", "photo_store.py", "media.py", "server_wsgi.py"):
    shutil.copyfile(root / name, out / name)

# Workers bundle Python modules. Embed the canonical registry without altering CORE source.
core = (root / "core.py").read_text(encoding="utf-8-sig")
marker = 'REGISTRY={x["id"]:x for x in json.loads((ROOT/"registry.json").read_text(encoding="utf-8-sig"))}'
assert core.count(marker) == 1, "CORE registry contract changed"
registry = json.loads((root / "registry.json").read_text(encoding="utf-8-sig"))
assert len(registry) == 21 and len({x["id"] for x in registry}) == 21
(out / "core.py").write_text(core.replace(marker, "REGISTRY=" + repr({x["id"]:x for x in registry})), encoding="utf-8")
# Keep native psycopg adapter unchanged; use a supported pure-Python driver on Workers.
(out / "pg.py").write_text("\"\"\"Pure Python PostgreSQL transport for Cloudflare Hyperdrive.\"\"\"\nfrom contextlib import contextmanager, closing\nimport sqlite3\nfrom pg8000 import dbapi\nfrom core import Core\n\nclass Row(dict):\n    def __getitem__(self, k):\n        return list(self.values())[k] if isinstance(k, int) else super().__getitem__(k)\n\nclass Cursor:\n    def __init__(self, cursor):\n        self.cursor = cursor\n        self.columns = [x[0] for x in cursor.description] if cursor.description else []\n    @property\n    def rowcount(self):\n        return self.cursor.rowcount\n    def fetchone(self):\n        values = self.cursor.fetchone()\n        return Row(zip(self.columns, values)) if values is not None else None\n    def fetchall(self):\n        return [Row(zip(self.columns, x)) for x in self.cursor.fetchall()]\n    def __iter__(self):\n        return iter(self.fetchall())\n\nclass Conn:\n    def __init__(self, c):\n        self.c = c\n    def execute(self, query, args=()):\n        cursor = self.c.cursor()\n        cursor.execute(query.replace(\"?\", \"%s\"), args)\n        return Cursor(cursor)\n    def set_token(self, digest):\n        self.execute(\"SELECT set_config('melte.token_hash',?,true)\", (digest,))\n    def set_context(self, role, wedding, group):\n        for key, val in ((\"role\",role),(\"wedding\",wedding or \"\"),(\"group\",group or \"\")):\n            self.execute(\"SELECT set_config(?,?,true)\", (\"melte.\"+key,val))\n\nclass PgCore(Core):\n    def __init__(self, dsn, photo_store):\n        self.dsn = dsn\n        self.photo_store = photo_store\n    def assert_runtime_role(self, expected_role=None):\n        with closing(dbapi.connect(**self.dsn)) as raw:\n            r = Conn(raw).execute(\"SELECT current_user AS login, rolsuper, rolbypassrls, rolcreaterole, rolcreatedb, pg_has_role(current_user,'melte_core_app','USAGE') AS core_member FROM pg_roles WHERE rolname=current_user\").fetchone()\n            if not r or (expected_role is not None and r[\"login\"] != expected_role) or r[\"login\"] in (\"postgres\",\"service_role\",\"authenticator\",\"anon\",\"authenticated\") or any(r[k] for k in (\"rolsuper\",\"rolbypassrls\",\"rolcreaterole\",\"rolcreatedb\")) or not r[\"core_member\"]:\n                raise RuntimeError(\"Unsafe or unauthorized CORE database role\")\n    @contextmanager\n    def tx(self):\n        with closing(dbapi.connect(**self.dsn)) as raw:\n            c = Conn(raw)\n            try:\n                c.execute(\"SET LOCAL search_path=melte_core_v1,pg_catalog\")\n                c.execute(\"SELECT pg_advisory_xact_lock(882731)\")\n                yield c\n                raw.commit()\n            except Exception as e:\n                raw.rollback()\n                detail = e.args[0] if e.args else None\n                if isinstance(e, dbapi.IntegrityError) or (isinstance(e, dbapi.DatabaseError) and isinstance(detail, dict) and str(detail.get(\"C\",\"\")).startswith(\"23\")):\n                    raise sqlite3.IntegrityError(\"constraint violation\") from e\n                raise\n", encoding="utf-8")
worker = (root / "cloudflare_worker.py").read_text(encoding="utf-8")
worker = worker.replace("from psycopg.conninfo import make_conninfo\n", "")
worker = worker.replace("dsn = make_conninfo(host=str(hd.host), port=int(hd.port), user=str(hd.user),\n                        password=str(hd.password), dbname=str(hd.database),\n                        sslmode=\"disable\", connect_timeout=10)", "dsn = dict(host=str(hd.host), port=int(hd.port), user=str(hd.user), password=str(hd.password), database=str(hd.database), ssl_context=False, timeout=10)")
assert "make_conninfo" not in worker
(out / "main.py").write_text(worker, encoding="utf-8")
project = (root / "pyproject.toml").read_text(encoding="utf-8").replace("psycopg==3.3.10", "pg8000>=1.31,<2")
(out / "pyproject.toml").write_text(project, encoding="utf-8")
for file in out.glob("*.py"):
    compile(file.read_text(encoding="utf-8"), str(file), "exec")

# Dedicated staging resource, not a secret. The password stays in Cloudflare.
hd = os.getenv("MELTE_HYPERDRIVE_ID", "91e7944b42fc4c0b877bd86fd1b61f0f")
if not re.fullmatch(r"[a-f0-9]{32}", hd):
    raise ValueError("Invalid Hyperdrive binding ID")
config = {
    "name": "melteinvita-core-staging",
    "main": "main.py",
    "compatibility_date": "2026-12-15",
    "compatibility_flags": ["python_workers"],
    "workers_dev": True,
    "keep_vars": True,
    "secrets": {"required": ["CORE_SUPABASE_STORAGE_SECRET"]},
    "hyperdrive": [{"binding": "CORE_DB", "id": hd}],
    "vars": {"CORE_SUPABASE_URL": "https://keyeoylikquupystxrdx.supabase.co"},
    "observability": {"enabled": False}
}
(out / "wrangler.jsonc").write_text(json.dumps(config, indent=2) + "\n", encoding="utf-8")
print("CORE cloudflare bundle ready; 21 registry items; syntax OK; no credentials included.")
