"""Rebuild the CC0 anatomy input for open.py. Run from Blender or Python 3."""
from pathlib import Path
import urllib.request, json, sys
dest=Path(__file__).resolve().parents[2]/'RallyStudio'
dest.mkdir(exist_ok=True)
source='https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data/3dobjs/base.obj'
data=Path(sys.argv[1]).read_text() if len(sys.argv)==2 else urllib.request.urlopen(source,timeout=30).read().decode()
assert 'explicitly released as CC0' in data
points=[];faces=[];group=''
for l in data.splitlines():
 if l.startswith('g '):group=l[2:].strip()
 if l.startswith('v '):points.append([round(float(v)*2500) for v in l.split()[1:]])
 if l.startswith('f ') and group=='body':faces.append([int(v.split('/')[0])-1 for v in l.split()[1:]])
assert len(faces)==13378 and max(map(max,faces))==13379
(dest/'anatomy.json').write_text(json.dumps([points,faces]))
