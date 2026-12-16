import {chromium} from "playwright";
import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
const sessions=JSON.parse(await readFile(process.argv[2],"utf8"));
const base="http://127.0.0.1:8091";
const browser=await chromium.launch();
try{
 for(const session of sessions){
  const ctx=await browser.newContext({reducedMotion:"reduce",viewport:{width:390,height:844}});
  const page=await ctx.newPage();
  const response=await page.goto(base+"/"+session.path,{waitUntil:"domcontentloaded"});
  assert.equal(response.status(),200);
  await page.evaluate(async session=>{
   const {mountMediterranean}=await import("/__core/pilot.mjs");
   await mountMediterranean(session);
  },session);
  await page.locator("#open").click();
  await page.locator("#enter").click();
  await page.locator('input[name=attendance][value=yes]').check();
  await page.locator("#companions").selectOption("1");
  await page.locator("#guestName").fill("Titular Ficticio");
  await page.locator(".gname").fill("Acompañante Ficticio");
  await page.locator(".gmenu").nth(0).selectOption("standard");
  await page.locator(".gmenu").nth(1).selectOption("child");
  await page.locator("#coreConsent").check();
  const sent=page.waitForResponse(r=>r.url().endsWith("/rsvp")&&r.request().method()==="POST");
  await page.locator("#rsvpForm button[type=submit]").click();
  assert.equal((await sent).status(),200);
  await page.waitForFunction(()=>document.querySelector("#rsvpStatus").textContent.includes("Guardado"));
  const state=await page.evaluate(async session=>{
   const r=await fetch("/v1/weddings/"+session.wedding,{headers:{Authorization:"Bearer "+session.token}});return r.json()
  },session);
  assert.equal(state.rsvp.length,2);
  assert.equal(state.rsvp[1].name,"Acompañante Ficticio");
  console.log(session.composition+": RSVP persisted via browser");
  await page.locator("details.song-piece summary").click();
  await page.locator("#song").fill("Canción Prueba");
  await page.locator("#artist").fill("Artista Prueba");
  const song=page.waitForResponse(r=>r.url().endsWith("/song")&&r.request().method()==="POST");
  await page.locator("#songForm button[type=submit]").click();assert.equal((await song).status(),200);
  await page.locator("details.message-piece summary").click();
  await page.locator("#from").fill("Invitado Ficticio");await page.locator("#message").fill("Mensaje de prueba");await page.locator("#capsule").fill("Cápsula de prueba");
  const memories=[];page.on("response",r=>{if(r.url().endsWith("/memory")&&r.request().method()==="POST")memories.push(r.status())});
  await page.locator("#msgForm button[type=submit]").click();await page.waitForFunction(()=>document.querySelector("#msgStatus").textContent.includes("Guardado"));
  assert.deepEqual(memories,[200,200]);
  const calendar=page.waitForEvent("download");await page.locator("#calendar").click();assert.equal((await calendar).suggestedFilename(),"boda.ics");
  await ctx.close();console.log(session.composition+": RSVP, song, messages, capsule and calendar verified");
 }
}finally{await browser.close()}
