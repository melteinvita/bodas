import test from "node:test";import assert from "node:assert/strict";import {buildPeople} from "./family.mjs";
const p={name:"Guest",attending:"yes",rows:[{name:"",menu:"Estándar",allergy:"none"},{name:"Other",menu:"Infantil",allergy:""}],seats:2,menus:[{label:"standard",id:"a"},{label:"child",id:"b"}],consent:true};
test("shared family alias and per-person mapping",()=>{assert.deepEqual(buildPeople(p).map(x=>x.menu_id),["a","b"]);assert.equal(buildPeople({...p,rows:[{name:"",menu:"classic",allergy:""}]} )[0].menu_id,"a")});
test("rejects cap, missing consent, repeated names and unknown menu",()=>{assert.throws(()=>buildPeople({...p,seats:1}));assert.throws(()=>buildPeople({...p,consent:false}));assert.throws(()=>buildPeople({...p,rows:[p.rows[0],{...p.rows[1],name:"guest"}]}));assert.throws(()=>buildPeople({...p,menus:[]}))});
test("negative RSVP has no accompanying guests",()=>assert.deepEqual(buildPeople({...p,attending:"no"}),[{slot:0,name:"Guest",status:"no"}]));
