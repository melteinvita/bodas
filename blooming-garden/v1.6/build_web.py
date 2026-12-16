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
    page=page.replace('</head>','<link rel="stylesheet" href="refinements.css"></head>').replace('</body>','<script src="refinements.js"></script><script src="language.js"></script><script src="core/bootstrap.js"></script><script src="core/core-policy.js"></script><script src="core/core-music.js"></script><script src="core/core-event.js"></script><script src="core-adapter.js"></script></body>')
    out=preview/f'{mode}.html';out.write_text(page)
    report[mode]={'autonomous_bytes':source.stat().st_size,'web_html_bytes':out.stat().st_size}
(preview/'sizes.json').write_text(json.dumps(report,indent=2)+'\n')
print(report)
