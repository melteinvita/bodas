"""Evidence for the final artistic review; not a numeric certification."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import threading, json, os
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"qa-final-review"
OUT.mkdir(exist_ok=True)
AXE=Path(os.environ["AXE_PATH"]).resolve()
ROUTES={"story":"v4.1/index.html","moment":"v5/moment.html","essence":"v5/essence.html"}
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=ROOT))
threading.Thread(target=server.serve_forever,daemon=True).start()
BASE=f"http://127.0.0.1:{server.server_port}/"
results=[]
def scan(p,root):
    return p.evaluate("""async root=>{const r=await axe.run(root,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});const format=x=>({id:x.id,impact:x.impact,nodes:x.nodes.map(n=>({target:n.target,summary:n.failureSummary||n.any.map(a=>a.message).join('; ')}))});return {passes:r.passes.length,violations:r.violations.map(format),incomplete:r.incomplete.map(format)}}""",root)
def section(p,selector,name):
    node=p.locator(selector).first
    node.scroll_into_view_if_needed()
    node.evaluate("""async e=>{await Promise.all([...e.querySelectorAll('img')].map(i=>i.decode()))}""")
    p.screenshot(path=str(OUT/(name+"-viewport.png")),animations="disabled")
    node.screenshot(path=str(OUT/(name+".png")),animations="disabled")
try:
    with sync_playwright() as pw:
        for engine in ("chromium","firefox","webkit"):
            browser=getattr(pw,engine).launch()
            for mode,route in ROUTES.items():
                for lang in ("es","en","ca-ES-valencia"):
                    p=browser.new_page(viewport={"width":390,"height":844},device_scale_factor=2,has_touch=True,reduced_motion="reduce")
                    errors=[];p.on("pageerror",lambda e: errors.append(str(e)))
                    p.goto(BASE+route+"?lang="+lang,wait_until="domcontentloaded")
                    expect(p.locator("#mail")).to_be_visible()
                    expect(p.locator("#stage")).to_have_attribute("data-frame","1",timeout=10000)
                    p.add_script_tag(path=str(AXE))
                    env=scan(p,"#mail")
                    if engine=="chromium": p.locator("#mail").screenshot(path=str(OUT/f"{mode}-{lang}-envelope.png"))
                    p.locator("#open").click();expect(p.locator("#mail")).not_to_be_visible(timeout=8000)
                    p.locator("#mc-stage").select_option("before")
                    p.add_style_tag(content="#mc-tools,.compositions{display:none!important}")
                    inv=scan(p,"#invitation")
                    if engine=="chromium":
                        for name,selector in (("hero",".hero-stage"),("date","#fecha"),("story","#sec-story"),("venue","#lugar"),("schedule","#horarios"),("details","#detalles"),("postal",".keepsake-art")):
                            if p.locator(selector).count(): section(p,selector,f"{mode}-{lang}-{name}")
                    p.locator(".rsvp-quick").click();expect(p.locator("#reply-area")).to_be_visible()
                    rsvp=scan(p,"#asistencia")
                    if engine=="chromium": section(p,"#asistencia",f"{mode}-{lang}-rsvp")
                    item={"engine":engine,"mode":mode,"lang":lang,"axeEnvelope":env,"axeInvitation":inv,"axeRSVP":rsvp,"errors":errors}
                    results.append(item)
                    print(engine,mode,lang,"violations",sum(len(x["violations"]) for x in (env,inv,rsvp)),flush=True)
                    assert not errors,(engine,mode,lang,errors)
                    assert not any(x["violations"] for x in (env,inv,rsvp)),(engine,mode,lang,"axe violations")
                    assert not any(i["id"]=="aria-prohibited-attr" for x in (env,inv,rsvp) for i in x["incomplete"]),(engine,mode,lang,"ARIA group roles")
                    p.close()
            browser.close()
        browser=pw.chromium.launch()
        p=browser.new_page(viewport={"width":390,"height":844},reduced_motion="no-preference")
        p.goto(BASE+ROUTES["story"]+"?lang=es")
        p.locator("#open").click();expect(p.locator("#mail")).not_to_be_visible(timeout=8000)
        p.locator("#mc-stage").select_option("before")
        p.locator("#brindis").scroll_into_view_if_needed()
        p.wait_for_function("()=>{const v=document.querySelector('#toast-film');return v.currentTime>0}",timeout=12000)
        results.append({"engine":"chromium","mode":"story","check":"toast film plays after deferred preload","currentTime":p.locator("#toast-film").evaluate("v=>v.currentTime"),"status":"PASS"})
        p.close();browser.close()
finally:
    (OUT/"results.json").write_text(json.dumps(results,ensure_ascii=False,indent=2))
    server.shutdown();server.server_close()
