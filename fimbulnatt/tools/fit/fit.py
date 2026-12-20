"""Tilpasser en Tripo-modell (egen, ferdig skinnet) til Fimbulnatt-skjelettet (Quaternius-rigg) slik at
spillets animasjonsklipp kan brukes. Bruk: python3 fit.py <modell.glb> <ut.glb> <donor.glb> [vapen.glb]
Metode: hvert Tripo-ledd får et segment (kilde-hode/hale -> mål-hode/hale) som gir en rotasjon + strekk;
toppunktene blandes med Tripos egne vekter (LBS), og vektene flyttes over på målskjelettet."""
import sys, json
import numpy as np
from glbio import Glb, Builder, write_glb, world_mats

CFG = {
    'sp': dict(torso=1.75, neck=1.9, head=1.65, clav=1.6, uarm=1.5, farm=1.5, hand=1.6, thigh=1.8, shin=1.8, foot=1.8),
}


def rot_between(a, b):
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b)
    v = np.cross(a, b); c = float(a @ b)
    if c < -0.9999:
        # 180 grader: velg vilkårlig ortogonal akse
        ax = np.cross(a, [1, 0, 0]);
        if np.linalg.norm(ax) < 1e-3: ax = np.cross(a, [0, 0, 1])
        ax /= np.linalg.norm(ax)
        return 2 * np.outer(ax, ax) - np.eye(3)
    vx = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
    return np.eye(3) + vx + vx @ vx / (1 + c)


MIXAMO = {'Hips': 'Hips', 'Spine': 'Spine', 'Spine1': 'Chest', 'Spine2': 'Chest2', 'Neck': 'Neck', 'Head': 'Head'}
for _s, _k in (('Left', 'L'), ('Right', 'R')):
    MIXAMO.update({_s + 'Shoulder': 'Clavicle.' + _k, _s + 'Arm': 'UpperArm.' + _k, _s + 'ForeArm': 'Forearm.' + _k,
                   _s + 'Hand': 'Hand.' + _k, _s + 'HandMiddle1': 'Fingers.' + _k, _s + 'UpLeg': 'Thigh.' + _k,
                   _s + 'Leg': 'Shin.' + _k, _s + 'Foot': 'Foot.' + _k, _s + 'ToeBase': 'Toe.' + _k})
    for _f in ('Thumb', 'Index', 'Ring', 'Pinky'):
        for _i in (1, 2, 3): MIXAMO[_s + 'Hand' + _f + str(_i)] = 'Thumb.' + _k
    for _i in (2, 3): MIXAMO[_s + 'HandMiddle' + str(_i)] = 'Thumb.' + _k


def fit(model, out, donor, weapon=None, sp=None, wscale=None, rename=None, tex_max=None):
    sp = dict(CFG['sp'], **(sp or {}))
    T = Glb(model); D = Glb(donor)
    tj = T.j; dj = D.j
    TW, _ = world_mats(tj); DW, _ = world_mats(dj)
    tsk = tj['skins'][0]; dsk = dj['skins'][0]
    tn = [tj['nodes'][i]['name'] for i in tsk['joints']]
    if rename: tn = [rename.get(n, n) for n in tn]
    dn = [dj['nodes'][i]['name'] for i in dsk['joints']]
    tpos = {n: TW[i][:3, 3].copy() for n, i in zip(tn, tsk['joints'])}
    dpos = {n: DW[i][:3, 3].copy() for n, i in zip(dn, dsk['joints'])}
    ankle = {}
    for s in 'LR':
        f = dpos['Foot.' + s]; ankle[s] = np.array([f[0], 0.09, f[2]])
    # ---- segmenter ----
    def mid(a, b): return (a + b) / 2
    segs = {}

    def seg(name, sh, st, dh, dt, s_perp):
        segs[name] = (np.array(sh, float), np.array(st, float), np.array(dh, float), np.array(dt, float), s_perp)
    shoulder_t = mid(tpos['UpperArm.L'], tpos['UpperArm.R'])
    shoulder_d = mid(dpos['UpperArm.L'], dpos['UpperArm.R'])
    seg('torso', tpos['Hips'], shoulder_t, dpos['Hips'], shoulder_d, sp['torso'])
    seg('neck', tpos['Neck'], tpos['Head'], dpos['Neck'], dpos['Head'], sp['neck'])
    hu = np.array([0, 0.06, 0])
    seg('head', tpos['Head'], tpos['Head'] + hu, dpos['Head'], dpos['Head'] + hu * 1.3, sp['head'])
    for s in 'LR':
        sg = 1 if s == 'L' else -1
        seg('clav' + s, tpos['Clavicle.' + s], tpos['UpperArm.' + s], np.array([0.04 * sg, 1.405, 0.055]), dpos['UpperArm.' + s], sp['clav'])
        seg('uarm' + s, tpos['UpperArm.' + s], tpos['Forearm.' + s], dpos['UpperArm.' + s], dpos['LowerArm.' + s], sp['uarm'])
        seg('farm' + s, tpos['Forearm.' + s], tpos['Hand.' + s], dpos['LowerArm.' + s], dpos['Wrist.' + s], sp['farm'])
        seg('hand' + s, tpos['Hand.' + s], tpos['Fingers.' + s], dpos['Wrist.' + s], dpos['Middle1.' + s], sp['hand'])
        seg('thigh' + s, tpos['Thigh.' + s], tpos['Shin.' + s], dpos['UpperLeg.' + s], dpos['LowerLeg.' + s], sp['thigh'])
        seg('shin' + s, tpos['Shin.' + s], tpos['Foot.' + s], dpos['LowerLeg.' + s], ankle[s], sp['shin'])
        fd = tpos['Toe.' + s] - tpos['Foot.' + s]
        seg('foot' + s, tpos['Foot.' + s], tpos['Toe.' + s], ankle[s], ankle[s] + fd * 1.8, sp['foot'])
    # Tripo-ledd -> (segment, målbein)
    mp = {'Root': None, 'Hips': ('torso', 'Hips'), 'Spine': ('torso', 'Torso'), 'Chest': ('torso', 'Chest'), 'Chest2': ('torso', 'Chest'),
          'Cape': ('torso', 'Hips'), 'CapeEnd': ('torso', 'Hips'), 'Tabard': ('torso', 'Hips'),
          'Neck': ('neck', 'Neck'), 'Head': ('head', 'Head')}
    for s in 'LR':
        mp.update({'Clavicle.' + s: ('clav' + s, 'Shoulder.' + s), 'UpperArm.' + s: ('uarm' + s, 'UpperArm.' + s),
                   'Forearm.' + s: ('farm' + s, 'LowerArm.' + s), 'Hand.' + s: ('hand' + s, 'Wrist.' + s),
                   'Fingers.' + s: ('hand' + s, 'Wrist.' + s), 'Thumb.' + s: ('hand' + s, 'Wrist.' + s),
                   'Thigh.' + s: ('thigh' + s, 'UpperLeg.' + s), 'Shin.' + s: ('shin' + s, 'LowerLeg.' + s),
                   'Foot.' + s: ('foot' + s, 'Foot.' + s), 'Toe.' + s: ('foot' + s, 'Foot.' + s)})
    # ---- transformer ----
    xf = {}
    for k, (sh, st, dh, dt, spp) in segs.items():
        ds = st - sh; dd = dt - dh
        R = rot_between(ds, dd)
        sa = np.linalg.norm(dd) / max(np.linalg.norm(ds), 1e-6)
        xf[k] = (sh, ds / np.linalg.norm(ds), dh, R, sa, spp)

    def apply(k, X):
        sh, d, dh, R, sa, spp = xf[k]
        u = X - sh; a = (u @ d)[:, None] * d[None, :]; p = u - a
        return dh + (a * sa + p * spp) @ R.T

    prim = tj['meshes'][0]['primitives'][0]
    P = T.acc(prim['attributes']['POSITION']).astype(np.float64)
    N = T.acc(prim['attributes']['NORMAL']).astype(np.float64)
    UV = T.acc(prim['attributes']['TEXCOORD_0'])
    IDX = T.acc(prim['indices']).reshape(-1)
    at = prim['attributes']; ks = sorted(k for k in at if k.startswith('JOINTS_'))
    Jall = np.concatenate([T.acc(at[k]).astype(int) for k in ks], 1); Wall = np.concatenate([T.acc(at['WEIGHTS_' + k[7:]]).astype(np.float64) for k in ks], 1)
    top = np.argsort(-Wall, 1)[:, :4]
    J = np.take_along_axis(Jall, top, 1); Wt = np.take_along_axis(Wall, top, 1)
    Wt = Wt / np.maximum(Wt.sum(1, keepdims=True), 1e-9)
    nv = len(P)
    newP = np.zeros_like(P); newN = np.zeros_like(N)
    # vekter -> målbein
    didx = {n: i for i, n in enumerate(dn)}
    Jo = np.zeros((nv, 4), int); Wo = np.zeros((nv, 4))
    cache = {}
    for c in range(4):
        for jn in np.unique(J[:, c]):
            m = (J[:, c] == jn) & (Wt[:, c] > 0)
            if not m.any(): continue
            name = tn[jn]
            tgt = mp.get(name)
            if tgt is None:
                tgt = ('torso', 'Hips')
            segk, bone = tgt
            w = Wt[m, c][:, None]
            newP[m] += w * apply(segk, P[m])
            sh, d, dh, R, sa, spp = xf[segk]
            newN[m] += w * (N[m] @ R.T)
    wsum = Wt.sum(1)[:, None]
    newP /= np.maximum(wsum, 1e-6); newN /= np.maximum(wsum, 1e-6)
    newN /= np.maximum(np.linalg.norm(newN, axis=1, keepdims=True), 1e-6)
    # sammensmeltede vekter
    for v in range(nv):
        acc = {}
        for c in range(4):
            if Wt[v, c] <= 0: continue
            segk, bone = mp.get(tn[J[v, c]]) or ('torso', 'Hips')
            acc[didx[bone]] = acc.get(didx[bone], 0) + Wt[v, c]
        items = sorted(acc.items(), key=lambda t: -t[1])[:4]
        tot = sum(w for _, w in items) or 1
        for c, (bj, w) in enumerate(items):
            Jo[v, c] = bj; Wo[v, c] = w / tot
    # ---- bygg GLB ----
    B = Builder()
    ibm = D.acc(dsk['inverseBindMatrices'])
    ibm_acc = B.add_acc(ibm.reshape(-1, 16), 'MAT4', 5126, target=None)
    B.accs[ibm_acc]['count'] = int(ibm.shape[0])
    pos = B.add_acc(newP.astype(np.float32), 'VEC3', 5126, minmax=True)
    nor = B.add_acc(newN.astype(np.float32), 'VEC3', 5126)
    uvA = B.add_acc(UV.astype(np.float32), 'VEC2', 5126)
    jA = B.add_acc(Jo.astype(np.uint16), 'VEC4', 5123)
    wA = B.add_acc(Wo.astype(np.float32), 'VEC4', 5126)
    iA = B.add_acc(IDX.astype(np.uint32), 'SCALAR', 5125, target=34963)
    img, mime = T.image_bytes(tj['textures'][tj['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source'])
    if tex_max:
        import io
        from PIL import Image
        im = Image.open(io.BytesIO(img)).convert('RGB'); im.thumbnail((tex_max, tex_max), Image.LANCZOS)
        bio = io.BytesIO(); im.save(bio, 'JPEG', quality=90); img = bio.getvalue(); mime = 'image/jpeg'
    ibv = B.add_bytes(img)
    j = {'asset': {'version': '2.0', 'generator': 'fimbulnatt fit.py'}, 'scene': 0, 'scenes': [{'nodes': dj['scenes'][0]['nodes']}],
         'nodes': json.loads(json.dumps(dj['nodes'])), 'skins': [dict(dsk, inverseBindMatrices=ibm_acc)],
         'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 33071}],
         'images': [{'bufferView': ibv, 'mimeType': mime}], 'textures': [{'sampler': 0, 'source': 0}],
         'materials': [{'name': 'body', 'doubleSided': True, 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0.0, 'roughnessFactor': 0.78}}]}
    mesh_node = [i for i, n in enumerate(j['nodes']) if 'mesh' in n][0]
    j['nodes'][mesh_node]['name'] = 'h6_hero'
    prims = [{'attributes': {'POSITION': pos, 'NORMAL': nor, 'TEXCOORD_0': uvA, 'JOINTS_0': jA, 'WEIGHTS_0': wA}, 'indices': iA, 'material': 0}]
    # ---- våpen fra Blender-eksport (samme skjelett) ----
    if weapon:
        Wp = Glb(weapon)
        wn = [Wp.j['nodes'][i]['name'] for i in Wp.j['skins'][0]['joints']]
        remap = np.array([didx[n] for n in wn])
        for pr in Wp.j['meshes'][0]['primitives']:
            at = pr['attributes']; mat = dict(Wp.j['materials'][pr['material']])
            mat.pop('name', None); mat['doubleSided'] = False
            j['materials'].append(mat)
            na = {}
            na['POSITION'] = B.add_acc(Wp.acc(at['POSITION']).astype(np.float32), 'VEC3', 5126, minmax=True)
            na['NORMAL'] = B.add_acc(Wp.acc(at['NORMAL']).astype(np.float32), 'VEC3', 5126)
            if 'COLOR_0' in at:
                c = Wp.acc(at['COLOR_0']).astype(np.float64)
                ct = Wp.j['accessors'][at['COLOR_0']]['componentType']
                if ct == 5123: c = c / 65535.0
                elif ct == 5121: c = c / 255.0
                na['COLOR_0'] = B.add_acc(c.astype(np.float32), 'VEC4' if c.shape[1] == 4 else 'VEC3', 5126)
            na['JOINTS_0'] = B.add_acc(remap[Wp.acc(at['JOINTS_0']).astype(int)].astype(np.uint16), 'VEC4', 5123)
            na['WEIGHTS_0'] = B.add_acc(Wp.acc(at['WEIGHTS_0']).astype(np.float32), 'VEC4', 5126)
            ia = B.add_acc(Wp.acc(pr['indices']).reshape(-1).astype(np.uint32), 'SCALAR', 5125, target=34963)
            prims.append({'attributes': na, 'indices': ia, 'material': len(j['materials']) - 1})
    j['meshes'] = [{'name': 'h6_hero', 'primitives': prims}]
    j['accessors'] = B.accs; j['bufferViews'] = B.bvs
    write_glb(out, j, B.chunks)
    return newP


if __name__ == '__main__':
    a = sys.argv
    fit(a[1], a[2], a[3], a[4] if len(a) > 4 else None)
