"""Phase 5: Essence visual baseline, URL identity and typographic adaptation."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlencode
import threading, json, re
from playwright.sync_api import sync_playwright, expect
from PIL import Image, ImageChops
import base64, io
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"qa-essence"
OUT.mkdir(exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=ROOT))
threading.Thread(target=server.serve_forever,daemon=True).start()
results=[]
cases=[
    ("default","Clara","Martín"),
    ("long","Alejandra María de los Ángeles","Sebastián Alejandro"),
    ("wide","Wanda","William"),
    ("very-long","María Fernanda de los Ángeles","Maximiliano Alejandro de la Cruz y del Valle"),
    ("accent","Ángela","Óscar"),
]
def geometry(page):
    return page.locator(".hero-stage").evaluate("""e=>{const b=e.getBoundingClientRect(),h=e.querySelector('h1'),r=h.getBoundingClientRect(),items=[...e.querySelectorAll('.hero-head,.essence-emblem,h1,.cover-date,.cover-vow,.hero-hint')].map(x=>x.getBoundingClientRect());return {contained:items.every(x=>x.left>=b.left-1&&x.right<=b.right+1&&x.top>=b.top-1&&x.bottom<=b.bottom+1),horizontal:h.scrollWidth<=h.clientWidth+1,height:r.height,stage:b.height,ordered:items.every((x,i)=>i===0||x.top>=items[i-1].bottom-1)}}""")
try:
    with sync_playwright() as pw:
        for engine,widths in (("chromium",(320,390,768,1440)),("firefox",(390,)),("webkit",(390,))):
            browser=getattr(pw,engine).launch()
            for width in widths:
                page=browser.new_page(viewport={"width":width,"height":844},has_touch=width<=390)
                page.add_init_script('Object.defineProperty(navigator,"canShare",{value:()=>false})')
                errors=[]
                page.on("pageerror",lambda e: errors.append(str(e)))
                for mode,a,b in cases:
                    query=urlencode({"nombre1":a,"nombre2":b,"lang":"es"}) if mode!="default" else "lang=es"
                    page.goto(f"http://127.0.0.1:{server.server_port}/v5/essence.html?{query}")
                    page.locator("#open").click()
                    expect(page.locator("#mail")).not_to_be_visible(timeout=10000)
                    page.locator("#mc-stage").select_option("before")
                    page.add_style_tag(content="#mc-tools,.compositions{display:none!important}")
                    hero=page.locator(".hero-stage")
                    title=hero.locator("h1")
                    expect(title.locator(".cover-name").first).to_have_text(a)
                    expect(title.locator(".cover-name").last).to_have_text(b)
                    expect(hero.locator(".seal-a")).to_have_text(a[0])
                    expect(hero.locator(".seal-b")).to_have_text(b[0])
                    expect(hero.locator("img")).to_have_count(0)
                    expect(page.locator("#sec-story img")).to_have_count(0)
                    expect(page.locator(".story-letter cite")).to_have_text(a)
                    expect(page.locator("footer .signature")).to_have_text(a+" & "+b)
                    expect(page.locator(".story-letter small")).to_have_text(a.upper()+" · PARA "+b.upper())
                    expect(page.locator(".keepsake-type strong")).to_contain_text(a)
                    expect(page.locator(".keepsake-type strong")).to_contain_text(b)
                    if mode in ("long","very-long"): expect(title).to_have_class(re.compile("essence-long-names"))
                    elif mode=="default": expect(title).not_to_have_class(re.compile("essence-long-names"))
                    g=geometry(page)
                    assert g["contained"] and g["horizontal"] and g["ordered"],(engine,width,mode,g)
                    if mode in ("long","very-long") and width<=390: assert g["height"]<=260,(engine,width,mode,g)
                    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
                    page.locator(".keepsake-art img").evaluate("i=>i.decode()")
                    if width<=390:
                        hero.screenshot(path=str(OUT/f"{engine}-{width}-{mode}-cover.png"))
                        if mode in ("default","long","very-long"):
                            page.locator("#sec-story").screenshot(path=str(OUT/f"{engine}-{width}-{mode}-letter.png"))
                            page.locator(".keepsake-art").screenshot(path=str(OUT/f"{engine}-{width}-{mode}-postal.png"))
                    image=page.locator(".keepsake-art img")
                    image.evaluate("i=>i.decode()")
                    postal=page.locator(".keepsake-type strong").evaluate("e=>({horizontal:e.scrollWidth<=e.clientWidth+1,height:e.getBoundingClientRect().height})")
                    assert image.evaluate("i=>i.naturalWidth===1080&&i.naturalHeight===1350&&i.src.startsWith(\'blob:\')"),(engine,width,mode,"editorial image")
                    labels=image.evaluate("""async i=>{const doc=new DOMParser().parseFromString(await (await fetch(i.src)).text(),"image/svg+xml");if(doc.querySelector("parsererror"))throw Error("Invalid postal SVG");return [...doc.querySelectorAll("text")].map(t=>t.textContent)}""")
                    assert labels[1:3]==[a[0],b[0]],(engine,width,mode,labels)
                    amp=labels.index("&")
                    assert " ".join(labels[3:amp])==a and " ".join(labels[amp+1:-2])==b,(engine,width,mode,labels)
                    if width==390 and mode in ("default","long","very-long"):
                        preview=image.evaluate("""i=>{const c=document.createElement("canvas");c.width=1080;c.height=1350;c.getContext("2d").drawImage(i,0,0,1080,1350);return c.toDataURL("image/png").split(",")[1]}""")
                        with page.expect_download(timeout=10000) as dl:
                            page.locator("#save-keepsake").click()
                        target=OUT/f"{engine}-{width}-{mode}-export.png"
                        dl.value.save_as(target)
                        with Image.open(target) as exported:
                            assert exported.size==(1080,1350) and exported.format=="PNG",(engine,mode,exported.size)
                            with Image.open(io.BytesIO(base64.b64decode(preview))) as displayed:
                                assert ImageChops.difference(exported.convert("RGB"),displayed.convert("RGB")).getbbox() is None,(engine,mode,"preview/export mismatch")
                        postal["export"]="1080x1350 PNG; identical pixels to preview"
                    assert postal["horizontal"],(engine,width,mode,postal)
                    if mode=="long":
                        page.locator('#invitation [data-mel-lang="en"]').first.click()
                        expect(page.locator("html")).to_have_attribute("lang","en")
                        expect(page.locator(".story-letter small")).to_have_text(a.upper()+" · TO "+b.upper())
                        page.locator('#invitation [data-mel-lang="es"]').first.click()
                        expect(page.locator(".story-letter small")).to_have_text(a.upper()+" · PARA "+b.upper())
                    if mode=="default":
                        page.add_style_tag(content="#mc-tools{display:flex!important}")
                        page.locator("#mc-open-panel").click()
                        page.locator('[data-tab="settings"]').click()
                        panel=page.locator("#mc-panel-content")
                        expect(panel).to_contain_text("The Essence · sin fotos")
                        expect(panel.locator('input[type="file"]')).to_have_count(0)
                        page.locator("#mc-panel-close").click()
                    assert not errors,(engine,width,mode,errors)
                    results.append({"engine":engine,"width":width,"case":mode,"status":"PASS","geometry":g,"postal":postal})
                    print(engine,width,mode,"PASS",flush=True)
                page.close()
            browser.close()
finally:
    (OUT/"results.json").write_text(json.dumps(results,indent=2))
    server.shutdown()
    server.server_close()
