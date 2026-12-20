"""HTTPS entrypoint for the isolated Phase 3 Worker."""
from urllib.parse import urlsplit

from workers import Response
from core_worker import Default as CoreWorker, failure
from phase3_config import APP_ORIGIN, ART_ORIGIN, CATALOG


FILES = {
    "/": "/index.html",
    "/invitacion": "/published.html",
    **{"/" + name: "/" + name for name in (
        "app.mjs", "style.css", "model.mjs", "native-preview.mjs", "published.mjs",
        "client.mjs", "launch.mjs", "family.mjs", "pilot.mjs", "guest-tools.mjs",
    )},
}
HEADERS = {
    "Cache-Control": "no-store",
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex, nofollow",
    "Content-Security-Policy": (
        "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; "
        "connect-src 'self'; img-src 'self' blob:; base-uri 'none'; "
        f"frame-ancestors 'none'; form-action 'none'; frame-src {ART_ORIGIN}"
    ),
}


class Default(CoreWorker):
    async def fetch(self, request):
        url = urlsplit(request.url)
        if f"{url.scheme}://{url.netloc}" != APP_ORIGIN:
            return failure(404, "not_found")
        if request.method == "GET" and url.path == "/catalog":
            return Response.json(CATALOG, headers=HEADERS)
        if request.method == "GET" and url.path in FILES:
            asset = await self.env.ASSETS.fetch(APP_ORIGIN + FILES[url.path])
            headers = dict(HEADERS)
            content_type = asset.headers.get("Content-Type")
            if content_type:
                headers["Content-Type"] = content_type
            return Response(await asset.bytes(), status=asset.status, headers=headers)
        if url.path in {"/healthz", "/v1/weddings"} or url.path.startswith("/v1/weddings/"):
            if request.method == "POST" and request.headers.get("Origin") not in (None, APP_ORIGIN):
                return failure(403, "forbidden")
            binding = getattr(self.env, "CORE_DB", None)
            if str(getattr(binding, "user", None)) != "melte_fase3_staging_worker":
                return failure(503, "core_unavailable")
            return await super().fetch(request)
        return failure(404, "not_found")
