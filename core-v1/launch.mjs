// Universal invitation entrypoint. The host chooses the approved composition and guest-tools slot.
// Bearer credential is accepted only from a fragment, removed before any network call.
import {mountFamily} from "./family.mjs";
import {mountMediterranean} from "./pilot.mjs";
import {mountGuestTools} from "./guest-tools.mjs";
import {coreClient} from "./client.mjs";
export function parseGuestFragment(hash){
 const m=/^#mi=([A-Za-z0-9_-]{43})$/.exec(hash);
 if(!m)throw Error("Invalid invitation credential");
 return m[1];
}
export function consumeGuestFragment({location=window.location,history=window.history}={}){
 const hash=location.hash;
 if(!hash.startsWith("#mi="))throw Error("Invitation credential missing");
 history.replaceState(null,"",location.pathname+location.search);
 return parseGuestFragment(hash);
}
export function inviteLink({url,token,origin}){
 if(!/^[A-Za-z0-9_-]{43}$/.test(token))throw Error("Invalid invitation credential");
 const target=new URL(url,origin);
 if(target.origin!==origin||target.protocol!=="https:"||target.username||target.password||target.searchParams.has("token"))throw Error("Invalid invitation URL");
 target.hash="mi="+token;
 return target.href;
}
export async function mountInvitation({wedding,composition,guestToolsHost,token,endpoint="/v1/weddings"}){
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(wedding)||typeof composition!=="string")throw Error("Invalid invitation");
 if(!endpoint.startsWith("/")||endpoint.startsWith("//"))throw Error("Same-origin API required");
 const session={wedding,composition,token:token??consumeGuestFragment(),endpoint};
 if(!/^[A-Za-z0-9_-]{43}$/.test(session.token))throw Error("Invalid invitation credential");
 // Load and validate composition before mutating approved controls.
 const data=await coreClient(session).load();
 if(!data.invitation)throw Error("Guest credentials required");
 const artistic=composition.startsWith("mediterranean-organic.")?await mountMediterranean(session):await mountFamily(session);
 const tools=guestToolsHost?await mountGuestTools({session,host:guestToolsHost}):null;
 return Object.freeze({composition,data,artistic,tools});
}
