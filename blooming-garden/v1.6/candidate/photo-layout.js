/* Blooming Garden photo presentation contract for the universal editor.
   No image upload, treatment baked into source, or guest data transmission. */
(()=>{'use strict';
 const slots=[...document.querySelectorAll('[data-photo]')];const originals=slots.map(im=>({src:im.getAttribute('src')||im.getAttribute('data-deferred-src'),alt:im.getAttribute('alt'),style:im.getAttribute('style')}));
 const clamp=(v,d=50)=>Number.isFinite(+v)?Math.max(0,Math.min(100,+v)):d;
 function find(index){const im=slots[index];if(!im)throw new RangeError('Photo slot unavailable');return im;}
 function validate(src){const u=new URL(String(src),document.baseURI);if(u.origin!==location.origin&&!['blob:','data:'].includes(u.protocol))throw new Error('Use an uploaded or same-origin photo');if(u.protocol==='data:'&&!/^data:image\/(?:jpeg|png|webp|gif|avif);/i.test(u.href))throw new Error('Unsupported image type');return u.href;}
 async function apply(index,{src,alt='',fit='auto',x=50,y=50}={}){const im=find(index),url=validate(src),probe=new Image();probe.src=url;await probe.decode();if(!probe.naturalWidth||!probe.naturalHeight)throw Error('Invalid image');const ratio=probe.naturalWidth/probe.naturalHeight;const low=Math.min(probe.naturalWidth,probe.naturalHeight)<500;const resolved=fit==='auto'?(low?'scale-down':ratio>1.15?'contain':'cover'):fit;if(!['cover','contain','scale-down'].includes(resolved))throw Error('Unsupported framing');delete im.dataset.deferredSrc;im.src=url;im.alt=String(alt);im.style.objectFit=resolved;im.style.objectPosition=`${clamp(x)}% ${clamp(y)}%`;im.dataset.customPhoto='true';await im.decode();return {width:probe.naturalWidth,height:probe.naturalHeight,lowResolution:low,fit:resolved,recommendation:low?'petal':null};}
 function frame(index,{x=50,y=50,fit}={}){const im=find(index);im.style.objectPosition=`${clamp(x)}% ${clamp(y)}%`;if(fit!==undefined){if(!['cover','contain','scale-down'].includes(fit))throw Error('Unsupported framing');im.style.objectFit=fit;}return true;}
 function reset(index){const im=find(index),o=originals[index];for(const k of ['src','alt','style']){if(o[k]===null)im.removeAttribute(k);else im.setAttribute(k,o[k]);}delete im.dataset.customPhoto;return true;}
 window.BloomingGardenPhotos=Object.freeze({apply,frame,reset,slots:slots.length});
})();
