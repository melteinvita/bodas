import {coreClient} from "./client.mjs";
import {mountGuestTools} from "./guest-tools.mjs";
import {consumeGuestFragment} from "./launch.mjs";
import {nativePreviewPayload} from "./native-preview.mjs";

const byId = id => document.getElementById(id);
const ready = "melte-native-ready-v1";

function showArt(url, payload) {
  const frame = byId("published-art");
  const origin = new URL(url).origin;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => finish(false), 20_000);
    function finish(success) {
      clearTimeout(timer);
      window.removeEventListener("message", receive);
      frame.hidden = !success;
      if (success) resolve();
      else {
        frame.removeAttribute("src");
        reject(new Error("Art unavailable"));
      }
    }
    function receive(event) {
      if (event.source !== frame.contentWindow || event.origin !== origin) return;
      if (event.data?.type === ready) {
        frame.contentWindow.postMessage({type: "melte-native-draft-v1", ...payload}, origin);
      } else if (event.data?.type === "melte-native-rendered-v1") finish(true);
      else if (event.data?.type === "melte-native-error-v1") finish(false);
    }
    window.addEventListener("message", receive);
    frame.src = url;
  });
}

function mountAttendance(client, data) {
  const section = byId("attendance");
  const form = byId("attendance-form");
  const rows = byId("attendees");
  const attending = form.elements.attending;
  const add = byId("add-attendee");
  const status = byId("attendance-status");
  const ordered = [...data.rsvp].sort((a, b) => a.slot - b.slot);
  const standby = ordered[0]?.status === "no";
  attending.value = standby ? "no" : "yes";
  form.hidden = !data.availability.rsvp;
  byId("attendance-closed").hidden = data.availability.rsvp;
  section.hidden = false;
  if (form.hidden) return;

  function labeled(parent, caption, input) {
    const label = document.createElement("label");
    label.textContent = caption;
    label.append(input);
    parent.append(label);
  }
  function addRow(person, primary = false) {
    const row = document.createElement("fieldset");
    const name = document.createElement("input");
    name.name = "name";
    name.required = true;
    name.maxLength = 150;
    name.value = person?.name ?? "";
    labeled(row, primary ? "Nombre" : "Nombre del acompañante", name);
    if (!primary) {
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Quitar acompañante";
      remove.addEventListener("click", () => { row.remove(); sync(); add.focus(); });
      row.append(remove);
    }
    const menu = document.createElement("select");
    menu.name = "menu";
    menu.append(new Option("Selecciona un menú", ""));
    for (const option of data.menus) menu.append(new Option(option.label, option.id));
    menu.value = person?.menu_id ?? "";
    labeled(row, "Menú", menu);
    const allergy = document.createElement("input");
    allergy.name = "allergy";
    allergy.maxLength = 500;
    allergy.value = person?.allergy ?? "";
    labeled(row, "Alergias o intolerancias", allergy);
    rows.append(row);
    sync();
    return name;
  }
  function sync() {
    const yes = attending.value === "yes";
    add.hidden = !yes || rows.children.length >= data.invitation.seats;
    [...rows.children].forEach((row, i) => {
      row.hidden = i > 0 && !yes;
      row.disabled = row.hidden;
      for (const input of row.querySelectorAll("select, input[name=allergy]")) {
        input.disabled = !yes;
        input.parentElement.hidden = !yes;
      }
      row.querySelector("select").required = yes && data.menus.length > 0;
    });
  }
  addRow(ordered[0] ?? {name: data.invitation.name}, true);
  for (const person of ordered.slice(1)) addRow(person);
  attending.addEventListener("change", sync);
  add.addEventListener("click", () => addRow().focus());
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const submit = form.querySelector('[type="submit"]');
    if (submit.disabled) return;
    const yes = attending.value === "yes";
    const people = [...rows.children].filter(row => !row.hidden).map((row, slot) => {
      const name = row.querySelector('[name="name"]').value.trim();
      const entry = {slot, name, status: yes ? "yes" : "no"};
      if (yes) {
        const menu = row.querySelector("select").value;
        if (menu) entry.menu_id = menu;
        entry.allergy = row.querySelector('[name="allergy"]').value.trim();
      }
      return entry;
    });
    submit.disabled = true;
    status.textContent = "Guardando respuesta…";
    try {
      await client.rsvp(people);
      status.textContent = "Respuesta guardada.";
    } catch {
      status.textContent = "No se pudo guardar la respuesta. Revisad los datos y el plazo de confirmación.";
    } finally {
      submit.disabled = false;
    }
  });
}

async function openInvitation() {
  const token = consumeGuestFragment();
  const wedding = new URLSearchParams(location.search).get("boda");
  if (!/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/.test(wedding ?? "")) throw new Error("Invalid wedding");
  const base = "/v1/weddings/" + wedding + "/published-invitation";
  const options = {headers: {Authorization: "Bearer " + token}, cache: "no-store",
    credentials: "omit", referrerPolicy: "no-referrer"};
  const request = async action => {
    const response = await fetch(base + action, options);
    if (!response.ok) throw new Error("Invitation unavailable");
    return response;
  };
  const [snapshot, catalog] = await Promise.all([
    request("").then(response => response.json()),
    fetch("/catalog", {cache: "no-store"}).then(response => response.json()),
  ]);
  const draft = snapshot.presentation;
  const url = catalog.published_examples?.[draft.composition];
  if (!url) throw new Error("Composition unavailable");
  const pictures = new Map(await Promise.all(draft.photos.map(async photo => [
    photo.id, await (await request("/" + snapshot.revision + "/" + photo.id)).blob(),
  ])));
  const session = {token, wedding, composition: draft.composition};
  const client = coreClient(session);
  const [data, payload] = await Promise.all([
    client.load(),
    nativePreviewPayload(draft, draft.language, pictures, undefined, snapshot.start),
  ]);
  if (!data.invitation) throw new Error("Guest credentials required");
  document.title = payload.config.name1 + " y " + payload.config.name2 + " · MELTEINVITA";
  const links = byId("published-links");
  for (const [label, place] of [["Mapa de la ceremonia", draft.ceremony], ["Mapa de la celebración", draft.celebration]]) {
    if (!place.map) continue;
    const map = document.createElement("a");
    map.href = place.map;
    map.rel = "noopener noreferrer";
    map.target = "_blank";
    map.textContent = label;
    links.append(map);
  }
  links.hidden = false;
  mountAttendance(client, data);
  await Promise.all([showArt(url, payload), mountGuestTools({session, host: byId("guest-tools")})]);
  byId("published-status").hidden = true;
}

window.addEventListener("hashchange", () => {
  if (location.hash.startsWith("#mi=")) location.reload();
});
openInvitation().catch(() => {
  byId("published-status").textContent = "La invitación no se pudo abrir por completo. Volved a usar el enlace recibido.";
});
