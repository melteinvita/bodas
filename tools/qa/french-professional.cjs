const {chromium,firefox,webkit,devices}=require('playwright');
const engine=process.env.QA_ENGINE||'chromium';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
(async()=>{
 const browser=await ({chromium,firefox,webkit}[engine]).launch();
 const out='qa-french-v3-'+engine;await fs.mkdir(out,{recursive:true});
 const report=[];
 try{
 for(const variant of ['galerie','souvenir','promesses']){
 for(const width of [320,390,768,1440]){
 const ctx=await browser.newContext({viewport:{width,height:width<768?844:900},hasTouch:width<768,deviceScaleFactor:width<768?2:1});
 const page=await ctx.newPage();const item={engine,variant,width,checks:{},errors:[],resources:[]};report.push(item);
 page.on('pageerror',e=>item.errors.push(e.message));page.on('response',r=>{if(r.status()>=400)item.resources.push([r.status(),r.url()])});page.on('requestfailed',r=>item.resources.push([r.failure()?.errorText,r.url()]));
 const check=async(k,fn)=>{try{item.checks[k]={pass:true,detail:await fn()}}catch(e){item.checks[k]={pass:false,error:e.message}}};
 try{
 await page.goto('http://127.0.0.1:8147/invitacion.html?demo=french-romance&composition='+variant+'&replay=1');
 await page.waitForSelector('body[data-fr-composition="'+variant+'"]');
 await page.evaluate(()=>document.fonts.ready);
 const initial=await page.evaluate(()=>({bytes:performance.getEntriesByType('resource').reduce((n,r)=>n+(r.transferSize||0),0),resources:performance.getEntriesByType('resource').length}));item.initialBeforeOpen=initial;
 if(width===390){await page.locator('.fr-cookie-compact').waitFor({state:'visible'});await check('envelope-sender',async()=>{const n=await page.locator('#fr-envelope-sender').innerText();assert.equal(n,'Alejandro & Martina');assert(await page.locator('#fr-envelope-sender').isVisible());});await check('storage-notice',async()=>{const r=await page.locator('.fr-cookie-compact').boundingBox();assert(r.height<160);assert(await page.locator('.fr-cookie-compact a').isVisible());assert(await page.locator('.fr-cookie-compact .primary').isVisible());return {height:r.height}});await page.screenshot({path:out+'/'+variant+'-sobre.jpg',type:'jpeg',quality:75});}
 await check('opening',async()=>{const start=Date.now();assert(await page.locator('#invite-shell').evaluate(n=>n.inert));if(width===768){await page.locator('#wax-seal').focus();await page.keyboard.press('Enter');}else await page.locator('#wax-seal').click();await page.waitForFunction(()=>document.querySelector('#envelope-overlay').classList.contains('hidden')&&!document.querySelector('#invite-shell').inert&&!document.body.classList.contains('envelope-locked'));assert(await page.locator('#hero h1').evaluate(n=>n===document.activeElement));return {elapsedMs:Date.now()-start,input:width===768?'keyboard':'pointer',focusTransferred:true};});
 await check('overflow',async()=>{const v=await page.evaluate(()=>[document.documentElement.clientWidth,document.documentElement.scrollWidth]);assert(v[1]<=v[0]+1,JSON.stringify(v));return v;});
 await check('photo-composition',async()=>{const count=await page.locator('#fr-hero-photo,#gallery-grid img').count();assert.equal(count,variant==='galerie'?2:variant==='souvenir'?1:0);if(count){await page.locator('#fr-hero-photo').waitFor({state:'visible'});await page.waitForFunction(()=>document.querySelector('#fr-hero-photo').naturalWidth>0);const b=await page.locator('#fr-hero-photo').boundingBox();assert(b.width>95);if(width<=390){assert(b.y<650,'photo starts below first mobile viewport: '+b.y);assert(b.y+b.height<=844,'photo bottom below mobile viewport: '+(b.y+b.height));}return {count,heroWidth:b.width,heroTop:b.y,heroBottom:b.y+b.height}}else{assert(await page.locator('#fr-monogram').isVisible());assert(await page.locator('#fr-vow').isVisible());assert(!(await page.locator('#sec-gallery').isVisible()));return {count,monogram:true,letter:true}}});
 await check('editorial-layout',async()=>{assert(await page.locator('#fr-story-bridge').isVisible());if(variant==='galerie'){assert.equal(await page.locator('#sec-story #sec-gallery').count(),1);assert.equal(await page.locator('#gallery-grid .fr-memory-caption').innerText(),'Alejandro & Martina');}assert(await page.locator('#fr-folio').isVisible());assert(await page.locator('#fr-story-signature').isVisible());assert.equal(await page.locator('#fr-letter-note').isVisible(),variant==='souvenir');assert.equal(await page.locator('#fr-vow').isVisible(),variant==='promesses');});
 await check('readability',async()=>{const sizes=await page.evaluate(()=>Object.fromEntries(['.timeline-time','.timeline-place','#rsvp-form .consent-label span'].map(s=>[s,parseFloat(getComputedStyle(document.querySelector(s)).fontSize)])));assert(sizes['.timeline-time']>=15);assert(sizes['.timeline-place']>=17);assert(sizes['#rsvp-form .consent-label span']>=16);return sizes;});
 await check('custom-photos-and-long-names',async()=>{
 const p=await ctx.newPage();
 try{
 await p.goto('http://127.0.0.1:8147/invitacion.html?preview=1&boda=qa-custom&lang=es');
 await p.waitForFunction(()=>!!window.InviteApp);
 const fixtures=await p.evaluate(()=>{const out=[];for(const [w,h,color] of [[640,960,'#725b3c'],[960,640,'#6d8b73'],[700,700,'#d7bca0'],[80,60,'#70586e']]){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle=color;x.fillRect(0,0,w,h);out.push(c.toDataURL('image/png'))}return out});
 for(const [idx,photo] of fixtures.entries()){
 const names=['María de los Ángeles Fernández de la Cruz','José Alejandro Maximiliano de los Santos'];
 const expected=variant==='promesses'?0:variant==='galerie'?3:1;
 await p.evaluate(({variant,photo,fixtures,names})=>{const base=window.InviteApp.getData();window.InviteApp.render({...base,template:'french-romance',n1:names[0],n2:names[1],frenchComposition:variant,heroPhoto:photo,galleryPhotos:variant==='galerie'?[...fixtures.filter(x=>x!==photo).slice(0,2)]:[],frenchDedication:'Un recuerdo muy especial para nuestra familia.',message:'Una carta personalizada. '.repeat(15),frenchPhotoSlots:{hero:{fit:'contain',x:25,y:75,treatment:'mono'}}},{replayEnvelope:false})},{variant,photo,fixtures,names});
 if(await p.locator('#envelope-overlay').isVisible()){await p.locator('#env-skip').click();await p.waitForFunction(()=>!document.querySelector('#invite-shell').inert)}
 await p.evaluate(()=>document.fonts.ready);
 assert.equal(await p.locator('#n1').innerText(),names[0]);assert.equal(await p.locator('#n2').innerText(),names[1]);
 assert.equal(await p.locator('#fr-hero-photo,#gallery-grid img').count(),expected);
 if(expected){await p.waitForFunction(()=>document.querySelector('#fr-hero-photo')?.naturalWidth>0);assert.equal(await p.locator('#fr-hero-photo').getAttribute('data-treatment'),'mono');if(idx===3)assert(await p.locator('#hero-bg').evaluate(n=>n.classList.contains('fr-small-source')));}
 else{assert.equal(await p.locator('#fr-monogram span').first().innerText(),'M');assert((await p.locator('#fr-letter-names').innerText()).includes(names[1]));}
 const sizes=await p.evaluate(()=>({viewport:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,names:[...document.querySelectorAll('.hero-names span')].map(n=>({width:n.clientWidth,scroll:n.scrollWidth}))}));assert(sizes.scroll<=sizes.viewport+1,JSON.stringify(sizes));
 if(idx===3&&width===390)await p.screenshot({path:out+'/'+variant+'-custom-small-long.jpg',type:'jpeg',quality:75});
 }
 return '4 synthetic photo orientations/resolutions; long names, custom letter, reversible treatment; no horizontal overflow';
 }finally{await p.close()}
 });
 await check('rsvp-link',async()=>{assert(await page.locator('#fr-rsvp-link').isVisible());assert.equal(await page.locator('#fr-rsvp-link').getAttribute('href'),'#sec-rsvp');});
 if(width===390||width===1440){
 await page.locator('.cookie-actions .primary').click().catch(()=>{});
 await page.screenshot({path:out+'/'+variant+'-'+width+'-hero.jpg',type:'jpeg',quality:80});
 if(width===390){for(const id of ['sec-story','sec-gallery','sec-location','sec-rsvp']){const el=page.locator('#'+id);if(await el.isVisible()){await el.scrollIntoViewIfNeeded();await page.screenshot({path:out+'/'+variant+'-'+id+'.jpg',type:'jpeg',quality:75});}}
 await check('languages',async()=>{for(const [lang,expected] of [['en','Confirm attendance'],['val','Confirmar assistència'],['es','Confirmar asistencia']]){await page.locator('#lang-switcher button[data-lang="'+lang+'"]').click();await page.waitForFunction(([l,t])=>document.documentElement.lang===l&&document.querySelector('#fr-rsvp-link').textContent===t,[lang,expected]);}return 'ES, VAL, EN — new editorial CTA';});
 await check('preserve-photo-data',async()=>{return await page.evaluate(()=>{const data={template:'french-romance',heroPhoto:'img/plantillas/french-romance/demo-portrait-01.jpg',galleryPhotos:['img/plantillas/french-romance/demo-portrait-02.webp'],frenchComposition:'promesses'};const before=JSON.stringify([data.heroPhoto,data.galleryPhotos]);window.FrenchAdaptive.prepare(data,false);if(data.frenchViewPhotos.length!==0||JSON.stringify([data.heroPhoto,data.galleryPhotos])!==before)throw Error('original photos lost');data.frenchComposition='souvenir';window.FrenchAdaptive.prepare(data,false);if(data.frenchViewPhotos.length!==2)throw Error('restoration failed');return 'no-photo selection reversible; multiple photos in Souvenir';});});
 await check('core-policy',async()=>{const p=await page.evaluate(()=>{const w={date:'2027-01-31',time:'12:30',endTime:'01:00'},m=window.MelCorePolicy,s=m.schedule(w);return {months:m.addMonths(w.date,1),phases:[m.phase(w,s.start-1),m.phase(w,s.start),m.phase(w,s.end),m.phase(w,s.anniversary),m.phase(w,s.expires)],letter:m.canRead('wedding','day'),capsule:m.canRead('anniversary','day'),expiresAfter:s.expires>s.anniversary};});assert.equal(p.months,'2027-02-28');assert.deepEqual(p.phases,['before','day','after','anniversary','expired']);assert(p.letter&&!p.capsule&&p.expiresAfter);return p;});
 await check('resource-metrics',async()=>{return await page.evaluate(()=>({resources:performance.getEntriesByType('resource').length,transferBytes:performance.getEntriesByType('resource').reduce((n,r)=>n+(r.transferSize||0),0),domContentLoadedMs:Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd)}));});
 await check('core-demo-music-letters',async()=>{
   await page.locator('#mc-song').fill('September');await page.locator('#mel-core-demo button').filter({hasText:'Guardar petición'}).click();await page.waitForFunction(()=>window.MelCoreDemo.read().songs.length===1);await page.locator('#mc-song').fill('September Earth, Wind & Fire');await page.locator('#mel-core-demo button').filter({hasText:'Guardar petición'}).click();assert.equal(await page.evaluate(()=>window.MelCoreDemo.read().songs.length),1);
   await page.locator('#mc-letter-wedding').fill('Carta QA');await page.locator('#mc-letter-anniversary').fill('Cápsula QA');await page.getByRole('button',{name:'Sellar mis palabras'}).click();await page.waitForFunction(()=>window.MelCoreDemo.read().letters.length===2);
   const panel=await ctx.newPage();await panel.goto('http://127.0.0.1:8147/core-demo-panel.html');
   await panel.locator('#mc-letters').waitFor();assert(!(await panel.locator('#mc-letters').innerText()).includes('Carta QA'));assert((await panel.locator('main').innerText()).includes('September'));
   await panel.locator('#mc-stage').selectOption('day');await panel.waitForFunction(()=>document.querySelector('#mc-letters').textContent.includes('Carta QA'));assert(!(await panel.locator('#mc-letters').innerText()).includes('Cápsula QA'));
   await panel.locator('#mc-stage').selectOption('anniversary');await panel.waitForFunction(()=>document.querySelector('#mc-letters').textContent.includes('Cápsula QA'));await panel.locator('#mc-stage').selectOption('before');await panel.close();return 'music saved; wedding and anniversary unlock simulated independently';
 });
 await check('rsvp-demo',async()=>{await page.evaluate(()=>window.addEventListener('rsvp:sent',e=>window.__qaRsvp=e.detail,{once:true}));await page.locator('#rsvp-name').fill('Invitada QA');await page.locator('#rsvp-menu').selectOption('Vegano');assert(await page.locator('#rsvp-song').isDisabled());assert(!(await page.locator('#rsvp-song-group').isVisible()));await page.locator('#rsvp-consent').check();await page.locator('#rsvp-submit').click();await page.waitForFunction(()=>!!window.__qaRsvp);assert.equal(await page.evaluate(()=>window.__qaRsvp.song)||'','');assert.equal(await page.evaluate(()=>window.MelCoreDemo.read().songs.length),1);});
 await check('rsvp-edit-companions',async()=>{
   await page.locator('#mc-rsvp-edit').click();await page.locator('#rsvp-attending').selectOption('No');assert(!(await page.locator('#rsvp-guests').isVisible()));
   await page.locator('#rsvp-submit').click();await page.locator('#mc-rsvp-edit').waitFor();
   let data=await page.evaluate(()=>{const d=MelCoreDemo.read();return d.responses[MelCoreDemo.guest(d)]});assert.equal(data.attending,'No');assert.equal(data.companions.length,0);
   await page.locator('#mc-rsvp-edit').click();await page.locator('#rsvp-attending').selectOption('Sí');assert(!(await page.locator('#rsvp-song-group').isVisible()));
   await page.locator('#rsvp-guests').selectOption('2');
   await page.locator('#rsvp-submit').click();await page.locator('#rsvp-error').waitFor({state:'visible'});
   await page.locator('#rsvp-companions .companion-row input').first().fill('Acompañante QA');
   await page.locator('#rsvp-companions select').selectOption('Sin gluten');await page.locator('[data-fr-allergies]').fill('Alergia QA');
   await page.locator('#lang-switcher button[data-lang="en"]').click();assert.equal(await page.locator('[data-fr-allergies]').inputValue(),'Alergia QA');
   await page.locator('#lang-switcher button[data-lang="es"]').click();
   await page.locator('#rsvp-submit').click();await page.locator('#mc-rsvp-edit').waitFor();
   data=await page.evaluate(()=>{const d=MelCoreDemo.read();return d.responses[MelCoreDemo.guest(d)]});assert.equal(data.companions[0].allergies,'Alergia QA');assert.equal(data.companions[0].menu,'Sin gluten');assert.equal(data.guests,2);
   const p=await ctx.newPage();await p.goto('http://127.0.0.1:8147/invitacion.html?demo=french-romance&composition='+variant+'&replay=1');
   await p.locator('#wax-seal').click();await p.locator('#mc-rsvp-edit').click();assert.equal(await p.locator('[data-fr-allergies]').inputValue(),'Alergia QA');await p.close();
   return 'negative RSVP, reversible edit, individual allergies, reload persistence, unique music field';
 });
 await check('core-demo-day-and-after',async()=>{
   const panel=await ctx.newPage();await panel.goto('http://127.0.0.1:8147/core-demo-panel.html');
   await panel.locator('#mc-guests-panel').waitFor();assert((await panel.locator('#mc-guests-panel').innerText()).includes('Invitada QA'));
   await panel.locator('#mc-table-name').fill('Mesa QA');await panel.locator('#mc-table-cap').fill('2');await panel.getByRole('button',{name:'Añadir mesa'}).click();
   await panel.locator('#mc-assignments select').first().selectOption({label:'Mesa QA (0/2)'});
   await panel.locator('#mc-stage').selectOption('day');await page.locator('#mc-day').waitFor({state:'visible'});
   await page.waitForFunction(()=>document.querySelector('#mc-day').textContent.includes('Mesa QA'));
   const fixture=await page.screenshot({type:'png'});await page.locator('#mc-photo-file').setInputFiles({name:'qa.png',mimeType:'image/png',buffer:fixture});
   await page.locator('#mc-photo-consent').check();await page.getByRole('button',{name:'Guardar Polaroid'}).click();
   await panel.locator('#mc-photo-list').getByRole('button',{name:'Aprobar',exact:true}).waitFor();assert.equal(await page.locator('#mc-approved-album figure').count(),0);
   await panel.locator('#mc-photo-list').getByRole('button',{name:'Aprobar',exact:true}).click();
   await page.locator('#mc-approved-album figure').waitFor();
   const proj=await ctx.newPage();await proj.goto('http://127.0.0.1:8147/core-demo-projection.html');await proj.locator('#mc-projection figure').waitFor();await proj.close();
   await panel.locator('#mc-stage').selectOption('after');await page.getByRole('button',{name:'Descargar nuestra postal'}).waitFor();
   const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Descargar nuestra postal'}).click();const dl=await downloadPromise;assert.equal(dl.suggestedFilename(),'lettres-d-amour-postal.png');
   await panel.locator('#mc-stage').selectOption('expired');await page.locator('#mc-expired-screen').waitFor({state:'visible'});assert(!(await page.locator('#invite-shell').isVisible()));
   await panel.locator('#mc-stage').selectOption('before');await page.locator('#invite-shell').waitFor({state:'visible'});
   await panel.close();return 'RSVP in panel, assigned seat, compressed photo, moderation, projection, postcard and expiry';
 });
 if(variant==='galerie')await check('adaptive-editor',async()=>{
   const p=await ctx.newPage();await p.goto('http://127.0.0.1:8147/admin.html?boda=qa-french-editor#tab-fotos');
   await p.waitForFunction(()=>typeof window.setWeddingState==='function');
   await p.evaluate(()=>{window.setWeddingState({template:'french-romance',heroPhoto:'img/plantillas/french-romance/demo-portrait-01.jpg',galleryPhotos:['img/plantillas/french-romance/demo-portrait-02.webp'],frenchComposition:'galerie'});});
   await p.locator('[data-tab="tab-fotos"]').click();await p.locator('#fr-composition-select').waitFor({state:'visible'});
   await p.locator('#fr-composition-select').selectOption('promesses');
   const frame=p.frameLocator('#preview-iframe');await frame.locator('body[data-fr-composition="promesses"]').waitFor();assert.equal(await frame.locator('#fr-hero-photo').count(),0);
   const before=await p.evaluate(()=>window.getWeddingState());assert(before.heroPhoto.endsWith('demo-portrait-01.jpg'));assert.equal(before.galleryPhotos.length,1);
   await p.locator('#fr-composition-select').selectOption('souvenir');await frame.locator('body[data-fr-composition="souvenir"]').waitFor();
   await p.locator('#fr-photo-hero-fit').selectOption('cover');await p.locator('#fr-photo-hero-treatment').selectOption('mono');
   await p.waitForFunction(()=>window.getWeddingState().frenchPhotoSlots?.hero?.treatment==='mono');await frame.locator('#fr-hero-photo[data-treatment="mono"]').waitFor({state:'attached'});
   await p.locator('#fr-photo-hero-treatment').selectOption('original');await frame.locator('#fr-hero-photo[data-treatment="original"]').waitFor({state:'attached'});
   await p.close();return 'existing admin: composition switch, preserved originals, reversible fit and treatment in live preview';
 });
 if(variant==='galerie'&&width===390)await check('core-isolation',async()=>{const p=await ctx.newPage();await p.goto('http://127.0.0.1:8147/core-demo-panel.html?coreWedding=qa-separate');assert.equal(await p.evaluate(()=>window.MelCoreDemo.read().songs.length),0);assert.equal(await p.evaluate(()=>window.MelCoreDemo.read().letters.length),0);await p.close();const n=await page.evaluate(()=>{const before=document.getElementById('n1').textContent;window.postMessage({type:'UPDATE_INVITE',payload:{n1:'Invalid override'}},location.origin);return before});await page.waitForTimeout(100);assert.equal(await page.locator('#n1').innerText(),n);return 'separate wedding namespace; standalone invitation ignores preview message';});
 if(variant==='galerie')await check('named-group-capacity',async()=>{
   const panel=await ctx.newPage();await panel.goto('http://127.0.0.1:8147/core-demo-panel.html');
   await panel.locator('#mc-group-name').fill('Familia QA');await panel.locator('#mc-group-limit').fill('2');await panel.getByRole('button',{name:'Crear enlace'}).click();
   const href=await panel.locator('#mc-group-list a').first().getAttribute('href');
   const named=await ctx.newPage();await named.goto(href+'&replay=1');await named.locator('body[data-fr-composition="galerie"]').waitFor();assert.equal(await named.locator('#rsvp-guests option').count(),2);await named.close();await panel.close();return 'personalized link restricted to two places';
 });

 }
 }
 if(width===390){
 await check('reduced-motion',async()=>{const reduced=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});try{const p=await reduced.newPage();await p.goto('http://127.0.0.1:8147/invitacion.html?demo=french-romance&composition='+variant+'&replay=1');await p.locator('#wax-seal').waitFor({state:'visible'});const motion=await p.locator('#envelope-overlay').evaluate(n=>getComputedStyle(n).animationName);assert.equal(motion,'none');await p.locator('#wax-seal').press('Enter');await p.waitForFunction(()=>document.querySelector('#envelope-overlay').classList.contains('hidden')&&!document.querySelector('#invite-shell').inert);return 'reduced-motion and keyboard opening';}finally{await reduced.close()}});
 }
 if(width===390&&variant==='galerie'){
 await check('missing-hero-fallback',async()=>{await page.route('**/demo-portrait-01.jpg',r=>r.abort());await page.reload();await page.waitForSelector('body[data-fr-composition="promesses"]');assert(await page.locator('#fr-monogram').count());assert(!(await page.locator('#fr-hero-photo').isVisible()));return 'fallback without photo; intentional blocked resource';});
 // Exclude only the explicitly blocked test URL from unexpected errors.
 item.resources=item.resources.filter(r=>!String(r[1]).endsWith('/demo-portrait-01.jpg'));
 }
 }catch(e){item.errors.push(e.message)}finally{await ctx.close()}
 }}
 }finally{await browser.close();await fs.writeFile(out+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));}
 if(report.some(r=>r.errors.length||r.resources.length||Object.values(r.checks).some(c=>!c.pass)))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
