"""Disposable loopback runner. Never serves a deployed invitation or real data."""
import argparse, datetime as dt, json, mimetypes, pathlib
from urllib.parse import urlsplit,unquote
from http.server import ThreadingHTTPServer
from api import Handler
from core import Core,REGISTRY,now,stamp
ROOT=pathlib.Path(__file__).parent
HOOK="\n// CORE test-only configuration hook injected into the response, not the approved file.\nwindow.MeltePilotConfig=function(data){\n const zone=data.data.timezone;\n const local=Object.fromEntries(new Intl.DateTimeFormat(\"en-GB\",{timeZone:zone,year:\"numeric\",month:\"2-digit\",day:\"2-digit\",hour:\"2-digit\",minute:\"2-digit\",hourCycle:\"h23\"}).formatToParts(new Date(data.start)).map(p=>[p.type,p.value]));\n cfg.name1=data.data.partner1; cfg.name2=data.data.partner2;\n cfg.date=local.year+\"-\"+local.month+\"-\"+local.day; cfg.time=local.hour+\":\"+local.minute;\n cfg.language=data.data.language===\"val\"?\"va\":data.data.language||\"es\"; cfg.phase=\"auto\";\n phase=function(){const n=Date.now(),start=Date.parse(data.start);return n<start?\"before\":n<start+8*3600000?\"during\":n<Date.parse(data.expires)?\"after\":\"expired\"};\n const originalPhase=renderPhase;\n renderPhase=function(){\n  originalPhase();const stage=phase();\n  document.getElementById(\"albumControls\").hidden=stage===\"before\"||stage===\"expired\";\n  if(data.thanks&&stage===\"after\")document.getElementById(\"memoryText\").textContent=data.thanks;\n };\n render();\n};\n"
class Preview(Handler):
    def do_GET(self):
        path=unquote(urlsplit(self.path).path)
        if path.startswith("/v1/"):return super().do_GET()
        if path.startswith("/__core/"):
            name=path.rsplit("/",1)[-1]
            if name not in ("pilot.mjs","family.mjs","client.mjs","guest-tools.mjs","launch.mjs"):return self.reply(404,{"error":"not_found"})
            return self.reply(200,(ROOT/name).read_bytes(),"text/javascript")
        root=self.server.art_root
        f=(root/path.lstrip("/")).resolve()
        if not f.is_relative_to(root) or not f.is_file() or any(p.startswith(".") for p in f.relative_to(root).parts):
            return self.reply(404,{"error":"not_found"})
        kind=mimetypes.guess_type(f.name)[0] or "application/octet-stream"
        blob=f.read_bytes()
        if f.name=="olive.js" and f.parent.name=="candidate-core":
            blob+=HOOK.encode("utf-8");kind="text/javascript"
        return self.reply(200,blob,kind)
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("art_root");p.add_argument("private_dir");p.add_argument("--port",type=int,default=8091);p.add_argument("--identity",default="mediterranean-organic");a=p.parse_args()
    private=pathlib.Path(a.private_dir).resolve();private.mkdir(parents=True,exist_ok=True)
    art=pathlib.Path(a.art_root).resolve()
    if private.is_relative_to(art):raise ValueError("private data must be outside art root")
    core=Core(private/"demo.sqlite"); admin=core.bootstrap();sessions=[];guest_tools=[]
    for comp in [k for k in REGISTRY if k.startswith(a.identity+".")]:
        start=now()+dt.timedelta(days=30)
        event=core.wedding(admin,{"composition":comp,"partner1":"Demo Uno","partner2":"Demo Dos","timezone":"Europe/Madrid","language":"es","start":stamp(start),"capsule_unlock":stamp(start+dt.timedelta(days=7)),"published":True})
        for menu in ("standard","vegetarian","vegan","child"):core.add_menu(event["couple_token"],event["id"],menu)
        guest=core.invite(event["couple_token"],event["id"],"Invitado Ficticio",2)
        sessions.append({"composition":comp,"wedding":event["id"],"token":guest["guest_token"],"path":REGISTRY[comp]["demo_path"]})
        start_after=now()-dt.timedelta(hours=1)
        past=core.wedding(admin,{"composition":comp,"partner1":"Demo","partner2":"Album","timezone":"Europe/Madrid","language":"es","start":stamp(start_after),"published":True})
        past_guest=core.invite(past["couple_token"],past["id"],"Invitado Ficticio",1)
        core.thanks(past["couple_token"],past["id"],past_guest["id"],"Gracias ficticias",stamp(start_after+dt.timedelta(minutes=1)))
        service=core.grant_service(past["couple_token"],past["id"])
        guest_tools.append({"before":sessions[-1],"after":{"composition":comp,"wedding":past["id"],"token":past_guest["guest_token"],"path":REGISTRY[comp]["demo_path"],"couple":past["couple_token"],"service":service}})
    (private/"guest-tools.json").write_text(json.dumps(guest_tools),encoding="utf-8")
    (private/"sessions.json").write_text(json.dumps(sessions),encoding="utf-8")
    if a.identity=="mediterranean-organic":
        start=now()-dt.timedelta(hours=1);comp="mediterranean-organic.roots"
        event=core.wedding(admin,{"composition":comp,"partner1":"Demo","partner2":"Gallery","timezone":"Europe/Madrid","language":"es","start":stamp(start),"published":True})
        guest=core.invite(event["couple_token"],event["id"],"Invitado Ficticio",1)
        service=core.grant_service(event["couple_token"],event["id"])
        (private/"gallery.json").write_text(json.dumps({"composition":comp,"wedding":event["id"],"token":guest["guest_token"],"couple":event["couple_token"],"service":service,"path":REGISTRY[comp]["demo_path"]}),encoding="utf-8")
    s=ThreadingHTTPServer(("127.0.0.1",a.port),Preview);s.core=core;s.art_root=art;s.serve_forever()
