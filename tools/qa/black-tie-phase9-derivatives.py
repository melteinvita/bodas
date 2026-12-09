# Test-only derivative assets. The tracked originals are never modified.
from pathlib import Path
from PIL import Image, ImageOps
import shutil,json,hashlib
from PIL import __version__ as pillow_version, features
root=Path('prototypes/black-tie')
dest=Path('prototypes/black-tie-perf-candidate')
shutil.copytree(root,dest)
spec=[
 ('assets/v3.4/black-tie-paper.webp',1024,76),
 ('assets/v3.4/black-tie-ribbon.webp',850,74),
 ('assets/v3.4/black-tie-ivory.webp',1024,78),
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
# The previous experiment preserved Moment's visual fidelity but not Editorial/Signature.
# Keep the original architectural image for both of those compositions.
source=root/'assets/hero-hotel.webp'
target=dest/'assets/hero-hotel-moment-optimized.webp'
with Image.open(source) as im:
    im=ImageOps.exif_transpose(im)
    original=im.size
    im.thumbnail((1280,1280),Image.Resampling.LANCZOS)
    im.save(target,'WEBP',quality=74,method=6)
    if target.stat().st_size<source.stat().st_size:
        moment=dest/'private-moment-core.html'
        html=moment.read_text()
        assert '</head>' in html
        moment.write_text(html.replace('</head>',"<style>#page{--bt-hero-hotel:url('assets/hero-hotel-moment-optimized.webp')}</style></head>",1))
        report.append({'path':'assets/hero-hotel-moment-optimized.webp','originalDimensions':original,'candidateDimensions':im.size,'original':source.stat().st_size,'candidate':target.stat().st_size,'acceptedBySize':True,'scope':'Moment only'})
    else:
        target.unlink()
bundle=Path('audit-evidence/derivative-bundle')
bundle.mkdir(parents=True,exist_ok=True)
for record in report:
    target=dest/record['path']
    record['sha256']=hashlib.sha256(target.read_bytes()).hexdigest()
    record['gitBlobSha1']=hashlib.sha1(b'blob '+str(target.stat().st_size).encode()+b'\0'+target.read_bytes()).hexdigest()
    if record['acceptedBySize']:
        shutil.copy2(target,bundle/target.name)
manifest={'pillow':pillow_version,'webp':features.version('webp'),'assets':report}
(bundle/'manifest.json').write_text(json.dumps(manifest,indent=2))
Path('audit-evidence/derivatives.json').write_text(json.dumps(report,indent=2))
print('PERF_ASSETS '+json.dumps(report))
