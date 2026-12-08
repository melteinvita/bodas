from pathlib import Path
import json,base64,io
from PIL import Image
p=Path(__file__).resolve().parent;r=p.parent
css,body,js=json.loads((p/'baseparts.json').read_text()); assets=(p/'assets.json').read_text();i=(p/'interior.html').read_text();s=(p/'interior.js').read_text();c=(p/'interior.css').read_text()
for m,n in [('roots','Mediterranean_Organic_V1.06'),('keepsake','The_Keepsake_V1.06'),('promise','The_Promise_V1.06')]:
 out='<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#F5F0E7"><title>Lucía &amp; Mateo · The Olive Estate V1.06</title><style>'+css+c+'</style></head><body>'+body+i+'<script>'+js+'\nconst ASSETS='+assets+';const DEFAULT_MODE='+json.dumps(m)+';\n'+s+'</script></body></html>'; (r/(n+'.html')).write_text(out)
a=json.loads(assets);photos=[]
for k,y in [('portrait',45),('walk',50)]:
 v=a[k];width,height=Image.open(io.BytesIO(base64.b64decode(v.split(',')[1]))).size;photos.append(dict(src=v,x=50,y=y,width=width,height=height,lowQuality=False))
e=(p/'editor.html').read_text().replace('DEMO_PHOTOS',json.dumps(photos)).replace('GUEST_SOURCE',json.dumps(base64.b64encode((r/'Mediterranean_Organic_V1.06.html').read_bytes()).decode()));(r/'Editor_The_Olive_Estate_V1.06.html').write_text(e)
