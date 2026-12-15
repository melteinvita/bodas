const {chromium}=require('playwright');
const fs=require('node:fs/promises');
const assert=require('node:assert/strict');
const out='qa-french-contrast';
(async()=>{
 await fs.mkdir(out,{recursive:true});
 const browser=await chromium.launch();
 const report=[];
 try{
 for(const variant of ['galerie','souvenir','promesses']){
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,reducedMotion:'reduce'});
  const p=await ctx.newPage();
  const url='http://127.0.0.1:8147/invitacion.html?demo=french-romance&composition='+variant+'&replay=1';
  await p.goto(url);await p.locator('#wax-seal').waitFor();await p.evaluate(()=>document.fonts.ready);
  await p.locator('.fr-cookie-compact .primary').click().catch(()=>{});
  async function sample(key,selector){
   const el=p.locator(selector).first();
   if(!await el.isVisible()){report.push({variant,key,skip:'not visible'});return;}
   await el.scrollIntoViewIfNeeded();await p.evaluate(()=>document.fonts.ready);
   const style=await el.evaluate(n=>({color:getComputedStyle(n).color,fontSize:parseFloat(getComputedStyle(n).fontSize),fontWeight:getComputedStyle(n).fontWeight,opacity:getComputedStyle(n).opacity,text:n.textContent.slice(0,100),inline:n.getAttribute('style')}));
   const prefix=variant+'-'+key;
   await el.screenshot({path:out+'/'+prefix+'-text.png',animations:'disabled'});
   try{
    await el.evaluate(n=>{n.style.setProperty('color','transparent','important');n.style.setProperty('-webkit-text-fill-color','transparent','important');n.style.setProperty('text-shadow','none','important');});
    await el.screenshot({path:out+'/'+prefix+'-background.png',animations:'disabled'});
   }finally{await el.evaluate((n,value)=>value===null?n.removeAttribute('style'):n.setAttribute('style',value),style.inline);}
   delete style.inline;
   report.push({variant,key,selector,...style});
  }
  await sample('sender','#fr-envelope-sender');
  await sample('hint','.env-top-hint');
  await sample('skip','#env-skip');
  await p.locator('#wax-seal').click();await p.waitForFunction(()=>!document.querySelector('#invite-shell').inert);await p.evaluate(()=>document.fonts.ready);
  await sample('name','#n1');await sample('folio','#fr-folio');await sample('date','#hero-date-pill');await sample('venue','#hero-venue');await sample('rsvp-cta','#fr-rsvp-link');await sample('story','#story-text');
  await sample('rsvp-label','#rsvp-form label[for="rsvp-name"]');await sample('consent','#rsvp-form .consent-label span');
  if(variant==='souvenir')await sample('note','#fr-note');if(variant==='promesses')await sample('vow','#fr-vow');
  await ctx.close();
 }
 // Capture real motion separately from reduced-motion accessibility profiles.
 for(const variant of ['galerie','souvenir','promesses']){
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,reducedMotion:'no-preference'});
  const p=await ctx.newPage();
  await p.goto('http://127.0.0.1:8147/invitacion.html?demo=french-romance&composition='+variant+'&replay=1');
  await p.locator('#wax-seal').waitFor();await p.evaluate(()=>document.fonts.ready);
  await p.locator('.fr-cookie-compact .primary').click().catch(()=>{});
  await p.screenshot({path:out+'/'+variant+'-motion-0.jpg',type:'jpeg',quality:90});
  const t=Date.now();await p.locator('#wax-seal').click();
  const frames=[];
  for(const ms of [220,550,900,1200]){
   await p.waitForTimeout(Math.max(0,ms-(Date.now()-t)));
   const state=await p.evaluate(()=>({flap:getComputedStyle(document.querySelector('.envelope-flap')).transform,letter:getComputedStyle(document.querySelector('.envelope-letter')).transform,overlay:getComputedStyle(document.querySelector('#envelope-overlay')).opacity,inert:document.querySelector('#invite-shell').inert}));
   frames.push({ms:Date.now()-t,...state});
   await p.screenshot({path:out+'/'+variant+'-motion-'+ms+'.jpg',type:'jpeg',quality:90});
  }
  await p.waitForFunction(()=>!document.querySelector('#invite-shell').inert);
  assert(await p.locator('#hero h1').evaluate(n=>n===document.activeElement));
  await p.screenshot({path:out+'/'+variant+'-motion-open.jpg',type:'jpeg',quality:90});
  assert(frames.some(f=>f.inert),'no protected transition captured');
  assert(new Set(frames.map(f=>f.flap+'|'+f.letter)).size>1,'no transform evolution captured');
  report.push({variant,key:'opening-motion',frames,unlocked:true});
  await ctx.close();
 }
 // Visual equivalence: full canonical stylesheet and generated subset, same route and data.
 for(const variant of ['galerie','souvenir','promesses']){
  for(const width of [320,390,1440]){
   for(const full of [true,false]){
    const ctx=await browser.newContext({viewport:{width,height:width<768?844:900},deviceScaleFactor:width<768?2:1,hasTouch:width<768,reducedMotion:'reduce'});
    const p=await ctx.newPage();
    await p.goto('http://127.0.0.1:8147/invitacion.html?demo=french-romance&composition='+variant+'&replay=1'+(full?'&fr-full-css=1':''));
    await p.locator('#wax-seal').waitFor();await p.evaluate(()=>document.fonts.ready);
    await p.locator('.fr-cookie-compact .primary').click().catch(()=>{});
    await p.locator('#wax-seal').focus();
    const prefix=variant+'-'+width+'-'+(full?'full':'subset');
    await p.screenshot({path:out+'/'+prefix+'-envelope.png',animations:'disabled'});
    await p.locator('#wax-seal').click();await p.waitForFunction(()=>!document.querySelector('#invite-shell').inert);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
    await p.screenshot({path:out+'/'+prefix+'-hero.png',animations:'disabled'});
    await ctx.close();
   }
  }
 }
 // Compare responsive image delivery against original source assets at the
 // largest tested mobile width; both runs retain the same CSS and layout.
 for(const variant of ['galerie','souvenir','promesses']){
  for(const width of [390,430]){
   for(const full of [true,false]){
    const ctx=await browser.newContext({viewport:{width,height:844},deviceScaleFactor:2,hasTouch:true,reducedMotion:'reduce'});
    const p=await ctx.newPage();
    await p.goto('http://127.0.0.1:8147/invitacion.html?demo=french-romance&composition='+variant+'&replay=1'+(full?'&fr-full-res=1':''));
    await p.locator('#wax-seal').waitFor();await p.evaluate(()=>document.fonts.ready);
    await p.waitForFunction(()=>!document.documentElement.classList.contains('fr-envelope-loading'));
    await p.locator('.fr-cookie-compact .primary').click().catch(()=>{});await p.locator('#wax-seal').focus();
    const prefix=variant+'-'+width+'-'+(full?'original-art':'mobile-art');
    await p.screenshot({path:out+'/'+prefix+'-envelope.png',animations:'disabled'});
    await p.locator('#wax-seal').click();await p.waitForFunction(()=>!document.querySelector('#invite-shell').inert);
    await p.evaluate(()=>document.fonts.ready);if(variant!=='promesses')await p.waitForFunction(()=>document.querySelector('#fr-hero-photo')?.naturalWidth>0);
    await p.waitForTimeout(500);
    await p.screenshot({path:out+'/'+prefix+'-hero.png',animations:'disabled'});await ctx.close();
   }
  }
 }
 }finally{await browser.close();await fs.writeFile(out+'/report.json',JSON.stringify(report,null,2));}
 console.log('Captured '+report.length+' contrast samples and 18 full/subset envelope + hero pairs.');
})().catch(e=>{console.error(e);process.exitCode=1});
