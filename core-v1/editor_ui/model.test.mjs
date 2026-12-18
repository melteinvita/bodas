import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {DatabaseSync} from "node:sqlite";
import {compositionName, identityName, modes, orderedNames, photoMode, review, visiblePhotos} from "./model.mjs";

const registry = JSON.parse(readFileSync(new URL("../registry.json", import.meta.url), "utf8").replace(/^\uFEFF/, ""));

test("21 compositions preserve text and selected photo framing across every switch", () => {
  assert.equal(registry.length, 21);
  const identities = new Map();
  const data = {partner1: "Lucía", partner2: "Neus", order: "21", story: "á".repeat(4000),
    photos: [{id: "a", x: 25, y: 80}, {id: "b", x: 45, y: 20}]};
  const snapshot = structuredClone(data);
  for (const entry of registry) {
    assert.ok(compositionName(entry.id));
    assert.ok(identityName(entry.identity));
    const seen = identities.get(entry.identity) ?? new Set();
    assert.ok(!seen.has(entry.photo_mode));
    seen.add(entry.photo_mode);
    identities.set(entry.identity, seen);
    const scale = Object.keys(modes).indexOf(entry.photo_mode);
    assert.deepEqual(visiblePhotos(data, entry.photo_mode), data.photos.slice(0, 2 - scale));
    assert.deepEqual(data, snapshot);
  }
  assert.equal(identities.size, 7);
  for (const modes of identities.values()) assert.equal(modes.size, 3);
});

test("incomplete details can be edited and review lists what is missing", () => {
  assert.equal(review({}).length, 3);
  assert.deepEqual(review({partner1: "A", partner2: "B", date: "2027-06-05",
    ceremony: {name: "Lugar de prueba"}}), []);
  assert.deepEqual(orderedNames({partner1: "A", partner2: "B", order: "21"}), ["B", "A"]);
});

test("recommends all three compositions without imposing a photo requirement", () => {
  assert.equal(photoMode(0), "no-personal-photos");
  assert.equal(photoMode(1), "limited-photos");
  assert.equal(photoMode(8), "sufficient-photos");
});

test("actual SQLite schema enforces private photo sizes and wedding ownership", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(readFileSync(new URL("../001.sql", import.meta.url), "utf8"));
    db.exec("INSERT INTO wedding(id, composition, data, start, expires) VALUES ('w','a','{}','start','end')");
    db.exec("INSERT INTO editor_draft(wedding, revision, data) VALUES ('w',1,'{}')");
    db.exec("INSERT INTO editor_photo(wedding, id, content) VALUES ('w','p',X'FFD8')");
    assert.throws(() => db.exec("INSERT INTO editor_photo(wedding, id, content) VALUES ('other','p',X'FFD8')"));
    assert.throws(() => db.exec("INSERT INTO editor_photo(wedding, id, content) VALUES ('w','empty',X'')"));
    assert.throws(() => db.exec("INSERT INTO editor_photo(wedding, id, content) VALUES ('w','huge',zeroblob(2000001))"));
    assert.throws(() => db.exec("INSERT INTO editor_draft(wedding, revision, data) VALUES ('w',2,'{}')"));
    db.exec("DELETE FROM wedding WHERE id='w'");
    assert.equal(db.prepare("SELECT count(*) AS total FROM editor_photo").get().total, 0);
    assert.equal(db.prepare("SELECT count(*) AS total FROM editor_draft").get().total, 0);
  } finally { db.close(); }
});
