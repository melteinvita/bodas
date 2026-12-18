// Loaded only on the verified Mediterranean art preview origin, never in the approved files.
(() => {
  "use strict";
  const allowedOrigin = document.currentScript.dataset.parentOrigin;
  let latest = null;
  const originalRender = render;
  const originalStart = startDate;
  const q = s => document.querySelector(s);
  function put(selector, value, optional = false) {
    document.querySelectorAll(selector).forEach(node => {
      if (value) { node.textContent = value; node.hidden = false; node.style.whiteSpace = "pre-line"; }
      else if (optional) { node.textContent = ""; node.hidden = true; }
    });
  }
  function block(parent, title, values) {
    if (!values.some(Boolean)) return;
    const heading = document.createElement("h3");
    heading.textContent = title;
    parent.append(heading);
    for (const value of values.filter(Boolean)) {
      const item = document.createElement("p");
      item.textContent = value;
      item.style.whiteSpace = "pre-line";
      parent.append(item);
    }
  }
  function personalize() {
    if (!latest) return;
    const {copy, places, agenda, initials} = latest;
    const lang = cfg.language;
    const labels = ({es: ["Ceremonia","Celebraci\u00f3n","Vestimenta","Transporte","Alojamiento","Informaci\u00f3n","Contacto"],
      en: ["Ceremony","Reception","Dress code","Transport","Accommodation","Information","Contact"],
      va: ["Cerim\u00f2nia","Celebraci\u00f3","Vestimenta","Transport","Allotjament","Informaci\u00f3","Contacte"]})[lang];
    const story = ".story-copy, .keepsake-paper, .promise-story-copy";
    const inside = child => story.split(", ").map(s => s + " " + child).join(", ");
    put(".hero-copy > p", copy.greeting, true);
    put(inside("h2"), copy.story_title);
    put(inside("p:first-of-type"), copy.story, true);
    put(inside("p:last-of-type em"), copy.story_end);
    for (const [selector, key] of Object.entries({
      "[data-t=openingNote]": "opening_note", "[data-t=dayTitle]": "day_title",
      "[data-t=rsvpTitle]": "rsvp_title", "[data-t=rsvpText]": "rsvp_text",
      "[data-t=giftTitle]": "gift_title", "[data-t=closing]": "closing"
    })) put(selector, copy[key]);
    put("[data-t=giftText]", copy.gifts, true);
    if (initials && cfg.mode === "promise") {
      const letters = Array.from(initials.replace(/[\s&]/g,""));
      if (letters.length === 2) {
        put(".initial-one", letters[0]);
        put(".initial-two", letters[1]);
      }
    }
    const venue = q(".venue");
    let info = q("#editor-private-details");
    if (info) info.remove();
    // Keep venue artwork, replace sample place information and use only authored text.
    venue.querySelectorAll("h3,p").forEach(n => n.remove());
    const location = document.createElement("div");
    location.id = "editor-private-places";
    venue.querySelector("#editor-private-places")?.remove();
    [places.ceremony, places.celebration].forEach((p,i) => block(location, labels[i],
      [p.name,p.address,p.time,p.details,p.map]));
    venue.append(location);
    const timeline = q("#timeline");
    const icons = Array.from(timeline.querySelectorAll(".event-art img"), n => n.cloneNode(true));
    timeline.replaceChildren();
    agenda.forEach((entry, i) => {
      const event = document.createElement("div");
      event.className = "event arrived";
      const art = document.createElement("div");
      art.className = "event-art";
      if (icons.length) art.append(icons[i % icons.length]);
      const text = document.createElement("div");
      text.className = "event-copy";
      const time = document.createElement("time");
      time.textContent = entry.time;
      const label = document.createElement("span");
      label.textContent = entry.label;
      text.append(time, label); event.append(art,text); timeline.append(event);
    });
    q(".timeline-title").hidden = !agenda.length;
    info = document.createElement("div"); info.id = "editor-private-details"; info.className = "wrap";
    ["dress_code","transport","lodging","useful_info","contact"].forEach((key,i) => block(info, labels[i+2], [copy[key]]));
    if (info.childNodes.length) q("#day").after(info);
    q("#lang").disabled = true;
    document.title = cfg.name1 + " & " + cfg.name2 + " | MELTEINVITA";
    q("#scene").setAttribute("aria-label", cfg.name1 + " & " + cfg.name2);
  }
  startDate = () => latest ? new Date(latest.instant) : originalStart();
  render = () => { originalRender(); personalize(); };
  // Preview is read-only. Prevent all guest-side writes, file upload and calendar download.
  document.addEventListener("submit", e => { e.preventDefault(); e.stopImmediatePropagation(); }, true);
  document.addEventListener("click", e => {
    if (e.target.closest("#calendar,#photoUpload,#downloadPhotos,#projectionBtn")) {
      e.preventDefault(); e.stopImmediatePropagation();
    }
  }, true);
  window.addEventListener("message", e => {
    if (e.source !== window.parent || e.origin !== allowedOrigin) return;
    if (e.data?.type !== "melte-native-draft-v1") return;
    const d = e.data;
    const validMode = ["roots","keepsake","promise"].includes(d.config?.mode);
    if (!validMode || !Number.isFinite(d.instant) || !Array.isArray(d.config.photos) ||
        d.config.mode !== document.body.dataset.composition ||
        !d.config.photos.every(p => /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.src))) return;
    try {
      latest = d;
      cfg = {...cfg, ...d.config};
      render();
      window.parent.postMessage({type: "melte-native-rendered-v1"}, allowedOrigin);
    } catch { window.parent.postMessage({type: "melte-native-error-v1"}, allowedOrigin); }
  });
  // This child never accepts the older demo message channel.
  window.addEventListener("message", e => {
    if (e.data?.type === "olive-preview") e.stopImmediatePropagation();
  }, true);
  window.parent.postMessage({type: "melte-native-ready-v1"}, allowedOrigin);
})();
