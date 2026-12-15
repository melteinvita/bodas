const {chromium}=require('playwright');
const fs=require('node:fs/promises');
const assert=require('node:assert/strict');
const out='qa-french-delivery';
(async()=>{
 await fs.mkdir(out,{recursive:true});
 const b=await chromium.launch();
 const report=[];
 try{
 for(const variant of ['galerie','souvenir','promesses']){
  const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true});
  const p=await ctx.newPage();const item={variant,errors:[]};report.push(item);
  p.on('pageerror',e=>item.errors.push(e.message));
  try{
   const c=await ctx.newCDPSession(p);await c.send('Network.enable');await c.send('Network.setCacheDisabled',{cacheDisabled:true});
   await c.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750});await c.send('Emulation.setCPUThrottlingRate',{rate:4});
   await p.addInitScript(()=>{window.__perf={lcp:0,cls:0};new PerformanceObserver(l=>{for(const e of l.getEntries()){__perf.lcp=e.startTime;__perf.element=e.element?.id||e.element?.className||e.url}}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)__perf.cls+=e.value}).observe({type:'layout-shift',buffered:true})});
   const url='http://127.0.0.1:8147/invitacion.html?demo=french-romance&composition='+variant+'&replay=1';
   await p.goto(url,{waitUntil:'domcontentloaded',timeout:90000});await p.locator('#wax-seal').waitFor();
   await p.waitForFunction(()=>['fr-envelope-rose','fr-paper-texture','fr-wax-seal-rose','fr-letter-paper'].every(n=>performance.getEntriesByType('resource').some(r=>r.name.split('/').pop().startsWith(n)&&r.responseEnd>0)),{},{timeout:45000});
   await p.evaluate(()=>document.fonts.ready);
   item.ready=await p.evaluate(()=>({time:performance.now(),...__perf,fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,bytes:performance.getEntriesByType('resource').reduce((n,r)=>n+r.transferSize,0),compressedText:performance.getEntriesByType('resource').filter(r=>r.name.endsWith('.css')||r.name.endsWith('.js')).map(r=>({name:r.name.split('/').pop(),encoded:r.encodedBodySize,decoded:r.decodedBodySize}))}));
   await p.screenshot({path:out+'/'+variant+'-ready.jpg',type:'jpeg',quality:90});
   const t=Date.now();await p.locator('#wax-seal').click();await p.waitForFunction(()=>!document.querySelector('#invite-shell').inert);
   item.openMs=Date.now()-t;item.heroVisible=await p.locator('#hero').isVisible();assert(item.heroVisible);
   item.photoAtOpen=await p.evaluate(()=>{const n=document.querySelector('#fr-hero-photo');return !n||n.complete&&n.naturalWidth>0;});
   await p.screenshot({path:out+'/'+variant+'-immediate.jpg',type:'jpeg',quality:90});
   if(variant!=='promesses')await p.waitForFunction(()=>document.querySelector('#fr-hero-photo')?.naturalWidth>0);
   await p.waitForTimeout(1000);
   await p.screenshot({path:out+'/'+variant+'-after.jpg',type:'jpeg',quality:90});
   item.heroReadyMs=Date.now()-t;
   assert(item.photoAtOpen,'portrait was not ready at the first interior frame');
   item.finalBytes=await p.evaluate(()=>performance.getEntriesByType('resource').reduce((n,r)=>n+r.transferSize,0));
   assert(item.ready.compressedText.some(r=>r.encoded<r.decoded/2),'server did not compress text');
  }catch(e){item.errors.push(e.message)}finally{await ctx.close()}
 }
 }finally{await b.close();await fs.writeFile(out+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report.map(x=>({...x,ready:x.ready&&{...x.ready,compressedText:undefined}})),null,2))}
 if(report.some(x=>x.errors.length))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
