const pw=require('playwright'),fs=require('fs'),assert=require('node:assert/strict')
const results=[],base='http://127.0.0.1:8080/',dir='evidence/'
fs.mkdirSync(dir,{recursive:true})
async function test(id,fn){
 try{await fn();results.push({id,ok:true})}catch(e){console.log('FAIL',id,e.stack.slice(0,320));results.push({id,ok:false,error:e.message.slice(0,320)});process.exitCode=1}
 fs.writeFileSync(dir+'results.json',JSON.stringify({sha:process.env.GITHUB_SHA,results},null,2))
}
;(async()=>{await Promise.all(['chromium','firefox','webkit'].map(async engine=>{
const browser=await pw[engine].launch({args:engine==='chromium'?['--no-sandbox']:[]})
try {
for(const width of [390,320,768,1440,360]){
const ctx=await browser.newContext({viewport:{width,height:width<500?844:960},hasTouch:width<500,deviceScaleFactor:width===390?2:1,reducedMotion:'reduce'})
const p=await ctx.newPage();p.setDefaultTimeout(4000)
let errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.url().slice(0,100))})
for(const [v,cls] of Object.entries({portrait:'photo',memory:'intimate',vow:'typographic'}))for(const lang of ['es','en','va']){
if(width===360&&lang!=='es')continue
await test([engine,width,v,lang].join('-'),async()=>{
errors=[];await p.goto(base+v+'.html?lang='+lang)
const shot=async x=>{
const name=engine+'-'+width+'-'+v+'-'+x
const jpg=await p.screenshot({path:dir+name+'.jpg',quality:70,scale:'css',fullPage:x==='full'})
if(width===390&&x!=='full'){const b=jpg.toString('base64');for(let i=0;i<b.length;i+=6000)console.log('VIS/'+v+x+'/'+b.slice(i,i+6000))}
}
const visual=lang==='es'&&engine==='chromium'&&[390,1440].includes(width)
if(visual&&v==='portrait'){await shot('closed');await p.emulateMedia({reducedMotion:'no-preference'})}
if(width<500)await p.tap('#open');else await p.click('#open')
if(visual&&v==='portrait'){await p.waitForTimeout(1450);await shot('mid');await p.waitForTimeout(800);await shot('late');await p.waitForTimeout(1050);await p.emulateMedia({reducedMotion:'reduce'})}
await p.waitForSelector('#intro',{state:'hidden',timeout:6000})
const data=await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.currentSrc||i.getAttribute('src')).map(i=>{i.loading='eager';return i.decode()}));return [document.body.className,document.querySelector('#lang').value,document.documentElement.scrollWidth-innerWidth,document.activeElement.id,document.querySelector('#n1').textContent]})
if(visual){await shot('cover');await shot('full')}
assert(data[0].includes(cls),data.join());assert.deepEqual(data.slice(1),[lang,0,'title','Elena'])
await p.locator('#guest').fill('Demo');await p.click('#next');assert(await p.isVisible('#step2'));await p.click('#back')
assert.deepEqual(errors,[])
})}
await ctx.close()
}
 const ctx=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'})
const p=await ctx.newPage();p.setDefaultTimeout(5000)
const errors=[];p.on('pageerror',e=>errors.push(e.message))
const go=(path='portrait',query='')=>p.goto(base+path+'.html?skip=1&coreWedding=night-test'+query)
const click=x=>p.locator(x).first().click(),fill=(x,v)=>p.fill(x,v),view=x=>p.isVisible(x),state=()=>p.evaluate(()=>MelCoreEvent.read())
const check=(name,fn)=>test(engine+'-'+name,fn)
if(engine==='chromium'){
const vis=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
vis.setDefaultTimeout(6000)
await vis.addInitScript(()=>{window.perf={cls:0};for(const type of ['layout-shift','largest-contentful-paint','paint'])new PerformanceObserver(l=>{for(const r of l.getEntries())if(type==='layout-shift'){if(!r.hadRecentInput)perf.cls+=r.value}else perf[r.name||type]=Math.round(r.startTime)}).observe({type,buffered:true})})
for(const v of ['portrait','memory','vow'])await check('original-'+v,async()=>{
const screens=[]
for(const folder of ['original/','']){
await vis.goto(base+folder+v+'.html')
await vis.evaluate(()=>document.fonts.ready);await vis.waitForTimeout(300)
await vis.screenshot({path:dir+(folder?'original-':'latest-')+v+'-closed.jpg'})
await vis.focus('#open');await vis.keyboard.press('Enter');await vis.waitForSelector('#intro',{state:'hidden'})
await vis.evaluate(()=>Promise.all([...document.images].filter(x=>x.getAttribute('src')).map(x=>{x.loading='eager';return x.decode()})))
await vis.waitForTimeout(400)
screens.push(await vis.screenshot({path:dir+(folder?'original-':'latest-')+v+'.png'}))
const stats=await vis.evaluate(()=>{const entries=performance.getEntriesByType('resource');return {...perf,requests:entries.length,transfer:performance.getEntriesByType('navigation')[0].transferSize+entries.reduce((s,x)=>s+x.transferSize,0),photos:entries.filter(x=>/art-(9|10)\.webp/.test(x.name)).length}})
console.log('METRIC',v,folder||'latest',JSON.stringify(stats))
if(!folder){assert.equal(stats.photos,v==='portrait'?2:v==='memory'?1:0);await vis.click('.ending button');assert(await vis.isVisible('#intro'));await vis.click('#skip')}
}
console.log('EQUAL',v,screens[0].equals(screens[1]))
})
await check('slow',async()=>{
await vis.route('**/assets/*',async r=>{await new Promise(ok=>setTimeout(ok,350));await r.continue()})
await vis.goto(base+'portrait.html',{waitUntil:'domcontentloaded'});await vis.click('#openText');await vis.waitForFunction(()=>document.querySelector('#pic1').naturalWidth>0)
await vis.unrouteAll({behavior:'wait'});await vis.route('**/art-9.webp',r=>r.abort());await vis.goto(base+'memory.html?skip=1');await vis.waitForSelector('body.typographic');assert(!await vis.isVisible('#first'))
})
await vis.close()
}

await check('editor',async()=>{
await go('editor')
const mode=async c=>assert.equal(await p.getAttribute('body','class'),c)
const size=async n=>assert.equal(await p.locator('.photo-controls').count(),n)
const upload=async n=>p.setInputFiles('#addPhotos',Array.from({length:n},(_,i)=>'assets/art-'+(i%2?9:10)+'.webp'))
await size(2);await upload(2);await p.waitForFunction(()=>photos.length===4);await mode('photo')
for(let i=3;i>=0;i--){await click('.photo-controls button');await size(i);await mode(i>=2?'photo':i?'intimate':'typographic')}
await upload(2);await p.waitForFunction(()=>photos.length===2);await mode('photo')
await upload(11);await p.waitForFunction(()=>photos.length===12&&document.querySelector('#uploadStatus').textContent.length>0)
await size(12);await p.selectOption('#mode','typographic');await mode('typographic');await p.selectOption('#mode','photo');await size(12)
await p.selectOption('.photo-controls select','contain');await p.selectOption('.photo-controls select','auto')
await fill('#name1','María de los Ángeles');await fill('#name2','G'.repeat(60))
await fill('[data-copy=story]','Historia de prueba');await fill('#weddingTime','23:55')
await click('#previewGuest');assert(!await view('#editor'));assert.equal(await p.textContent('[data-t=story]'),'Historia de prueba')
if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))console.log('OVERFLOW',await p.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1&&getComputedStyle(e).display!=='none'&&!e.closest('#intro')).map(e=>e.id||e.className).slice(0,6)),[])
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
await p.screenshot({path:dir+engine+'-long.jpg'})
await click('#returnEditor');await click('#restorePhotos');await size(2)
})
await check('rsvp',async()=>{
await go();assert(!await view('#editor'));await click('#next');assert(await view('#guestError'))
await fill('#guest','Ana');await click('#next');await p.selectOption('#companions','1');await fill('#menus [data-field=name]','Paz')
await fill('#allergy1','Nuez');await p.selectOption('#menu1','2');await click('#next');await click('#next')
assert.equal(Object.keys((await state()).responses).length,0)
await p.check('#consent');await click('#next');assert.equal(Object.values((await state()).responses)[0].companions[0].allergies,'Nuez')
await go('memory');assert.equal(await p.inputValue('#guest'),'Ana')
await p.check('[name=attend][value=no]');await click('#next');await p.check('#consent');await click('#next')
assert.equal(Object.values((await state()).responses)[0].attending,'No')
await go('vow');await p.check('[name=attend][value=yes]');await click('#next');await click('#next');await p.check('#consent');await click('#next')
assert.equal(Object.values((await state()).responses)[0].attending,'Sí')
})
await check('music-letters-calendar',async()=>{
await go();await fill('#mc-song','Perfect');await click('.mc-card:has(#mc-song) button');assert.equal((await state()).songs.length,1)
await fill('#mc-letter-wedding','Brindis');await fill('#mc-letter-anniversary','Futuro');await click('.mc-card:has(#mc-letter-wedding) button')
assert.equal((await state()).letters.length,2)
const dl=p.waitForEvent('download');await click('#calendar');const f=await dl;assert(fs.readFileSync(await f.path(),'utf8').includes('DTSTART:20270619T163000Z'))
await p.goto(base+'vow.html?coreWedding=other&skip=1');assert.equal((await state()).letters.length,0);assert.equal(Object.keys((await state()).responses).length,0)
})
await check('groups-tables',async()=>{
await go('panel');await fill('#mc-group-name','Grupo A');await fill('#mc-group-limit','2');await p.getByText('Crear enlace',{exact:true}).click()
const link=await p.getAttribute('#mc-group-list a','href')
await fill('#mc-table-name','Luna');await p.getByText('Añadir mesa',{exact:true}).click();await p.selectOption('#mc-assignments select',{index:1})
assert.equal(Object.keys((await state()).seats).length,1)
await p.goto(link+'&skip=1');assert(await p.isDisabled('#companions option:nth-child(3)'))
await go('portrait','&grupo=missing');assert(!await view('#rsvp'))
})
await check('album',async()=>{
await go('panel');await p.selectOption('#mc-stage','day');await go();await p.waitForSelector('#mc-photo-file');await p.setInputFiles('#mc-photo-file','assets/art-9.webp');await p.check('#mc-photo-consent');await click('.mc-card:has(#mc-photo-file) button')
await p.waitForFunction(()=>MelCoreEvent.read().photoRevision>0);assert(!await view('#mc-approved-album img'))
await go('panel');await click('#mc-photo-list button');await p.waitForFunction(()=>MelCoreEvent.read().photoRevision>1)
await go('projection');await p.waitForSelector('#mc-projection img');await go('memory');await p.waitForSelector('#mc-approved-album img')
})
await check('lifecycle',async()=>{
for(const stage of ['day','after','anniversary','expired']){
await go('panel');await p.selectOption('#mc-stage',stage);const t=await p.innerText('#mc-panel');assert.equal(t.includes('Brindis'),stage!=='expired');assert.equal(t.includes('Futuro'),stage==='anniversary')
await go();assert(!await view('#rsvp'));if(stage==='expired')assert(!await view('#main'));else assert(await view('#mc-day'))
}
})
await check('exceptions',async()=>assert.deepEqual(errors,[]))
await ctx.close()
}finally{await browser.close()}
}));console.log('RESULTS',results.length,results.filter(x=>x.ok).length)})()
