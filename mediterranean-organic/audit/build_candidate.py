"""Reproducible, lossless externalization of frozen V1.06 assets.
Usage: python build_candidate.py ORIGINAL_DIRECTORY OUTPUT_DIRECTORY
The original assembly inputs and approved HTML are never modified.
"""
import base64, hashlib, io, json, re, sys
from pathlib import Path
from PIL import Image
src,out=map(Path,sys.argv[1:]); p=src/'source'; out.mkdir(parents=True,exist_ok=True)
asset_dir=out/'assets'; asset_dir.mkdir(exist_ok=True)
manifest={}
def extract(m):
    mime=m.group(1); data=base64.b64decode(m.group(2),validate=True)
    ext={'image/webp':'webp','image/png':'png','image/jpeg':'jpg','image/gif':'gif'}[mime]
    digest=hashlib.sha256(data).hexdigest(); name=f'{digest[:24]}.{ext}'
    (asset_dir/name).write_bytes(data)
    manifest[name]={'sha256':digest,'bytes':len(data),'dimensions':list(Image.open(io.BytesIO(data)).size)}
    return 'assets/'+name
def external(s):
    return re.sub(r'data:([^;,]+);base64,([A-Za-z0-9+/=]+)',extract,s)
css,body,js=json.loads((p/'baseparts.json').read_text())
raw_assets=json.loads((p/'assets.json').read_text())
assets={k:external(v) for k,v in raw_assets.items()}
css=external(css)+(p/'interior.css').read_text()
body=external(body)+(p/'interior.html').read_text()
s=(p/'interior.js').read_text()
# Accept only sanitized local demo images or editor-supplied data images.
s=s.replace("p.src.startsWith('data:image/')","(p.src.startsWith('data:image/')||Object.values(A).includes(p.src))")
# Never claim writes succeeded if persistence failed; keep prior state unchanged.
s=s.replace("state[k]=v;try{localStorage.setItem('olive-rsvp-v102',JSON.stringify(state));return true}catch(e){return false}", "const next={...state,[k]:v};try{localStorage.setItem('olive-rsvp-v102',JSON.stringify(next));state=next;return true}catch(e){return false}")
# Do not clear the guest's data when storage fails.
s=s.replace("say($('#songStatus'),save('songs',[...(state.songs||[]),{song:$('#song').value.trim(),artist:$('#artist').value.trim()}])?'songSaved':'storageError');e.target.reset()", "const ok=save('songs',[...(state.songs||[]),{song:$('#song').value.trim(),artist:$('#artist').value.trim()}]);say($('#songStatus'),ok?'songSaved':'storageError');if(ok)e.target.reset()")
s=s.replace("say($('#msgStatus'),save('messages',[...(state.messages||[]),{from:$('#from').value.trim(),message:$('#message').value.trim()}])?'msgSaved':'storageError');e.target.reset()", "const ok=save('messages',[...(state.messages||[]),{from:$('#from').value.trim(),message:$('#message').value.trim()}]);say($('#msgStatus'),ok?'msgSaved':'storageError');if(ok)e.target.reset()")
# Guard mutation even when a disabled submit button is bypassed.
s=s.replace("e.preventDefault();let yn=", "e.preventDefault();if(phase()!=='before')return;let yn=")
s=s.replace("e.preventDefault();if(!trimCheck($('#song'))", "e.preventDefault();if(phase()!=='before')return;if(!trimCheck($('#song'))")
# Retain exact CSS and animation; shared resources are cached between compositions.
(out/'olive.css').write_text(css)
(out/'olive.js').write_text(js+'\nconst ASSETS='+json.dumps(assets,ensure_ascii=False)+';const DEFAULT_MODE=document.body.dataset.composition;\n'+s)
for mode,n in [('roots','Mediterranean_Organic_V1.06'),('keepsake','The_Keepsake_V1.06'),('promise','The_Promise_V1.06')]:
    h='<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#F5F0E7"><title>Lucía &amp; Mateo · The Olive Estate V1.06</title><link rel="stylesheet" href="olive.css"></head><body data-composition="'+mode+'">'+body+'<script src="olive.js"></script></body></html>'
    (out/(n+'.html')).write_text(h)
photos=[]
for k,y in [('portrait',45),('walk',50)]:
    w,h=manifest[Path(assets[k]).name]['dimensions']
    photos.append(dict(src=assets[k],x=50,y=y,width=w,height=h,lowQuality=False))
editor=(p/'editor.html').read_text().replace('DEMO_PHOTOS',json.dumps(photos)).replace('GUEST_SOURCE',json.dumps('Mediterranean_Organic_V1.06.html')).replace("iframe.srcdoc=new TextDecoder().decode(Uint8Array.from(atob(src),c=>c.charCodeAt(0)))","iframe.src=src")
(out/'Editor_The_Olive_Estate_V1.06.html').write_text(editor)
(out/'asset-manifest.json').write_text(json.dumps(manifest,indent=2))
print('Unique assets:',len(manifest),'bytes:',sum(a['bytes'] for a in manifest.values()))
