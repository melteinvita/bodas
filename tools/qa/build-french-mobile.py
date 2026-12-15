"""Reproducible responsive delivery derivatives; approved originals unchanged."""
from pathlib import Path
from PIL import Image, ImageChops, ImageStat
from math import log10
import hashlib,json
root=Path('img/plantillas/french-romance')
specs=[('fr-envelope-rose.webp',768,741),('fr-envelope-rose.webp',840,817),('fr-dried-flowers.webp',420,220),('fr-wax-seal-rose.webp',240,160)]
report=[]
for name,width,display in specs:
    source=root/name
    original=Image.open(source).convert('RGBA')
    size=(width,round(original.height*width/original.width))
    target=root/(source.stem+'-mobile-'+str(width)+'.webp')
    original.resize(size,Image.Resampling.LANCZOS).save(target,'WEBP',quality=94,method=4,alpha_quality=100)
    physical=(display,round(original.height*display/original.width))
    def rendered(im):
        r=im.resize(physical,Image.Resampling.LANCZOS)
        bg=Image.new('RGBA',physical,(239,226,210,255))
        return Image.alpha_composite(bg,r).convert('RGB')
    diff=ImageChops.difference(rendered(original),rendered(Image.open(target).convert('RGBA')))
    mse=sum(v*v for v in ImageStat.Stat(diff).rms)/3
    psnr=10*log10(255**2/max(mse,1e-10))
    if psnr<40 or target.stat().st_size>=source.stat().st_size:
        raise RuntimeError(f'{name}: insufficient quality/size benefit {psnr}')
    report.append({'original':name,'sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'derivative':target.name,'originalBytes':source.stat().st_size,'bytes':target.stat().st_size,'physicalWidth':display,'psnr':round(psnr,2)})
(root/'mobile-delivery-manifest.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
