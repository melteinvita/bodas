// Derived QA adapter, not production launcher. Original HTML/JS remain intact.
// Each identity uses a separate mapping; transport, security and validation are shared.
import {coreClient} from "./client.mjs";
const byId=id=>document.getElementById(id);
const value=(form,n)=>form.elements.namedItem(n)?.value||"";
const checked=(form,n)=>!!form.elements.namedItem(n)?.checked;
const pick=(id)=>byId(id)?.value||"";
const normalized=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
const aliases=new Map([["estandar","standard"],["general","standard"],["classic","standard"],["veggie","vegetarian"],["standard","standard"],["0","standard"],["vegetariano","vegetarian"],["vegetarian","vegetarian"],["vegetaria","vegetarian"],["1","vegetarian"],["vegano","vegan"],["vegan","vegan"],["vega","vegan"],["2","vegan"],["infantil","child"],["child","child"]]);
const config={
 "black-tie":{form:"rsvp-form",status:"rsvp-status",name:"guest",attendance:"attend",count:"companions",consent:"consent"},
 "foto-cotidiana":{form:"rsvp-form",status:"reply-status",name:"rsvp-name",attendance:"attending",count:"rsvp-guests",consent:"rsvp-consent"},
 "french-romance":{form:"rsvp-form",status:"rsvp-status",name:"rsvp-name",attendance:"attending",count:"rsvp-guests",consent:"rsvp-consent"},
 "edition-noire":{form:"rsvpForm",status:"rsvpResult",name:"",attendance:"attendance",count:"companionCount",consent:"consentCore"},
 "after-midnight":{form:"form",status:"rsvpStatus",name:"guest",attendance:"attend",count:"companions",consent:"consent"},
 "blooming-garden":{form:"bg-rsvp-form",status:"",name:"",attendance:"attendance",count:"",consent:"melteConsent"}
};
export function buildPeople({name,attending,rows,seats,menus,consent}){
 if(!consent||!name.trim()||!["yes","no"].includes(attending))throw Error("invalid");
 if(attending==="no")return [{slot:0,name:name.trim(),status:"no"}];
 if(!rows.length||rows.length>seats)throw Error("invalid");
 const map=new Map(menus.map(x=>[normalized(x.label),x.id]));
 const names=new Set();
 return rows.map((r,i)=>{
  const n=(i?r.name:name).trim(),key=normalized(r.menu),menu_id=map.get(key)||map.get(aliases.get(key));
  if(!n||!menu_id||names.has(normalized(n)))throw Error("invalid");
  names.add(normalized(n));
  return {slot:i,name:n,status:"yes",menu_id,allergy:(r.allergy||"").trim()};
 });
}
function readPayload(id,f,c){
 const name=c.name?pick(c.name):value(f,id==="edition-noire"?"guest":"name");
 let a=value(f,c.attendance);a=["yes","si"].includes(normalized(a))?"yes":["no"].includes(normalized(a))?"no":"";
 const consent=id==="black-tie"||id==="edition-noire"||id==="blooming-garden"?checked(f,c.consent):!!byId(c.consent)?.checked;
 const rows=[];const add=(name,menu,allergy)=>rows.push({name,menu,allergy});
 if(a==="yes"){
  if(id==="black-tie"){add(name,value(f,"meal"),value(f,"allergy"));for(let i=1;i<=+value(f,"companions");i++)add(value(f,"c"+i+"name"),value(f,"c"+i+"meal"),value(f,"c"+i+"allergy"))}
  if(id==="foto-cotidiana"||id==="french-romance"){
   add(name,pick("rsvp-menu"),pick("rsvp-allergies"));
   const count=Number(pick("rsvp-guests"))-1;
   for(const row of [...(byId("rsvp-companions")?.children||[])].slice(0,count)){
    const controls=row.querySelectorAll("input,select,textarea");const allergy=id==="french-romance"?row.querySelector("[data-fr-allergies]")?.value:controls[2]?.value;
    add(controls[0]?.value||"",controls[1]?.value||"",allergy||"");
   }if(rows.length!==count+1)throw Error("invalid");
  }
  if(id==="edition-noire"){for(let i=0;i<=+value(f,"companions");i++)add(i?value(f,"name"+i):name,value(f,"menu"+i),value(f,"allergy"+i))}
  if(id==="after-midnight"){for(let i=0;i<=+pick("companions");i++)add(i?pick("companionName"+i):name,pick("menu"+i),pick("allergy"+i))}
  if(id==="blooming-garden"){add(name,value(f,"menu"),value(f,"allergies"));for(let i=0;i<+value(f,"companions");i++)add(value(f,"companion_"+i),value(f,"companion_menu_"+i),value(f,"companion_allergies_"+i))}
 }
 return {name,attending:a,rows,consent};
}
const labels={
 es:["Guardado correctamente.","No se ha podido guardar. Comprueba los campos e inténtalo de nuevo.","Guardando…","Acepto el tratamiento de los datos de esta respuesta de prueba."],
 en:["Saved successfully.","Could not save. Check the fields and try again.","Saving…","I consent to processing the data in this test response."],
 val:["Guardat correctament.","No s’ha pogut guardar. Revisa els camps i torna-ho a intentar.","Guardant…","Accepte el tractament de les dades d’esta resposta de prova."]
};
const lang=()=>document.documentElement.lang.startsWith("en")?"en":document.documentElement.lang.startsWith("ca")?"val":"es";
export async function mountFamily(session){
 const id=session.composition.split(".")[0],c=config[id];if(!c)throw Error("Unknown family");
 const f=byId(c.form);if(!f)throw Error("Missing approved form");
 let status=byId(c.status)||f.querySelector("output,[role=status]");if(!status){status=document.createElement("output");f.append(status)}status.setAttribute("role","status");
 if(id==="blooming-garden"&&!f.elements.namedItem(c.consent)){const label=document.createElement("label"),box=document.createElement("input");box.name=c.consent;box.type="checkbox";box.required=true;label.append(box,document.createTextNode(labels[lang()][3]));f.insertBefore(label,f.querySelector("button"))}
 let data=null,busy=false;
 const client=coreClient(session);
 const parseSong=raw=>{const parts=raw.trim().split(/\s+[—–-]\s+/);return [parts.shift()||"",parts.join(" — ")]};
 async function send(){
  if(busy)return;busy=true;status.hidden=false;status.textContent=labels[lang()][2];
  try{if(!data)throw Error("not ready");const people=buildPeople({...readPayload(id,f,c),seats:data.invitation.seats,menus:data.menus});await client.rsvp(people);status.textContent=labels[lang()][0];
   const song=f.querySelector("[name=song],#song,#rsvp-song");if(people[0].status==="yes"&&song&&!song.disabled&&song.value.trim()){const [title,artist]=parseSong(song.value);try{await client.song(title,artist)}catch{status.textContent+= " · "+labels[lang()][1]}}}
  catch(e){status.textContent=labels[lang()][1]}finally{busy=false}
 }
 function finalStep(){
  if(id==="after-midnight")return !byId("step3").hidden;
  if(id==="edition-noire")return value(f,"attendance")==="no"||!f.querySelector('[data-step="2"]').hidden;
  return true;
 }
 document.addEventListener("submit",e=>{if(e.target!==f||!finalStep())return;e.preventDefault();e.stopImmediatePropagation();send()},true);
 if(id==="edition-noire")document.addEventListener("click",e=>{if(!e.target.closest("#next")||!finalStep())return;e.preventDefault();e.stopImmediatePropagation();send()},true);
 // Explicit legacy guest forms; editor upload controls are deliberately excluded.
 const extra={"black-tie":[["secret-form","message"]],"edition-noire":[["letterForm","message"]],"blooming-garden":[["bg-song","song"],["bg-message","message"]]}[id]||[];
 for(const [formId,kind] of extra){const extraForm=byId(formId);if(!extraForm)continue;let output=extraForm.querySelector("output,[role=status]")||byId(formId==="secret-form"?"secret-status":"letterStatus");if(!output){output=document.createElement("output");extraForm.append(output)}let pending=false;document.addEventListener("submit",async e=>{if(e.target!==extraForm)return;e.preventDefault();e.stopImmediatePropagation();if(pending)return;pending=true;output.textContent=labels[lang()][2];try{if(!data||!extraForm.checkValidity())throw Error("invalid");if(kind==="song"){const [title,artist]=parseSong(extraForm.querySelector("input[name=song]").value);await client.song(title,artist)}else await client.message(extraForm.querySelector("textarea").value);output.textContent=labels[lang()][0]}catch{output.textContent=labels[lang()][1]}finally{pending=false}},true)}
 // Calendar uses the canonical server event rather than the artistic demo date.
 document.addEventListener("click",async e=>{const target=e.target.closest("#calendar,#calendar-btn,#bg-calendar");if(!target)return;e.preventDefault();e.stopImmediatePropagation();try{if(!data)throw Error("not ready");const blob=await client.calendar(),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="boda.ics";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}catch{status.hidden=false;status.textContent=labels[lang()][1]}},true);
 data=await client.load();if(!data.invitation)throw Error("Guest credentials required");
 if(id==="edition-noire"&&window.MelteinvitaWeddingAdapter)window.MelteinvitaWeddingAdapter.apply({first:data.data.partner1,second:data.data.partner2,start:data.start});
 const input=c.name?byId(c.name):f.elements.namedItem(id==="edition-noire"?"guest":"name");if(input&&!input.value)input.value=data.invitation.name;
 const cap=c.count?byId(c.count):f.elements.namedItem("companions");if(cap)for(const opt of cap.options||[]){const total=id==="foto-cotidiana"||id==="french-romance"?Number(opt.value):Number(opt.value)+1;opt.disabled=total>data.invitation.seats}
 return {connected:true,composition:session.composition};
}
