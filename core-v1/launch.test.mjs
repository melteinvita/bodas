import test from "node:test";
import assert from "node:assert/strict";
import {parseGuestFragment,consumeGuestFragment,inviteLink} from "./launch.mjs";
const token="a".repeat(43),origin="https://invitation.example";
test("guest token travels only in fragment; invitation same origin",()=>{
 const link=inviteLink({url:"/wedding/fictitious",origin,token});
 const u=new URL(link);assert.equal(u.search,"");assert.equal(parseGuestFragment(u.hash),token);
 assert.throws(()=>inviteLink({url:"https://other.example/w",origin,token}));
 assert.throws(()=>parseGuestFragment("#mi=short"));
});
test("fragment is removed before network; no persisted token",()=>{
 let replaced;const location={hash:"#mi="+token,pathname:"/wedding/fictitious",search:""};
 const history={replaceState:(state,title,url)=>replaced={state,url}};
 assert.equal(consumeGuestFragment({location,history}),token);assert.deepEqual(replaced,{state:null,url:"/wedding/fictitious"});
 location.hash="#mi=bad";assert.throws(()=>consumeGuestFragment({location,history}));assert.equal(replaced.url,"/wedding/fictitious");
});
