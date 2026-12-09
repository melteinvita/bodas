const {chromium}=require('playwright'),{PNG}=require('pngjs'),assert=require('node:assert/strict'),fs=require('node:fs');
const root='http://127.0.0.1:8123/prototypes/black-tie/',results=[],errors=[];
const targets=['.moment-overline','.moment-date','.moment-note-sign','.moment-city','.moment-page-number','.moment-letter h1 em'];
const other=['.moment-hand','.moment-welcome','.moment-venue','.moment-print span','.moment-page-signature'];
const lum=rgb=>rgb.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
const ratio=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
async function sample(page,selector){
 const loc=page.locator(selector).first();await loc.scrollIntoViewIfNeeded();
 const info=await loc.evaluate(e=>{const b=e.getBoundingClientRect(),r=document.createRange();r.selectNodeContents(e);return {color:getComputedStyle(e).color,style:e.getAttribute('style'),box:{width:b.width,height:b.height},rects:[...r.getClientRects()].map(x=>({x:x.left-b.left,y:x.top-b.top,w:x.width,h:x.height}))}});
 const rgb=info.color.match(/[\d.]+/g).map(Number);assert.ok(rgb.length===3||(rgb.length===4&&rgb[3]===1),'non-opaque foreground');
 await loc.evaluate(e=>{e.style.setProperty('color','transparent','important');e.style.setProperty('-webkit-text-fill-color','transparent','important');e.style.setProperty('text-shadow','none','important')});
 let png;try{png=PNG.sync.read(await loc.screenshot({animations:'disabled'}))}finally{await loc.evaluate((e,s)=>{if(s===null)e.removeAttribute('style');else e.setAttribute('style',s)},info.style)}
 const fg=lum(rgb),rr=[],sx=png.width/info.box.width,sy=png.height/info.box.height;
 for(const r of info.rects){for(let y=Math.max(0,Math.ceil(r.y*sy));y<Math.min(png.height,Math.floor((r.y+r.h)*sy));y++){for(let x=Math.max(0,Math.ceil(r.x*sx));x<Math.min(png.width,Math.floor((r.x+r.w)*sx));x++){const i=(y*png.width+x)*4;rr.push(ratio(fg,lum([png.data[i],png.data[i+1],png.data[i+2]])))}}}
 assert.ok(rr.length>0,'no text background samples '+selector);rr.sort((a,b)=>a-b);const q=p=>rr[Math.floor((rr.length-1)*p)];return {selector,foreground:info.color,minimum:q(0),p05:q(.05),median:q(.5),samples:rr.length,box:info.box}
}
async function geometry(p){return p.evaluate(()=>Object.fromEntries(['#home','.moment-letter','.moment-letter h1','.moment-memory','.moment-cta','#portraits','.moment-page','#rsvp','#memories'].map(s=>{const e=document.querySelector(s),b=e.getBoundingClientRect();return [s,[b.x+scrollX,b.y+scrollY,b.width,b.height]]})))}
(async()=>{const browser=await chromium.launch();try{for(const width of [320,390,768,1440]){const c=await browser.newContext({viewport:{width,height:844},reducedMotion:'reduce'}),p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(String(e)));try{
await p.goto(root+'private-moment-core.html');await p.locator('#skip').click();await p.locator('#intro').waitFor({state:'hidden'});await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('#page img[src]')].map(i=>{i.loading='eager';return i.decode().catch(()=>{})}))});
const linked=await p.locator('link[href="moment-accessibility.css"]').count();assert.equal(linked,1,'contrast correction not linked');const afterGeometry=await geometry(p),before=[],after=[],control=[];
for(const target of targets)after.push(await sample(p,target));
await p.locator('link[href="moment-accessibility.css"]').evaluate(x=>x.disabled=true);
const beforeGeometry=await geometry(p);
for(const s of targets)before.push(await sample(p,s));
for(const s of other)control.push(await sample(p,s));
await p.evaluate(()=>window.scrollTo(0,0));if(width===390)await p.screenshot({path:'audit-evidence/moment-before.png'});
await p.locator('link[href="moment-accessibility.css"]').evaluate(x=>x.disabled=false);
assert.deepEqual(beforeGeometry,afterGeometry,'layout changed');
await p.evaluate(()=>window.scrollTo(0,0));if(width===390)await p.screenshot({path:'audit-evidence/moment-candidate.png'});
const row={width,before,after,control,geometryUnchanged:true,pass:after.every(x=>x.minimum>=4.5)};results.push(row);console.log('CONTRAST_CASE '+JSON.stringify({width,before:before.map(x=>[x.selector,Number(x.minimum.toFixed(2)),Number(x.median.toFixed(2))]),after:after.map(x=>[x.selector,Number(x.minimum.toFixed(2)),Number(x.median.toFixed(2))]),control:control.map(x=>[x.selector,Number(x.minimum.toFixed(2))]),geometryUnchanged:true,pass:row.pass}));
}catch(e){errors.push(width+': '+String(e))}finally{fs.writeFileSync('audit-evidence/contrast.json',JSON.stringify({results,errors},null,2));await c.close()}}}finally{await browser.close()}console.log('CONTRAST_TOTAL '+JSON.stringify({cases:results.length,passed:results.filter(x=>x.pass).length,errors}));if(results.length!==4||results.some(x=>!x.pass)||errors.length)process.exitCode=1})().catch(e=>{console.error(e);process.exit(1)});
