"""Build separate Cloudflare bundles from the approved CORE and Git artwork."""
import argparse
from collections import defaultdict
import json
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import subprocess
import sys
import tarfile
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit, urlunsplit
from zoneinfo import available_timezones


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
CORE = ROOT / "core-v1"
if not CORE.is_dir():
    CORE = ROOT / "fase-03-publicacion" / "core-v1"
sys.path.insert(0, str(CORE))
from editor_preview import (BRIDGE_PREFIX, FOTO_SCRIPTS, NATIVE_BRIDGES, WEB_ASSETS,
                            foto_preview_script, inject_native_preview, replace_once)


BUILDER_FILES = (
    "prepare_cloudflare.py", "cloudflare_worker.py", "core.py", "registry.json", "api.py",
    "editor.py", "editor_fields.py", "editor_publication.py", "pg.py", "photo_store.py",
    "media.py", "server_wsgi.py", "pyproject.toml",
)
SHARED_SCRIPTS = ("client.mjs", "launch.mjs", "family.mjs", "pilot.mjs", "guest-tools.mjs")
STAGING_SUPABASE = "https://fjkysnpxtwdmvszhbrkg.supabase.co"
LEGACY_HYPERDRIVE = "91e7944b42fc4c0b877bd86fd1b61f0f"
DEFAULT_COMPATIBILITY = "2026-12-15"


def origin(value):
    if not re.fullmatch(r"https://[a-z0-9-]+(?:\.[a-z0-9-]+)+", value):
        raise argparse.ArgumentTypeError("Use an HTTPS origin without a path, port or credentials")
    return value


def git(repo, *args):
    return subprocess.check_output(["git", "-C", str(repo), *args])


def copy_asset_tree(repo, sha, prefixes, destination):
    cmd = ["git", "-C", str(repo), "archive", sha, "--", *prefixes]
    with subprocess.Popen(cmd, stdout=subprocess.PIPE) as archive:
        with tarfile.open(fileobj=archive.stdout, mode="r|") as files:
            for entry in files:
                path = PurePosixPath(entry.name)
                if (not entry.isfile() or path.is_absolute()
                        or any(part.startswith(".") for part in path.parts)
                        or path.suffix.lower() not in WEB_ASSETS - {".html", ".json"}):
                    continue
                if entry.size > 25 * 1024 * 1024:
                    raise ValueError(f"Static asset exceeds Workers limit: {path}")
                target = destination.joinpath(*path.parts)
                target.parent.mkdir(parents=True, exist_ok=True)
                with target.open("wb") as file, files.extractfile(entry) as source:
                    shutil.copyfileobj(source, file)
        archive.stdout.read()
        if archive.wait():
            raise RuntimeError(f"Unable to read approved assets from {sha}")


def create_art(args, catalog, registry, output):
    public = output / "public"
    public.mkdir(parents=True)
    identities = defaultdict(list)
    for entry in registry:
        identities[entry["identity"]].append(entry)
    for identity, entries in identities.items():
        sha = entries[0]["backup_commit"]
        if any(item["backup_commit"] != sha for item in entries):
            raise ValueError(f"Inconsistent approval for {identity}")
        bridge = NATIVE_BRIDGES[identity]
        prefixes = (["audio", "css", "fonts", "img", "js"] if identity == "french-romance"
                    else ["/".join(entries[0]["source_path"].split("/")[:2])
                          if identity in {"black-tie", "foto-cotidiana"} else identity])
        copy_asset_tree(args.repo, sha, prefixes, public)
        target = public / BRIDGE_PREFIX / bridge
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(CORE / "editor_ui" / bridge, target)
        for item in entries:
            source_url = urlsplit(item["demo_path"])
            path = PurePosixPath(item["source_path"])
            ref = f"{sha}:{path}"
            if git(args.repo, "rev-parse", ref).decode().strip() != item["source_git_blob"]:
                raise ValueError(f"Approved blob mismatch for {item['id']}")
            html = git(args.repo, "cat-file", "blob", ref)
            if len(html) > 25 * 1024 * 1024:
                raise ValueError(f"Approved HTML exceeds Workers limit: {path}")
            for field, mode in (("native_examples", "editor"), ("published_examples", "invitacion")):
                filename = path.with_name(path.stem + "-" + mode + "-" + item["id"].split(".")[1] + ".html")
                rendered = inject_native_preview(html, 8097, bridge, published=mode == "invitacion")
                rendered = replace_once(rendered, b'data-parent-origin="http://127.0.0.1:8097"',
                                        f'data-parent-origin="{args.app_origin}"'.encode("ascii"))
                (public / filename).parent.mkdir(parents=True, exist_ok=True)
                (public / filename).write_bytes(rendered)
                suffix = urlunsplit(("", "", "/" + filename.as_posix(), source_url.query, ""))
                catalog[field][item["id"]] = args.art_origin + suffix
    for filename in FOTO_SCRIPTS:
        path = public / filename
        path.write_bytes(foto_preview_script(path.read_bytes(), filename))
    language = public / "blooming-garden/v1.6/candidate/language.js"
    language.write_bytes(replace_once(language.read_bytes(), b"script,style,#bg-language",
                                      b"script,style,#bg-language,[data-editor-copy]"))
    (public / "_headers").write_text(
        "/*\n  Cache-Control: no-store\n  Referrer-Policy: no-referrer\n  X-Robots-Tag: noindex, nofollow\n"
        "  X-Content-Type-Options: nosniff\n"
        "  Content-Security-Policy: default-src 'none'; script-src 'self' 'unsafe-inline'; "
        "style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; "
        "media-src 'self' blob: data:; connect-src 'self'; form-action 'none'; frame-src 'none'; "
        f"base-uri 'self'; frame-ancestors {args.app_origin}\n", encoding="utf-8",
    )
    (output / "wrangler.jsonc").write_text(json.dumps({
        "name": "melteinvita-fase3-arte", "compatibility_date": DEFAULT_COMPATIBILITY,
        "workers_dev": True, "preview_urls": False,
        "assets": {"directory": "./public", "html_handling": "none"},
    }, indent=2), encoding="utf-8")


def create_app(args, catalog, output):
    with TemporaryDirectory() as work:
        root = Path(work)
        for name in BUILDER_FILES:
            shutil.copyfile(CORE / name, root / name)
        subprocess.run([sys.executable, root / "prepare_cloudflare.py"], check=True,
                       env={**os.environ, "MELTE_HYPERDRIVE_ID": args.hyperdrive_id})
        shutil.copytree(root / "cloudflare_build", output)
    (output / "main.py").rename(output / "core_worker.py")
    shutil.copyfile(HERE / "worker.py", output / "main.py")
    public = output / "public"
    public.mkdir()
    for name in ("index.html", "published.html", "style.css", "app.mjs", "published.mjs",
                 "model.mjs", "native-preview.mjs"):
        shutil.copyfile(CORE / "editor_ui" / name, public / name)
    for name in SHARED_SCRIPTS:
        shutil.copyfile(CORE / name, public / name)
    (output / "phase3_config.py").write_text(
        f"APP_ORIGIN = {args.app_origin!r}\nART_ORIGIN = {args.art_origin!r}\nCATALOG = {catalog!r}\n",
        encoding="utf-8",
    )
    config = json.loads((output / "wrangler.jsonc").read_text(encoding="utf-8"))
    config.update(name="melteinvita-fase3-https", keep_vars=False, preview_urls=False,
                  vars={"CORE_SUPABASE_URL": STAGING_SUPABASE},
                  assets={"directory": "./public", "binding": "ASSETS", "run_worker_first": True,
                          "html_handling": "none"})
    (output / "wrangler.jsonc").write_text(json.dumps(config, indent=2), encoding="utf-8")
    for module in output.glob("*.py"):
        compile(module.read_text(encoding="utf-8-sig"), str(module), "exec")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", type=Path, required=True, help="Checkout con los siete respaldos Git aprobados")
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--app-origin", type=origin, required=True)
    parser.add_argument("--art-origin", type=origin, required=True)
    parser.add_argument("--hyperdrive-id", required=True, help="ID de binding, no cadena de conexión")
    args = parser.parse_args()
    if not re.fullmatch(r"[a-f0-9]{32}", args.hyperdrive_id) or args.hyperdrive_id == LEGACY_HYPERDRIVE:
        parser.error("Provide the dedicated staging Hyperdrive ID")
    if args.app_origin == args.art_origin:
        parser.error("The guest application and its artwork must use separate origins")
    registry = json.loads((CORE / "registry.json").read_text(encoding="utf-8-sig"))
    catalog = {"entries": [{k: entry[k] for k in ("id", "identity", "photo_mode")} for entry in registry],
               "publication": True, "examples": {}, "native_examples": {}, "published_examples": {},
               "timezones": sorted(available_timezones() | {"UTC"})}
    args.output.mkdir(parents=True, exist_ok=False)
    create_art(args, catalog, registry, args.output / "art")
    catalog["examples"] = catalog["native_examples"].copy()
    create_app(args, catalog, args.output / "app")


if __name__ == "__main__":
    main()
