import sys,json,os
from pathlib import Path
sys.path.insert(0,str(Path('qa-deps').resolve()))
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe')
 for mode in ('moment','essence'):
  p=b.new_page(viewport={'width':390,'height':844})
  p.goto(os.environ.get('FOTO_QA_URL','http://127.0.0.1:8782/')+'v5/'+mode+'.html')
  p.locator('#skip-intro').click()
  print(mode,p.locator('h1').bounding_box(),list(json.loads(Path('pruebas-'+mode+'.json').read_text(encoding='utf8'))))
  p.screenshot(path=mode+'-portada-390.png')
