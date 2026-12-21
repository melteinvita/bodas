"""Cloudflare Python Worker transport, no business rules or embedded credentials."""
import asyncio
from psycopg.conninfo import make_conninfo
from workers import Response, WorkerEntrypoint, wsgi
from pyodide.ffi import run_sync, to_js
from js import fetch as js_fetch, Object, scheduler
from pg import PgCore
from photo_store import SupabasePhotoStore, MAX
from server_wsgi import create_app

_lock = asyncio.Lock()


class WorkerPhotoStore(SupabasePhotoStore):
    """Reuse the existing authenticated object contract with Workers' Fetch API."""
    def _request(self, method, path, body=None, mime=None):
        headers = dict(self.headers)
        if mime:
            headers["Content-Type"] = mime
        if method == "POST":
            headers["x-upsert"] = "false"
        options = {"method": method, "headers": headers, "redirect": "manual"}
        if body is not None:
            options["body"] = to_js(body)
        async def send():
            response = await js_fetch(self.base + path, to_js(options, dict_converter=Object.fromEntries))
            if not 200 <= response.status < 300:
                raise OSError("Private storage operation failed")
            buffer = await response.arrayBuffer()
            return bytes(buffer.to_py())
        result = run_sync(send())
        if len(result) > MAX:
            raise ValueError("Oversized storage response")
        return result

class StartupError(Exception):
    def __init__(self, stage, cause):
        self.stage = stage
        self.kind = type(cause).__name__
        # pg8000 can expose a SQLSTATE dictionary. Do not return or log message strings.
        detail = cause.args[0] if cause.args else None
        state = detail.get("C", "") if isinstance(detail, dict) else ""
        self.state = state if isinstance(state, str) and len(state) == 5 and state.isalnum() else None

def runtime_core(env, expected_role=None):
    hd = env.CORE_DB
    # Hyperdrive terminates the upstream TLS connection; never use postgres or service_role.
    dsn = make_conninfo(host=str(hd.host), port=int(hd.port), user=str(hd.user),
                        password=str(hd.password), dbname=str(hd.database),
                        sslmode="disable", connect_timeout=10)
    try:
        store = WorkerPhotoStore(str(env.CORE_SUPABASE_URL),
                                 str(env.CORE_SUPABASE_STORAGE_SECRET))
    except Exception as exc:
        raise StartupError("storage_config", exc) from None
    core = PgCore(dsn, photo_store=store)
    try:
        core.assert_runtime_role(expected_role)
    except Exception as exc:
        raise StartupError("database", exc) from None
    return core

def failure(status, error):
    return Response.json({"error": error}, status=status, headers={
        "Cache-Control":"no-store", "X-Content-Type-Options":"nosniff",
        "Referrer-Policy":"no-referrer"})

class Default(WorkerEntrypoint):
    expected_database_role = None

    async def fetch(self, request):
        # The existing WSGI route enforces the full bearer and authorization policy.
        try:
            length = request.headers.get("Content-Length")
            if length is not None and not 0 <= int(length) <= MAX:
                return failure(413, "too_large")
        except (ValueError,TypeError):
            return failure(400, "invalid_request")
        try:
            # Keep each waiting invocation alive with its own Workers timer.
            for _ in range(240):
                if not _lock.locked():
                    break
                await scheduler.wait(50)
            else:
                return failure(503, "core_unavailable")
            async with _lock:
                try:
                    core = runtime_core(self.env, self.expected_database_role)
                except StartupError:
                    raise
                except Exception as exc:
                    raise StartupError("bindings", exc) from None
                try:
                    return await wsgi.fetch(create_app(core), request, self.env)
                except Exception as exc:
                    raise StartupError("transport", exc) from None
        except Exception:
            return failure(503, "core_unavailable")
