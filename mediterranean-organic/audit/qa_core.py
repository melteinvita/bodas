from playwright.sync_api import sync_playwright
from pathlib import Path
import json,sys
url=sys.argv[1]; out=Path(sys.argv[2]); results=[]; errors=[]
def check(name,value):
 results.append((name,bool(value)))
 if not value: raise AssertionError(name)
def enter(p,name):
 p.goto(url+'/'+name+'.html');p.locator('#open').click();p.locator('#enter').wait_for(state='visible');check(name+' two-step',not p.locator('#invitation').is_visible());p.locator('#enter').click()
def choose(p):
 p.locator('input[name=attendance][value=yes]').check();p.locator('#guestName').fill('Invitado ficticio');p.locator('#companions').select_option('1');p.locator('#gn1').fill('Acompañante ficticio');p.locator('#gm0').select_option('standard');p.locator('#gm1').select_option('vegan');p.locator('#ga1').fill('Prueba');p.locator('#coreConsent').check();p.locator('#rsvpForm button').click()
with sync_playwright() as pw:
 for engine in ['chromium','firefox','webkit']:
  try:
   b=getattr(pw,engine).launch(); ctx=b.new_context(viewport={'width':390,'height':844},reduced_motion='reduce')
   p=ctx.new_page();p.on('pageerror',lambda e: errors.append(str(e)));p.route('https://fonts.googleapis.com/**',lambda r:r.abort())
   panel=ctx.new_page();panel.on('pageerror',lambda e: errors.append(str(e)));panel.goto(url+'/panel.html');panel.locator('#mc-stage').select_option('before')
   enter(p,'Mediterranean_Organic_V1.06')
   choose(p);check(engine+' RSVP stored',p.evaluate("Object.values(MelCoreEvent.read().responses)[0]?.companions[0]?.menu==='vegan'"))
   p.locator('.song-piece summary').click();p.locator('#song').fill('Perfect');p.locator('#artist').fill('Ed Sheeran');p.locator('#songForm button').click();check(engine+' music',p.evaluate('MelCoreDemo.read().songs.length===1'))
   p.locator('.message-piece summary').click();p.locator('#from').fill('Invitado ficticio');p.locator('#message').fill('Carta ficticia');p.locator('#capsule').fill('Cápsula ficticia');p.locator('#msgForm button').click();check(engine+' both letters',p.evaluate('MelCoreDemo.read().letters.length===2'))
   for name in ['The_Keepsake_V1.06','The_Promise_V1.06']:
    enter(p,name);check(engine+' shared state '+name,p.locator('#guestName').input_value()=='Invitado ficticio')
    for width in [320,390,768,1440]:
     p.set_viewport_size({'width':width,'height':844})
     for lang in ['es','en','va']:
      p.locator('#lang').select_option(lang);check(engine+' '+name+' '+str(width)+' '+lang,p.evaluate('document.documentElement.scrollWidth<=innerWidth'))
   panel.reload();panel.locator('#mc-table-name').fill('Olivo');panel.locator('#mc-table-cap').fill('2');panel.get_by_role('button',name='Añadir mesa').click();panel.locator('#mc-assignments select').first.select_option(index=1);check(engine+' seating',panel.evaluate('Object.keys(MelCoreEvent.read().seats).length===1'))
   panel.locator('#mc-stage').select_option('day');p.reload();p.locator('#open').click();p.locator('#enter').click();p.locator('#mc-day').wait_for(state='visible');check(engine+' wedding day',p.locator('#mc-day').is_visible())
   check(engine+' photo form',p.locator('#mc-photo-file').is_visible());p.locator('#mc-photo-file').set_input_files({'name':'test.png','mimeType':'image/png','buffer':bytes.fromhex('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c63606060f80f0001040100a9f565e50000000049454e44ae426082')});p.locator('#mc-photo-consent').check()
   panel.locator('#mc-stage').select_option('after');p.reload();p.locator('#open').click();p.locator('#enter').click();check(engine+' thanks',p.locator('#mc-day').is_visible())
   panel.locator('#mc-stage').select_option('expired');p.reload();check(engine+' expiration',p.locator('#mc-expired-screen').is_visible())
   ctx.close();b.close()
  except Exception as e:
   errors.append(engine+': '+str(e)[:800])
out.write_text(json.dumps({'results':results,'errors':errors},indent=2))
print('CORE passed',sum(x[1] for x in results),'of',len(results),'errors',errors)
assert not errors and all(x[1] for x in results)
