"""Experimental local CORE adapter, preserving Olive Estate guest artwork and forms.
Usage: python integrate_core.py candidate reference-core
No authenticated backend; do not enter real information.
"""
import sys,re,shutil
from pathlib import Path
out,ref=map(Path,sys.argv[1:]); core=out/'core';core.mkdir(exist_ok=True)
def write(name,s): (core/name).write_text(s)
def get(name):return (ref/name).read_text()
def replace(s,a,b):
    if a not in s:raise ValueError(a)
    return s.replace(a,b)
bridge=get('bridge.js').replace('after-midnight','mediterranean-organic').replace("n1:'Elena',n2:'Gabriel'","n1:'Lucía',n2:'Mateo'").replace("time:'18:30',endTime:'02:00'","time:'17:00',endTime:'01:00'").replace('NightCoreBridge','OliveCoreBridge').replace("document.documentElement.lang==='ca-valencia'","['ca','ca-valencia'].includes(document.documentElement.lang)")
write('bridge.js',bridge)
write('core-policy.js',get('core-policy.js').replace("'after-midnight'","'mediterranean-organic'"))
s=get('core-demo.js').replace("'after-midnight'","'mediterranean-organic'")
# Keep shared data model and playlist engine; Olive's approved form layout is the adapter.
s=s.replace("const phase=d=>allowed.includes(d.stage)","const phase=d=>window.OLIVE_PREVIEW_PHASE|| (allowed.includes(d.stage)").replace("policy.phase(d.wedding||window.DEFAULT_WEDDING_DATA);","policy.phase(d.wedding||window.DEFAULT_WEDDING_DATA));")
s=s[:s.index('function renderGuest(lang)')] + "window.MelCoreDemo={read,save,phase,plan,allowed,key:KEY,scope,guest,valid,mine,norm,match};\n})();\n"
write('core-demo.js',s)
s=get('core-demo-event.js').replace("'after-midnight'","'mediterranean-organic'").replace('After Midnight','The Olive Estate').replace('after-midnight-postal.png','olive-estate-postal.png').replace("'portrait.html'","'Mediterranean_Organic_V1.06.html'").replace("getElementById('form')","getElementById('rsvpForm')").replace("getElementById('next').addEventListener","getElementById('next')?.addEventListener").replace("getElementById('main')","getElementById('invitation')").replace('window.NightRsvp','window.OliveRsvp')
# Restore response only on first render; don't overwrite unsaved edits on language switch.
s=s.replace('let wedding=null,lang=', 'let restored=false,wedding=null,lang=').replace('renderGuest();restoreResponse()','renderGuest();if(!restored){restored=true;restoreResponse()}')
# Ensure expired content is hidden rather than merely inert, and overlay cannot survive.
s=s.replace("closed.hidden=p!=='expired';","closed.hidden=p!=='expired';shell.hidden=p==='expired';document.getElementById('scene').hidden=p==='expired';")
s=s.replace("x.fillStyle='#080808'","x.fillStyle='#414b36'").replace("x.strokeStyle='#080808'","x.strokeStyle='#414b36'")
# Keep async photo errors diagnostically observable without claiming persistence.
s=s.replace("catch{out.textContent=t.fail}finally{b.disabled=false}", "catch(err){console.warn('CORE local photo save failed:',err?.name,err?.message);out.textContent=t.fail}finally{b.disabled=false}")
write('core-demo-event.js',s)
write('core-demo-panel.js',get('core-demo-panel.js'))
scripts=''.join(f'<script src="core/{x}"></script>' for x in ['bridge.js','core-policy.js','core-demo.js','core-demo-event.js'])
# Add an explicit local-demo consent field, capsule and status checks, no new artistic resources.
for f in out.glob('*.html'):
    if f.name.startswith('Editor'):
        e=f.read_text().replace('Mediterranean_Organic_V1.06.html','Mediterranean_Organic_V1.06.html?coreWedding=olive-editor-preview&preview=1')
        e=replace(e,"div.append(l,inp)}h.append(div)","div.append(l,inp)}let tl=document.createElement('label');tl.textContent='Tratamiento reversible';let treatment=document.createElement('select');for(const [v,t] of [['original','Original'],['warm','Cálido'],['mono','Blanco y negro']])treatment.add(new Option(t,v));treatment.value=p.treatment||'original';treatment.onchange=()=>{p.treatment=treatment.value;send()};div.append(tl,treatment);h.append(div)")
        e=replace(e,"src:c.toDataURL('image/webp',.84),x:50","src:c.toDataURL('image/webp',.84),original:URL.createObjectURL(f),originalName:f.name,treatment:'original',x:50")
        e=replace(e,"div.append(info);for","div.append(info);if(p.original){let a=document.createElement('a');a.textContent='Descargar original';a.href=p.original;a.download=p.originalName;div.append(a)}for")
        f.write_text(e);continue
    h=f.read_text()
    h=replace(h,'<script src="olive.js"></script>',scripts+'<script src="olive.js"></script>')
    h=replace(h,'<option>4</option></select>','<option>4</option><option>5</option><option>6</option><option>7</option><option>8</option><option>9</option></select>')
    h=replace(h,'<button class="action solid" type="submit" data-t="confirm">','<label><input id="coreConsent" type="checkbox" required> <span data-t="coreConsent">Acepto guardar estos datos ficticios en este navegador.</span></label><button class="action solid" type="submit" data-t="confirm">')
    h=replace(h,'<textarea id="message" required maxlength="1500"></textarea>','<textarea id="message" maxlength="1500"></textarea><label for="capsule" data-t="capsule">Cápsula del primer aniversario (opcional)</label><textarea id="capsule" maxlength="1500"></textarea>')
    f.write_text(h)
p=out/'olive.js';s=p.read_text()
s=replace(s,'const rows=`','const rows=`songDuplicate|Canción repetida o límite de tres peticiones.|Duplicate song or three-request limit.|Cançó repetida o límit de tres peticions.\ncoreConsent|Acepto guardar datos ficticios en este navegador.|I agree to store fictional data in this browser.|Accepte guardar dades fictícies en este navegador.\ncapsule|Cápsula del primer aniversario (opcional)|First anniversary capsule (optional)|Càpsula del primer aniversari (opcional)\n')
# Preserve approved default appearance; treatments only change preview CSS.
s=replace(s,"object-position:${Number(p.x)||0}% ${Number(p.y)||0}%","object-position:${Number(p.x)||0}% ${Number(p.y)||0}%;filter:${({original:'none',warm:'sepia(.14) saturate(.9)',mono:'grayscale(1)'})[p.treatment]||'none'}")
# Keep original layout, adapt to shared CORE local model.
s=replace(s,"function phase(){if(cfg.phase!=='auto')return cfg.phase;", "function phase(){if(window.MelCoreDemo){let stage=MelCoreDemo.phase(MelCoreDemo.read());return stage==='day'?'during':stage==='anniversary'?'after':stage}if(cfg.phase!=='auto')return cfg.phase;")
i=s.index("$('#rsvpForm').addEventListener");j=s.index('function dl(',i)
s=s[:i]+'''window.OliveRsvp={restore(r){$('#guestName').value=r.name;const yes=r.attending==='Sí';const input=$('input[name=attendance][value="'+(yes?'yes':'no')+'"]');input.checked=true;$('#companions').value=String(yes?r.guests-1:0);guests(yes?[{menu:r.menu,allergy:r.allergies},...r.companions.map(c=>({name:c.name,menu:c.menu,allergy:c.allergies}))]:[]);$('#coreConsent').checked=!!r.consent}};
$('#rsvpForm').addEventListener('submit',e=>{e.preventDefault();if(phase()!=='before')return;let yn=$('input[name=attendance]:checked').value;if(!trimCheck($('#guestName')))return;if(yn==='yes'&&$$('.gname').some(x=>!trimCheck(x)))return;let all=yn==='yes'?captureGuests():[],main=all[0]||{};let ok=MelCoreEvent.saveResponse({attending:yn==='yes'?'Sí':'No',name:$('#guestName').value.trim(),guests:yn==='yes'?all.length:1,menu:main.menu||'',allergies:main.allergy||'',consent:$('#coreConsent').checked,companions:all.slice(1).map(g=>({name:g.name,menu:g.menu,allergies:g.allergy}))});say($('#rsvpStatus'),ok?'saved':'storageError')});
$('#songForm').addEventListener('submit',e=>{e.preventDefault();let m=MelCoreDemo,d=m.read();if(m.phase(d)!=='before'||!m.valid(d)||!trimCheck($('#song'))||!trimCheck($('#artist')))return;let raw=$('#song').value.trim()+' — '+$('#artist').value.trim(),owner=m.guest(d);let own=d.songs.filter(x=>x.owner===owner);let key=x=>{let match=m.match(x);return m.norm(match?match[0]+' '+match[1]:x)};if(own.length>=3||own.some(x=>key(x.raw)===key(raw))){say($('#songStatus'),'songDuplicate');return}d.songs.push({id:crypto.randomUUID?.()||String(Date.now()),owner,raw,moment:'any'});let ok=m.save(d);say($('#songStatus'),ok?'songSaved':'storageError');if(ok)e.target.reset()});
$('#msgForm').addEventListener('submit',e=>{e.preventDefault();let m=MelCoreDemo,d=m.read();if(m.phase(d)!=='before'||!m.valid(d)){say($('#msgStatus'),'msgClosed');return}if(!trimCheck($('#from')))return;let owner=m.guest(d),v=[['wedding',$('#message').value.trim()],['anniversary',$('#capsule').value.trim()]];if(!v.some(x=>x[1]))return;d.letters=d.letters.filter(x=>x.owner!==owner).concat(v.filter(x=>x[1]).map(([type,body])=>({owner,type,body,from:$('#from').value.trim()})));let ok=m.save(d);say($('#msgStatus'),ok?'msgSaved':'storageError');if(ok)e.target.reset()});
'''+s[j:]
# Shared policy receives config before rendering; date used by guest and lab default is identical.
s=replace(s,"function render(){language=cfg.language||'es';", "function render(){language=cfg.language||'es';window.OLIVE_PREVIEW_PHASE=new URLSearchParams(location.search).has('preview')&&cfg.phase!=='auto'?(cfg.phase==='during'?'day':cfg.phase):null;const end=new Date((Date.parse(cfg.date+'T'+cfg.time+':00Z')+8*3600000));window.DEFAULT_WEDDING_DATA={...window.DEFAULT_WEDDING_DATA,n1:cfg.name1,n2:cfg.name2,date:cfg.date,time:cfg.time,endTime:end.toISOString().slice(11,16)};")
s=replace(s,"renderPhase();renderAlbum()}","renderPhase();renderAlbum();OliveCoreBridge.render()}")
s=replace(s,"$('#albumControls').hidden=!(ph==='during'||ph==='after');","$('#albumControls').hidden=true;")
# Make stage changes visible across local tabs, and evaluate actual date changes on refresh.
s+="\nwindow.addEventListener('storage',e=>{if(e.key===MelCoreDemo.key)renderPhase()});\n"
s=replace(s,"https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=Jost:wght@400;500;600&display=swap","atelier-fonts.css")
p.write_text(s)
shutil.copytree(ref/'fonts',out/'fonts',dirs_exist_ok=True)
font_css=[]
for family,name in [('cormorant-garamond','Cormorant Garamond'),('jost','Jost')]:
    for face in sorted((out/'fonts').glob(family+'-*.woff')):
        weight,style=face.stem.removeprefix(family+'-').split('-')
        font_css.append("@font-face{font-family:'"+name+"';src:url('fonts/"+face.name+"') format('woff');font-weight:"+weight+";font-style:"+style+";font-display:swap}")
(out/'atelier-fonts.css').write_text('\n'.join(font_css)+'\n')
# The lab and projection deliberately lack the invitation-specific identity and remain separate.
(out/'panel.html').write_text('<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Laboratorio CORE local</title><link rel="stylesheet" href="core/core-lab.css"><main><h1>Laboratorio MELTEINVITA CORE</h1><p>Simulación local. No usar datos de bodas reales. No existe autenticación ni sincronización.</p><nav><a data-noire-guest href="Mediterranean_Organic_V1.06.html">The Roots</a> · <a data-noire-guest href="The_Keepsake_V1.06.html">The Keepsake</a> · <a data-noire-guest href="The_Promise_V1.06.html">The Promise</a></nav><div id="mc-panel"></div></main>'+scripts+'<script src="core/core-demo-panel.js"></script></html>')
(out/'projection.html').write_text('<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Proyección local</title><link rel="stylesheet" href="core/core-lab.css"><main id="mc-projection" aria-live="polite"></main>'+scripts+'</html>')
write('core-lab.css','body{background:#f5f0e7;color:#36422f;font:16px/1.6 system-ui;margin:0}main{max-width:900px;margin:auto;padding:2rem}a{color:inherit}.mc-card{padding:1rem;margin:1rem 0;border:1px solid #c9c4b5;border-radius:4px;background:#fffdf8}.mc-field{display:block;margin:.5rem 0}.mc-field input:not([type=checkbox]),.mc-field select,.mc-field textarea{display:block;max-width:100%;width:100%;box-sizing:border-box;font:inherit;padding:.45rem}.mc-button{font:inherit;padding:.5rem 1rem;background:#3c4934;color:white;border:0;border-radius:2px;cursor:pointer}.mc-polaroid img{max-width:100%;max-height:70vh;object-fit:contain}button:focus-visible,a:focus-visible{outline:2px solid #7b5c3c;outline-offset:3px}')
with (out/'olive.css').open('a') as f:f.write('\n.mc-card{border:1px solid #c9c4b5;background:#f5f0e7;padding:1.2rem;margin:1rem 0}.mc-field{display:block;margin:.5rem 0}.mc-field input:not([type=checkbox]),.mc-field select,.mc-field textarea{display:block;width:100%;font:inherit;padding:.5rem}.mc-button{background:#3c4934;color:#fff;padding:.6rem 1rem;border:0;font:inherit}.mc-polaroid img{width:100%;object-fit:contain}.mc-polaroids{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:1rem}.mc-expired-screen{padding:3rem;text-align:center}.mc-demo-notice{font-size:.85rem}.mc-gate{margin:1rem auto}.mc-expired #invitation{display:none!important}.mc-expired #scene{display:none!important}.invitation input[type=checkbox]{width:1.15rem;min-height:1.15rem;height:1.15rem;padding:0;accent-color:#48543c;vertical-align:middle}.invitation label:has(>input[type=checkbox]){display:flex;align-items:flex-start;gap:.5rem}.invitation #memory [data-t=chapter6],.invitation #memoryText,.invitation #memory [data-t=memoryDemo]{color:#1b2517}.invitation input:focus-visible,.invitation button:focus-visible,.invitation summary:focus-visible{outline:2px solid #6b7556;outline-offset:3px}\n')
