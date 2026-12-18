import test from "node:test";
import assert from "node:assert/strict";
import {localInstant, nativePreviewPayload, nativePreviewStatus} from "./native-preview.mjs";

const sample = {composition:"mediterranean-organic.promise", partner1:"Ana <script>", partner2:"Pablo",
  order:"21", language:"es", date:"2027-06-12", time:"17:30", timezone:"Europe/Madrid",
  story:"Nuestra historia <img src=x onerror=alert(1)>", closing:"Hasta pronto", initials:"AP",
  photos:[{id:"private1",x:20,y:90},{id:"private2",x:95,y:5}], itinerary:[{time:"18:00",label:"Cena"}],
  ceremony:{name:"Finca",address:"Calle 1",time:"17:30",map:"https://example.test/"},
  translations:{en:{story:"Our story",closing:"See you"}}};
const photos = new Map([["private1","blob1"],["private2","blob2"]]);
const encode = async (blob, record) => ({src:"data:image/jpeg;base64,"+blob, x:record.x,y:record.y,width:1200,height:800});
test("Madrid summer and winter dates use actual offsets; DST gap rejected",()=>{
  assert.equal(new Date(localInstant("2027-06-12","17:30","Europe/Madrid")).toISOString(),"2027-06-12T15:30:00.000Z");
  assert.equal(new Date(localInstant("2027-01-12","17:30","Europe/Madrid")).toISOString(),"2027-01-12T16:30:00.000Z");
  assert.throws(()=>localInstant("2027-03-28","02:30","Europe/Madrid"));
});
test("all three native compositions preserve selection and send only visible photo slots", async()=>{
  for (const [mode, count] of [["roots",2],["keepsake",1],["promise",0]]) {
    const draft = {...sample, composition:"mediterranean-organic."+mode};
    const payload = await nativePreviewPayload(draft,"en",photos,encode);
    assert.equal(payload.config.mode, mode);
    assert.equal(payload.config.name1,"Pablo");
    assert.equal(payload.config.name2,"Ana <script>");
    assert.equal(payload.config.photos.length,count);
    assert.equal(payload.copy.story,"Our story");
    assert.equal(payload.copy.closing,"See you");
    assert.equal(payload.places.ceremony.name,"Finca");
    assert.equal(payload.agenda[0].label,"Cena");
    assert.ok(!JSON.stringify(payload).includes("private1"));
    if(count) assert.equal(payload.config.photos[0].x,20);
    const original = await nativePreviewPayload(draft,"es",photos,encode);
    assert.equal(original.copy.story,sample.story);
  }
});
test("incomplete or unavailable media never substitutes sample photos or silently downgrades composition",()=>{
  assert.ok(nativePreviewStatus({...sample,composition:"mediterranean-organic.roots",photos:[]},photos));
  assert.ok(nativePreviewStatus({...sample,composition:"mediterranean-organic.keepsake"},new Map()));
  assert.ok(nativePreviewStatus({...sample,date:""},photos));
  assert.ok(nativePreviewStatus({...sample,composition:"missing.editorial"},photos));
  assert.equal(nativePreviewStatus(sample,new Map()),"");
});

test("Black Tie preserves the editorial pair, optional moment extras and zero-photo signature", async()=>{
  const three = [...sample.photos, {id:"private3", x:40, y:60}];
  const blobs = new Map([...photos, ["private3","blob3"]]);
  for (const [mode, min, count] of [["editorial",2,3],["private-moment",1,3],["signature",0,0]]) {
    const draft = {...sample, composition:"black-tie."+mode, photos:three};
    assert.equal(Boolean(nativePreviewStatus({...draft, photos:[]},blobs)), Boolean(min));
    assert.equal(Boolean(nativePreviewStatus({...draft, photos:three.slice(0,1)},blobs)), min===2);
    const payload = await nativePreviewPayload(draft,"val",blobs,encode);
    assert.equal(payload.config.mode, mode);
    assert.equal(payload.config.language, "va");
    assert.equal(payload.timezone, "Europe/Madrid");
    assert.equal(payload.config.photos.length,count);
    if (count) assert.deepEqual(payload.config.photos.map(p=>[p.x,p.y]), [[20,90],[95,5],[40,60]]);
  }
});
test("Foto Cotidiana observes the approved photo slots and excludes hidden media", async()=>{
  const eight = Array.from({length:8},(_,i)=>({id:"private"+i,x:20,y:90}));
  const blobs = new Map(eight.map(p=>[p.id,"blob1"]));
  for (const [mode, min, count] of [["story",2,8],["moment",1,4],["essence",0,0]]) {
    const draft = {...sample, composition:"foto-cotidiana."+mode, photos:eight};
    assert.equal(Boolean(nativePreviewStatus({...draft, photos:[]},blobs)), Boolean(min));
    assert.equal(Boolean(nativePreviewStatus({...draft, photos:eight.slice(0,1)},blobs)), min===2);
    assert.equal((await nativePreviewPayload(draft,"es",blobs,encode)).config.photos.length,count);
  }
});
test("French Romance keeps the selected composition and delivers only its native photo slots", async()=>{
  for (const [mode, count] of [["galerie",2],["souvenir",1],["promesses",0]]) {
    const draft = {...sample, composition:"french-romance."+mode};
    const payload = await nativePreviewPayload(draft,"en",photos,encode);
    assert.equal(payload.config.mode, mode);
    assert.equal(payload.config.photos.length,count);
    assert.equal(payload.copy.story,"Our story");
  }
});
test("Édition Noire keeps its printed-photo slots and suppresses personal photos in Typographic", async()=>{
  for (const [mode, count] of [["photographic",2],["intimate",2],["typographic",0]]) {
    const draft = {...sample, composition:"edition-noire."+mode};
    const payload = await nativePreviewPayload(draft,"en",photos,encode);
    assert.equal(payload.config.mode, mode);
    assert.equal(payload.config.photos.length,count);
  }
});
test("After Midnight uses the visible photo slots of Portrait, Memory and Vow", async()=>{
  for (const [mode, count] of [["portrait",2],["memory",1],["vow",0]]) {
    const draft = {...sample, composition:"after-midnight."+mode};
    const payload = await nativePreviewPayload(draft,"en",photos,encode);
    assert.equal(payload.config.mode, mode);
    assert.equal(payload.config.photos.length,count);
  }
});
test("Blooming Garden sends the exact photograph count of Bloom, Petal and Vow", async()=>{
  for (const [mode, count] of [["bloom",2],["petal",1],["vow",0]]) {
    const draft = {...sample, composition:"blooming-garden."+mode};
    const payload = await nativePreviewPayload(draft,"en",photos,encode);
    assert.equal(payload.config.mode, mode);
    assert.equal(payload.config.photos.length,count);
  }
});
