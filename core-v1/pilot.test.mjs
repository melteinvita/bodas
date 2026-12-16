import test from "node:test";import assert from "node:assert/strict";import {mapPeople} from "./pilot.mjs";
const rules={attending:"yes",name:"Guest",rows:[{name:"",menu:"standard",allergy:"none"},{name:"Companion",menu:"child",allergy:""}],menuIds:new Map([["standard","m1"],["child","m2"]]),seats:2,consent:true};
test("maps each guest/menu without duplication",()=>assert.deepEqual(mapPeople(rules),[{slot:0,name:"Guest",status:"yes",menu_id:"m1",allergy:"none"},{slot:1,name:"Companion",status:"yes",menu_id:"m2",allergy:""}]));
test("rejects cap, missing menu and consent",()=>{assert.throws(()=>mapPeople({...rules,seats:1}));assert.throws(()=>mapPeople({...rules,menuIds:new Map()}));assert.throws(()=>mapPeople({...rules,consent:false}));});
test("negative RSVP clears companion data",()=>assert.deepEqual(mapPeople({...rules,attending:"no"}),[{slot:0,name:"Guest",status:"no"}]));
