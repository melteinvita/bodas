from PIL import Image,ImageChops,ImageStat
from pathlib import Path
import json,sys
root=Path(sys.argv[1]); res={}
for comp in ['roots','keepsake','promise']:
 a,b=[Image.open(root/(name+'-'+comp+'.png')).convert('RGB') for name in ['baseline','candidate']]
 assert a.size==b.size
 diff=ImageChops.difference(a,b)
 stats=ImageStat.Stat(diff)
 pct=sum(1 for v in diff.convert('L').getdata() if v>12)/(a.width*a.height)*100
 res[comp]={'dimensions':a.size,'mean_abs_rgb':stats.mean,'pixels_over_12_percent':pct}
(root/'visual-diff.json').write_text(json.dumps(res,indent=2));print('visual diff',json.dumps(res))
