// Reuses the approved Noire wedding and photo renderers in the private preview.
(() => {
  "use strict";
  const allowedOrigin = document.currentScript.dataset.parentOrigin;
  const mode = document.documentElement.dataset.demoEdition;
  const min = new Map([["photographic",2],["intimate",1],["typographic",0]]).get(mode);
  const q = s => document.querySelector(s);
  function put(selector, value) {
    document.querySelectorAll(selector).forEach(el => {
      el.textContent = value;
      el.style.whiteSpace = "pre-line";
    });
  }
  function render(draft) {
    const {config,copy,places,agenda,instant,timezone} = draft;
    const main = places.ceremony.name ? places.ceremony : places.celebration;
    lang = ({es:0,en:1,va:2})[config.language];
    const duration = end - start;
    start = new Date(instant);
    end = new Date(instant+duration);
    Object.assign(wedding,{first:config.name1,second:config.name2,start:start.toISOString(),end:end.toISOString()});
    const locationLabels = [
      ["Ceremonia","Celebración"],["Ceremony","Reception"],["Cerimònia","Celebració"],
    ][lang];
    const placeCopy = [places.ceremony,places.celebration].map((p,i) => {
      const values = [p.name,p.address,p.time,p.details,p.map].filter(Boolean);
      return values.length ? locationLabels[i] + "\n" + values.join("\n") : "";
    }).filter(Boolean).join("\n\n");
    const texts = {
      openingNote:copy.opening_note, marry:copy.greeting, storyTitle:copy.story_title, storyText:copy.story,
      invited:copy.story_end, scheduleTitle:copy.day_title, scheduleText:"",
      venue:main.name, venueText:placeCopy,
      transportText:[copy.transport,copy.lodging,copy.useful_info,copy.contact].filter(Boolean).join("\n"),
      dressText:copy.dress_code, gifts:copy.gift_title, giftsText:copy.gifts,
      rsvpText:copy.rsvp_text, closingNote:copy.closing,
    };
    for (const [key,value] of Object.entries(texts)) {
      textOverrides[key] = [value,value,value];
    }
    renderWedding();
    updateText();
    tick();
    for (const key of Object.keys(texts)) {
      document.querySelectorAll('[data-t="'+key+'"]').forEach(el => { el.style.whiteSpace = "pre-line"; });
    }
    put("#rsvp h2",copy.rsvp_title || "R.S.V.P.");
    put("#longdate",new Intl.DateTimeFormat(locales[lang],{
      dateStyle:"full",timeStyle:"short",timeZone:timezone,
    }).format(start));
    const [year,month,day] = config.date.split("-");
    put("[data-date]",[day,month,year].join("."));
    put("[data-day]",day);
    put("[data-monthnum]",month);
    const letters = Array.from(draft.initials.replace(/[\s&]/g,""));
    if (letters.length===2) put("[data-initials]",letters.join("&"));
    const timeline = q(".timeline");
    timeline.replaceChildren(...agenda.map(({time,label}) => {
      const event = document.createElement("article");
      event.className = "event";
      const clock = document.createElement("time");
      clock.textContent = time;
      const body = document.createElement("div");
      const heading = document.createElement("h3");
      heading.textContent = label;
      body.append(heading); event.append(clock,body);
      return event;
    }));
    timeline.hidden = !agenda.length;
    const photos = config.photos.map(p => ({...p,desktop:[p.x,p.y],mobile:[p.x,p.y]}));
    const [cover,portrait,...additional] = photos;
    const selected = window.MelteinvitaPhotoAdapter.apply({
      mode,slots:{"couple.cover":cover,"couple.story":portrait},additional,
    });
    if (selected !== mode) throw Error("Insufficient supported photos for this composition");
    window.NoireCoreBridge.render({n1:config.name1,n2:config.name2,date:config.date,time:config.time});
  }
  document.addEventListener("submit", e => {
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
  document.addEventListener("click", e => {
    if (e.target.closest("#calendar,#next,[data-lang],input[type=file],[download],[id^=mc-] button")) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);
  window.addEventListener("message", e => {
    if (e.source !== window.parent || e.origin !== allowedOrigin) return;
    const d = e.data;
    const photos = d?.config?.photos;
    if (min === undefined || d?.type !== "melte-native-draft-v1" || d.config?.mode !== mode ||
        !Number.isFinite(d.instant) || !Array.isArray(photos) || photos.length < min ||
        (mode === "typographic" && photos.length) ||
        !photos.every(p => /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.src))) return;
    try {
      render(d);
      window.parent.postMessage({type:"melte-native-rendered-v1"}, allowedOrigin);
    } catch {
      window.parent.postMessage({type:"melte-native-error-v1"}, allowedOrigin);
    }
  });
  window.parent.postMessage({type:"melte-native-ready-v1"}, allowedOrigin);
})();
