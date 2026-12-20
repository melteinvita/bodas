"""Loopback editor workbench. Fictional data only until QA and hosting are complete."""
import argparse
import datetime as dt
from http.server import ThreadingHTTPServer
import json
import mimetypes
from pathlib import Path
import subprocess
from threading import Thread
from urllib.parse import unquote, urlsplit, urlunsplit

from api import Handler, encode_response
from core import Core, REGISTRY, now, stamp
from editor import catalog

UI = Path(__file__).parent / "editor_ui"
STATIC = {"/": "index.html", "/app.mjs": "app.mjs", "/model.mjs": "model.mjs", "/native-preview.mjs": "native-preview.mjs", "/style.css": "style.css"}
GUEST_STATIC = {"/invitacion": "published.html", "/published.mjs": "published.mjs"}
CORE_STATIC = frozenset({"client.mjs", "launch.mjs", "family.mjs", "pilot.mjs", "guest-tools.mjs"})
GUEST_GET = frozenset({"gallery", "photo", "calendar", "published-invitation"})
GUEST_POST = frozenset({"rsvp", "song", "memory", "photo"})
NATIVE_BRIDGES = {
    "mediterranean-organic": "mediterranean-bridge.js",
    "black-tie": "black-tie-bridge.js",
    "foto-cotidiana": "foto-cotidiana-bridge.js",
    "french-romance": "french-romance-bridge.js",
    "edition-noire": "edition-noire-bridge.js",
    "after-midnight": "after-midnight-bridge.js",
    "blooming-garden": "blooming-garden-bridge.js",
}
BRIDGE_PREFIX = "__melte_private_preview/"
PRIVATE_QUERY = "melte-private-preview=1"
PUBLISHED_QUERY = "melte-published=1"
FOTO_SCRIPTS = {
    "prototypes/foto-cotidiana/js/sobre.js": (
        b"const first=document.querySelector('#firstName').textContent, second=",
        b"function envelopeIdentity(){const first=document.querySelector('#firstName').textContent, second=",
    ),
    "prototypes/foto-cotidiana/js/idiomas.js": (
        b"svg,textarea,[data-mel-lang]",
        b"svg,textarea,[data-editor-copy],[data-mel-lang]",
    ),
    "prototypes/foto-cotidiana/js/rsvp.js": (
        b"const FOTO_WEDDING_START=",
        b"let FOTO_WEDDING_START=",
    ),
}
LOOPBACK = "127.0.0.1"
WEB_ASSETS = {
    ".html", ".js", ".mjs", ".css", ".webp", ".png", ".jpg", ".jpeg", ".gif",
    ".woff2", ".woff", ".ttf", ".svg", ".ico", ".avif", ".mp3", ".ogg", ".mp4",
    ".webm", ".json",
}


def editor_route(path):
    parts = path.strip("/").split("/")
    return len(parts) >= 4 and parts[:2] == ["v1", "weddings"] and parts[3] in ("editor", "editor-photo")


def guest_route(path, method):
    parts = path.strip("/").split("/")
    if len(parts) < 3 or parts[:2] != ["v1", "weddings"]:
        return False
    if method == "POST":
        return len(parts) == 4 and parts[3] in GUEST_POST
    return len(parts) == 3 or parts[3] in GUEST_GET


def git(root, *args):
    return subprocess.check_output(["git", "-C", str(root), *args], stderr=subprocess.DEVNULL)


def respond(handler, status, body, mime, policy):
    content = encode_response(body, mime)
    handler.send_response(status)
    handler.send_header("Content-Type", mime)
    handler.send_header("Content-Length", str(len(content)))
    handler.send_header("Cache-Control", "no-store")
    handler.send_header("Referrer-Policy", "no-referrer")
    handler.send_header("X-Content-Type-Options", "nosniff")
    handler.send_header("Content-Security-Policy", policy)
    handler.end_headers()
    handler.wfile.write(content)


class Art(Handler):
    def do_GET(self):
        if self.headers.get("Host") != f"{LOOPBACK}:{self.server.server_port}":
            return self.reply(403, {"error": "forbidden"})
        request_url = urlsplit(self.path)
        path = unquote(request_url.path).lstrip("/")
        adapter = self.server.bridge
        adapter_path = BRIDGE_PREFIX + adapter if adapter else None
        if path != adapter_path and (path.startswith(BRIDGE_PREFIX) or path not in self.server.assets):
            return self.reply(404, {"error": "not_found"})
        mime = mimetypes.guess_type(path)[0] or "application/octet-stream"
        policy = ("default-src 'none'; script-src 'self' 'unsafe-inline'; "
                  "style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; "
                  "font-src 'self' data:; media-src 'self' blob: data:; connect-src 'self'; "
                  "form-action 'none'; frame-src 'none'; base-uri 'self'; "
                  f"frame-ancestors http://{LOOPBACK}:{self.server.editor_port}")
        if path == adapter_path:
            blob = (UI / adapter).read_bytes()
            mime = "text/javascript; charset=utf-8"
        else:
            blob = git(self.server.root, "cat-file", "blob", f"{self.server.sha}:{path}")
            route = (path, request_url.query)
            if route in self.server.native_routes:
                blob = inject_native_preview(blob, self.server.editor_port, adapter, published=route in self.server.published_routes)
            elif (request_url.query == PRIVATE_QUERY and adapter == "foto-cotidiana-bridge.js"
                  and path in FOTO_SCRIPTS):
                blob = foto_preview_script(blob, path)
            elif (request_url.query == PRIVATE_QUERY and adapter == "blooming-garden-bridge.js"
                  and path == "blooming-garden/v1.6/candidate/language.js"):
                blob = replace_once(blob, b"script,style,#bg-language",
                                    b"script,style,#bg-language,[data-editor-copy]")
        return respond(self, 200, blob, mime, policy)

    def do_POST(self):
        return self.reply(405, {"error": "method_not_allowed"})


def replace_once(blob, before, after):
    if blob.count(before) != 1:
        raise ValueError("unexpected approved source structure")
    return blob.replace(before, after, 1)


def foto_preview_script(blob, path):
    before, after = FOTO_SCRIPTS[path]
    blob = replace_once(blob, before, after)
    if path.endswith("/sobre.js"):
        blob = replace_once(blob, b"date=document.querySelector('#weddingDate').textContent;",
                            b"date=document.querySelector('#weddingDate').textContent;return {first,second,date};}")
        blob = replace_once(blob, b"function ink(i){",
                            b"function ink(i){const {first,second,date}=envelopeIdentity();")
    return blob


def inject_native_preview(blob, editor_port, adapter="mediterranean-bridge.js", *, published=False):
    if adapter not in NATIVE_BRIDGES.values():
        raise ValueError("unexpected private preview adapter")
    # This derivative exists only in the private preview response, not in Git art.
    marker = b"</body>"
    if blob.count(marker) != 1:
        raise ValueError("unexpected approved HTML structure")
    adapter = (f'<script src="/{BRIDGE_PREFIX}{adapter}" '
               f'data-parent-origin="http://{LOOPBACK}:{editor_port}"></script>').encode("ascii")
    if b"/foto-cotidiana-bridge.js" in adapter:
        for path in FOTO_SCRIPTS:
            src = f'src="../js/{Path(path).name}"'.encode("ascii")
            private = src[:-1] + f'?{PRIVATE_QUERY}"'.encode("ascii")
            blob = replace_once(blob, src, private)
    if b"/blooming-garden-bridge.js" in adapter:
        blob = replace_once(blob, b'src="language.js"', b'src="language.js?melte-private-preview=1"')
        blob = replace_once(blob,
                            b"const deadline=new Date('2027-06-19T18:00:00+02:00').getTime(), countdown=",
                            b"const deadline=()=>window.melteGardenInstant??new Date('2027-06-19T18:00:00+02:00').getTime(), countdown=")
        blob = replace_once(blob, b"(deadline-Date.now())/60000", b"(deadline()-Date.now())/60000")
        blob = replace_once(blob, b"if(Date.now()>=deadline){countdown", b"if(Date.now()>=deadline()){countdown")
        blob = replace_once(blob, b"tick();setInterval(tick,15000);",
                            b"tick();setInterval(tick,15000);document.addEventListener('melte-private-date',tick);")
    if published:
        # Guest submission lives in the authenticated parent. Hide the sample RSVP forms in the artwork.
        adapter = (b"<style>#rsvpForm,#rsvp-form,#form,#bg-rsvp-form{display:none!important}</style>"
                   + adapter)
    return blob.replace(marker, adapter + marker, 1)


def private_url(url, marker=PRIVATE_QUERY):
    parts = urlsplit(url)
    query = parts.query + "&" + marker if parts.query else marker
    return urlunsplit(parts._replace(query=query))


def art_server(root, entries, editor_port, publication_demo):
    shas = {item["backup_commit"] for item in entries}
    if len(shas) != 1:
        raise ValueError("ambiguous backup")
    sha = shas.pop()
    if git(root, "rev-parse", "HEAD").decode().strip() != sha:
        raise ValueError(f"{root} no está en {sha}")
    for item in entries:
        blob = git(root, "rev-parse", f"{sha}:{item['source_path']}").decode().strip()
        if blob != item["source_git_blob"]:
            raise ValueError(f"El archivo aprobado no coincide para {item['id']}")
    listing = git(root, "ls-tree", "-r", "-z", sha).split(b"\0")
    assets = set()
    for entry in filter(None, listing):
        meta, name = entry.split(b"\t", 1)
        if meta.startswith((b"100644 blob ", b"100755 blob ")):
            path = name.decode("utf-8")
            if Path(path).suffix.lower() in WEB_ASSETS and not any(part.startswith(".") for part in path.split("/")):
                assets.add(path)
    server = ThreadingHTTPServer((LOOPBACK, 0), Art)
    server.root, server.sha, server.assets, server.editor_port = root, sha, assets, editor_port
    server.bridge = NATIVE_BRIDGES.get(entries[0]["identity"])
    server.native_routes = {
        (item["source_path"], urlsplit(private_url(item["demo_path"])).query)
        for item in entries if server.bridge
    }
    server.published_routes = {
        (item["source_path"], urlsplit(private_url(item["demo_path"], PUBLISHED_QUERY)).query)
        for item in entries if server.bridge and publication_demo
    }
    server.native_routes.update(server.published_routes)
    return server


class Workbench(Handler):
    def allowed_host(self):
        return self.headers.get("Host") == f"{LOOPBACK}:{self.server.server_port}"

    def do_GET(self):
        path = urlsplit(self.path).path
        if not self.allowed_host():
            return self.reply(403, {"error": "forbidden"})
        if path in STATIC or (self.server.publication_demo and path in GUEST_STATIC):
            file = UI / (STATIC.get(path) or GUEST_STATIC[path])
            mime = {".mjs": "text/javascript", ".html": "text/html", ".css": "text/css"}[file.suffix]
            return respond(self, 200, file.read_bytes(), mime + "; charset=utf-8", self.server.policy)
        if self.server.publication_demo and path.removeprefix("/") in CORE_STATIC:
            file = UI.parent / path.removeprefix("/")
            return respond(self, 200, file.read_bytes(), "text/javascript; charset=utf-8", self.server.policy)
        if path == "/catalog":
            return self.reply(200, {
                "entries": catalog(), "examples": self.server.examples,
                "native_examples": self.server.native_examples, "timezones": self.server.timezones,
                "publication": self.server.publication_demo,
                "published_examples": self.server.published_examples,
            })
        if editor_route(path) or (self.server.publication_demo and guest_route(path, "GET")):
            return super().do_GET()
        return self.reply(404, {"error": "not_found"})

    def do_POST(self):
        origin = self.headers.get("Origin")
        if not self.allowed_host() or origin not in (None, f"http://{LOOPBACK}:{self.server.server_port}"):
            return self.reply(403, {"error": "forbidden"})
        # The editor host exposes only its own routes; keep CORE admin/guest tools elsewhere.
        path = urlsplit(self.path).path
        if path.endswith("/editor/publish") and not self.server.publication_demo:
            return self.reply(404, {"error": "not_found"})
        if not editor_route(path) and not (self.server.publication_demo and guest_route(path, "POST")):
            return self.reply(404, {"error": "not_found"})
        return super().do_POST()


def workbench(core, port=0, roots=None, publication_demo=False):
    server = ThreadingHTTPServer((LOOPBACK, port), Workbench)
    children = []
    server.core, server.examples, server.native_examples = core, {}, {}
    server.publication_demo = publication_demo
    server.published_examples = {}
    try:
        for identity, path in (roots or {}).items():
            entries = [item for item in REGISTRY.values() if item["identity"] == identity]
            if not entries:
                raise ValueError(f"Identidad desconocida: {identity}")
            child = art_server(path, entries, server.server_port, publication_demo)
            children.append(child)
            for item in entries:
                example = f"http://{LOOPBACK}:{child.server_port}/{item['demo_path']}"
                server.examples[item["id"]] = example
                if child.bridge:
                    server.native_examples[item["id"]] = private_url(example)
                    if publication_demo:
                        server.published_examples[item["id"]] = private_url(example, PUBLISHED_QUERY)
        if publication_demo and set(server.published_examples) != set(REGISTRY):
            raise ValueError("publication staging requires all approved compositions")
        allowed = " ".join(f"http://{LOOPBACK}:{child.server_port}" for child in children) or "'none'"
        styles = "'self' 'unsafe-inline'" if publication_demo else "'self'"
        server.policy = (f"default-src 'none'; script-src 'self'; style-src {styles}; "
                         "connect-src 'self'; img-src 'self' blob:; base-uri 'none'; "
                         "frame-ancestors 'none'; form-action 'none'; "
                         f"frame-src {allowed}")
        from zoneinfo import available_timezones
        server.timezones = sorted(available_timezones() | {"UTC"})
        return server, children
    except BaseException:
        for child in children:
            child.server_close()
        server.server_close()
        raise


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("database", type=Path, help="SQLite privado para datos ficticios")
    parser.add_argument("--port", type=int, default=8097)
    parser.add_argument("--art", action="append", default=[], metavar="IDENTIDAD=WORKTREE")
    parser.add_argument("--new-demo", action="store_true", help="Crear una boda ficticia en una DB nueva")
    parser.add_argument("--publication-demo", action="store_true", help="Habilitar publicación y acceso invitado con datos ficticios")
    args = parser.parse_args()
    if args.publication_demo and not args.new_demo:
        parser.error("--publication-demo requiere --new-demo")
    args.database.parent.mkdir(parents=True, exist_ok=True)
    if args.new_demo and args.database.exists():
        parser.error("--new-demo requiere un archivo SQLite nuevo")
    core = Core(args.database)
    event = None
    if args.new_demo:
        event = core.wedding(core.bootstrap(), {
            "composition": "black-tie.editorial", "partner1": "Clara", "partner2": "Álex",
            "start": stamp(now() + dt.timedelta(days=90)),
            "timezone": "UTC", "language": "es",
        })
    roots = dict(item.split("=", 1) for item in args.art)
    if args.publication_demo:
        wedding, token = event["id"], event["couple_token"]
        event["guest_token"] = core.invite(token, wedding, "Invitada ficticia", 2)["guest_token"]
        core.add_menu(token, wedding, "Estándar")
    server, children = workbench(core, args.port, roots, args.publication_demo)
    for child in children:
        Thread(target=child.serve_forever, daemon=True).start()
    if event:
        print(json.dumps(event), flush=True)
    print(f"Editor de prueba: http://{LOOPBACK}:{server.server_port}/", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        for child in children:
            child.shutdown()
            child.server_close()
        server.server_close()


if __name__ == "__main__":
    main()
