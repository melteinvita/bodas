(() => {
  const cfg=window.BLACK_TIE_SIGNATURE||{};
  Object.assign(en,{signatureReserved:"An evening reserved for you",signatureContinue:"Our promise ↓",signatureChapter:"A shared promise",signatureTitle:"It all begins<br>with us.",signatureSigned:"With all our love",signatureLead:"Choosing each other, every day.",signaturePromise:"We promise to keep celebrating the extraordinary in everyday life, together."});
  Object.assign(val,{signatureReserved:"Una nit reservada per a vosaltres",signatureContinue:"La nostra promesa ↓",signatureChapter:"Una promesa compartida",signatureTitle:"Tot comença<br>amb nosaltres.",signatureSigned:"Amb tot el nostre afecte",signatureLead:"Triar-nos, cada dia.",signaturePromise:"Prometem continuar celebrant allò extraordinari de la vida quotidiana, junts."});
  // Shared language renderer uses innerHTML; escape all custom plain-text copy.
  const safe=v=>String(v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
  for(const key of ["es","en","val"])for(const field of ["signatureLead","signaturePromise"]){const v=cfg[key]?.[field];if(typeof v==="string"&&v.trim())dict[key][field]=safe(v)}
  const y=new Intl.DateTimeFormat("en",{year:"numeric",timeZone:"Europe/Madrid"}).format(new Date(wedding.date));
  document.querySelectorAll("[data-signature-year]").forEach(el=>el.textContent=y);
  setLanguage(document.querySelector("#lang").value);
})();
