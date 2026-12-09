(() => {
  const cfg=window.BLACK_TIE_EDITORIAL;
  if(!cfg)return;
  const percent=(n,fallback)=>Number.isFinite(n)?Math.min(100,Math.max(0,n)):fallback;
  function apply(img,photo){
    if(!img||!photo||typeof photo.src!=="string"||!photo.src.trim())return false;
    img.src=photo.src;img.alt=String(photo.alt||"");
    img.style.setProperty("--photo-x",percent(photo.x,50)+"%");
    img.style.setProperty("--photo-y",percent(photo.y,50)+"%");
    img.style.setProperty("--photo-filter",photo.treatment==="mono"?"grayscale(100%)":"none");
    return true;
  }
  for(const key of ["hero","portrait"])apply(document.querySelector('[data-couple-photo="'+key+'"]'),cfg[key]);
  const extra=document.getElementById("editorial-extra");
  const dialog=document.getElementById("photo-dialog");
  for(const photo of (Array.isArray(cfg.additional)?cfg.additional:[])){
    const b=document.createElement("button"),img=document.createElement("img"),caption=document.createElement("span");
    b.type="button";b.className="print-photo";img.loading="lazy";img.decoding="async";
    if(!apply(img,photo))continue;
    caption.textContent=String(photo.caption||photo.alt||"");b.append(img,caption);
    b.setAttribute("aria-label",caption.textContent||"Photo");
    b.addEventListener("click",()=>{const large=document.getElementById("large-photo");large.src=img.src;large.alt=img.alt;document.getElementById("large-caption").textContent=caption.textContent;dialog.showModal()});
    extra.append(b);
  }
  extra.hidden=extra.children.length===0;
  const lang=document.getElementById("lang");
  function labels(){const text=lang.value==="en"?"Enlarge couple photograph":lang.value==="val"?"Ampliar fotografia dels nuvis":"Ampliar fotografía de los novios";document.querySelector(".editorial-front-portrait").setAttribute("aria-label",text)}
  lang.addEventListener("change",labels);labels();
})();
