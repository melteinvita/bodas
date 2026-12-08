from pathlib import Path
from playwright.sync_api import sync_playwright
import json,hashlib
r=Path(__file__).parent; results=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);
 for mode in ['bloom','petal','vow']:
  page=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce');err=[];page.on('pageerror',lambda e:err.append(str(e)));page.set_content((r/'demos'/f'Blooming_Garden_V1.6_{mode}.html').read_text(),wait_until='load');page.locator('#skip').click();page.evaluate('document.fonts.ready');f=page.locator('#bg-rsvp-form');f.locator('input[value=no]').check();f.locator('[name=name]').fill('Invitado Demo');f.locator('button').click();no= 'Gracias' in f.locator('.bg-receipt-title').inner_text() and f.locator('.bg-rsvp-receipt').is_visible();f.locator('input[value=yes]').check();invalid=not f.evaluate('(f)=>f.checkValidity()');f.locator('[name=menu]').select_option('General');f.locator('[name=companions]').select_option('3');forfill=f.locator('#bg-companions input');
  for i in range(3):forfill.nth(i).fill(f'Persona {i+1}')
  f.locator('button').click();yes='ilusión' in f.locator('.bg-receipt-title').inner_text() and f.locator('.bg-rsvp-receipt').is_visible();
  if mode=='bloom':page.locator('#bg-rsvp').screenshot(path=str(r/'capturas'/'rsvp-confirmado-390.png'))
  page.locator('#bg-letter-text').fill('Que seáis muy felices.');counter=page.locator('#bg-letter-count').inner_text();page.locator('#bg-message button').click();message='comprobada' in page.locator('#bg-message output').inner_text();countdown=page.locator('[data-count=days]').inner_text().isdigit();
  page.evaluate("document.querySelectorAll('.bg-person')[0].textContent='María Alejandra de los Ángeles';document.querySelectorAll('.bg-person')[1].textContent='Juan Sebastián de la Cruz';");names=[]
  for w in [320,390,1440]:
   page.set_viewport_size({'width':w,'height':844});names.append(page.evaluate('''() => [...document.querySelectorAll('.bg-person')].every(e=>{let a=e.getBoundingClientRect(),b=e.closest('.bg-paper-stage').getBoundingClientRect();return a.left>=b.left && a.right<=b.right && e.scrollWidth<=e.clientWidth+1})'''))
  if mode=='bloom':
   page.set_viewport_size({'width':320,'height':640});page.evaluate('scrollTo(0,0)');page.screenshot(path=str(r/'capturas'/'nombres-largos-320.png'))
  page.evaluate("Date.now=()=>Date.parse('2027-06-20T12:00:00+02:00');window.dispatchEvent(new Event('focus'))");closed=page.locator('#bg-message').is_hidden();results.append(dict(mode=mode,no=no,yes=yes,invalid_menu=invalid,message=message,counter=counter,countdown=countdown,names_fit=names,closed=closed,errors=err));page.close()
 b.close()
raw=(r/'Blooming_Garden_Apertura_V1.1.1.html').read_bytes();results.append({'original_git_blob':hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()});(r/'test-v16-extra.json').write_text(json.dumps(results,indent=2,ensure_ascii=False));print(results)
