// Adapts the approved Foto Cotidiana scenes inside the private preview.
(() => {
  "use strict";
  const allowedOrigin = document.currentScript.dataset.parentOrigin;
  const q = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const mode = document.body.classList.contains("essence") ? "essence" :
    document.body.classList.contains("moment") ? "moment" : "story";
  const slots = {story:[2,8], moment:[1,4], essence:[0,0]}[mode];
  const locales = {es:"es-ES", en:"en-GB", va:"ca-ES-valencia"};
  const labels = {
    es:["Ceremonia","Celebración","Para","Lugar"],
    en:["Ceremony","Reception","For","Venue"],
    va:["Cerimònia","Celebració","Per a","Lloc"],
  };
  function put(selector, value) {
    for (const node of all(selector)) {
      node.dataset.editorCopy = "";
      if (node.textContent !== value) node.textContent = value;
      node.style.whiteSpace = "pre-line";
    }
  }
  function frame(img, photo, names, fit) {
    img.src = photo.src;
    img.alt = names;
    img.style.objectFit = fit;
    img.style.objectPosition = photo.x + "% " + photo.y + "%";
  }
  function renderPhotos(photos, names) {
    if (!photos.length) return;
    const cover = photos[0];
    const fit = mode === "moment" ? "contain" : "cover";
    all("img.hero-photo,img[data-photo]").forEach(img => frame(img, cover, names, fit));
    if (mode === "moment") {
      const print = q(".moment-print");
      const side = Math.min(cover.width, cover.height);
      print.classList.toggle("moment-miniature", side < 160);
      print.classList.toggle("moment-pocket-print", side < 80);
    } else {
      frame(q(".story-print img"), photos[1], names, "cover");
    }
    q("#foto-extra-preview")?.remove();
    const extra = photos.slice(slots[0]);
    if (!extra.length) return;
    const gallery = document.createElement("div");
    gallery.id = "foto-extra-preview";
    gallery.className = "foto-extra-preview";
    extra.forEach(photo => {
      const figure = document.createElement("figure");
      const img = document.createElement("img");
      img.loading = "lazy";
      frame(img, photo, names, "cover");
      figure.append(img);
      gallery.append(figure);
    });
    q("#sec-story").append(gallery);
  }
  function renderDate(d, locale, names) {
    const [year, month, day] = d.config.date.split("-");
    const date = new Date(d.config.date + "T12:00:00Z");
    const format = (options, value = date) =>
      new Intl.DateTimeFormat(locale, {...options,timeZone:"UTC"}).format(value);
    FOTO_WEDDING_START = new Date(d.instant).toISOString();
    tick();
    const stamp = format({day:"numeric",month:"short",year:"numeric"});
    put("#weddingDate,.keepsake-type > span,.hero-title p:first-child,.cover-date,.hero-head span:nth-child(2)", stamp);
    put("#fecha .folio span:last-child", format({weekday:"long",month:"long"}));
    all(".date-graphic span").forEach((el,i) => { el.textContent = [day,month,year][i]; });
    q(".date-graphic").setAttribute("aria-label", format({dateStyle:"full"}));
    const offset = (date.getUTCDay()+6)%7;
    all(".week-days > div").forEach((el,i) => {
      const dateInWeek = new Date(date);
      dateInWeek.setUTCDate(date.getUTCDate()+i-offset);
      el.querySelector("b").textContent = String(dateInWeek.getUTCDate());
      el.classList.toggle("selected", i === offset);
    });
    q(".date-week").setAttribute("aria-label", format({dateStyle:"full"}));
    put(".programme > .folio span:last-child,.contact-edge span:first-child,.print-mark > span",
      [day,month,year.slice(-2)].join("."));
    const calendar = new URL(q("#calendar-btn").href);
    calendar.searchParams.set("dates", new Date(d.instant).toISOString().replace(/[-:]|\.\d{3}/g,""));
    calendar.searchParams.set("ctz",d.timezone);
    calendar.searchParams.set("text",names);
    q("#calendar-btn").href = calendar.href;
  }
  function renderNames(d, languageLabels) {
    const {name1, name2} = d.config;
    const names = name1 + " & " + name2;
    put("#firstName",name1);
    put("#secondName","& "+name2);
    const heading = q(".hero-title h1");
    const spans = heading.querySelectorAll(".cover-name");
    if (spans.length) {
      spans[0].textContent = name1 + (mode === "moment" ? " &" : "");
      spans[1].textContent = name2;
    } else {
      heading.dataset.editorCopy = "";
      heading.replaceChildren(document.createTextNode(name1+" &"),document.createElement("br"),document.createTextNode(name2));
    }
    const letters = Array.from(d.initials.replace(/[\s&]/g,""));
    const [a,b] = letters.length === 2 ? letters : [Array.from(name1)[0],Array.from(name2)[0]];
    put(".seal-a",a);
    put(".seal-b",b);
    put(".hero-head span:first-child",a+" & "+b);
    put("#sec-story .folio span:last-child,#brindis .toast-index span:first-child,footer .signature,.keepsake-type strong",names);
    put("#asistencia .folio span:last-child",languageLabels[2]+" "+names);
    put(".story-letter cite",name1);
    document.title = names + " · Foto Cotidiana";
    return names;
  }
  function renderPlaces(places, languageLabels) {
    const main = places.ceremony.name ? places.ceremony : places.celebration;
    put("#fecha .date-caption p",[main.name,main.address].filter(Boolean).join("\n"));
    const place = q("#horarios .place");
    place.replaceChildren();
    [places.ceremony,places.celebration].forEach((p,i) => {
      const details = [p.name,p.address,p.time,p.details,p.map].filter(Boolean);
      if (!details.length) return;
      const title = document.createElement("strong");
      const text = document.createElement("p");
      title.textContent = languageLabels[i];
      text.dataset.editorCopy = "";
      text.textContent = details.join("\n");
      text.style.whiteSpace = "pre-line";
      place.append(title,text);
    });
    put("#horarios .demo","");
  }
  function renderAgenda(agenda) {
    const list = q(".programme ol");
    list.replaceChildren(...agenda.map(({time,label},i) => {
      const item = document.createElement("li");
      const index = document.createElement("span");
      index.className = "event-index";
      index.setAttribute("aria-hidden","true");
      index.textContent = String(i+1).padStart(2,"0");
      const clock = document.createElement("time");
      clock.textContent = time;
      const wrapper = document.createElement("div");
      const heading = document.createElement("h3");
      heading.dataset.editorCopy = "";
      heading.textContent = label;
      wrapper.append(heading);
      item.append(index,clock,wrapper);
      return item;
    }));
    put(".programme .daymark span:first-child",agenda[0]?.time ?? "");
    put(".programme .daymark span:last-child",agenda.at(-1)?.time ?? "");
    q(".programme").hidden = !agenda.length;
  }
  const texts = {
    ".hero .reveal-note":"greeting", "#mail .eyebrow":"opening_note", "#sec-story h2":"story_title",
    "#sec-story .story-copy":"story", "#sec-story .story-end":"story_end",
    ".programme h2":"day_title", "#asistencia h2":"rsvp_title", "#asistencia .intro-copy":"rsvp_text",
    "#sec-gifts h2":"gift_title", "#sec-gifts p":"gifts", ".keepsake-copy":"closing",
  };
  function render(d) {
    const lang = d.config.language;
    const target = lang === "va" ? locales.va : lang;
    all("[data-mel-lang]").find(el => el.dataset.melLang === target).dispatchEvent(new Event("click"));
    const names = renderNames(d, labels[lang]);
    renderDate(d, locales[lang], names);
    renderPlaces(d.places,labels[lang]);
    renderAgenda(d.agenda);
    for (const [selector,key] of Object.entries(texts)) if (d.copy[key]) put(selector,d.copy[key]);
    const sections = all("#detalles details");
    const sectionsCopy = [d.places.ceremony.details,d.copy.dress_code,
      [d.copy.transport,d.copy.lodging].filter(Boolean).join("\n"),d.copy.useful_info];
    sectionsCopy.forEach((value,i) => {
      const section = sections[i];
      section.hidden = !value;
      const text = section.querySelector("p");
      text.dataset.editorCopy = "";
      text.style.whiteSpace = "pre-line";
      text.textContent = value;
    });
    q("#detalles > [data-editor-contact]")?.remove();
    if (d.copy.contact) {
      const contact = document.createElement("p");
      contact.dataset.editorContact = "";
      contact.textContent = d.copy.contact;
      q("#detalles").append(contact);
    }
    renderPhotos(d.config.photos,names);
  }
  document.addEventListener("submit", e => {
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
  document.addEventListener("click", e => {
    if (e.target.closest("#calendar-btn,#save-keepsake,#mc-open-panel,#mc-guest button,#mc-day button,input[type=file]")) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);
  for (const demoControl of all("#mc-tools, nav.compositions")) {
    demoControl.hidden = true;
    demoControl.inert = true;
    demoControl.style.display = "none";
  }
  all("input[type=file],[data-mel-lang]").forEach(el => { el.disabled = true; });
  window.addEventListener("message", e => {
    if (e.source !== window.parent || e.origin !== allowedOrigin) return;
    const d = e.data;
    const photos = d?.config?.photos;
    if (d?.type !== "melte-native-draft-v1" || d.config?.mode !== mode ||
        !Number.isFinite(d.instant) || !Array.isArray(photos) ||
        photos.length < slots[0] || photos.length > slots[1] ||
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
