// Baseline only: serve a checkout of the original V2 on port 8147.
// npm install --no-save playwright; npx playwright install chromium; node tools/qa/french-v2-audit.cjs
const { chromium, devices } = require('playwright');
const fs = require('node:fs/promises');
const assert = require('node:assert/strict');
const out = process.env.QA_OUT || 'qa-french-v2';
const url = (process.env.QA_URL || 'http://127.0.0.1:8147/invitacion.html') + '?demo=french-romance&replay=1';
(async () => {
  await fs.mkdir(out, {recursive:true});
  const browser = await chromium.launch({headless:true});
  const profiles = [
    {name:'320', opts:{viewport:{width:320,height:800},hasTouch:true}},
    {name:'390', opts:{viewport:{width:390,height:844},hasTouch:true}},
    {name:'768', opts:{viewport:{width:768,height:1024}}},
    {name:'1440', opts:{viewport:{width:1440,height:900}}},
    {name:'iphone-emulated', opts:devices['iPhone 13']},
    {name:'android-emulated', opts:devices['Pixel 7']},
    {name:'reduced-motion', opts:{viewport:{width:390,height:844},reducedMotion:'reduce'}}
  ];
  const report=[];
  try {
    for(const {name,opts} of profiles){
      const ctx=await browser.newContext(opts);
      const page=await ctx.newPage();
      const result={name,checks:{},errors:[],failedResources:[]};
      page.on('pageerror',e=>result.errors.push(e.message));
      page.on('response',r=>{if(r.status()>=400)result.failedResources.push({url:r.url(),status:r.status()});});
      page.on('requestfailed',r=>result.failedResources.push({url:r.url(),error:r.failure()?.errorText}));
      const check=async(k,fn)=>{try{result.checks[k]={pass:true,detail:await fn()};}catch(e){result.checks[k]={pass:false,error:e.message};}};
      try {
        await page.goto(url,{waitUntil:'domcontentloaded'});
        await page.waitForSelector('body.theme-french-romance');
        await page.locator('#wax-seal').waitFor({state:'visible'});
        await page.evaluate(()=>document.fonts.ready);
        await page.screenshot({path:out+'/'+name+'-envelope.png'});
        await check('envelope',async()=>{const seal=page.locator('#wax-seal');if(name==='reduced-motion'){await seal.focus();await seal.press('Enter');}else if(opts.hasTouch){await seal.tap();}else await seal.click();await page.waitForFunction(()=>document.querySelector('#envelope-overlay').classList.contains('hidden')&&!document.body.classList.contains('envelope-locked')&&!document.querySelector('#invite-shell').inert,{},{timeout:5000});return 'one interaction, overlay hidden and scroll unlocked';});
        await check('hero',async()=>{assert(await page.locator('#hero h1').isVisible());return await page.locator('#hero h1').innerText();});
        await page.screenshot({path:out+'/'+name+'-interior.png',fullPage:true});
        await check('overflow',async()=>{const m=await page.evaluate(()=>({width:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth}));assert(m.scrollWidth<=m.width+1,JSON.stringify(m));return m;});
        await check('calendar-map',async()=>{for(const id of ['#calendar-btn','#map-btn'])assert((await page.locator(id).getAttribute('href'))?.startsWith('https://'));});
        if(name==='390'){
          await check('rsvp-demo',async()=>{await page.evaluate(()=>window.addEventListener('rsvp:sent',e=>window.__qaRsvp=e.detail,{once:true}));await page.locator('#rsvp-name').fill('Invitada QA');await page.locator('#rsvp-attending').selectOption('Sí');await page.locator('#rsvp-menu').selectOption('Vegano');await page.locator('#rsvp-allergies').fill('QA');await page.locator('#rsvp-song').fill('September');await page.locator('#rsvp-consent').check();await page.locator('#rsvp-submit').click();await page.waitForFunction(()=>!!window.__qaRsvp);const data=await page.evaluate(()=>window.__qaRsvp);assert.equal(data.song,'September');assert.equal(data.menu,'Vegano');return {attending:data.attending,guests:data.guests,song:data.song,menu:data.menu};});
          await check('reload',async()=>{await page.goto(url.replace('&replay=1',''));await page.waitForFunction(()=>document.querySelector('#envelope-overlay').classList.contains('hidden'));return 'remembered opening';});
        }
      }catch(e){result.errors.push(e.message);}
      report.push(result);
      await ctx.close();
    }
  }finally{await browser.close();await fs.writeFile(out+'/report.json',JSON.stringify(report,null,2));}
  console.log(JSON.stringify(report.map(r=>({name:r.name,checks:r.checks,errors:r.errors,failedResources:r.failedResources.length})),null,2));
  if(report.some(r=>r.errors.length||Object.values(r.checks).some(c=>!c.pass)))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
