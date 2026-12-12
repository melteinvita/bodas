"""V5.2 regression checks; no network services or real guest data."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import threading
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "qa-v52"
OUT.mkdir(exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=ROOT))
threading.Thread(target=server.serve_forever, daemon=True).start()
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for mode, route in (("story","v4.1/index.html"),("moment","v5/moment.html"),("essence","v5/essence.html")):
            for width in (320,390,1440):
                page = browser.new_page(viewport={"width":width,"height":844}, accept_downloads=True)
                errors=[]
                page.on("pageerror", lambda e: errors.append(str(e)))
                page.add_init_script('Object.defineProperty(navigator,"canShare",{value:()=>false})')
                page.goto(f"http://127.0.0.1:{server.server_port}/{route}")
                expect(page.locator("#mail")).to_be_visible()
                page.screenshot(path=str(OUT/f"{mode}-{width}-sobre.png"))
                page.locator("#open").click()
                expect(page.locator("#mail")).not_to_be_visible(timeout=8000)
                page.locator("#mc-stage").select_option("before")
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (mode,width,"overflow")
                if mode=="essence":
                    expect(page.locator(".essence-emblem")).to_be_visible()
                    assert page.locator("img.hero-photo").count()==0
                else:
                    expect(page.locator("img.hero-photo")).to_be_visible()
                    assert page.locator("img.hero-photo").evaluate("i=>i.complete && i.naturalWidth>0")
                page.locator(".hero-stage").scroll_into_view_if_needed()
                page.screenshot(path=str(OUT/f"{mode}-{width}-portada.png"))
                page.locator(".rsvp-quick").click()
                expect(page.locator("#reply-area")).to_be_visible()
                page.locator("#rsvp-name").fill("Invitada QA")
                page.locator("#rsvp-consent").check()
                page.locator("#rsvp-submit").click()
                expect(page.locator("#reply-status")).to_contain_text("guardad")
                page.locator("#reply-status").scroll_into_view_if_needed()
                page.screenshot(path=str(OUT/f"{mode}-{width}-rsvp.png"))
                with page.expect_download() as download:
                    page.locator("#save-keepsake").click()
                assert download.value.suggested_filename.endswith(".png")
                if mode=="moment":
                    expect(page.locator(".postal-initials")).to_have_text("C / M")
                elif mode=="essence":
                    labels=page.locator(".keepsake-art img").evaluate("""async i=>{await i.decode();const doc=new DOMParser().parseFromString(await (await fetch(i.src)).text(), "image/svg+xml");if(doc.querySelector("parsererror"))throw Error("Invalid postal SVG");return [...doc.querySelectorAll("text")].map(e=>e.textContent)}""")
                    assert all(s in labels for s in ("C","M","Clara","Martín","&")),(mode,width,labels)
                if width==390:
                    page.locator('#invitation [data-mel-lang="en"]').first.click()
                    expect(page.locator("html")).to_have_attribute("lang","en")
                    expect(page.locator(".rsvp-quick")).to_have_text("RSVP ↗")
                    page.locator('#invitation [data-mel-lang="es"]').first.click()
                    page.locator("#mc-open-panel").click()
                    page.locator('[data-tab="settings"]').click()
                    panel=page.locator("#mc-panel-content")
                    expect(panel).to_contain_text("Composición y fotos de portada")
                    if mode=="essence":
                        assert panel.locator('input[type="file"]').count()==0
                    else:
                        uploads=panel.locator('input[type="file"]')
                        uploads.first.set_input_files(ROOT/"img/foto-demostracion.webp")
                        expect(page.locator("img.hero-photo")).to_have_attribute("src", __import__("re").compile(r"^blob:"))
                        uploads.last.set_input_files([ROOT/"img/foto-demostracion.webp"]*(2 if mode=="story" else 1))
                        expect(page.locator("#foto-extra-preview img")).to_have_count(2 if mode=="story" else 1)
                        panel.get_by_role("button",name="Restaurar fotografías de demostración").click()
                        expect(page.locator("#foto-extra-preview")).to_have_count(0)
                        assert not page.locator("img.hero-photo").get_attribute("src").startswith("blob:")
                    page.locator("#mc-panel-close").click()
                    assert page.evaluate("FOTO_WEDDING_START")== "2027-06-19T18:30:00+02:00"
                assert not errors, (mode,width,errors)
                print(f"{mode} {width}px PASS",flush=True)
                page.close()
        browser.close()
finally:
    server.shutdown()
    server.server_close()
