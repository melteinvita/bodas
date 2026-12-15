
const scene=document.querySelector('#scene'),openBtn=document.querySelector('#open'),skip=document.querySelector('#skip'),final=document.querySelector('#final'),replay=document.querySelector('#replay'),stage=document.querySelector('#stage'),status=document.querySelector('#status');let timers=[],active=false;const reduced=matchMedia('(prefers-reduced-motion: reduce)');function later(fn,ms){timers.push(setTimeout(fn,ms))}function clear(){timers.forEach(clearTimeout);timers=[]}function finish(){clear();active=true;scene.className='scene opening finish';stage.inert=true;stage.setAttribute('aria-hidden','true');skip.disabled=true;final.inert=false;final.setAttribute('aria-hidden','false');status.textContent='Sobre abierto';document.querySelector('#welcome').focus({preventScroll:true})}function begin(){if(active)return;active=true;stage.inert=true;skip.disabled=false;scene.className='scene opening phase-release';status.textContent='Abriendo el sobre';if(reduced.matches){finish();return}later(()=>{scene.className='scene opening phase-open';requestAnimationFrame(()=>{const f=document.querySelector('.flap');f.style.transition='none';f.style.transform='rotateX(0deg)';f.offsetHeight;requestAnimationFrame(()=>{f.style.transition='';f.style.transform=''})})},850);later(()=>scene.className='scene opening phase-card',2700);later(finish,4520)}function reset(){clear();active=false;scene.className='scene';stage.inert=false;stage.removeAttribute('aria-hidden');skip.disabled=false;final.inert=true;final.setAttribute('aria-hidden','true');status.textContent='Sobre cerrado';openBtn.focus({preventScroll:true})}openBtn.addEventListener('click',begin);skip.addEventListener('click',finish);replay.addEventListener('click',reset);

const ASSETS={"frame": "assets/77656832980eac99f1bed695.webp", "portrait": "assets/a2d5944011ca1d33982a2a41.webp", "walk": "assets/2aed2a281abac01826748750.webp", "branch": "assets/13b4f3fa51d1d571ceb8bad4.webp", "engrave": "assets/6cfae142e955b7b28b886e38.webp", "still": "assets/7db676cdb7015224b16688a2.webp", "i0": "assets/81b0aefc3d4a13c7bf1af48d.webp", "i1": "assets/adee6fdf3517724b4fc057d8.webp", "i2": "assets/462b3f159e28726805de01cf.webp", "i3": "assets/ccf829a9b797518a7ddc257d.webp", "i4": "assets/407b26f85d5420d3fba082d3.webp", "i5": "assets/5a28462e72b3226f80cf48a4.webp", "i6": "assets/0253efdcb4fbead11820e656.webp", "i7": "assets/c769c3018f78ad820daf0ccd.webp", "i8": "assets/2dcb00e8e049e6f2ca7e13ab.webp", "i9": "assets/c3c03e8aa3a12a24842d8daf.webp", "i10": "assets/e36f4ade1556105fca813f7a.webp", "i11": "assets/fc65d95c830e7720d1ed930b.webp", "cotton": "assets/96b2d91383009a9e2ab8b35a.webp", "stone": "assets/6eaafc16f23500cda3c1490c.webp", "tree": "assets/423e426b3692dd4f9104ef06.webp", "estate": "assets/7e76329e1f844ecd11271d20.webp", "banquet": "assets/d9aab97ba148521189b280b0.webp", "vellum": "assets/4fe41a430965199982e2ca11.webp", "ribbon": "assets/fc9b64b634e6c92e7d03a5f7.webp", "pressed": "assets/f9ba43b41ea0f13746ea7906.webp"};const DEFAULT_MODE=document.body.dataset.composition;
const A=ASSETS;const $=s=>document.querySelector(s);const $$=s=>Array.from(document.querySelectorAll(s));
const rows=`marry|Nos casamos|We're getting married|Ens casem
skip|Saltar apertura|Skip opening|Ometre l'obertura
replay|Volver a abrir el sobre|Open the envelope again|Tornar a obrir el sobre
openingNote|Un día para recordar, una vida para compartir.|A day to remember, a life to share.|Un dia per recordar, una vida per compartir.
enter|Abrir la invitación|Open the invitation|Obrir la invitació
openEnvelope|Abrir el sobre|Open the envelope|Obrir el sobre
until|Hasta nuestro sí|Until we say I do|Fins al nostre sí
days|Días|Days|Dies
hours|Horas|Hours|Hores
mins|Minutos|Minutes|Minuts
secs|Segundos|Seconds|Segons
chapter1|01 / Nuestra historia|01 / Our story|01 / La nostra història
heroText|Queremos celebrar el amor, la vida y el camino que nos ha traído hasta aquí.|We want to celebrate love, life and the journey that brought us here.|Volem celebrar l'amor, la vida i el camí que ens ha portat fins ací.
storyTitle|Raíces que crecen juntas.|Roots that grow together.|Arrels que creixen juntes.
storyText|Entre pequeños momentos, risas y caminos compartidos, encontramos un lugar al que siempre queremos volver: el uno al otro.|In little moments, laughter and shared journeys, we found somewhere we always want to return: each other.|Entre xicotets moments, rialles i camins compartits, hem trobat un lloc on sempre volem tornar: l'un a l'altre.
storyEnd|Y ahora queremos celebrarlo contigo.|And now we want to celebrate with you.|I ara volem celebrar-ho amb tu.
chapter2|02 / El gran día|02 / The big day|02 / El gran dia
dayTitle|Nos vemos entre olivos|Meet us among the olive trees|Ens veiem entre oliveres
venue|Una finca entre olivos|An estate among olive trees|Una finca entre oliveres
location|Alicante · Comunidad Valenciana|Alicante · Valencian Community|Alacant · Comunitat Valenciana
venueDemo|Lugar ilustrativo de la demo. Dirección exacta pendiente.|Illustrative demo venue. Exact address pending.|Lloc il·lustratiu de la demo. Adreça exacta pendent.
calendar|Añadir al calendario|Add to calendar|Afegir al calendari
ceremony|Ceremonia|Ceremony|Cerimònia
aperitif|Aperitivo|Drinks reception|Aperitiu
banquet|Banquete|Dinner|Banquet
cake|Tarta|Cake|Pastís
dance|Primer baile|First dance|Primer ball
party|Fiesta|Party|Festa
chapter3|03 / Lo esencial|03 / What matters|03 / L'essencial
stillTitle|Hecho de tierra, luz y amor.|Made of earth, light and love.|Fet de terra, llum i amor.
stillText|Hay momentos pequeños que se quedan para siempre.|Little moments stay with us forever.|Hi ha xicotets moments que es queden per sempre.
chapter4|04 / Una respuesta|04 / A reply|04 / Una resposta
rsvpTitle|¿Nos acompañas?|Will you join us?|Ens acompanyes?
rsvpText|Nos encantaría compartir este día contigo.|We would love to share this day with you.|Ens encantaria compartir este dia amb tu.
attend|¿Podrás venir?|Can you make it?|Podràs vindre?
yes|Sí, allí estaré|Yes, I'll be there|Sí, hi seré
no|No podré ir|I can't make it|No podré anar
name|Nombre y apellidos|Full name|Nom i cognoms
companions|Acompañantes|Additional guests|Acompanyants
confirm|Confirmar asistencia|Confirm attendance|Confirmar assistència
local|Demostración: los datos se guardan solo en este navegador.|Demo: data is stored only in this browser.|Demostració: les dades es guarden només en este navegador.
chapter5|05 / Contigo|05 / With you|05 / Amb tu
partTitle|Que sea también tu historia|Make it your story too|Que siga també la teua història
partText|Los detalles que compartimos hacen único este día.|The details we share make this day unique.|Els detalls que compartim fan únic este dia.
songTitle|Una canción para nosotros|A song for us|Una cançó per a nosaltres
songText|¿Qué canción no puede faltar en nuestra boda?|Which song should we play at our wedding?|Quina cançó no pot faltar en les nostres noces?
song|Canción|Song|Cançó
artist|Artista|Artist|Artista
sendSong|Sugerir canción|Suggest a song|Suggerir cançó
msgTitle|Un secreto para los dos|A secret for us both|Un secret per als dos
msgText|Escríbenos unas palabras. Las descubriremos al empezar la boda.|Write us a few words. We'll discover them when the wedding begins.|Escriu-nos unes paraules. Les descobrirem quan comencen les noces.
message|Tu mensaje|Your message|El teu missatge
sendMsg|Guardar mensaje|Save message|Guardar missatge
chapter6|06 / Recuerdos|06 / Memories|06 / Records
memoryTitle|Instantes para siempre|Moments forever|Instants per sempre
memoryBefore|El día de la boda se abrirá nuestro álbum de recuerdos.|Our memory album opens on the wedding day.|El dia de les noces s'obrirà el nostre àlbum de records.
memoryDuring|Captura un instante de esta celebración.|Capture a moment of this celebration.|Captura un instant d'esta celebració.
memoryAfter|Gracias por haber formado parte de este día.|Thank you for being part of our day.|Gràcies per haver format part d'este dia.
memoryExpired|El ciclo de esta invitación ha terminado.|This invitation's lifecycle has ended.|El cicle d'esta invitació ha acabat.
upload|Añadir fotografías|Add photos|Afegir fotografies
projection|Proyectar|Project|Projectar
downloadPhotos|Descargar fotos|Download photos|Descarregar fotos
memoryDemo|Álbum de prueba local. Compartir y proyectar en directo requiere conexión al servicio CORE.|Local demo album. Live sharing and projection require the CORE service.|Àlbum de prova local. Compartir i projectar en directe requerix el servici CORE.
giftTitle|El mejor regalo|The best gift|El millor regal
giftText|Vuestra presencia es todo lo que necesitamos. Gracias por formar parte de nuestra historia.|Your presence is all we need. Thank you for being part of our story.|La vostra presència és tot el que necessitem. Gràcies per formar part de la nostra història.
closing|Nos vemos muy pronto.|See you very soon.|Ens veiem molt prompte.
close|Cerrar|Close|Tancar
menu|Menú|Menu|Menú
choose|Selecciona una opción|Choose an option|Tria una opció
standard|Menú tradicional|Traditional menu|Menú tradicional
vegetarian|Vegetariano|Vegetarian|Vegetarià
vegan|Vegano|Vegan|Vegà
child|Infantil|Children's menu|Infantil
allergy|Alergias o intolerancias (opcional)|Allergies or intolerances (optional)|Al·lèrgies o intoleràncies (opcional)
mainGuest|Invitado principal|Main guest|Convidat principal
guest|Acompañante|Additional guest|Acompanyant
saved|Respuesta guardada en esta demo.|Reply saved in this demo.|Resposta guardada en esta demo.
songSaved|Sugerencia guardada en esta demo.|Suggestion saved in this demo.|Suggeriment guardat en esta demo.
msgSaved|Mensaje guardado en esta demo.|Message saved in this demo.|Missatge guardat en esta demo.
msgClosed|El plazo de envío de mensajes ha terminado.|The message submission period has ended.|El termini d'enviament de missatges ha acabat.
empty|Completa el campo sin dejarlo en blanco.|Please complete this field.|Completa el camp sense deixar-lo en blanc.
photoAlt|Retrato de los novios|Portrait of the couple|Retrat dels nuvis
walkAlt|Los novios pasean entre olivos|The couple walking among olive trees|Els nuvis passegen entre oliveres
photoExtra|Fotografía de la pareja|Photo of the couple|Fotografia dels nuvis
storageError|No se pudo guardar en el navegador.|Unable to save in this browser.|No s'ha pogut guardar en el navegador.
noPhotos|Añade una foto primero.|Add a photo first.|Afig una foto primer.
itinerary|El ritmo de nuestro día|The rhythm of our day|El ritme del nostre dia
sideA|Cara A · Música|Side A · Music|Cara A · Música
sideB|Correspondencia privada|Private correspondence|Correspondència privada
songOpen|Elegir una canción|Choose a song|Triar una cançó
msgOpen|Escribir una carta|Write a letter|Escriure una carta
stillAlt|Dos alianzas sobre cerámica artesanal, lino y piedra|Two rings on handmade ceramic, linen and stone|Dos aliances sobre ceràmica artesanal, lli i pedra
rootsCaption|Un camino compartido|A journey together|Un camí compartit
keepsakeCaption|Los pequeños recuerdos|Little keepsakes|Els xicotets records
promiseCaption|Dos raíces, una historia|Two roots, one story|Dos arrels, una història
placeKicker|Una pausa entre olivos|A moment among olive trees|Una pausa entre oliveres
placeTitle|Donde todo empieza|Where it all begins|On tot comença
placeCopy|La luz, la tierra y las ganas de estar juntos.|The light, the earth and the joy of being together.|La llum, la terra i les ganes d’estar junts.
ambientNote|Imagen de ambientación · no representa el lugar real|Atmospheric image · not the actual venue|Imatge d’ambientació · no representa el lloc real
feastKicker|La belleza de compartir|The beauty of sharing|La bellesa de compartir
feastTitle|Una mesa, mil recuerdos.|One table, a thousand memories.|Una taula, mil records.
feastCopy|Que no falten las risas, los abrazos ni las ganas de celebrar.|May there be laughter, embraces and joy in celebrating.|Que no falten les rialles, les abraçades ni les ganes de celebrar.
rootsTogether|Dos vidas, un mismo camino.|Two lives, one shared path.|Dos vides, un mateix camí.
pressedTitle|Lo que cuidamos, florece.|What we nurture, flourishes.|El que cuidem, floreix.
pressedCopy|Como las raíces de un olivo, queremos crecer juntos.|Like the roots of an olive tree, we want to grow together.|Com les arrels d’una olivera, volem créixer junts.`;
const T={};for(const line of rows.split('\n')){let [k,...v]=line.split('|');T[k]=v}let language='es';const t=k=>T[k]?.[['es','en','va'].indexOf(language)]||k;const locale=()=>({es:'es-ES',en:'en-GB',va:'ca-ES'}[language]);
const defaultPhotos=[{src:A.portrait,x:50,y:45,width:1127,height:1400},{src:A.walk,x:50,y:50,width:1400,height:939}];let cfg={name1:'Lucía',name2:'Mateo',date:'2027-06-19',time:'17:00',mode:DEFAULT_MODE,photos:DEFAULT_MODE==='promise'?[]:DEFAULT_MODE==='keepsake'?defaultPhotos.slice(0,1):defaultPhotos,language:'es',phase:'auto',ambient:true};
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function putText(el,txt){if(el)el.textContent=txt}function im(key,cls='',alt=''){return `<img src="${A[key]}" class="${cls}" alt="${esc(alt)}">`}function nameText(){return cfg.name1+' & '+cfg.name2}function copyHero(){return `<div class="hero-copy">${im('engrave','ornament')}<div class="small">${t('marry')}</div><h1 tabindex="-1" id="heroTitle"><span class="name-first">${esc(cfg.name1)}</span><em class="name-join">&amp;</em><span class="name-second">${esc(cfg.name2)}</span></h1><div class="date-line">${esc(displayDate())}</div><p>${t('heroText')}</p></div>`}
function displayDate(){return new Intl.DateTimeFormat(locale(),{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(cfg.date+'T12:00:00Z'))}function photo(p,cls,alt){return `<img class="${cls}" src="${esc(p.src)}" alt="${esc(alt)}" style="object-position:${Number(p.x)||0}% ${Number(p.y)||0}%">`}
// Resolution is an indicative heuristic, not a sharpness assessment. Manual selection remains available.
function usable(p){return !p.lowQuality && Number(p.width)>=600 && Number(p.height)>=600}
function recommendation(){return cfg.photos.filter(usable).length>=2?'roots':cfg.photos.length?'keepsake':'promise'}
function mode(){let m=cfg.mode==='auto'?recommendation():cfg.mode;return m==='roots'&&cfg.photos.length<2?(cfg.photos.length?'keepsake':'promise'):m==='keepsake'&&!cfg.photos.length?'promise':m}
function frameLimit(p){return Math.max(100,Math.min(p.lowQuality?320:500,(Number(p.width)||240)/.57,(Number(p.height)||240)/.83))}
function smallPrint(p){return `<figure class="keepsake-print" style="--print-width:${Math.max(80,Math.min(p.lowQuality?180:260,Number(p.width)||160))}px">${photo(p,'',t('photoExtra'))}</figure>`}
function renderHero(){let m=mode(),h='',s='';let p=cfg.photos.slice();if(m==='roots'&&cfg.mode==='auto')p.sort((a,b)=>Number(usable(b))-Number(usable(a)));if(m==='keepsake'&&cfg.mode==='auto')p.sort((a,b)=>Number(usable(b))-Number(usable(a)));
 if(m==='roots'){h=`<section class="hero">${copyHero()}<div class="hero-image">${photo(p[0],'main-photo',t('photoAlt'))}${im('branch','branch-deco')}</div></section>`;s=`<section class="wrap story roots-story"><figure>${photo(p[1],'',t('walkAlt'))}<figcaption class="small">${t('rootsCaption')}</figcaption>${im('ribbon','roots-ribbon')}</figure><div class="story-copy">${im('engrave','engrave')}<div class="small">${t('chapter1')}</div><h2>${t('storyTitle')}</h2><p>${t('storyText')}</p><p><em>${t('storyEnd')}</em></p></div></section>`;if(p.length>2)s+=`<section class="wrap" style="padding-top:0"><div class="more-photos">${p.slice(2).map(x=>photo(x,'',t('photoExtra'))).join('')}</div></section>`}
 else if(m==='keepsake'){h=`<section class="hero hero-keepsake">${copyHero()}<div class="hero-image"><div class="frame-composition" style="--frame-limit:${frameLimit(p[0])}px">${photo(p[0],'keepsake-photo',t('photoAlt'))}${im('frame','frame-img')}${im('ribbon','keepsake-ribbon')}</div></div></section>`}
 else {h=`<section class="hero-promise"><div class="promise-paper">${im('vellum','promise-vellum')}<div class="monogram monogram-atelier" aria-hidden="true"><svg class="monogram-oval" viewBox="0 0 180 180" fill="none"><ellipse cx="90" cy="90" rx="77" ry="83"/><ellipse cx="90" cy="90" rx="71" ry="77"/><path d="M90 7v9m0 148v9M13 90h8m138 0h8M86 10l4-4 4 4m-8 160 4 4 4-4"/></svg><span class="initial-one">${esc(Array.from(cfg.name1.trim())[0]||'L')}</span><i class="initial-join">&amp;</i><em class="initial-two">${esc(Array.from(cfg.name2.trim())[0]||'M')}</em></div>${copyHero()}</div></section>`}
 if(m==='keepsake')s=`<section class="wrap keepsake-story"><div class="keepsake-paper"><div class="small">${t('chapter1')}</div><h2>${t('storyTitle')}</h2><p>${t('storyText')}</p><p><em>${t('storyEnd')}</em></p></div><div class="keepsake-art">${im('vellum','keepsake-vellum')}${im('pressed','keepsake-pressed')}<span class="small">${t('keepsakeCaption')}</span>${im('ribbon','story-ribbon')}</div></section>`;
 if(m==='promise')s=`<section class="promise-story"><div class="promise-illustration">${im('tree','eternal-tree')}<span class="small">${t('promiseCaption')}</span></div><div class="promise-story-copy"><div class="small">${t('chapter1')}</div><h2>${t('storyTitle')}</h2><p>${t('storyText')}</p><p><em>${t('storyEnd')}</em></p></div></section><section class="pressed-chapter"><div class="pressed-object">${im('pressed','pressed-art')}${im('ribbon','pressed-ribbon')}<div class="pressed-names">${esc(nameText())}</div></div><div class="pressed-copy"><div class="small">${t('rootsTogether')}</div><h2>${t('pressedTitle')}</h2><p>${t('pressedCopy')}</p></div></section>`;if(m==='keepsake'&&p.length>1)s+=`<section class="wrap keepsake-prints" aria-label="${t('photoExtra')}">${p.slice(1).map(smallPrint).join('')}</section>`;$('#hero-host').innerHTML=h;$('#story-host').innerHTML=s;$('#invitation').dataset.mode=m;
}
function startDate(){// Determine UTC instant for Europe/Madrid wall clock, including DST.
 let local=Date.parse(cfg.date+'T'+cfg.time+':00Z');let guess=local;for(let i=0;i<3;i++){let p=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(guess));let z=Object.fromEntries(p.map(x=>[x.type,x.value]));let wall=Date.parse(`${z.year}-${z.month}-${z.day}T${z.hour}:${z.minute}:00Z`);guess+=local-wall}return new Date(guess)}
function endDate(){return new Date(+startDate()+8*3600000)}function expireDate(){let d=startDate();let y=d.getUTCFullYear(),m=d.getUTCMonth()+18,day=d.getUTCDate();let last=new Date(Date.UTC(y,m+1,0)).getUTCDate();return new Date(Date.UTC(y,m,Math.min(day,last),d.getUTCHours(),d.getUTCMinutes()))}function phase(){if(cfg.phase!=='auto')return cfg.phase;let now=Date.now();return now<+startDate()?'before':now<+endDate()?'during':now<+expireDate()?'after':'expired'}
function count(){let delta=Math.max(0,+startDate()-Date.now());let seconds=Math.floor(delta/1000);for(let [id,v] of [['days',Math.floor(seconds/86400)],['hours',Math.floor(seconds/3600)%24],['mins',Math.floor(seconds/60)%60],['secs',seconds%60]])putText($('#'+id),String(v).padStart(2,'0'))}setInterval(count,1000);
let state={};try{state=JSON.parse(localStorage.getItem('olive-rsvp-v102')||'{}')}catch(e){}function save(k,v){const next={...state,[k]:v};try{localStorage.setItem('olive-rsvp-v102',JSON.stringify(next));state=next;return true}catch(e){return false}}function say(el,key){el.dataset.status=key;el.textContent=t(key)}
function trimCheck(el){el.setCustomValidity(el.value.trim()? '':t('empty'));return el.reportValidity()}$$('input[required],textarea[required]').forEach(x=>x.addEventListener('input',()=>x.setCustomValidity('')));
function captureGuests(){return $$('.guest-row').map((x,i)=>({name:i?x.querySelector('.gname')?.value||'':'',menu:x.querySelector('.gmenu').value,allergy:x.querySelector('.gallergy').value}))}
function guests(data=captureGuests()){let n=1+Number($('#companions').value);$('#guestFields').innerHTML=Array.from({length:n},(_,i)=>{let g=data[i]||{};return `<div class="guest-row"><div class="meta">${i?t('guest')+' '+i:t('mainGuest')}</div>${i?`<label for="gn${i}">${t('name')}</label><input id="gn${i}" class="gname" required maxlength="100" value="${esc(g.name||'')}">`:''}<label for="gm${i}">${t('menu')}</label><select class="field gmenu" id="gm${i}" required><option value="">${t('choose')}</option>${['standard','vegetarian','vegan','child'].map(k=>`<option value="${k}" ${g.menu===k?'selected':''}>${t(k)}</option>`).join('')}</select><label for="ga${i}">${t('allergy')}</label><textarea class="gallergy" id="ga${i}" maxlength="300" style="min-height:54px">${esc(g.allergy||'')}</textarea></div>`}).join('');$$('.gname').forEach(x=>x.addEventListener('input',()=>x.setCustomValidity('')));toggleAtt()}
function toggleAtt(){let yes=$('input[name=attendance]:checked')?.value==='yes';$('#attendFields').hidden=!yes;$$('#attendFields input,#attendFields select,#attendFields textarea').forEach(x=>x.disabled=!yes)}$$('input[name=attendance]').forEach(x=>x.addEventListener('change',toggleAtt));$('#companions').addEventListener('change',()=>guests());
$('#rsvpForm').addEventListener('submit',e=>{e.preventDefault();if(phase()!=='before')return;let yn=$('input[name=attendance]:checked').value;if(!trimCheck($('#guestName')))return;if(yn==='yes'&&$$('.gname').some(x=>!trimCheck(x)))return;let v={attendance:yn,name:$('#guestName').value.trim(),companions:yn==='yes'?Number($('#companions').value):0,guests:yn==='yes'?captureGuests():[]};say($('#rsvpStatus'),save('rsvp',v)?'saved':'storageError')});
$('#songForm').addEventListener('submit',e=>{e.preventDefault();if(phase()!=='before')return;if(!trimCheck($('#song'))||!trimCheck($('#artist')))return;const ok=save('songs',[...(state.songs||[]),{song:$('#song').value.trim(),artist:$('#artist').value.trim()}]);say($('#songStatus'),ok?'songSaved':'storageError');if(ok)e.target.reset()});
$('#msgForm').addEventListener('submit',e=>{e.preventDefault();if(phase()!=='before'){say($('#msgStatus'),'msgClosed');return}if(!trimCheck($('#from'))||!trimCheck($('#message')))return;const ok=save('messages',[...(state.messages||[]),{from:$('#from').value.trim(),message:$('#message').value.trim()}]);say($('#msgStatus'),ok?'msgSaved':'storageError');if(ok)e.target.reset()});
function dl(blob,name){let u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}function stamp(d){return d.toISOString().replace(/[-:]|\.\d{3}/g,'')}$('#calendar').onclick=()=>{let content=`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//MELTEINVITA//Olive Demo//ES\r\nBEGIN:VEVENT\r\nUID:olive-demo-${cfg.date}@melteinvita\r\nDTSTAMP:${stamp(new Date())}\r\nDTSTART:${stamp(startDate())}\r\nDTEND:${stamp(endDate())}\r\nSUMMARY:${nameText().replace(/[\r\n,;\\]/g,' ')}\r\nLOCATION:Alicante (demo)\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n`;dl(new Blob([content],{type:'text/calendar'}),'boda.ics')};
let album=[],projectionTimer;function renderAlbum(){$('#album').innerHTML=album.map((src,i)=>`<figure><img src="${src}" alt="${t('photoExtra')} ${i+1}"></figure>`).join('')}
async function compress(file){let bitmap=await createImageBitmap(file);let scale=Math.min(1,900/Math.max(bitmap.width,bitmap.height));let c=document.createElement('canvas');c.width=Math.round(bitmap.width*scale);c.height=Math.round(bitmap.height*scale);c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height);bitmap.close();return c.toDataURL('image/webp',.78)}
$('#photoUpload').onchange=async e=>{if(phase()!=='during')return;for(let f of Array.from(e.target.files).slice(0,20-album.length))try{album.push(await compress(f))}catch(err){}renderAlbum();e.target.value=''};
$('#projectionBtn').onclick=()=>{if(!album.length){$('#memoryText').textContent=t('noPhotos');return}let i=0;$('#projection').hidden=false;$('#projected').src=album[0];$('#closeProjection').focus();clearInterval(projectionTimer);projectionTimer=setInterval(()=>$('#projected').src=album[++i%album.length],4500)};function closeProjection(){clearInterval(projectionTimer);$('#projection').hidden=true;$('#projectionBtn').focus()}$('#closeProjection').onclick=closeProjection;document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#projection').hidden)closeProjection()});$('#downloadPhotos').onclick=()=>{album.forEach((s,i)=>{let a=document.createElement('a');a.href=s;a.download=`polaroid-${i+1}.webp`;a.click()})};
function renderPhase(){let ph=phase();$('#msgForm').querySelectorAll('input,textarea,button').forEach(x=>x.disabled=ph!=='before');if(ph!=='before')say($('#msgStatus'),'msgClosed');else if($('#msgStatus').dataset.status==='msgClosed'){$('#msgStatus').textContent='';delete $('#msgStatus').dataset.status}$('#albumControls').hidden=!(ph==='during'||ph==='after');$('#photoUpload').disabled=ph!=='during';putText($('#memoryText'),t(({before:'memoryBefore',during:'memoryDuring',after:'memoryAfter',expired:'memoryExpired'})[ph]));$('#rsvpForm').querySelectorAll('button').forEach(x=>x.disabled=ph!=='before');$('#songForm').querySelectorAll('button').forEach(x=>x.disabled=ph!=='before')}
function render(){language=cfg.language||'es';document.documentElement.lang=language==='va'?'ca':language;$('#lang').value=language;$$('[data-t]').forEach(el=>putText(el,t(el.dataset.t)));$$('[data-aria]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.aria)));$$('[data-status]').forEach(el=>putText(el,t(el.dataset.status)));$('#intro .eyebrow').textContent=t('marry');$('.cardtext .eyebrow').textContent=t('marry');$('.final-letter .eyebrow').textContent=t('marry');$('#intro h1').innerHTML=`${esc(cfg.name1)} <em>&amp;</em> ${esc(cfg.name2)}`;$('.cardtext strong').textContent=nameText();$('#welcome').textContent=nameText();$$('.couple-names').forEach(el=>el.textContent=nameText());let date=cfg.date.split('-');$('.intro .date').textContent=`${date[2]} · ${date[1]} · ${date[0]}`;$('.cardtext span:last-child').textContent=displayDate();$('.final-letter p').textContent=displayDate();$('.topbar .small').textContent=nameText()+' · '+date[2]+'.'+date[1]+'.'+date[0].slice(2);$('#bigDate').textContent=date[2]+'.'+date[1]+'.'+date[0].slice(2);$('#dateCaption').textContent=new Intl.DateTimeFormat(locale(),{weekday:'long',timeZone:'UTC'}).format(new Date(cfg.date+'T12:00Z'))+' · '+cfg.time+' h';$('#open').setAttribute('aria-label',t('openEnvelope'));$('.closed').alt=({es:'Sobre artesanal verde olivo',en:'Handmade olive-green envelope',va:'Sobre artesanal verd oliva'})[language];$('.hint').innerHTML=({es:'Toca el sello para abrir<small>Una historia que empieza aquí</small>',en:'Touch the seal to open<small>A story begins here</small>',va:'Toca el segell per obrir<small>Una història que comença ací</small>'})[language];renderHero();$('#estate').hidden=cfg.ambient===false;$('#banquet').hidden=cfg.ambient===false;let events=['ceremony','aperitif','banquet','cake','dance','party'];let [h,m]=cfg.time.split(':').map(Number);$('#timeline').innerHTML=events.map((k,i)=>{let z=(h*60+m+[0,90,210,330,375,390][i])%1440;return `<div class="event"><div class="event-art">${im('i'+i)}</div><div class="event-copy"><time>${String(Math.floor(z/60)).padStart(2,'0')}:${String(z%60).padStart(2,'0')}</time><span>${t(k)}</span></div></div>`}).join('');guests();count();renderPhase();renderAlbum()}
$('#lang').onchange=e=>{cfg.language=e.target.value;render()};$$('[data-a]').forEach(el=>el.src=A[el.dataset.a]);$('.still-photo').style.backgroundImage=`url('${A.still}')`;$('#invitation').style.setProperty('--cotton',`url('${A.cotton}')`);$('#invitation').style.setProperty('--stone',`url('${A.stone}')`);$('#enter').onclick=()=>{document.body.classList.add('entered');$('#invitation').inert=false;$('#invitation').removeAttribute('aria-hidden');window.scrollTo(0,0);$('#heroTitle').focus({preventScroll:true})};$('#reopen').onclick=()=>{document.body.classList.remove('entered');$('#invitation').inert=true;$('#invitation').setAttribute('aria-hidden','true');window.scrollTo(0,0);reset()};
if(state.rsvp){let r=state.rsvp;$(`input[name=attendance][value="${r.attendance==='yes'?'yes':'no'}"]`).checked=true;$('#guestName').value=r.name||'';$('#companions').value=String(r.companions||0);guests(r.guests||[]);say($('#rsvpStatus'),'saved')}else guests([]);
window.addEventListener('message',e=>{if(e.source!==window.parent||e.data?.type!=='olive-preview')return;let x=e.data.config;if(!x||!Array.isArray(x.photos))return;cfg={...cfg,...x,photos:x.photos.filter(p=>typeof p.src==='string'&&(p.src.startsWith('data:image/')||Object.values(A).includes(p.src)))};render();if(e.data.enter){finish();$('#enter').click()}});render();

const revealIO=('IntersectionObserver' in window)?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('arrived');revealIO.unobserve(e.target)}}),{threshold:.18}):null;
function observeDetails(){if(revealIO)document.querySelectorAll('.event,.still-copy,.piece-art,.memory-visual,.promise-illustration,.keepsake-art,.estate-letter,.banquet-copy,.pressed-object,.pressed-copy,.hero-tree,.hero-copy,.story-copy,.keepsake-paper,.promise-story-copy,.day-intro,.letter-form,.participation-wrap > .center,.footer-paper').forEach(el=>{if(!el.classList.contains('arrived'))revealIO.observe(el)})}observeDetails();document.querySelector('#lang').addEventListener('change',observeDetails);window.addEventListener('message',observeDetails);document.querySelectorAll('.detail-block').forEach(el=>el.addEventListener('toggle',()=>{if(el.open)el.querySelector('summary').setAttribute('aria-expanded','true');else el.querySelector('summary').setAttribute('aria-expanded','false')}));

// Font enhancement is optional. Offline/local fonts remain fully functional.
let atelierFontsRequested=false;function requestAtelierFonts(){if(atelierFontsRequested)return;atelierFontsRequested=true;const link=document.createElement('link');link.rel='stylesheet';link.href='https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=Jost:wght@400;500;600&display=swap';link.media='print';link.onload=()=>{link.media='all'};document.head.append(link)}document.querySelector('#enter').addEventListener('click',requestAtelierFonts);
