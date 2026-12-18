// Private native preview projection. No credentials, persistent storage, or HTML.
import {orderedNames} from "./model.mjs";
const family = "mediterranean-organic.";
const fields = ["greeting", "story", "opening_note", "story_title", "story_end", "day_title",
  "rsvp_title", "rsvp_text", "gift_title", "gifts", "closing", "dress_code", "transport",
  "lodging", "useful_info", "contact"];
const needed = {roots: 2, keepsake: 1, promise: 0};
function records(draft) {
  const mode = draft.composition.slice(family.length);
  return mode === "promise" ? [] : mode === "keepsake" ? draft.photos.slice(0, 1) : draft.photos;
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
  if (!draft.composition?.startsWith(family)) return "Composicion sin adaptador nativo.";
  const mode = draft.composition.slice(family.length);
  if (!(mode in needed)) return "Composicion no reconocida.";
  if (orderedNames(draft).length !== 2 || !draft.date || !draft.time) return "Completa los dos nombres, la fecha y la hora.";
  try { localInstant(draft.date, draft.time, draft.timezone); }
  catch { return "Comprueba la fecha, la hora y la zona horaria."; }
  const photos = records(draft);
  if (photos.length < needed[mode]) return "Selecciona las fotos de esta composicion antes de abrir la vista real.";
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
export async function nativePreviewPayload(draft, language, blobs, encode = encodePhoto) {
  const reason = nativePreviewStatus(draft, blobs);
  if (reason) throw new Error(reason);
  const [name1, name2] = orderedNames(draft);
  const mode = draft.composition.slice(family.length);
  const lang = language || draft.language;
  const translation = lang === draft.language ? {} : (draft.translations?.[lang] ?? {});
  const copy = Object.fromEntries(fields.map(key => [key, translation[key]?.trim() || draft[key] || ""]));
  const places = Object.fromEntries(["ceremony", "celebration"].map(key => [key,
    Object.fromEntries(["name", "address", "time", "details", "map"].map(k => [k, draft[key]?.[k] || ""]))]));
  const agenda = (draft.itinerary ?? []).filter(p => p.time || p.label).map(({time, label}) => ({time, label}));
  // Snapshot before waiting on photos. Only selected, sanitized blobs cross the local frame.
  const instant = localInstant(draft.date, draft.time, draft.timezone);
  const config = {name1, name2, date: draft.date, time: draft.time, mode, language: lang === "val" ? "va" : lang};
  const photos = await Promise.all(records(draft).map(p => encode(blobs.get(p.id), {...p})));
  return {config: {...config, photos}, copy, places, agenda, instant, initials: draft.initials || ""};
}
