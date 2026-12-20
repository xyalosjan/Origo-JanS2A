# Bygger alle Fimbulnatt-modeller til GLB.
# Bruk (Blender 5.x):  blender -b -P tools/blender/build_all.py
# Alternativt via MCP for Blender: send innholdet i fn_lib.py + fn_models.py + kallet nederst.
import os, sys
here = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(here, "fn_lib.py"), encoding="utf-8").read() + "\n" + "".join("\n" + open(os.path.join(here, f), encoding="utf-8").read() for f in ("fn_models.py","fn_form.py","fn_ao.py","fn_hero2.py","fn_enemies2.py","fn_props.py","fn_ror.py","fn_ror_heroes.py","fn_ror_enemies.py","fn_ror2.py"))
ns = {"__name__": "fn_build"}
exec(compile(src, "fn_all", "exec"), ns)
out_dir = os.path.abspath(os.path.join(here, "..", "..", "assets", "models"))
os.makedirs(out_dir, exist_ok=True)
import base64
# Heltene (asa, eirik) bygges med fn_hero5.py mot et importert CC0-skjelett (se README).
names = ["myling", "draug", "jernvarg", "svartalv", "rotesopp", "skogtroll", "angerboda", "vulture", "bison", "dgun", "dheal", "dmis", "dinc", "chest", "altar"]
res = ns["run"](names)
for n, r in res.items():
    with open(os.path.join(out_dir, n + ".glb"), "wb") as f:
        f.write(base64.b64decode(r["b64"]))
    print(n, r["tris"], "trekanter", r["bytes"], "byte")
