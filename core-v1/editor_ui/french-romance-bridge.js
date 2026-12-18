// Reuses the approved French Romance editorials in the isolated private frame.
(() => {
  "use strict";
  const allowedOrigin = document.currentScript.dataset.parentOrigin;
  const mode = new URLSearchParams(location.search).get("composition");
  const min = new Map([["galerie",2],["souvenir",1],["promesses",0]]).get(mode);
  const el = id => document.getElementById(id);
  const put = (id, value) => {
    const node = el(id);
    if (!node) return;
    node.textContent = value;
    node.style.whiteSpace = "pre-line";
  };
  function render(draft) {
    const {config, copy, places, agenda, instant, timezone} = draft;
    const language = config.language === "va" ? "val" : config.language;
    const main = places.ceremony.name ? places.ceremony : places.celebration;
    const initial = window.InviteApp.getData();
    const settings = Object.fromEntries(config.photos.map((p,i) =>
      [i ? "gallery-"+(i-1) : "hero", {x:p.x,y:p.y,fit:"contain"}]));
    const [heroPhoto = "", ...galleryPhotos] = config.photos.map(p => p.src);
    const data = {
      ...initial, n1:config.name1, n2:config.name2, date:config.date, time:config.time,
      frenchComposition:mode, frenchDedication:copy.opening_note,
      message:copy.greeting, storyTitle:copy.story_title, storyText:copy.story,
      dressCode:copy.dress_code, transportInfo:[copy.transport,copy.lodging,copy.useful_info,copy.contact].filter(Boolean).join("\n"),
      giftMessage:copy.gifts, rsvpDeadline:copy.rsvp_text, iban:"",
      venue:main.name, address:main.address, map:main.map,
      events:agenda.map(({time,label})=>({time,title:label,place:"",icon:"default"})),
      heroPhoto, galleryPhotos, frenchPhotoSlots:settings,
      sections:{...initial.sections,itinerary:!!agenda.length,gallery:mode==="galerie",rsvp:true},
    };
    const prepare = window.FrenchAdaptive.prepare;
    const madridDate = window.WeddingDates.madridDate;
    // Keep the native demo RSVP isolated, but use the native personalized art branch.
    window.FrenchAdaptive.prepare = item => prepare(item, false);
    window.WeddingDates.madridDate = (date,time) =>
      date === config.date && time === config.time ? new Date(instant) : madridDate(date,time);
    try {
      window.Idiomas.setLanguage(language);
      window.InviteApp.render(data);
    } finally {
      window.FrenchAdaptive.prepare = prepare;
      window.WeddingDates.madridDate = madridDate;
    }
    for (const [section,key] of [["sec-itinerary","day_title"],["sec-rsvp","rsvp_title"],["sec-gifts","gift_title"]]) {
      const title = el(section)?.querySelector("h2");
      if (title && copy[key]) title.textContent = copy[key];
    }
    if (copy.story_end) {
      const note = el("fr-story-bridge");
      if (note) note.textContent = copy.story_end;
    }
    if (copy.closing) put("fr-sign-label",copy.closing);
    const location = el("sec-location");
    location.querySelector("[data-editor-places]")?.remove();
    const details = document.createElement("div");
    details.dataset.editorPlaces = "";
    const labels = ({es:["Ceremonia","Celebración"], en:["Ceremony","Reception"], val:["Cerimònia","Celebració"]})[language];
    [places.ceremony,places.celebration].forEach((p,i) => {
      const lines = [p.name,p.address,p.time,p.details,p.map].filter(Boolean);
      if (!lines.length) return;
      const item = document.createElement("p");
      item.style.whiteSpace = "pre-line";
      item.textContent = labels[i] + "\n" + lines.join("\n");
      details.append(item);
    });
    location.append(details);
    const cal = el("calendar-btn");
    const calendar = new URL(cal.href);
    calendar.searchParams.set("ctz",timezone);
    cal.href = calendar.href;
    const letters = Array.from(draft.initials.replace(/[\s&]/g,""));
    if (letters.length === 2) {
      put("seal-initials",letters.join("&"));
      put("fr-monogram",letters.join("&"));
    }
  }
  document.addEventListener("submit", e => {
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
  document.addEventListener("click", e => {
    if (e.target.closest("#calendar-btn,#map-btn,#share-wa-btn,#copy-iban-btn,[download],input[type=file],#lang-switcher button,[id^=mc-] button")) {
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
        (mode !== "galerie" && photos.length !== min) ||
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
