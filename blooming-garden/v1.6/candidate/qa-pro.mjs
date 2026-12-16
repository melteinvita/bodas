import {chromium} from 'playwright';
import axe from 'axe-core';
import lighthouse from 'lighthouse';
import {launch} from 'chrome-launcher';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile,stat} from 'node:fs/promises';
import {resolve,dirname,extname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {gzipSync} from 'node:zlib';
const dir=dirname(fileURLToPath(import.meta.url)),root=resolve(dir,'..'),out=join(dir,'qa-pro-output');await mkdir(out,{recursive:true});
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.woff':'font/woff','.woff2':'font/woff2','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.json':'application/json'};
const server=createServer(async(req,res)=>{try{const path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!path.startsWith(root+'/'))throw Error('path');let data=await readFile(path);const mime=types[extname(path)]||'application/octet-stream';res.setHeader('Content-Type',mime);res.setHeader('Cache-Control',/\.(webp|woff2?|jpg|png)$/.test(path)?'public,max-age=31536000,immutable':'no-cache');if(/gzip/.test(req.headers['accept-encoding']||'')&&/text|javascript|json/.test(mime)){data=gzipSync(data);res.setHeader('Content-Encoding','gzip')}res.end(data)}catch{res.statusCode=404;res.end('Not found')}});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}/candidate/`;
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});const a11y=[],photos=[],perf=[],errors=[];
const modes=['bloom','petal','vow'];
for(const mode of modes){
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});page.on('pageerror',e=>errors.push({mode,error:e.message}));await page.goto(base+mode+'.html');await page.evaluate(()=>document.fonts.ready);await page.addScriptTag({content:axe.source});
 const audit=async(stage)=>{let r=await page.evaluate(async()=>await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']}}));a11y.push({mode,stage,passes:r.passes.length,violations:r.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),incomplete:r.incomplete.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))});};
 await audit('opening');await page.screenshot({path:join(out,`${mode}-opening-390.jpg`),type:'jpeg'});
 // Keyboard-only entrance.
 await page.locator('#open').focus();await page.keyboard.press('Enter');await page.locator('#inside').waitFor({state:'visible'});await page.evaluate(()=>document.fonts.ready);await audit('inside');
 await page.locator('#bg-rsvp-form input[value=yes]').check();await page.locator('#bg-rsvp-form [name=companions]').selectOption('1');await audit('rsvp-expanded');
 // Inspect accessibility tree: Chromium CDP, not physical screen reader.
 const cdp=await page.context().newCDPSession(page);await cdp.send('Accessibility.enable');let tree=await cdp.send('Accessibility.getFullAXTree');await writeFile(join(out,`${mode}-ax.json`),JSON.stringify(tree.nodes.filter(n=>!n.ignored&&['heading','button','combobox','textbox','radio','link','status'].includes(n.role?.value)).map(n=>({role:n.role?.value,name:n.name?.value,level:n.properties?.find(x=>x.name==='level')?.value?.value})),null,2));
 // Actual publicly licensed photographs, not the production samples. Test crop and control.
 if(mode!=='vow')for(const [name,fit] of [['couple-landscape.webp','contain'],['couple-portrait.webp','cover'],['couple-india.webp','contain']]){
  await page.evaluate(async({src,fit})=>{const im=document.querySelector('[data-photo]');if(!window.BloomingGardenPhotos)throw Error('Missing photo layout contract');await window.BloomingGardenPhotos.apply(0,{src,alt:'Fotografía de prueba con licencia abierta',fit:'auto',x:50,y:35});window.scrollTo(0,0)}, {src:base+'qa-fixtures/'+name,fit});await page.waitForTimeout(100);
  let r=await page.evaluate(()=>{let im=document.querySelector('[data-photo]'),box=im.getBoundingClientRect();return {width:im.naturalWidth,height:im.naturalHeight,renderedWidth:box.width,renderedHeight:box.height,fit:getComputedStyle(im).objectFit,position:getComputedStyle(im).objectPosition,noOverflow:document.documentElement.scrollWidth<=innerWidth+1,visible:im.complete&&im.naturalWidth>0}});photos.push({mode,name,...r});await page.screenshot({path:join(out,`${mode}-${name.replace('.webp','')}-390.jpg`),type:'jpeg',quality:80});
 }
 if(mode!=='vow'){let r=await page.evaluate(async()=>{let im=document.querySelector('[data-photo]'),before=im.getAttribute('src');let rejected=false;try{await BloomingGardenPhotos.apply(0,{src:'data:text/html,test'})}catch{rejected=true}let unchanged=im.getAttribute('src')===before;const c=document.createElement('canvas');c.width=110;c.height=160;c.getContext('2d').drawImage(im,0,0,110,160);const limited=await BloomingGardenPhotos.apply(0,{src:c.toDataURL('image/png'),alt:'Fotografía pequeña de prueba'});let noForcedUpscale=limited.lowResolution&&limited.fit==='scale-down'&&im.getBoundingClientRect().width<=110.5;BloomingGardenPhotos.frame(0,{x:10,y:90});let manual=im.style.objectPosition==='10% 90%';BloomingGardenPhotos.reset(0);await im.decode();return {rejected,unchanged,noForcedUpscale,manual,reset:!im.dataset.customPhoto&&im.naturalWidth>0}});photos.push({mode,reset:r});}
 await page.close();
}
await browser.close();
const chrome=await launch({chromePath:chromium.executablePath(),chromeFlags:['--headless','--no-sandbox','--disable-dev-shm-usage']});
for(const mode of modes){try{const results=[];for(let run=0;run<2;run++){
 let r=await lighthouse(base+mode+'.html',{port:chrome.port,output:'json',logLevel:'error',onlyCategories:['performance','accessibility','best-practices'],formFactor:'mobile',screenEmulation:{mobile:true,width:390,height:844,deviceScaleFactor:2,disabled:false}});const l=r.lhr,a=l.audits;results.push({run:run+1,performance:l.categories.performance.score,accessibility:l.categories.accessibility.score,bestPractices:l.categories['best-practices'].score,fcp:a['first-contentful-paint'].numericValue,lcp:a['largest-contentful-paint'].numericValue,cls:a['cumulative-layout-shift'].numericValue,tbt:a['total-blocking-time'].numericValue,bytes:a['total-byte-weight'].numericValue,diagnostics:Object.values(a).filter(x=>x.score!==null&&x.score<.9&&x.details?.type!=='debugdata').map(x=>({id:x.id,title:x.title,score:x.score,display:x.displayValue})).slice(0,24)});await writeFile(join(out,`${mode}-lighthouse-${run+1}.json`),JSON.stringify(l));}perf.push({mode,runs:results});}catch(e){perf.push({mode,error:e.message});}}
await chrome.kill();await writeFile(join(out,'audit-pro.json'),JSON.stringify({a11y,photos,perf,errors},null,2));server.close();
console.log(JSON.stringify({a11y:a11y.map(x=>({mode:x.mode,stage:x.stage,passes:x.passes,violations:x.violations.map(v=>({id:v.id,impact:v.impact,targets:v.nodes.map(n=>n.target)})),incomplete:x.incomplete.map(v=>v.id)})),photos,perf:perf.map(x=>({mode:x.mode,runs:x.runs?.map(y=>({performance:y.performance,accessibility:y.accessibility,lcp:y.lcp,tbt:y.tbt,cls:y.cls,bytes:y.bytes,diagnostics:y.diagnostics.map(v=>v.id)})),error:x.error})),errors}));
if(errors.length||perf.some(x=>x.error))process.exitCode=1;
