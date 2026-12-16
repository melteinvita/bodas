"""WSGI entrypoint for a trusted same-origin TLS reverse proxy; no test bootstrap endpoint."""
import os,pathlib
from http import HTTPStatus
from api import dispatch,encode_response,MAX_BODY
def create_app(core=None):
    if core is None:
        from pg import PgCore
        dsn=os.environ["CORE_DSN"]
        if os.environ.get("CORE_STORAGE")=="supabase":
            from photo_store import SupabasePhotoStore
            core=PgCore(dsn,photo_store=SupabasePhotoStore(os.environ["CORE_SUPABASE_URL"],os.environ["CORE_SUPABASE_STORAGE_SECRET"]))
        else:
            media=pathlib.Path(os.environ["CORE_MEDIA_DIR"]).resolve()
            if not media.is_dir():raise RuntimeError("Private persistent media directory is required")
            core=PgCore(dsn,media)
        core.assert_runtime_role()
    def application(environ,start_response):
        method=environ.get("REQUEST_METHOD","")
        path=environ.get("PATH_INFO","")
        if path=="/healthz" and method=="GET":
            code,data,mime=200,{"status":"ok"},"application/json"
        else:
            try:
                n=int(environ.get("CONTENT_LENGTH") or "0")
                if not 0<=n<=MAX_BODY:code,data,mime=413,{"error":"too_large"},"application/json"
                elif method=="POST" and not environ.get("CONTENT_LENGTH"):code,data,mime=411,{"error":"length_required"},"application/json"
                else:
                    raw=environ["wsgi.input"].read(n) if method=="POST" else b""
                    if method=="POST" and len(raw)!=n:code,data,mime=400,{"error":"invalid_request"},"application/json"
                    else:
                        headers={"Authorization":environ.get("HTTP_AUTHORIZATION",""),"Content-Type":environ.get("CONTENT_TYPE","")}
                        code,data,mime=dispatch(core,method,path,headers,raw)
            except (ValueError,KeyError):code,data,mime=400,{"error":"invalid_request"},"application/json"
        body=encode_response(data,mime)
        start_response(str(code)+" "+HTTPStatus(code).phrase,[("Content-Type",mime),("Content-Length",str(len(body))),("Cache-Control","no-store"),("X-Content-Type-Options","nosniff"),("Referrer-Policy","no-referrer")])
        return [body]
    return application
