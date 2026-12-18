// Reuses the approved Blooming Garden scenes and their native framing.
(() => {
  "use strict";
  const allowedOrigin = document.currentScript.dataset.parentOrigin;
  const mode = location.pathname.split("/").pop().replace(".html","");
  const photoCount = {bloom:2,petal:1,vow:0}[mode];
  const q = s => document.querySelector(s);
  function put(selector, value) {
    for (const el of document.querySelectorAll(selector)) {
      el.dataset.editorCopy = "";
      el.textContent = value;
      el.style.whiteSpace = "pre-line";
    }
  }
  async function render(draft) {
    const {config,copy,places,agenda,instant,timezone} = draft;
    const language = config.language === "va" ? "val" : config.language;
    const control = q("#bg-language");
    control.value = language;
    control.dispatchEvent(new Event("change"));
    control.disabled = true;
    const names = config.name1 + " & " + config.name2;
    const letter = q(".letter-text h2");
    const amp = letter.querySelector("span");
    letter.dataset.editorCopy = "";
    letter.replaceChildren(document.createTextNode(config.name1),amp,document.createTextNode(config.name2));
    put("#names .bg-person:first-child",config.name1);
    put("#names .bg-person:last-child",config.name2);
    put(".bg-farewell-names",names);
    const initials = Array.from(draft.initials.replace(/[\s&]/g,""));
    const [first, second] = initials.length === 2 ? initials :
      [Array.from(config.name1)[0],Array.from(config.name2)[0]];
    put(".bg-monogram > i:first-child",first);
    put(".bg-monogram > i:nth-child(2)",second);
    document.title = names + " · Blooming Garden";
    const date = new Intl.DateTimeFormat({es:"es-ES",en:"en-GB",val:"ca-ES"}[language],
      {dateStyle:"full",timeZone:timezone}).format(instant);
    put(".letter-text p,.bg-date,.bg-date-line,.bg-farewell-date",date);
    for (const [selector,key] of Object.entries({
      ".bg-hero .bg-kicker":"greeting",".letter-text small":"opening_note",
      ".bg-story-copy h3":"story_title",".bg-story-copy h3 + p":"story",".bg-signature":"story_end",
      ".bg-day-copy h3":"day_title","#bg-rsvp h3[role=heading]":"rsvp_title",
      "#bg-rsvp h3[role=heading] + p":"rsvp_text",".bg-farewell-copy":"closing",
    })) if (copy[key]) put(selector,copy[key]);
    const labels = ({es:["Ceremonia","Celebración"], en:["Ceremony","Reception"],
      val:["Cerimònia","Celebració"]})[language];
    const location = [places.ceremony,places.celebration].map((p,i) => {
      const values = [p.name,p.address,p.time,p.details,p.map].filter(Boolean);
      return values.length ? labels[i]+"\n"+values.join("\n") : "";
    }).filter(Boolean).join("\n\n");
    put(".bg-day-copy .bg-note",location);
    const fields = [...document.querySelectorAll(".bg-detail-lines > details")];
    [copy.dress_code,[copy.transport,copy.lodging,copy.useful_info,copy.contact].filter(Boolean).join("\n"),copy.gifts]
      .forEach((value,i) => {
        if (!fields[i]) return;
        fields[i].hidden = !value;
        const text = fields[i].querySelector("p");
        text.dataset.editorCopy = "";
        text.textContent = value;
        text.style.whiteSpace = "pre-line";
      });
    if (copy.gift_title) put(".bg-detail-lines > details:nth-child(3) summary",copy.gift_title);
    const schedule = q(".bg-schedule");
    schedule.replaceChildren(...agenda.map(({time,label}) => {
      const item = document.createElement("div");
      const timeElement = document.createElement("strong");
      timeElement.textContent = time;
      const title = document.createElement("span");
      title.dataset.editorCopy = "";
      title.textContent = label;
      item.append(timeElement,title);
      return item;
    }));
    schedule.hidden = !agenda.length;
    window.melteGardenInstant = instant;
    q(".bg-countdown").hidden = false;
    document.dispatchEvent(new Event("melte-private-date"));
    Object.assign(window.MelCoreConfig,{n1:config.name1,n2:config.name2,date:config.date,time:config.time});
    await Promise.all(config.photos.map((p,i) => window.BloomingGardenPhotos.apply(i,{
      src:p.src,alt:names,x:p.x,y:p.y,
    })));
  }
  document.addEventListener("submit", e => {
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
  document.addEventListener("click", e => {
    if (e.target.closest("#bg-calendar,.bg-core-clear,[download],input[type=file],[id^=mc-] button")) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);
  let renders = Promise.resolve();
  window.addEventListener("message", e => {
    if (e.source !== window.parent || e.origin !== allowedOrigin) return;
    const d = e.data;
    const photos = d?.config?.photos;
    if (d?.type !== "melte-native-draft-v1" || d.config?.mode !== mode ||
        !Number.isFinite(d.instant) || !Array.isArray(photos) || photos.length !== photoCount ||
        !photos.every(p => /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.src))) return;
    renders = renders.then(() => render(d)).then(
      () => window.parent.postMessage({type:"melte-native-rendered-v1"}, allowedOrigin),
      () => window.parent.postMessage({type:"melte-native-error-v1"}, allowedOrigin),
    );
  });
  window.parent.postMessage({type:"melte-native-ready-v1"}, allowedOrigin);
})();
