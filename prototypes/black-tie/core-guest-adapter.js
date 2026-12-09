(()=>{'use strict';const core=MelCoreDemo,conf=MelCoreConfig,$=s=>document.querySelector(s),el=(tag,t)=>{const x=document.createElement(tag);if(t!=null)x.textContent=t;return x};const form=$('#rsvp-form'),secret=$('#secret-form'),capsule=[...document.querySelectorAll('#memories details')].find(x=>x.querySelector('[data-t="capsule"]')),album=$('#photo')?.closest('details'),after=[...document.querySelectorAll('#memories details')].find(x=>x.querySelector('[data-t="after"]'));
const music=el('section');music.className='section mc-demo';music.id='mel-core-demo';$('#rsvp').after(music);
const lang=()=>$('#lang').value;
const texts={
es:{note:'Demo local: utiliza únicamente datos ficticios. Sin envío, cifrado ni sincronización.',capsule:'Escribe para nuestro primer aniversario.',save:'Sellar cápsula de prueba',locked:'Disponible antes de la boda.',saved:'Guardado en este navegador.',fail:'No se pudo guardar.',album:'Durante la celebración podrás consultar tu mesa y compartir fotografías en el álbum moderado.',after:'Después de la boda podrás descargar nuestra postal y ver los recuerdos.',go:'Ir a los recuerdos de la boda',max:'Plazas de este enlace: ',closed:'Esta función está cerrada.',songLimit:'Ya tienes tres peticiones musicales; la asistencia se ha guardado.'},
en:{note:'Local demo: fictional data only. No sending, encryption or synchronization.',capsule:'Write for our first anniversary.',save:'Seal test capsule',locked:'Available before the wedding.',saved:'Saved in this browser.',fail:'Could not save.',album:'During the wedding, view your table and share photographs in the moderated album.',after:'After the wedding, download our postcard and revisit the memories.',go:'Go to wedding memories',max:'Seats for this link: ',closed:'This feature is closed.',songLimit:'You already have three song requests; attendance has been saved.'},
val:{note:'Demo local: només dades fictícies. Sense enviament, xifrat ni sincronització.',capsule:'Escriu per al nostre primer aniversari.',save:'Segellar càpsula de prova',locked:'Disponible abans de la boda.',saved:'Guardat en este navegador.',fail:'No s’ha pogut guardar.',album:'Durant la celebració podràs consultar la teua taula i compartir fotografies en l’àlbum moderat.',after:'Després de la boda podràs descarregar la nostra postal i veure els records.',go:'Anar als records de la boda',max:'Places d’este enllaç: ',closed:'Esta funció està tancada.',songLimit:'Ja tens tres peticions musicals; l’assistència s’ha guardat.'}};
const copy=()=>texts[lang()]||texts.es,note=el('p');note.className='fine';form.append(note);
const limit=d=>Math.max(1,Math.min(10,Number(d.groups.find(x=>x.id===new URLSearchParams(location.search).get('grupo'))?.limit??d.guestLimit)||4));
function status(s,ok,msg){s.hidden=false;s.dataset.saved=ok?'true':'false';s.textContent=msg||copy()[ok?'saved':'fail']}
const info=el('p');info.id='mc-capsule-info';capsule.querySelector('p[data-t="capsuleText"]')?.remove();const cf=el('form');cf.className='mc-core-inline';cf.id='mc-capsule-form';const area=el('textarea');area.id='mc-capsule-text';area.maxLength=500;area.required=true;const lab=el('label',copy().capsule);lab.htmlFor=area.id;lab.append(area);const cb=el('button',copy().save);cb.type='submit';const cs=el('p');cs.setAttribute('role','status');cs.hidden=true;cf.append(lab,cb,cs);capsule.append(info,cf);
function replaceDetail(detail,id){for(const x of [...detail.children])if(x.tagName!=='SUMMARY')x.remove();const p=el('p');p.id=id;const a=el('a');a.href='#mc-day';a.dataset.mcGo='1';detail.append(p,a)}
replaceDetail(album,'mc-album-info');replaceDetail(after,'mc-after-info');
function refresh(){const d=core.read(),stage=core.phase(d),valid=core.valid(d),t=copy();note.textContent=t.note+' '+t.max+limit(d);const sel=$('#companions'),max=limit(d)-1,old=Number(sel.value);if(sel.options.length!==max+1){sel.replaceChildren(...Array.from({length:max+1},(_,i)=>new Option(String(i),String(i))));sel.value=String(Math.min(old,max));renderCompanions(true)}core.renderGuest(lang());secret.hidden=stage!=='before'||!valid;secret.closest('details').querySelector('[data-t="secretText"]').textContent=t.note;cf.hidden=stage!=='before'||!valid;info.textContent=stage==='before'?t.capsule:t.locked;$('#mc-album-info').textContent=t.album;$('#mc-after-info').textContent=t.after;lab.firstChild.textContent=t.capsule;cb.textContent=t.save;document.querySelectorAll('[data-mc-go]').forEach(a=>{a.textContent=t.go;a.hidden=!['day','after','anniversary'].includes(stage)||!valid})}
form.onsubmit=e=>{e.preventDefault();const d=core.read(),t=copy(),s=$('#rsvp-status');if(core.phase(d)!=='before'||!core.valid(d)){status(s,false,t.closed);return}const v=Object.fromEntries(new FormData(form)),attending=v.attend==='yes',n=attending?Number(v.companions||0):0;if(n+1>limit(d)){status(s,false,t.max+limit(d));return}const id=core.guest(d);d.responses[id]={name:String(v.name||'').trim(),attending:attending?'Sí':'No',guests:attending?n+1:0,menu:attending?v.meal||'':'',allergies:attending?v.allergy||'':'',companions:attending?Array.from({length:n},(_,i)=>({name:v['c'+(i+1)+'name']||'',menu:v['c'+(i+1)+'meal']||'',allergies:v['c'+(i+1)+'allergy']||''})):[]};if(!d.responses[id].name){status(s,false);return}for(const k of Object.keys(d.seats))if(k.startsWith(id+':')&&(!attending||Number(k.split(':').at(-1))>n))delete d.seats[k];const song=attending?core.addSong(d,v.song):'empty',ok=core.save(d);status(s,ok,ok&&song==='limit'?t.songLimit:undefined);if(ok)core.renderGuest(lang())};
secret.onsubmit=e=>{e.preventDefault();status($('#secret-status'),core.letter(core.read(),'wedding',$('#secret-text').value))};cf.onsubmit=e=>{e.preventDefault();status(cs,core.letter(core.read(),'anniversary',area.value))};
$('#lang').addEventListener('change',()=>{refresh();document.dispatchEvent(new CustomEvent('idioma:cambiado',{detail:{lang:lang()}}))});
document.dispatchEvent(new CustomEvent('wedding:rendered',{detail:{data:{...conf,n1:wedding.n1,n2:wedding.n2,sections:{rsvp:true}},lang:lang()}}));
window.addEventListener('storage',e=>{if(e.key===core.key)refresh()});let last=core.phase(core.read());setInterval(()=>{const now=core.phase(core.read());if(now!==last){last=now;refresh();MelCoreEvent.renderGuest()}},30000);
const d=core.read();$('#secret-text').value=d.letters.find(x=>x.owner===core.guest(d)&&x.type==='wedding')?.body||'';area.value=d.letters.find(x=>x.owner===core.guest(d)&&x.type==='anniversary')?.body||'';refresh();

function syncAccessibleNames(){
 const language=lang(),openWord=language==='en'?'Open invitation':language==='val'?'Obrir invitació':'Abrir invitación',photoWord=language==='en'?'Enlarge photograph':language==='val'?'Ampliar fotografia':'Ampliar fotografía';
 const envelope=$('#case-open');
 if(envelope){for(const layer of envelope.children)layer.setAttribute('aria-hidden','true');const visible=[...envelope.querySelectorAll('.card-edition,.monogram,.card-caption,.medal-stars')].map(x=>x.textContent.trim()).join(' ');const raw=envelope.textContent.trim().replace(/\s+/g,' ');envelope.setAttribute('aria-label',[openWord,visible,raw].filter(Boolean).join(' · '))}
 document.querySelectorAll('#page button[data-photo]').forEach(button=>{const visible=button.innerText.trim().replace(/\s+/g,' '),alt=button.querySelector('img')?.alt||'';button.setAttribute('aria-label',[photoWord,visible||alt].filter(Boolean).join(' · '))});
}
syncAccessibleNames();
$('#lang').addEventListener('change',syncAccessibleNames);
// Localize static accessible names that are not handled by data-t.
const accessibleCopy={
 es:{intro:'Invitación',menu:'Menú',nav:'Navegación de la invitación',language:'Idioma',count:'Cuenta atrás',scene:'Cristalería y luz de velas',progress:'Pasos de confirmación de asistencia',photo:'Fotografía ampliada',close:'Cerrar fotografía',scroll:'Continuar'},
 en:{intro:'Invitation',menu:'Menu',nav:'Invitation navigation',language:'Language',count:'Countdown',scene:'Glassware and candlelight',progress:'RSVP steps',photo:'Enlarged photograph',close:'Close photograph',scroll:'Continue'},
 val:{intro:'Invitació',menu:'Menú',nav:'Navegació de la invitació',language:'Idioma',count:'Compte arrere',scene:'Cristalleria i llum de ciris',progress:'Passos de confirmació d’assistència',photo:'Fotografia ampliada',close:'Tancar fotografia',scroll:'Continuar'}
};
function syncGuestLabels(){
 const t=accessibleCopy[lang()]||accessibleCopy.es;
 for(const [selector,key] of [['#intro','intro'],['#menu','menu'],['#navlinks','nav'],['#lang','language'],['#count','count'],['.gala-scene','scene'],['.rsvp-progress','progress'],['#photo-dialog','photo'],['#close-photo','close'],['a.scroll[aria-label]','scroll']]){for(const element of document.querySelectorAll(selector))element.setAttribute('aria-label',t[key])}
}
const menu=$('#menu'),nav=$('#navlinks');
menu.setAttribute('aria-controls','navlinks');
function closeMenu(){nav.hidden=true;menu.setAttribute('aria-expanded','false');menu.focus({preventScroll:true})}
for(const target of [menu,nav])target.addEventListener('keydown',e=>{if(e.key==='Escape'&&!nav.hidden){e.preventDefault();e.stopPropagation();closeMenu()}});
// Handle Enter explicitly; browsers differ in the detail of synthesized link clicks.
function activateMenuSection(e,a){
 const section=document.getElementById(a.hash.slice(1));if(!section||section.hidden)return;
 const heading=section.querySelector('h1,h2')||section;
 e.preventDefault();e.stopImmediatePropagation();
 if(!heading.hasAttribute('tabindex'))heading.setAttribute('tabindex','-1');
 if(location.hash!==a.hash){try{history.pushState(null,'',a.hash)}catch{}}
 // Move focus out of the menu before hiding it to avoid browser focus reset.
 heading.focus({preventScroll:true});
 nav.hidden=true;menu.setAttribute('aria-expanded','false');
 section.scrollIntoView({block:'start',behavior:'instant'});
 requestAnimationFrame(()=>{if(document.activeElement===document.body||document.activeElement===menu)heading.focus({preventScroll:true})});
}
nav.addEventListener('keydown',e=>{const a=e.target.closest('a[href^="#"]');if(a&&e.key==='Enter'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey)activateMenuSection(e,a)},true);
nav.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&e.detail===0)activateMenuSection(e,a)},true);
const focusStyle=el('style');focusStyle.textContent='#page .memory-list summary:focus-visible{outline:2px solid #e8cba6;outline-offset:4px} #page .mc-card :is(button,input,select,textarea):focus-visible{outline:2px solid #60472d;outline-offset:3px}';document.head.append(focusStyle);
syncGuestLabels();
$('#lang').addEventListener('change',syncGuestLabels);


})();