"""Shared HTTP routing and isolated loopback preview transport."""
import argparse,json,sqlite3,os,pathlib
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from urllib.parse import urlsplit
from core import Core,Denied,Conflict
MAX_BODY=5_000_000
def dispatch(c,method,path,headers,raw=b""):
    """Transport-independent CORE API. Neither transport contains business rules."""
    def out(code,data,mime="application/json"):return code,data,mime
    try:
        if method not in ("GET","POST"):return out(405,{"error":"method_not_allowed"})
        token=headers.get("Authorization","")
        if not token.startswith("Bearer "):raise Denied()
        t=token[7:];parts=urlsplit(path).path.strip("/").split("/")
        if parts[:2]!=["v1","weddings"]:return out(404,{"error":"not_found"})
        if len(raw)>MAX_BODY:return out(413,{"error":"too_large"})
        action=parts[3] if len(parts)>3 else ""
        if action=="published-invitation" and method=="GET" and len(parts) in (4,6):
            from editor_publication import guest
            return guest(c,t,parts[2],parts[4:])
        if len(parts) >= 4 and action in ("editor","editor-photo"):
            from editor import dispatch as dispatch_editor
            result = dispatch_editor(c,method,t,parts[2],parts[3:],headers,raw)
            return result or out(404,{"error":"not_found"})
        payload={}
        if method=="POST" and raw and action!="photo":
            if not headers.get("Content-Type","").startswith("application/json"):return out(415,{"error":"unsupported_media_type"})
            payload=json.loads(raw)
            if not isinstance(payload,dict):raise ValueError("JSON object required")
        if len(parts)==2 and method=="POST":return out(201,c.wedding(t,payload))
        if len(parts)<3 or len(parts)>5:return out(404,{"error":"not_found"})
        w=parts[2]
        if method=="GET":
            if len(parts)==3:return out(200,c.read(t,w))
            if len(parts)==4:
                if action=="gallery":return out(200,c.gallery(t,w))
                if action=="memories":return out(200,c.memories(t,w))
                if action=="songs":return out(200,c.songs(t,w))
                if action=="calendar":return out(200,c.calendar(t,w).encode(),"text/calendar; charset=utf-8")
            if action=="photo" and len(parts)==5:
                mime,b=c.image(t,w,parts[4]);return out(200,b,mime)
        if method=="POST" and len(parts)==4:
            actions={"invite":c.invite,"menu":c.add_menu,"rsvp":c.rsvp,"table":c.table,"seat":c.seat,"song":c.song,"memory":c.memory,"moderate":c.moderate,"thanks":c.thanks,"art":c.edit_art,"revoke":c.revoke,"remove_song":c.remove_song,"publish":c.publish}
            if action=="photo":result=c.photo(t,w,raw,headers.get("Content-Type",""))
            elif action=="service":result=c.grant_service(t,w)
            elif action=="couple_session":result=c.couple_session(t,w)
            elif action in actions:result=actions[action](t,w,**payload)
            else:return out(404,{"error":"not_found"})
            return out(200,{"result":result})
        return out(404,{"error":"not_found"})
    except Denied:return out(403,{"error":"forbidden"})
    except (Conflict,sqlite3.IntegrityError):return out(409,{"error":"conflict"})
    except (ValueError,TypeError,KeyError,AttributeError):return out(400,{"error":"invalid_request"})
    except Exception:return out(500,{"error":"server_error"})
def encode_response(data,mime):
    return json.dumps(data,ensure_ascii=False).encode() if mime=="application/json" else data
class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def reply(self,status,data,mime="application/json"):
        b=encode_response(data,mime)
        self.send_response(status);self.send_header("Content-Type",mime);self.send_header("Content-Length",str(len(b)));self.send_header("Cache-Control","no-store");self.send_header("X-Content-Type-Options","nosniff");self.send_header("Referrer-Policy","no-referrer");self.end_headers();self.wfile.write(b)
    def do_GET(self):self.run_call("GET")
    def do_POST(self):self.run_call("POST")
    def run_call(self,method):
        try:n=int(self.headers.get("Content-Length","0"))
        except ValueError:return self.reply(400,{"error":"invalid_request"})
        if not 0<=n<=MAX_BODY:return self.reply(413,{"error":"too_large"})
        if self.headers.get("Transfer-Encoding"):return self.reply(400,{"error":"invalid_request"})
        raw=self.rfile.read(n) if method=="POST" else b""
        return self.reply(*dispatch(self.server.core,method,self.path,self.headers,raw))
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("database");g=p.add_mutually_exclusive_group();g.add_argument("--bootstrap",action="store_true");g.add_argument("--rotate-admin",action="store_true");p.add_argument("--port",type=int,default=8091);p.add_argument("--postgres",action="store_true",help="Use CORE_DSN and database argument as private media directory");a=p.parse_args()
    if a.postgres:
        from pg import PgCore
        core=PgCore(os.environ["CORE_DSN"],pathlib.Path(a.database))
    else: core=Core(a.database)
    if a.bootstrap:print(core.bootstrap())
    elif a.rotate_admin:print(core.rotate_admin())
    else:
        s=ThreadingHTTPServer(("127.0.0.1",a.port),Handler);s.core=core;s.serve_forever()
