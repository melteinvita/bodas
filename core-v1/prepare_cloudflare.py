"""Prepare an isolated worker bundle; never deploy or read approved invitation HTML."""
import json
import os
from pathlib import Path
import shutil
import re

root = Path(__file__).resolve().parent
out = root / "cloudflare_build"
out.mkdir(exist_ok=True)
for name in ("api.py", "pg.py", "photo_store.py", "media.py", "server_wsgi.py"):
    shutil.copyfile(root / name, out / name)

# Workers bundle Python modules. Embed the canonical registry without altering CORE source.
core = (root / "core.py").read_text(encoding="utf-8-sig")
marker = 'REGISTRY={x["id"]:x for x in json.loads((ROOT/"registry.json").read_text(encoding="utf-8-sig"))}'
assert core.count(marker) == 1, "CORE registry contract changed"
registry = json.loads((root / "registry.json").read_text(encoding="utf-8-sig"))
assert len(registry) == 21 and len({x["id"] for x in registry}) == 21
(out / "core.py").write_text(core.replace(marker, "REGISTRY=" + repr({x["id"]:x for x in registry})), encoding="utf-8")
shutil.copyfile(root / "cloudflare_worker.py", out / "main.py")
shutil.copyfile(root / "pyproject.toml", out / "pyproject.toml")
for file in out.glob("*.py"):
    compile(file.read_text(encoding="utf-8"), str(file), "exec")

# Dedicated staging resource, not a secret. The password stays in Cloudflare.
hd = os.getenv("MELTE_HYPERDRIVE_ID", "91e7944b42fc4c0b877bd86fd1b61f0f")
if not re.fullmatch(r"[a-f0-9]{32}", hd):
    raise ValueError("Invalid Hyperdrive binding ID")
config = {
    "name": "melteinvita-core-staging",
    "main": "main.py",
    "compatibility_date": "2026-12-17",
    "compatibility_flags": ["python_workers"],
    "workers_dev": True,
    "hyperdrive": [{"binding": "CORE_DB", "id": hd}],
    "vars": {"CORE_SUPABASE_URL": "https://keyeoylikquupystxrdx.supabase.co"},
    "observability": {"enabled": False}
}
(out / "wrangler.jsonc").write_text(json.dumps(config, indent=2) + "\n", encoding="utf-8")
print("CORE cloudflare bundle ready; 21 registry items; syntax OK; no credentials included.")
