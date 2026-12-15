"""Measure browser-local quality; not production hosting certification."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys
url,axe,out=sys.argv[1:];rows=[]
names=['Mediterranean_Organic_V1.06','The_Keepsake_V1.06','The_Promise_V1.06']
with sync_playwright() as pw:
 b=pw.chromium.launch()
 for name in names:
  for width in [390,1440]:
   c=b.new_context(viewport={'width':width,'height':844},reduced_motion='reduce')
   p=c.new_page();failures=[];p.on('requestfailed',lambda r:failures.append(r.url));p.goto(url+'/'+name+'.html',wait_until='load')
   p.locator('#open').click();p.locator('#enter').click();p.evaluate('document.fonts.ready')
   p.evaluate("window.scrollTo(0,document.documentElement.scrollHeight)");p.evaluate("window.scrollTo(0,0)")
   p.add_script_tag(path=axe)
   a=p.evaluate("""async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return {violations:r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),incomplete:r.incomplete.map(v=>({id:v.id,nodes:v.nodes.length})),passes:r.passes.length}}""")
   perf=p.evaluate("""()=>{const n=performance.getEntriesByType('navigation')[0];const r=performance.getEntriesByType('resource');return {documentBytes:n.decodedBodySize,totalResourceTransfer:r.reduce((s,x)=>s+x.transferSize,0),resources:r.length,loadMs:Math.round(n.loadEventEnd-n.startTime),brokenImages:[...document.images].filter(i=>i.complete&&i.naturalWidth===0&&i.src).map(i=>i.src.split('/').pop()),fonts:[...document.fonts].filter(f=>f.status==='loaded').map(f=>[f.family,f.weight,f.style]),overflow:document.documentElement.scrollWidth>innerWidth}}""")
   rows.append({'composition':name,'width':width,'a11y':a,'performance':perf,'failedRequests':failures})
   c.close()
 b.close()
Path(out).write_text(json.dumps(rows,ensure_ascii=False,indent=2))
for r in rows:print('QUALITY',r['composition'],r['width'],'passes',r['a11y']['passes'],'violations',[(v['id'],len(v['nodes'])) for v in r['a11y']['violations']],'perf',r['performance']['documentBytes'],r['performance']['totalResourceTransfer'],r['performance']['loadMs'],'broken',len(r['performance']['brokenImages']),'failed',len(r['failedRequests']))
