"""Cover refinement visual/geometry checks. QA-only screenshot isolation, no production changes."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import threading, json, os
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"qa-cover"
OUT.mkdir(exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=ROOT))
threading.Thread(target=server.serve_forever,daemon=True).start()
results=[]
try:
    with sync_playwright() as pw:
        for engine in ("chromium","firefox","webkit"):
            browser=getattr(pw,engine).launch()
            for mode in ("moment","essence"):
                for width in (320,390,768,1440):
                    page=browser.new_page(viewport={"width":width,"height":844},device_scale_factor=1,has_touch=width<=390)
                    errors=[]
                    page.on("pageerror",lambda e: errors.append(str(e)))
                    page.goto(f"http://127.0.0.1:{server.server_port}/v5/{mode}.html")
                    expect(page.locator("#mail")).to_be_visible()
                    page.locator("#open").click()
                    expect(page.locator("#mail")).not_to_be_visible(timeout=10000)
                    page.locator("#mc-stage").select_option("before")
                    # Hide QA-only chrome for a like-for-like visual artifact, not a guest-mode implementation.
                    page.add_style_tag(content="#mc-tools,.mc-tools,.compositions{display:none!important}")
                    hero=page.locator(".hero-stage")
                    title=hero.locator("h1")
                    expect(title).to_be_visible()
                    expect(hero.locator(".cover-date")).to_have_count(1)
                    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                    geometry=hero.evaluate("""e=>{let b=e.getBoundingClientRect();return [...e.querySelectorAll('h1,.cover-date,.hero-hint,.moment-print,.essence-emblem')].every(x=>{let r=x.getBoundingClientRect();return r.left>=b.left-1&&r.right<=b.right+1&&r.top>=b.top-1&&r.bottom<=b.bottom+1})}""")
                    assert geometry,(engine,mode,width,"geometry")
                    if mode=="moment":
                        img=hero.locator("img.hero-photo")
                        expect(img).to_be_visible()
                        assert img.evaluate("i=>i.complete&&i.naturalWidth>0")
                    else:
                        expect(hero.locator(".essence-emblem")).to_be_visible()
                        assert hero.locator("img").count()==0
                    hero.screenshot(path=str(OUT/f"{engine}-{mode}-{width}.png"))
                    if width==390:
                        page.locator('#invitation [data-mel-lang="en"]').first.click()
                        expect(page.locator("html")).to_have_attribute("lang","en")
                        expect(hero.locator(".hero-head")).to_contain_text("WE'RE GETTING MARRIED")
                        page.locator('#invitation [data-mel-lang="es"]').first.click()
                        # Stress names without altering the demo's actual data.
                        title.locator(".cover-name").first.evaluate("e=>e.textContent='Alejandra María de los Ángeles'")
                        title.locator(".cover-name").last.evaluate("e=>e.textContent='Sebastián Alejandro'")
                        assert hero.evaluate("e=>e.scrollWidth<=e.clientWidth+1")
                        assert title.evaluate("e=>e.scrollWidth<=e.clientWidth+1")
                        assert hero.evaluate("e=>{let b=e.getBoundingClientRect(),r=e.querySelector('.hero-hint').getBoundingClientRect();return r.bottom<=b.bottom+1}")
                        hero.screenshot(path=str(OUT/f"{engine}-{mode}-long-names.png"))
                        if mode=="moment":
                            for w,h in ((64,96),(96,64),(64,64)):
                                img.evaluate("""async(i,wh)=>{let c=document.createElement('canvas');c.width=wh[0];c.height=wh[1];c.getContext('2d').fillRect(0,0,c.width,c.height);let b=await new Promise(r=>c.toBlob(r));i.src=URL.createObjectURL(b);await i.decode()}""",[w,h])
                                assert img.evaluate("i=>i.clientWidth<=i.naturalWidth+1&&i.clientHeight<=i.naturalHeight+1"),(engine,w,h,"upscale")
                    assert not errors,(engine,mode,width,errors)
                    results.append({"engine":engine,"mode":mode,"width":width,"status":"PASS"})
                    print(engine,mode,width,"PASS",flush=True)
                    page.close()
            browser.close()
finally:
    (OUT/"results.json").write_text(json.dumps(results,indent=2))
    server.shutdown()
    server.server_close()
