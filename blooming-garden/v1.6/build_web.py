"""Build candidate web pages from the preserved autonomous source; no binary inline assets."""
from pathlib import Path
import base64, hashlib, re, subprocess, sys, json
R=Path(__file__).parent
preview=R/'candidate'; preview.mkdir(exist_ok=True)
lookup={hashlib.sha256(p.read_bytes()).hexdigest():p for d in ['assets','optimizados'] for p in (R/d).rglob('*') if p.is_file()}
fontdir=preview/'fonts'; fontdir.mkdir(exist_ok=True)
report={}
for mode in ('bloom','petal','vow'):
    subprocess.run([sys.executable,str(R/'build.py'),mode],check=True,capture_output=True)
    source=R/'demos'/f'Blooming_Garden_V1.6_{mode}.html'; raw=source.read_text()
    def external(m):
        mime=m.group(1); data=base64.b64decode(m.group(2)); digest=hashlib.sha256(data).hexdigest()
        p=lookup.get(digest)
        if p: return '../'+p.relative_to(R).as_posix()
        if mime!='font/woff': raise ValueError(f'Unmatched resource {mime} {digest}')
        p=fontdir/(digest[:16]+'.woff'); p.write_bytes(data); return 'fonts/'+p.name
    page=re.sub(r'data:([^;,]+);base64,([A-Za-z0-9+/=]+)',external,raw)
    assert 'base64,' not in page
    for font in fontdir.glob('*.woff2'):
        page=page.replace("fonts/"+font.stem+".woff) format('woff')", "fonts/"+font.name+") format('woff2')")
    page=page.replace('id="names" tabindex="-1"','id="names" tabindex="-1" role="heading" aria-level="1"')
    page=page.replace('class="bg-countdown" aria-label=', 'class="bg-countdown" role="group" aria-label=')
    # Opening images are separate layers. Mobile uses exact same compositions, resized at 2x.
    start=page.index('<section id="inside"'); intro=page[:start]; interior=page[start:]
    # Keep DOM layer geometry: srcset rather than wrapper elements, select source via sizes.
    def srcset(m):
        tag=m.group(0);found=re.search(r'src="../optimizados/([^"]+)"',tag)
        if not found or not (preview/'mobile'/found.group(1)).exists():return tag
        filename=found.group(1)
        if any(k in tag for k in ['class="garden"','class="part back"','class="part master"']):tag=tag.replace('<img ','<img fetchpriority="high" ',1)
        elif any(k in tag for k in ['class="flapface lining"','class="part ribbon"','class="part seal"']):tag=tag.replace('<img ','<img fetchpriority="low" ',1)
        # At viewport <=600 choose 780px source, desktop keeps original. CSS restores original intrinsic planes.
        from PIL import Image
        with Image.open(preview/'mobile'/filename) as a, Image.open(R/'optimizados'/filename) as b:
            if a.width==b.width:return tag
            return tag.replace('src="','srcset="mobile/'+filename+' '+str(a.width)+'w, ../optimizados/'+filename+' '+str(b.width)+'w" sizes="(max-width: 600px) 100vw, 760px" src="',1)
    intro=re.sub(r'<img[^>]+>',srcset,intro)
    # No source request for invisible interior photos or ornaments until user begins the ritual.
    interior=re.sub(r'<img[^>]*>',lambda m:m.group(0).replace(' src="',' data-deferred-src="',1),interior)
    interior=re.sub(r'<h3(?=[ >])', '<h3 role="heading" aria-level="2"', interior)
    page=intro+interior
    page=page.replace('</head>','<link rel="icon" type="image/webp" href="../optimizados/09.webp"></head>')
    page=page.replace('</head>','<link rel="stylesheet" href="refinements.css"></head>').replace('</body>','<script src="refinements.js"></script><script src="language.js"></script><script src="core/bootstrap.js"></script><script src="core/core-policy.js"></script><script src="core/core-music.js"></script><script src="core/core-event.js"></script><script src="core-adapter.js"></script><script src="deferred-assets.js"></script><script src="photo-layout.js"></script></body>')
    out=preview/f'{mode}.html';out.write_text(page)
    report[mode]={'autonomous_bytes':source.stat().st_size,'web_html_bytes':out.stat().st_size}
(preview/'sizes.json').write_text(json.dumps(report,indent=2)+'\n')
print(report)
