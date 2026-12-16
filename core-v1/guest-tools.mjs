// Shared guest module. Mount into a caller-selected host; no artistic HTML is rewritten.
// All mutations are authorized and validated by CORE, not by this component.
import {coreClient} from "./client.mjs";
const copy={
 es:{title:"Participación",lang:"Idioma",music:"Sugerir canción",song:"Canción",artist:"Artista",message:"Mensaje para los novios",capsule:"Cápsula del tiempo",photo:"Subir fotografía",gallery:"Álbum",thanks:"Agradecimientos",send:"Enviar",refresh:"Actualizar",closed:"No disponible",saved:"Guardado correctamente.",error:"No se ha podido guardar.",pending:"Pendiente de moderación",approved:"Aprobada",rejected:"No publicada",loading:"Cargando…",calendar:"Añadir al calendario"},
 en:{title:"Guest participation",lang:"Language",music:"Suggest a song",song:"Song",artist:"Artist",message:"Message for the couple",capsule:"Time capsule",photo:"Upload a photo",gallery:"Album",thanks:"Thank you",send:"Send",refresh:"Refresh",closed:"Not available",saved:"Saved successfully.",error:"Could not save.",pending:"Awaiting moderation",approved:"Approved",rejected:"Not published",loading:"Loading…",calendar:"Add to calendar"},
 val:{title:"Participació",lang:"Idioma",music:"Suggerir cançó",song:"Cançó",artist:"Artista",message:"Missatge per als nuvis",capsule:"Càpsula del temps",photo:"Pujar fotografia",gallery:"Àlbum",thanks:"Agraïments",send:"Enviar",refresh:"Actualitzar",closed:"No disponible",saved:"Guardat correctament.",error:"No s’ha pogut guardar.",pending:"Pendent de moderació",approved:"Aprovada",rejected:"No publicada",loading:"Carregant…",calendar:"Afegir al calendari"}
};
const locale={es:"es-ES",en:"en-GB",val:"ca-ES-valencia"};
export async function mountGuestTools({session,host}){
 if(!(host instanceof HTMLElement)||host.shadowRoot)throw Error("Invalid mount");
 const client=coreClient(session);let data=await client.load();
 if(!data.invitation)throw Error("Guest credentials required");
 const root=host.attachShadow({mode:"open"});const objects=new Set(),busy=new Set();
 let lang=copy[data.data.language]?data.data.language:"es",disposed=false;
 const el=(tag,attrs={},parent=root)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(k==="text")n.textContent=v;else n.setAttribute(k,v)}parent.append(n);return n};
 const style=el("style",{text:":host{display:block;color:inherit;font:inherit}section{margin-block:1em}label{display:block}input,textarea,select,button{font:inherit;max-width:100%}textarea{width:100%;box-sizing:border-box}img{max-width:100%;height:auto}button{cursor:pointer}form{margin-block:.5em}output{display:block}ul{padding-inline-start:1.5em}"});
 const title=el("h2",{"data-word":"title"}),names=el("p",{"data-core":"wedding"}),date=el("time",{"data-core":"date"});
 const language=el("label");el("span",{"data-word":"lang"},language);
 const select=el("select",{"data-core":"language"},language);
 for(const [id,label] of [["es","Español"],["en","English"],["val","Valencià"]])el("option",{value:id,text:label},select);
 select.value=lang;
 const status=el("output",{role:"status","aria-live":"polite","data-core":"status"});
 const availability={};
 const forms={};
 function field(form,key,type,max){const label=el("label",{},form);el("span",{"data-word":key},label);const input=el(type==="textarea"?"textarea":"input",{"name":key,required:"",...(type==="textarea"?{}:{type}),...(max?{maxlength:String(max)}:{})},label);return input}
 function unit(key,action,build){
  const sec=el("section",{"data-module":key});el("h3",{"data-word":key},sec);
  const closed=el("p",{"data-word":"closed"},sec);const form=el("form",{"data-core":key},sec);const fields=build(form);
  const button=el("button",{type:"submit","data-word":"send"},form);forms[key]={form,closed,button};
  form.addEventListener("submit",async e=>{e.preventDefault();if(!availability[key]||!form.checkValidity()||busy.has(key))return;busy.add(key);button.disabled=true;status.textContent=copy[lang].loading;
   try{await action(fields);if(!disposed){form.reset();status.textContent=copy[lang].saved;if(key==="photo")await refreshGallery()}}
   catch{if(!disposed)status.textContent=copy[lang].error}
   finally{busy.delete(key);button.disabled=!availability[key]}
  });
 }
 unit("music",f=>client.song(f.title.value,f.artist.value),form=>({title:field(form,"song","text",200),artist:(()=>{const input=field(form,"artist","text",200);input.required=false;return input})()}));
 unit("message",f=>client.message(f.body.value),form=>({body:field(form,"message","textarea",5000)}));
 unit("capsule",f=>client.capsule(f.body.value),form=>({body:field(form,"capsule","textarea",5000)}));
 unit("photo",f=>{const file=f.file.files[0];if(!file||file.size>5_000_000)throw Error("Invalid file");return client.photo(file)},form=>{const file=field(form,"photo","file");file.accept="image/jpeg,image/png,image/webp";return {file}});
 const album=el("section",{"data-module":"gallery"});el("h3",{"data-word":"gallery"},album);const refresh=el("button",{type:"button","data-word":"refresh"},album);const list=el("ul",{"data-core":"gallery"},album);
 const thanks=el("section",{"data-module":"thanks"});el("h3",{"data-word":"thanks"},thanks);const text=el("p",{"data-core":"thanks"},thanks);
 const cal=el("button",{type:"button","data-word":"calendar","data-core":"calendar"});cal.addEventListener("click",async()=>{try{const blob=await client.calendar();const url=URL.createObjectURL(blob);objects.add(url);const a=el("a",{href:url,download:"boda.ics"});a.click();a.remove();setTimeout(()=>{URL.revokeObjectURL(url);objects.delete(url)},1000)}catch{status.textContent=copy[lang].error}});
 function render(){
  const words=copy[lang];root.querySelectorAll("[data-word]").forEach(n=>n.textContent=words[n.dataset.word]);host.lang=locale[lang];
  names.textContent=[data.data.partner1,data.data.partner2].join(" · ");date.dateTime=data.start;date.textContent=new Intl.DateTimeFormat(locale[lang],{dateStyle:"full",timeStyle:"short",timeZone:data.data.timezone}).format(new Date(data.start));
  Object.assign(availability,{music:data.availability.music,message:data.availability.messages,capsule:data.availability.capsule,photo:data.availability.photos});
  for(const [key,f] of Object.entries(forms)){f.form.hidden=!availability[key];f.closed.hidden=!!availability[key];f.button.disabled=!availability[key]||busy.has(key)}
  thanks.hidden=!data.thanks;text.textContent=data.thanks||"";list.querySelectorAll("[data-state]").forEach(n=>n.textContent=words[n.dataset.state]||"");
 }
 let revision=0;
 async function refreshGallery(){const version=++revision,photos=await client.gallery();if(disposed||version!==revision)return;
  list.replaceChildren();for(const url of objects){URL.revokeObjectURL(url);objects.delete(url)}
  for(const p of photos){if(disposed||version!==revision)return;
   const row=el("li",{},list);el("span",{"data-state":p.state,text:copy[lang][p.state]||""},row);
   if(p.state==="approved"){try{const blob=await client.image(p.id);if(disposed||version!==revision)return;const url=URL.createObjectURL(blob);objects.add(url);el("img",{src:url,alt:copy[lang].photo},row)}catch{status.textContent=copy[lang].error}}
  }
 }
 refresh.addEventListener("click",async()=>{try{data=await client.load();render();await refreshGallery()}catch{status.textContent=copy[lang].error}});
 select.addEventListener("change",()=>{if(copy[select.value]){lang=select.value;render()}});
 render();await refreshGallery();
 return Object.freeze({composition:data.composition,dispose(){disposed=true;revision++;for(const url of objects)URL.revokeObjectURL(url);objects.clear();host.remove()}});
}
