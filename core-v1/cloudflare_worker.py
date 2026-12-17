"""Cloudflare Python Worker transport, no business rules or embedded credentials."""
import asyncio
from psycopg.conninfo import make_conninfo
from workers import Response, WorkerEntrypoint, wsgi
from pyodide.ffi import run_sync, to_js
from js import fetch as js_fetch, Object
from pg import PgCore
from urllib.parse import urlsplit
from photo_store import SupabasePhotoStore, MAX
from server_wsgi import create_app

_lock = asyncio.Lock()

class StorageStatus(OSError):
    def __init__(self, status):
        self.status = int(status)
        super().__init__("Private storage operation failed")

class DiagnosticCore(PgCore):
    def photo(self, t, w, blob, mime):
        try:
            return super().photo(t, w, blob, mime)
        except Exception as exc:
            if w != "b8d923d6-c284-4696-9cc3-a2625ed49a31":
                raise
            import traceback
            frames = traceback.extract_tb(exc.__traceback__)
            reason = {"kind": type(exc).__name__, "frame": frames[-1].name if frames else "unknown"}
            if isinstance(exc, StorageStatus):
                reason["http"] = exc.status
            msg = str(exc).lower()
            for word in ("not supported", "suspend", "javascript", "pyodide", "memory", "cpu", "module", "permission", "timeout", "fetch", "bytes"):
                if word in msg:
                    reason["category"] = word
                    break
            return {"qa_photo_error": reason}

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
                raise StorageStatus(response.status)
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

def runtime_core(env):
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
    core = DiagnosticCore(dsn, photo_store=store)
    try:
        core.assert_runtime_role()
    except Exception as exc:
        raise StartupError("database", exc) from None
    return core

def failure(status, error):
    return Response.json({"error": error}, status=status, headers={
        "Cache-Control":"no-store", "X-Content-Type-Options":"nosniff",
        "Referrer-Policy":"no-referrer"})

_PHASE2_HTML = "<!doctype html><meta charset=\"utf-8\"><title>CORE staging — una prueba</title><h1>Prueba funcional aislada CORE</h1><label>Credencial temporal de prueba <input id=\"nonce\" type=\"password\" autocomplete=\"off\"></label> <button id=\"go\">Ejecutar prueba</button><pre id=\"result\">Pendiente</pre><script>\nconst A=\"d43d9bb8-3bab-4e25-bad5-4ba82a77f59f\",B=\"b8d923d6-c284-4696-9cc3-a2625ed49a31\", base=\"/v1/weddings/\", out=document.querySelector(\"#result\");\ndocument.querySelector(\"#go\").onclick=async()=>{\nconst n=document.querySelector(\"#nonce\").value.trim();document.querySelector(\"#nonce\").value=\"\";document.querySelector(\"#go\").disabled=true;\nconst a=n+\"a\",b=n+\"b\", checks=[];let stage=\"\", photo=null, ga,gb; function mark(s){checks.push(s);out.textContent=JSON.stringify({passed:checks,stage},null,2)}\nasync function call(w,t,action=\"\",data,expect=200,raw=false){\nconst headers={Authorization:\"Bearer \"+t};let opt={headers};if(data!==undefined){opt.method=\"POST\";if(data instanceof Blob){headers[\"Content-Type\"]=data.type;opt.body=data}else{headers[\"Content-Type\"]=\"application/json\";opt.body=JSON.stringify(data)}}\nconst res=await fetch(base+w+(action?\"/\"+action:\"\"),opt); if(res.status!==expect)throw Error(\"HTTP \"+res.status+\" expected \"+expect);if(raw)return res;if(expect!==200&&expect!==201)return null;return res.json()}\nasync function cleanup(){const r=await fetch(\"/__phase2_cleanup\",{method:\"POST\",headers:{Authorization:\"Bearer \"+b,\"Content-Type\":\"application/json\"},body:\"{}\"});if(!r.ok)throw Error(\"cleanup HTTP \"+r.status);}\ntry{\nstage=\"photo private upload\";ga=(await call(A,a,\"invite\",{name:\"Invitado aislamiento QA\",seats:1})).result;gb=(await call(B,b,\"invite\",{name:\"Invitado foto QA\",seats:1})).result;const canvas=document.createElement(\"canvas\");canvas.width=32;canvas.height=32;const ctx=canvas.getContext(\"2d\");ctx.fillStyle=\"#748291\";ctx.fillRect(0,0,32,32);const blob=await new Promise(r=>canvas.toBlob(r,\"image/jpeg\",.9));photo=(await call(B,gb.guest_token,\"photo\",blob)).result;if(typeof photo!==\"string\")throw Error(JSON.stringify(photo));const pending=await call(B,b,\"gallery\");if(!pending.some(x=>x.id===photo&&x.state===\"pending\"))throw Error(\"pending gallery\");mark(stage);\nstage=\"moderation projection download isolation\";await call(B,b,\"moderate\",{i:photo,state:\"approved\"});const service=(await call(B,b,\"service\",{})).result;const gallery=await call(B,service,\"gallery\");if(!gallery.some(x=>x.id===photo&&x.state===\"approved\"))throw Error(\"projection\");const res=await call(B,service,\"photo/\"+photo,undefined,200,true);if(!res.headers.get(\"content-type\").includes(\"image/jpeg\")||(await res.arrayBuffer()).byteLength<16)throw Error(\"photo bytes\");await call(B,ga.guest_token,\"photo/\"+photo,undefined,403);mark(stage);\nstage=\"thanks and revocation\";await call(B,b,\"thanks\",{g:gb.id,body:\"Gracias QA\",publish:new Date(Date.now()-1000).toISOString()});if((await call(B,gb.guest_token)).thanks!==\"Gracias QA\")throw Error(\"thanks visibility\");await call(B,b,\"revoke\",{token:gb.guest_token});await call(B,gb.guest_token,\"\",undefined,403);mark(stage);\n}catch(e){out.textContent=JSON.stringify({passed:checks,failed:stage,error:e.message},null,2);try{await cleanup();out.textContent+=\"\\nCLEANUP_OK\"}catch{out.textContent+=\"\\nCLEANUP_FAILED\"}return}\ntry{await cleanup();out.textContent=JSON.stringify({passed:checks,cleanup:\"ok\",status:\"PASS\"},null,2)}catch(e){out.textContent=JSON.stringify({passed:checks,cleanup:\"failed\",error:e.message},null,2)}\n};\n</script>"
_PHASE2_B = "b8d923d6-c284-4696-9cc3-a2625ed49a31"

class Default(WorkerEntrypoint):
    async def fetch(self, request):
        path = urlsplit(str(request.url)).path
        if path == "/__phase2_test" and request.method == "GET":
            return Response(_PHASE2_HTML, headers={"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","Referrer-Policy":"no-referrer"})
        if path == "/__phase2_cleanup" and request.method == "POST":
            try:
                auth = request.headers.get("Authorization") or ""
                async with _lock:
                    c = runtime_core(self.env)
                    with c.tx() as tx:
                        c._auth(tx, auth[7:] if auth.startswith("Bearer ") else "", _PHASE2_B, ("couple",))
                        ids = [row["id"] for row in tx.execute("SELECT id FROM photo WHERE wedding=?", (_PHASE2_B,))]
                    for i in ids:
                        c.photo_store.delete(_PHASE2_B, i)
                return Response.json({"status":"ok"})
            except Exception:
                return failure(403, "cleanup_denied")
        # The existing WSGI route enforces the full bearer and authorization policy.
        # Serialize synchronous DB work in the isolate as required by Python Workers.
        try:
            length = request.headers.get("Content-Length")
            if length is not None and not 0 <= int(length) <= MAX:
                return failure(413, "too_large")
        except (ValueError,TypeError):
            return failure(400, "invalid_request")
        try:
            async with _lock:
                try:
                    core = runtime_core(self.env)
                except StartupError:
                    raise
                except Exception as exc:
                    raise StartupError("bindings", exc) from None
                try:
                    return await wsgi.fetch(create_app(core), request, self.env)
                except Exception as exc:
                    raise StartupError("transport", exc) from None
        except StartupError as exc:
            # Temporary staging health diagnostic: no exception strings, hostnames or credentials.
            if request.method == "GET" and str(request.url).split("?", 1)[0].endswith("/healthz"):
                diagnostic = {"error": "core_unavailable", "stage": exc.stage, "kind": exc.kind}
                if exc.state:
                    diagnostic["sqlstate"] = exc.state
                return Response.json(diagnostic, status=503, headers={"Cache-Control":"no-store"})
            return failure(503, "core_unavailable")
        except Exception:
            return failure(503, "core_unavailable")
