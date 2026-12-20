"""Bygger et spillklart helt-GLB fra en ferdig riggt Hyper3D/Rodin-modell (Mixamo-navn) UTEN å vri mesh-en inn på et annet skjelett.
Modellen beholder sine egne proporsjoner og sitt eget skjelett. Quaternius-animasjonene (asa.glb, CC0) flyttes over på skjelettet
som ferdige klipp (retargeting i verdensrom: retning-for-retning), slik at spillet kan spille dem direkte.
Bruk: python3 retarget.py <riggetModell.glb> <ut.glb> [høyde=1.78] [tex=1024]"""
import sys, json
import numpy as np
from glbio import Glb, Builder, write_glb, world_mats, local_mat

FPS = 24
DONOR_ANIMS = '../../assets/models/asa.glb'

# Mixamo -> Fimbulnatt-navn (så våpen, hjelmer osv. finner 'Head', 'Chest', 'WristR' ...)
REN = {'Hips': 'Hips', 'Spine': 'Abdomen', 'Spine1': 'Torso', 'Spine2': 'Chest', 'Neck': 'Neck', 'Head': 'Head'}
for S, K in (('Left', 'L'), ('Right', 'R')):
    REN.update({S + 'Shoulder': 'Shoulder.' + K, S + 'Arm': 'UpperArm.' + K, S + 'ForeArm': 'LowerArm.' + K, S + 'Hand': 'Wrist.' + K,
                S + 'UpLeg': 'UpperLeg.' + K, S + 'Leg': 'LowerLeg.' + K, S + 'Foot': 'Foot.' + K, S + 'ToeBase': 'PT.' + K})
    for F in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky'):
        for i in (1, 2, 3):
            REN[S + 'Hand' + F + str(i)] = F + str(i) + '.' + K
CHILD = {'Hips': 'Abdomen', 'Abdomen': 'Torso', 'Torso': 'Chest', 'Chest': 'Neck', 'Neck': 'Head'}
for K in 'LR':
    CHILD.update({'Shoulder.' + K: 'UpperArm.' + K, 'UpperArm.' + K: 'LowerArm.' + K, 'LowerArm.' + K: 'Wrist.' + K, 'Wrist.' + K: 'Middle1.' + K,
                  'UpperLeg.' + K: 'LowerLeg.' + K, 'LowerLeg.' + K: 'Foot.' + K, 'Foot.' + K: 'PT.' + K})
    for F in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky'):
        CHILD[F + '1.' + K] = F + '2.' + K; CHILD[F + '2.' + K] = F + '3.' + K
        if F != 'Thumb': CHILD[F + '3.' + K] = F + '4.' + K
FIXED = ['Wrist.L', 'Wrist.R', 'Head', 'Chest']


def rot_between(a, b):
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b)
    v = np.cross(a, b); c = float(a @ b)
    if c < -0.9999:
        ax = np.cross(a, [1, 0, 0])
        if np.linalg.norm(ax) < 1e-3: ax = np.cross(a, [0, 0, 1])
        ax /= np.linalg.norm(ax)
        return 2 * np.outer(ax, ax) - np.eye(3)
    vx = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
    return np.eye(3) + vx + vx @ vx / (1 + c)


def rot_of(M):
    R = M[..., :3, :3].copy()
    n = np.linalg.norm(R, axis=-2, keepdims=True)
    return R / np.maximum(n, 1e-9)


def mat_to_quat(R):
    # (3,3) -> (x,y,z,w)
    t = np.trace(R)
    if t > 0:
        s = np.sqrt(t + 1) * 2; w = 0.25 * s; x = (R[2, 1] - R[1, 2]) / s; y = (R[0, 2] - R[2, 0]) / s; z = (R[1, 0] - R[0, 1]) / s
    elif R[0, 0] > R[1, 1] and R[0, 0] > R[2, 2]:
        s = np.sqrt(1 + R[0, 0] - R[1, 1] - R[2, 2]) * 2; w = (R[2, 1] - R[1, 2]) / s; x = 0.25 * s; y = (R[0, 1] + R[1, 0]) / s; z = (R[0, 2] + R[2, 0]) / s
    elif R[1, 1] > R[2, 2]:
        s = np.sqrt(1 + R[1, 1] - R[0, 0] - R[2, 2]) * 2; w = (R[0, 2] - R[2, 0]) / s; x = (R[0, 1] + R[1, 0]) / s; y = 0.25 * s; z = (R[1, 2] + R[2, 1]) / s
    else:
        s = np.sqrt(1 + R[2, 2] - R[0, 0] - R[1, 1]) * 2; w = (R[1, 0] - R[0, 1]) / s; x = (R[0, 2] + R[2, 0]) / s; y = (R[1, 2] + R[2, 1]) / s; z = 0.25 * s
    q = np.array([x, y, z, w]); return q / np.linalg.norm(q)


def mats_to_quats(Rs):
    q = np.array([mat_to_quat(R) for R in Rs])
    for i in range(1, len(q)):  # kontinuerlig fortegn
        if q[i] @ q[i - 1] < 0: q[i] = -q[i]
    return q


def qmat_many(q):
    x, y, z, w = q[..., 0], q[..., 1], q[..., 2], q[..., 3]
    n = np.sqrt(x * x + y * y + z * z + w * w); x, y, z, w = x / n, y / n, z / n, w / n
    R = np.zeros(q.shape[:-1] + (3, 3))
    R[..., 0, 0] = 1 - 2 * (y * y + z * z); R[..., 0, 1] = 2 * (x * y - z * w); R[..., 0, 2] = 2 * (x * z + y * w)
    R[..., 1, 0] = 2 * (x * y + z * w); R[..., 1, 1] = 1 - 2 * (x * x + z * z); R[..., 1, 2] = 2 * (y * z - x * w)
    R[..., 2, 0] = 2 * (x * z - y * w); R[..., 2, 1] = 2 * (y * z + x * w); R[..., 2, 2] = 1 - 2 * (x * x + y * y)
    return R


def sample(times, vals, ts, quat=False):
    out = np.zeros((len(ts), vals.shape[1]))
    for c in range(vals.shape[1]): out[:, c] = np.interp(ts, times, vals[:, c])
    if quat:
        # nlerp med fortegnskorreksjon
        idx = np.clip(np.searchsorted(times, ts) - 1, 0, max(len(times) - 2, 0))
        if len(times) > 1:
            a = vals[idx]; b = vals[np.minimum(idx + 1, len(times) - 1)]
            dt = (b[:, 0] * a[:, 0] + b[:, 1] * a[:, 1] + b[:, 2] * a[:, 2] + b[:, 3] * a[:, 3]) < 0
            b = np.where(dt[:, None], -b, b)
            span = np.maximum(times[np.minimum(idx + 1, len(times) - 1)] - times[idx], 1e-9)
            f = np.clip((ts - times[idx]) / span, 0, 1)[:, None]
            out = a * (1 - f) + b * f
        out /= np.linalg.norm(out, axis=1, keepdims=True)
    return out


def build(model, out, height=1.78, tex_max=1024):
    import io
    from PIL import Image
    T = Glb(model); tj = T.j; D = Glb(DONOR_ANIMS); dj = D.j
    TW, TP = world_mats(tj); DW, DP = world_mats(dj)
    tsk = tj['skins'][0]; tjoint = tsk['joints']
    name_of = {i: REN.get(tj['nodes'][i]['name'], tj['nodes'][i]['name']) for i in tjoint}
    tidx = {n: i for i, n in name_of.items()}
    didx = {dj['nodes'][i]['name']: i for i in dj['skins'][0]['joints']}
    # mesh
    prim = tj['meshes'][0]['primitives'][0]; at = prim['attributes']
    P = T.acc(at['POSITION']).astype(np.float64)
    ks = sorted(k for k in at if k.startswith('JOINTS_'))
    Jall = np.concatenate([T.acc(at[k]).astype(int) for k in ks], 1); Wall = np.concatenate([T.acc(at['WEIGHTS_' + k[7:]]).astype(np.float64) for k in ks], 1)
    top = np.argsort(-Wall, 1)[:, :4]
    J = np.take_along_axis(Jall, top, 1); Wt = np.take_along_axis(Wall, top, 1); Wt /= np.maximum(Wt.sum(1, keepdims=True), 1e-9)
    ymin, ymax = P[:, 1].min(), P[:, 1].max()
    k = height / (ymax - ymin)
    # ---- rest-data ----
    pos_t = {n: TW[i][:3, 3] for n, i in tidx.items()}; Rr_t = {n: rot_of(TW[i]) for n, i in tidx.items()}
    pos_s = {n: DW[i][:3, 3] for n, i in didx.items()}; Rr_s = {n: rot_of(DW[i]) for n, i in didx.items()}
    C = {}
    for n in tidx:
        c = CHILD.get(n)
        if c and c in tidx and n in didx and c in didx:
            C[n] = rot_between(pos_t[c] - pos_t[n], pos_s[c] - pos_s[n])
    mapped = [n for n in tidx if n in didx]
    for n in mapped:  # blad uten barn: arv fra forelder
        if n not in C:
            p = TP.get(tidx[n]); pn = name_of.get(p)
            C[n] = C.get(pn, np.eye(3))
    for K in 'LR':  # fot: sålen skal ligge flatt som i kilden, ikke følge ankel->tå-retningen
        for nm in ('Foot.' + K, 'PT.' + K):
            if nm in C: C[nm] = np.eye(3)
    # ---- animasjoner ----
    anims = []
    B = Builder()
    for an in dj['animations']:
        tr = {}
        dur = 0
        for ch in an['channels']:
            s = an['samplers'][ch['sampler']]
            ti = D.acc(s['input']).reshape(-1).astype(float); vo = D.acc(s['output']).astype(float)
            tr[(ch['target']['node'], ch['target']['path'])] = (ti, vo); dur = max(dur, ti.max())
        ts = np.arange(0, dur + 1e-6, 1.0 / FPS); F = len(ts)
        Wm = {}
        def world(i):
            if i in Wm: return Wm[i]
            nd = dj['nodes'][i]
            tq = tr.get((i, 'translation')); rq = tr.get((i, 'rotation')); sq = tr.get((i, 'scale'))
            t = sample(*tq, ts) if tq else np.tile(nd.get('translation', [0, 0, 0]), (F, 1))
            r = sample(*rq, ts, quat=True) if rq else np.tile(nd.get('rotation', [0, 0, 0, 1]), (F, 1))
            sc = sample(*sq, ts) if sq else np.tile(nd.get('scale', [1, 1, 1]), (F, 1))
            M = np.tile(np.eye(4), (F, 1, 1)); M[:, :3, :3] = qmat_many(r) * sc[:, None, :]; M[:, :3, 3] = t
            if i in DP: M = world(DP[i]) @ M
            Wm[i] = M; return M
        for i in range(len(dj['nodes'])): world(i)
        # D(f) for hver kilde-ledd, rotasjoner for mål
        Rd_world = {}; chans = []
        order = sorted(tidx, key=lambda n: depth(tidx[n], TP))
        for n in order:
            p = TP.get(tidx[n]); pn = name_of.get(p)
            Rpar = Rd_world.get(pn) if pn in Rd_world else None
            if n in didx:
                Rs = rot_of(Wm[didx[n]])
                Dl = Rs @ Rr_s[n].T
                Rd = Dl @ (C[n] @ Rr_t[n])
                Rd_world[n] = Rd
                par = Rpar if Rpar is not None else np.tile(rot_of(TW[p]) if p in TW else np.eye(3), (F, 1, 1))
                loc = np.transpose(par, (0, 2, 1)) @ Rd
                q = mats_to_quats(loc)
                chans.append((tidx[n], 'rotation', q))
            else:
                # følger forelder stivt
                if Rpar is not None:
                    Rd_world[n] = Rpar @ (Rr_t[name_of[p]].T @ Rr_t[n])
                else:
                    Rd_world[n] = np.tile(Rr_t[n], (F, 1, 1))
        # hofte-translasjon
        hs = Wm[didx['Hips']][:, :3, 3]; hs0 = pos_s['Hips']
        ratio = ((pos_t['Hips'][1] - ymin) * k) / max(pos_s['Hips'][1], 1e-6)
        hip_loc0 = np.array(tj['nodes'][tidx['Hips']].get('translation', [0, 0, 0]))
        hp = hip_loc0[None, :] + (hs - hs0[None, :]) * ratio / k
        chans.append((tidx['Hips'], 'translation', hp))
        # skriv
        tin = B.add_acc(ts.astype(np.float32), 'SCALAR', 5126, target=None, minmax=True)
        samplers = []; channels = []
        for node, path, arr in chans:
            if path == 'rotation':
                # hopp over ledd som ikke beveger seg
                if np.abs(arr - arr[0]).max() < 1e-4 and np.abs(arr[0] - np.array(tj['nodes'][node].get('rotation', [0, 0, 0, 1]))).max() < 1e-3: continue
                acc = B.add_acc(arr.astype(np.float32), 'VEC4', 5126, target=None)
            else:
                acc = B.add_acc(arr.astype(np.float32), 'VEC3', 5126, target=None)
            samplers.append({'input': tin, 'output': acc, 'interpolation': 'LINEAR'})
            channels.append({'sampler': len(samplers) - 1, 'target': {'node': node, 'path': path}})
        anims.append({'name': an['name'], 'samplers': samplers, 'channels': channels})
    # ---- fiks-rotasjon for våpen/gear ----
    nodes = json.loads(json.dumps(tj['nodes']))
    for i, nd in enumerate(nodes):
        if i in name_of: nd['name'] = name_of[i]
    for n in FIXED:
        if n in tidx and n in didx:
            Fq = Rr_t[n].T @ C[n].T @ Rr_s[n]
            nodes[tidx[n]]['extras'] = {'fix': [float(v) for v in mat_to_quat(Fq)]}
    # rot-node: løft til bakken og skaler
    arm = [i for i, n in enumerate(nodes) if n.get('name') == 'Armature'][0]
    nodes[arm]['scale'] = [k, k, k]; nodes[arm]['translation'] = [0.0, float(-ymin * k), 0.0]
    # ---- mesh ----
    ibm = T.acc(tsk['inverseBindMatrices'])
    ibm_acc = B.add_acc(ibm.reshape(-1, 16), 'MAT4', 5126, target=None); B.accs[ibm_acc]['count'] = int(ibm.shape[0])
    pos = B.add_acc(P.astype(np.float32), 'VEC3', 5126, minmax=True)
    nor = B.add_acc(T.acc(at['NORMAL']).astype(np.float32), 'VEC3', 5126)
    uvA = B.add_acc(T.acc(at['TEXCOORD_0']).astype(np.float32), 'VEC2', 5126)
    jA = B.add_acc(J.astype(np.uint16), 'VEC4', 5123); wA = B.add_acc(Wt.astype(np.float32), 'VEC4', 5126)
    iA = B.add_acc(T.acc(prim['indices']).reshape(-1).astype(np.uint32), 'SCALAR', 5125, target=34963)
    mat = tj['materials'][prim.get('material', 0)]
    img, mime = T.image_bytes(tj['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source'])
    im = Image.open(io.BytesIO(img)).convert('RGB'); im.thumbnail((tex_max, tex_max), Image.LANCZOS)
    bio = io.BytesIO(); im.save(bio, 'JPEG', quality=90)
    ibv = B.add_bytes(bio.getvalue())
    j = {'asset': {'version': '2.0', 'generator': 'fimbulnatt retarget.py'}, 'scene': 0, 'scenes': [{'nodes': tj['scenes'][0]['nodes']}],
         'nodes': nodes, 'skins': [dict(tsk, inverseBindMatrices=ibm_acc)],
         'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 33071}],
         'images': [{'bufferView': ibv, 'mimeType': 'image/jpeg'}], 'textures': [{'sampler': 0, 'source': 0}],
         'materials': [{'name': 'body', 'doubleSided': True, 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0.0, 'roughnessFactor': 0.75}}],
         'meshes': [{'name': 'h6_hero', 'primitives': [{'attributes': {'POSITION': pos, 'NORMAL': nor, 'TEXCOORD_0': uvA, 'JOINTS_0': jA, 'WEIGHTS_0': wA}, 'indices': iA, 'material': 0}]}],
         'animations': anims}
    j['accessors'] = B.accs; j['bufferViews'] = B.bvs
    write_glb(out, j, B.chunks)
    return k


def depth(i, TP):
    d = 0
    while i in TP: i = TP[i]; d += 1
    return d


if __name__ == '__main__':
    a = sys.argv
    print('skala', build(a[1], a[2], float(a[3]) if len(a) > 3 else 1.78, int(a[4]) if len(a) > 4 else 1024))
