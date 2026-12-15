/* Shared MELTEINVITA local demo: music and sealed letters.
 * Reference catalog: Foto Cotidiana V5.2, 3d13e7d. No real guest data.
 * Local storage is NOT secure sealing or shared backend. */
(function(){
'use strict';
const policy=window.MelCorePolicy;
const params=new URLSearchParams(location.search);
const scope=policy.demoScope(params.get('coreWedding'));
const KEY='melteinvita:core-demo:'+scope+':v2';
const guest=d=>d.groups?.find(x=>x.id===params.get('grupo'))?.id||window.Store.clientId('core-demo-'+scope);
const valid=d=>params.has('grupo')?!!d.groups?.some(x=>x.id===params.get('grupo')):d.guestMode!=='named';
const mine=(list,d)=>list.filter(x=>x.owner===guest(d));
const defaults=()=>({stage:'auto',songs:[],letters:[],must:'',banned:''});
const allowed=['auto','before','day','after','anniversary','expired'];
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const catalog=[['Vivir Mi Vida','Marc Anthony','Salsa','Fiesta',4],['Danza Kuduro','Don Omar & Lucenzo','Urbano','Fiesta',5],['La Bachata','Manuel Turizo','Bachata','Cóctel',3],['Propuesta Indecente','Romeo Santos','Bachata','Fiesta',4],['Perfect','Ed Sheeran','Pop','Cena',1],['My Heart Will Go On','Céline Dion','Pop','Cena',2],['September','Earth, Wind & Fire','Disco','Fiesta',5],['Ojitos Lindos','Bad Bunny & Bomba Estéreo','Urbano','Cóctel',3],['Mi Gran Noche','Raphael','Pop español','Fiesta',5],['Volare','Gipsy Kings','Latino','Cóctel',3],['Bésame Mucho','Consuelo Velázquez','Bolero','Cena',1],['Sway','Michael Bublé','Jazz','Cóctel',3],['Come Away With Me','Norah Jones','Jazz','Cena',1],['Stand by Me','Ben E. King','Soul','Cena',2],['Lovely Day','Bill Withers','Soul','Cóctel',3],['I Wanna Dance with Somebody','Whitney Houston','Disco','Fiesta',5],['Suavemente','Elvis Crespo','Latino','Fiesta',5],['Burbujas de Amor','Juan Luis Guerra','Bachata','Cena',2],['La Gozadera','Gente de Zona','Salsa','Fiesta',5],['Bailando','Enrique Iglesias','Latino','Fiesta',5],['A Thousand Years','Christina Perri','Pop','Cena',1],['Corazón Partío','Alejandro Sanz','Pop español','Cóctel',3],["Can't Help Falling in Love",'Elvis Presley','Pop','Cena',1],['Happy','Pharrell Williams','Soul','Fiesta',4]];
const copy={
es:{tag:'Un recuerdo para nosotros',music:'Nuestra banda sonora',intro:'¿Qué canción no puede faltar en nuestra boda?',song:'Canción y artista',moment:'Momento de la boda',save:'Guardar petición',saved:'Guardado en este navegador.',duplicate:'Esta canción ya está en tus peticiones.',letter:'Una carta sellada',letterInfo:'Escribe antes de la boda. La primera carta se abre al comenzar la celebración; la cápsula, en el primer aniversario.',wedding:'Para el día de la boda',capsule:'Para nuestro primer aniversario',seal:'Sellar mis palabras',demo:'Demostración local: no introduzcas datos reales. Las cartas no están cifradas ni sincronizadas.',optional:'Todos los campos son opcionales.',phase:'Los recuerdos se preparan antes de la boda.',any:'Cualquier momento',cocktail:'Cóctel',dinner:'Cena',party:'Fiesta',three:'Puedes guardar hasta tres peticiones.',failed:'No se pudo guardar en el navegador.'},
val:{tag:'Un record per a nosaltres',music:'La nostra banda sonora',intro:'Quina cançó no pot faltar en la nostra boda?',song:'Cançó i artista',moment:'Moment de la boda',save:'Guardar petició',saved:'Guardat en este navegador.',duplicate:'Esta cançó ja està en les teues peticions.',letter:'Una carta segellada',letterInfo:'Escriu abans de la boda. La primera carta s’obri quan comença la celebració; la càpsula, en el primer aniversari.',wedding:'Per al dia de la boda',capsule:'Per al nostre primer aniversari',seal:'Segellar les meues paraules',demo:'Demostració local: no introduïsques dades reals. Les cartes no estan xifrades ni sincronitzades.',optional:'Tots els camps són opcionals.',phase:'Els records es preparen abans de la boda.',any:'Qualsevol moment',cocktail:'Còctel',dinner:'Sopar',party:'Festa',three:'Pots guardar fins a tres peticions.',failed:'No s’ha pogut guardar en el navegador.'},
en:{tag:'A memory for us',music:'Our wedding soundtrack',intro:'What song should be on our wedding playlist?',song:'Song and artist',moment:'Wedding moment',save:'Save request',saved:'Saved in this browser.',duplicate:'This song is already in your requests.',letter:'A sealed letter',letterInfo:'Write before the wedding. The first letter opens when the celebration starts; the capsule opens on our first anniversary.',wedding:'For our wedding day',capsule:'For our first anniversary',seal:'Seal my words',demo:'Local demo: do not enter real information. Letters are not encrypted or synced.',optional:'All fields are optional.',phase:'Memories are prepared before the wedding.',any:'Any moment',cocktail:'Cocktail',dinner:'Dinner',party:'Party',three:'You can save up to three requests.',failed:'Could not save in this browser.'}
};
const read=()=>{try{return Object.assign(defaults(),JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{return defaults()}};
function save(d){try{localStorage.setItem(KEY,JSON.stringify(d));return true}catch{return false}}
const phase=d=>allowed.includes(d.stage)&&d.stage!=='auto'?d.stage:policy.phase(d.wedding||window.DEFAULT_WEDDING_DATA);
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
function match(raw){const n=norm(raw);const matches=catalog.map(c=>[n===norm(c[0])||n===norm(c[0]+' '+c[1])?20:n.includes(norm(c[0]))?10:0,c]).sort((a,b)=>b[0]-a[0]);return matches[0][0]>=10&&matches[0][0]>matches[1][0]?matches[0][1]:null}
function plan(d){
 const excluded=String(d.banned||'').split(/[\n,]/).map(norm).filter(Boolean);
 const denied=c=>excluded.some(x=>norm(c.join(' ')).includes(x));
 const found=new Map(),pending=[];
 const add=(raw,moment,manual)=>{const c=match(raw);if(!c){pending.push(raw);return}if(denied(c))return;const key=norm(c[0]+' '+c[1]),existing=found.get(key)||{c,count:0,manual:false,moment:c[3]};existing.count+=manual?0:1;existing.manual||=manual;if(moment&&moment!=='any')existing.moment=moment;found.set(key,existing)};
 d.songs.forEach(s=>add(s.raw,s.moment,false));String(d.must||'').split('\n').filter(Boolean).forEach(s=>add(s,'any',true));
 const genres={};for(const x of found.values())genres[x.c[2]]=(genres[x.c[2]]||0)+x.count;
 const result={};for(const m of ['Cóctel','Cena','Fiesta']){
   const list=[...found.values()].filter(x=>x.moment===m);
   const recommended=catalog.filter(c=>c[3]===m&&!denied(c)&&!found.has(norm(c[0]+' '+c[1]))).sort((a,b)=>(genres[b[2]]||0)-(genres[a[2]]||0));
   recommended.forEach(c=>list.push({c,count:0,manual:false,moment:m}));
   result[m]=list.sort((a,b)=>a.c[4]-b.c[4]||b.count-a.count);
 }return {result,pending:[...new Set(pending)]};
}
function field(label,input){const n=node('label',label,'mc-field');n.append(input);return n}
function input(type='text'){const n=node('input');n.type=type;return n}
function btn(label,fn){const n=node('button',label,'mc-button');n.type='button';n.onclick=fn;return n}
function status(){const n=node('p','','mc-status');n.setAttribute('role','status');return n}
function renderGuest(lang){
 const root=document.getElementById('mel-core-demo');if(!root)return;
 const t=copy[lang]||copy.es,d=read(),now=phase(d);root.replaceChildren();root.hidden=now!=='before'||!valid(d);
 const jump=document.getElementById('mc-song-jump');if(jump){jump.textContent=t.music;jump.hidden=now!=='before'||!valid(d);}
 root.append(node('p',t.tag,'mc-kicker'),node('h2',t.music),node('p',t.demo,'mc-demo-notice'));
 if(!valid(d))return;
 if(now!=='before'){root.append(node('p',t.phase));return}
 const music=node('div',null,'mc-card'),song=input();song.id='mc-song';song.maxLength=160;
 const moment=node('select');moment.id='mc-moment';for(const [v,label] of [['any',t.any],['Cóctel',t.cocktail],['Cena',t.dinner],['Fiesta',t.party]])moment.add(new Option(label,v));
 const info=status();music.append(node('p',t.intro),field(t.song,song),field(t.moment,moment),btn(t.save,()=>{
   const state=read();if(phase(state)!=='before'||!valid(state)||!song.value.trim())return;
   const raw=song.value.trim(),matchKey=x=>{const c=match(x);return norm(c?c[0]+' '+c[1]:x)};
   if(mine(state.songs,state).some(x=>matchKey(x.raw)===matchKey(raw))){info.textContent=t.duplicate;return}
   if(mine(state.songs,state).length>=3){info.textContent=t.three;return}
   state.songs.push({id:crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2),owner:guest(state),raw,moment:moment.value});if(!save(state)){info.textContent=t.failed;return}song.value='';info.textContent=t.saved;renderList();
 }),info);
 const list=node('ul',null,'mc-songs');function renderList(){list.replaceChildren();mine(read().songs,read()).forEach((s)=>{const li=node('li',s.raw+' · '+({any:t.any,'Cóctel':t.cocktail,'Cena':t.dinner,'Fiesta':t.party}[s.moment]||t.any));const remove=btn('×',()=>{const state=read();if(phase(state)!=='before'||!valid(state))return;state.songs=state.songs.filter(x=>x.id!==s.id||x.owner!==guest(state));if(save(state))renderList();else info.textContent=t.failed});remove.setAttribute('aria-label',(lang==='en'?'Remove ':lang==='val'?'Eliminar ':'Eliminar ')+s.raw);li.append(remove);list.append(li)})}renderList();music.append(list);root.append(music);
 const letter=node('div',null,'mc-card');const heading=document.getElementById('chapter-letter');if(heading)root.append(heading.content.cloneNode(true));letter.append(node('h3',t.letter),node('p',t.letterInfo),node('p',t.optional,'mc-small'));
 const areas=[];for(const [type,label] of [['wedding',t.wedding],['anniversary',t.capsule]]){const a=node('textarea');a.id='mc-letter-'+type;a.maxLength=500;a.rows=3;a.value=mine(d.letters,d).find(m=>m.type===type)?.body||'';areas.push([type,a]);letter.append(field(label,a))}
 const out=status();letter.append(btn(t.seal,()=>{const state=read();if(phase(state)!=='before'||!valid(state))return;const owner=guest(state);state.letters=state.letters.filter(x=>x.owner!==owner).concat(areas.filter(([_,a])=>a.value.trim()).map(([type,a])=>({owner,type,body:a.value.trim()})));out.textContent=save(state)?t.saved:t.failed}),out);root.append(letter);
}
function initGuest(event){if(document.documentElement.dataset.editor==='true'||event.detail?.data?.template!=='after-midnight'||!document.getElementById('rsvp'))return;let root=document.getElementById('mel-core-demo');if(!root){root=node('section',null,'wrap section mc-demo');root.id='mel-core-demo';document.getElementById('rsvp').after(root)}const old=document.getElementById('rsvp-song');if(old){old.value='';old.disabled=true;const box=document.getElementById('rsvp-song-group');if(box)box.hidden=true;let jump=document.getElementById('mc-song-jump');if(!jump){jump=node('a','');jump.id='mc-song-jump';jump.href='#mel-core-demo';document.getElementById('rsvp').append(jump)}}renderGuest(event.detail.lang||document.documentElement.lang||'es')}
document.addEventListener('wedding:rendered',initGuest);
document.addEventListener('idioma:cambiado',e=>renderGuest(e.detail.lang));
window.addEventListener('storage',e=>{if(e.key===KEY)renderGuest(document.documentElement.lang==='ca-valencia'?'val':document.documentElement.lang||'es')});
window.MelCoreDemo={read,save,phase,plan,allowed,key:KEY,scope,guest,valid};
})();

