"""Minimal GLB-lesing/skriving for tilpasning av egne modeller til Fimbulnatt-skjelettet."""
import json, struct
import numpy as np

CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


class Glb:
    def __init__(self, path):
        d = open(path, 'rb').read()
        jl = struct.unpack('<I', d[12:16])[0]
        self.j = json.loads(d[20:20 + jl])
        off = 20 + jl
        bl = struct.unpack('<I', d[off:off + 4])[0]
        self.bin = d[off + 8:off + 8 + bl]

    def acc(self, i):
        a = self.j['accessors'][i]
        bv = self.j['bufferViews'][a['bufferView']]
        nc = NC[a['type']]
        dt = np.dtype(CT[a['componentType']])
        stride = bv.get('byteStride') or nc * dt.itemsize
        start = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
        n = a['count']
        if stride == nc * dt.itemsize:
            arr = np.frombuffer(self.bin, dtype=dt, count=n * nc, offset=start).reshape(n, nc)
        else:
            arr = np.zeros((n, nc), dtype=dt)
            for k in range(n):
                arr[k] = np.frombuffer(self.bin, dtype=dt, count=nc, offset=start + k * stride)
        return arr.copy()

    def image_bytes(self, i):
        im = self.j['images'][i]
        bv = self.j['bufferViews'][im['bufferView']]
        o = bv.get('byteOffset', 0)
        return self.bin[o:o + bv['byteLength']], im.get('mimeType', 'image/png')


def qmat(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                     [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                     [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


def local_mat(n):
    M = np.eye(4)
    if 'matrix' in n:
        return np.array(n['matrix']).reshape(4, 4).T
    S = np.diag(n.get('scale', [1, 1, 1]))
    M[:3, :3] = qmat(n.get('rotation', [0, 0, 0, 1])) @ S
    M[:3, 3] = n.get('translation', [0, 0, 0])
    return M


def world_mats(j):
    parent = {}
    for i, n in enumerate(j['nodes']):
        for c in n.get('children', []):
            parent[c] = i
    W = {}

    def get(i):
        if i in W:
            return W[i]
        m = local_mat(j['nodes'][i])
        W[i] = get(parent[i]) @ m if i in parent else m
        return W[i]
    for i in range(len(j['nodes'])):
        get(i)
    return W, parent


def write_glb(path, j, chunks):
    """chunks: bytes som allerede ligger i buffer 0 i riktig rekkefølge."""
    binb = b''.join(chunks)
    while len(binb) % 4:
        binb += b'\0'
    j = dict(j)
    j['buffers'] = [{'byteLength': len(binb)}]
    js = json.dumps(j, separators=(',', ':')).encode()
    while len(js) % 4:
        js += b' '
    total = 12 + 8 + len(js) + 8 + len(binb)
    with open(path, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, total))
        f.write(struct.pack('<II', len(js), 0x4E4F534A) + js)
        f.write(struct.pack('<II', len(binb), 0x004E4942) + binb)


class Builder:
    def __init__(self):
        self.chunks = []
        self.size = 0
        self.bvs = []
        self.accs = []

    def add_bytes(self, data, target=None):
        pad = (-self.size) % 4
        if pad:
            self.chunks.append(b'\0' * pad)
            self.size += pad
        bv = {'buffer': 0, 'byteOffset': self.size, 'byteLength': len(data)}
        if target:
            bv['target'] = target
        self.chunks.append(data)
        self.size += len(data)
        self.bvs.append(bv)
        return len(self.bvs) - 1

    def add_acc(self, arr, typ, ctype, target=34962, minmax=False):
        arr = np.ascontiguousarray(arr.astype(CT[ctype]))
        bv = self.add_bytes(arr.tobytes(), target)
        a = {'bufferView': bv, 'componentType': ctype, 'count': int(arr.shape[0]), 'type': typ}
        if minmax:
            a['min'] = arr.min(axis=0).tolist()
            a['max'] = arr.max(axis=0).tolist()
        self.accs.append(a)
        return len(self.accs) - 1
