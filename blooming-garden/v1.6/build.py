from pathlib import Path
import base64, re, html, sys
ROOT = Path(__file__).parent
BASE = ROOT / 'Blooming_Garden_Apertura_V1.1.1.html'
raw=BASE.read_text(encoding='utf-8')
scene=re.search(r'<section class="scene".*?</section>',raw,re.S).group(0)
original_inside=re.search(r'<section id="inside".*?</section>',raw,re.S).group(0)
original_script=re.search(r'<script>.*?</script>',raw,re.S).group(0)
original_css=re.search(r'<style>.*?</style>',raw,re.S).group(0)
assets={k:re.search(r'class="'+k+r'" src="([^"]+)"',original_inside).group(1) for k in ['wisteria','flowers']}
def image(file):
 p=ROOT/'assets'/file
 if not p.exists(): raise FileNotFoundError(p)
 mime='image/png' if p.suffix.lower()=='.png' else 'image/webp'
 return f'data:{mime};base64,'+base64.b64encode(p.read_bytes()).decode()
mode=sys.argv[1] if len(sys.argv)>1 else 'vow'
if mode not in ['bloom','petal','vow']: raise SystemExit('Mode: bloom, petal, vow, vow-preview')
names='<div class="bg-names"><h2 id="names" tabindex="-1"><span class="bg-person">Olivia</span><span class="bg-amp">&amp;</span><span class="bg-person">William</span></h2><p class="bg-kicker">Nos casamos</p><p class="bg-date">19 de junio de 2027</p></div>'
if mode=='bloom':
 hero=f'<div class="bg-paper-stage"><img class="bg-hanging" alt="" src="{assets["wisteria"]}">{names}<figure class="bg-portrait"><img data-photo="0" src="{image("bg-14-couple-portrait.webp")}" alt="Olivia y William, retrato de demostración"><img class="bg-flowers" src="{assets["flowers"]}" alt=""></figure><a class="bg-down" href="#bg-story">Nuestra historia</a></div>'
 story_photo=f'<figure class="bg-couple-story"><img data-photo="1" class="bg-story-photo" src="{image("bg-15-couple-garden-walk.webp")}" alt="Olivia y William en el jardín"><figcaption class="bg-photo-caption">Juntos, siempre</figcaption></figure>'
elif mode=='petal':
 hero=f'<div class="bg-paper-stage"><img class="bg-petal-top" alt="" src="{image("petal-border-top.webp")}"><img class="bg-petal-bottom" alt="" src="{image("petal-border-bottom.webp")}">{names}<figure class="bg-keepsake"><img data-photo="0" src="{image("bg-15-couple-garden-walk.webp")}" alt="Olivia y William, paseo de demostración"><img class="bg-bow" src="{image("bg-17-petal-silk-bow.webp")}" alt=""></figure><a class="bg-down" href="#bg-story">Nuestra historia</a></div>'
 story_photo=''
else:
 hero=f'<div class="bg-paper-stage"><div class="bg-vow-crest"><img class="bg-arch" alt="" src="{image("bg-18-vow-botanical-arch.webp")}"><div class="bg-monogram" aria-hidden="true"><i>O</i><i>W</i><img class="bg-monogram-sprig" src="{image("bg-23b.webp")}" alt=""></div></div>{names}<a class="bg-down" href="#bg-story">Nuestra historia</a><img class="bg-meadow" alt="" src="{image("bg-19-vow-wildflower-meadow.webp")}"></div>'
 story_photo=''
css=(ROOT/'interior.css').read_text().replace('%%PAPER%%',image('paper-derived-bg07.webp')).replace('%%GARDEN%%',image('garden-editorial-bg01.webp'))
markup=(ROOT/'interior.html').read_text().replace('%%HERO%%',hero).replace('%%PHOTO%%',story_photo).replace('%%MODE%%',mode).replace('%%GARDEN%%',image('garden-editorial-bg01.webp'))
for file in (ROOT/'assets').glob('bg-2*.webp'):
 markup=markup.replace('%%'+file.stem.upper()+'%%',image(file.name))
assert '%%' not in markup
script=(ROOT/'interior.js').read_text()
output=raw.replace('Blooming Garden V1.1.1</title>','Blooming Garden V1.6</title>').replace(original_inside,markup).replace('</head>',f'<style>{css}</style></head>').replace('</body>',f'<script>{script}</script></body>')
# Verify approved opening markup, original CSS and opening script are byte-for-byte unchanged.
assert scene in output and original_script in output and original_css in output
out=ROOT/'demos'/f'Blooming_Garden_V1.6_{mode}.html';out.write_text(output,encoding='utf-8');print(out)
