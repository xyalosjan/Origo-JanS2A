from pathlib import Path
import json,hashlib
root=Path('WebBuild/Wasm')
desk=Path('desk.inc').read_text('utf-8-sig')
(root/'meny.html').write_text('<!doctype html><html lang="no"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Rally • Bordtennis</title><body>'+desk+'</body></html>',encoding='utf-8')
p=root/'index.html'
s=p.read_text('utf-8-sig')
s=s.split('<!--RALLYDESK-->')[0].split('</body>')[0]
p.write_text(s+'<!--RALLYDESK--><button id="pauseBtn" hidden>Ⅱ Pause</button>'+desk.replace('<div id="desk">','<div id="desk" hidden>')+'</body></html>',encoding='utf-8')
p=root/'wasm-loader.js'
s=p.read_text('utf-8-sig')
if '-RallySolo' not in s:
 s=s.replace("['-resx=' + canvas.width","[...(query.get('solo')==='1'?['-RallySolo','-RallyChannel='+(Number(query.get('channel'))|0),'-RallyFormat='+(Number(query.get('format'))|0),'-RallyLevel='+(Number(query.get('level'))|0)]:[]),'-resx=' + canvas.width")
p.write_text(s,encoding='utf-8')
assert '-RallySolo' in s
