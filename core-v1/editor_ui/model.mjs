const names = {
  "black-tie": "Black Tie", "foto-cotidiana": "Foto Cotidiana",
  "french-romance": "French Romance", "edition-noire": "Édition Noire",
  "after-midnight": "After Midnight", "mediterranean-organic": "Mediterranean Organic",
  "blooming-garden": "Blooming Garden"
};
const titles = {
  "private-moment": "Private Moment", "story": "The Story", "moment": "The Moment",
  "essence": "The Essence", "photographic": "Photographic", "typographic": "Typographic",
  "keepsake": "The Keepsake", "promise": "The Promise"
};
export const languages = {es: "Español", en: "Inglés", val: "Valencià"};
export const modes = {
  "sufficient-photos": "Una selección de fotos",
  "limited-photos": "Una foto protagonista",
  "no-personal-photos": "Sin fotos personales"
};

export function label(slug) {
  return slug.split("-").map(word => word[0].toUpperCase() + word.slice(1)).join(" ");
}

export function identityName(identity) {
  return names[identity] ?? label(identity);
}

export function compositionName(id) {
  const name = id.split(".")[1];
  return titles[name] ?? label(name);
}

export function photoMode(count) {
  if (count === 0) return "no-personal-photos";
  return count === 1 ? "limited-photos" : "sufficient-photos";
}

export function orderedNames(draft) {
  const names = [draft.partner1, draft.partner2].map(value => value?.trim()).filter(Boolean);
  return draft.order === "21" ? names.reverse() : names;
}

export function review(draft) {
  const missing = [];
  if (orderedNames(draft).length !== 2) missing.push("Añadid los dos nombres.");
  if (!draft.date) missing.push("Añadid la fecha de la boda.");
  if (!draft.ceremony?.name?.trim() && !draft.celebration?.name?.trim()) {
    missing.push("Añadid al menos un lugar para la ceremonia o la celebración.");
  }
  return missing;
}

export function visiblePhotos(draft, mode) {
  if (mode === "no-personal-photos") return [];
  return mode === "limited-photos" ? (draft.photos ?? []).slice(0, 1) : (draft.photos ?? []);
}
