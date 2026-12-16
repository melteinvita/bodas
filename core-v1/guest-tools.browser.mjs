// Technical component integration on every exact approved composition, without modifying art.
import {chromium} from "playwright";
import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
const cases=JSON.parse(await readFile(process.argv[2],"utf8"));
const base="http://127.0.0.1:8091";
const browser=await chromium.launch();
const url=(s,action="")=>base+"/v1/weddings/"+s.wedding+(action?"/"+action:"");
const auth=token=>({Authorization:"Bearer "+token});
async function mount(page,s){
 assert.equal((await page.goto(base+"/"+s.path,{waitUntil:"domcontentloaded"})).status(),200);
 await page.evaluate(async s=>{
  const host=document.createElement("section");host.id="core-guest-test";document.body.append(host);
  const {mountGuestTools}=await import("/__core/guest-tools.mjs");await mountGuestTools({session:s,host});
 },{composition:s.composition,wedding:s.wedding,token:s.token});
}
async function send(page,key,values,action){
 const response=page.waitForResponse(r=>r.url().endsWith("/"+action)&&r.request().method()==="POST",{timeout:10000});
 await page.evaluate(({key,values})=>{
  const form=document.querySelector("#core-guest-test").shadowRoot.querySelector('form[data-core="'+key+'"]');
  if(form.hidden)throw Error("Form unavailable");for(const [name,value] of Object.entries(values))form.elements.namedItem(name).value=value;
  form.requestSubmit();
 },{key,values});
 assert.equal((await response).status(),200);
 await page.waitForFunction(()=>document.querySelector("#core-guest-test").shadowRoot.querySelector('[data-core=status]').textContent==="Guardado correctamente.");
}
try{
 for(const {before,after} of cases){
  const ctx=await browser.newContext({reducedMotion:"reduce",viewport:{width:390,height:844}});
  await ctx.route("**/*",route=>route.request().url().startsWith(base+"/")?route.continue():route.abort());
  const page=await ctx.newPage();await mount(page,before);
  assert.equal(await page.evaluate(()=>document.querySelector("#core-guest-test").shadowRoot.querySelector("[data-core=wedding]").textContent),"Demo Uno · Demo Dos");
  assert.ok(await page.evaluate(()=>document.querySelector("#core-guest-test").shadowRoot.querySelector("form[data-core=photo]").hidden));
  await send(page,"music",{song:"Tema común ficticio",artist:"Artista ficticio"},"song");
  await send(page,"message",{message:"Mensaje común ficticio"},"memory");
  await send(page,"capsule",{capsule:"Cápsula común ficticia"},"memory");
  for(const [lang,title] of [["en","Guest participation"],["val","Participació"],["es","Participación"]]){
   assert.equal(await page.evaluate(lang=>{
    const root=document.querySelector("#core-guest-test").shadowRoot;
    const sel=root.querySelector("[data-core=language]");sel.value=lang;sel.dispatchEvent(new Event("change"));
    return root.querySelector("h2").textContent;
   },lang),title);
  }
  assert.equal((await ctx.request.get(url(after),{headers:auth(before.token)})).status(),403);
  const cal=page.waitForEvent("download",{timeout:10000});
  await page.evaluate(()=>document.querySelector("#core-guest-test").shadowRoot.querySelector("[data-core=calendar]").click());
  assert.equal((await cal).suggestedFilename(),"boda.ics");
  await mount(page,after);
  assert.equal(await page.evaluate(()=>{
   const root=document.querySelector("#core-guest-test").shadowRoot;
   if(!root.querySelector("form[data-core=music]").hidden||!root.querySelector("form[data-core=message]").hidden)throw Error("Closed action visible");
   return root.querySelector("[data-core=thanks]").textContent;
  }),"Gracias ficticias");
  const upload=page.waitForResponse(r=>r.url().endsWith("/photo")&&r.request().method()==="POST",{timeout:10000});
  await page.evaluate(async()=>{
    const root=document.querySelector("#core-guest-test").shadowRoot,form=root.querySelector("form[data-core=photo]");
    const canvas=document.createElement("canvas");canvas.width=16;canvas.height=16;
    const c=canvas.getContext("2d");c.fillStyle="#999";c.fillRect(0,0,16,16);
    const blob=await new Promise(r=>canvas.toBlob(r,"image/png"));const dt=new DataTransfer();
    dt.items.add(new File([blob],"synthetic.png",{type:"image/png"}));form.elements.namedItem("photo").files=dt.files;form.requestSubmit();
  });
  assert.equal((await upload).status(),200);
  const pending=await (await ctx.request.get(url(after,"gallery"),{headers:auth(after.token)})).json();
  assert.equal(pending.length,1);assert.equal(pending[0].state,"pending");
  assert.deepEqual(await(await ctx.request.get(url(after,"gallery"),{headers:auth(after.service)})).json(),[]);
  assert.equal((await ctx.request.post(url(after,"moderate"),{headers:auth(after.couple),data:{i:pending[0].id,state:"approved"}})).status(),200);
  await page.evaluate(()=>document.querySelector("#core-guest-test").shadowRoot.querySelector("[data-word=refresh]").click());
  await page.waitForFunction(()=>document.querySelector("#core-guest-test").shadowRoot.querySelector("img")?.naturalWidth>0);
  const gallery=await(await ctx.request.get(url(after,"gallery"),{headers:auth(after.service)})).json();assert.equal(gallery[0].state,"approved");
  const image=await ctx.request.get(url(after,"photo/"+pending[0].id),{headers:auth(after.service)});
  assert.equal(image.status(),200);assert.equal(image.headers()["content-type"],"image/jpeg");
  assert.equal((await ctx.request.get(url(after,"photo/"+pending[0].id),{headers:auth(before.token)})).status(),403);
  await ctx.close();console.log(before.composition+": guest-tools music/message/capsule/language/calendar/photo/moderation/projection/thanks + isolation PASS");
 }
}finally{await browser.close()}
