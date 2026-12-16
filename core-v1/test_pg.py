import datetime as dt,os,tempfile,unittest
from pathlib import Path
from pg import PgCore
from core import Denied,now,stamp
class TestPG(unittest.TestCase):
 def test_persistence_and_rls(self):
  with tempfile.TemporaryDirectory() as tmp:
   core=PgCore(os.environ["CORE_DSN"],Path(tmp)/"media");a=core.bootstrap()
   def event(comp):return core.wedding(a,{"composition":comp,"partner1":"Demo","partner2":"Test","timezone":"UTC","start":stamp(now()+dt.timedelta(days=1)),"published":True})
   w1=event("black-tie.editorial");w2=event("after-midnight.vow")
   g=core.invite(w1["couple_token"],w1["id"],"Test Guest",1);t=g["guest_token"]
   menu=core.add_menu(w1["couple_token"],w1["id"],"standard")
   core.rsvp(t,w1["id"],[{"slot":0,"name":"Fiction","status":"yes","menu_id":menu}])
   self.assertEqual(PgCore(os.environ["CORE_DSN"],Path(tmp)/"media").read(t,w1["id"])["rsvp"][0]["name"],"Fiction")
   with self.assertRaises(Denied):core.read(t,w2["id"])
   with core.tx() as c:
    c.set_token("not-a-token")
    self.assertEqual(c.execute("SELECT count(*) FROM wedding").fetchone()[0],0)
    c.set_context("guest",w1["id"],g["id"])
    self.assertEqual(c.execute("SELECT count(*) FROM wedding").fetchone()[0],1)
    self.assertEqual(c.execute("SELECT count(*) FROM attendee WHERE wedding=?",(w2["id"],)).fetchone()[0],0)
   second=core.invite(w1["couple_token"],w1["id"],"Other Group",1)
   with core.tx() as c:
    c.set_context("guest",w1["id"],second["id"])
    self.assertEqual(c.execute("SELECT count(*) FROM attendee").fetchone()[0],0)
   table=core.table(w1["couple_token"],w1["id"],"Table",1);core.seat(w1["couple_token"],w1["id"],g["id"],0,table)
   core.rsvp(t,w1["id"],[{"slot":0,"name":"Fiction","status":"no"}])
   with core.tx() as c:
    c.set_context("couple",w1["id"],None)
    self.assertEqual(c.execute("SELECT count(*) FROM seating").fetchone()[0],0)
if __name__=="__main__":unittest.main()
