"""Phase 3: Story photo preview, original preservation, and layout evidence."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import threading, json, base64, re
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"qa-story"
OUT.mkdir(exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=ROOT))
threading.Thread(target=server.serve_forever,daemon=True).start()
results=[]
def fixture(page,w,h,i):
    # Derived from existing demo imagery; simulates dimensions, not genuine client photos.
    encoded=page.evaluate("""async ([w,h])=>{let im=new Image();im.src='../img/foto-demostracion.webp';await im.decode();let c=document.createElement('canvas');c.width=w;c.height=h;let s=Math.max(w/im.width,h/im.height),a=im.width*s,b=im.height*s;c.getContext('2d').drawImage(im,(w-a)/2,(h-b)/2,a,b);return c.toDataURL('image/png').split(',')[1]}""",[w,h])
    return {"name":f"qa-{i}-{w}x{h}.png","mimeType":"image/png","buffer":base64.b64decode(encoded)}
def state(img):
    return img.evaluate("i=>({src:i.src,fit:i.style.objectFit,pos:i.style.objectPosition,filter:i.style.filter})")
def open_settings(page):
    page.locator("#mc-open-panel").click()
    page.locator('[data-tab="settings"]').click()
    return page.locator("#mc-panel-content")
def labelled(panel,label,index=0,tag="select"):
    return panel.locator("label.mc-field").filter(has_text=label).locator(tag).nth(index)
try:
    with sync_playwright() as pw:
        for engine,widths in (("chromium",(320,390,768,1440)),("firefox",(390,)),("webkit",(390,))):
            browser=getattr(pw,engine).launch()
            for width in widths:
                page=browser.new_page(viewport={"width":width,"height":844},has_touch=width<=390)
                errors=[]
                page.on("pageerror",lambda e: errors.append(str(e)))
                page.goto(f"http://127.0.0.1:{server.server_port}/v4.1/index.html")
                page.locator("#open").click()
                expect(page.locator("#mail")).not_to_be_visible(timeout=10000)
                page.locator("#mc-stage").select_option("before")
                hero=page.locator("img.hero-photo")
                story=page.locator(".story-print img")
                page.wait_for_function("()=>[...document.querySelectorAll('img.hero-photo,.story-print img,[data-photo]')].every(i=>i.complete&&i.naturalWidth>0)")
                originals=page.locator("img.hero-photo,.story-print img,[data-photo]").evaluate_all("a=>a.map(i=>({src:i.src,fit:i.style.objectFit,pos:i.style.objectPosition,filter:i.style.filter}))")
                expect(page.locator(".hero-title h1")).not_to_have_class(re.compile("story-long-names"))
                panel=open_settings(page)
                uploads=panel.locator('input[type="file"]')
                expect(uploads).to_have_count(3)
                for i,(w,h) in enumerate(((540,810),(810,540),(480,480),(96,144))):
                    payload=fixture(page,w,h,i)
                    for slot,img,selector in ((0,hero,"img.hero-photo"),(1,story,".story-print img")):
                        previous=img.get_attribute("src")
                        uploads.nth(slot).set_input_files(payload)
                        page.wait_for_function("""([s,w,h,old])=>{let i=document.querySelector(s);return i.getAttribute('src')!==old&&i.src.startsWith('blob:')&&i.complete&&i.naturalWidth===w&&i.naturalHeight===h}""",arg=[selector,w,h,previous])
                        guidance=panel.locator('[data-photo-guidance="'+("cover" if slot==0 else "story")+'"]')
                        if min(w,h)<400:
                            expect(guidance).to_contain_text("Considera The Moment")
                        elif slot==0 and w>h:
                            expect(guidance).to_contain_text("Foto horizontal.")
                        else:
                            expect(guidance).to_contain_text("Revisa el encuadre")
                        labelled(panel,"Ajuste del marco",slot).select_option("contain")
                        labelled(panel,"Encuadre horizontal",slot,"input").evaluate("e=>{e.value=27;e.dispatchEvent(new Event('input',{bubbles:true}))}")
                        labelled(panel,"Encuadre vertical",slot,"input").evaluate("e=>{e.value=63;e.dispatchEvent(new Event('input',{bubbles:true}))}")
                        original_url=img.get_attribute("src")
                        assert state(img)["fit"]=="contain"
                        assert state(img)["pos"]=="27% 63%"
                        labelled(panel,"Tratamiento visual",slot).select_option("mono")
                        assert state(img)["filter"]=="grayscale(1)"
                        assert img.get_attribute("src")==original_url
                        labelled(panel,"Tratamiento visual",slot).select_option("warm")
                        assert "sepia" in state(img)["filter"]
                        labelled(panel,"Tratamiento visual",slot).select_option("original")
                        assert state(img)["filter"]==""
                        assert img.get_attribute("src")==original_url
                        labelled(panel,"Ajuste del marco",slot).select_option("cover")
                    page.locator("#mc-panel-close").click()
                    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
                    if width in (320,390):
                        page.locator(".hero-stage").screenshot(path=str(OUT/f"{engine}-{width}-{w}x{h}-hero.png"))
                        page.locator(".story-print").screenshot(path=str(OUT/f"{engine}-{width}-{w}x{h}-story.png"))
                    panel=open_settings(page)
                    uploads=panel.locator('input[type="file"]')
                    assert labelled(panel,"Ajuste del marco",0).input_value()=="cover"
                    assert labelled(panel,"Encuadre horizontal",0,"input").input_value()=="27"
                    if min(w,h)<400: expect(panel.locator('[data-photo-guidance="cover"]')).to_contain_text("Considera The Moment")
                extras=[fixture(page,w,h,i) for i,(w,h) in enumerate(((540,810),(810,540),(480,480),(96,144),(320,240),(240,320)))]
                uploads.nth(2).set_input_files(extras)
                expect(page.locator("#foto-extra-preview img")).to_have_count(6)
                page.wait_for_function("()=>[...document.querySelectorAll('#foto-extra-preview img')].every(i=>i.complete&&i.naturalWidth>0)")
                page.locator("#mc-panel-close").click()
                if width==390: page.locator("#foto-extra-preview").screenshot(path=str(OUT/f"{engine}-extras.png"))
                panel=open_settings(page)
                panel.get_by_role("button",name="Restaurar fotografías de demostración").click()
                expect(page.locator("#foto-extra-preview")).to_have_count(0)
                expect(panel.locator('[data-photo-guidance="cover"]')).to_contain_text("Puedes usar fotos de móvil.")
                restored=page.locator("img.hero-photo,.story-print img,[data-photo]").evaluate_all("a=>a.map(i=>({src:i.src,fit:i.style.objectFit,pos:i.style.objectPosition,filter:i.style.filter}))")
                assert restored==originals,(engine,width,"restore")
                # A fresh landscape upload uses full-photo framing by default.
                uploads=panel.locator('input[type="file"]')
                landscape=fixture(page,810,540,99)
                uploads.nth(0).set_input_files(landscape)
                page.wait_for_function("()=>{let i=document.querySelector('img.hero-photo');return i.src.startsWith('blob:')&&i.complete&&i.naturalWidth===810&&i.naturalHeight===540}")
                expect(labelled(panel,"Ajuste del marco",0)).to_have_value("contain")
                assert state(hero)["fit"]=="contain"
                expect(page.locator(".hero")).to_have_class(re.compile("story-full-photo"))
                page.locator("#mc-panel-close").click()
                layout=page.locator(".hero-stage").evaluate("""e=>{let p=e.querySelector(".hero-photo").getBoundingClientRect(),t=e.querySelector(".hero-title").getBoundingClientRect(),h=e.querySelector(".hero-head").getBoundingClientRect();return {gap:t.top-p.bottom,ordered:h.bottom<=p.top&&p.bottom<=t.top,ratio:p.width/p.height}}""")
                assert layout["ordered"] and 0<=layout["gap"]<=36 and abs(layout["ratio"]-1.5)<.05,(engine,width,layout)
                page.evaluate("window.scrollTo(0,0)")
                if width in (320,390):page.locator(".hero-stage").screenshot(path=str(OUT/f"{engine}-{width}-landscape-contained.png"))
                panel=open_settings(page)
                labelled(panel,"Ajuste del marco",0).select_option("cover")
                assert state(hero)["fit"]=="cover"
                expect(page.locator(".hero")).not_to_have_class(re.compile("story-full-photo"))
                panel.get_by_role("button",name="Restaurar fotografías de demostración").click()
                expect(page.locator(".hero")).not_to_have_class(re.compile("story-full-photo"))
                assert page.locator("img.hero-photo,.story-print img,[data-photo]").evaluate_all("a=>a.map(i=>({src:i.src,fit:i.style.objectFit,pos:i.style.objectPosition,filter:i.style.filter}))")==originals
                page.locator("#mc-panel-close").click()
                # Synthetic name stress: record actual clipping without disguising failures.
                title=page.locator(".hero-title h1")
                title.evaluate("e=>{e.replaceChildren(document.createTextNode('Alejandra María de los Ángeles &'),document.createElement('br'),document.createTextNode('Sebastián Alejandro'))}")
                expect(title).to_have_class(re.compile("story-long-names"))
                geometry=title.evaluate("""e=>{let h=e.closest('.hero-stage').getBoundingClientRect();let r=e.getBoundingClientRect();return {width:e.scrollWidth,clientWidth:e.clientWidth,withinStage:r.top>=h.top-1&&r.bottom<=h.bottom+1,horizontal:e.scrollWidth<=e.clientWidth+1}}""")
                if width in (320,390):page.locator(".hero-stage").screenshot(path=str(OUT/f"{engine}-{width}-long-names.png"))
                assert geometry["horizontal"] and geometry["withinStage"],(engine,width,"name geometry",geometry)
                assert not errors,(engine,width,errors)
                results.append({"engine":engine,"width":width,"photoPreview":"PASS","nameGeometry":geometry})
                print(engine,width,"PHOTO PASS; name geometry",geometry,flush=True)
                page.close()
            browser.close()
finally:
    (OUT/"results.json").write_text(json.dumps(results,indent=2))
    server.shutdown()
    server.server_close()
