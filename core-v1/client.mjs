// Shared development contract. Keep bearer token in memory, never URL/localStorage.
export function coreClient({wedding, token, endpoint="/v1/weddings", composition}) {
  const request = async (action="", payload, file) => {
    const headers={Authorization:"Bearer "+token};
    let opts={headers,cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer"};
    if(payload!==undefined||file){opts.method="POST";headers["Content-Type"]=file?file.type:"application/json";opts.body=file||JSON.stringify(payload);}
    const res=await fetch(endpoint+"/"+encodeURIComponent(wedding)+(action?"/"+action:""),opts);
    if(!res.ok)throw new Error("CORE "+res.status);
    return res;
  };
  return Object.freeze({
    async load(){const data=await(await request()).json();if(data.composition!==composition)throw new Error("Composition mismatch");return data;},
    async rsvp(people){return(await request("rsvp",{people})).json()},
    async song(title,artist){return(await request("song",{title,artist})).json()},
    async message(body){return(await request("memory",{kind:"message",body})).json()},
    async capsule(body,unlock){return(await request("memory",{kind:"capsule",body,unlock})).json()},
    async photo(file){return(await request("photo",undefined,file)).json()},
    async gallery(){return(await request("gallery")).json()},
    async image(id){return(await request("photo/"+encodeURIComponent(id))).blob()},
    async calendar(){return(await request("calendar")).blob()}
  });
}
