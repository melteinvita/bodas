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
const phase=d=>window.OLIVE_PREVIEW_PHASE|| (allowed.includes(d.stage)&&d.stage!=='auto'?d.stage:policy.phase(d.wedding||window.DEFAULT_WEDDING_DATA));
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
window.MelCoreDemo={read,save,phase,plan,allowed,key:KEY,scope,guest,valid,mine,norm,match};
})();
