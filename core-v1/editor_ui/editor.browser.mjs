// Optional browser smoke test. Uses the real static editor against a fictional API fixture.
import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {mkdtemp, readFile, rm} from "node:fs/promises";
import http from "node:http";
import os from "node:os";
import {join} from "node:path";
import {setTimeout as delay} from "node:timers/promises";

const browser = process.argv[2];
if (!browser) throw new Error("Provide an installed Chrome or Chromium executable.");
const profile = await mkdtemp(join(os.tmpdir(), "melteinvita-editor-browser-"));
const registry = JSON.parse((await readFile(new URL("../registry.json", import.meta.url), "utf8")).replace(/^\uFEFF/, ""));
const entries = registry.map(({id, identity, photo_mode}) => ({id, identity, photo_mode}));
let saved = {version: 1, revision: 0, live: false, library: [],
  draft: {composition: entries[0].id, partner1: "Clara", partner2: "Álex", language: "es", date: "", timezone: "UTC"}};

const types = {"/": ["index.html", "text/html"], "/style.css": ["style.css", "text/css"],
  "/app.mjs": ["app.mjs", "text/javascript"], "/native-preview.mjs": ["native-preview.mjs", "text/javascript"], "/model.mjs": ["model.mjs", "text/javascript"]};
const server = http.createServer(async (req, res) => {
  const write = (value, status = 200, mime = "application/json") => {
    res.writeHead(status, {"Content-Type": mime + "; charset=utf-8", "Cache-Control": "no-store"});
    res.end(mime === "application/json" ? JSON.stringify(value) : value);
  };
  if (req.url === "/catalog") return write({entries, examples: {}, timezones: ["UTC"]});
  if (types[req.url]) {
    const [file, type] = types[req.url];
    return write(await readFile(new URL(file, import.meta.url)), 200, type);
  }
  if (req.url !== "/v1/weddings/ficcion/editor") return write({}, 404);
  if (req.headers.authorization !== "Bearer fixture") return write({}, 403);
  if (req.method === "GET") return write(saved);
  const fragments = [];
  for await (const chunk of req) fragments.push(chunk);
  const body = JSON.parse(Buffer.concat(fragments).toString());
  if (body.revision !== saved.revision) return write({}, 409);
  saved = {...saved, draft: body.draft, revision: saved.revision + 1};
  return write(saved);
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));

const chrome = spawn(browser, [
  "--headless", "--no-first-run", "--disable-gpu", "--in-process-gpu",
  "--disable-software-rasterizer", "--no-default-browser-check",
  "--remote-debugging-pipe", "--user-data-dir=" + profile, "about:blank",
], {windowsHide: true, stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"]});
const pending = new Map();
let processError;
chrome.on("error", err => { processError = err; });
let buffer = "";
let lastId = 0;
chrome.stdio[4].setEncoding("utf8").on("data", data => {
  buffer += data;
  let end;
  while ((end = buffer.indexOf("\0")) !== -1) {
    const message = JSON.parse(buffer.slice(0, end));
    buffer = buffer.slice(end + 1);
    const command = pending.get(message.id);
    if (!command) continue;
    pending.delete(message.id);
    clearTimeout(command.timer);
    if (message.error) command.reject(new Error(message.error.message));
    else command.resolve(message.result);
  }
});
function command(method, params = {}, sessionId) {
  return new Promise((resolve, reject) => {
    if (processError) return reject(processError);
    const id = ++lastId;
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error("Chrome did not reply to " + method));
    }, 7500);
    pending.set(id, {resolve, reject, timer});
    chrome.stdio[3].write(JSON.stringify({id, method, params, sessionId}) + "\0", error => {
      if (!error) return;
      clearTimeout(timer);
      pending.delete(id);
      reject(error);
    });
  });
}
try {
  const targets = await command("Target.getTargets");
  const targetId = targets.targetInfos.find(info => info.type === "page").targetId;
  const {sessionId} = await command("Target.attachToTarget", {targetId, flatten: true});
  const evaluate = async expression => {
    const result = await command("Runtime.evaluate", {expression, returnByValue: true}, sessionId);
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    return result.result.value;
  };
  const page = "http://127.0.0.1:" + server.address().port + "/";
  const until = async expression => {
    for (let visit = 0; visit < 45; visit++) {
      if (await evaluate(expression)) return;
      await delay(80);
    }
    throw new Error("Browser check timed out: " + expression);
  };
  const signIn = async () => {
    await until("document.getElementById('access')");
    await evaluate("wedding.value = 'ficcion'; token.value = 'fixture'; document.querySelector('#access button').click()");
    await until("!document.getElementById('studio').hidden");
  };
  await command("Page.navigate", {url: page}, sessionId);
  await signIn();
  const identity = "document.querySelector('#draft-form select')";
  let transitions = 0;
  for (const id of new Set(entries.map(entry => entry.identity))) {
    await evaluate(identity + ".value = " + JSON.stringify(id) + "; " +
      identity + ".dispatchEvent(new Event('input'))");
    for (const composition of entries.filter(entry => entry.identity === id)) {
      const radio = "document.querySelector('input[value=\"" + composition.id + "\"]')";
      assert.equal(await evaluate(radio + " !== null"), true);
      await evaluate(radio + ".click()");
      assert.equal(await evaluate(radio + ".checked"), true);
      assert.equal(await evaluate("document.querySelector('#paper h2').textContent"), "Clara y Álex");
      transitions++;
    }
  }
  assert.equal(transitions, 21);
  await evaluate("document.querySelector('[data-step=couple]').click()");
  const long = "À".repeat(3990);
  await evaluate("document.querySelector('textarea').value = " + JSON.stringify(long) +
    "; document.querySelector('textarea').dispatchEvent(new Event('input'))");
  assert.equal(await evaluate("document.getElementById('paper').textContent.includes(" + JSON.stringify(long) + ")"), true);
  await evaluate("document.getElementById('save').click()");
  await until("document.getElementById('save-status').textContent === 'Borrador guardado'");
  await evaluate("document.getElementById('disconnect').click()");
  await signIn();
  assert.equal(await evaluate("document.getElementById('paper').textContent.includes(" + JSON.stringify(long) + ")"), true);
  await evaluate("document.querySelector('[data-step=review]').click()");
  assert.match(await evaluate("document.querySelector('#draft-form').textContent"), /fecha de la boda/);
  for (const width of [320, 390, 768, 1024, 1440]) {
    await command("Emulation.setDeviceMetricsOverride", {width, height: 900, deviceScaleFactor: 1, mobile: false}, sessionId);
    assert.equal(await evaluate("document.documentElement.scrollWidth <= innerWidth"), true, String(width));
  }
  await evaluate("document.getElementById('desktop').click()");
  assert.equal(await evaluate("document.getElementById('desktop').getAttribute('aria-pressed')"), "true");
  console.log("Chromium: 21 compositions, fictional sign-in, long text, save/recover, review and five widths passed");
} finally {
  chrome.kill();
  server.close();
  await delay(300);
  await rm(profile, {recursive: true, force: true, maxRetries: 3}).catch(() => {});
}
