from pathlib import Path
import re,base64
from composicion import refine
root=Path('../v4.1')
original=(root/'index.html').read_text(encoding='utf8')
paper=re.search(r'<figure class="venue-image"><img[^>]*src="([^"]+)',original)[1]
Path('papel-original.webp').write_bytes(base64.b64decode(paper.split(',')[1]))
nav='<nav class="compositions" aria-label="Composiciones"><a href="../v4.1/index.html">The Story</a><a href="moment.html">The Moment</a><a href="essence.html">The Essence</a></nav>'
css="""
.compositions{display:flex;justify-content:center;gap:1.2em;background:#292722;color:#f5eee1;padding:13px;font:13px Arial}
.hero-stage{height:max(520px,calc(100svh - 180px));background:#e8dfce url('papel-original.webp') center/cover}.hero-shade{background:linear-gradient(0deg,#f5eee1 1%,#f5eee144 68%,transparent)}
.hero-head,.hero-title,.reveal-note{color:#522e29}.hero-title h1{font-size:clamp(62px,17vw,105px)}.hero-title{bottom:7%}.hero .reveal-note{text-shadow:none}
.moment .hero-photo{inset:10% 8% auto auto;width:auto;max-width:68%;height:auto;max-height:46%;object-fit:contain;transform:rotate(3deg);border:9px solid #fff9ed;border-bottom-width:23px;box-shadow:2px 6px 12px #362b2540;z-index:1}
.hero-title,.hero-head,.reveal-note{z-index:2}.essence .hero-photo{display:none}.essence .hero-stage:before{content:'19 / VI';position:absolute;top:17%;left:8%;color:#712f30;font:italic clamp(72px,20vw,132px)/1 Georgia;border-block:1px solid #9a8172;padding:.08em 0}
.story-letter{margin:38px auto;padding:32px 8%;background:#f5eee1;color:#452f26;max-width:430px;box-shadow:3px 4px 0 #b8a78d;transform:rotate(-2deg);font:italic clamp(27px,7vw,42px)/1.15 Georgia}.story-letter small{display:block;font:10px Arial;letter-spacing:.16em;margin-bottom:28px}.story-letter cite{display:block;font-size:.55em;margin-top:22px}
.toast-still{opacity:1!important}.toast-copy{opacity:1!important}.moment .hero-head,.essence .hero-head{color:#472a24}
"""
for mode in ('moment','essence'):
 s=original.replace('<body>',f'<body class="{mode}">')
 if f'<body class="{mode}">' not in s:s=s.replace('<html lang="es"',f'<html class="{mode}" lang="es"')
 s=s.replace('</head>','<style>'+css+'</style></head>').replace('<main id="invitation">',nav+'<main id="invitation">')
 a=s.index('<section class="hero">');z=s.index('<script',a)
 part=s[a:z]
 part=re.sub(r'src="data:image/[^"]+"','src="papel-original.webp"',part)
 part=part.replace('src="papel-original.webp"','src="foto-demostracion.webp"' if mode=='moment' else 'src="papel-original.webp"',1)
 part=part.replace('Clara y Martín subiendo una escalera mediterránea','Clara y Martín compartiendo una carcajada' if mode=='moment' else '')
 part=re.sub(r'<source[^>]+type="video/mp4"[^>]*>','',part)
 part=re.sub(r'poster="data:[^"]+"','poster="papel-original.webp"',part)
 part=part.replace('data-photo=""','src="papel-original.webp"').replace('alt="Recuerdo de los novios"','alt=""').replace('alt="Fotografía de los novios para la postal"','alt=""')
 note=('Aquel día no recuerdo adónde íbamos. Me acuerdo de tu risa.' if mode=='moment' else 'Dos cafés en la mesa. Tus llaves junto a las mías. Así empezó a parecernos nuestro el mundo.')
 part=re.sub(r'<figure class="story-print">.*?</figure>',f'<blockquote class="story-letter"><small>CLARA · PARA MARTÍN</small>{note}<cite>Clara</cite></blockquote>',part,count=1,flags=re.S)
 s=s[:a]+part+s[z:]
 s=s.replace("if(motion.matches){finish('static');return}","if(!v.querySelector('source')||motion.matches){finish('static');return}")
 translation='That day I don’t remember where we were going. I remember your laugh.' if mode=='moment' else 'Two coffees on the table. Your keys beside mine. That was how the world began to feel like ours.'
 s=s.replace('</body>',f"""<script>(()=>{{const n=document.querySelector('.story-letter'),t=n.childNodes[1],label=n.querySelector('small');function sync(){{const en=document.documentElement.lang==='en';t.textContent=en?'{translation}':'{note}';label.textContent=en?'CLARA · TO MARTÍN':'CLARA · PARA MARTÍN'}}document.querySelectorAll('[data-mel-lang]').forEach(b=>b.addEventListener('click',sync));sync()}})()</script></body>""")
 Path(mode+'.html').write_text(refine(s,original,mode),encoding='utf8')
Path('previsualizaciones.html').write_text("""<!doctype html><html lang="es"><meta charset="utf-8"><title>Foto Cotidiana</title><script>location.replace(new URLSearchParams(location.search).get('vista')==='essence'?'essence.html':'moment.html')</script><a href="moment.html">The Moment</a> · <a href="essence.html">The Essence</a></html>""",encoding='utf8')



