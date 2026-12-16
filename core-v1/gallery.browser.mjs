import {chromium} from "playwright";
import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
const fixture=JSON.parse(await readFile(process.argv[2],"utf8")),base="http://127.0.0.1:8091";
const browser=await chromium.launch();
try{
 const ctx=await browser.newContext({reducedMotion:"reduce",viewport:{width:390,height:844}}),page=await ctx.newPage();
 await page.goto(base+"/"+fixture.path,{waitUntil:"domcontentloaded"});
 await page.evaluate(async s=>{const {mountMediterranean}=await import("/__core/pilot.mjs");await mountMediterranean(s)},fixture);
 await page.locator("#open").click();await page.locator("#enter").click();
 const png=await page.evaluate(async()=>{const c=document.createElement("canvas");c.width=2;c.height=2;c.getContext("2d").fillRect(0,0,2,2);const b=await new Promise(r=>c.toBlob(r,"image/png"));return [...new Uint8Array(await b.arrayBuffer())]});
 const upload=page.waitForResponse(r=>r.url().endsWith("/photo")&&r.request().method()==="POST");
 await page.locator("#photoUpload").setInputFiles({name:"fixture.png",mimeType:"image/png",buffer:Buffer.from(png)});
 assert.equal((await upload).status(),200);
 await page.locator("#album img").first().waitFor();
 const state=await page.evaluate(async s=>{
  const headers={Authorization:"Bearer "+s.service};const before=await(await fetch("/v1/weddings/"+s.wedding+"/gallery",{headers})).json();
  const own=await(await fetch("/v1/weddings/"+s.wedding+"/gallery",{headers:{Authorization:"Bearer "+s.token}})).json();
  const response=await fetch("/v1/weddings/"+s.wedding+"/moderate",{method:"POST",headers:{Authorization:"Bearer "+s.couple,"Content-Type":"application/json"},body:JSON.stringify({i:own[0].id,state:"approved"})});
  const after=await(await fetch("/v1/weddings/"+s.wedding+"/gallery",{headers})).json();return {before,after,status:response.status};
 },fixture);
 assert.equal(state.before.length,0);assert.equal(state.after.length,1);assert.equal(state.status,200);assert.equal(state.after[0].mime,"image/jpeg");
 console.log("Mediterranean gallery: real decoded photo, private pending state, approved projection contract");
}finally{await browser.close()}
