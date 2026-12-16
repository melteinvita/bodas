"""Private photo stores. CORE authorizes each operation before invoking this interface."""
import json,pathlib,uuid
from urllib.parse import urlsplit
from urllib.request import build_opener,HTTPRedirectHandler,Request
MAX=5_000_000
BUCKET="melte-core-photos-v1"
def key(w,i):
    a,b=str(uuid.UUID(w)),str(uuid.UUID(i))
    if (a,b)!=(w,i):raise ValueError("Invalid media identifier")
    return a+"/"+b+".jpg"
class LocalPhotoStore:
    def __init__(self,root):self.root=pathlib.Path(root)
    def path(self,w,i):return self.root/key(w,i)
    def put(self,w,i,data):
        p=self.path(w,i);p.parent.mkdir(parents=True,exist_ok=True)
        with p.open("xb") as f:
            try:f.write(data)
            except BaseException:
                f.close();p.unlink(missing_ok=True);raise
    def get(self,w,i):return self.path(w,i).read_bytes()
    def delete(self,w,i):self.path(w,i).unlink(missing_ok=True)
class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):return None
class SupabasePhotoStore:
    def __init__(self,url,secret,opener=None):
        u=urlsplit(url)
        if u.scheme!="https" or not u.hostname or not u.hostname.endswith(".supabase.co") or u.username or u.password or u.port or u.path not in ("","/") or u.query or u.fragment:
            raise ValueError("Invalid Supabase origin")
        if not (secret.startswith("sb_secret_") or len(secret.split("."))==3):raise ValueError("Server secret required")
        self.base=url.rstrip("/")+"/storage/v1/object/"
        self.headers={"apikey":secret}
        if not secret.startswith("sb_secret_"):self.headers["Authorization"]="Bearer "+secret
        self.opener=opener or build_opener(NoRedirect())
    def _request(self,method,path,body=None,mime=None):
        headers=dict(self.headers)
        if mime:headers["Content-Type"]=mime
        if method=="POST":headers["x-upsert"]="false"
        req=Request(self.base+path,data=body,headers=headers,method=method)
        with self.opener.open(req,timeout=15) as result:
            data=result.read(MAX+1)
            if len(data)>MAX:raise ValueError("Oversized storage response")
            return data
    def put(self,w,i,data):
        if not data.startswith(b"\xff\xd8") or not 1<=len(data)<=MAX:raise ValueError("Invalid sanitized photo")
        self._request("POST",BUCKET+"/"+key(w,i),data,"image/jpeg")
    def get(self,w,i):
        data=self._request("GET","authenticated/"+BUCKET+"/"+key(w,i))
        if not data.startswith(b"\xff\xd8"):raise ValueError("Invalid stored photo")
        return data
    def delete(self,w,i):
        self._request("DELETE",BUCKET,json.dumps({"prefixes":[key(w,i)]}).encode(),"application/json")
