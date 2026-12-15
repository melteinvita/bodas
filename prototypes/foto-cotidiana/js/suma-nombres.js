/* Shared demo identity. Preserve the default approved artwork. */
(()=>{
 const a=document.querySelector('#firstName')?.textContent.trim().replace(/^&\s*/,'')||'Clara',b=document.querySelector('#secondName')?.textContent.trim().replace(/^&\s*/,'')||'Martín';
 document.querySelectorAll('.seal-a').forEach(e=>e.textContent=Array.from(a)[0]);
 document.querySelectorAll('.seal-b').forEach(e=>e.textContent=Array.from(b)[0]);
 if(document.body.classList.contains('essence')||(a==='Clara'&&b==='Martín'))return;
 const pair=a+' & '+b,h=document.querySelector('.hero-title h1'),moment=document.body.classList.contains('moment');
 if(moment){const spans=h.querySelectorAll('.cover-name');spans[0].textContent=a+' &';spans[1].textContent=b}
 else{h.replaceChildren(document.createTextNode(a+' &'),document.createElement('br'),document.createTextNode(b));const head=document.querySelector('.hero-head span');if(head)head.textContent=Array.from(a)[0]+' & '+Array.from(b)[0]}
 document.body.classList.toggle('mel-long-identity',Array.from(a+b).length>24);
 document.title=pair+' · Foto Cotidiana · CORE demo';
 for(const selector of ['#sec-story .folio span:last-child','#brindis .toast-index span:first-child','footer .signature']){const el=document.querySelector(selector);if(el)el.textContent=pair}
 const cite=document.querySelector('.story-letter cite');if(cite)cite.textContent=a;
 function labels(){const lang=document.documentElement.lang,reply=document.querySelector('#asistencia .folio span:last-child');if(reply)reply.textContent=(lang==='en'?'For ':lang==='ca-ES-valencia'?'Per a ':'Para ')+pair}
 labels();document.addEventListener('mel-language-change',labels);
 document.addEventListener('DOMContentLoaded',()=>{const title=document.querySelector('.mc-panel-head h2'),projection=document.querySelector('#mc-projection>p');if(title)title.textContent=pair;if(projection)projection.textContent=pair.toLocaleUpperCase()+' · 19.06.27'},{once:true});
})();
