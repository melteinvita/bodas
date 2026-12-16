// Mediterranean pilot: bind the approved controls to the shared client.
// The caller supplies an authorized session in memory. No tokens in URL or persistence.
import {coreClient} from "./client.mjs";
const $=(id,root=document)=>root.querySelector("#"+id);
const words={
 es:{saved:"Guardado correctamente.",error:"No se ha podido guardar. Inténtalo de nuevo.",busy:"Guardando…",invalid:"Comprueba todos los campos.",duplicate:"Ya existe esta respuesta."},
 en:{saved:"Saved successfully.",error:"Could not save. Please try again.",busy:"Saving…",invalid:"Check all fields.",duplicate:"This response already exists."},
 va:{saved:"Guardat correctament.",error:"No s’ha pogut guardar. Torna-ho a intentar.",busy:"Guardant…",invalid:"Revisa tots els camps.",duplicate:"Esta resposta ja existeix."}
};
function locale(){return document.documentElement.lang.startsWith("en")?"en":document.documentElement.lang.startsWith("ca")?"va":"es"}
export function mapPeople({attending,name,rows,menuIds,seats,consent}){
 if(!consent||!name.trim()||!["yes","no"].includes(attending))throw Error("invalid");
 if(attending==="no")return [{slot:0,name:name.trim(),status:"no"}];
 if(!rows.length||rows.length>seats)throw Error("invalid");
 return rows.map((r,i)=>{
  const n=(i?r.name:name).trim(),menu_id=menuIds.get(r.menu);
  if(!n||!menu_id)throw Error("invalid");
  return {slot:i,name:n,status:"yes",menu_id,allergy:r.allergy.trim()};
 });
}
function menuMap(data){return new Map(data.menus.map(m=>[m.label,m.id]))}
function rows(){return [...document.querySelectorAll(".guest-row")].map(r=>({name:r.querySelector(".gname")?.value||"",menu:r.querySelector(".gmenu")?.value||"",allergy:r.querySelector(".gallergy")?.value||""}))}
function text(id,key){const el=$(id);if(el){delete el.dataset.status;el.textContent=words[locale()][key];el.setAttribute("role","status")}}
function check(ids){for(const id of ids)if(!$(id))throw Error("Pilot DOM mismatch: "+id)}
function disableDemoElements(){for(const id of ["projectionBtn","downloadPhotos"]){const el=$(id);if(el)el.disabled=true;}}
export async function mountMediterranean(session){
 check(["rsvpForm","rsvpStatus","songForm","songStatus","msgForm","msgStatus","photoUpload","calendar","guestName","companions","coreConsent"]);
 if(!session.composition.startsWith("mediterranean-organic."))throw Error("Wrong identity");
 // Install capture guards before fetching; never fall back to local demo persistence.
 let client=null,data=null,active=new Set(),handlers=new Map(),urls=[];
 async function refreshGallery(){const album=$("album");if(!album)return;const items=await client.gallery(),next=[];const frag=document.createDocumentFragment();for(const item of items){const url=URL.createObjectURL(await client.image(item.id));next.push(url);const figure=document.createElement("figure"),img=document.createElement("img");img.src=url;img.alt="Fotografía del álbum";figure.append(img);frag.append(figure)}urls.forEach(URL.revokeObjectURL);urls=next;album.replaceChildren(frag)}
 window.addEventListener("pagehide",()=>urls.forEach(URL.revokeObjectURL),{once:true});
 function invoke(key,status,operation){
  if(active.has(key))return;
  active.add(key);text(status,"busy");
  Promise.resolve().then(()=>{if(!client||!data)throw Error("not ready");return operation()})
   .then(()=>text(status,"saved")).catch(e=>text(status,e.message==="invalid"?"invalid":e.message==="CORE 409"?"duplicate":"error"))
   .finally(()=>active.delete(key));
 }
 const onSubmit=e=>{
  const id=e.target.id;if(!handlers.has(id))return;
  e.preventDefault();e.stopImmediatePropagation();
  const [status,fn]=handlers.get(id);invoke(id,status,()=>{if(!e.target.checkValidity())throw Error("invalid");return fn()});
 };
 handlers.set("rsvpForm",["rsvpStatus",()=>{
  const attending=document.querySelector('input[name="attendance"]:checked')?.value;
  return client.rsvp(mapPeople({attending,name:$("guestName").value,rows:rows(),menuIds:menuMap(data),seats:data.invitation.seats,consent:$("coreConsent").checked}));
 }]);
 handlers.set("songForm",["songStatus",()=>client.song($("song").value.trim(),$("artist").value.trim())]);
 handlers.set("msgForm",["msgStatus",async()=>{
  const msg=$("message").value.trim(),capsule=$("capsule").value.trim();
  if(!msg&&!capsule)throw Error("invalid");
  if(capsule&&!data.data.capsule_unlock)throw Error("invalid");
  // Individual operations: retain text on partial failure rather than pretend atomicity.
  if(msg)await client.message(msg);if(capsule)await client.capsule(capsule,data.data.capsule_unlock);
 }]);
 document.addEventListener("submit",onSubmit,true);
 function calendar(e){if(e.target.closest("#calendar")){e.preventDefault();e.stopImmediatePropagation();invoke("calendar","rsvpStatus",async()=>{const blob=await client.calendar(),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="boda.ics";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)})}}
 document.addEventListener("click",calendar,true);
 function photo(e){if(e.target.id!=="photoUpload")return;e.stopImmediatePropagation();const files=[...e.target.files];e.target.value="";invoke("photo","memoryText",async()=>{for(const f of files)await client.photo(f);await refreshGallery()})}
 document.addEventListener("change",photo,true);
 disableDemoElements();
 client=coreClient(session);data=await client.load();
 if(!data.invitation)throw Error("Guest credentials required");
 // The approved composition provides an explicit configuration hook in the derived build.
 if(typeof window.MeltePilotConfig!=="function")throw Error("Missing configuration hook");
 window.MeltePilotConfig(data);
 const note=document.querySelector('[data-t="local"]');if(note){note.removeAttribute("data-t");const label=()=>{note.textContent=({es:"Prueba CORE: respuesta guardada en el servidor de pruebas.",en:"CORE test: response saved on the test server.",va:"Prova CORE: resposta guardada al servidor de proves."})[locale()]};label();$("lang")?.addEventListener("change",label);}
 const max=data.invitation.seats-1,select=$("companions");
 for(const opt of select.options)opt.disabled=Number(opt.value)>max;
 if(Number(select.value)>max)select.value="0";
 if(data.rsvp.length&&window.OliveRsvp){
  const first=data.rsvp.find(p=>p.slot===0),reverse=new Map([...menuMap(data)].map(([k,v])=>[v,k]));
  if(first)window.OliveRsvp.restore({name:first.name,attending:first.status==="yes"?"Sí":"No",guests:data.rsvp.length,menu:reverse.get(first.menu_id)||"",allergies:first.allergy,companions:data.rsvp.filter(p=>p.slot!==0).map(p=>({name:p.name,menu:reverse.get(p.menu_id)||"",allergies:p.allergy})),consent:false});
 }else $("guestName").value=data.invitation.name;
 const capsule=$("capsule");if(capsule&&!data.data.capsule_unlock)capsule.disabled=true;
 if(Date.now()>=Date.parse(data.start))await refreshGallery();
 return Object.freeze({composition:session.composition,connected:true});
}
