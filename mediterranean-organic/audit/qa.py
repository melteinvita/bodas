from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,os
root=Path(sys.argv[1]); port=int(sys.argv[2]); output=Path(sys.argv[3])
modes=[('roots','Mediterranean_Organic_V1.06'),('keepsake','The_Keepsake_V1.06'),('promise','The_Promise_V1.06')]
results=[];errors=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE'),args=['--no-sandbox'])
 for mode,name in modes:
  context=b.new_context(viewport={'width':390,'height':844},reduced_motion='reduce')
  page=context.new_page();page.on('pageerror',lambda e: errors.append(str(e)))
  page.route('https://fonts.googleapis.com/**',lambda r:r.abort())
  page.goto(f'http://127.0.0.1:{port}/{name}.html',wait_until='load')
  page.locator('#open').click();page.locator('#enter').wait_for(state='visible')
  results.append([mode,'two actions',not page.locator('#invitation').is_visible()])
  page.locator('#enter').click();page.locator('#invitation').wait_for(state='visible')
  for width in [320,360,390,768,1440]:
   page.set_viewport_size({'width':width,'height':844})
   for lang in ['es','en','va']:
    page.locator('#lang').select_option(lang)
    results.append([mode,f'{width}-{lang}',page.evaluate('document.documentElement.scrollWidth <= innerWidth')])
  page.set_viewport_size({'width':390,'height':844});page.locator('#lang').select_option('es')
  page.evaluate("window.scrollTo(0,0)")
  page.screenshot(path=str(output.parent/(output.stem+'-'+mode+'.png')))
  page.locator('.song-piece summary').click();page.locator('#song').fill('Prueba');page.locator('#artist').fill('Artista');page.locator('#songForm button').click()
  results.append([mode,'song storage',page.evaluate("JSON.parse(localStorage.getItem('olive-rsvp-v102')).songs[0].song==='Prueba'")])
  page.reload();results.append([mode,'reload storage',page.evaluate("JSON.parse(localStorage.getItem('olive-rsvp-v102')).songs[0].song==='Prueba'")])
  context.close()
 b.close()
output.write_text(json.dumps({'results':results,'errors':errors},ensure_ascii=False,indent=2))
print('passed',sum(x[2] for x in results),'of',len(results),'errors',errors)
assert all(x[2] for x in results) and not errors
