'use strict';
const {chromium,firefox,webkit}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const engine=process.env.QA_ENGINE||'chromium',out='qa-edition-noire-'+engine;
const editions=['photographic','intimate','typographic'],langs=['es','en','ca-ES-valencia'],widths=[320,390,768,1440];
fs.mkdirSync(out,{recursive:true});
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const inventory=['photographic','intimate','typographic','editor'].map(name=>{
  const buf=fs.readFileSync('edition-noire/'+name+'.html'),s=buf.toString('utf8');
  return {name,bytes:buf.length,sha256:sha(buf),assets:[...s.matchAll(/data:([\w.+/-]+);base64,([A-Za-z0-9+/=]+)/g)].map(m=>{const b=Buffer.from(m[2],'base64');return {mime:m[1],bytes:b.length,sha256:sha(b)}})};
});
fs.writeFileSync(path.join(out,'inventory.json'),JSON.stringify(inventory,null,2));
(async()=>{
 const browser=await ({chromium,firefox,webkit})[engine].launch();
 const results=[];
 for(const edition of editions)for(const width of widths)for(const lang of langs){
  const context=await browser.newContext({viewport:{width,height:844},reducedMotion:'reduce',timezoneId:'Europe/Madrid'});
  const p=await context.newPage(),errors=[],failed=[],checks={};const verify=(k,v)=>{checks[k]=Boolean(v)};
  p.on('pageerror',e=>errors.push(String(e)));p.on('requestfailed',r=>failed.push(r.url().slice(0,200)+':'+r.failure()?.errorText));p.on('response',r=>{if(r.status()>=400)failed.push(r.url().slice(0,200)+':'+r.status())});
  try{
   const r=await p.goto('http://127.0.0.1:8147/edition-noire/'+edition+'.html',{waitUntil:'load'});verify('http',r?.ok());
   await p.locator('#open').waitFor({state:'visible'});verify('envelope',await p.locator('#intro').isVisible());
   if(width===390&&lang==='es')await p.screenshot({path:path.join(out,edition+'-closed.png')});
   await p.locator('#open').click();await p.locator('#intro').waitFor({state:'hidden',timeout:6000});await p.locator('#main').waitFor({state:'visible',timeout:3000});verify('opening',await p.locator('#main').isVisible());
   await p.waitForFunction(()=>document.activeElement?.id==='main',null,{timeout:1500});verify('focus',await p.evaluate(()=>document.activeElement?.id==='main'));
   if(lang!=='es')await p.locator('[data-lang="'+lang+'"]').click();
   verify('language',await p.locator('html').getAttribute('lang')===lang);
   verify('edition',await p.locator('html').getAttribute('data-edition')===edition);
   verify('names',(await p.locator('#cover-title [data-first]').textContent())?.trim()==='María'&&(await p.locator('#cover-title [data-second]').textContent())?.trim()==='Andrés');
   verify('rsvp',await p.locator('#rsvp').count()===1);
   await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>!i.closest('[hidden]')&&i.getAttribute('src')).map(async i=>{try{i.loading='eager';await i.decode()}catch{}}))});
   verify('visibleImages',await p.evaluate(()=>[...document.images].filter(i=>!i.closest('[hidden]')&&i.getAttribute('src')).every(i=>i.complete&&i.naturalWidth>0)));
   verify('overflow',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   if(width===390&&lang==='es'){await p.evaluate(()=>window.scrollTo(0,0));await p.screenshot({path:path.join(out,edition+'-cover.png')});await p.screenshot({path:path.join(out,edition+'-full.png'),fullPage:true});}
  }catch(e){checks.execution=false;errors.push(String(e).slice(0,500));}
  verify('jsErrors',errors.length===0);verify('networkErrors',failed.length===0);
  results.push({edition,width,lang,checks,errors,failed});await context.close();
 }
 await browser.close();
 const pass=results.filter(x=>Object.values(x.checks).every(Boolean)).length;
 const summary={engine,commit:process.env.GITHUB_SHA||null,combinations:results.length,passed:pass,checks:results.reduce((a,x)=>a+Object.keys(x.checks).length,0),checksPassed:results.reduce((a,x)=>a+Object.values(x.checks).filter(Boolean).length,0),failures:results.filter(x=>!Object.values(x.checks).every(Boolean)),results};
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(summary,null,2));console.log(JSON.stringify({...summary,results:undefined}));if(pass!==results.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
