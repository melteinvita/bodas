/* French Romance V3 — one shared invitation, three independent editorial compositions.
   Demo photos are provisional existing test assets, never used for real weddings. */
(function(){
'use strict';
const allowed=['galerie','souvenir','promesses'];
const demoPhotos=['img/plantillas/french-romance/demo-portrait-01.jpg','img/plantillas/french-romance/demo-portrait-02.webp'];
const labels={
 es:{rsvp:'Confirmar asistencia',chapter:'Recuerdos de nuestra historia',illustration:'Ilustración de correspondencia · no es el lugar de celebración',photo:'Fotografía de la pareja',demo:'Demostración · fotografías provisionales'},
 val:{rsvp:'Confirmar assistència',chapter:'Records de la nostra història',illustration:'Il·lustració de correspondència · no és el lloc de celebració',photo:'Fotografia de la parella',demo:'Demostració · fotografies provisionals'},
 en:{rsvp:'Confirm attendance',chapter:'Memories of our story',illustration:'Correspondence illustration · not the wedding venue',photo:'Photograph of the couple',demo:'Demo · temporary photographs'}
};
const params=new URLSearchParams(location.search);
let data=null,lang='es';
let originalLayout=null;
const editorial={
 es:{galerie:'Nuestra historia, en imágenes',souvenir:'Un pequeño recuerdo, una gran historia',promesses:'Una carta para quienes queremos',note:'Hay recuerdos que no caben en una fotografía.',sign:'Con todo nuestro cariño,',gallery:'Recuerdos de nuestra historia',illustration:'Ilustración decorativa · consulta abajo el lugar de celebración'},
 val:{galerie:'La nostra història, en imatges',souvenir:'Un xicotet record, una gran història',promesses:'Una carta per a les persones que estimem',note:'Hi ha records que no caben en una fotografia.',sign:'Amb tot el nostre afecte,',gallery:'Records de la nostra història',illustration:'Il·lustració decorativa · consulta més avall el lloc de celebració'},
 en:{galerie:'Our story, in photographs',souvenir:'A little keepsake, a lifelong story',promesses:'A letter to the people we love',note:'Some memories cannot fit in a photograph.',sign:'With all our love,',gallery:'Memories of our story',illustration:'Decorative illustration · see the venue below'}
};
// Fictional demo narrative only; actual clients retain their original editable words.
const demoNarrative={
 es:{galerie:{message:'Hay instantes que querríamos guardar para siempre. El más bonito está por llegar, y queremos vivirlo contigo.',story:'Una tarde cualquiera se convirtió en nuestra primera historia. Desde entonces hemos coleccionado risas, caminos y pequeños momentos. Ahora queremos añadir un recuerdo más: el día en que nos demos el sí, rodeados de quienes queremos.',title:'Instantes que nos trajeron aquí'},souvenir:{message:'No necesitamos un álbum perfecto para recordar lo que sentimos. Nos basta con saber que estarás a nuestro lado en este día.',story:'De todas las cosas que guardamos, nos quedamos con las pequeñas: una conversación interminable, un café compartido, una mirada que lo decía todo. Esta invitación es otro de esos recuerdos, y lleva tu nombre.',title:'Los pequeños recuerdos',note:'Lo más bonito de una fotografía es todo lo que nos hace recordar.'},promesses:{message:'Te escribimos esta carta porque hay cosas que merecen quedarse en el papel. Hemos elegido caminar juntos, y nos haría felices que estuvieras cerca cuando nos prometamos un futuro.',story:'Nuestra historia se ha escrito despacio, entre palabras, silencios y gestos cotidianos. Hoy empezamos una página nueva. Gracias por formar parte de las anteriores y por acompañarnos en la que viene.',title:'La historia que seguimos escribiendo'}},
 val:{galerie:{message:'Hi ha instants que voldríem guardar per sempre. El més bonic està per arribar, i volem viure’l amb tu.',story:'Una vesprada qualsevol es va convertir en la nostra primera història. Des d’aleshores hem col·leccionat rialles, camins i xicotets moments. Ara volem afegir un record més: el dia que ens donem el sí, envoltats de les persones que estimem.',title:'Instants que ens han portat ací'},souvenir:{message:'No necessitem un àlbum perfecte per recordar el que sentim. Ens basta saber que estaràs al nostre costat este dia.',story:'De tot el que guardem, ens quedem amb les coses menudes: una conversa interminable, un café compartit, una mirada que ho deia tot. Esta invitació és un altre d’eixos records, i porta el teu nom.',title:'Els xicotets records',note:'El més bonic d’una fotografia és tot el que ens fa recordar.'},promesses:{message:'T’escrivim esta carta perquè hi ha coses que mereixen quedar-se en el paper. Hem triat caminar junts, i ens faria feliços que estigueres prop quan ens prometem un futur.',story:'La nostra història s’ha escrit a poc a poc, entre paraules, silencis i gestos quotidians. Hui comencem una pàgina nova. Gràcies per formar part de les anteriors i acompanyar-nos en la que ve.',title:'La història que continuem escrivint'}},
 en:{galerie:{message:'Some moments are worth keeping forever. The loveliest is still to come, and we want to share it with you.',story:'An ordinary afternoon became the beginning of our story. Since then we have collected laughter, journeys and little moments. Now we want to add one more memory: the day we say yes, surrounded by the people we love.',title:'The moments that brought us here'},souvenir:{message:'We do not need a perfect album to remember how we feel. Knowing you will be beside us on this day is enough.',story:'Of all the things we keep, we treasure the little ones: an endless conversation, a shared coffee, a glance that said everything. This invitation is another of those memories, and it has your name on it.',title:'The little memories',note:'The loveliest thing about a photograph is everything it brings back.'},promesses:{message:'We are writing you this letter because some things deserve to stay on paper. We have chosen to walk together, and it would make us happy to have you near when we promise each other a future.',story:'Our story has been written slowly, in words, silences and everyday gestures. Today we begin a new page. Thank you for being part of the earlier ones and for joining us in the next.',title:'The story we keep writing'}}
};
const chapterCopy={
 es:{galerie:'Las imágenes guardan instantes; las palabras, todo lo que sentimos.',souvenir:'Un recuerdo pequeño puede guardar una historia inmensa.',promesses:'Las palabras también son recuerdos.'},
 val:{galerie:'Les imatges guarden instants; les paraules, tot el que sentim.',souvenir:'Un record menut pot guardar una història immensa.',promesses:'Les paraules també són records.'},
 en:{galerie:'Photographs hold moments; words hold everything we feel.',souvenir:'A little keepsake can hold a whole story.',promesses:'Words are memories, too.'}
};
const el=id=>document.getElementById(id);
const safe=src=>window.safeUrl(src,{image:true});
function prepare(d,isDemo){
 const source=[['hero',d.heroPhoto],...(Array.isArray(d.galleryPhotos)?d.galleryPhotos:[]).map((src,i)=>['gallery-'+i,src])];
 const seen=new Set(),entries=[];
 for(const [slot,raw] of source){const src=safe(raw);if(src&&!seen.has(src)){seen.add(src);entries.push({slot,src});}}
 let photos=entries.map(e=>e.src),slots=entries.map(e=>e.slot);
 const selected=isDemo?params.get('composition'):d.frenchComposition;
 if(isDemo){
   const variant=allowed.includes(selected)?selected:'galerie';
   photos=variant==='promesses'?[]:variant==='souvenir'?demoPhotos.slice(0,1):demoPhotos.slice();
   slots=photos.map((_,i)=>i===0?'hero':'gallery-'+(i-1));
   d.frenchDemo=true;
 }else d.frenchDemo=false;
 let composition=allowed.includes(selected)?selected:(photos.length>=2?'galerie':photos.length?'souvenir':'promesses');
 // Missing photographs cannot create empty frames. Explicit no-photo is always respected.
 if(composition==='promesses'||!photos.length){composition='promesses';photos=[];slots=[];}
 d.frenchCompositionResolved=composition;
 d.frenchViewPhotos=photos;
 d.frenchViewSlots=slots;
 if(isDemo&&window.MelCoreEvent)window.MelCoreEvent.configureWedding(d);
}
function options(d,src,slot){
 const value=(d.frenchPhotoSlots&&d.frenchPhotoSlots[slot])||(d.frenchPhotoSettings&&d.frenchPhotoSettings[src])||{};
 const clamp=n=>Math.min(100,Math.max(0,Number.isFinite(Number(n))?Number(n):50));
 return {x:clamp(value.x),y:clamp(value.y),fit:value.fit==='cover'?'cover':'contain',treatment:['original','warm','mono'].includes(value.treatment)?value.treatment:'original'};
}
function create(tag,id,parent){
 let n=el(id);if(!n){n=document.createElement(tag);n.id=id;parent.appendChild(n);}return n;
}
function applyPhoto(img,d,src,slot){
 const o=options(d,src,slot);
 img.style.objectPosition=o.x+'% '+o.y+'%';
 img.style.objectFit=o.fit;
 img.dataset.treatment=o.treatment;
}
const practical={
es:{eyebrow:'¡NOS CASAMOS!',dress:'Cóctel Elegante (Se ruega reservar el color blanco para la novia)',transport:'Habrá servicio de autobuses desde el centro de Elche a las 11:45h y regreso a las 02:00h.',gift:'Vuestra presencia es nuestro mejor regalo. Si además queréis tener un detalle con nosotros para nuestra luna de miel:',deadline:'15 de mayo de 2027',events:[['Ceremonia','Jardines de la Finca'],['Cóctel de Bienvenida','Terraza de los Olivos'],['Banquete','Salón Acristalado'],['Gran Fiesta','Zona Chill & Dance']],open:'Abrir la invitación',music:'Activar o pausar la música',language:'Idioma de la invitación'},
val:{eyebrow:'ENS CASEM!',dress:'Còctel elegant (Es prega reservar el color blanc per a la nóvia)',transport:'Hi haurà servei d’autobusos des del centre d’Elx a les 11:45 h i tornada a les 02:00 h.',gift:'La vostra presència és el nostre millor regal. Si a més voleu tindre un detall amb nosaltres per a la lluna de mel:',deadline:'15 de maig de 2027',events:[['Cerimònia','Jardins de la finca'],['Còctel de benvinguda','Terrassa de les Oliveres'],['Banquet','Saló de vidre'],['Gran festa','Zona Chill & Dance']],open:'Obrir la invitació',music:'Activar o pausar la música',language:'Idioma de la invitació'},
en:{eyebrow:'WE ARE GETTING MARRIED!',dress:'Elegant cocktail attire (Please reserve white for the bride)',transport:'Buses will leave central Elche at 11:45 am and return at 2:00 am.',gift:'Your presence is our greatest gift. If you would also like to contribute to our honeymoon:',deadline:'15 May 2027',events:[['Ceremony','Estate gardens'],['Welcome reception','Olive terrace'],['Wedding banquet','Glass hall'],['Celebration','Chill & Dance area']],open:'Open the invitation',music:'Play or pause music',language:'Invitation language'}
};
function translate(){
 if(!data)return;
 const l=labels[lang]||labels.es;
 const p=practical[lang]||practical.es;
 el('wax-seal')?.setAttribute('aria-label',p.open);
 el('music-toggle')?.setAttribute('aria-label',p.music);
 el('music-toggle')?.setAttribute('title',p.music);
 el('lang-switcher')?.setAttribute('aria-label',p.language);
 document.querySelectorAll('#gallery-grid img').forEach((img,i)=>{img.alt=l.photo+' '+(i+1)});
 if(data.frenchDemo){
   for(const [id,value] of [['env-eyebrow',p.eyebrow],['eyebrow',p.eyebrow],['dress-code',p.dress],['transport-info',p.transport],['gift-message',p.gift],['rsvp-deadline',p.deadline]]){const n=el(id);if(n)n.textContent=value}
   document.querySelectorAll('#timeline-list .timeline-item').forEach((n,i)=>{const copy=p.events[i];if(copy){n.querySelector('.timeline-title').textContent=copy[0];n.querySelector('.timeline-place').textContent=copy[1]}});
 }
 const sender=el('fr-envelope-sender');if(sender)sender.textContent=[data.n1,data.n2].filter(Boolean).join(' & ');
 const cta=el('fr-rsvp-link');if(cta)cta.textContent=l.rsvp;
 const e=editorial[lang]||editorial.es;
 const letterSign=el('fr-letter-sign');if(letterSign)letterSign.textContent=e.sign;
 const letterNames=el('fr-letter-names');if(letterNames)letterNames.textContent=[data.n1,data.n2].filter(Boolean).join(' & ');
 const title=el('sec-gallery')?.querySelector('h2');if(title)title.textContent=e.gallery;
 const bridge=el('fr-story-bridge');if(bridge)bridge.textContent=(chapterCopy[lang]||chapterCopy.es)[document.body.dataset.frComposition]||'';
 document.querySelectorAll('#gallery-grid .fr-memory-caption').forEach(n=>{n.textContent=[data.n1,data.n2].filter(Boolean).join(' & ');});
 const caption=el('fr-location-caption');if(caption)caption.textContent=e.illustration;
 const folio=el('fr-folio');if(folio)folio.textContent=e[document.body.dataset.frComposition]||e.promesses;
 const note=el('fr-note');if(note)note.textContent=data.frenchDedication||e.note;
 const sign=el('fr-sign-label');if(sign)sign.textContent=e.sign;
 const hero=el('fr-hero-photo');if(hero)hero.alt=l.photo;
 const demo=el('fr-demo-label');if(demo)demo.textContent=l.demo;
 if(data.frenchDemo){
   const variant=document.body.dataset.frComposition;
   const n=(demoNarrative[lang]||demoNarrative.es)[variant]||demoNarrative.es.promesses;
   for(const [id,value] of [['message',n.message],['fr-vow',n.message],['story-title',n.title],['story-text',n.story]]){const target=el(id);if(target)target.textContent=value}
   if(note&&n.note)note.textContent=n.note;
 }
}
function resetLayout(){
 if(!originalLayout)return;
 const {hero,card,bg,children,gallery,galleryNext,galleryParent}=originalLayout;
 children.forEach(n=>card.appendChild(n));hero.insertBefore(bg,card);
 const title=gallery.querySelector('h2');if(title){title.setAttribute('data-i18n','gallery');if(window.Idiomas)title.textContent=window.Idiomas.t('gallery')||'Galería';}
 gallery.classList.remove('fr-story-inset');
 if(galleryNext&&galleryNext.parentNode===galleryParent)galleryParent.insertBefore(gallery,galleryNext);else galleryParent.appendChild(gallery);
 ['fr-head','fr-details','fr-letter-note','fr-photo-spread','fr-story-signature','fr-story-bridge'].forEach(id=>el(id)?.remove());
 ['fr-rsvp-link','fr-monogram','fr-folio','fr-demo-label','fr-location-caption','fr-envelope-sender'].forEach(id=>el(id)?.remove());
 bg.replaceChildren();bg.hidden=false;bg.classList.remove('fr-small-source');delete bg.dataset.orientation;originalLayout=null;data=null;
}
function render(d,language){
 if(d.template!=='french-romance'){delete document.body.dataset.frComposition;resetLayout();return;}
 data=d;lang=language;
 const body=document.body;body.dataset.frComposition=d.frenchCompositionResolved;
 const hero=el('hero'),card=hero.querySelector('.hero-content'),bg=el('hero-bg'),gallery=el('sec-gallery');
 const overlay=el('envelope-overlay');const sender=create('p','fr-envelope-sender',overlay);overlay.insertBefore(sender,overlay.querySelector('.env-top-hint'));
 const photos=d.frenchViewPhotos||[];
 if(!originalLayout)originalLayout={hero,card,bg,children:[...card.children],gallery,galleryNext:gallery.nextSibling,galleryParent:gallery.parentNode};
 const head=create('div','fr-head',card),details=create('div','fr-details',card),spread=create('div','fr-photo-spread',card);
 const folio=create('p','fr-folio',head);head.prepend(folio);
 const mono=create('div','fr-monogram',head);mono.setAttribute('aria-hidden','true');
 mono.replaceChildren();const initials=[d.n1,d.n2].map(n=>String(n||'').trim().charAt(0).toUpperCase());for(let i=0;i<2;i++){const span=document.createElement('span');span.textContent=initials[i];span.className='fr-initial-'+(i+1);mono.append(span);}
 for(const n of [card.querySelector('.hero-kicker'),card.querySelector('.hero-script'),card.querySelector('.hero-names')])if(n)head.appendChild(n);
 head.insertBefore(mono,head.querySelector('.hero-names'));
 for(const n of [el('hero-date-pill'),card.querySelector('.hero-details'),card.querySelector('.hero-footnote')])if(n)details.appendChild(n);
 const cta=create('a','fr-rsvp-link',details);cta.href='#sec-rsvp';cta.hidden=!(d.sections&&d.sections.rsvp);
 const demo=create('small','fr-demo-label',details);demo.hidden=!d.frenchDemo||!photos.length;
 const noteBox=create('div','fr-letter-note',spread);
 const note=create('p','fr-note',noteBox);
 const stamp=create('span','fr-note-stamp',noteBox);stamp.setAttribute('aria-hidden','true');
 const vow=create('p','fr-vow',details);vow.textContent=d.message||'';
 const letterSign=create('p','fr-letter-sign',details);
 const letterNames=create('p','fr-letter-names',details);
 details.insertBefore(vow,el('hero-date-pill'));details.insertBefore(letterSign,el('hero-date-pill'));details.insertBefore(letterNames,el('hero-date-pill'));
 spread.insertBefore(bg,noteBox);
 bg.replaceChildren();bg.style.backgroundImage='none';bg.hidden=!photos.length;bg.classList.remove('fr-small-source');delete bg.dataset.orientation;
 if(photos.length){
   const img=document.createElement('img');img.id='fr-hero-photo';img.decoding='async';img.fetchPriority=d.frenchDemo&&document.documentElement.classList.contains('fr-envelope-loading')?'low':'high';
   applyPhoto(img,d,photos[0],d.frenchViewSlots?.[0]);
   img.addEventListener('error',()=>fallbackHero(img),{once:true});
   img.addEventListener('load',()=>{if(img.naturalWidth<500||img.naturalHeight<500)bg.classList.add('fr-small-source');bg.dataset.orientation=img.naturalWidth/img.naturalHeight>1.15?'landscape':img.naturalWidth/img.naturalHeight<.88?'portrait':'square';},{once:true});
   img.src=photos[0];bg.appendChild(img);
   // Keep the portrait downloading while the envelope is visible; increase
   // priority once the cover is decoded or the guest activates the seal.
   if(d.frenchDemo&&document.documentElement.classList.contains('fr-envelope-loading')&&window.FrenchEnvelopeArtworkReady){
     const prioritize=()=>{if(img.isConnected)img.fetchPriority='high';};
     window.FrenchEnvelopeArtworkReady.then(prioritize);
     el('wax-seal')?.addEventListener('click',prioritize,{once:true});
     el('env-skip')?.addEventListener('click',prioritize,{once:true});
   }
 }
 gallery.hidden=!(d.sections&&d.sections.gallery)||photos.length<2;
 const galleryTitle=gallery.querySelector('h2');if(galleryTitle)galleryTitle.removeAttribute('data-i18n');
 gallery.querySelectorAll('img').forEach((img,i)=>{applyPhoto(img,d,photos[i+1],d.frenchViewSlots?.[i+1]);img.addEventListener('error',()=>{img.parentElement.hidden=true;if(![...gallery.querySelectorAll('.gallery-item')].some(n=>!n.hidden))gallery.hidden=true;},{once:true});});
 const story=el('sec-story');
 const bridge=create('p','fr-story-bridge',story);
 const storyText=el('story-text');storyText.after(bridge);
 // Keep the photographs in the couple's own letter, rather than a detached gallery.
 const integrated=body.dataset.frComposition==='galerie'&&!story.hidden&&!gallery.hidden;
 gallery.classList.toggle('fr-story-inset',integrated);
 if(integrated)bridge.after(gallery);else story.after(gallery);
 gallery.querySelectorAll('.gallery-item').forEach(item=>{
   let caption=item.querySelector('.fr-memory-caption');
   if(!caption){caption=document.createElement('span');caption.className='fr-memory-caption';item.append(caption);}
 });
 const signature=create('div','fr-story-signature',story);story.append(signature);
 const sign=create('span','fr-sign-label',signature);
 const names=create('strong','fr-sign-names',signature);names.textContent=[d.n1,d.n2].filter(Boolean).join(' & ');
 const location=el('sec-location');
 const cap=create('p','fr-location-caption',location);location.insertBefore(cap,location.firstChild);
 translate();
}
document.addEventListener('idioma:cambiado',e=>{lang=e.detail.lang;translate();});
function fallbackHero(img){
 if(!img?.isConnected)return;
 const bg=el('hero-bg'),gallery=el('sec-gallery');
 bg.hidden=true;gallery.hidden=true;gallery.querySelector('#gallery-grid')?.replaceChildren();
 document.body.classList.remove('has-hero-photo');document.body.dataset.frComposition='promesses';translate();
}
function waitForHero(maxWait=6500){
 const img=el('fr-hero-photo'),bg=el('hero-bg');
 if(!img||!img.isConnected||bg.hidden||(img.complete&&img.naturalWidth>0))return Promise.resolve('ready');
 return new Promise(resolve=>{
   let settled=false,timer;
   const done=state=>{if(settled)return;settled=true;clearTimeout(timer);img.removeEventListener('load',loaded);img.removeEventListener('error',failed);resolve(state);};
   const loaded=()=>done('ready');
   const failed=()=>{fallbackHero(img);done('fallback');};
   img.addEventListener('load',loaded,{once:true});img.addEventListener('error',failed,{once:true});
   timer=setTimeout(()=>{fallbackHero(img);done('timeout-fallback');},maxWait);
   if(img.complete&&img.getAttribute('src')){if(img.naturalWidth>0)loaded();else failed();}
 });
}
window.FrenchAdaptive={prepare,render,waitForHero};
})();
