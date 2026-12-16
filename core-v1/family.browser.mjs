import {chromium} from "playwright";
import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
const sessions=JSON.parse(await readFile(process.argv[2],"utf8"));
const base="http://127.0.0.1:8091";
const browser=await chromium.launch();
const maps={
 "black-tie":{f:"rsvp-form",name:"guest",consent:"consent",attendance:"attend"},
 "foto-cotidiana":{f:"rsvp-form",name:"rsvp-name",consent:"rsvp-consent",attendance:"attending"},
 "french-romance":{f:"rsvp-form",name:"rsvp-name",consent:"rsvp-consent",attendance:"attending"},
 "edition-noire":{f:"rsvpForm",name:null,consent:"consentCore",attendance:"attendance"},
 "after-midnight":{f:"form",name:"guest",consent:"consent",attendance:"attend"},
 "blooming-garden":{f:"bg-rsvp-form",name:null,consent:"melteConsent",attendance:"attendance"}
};
try{
 for(const session of sessions){
  const ctx=await browser.newContext({reducedMotion:"reduce",viewport:{width:390,height:844}});
  await ctx.route("**/*",route=>route.request().url().startsWith(base+"/")?route.continue():route.abort());
  const page=await ctx.newPage(),id=session.composition.split(".")[0],map=maps[id];
  const response=await page.goto(base+"/"+session.path,{waitUntil:"domcontentloaded"});
  assert.equal(response.status(),200);
  await page.evaluate(async session=>{
   const {mountFamily}=await import("/__core/family.mjs");await mountFamily(session);
  },session);
  const sent=page.waitForResponse(r=>r.url().endsWith("/rsvp")&&r.request().method()==="POST",{timeout:10000});
  // Technical DOM submit: exercise actual approved form controls and final event,
  // not a visual/mobile interaction certification; envelope not traversed here.
  await page.evaluate(({map,id})=>{
   const f=document.getElementById(map.f),name=map.name?document.getElementById(map.name):f.elements.namedItem(id==="edition-noire"?"guest":"name");
   if(!name)throw Error("name missing");name.value="Invitado Ficticio";
   let att=f.elements.namedItem(map.attendance);if(att instanceof HTMLSelectElement){const no=[...att.options].find(o=>o.value.toLowerCase()==="no");if(!no)throw Error("no option");att.value=no.value;att.dispatchEvent(new Event("change",{bubbles:true}))}
   else{const no=f.querySelector('input[name="'+map.attendance+'"][value=no]');if(!no)throw Error("no radio");no.checked=true;no.dispatchEvent(new Event("change",{bubbles:true}))}
   const consent=document.getElementById(map.consent)||f.elements.namedItem(map.consent);if(!consent)throw Error("consent missing");consent.checked=true;
   if(id==="after-midnight")document.getElementById("step3").hidden=false;
   f.dispatchEvent(new Event("submit",{bubbles:true,cancelable:true}));
  },{map,id});
  assert.equal((await sent).status(),200);
  const state=await page.evaluate(async session=>{
   const r=await fetch("/v1/weddings/"+session.wedding,{headers:{Authorization:"Bearer "+session.token}});return r.json()
  },session);
  assert.equal(state.rsvp.length,1);assert.equal(state.rsvp[0].status,"no");assert.equal(state.rsvp[0].name,"Invitado Ficticio");
  await ctx.close();console.log(session.composition+": actual DOM RSVP no persisted by HTTP");
 }
}finally{await browser.close()}
