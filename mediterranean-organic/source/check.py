from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
import json
r=Path('/mnt/data'); w=r/'olive_work_106'; modes=[('roots','Mediterranean_Organic_V1.06'),('keepsake','The_Keepsake_V1.06'),('promise','The_Promise_V1.06')]; result=[]; errors=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce');page.route('https://fonts.googleapis.com/**',lambda route:route.abort());page.on('pageerror',lambda e: errors.append(str(e)))
 for mode,name in modes:
  page.goto('about:blank');page.set_content((r/(name+'.html')).read_text(),wait_until='load');page.locator('#open').click();page.locator('#enter').wait_for(state='visible');assert not page.locator('#invitation').is_visible();page.locator('#enter').click();assert page.locator('#invitation').is_visible();assert page.locator('#heroTitle').is_visible();
  for width in [320,360,390,768,1440]:
   page.set_viewport_size({'width':width,'height':844 if width<768 else 900})
   for lang in ['es','en','va']:
    page.locator('#lang').select_option(lang);page.evaluate('window.scrollTo(0,0)');
    info=page.evaluate('''() => ({overflow:document.documentElement.scrollWidth>innerWidth, title:document.querySelector('#heroTitle').scrollWidth>document.querySelector('#heroTitle').clientWidth+1, clipped:[...document.querySelectorAll('.invitation h1,.invitation h2,.invitation .event span,.invitation .piece-copy strong')].filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+2).map(e=>e.textContent), font:getComputedStyle(document.querySelector('#heroTitle')).fontFamily})''');result.append(dict(mode=mode,width=width,lang=lang,**info))
  page.set_viewport_size({'width':390,'height':844});page.locator('#lang').select_option('es');page.evaluate('window.scrollTo(0,0)');page.screenshot(path=str(w/(mode+'-390.jpg')),quality=88)
  for sel,label in [('#story-host','story'),('#day','day'),('#rsvp','rsvp'),('#participate','participate'),('.footer','footer')]:
   page.locator(sel).scroll_into_view_if_needed();page.screenshot(path=str(w/(mode+'-'+label+'.jpg')),quality=86)
  page.set_viewport_size({'width':1440,'height':900});page.evaluate('window.scrollTo(0,0)');page.screenshot(path=str(w/(mode+'-desktop.jpg')),quality=86)
  page.set_viewport_size({'width':320,'height':568});page.evaluate("cfg.name1='María de los Ángeles';cfg.name2='Alejandro Sebastián';render();window.scrollTo(0,0)");result.append(dict(mode=mode,long_names=True,**page.evaluate('''() => ({overflow:document.documentElement.scrollWidth>innerWidth,title:document.querySelector('#heroTitle').scrollWidth>document.querySelector('#heroTitle').clientWidth+1,clipped:[...document.querySelectorAll('#heroTitle span')].filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.textContent)})''')))
  page.evaluate("cfg.name1='Lucía';cfg.name2='Mateo';render()")
  page.locator('.song-piece summary').click();assert page.locator('#song').is_visible();page.locator('#song').fill('Prueba');page.locator('#artist').fill('Artista');page.locator('#songForm button').click();assert page.locator('#songStatus').inner_text();page.locator('.message-piece summary').click();assert page.locator('#message').is_visible();page.locator('#from').fill('Invitado');page.locator('#message').fill('Felicidades');page.locator('#msgForm button').click();assert page.locator('#msgStatus').inner_text();page.locator('input[name=attendance][value=yes]').check();page.locator('#guestName').fill('Invitado');page.locator('#companions').select_option('1');page.locator('#gn1').fill('Acompañante');page.locator('.gmenu').first.select_option('standard');page.locator('.gmenu').nth(1).select_option('vegan');page.locator('#rsvpForm button').click();assert page.locator('#rsvpStatus').inner_text();result.append(dict(mode=mode,forms={x:page.locator('#'+x+'Status').inner_text() for x in ['song','msg','rsvp']}));
 b.close()
(w/'audit-results.json').write_text(json.dumps({'errors':errors,'results':result},ensure_ascii=False,indent=2));print('layout',len([x for x in result if 'width'in x]),'issues',[x for x in result if x.get('overflow') or x.get('title') or x.get('clipped')], 'errors',errors)
rows=['390','story','day','rsvp','participate','footer']; tw,th=195,422; sheet=Image.new('RGB',(3*(tw+12)+12,len(rows)*(th+22)+35),'#e6dece');d=ImageDraw.Draw(sheet)
for i,(mode,_) in enumerate(modes):
 d.text((12+i*(tw+12),8),mode.upper(),fill='#454d39')
 for j,sec in enumerate(rows):
  im=Image.open(w/f'{mode}-{sec}.jpg');im.thumbnail((tw,th));x=12+i*(tw+12);y=28+j*(th+22);sheet.paste(im,(x,y));d.text((x,y+th+3),sec,fill='#454d39')
sheet.save(r/'The_Olive_Estate_V1.06_audit.jpg',quality=90)
