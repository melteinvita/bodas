"""Phase 7 baseline: local resource measurements and accessibility, no production claims."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import threading, json, time, os
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"qa-phase7"
OUT.mkdir(exist_ok=True)
AXE=Path(os.environ["AXE_PATH"]).resolve()
ROUTES={"story":"v4.1/index.html","moment":"v5/moment.html","essence":"v5/essence.html"}
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=ROOT))
threading.Thread(target=server.serve_forever,daemon=True).start()
BASE=f"http://127.0.0.1:{server.server_port}/"
results=[]
def resources(p):
    return p.evaluate("""()=>{const entries=performance.getEntriesByType('resource');const nav=performance.getEntriesByType('navigation')[0];const group={};for(const e of entries){const u=new URL(e.name);if(u.origin!==location.origin)continue;const k=u.pathname.includes('/img/sobre/')?'envelope':e.initiatorType;const g=group[k]??={count:0,encodedBytes:0,transferBytes:0};g.count++;g.encodedBytes+=e.encodedBodySize;g.transferBytes+=e.transferSize}return {groups:group,navigation:{domContentLoaded:nav.domContentLoadedEventEnd,load:nav.loadEventEnd,encodedBytes:nav.encodedBodySize,transferBytes:nav.transferSize},resources:entries.length}}""")
def audit(p,root):
    p.add_script_tag(path=str(AXE))
    return p.evaluate("""async root=>{const r=await axe.run(root,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return {passes:r.passes.length,incomplete:r.incomplete.map(x=>({id:x.id,nodes:x.nodes.length})),violations:r.violations.map(x=>({id:x.id,impact:x.impact,description:x.description,nodes:x.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))}}""",root)
def entry(p,mode):
    p.goto(BASE+ROUTES[mode]+"?lang=es",wait_until="domcontentloaded")
    expect(p.locator("#mail")).to_be_visible()
def record(item):
    results.append(item)
    print(json.dumps({k:v for k,v in item.items() if k not in ("axeEnvelope","axeInvitation","axeRSVP")},ensure_ascii=False),flush=True)
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch()
        for mode in ROUTES:
            for width in (320,390,1440):
                context=browser.new_context(viewport={"width":width,"height":844},reduced_motion="no-preference")
                p=context.new_page();errors=[]
                p.on("pageerror",lambda e: errors.append(str(e)))
                p.add_init_script("""(()=>{window.__phase7={lcp:null,cls:0};try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.__phase7.lcp=e.startTime}).observe({type:"largest-contentful-paint",buffered:true})}catch{}try{new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__phase7.cls+=e.value}).observe({type:"layout-shift",buffered:true})}catch{}})()""")
                entry(p,mode)
                # Record fixed observation window on a cold browser context, not a Lighthouse score.
                p.wait_for_timeout(2000)
                before=resources(p)
                paint=p.evaluate("""()=>({fcp:performance.getEntriesByName("first-contentful-paint")[0]?.startTime??null,lcp:window.__phase7.lcp,cls:window.__phase7.cls})""")
                env=audit(p,"#mail")
                focus=[]
                for _ in range(10):
                    p.keyboard.press("Tab")
                    focus.append(p.evaluate("()=>({inside:!!document.activeElement?.closest('#mail'),tag:document.activeElement?.tagName,id:document.activeElement?.id})"))
                t=time.monotonic();p.locator("#open").click()
                expect(p.locator("#mail")).not_to_be_visible(timeout=8000)
                elapsed=round((time.monotonic()-t)*1000)
                focused=p.evaluate("()=>document.activeElement?.tagName")
                p.locator("#mc-stage").select_option("before")
                inv=audit(p,"#invitation")
                p.locator(".rsvp-quick").click()
                expect(p.locator("#reply-area")).to_be_visible()
                rsvp=audit(p,"#asistencia")
                p.screenshot(path=str(OUT/f"{mode}-{width}-rsvp.png"))
                p.locator("footer").scroll_into_view_if_needed()
                p.wait_for_timeout(1000)
                after=resources(p)
                assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"),(mode,width,"overflow")
                assert not errors,(mode,width,errors)
                assert not any(x["violations"] for x in (env,inv,rsvp)),(mode,width,"automated WCAG violations",env["violations"],inv["violations"],rsvp["violations"])
                record({"mode":mode,"width":width,"scenario":"normal","paintBeforeOpen":paint,"before":before,"after":after,"openingMs":elapsed,"openingResult":p.locator("#stage").get_attribute("data-result"),"focusAfterOpen":focused,"tabFocus":focus,"axeEnvelope":env,"axeInvitation":inv,"axeRSVP":rsvp})
                context.close()
            for scenario in ("reduced","missing-frame","slow-network"):
                context=browser.new_context(viewport={"width":390,"height":844},reduced_motion="reduce" if scenario=="reduced" else "no-preference")
                p=context.new_page();errors=[];p.on("pageerror",lambda e:errors.append(str(e)))
                if scenario=="missing-frame": p.route("**/img/sobre/20.webp",lambda r:r.abort())
                if scenario=="slow-network":
                    cdp=context.new_cdp_session(p)
                    cdp.send("Network.enable")
                    cdp.send("Network.emulateNetworkConditions",{"offline":False,"latency":150,"downloadThroughput":200000,"uploadThroughput":75000,"connectionType":"cellular3g"})
                entry(p,mode)
                t=time.monotonic();p.locator("#open").click()
                expect(p.locator("#mail")).not_to_be_visible(timeout=8000)
                elapsed=round((time.monotonic()-t)*1000)
                if scenario!="slow-network": assert p.locator("#stage").get_attribute("data-result")!="animated",(mode,scenario)
                assert elapsed<8000,(mode,scenario,"opening timeout",elapsed)
                assert p.evaluate("()=>document.activeElement?.tagName")== "H1",(mode,scenario,"focus")
                assert not errors,(mode,scenario,errors)
                record({"mode":mode,"width":390,"scenario":scenario,"openingMs":elapsed,"result":p.locator("#stage").get_attribute("data-result")})
                context.close()
        browser.close()
        # Keyboard alternative is exercised in all engines without altering the approved sequence.
        for engine in ("chromium","firefox","webkit"):
            browser=getattr(pw,engine).launch()
            for mode in ROUTES:
                p=browser.new_page(viewport={"width":390,"height":844})
                entry(p,mode)
                p.keyboard.press("Escape")
                expect(p.locator("#mail")).not_to_be_visible(timeout=8000)
                assert p.evaluate("()=>document.activeElement?.tagName")=="H1",(engine,mode,"escape focus")
                record({"mode":mode,"engine":engine,"scenario":"keyboard escape","status":"PASS"})
                p.close()
            browser.close()
finally:
    (OUT/"results.json").write_text(json.dumps(results,ensure_ascii=False,indent=2))
    server.shutdown();server.server_close()
