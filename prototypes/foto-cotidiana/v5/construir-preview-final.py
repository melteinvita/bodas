"""Build private review files. Embedded resources exist only in CI output, not source."""
from pathlib import Path
import base64, mimetypes, re, json, shutil
root=Path(__file__).resolve().parents[1]
out=Path("preview-output")
out.mkdir(exist_ok=True)
def uri(path):
    return "data:"+(mimetypes.guess_type(str(path))[0] or "application/octet-stream")+";base64,"+base64.b64encode(path.read_bytes()).decode()
routes={"The-Story":"v4.1/index.html","The-Moment":"v5/moment.html","The-Essence":"v5/essence.html"}
for name,route in routes.items():
    src=root/route;html=src.read_text()
    def css(m):
        path=(src.parent/m.group(1)).resolve()
        c=path.read_text()
        def url(u):
            item=u.group(1).strip().strip('"').strip("'")
            if item.startswith(("../","./")): return 'url("'+uri((path.parent/item).resolve())+'")'
            return u.group(0)
        return "<style>"+re.sub(r"url\(([^)]+)\)",url,c)+"</style>"
    html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',css,html)
    def js(m):
        path=(src.parent/m.group(1)).resolve()
        c=path.read_text()
        if path.name=="sobre.js":
            old="Array.from({length:48}, (_, i) => '../img/sobre/'+String(i+1).padStart(2,'0')+'.webp')"
            assert old in c
            c=c.replace(old,json.dumps([uri(root/"img/sobre"/f"{i:02}.webp") for i in range(1,49)]),1)
        return "<script>"+c.replace("</script","<\\/script")+"</script>"
    html=re.sub(r'<script src="([^"]+)"></script>',js,html)
    html=re.sub(r'(src|poster)="(\.\./img/[^"]+)"',lambda m:m.group(1)+'="'+uri((src.parent/m.group(2)).resolve())+'"',html)
    nav='<nav class="compositions" aria-label="Muestras privadas">'+''.join(f'<a href="{n}.html">{n.replace("-"," ")}</a>' for n in routes)+'</nav>'
    if '<nav class="compositions"' in html: html=re.sub(r'<nav class="compositions".*?</nav>',lambda m:nav,html,count=1)
    else: html=html.replace('<main id="invitation">',nav+'<main id="invitation">',1)
    assert "../img/sobre/" not in html and not re.search(r'<script src="\.\./',html)
    (out/(name+".html")).write_text(html)
# Keep a real HTTP source package for the shared local model and IndexedDB.
http=out/"servidor-local"
for folder in ("css","js","img"):
    shutil.copytree(root/folder,http/folder)
for route in routes.values():
    target=http/route;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(root/route,target)
(http/"index.html").write_text('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Foto Cotidiana · Revisión privada</title><h1>Foto Cotidiana · Revisión privada</h1>'+''.join(f'<p><a href="{r}">{n.replace("-"," ")}</a></p>' for n,r in routes.items()))
(out/"LEEME.txt").write_text("Muestra privada provisional de revisión. Extrae el ZIP. Abre The-Story.html, The-Moment.html o The-Essence.html en un navegador de escritorio. Los tres archivos tienen recursos embebidos únicamente para la revisión offline. Para probar el CORE compartido y el álbum con el origen HTTP real, abre una terminal en servidor-local, ejecuta python -m http.server 8782 y abre http://localhost:8782. Usa solo datos ficticios. El modo file:// no garantiza persistencia compartida ni IndexedDB. No es producción ni una versión comercial aprobada. Los enlaces externos necesitan internet.")
print("Preview built:",[(p.name,p.stat().st_size) for p in out.glob("*.html")])
