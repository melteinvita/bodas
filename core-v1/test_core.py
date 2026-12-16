import tempfile,unittest,datetime as dt,sqlite3
from pathlib import Path
from core import Core,Denied,Conflict,REGISTRY,now,stamp
class Test(unittest.TestCase):
 def setUp(self):
  self.tmp=tempfile.TemporaryDirectory();self.path=Path(self.tmp.name)/"test.db";self.core=Core(self.path);self.a=self.core.bootstrap()
  def event(comp):return self.core.wedding(self.a,{"composition":comp,"partner1":"Demo","partner2":"Test","timezone":"UTC","start":stamp(now()-dt.timedelta(days=1)),"published":True})
  self.w1=event(next(iter(REGISTRY)));self.w2=event(list(REGISTRY)[-1]);self.w=self.w1["id"];self.c=self.w1["couple_token"];self.g=self.core.invite(self.c,self.w,"Group",2);self.t=self.g["guest_token"]
 def tearDown(self):self.tmp.cleanup()
 def test_isolation(self):
  for token in (self.t,self.c):
   with self.assertRaises(Denied):self.core.read(token,self.w2["id"])
  with self.assertRaises(Denied):self.core.invite(self.t,self.w,"Wrong",1)
 def test_rsvp_menu_and_persistence(self):
  menu=self.core.add_menu(self.c,self.w,"Veg")
  people=[{"slot":0,"name":"A","status":"yes","menu_id":menu,"allergy":"nuts"},{"slot":1,"name":"B","status":"yes"}]
  self.core.rsvp(self.t,self.w,people);self.core.rsvp(self.t,self.w,people)
  self.assertEqual(len(Core(self.path).read(self.t,self.w)["rsvp"]),2)
  with self.assertRaises(ValueError):self.core.rsvp(self.t,self.w,people+[{"slot":2,"name":"C","status":"yes"}])
  with self.assertRaises(sqlite3.IntegrityError):self.core.rsvp(self.t,self.w,[{"slot":0,"name":"A","status":"yes","menu_id":"foreign"}])
  table=self.core.table(self.c,self.w,"One",1);self.core.seat(self.c,self.w,self.g["id"],0,table)
  with self.assertRaises(Conflict):self.core.seat(self.c,self.w,self.g["id"],1,table)
 def test_music_memory_thanks(self):
  self.core.song(self.t,self.w,"Song","Artist")
  with self.assertRaises(sqlite3.IntegrityError):self.core.song(self.t,self.w,"song","artist")
  self.core.memory(self.t,self.w,"message","hello");self.core.memory(self.t,self.w,"capsule","secret",stamp(now()+dt.timedelta(days=1)))
  self.assertEqual([x["body"] for x in self.core.memories(self.c,self.w)],["hello"])
  with self.assertRaises(Denied):self.core.memories(self.t,self.w)
  self.core.thanks(self.c,self.w,self.g["id"],"thank you",stamp(now()-dt.timedelta(seconds=1)))
  self.assertEqual(self.core.read(self.t,self.w)["thanks"],"thank you")
 def test_photo(self):
  # Signature-only fixture, not a valid complete photo.
  i=self.core.photo(self.t,self.w,b"\x89PNG\r\n\x1a\nfixture","image/png");s=self.core.grant_service(self.c,self.w)
  self.assertEqual(self.core.gallery(s,self.w),[])
  self.core.moderate(self.c,self.w,i,"approved");self.assertEqual(self.core.gallery(s,self.w)[0]["id"],i)
  with self.assertRaises(Denied):self.core.image(self.w2["couple_token"],self.w2["id"],i)
 def test_registry(self):
  self.assertEqual(len(REGISTRY),21);self.assertEqual(len({x["identity"] for x in REGISTRY.values()}),7)
  for comp in REGISTRY:
   event=self.core.wedding(self.a,{"composition":comp,"partner1":"X","partner2":"Y","timezone":"UTC","start":stamp(now()),"published":True})
   self.assertEqual(self.core.read(event["couple_token"],event["id"])["composition"],comp)
 def test_temporal_and_revocation(self):
  event=self.core.wedding(self.a,{"composition":next(iter(REGISTRY)),"partner1":"X","partner2":"Y","timezone":"UTC","start":stamp(now()+dt.timedelta(days=1)),"published":True})
  w=event["id"];c=event["couple_token"];g=self.core.invite(c,w,"Guest",1)["guest_token"]
  self.core.memory(g,w,"message","private")
  self.assertEqual(self.core.memories(c,w),[])
  self.core.revoke(c,w,g)
  with self.assertRaises(Denied):self.core.read(g,w)
 def test_http(self):
  import threading,urllib.request,urllib.error
  from http.server import ThreadingHTTPServer
  from api import Handler
  s=ThreadingHTTPServer(("127.0.0.1",0),Handler);s.core=self.core
  thread=threading.Thread(target=s.serve_forever,daemon=True);thread.start()
  try:
   base="http://127.0.0.1:"+str(s.server_port)+"/v1/weddings/"
   req=urllib.request.Request(base+self.w,headers={"Authorization":"Bearer "+self.t})
   self.assertEqual(urllib.request.urlopen(req).status,200)
   req=urllib.request.Request(base+self.w2["id"],headers={"Authorization":"Bearer "+self.t})
   with self.assertRaises(urllib.error.HTTPError) as e:urllib.request.urlopen(req)
   self.assertEqual(e.exception.code,403)
   req=urllib.request.Request(base+self.w+"/calendar",headers={"Authorization":"Bearer "+self.t})
   self.assertIn(b"BEGIN:VEVENT",urllib.request.urlopen(req).read())
  finally:s.shutdown();s.server_close();thread.join()
if __name__=="__main__":unittest.main()
