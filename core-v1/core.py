"""Isolated CORE development service. Never deploy this test server."""
import calendar, datetime as dt, hashlib, json, pathlib, secrets, sqlite3, uuid
from zoneinfo import ZoneInfo
from contextlib import contextmanager
UTC=dt.timezone.utc
ROOT=pathlib.Path(__file__).parent
REGISTRY={x["id"]:x for x in json.loads((ROOT/"registry.json").read_text(encoding="utf-8-sig"))}
def now(): return dt.datetime.now(UTC)
def instant(s):
    v=dt.datetime.fromisoformat(s)
    if v.tzinfo is None: raise ValueError("timezone required")
    return v.astimezone(UTC)
def stamp(v): return v.astimezone(UTC).isoformat()
def months(v,n):
    y,m=divmod(v.year*12+v.month-1+n,12)
    return v.replace(year=y,month=m+1,day=min(v.day,calendar.monthrange(y,m+1)[1]))
def uid(): return str(uuid.uuid4())
def digest(t): return hashlib.sha256(t.encode()).hexdigest()
def string(s,limit=500):
    if not isinstance(s,str) or not s.strip() or len(s)>limit: raise ValueError("invalid text")
    return s.strip()
class Denied(Exception): pass
class Conflict(Exception): pass

class Core:
    def __init__(self, path):
        self.path=pathlib.Path(path)
        self.media=self.path.parent/(self.path.stem+"-media")
        self.media.mkdir(exist_ok=True)
        from photo_store import LocalPhotoStore
        self.photo_store=LocalPhotoStore(self.media)
        with self.tx() as c:
            c.executescript((ROOT/"001.sql").read_text(encoding="utf-8-sig"))
    @contextmanager
    def tx(self):
        c=sqlite3.connect(self.path,timeout=10)
        c.row_factory=sqlite3.Row
        c.execute("PRAGMA foreign_keys=ON")
        try:
            c.execute("BEGIN IMMEDIATE")
            yield c
            c.commit()
        except BaseException:
            c.rollback(); raise
        finally: c.close()
    def bootstrap(self):
        with self.tx() as c:
            if hasattr(c,"set_context"):c.set_context("admin",None,None)
            if c.execute("SELECT 1 FROM credential").fetchone(): raise Conflict("already initialized")
            return self._issue(c,"admin",None,None,now()+dt.timedelta(days=1))
    def rotate_admin(self):
        # Offline operator command only: requires direct trusted database access.
        with self.tx() as c:
            if hasattr(c,"set_context"):c.set_context("admin",None,None)
            c.execute("UPDATE credential SET revoked=1 WHERE role='admin' AND revoked=0")
            return self._issue(c,"admin",None,None,now()+dt.timedelta(days=1))
    def couple_session(self,t,w):
        with self.tx() as c:
            self._auth(c,t,w,("admin",))
            if not c.execute("SELECT id FROM wedding WHERE id=?",(w,)).fetchone():raise Denied()
            return self._issue(c,"couple",w,None,now()+dt.timedelta(days=1))
    def _issue(self,c,role,w,g,expires):
        token=secrets.token_urlsafe(32)
        c.execute("INSERT INTO credential(hash,role,wedding,group_id,expires) VALUES(?,?,?,?,?)",(digest(token),role,w,g,stamp(expires)))
        return token
    def _auth(self,c,t,w,roles):
        if not isinstance(t,str) or len(t)>100: raise Denied()
        if hasattr(c,"set_token"):c.set_token(digest(t))
        row=c.execute("SELECT * FROM credential WHERE hash=? AND revoked=0 AND expires>?",(digest(t),stamp(now()))).fetchone()
        if not row or row["role"] not in roles or (row["role"]!="admin" and row["wedding"]!=w): raise Denied()
        if hasattr(c,"set_context"):c.set_context(row["role"],w,row["group_id"])
        if w is not None and row["role"] in ("guest","service"):
            event=c.execute("SELECT published,expires FROM wedding WHERE id=?",(w,)).fetchone()
            if not event or not event["published"] or event["expires"]<=stamp(now()): raise Denied()
        return row
    def wedding(self,t,data):
        with self.tx() as c:
            self._auth(c,t,None,("admin",))
            composition=data["composition"]
            if composition not in REGISTRY: raise ValueError("composition")
            zone=UTC if data["timezone"]=="UTC" else ZoneInfo(data["timezone"]); start=instant(data["start"])
            expiration=instant(data["expires"]) if data.get("expires") else months(start.astimezone(zone),18).astimezone(UTC)
            if expiration<=start: raise ValueError("expiration")
            for k in ("partner1","partner2"): string(data[k],150)
            if data.get("language","es") not in ("es","en","val"): raise ValueError("language")
            unlock=instant(data.get("message_unlock",stamp(start)))
            if not start<=unlock<expiration: raise ValueError("message unlock")
            w=uid()
            # Whitelist only public wedding fields. No owner/contact data.
            public={k:data[k] for k in ("partner1","partner2","timezone","language","ceremony","celebration","itinerary","dress_code","translations","art") if k in data}
            public["message_unlock"]=stamp(unlock)
            rsvp_close=instant(data.get("rsvp_close",stamp(start)))
            song_close=instant(data.get("song_close",stamp(start)))
            if rsvp_close>start or song_close>start:raise ValueError("submission cutoff")
            public["rsvp_close"]=stamp(rsvp_close);public["song_close"]=stamp(song_close)
            limit=data.get("song_limit",3)
            if type(limit)!=int or not 1<=limit<=30:raise ValueError("song limit")
            public["song_limit"]=limit
            photo_open=instant(data.get("photo_open",stamp(start)));photo_close=instant(data.get("photo_close",stamp(expiration)))
            if not start<=photo_open<photo_close<=expiration:raise ValueError("photo window")
            public["photo_open"]=stamp(photo_open);public["photo_close"]=stamp(photo_close)
            if data.get("capsule_unlock"):
                capsule=instant(data["capsule_unlock"])
                if not start<=capsule<expiration:raise ValueError("capsule unlock")
                public["capsule_unlock"]=stamp(capsule)
            c.execute("INSERT INTO wedding(id,composition,data,start,expires,published) VALUES(?,?,?,?,?,?)",(w,composition,json.dumps(public),stamp(start),stamp(expiration),int(data.get("published",False))))
            return {"id":w,"couple_token":self._issue(c,"couple",w,None,now()+dt.timedelta(days=1))}
    def invite(self,t,w,name,seats):
        with self.tx() as c:
            self._auth(c,t,w,("admin","couple")); g=uid()
            c.execute("INSERT INTO invitation VALUES(?,?,?,?)",(w,g,string(name,150),seats))
            expiry=instant(c.execute("SELECT expires FROM wedding WHERE id=?",(w,)).fetchone()[0])
            return {"id":g,"guest_token":self._issue(c,"guest",w,g,expiry)}
    def grant_service(self,t,w):
        with self.tx() as c:
            self._auth(c,t,w,("admin","couple"));return self._issue(c,"service",w,None,now()+dt.timedelta(hours=8))
    def read(self,t,w):
        with self.tx() as c:
            a=self._auth(c,t,w,("admin","couple","guest")); r=c.execute("SELECT * FROM wedding WHERE id=?",(w,)).fetchone()
            if not r: raise Denied()
            result={k:r[k] for k in ("id","composition","start","expires","published")}
            policy=json.loads(r["data"]);policy.pop("editor_publication_revision",None);current=stamp(now())
            result.update(data=policy,features=["rsvp","menus","music","messages","capsule","photos","thanks","calendar"],availability={"rsvp":current<policy["rsvp_close"],"music":current<policy["song_close"],"messages":current<r["start"],"capsule":bool(policy.get("capsule_unlock") and current<policy["capsule_unlock"]),"photos":policy["photo_open"]<=current<policy["photo_close"]},menus=[dict(x) for x in c.execute("SELECT id,label FROM menu WHERE wedding=?",(w,))])
            if a["role"]=="guest":
                result["invitation"]=dict(c.execute("SELECT id,name,seats FROM invitation WHERE wedding=? AND id=?",(w,a["group_id"])).fetchone())
                result["rsvp"]=[dict(x) for x in c.execute("SELECT slot,name,status,menu_id,allergy FROM attendee WHERE wedding=? AND group_id=?",(w,a["group_id"]))]
                r=c.execute("SELECT body FROM thanks WHERE wedding=? AND group_id=? AND publish<=?",(w,a["group_id"],stamp(now()))).fetchone()
                result["thanks"]=r["body"] if r else None
            return result
    def add_menu(self,t,w,label):
        with self.tx() as c:
            self._auth(c,t,w,("admin","couple")); i=uid();c.execute("INSERT INTO menu VALUES(?,?,?)",(w,i,string(label,150)));return i
    def _policy(self,c,w):
        return json.loads(c.execute("SELECT data FROM wedding WHERE id=?",(w,)).fetchone()[0])
    def rsvp(self,t,w,people):
        with self.tx() as c:
            a=self._auth(c,t,w,("guest",));g=a["group_id"]
            if stamp(now())>=self._policy(c,w)["rsvp_close"]:raise Conflict("RSVP closed")
            cap=c.execute("SELECT seats FROM invitation WHERE wedding=? AND id=?",(w,g)).fetchone()[0]
            if not isinstance(people,list) or not 1<=len(people)<=cap: raise ValueError("seat limit")
            slots=set();names=set()
            for item in people:
                slot=item["slot"]
                if type(slot)!=int or not 0<=slot<cap or slot in slots: raise ValueError("invalid slot")
                slots.add(slot)
                name=string(item["name"],150).casefold()
                if name in names:raise ValueError("duplicate guest name")
                names.add(name)
                allergy=item.get("allergy","")
                if not isinstance(allergy,str) or len(allergy)>500: raise ValueError("allergy")
                c.execute("INSERT INTO attendee VALUES(?,?,?,?,?,?,?) ON CONFLICT(wedding,group_id,slot) DO UPDATE SET name=excluded.name,status=excluded.status,menu_id=excluded.menu_id,allergy=excluded.allergy",(w,g,slot,string(item["name"],150),item["status"],item.get("menu_id"),allergy))
                if item["status"]!="yes": c.execute("DELETE FROM seating WHERE wedding=? AND group_id=? AND slot=?",(w,g,slot))
            if slots!=set(range(len(people))): raise ValueError("contiguous slots required")
            if next(p for p in people if p["slot"]==0)["status"]=="no" and any(p["status"]=="yes" for p in people):raise ValueError("companions require attending primary")
            for row in c.execute("SELECT slot FROM attendee WHERE wedding=? AND group_id=?",(w,g)).fetchall():
                if row[0] not in slots:c.execute("DELETE FROM attendee WHERE wedding=? AND group_id=? AND slot=?",(w,g,row[0]))
            return {"saved":len(slots)}
    def table(self,t,w,label,capacity):
        with self.tx() as c:
            self._auth(c,t,w,("admin","couple"));i=uid();c.execute("INSERT INTO dining_table VALUES(?,?,?,?)",(w,i,string(label,150),capacity));return i
    def seat(self,t,w,g,slot,table):
        with self.tx() as c:
            self._auth(c,t,w,("admin","couple"))
            r=c.execute("SELECT capacity FROM dining_table WHERE wedding=? AND id=?",(w,table)).fetchone()
            a=c.execute("SELECT status FROM attendee WHERE wedding=? AND group_id=? AND slot=?",(w,g,slot)).fetchone()
            if not r or not a or a[0]!="yes":raise ValueError("invalid assignment")
            count=c.execute("SELECT count(*) FROM seating WHERE wedding=? AND table_id=? AND NOT(group_id=? AND slot=?)",(w,table,g,slot)).fetchone()[0]
            if count>=r[0]:raise Conflict("table full")
            c.execute("INSERT INTO seating VALUES(?,?,?,?) ON CONFLICT(wedding,group_id,slot) DO UPDATE SET table_id=excluded.table_id",(w,g,slot,table))
    def song(self,t,w,title,artist):
        title=string(title,200)
        if not isinstance(artist,str) or len(artist)>200:raise ValueError("artist")
        artist=artist.strip();n=" ".join((title+" "+artist).casefold().split())
        with self.tx() as c:
            a=self._auth(c,t,w,("guest",))
            policy=self._policy(c,w)
            if stamp(now())>=policy["song_close"]:raise Conflict("music closed")
            if c.execute("SELECT count(*) FROM song WHERE wedding=? AND group_id=?",(w,a["group_id"])).fetchone()[0]>=policy["song_limit"]:raise Conflict("song limit")
            c.execute("INSERT INTO song(wedding,group_id,title,artist,normalized) VALUES(?,?,?,?,?)",(w,a["group_id"],title,artist,n))
    def memory(self,t,w,kind,body,unlock=None):
        with self.tx() as c:
            a=self._auth(c,t,w,("guest",));i=uid();start=c.execute("SELECT start FROM wedding WHERE id=?",(w,)).fetchone()[0]
            if kind not in ("message","capsule"): raise ValueError("kind")
            policy=self._policy(c,w)
            if kind=="message" and stamp(now())>=start:raise Conflict("message submission closed")
            if kind=="capsule" and not policy.get("capsule_unlock"):raise ValueError("capsule not configured")
            if kind=="capsule" and stamp(now())>=policy["capsule_unlock"]:raise Conflict("capsule closed")
            when=policy["message_unlock"] if kind=="message" else policy["capsule_unlock"]
            if kind=="capsule" and unlock and stamp(instant(unlock))!=when:raise ValueError("capsule date differs from policy")
            if when<start or when>=c.execute("SELECT expires FROM wedding WHERE id=?",(w,)).fetchone()[0]:raise ValueError("unlock outside availability")
            c.execute("INSERT INTO memory(wedding,group_id,id,kind,body,unlock) VALUES(?,?,?,?,?,?)",(w,a["group_id"],i,kind,string(body,5000),when));return i
    def memories(self,t,w):
        with self.tx() as c:
            self._auth(c,t,w,("admin","couple"));return [dict(x) for x in c.execute("SELECT id,kind,body,unlock FROM memory WHERE wedding=? AND unlock<=?",(w,stamp(now())))]
    def photo(self,t,w,blob,mime):
        from media import sanitized_photo
        # Authorize before decoding attacker-controlled bytes. Media remains private.
        stored=None
        try:
            with self.tx() as c:
                a=self._auth(c,t,w,("guest",));policy=self._policy(c,w);current=stamp(now())
                if not policy["photo_open"]<=current<policy["photo_close"]:raise Conflict("photo window closed")
                clean=sanitized_photo(blob,mime);i=uid()
                c.execute("INSERT INTO photo(wedding,group_id,id,mime) VALUES(?,?,?,?)",(w,a["group_id"],i,"image/jpeg"))
                self.photo_store.put(w,i,clean);stored=i
                return i
        except BaseException:
            if stored is not None:
                try:self.photo_store.delete(w,stored)
                except Exception:pass # reconcile orphan objects using private operator procedure
            raise
    def moderate(self,t,w,i,state):
        with self.tx() as c:
            self._auth(c,t,w,("admin","couple"))
            if state not in ("approved","rejected"):raise ValueError("state")
            if not c.execute("UPDATE photo SET state=? WHERE wedding=? AND id=?",(state,w,i)).rowcount:raise Denied()
    def gallery(self,t,w):
        with self.tx() as c:
            a=self._auth(c,t,w,("admin","couple","guest","service"))
            return [dict(x) for x in c.execute("SELECT id,mime,state FROM photo WHERE wedding=? AND (state='approved' OR ? IN ('admin','couple') OR group_id=?)",(w,a["role"],a["group_id"]))]
    def image(self,t,w,i):
        with self.tx() as c:
            a=self._auth(c,t,w,("admin","couple","guest","service"))
            p=c.execute("SELECT * FROM photo WHERE wedding=? AND id=?",(w,i)).fetchone()
            if not p or not (p["state"]=="approved" or a["role"] in ("admin","couple") or p["group_id"]==a["group_id"]):raise Denied()
            return p["mime"],self.photo_store.get(w,p["id"])
    def thanks(self,t,w,g,body,publish):
        with self.tx() as c:
            self._auth(c,t,w,("admin","couple"));when=stamp(instant(publish))
            event=c.execute("SELECT start,expires FROM wedding WHERE id=?",(w,)).fetchone()
            if not event["start"]<=when<event["expires"]:raise ValueError("thanks availability")
            c.execute("INSERT INTO thanks VALUES(?,?,?,?) ON CONFLICT(wedding,group_id) DO UPDATE SET body=excluded.body,publish=excluded.publish",(w,g,string(body,5000),when))

    def edit_art(self,t,w,composition,art):
        if composition not in REGISTRY or not isinstance(art,dict):raise ValueError("art")
        # Store only bounded configuration, never data URLs or inline images.
        if len(json.dumps(art))>16000 or set(art)-{"photos","crop","treatment","options"}:raise ValueError("art configuration")
        if "data:" in json.dumps(art).lower():raise ValueError("inline image")
        with self.tx() as c:
            self._auth(c,t,w,("admin","couple"));r=c.execute("SELECT data FROM wedding WHERE id=?",(w,)).fetchone()
            d=json.loads(r[0])
            if "editor_publication_revision" in d:raise Conflict("publish changes from the editor")
            d["art"]=art
            c.execute("UPDATE wedding SET composition=?,data=?,modified=CURRENT_TIMESTAMP WHERE id=?",(composition,json.dumps(d),w))
    def revoke(self,t,w,token):
        with self.tx() as c:
            a=self._auth(c,t,w,("admin","couple"));c.execute("UPDATE credential SET revoked=1 WHERE wedding=? AND hash=? AND (?=\'admin\' OR role IN (\'guest\',\'service\'))",(w,digest(token),a["role"]))
    def calendar(self,t,w):
        data=self.read(t,w)
        def esc(s): return str(s).replace("\\","\\\\").replace("\n","\\n").replace(";","\\;").replace(",","\\,").replace("\r","")
        start=instant(data["start"]).strftime("%Y%m%dT%H%M%SZ")
        return "\r\n".join(["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//MELTEINVITA//CORE v1//ES","BEGIN:VEVENT","UID:"+w+"@melteinvita","DTSTAMP:"+now().strftime("%Y%m%dT%H%M%SZ"),"DTSTART:"+start,"SUMMARY:"+esc(data["data"]["partner1"]+" & "+data["data"]["partner2"]),"END:VEVENT","END:VCALENDAR",""])

    def songs(self,t,w):
        with self.tx() as c:
            a=self._auth(c,t,w,("admin","couple","guest"))
            if a["role"]=="guest":return [dict(x) for x in c.execute("SELECT title,artist,normalized FROM song WHERE wedding=? AND group_id=?",(w,a["group_id"]))]
            return [dict(x) for x in c.execute("SELECT group_id,title,artist,normalized FROM song WHERE wedding=?",(w,))]
    def remove_song(self,t,w,normalized,g=None):
        with self.tx() as c:
            a=self._auth(c,t,w,("admin","couple","guest"))
            if a["role"]=="guest":
                if stamp(now())>=self._policy(c,w)["song_close"]:raise Conflict("music closed")
                g=a["group_id"]
            if not g:raise ValueError("group required")
            return bool(c.execute("DELETE FROM song WHERE wedding=? AND group_id=? AND normalized=?",(w,g,normalized)).rowcount)
    def publish(self,t,w,published):
        if type(published)!=bool:raise ValueError("publication flag")
        with self.tx() as c:
            self._auth(c,t,w,("admin","couple"));c.execute("UPDATE wedding SET published=?,modified=CURRENT_TIMESTAMP WHERE id=?",(int(published),w))
