const {chromium,devices}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
(async()=>{
 const browser=await chromium.launch();
 const out='qa-french-v3';await fs.mkdir(out,{recursive:true});
 const report=[];
 try{
 for(const variant of ['galerie','souvenir','promesses']){
 for(const width of [320,390,768,1440]){
 const ctx=await browser.newContext({viewport:{width,height:width<768?844:900},hasTouch:width<768});
 const page=await ctx.newPage();const item={variant,width,checks:{},errors:[],resources:[]};report.push(item);
 page.on('pageerror',e=>item.errors.push(e.message));page.on('response',r=>{if(r.status()>=400)item.resources.push([r.status(),r.url()])});page.on('requestfailed',r=>item.resources.push([r.failure()?.errorText,r.url()]));
 const check=async(k,fn)=>{try{item.checks[k]={pass:true,detail:await fn()}}catch(e){item.checks[k]={pass:false,error:e.message}}};
 try{
 await page.goto('http://127.0.0.1:8147/invitacion.html?demo=french-romance&composition='+variant+'&replay=1');
 await page.waitForSelector('body[data-fr-composition="'+variant+'"]');
 await page.evaluate(()=>document.fonts.ready);
 if(width===390)await page.screenshot({path:out+'/'+variant+'-sobre.jpg',type:'jpeg',quality:75});
 await check('opening',async()=>{await page.locator('#wax-seal').click();await page.waitForFunction(()=>document.querySelector('#envelope-overlay').classList.contains('hidden')&&!document.querySelector('#invite-shell').inert&&!document.body.classList.contains('envelope-locked'));});
 await check('overflow',async()=>{const v=await page.evaluate(()=>[document.documentElement.clientWidth,document.documentElement.scrollWidth]);assert(v[1]<=v[0]+1,JSON.stringify(v));return v;});
 await check('photo-composition',async()=>{const count=await page.locator('#fr-hero-photo,#gallery-grid img').count();assert.equal(count,variant==='galerie'?2:variant==='souvenir'?1:0);if(count){await page.locator('#fr-hero-photo').waitFor({state:'visible'});await page.waitForFunction(()=>document.querySelector('#fr-hero-photo').naturalWidth>0);const b=await page.locator('#fr-hero-photo').boundingBox();assert(b.width>95);if(width<=390){assert(b.y<650,'photo starts below first mobile viewport: '+b.y);assert(b.y+b.height<=844,'photo bottom below mobile viewport: '+(b.y+b.height));}return {count,heroWidth:b.width,heroTop:b.y,heroBottom:b.y+b.height}}else{assert(await page.locator('#fr-monogram').isVisible());assert(await page.locator('#fr-vow').isVisible());assert(!(await page.locator('#sec-gallery').isVisible()));return {count,monogram:true,letter:true}}});
 await check('editorial-layout',async()=>{assert(await page.locator('#fr-folio').isVisible());assert(await page.locator('#fr-story-signature').isVisible());assert.equal(await page.locator('#fr-letter-note').isVisible(),variant==='souvenir');assert.equal(await page.locator('#fr-vow').isVisible(),variant==='promesses');});
 await check('rsvp-link',async()=>{assert(await page.locator('#fr-rsvp-link').isVisible());assert.equal(await page.locator('#fr-rsvp-link').getAttribute('href'),'#sec-rsvp');});
 if(width===390||width===1440){
 await page.locator('.cookie-actions .primary').click().catch(()=>{});
 await page.screenshot({path:out+'/'+variant+'-'+width+'-hero.jpg',type:'jpeg',quality:80});
 if(width===390){for(const id of ['sec-story','sec-gallery','sec-location','sec-rsvp']){const el=page.locator('#'+id);if(await el.isVisible()){await el.scrollIntoViewIfNeeded();await page.screenshot({path:out+'/'+variant+'-'+id+'.jpg',type:'jpeg',quality:75});}}
 await check('rsvp-demo',async()=>{await page.evaluate(()=>window.addEventListener('rsvp:sent',e=>window.__qaRsvp=e.detail,{once:true}));await page.locator('#rsvp-name').fill('Invitada QA');await page.locator('#rsvp-menu').selectOption('Vegano');await page.locator('#rsvp-song').fill('September');await page.locator('#rsvp-consent').check();await page.locator('#rsvp-submit').click();await page.waitForFunction(()=>!!window.__qaRsvp);assert.equal(await page.evaluate(()=>window.__qaRsvp.song),'September');});
 }
 }
 }catch(e){item.errors.push(e.message)}finally{await ctx.close()}
 }}
 }finally{await browser.close();await fs.writeFile(out+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));}
 if(report.some(r=>r.errors.length||r.resources.length||Object.values(r.checks).some(c=>!c.pass)))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
