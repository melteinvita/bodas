import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {chromium} from "playwright";

const [sessionFile, photoA, photoB] = process.argv.slice(2);
const lines = (await readFile(sessionFile, "utf8")).trim().split("\n");
const {id, couple_token, guest_token} = JSON.parse(lines[0]);
const origin = lines[1].match(/http:\/\/127\.0\.0\.1:\d+/)[0];
const api = origin + "/v1/weddings/" + id;
const catalog = await (await fetch(origin + "/catalog")).json();
assert.equal(catalog.entries.length, 21);
assert.equal(Object.keys(catalog.published_examples).length, 21);

function request(action, {body, type, token = couple_token} = {}) {
  const headers = {Authorization: "Bearer " + token};
  if (type) headers["Content-Type"] = type;
  return fetch(api + (action ? "/" + action : ""), {headers, method: body ? "POST" : "GET", body});
}
function post(action, data) {
  return request(action, {type: "application/json", body: JSON.stringify(data)});
}
const pictures = [];
for (const path of [photoA, photoB]) {
  const result = await request("editor-photo", {type: "image/png", body: await readFile(path)});
  assert.equal(result.status, 201);
  pictures.push({id: (await result.json()).id, x: 25, y: 75});
}
const guestLink = origin + "/invitacion?boda=" + id + "#mi=" + guest_token;
const guest = {token: guest_token};
assert.equal((await request("published-invitation", guest)).status, 403);
const browser = await chromium.launch({headless: true});
try {
  const editor = await browser.newPage();
  const guestPage = await browser.newPage({viewport: {width: 390, height: 844}});
  const errors = [];
  for (const page of [editor, guestPage]) page.on("pageerror", error => errors.push(error.message));
  const date = new Date(Date.now() + 70 * 86400_000).toISOString().slice(0, 10);
  const entries = [...catalog.entries].sort((a, b) => Number(a.photo_mode !== "no-personal-photos") -
    Number(b.photo_mode !== "no-personal-photos"));
  for (const [index, entry] of entries.entries()) {
    const revision = index + 1;
    const name = "Clara " + revision;
    const draft = {composition: entry.id, partner1: name, partner2: "Álex", date,
      time: "18:30", timezone: "Europe/Madrid", photos: pictures,
      ceremony: {name: "Lugar de prueba", map: "https://example.test/map"},
      greeting: "Hola <b>literal</b>"};
    assert.equal((await post("editor", {version: 1, revision: index, draft})).status, 200, entry.id);
    if (index === 0) {
      await editor.goto(origin);
      await editor.locator("#wedding").fill(id);
      await editor.locator("#token").fill(couple_token);
      await editor.locator("#access button").click();
      await editor.locator('[data-step="review"]').click();
      await editor.locator("#publish").click();
      await editor.getByRole("status").filter({hasText: "Invitación publicada · revisión 1"}).waitFor();
    } else {
      const before = await (await request("published-invitation", guest)).json();
      assert.equal(before.revision, index, "Saving the draft must preserve the previous publication");
      assert.equal((await post("editor/publish", {version: 1, revision})).status, 200, entry.id);
    }
    await guestPage.goto("about:blank");
    await guestPage.goto(guestLink);
    await guestPage.locator('#published-art:not([hidden])').waitFor({timeout: 25_000});
    assert.equal(await guestPage.title(), name + " y Álex · MELTEINVITA");
    assert.equal(new URL(guestPage.url()).hash, "");
    assert.equal(await guestPage.getByRole("link", {name: "Mapa de la ceremonia"}).getAttribute("href"),
      "https://example.test/map");
    const snapshot = await (await request("published-invitation", guest)).json();
    assert.equal(snapshot.presentation.composition, entry.id);
    const picture = await request("published-invitation/" + revision + "/" + pictures[0].id, guest);
    assert.equal(picture.status, entry.photo_mode === "no-personal-photos" ? 403 : 200);
    assert.equal((await request("editor-photo/" + pictures[0].id, guest)).status, 403);
    console.log("Published and rendered:", entry.id);
  }
  await guestPage.getByRole("button", {name: "Añadir acompañante"}).click();
  await guestPage.getByLabel("Nombre del acompañante").fill("Acompañante");
  for (const menu of await guestPage.locator("#attendees select").all()) await menu.selectOption({label: "Estándar"});
  await guestPage.locator('[name="consent"]').check();
  await guestPage.getByRole("button", {name: "Guardar respuesta"}).click();
  await guestPage.getByText("Respuesta guardada.", {exact: true}).waitFor();
  const accepted = await (await request("", guest)).json();
  assert.equal(accepted.rsvp.length, 2);
  assert.ok(accepted.rsvp.every(person => person.status === "yes" && person.menu_id === accepted.menus[0].id));
  await guestPage.locator('[name="attending"]').selectOption("no");
  await Promise.all([
    guestPage.waitForResponse(response => response.url().endsWith("/rsvp") && response.ok()),
    guestPage.getByRole("button", {name: "Guardar respuesta"}).click(),
  ]);
  const {rsvp} = await (await request("", guest)).json();
  assert.equal(rsvp[0].status, "no");
  const calendar = await request("calendar", guest);
  assert.match(await calendar.text(), /SUMMARY:Clara 21 & Álex/);
} catch (error) {
  throw new Error([error.message, ...errors].join("\n"), {cause: error});
} finally {
  await browser.close();
}
