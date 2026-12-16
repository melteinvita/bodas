import datetime as dt,io,json,tempfile,unittest
from pathlib import Path
from core import Core,now,stamp
from server_wsgi import create_app
class TestWSGI(unittest.TestCase):
 def test_transport(self):
  with tempfile.TemporaryDirectory() as d:
   core=Core(Path(d)/"db.sqlite");app=create_app(core);admin=core.bootstrap()
   def request(method,path,token="",payload=None,length=None):
    body=json.dumps(payload).encode() if payload is not None else b""
    status=[];e={"REQUEST_METHOD":method,"PATH_INFO":path,"HTTP_AUTHORIZATION":"Bearer "+token,"CONTENT_TYPE":"application/json","CONTENT_LENGTH":str(len(body) if length is None else length),"wsgi.input":io.BytesIO(body)}
    result=b"".join(app(e,lambda s,h:status.append((s,h))))
    return int(status[0][0].split()[0]),json.loads(result),dict(status[0][1])
   code,w,headers=request("POST","/v1/weddings",admin,{"composition":"black-tie.editorial","partner1":"Demo","partner2":"Test","timezone":"UTC","start":stamp(now()+dt.timedelta(days=100)),"published":True})
   self.assertEqual(code,201);self.assertEqual(headers["Cache-Control"],"no-store")
   path="/v1/weddings/"+w["id"]
   code,g,_=request("POST",path+"/invite",w["couple_token"],{"name":"Guest ficticio","seats":1})
   self.assertEqual(code,200);token=g["result"]["guest_token"]
   self.assertEqual(request("GET",path,token)[0],200)
   self.assertEqual(request("GET",path,"wrong")[0],403)
   self.assertEqual(request("POST",path+"/couple_session",token,{})[0],403)
   code,new_couple,_=request("POST",path+"/couple_session",admin,{})
   self.assertEqual(code,200);self.assertEqual(request("GET",path,new_couple["result"])[0],200)
   rotated=core.rotate_admin()
   self.assertEqual(request("GET",path,admin)[0],403);self.assertEqual(request("GET",path,rotated)[0],200)
   self.assertEqual(request("GET",path+"/not-a-route/x",token)[0],404)
   self.assertEqual(request("POST",path+"/rsvp",token,{},5000001)[0],413)
   self.assertEqual(request("POST",path+"/rsvp",token,{},12)[0],400)
   with core.tx() as c:
    expiry=c.execute("SELECT expires FROM credential WHERE role='guest'").fetchone()[0]
    event=c.execute("SELECT expires FROM wedding").fetchone()[0]
    self.assertEqual(expiry,event)
if __name__=="__main__":unittest.main()
