# Test-only derivative assets. The tracked originals are never modified.
from pathlib import Path
from PIL import Image, ImageOps
import shutil,json
root=Path('prototypes/black-tie')
dest=Path('prototypes/black-tie-perf-candidate')
shutil.copytree(root,dest)
spec=[
 ('assets/v3.4/black-tie-paper.webp',850,74),
 ('assets/v3.4/black-tie-ribbon.webp',850,74),
 ('assets/v3.4/black-tie-ivory.webp',900,76),
 ('assets/hero-hotel.webp',1280,74),
 ('assets/paper.webp',1100,76),
]
report=[]
for name,cap,q in spec:
    source=root/name
    target=dest/name
    with Image.open(source) as im:
        im=ImageOps.exif_transpose(im)
        original=im.size
        im.thumbnail((cap,cap),Image.Resampling.LANCZOS)
        candidate=target.with_suffix('.tmp.webp')
        im.save(candidate,'WEBP',quality=q,method=6)
        if candidate.stat().st_size<source.stat().st_size:
            candidate.replace(target)
            chosen=True
        else:
            candidate.unlink()
            chosen=False
        report.append({'path':name,'originalDimensions':original,'candidateDimensions':im.size if chosen else original,'original':source.stat().st_size,'candidate':target.stat().st_size,'acceptedBySize':chosen})
Path('audit-evidence').mkdir(exist_ok=True)
Path('audit-evidence/derivatives.json').write_text(json.dumps(report,indent=2))
print('PERF_ASSETS '+json.dumps(report))
