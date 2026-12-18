import {chromium} from "playwright";
import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {join} from "node:path";
import {captureNativePreview} from "./capture-native-preview.mjs";

const [session, screenshotDir, ...photos] = process.argv.slice(2);
const event = JSON.parse((await readFile(session, "utf8")).split("\n")[0]);
const browser = await chromium.launch({headless:true});
try {
  const page = await browser.newPage({viewport:{width:390,height:900}, reducedMotion:"reduce"});
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("http://127.0.0.1:8097/");
  const signIn = async () => {
    await page.locator("#wedding").fill(event.id);
    await page.locator("#token").fill(event.couple_token);
    await page.locator("#access button").click();
    await page.locator("#studio").waitFor({state:"visible"});
  };
  await signIn();
  const field = name => page.getByLabel(name,{exact:true});
  const step = name => page.locator('[data-step='+name+']').click();
  const mode = value => page.locator('input[value="blooming-garden.'+value+'"]');
  await page.locator("#draft-form select").first().selectOption("blooming-garden");
  await mode("vow").check();
  await step("couple");
  await field("Primer nombre").fill("Ana");
  await field("Segundo nombre").fill("Pablo");
  await field("Vuestra historia").fill("Nuestra <b>historia</b> propia");
  await field("Dedicatoria del sobre").fill("Una dedicatoria propia");
  await step("details");
  await page.locator("#translation-language").selectOption("en");
  await page.getByLabel(/^Vuestra historia · /).fill("Our wedding story");
  await step("day");
  await field("Nombre del lugar").first().fill("Finca de prueba");
  await field("Hora principal").fill("23:30");
  await page.locator("#draft-form select").selectOption("Europe/Madrid");
  await page.locator("#add-agenda").click();
  await field("Hora del punto 1").fill("22:30");
  await field("Actividad 1").fill("Cena propia");
  const frame = page.frameLocator("#example");
  async function show(value, count, viewport) {
    await page.setViewportSize(viewport);
    await step("collection");
    await mode(value).check();
    await page.locator("#show-example").click();
    await page.waitForFunction(()=>document.querySelector("#native-status").textContent.includes("personalizada"));
    await frame.locator("#open").press("Enter");
    await frame.locator("#scene").waitFor({state:"hidden"});
    assert.equal(await frame.locator("#names .bg-person").first().textContent(),"Ana");
    assert.equal(await frame.locator("#names .bg-person").last().textContent(),"Pablo");
    assert.equal(await frame.locator(".bg-story-copy h3 + p").textContent(),"Nuestra <b>historia</b> propia");
    assert.equal(await frame.locator(".bg-story-copy h3 + p b").count(),0);
    assert.match(await frame.locator(".bg-schedule").textContent(),/22:30.*Cena propia/);
    assert.match(await frame.locator(".bg-day-copy .bg-note").textContent(),/Finca de prueba/);
    if (value === "vow") assert.deepEqual(await frame.locator(".bg-monogram > i").allTextContents(),["A","P"]);
    const approvedPhotos = frame.locator("img[src^='data:image/jpeg']");
    assert.equal(await approvedPhotos.evaluateAll(images=>new Set(images.map(im=>im.src)).size),count);
    if (count) assert.equal(await approvedPhotos.first().evaluate(im=>im.style.objectPosition),"50% 50%");
    assert.equal(await frame.locator(".bg-core-clear").evaluate(button =>
      button.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true}))),false);
    assert.equal(await frame.locator("#bg-rsvp-form").evaluate(form =>
      form.dispatchEvent(new Event("submit",{bubbles:true,cancelable:true}))),false);
    await captureNativePreview(page,join(screenshotDir,value+"-"+viewport.width+".png"),viewport);
    await page.locator("#preview-language").selectOption("en");
    await frame.locator(".bg-story-copy h3 + p").filter({hasText:"Our wedding story"}).waitFor();
    assert.equal(await frame.locator("html").getAttribute("lang"),"en");
    await page.locator("#preview-language").selectOption("es");
    await page.locator("#show-example").click();
  }
  async function upload(photo) {
    await page.locator('input[type=file]').setInputFiles(photo);
    await page.waitForFunction(()=>!document.querySelector('input[type=file]').disabled);
  }
  const mobile = {width:390,height:900};
  const desktop = {width:1440,height:1000};
  await show("vow",0,mobile);
  await upload(photos[0]);
  await show("petal",1,mobile);
  await mode("bloom").check();
  assert.equal(await page.locator("#show-example").isDisabled(),true);
  await upload(photos[1]);
  await show("bloom",2,mobile);
  await upload(photos[2]);
  await show("vow",0,desktop);
  await show("petal",1,desktop);
  await show("bloom",2,desktop);
  await page.locator("#save").click();
  await page.waitForFunction(()=>document.querySelector("#save-status").textContent.includes("guardado"));
  await page.locator("#disconnect").click();
  await signIn();
  assert.equal(await page.locator('input[name=composition]:checked').inputValue(),"blooming-garden.bloom");
  await show("bloom",2,desktop);
  assert.deepEqual(errors,[]);
  console.log("Blooming Garden: all three pinned compositions, literal text, translations, native photos, read-only RSVP, recovery");
} finally {
  await browser.close();
}
