import json,os,sys
from pathlib import Path
sys.path.insert(0,str(Path('qa-deps').resolve()))
from playwright.sync_api import sync_playwright
url=os.environ.get('FOTO_QA_URL','http://127.0.0.1:8782/')+'v4.1/index.html'
report={}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe')
 for w,h in [(320,720),(360,800),(375,812),(390,844),(414,896),(430,932),(768,1024),(1440,900)]:
  mode='reduce' if w==320 else 'no-preference'
  c=b.new_context(viewport={'width':w,'height':h},has_touch=w==390,is_mobile=w==390,reduced_motion=mode)
  p=c.new_page(); errors=[]; p.on('pageerror',lambda e: errors.append(str(e)))
  p.goto(url); p.wait_for_function("document.querySelector('.envelope-stage').dataset.frame")
  if w in (390,1440):p.screenshot(path=f'story-sobre-{w}.png')
  if w==390:p.locator('#open').tap()
  elif w in (320,1440):p.locator('#open').press('Enter')
  else:p.locator('#skip-intro' if w==375 else '#open').click()
  if w==390:
   p.wait_for_function("Number(document.querySelector('.envelope-stage').dataset.frame)>=36")
   p.screenshot(path='story-carta-390.png',timeout=8000)
  p.wait_for_function("!document.querySelector('#mail').open")
  d=p.evaluate("""()=>({result:document.querySelector('.envelope-stage').dataset.result||'salto',frame:document.querySelector('.envelope-stage').dataset.frame, width:document.documentElement.scrollWidth, viewport:innerWidth, focus:document.activeElement.tagName, unloaded:[...document.images].filter(x=>!x.complete||!x.naturalWidth).length})""")
  d['errors']=errors;report[w]=d
  if w in (390,1440):
   p.screenshot(path=f'story-portada-{w}.png')
   p.mouse.wheel(0,1700);p.wait_for_timeout(350)
   p.screenshot(path=f'story-interior-{w}.png')
   p.evaluate("async ()=>{for(let y=0;y<document.body.scrollHeight;y+=550){scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,45))}scrollTo({top:0,behavior:'instant'});}")
   p.wait_for_timeout(450)
   p.screenshot(path=f'story-completa-{w}.png',full_page=True)
  if w==390:
   p.locator('.open-reply').click()
   p.locator('#rsvp-name').fill('Invitada QA')
   p.locator('#rsvp-attending').select_option('Sí')
   p.locator('#rsvp-guests').select_option('2')
   p.locator('#rsvp-companions input').first.fill('Acompañante QA')
   p.locator('#rsvp-allergies').fill('Gluten')
   p.locator('#rsvp-consent').check()
   p.locator('#rsvp-submit').click()
   p.wait_for_timeout(250)
   d['RSVP_si']=p.locator('#reply-status').inner_text()
   p.locator('#rsvp-attending').select_option('No')
   p.locator('#rsvp-submit').click()
   d['RSVP_no']=p.locator('#reply-status').inner_text()
   p.locator('[data-mel-lang=en]').last.click()
   d['EN']=[p.locator('html').get_attribute('lang'),p.locator('#mc-guest h3').first.inner_text()]
   p.locator('#mc-stage').select_option('day')
   d['durante']=p.locator('#mc-day h2').inner_text()
   p.locator('#mc-stage').select_option('after')
   d['despues']=p.locator('#mc-day h2').inner_text()
   p.reload();d['recarga_abre_sobre']=p.locator('#mail').evaluate('(m)=>m.open')
  c.close()
  Path('pruebas.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
