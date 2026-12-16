from pathlib import Path
from playwright.sync_api import sync_playwright
import http.server, threading, functools, json, time
root=Path(__file__).resolve().parents[1]; out=root/'candidate'/'qa-output';out.mkdir(exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)));threading.Thread(target=srv.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{srv.server_port}/candidate/'
results=[]
with sync_playwright() as p:
 for engine in ['chromium','firefox','webkit']:
  try:b=getattr(p,engine).launch()
  except Exception as e:results.append({'engine':engine,'launch_error':str(e)[:600]});continue
  for mode in ['bloom','petal','vow']:
   for width in [320,390,768,1024,1440]:
    for lang in ['es','en','val']:
     page=b.new_page(viewport={'width':width,'height':844 if width<768 else 900},reduced_motion='reduce'); page.set_default_timeout(10000);errors=[];failed=[]
     page.on('pageerror',lambda e:errors.append(str(e)));page.on('requestfailed',lambda r:failed.append(r.url));page.on('response',lambda r:failed.append(r.url) if r.status>=400 else None)
     row={'engine':engine,'mode':mode,'width':width,'language':lang}
     try:
      page.goto(base+mode+'.html',wait_until='load');page.locator('#bg-language').select_option(lang);page.locator('#open').click();page.locator('#inside').wait_for(state='visible');page.evaluate('document.fonts.ready');page.evaluate('''async()=>{const imgs=[...document.querySelectorAll('img')];for(const i of imgs)i.loading='eager';await Promise.all(imgs.map(i=>i.decode().catch(()=>{})))}''')
      row.update(page.evaluate('''()=>({noOverflow:document.documentElement.scrollWidth<=innerWidth+1,images:[...document.images].every(x=>x.complete&&x.naturalWidth>0),fonts:document.fonts.status==='loaded',focus:document.activeElement?.id==='names',language:document.documentElement.lang,photos:document.querySelectorAll('[data-photo]').length})'''))
      if engine=='chromium' and lang=='es' and width in [390,1440]:page.screenshot(path=str(out/f'{mode}-{width}.jpg'),type='jpeg',quality=78)
      if width==390:
       f=page.locator('#bg-rsvp-form'); f.locator('input[value=yes]').check();f.locator('[name=name]').fill('Invitado Demo');f.locator('[name=menu]').select_option(index=1);f.locator('[name=companions]').select_option('1');f.locator('[name=companion_0]').fill('Invitada Demo');f.locator('[name=companion_menu_0]').select_option('vegano');f.locator('button').click();row['rsvp']=f.locator('.bg-rsvp-receipt').is_visible();f.locator('input[value=no]').check();f.locator('button').click();row['decline']=f.locator('.bg-rsvp-receipt').is_visible();page.locator('#repeat').click();row['repeat']=page.locator('#scene').is_visible();page.locator('#skip').click();row['skip']=page.locator('#inside').is_visible();page.reload();row['languagePersisted']=page.locator('#bg-language').input_value()==lang
      row['errors']=errors;row['failed']=failed
     except Exception as e:row['exception']=str(e)[:500]
     finally:page.close();results.append(row)
  b.close()
(out/'matrix.json').write_text(json.dumps(results,ensure_ascii=False,indent=2));bad=[r for r in results if 'exception'in r or 'launch_error'in r or any(r.get(k) is False for k in ['noOverflow','images','fonts','focus','rsvp','decline','repeat','skip','languagePersisted']) or r.get('errors') or r.get('failed')];print(f'{len(results)-len(bad)}/{len(results)} profiles acceptable');print(json.dumps(bad[:5],ensure_ascii=False));raise SystemExit(bool(bad))
