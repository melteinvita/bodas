// Reuses the approved After Midnight names, envelope, countdown and print layout.
(() => {
  "use strict";
  const allowedOrigin = document.currentScript.dataset.parentOrigin;
  const mode = location.pathname.split("/").pop().replace(".html","");
  const layout = {portrait:["photo",2,12], memory:["intimate",1,1], vow:["typographic",0,0]}[mode];
  const q = s => document.querySelector(s);
  function put(selector, value) {
    document.querySelectorAll(selector).forEach(el => {
      el.textContent = value;
      el.style.whiteSpace = "pre-line";
    });
  }
  function render(draft) {
    const {config,copy,places,agenda,instant} = draft;
    const main = places.ceremony.name ? places.ceremony : places.celebration;
    lang = config.language;
    eventTimestamp = () => instant;
    // The guest demo spaces out four sample events. Use the authored agenda.
    syncAgenda = () => {};
    $("name1").value = config.name1;
    $("name2").value = config.name2;
    $("weddingDate").value = config.date;
    $("weddingTime").value = config.time;
    const content = {
      vowSignature:copy.opening_note, quote:copy.greeting, story:copy.story, venue:main.name,
      transportD:[copy.transport,copy.lodging,copy.useful_info,copy.contact].filter(Boolean).join("\n"),
      giftsD:copy.gifts,
    };
    copyFields.forEach(input => { input.value = content[input.dataset.copy] || ""; });
    names();
    translate();
    for (const [key,value] of Object.entries(content)) if (value) put('[data-t="'+key+'"]',value);
    const copyMap = {
      night:copy.story_title, evening:copy.day_title,
      rsvp:copy.rsvp_title, rsvpD:copy.rsvp_text, dressD:copy.dress_code,
      gifts:copy.gift_title, endD:copy.closing,
    };
    for (const [key,value] of Object.entries(copyMap)) if (value) put('[data-t="'+key+'"]',value);
    const labels = ({es:["Ceremonia","Celebración"], en:["Ceremony","Reception"],
      va:["Cerimònia","Celebració"]})[lang];
    const locationCopy = [places.ceremony,places.celebration].map((p,i) => {
      const lines = [p.name,p.address,p.time,p.details,p.map].filter(Boolean);
      return lines.length ? labels[i]+"\n"+lines.join("\n") : "";
    }).filter(Boolean).join("\n\n");
    put("[data-t=venueNote]",locationCopy);
    if (copy.story_end) {
      q("[data-editor-story-end]")?.remove();
      const last = document.createElement("p");
      last.dataset.editorStoryEnd = "";
      last.textContent = copy.story_end;
      last.style.whiteSpace = "pre-line";
      q("[data-t=story]").after(last);
    } else q("[data-editor-story-end]")?.remove();
    const list = q(".agenda ol");
    list.replaceChildren(...agenda.map(({time,label}) => {
      const item = document.createElement("li");
      const timeElement = document.createElement("time");
      timeElement.textContent = time;
      const body = document.createElement("div");
      const title = document.createElement("h3");
      title.textContent = label;
      body.append(title); item.append(timeElement,body);
      return item;
    }));
    q(".agenda").hidden = !agenda.length;
    const letters = Array.from(draft.initials.replace(/[\s&]/g,""));
    if (letters.length===2) {
      put("#mono",letters.join(" & "));
      put("#seal",letters.join(" "));
      put("#vowA",letters[0]); put("#vowB",letters[1]);
    }
    const namesLabel = config.name1 + " & " + config.name2;
    photos = config.photos.map(p => ({
      ...makePhoto(p.src,namesLabel),ratio:p.width/p.height,low:Math.min(p.width,p.height)<400,
      crop:[p.x,p.y,p.x,p.y],
    }));
    $("mode").value = layout[0];
    apply();
    window.NightCoreBridge.render({n1:config.name1,n2:config.name2,date:config.date,time:config.time});
  }
  document.addEventListener("submit", e => {
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
  document.addEventListener("click", e => {
    if (e.target.closest("#calendar,#previewMessage,#next,#back,#edit,input[type=file],[download],[id^=mc-] button")) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);
  $("lang").disabled = $("introLang").disabled = true;
  window.addEventListener("message", e => {
    if (e.source !== window.parent || e.origin !== allowedOrigin) return;
    const d = e.data;
    const media = d?.config?.photos;
    if (!layout || d?.type !== "melte-native-draft-v1" || d.config?.mode !== mode ||
        !Number.isFinite(d.instant) || !Array.isArray(media) || media.length < layout[1] ||
        media.length > layout[2] ||
        !media.every(p => /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.src))) return;
    try {
      render(d);
      window.parent.postMessage({type:"melte-native-rendered-v1"}, allowedOrigin);
    } catch {
      window.parent.postMessage({type:"melte-native-error-v1"}, allowedOrigin);
    }
  });
  window.parent.postMessage({type:"melte-native-ready-v1"}, allowedOrigin);
})();
