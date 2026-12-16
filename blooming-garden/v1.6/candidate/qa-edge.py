"""Additional isolated test fixtures, no real wedding data."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import functools,http.server,threading,json
root=Path(__file__).resolve().parents[1]; out=root/'candidate'/'qa-output';out.mkdir(exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)));threading.Thread(target=srv.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{srv.server_port}/candidate/'
rows=[]
with sync_playwright() as pw:
 b=pw.chromium.launch()
 for mode in ['bloom','petal','vow']:
  page=b.new_page(viewport={'width':320,'height':720},reduced_motion='reduce');page.set_default_timeout(10000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));row={'composition':mode}
  try:
   page.goto(base+mode+'.html');page.locator('#open').click();page.locator('#inside').wait_for(state='visible');page.evaluate('document.fonts.ready');
   page.evaluate("""()=>{const p=document.querySelectorAll('.bg-person');p[0].textContent='María Alejandra de los Ángeles';p[1].textContent='Sebastián Alejandro Fernández';document.querySelector('.bg-farewell-names').textContent=p[0].textContent+' & '+p[1].textContent}""");page.wait_for_timeout(200);row['longNames']=page.evaluate('document.documentElement.scrollWidth<=innerWidth+1');page.screenshot(path=str(out/f'{mode}-long-320.jpg'),type='jpeg',quality=78)
   counts=[]
   for width,height,brightness in [(90,160,.45),(160,90,1.55),(120,120,1)]:
    n=page.evaluate('''async ([w,h,light])=>{for(const photo of document.querySelectorAll('[data-photo]')){await photo.decode();const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.filter=`brightness(${light})`;x.drawImage(photo,0,0,w,h);photo.src=c.toDataURL('image/jpeg',.65);await photo.decode()}return document.documentElement.scrollWidth<=innerWidth+1}''',[width,height,brightness]);counts.append(n)
   row['photoFixtureNoOverflow']=all(counts);row['photoCount']=page.locator('[data-photo]').count()
   f=page.locator('#bg-rsvp-form');row['invalidBlank']=not f.evaluate('(el)=>el.checkValidity()');f.locator('input[value=yes]').check();f.locator('[name=name]').fill('Invitado Ficticio');f.locator('[name=menu]').select_option(index=1);f.locator('[name=companions]').select_option('1');row['invalidCompanion']=not f.evaluate('(el)=>el.checkValidity()');f.locator('[name=companion_0]').fill('Acompañante Ficticio');f.locator('[name=companion_menu_0]').select_option('vegano');f.locator('button').click();row['rsvpSaved']='Guardado' in f.locator('output').inner_text();
   s=page.locator('#bg-song');s.locator('input').fill('Canción Ficticia');s.locator('button').click();row['musicSaved']='Guardado' in s.locator('output').inner_text();s.locator('button').click();row['duplicateRejected']='Ya has sugerido' in s.locator('output').inner_text();
   m=page.locator('#bg-message');m.locator('textarea').fill('Mensaje ficticio');m.locator('button').click();row['messageSaved']='Guardado' in m.locator('output').inner_text();c=page.locator('.bg-core-capsule');c.locator('textarea').fill('Cápsula ficticia');c.locator('button').click();row['capsuleSaved']='Guardado' in c.locator('output').inner_text();
   page.reload();page.locator('#skip').click();row['persisted']=f.locator('[name=name]').input_value()=='Invitado Ficticio' and c.locator('textarea').input_value()=='Cápsula ficticia';
   # Explicit QA-only lifecycle changes through the shared local model, never real data.
   page.evaluate("""()=>{const d=MelCoreDemo.read();d.stage='day';MelCoreDemo.save(d)}""");page.reload();page.locator('#skip').click();page.locator('#mc-day').wait_for(state='visible');row['dayAlbum']=page.locator('#mc-approved-album').count()==1;row['dayRsvpClosed']=not f.is_visible();row['dayPhotoControl']=page.locator('#mc-photo-file').count()==1;
   page.evaluate("""()=>{const d=MelCoreDemo.read();d.stage='after';MelCoreDemo.save(d)}""");page.reload();page.locator('#skip').click();page.locator('#mc-day').wait_for(state='visible');row['afterThanks']=page.locator('#mc-day').inner_text().strip()!='';
   page.evaluate("""()=>{const d=MelCoreDemo.read();d.stage='expired';MelCoreDemo.save(d)}""");page.reload();row['expiryCloses']=page.locator('#mc-expired-screen').is_visible() and not page.locator('#scene').is_visible();
   page.goto(base+'projection.html');row['projectionEmpty']=page.locator('#mc-projection').is_visible();row['errors']=errors
  except Exception as e:row['exception']=str(e)[:800]
  finally:page.close();rows.append(row)
 b.close()
(out/'edge.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2));bad=[r for r in rows if r.get('exception') or r.get('errors') or any(v is False for v in r.values())];print(json.dumps(rows,ensure_ascii=False));print(f'{len(rows)-len(bad)}/{len(rows)} edge profiles acceptable');raise SystemExit(bool(bad))
