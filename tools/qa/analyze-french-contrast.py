"""Analyze captured browser evidence; pip install Pillow numpy.
Usage: python tools/qa/analyze-french-contrast.py downloaded-artifact.zip
This is a sampled contrast diagnostic, not WCAG certification.
"""
import io, json, re, sys, zipfile
import numpy as np
from PIL import Image
z=zipfile.ZipFile(sys.argv[1])
def img(name):
    return np.asarray(Image.open(io.BytesIO(z.read(name))).convert('RGB')).astype('float32')
def luminance(rgb):
    c=rgb/255
    c=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
    return c@np.array([.2126,.7152,.0722])
rows=[]
for item in json.loads(z.read('report.json')):
    if item.get('skip') or item.get('key')=='opening-motion':
        continue
    name=item['variant']+'-'+item['key']
    foreground=np.array([float(v) for v in re.findall(r'[\d.]+',item['color'])[:3]])
    before,after=img(name+'-text.png'),img(name+'-background.png')
    if before.shape!=after.shape: raise ValueError(name+' geometry changed')
    mask=(np.max(np.abs(before-after),axis=2)>20)&(np.max(np.abs(before-foreground),axis=2)<35)
    if mask.sum()<10: raise ValueError(name+' no sufficient glyph pixels')
    bg=luminance(after[mask]); fg=luminance(foreground)
    ratio=(np.maximum(bg,fg)+.05)/(np.minimum(bg,fg)+.05)
    threshold=3 if item['fontSize']>=24 or (item['fontSize']>=18.67 and float(item['fontWeight'])>=700) else 4.5
    rows.append({'variant':item['variant'],'key':item['key'],'min':round(float(ratio.min()),3),'p05':round(float(np.percentile(ratio,5)),3),'threshold':threshold,'pass':bool(ratio.min()>=threshold)})
def compare(v,w,stage,a,b):
    x=img(f'{v}-{w}-{a}-{stage}.png');y=img(f'{v}-{w}-{b}-{stage}.png')
    d=np.abs(x-y)
    return {'variant':v,'width':w,'stage':stage,'mae':round(float(d.mean()),6),'pct_gt10':round(float((d.max(axis=2)>10).mean()*100),6)}
full=[];mobile=[]
for v in ['galerie','souvenir','promesses']:
    for w in [320,390,1440]:
        for stage in ['envelope','hero']:
            full.append(compare(v,w,stage,'full','subset'))
    for w in [390,430]:
        for stage in ['envelope','hero']:
            if f'{v}-{w}-original-art-{stage}.png' in z.namelist():
                mobile.append(compare(v,w,stage,'original-art','mobile-art'))
result={'contrast':rows,'cssEquivalence':full,'responsiveArt':mobile}
print(json.dumps(result,indent=2))
if not all(x['pass'] for x in rows):sys.exit(1)
