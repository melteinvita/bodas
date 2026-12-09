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
const el=id=>document.getElementById(id);
const safe=src=>window.safeUrl(src,{image:true});
function prepare(d,isDemo){
 const source=[d.heroPhoto,...(Array.isArray(d.galleryPhotos)?d.galleryPhotos:[])].map(safe).filter(Boolean);
 let photos=[...new Set(source)];
 const selected=isDemo?params.get('composition'):d.frenchComposition;
 if(isDemo){
   const variant=allowed.includes(selected)?selected:'galerie';
   photos=variant==='promesses'?[]:variant==='souvenir'?demoPhotos.slice(0,1):demoPhotos.slice();
   d.frenchDemo=true;
 }else d.frenchDemo=false;
 let composition=allowed.includes(selected)?selected:(photos.length>=2?'galerie':photos.length?'souvenir':'promesses');
 // Missing photographs cannot create empty frames. Explicit no-photo is always respected.
 if(composition==='promesses'||!photos.length){composition='promesses';photos=[];}
 d.frenchCompositionResolved=composition;
 d.heroPhoto=photos[0]||'';
 d.galleryPhotos=photos.slice(1);
}
function options(d,src){
 const value=(d.frenchPhotoSettings&&d.frenchPhotoSettings[src])||{};
 const clamp=n=>Math.min(100,Math.max(0,Number.isFinite(Number(n))?Number(n):50));
 return {x:clamp(value.x),y:clamp(value.y),fit:value.fit==='cover'?'cover':'contain',treatment:['original','warm','mono'].includes(value.treatment)?value.treatment:'original'};
}
function create(tag,id,parent){
 let n=el(id);if(!n){n=document.createElement(tag);n.id=id;parent.appendChild(n);}return n;
}
function applyPhoto(img,d,src){
 const o=options(d,src);
 img.style.objectPosition=o.x+'% '+o.y+'%';
 img.style.objectFit=o.fit;
 img.dataset.treatment=o.treatment;
}
function translate(){
 if(!data)return;
 const l=labels[lang]||labels.es;
 const cta=el('fr-rsvp-link');if(cta)cta.textContent=l.rsvp;
 const title=el('sec-gallery')?.querySelector('h2');if(title)title.textContent=l.chapter;
 const caption=el('fr-location-caption');if(caption)caption.textContent=l.illustration;
 const hero=el('fr-hero-photo');if(hero)hero.alt=l.photo;
 const demo=el('fr-demo-label');if(demo)demo.textContent=l.demo;
}
function render(d,language){
 if(d.template!=='french-romance'){delete document.body.dataset.frComposition;return;}
 data=d;lang=language;
 const body=document.body;body.dataset.frComposition=d.frenchCompositionResolved;
 const hero=el('hero'),card=hero.querySelector('.hero-content'),bg=el('hero-bg');
 const cta=create('a','fr-rsvp-link',card);cta.href='#sec-rsvp';cta.hidden=!(d.sections&&d.sections.rsvp);
 const mono=create('div','fr-monogram',card);mono.setAttribute('aria-hidden','true');
 mono.textContent=[d.n1,d.n2].map(n=>String(n||'').trim().charAt(0).toUpperCase()).join(' · ');
 card.insertBefore(mono,card.querySelector('.hero-names'));
 bg.replaceChildren();bg.style.backgroundImage='none';bg.hidden=!d.heroPhoto;
 if(d.heroPhoto){
   const img=document.createElement('img');img.id='fr-hero-photo';img.src=d.heroPhoto;img.decoding='async';img.fetchPriority='high';
   applyPhoto(img,d,d.heroPhoto);
   img.addEventListener('error',()=>{bg.hidden=true;body.classList.remove('has-hero-photo');body.dataset.frComposition='promesses';},{once:true});
   img.addEventListener('load',()=>{if(img.naturalWidth<500||img.naturalHeight<500)bg.classList.add('fr-small-source');else bg.classList.remove('fr-small-source');},{once:true});
   bg.appendChild(img);
 }
 const gallery=el('sec-gallery');
 gallery.hidden=!(d.sections&&d.sections.gallery)||!d.galleryPhotos.length;
 gallery.querySelectorAll('img').forEach((img,i)=>{applyPhoto(img,d,d.galleryPhotos[i]);img.addEventListener('error',()=>{img.parentElement.hidden=true;if(![...gallery.querySelectorAll('.gallery-item')].some(n=>!n.hidden))gallery.hidden=true;},{once:true});});
 const location=el('sec-location');
 const cap=create('p','fr-location-caption',location);location.insertBefore(cap,location.firstChild);
 const demo=create('small','fr-demo-label',card);demo.hidden=!d.frenchDemo||!d.heroPhoto;
 translate();
}
document.addEventListener('idioma:cambiado',e=>{lang=e.detail.lang;translate();});
window.FrenchAdaptive={prepare,render};
})();
