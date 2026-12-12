"""Phase 4 baseline: actual local uploads, print scaling, optional memory and names."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import threading, json, io, re
from PIL import Image, ImageOps
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"qa-moment"
OUT.mkdir(exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=ROOT))
threading.Thread(target=server.serve_forever,daemon=True).start()
results=[]
cases=((600,900,"JPEG"),(900,600,"WEBP"),(500,500,"PNG"),(96,144,"JPEG"),(144,96,"PNG"),(64,64,"WEBP"))
source=Image.open(ROOT/"img/foto-demostracion.webp").convert("RGB")
def fixture(w,h,fmt):
    buffer=io.BytesIO()
    ImageOps.fit(source,(w,h)).save(buffer,format=fmt)
    ext={"JPEG":"jpg","PNG":"png","WEBP":"webp"}[fmt]
    return {"name":f"qa-{w}x{h}.{ext}","mimeType":"image/"+("jpeg" if fmt=="JPEG" else ext),"buffer":buffer.getvalue()}
def open_settings(page):
    page.locator("#mc-open-panel").click()
    page.locator('[data-tab="settings"]').click()
    return page.locator("#mc-panel-content")
def state(img):
    return img.evaluate("i=>({src:i.src,fit:i.style.objectFit,pos:i.style.objectPosition,filter:i.style.filter})")
try:
    with sync_playwright() as pw:
        for engine,widths in (("chromium",(320,390,768,1440)),("firefox",(390,)),("webkit",(390,))):
            browser=getattr(pw,engine).launch()
            for width in widths:
                page=browser.new_page(viewport={"width":width,"height":844},has_touch=width<=390)
                errors=[]
                page.on("pageerror",lambda e: errors.append(str(e)))
                page.goto(f"http://127.0.0.1:{server.server_port}/v5/moment.html")
                page.locator("#open").click()
                expect(page.locator("#mail")).not_to_be_visible(timeout=10000)
                page.locator("#mc-stage").select_option("before")
                hero=page.locator(".hero-stage")
                img=hero.locator("img.hero-photo")
                page.wait_for_function("()=>{let i=document.querySelector('img.hero-photo');return i.complete&&i.naturalWidth>0}")
                original=state(img)
                observations=[]
                for w,h,fmt in cases:
                    panel=open_settings(page)
                    uploads=panel.locator('input[type="file"]')
                    expect(uploads).to_have_count(2)
                    previous=img.get_attribute("src")
                    uploads.first.set_input_files(fixture(w,h,fmt))
                    page.wait_for_function("""([w,h,old])=>{let i=document.querySelector('img.hero-photo');return i.getAttribute('src')!==old&&i.src.startsWith('blob:')&&i.complete&&i.naturalWidth===w&&i.naturalHeight===h}""",arg=[w,h,previous])
                    fit=panel.locator("label.mc-field").filter(has_text="Ajuste del marco").locator("select").first
                    expect(fit).to_have_value("contain")
                    if min(w,h)<160:
                        expect(hero.locator(".moment-print")).to_have_class(re.compile("moment-miniature"))
                    else:
                        expect(hero.locator(".moment-print")).not_to_have_class(re.compile("moment-miniature"))
                    if min(w,h)<80:
                        expect(hero.locator(".moment-print")).to_have_class(re.compile("moment-pocket-print"))
                    else:
                        expect(hero.locator(".moment-print")).not_to_have_class(re.compile("moment-pocket-print"))
                    page.locator("#mc-panel-close").click()
                    g=img.evaluate("""i=>{let b=i.getBoundingClientRect();return {width:i.clientWidth,height:i.clientHeight,ratio:i.clientWidth/i.clientHeight,visible:b.width>0&&b.height>0}}""")
                    assert g["visible"] and g["width"]<=w+1 and g["height"]<=h+1,(engine,width,w,h,g)
                    assert abs(g["ratio"]-w/h)<.06,(engine,width,w,h,g)
                    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
                    if width in (320,390):
                        hero.screenshot(path=str(OUT/f"{engine}-{width}-{w}x{h}-{fmt}.png"))
                    if min(w,h)<80:
                        pocket=hero.locator(".moment-print").evaluate("e=>({w:e.offsetWidth,h:e.offsetHeight})")
                        assert pocket["w"]<=185 and pocket["h"]<=180,(engine,width,pocket)
                        stage=hero.evaluate("""e=>{let b=e.getBoundingClientRect(),h=e.querySelector('.hero-head').getBoundingClientRect(),t=e.querySelector('.hero-title').getBoundingClientRect();return {height:b.height,top:h.top-b.top,bottom:b.bottom-t.bottom}}""")
                        if width<=390:
                            assert stage["height"]<=580 and 0<=stage["top"]<=120 and 0<=stage["bottom"]<=120,(engine,width,stage)
                        g["pocket"]=pocket
                        g["pocketStage"]=stage
                    observations.append({"w":w,"h":h,"format":fmt,"rendered":g})
                panel=open_settings(page)
                uploads=panel.locator('input[type="file"]')
                treatment=panel.locator("label.mc-field").filter(has_text="Tratamiento visual").locator("select").first
                for option,filter_value in (("mono","grayscale(1)"),("warm","sepia(0.18) saturate(0.9)"),("original",original["filter"])):
                    treatment.select_option(option)
                    assert state(img)["filter"]==filter_value,(engine,width,option,state(img))
                payloads=[fixture(144,96,"PNG"),fixture(96,144,"JPEG"),fixture(500,500,"WEBP")]
                gallery_geometry=[]
                for count in (1,2,3):
                    uploads.last.set_input_files(payloads[:count])
                    expect(page.locator("#foto-extra-preview img")).to_have_count(count)
                    page.wait_for_function("()=>[...document.querySelectorAll('#foto-extra-preview img')].every(i=>i.complete&&i.naturalWidth>0)")
                    page.locator("#mc-panel-close").click()
                    gallery=page.locator("#foto-extra-preview")
                    extra_geometry=gallery.locator("img").evaluate_all("a=>a.map(i=>({w:i.clientWidth,h:i.clientHeight,nw:i.naturalWidth,nh:i.naturalHeight}))")
                    assert all(0<g["w"]<=g["nw"]+1 and 0<g["h"]<=g["nh"]+1 for g in extra_geometry),(engine,width,extra_geometry)
                    layout=gallery.evaluate("""e=>{let b=e.getBoundingClientRect(),r=[...e.children].map(x=>x.getBoundingClientRect());return {contained:r.every(x=>x.left>=b.left-4&&x.right<=b.right+4),pair: r.length<2||r[0].right<=r[1].left+1,third:r.length<3||r[2].top>=Math.max(r[0].bottom,r[1].bottom)-1}}""")
                    if width in (320,390):gallery.screenshot(path=str(OUT/f"{engine}-{width}-extra-{count}.png"))
                    geometry_detail=gallery.evaluate("""e=>({gallery:e.getBoundingClientRect().toJSON(),figures:[...e.children].map(x=>x.getBoundingClientRect().toJSON())})""")
                    assert all(layout.values()),(engine,width,count,layout,geometry_detail)
                    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
                    gallery_geometry.append({"count":count,"images":extra_geometry,"layout":layout})
                    panel=open_settings(page)
                    uploads=panel.locator('input[type="file"]')
                panel.get_by_role("button",name="Restaurar fotografías de demostración").click()
                expect(page.locator("#foto-extra-preview")).to_have_count(0)
                assert state(img)==original,(engine,width,"restore")
                expect(hero.locator(".moment-print")).not_to_have_class(re.compile("moment-miniature|moment-pocket-print"))
                page.locator("#mc-panel-close").click()
                title=hero.locator("h1")
                title.locator(".cover-name").first.evaluate("e=>e.textContent='Alejandra María de los Ángeles &'")
                title.locator(".cover-name").last.evaluate("e=>e.textContent='Sebastián Alejandro'")
                name_geometry=title.evaluate("""e=>({horizontal:e.scrollWidth<=e.clientWidth+1,height:e.getBoundingClientRect().height,stageHeight:e.closest('.hero-stage').getBoundingClientRect().height})""")
                expect(title).to_have_class(re.compile("moment-long-names"))
                assert name_geometry["horizontal"] and name_geometry["height"]<=(200 if width<=390 else 260),(engine,width,name_geometry)
                if width in (320,390): hero.screenshot(path=str(OUT/f"{engine}-{width}-long-names.png"))
                assert not errors,(engine,width,errors)
                results.append({"engine":engine,"width":width,"status":"PASS","uploads":observations,"extra":extra_geometry,"gallery":gallery_geometry,"names":name_geometry})
                print(engine,width,"PASS",flush=True)
                page.close()
            browser.close()
finally:
    (OUT/"results.json").write_text(json.dumps(results,indent=2))
    server.shutdown()
    server.server_close()
