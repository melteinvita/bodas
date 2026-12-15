"""Phase 8 locale and integration candidate. All records are fictional."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
from PIL import Image
import threading, json, re
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"qa-phase8"
OUT.mkdir(exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=ROOT))
threading.Thread(target=server.serve_forever,daemon=True).start()
BASE=f"http://127.0.0.1:{server.server_port}/"
ROUTES={"story":"v4.1/index.html","moment":"v5/moment.html","essence":"v5/essence.html"}
VAL="ca-ES-valencia"
KEY="mel-core-demo-2027-v1"
COPY={
 "es":{"lang":"es","open":"ABRIR INVITACIÓN","heading":"NOS CASAMOS","rsvp":"Confirmar asistencia ↗","submit":"Enviar mi respuesta ↗","menu":"Vegano","calendar":"Guárdalo en tu calendario ↗","title":"Boda de Clara y Martín (demo)","day":"Hoy nos casamos.","after":"Gracias por estar.","expired":"El periodo de disponibilidad de esta invitación ha terminado."},
 "en":{"lang":"en","open":"OPEN INVITATION","heading":"WE'RE GETTING MARRIED","rsvp":"RSVP ↗","menu":"Vegan","calendar":"Save to your calendar ↗","title":"Wedding of Clara and Martín (demo)"},
 VAL:{"lang":VAL,"open":"OBRI LA INVITACIÓ","heading":"ENS CASEM","rsvp":"Confirma l'assistència ↗","submit":"Envia la meua resposta ↗","menu":"Vegà","calendar":"Guarda-ho al teu calendari ↗","title":"Casament de Clara i Martín (demo)","day":"Hui ens casem.","after":"Gràcies per estar.","expired":"El període de disponibilitat d'esta invitació ha acabat."}
}
results=[]
def state(p): return p.evaluate("(k)=>JSON.parse(localStorage.getItem(k))",KEY)
def setlang(p,lang,root="#invitation"):
    p.locator(root+' [data-mel-lang="'+lang+'"]').first.click()
    expect(p.locator("html")).to_have_attribute("lang",lang)
    expect(p.locator(root+' [data-mel-lang="'+lang+'"]').first).to_have_attribute("aria-pressed","true")
def record(**data):
    results.append(data);print(json.dumps(data,ensure_ascii=False),flush=True)
def stage(p,value): p.locator("#mc-stage").select_option(value)
def check_locale(p,lang):
    t=COPY[lang]
    expect(p.locator(".rsvp-quick")).to_have_text(t["rsvp"])
    expect(p.locator("#calendar-btn")).to_have_text(t["calendar"])
    params=parse_qs(urlparse(p.locator("#calendar-btn").get_attribute("href")).query)
    assert params["text"]==[t["title"]] and params["ctz"]==["Europe/Madrid"] and params["dates"]==["20270619T183000/20270620T010000"],params
    expect(p.locator('#rsvp-menu option[value="Vegano"]')).to_have_text(t["menu"])
    if "submit" in t: expect(p.locator("#rsvp-submit")).to_have_text(t["submit"])
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
def open_reply(p):
    p.locator(".rsvp-quick").click()
    expect(p.locator("#reply-area")).to_be_visible()
try:
    with sync_playwright() as pw:
        for engine in ("chromium","firefox","webkit"):
            browser=getattr(pw,engine).launch()
            for mode,route in ROUTES.items():
                for width in (320,390,768,1440):
                    context=browser.new_context(viewport={"width":width,"height":844},device_scale_factor=2 if width<=390 else 1,has_touch=width<=390,reduced_motion="reduce",accept_downloads=True)
                    p=context.new_page();errors=[];failed=[]
                    p.on("pageerror",lambda e: errors.append(str(e)))
                    p.on("response",lambda r:failed.append([r.status,r.url]) if r.status>=400 and r.url.startswith(BASE) else None)
                    p.add_init_script('Object.defineProperty(navigator,"canShare",{value:()=>false})')
                    p.goto(BASE+route+"?lang=val",wait_until="domcontentloaded")
                    expect(p.locator("html")).to_have_attribute("lang",VAL)
                    expect(p.locator("#open")).to_have_text(COPY[VAL]["open"])
                    expect(p.locator("#mail .env-card .eyebrow")).to_have_text(COPY[VAL]["heading"])
                    for lang in ("en","es",VAL):
                        setlang(p,lang,"#mail")
                        expect(p.locator("#open")).to_have_text(COPY[lang]["open"])
                    p.locator("#open").click();expect(p.locator("#mail")).not_to_be_visible(timeout=8000)
                    assert p.evaluate("document.activeElement?.tagName")=="H1"
                    stage(p,"before");open_reply(p)
                    for lang in ("es","en",VAL):
                        setlang(p,lang);check_locale(p,lang)
                        if width==390: p.locator("#asistencia").screenshot(path=str(OUT/f"{engine}-{mode}-{lang}-rsvp.png"))
                        record(engine=engine,mode=mode,width=width,lang=lang,check="language, layout, RSVP and calendar",status="PASS")
                    if width==390:
                        p.locator("#rsvp-name").fill("Convidada QA")
                        p.locator("#rsvp-guests").select_option("2")
                        p.locator("#rsvp-companions input").first.fill("Convidada QA")
                        p.locator("#rsvp-consent").check();p.locator("#rsvp-submit").click()
                        expect(p.locator("#reply-status")).to_have_text("Indica noms diferents per a tots els assistents.")
                        p.locator("#rsvp-companions input").first.fill("Acompanyant QA")
                        p.locator("#rsvp-menu").select_option("Vegano")
                        p.locator("#rsvp-allergies").fill("Nous")
                        p.locator("#rsvp-submit").click()
                        expect(p.locator("#reply-status")).to_contain_text("2 plaça")
                        before=state(p)
                        for lang in ("en","es",VAL):
                            setlang(p,lang)
                            expect(p.locator("#rsvp-name")).to_have_value("Convidada QA")
                            expect(p.locator("#rsvp-menu")).to_have_value("Vegano")
                            assert state(p)==before
                        music=p.locator(".mc-music-card")
                        expect(music).to_contain_text("Quina cançó no pot faltar?")
                        music.locator("input").first.fill("September")
                        music.get_by_role("button",name="Guarda les meues cançons").click()
                        expect(music).to_contain_text("Peticions guardades.")
                        guest=p.locator("#mc-guest details")
                        guest.locator("summary").click()
                        guest.locator("textarea").first.fill("Un record fictici QA")
                        guest.get_by_role("button",name="Segella les meues paraules").click()
                        expect(guest).to_contain_text("Les teues paraules queden segellades")
                        stage(p,"day");expect(p.locator("#mc-day h2")).to_have_text("Hui ens casem.")
                        expect(p.locator("#mc-day")).to_contain_text("La teua taula")
                        stage(p,"after");expect(p.locator("#mc-day h2")).to_have_text("Gràcies per estar.")
                        with p.expect_download() as dl: p.locator("#save-keepsake").click()
                        with Image.open(dl.value.path()) as im: assert im.size==(1080,1350) and im.format=="PNG"
                        if mode=="essence":
                            labels=p.locator(".keepsake-art img").evaluate("""async i=>{const d=new DOMParser().parseFromString(await(await fetch(i.src)).text(),'image/svg+xml');return [...d.querySelectorAll('text')].map(e=>e.textContent)}""")
                            assert "UN DIA PER RECORDAR" in labels and "Una història que continua." in labels
                        stage(p,"anniversary");expect(p.locator("#mc-day h2")).to_have_text("Un any de nosaltres.")
                        stage(p,"expired");expect(p.locator("#invitation")).not_to_be_visible()
                        expect(p.locator("#mc-expired")).to_contain_text(COPY[VAL]["expired"])
                        stage(p,"before");open_reply(p)
                        p.locator("#rsvp-attending").select_option("No")
                        p.locator("#rsvp-consent").check();p.locator("#rsvp-submit").click()
                        expect(p.locator("#reply-status")).to_contain_text("0 plaça")
                        assert not any(x["attending"] for r in state(p)["responses"].values() for x in r["people"])
                        record(engine=engine,mode=mode,width=width,lang=VAL,check="RSVP editing, music, messages, lifecycle and actual PNG",status="PASS")
                    assert not errors and not failed,(engine,mode,width,errors,failed)
                    context.close()
                for width in (320,390):
                    context=browser.new_context(viewport={"width":width,"height":844},reduced_motion="reduce",accept_downloads=True)
                    p=context.new_page()
                    p.add_init_script('Object.defineProperty(navigator,"canShare",{value:()=>false})')
                    from urllib.parse import urlencode
                    a,b="María Fernanda de los Ángeles","Sebastián Alejandro de la Cruz"
                    p.goto(BASE+route+"?"+urlencode({"lang":"val","nombre1":a,"nombre2":b}))
                    p.locator("#open").click();expect(p.locator("#mail")).not_to_be_visible(timeout=8000)
                    stage(p,"before")
                    expect(p.locator(".hero-title h1")).to_contain_text(a)
                    expect(p.locator(".hero-title h1")).to_contain_text(b)
                    expect(p.locator("footer .signature")).to_have_text(a+" & "+b)
                    expect(p.locator("#asistencia .folio span:last-child")).to_have_text("Per a "+a+" & "+b)
                    expect(p.locator(".keepsake-type strong")).to_contain_text(a)
                    expect(p.locator(".keepsake-type strong")).to_contain_text(b)
                    assert parse_qs(urlparse(p.locator("#calendar-btn").get_attribute("href")).query)["text"]==["Casament de "+a+" i "+b+" (demo)"]
                    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"),(engine,mode,width,"identity overflow")
                    if mode=="story":
                        bg=p.locator(".hero-head span").first.evaluate("e=>getComputedStyle(e).backgroundColor")
                        assert bg.startswith("rgba(39, 30, 26, 0.78"),bg
                    p.locator(".hero-stage").screenshot(path=str(OUT/f"{engine}-{mode}-{width}-long-identity.png"))
                    with p.expect_download() as dl: p.locator("#save-keepsake").click()
                    with Image.open(dl.value.path()) as im: assert im.size==(1080,1350)
                    record(engine=engine,mode=mode,width=width,lang=VAL,check="long personalized identity, calendar and PNG",status="PASS")
                    context.close()
            browser.close()
finally:
    (OUT/"results.json").write_text(json.dumps(results,ensure_ascii=False,indent=2))
    server.shutdown();server.server_close()
