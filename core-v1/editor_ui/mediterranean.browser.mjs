import {chromium} from "playwright";
import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
const event = JSON.parse((await readFile(process.argv[2],"utf8")).split("\n")[0]);
const twoPhotos = process.argv.slice(3);
const browser = await chromium.launch({headless:true});
try {
  const page = await browser.newPage({viewport:{width:390,height:900},reducedMotion:"reduce"});
  page.on("pageerror", error => console.error("Page error:", error.message));
  await page.goto("http://127.0.0.1:8097/");
  const signIn = async () => {
    await page.locator("#wedding").fill(event.id);
    await page.locator("#token").fill(event.couple_token);
    await page.locator("#access button").click();
    await page.locator("#studio").waitFor({state:"visible"});
    await page.locator("#draft-form input[name=composition]").first().waitFor({state:"visible"});
  };
  await signIn();
  await page.locator("#draft-form select").first().selectOption("mediterranean-organic");
  await page.locator('input[value="mediterranean-organic.promise"]').check();
  await page.locator('[data-step=couple]').click();
  await page.getByLabel("Primer nombre",{exact:true}).fill("Ana");
  await page.getByLabel("Segundo nombre",{exact:true}).fill("Pablo");
  await page.getByLabel("Bienvenida",{exact:true}).fill("Una bienvenida propia");
  await page.getByLabel("Vuestra historia",{exact:true}).fill("Nuestra <b>historia</b> propia");
  await page.getByLabel("Dedicatoria del sobre",{exact:true}).fill("Una dedicatoria propia");
  await page.getByLabel("T\u00edtulo de vuestra historia",{exact:true}).fill("Nuestro t\u00edtulo");
  await page.locator('[data-step=day]').click();
  await page.getByLabel("Nombre del lugar",{exact:true}).first().fill("Finca de prueba");
  await page.getByLabel("Hora principal",{exact:true}).fill("18:00");
  await page.locator('#add-agenda').click();
  await page.getByLabel("Hora del punto 1",{exact:true}).fill("19:00");
  await page.getByLabel("Actividad 1",{exact:true}).fill("Cena propia");
  await page.locator('[data-step=details]').click();
  await page.getByLabel("Despedida",{exact:true}).fill("Una despedida propia");
  async function show(mode) {
    await page.locator('[data-step=collection]').click();
    await page.locator('input[value="mediterranean-organic.'+mode+'"]').check();
    await page.locator("#show-example").click();
    await page.waitForFunction(()=>document.querySelector("#native-status").textContent.includes("personalizada"));
    const frame = page.frameLocator("#example");
    assert.match(await frame.locator("#intro h1").textContent(),/Ana.*Pablo/);
    await frame.locator("#skip").click();
    await frame.locator("#enter").click();
    assert.equal(await frame.locator("#invitation").getAttribute("data-mode"),mode);
    assert.equal(await frame.locator(".hero-copy > p").textContent(),"Una bienvenida propia");
    assert.equal(await frame.locator("#story-host p").first().textContent(),"Nuestra <b>historia</b> propia");
    assert.equal(await frame.locator("#story-host b").count(),0);
    assert.equal(await frame.locator("#story-host h2").first().textContent(),"Nuestro t\u00edtulo");
    assert.match(await frame.locator("#editor-private-places").textContent(),/Finca de prueba/);
    assert.match(await frame.locator("#timeline").textContent(),/Cena propia/);
    assert.equal(await frame.locator("[data-t=closing]").textContent(),"Una despedida propia");
    if (mode === "promise") assert.equal(await frame.locator("img[src^='data:image/jpeg']").count(),0);
    else assert.equal(await frame.locator("img[src^='data:image/jpeg']").count(),mode==="roots"?2:1);
    // The full page is not allowed to overflow mobile width.
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),true);
    await page.locator("#show-example").click();
  }
  await show("promise");
  for (const photo of twoPhotos) {
    await page.locator('input[type=file]').setInputFiles(photo);
    await page.waitForFunction(()=>!document.querySelector('input[type=file]').disabled);
  }
  await show("keepsake");
  await show("roots");
  await page.locator("#save").click();
  await page.waitForFunction(()=>!document.querySelector("#save").disabled && document.querySelector("#save-status").textContent.includes("guardado"));
  await page.locator("#disconnect").click();
  await signIn();
  assert.equal(await page.locator('input[name=composition]:checked').inputValue(),"mediterranean-organic.roots");
  await show("roots");
  console.log("Native Mediterranean editor: 3 real approved compositions, text, photo selection, safe literal rendering, save and recovery");
} finally { await browser.close(); }
