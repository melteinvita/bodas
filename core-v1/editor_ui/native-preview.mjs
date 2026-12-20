// Private native preview projection. No credentials, persistent storage, or HTML.
import {orderedNames} from "./model.mjs";

const fields = ["greeting", "story", "opening_note", "story_title", "story_end", "day_title",
  "rsvp_title", "rsvp_text", "gift_title", "gifts", "closing", "dress_code", "transport",
  "lodging", "useful_info", "contact"];
const slots = new Map([
  ["mediterranean-organic.roots", {min: 2}],
  ["mediterranean-organic.keepsake", {min: 1, max: 1}],
  ["mediterranean-organic.promise", {min: 0, max: 0}],
  ["black-tie.editorial", {min: 2}],
  ["black-tie.private-moment", {min: 1}],
  ["black-tie.signature", {min: 0, max: 0}],
  ["foto-cotidiana.story", {min: 2, max: 8}],
  ["foto-cotidiana.moment", {min: 1, max: 4}],
  ["foto-cotidiana.essence", {min: 0, max: 0}],
  ["french-romance.galerie", {min: 2}],
  ["french-romance.souvenir", {min: 1, max: 1}],
  ["french-romance.promesses", {min: 0, max: 0}],
  ["edition-noire.photographic", {min: 2, max: 10}],
  ["edition-noire.intimate", {min: 1, max: 10}],
  ["edition-noire.typographic", {min: 0, max: 0}],
  ["after-midnight.portrait", {min: 2, max: 12}],
  ["after-midnight.memory", {min: 1, max: 1}],
  ["after-midnight.vow", {min: 0, max: 0}],
  ["blooming-garden.bloom", {min: 2, max: 2}],
  ["blooming-garden.petal", {min: 1, max: 1}],
  ["blooming-garden.vow", {min: 0, max: 0}],
]);
function records(draft, layout) {
  return draft.photos.slice(0, layout.max ?? draft.photos.length);
}
export function localInstant(date, time, zone) {
  const target = Date.parse(date + "T" + time + ":00Z");
  if (!Number.isFinite(target)) throw new Error("Missing date");
  const format = new Intl.DateTimeFormat("en-CA", {timeZone: zone, year: "numeric", month: "2-digit",
    day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23"});
  const wall = epoch => {
    const p = Object.fromEntries(format.formatToParts(new Date(epoch)).map(x => [x.type, x.value]));
    return Date.parse(p.year + "-" + p.month + "-" + p.day + "T" + p.hour + ":" + p.minute + ":00Z");
  };
  let epoch = target;
  for (let n = 0; n < 4; n++) epoch += target - wall(epoch);
  if (wall(epoch) !== target) throw new Error("Nonexistent local time");
  return epoch;
}
export function nativePreviewStatus(draft, blobs) {
  const layout = slots.get(draft.composition);
  if (!layout) return "Composicion sin adaptador nativo.";
  if (orderedNames(draft).length !== 2 || !draft.date || !draft.time) return "Completa los dos nombres, la fecha y la hora.";
  try { localInstant(draft.date, draft.time, draft.timezone); }
  catch { return "Comprueba la fecha, la hora y la zona horaria."; }
  const photos = records(draft, layout);
  if (photos.length < layout.min) return "Selecciona las fotos de esta composicion antes de abrir la vista real.";
  if (photos.some(p => !blobs.has(p.id))) return "Las fotografias privadas todavia no se han cargado.";
  return "";
}
async function encodePhoto(blob, record) {
  const bitmap = await createImageBitmap(blob);
  const width = bitmap.width, height = bitmap.height;
  bitmap.close();
  const src = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
  return {src, width, height, x: record.x, y: record.y, treatment: "original"};
}
export async function nativePreviewPayload(draft, language, blobs, encode = encodePhoto, publishedStart) {
  const reason = nativePreviewStatus(draft, blobs);
  if (reason) throw new Error(reason);
  const [name1, name2] = orderedNames(draft);
  const mode = draft.composition.split(".")[1];
  const lang = language || draft.language;
  const translation = lang === draft.language ? {} : (draft.translations?.[lang] ?? {});
  const copy = Object.fromEntries(fields.map(key => [key, translation[key]?.trim() || draft[key] || ""]));
  const places = Object.fromEntries(["ceremony", "celebration"].map(key => [key,
    Object.fromEntries(["name", "address", "time", "details", "map"].map(k => [k, draft[key]?.[k] || ""]))]));
  const agenda = (draft.itinerary ?? []).filter(p => p.time || p.label).map(({time, label}) => ({time, label}));
  // Snapshot before waiting on photos. Only selected, sanitized blobs cross the local frame.
  const instant = publishedStart ? Date.parse(publishedStart) : localInstant(draft.date, draft.time, draft.timezone);
  const config = {name1, name2, date: draft.date, time: draft.time, mode, language: lang === "val" ? "va" : lang};
  const photos = await Promise.all(records(draft, slots.get(draft.composition)).map(p => encode(blobs.get(p.id), {...p})));
  return {config: {...config, photos}, copy, places, agenda, instant, timezone: draft.timezone, initials: draft.initials || ""};
}
