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
 // EXTRA
}finally{await browser.close()}
}));console.log('RESULTS',results.length,results.filter(x=>x.ok).length)})()
