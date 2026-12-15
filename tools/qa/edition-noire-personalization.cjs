'use strict';
const fs=require('node:fs'),path=require('node:path'),{chromium,firefox,webkit}=require('playwright'),{PNG}=require('pngjs');
const engine=process.env.QA_ENGINE||'chromium',out='qa-edition-noire-'+engine;fs.mkdirSync(out,{recursive:true});
const photo=(w,h,seed)=>{const a=new PNG({width:w,height:h});for(let i=0;i<a.data.length;i+=4){a.data[i]=(i+seed)%256;a.data[i+1]=seed;a.data[i+2]=200;a.data[i+3]=255}return 'data:image/png;base64,'+PNG.sync.write(a).toString('base64')};
(async()=>{const browser=await ({chromium,firefox,webkit})[engine].launch(),results=[];
for(const name of ['photographic','intimate','typographic']){const p=await browser.newPage({viewport:{width:320,height:844},reducedMotion:'reduce'}),checks={},errors=[];p.on('pageerror',e=>errors.push(String(e)));const verify=(k,v)=>checks[k]=Boolean(v);try{
await p.goto('http://127.0.0.1:8147/edition-noire/'+name+'.html');await p.locator('#open').click();await p.locator('#intro').waitFor({state:'hidden'});
const a={src:photo(920,940,1),width:920,height:940},b={src:photo(950,920,2),width:950,height:920},c={src:photo(320,210,3),width:320,height:210},tiny={src:photo(1,1,4),width:1,height:1};
const config={mode:'auto',slots:{'couple.cover':a,'couple.story':b},additional:[c]};const apply=conf=>p.evaluate(q=>window.MelteinvitaPhotoAdapter.apply(q),conf);
verify('multiple',await apply(config)==='photographic');verify('extra',await p.locator('#noire-extra-photos img').count()===1);
verify('one',await apply({mode:'auto',slots:{'couple.cover':c}})==='intimate');verify('tinyFallback',await apply({mode:'auto',slots:{'couple.cover':tiny}})==='typographic');
await apply(config);verify('typographic',await apply({mode:'typographic'})==='typographic');verify('noPersonal',await p.locator('[data-photo="cover"],[data-photo="portrait"]').evaluateAll(els=>els.every(el=>el.hidden))&&await p.locator('#noire-extra-photos').isHidden());verify('originalsKept',await p.evaluate(()=>window.MelteinvitaPhotoAdapter.state().originals)===3);verify('decor',await p.locator('[data-photo="dress"]').first().isVisible());
verify('manual',await apply({mode:'intimate'})==='intimate');
verify('restored',await apply({mode:'photographic'})==='photographic');
verify('names',await p.evaluate(()=>window.MelteinvitaWeddingAdapter.apply({first:'María de los Ángeles Fernández de Córdoba',second:'Alejandro Maximiliano Rodríguez de la Vega',start:'2028-10-12T17:30:00+02:00'})));
await p.evaluate(()=>document.fonts.ready);verify('nameContent',(await p.locator('#cover-title [data-first]').textContent()).includes('Fernández'));verify('date',await p.locator('.big-date').textContent()==='12.10.2028');verify('overflow',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await p.screenshot({path:path.join(out,'long-names-'+name+'.png')});
}catch(e){checks.execution=false;errors.push(String(e).slice(0,500));}verify('jsErrors',!errors.length);results.push({name,checks,errors});await p.close();}
await browser.close();const summary={engine,checks:results.reduce((a,x)=>a+Object.keys(x.checks).length,0),passed:results.reduce((a,x)=>a+Object.values(x.checks).filter(Boolean).length,0),results};fs.writeFileSync(path.join(out,'personalization.json'),JSON.stringify(summary,null,2));console.log(JSON.stringify(summary));if(summary.checks!==summary.passed)process.exitCode=1;})().catch(e=>{console.error(e);process.exitCode=1});
