// Black Tie private preview. The approved artwork and scripts remain in their Git backup.
(() => {
  "use strict";
  const allowedOrigin = document.currentScript.dataset.parentOrigin;
  const q = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const mode = q("#editorial-extra") ? "editorial" : q("#moment-extras") ? "private-moment" : "signature";
  function put(selector, value) {
    for (const node of all(selector)) {
      node.textContent = value;
      node.style.whiteSpace = "pre-line";
    }
  }
  function showPhoto(img, photo, names) {
    img.src = photo.src;
    img.alt = names;
    if (mode === "editorial") {
      img.style.setProperty("--photo-x", photo.x + "%");
      img.style.setProperty("--photo-y", photo.y + "%");
      img.style.setProperty("--photo-filter", "none");
    } else {
      const button = img.closest("button");
      button.dataset.framed = "true";
      const scale = Math.min(1, photo.width / 164, photo.height / 168);
      img.style.setProperty("--moment-frame-width", 164 * scale + "px");
      img.style.setProperty("--moment-frame-height", 168 * scale + "px");
      img.style.setProperty("--moment-x", photo.x + "%");
      img.style.setProperty("--moment-y", photo.y + "%");
      img.style.setProperty("--moment-filter", "none");
    }
  }
  function renderPhotos(photos, names, language) {
    if (mode === "signature") return;
    const editorial = mode === "editorial";
    const primary = editorial ? all('[data-couple-photo="hero"],[data-couple-photo="portrait"]') : all("[data-moment-photo]");
    const extras = q(editorial ? "#editorial-extra" : "#moment-extras");
    const extraLabel = {es:"Ampliar fotografía", en:"Enlarge photograph", val:"Ampliar fotografia"}[language];
    primary.forEach((img, i) => showPhoto(img, photos[i], names));
    extras.replaceChildren();
    photos.slice(primary.length).forEach((photo, i) => {
      const button = document.createElement("button");
      button.className = editorial ? "print-photo" : "moment-print";
      button.type = "button";
      button.setAttribute("aria-label", extraLabel + " " + (i + primary.length + 1));
      const img = document.createElement("img");
      img.loading = "lazy";
      button.append(img);
      showPhoto(img, photo, names);
      button.addEventListener("click", () => {
        q("#large-photo").src = img.src;
        q("#large-photo").alt = names;
        q("#large-caption").textContent = names;
        q("#photo-dialog").showModal();
      });
      extras.append(button);
    });
    extras.hidden = !extras.childElementCount;
    if (editorial) put("[data-t=photoHint]", extraLabel);
    else {
      q("[data-moment-photo]").closest("button").hidden = false;
      q("#moment-memory").hidden = false;
      q("#moment-photo-hint").hidden = false;
    }
  }
  const translations = {
    es: ["Ceremonia", "Celebración", "Alojamiento", "Información", "Contacto"],
    en: ["Ceremony", "Reception", "Accommodation", "Information", "Contact"],
    val: ["Cerimònia", "Celebració", "Allotjament", "Informació", "Contacte"],
  };
  function renderDetails(places, copy, language) {
    const labels = translations[language];
    const location = q("[data-t=demoVenue]");
    location.replaceChildren();
    const lines = [
      ...[places.ceremony, places.celebration].map((p, i) =>
        [labels[i], [p.name, p.address, p.time, p.details, p.map].filter(Boolean).join(" · ")]),
      ...["lodging","useful_info","contact"].map((key, i) => [labels[i + 2], copy[key]]),
    ];
    lines.forEach(([label, value]) => {
      if (!value) return;
      const line = document.createElement("span");
      line.style.display = "block";
      line.textContent = label + " · " + value;
      location.append(line);
    });
  }
  function renderDraft(d) {
    const {config, copy, places, agenda, instant, timezone} = d;
    const language = config.language === "va" ? "val" : config.language;
    const names = config.name1 + " & " + config.name2;
    const letters = Array.from(d.initials.replace(/[\s&]/g, ""));
    const initials = letters.length === 2 ? letters : [config.name1, config.name2].map(n => Array.from(n)[0]);
    const mainPlace = places.ceremony.name ? places.ceremony : places.celebration;
    // The native renderer inserts agenda labels through textContent.
    Object.assign(wedding, {
      n1: config.name1, n2: config.name2, date: new Date(instant).toISOString(),
      venue: mainPlace.name, city: mainPlace.address,
      events: agenda.map(({time,label}) => [time,label,"",label,"",label,""]),
    });
    const langControl = q("#lang");
    langControl.value = language;
    langControl.dispatchEvent(new Event("change"));
    langControl.disabled = true;
    put("#n1", config.name1);
    put("#n2", config.name2);
    put("[data-couple],[data-couple-caption]", names);
    put("[data-venue]", wedding.venue);
    put("[data-city]", wedding.city);
    put("[data-monogram]", initials.join("&"));
    all("[data-signature]").forEach(node => {
      const glyphs = node.querySelectorAll("svg text");
      if (glyphs.length >= 2) initials.forEach((letter, i) => { glyphs[i].textContent = letter; });
    });
    document.title = names + " | MELTEINVITA";
    put("#date", new Intl.DateTimeFormat({es:"es-ES",en:"en-GB",val:"ca-ES"}[language],
      {dateStyle:"full", timeZone:timezone}).format(instant));
    for (const [selector, value] of Object.entries({
      "[data-t=welcome]":copy.greeting,
      "[data-t=momentDedication],[data-t=promiseInvitation],[data-t=intro]":copy.opening_note,
      "[data-t=storyTitle]":copy.story_title, "[data-t=storyText]":copy.story,
      "[data-t=portraitCopy]":copy.story_end, "#program [data-t=program]":copy.day_title,
      "#rsvp [data-t=confirm]":copy.rsvp_title, "#rsvp [data-t=deadline]":copy.rsvp_text,
      "[data-t=gift]":copy.gift_title, "[data-t=giftText]":copy.gifts,
      "[data-t=thanksText]":copy.closing, "[data-t=dressText]":copy.dress_code,
      "[data-t=transportText]":copy.transport,
    })) {
      if (value) put(selector, value);
    }
    renderDetails(places, copy, language);
    renderPhotos(config.photos, names, language);
    q("#program").hidden = !agenda.length;
  }
  document.addEventListener("submit", e => {
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
  document.addEventListener("click", e => {
    if (e.target.closest("#calendar, input[type=file], a[download], #mel-core-demo button, #mc-day button")) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);
  // RSVP controls stay visible for layout inspection. The capture handler prevents submission.
  all("input[type=file]").forEach(input => { input.disabled = true; });
  window.addEventListener("message", e => {
    if (e.source !== window.parent || e.origin !== allowedOrigin) return;
    const d = e.data;
    const photos = d?.config?.photos;
    const min = mode === "editorial" ? 2 : mode === "private-moment" ? 1 : 0;
    if (d?.type !== "melte-native-draft-v1" || d.config?.mode !== mode ||
        !Number.isFinite(d.instant) || !Array.isArray(photos) || photos.length < min ||
        (mode === "signature" && photos.length) ||
        !photos.every(p => /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.src) &&
          [p.width,p.height,p.x,p.y].every(Number.isFinite))) return;
    try {
      renderDraft(d);
      window.parent.postMessage({type:"melte-native-rendered-v1"}, allowedOrigin);
    } catch {
      window.parent.postMessage({type:"melte-native-error-v1"}, allowedOrigin);
    }
  });
  window.parent.postMessage({type:"melte-native-ready-v1"}, allowedOrigin);
})();
