const {chromium}=require('playwright');
const fs=require('node:fs/promises');
const assert=require('node:assert/strict');
const out='qa-french-quality';
(async()=>{
 await fs.mkdir(out,{recursive:true});
 const browser=await chromium.launch();
 const report=[];
 try{
 for(const variant of ['galerie','souvenir','promesses']){
 for(const lang of ['es','en','val']){
 const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true});
 const p=await ctx.newPage();const item={variant,lang,checks:{},errors:[]};report.push(item);
 const check=async(k,fn)=>{try{item.checks[k]={pass:true,detail:await fn()}}catch(e){item.checks[k]={pass:false,error:e.message}}};
 p.on('pageerror',e=>item.errors.push(e.message));
 try{
 await p.goto('http://127.0.0.1:8147/invitacion.html?demo=french-romance&composition='+variant+'&lang='+lang+'&replay=1');
 await p.waitForSelector('body[data-fr-composition]');
 await p.evaluate(()=>document.fonts.ready);
 await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
 const axe=async()=>await p.evaluate(async()=>{const r=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return {violations:r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),incomplete:r.incomplete.map(v=>({id:v.id,nodes:v.nodes.length})),passes:r.passes.length}});
 item.axeEnvelope=await axe();
 await p.locator('#wax-seal').click();
 await p.waitForFunction(()=>!document.querySelector('#invite-shell').inert);
 await p.locator('.cookie-actions .primary').click().catch(()=>{});
 item.axeInvitation=await axe();
 await check('localized-guest-controls',async()=>{
 const expected={es:['Confirmar asistencia','Guardar petición','Sellar mis palabras'],en:['Confirm attendance','Save request','Seal my words'],val:['Confirmar assistència','Guardar petició','Segellar les meues paraules']}[lang];
 assert.equal(await p.locator('#fr-rsvp-link').innerText(),expected[0]);assert.equal(await p.locator('#env-eyebrow').textContent(),({es:'¡NOS CASAMOS!',en:'WE ARE GETTING MARRIED!',val:'ENS CASEM!'})[lang]);assert.equal(await p.locator('.timeline-title').first().innerText(),({es:'Ceremonia',en:'Ceremony',val:'Cerimònia'})[lang]);
 assert(await p.getByRole('button',{name:expected[1],exact:true}).isVisible());
 assert(await p.getByRole('button',{name:expected[2],exact:true}).isVisible());
 const labels=await p.evaluate(()=>Array.from(document.querySelectorAll('#rsvp-form input:not([type=hidden]),#rsvp-form select,#mel-core-demo input,#mel-core-demo textarea')).filter(n=>n.getClientRects().length&&n.offsetWidth&&n.getAttribute('tabindex')!=='-1').map(n=>({id:n.id,label:n.getAttribute('aria-label')||n.labels?.[0]?.textContent?.trim()||''})));assert(labels.every(x=>x.label),JSON.stringify(labels));
 return labels;
 });
 await check('calendar',async()=>{const u=new URL(await p.locator('#calendar-btn').getAttribute('href'));assert(u.hostname.includes('google.com'));assert(u.searchParams.get('dates'));return {dates:u.searchParams.get('dates'),ctz:u.searchParams.get('ctz')}});
 await check('keyboard',async()=>{await p.locator('#fr-rsvp-link').focus();await p.keyboard.press('Enter');assert((await p.evaluate(()=>location.hash))==='#sec-rsvp');const tabbables=await p.evaluate(()=>[...document.querySelectorAll('button,a[href],input,select,textarea')].filter(n=>n.getClientRects().length&&n.tabIndex>=0&&!n.disabled&&!n.closest('[inert]')).length);return {tabbables}});
 await check('language-lifecycle',async()=>{
 const panel=await ctx.newPage();try{await panel.goto('http://127.0.0.1:8147/core-demo-panel.html');
 await panel.locator('#mc-stage').selectOption('day');await p.locator('#mc-day').waitFor({state:'visible'});
 const day={es:'Hoy escribimos un nuevo capítulo',en:'Today we write a new chapter',val:'Hui escrivim un nou capítol'}[lang];
 assert((await p.locator('#mc-day').innerText()).includes(day));
 await panel.locator('#mc-stage').selectOption('after');
 const after={es:'Descargar nuestra postal',en:'Download our postcard',val:'Descarregar la nostra postal'}[lang];await p.getByRole('button',{name:after,exact:true}).waitFor();
 await panel.locator('#mc-stage').selectOption('expired');await p.locator('#mc-expired-screen').waitFor({state:'visible'});assert(!(await p.locator('#invite-shell').isVisible()));
 return 'day, after, expiry';}finally{await panel.close()}
 });
 }catch(e){item.errors.push(e.message)}finally{await ctx.close()}
 }
 for(const profile of ['normal','slow']){
 const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true});
 const p=await ctx.newPage();const item={variant,profile,metrics:{},errors:[]};report.push(item);
 try{
 const c=await ctx.newCDPSession(p);await c.send('Network.enable');await c.send('Network.setCacheDisabled',{cacheDisabled:true});
 if(profile==='slow'){await c.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750});await c.send('Emulation.setCPUThrottlingRate',{rate:4});}
 await p.addInitScript(()=>{window.__perf={lcp:0,cls:0};try{new PerformanceObserver(l=>{for(const e of l.getEntries()){window.__perf.lcp=e.startTime;window.__perf.lcpElement=e.element?.id||e.element?.className||e.url||''}}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__perf.cls+=e.value}).observe({type:'layout-shift',buffered:true})}catch{}});
 const start=Date.now();await p.goto('http://127.0.0.1:8147/invitacion.html?demo=french-romance&composition='+variant+'&replay=1',{waitUntil:'load',timeout:90000});await p.locator('#wax-seal').waitFor();await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);
 item.metrics=await p.evaluate(()=>{const rs=performance.getEntriesByType('resource');return {fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime??null,lcp:window.__perf.lcp,lcpElement:window.__perf.lcpElement,cls:window.__perf.cls,transferBytes:rs.reduce((n,r)=>n+(r.transferSize||0),0),resources:rs.map(r=>({name:r.name.replace(location.origin,''),bytes:r.transferSize||0,start:Math.round(r.startTime),end:Math.round(r.responseEnd),initiator:r.initiatorType})).sort((a,b)=>b.bytes-a.bytes).slice(0,20)}});
 item.metrics.loadWallMs=Date.now()-start;
 item.metrics.envelopeVisible=await p.locator('#wax-seal').isVisible();assert(item.metrics.envelopeVisible);
 await p.screenshot({path:out+'/'+variant+'-'+profile+'-envelope.jpg',type:'jpeg',quality:85});
 const opened=Date.now();await p.locator('#wax-seal').click();await p.waitForFunction(()=>!document.querySelector('#invite-shell').inert);item.metrics.openMs=Date.now()-opened;assert(await p.locator('#hero').isVisible());await p.evaluate(()=>document.fonts.ready);
 await p.screenshot({path:out+'/'+variant+'-'+profile+'.jpg',type:'jpeg',quality:75});
 }catch(e){item.errors.push(e.message)}finally{await ctx.close()}
 }
 }
 }finally{await browser.close();await fs.writeFile(out+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report.map(x=>({variant:x.variant,lang:x.lang,profile:x.profile,checks:x.checks,metrics:x.metrics&&{...x.metrics,resources:undefined},axeEnvelope:x.axeEnvelope?.violations.map(v=>v.id),axeInvitation:x.axeInvitation?.violations.map(v=>v.id),errors:x.errors})),null,2))}
 if(report.some(x=>x.errors.length||Object.values(x.checks||{}).some(c=>!c.pass)||x.axeEnvelope?.violations.length||x.axeInvitation?.violations.length))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
