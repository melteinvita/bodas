/* Read the same demo identity as the envelope and postal; no CORE data writes. */
(()=>{
  const a=document.querySelector('#firstName')?.textContent.trim()||'Clara';
  const b=document.querySelector('#secondName')?.textContent.trim().replace(/^&\s*/,'')||'Martín';
  const h=document.querySelector('.hero-title h1'),names=[...h.querySelectorAll('.cover-name')];
  const count=s=>Array.from(s).length;
  function adapt(){
    const values=names.map(n=>n.textContent.trim()),total=values.reduce((n,s)=>n+count(s),0);
    const longest=Math.max(0,...values.flatMap(s=>s.split(/\s+/).map(count)));
    const long=total>24||longest>11||values.some(s=>count(s)>16);
    const very=total>60||longest>23;
    h.classList.toggle('essence-long-names',long);
    h.classList.toggle('essence-very-long-names',very);
    document.body.classList.toggle('essence-long-identity',long);
    document.body.classList.toggle('essence-very-long-identity',very);
  }
  const custom=a!=='Clara'||b!=='Martín';
  if(custom){
    names[0].textContent=a;names[1].textContent=b;
    const pair=a+' & '+b;
    document.title=pair+' · Foto Cotidiana · CORE demo';
    for(const selector of ['#sec-story .folio span:last-child','#brindis .toast-index span:first-child','footer .signature','.mc-panel-head h2']){
      const el=document.querySelector(selector);if(el)el.textContent=pair;
    }
    const cite=document.querySelector('.story-letter cite');if(cite)cite.textContent=a;
    const projection=document.querySelector('#mc-projection>p');if(projection)projection.textContent=pair.toLocaleUpperCase()+' · 19.06.27';
    function labels(){
      const en=document.documentElement.lang==='en',val=document.documentElement.lang==='ca-ES-valencia';
      const letter=document.querySelector('.story-letter small'),reply=document.querySelector('#asistencia .folio span:last-child');
      if(letter)letter.textContent=a.toLocaleUpperCase()+(en?' · TO ':val?' · PER A ':' · PARA ')+b.toLocaleUpperCase();
      if(reply)reply.textContent=(en?'For ':val?'Per a ':'Para ')+pair;
    }
    labels();
    document.addEventListener('mel-language-change',labels);
    // Keep wide alternative initials inside the existing oval, without changing its artwork.
    for(const el of document.querySelectorAll('.essence-ornament .seal-initial')){
      if(el.getComputedTextLength()>37){el.setAttribute('textLength','37');el.setAttribute('lengthAdjust','spacingAndGlyphs');}
    }
  }
  adapt();
  new MutationObserver(adapt).observe(h,{childList:true,subtree:true,characterData:true});
})();
