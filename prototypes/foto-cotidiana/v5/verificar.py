from pathlib import Path
src=Path('qa.py').read_text(encoding='utf-8-sig')
for mode in ('moment','essence'):
 code=src.replace('v4.1/index.html','v5/'+mode+'.html').replace('story-',mode+'-').replace('pruebas.json','pruebas-'+mode+'.json')
 exec(compile(code,mode,'exec'),{})
