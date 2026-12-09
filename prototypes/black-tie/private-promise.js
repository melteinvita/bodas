(() => {
  const cfg=window.BLACK_TIE_SIGNATURE||{};
  Object.assign(en,{signatureReserved:"An evening reserved for you",signatureContinue:"Our promise ↓",signatureChapter:"A shared promise",signatureTitle:"It all begins<br>with us.",signatureSigned:"With all our love",signatureLead:"Choosing each other, every day.",signaturePromise:"We promise to keep celebrating the extraordinary in everyday life, together."});
  Object.assign(val,{signatureReserved:"Una nit reservada per a vosaltres",signatureContinue:"La nostra promesa ↓",signatureChapter:"Una promesa compartida",signatureTitle:"Tot comença<br>amb nosaltres.",signatureSigned:"Amb tot el nostre afecte",signatureLead:"Triar-nos, cada dia.",signaturePromise:"Prometem continuar celebrant allò extraordinari de la vida quotidiana, junts."});
  // Shared language renderer uses innerHTML; escape all custom plain-text copy.
  const safe=v=>String(v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
  for(const key of ["es","en","val"])for(const field of ["signatureLead","signaturePromise"]){const v=cfg[key]?.[field];if(typeof v==="string"&&v.trim())dict[key][field]=safe(v)}
  const y=new Intl.DateTimeFormat("en",{year:"numeric",timeZone:"Europe/Madrid"}).format(new Date(wedding.date));
  document.querySelectorAll("[data-signature-year]").forEach(el=>el.textContent=y);
  Object.assign(en,{promiseWedding:"We are getting married",promiseInvitation:"Some evenings deserve to be remembered for a lifetime."});
  Object.assign(val,{promiseWedding:"Ens casem",promiseInvitation:"Hi ha nits que mereixen recordar-se tota la vida."});
  const select=document.querySelector("#lang"),photo=document.querySelector(".promise-still img"),page=document.querySelector("#page"),reduce=document.querySelector("#reduce"),mq=matchMedia("(prefers-reduced-motion: reduce)");
  const sync=()=>{photo.alt=select.value==="en"?"Two wedding bands on ivory paper with a black ribbon":select.value==="val"?"Dues aliances sobre paper marfil amb una cinta negra":"Dos alianzas sobre papel marfil con una cinta negra"};
  select.addEventListener("change",sync);sync();
  let observer;
  const motion=()=>{if(observer)observer.disconnect();const active=!reduce.checked&&!mq.matches;page.classList.toggle("promise-motion",active);const still=photo.closest(".promise-still");still.classList.remove("promise-in-view");if(active&&"IntersectionObserver" in window){observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add("promise-in-view");observer.unobserve(entry.target)}},{threshold:.2});observer.observe(still)}};
  reduce.addEventListener("change",motion);mq.addEventListener("change",motion);motion();
  setLanguage(select.value);
})();
