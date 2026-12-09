(() => {
  const cfg=window.BLACK_TIE_PRIVATE_MOMENT||{},main=document.querySelector('[data-moment-photo="main"]'),mainButton=main.closest("button"),extras=document.querySelector("#moment-extras"),hint=document.querySelector("#moment-photo-hint"),memory=document.querySelector("#moment-memory");
  const lang=document.querySelector("#lang");
  Object.assign(en,{momentForYou:"An invitation reserved for you",momentDedication:"Of all our memories, the most beautiful will be sharing the next one with you.",momentContinue:"The letter continues ↓",momentChapter:"Private correspondence",momentTitle:"What we keep<br>forever.",momentSalutation:"To those who are part of our story:",momentHint:"Tap a keepsake to enlarge it."});
  Object.assign(val,{momentForYou:"Una invitació reservada per a tu",momentDedication:"De tots els nostres records, el més bonic serà compartir el pròxim amb tu.",momentContinue:"La carta continua ↓",momentChapter:"Correspondència privada",momentTitle:"Allò que guardem<br>per sempre.",momentSalutation:"A qui forma part de la nostra història:",momentHint:"Toca un record per ampliar-lo."});
  const number=(v,fallback,min,max)=>Number.isFinite(v)?Math.min(max,Math.max(min,v)):fallback;
  function refresh(){extras.hidden=!extras.children.length;hint.hidden=mainButton.hidden&&extras.hidden;memory.hidden=mainButton.hidden&&extras.hidden}
  function apply(img,photo,button,onError){
    if(!photo||typeof photo.src!=="string"||!photo.src.trim())return false;
    img.alt=String(photo.alt||"");img.style.setProperty("--moment-filter",photo.treatment==="mono"?"grayscale(100%)":"none");
    const size=()=>{if(!img.naturalWidth)return;const crop=photo.crop;
      if(crop&&img.naturalWidth>=1&&img.naturalHeight>=1){const w=number(crop.width,120,1,164),h=number(crop.height,120,1,168),scale=Math.min(1,img.naturalWidth/w,img.naturalHeight/h);
        button.dataset.framed="true";img.style.setProperty("--moment-frame-width",w*scale+"px");img.style.setProperty("--moment-frame-height",h*scale+"px");img.style.setProperty("--moment-x",number(crop.x,50,0,100)+"%");img.style.setProperty("--moment-y",number(crop.y,50,0,100)+"%");
      }else{delete button.dataset.framed;img.style.maxWidth="min(100%, "+Math.min(164,img.naturalWidth)+"px)";img.style.maxHeight=Math.min(168,img.naturalHeight)+"px";}
    };img.addEventListener("load",size);img.addEventListener("error",onError,{once:true});img.src=photo.src;if(img.complete)size();return true;
  }
  if(!apply(main,cfg.main,mainButton,()=>{mainButton.hidden=true;main.removeAttribute("src");refresh()})){mainButton.hidden=true;main.removeAttribute("src")}
  const dlg=document.querySelector("#photo-dialog");
  for(const photo of(Array.isArray(cfg.additional)?cfg.additional:[])){
    const b=document.createElement("button"),img=document.createElement("img"),caption=document.createElement("span");
    b.type="button";b.className="moment-print";img.loading="lazy";img.decoding="async";caption.textContent=String(photo.caption||photo.alt||wedding.n1+" & "+wedding.n2);b.setAttribute("aria-label",caption.textContent);
    if(!apply(img,photo,b,()=>{b.remove();refresh()}))continue;b.append(img,caption);
    b.addEventListener("click",()=>{const large=document.querySelector("#large-photo");large.src=img.src;large.alt=img.alt;document.querySelector("#large-caption").textContent=caption.textContent;dlg.showModal()});
    extras.append(b);
  }
  function labels(){mainButton.setAttribute("aria-label",lang.value==="en"?"Enlarge couple photograph":lang.value==="val"?"Ampliar fotografia dels nuvis":"Ampliar fotografía de los novios")}
  lang.addEventListener("change",labels);labels();refresh();setLanguage(lang.value);
})();
