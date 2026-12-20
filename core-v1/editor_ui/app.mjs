import {nativePreviewStatus, nativePreviewPayload} from "./native-preview.mjs";
import {compositionName, identityName, languages, modes, orderedNames, photoMode, review, visiblePhotos} from "./model.mjs";

const el = id => document.getElementById(id);
const form = el("draft-form");
const pages = ["collection", "couple", "day", "details", "review"];
const headings = {collection: "Elegid vuestra composición", couple: "Vuestra historia",
  day: "El día de la boda", details: "Detalles para los invitados", review: "Revisad el borrador"};
const translatable = {
  greeting: ["Bienvenida", 500], story: ["Vuestra historia", 4000],
  opening_note: ["Dedicatoria del sobre", 300], story_title: ["Título de vuestra historia", 120],
  story_end: ["Frase final de vuestra historia", 300], day_title: ["Título del día", 120],
  rsvp_title: ["Título de confirmación", 120], rsvp_text: ["Mensaje de confirmación", 500],
  gift_title: ["Título de regalos", 120], closing: ["Despedida", 300], dress_code: ["Código de vestimenta", 500],
  transport: ["Transporte", 1200], lodging: ["Alojamiento", 1200], useful_info: ["Información de interés", 2000],
  gifts: ["Regalos", 1200]
};
const selection = {step: "collection", translation: "", previewLanguage: ""};
const pictures = new Map();
const photoBlobs = new Map();
let nativeTimer, nativeSequence = 0;
const state = {draft: null, dirty: false, saving: false, busy: false, revision: 0};

function node(tag, content, className) {
  const element = document.createElement(tag);
  if (content !== undefined) element.textContent = content;
  if (className) element.className = className;
  return element;
}

function button(label, action, className = "quiet") {
  const control = node("button", label, className);
  control.type = "button";
  control.addEventListener("click", action);
  return control;
}

function field(title, value, update, options = {}) {
  const wrapper = node("label", title);
  const control = node(options.options ? "select" : options.long ? "textarea" : "input");
  if (options.options) {
    for (const [key, name] of options.options) {
      const item = node("option", name);
      item.value = key;
      control.append(item);
    }
  } else if (!options.long) control.type = options.type ?? "text";
  if (options.max) control.maxLength = options.max;
  for (const [key, item] of Object.entries(options.attributes ?? {})) control.setAttribute(key, item);
  control.value = value ?? "";
  control.addEventListener("input", () => update(control.value));
  wrapper.append(control);
  return wrapper;
}

function groups(label, ...children) {
  const fieldset = node("fieldset");
  fieldset.append(node("legend", label), ...children);
  return fieldset;
}

function row(...children) {
  const element = node("div", undefined, "row");
  element.append(...children);
  return element;
}

function status(message) { el("save-status").textContent = message; }

function changed() {
  state.dirty = true;
  status("Cambios sin guardar");
  renderPreview();
}

function bind(label, key, options) {
  return field(label, state.draft[key], value => {
    state.draft[key] = value;
    changed();
  }, options);
}

function showError(message) { el("form-error").textContent = message; }

async function request(action, payload, file) {
  const headers = {Authorization: "Bearer " + state.token};
  const options = {headers, credentials: "omit", cache: "no-store", referrerPolicy: "no-referrer"};
  if (payload !== undefined || file) {
    options.method = "POST";
    headers["Content-Type"] = file ? file.type : "application/json";
    options.body = file ?? JSON.stringify(payload);
  }
  const response = await fetch("/v1/weddings/" + encodeURIComponent(state.wedding) + "/" + action, options);
  if (!response.ok) throw Object.assign(new Error("Solicitud rechazada"), {status: response.status});
  return response;
}

function normalizeDraft(value) {
  return {...value, photos: value.photos ?? [], itinerary: value.itinerary ?? [],
    order: value.order ?? "12", translations: value.translations ?? {}};
}

function adopt(envelope) {
  if (envelope.version !== 1) throw new Error("Versión de borrador desconocida");
  state.draft = normalizeDraft(envelope.draft);
  state.revision = envelope.revision;
  state.library = envelope.library;
  state.publishedRevision = envelope.published_revision;
  state.dirty = false;
  el("live-notice").hidden = !envelope.live;
}

async function fetchPicture(id) {
  if (pictures.has(id)) return;
  const response = await request("editor-photo/" + encodeURIComponent(id));
  const blob = await response.blob();
  photoBlobs.set(id, blob);
  pictures.set(id, URL.createObjectURL(blob));
}

function clearPictures() {
  for (const url of pictures.values()) URL.revokeObjectURL(url);
  pictures.clear();
  photoBlobs.clear();
}

function render() {
  form.replaceChildren();
  form.append(node("h2", headings[selection.step]));
  for (const step of el("steps").querySelectorAll("button")) {
    if (step.dataset.step === selection.step) step.setAttribute("aria-current", "step");
    else step.removeAttribute("aria-current");
  }
  const renderers = {collection, couple, day, details, review: reviewStep};
  renderers[selection.step]();
  el("next").hidden = selection.step === "review";
  el("next").textContent = selection.step === "details" ? "Ir a revisión" : "Continuar";
  renderPreview();
}

function navigate(step) {
  selection.step = step;
  showError("");
  render();
  const heading = form.querySelector("h2");
  heading.tabIndex = -1;
  heading.focus();
}

function collection() {
  const draft = state.draft;
  const identity = draft.composition.split(".")[0];
  const identities = [...new Set(state.catalog.entries.map(item => item.identity))];
  form.append(field("Identidad", identity, value => {
    const choices = state.catalog.entries.filter(item => item.identity === value);
    const currentMode = state.catalog.entries.find(item => item.id === draft.composition)?.photo_mode;
    draft.composition = (choices.find(item => item.photo_mode === currentMode) ?? choices[0]).id;
    changed();
    render();
    form.querySelector("select").focus();
  }, {options: identities.map(id => [id, identityName(id)])}));
  const choices = node("div", undefined, "choice");
  for (const entry of state.catalog.entries.filter(item => item.identity === identity)) {
    const radio = node("input");
    radio.type = "radio";
    radio.name = "composition";
    radio.value = entry.id;
    radio.checked = entry.id === draft.composition;
    radio.addEventListener("change", () => {
      draft.composition = entry.id;
      changed();
    });
    const details = node("div", compositionName(entry.id));
    details.append(node("span", modes[entry.photo_mode]));
    const label = node("label");
    label.append(radio, details);
    choices.append(label);
  }
  const recommended = node("p", "Sugerencia según vuestra selección · " + modes[photoMode(draft.photos.length)], "note");
  recommended.id = "recommendation";
  form.append(groups("Composición", choices), recommended);
  photos();
}

function photos() {
  const section = groups("Vuestras fotos");
  const help = node("p", "JPEG o PNG de hasta 5 MB. Podéis guardar hasta ocho fotos privadas y cambiar el encuadre sin alterar el archivo guardado.", "note");
  const input = node("input");
  input.type = "file";
  input.accept = "image/jpeg,image/png";
  input.disabled = state.busy || state.library.length >= 8;
  const label = node("label", "Añadir una foto privada");
  label.append(input);
  section.append(help, label);
  input.addEventListener("change", async () => {
    const file = input.files[0];
    if (!file) return;
    if (!["image/jpeg", "image/png"].includes(file.type) || file.size > 5000000 || !file.size) {
      showError("Elegid un JPEG o PNG de hasta 5 MB.");
      input.value = "";
      return;
    }
    await mediaAction(async () => {
      const reply = await request("editor-photo", undefined, file);
      const {id} = await reply.json();
      state.library.push(id);
      state.draft.photos.push({id, x: 50, y: 50});
      changed();
      await fetchPicture(id);
    });
  });
  const entries = node("div", undefined, "agenda");
  state.library.forEach((id, index) => {
    const item = node("div", undefined, "photo-entry");
    const record = state.draft.photos.find(photo => photo.id === id);
    const image = node("img");
    const source = pictures.get(id);
    image.alt = "Foto privada " + (index + 1);
    if (source) image.src = source;
    else image.hidden = true;
    const actions = node("div", undefined, "photo-actions");
    const choose = button(record ? "Quitar de la selección" : "Usar foto " + (index + 1), () => {
      if (record) state.draft.photos = state.draft.photos.filter(photo => photo.id !== id);
      else state.draft.photos.push({id, x: 50, y: 50});
      changed();
      render();
      form.querySelector('[data-photo="' + id + '"]')?.focus();
    });
    choose.dataset.photo = id;
    actions.append(choose);
    if (record) {
      const first = state.draft.photos[0].id === id;
      if (!first) actions.append(button("Poner primero", () => {
        state.draft.photos = [record, ...state.draft.photos.filter(photo => photo !== record)];
        changed();
        render();
        form.querySelector('[data-photo="' + id + '"]')?.focus();
      }));
    } else {
      const remove = button("Eliminar foto " + (index + 1), async () => {
        if (!window.confirm("¿Eliminar esta foto privada?")) return;
        await mediaAction(async () => {
          await request("editor-photo/" + encodeURIComponent(id), {});
          state.library = state.library.filter(item => item !== id);
          if (pictures.has(id)) URL.revokeObjectURL(pictures.get(id));
          pictures.delete(id);
          photoBlobs.delete(id);
        }, "Si la foto pertenecía al borrador guardado, guardad primero la selección actual.");
      });
      remove.disabled = state.busy;
      actions.append(remove);
    }
    item.append(image, actions);
    if (record) {
      const applyCrop = () => { image.style.objectPosition = record.x + "% " + record.y + "%"; };
      applyCrop();
      item.append(row(...[["Horizontal", "x"], ["Vertical", "y"]].map(([label, key]) => field(
        "Encuadre " + label.toLowerCase() + " de la foto " + (index + 1), record[key], value => {
          record[key] = Number(value);
          applyCrop();
          changed();
        }, {type: "range", attributes: {min: 0, max: 100}}))));
    }
    entries.append(item);
  });
  section.append(entries);
  form.append(section);
}

async function mediaAction(action, conflict = "Ya hay ocho fotografías privadas.") {
  if (state.busy) return;
  state.busy = true;
  el("disconnect").disabled = true;
  form.querySelectorAll('input[type="file"], .photo-actions button').forEach(button => { button.disabled = true; });
  showError("");
  try {
    await action();
  } catch (error) {
    showError(error.status === 409 ? conflict : "No se pudo completar el cambio de la foto. Volved a intentarlo.");
  } finally {
    state.busy = false;
    el("disconnect").disabled = state.saving;
    render();
  }
}

function couple() {
  form.append(row(bind("Primer nombre", "partner1", {max: 150}), bind("Segundo nombre", "partner2", {max: 150})),
    row(bind("Orden de aparición", "order", {options: [["12", "Primer nombre seguido del segundo"], ["21", "Segundo nombre seguido del primero"]]}),
      bind("Iniciales", "initials", {max: 24})));
  for (const key of ["greeting", "story", "opening_note", "story_title", "story_end"]) {
    const [label, max] = translatable[key];
    form.append(bind(label, key, {long: true, max}));
  }
}

function day() {
  const draft = state.draft;
  const timezones = state.catalog.timezones.includes(draft.timezone) ? state.catalog.timezones :
    [draft.timezone, ...state.catalog.timezones];
  form.append(row(bind("Fecha de la boda", "date", {type: "date"}), bind("Hora principal", "time", {type: "time"})),
    bind("Zona horaria", "timezone", {options: timezones.map(zone => [zone, zone.replaceAll("_", " ")])}));
  for (const [key, title] of [["ceremony", "Ceremonia"], ["celebration", "Celebración"]]) {
    const item = (draft[key] ??= {});
    const fields = [["Nombre del lugar", "name", 150], ["Dirección", "address", 350],
      ["Hora", "time", 5], ["Enlace al mapa (HTTPS)", "map", 1024], ["Información", "details", 1200]];
    form.append(groups(title, ...fields.map(([label, property, max]) =>
      field(label, item[property], value => { item[property] = value; changed(); },
        {max, type: property === "time" ? "time" : "text",
          long: property === "details", attributes: property === "map" ? {inputmode: "url"} : {}}))));
  }
  const agenda = node("div", undefined, "agenda");
  draft.itinerary.forEach((item, index) => {
    const itemRow = row(field("Hora del punto " + (index + 1), item.time, value => {
      item.time = value; changed();
    }, {type: "time"}), field("Actividad " + (index + 1), item.label, value => {
      item.label = value; changed();
    }, {max: 180}));
    agenda.append(itemRow, button("Quitar actividad " + (index + 1), () => {
      draft.itinerary.splice(index, 1); changed(); render();
      el("add-agenda").focus();
    }));
  });
  const add = button("Añadir actividad", () => {
    draft.itinerary.push({time: "", label: ""}); changed(); render();
    const fields = form.querySelectorAll(".agenda input");
    fields[fields.length - 2]?.focus();
  });
  add.disabled = draft.itinerary.length >= 16;
  add.id = "add-agenda";
  agenda.append(add);
  form.append(groups("Programa", agenda));
}

function details() {
  const draft = state.draft;
  const principal = field("Idioma principal", draft.language, value => {
    draft.language = value;
    if (selection.translation === value) selection.translation = "";
    changed();
    render();
    el("main-language").focus();
  }, {options: Object.entries(languages)});
  principal.querySelector("select").id = "main-language";
  form.append(principal);
  for (const key of ["day_title", "rsvp_title", "rsvp_text", "gift_title", "gifts", "closing", "dress_code", "transport", "lodging", "useful_info"]) {
    const [label, max] = translatable[key];
    form.append(bind(label, key, {long: true, max}));
  }
  form.append(bind("Contacto para compartir con los invitados", "contact", {max: 500, long: true}));
  const translate = field("Idioma que queréis editar", selection.translation, value => {
    selection.translation = value;
    render();
    el("translation-language").focus();
  }, {options: [["", "Elegid un idioma"], ...Object.entries(languages).filter(([code]) => code !== draft.language)]});
  translate.querySelector("select").id = "translation-language";
  const fields = [translate];
  if (selection.translation && selection.translation !== draft.language) {
    const lang = selection.translation;
    const translated = (draft.translations[lang] ??= {});
    for (const [key, [title, max]] of Object.entries(translatable)) {
      fields.push(field(title + " · " + languages[lang], translated[key], value => {
        translated[key] = value; changed();
      }, {long: true, max}));
    }
  }
  form.append(groups("Traducciones opcionales", ...fields));
}

function reviewStep() {
  const missing = review(state.draft);
  const summary = groups("Antes de publicar");
  if (missing.length) {
    const list = node("ul");
    for (const message of missing) list.append(node("li", message));
    summary.append(list);
  } else {
    summary.append(node("p", "Los datos principales están completos."));
  }
  form.append(summary, button("Guardar este borrador", save, "primary"));
  if (state.catalog.publication) {
    const reason = missing[0] || (!state.catalog.native_examples?.[state.draft.composition]
      ? "La composición debe estar disponible en este entorno."
      : nativePreviewStatus(state.draft, photoBlobs));
    summary.append(node("p", reason || "La revisión guardada se mostrará en los enlaces de invitado existentes."));
    const control = button(el("live-notice").hidden ? "Publicar invitación" : "Actualizar invitación publicada", publish);
    control.id = "publish";
    control.disabled = Boolean(reason);
    form.append(control);
  }
}

function renderPreview() {
  const draft = state.draft;
  if (!draft) return;
  const translatedLanguages = Object.keys(draft.translations).filter(code => code !== draft.language &&
    Object.values(draft.translations[code]).some(value => value.trim()));
  const previewLanguage = el("preview-language");
  const options = [draft.language, ...translatedLanguages];
  if (Array.from(previewLanguage.options).map(option => option.value).join() !== options.join()) {
    previewLanguage.replaceChildren(...options.map(code => {
      const option = node("option", languages[code]);
      option.value = code;
      return option;
    }));
  }
  if (!options.includes(selection.previewLanguage)) selection.previewLanguage = draft.language;
  previewLanguage.value = selection.previewLanguage;
  el("preview-language-control").hidden = !translatedLanguages.length;
  const translation = selection.previewLanguage === draft.language ? {} :
    (draft.translations[selection.previewLanguage] ?? {});
  const translated = key => translation[key]?.trim() || draft[key];
  const names = orderedNames(draft);
  const paper = el("paper");
  const current = state.catalog.entries.find(item => item.id === draft.composition);
  const title = node("header", undefined, "preview-title");
  title.append(node("h2", names.join(" y ") || "Vuestros nombres"));
  title.append(node("p", [draft.date, draft.time].filter(Boolean).join(" · ") || "Fecha por confirmar"));
  paper.replaceChildren(title);
  if (draft.initials) paper.append(node("p", draft.initials));
  for (const record of visiblePhotos(draft, current?.photo_mode)) {
    const src = pictures.get(record.id);
    if (!src) continue;
    const img = node("img");
    img.alt = "Foto seleccionada de la pareja";
    img.src = src;
    img.style.objectPosition = record.x + "% " + record.y + "%";
    paper.append(img);
  }
  for (const key of ["greeting", "story"]) {
    if (translated(key)) paper.append(node("p", translated(key)));
  }
  for (const [key, label] of [["ceremony", "Ceremonia"], ["celebration", "Celebración"]]) {
    const details = Object.values(draft[key] ?? {}).filter(Boolean);
    if (details.length) paper.append(node("h3", label), node("p", details.join("\n")));
  }
  const schedule = draft.itinerary.filter(item => item.time || item.label);
  if (schedule.length) {
    const list = node("ul");
    schedule.forEach(item => list.append(node("li", [item.time, item.label].filter(Boolean).join(" · "))));
    paper.append(node("h3", "Programa"), list);
  }
  for (const [key, label] of [...Object.entries(translatable).filter(([key]) => !["greeting", "story"].includes(key)).map(([key, [label]]) => [key, label]), ["contact", "Contacto"]]) {
    if (translated(key)) paper.append(node("h3", label), node("p", translated(key)));
  }
  const recommend = el("recommendation");
  if (recommend) recommend.textContent = "Sugerencia según vuestra selección · " + modes[photoMode(draft.photos.length)];
  el("preview-label").textContent = "Contenido del borrador · " + compositionName(draft.composition);
  const example = state.catalog.examples[draft.composition];
  el("show-example").hidden = !example;
  el("example-unavailable").hidden = Boolean(example);
  if (el("example").dataset.composition !== draft.composition) closeExample();
  const native = state.catalog.native_examples?.[draft.composition];
  const control = el("show-example");
  control.textContent = native ? "Ver vuestra invitación real (prueba)" : "Ver la composición con datos de muestra";
  if (native) {
    const reason = nativePreviewStatus(draft, photoBlobs);
    el("native-status").textContent = reason || "Vista privada de prueba; no publica ni envía datos.";
    control.disabled = Boolean(reason);
    if (reason && !el("example").hidden) closeExample();
    else if (!el("example").hidden) queueNativePreview();
  } else {
    control.disabled = false;
    el("native-status").textContent = "";
  }
}

async function sendNativePreview() {
  const iframe = el("example");
  const draft = state.draft;
  const url = draft && state.catalog.native_examples?.[draft.composition];
  if (!url || iframe.hidden || iframe.dataset.composition !== draft.composition) return;
  const sequence = ++nativeSequence;
  try {
    const payload = await nativePreviewPayload(draft, selection.previewLanguage, photoBlobs);
    if (sequence !== nativeSequence || iframe.hidden || state.draft !== draft) return;
    iframe.contentWindow.postMessage({type: "melte-native-draft-v1", ...payload}, new URL(url).origin);
  } catch {
    if (sequence === nativeSequence) el("native-status").textContent = "No se pudo preparar la vista artística.";
  }
}
function queueNativePreview() {
  clearTimeout(nativeTimer);
  ++nativeSequence;
  nativeTimer = setTimeout(sendNativePreview, 300);
}
window.addEventListener("message", event => {
  const iframe = el("example");
  const url = state.draft && state.catalog.native_examples?.[state.draft.composition];
  if (!url || iframe.hidden || event.source !== iframe.contentWindow || event.origin !== new URL(url).origin) return;
  if (event.data?.type === "melte-native-ready-v1") queueNativePreview();
  if (event.data?.type === "melte-native-rendered-v1") el("native-status").textContent = "Vista privada personalizada; no publicada.";
  if (event.data?.type === "melte-native-error-v1") el("native-status").textContent = "La composición no pudo mostrar los datos.";
});
function closeExample() {
  clearTimeout(nativeTimer);
  ++nativeSequence;
  el("show-example").setAttribute("aria-expanded", "false");
  el("example").hidden = true;
  el("example").removeAttribute("src");
  delete el("example").dataset.composition;
}

async function save() {
  if (state.saving || state.busy || !state.draft) return;
  state.saving = true;
  el("save").disabled = true;
  el("disconnect").disabled = true;
  el("reload").hidden = true;
  status("Guardando…");
  showError("");
  const draft = structuredClone(state.draft);
  try {
    const response = await request("editor", {version: 1, revision: state.revision, draft});
    const result = await response.json();
    state.revision = result.revision;
    state.dirty = JSON.stringify(draft) !== JSON.stringify(state.draft);
    status(state.dirty ? "Hay cambios nuevos sin guardar" : "Borrador guardado");
  } catch (error) {
    status(state.dirty ? "Cambios sin guardar" : "Guardado sin confirmar");
    if (error.status === 409) {
      showError("El borrador cambió en otra sesión. Los cambios de esta pestaña siguen aquí.");
      el("reload").hidden = false;
    } else if (error.status === 400 || error.status === 413) {
      showError("Revisad la fecha, los enlaces HTTPS y la extensión de los textos. Los cambios siguen aquí.");
    } else if (error.status === 403) {
      showError("La sesión ha caducado o ya no tiene acceso. Los cambios siguen en esta pestaña.");
      el("reload").hidden = false;
    } else showError("No se pudo confirmar el guardado. Comprobad la conexión y volved a intentarlo.");
  } finally {
    state.saving = false;
    el("save").disabled = false;
    el("disconnect").disabled = state.busy;
  }
}

async function publish() {
  if (state.busy || state.saving || !state.draft) return;
  if (state.dirty || !state.revision) {
    showError("Guardad esta revisión antes de publicarla.");
    return;
  }
  const control = el("publish");
  state.busy = true;
  control.disabled = el("save").disabled = el("disconnect").disabled = true;
  showError("");
  el("reload").hidden = true;
  status("Publicando revisión " + state.revision + "…");
  try {
    const reply = await request("editor/publish", {version: 1, revision: state.revision});
    state.publishedRevision = (await reply.json()).published_revision;
    el("live-notice").hidden = false;
    control.textContent = "Actualizar invitación publicada";
    status("Invitación publicada · revisión " + state.publishedRevision);
  } catch (error) {
    status("Publicación sin confirmar");
    if (error.status === 409) el("reload").hidden = false;
    const errors = {
      400: "Revisad los datos, las fotos y la compatibilidad de la fecha con los plazos de la boda.",
      403: "La sesión ha caducado o ya no tiene acceso.",
      409: "La revisión ha cambiado. Cargad la versión guardada antes de publicar.",
    };
    showError(errors[error.status] || "No se pudo confirmar la publicación. Volved a intentarlo.");
  } finally {
    state.busy = false;
    control.disabled = el("save").disabled = el("disconnect").disabled = false;
  }
}

async function refreshPictures() {
  const known = new Set(state.library);
  for (const [id, url] of pictures) {
    if (!known.has(id)) {
      URL.revokeObjectURL(url);
      pictures.delete(id);
          photoBlobs.delete(id);
    }
  }
  const images = await Promise.allSettled(state.library.map(fetchPicture));
  return images.every(result => result.status === "fulfilled");
}

el("access").addEventListener("submit", async event => {
  event.preventDefault();
  const submit = event.currentTarget.querySelector("button");
  submit.disabled = true;
  el("access-status").textContent = "Buscando vuestro borrador…";
  state.wedding = el("wedding").value.trim();
  state.token = el("token").value.trim();
  el("token").value = "";
  try {
    const [draftResponse, catalogResponse] = await Promise.all([request("editor"), fetch("/catalog", {cache: "no-store"})]);
    if (!catalogResponse.ok) throw new Error("Catálogo no disponible");
    state.catalog = await catalogResponse.json();
    adopt(await draftResponse.json());
    const allPhotos = await refreshPictures();
    el("signin").hidden = true;
    el("session").hidden = false;
    el("studio").hidden = false;
    status(state.revision ? "Borrador recuperado" : "Borrador nuevo");
    navigate("collection");
    if (!allPhotos) showError("Algunas fotos no se cargaron. Podéis recuperar el borrador de nuevo.");
  } catch (error) {
    state.token = undefined;
    state.draft = null;
    clearPictures();
    el("access-status").textContent = error.status === 403 ? "No se pudo abrir esta boda con la credencial facilitada." :
      "No se pudo abrir el editor. Comprobad la conexión y volved a intentarlo.";
  } finally { submit.disabled = false; }
});

form.addEventListener("submit", event => event.preventDefault());
el("steps").addEventListener("click", event => {
  const step = event.target.closest("button")?.dataset.step;
  if (step) navigate(step);
});
el("next").addEventListener("click", () => navigate(pages[pages.indexOf(selection.step) + 1]));
el("save").addEventListener("click", save);
el("preview-language").addEventListener("change", event => {
  selection.previewLanguage = event.target.value;
  renderPreview();
});
el("reload").addEventListener("click", async () => {
  if (state.saving || state.busy) return;
  if (state.dirty && !window.confirm("¿Descartar los cambios de esta pestaña y abrir la versión guardada?")) return;
  try {
    adopt(await (await request("editor")).json());
    await refreshPictures();
    el("reload").hidden = true;
    showError("");
    status("Borrador recuperado");
    render();
  } catch {
    showError("No se pudo recuperar el borrador con esta sesión.");
  }
});
el("disconnect").addEventListener("click", () => {
  if (state.saving || state.busy || (state.dirty && !window.confirm("¿Cerrar el editor y descartar los cambios sin guardar?"))) return;
  state.token = state.wedding = state.draft = undefined;
  state.dirty = false;
  clearPictures();
  form.replaceChildren();
  el("paper").replaceChildren();
  closeExample();
  el("session").hidden = el("studio").hidden = true;
  el("signin").hidden = false;
  el("access").reset();
  el("access-status").textContent = "";
  el("reload").hidden = true;
  el("wedding").focus();
});
for (const size of ["mobile", "desktop"]) {
  el(size).addEventListener("click", () => {
    el("paper").classList.toggle("mobile", size === "mobile");
    el("example").classList.toggle("mobile", size === "mobile");
    for (const control of ["mobile", "desktop"]) el(control).setAttribute("aria-pressed", String(control === size));
  });
}
el("show-example").addEventListener("click", () => {
  if (!el("example").hidden) { closeExample(); return; }
  const id = state.draft.composition;
  el("example").dataset.composition = id;
  el("example").title = state.catalog.native_examples?.[id] ? "Vista privada de vuestra invitación" : "Composición aprobada con datos de muestra";
  el("example").src = state.catalog.native_examples?.[id] || state.catalog.examples[id];
  el("example").hidden = false;
  if (state.catalog.native_examples?.[id]) queueNativePreview();
  el("show-example").setAttribute("aria-expanded", "true");
});
window.addEventListener("beforeunload", event => {
  if (state.dirty || state.saving || state.busy) {
    event.preventDefault();
    event.returnValue = "";
  }
});
