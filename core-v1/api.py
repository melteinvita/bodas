"""Loopback-only HTTP transport for the isolated development bank."""
import argparse,json,sqlite3,os,pathlib
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from urllib.parse import urlsplit
from core import Core,Denied,Conflict
class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args):pass # no bearer tokens or personal data in logs
    def reply(self,status,data,mime="application/json"):
        b=json.dumps(data,ensure_ascii=False).encode() if mime=="application/json" else data
        self.send_response(status);self.send_header("Content-Type",mime);self.send_header("Content-Length",str(len(b)));self.send_header("Cache-Control","no-store");self.send_header("X-Content-Type-Options","nosniff");self.end_headers();self.wfile.write(b)
    def do_GET(self):self.run_call("GET")
    def do_POST(self):self.run_call("POST")
    def run_call(self,method):
        try:
            token=self.headers.get("Authorization","")
            if not token.startswith("Bearer "):raise Denied()
            t=token[7:];parts=urlsplit(self.path).path.strip("/").split("/")
            c=self.server.core
            if parts[:2]!=["v1","weddings"]:return self.reply(404,{"error":"not_found"})
            payload={}
            if method=="POST":
                n=int(self.headers.get("Content-Length","0"))
                if not 0<=n<=5_000_000:return self.reply(413,{"error":"too_large"})
                raw=self.rfile.read(n)
                if self.headers.get("Content-Type","").startswith("application/json"):payload=json.loads(raw)
            if len(parts)==2 and method=="POST":return self.reply(201,c.wedding(t,payload))
            if len(parts)<3:return self.reply(404,{"error":"not_found"})
            w=parts[2];action=parts[3] if len(parts)>3 else ""
            if method=="GET":
                if action=="":return self.reply(200,c.read(t,w))
                if action=="gallery":return self.reply(200,c.gallery(t,w))
                if action=="memories":return self.reply(200,c.memories(t,w))
                if action=="songs":return self.reply(200,c.songs(t,w))
                if action=="calendar":return self.reply(200,c.calendar(t,w).encode(),"text/calendar; charset=utf-8")
                if action=="photo" and len(parts)==5:
                    mime,b=c.image(t,w,parts[4]);return self.reply(200,b,mime)
            if method=="POST":
                actions={"invite":c.invite,"menu":c.add_menu,"rsvp":c.rsvp,"table":c.table,"seat":c.seat,"song":c.song,"memory":c.memory,"moderate":c.moderate,"thanks":c.thanks,"art":c.edit_art,"revoke":c.revoke,"remove_song":c.remove_song,"publish":c.publish}
                if action=="photo":result=c.photo(t,w,raw,self.headers.get("Content-Type",""))
                elif action=="service":result=c.grant_service(t,w)
                elif action in actions:result=actions[action](t,w,**payload)
                else:return self.reply(404,{"error":"not_found"})
                return self.reply(200,{"result":result})
            return self.reply(404,{"error":"not_found"})
        except Denied:return self.reply(403,{"error":"forbidden"})
        except (Conflict,sqlite3.IntegrityError):return self.reply(409,{"error":"conflict"})
        except (ValueError,TypeError,KeyError,AttributeError):return self.reply(400,{"error":"invalid_request"})
        except Exception:return self.reply(500,{"error":"server_error"})
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("database");p.add_argument("--bootstrap",action="store_true");p.add_argument("--port",type=int,default=8091);p.add_argument("--postgres",action="store_true",help="Use CORE_DSN and database argument as private media directory");a=p.parse_args()
    if a.postgres:
        from pg import PgCore
        core=PgCore(os.environ["CORE_DSN"],pathlib.Path(a.database))
    else: core=Core(a.database)
    if a.bootstrap:print(core.bootstrap())
    else:
        s=ThreadingHTTPServer(("127.0.0.1",a.port),Handler);s.core=core;s.serve_forever()
