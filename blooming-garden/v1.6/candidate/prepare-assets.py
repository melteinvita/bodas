"""Regenerate responsive opening assets and WOFF2 from historical originals.
Requires Pillow, fonttools and Brotli; originals remain untouched."""
from pathlib import Path
from PIL import Image
from fontTools.ttLib import TTFont
root=Path(__file__).resolve().parents[1]; out=root/'candidate'/'mobile';out.mkdir(exist_ok=True)
for name in ['01.webp','03.webp','04.webp','07.webp','08.webp','09.webp','10.webp','11.webp','12.webp','13.webp','13-face.webp','13-reverse.webp']:
 p=root/'optimizados'/name;im=Image.open(p);w,h=im.size
 if w>780:im.resize((780,round(h*780/w)),Image.Resampling.LANCZOS).save(out/name,'WEBP',quality=86,method=6,alpha_quality=100)
 else: (out/name).write_bytes(p.read_bytes())
for p in (root/'candidate'/'fonts').glob('*.woff'):
 f=TTFont(p);f.flavor='woff2';dest=p.with_suffix('.woff2');f.save(dest,reorderTables=False);g=TTFont(dest)
 assert f.getBestCmap()==g.getBestCmap() and f['hmtx'].metrics==g['hmtx'].metrics and f.getGlyphOrder()==g.getGlyphOrder()
