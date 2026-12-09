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
                if mode!="story":
                    expect(page.locator(".postal-initials")).to_have_text("C / M")
                assert not errors, (mode,width,errors)
                print(f"{mode} {width}px PASS",flush=True)
                page.close()
        browser.close()
finally:
    server.shutdown()
    server.server_close()
