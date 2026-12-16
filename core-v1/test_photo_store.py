import io,json,tempfile,unittest,uuid
from photo_store import LocalPhotoStore,SupabasePhotoStore,BUCKET,key
class Reply(io.BytesIO):
 def __enter__(self):return self
 def __exit__(self,*args):self.close()
class Transport:
 def __init__(self):self.calls=[]
 def open(self,req,timeout):
  self.calls.append(req)
  return Reply(b"\xff\xd8test" if req.method=="GET" else b"{}")
class TestPhotoStore(unittest.TestCase):
 def test_private_paths(self):
  w,i=str(uuid.uuid4()),str(uuid.uuid4());data=b"\xff\xd8test"
  with tempfile.TemporaryDirectory() as d:
   store=LocalPhotoStore(d);store.put(w,i,data);self.assertEqual(store.get(w,i),data);store.delete(w,i)
  t=Transport();s=SupabasePhotoStore("https://example.supabase.co","sb_secret_fake",t)
  s.put(w,i,data);self.assertEqual(s.get(w,i),data);s.delete(w,i)
  self.assertEqual([x.method for x in t.calls],["POST","GET","DELETE"])
  self.assertIn(BUCKET+"/"+w+"/"+i+".jpg",t.calls[0].full_url)
  self.assertIn("authenticated/"+BUCKET,t.calls[1].full_url)
  self.assertEqual(json.loads(t.calls[2].data),{"prefixes":[key(w,i)]})
  self.assertNotIn("sb_secret_fake",t.calls[0].full_url)
  with self.assertRaises(ValueError):s.get("../private",i)
  with self.assertRaises(ValueError):SupabasePhotoStore("https://evil.example","sb_secret_fake",t)
if __name__=="__main__":unittest.main()
