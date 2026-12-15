from playwright.sync_api import sync_playwright
from pathlib import Path
import json,sys,io
from PIL import Image
url=sys.argv[1]; out=Path(sys.argv[2]); results=[]; errors=[]
fixture=io.BytesIO();Image.new('RGB',(90,60),'#a6ab89').save(fixture,'PNG')
def check(name,value):
 results.append((name,bool(value)))
 if not value: raise AssertionError(name)
def enter(p,name):
 p.goto(url+'/'+name+'.html');p.locator('#open').click();p.locator('#enter').wait_for(state='visible');check(name+' two-step',not p.locator('#invitation').is_visible());p.locator('#enter').click()
def choose(p):
 p.locator('input[name=attendance][value=yes]').check();p.locator('#guestName').fill('Invitado ficticio');p.locator('#companions').select_option('1');p.locator('#gn1').fill('Acompañante ficticio');p.locator('#gm0').select_option('standard');p.locator('#gm1').select_option('vegan');p.locator('#ga1').fill('Prueba');p.locator('#coreConsent').check();p.locator('#rsvpForm button').click()
with sync_playwright() as pw:
 for engine in ([sys.argv[3]] if len(sys.argv)>3 else ['chromium','firefox','webkit']):
  try:
   b=getattr(pw,engine).launch(); ctx=b.new_context(viewport={'width':390,'height':844},reduced_motion='reduce')
   p=ctx.new_page();p.on('pageerror',lambda e: errors.append(str(e)));p.on('console',lambda msg: print('PHOTO DEBUG',msg.text) if 'CORE local photo save failed' in msg.text else None);p.route('https://fonts.googleapis.com/**',lambda r:r.abort())
   panel=ctx.new_page();panel.on('pageerror',lambda e: errors.append(str(e)));panel.goto(url+'/panel.html');panel.locator('#mc-stage').select_option('before')
   enter(p,'Mediterranean_Organic_V1.06')
   p.wait_for_function("[...document.styleSheets].some(x=>x.href?.endsWith('atelier-fonts.css'))");p.evaluate("Promise.all([document.fonts.load('400 24px Cormorant Garamond'),document.fonts.load('400 16px Jost')])");check(engine+' local fonts',p.evaluate("[...document.fonts].filter(f=>f.status==='loaded').some(f=>f.family.includes('Cormorant'))&&[...document.fonts].filter(f=>f.status==='loaded').some(f=>f.family.includes('Jost'))"));choose(p);check(engine+' RSVP stored',p.evaluate("Object.values(MelCoreEvent.read().responses)[0]?.companions[0]?.menu==='vegan'"))
   p.locator('.song-piece summary').click();p.locator('#song').fill('Perfect');p.locator('#artist').fill('Ed Sheeran');p.locator('#songForm button').click();check(engine+' music',p.evaluate('MelCoreDemo.read().songs.length===1'))
   p.locator('.message-piece summary').click();p.locator('#from').fill('Invitado ficticio');p.locator('#message').fill('Carta ficticia');p.locator('#capsule').fill('Cápsula ficticia');p.locator('#msgForm button').click();check(engine+' both letters',p.evaluate('MelCoreDemo.read().letters.length===2'))
   for name in ['Mediterranean_Organic_V1.06','The_Keepsake_V1.06','The_Promise_V1.06']:
    enter(p,name);check(engine+' shared state '+name,p.locator('#guestName').input_value()=='Invitado ficticio')
    p.set_viewport_size({'width':390,'height':844});p.locator('#lang').select_option('es');p.evaluate('document.fonts.ready');p.evaluate('window.scrollTo(0,0)');p.screenshot(path=str(out.parent/(engine+'-'+name+'.png')))
    for width in [320,390,768,1440]:
     p.set_viewport_size({'width':width,'height':844})
     for lang in ['es','en','va']:
      p.locator('#lang').select_option(lang);check(engine+' '+name+' '+str(width)+' '+lang,p.evaluate('document.documentElement.scrollWidth<=innerWidth'))
   p.set_viewport_size({'width':320,'height':844});p.evaluate("cfg.name1='María de los Ángeles';cfg.name2='Alejandro Sebastián';render()");check(engine+' long names',p.evaluate("document.documentElement.scrollWidth<=innerWidth"))
   p.evaluate("cfg.name1='Lucía';cfg.name2='Mateo';render()")
   panel.reload();panel.locator('#mc-table-name').fill('Olivo');panel.locator('#mc-table-cap').fill('2');panel.get_by_role('button',name='Añadir mesa').click();panel.locator('#mc-assignments select').first.select_option(index=1);check(engine+' seating',panel.evaluate('Object.keys(MelCoreEvent.read().seats).length===1'))
   panel.locator('#mc-stage').select_option('day');p.reload();p.locator('#open').click();p.locator('#enter').click();p.locator('#mc-day').wait_for(state='visible');check(engine+' wedding day',p.locator('#mc-day').is_visible())
   check(engine+' photo form',p.locator('#mc-photo-file').is_visible());p.locator('#mc-photo-file').set_input_files({'name':'test.png','mimeType':'image/png','buffer':fixture.getvalue()});p.locator('#mc-photo-consent').check()
   p.locator('#mc-day').get_by_role('button',name='Guardar Polaroid').click()
   try:
    p.wait_for_function("MelCoreEvent.read().photoRevision>=1",timeout=12000)
   except Exception:
    print('PHOTO DEBUG',p.locator('#mc-day').inner_text()[:1000],p.evaluate('MelCoreEvent.read().photoRevision'))
    raise
   panel.reload();panel.get_by_role('button',name='Aprobar',exact=True).click();p.reload();p.locator('#open').click();p.locator('#enter').click();p.locator('#mc-approved-album img').wait_for();check(engine+' approved album',p.locator('#mc-approved-album img').count()==1)
   projection=ctx.new_page();projection.goto(url+'/projection.html');projection.locator('#mc-projection img').wait_for();check(engine+' separate projection',projection.locator('#mc-projection img').count()==1);projection.close()

   panel.locator('#mc-stage').select_option('after');p.reload();p.locator('#open').click();p.locator('#enter').click();check(engine+' thanks',p.locator('#mc-day').is_visible())
   panel.locator('#mc-stage').select_option('expired');p.reload();check(engine+' expiration',p.locator('#mc-expired-screen').is_visible() and not p.locator('#scene').is_visible())
   editor=ctx.new_page();editor.goto(url+'/Editor_The_Olive_Estate_V1.06.html')
   editor.locator('#preview').wait_for();frame=editor.frame_locator('#preview')
   frame.locator('#invitation').wait_for(state='visible')
   check(engine+' editor roots',frame.locator('#invitation').get_attribute('data-mode')=='roots')
   editor.locator('#files').set_input_files({'name':'test.png','mimeType':'image/png','buffer':fixture.getvalue()})
   editor.get_by_text('Descargar original',exact=True).wait_for();check(engine+' original retained',editor.get_by_text('Descargar original',exact=True).count()>0)
   editor.locator('#empty').click();frame.locator('[data-mode=promise]').wait_for();check(engine+' editor no photos',frame.locator('#hero-host .main-photo').count()==0)
   editor.locator('#files').set_input_files({'name':'test.png','mimeType':'image/png','buffer':fixture.getvalue()})
   frame.locator('[data-mode=keepsake]').wait_for();check(engine+' low resolution keepsake',frame.locator('.keepsake-photo').count()==1)
   editor.get_by_text('Descargar original',exact=True).wait_for()
   editor.get_by_text('Tratamiento reversible',exact=True).locator('..').locator('select').last.select_option('mono')
   frame.locator('.keepsake-photo[style*="grayscale"]').wait_for();check(engine+' reversible treatment',frame.locator('.keepsake-photo[style*="grayscale"]').count()==1)
   editor.close()
   groups=ctx.new_page();groups.goto(url+'/panel.html?coreWedding=olive-group-test');groups.locator('#mc-stage').select_option('before');groups.locator('#mc-group-name').fill('Grupo de prueba');groups.locator('#mc-group-limit').fill('2');groups.get_by_role('button',name='Crear enlace').click();groups.locator('#mc-guest-mode').select_option('named');groups.get_by_role('button',name='Guardar configuración de invitados').click()
   group_url=groups.locator('#mc-group-list a').first.get_attribute('href')
   g=ctx.new_page();g.goto(group_url);g.locator('#open').click();g.locator('#enter').click();check(engine+' group cap',g.locator('#companions option').nth(2).is_disabled())
   g.locator('input[name=attendance][value=no]').check();g.locator('#guestName').fill('Invitación ficticia');g.locator('#coreConsent').check();g.locator('#rsvpForm button').click();check(engine+' negative RSVP',g.evaluate("Object.values(MelCoreEvent.read().responses)[0]?.attending==='No'"))
   g.goto(url+'/Mediterranean_Organic_V1.06.html?coreWedding=olive-group-test');g.locator('#open').click();g.locator('#enter').click();check(engine+' invalid link guard',not g.locator('#rsvp').is_visible());groups.close();g.close()
   if engine=='chromium':
    normal=b.new_context(viewport={'width':390,'height':844},reduced_motion='no-preference')
    k=normal.new_page();k.goto(url+'/Mediterranean_Organic_V1.06.html?coreWedding=olive-animation-test');k.locator('#open').focus();k.keyboard.press('Enter');k.locator('#enter').wait_for(state='visible');check(engine+' normal animation two-step',not k.locator('#invitation').is_visible());k.locator('#enter').focus();k.keyboard.press('Enter');check(engine+' keyboard entry',k.locator('#invitation').is_visible());k.locator('#reopen').click();check(engine+' reopen',k.locator('#open').is_visible() and not k.locator('#invitation').is_visible());normal.close()
   ctx.close();b.close()
  except Exception as e:
   errors.append(engine+': '+str(e)[:800])
out.write_text(json.dumps({'results':results,'errors':errors},indent=2))
print('CORE passed',sum(x[1] for x in results),'of',len(results),'errors',errors)
assert not errors and all(x[1] for x in results)
