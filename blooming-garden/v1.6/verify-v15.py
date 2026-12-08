from pathlib import Path
from playwright.sync_api import sync_playwright
import json
r=Path(__file__).parent; results=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(reduced_motion='reduce');page.set_default_timeout(5000);errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
 for mode in ['bloom','petal','vow']:
  page.close();page=b.new_page(reduced_motion='reduce',viewport={'width':390,'height':844});page.set_default_timeout(12000);page.on('pageerror',lambda e: errors.append(str(e)));raw=(r/'demos'/f'Blooming_Garden_V1.5_{mode}.html').read_text();page.set_content(raw,wait_until='load');page.locator('#skip').click();page.evaluate('document.fonts.ready');page.evaluate('''async()=>{const imgs=[...document.querySelectorAll('#inside img')];imgs.forEach(i=>i.loading='eager');await Promise.all(imgs.map(i=>i.decode().catch(()=>{})))}''');
  for w,h in [(320,640),(360,780),(375,812),(390,844),(414,896),(430,932),(768,1024),(1440,900)]:
   page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(40);res=page.evaluate('''() => ({overflow:document.documentElement.scrollWidth>innerWidth,images:[...document.querySelectorAll('#inside img')].every(i=>i.complete&&i.naturalWidth>0),font:document.fonts.check('italic 40px BloomSerif')})''');res.update(mode=mode,width=w);results.append(res)
   if w in [390,1440]:
    page.evaluate('scrollTo(0,0)');page.screenshot(path=str(r/'capturas'/f'{mode}-{w}.png'))
    if mode=='bloom':
     for selector,name in [('.bg-path','path'),('.bg-day','ceremony'),('.bg-banquet','banquet'),('.bg-song-chapter','song'),('.bg-letter-chapter','letter'),('.bg-rsvp-chapter','rsvp'),('.bg-last-light','closing')]:page.locator(selector).screenshot(path=str(r/'capturas'/f'{name}-{w}.png'))
  page.set_viewport_size({'width':390,'height':844});page.locator('#bg-rsvp-form input[value=yes]').check();page.locator('#bg-rsvp-form [name=name]').fill('Invitado Demo');page.locator('#bg-rsvp-form [name=menu]').select_option('General');page.locator('#bg-rsvp-form [name=companions]').select_option('1');page.locator('[name=companion_0]').fill('Acompañante Demo');page.locator('#bg-rsvp-form button').click();rsvp='comprobada' in page.locator('#bg-rsvp-form output').inner_text();page.locator('#bg-song input').fill('Canción de prueba');page.locator('#bg-song button').click();song='comprobada' in page.locator('#bg-song output').inner_text();page.locator('#repeat').click();repeat=page.locator('#scene').is_visible();page.locator('#open').click();reduced=page.locator('#inside').is_visible();results.append(dict(mode=mode,rsvp=rsvp,song=song,repeat=repeat,reduced=reduced));
 page.emulate_media(reduced_motion='no-preference');page.locator('#repeat').click();page.locator('#open').click();page.wait_for_timeout(5750);results.append({'full_motion':page.locator('#inside').is_visible(),'errors':errors});b.close()
(r/'test-v15.json').write_text(json.dumps(results,indent=2));print(json.dumps(results))
