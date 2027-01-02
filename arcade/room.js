import * as O from "../rommel-party-2/vendor/three.module.js";
import { Loader as Qe, FileLoader as Le, SRGBColorSpace as Y, LinearSRGBColorSpace as j, BufferGeometry as Ze, BufferAttribute as pe, Color as J, ColorManagement as _e, TrianglesDrawMode as rt, TriangleFanDrawMode as ke, TriangleStripDrawMode as Xe, LoaderUtils as me, MeshPhysicalMaterial as K, Vector2 as We, SpotLight as it, PointLight as ot, DirectionalLight as at, Matrix4 as Ae, Vector3 as ne, Quaternion as Ne, InstancedMesh as ct, InstancedBufferAttribute as lt, Object3D as ze, TextureLoader as ut, ImageBitmapLoader as ft, InterleavedBuffer as dt, InterleavedBufferAttribute as ht, LinearMipmapLinearFilter as qe, NearestMipmapLinearFilter as pt, LinearMipmapNearestFilter as mt, NearestMipmapNearestFilter as gt, LinearFilter as Ie, NearestFilter as $e, RepeatWrapping as ve, MirroredRepeatWrapping as Lt, ClampToEdgeWrapping as At, PointsMaterial as Mt, Material as Te, LineBasicMaterial as Tt, MeshStandardMaterial as Ye, DoubleSide as yt, MeshBasicMaterial as he, PropertyBinding as xt, SkinnedMesh as bt, Mesh as Rt, LineSegments as wt, Line as Et, LineLoop as St, Points as _t, Group as ye, PerspectiveCamera as kt, MathUtils as It, OrthographicCamera as vt, Skeleton as Ht, AnimationClip as Ct, Bone as Nt, InterpolateDiscrete as Ot, InterpolateLinear as Je, Texture as Pe, VectorKeyframeTrack as De, NumberKeyframeTrack as Fe, QuaternionKeyframeTrack as Ge, FrontSide as Pt, Interpolant as Dt, Box3 as Ft, Sphere as Gt } from "../rommel-party-2/vendor/three.module.js";
const xe = /* @__PURE__ */ new WeakMap();
class Bt extends Qe {
  constructor(e) {
    super(e), this.decoderPath = "", this.decoderConfig = {}, this.decoderBinary = null, this.decoderPending = null, this.workerLimit = 4, this.workerPool = [], this.workerNextTaskID = 1, this.workerSourceURL = "", this.defaultAttributeIDs = {
      position: "POSITION",
      normal: "NORMAL",
      color: "COLOR",
      uv: "TEX_COORD"
    }, this.defaultAttributeTypes = {
      position: "Float32Array",
      normal: "Float32Array",
      color: "Float32Array",
      uv: "Float32Array"
    };
  }
  setDecoderPath(e) {
    return this.decoderPath = e, this;
  }
  setDecoderConfig(e) {
    return this.decoderConfig = e, this;
  }
  setWorkerLimit(e) {
    return this.workerLimit = e, this;
  }
  load(e, t, i, n) {
    const r = new Le(this.manager);
    r.setPath(this.path), r.setResponseType("arraybuffer"), r.setRequestHeader(this.requestHeader), r.setWithCredentials(this.withCredentials), r.load(e, (s) => {
      this.parse(s, t, n);
    }, i, n);
  }
  parse(e, t, i = () => {
  }) {
    this.decodeDracoFile(e, t, null, null, Y, i).catch(i);
  }
  decodeDracoFile(e, t, i, n, r = j, s = () => {
  }) {
    const a = {
      attributeIDs: i || this.defaultAttributeIDs,
      attributeTypes: n || this.defaultAttributeTypes,
      useUniqueIDs: !!i,
      vertexColorSpace: r
    };
    return this.decodeGeometry(e, a).then(t).catch(s);
  }
  decodeGeometry(e, t) {
    const i = JSON.stringify(t);
    if (xe.has(e)) {
      const o = xe.get(e);
      if (o.key === i)
        return o.promise;
      if (e.byteLength === 0)
        throw new Error(
          "THREE.DRACOLoader: Unable to re-decode a buffer with different settings. Buffer has already been transferred."
        );
    }
    let n;
    const r = this.workerNextTaskID++, s = e.byteLength, a = this._getWorker(r, s).then((o) => (n = o, new Promise((c, u) => {
      n._callbacks[r] = { resolve: c, reject: u }, n.postMessage({ type: "decode", id: r, taskConfig: t, buffer: e }, [e]);
    }))).then((o) => this._createGeometry(o.geometry));
    return a.catch(() => !0).then(() => {
      n && r && this._releaseTask(n, r);
    }), xe.set(e, {
      key: i,
      promise: a
    }), a;
  }
  _createGeometry(e) {
    const t = new Ze();
    e.index && t.setIndex(new pe(e.index.array, 1));
    for (let i = 0; i < e.attributes.length; i++) {
      const n = e.attributes[i], r = n.name, s = n.array, a = n.itemSize, o = new pe(s, a);
      r === "color" && (this._assignVertexColorSpace(o, n.vertexColorSpace), o.normalized = !(s instanceof Float32Array)), t.setAttribute(r, o);
    }
    return t;
  }
  _assignVertexColorSpace(e, t) {
    if (t !== Y) return;
    const i = new J();
    for (let n = 0, r = e.count; n < r; n++)
      i.fromBufferAttribute(e, n), _e.toWorkingColorSpace(i, Y), e.setXYZ(n, i.r, i.g, i.b);
  }
  _loadLibrary(e, t) {
    const i = new Le(this.manager);
    return i.setPath(this.decoderPath), i.setResponseType(t), i.setWithCredentials(this.withCredentials), new Promise((n, r) => {
      i.load(e, n, void 0, r);
    });
  }
  preload() {
    return this._initDecoder(), this;
  }
  _initDecoder() {
    if (this.decoderPending) return this.decoderPending;
    const e = typeof WebAssembly != "object" || this.decoderConfig.type === "js", t = [];
    return e ? t.push(this._loadLibrary("draco_decoder.js", "text")) : (t.push(this._loadLibrary("draco_wasm_wrapper.js", "text")), t.push(this._loadLibrary("draco_decoder.wasm", "arraybuffer"))), this.decoderPending = Promise.all(t).then((i) => {
      const n = i[0];
      e || (this.decoderConfig.wasmBinary = i[1]);
      const r = Vt.toString(), s = [
        "/* draco decoder */",
        n,
        "",
        "/* worker */",
        r.substring(r.indexOf("{") + 1, r.lastIndexOf("}"))
      ].join(`
`);
      this.workerSourceURL = URL.createObjectURL(new Blob([s]));
    }), this.decoderPending;
  }
  _getWorker(e, t) {
    return this._initDecoder().then(() => {
      if (this.workerPool.length < this.workerLimit) {
        const n = new Worker(this.workerSourceURL);
        n._callbacks = {}, n._taskCosts = {}, n._taskLoad = 0, n.postMessage({ type: "init", decoderConfig: this.decoderConfig }), n.onmessage = function(r) {
          const s = r.data;
          switch (s.type) {
            case "decode":
              n._callbacks[s.id].resolve(s);
              break;
            case "error":
              n._callbacks[s.id].reject(s);
              break;
            default:
              console.error('THREE.DRACOLoader: Unexpected message, "' + s.type + '"');
          }
        }, this.workerPool.push(n);
      } else
        this.workerPool.sort(function(n, r) {
          return n._taskLoad > r._taskLoad ? -1 : 1;
        });
      const i = this.workerPool[this.workerPool.length - 1];
      return i._taskCosts[e] = t, i._taskLoad += t, i;
    });
  }
  _releaseTask(e, t) {
    e._taskLoad -= e._taskCosts[t], delete e._callbacks[t], delete e._taskCosts[t];
  }
  debug() {
    console.log("Task load: ", this.workerPool.map((e) => e._taskLoad));
  }
  dispose() {
    for (let e = 0; e < this.workerPool.length; ++e)
      this.workerPool[e].terminate();
    return this.workerPool.length = 0, this.workerSourceURL !== "" && URL.revokeObjectURL(this.workerSourceURL), this;
  }
}
function Vt() {
  let f, e;
  onmessage = function(s) {
    const a = s.data;
    switch (a.type) {
      case "init":
        f = a.decoderConfig, e = new Promise(function(u) {
          f.onModuleLoaded = function(l) {
            u({ draco: l });
          }, DracoDecoderModule(f);
        });
        break;
      case "decode":
        const o = a.buffer, c = a.taskConfig;
        e.then((u) => {
          const l = u.draco, d = new l.Decoder();
          try {
            const h = t(l, d, new Int8Array(o), c), m = h.attributes.map((L) => L.array.buffer);
            h.index && m.push(h.index.array.buffer), self.postMessage({ type: "decode", id: a.id, geometry: h }, m);
          } catch (h) {
            console.error(h), self.postMessage({ type: "error", id: a.id, error: h.message });
          } finally {
            l.destroy(d);
          }
        });
        break;
    }
  };
  function t(s, a, o, c) {
    const u = c.attributeIDs, l = c.attributeTypes;
    let d, h;
    const m = a.GetEncodedGeometryType(o);
    if (m === s.TRIANGULAR_MESH)
      d = new s.Mesh(), h = a.DecodeArrayToMesh(o, o.byteLength, d);
    else if (m === s.POINT_CLOUD)
      d = new s.PointCloud(), h = a.DecodeArrayToPointCloud(o, o.byteLength, d);
    else
      throw new Error("THREE.DRACOLoader: Unexpected geometry type.");
    if (!h.ok() || d.ptr === 0)
      throw new Error("THREE.DRACOLoader: Decoding failed: " + h.error_msg());
    const L = { index: null, attributes: [] };
    for (const g in u) {
      const A = self[l[g]];
      let x, _;
      if (c.useUniqueIDs)
        _ = u[g], x = a.GetAttributeByUniqueId(d, _);
      else {
        if (_ = a.GetAttributeId(d, s[u[g]]), _ === -1) continue;
        x = a.GetAttribute(d, _);
      }
      const M = n(s, a, d, g, A, x);
      g === "color" && (M.vertexColorSpace = c.vertexColorSpace), L.attributes.push(M);
    }
    return m === s.TRIANGULAR_MESH && (L.index = i(s, a, d)), s.destroy(d), L;
  }
  function i(s, a, o) {
    const u = o.num_faces() * 3, l = u * 4, d = s._malloc(l);
    a.GetTrianglesUInt32Array(o, l, d);
    const h = new Uint32Array(s.HEAPF32.buffer, d, u).slice();
    return s._free(d), { array: h, itemSize: 1 };
  }
  function n(s, a, o, c, u, l) {
    const d = l.num_components(), m = o.num_points() * d, L = m * u.BYTES_PER_ELEMENT, g = r(s, u), A = s._malloc(L);
    a.GetAttributeDataArrayForAllPoints(o, l, g, L, A);
    const x = new u(s.HEAPF32.buffer, A, m).slice();
    return s._free(A), {
      name: c,
      array: x,
      itemSize: d
    };
  }
  function r(s, a) {
    switch (a) {
      case Float32Array:
        return s.DT_FLOAT32;
      case Int8Array:
        return s.DT_INT8;
      case Int16Array:
        return s.DT_INT16;
      case Int32Array:
        return s.DT_INT32;
      case Uint8Array:
        return s.DT_UINT8;
      case Uint16Array:
        return s.DT_UINT16;
      case Uint32Array:
        return s.DT_UINT32;
    }
  }
}
function Be(f, e) {
  if (e === rt)
    return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."), f;
  if (e === ke || e === Xe) {
    let t = f.getIndex();
    if (t === null) {
      const s = [], a = f.getAttribute("position");
      if (a !== void 0) {
        for (let o = 0; o < a.count; o++)
          s.push(o);
        f.setIndex(s), t = f.getIndex();
      } else
        return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."), f;
    }
    const i = t.count - 2, n = [];
    if (e === ke)
      for (let s = 1; s <= i; s++)
        n.push(t.getX(0)), n.push(t.getX(s)), n.push(t.getX(s + 1));
    else
      for (let s = 0; s < i; s++)
        s % 2 === 0 ? (n.push(t.getX(s)), n.push(t.getX(s + 1)), n.push(t.getX(s + 2))) : (n.push(t.getX(s + 2)), n.push(t.getX(s + 1)), n.push(t.getX(s)));
    n.length / 3 !== i && console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");
    const r = f.clone();
    return r.setIndex(n), r.clearGroups(), r;
  } else
    return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:", e), f;
}
class Ut extends Qe {
  constructor(e) {
    super(e), this.dracoLoader = null, this.ktx2Loader = null, this.meshoptDecoder = null, this.pluginCallbacks = [], this.register(function(t) {
      return new Xt(t);
    }), this.register(function(t) {
      return new Wt(t);
    }), this.register(function(t) {
      return new sn(t);
    }), this.register(function(t) {
      return new rn(t);
    }), this.register(function(t) {
      return new on(t);
    }), this.register(function(t) {
      return new qt(t);
    }), this.register(function(t) {
      return new $t(t);
    }), this.register(function(t) {
      return new Yt(t);
    }), this.register(function(t) {
      return new Jt(t);
    }), this.register(function(t) {
      return new Zt(t);
    }), this.register(function(t) {
      return new en(t);
    }), this.register(function(t) {
      return new zt(t);
    }), this.register(function(t) {
      return new nn(t);
    }), this.register(function(t) {
      return new tn(t);
    }), this.register(function(t) {
      return new Kt(t);
    }), this.register(function(t) {
      return new an(t);
    }), this.register(function(t) {
      return new cn(t);
    });
  }
  load(e, t, i, n) {
    const r = this;
    let s;
    if (this.resourcePath !== "")
      s = this.resourcePath;
    else if (this.path !== "") {
      const c = me.extractUrlBase(e);
      s = me.resolveURL(c, this.path);
    } else
      s = me.extractUrlBase(e);
    this.manager.itemStart(e);
    const a = function(c) {
      n ? n(c) : console.error(c), r.manager.itemError(e), r.manager.itemEnd(e);
    }, o = new Le(this.manager);
    o.setPath(this.path), o.setResponseType("arraybuffer"), o.setRequestHeader(this.requestHeader), o.setWithCredentials(this.withCredentials), o.load(e, function(c) {
      try {
        r.parse(c, s, function(u) {
          t(u), r.manager.itemEnd(e);
        }, a);
      } catch (u) {
        a(u);
      }
    }, i, a);
  }
  setDRACOLoader(e) {
    return this.dracoLoader = e, this;
  }
  setKTX2Loader(e) {
    return this.ktx2Loader = e, this;
  }
  setMeshoptDecoder(e) {
    return this.meshoptDecoder = e, this;
  }
  register(e) {
    return this.pluginCallbacks.indexOf(e) === -1 && this.pluginCallbacks.push(e), this;
  }
  unregister(e) {
    return this.pluginCallbacks.indexOf(e) !== -1 && this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e), 1), this;
  }
  parse(e, t, i, n) {
    let r;
    const s = {}, a = {}, o = new TextDecoder();
    if (typeof e == "string")
      r = JSON.parse(e);
    else if (e instanceof ArrayBuffer)
      if (o.decode(new Uint8Array(e, 0, 4)) === et) {
        try {
          s[S.KHR_BINARY_GLTF] = new ln(e);
        } catch (l) {
          n && n(l);
          return;
        }
        r = JSON.parse(s[S.KHR_BINARY_GLTF].content);
      } else
        r = JSON.parse(o.decode(e));
    else
      r = e;
    if (r.asset === void 0 || r.asset.version[0] < 2) {
      n && n(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));
      return;
    }
    const c = new xn(r, {
      path: t || this.resourcePath || "",
      crossOrigin: this.crossOrigin,
      requestHeader: this.requestHeader,
      manager: this.manager,
      ktx2Loader: this.ktx2Loader,
      meshoptDecoder: this.meshoptDecoder
    });
    c.fileLoader.setRequestHeader(this.requestHeader);
    for (let u = 0; u < this.pluginCallbacks.length; u++) {
      const l = this.pluginCallbacks[u](c);
      l.name || console.error("THREE.GLTFLoader: Invalid plugin found: missing name"), a[l.name] = l, s[l.name] = !0;
    }
    if (r.extensionsUsed)
      for (let u = 0; u < r.extensionsUsed.length; ++u) {
        const l = r.extensionsUsed[u], d = r.extensionsRequired || [];
        switch (l) {
          case S.KHR_MATERIALS_UNLIT:
            s[l] = new Qt();
            break;
          case S.KHR_DRACO_MESH_COMPRESSION:
            s[l] = new un(r, this.dracoLoader);
            break;
          case S.KHR_TEXTURE_TRANSFORM:
            s[l] = new fn();
            break;
          case S.KHR_MESH_QUANTIZATION:
            s[l] = new dn();
            break;
          default:
            d.indexOf(l) >= 0 && a[l] === void 0 && console.warn('THREE.GLTFLoader: Unknown extension "' + l + '".');
        }
      }
    c.setExtensions(s), c.setPlugins(a), c.parse(i, n);
  }
  parseAsync(e, t) {
    const i = this;
    return new Promise(function(n, r) {
      i.parse(e, t, n, r);
    });
  }
}
function jt() {
  let f = {};
  return {
    get: function(e) {
      return f[e];
    },
    add: function(e, t) {
      f[e] = t;
    },
    remove: function(e) {
      delete f[e];
    },
    removeAll: function() {
      f = {};
    }
  };
}
const S = {
  KHR_BINARY_GLTF: "KHR_binary_glTF",
  KHR_DRACO_MESH_COMPRESSION: "KHR_draco_mesh_compression",
  KHR_LIGHTS_PUNCTUAL: "KHR_lights_punctual",
  KHR_MATERIALS_CLEARCOAT: "KHR_materials_clearcoat",
  KHR_MATERIALS_DISPERSION: "KHR_materials_dispersion",
  KHR_MATERIALS_IOR: "KHR_materials_ior",
  KHR_MATERIALS_SHEEN: "KHR_materials_sheen",
  KHR_MATERIALS_SPECULAR: "KHR_materials_specular",
  KHR_MATERIALS_TRANSMISSION: "KHR_materials_transmission",
  KHR_MATERIALS_IRIDESCENCE: "KHR_materials_iridescence",
  KHR_MATERIALS_ANISOTROPY: "KHR_materials_anisotropy",
  KHR_MATERIALS_UNLIT: "KHR_materials_unlit",
  KHR_MATERIALS_VOLUME: "KHR_materials_volume",
  KHR_TEXTURE_BASISU: "KHR_texture_basisu",
  KHR_TEXTURE_TRANSFORM: "KHR_texture_transform",
  KHR_MESH_QUANTIZATION: "KHR_mesh_quantization",
  KHR_MATERIALS_EMISSIVE_STRENGTH: "KHR_materials_emissive_strength",
  EXT_MATERIALS_BUMP: "EXT_materials_bump",
  EXT_TEXTURE_WEBP: "EXT_texture_webp",
  EXT_TEXTURE_AVIF: "EXT_texture_avif",
  EXT_MESHOPT_COMPRESSION: "EXT_meshopt_compression",
  EXT_MESH_GPU_INSTANCING: "EXT_mesh_gpu_instancing"
};
class Kt {
  constructor(e) {
    this.parser = e, this.name = S.KHR_LIGHTS_PUNCTUAL, this.cache = { refs: {}, uses: {} };
  }
  _markDefs() {
    const e = this.parser, t = this.parser.json.nodes || [];
    for (let i = 0, n = t.length; i < n; i++) {
      const r = t[i];
      r.extensions && r.extensions[this.name] && r.extensions[this.name].light !== void 0 && e._addNodeRef(this.cache, r.extensions[this.name].light);
    }
  }
  _loadLight(e) {
    const t = this.parser, i = "light:" + e;
    let n = t.cache.get(i);
    if (n) return n;
    const r = t.json, o = ((r.extensions && r.extensions[this.name] || {}).lights || [])[e];
    let c;
    const u = new J(16777215);
    o.color !== void 0 && u.setRGB(o.color[0], o.color[1], o.color[2], j);
    const l = o.range !== void 0 ? o.range : 0;
    switch (o.type) {
      case "directional":
        c = new at(u), c.target.position.set(0, 0, -1), c.add(c.target);
        break;
      case "point":
        c = new ot(u), c.distance = l;
        break;
      case "spot":
        c = new it(u), c.distance = l, o.spot = o.spot || {}, o.spot.innerConeAngle = o.spot.innerConeAngle !== void 0 ? o.spot.innerConeAngle : 0, o.spot.outerConeAngle = o.spot.outerConeAngle !== void 0 ? o.spot.outerConeAngle : Math.PI / 4, c.angle = o.spot.outerConeAngle, c.penumbra = 1 - o.spot.innerConeAngle / o.spot.outerConeAngle, c.target.position.set(0, 0, -1), c.add(c.target);
        break;
      default:
        throw new Error("THREE.GLTFLoader: Unexpected light type: " + o.type);
    }
    return c.position.set(0, 0, 0), c.decay = 2, W(c, o), o.intensity !== void 0 && (c.intensity = o.intensity), c.name = t.createUniqueName(o.name || "light_" + e), n = Promise.resolve(c), t.cache.add(i, n), n;
  }
  getDependency(e, t) {
    if (e === "light")
      return this._loadLight(t);
  }
  createNodeAttachment(e) {
    const t = this, i = this.parser, r = i.json.nodes[e], a = (r.extensions && r.extensions[this.name] || {}).light;
    return a === void 0 ? null : this._loadLight(a).then(function(o) {
      return i._getNodeRef(t.cache, a, o);
    });
  }
}
class Qt {
  constructor() {
    this.name = S.KHR_MATERIALS_UNLIT;
  }
  getMaterialType() {
    return he;
  }
  extendParams(e, t, i) {
    const n = [];
    e.color = new J(1, 1, 1), e.opacity = 1;
    const r = t.pbrMetallicRoughness;
    if (r) {
      if (Array.isArray(r.baseColorFactor)) {
        const s = r.baseColorFactor;
        e.color.setRGB(s[0], s[1], s[2], j), e.opacity = s[3];
      }
      r.baseColorTexture !== void 0 && n.push(i.assignTexture(e, "map", r.baseColorTexture, Y));
    }
    return Promise.all(n);
  }
}
class Zt {
  constructor(e) {
    this.parser = e, this.name = S.KHR_MATERIALS_EMISSIVE_STRENGTH;
  }
  extendMaterialParams(e, t) {
    const n = this.parser.json.materials[e];
    if (!n.extensions || !n.extensions[this.name])
      return Promise.resolve();
    const r = n.extensions[this.name].emissiveStrength;
    return r !== void 0 && (t.emissiveIntensity = r), Promise.resolve();
  }
}
class Xt {
  constructor(e) {
    this.parser = e, this.name = S.KHR_MATERIALS_CLEARCOAT;
  }
  getMaterialType(e) {
    const i = this.parser.json.materials[e];
    return !i.extensions || !i.extensions[this.name] ? null : K;
  }
  extendMaterialParams(e, t) {
    const i = this.parser, n = i.json.materials[e];
    if (!n.extensions || !n.extensions[this.name])
      return Promise.resolve();
    const r = [], s = n.extensions[this.name];
    if (s.clearcoatFactor !== void 0 && (t.clearcoat = s.clearcoatFactor), s.clearcoatTexture !== void 0 && r.push(i.assignTexture(t, "clearcoatMap", s.clearcoatTexture)), s.clearcoatRoughnessFactor !== void 0 && (t.clearcoatRoughness = s.clearcoatRoughnessFactor), s.clearcoatRoughnessTexture !== void 0 && r.push(i.assignTexture(t, "clearcoatRoughnessMap", s.clearcoatRoughnessTexture)), s.clearcoatNormalTexture !== void 0 && (r.push(i.assignTexture(t, "clearcoatNormalMap", s.clearcoatNormalTexture)), s.clearcoatNormalTexture.scale !== void 0)) {
      const a = s.clearcoatNormalTexture.scale;
      t.clearcoatNormalScale = new We(a, a);
    }
    return Promise.all(r);
  }
}
class Wt {
  constructor(e) {
    this.parser = e, this.name = S.KHR_MATERIALS_DISPERSION;
  }
  getMaterialType(e) {
    const i = this.parser.json.materials[e];
    return !i.extensions || !i.extensions[this.name] ? null : K;
  }
  extendMaterialParams(e, t) {
    const n = this.parser.json.materials[e];
    if (!n.extensions || !n.extensions[this.name])
      return Promise.resolve();
    const r = n.extensions[this.name];
    return t.dispersion = r.dispersion !== void 0 ? r.dispersion : 0, Promise.resolve();
  }
}
class zt {
  constructor(e) {
    this.parser = e, this.name = S.KHR_MATERIALS_IRIDESCENCE;
  }
  getMaterialType(e) {
    const i = this.parser.json.materials[e];
    return !i.extensions || !i.extensions[this.name] ? null : K;
  }
  extendMaterialParams(e, t) {
    const i = this.parser, n = i.json.materials[e];
    if (!n.extensions || !n.extensions[this.name])
      return Promise.resolve();
    const r = [], s = n.extensions[this.name];
    return s.iridescenceFactor !== void 0 && (t.iridescence = s.iridescenceFactor), s.iridescenceTexture !== void 0 && r.push(i.assignTexture(t, "iridescenceMap", s.iridescenceTexture)), s.iridescenceIor !== void 0 && (t.iridescenceIOR = s.iridescenceIor), t.iridescenceThicknessRange === void 0 && (t.iridescenceThicknessRange = [100, 400]), s.iridescenceThicknessMinimum !== void 0 && (t.iridescenceThicknessRange[0] = s.iridescenceThicknessMinimum), s.iridescenceThicknessMaximum !== void 0 && (t.iridescenceThicknessRange[1] = s.iridescenceThicknessMaximum), s.iridescenceThicknessTexture !== void 0 && r.push(i.assignTexture(t, "iridescenceThicknessMap", s.iridescenceThicknessTexture)), Promise.all(r);
  }
}
class qt {
  constructor(e) {
    this.parser = e, this.name = S.KHR_MATERIALS_SHEEN;
  }
  getMaterialType(e) {
    const i = this.parser.json.materials[e];
    return !i.extensions || !i.extensions[this.name] ? null : K;
  }
  extendMaterialParams(e, t) {
    const i = this.parser, n = i.json.materials[e];
    if (!n.extensions || !n.extensions[this.name])
      return Promise.resolve();
    const r = [];
    t.sheenColor = new J(0, 0, 0), t.sheenRoughness = 0, t.sheen = 1;
    const s = n.extensions[this.name];
    if (s.sheenColorFactor !== void 0) {
      const a = s.sheenColorFactor;
      t.sheenColor.setRGB(a[0], a[1], a[2], j);
    }
    return s.sheenRoughnessFactor !== void 0 && (t.sheenRoughness = s.sheenRoughnessFactor), s.sheenColorTexture !== void 0 && r.push(i.assignTexture(t, "sheenColorMap", s.sheenColorTexture, Y)), s.sheenRoughnessTexture !== void 0 && r.push(i.assignTexture(t, "sheenRoughnessMap", s.sheenRoughnessTexture)), Promise.all(r);
  }
}
class $t {
  constructor(e) {
    this.parser = e, this.name = S.KHR_MATERIALS_TRANSMISSION;
  }
  getMaterialType(e) {
    const i = this.parser.json.materials[e];
    return !i.extensions || !i.extensions[this.name] ? null : K;
  }
  extendMaterialParams(e, t) {
    const i = this.parser, n = i.json.materials[e];
    if (!n.extensions || !n.extensions[this.name])
      return Promise.resolve();
    const r = [], s = n.extensions[this.name];
    return s.transmissionFactor !== void 0 && (t.transmission = s.transmissionFactor), s.transmissionTexture !== void 0 && r.push(i.assignTexture(t, "transmissionMap", s.transmissionTexture)), Promise.all(r);
  }
}
class Yt {
  constructor(e) {
    this.parser = e, this.name = S.KHR_MATERIALS_VOLUME;
  }
  getMaterialType(e) {
    const i = this.parser.json.materials[e];
    return !i.extensions || !i.extensions[this.name] ? null : K;
  }
  extendMaterialParams(e, t) {
    const i = this.parser, n = i.json.materials[e];
    if (!n.extensions || !n.extensions[this.name])
      return Promise.resolve();
    const r = [], s = n.extensions[this.name];
    t.thickness = s.thicknessFactor !== void 0 ? s.thicknessFactor : 0, s.thicknessTexture !== void 0 && r.push(i.assignTexture(t, "thicknessMap", s.thicknessTexture)), t.attenuationDistance = s.attenuationDistance || 1 / 0;
    const a = s.attenuationColor || [1, 1, 1];
    return t.attenuationColor = new J().setRGB(a[0], a[1], a[2], j), Promise.all(r);
  }
}
class Jt {
  constructor(e) {
    this.parser = e, this.name = S.KHR_MATERIALS_IOR;
  }
  getMaterialType(e) {
    const i = this.parser.json.materials[e];
    return !i.extensions || !i.extensions[this.name] ? null : K;
  }
  extendMaterialParams(e, t) {
    const n = this.parser.json.materials[e];
    if (!n.extensions || !n.extensions[this.name])
      return Promise.resolve();
    const r = n.extensions[this.name];
    return t.ior = r.ior !== void 0 ? r.ior : 1.5, Promise.resolve();
  }
}
class en {
  constructor(e) {
    this.parser = e, this.name = S.KHR_MATERIALS_SPECULAR;
  }
  getMaterialType(e) {
    const i = this.parser.json.materials[e];
    return !i.extensions || !i.extensions[this.name] ? null : K;
  }
  extendMaterialParams(e, t) {
    const i = this.parser, n = i.json.materials[e];
    if (!n.extensions || !n.extensions[this.name])
      return Promise.resolve();
    const r = [], s = n.extensions[this.name];
    t.specularIntensity = s.specularFactor !== void 0 ? s.specularFactor : 1, s.specularTexture !== void 0 && r.push(i.assignTexture(t, "specularIntensityMap", s.specularTexture));
    const a = s.specularColorFactor || [1, 1, 1];
    return t.specularColor = new J().setRGB(a[0], a[1], a[2], j), s.specularColorTexture !== void 0 && r.push(i.assignTexture(t, "specularColorMap", s.specularColorTexture, Y)), Promise.all(r);
  }
}
class tn {
  constructor(e) {
    this.parser = e, this.name = S.EXT_MATERIALS_BUMP;
  }
  getMaterialType(e) {
    const i = this.parser.json.materials[e];
    return !i.extensions || !i.extensions[this.name] ? null : K;
  }
  extendMaterialParams(e, t) {
    const i = this.parser, n = i.json.materials[e];
    if (!n.extensions || !n.extensions[this.name])
      return Promise.resolve();
    const r = [], s = n.extensions[this.name];
    return t.bumpScale = s.bumpFactor !== void 0 ? s.bumpFactor : 1, s.bumpTexture !== void 0 && r.push(i.assignTexture(t, "bumpMap", s.bumpTexture)), Promise.all(r);
  }
}
class nn {
  constructor(e) {
    this.parser = e, this.name = S.KHR_MATERIALS_ANISOTROPY;
  }
  getMaterialType(e) {
    const i = this.parser.json.materials[e];
    return !i.extensions || !i.extensions[this.name] ? null : K;
  }
  extendMaterialParams(e, t) {
    const i = this.parser, n = i.json.materials[e];
    if (!n.extensions || !n.extensions[this.name])
      return Promise.resolve();
    const r = [], s = n.extensions[this.name];
    return s.anisotropyStrength !== void 0 && (t.anisotropy = s.anisotropyStrength), s.anisotropyRotation !== void 0 && (t.anisotropyRotation = s.anisotropyRotation), s.anisotropyTexture !== void 0 && r.push(i.assignTexture(t, "anisotropyMap", s.anisotropyTexture)), Promise.all(r);
  }
}
class sn {
  constructor(e) {
    this.parser = e, this.name = S.KHR_TEXTURE_BASISU;
  }
  loadTexture(e) {
    const t = this.parser, i = t.json, n = i.textures[e];
    if (!n.extensions || !n.extensions[this.name])
      return null;
    const r = n.extensions[this.name], s = t.options.ktx2Loader;
    if (!s) {
      if (i.extensionsRequired && i.extensionsRequired.indexOf(this.name) >= 0)
        throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");
      return null;
    }
    return t.loadTextureImage(e, r.source, s);
  }
}
class rn {
  constructor(e) {
    this.parser = e, this.name = S.EXT_TEXTURE_WEBP, this.isSupported = null;
  }
  loadTexture(e) {
    const t = this.name, i = this.parser, n = i.json, r = n.textures[e];
    if (!r.extensions || !r.extensions[t])
      return null;
    const s = r.extensions[t], a = n.images[s.source];
    let o = i.textureLoader;
    if (a.uri) {
      const c = i.options.manager.getHandler(a.uri);
      c !== null && (o = c);
    }
    return this.detectSupport().then(function(c) {
      if (c) return i.loadTextureImage(e, s.source, o);
      if (n.extensionsRequired && n.extensionsRequired.indexOf(t) >= 0)
        throw new Error("THREE.GLTFLoader: WebP required by asset but unsupported.");
      return i.loadTexture(e);
    });
  }
  detectSupport() {
    return this.isSupported || (this.isSupported = new Promise(function(e) {
      const t = new Image();
      t.src = "data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA", t.onload = t.onerror = function() {
        e(t.height === 1);
      };
    })), this.isSupported;
  }
}
class on {
  constructor(e) {
    this.parser = e, this.name = S.EXT_TEXTURE_AVIF, this.isSupported = null;
  }
  loadTexture(e) {
    const t = this.name, i = this.parser, n = i.json, r = n.textures[e];
    if (!r.extensions || !r.extensions[t])
      return null;
    const s = r.extensions[t], a = n.images[s.source];
    let o = i.textureLoader;
    if (a.uri) {
      const c = i.options.manager.getHandler(a.uri);
      c !== null && (o = c);
    }
    return this.detectSupport().then(function(c) {
      if (c) return i.loadTextureImage(e, s.source, o);
      if (n.extensionsRequired && n.extensionsRequired.indexOf(t) >= 0)
        throw new Error("THREE.GLTFLoader: AVIF required by asset but unsupported.");
      return i.loadTexture(e);
    });
  }
  detectSupport() {
    return this.isSupported || (this.isSupported = new Promise(function(e) {
      const t = new Image();
      t.src = "data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAABcAAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQAMAAAAABNjb2xybmNseAACAAIABoAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAAB9tZGF0EgAKCBgABogQEDQgMgkQAAAAB8dSLfI=", t.onload = t.onerror = function() {
        e(t.height === 1);
      };
    })), this.isSupported;
  }
}
class an {
  constructor(e) {
    this.name = S.EXT_MESHOPT_COMPRESSION, this.parser = e;
  }
  loadBufferView(e) {
    const t = this.parser.json, i = t.bufferViews[e];
    if (i.extensions && i.extensions[this.name]) {
      const n = i.extensions[this.name], r = this.parser.getDependency("buffer", n.buffer), s = this.parser.options.meshoptDecoder;
      if (!s || !s.supported) {
        if (t.extensionsRequired && t.extensionsRequired.indexOf(this.name) >= 0)
          throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");
        return null;
      }
      return r.then(function(a) {
        const o = n.byteOffset || 0, c = n.byteLength || 0, u = n.count, l = n.byteStride, d = new Uint8Array(a, o, c);
        return s.decodeGltfBufferAsync ? s.decodeGltfBufferAsync(u, l, d, n.mode, n.filter).then(function(h) {
          return h.buffer;
        }) : s.ready.then(function() {
          const h = new ArrayBuffer(u * l);
          return s.decodeGltfBuffer(new Uint8Array(h), u, l, d, n.mode, n.filter), h;
        });
      });
    } else
      return null;
  }
}
class cn {
  constructor(e) {
    this.name = S.EXT_MESH_GPU_INSTANCING, this.parser = e;
  }
  createNodeMesh(e) {
    const t = this.parser.json, i = t.nodes[e];
    if (!i.extensions || !i.extensions[this.name] || i.mesh === void 0)
      return null;
    const n = t.meshes[i.mesh];
    for (const c of n.primitives)
      if (c.mode !== V.TRIANGLES && c.mode !== V.TRIANGLE_STRIP && c.mode !== V.TRIANGLE_FAN && c.mode !== void 0)
        return null;
    const s = i.extensions[this.name].attributes, a = [], o = {};
    for (const c in s)
      a.push(this.parser.getDependency("accessor", s[c]).then((u) => (o[c] = u, o[c])));
    return a.length < 1 ? null : (a.push(this.parser.createNodeMesh(e)), Promise.all(a).then((c) => {
      const u = c.pop(), l = u.isGroup ? u.children : [u], d = c[0].count, h = [];
      for (const m of l) {
        const L = new Ae(), g = new ne(), A = new Ne(), x = new ne(1, 1, 1), _ = new ct(m.geometry, m.material, d);
        for (let M = 0; M < d; M++)
          o.TRANSLATION && g.fromBufferAttribute(o.TRANSLATION, M), o.ROTATION && A.fromBufferAttribute(o.ROTATION, M), o.SCALE && x.fromBufferAttribute(o.SCALE, M), _.setMatrixAt(M, L.compose(g, A, x));
        for (const M in o)
          if (M === "_COLOR_0") {
            const w = o[M];
            _.instanceColor = new lt(w.array, w.itemSize, w.normalized);
          } else M !== "TRANSLATION" && M !== "ROTATION" && M !== "SCALE" && m.geometry.setAttribute(M, o[M]);
        ze.prototype.copy.call(_, m), this.parser.assignFinalMaterial(_), h.push(_);
      }
      return u.isGroup ? (u.clear(), u.add(...h), u) : h[0];
    }));
  }
}
const et = "glTF", de = 12, Ve = { JSON: 1313821514, BIN: 5130562 };
class ln {
  constructor(e) {
    this.name = S.KHR_BINARY_GLTF, this.content = null, this.body = null;
    const t = new DataView(e, 0, de), i = new TextDecoder();
    if (this.header = {
      magic: i.decode(new Uint8Array(e.slice(0, 4))),
      version: t.getUint32(4, !0),
      length: t.getUint32(8, !0)
    }, this.header.magic !== et)
      throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");
    if (this.header.version < 2)
      throw new Error("THREE.GLTFLoader: Legacy binary file detected.");
    const n = this.header.length - de, r = new DataView(e, de);
    let s = 0;
    for (; s < n; ) {
      const a = r.getUint32(s, !0);
      s += 4;
      const o = r.getUint32(s, !0);
      if (s += 4, o === Ve.JSON) {
        const c = new Uint8Array(e, de + s, a);
        this.content = i.decode(c);
      } else if (o === Ve.BIN) {
        const c = de + s;
        this.body = e.slice(c, c + a);
      }
      s += a;
    }
    if (this.content === null)
      throw new Error("THREE.GLTFLoader: JSON content not found.");
  }
}
class un {
  constructor(e, t) {
    if (!t)
      throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");
    this.name = S.KHR_DRACO_MESH_COMPRESSION, this.json = e, this.dracoLoader = t, this.dracoLoader.preload();
  }
  decodePrimitive(e, t) {
    const i = this.json, n = this.dracoLoader, r = e.extensions[this.name].bufferView, s = e.extensions[this.name].attributes, a = {}, o = {}, c = {};
    for (const u in s) {
      const l = He[u] || u.toLowerCase();
      a[l] = s[u];
    }
    for (const u in e.attributes) {
      const l = He[u] || u.toLowerCase();
      if (s[u] !== void 0) {
        const d = i.accessors[e.attributes[u]], h = le[d.componentType];
        c[l] = h.name, o[l] = d.normalized === !0;
      }
    }
    return t.getDependency("bufferView", r).then(function(u) {
      return new Promise(function(l, d) {
        n.decodeDracoFile(u, function(h) {
          for (const m in h.attributes) {
            const L = h.attributes[m], g = o[m];
            g !== void 0 && (L.normalized = g);
          }
          l(h);
        }, a, c, j, d);
      });
    });
  }
}
class fn {
  constructor() {
    this.name = S.KHR_TEXTURE_TRANSFORM;
  }
  extendTexture(e, t) {
    return (t.texCoord === void 0 || t.texCoord === e.channel) && t.offset === void 0 && t.rotation === void 0 && t.scale === void 0 || (e = e.clone(), t.texCoord !== void 0 && (e.channel = t.texCoord), t.offset !== void 0 && e.offset.fromArray(t.offset), t.rotation !== void 0 && (e.rotation = t.rotation), t.scale !== void 0 && e.repeat.fromArray(t.scale), e.needsUpdate = !0), e;
  }
}
class dn {
  constructor() {
    this.name = S.KHR_MESH_QUANTIZATION;
  }
}
class tt extends Dt {
  constructor(e, t, i, n) {
    super(e, t, i, n);
  }
  copySampleValue_(e) {
    const t = this.resultBuffer, i = this.sampleValues, n = this.valueSize, r = e * n * 3 + n;
    for (let s = 0; s !== n; s++)
      t[s] = i[r + s];
    return t;
  }
  interpolate_(e, t, i, n) {
    const r = this.resultBuffer, s = this.sampleValues, a = this.valueSize, o = a * 2, c = a * 3, u = n - t, l = (i - t) / u, d = l * l, h = d * l, m = e * c, L = m - c, g = -2 * h + 3 * d, A = h - d, x = 1 - g, _ = A - d + l;
    for (let M = 0; M !== a; M++) {
      const w = s[L + M + a], I = s[L + M + o] * u, k = s[m + M + a], C = s[m + M] * u;
      r[M] = x * w + _ * I + g * k + A * C;
    }
    return r;
  }
}
const hn = new Ne();
class pn extends tt {
  interpolate_(e, t, i, n) {
    const r = super.interpolate_(e, t, i, n);
    return hn.fromArray(r).normalize().toArray(r), r;
  }
}
const V = {
  POINTS: 0,
  LINES: 1,
  LINE_LOOP: 2,
  LINE_STRIP: 3,
  TRIANGLES: 4,
  TRIANGLE_STRIP: 5,
  TRIANGLE_FAN: 6
}, le = {
  5120: Int8Array,
  5121: Uint8Array,
  5122: Int16Array,
  5123: Uint16Array,
  5125: Uint32Array,
  5126: Float32Array
}, Ue = {
  9728: $e,
  9729: Ie,
  9984: gt,
  9985: mt,
  9986: pt,
  9987: qe
}, je = {
  33071: At,
  33648: Lt,
  10497: ve
}, be = {
  SCALAR: 1,
  VEC2: 2,
  VEC3: 3,
  VEC4: 4,
  MAT2: 4,
  MAT3: 9,
  MAT4: 16
}, He = {
  POSITION: "position",
  NORMAL: "normal",
  TANGENT: "tangent",
  TEXCOORD_0: "uv",
  TEXCOORD_1: "uv1",
  TEXCOORD_2: "uv2",
  TEXCOORD_3: "uv3",
  COLOR_0: "color",
  WEIGHTS_0: "skinWeight",
  JOINTS_0: "skinIndex"
}, q = {
  scale: "scale",
  translation: "position",
  rotation: "quaternion",
  weights: "morphTargetInfluences"
}, mn = {
  CUBICSPLINE: void 0,
  // We use a custom interpolant (GLTFCubicSplineInterpolation) for CUBICSPLINE tracks. Each
  // keyframe track will be initialized with a default interpolation type, then modified.
  LINEAR: Je,
  STEP: Ot
}, Re = {
  OPAQUE: "OPAQUE",
  MASK: "MASK",
  BLEND: "BLEND"
};
function gn(f) {
  return f.DefaultMaterial === void 0 && (f.DefaultMaterial = new Ye({
    color: 16777215,
    emissive: 0,
    metalness: 1,
    roughness: 1,
    transparent: !1,
    depthTest: !0,
    side: Pt
  })), f.DefaultMaterial;
}
function te(f, e, t) {
  for (const i in t.extensions)
    f[i] === void 0 && (e.userData.gltfExtensions = e.userData.gltfExtensions || {}, e.userData.gltfExtensions[i] = t.extensions[i]);
}
function W(f, e) {
  e.extras !== void 0 && (typeof e.extras == "object" ? Object.assign(f.userData, e.extras) : console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, " + e.extras));
}
function Ln(f, e, t) {
  let i = !1, n = !1, r = !1;
  for (let c = 0, u = e.length; c < u; c++) {
    const l = e[c];
    if (l.POSITION !== void 0 && (i = !0), l.NORMAL !== void 0 && (n = !0), l.COLOR_0 !== void 0 && (r = !0), i && n && r) break;
  }
  if (!i && !n && !r) return Promise.resolve(f);
  const s = [], a = [], o = [];
  for (let c = 0, u = e.length; c < u; c++) {
    const l = e[c];
    if (i) {
      const d = l.POSITION !== void 0 ? t.getDependency("accessor", l.POSITION) : f.attributes.position;
      s.push(d);
    }
    if (n) {
      const d = l.NORMAL !== void 0 ? t.getDependency("accessor", l.NORMAL) : f.attributes.normal;
      a.push(d);
    }
    if (r) {
      const d = l.COLOR_0 !== void 0 ? t.getDependency("accessor", l.COLOR_0) : f.attributes.color;
      o.push(d);
    }
  }
  return Promise.all([
    Promise.all(s),
    Promise.all(a),
    Promise.all(o)
  ]).then(function(c) {
    const u = c[0], l = c[1], d = c[2];
    return i && (f.morphAttributes.position = u), n && (f.morphAttributes.normal = l), r && (f.morphAttributes.color = d), f.morphTargetsRelative = !0, f;
  });
}
function An(f, e) {
  if (f.updateMorphTargets(), e.weights !== void 0)
    for (let t = 0, i = e.weights.length; t < i; t++)
      f.morphTargetInfluences[t] = e.weights[t];
  if (e.extras && Array.isArray(e.extras.targetNames)) {
    const t = e.extras.targetNames;
    if (f.morphTargetInfluences.length === t.length) {
      f.morphTargetDictionary = {};
      for (let i = 0, n = t.length; i < n; i++)
        f.morphTargetDictionary[t[i]] = i;
    } else
      console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.");
  }
}
function Mn(f) {
  let e;
  const t = f.extensions && f.extensions[S.KHR_DRACO_MESH_COMPRESSION];
  if (t ? e = "draco:" + t.bufferView + ":" + t.indices + ":" + we(t.attributes) : e = f.indices + ":" + we(f.attributes) + ":" + f.mode, f.targets !== void 0)
    for (let i = 0, n = f.targets.length; i < n; i++)
      e += ":" + we(f.targets[i]);
  return e;
}
function we(f) {
  let e = "";
  const t = Object.keys(f).sort();
  for (let i = 0, n = t.length; i < n; i++)
    e += t[i] + ":" + f[t[i]] + ";";
  return e;
}
function Ce(f) {
  switch (f) {
    case Int8Array:
      return 1 / 127;
    case Uint8Array:
      return 1 / 255;
    case Int16Array:
      return 1 / 32767;
    case Uint16Array:
      return 1 / 65535;
    default:
      throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.");
  }
}
function Tn(f) {
  return f.search(/\.jpe?g($|\?)/i) > 0 || f.search(/^data\:image\/jpeg/) === 0 ? "image/jpeg" : f.search(/\.webp($|\?)/i) > 0 || f.search(/^data\:image\/webp/) === 0 ? "image/webp" : f.search(/\.ktx2($|\?)/i) > 0 || f.search(/^data\:image\/ktx2/) === 0 ? "image/ktx2" : "image/png";
}
const yn = new Ae();
class xn {
  constructor(e = {}, t = {}) {
    this.json = e, this.extensions = {}, this.plugins = {}, this.options = t, this.cache = new jt(), this.associations = /* @__PURE__ */ new Map(), this.primitiveCache = {}, this.nodeCache = {}, this.meshCache = { refs: {}, uses: {} }, this.cameraCache = { refs: {}, uses: {} }, this.lightCache = { refs: {}, uses: {} }, this.sourceCache = {}, this.textureCache = {}, this.nodeNamesUsed = {};
    let i = !1, n = -1, r = !1, s = -1;
    if (typeof navigator < "u") {
      const a = navigator.userAgent;
      i = /^((?!chrome|android).)*safari/i.test(a) === !0;
      const o = a.match(/Version\/(\d+)/);
      n = i && o ? parseInt(o[1], 10) : -1, r = a.indexOf("Firefox") > -1, s = r ? a.match(/Firefox\/([0-9]+)\./)[1] : -1;
    }
    typeof createImageBitmap > "u" || i && n < 17 || r && s < 98 ? this.textureLoader = new ut(this.options.manager) : this.textureLoader = new ft(this.options.manager), this.textureLoader.setCrossOrigin(this.options.crossOrigin), this.textureLoader.setRequestHeader(this.options.requestHeader), this.fileLoader = new Le(this.options.manager), this.fileLoader.setResponseType("arraybuffer"), this.options.crossOrigin === "use-credentials" && this.fileLoader.setWithCredentials(!0);
  }
  setExtensions(e) {
    this.extensions = e;
  }
  setPlugins(e) {
    this.plugins = e;
  }
  parse(e, t) {
    const i = this, n = this.json, r = this.extensions;
    this.cache.removeAll(), this.nodeCache = {}, this._invokeAll(function(s) {
      return s._markDefs && s._markDefs();
    }), Promise.all(this._invokeAll(function(s) {
      return s.beforeRoot && s.beforeRoot();
    })).then(function() {
      return Promise.all([
        i.getDependencies("scene"),
        i.getDependencies("animation"),
        i.getDependencies("camera")
      ]);
    }).then(function(s) {
      const a = {
        scene: s[0][n.scene || 0],
        scenes: s[0],
        animations: s[1],
        cameras: s[2],
        asset: n.asset,
        parser: i,
        userData: {}
      };
      return te(r, a, n), W(a, n), Promise.all(i._invokeAll(function(o) {
        return o.afterRoot && o.afterRoot(a);
      })).then(function() {
        for (const o of a.scenes)
          o.updateMatrixWorld();
        e(a);
      });
    }).catch(t);
  }
  /**
   * Marks the special nodes/meshes in json for efficient parse.
   */
  _markDefs() {
    const e = this.json.nodes || [], t = this.json.skins || [], i = this.json.meshes || [];
    for (let n = 0, r = t.length; n < r; n++) {
      const s = t[n].joints;
      for (let a = 0, o = s.length; a < o; a++)
        e[s[a]].isBone = !0;
    }
    for (let n = 0, r = e.length; n < r; n++) {
      const s = e[n];
      s.mesh !== void 0 && (this._addNodeRef(this.meshCache, s.mesh), s.skin !== void 0 && (i[s.mesh].isSkinnedMesh = !0)), s.camera !== void 0 && this._addNodeRef(this.cameraCache, s.camera);
    }
  }
  /**
   * Counts references to shared node / Object3D resources. These resources
   * can be reused, or "instantiated", at multiple nodes in the scene
   * hierarchy. Mesh, Camera, and Light instances are instantiated and must
   * be marked. Non-scenegraph resources (like Materials, Geometries, and
   * Textures) can be reused directly and are not marked here.
   *
   * Example: CesiumMilkTruck sample model reuses "Wheel" meshes.
   */
  _addNodeRef(e, t) {
    t !== void 0 && (e.refs[t] === void 0 && (e.refs[t] = e.uses[t] = 0), e.refs[t]++);
  }
  /** Returns a reference to a shared resource, cloning it if necessary. */
  _getNodeRef(e, t, i) {
    if (e.refs[t] <= 1) return i;
    const n = i.clone(), r = (s, a) => {
      const o = this.associations.get(s);
      o != null && this.associations.set(a, o);
      for (const [c, u] of s.children.entries())
        r(u, a.children[c]);
    };
    return r(i, n), n.name += "_instance_" + e.uses[t]++, n;
  }
  _invokeOne(e) {
    const t = Object.values(this.plugins);
    t.push(this);
    for (let i = 0; i < t.length; i++) {
      const n = e(t[i]);
      if (n) return n;
    }
    return null;
  }
  _invokeAll(e) {
    const t = Object.values(this.plugins);
    t.unshift(this);
    const i = [];
    for (let n = 0; n < t.length; n++) {
      const r = e(t[n]);
      r && i.push(r);
    }
    return i;
  }
  /**
   * Requests the specified dependency asynchronously, with caching.
   * @param {string} type
   * @param {number} index
   * @return {Promise<Object3D|Material|THREE.Texture|AnimationClip|ArrayBuffer|Object>}
   */
  getDependency(e, t) {
    const i = e + ":" + t;
    let n = this.cache.get(i);
    if (!n) {
      switch (e) {
        case "scene":
          n = this.loadScene(t);
          break;
        case "node":
          n = this._invokeOne(function(r) {
            return r.loadNode && r.loadNode(t);
          });
          break;
        case "mesh":
          n = this._invokeOne(function(r) {
            return r.loadMesh && r.loadMesh(t);
          });
          break;
        case "accessor":
          n = this.loadAccessor(t);
          break;
        case "bufferView":
          n = this._invokeOne(function(r) {
            return r.loadBufferView && r.loadBufferView(t);
          });
          break;
        case "buffer":
          n = this.loadBuffer(t);
          break;
        case "material":
          n = this._invokeOne(function(r) {
            return r.loadMaterial && r.loadMaterial(t);
          });
          break;
        case "texture":
          n = this._invokeOne(function(r) {
            return r.loadTexture && r.loadTexture(t);
          });
          break;
        case "skin":
          n = this.loadSkin(t);
          break;
        case "animation":
          n = this._invokeOne(function(r) {
            return r.loadAnimation && r.loadAnimation(t);
          });
          break;
        case "camera":
          n = this.loadCamera(t);
          break;
        default:
          if (n = this._invokeOne(function(r) {
            return r != this && r.getDependency && r.getDependency(e, t);
          }), !n)
            throw new Error("Unknown type: " + e);
          break;
      }
      this.cache.add(i, n);
    }
    return n;
  }
  /**
   * Requests all dependencies of the specified type asynchronously, with caching.
   * @param {string} type
   * @return {Promise<Array<Object>>}
   */
  getDependencies(e) {
    let t = this.cache.get(e);
    if (!t) {
      const i = this, n = this.json[e + (e === "mesh" ? "es" : "s")] || [];
      t = Promise.all(n.map(function(r, s) {
        return i.getDependency(e, s);
      })), this.cache.add(e, t);
    }
    return t;
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#buffers-and-buffer-views
   * @param {number} bufferIndex
   * @return {Promise<ArrayBuffer>}
   */
  loadBuffer(e) {
    const t = this.json.buffers[e], i = this.fileLoader;
    if (t.type && t.type !== "arraybuffer")
      throw new Error("THREE.GLTFLoader: " + t.type + " buffer type is not supported.");
    if (t.uri === void 0 && e === 0)
      return Promise.resolve(this.extensions[S.KHR_BINARY_GLTF].body);
    const n = this.options;
    return new Promise(function(r, s) {
      i.load(me.resolveURL(t.uri, n.path), r, void 0, function() {
        s(new Error('THREE.GLTFLoader: Failed to load buffer "' + t.uri + '".'));
      });
    });
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#buffers-and-buffer-views
   * @param {number} bufferViewIndex
   * @return {Promise<ArrayBuffer>}
   */
  loadBufferView(e) {
    const t = this.json.bufferViews[e];
    return this.getDependency("buffer", t.buffer).then(function(i) {
      const n = t.byteLength || 0, r = t.byteOffset || 0;
      return i.slice(r, r + n);
    });
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#accessors
   * @param {number} accessorIndex
   * @return {Promise<BufferAttribute|InterleavedBufferAttribute>}
   */
  loadAccessor(e) {
    const t = this, i = this.json, n = this.json.accessors[e];
    if (n.bufferView === void 0 && n.sparse === void 0) {
      const s = be[n.type], a = le[n.componentType], o = n.normalized === !0, c = new a(n.count * s);
      return Promise.resolve(new pe(c, s, o));
    }
    const r = [];
    return n.bufferView !== void 0 ? r.push(this.getDependency("bufferView", n.bufferView)) : r.push(null), n.sparse !== void 0 && (r.push(this.getDependency("bufferView", n.sparse.indices.bufferView)), r.push(this.getDependency("bufferView", n.sparse.values.bufferView))), Promise.all(r).then(function(s) {
      const a = s[0], o = be[n.type], c = le[n.componentType], u = c.BYTES_PER_ELEMENT, l = u * o, d = n.byteOffset || 0, h = n.bufferView !== void 0 ? i.bufferViews[n.bufferView].byteStride : void 0, m = n.normalized === !0;
      let L, g;
      if (h && h !== l) {
        const A = Math.floor(d / h), x = "InterleavedBuffer:" + n.bufferView + ":" + n.componentType + ":" + A + ":" + n.count;
        let _ = t.cache.get(x);
        _ || (L = new c(a, A * h, n.count * h / u), _ = new dt(L, h / u), t.cache.add(x, _)), g = new ht(_, o, d % h / u, m);
      } else
        a === null ? L = new c(n.count * o) : L = new c(a, d, n.count * o), g = new pe(L, o, m);
      if (n.sparse !== void 0) {
        const A = be.SCALAR, x = le[n.sparse.indices.componentType], _ = n.sparse.indices.byteOffset || 0, M = n.sparse.values.byteOffset || 0, w = new x(s[1], _, n.sparse.count * A), I = new c(s[2], M, n.sparse.count * o);
        a !== null && (g = new pe(g.array.slice(), g.itemSize, g.normalized)), g.normalized = !1;
        for (let k = 0, C = w.length; k < C; k++) {
          const N = w[k];
          if (g.setX(N, I[k * o]), o >= 2 && g.setY(N, I[k * o + 1]), o >= 3 && g.setZ(N, I[k * o + 2]), o >= 4 && g.setW(N, I[k * o + 3]), o >= 5) throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.");
        }
        g.normalized = m;
      }
      return g;
    });
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#textures
   * @param {number} textureIndex
   * @return {Promise<THREE.Texture|null>}
   */
  loadTexture(e) {
    const t = this.json, i = this.options, r = t.textures[e].source, s = t.images[r];
    let a = this.textureLoader;
    if (s.uri) {
      const o = i.manager.getHandler(s.uri);
      o !== null && (a = o);
    }
    return this.loadTextureImage(e, r, a);
  }
  loadTextureImage(e, t, i) {
    const n = this, r = this.json, s = r.textures[e], a = r.images[t], o = (a.uri || a.bufferView) + ":" + s.sampler;
    if (this.textureCache[o])
      return this.textureCache[o];
    const c = this.loadImageSource(t, i).then(function(u) {
      u.flipY = !1, u.name = s.name || a.name || "", u.name === "" && typeof a.uri == "string" && a.uri.startsWith("data:image/") === !1 && (u.name = a.uri);
      const d = (r.samplers || {})[s.sampler] || {};
      return u.magFilter = Ue[d.magFilter] || Ie, u.minFilter = Ue[d.minFilter] || qe, u.wrapS = je[d.wrapS] || ve, u.wrapT = je[d.wrapT] || ve, u.generateMipmaps = !u.isCompressedTexture && u.minFilter !== $e && u.minFilter !== Ie, n.associations.set(u, { textures: e }), u;
    }).catch(function() {
      return null;
    });
    return this.textureCache[o] = c, c;
  }
  loadImageSource(e, t) {
    const i = this, n = this.json, r = this.options;
    if (this.sourceCache[e] !== void 0)
      return this.sourceCache[e].then((l) => l.clone());
    const s = n.images[e], a = self.URL || self.webkitURL;
    let o = s.uri || "", c = !1;
    if (s.bufferView !== void 0)
      o = i.getDependency("bufferView", s.bufferView).then(function(l) {
        c = !0;
        const d = new Blob([l], { type: s.mimeType });
        return o = a.createObjectURL(d), o;
      });
    else if (s.uri === void 0)
      throw new Error("THREE.GLTFLoader: Image " + e + " is missing URI and bufferView");
    const u = Promise.resolve(o).then(function(l) {
      return new Promise(function(d, h) {
        let m = d;
        t.isImageBitmapLoader === !0 && (m = function(L) {
          const g = new Pe(L);
          g.needsUpdate = !0, d(g);
        }), t.load(me.resolveURL(l, r.path), m, void 0, h);
      });
    }).then(function(l) {
      return c === !0 && a.revokeObjectURL(o), W(l, s), l.userData.mimeType = s.mimeType || Tn(s.uri), l;
    }).catch(function(l) {
      throw console.error("THREE.GLTFLoader: Couldn't load texture", o), l;
    });
    return this.sourceCache[e] = u, u;
  }
  /**
   * Asynchronously assigns a texture to the given material parameters.
   * @param {Object} materialParams
   * @param {string} mapName
   * @param {Object} mapDef
   * @return {Promise<Texture>}
   */
  assignTexture(e, t, i, n) {
    const r = this;
    return this.getDependency("texture", i.index).then(function(s) {
      if (!s) return null;
      if (i.texCoord !== void 0 && i.texCoord > 0 && (s = s.clone(), s.channel = i.texCoord), r.extensions[S.KHR_TEXTURE_TRANSFORM]) {
        const a = i.extensions !== void 0 ? i.extensions[S.KHR_TEXTURE_TRANSFORM] : void 0;
        if (a) {
          const o = r.associations.get(s);
          s = r.extensions[S.KHR_TEXTURE_TRANSFORM].extendTexture(s, a), r.associations.set(s, o);
        }
      }
      return n !== void 0 && (s.colorSpace = n), e[t] = s, s;
    });
  }
  /**
   * Assigns final material to a Mesh, Line, or Points instance. The instance
   * already has a material (generated from the glTF material options alone)
   * but reuse of the same glTF material may require multiple threejs materials
   * to accommodate different primitive types, defines, etc. New materials will
   * be created if necessary, and reused from a cache.
   * @param  {Object3D} mesh Mesh, Line, or Points instance.
   */
  assignFinalMaterial(e) {
    const t = e.geometry;
    let i = e.material;
    const n = t.attributes.tangent === void 0, r = t.attributes.color !== void 0, s = t.attributes.normal === void 0;
    if (e.isPoints) {
      const a = "PointsMaterial:" + i.uuid;
      let o = this.cache.get(a);
      o || (o = new Mt(), Te.prototype.copy.call(o, i), o.color.copy(i.color), o.map = i.map, o.sizeAttenuation = !1, this.cache.add(a, o)), i = o;
    } else if (e.isLine) {
      const a = "LineBasicMaterial:" + i.uuid;
      let o = this.cache.get(a);
      o || (o = new Tt(), Te.prototype.copy.call(o, i), o.color.copy(i.color), o.map = i.map, this.cache.add(a, o)), i = o;
    }
    if (n || r || s) {
      let a = "ClonedMaterial:" + i.uuid + ":";
      n && (a += "derivative-tangents:"), r && (a += "vertex-colors:"), s && (a += "flat-shading:");
      let o = this.cache.get(a);
      o || (o = i.clone(), r && (o.vertexColors = !0), s && (o.flatShading = !0), n && (o.normalScale && (o.normalScale.y *= -1), o.clearcoatNormalScale && (o.clearcoatNormalScale.y *= -1)), this.cache.add(a, o), this.associations.set(o, this.associations.get(i))), i = o;
    }
    e.material = i;
  }
  getMaterialType() {
    return Ye;
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#materials
   * @param {number} materialIndex
   * @return {Promise<Material>}
   */
  loadMaterial(e) {
    const t = this, i = this.json, n = this.extensions, r = i.materials[e];
    let s;
    const a = {}, o = r.extensions || {}, c = [];
    if (o[S.KHR_MATERIALS_UNLIT]) {
      const l = n[S.KHR_MATERIALS_UNLIT];
      s = l.getMaterialType(), c.push(l.extendParams(a, r, t));
    } else {
      const l = r.pbrMetallicRoughness || {};
      if (a.color = new J(1, 1, 1), a.opacity = 1, Array.isArray(l.baseColorFactor)) {
        const d = l.baseColorFactor;
        a.color.setRGB(d[0], d[1], d[2], j), a.opacity = d[3];
      }
      l.baseColorTexture !== void 0 && c.push(t.assignTexture(a, "map", l.baseColorTexture, Y)), a.metalness = l.metallicFactor !== void 0 ? l.metallicFactor : 1, a.roughness = l.roughnessFactor !== void 0 ? l.roughnessFactor : 1, l.metallicRoughnessTexture !== void 0 && (c.push(t.assignTexture(a, "metalnessMap", l.metallicRoughnessTexture)), c.push(t.assignTexture(a, "roughnessMap", l.metallicRoughnessTexture))), s = this._invokeOne(function(d) {
        return d.getMaterialType && d.getMaterialType(e);
      }), c.push(Promise.all(this._invokeAll(function(d) {
        return d.extendMaterialParams && d.extendMaterialParams(e, a);
      })));
    }
    r.doubleSided === !0 && (a.side = yt);
    const u = r.alphaMode || Re.OPAQUE;
    if (u === Re.BLEND ? (a.transparent = !0, a.depthWrite = !1) : (a.transparent = !1, u === Re.MASK && (a.alphaTest = r.alphaCutoff !== void 0 ? r.alphaCutoff : 0.5)), r.normalTexture !== void 0 && s !== he && (c.push(t.assignTexture(a, "normalMap", r.normalTexture)), a.normalScale = new We(1, 1), r.normalTexture.scale !== void 0)) {
      const l = r.normalTexture.scale;
      a.normalScale.set(l, l);
    }
    if (r.occlusionTexture !== void 0 && s !== he && (c.push(t.assignTexture(a, "aoMap", r.occlusionTexture)), r.occlusionTexture.strength !== void 0 && (a.aoMapIntensity = r.occlusionTexture.strength)), r.emissiveFactor !== void 0 && s !== he) {
      const l = r.emissiveFactor;
      a.emissive = new J().setRGB(l[0], l[1], l[2], j);
    }
    return r.emissiveTexture !== void 0 && s !== he && c.push(t.assignTexture(a, "emissiveMap", r.emissiveTexture, Y)), Promise.all(c).then(function() {
      const l = new s(a);
      return r.name && (l.name = r.name), W(l, r), t.associations.set(l, { materials: e }), r.extensions && te(n, l, r), l;
    });
  }
  /** When Object3D instances are targeted by animation, they need unique names. */
  createUniqueName(e) {
    const t = xt.sanitizeNodeName(e || "");
    return t in this.nodeNamesUsed ? t + "_" + ++this.nodeNamesUsed[t] : (this.nodeNamesUsed[t] = 0, t);
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#geometry
   *
   * Creates BufferGeometries from primitives.
   *
   * @param {Array<GLTF.Primitive>} primitives
   * @return {Promise<Array<BufferGeometry>>}
   */
  loadGeometries(e) {
    const t = this, i = this.extensions, n = this.primitiveCache;
    function r(a) {
      return i[S.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a, t).then(function(o) {
        return Ke(o, a, t);
      });
    }
    const s = [];
    for (let a = 0, o = e.length; a < o; a++) {
      const c = e[a], u = Mn(c), l = n[u];
      if (l)
        s.push(l.promise);
      else {
        let d;
        c.extensions && c.extensions[S.KHR_DRACO_MESH_COMPRESSION] ? d = r(c) : d = Ke(new Ze(), c, t), n[u] = { primitive: c, promise: d }, s.push(d);
      }
    }
    return Promise.all(s);
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#meshes
   * @param {number} meshIndex
   * @return {Promise<Group|Mesh|SkinnedMesh>}
   */
  loadMesh(e) {
    const t = this, i = this.json, n = this.extensions, r = i.meshes[e], s = r.primitives, a = [];
    for (let o = 0, c = s.length; o < c; o++) {
      const u = s[o].material === void 0 ? gn(this.cache) : this.getDependency("material", s[o].material);
      a.push(u);
    }
    return a.push(t.loadGeometries(s)), Promise.all(a).then(function(o) {
      const c = o.slice(0, o.length - 1), u = o[o.length - 1], l = [];
      for (let h = 0, m = u.length; h < m; h++) {
        const L = u[h], g = s[h];
        let A;
        const x = c[h];
        if (g.mode === V.TRIANGLES || g.mode === V.TRIANGLE_STRIP || g.mode === V.TRIANGLE_FAN || g.mode === void 0)
          A = r.isSkinnedMesh === !0 ? new bt(L, x) : new Rt(L, x), A.isSkinnedMesh === !0 && A.normalizeSkinWeights(), g.mode === V.TRIANGLE_STRIP ? A.geometry = Be(A.geometry, Xe) : g.mode === V.TRIANGLE_FAN && (A.geometry = Be(A.geometry, ke));
        else if (g.mode === V.LINES)
          A = new wt(L, x);
        else if (g.mode === V.LINE_STRIP)
          A = new Et(L, x);
        else if (g.mode === V.LINE_LOOP)
          A = new St(L, x);
        else if (g.mode === V.POINTS)
          A = new _t(L, x);
        else
          throw new Error("THREE.GLTFLoader: Primitive mode unsupported: " + g.mode);
        Object.keys(A.geometry.morphAttributes).length > 0 && An(A, r), A.name = t.createUniqueName(r.name || "mesh_" + e), W(A, r), g.extensions && te(n, A, g), t.assignFinalMaterial(A), l.push(A);
      }
      for (let h = 0, m = l.length; h < m; h++)
        t.associations.set(l[h], {
          meshes: e,
          primitives: h
        });
      if (l.length === 1)
        return r.extensions && te(n, l[0], r), l[0];
      const d = new ye();
      r.extensions && te(n, d, r), t.associations.set(d, { meshes: e });
      for (let h = 0, m = l.length; h < m; h++)
        d.add(l[h]);
      return d;
    });
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#cameras
   * @param {number} cameraIndex
   * @return {Promise<THREE.Camera>}
   */
  loadCamera(e) {
    let t;
    const i = this.json.cameras[e], n = i[i.type];
    if (!n) {
      console.warn("THREE.GLTFLoader: Missing camera parameters.");
      return;
    }
    return i.type === "perspective" ? t = new kt(It.radToDeg(n.yfov), n.aspectRatio || 1, n.znear || 1, n.zfar || 2e6) : i.type === "orthographic" && (t = new vt(-n.xmag, n.xmag, n.ymag, -n.ymag, n.znear, n.zfar)), i.name && (t.name = this.createUniqueName(i.name)), W(t, i), Promise.resolve(t);
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#skins
   * @param {number} skinIndex
   * @return {Promise<Skeleton>}
   */
  loadSkin(e) {
    const t = this.json.skins[e], i = [];
    for (let n = 0, r = t.joints.length; n < r; n++)
      i.push(this._loadNodeShallow(t.joints[n]));
    return t.inverseBindMatrices !== void 0 ? i.push(this.getDependency("accessor", t.inverseBindMatrices)) : i.push(null), Promise.all(i).then(function(n) {
      const r = n.pop(), s = n, a = [], o = [];
      for (let c = 0, u = s.length; c < u; c++) {
        const l = s[c];
        if (l) {
          a.push(l);
          const d = new Ae();
          r !== null && d.fromArray(r.array, c * 16), o.push(d);
        } else
          console.warn('THREE.GLTFLoader: Joint "%s" could not be found.', t.joints[c]);
      }
      return new Ht(a, o);
    });
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#animations
   * @param {number} animationIndex
   * @return {Promise<AnimationClip>}
   */
  loadAnimation(e) {
    const t = this.json, i = this, n = t.animations[e], r = n.name ? n.name : "animation_" + e, s = [], a = [], o = [], c = [], u = [];
    for (let l = 0, d = n.channels.length; l < d; l++) {
      const h = n.channels[l], m = n.samplers[h.sampler], L = h.target, g = L.node, A = n.parameters !== void 0 ? n.parameters[m.input] : m.input, x = n.parameters !== void 0 ? n.parameters[m.output] : m.output;
      L.node !== void 0 && (s.push(this.getDependency("node", g)), a.push(this.getDependency("accessor", A)), o.push(this.getDependency("accessor", x)), c.push(m), u.push(L));
    }
    return Promise.all([
      Promise.all(s),
      Promise.all(a),
      Promise.all(o),
      Promise.all(c),
      Promise.all(u)
    ]).then(function(l) {
      const d = l[0], h = l[1], m = l[2], L = l[3], g = l[4], A = [];
      for (let x = 0, _ = d.length; x < _; x++) {
        const M = d[x], w = h[x], I = m[x], k = L[x], C = g[x];
        if (M === void 0) continue;
        M.updateMatrix && M.updateMatrix();
        const N = i._createAnimationTracks(M, w, I, k, C);
        if (N)
          for (let U = 0; U < N.length; U++)
            A.push(N[U]);
      }
      return new Ct(r, void 0, A);
    });
  }
  createNodeMesh(e) {
    const t = this.json, i = this, n = t.nodes[e];
    return n.mesh === void 0 ? null : i.getDependency("mesh", n.mesh).then(function(r) {
      const s = i._getNodeRef(i.meshCache, n.mesh, r);
      return n.weights !== void 0 && s.traverse(function(a) {
        if (a.isMesh)
          for (let o = 0, c = n.weights.length; o < c; o++)
            a.morphTargetInfluences[o] = n.weights[o];
      }), s;
    });
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#nodes-and-hierarchy
   * @param {number} nodeIndex
   * @return {Promise<Object3D>}
   */
  loadNode(e) {
    const t = this.json, i = this, n = t.nodes[e], r = i._loadNodeShallow(e), s = [], a = n.children || [];
    for (let c = 0, u = a.length; c < u; c++)
      s.push(i.getDependency("node", a[c]));
    const o = n.skin === void 0 ? Promise.resolve(null) : i.getDependency("skin", n.skin);
    return Promise.all([
      r,
      Promise.all(s),
      o
    ]).then(function(c) {
      const u = c[0], l = c[1], d = c[2];
      d !== null && u.traverse(function(h) {
        h.isSkinnedMesh && h.bind(d, yn);
      });
      for (let h = 0, m = l.length; h < m; h++)
        u.add(l[h]);
      return u;
    });
  }
  // ._loadNodeShallow() parses a single node.
  // skin and child nodes are created and added in .loadNode() (no '_' prefix).
  _loadNodeShallow(e) {
    const t = this.json, i = this.extensions, n = this;
    if (this.nodeCache[e] !== void 0)
      return this.nodeCache[e];
    const r = t.nodes[e], s = r.name ? n.createUniqueName(r.name) : "", a = [], o = n._invokeOne(function(c) {
      return c.createNodeMesh && c.createNodeMesh(e);
    });
    return o && a.push(o), r.camera !== void 0 && a.push(n.getDependency("camera", r.camera).then(function(c) {
      return n._getNodeRef(n.cameraCache, r.camera, c);
    })), n._invokeAll(function(c) {
      return c.createNodeAttachment && c.createNodeAttachment(e);
    }).forEach(function(c) {
      a.push(c);
    }), this.nodeCache[e] = Promise.all(a).then(function(c) {
      let u;
      if (r.isBone === !0 ? u = new Nt() : c.length > 1 ? u = new ye() : c.length === 1 ? u = c[0] : u = new ze(), u !== c[0])
        for (let l = 0, d = c.length; l < d; l++)
          u.add(c[l]);
      if (r.name && (u.userData.name = r.name, u.name = s), W(u, r), r.extensions && te(i, u, r), r.matrix !== void 0) {
        const l = new Ae();
        l.fromArray(r.matrix), u.applyMatrix4(l);
      } else
        r.translation !== void 0 && u.position.fromArray(r.translation), r.rotation !== void 0 && u.quaternion.fromArray(r.rotation), r.scale !== void 0 && u.scale.fromArray(r.scale);
      return n.associations.has(u) || n.associations.set(u, {}), n.associations.get(u).nodes = e, u;
    }), this.nodeCache[e];
  }
  /**
   * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#scenes
   * @param {number} sceneIndex
   * @return {Promise<Group>}
   */
  loadScene(e) {
    const t = this.extensions, i = this.json.scenes[e], n = this, r = new ye();
    i.name && (r.name = n.createUniqueName(i.name)), W(r, i), i.extensions && te(t, r, i);
    const s = i.nodes || [], a = [];
    for (let o = 0, c = s.length; o < c; o++)
      a.push(n.getDependency("node", s[o]));
    return Promise.all(a).then(function(o) {
      for (let u = 0, l = o.length; u < l; u++)
        r.add(o[u]);
      const c = (u) => {
        const l = /* @__PURE__ */ new Map();
        for (const [d, h] of n.associations)
          (d instanceof Te || d instanceof Pe) && l.set(d, h);
        return u.traverse((d) => {
          const h = n.associations.get(d);
          h != null && l.set(d, h);
        }), l;
      };
      return n.associations = c(r), r;
    });
  }
  _createAnimationTracks(e, t, i, n, r) {
    const s = [], a = e.name ? e.name : e.uuid, o = [];
    q[r.path] === q.weights ? e.traverse(function(d) {
      d.morphTargetInfluences && o.push(d.name ? d.name : d.uuid);
    }) : o.push(a);
    let c;
    switch (q[r.path]) {
      case q.weights:
        c = Fe;
        break;
      case q.rotation:
        c = Ge;
        break;
      case q.position:
      case q.scale:
        c = De;
        break;
      default:
        switch (i.itemSize) {
          case 1:
            c = Fe;
            break;
          case 2:
          case 3:
          default:
            c = De;
            break;
        }
        break;
    }
    const u = n.interpolation !== void 0 ? mn[n.interpolation] : Je, l = this._getArrayFromAccessor(i);
    for (let d = 0, h = o.length; d < h; d++) {
      const m = new c(
        o[d] + "." + q[r.path],
        t.array,
        l,
        u
      );
      n.interpolation === "CUBICSPLINE" && this._createCubicSplineTrackInterpolant(m), s.push(m);
    }
    return s;
  }
  _getArrayFromAccessor(e) {
    let t = e.array;
    if (e.normalized) {
      const i = Ce(t.constructor), n = new Float32Array(t.length);
      for (let r = 0, s = t.length; r < s; r++)
        n[r] = t[r] * i;
      t = n;
    }
    return t;
  }
  _createCubicSplineTrackInterpolant(e) {
    e.createInterpolant = function(i) {
      const n = this instanceof Ge ? pn : tt;
      return new n(this.times, this.values, this.getValueSize() / 3, i);
    }, e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline = !0;
  }
}
function bn(f, e, t) {
  const i = e.attributes, n = new Ft();
  if (i.POSITION !== void 0) {
    const a = t.json.accessors[i.POSITION], o = a.min, c = a.max;
    if (o !== void 0 && c !== void 0) {
      if (n.set(
        new ne(o[0], o[1], o[2]),
        new ne(c[0], c[1], c[2])
      ), a.normalized) {
        const u = Ce(le[a.componentType]);
        n.min.multiplyScalar(u), n.max.multiplyScalar(u);
      }
    } else {
      console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");
      return;
    }
  } else
    return;
  const r = e.targets;
  if (r !== void 0) {
    const a = new ne(), o = new ne();
    for (let c = 0, u = r.length; c < u; c++) {
      const l = r[c];
      if (l.POSITION !== void 0) {
        const d = t.json.accessors[l.POSITION], h = d.min, m = d.max;
        if (h !== void 0 && m !== void 0) {
          if (o.setX(Math.max(Math.abs(h[0]), Math.abs(m[0]))), o.setY(Math.max(Math.abs(h[1]), Math.abs(m[1]))), o.setZ(Math.max(Math.abs(h[2]), Math.abs(m[2]))), d.normalized) {
            const L = Ce(le[d.componentType]);
            o.multiplyScalar(L);
          }
          a.max(o);
        } else
          console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");
      }
    }
    n.expandByVector(a);
  }
  f.boundingBox = n;
  const s = new Gt();
  n.getCenter(s.center), s.radius = n.min.distanceTo(n.max) / 2, f.boundingSphere = s;
}
function Ke(f, e, t) {
  const i = e.attributes, n = [];
  function r(s, a) {
    return t.getDependency("accessor", s).then(function(o) {
      f.setAttribute(a, o);
    });
  }
  for (const s in i) {
    const a = He[s] || s.toLowerCase();
    a in f.attributes || n.push(r(i[s], a));
  }
  if (e.indices !== void 0 && !f.index) {
    const s = t.getDependency("accessor", e.indices).then(function(a) {
      f.setIndex(a);
    });
    n.push(s);
  }
  return _e.workingColorSpace !== j && "COLOR_0" in i && console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${_e.workingColorSpace}" not supported.`), W(f, e), bn(f, e, t), Promise.all(n).then(function() {
    return e.targets !== void 0 ? Ln(f, e.targets, t) : f;
  });
}
const ae = (f) => 28.95 + f * 2.76, Rn = 1.66;
function wn(f, e) {
  const t = new ne(), i = new Ne();
  let n = 0, r = 0, s = 0, a = 0, o = 0;
  const c = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function u(l, d) {
    if (!d && !n) return;
    n = c ? Number(d) : Math.min(1, Math.max(0, n + (d ? 1 : -1) * l / 0.64)), a += l;
    const h = n * n * n * (10 + n * (-15 + 6 * n));
    r = Math.max(0, r - l * 1.35), s = Math.max(0, s - l * 4);
    const m = c ? 0 : Math.sin(r * Math.PI) * 0.036, g = f.aspect < 1.2 ? 58 : 45, A = Math.min(0.925, 0.96 * f.aspect / 1.6), x = 0.625 / Math.tan(g * Math.PI / 360) / A;
    t.set(ae(o), 1.72, Rn + x), f.position.lerp(t, h), f.quaternion.slerp(i, h), f.fov += (g - f.fov) * h;
    const _ = c ? 0 : Math.sin(a * 95) * s * 3e-3;
    f.position.x += _, f.position.z -= m, f.updateProjectionMatrix();
    const M = innerHeight * A * x / (x - m), w = M * 1.6, I = innerHeight > innerWidth;
    e.style.width = w + "px", e.style.height = (I ? Math.min(innerHeight * 0.93, w * 1.52) : M) + "px", e.style.transform = "translate(calc(-50% + " + -_ * w * 0.5 + "px),-50%)", e.style.opacity = String(Math.max(0, Math.min(1, (h - 0.94) / 0.06))), e.style.pointerEvents = d && n > 0.91 ? "auto" : "none";
  }
  return { frame: u, at(l) {
    o = l, r = s = 0;
  }, win() {
    r = s = 1;
  }, get progress() {
    return n;
  } };
}
const En = [
  {
    name: "Dypdykk",
    theme: "Korallrev",
    colors: [
      "#17d5bc",
      "#113d56",
      "#ffd48c"
    ],
    symbols: [
      "Bølge",
      "Skjell",
      "Fisk",
      "Sjøstjerne",
      "Perle",
      "Dykkerhjelm",
      "Skattekiste",
      "Kompass",
      "Blekksprut"
    ],
    pay: [
      0.2,
      0.2,
      0.4,
      0.6,
      0.8,
      1,
      1.2
    ],
    feature: "Kaskader gir +1× per fall, opptil +3×.",
    mode: "tide",
    salt: 313,
    wild: 0.012,
    scatterChance: 0.04,
    spins: 5,
    maxMult: 6,
    rtp: 94.6815,
    bonusRate: 2.0721,
    hitRate: 38.0501,
    profitRate: 20.5002,
    maxWin: 68.4,
    sd: 2.59,
    meanHit: 2.488,
    interval: 48.26,
    description: "Minst fem like hvor som helst. Wild teller for én type. 6 / 7 / 8+ gir 2× / 3× / 5× grunnverdien.",
    bonus: "3 kompass-symboler ved start gir 5 frispinn. +2 ved nytt treff, maks 10. +1× fra hvert andre frispinn. Tak 6×."
  },
  {
    name: "Fjordgull",
    theme: "Vikingskatt",
    colors: [
      "#fbb949",
      "#582d2b",
      "#ffeda2"
    ],
    symbols: [
      "Gran",
      "Øks",
      "Fjell",
      "Gullklump",
      "Hestesko",
      "Langskip",
      "Krone",
      "Sol",
      "Drage"
    ],
    pay: [
      0.2,
      0.2,
      0.2,
      0.4,
      0.8,
      1.2,
      1.8
    ],
    feature: "Én eller flere drager gir +1× på hele feltet.",
    mode: "dragon",
    salt: 577,
    wild: 0.01365,
    scatterChance: 0.038,
    spins: 6,
    maxMult: 6,
    rtp: 94.2175,
    bonusRate: 1.7982,
    hitRate: 38.9198,
    profitRate: 22.5609,
    maxWin: 63.2,
    sd: 2.444,
    meanHit: 2.421,
    interval: 55.61,
    description: "Minst fem like hvor som helst. Wild teller for én type. 6 / 7 / 8+ gir 2× / 3× / 5× grunnverdien.",
    bonus: "3 sol-symboler ved start gir 6 frispinn. +2 ved nytt treff, maks 10. +1× fra hvert andre frispinn. Tak 6×."
  },
  {
    name: "Nordlys",
    theme: "Polarnatt",
    colors: [
      "#9d91ff",
      "#26215c",
      "#65f9d1"
    ],
    symbols: [
      "Stjerne",
      "Snøkrystall",
      "Måne",
      "Planet",
      "Telt",
      "Lykt",
      "Ravn",
      "Komet",
      "Nordlys"
    ],
    pay: [
      0.2,
      0.2,
      0.4,
      0.8,
      1.2,
      1.6,
      2.4
    ],
    feature: "I frispinn fyller det første nordlyset hele hjulet, unntatt kometer.",
    mode: "sky",
    salt: 911,
    wild: 0.01,
    scatterChance: 0.035,
    spins: 5,
    maxMult: 4,
    rtp: 95.8113,
    bonusRate: 1.3702,
    hitRate: 37.3154,
    profitRate: 24.305,
    maxWin: 87.2,
    sd: 2.51,
    meanHit: 2.568,
    interval: 72.98,
    description: "Minst fem like hvor som helst. Wild teller for én type. 6 / 7 / 8+ gir 2× / 3× / 5× grunnverdien.",
    bonus: "3 komet-symboler ved start gir 5 frispinn. +2 ved nytt treff, maks 10. +1× fra hvert andre frispinn. Tak 4×."
  },
  {
    name: "Kruttønna",
    theme: "Kaperfart",
    colors: [
      "#f96f55",
      "#421f36",
      "#ffcf70"
    ],
    symbols: [
      "Tau",
      "Krok",
      "Sverd",
      "Flagg",
      "Kanon",
      "Tønne",
      "Hodeskalle",
      "Kart",
      "Bombe"
    ],
    pay: [
      0.2,
      0.2,
      0.2,
      0.4,
      0.6,
      1,
      1.8
    ],
    feature: "Hver bombe gir +2×. I bonus gir hvert fall ytterligere +1×.",
    mode: "blast",
    salt: 1237,
    wild: 0.011,
    scatterChance: 0.033,
    spins: 6,
    maxMult: 9,
    rtp: 95.6027,
    bonusRate: 1.2283,
    hitRate: 37.4512,
    profitRate: 20.7153,
    maxWin: 91.4,
    sd: 2.75,
    meanHit: 2.553,
    interval: 81.41,
    description: "Minst fem like hvor som helst. Wild teller for én type. 6 / 7 / 8+ gir 2× / 3× / 5× grunnverdien.",
    bonus: "3 kart-symboler ved start gir 6 frispinn. +2 ved nytt treff, maks 10. +1× fra hvert andre frispinn. Tak 9×."
  },
  {
    name: "Iskrone",
    theme: "Vinterborg",
    colors: [
      "#78dfff",
      "#163b63",
      "#f2fbff"
    ],
    symbols: [
      "Istapp",
      "Krystall",
      "Furu",
      "Skjold",
      "Borg",
      "Diamant",
      "Krone",
      "Isfjell",
      "Ulv"
    ],
    pay: [
      0.2,
      0.2,
      0.4,
      0.8,
      1,
      1.4,
      2.4
    ],
    feature: "Opptil to ulver fryses fast mellom frispinn. De forsvinner som normalt i kaskader.",
    mode: "ice",
    salt: 1669,
    wild: 9e-3,
    scatterChance: 0.035,
    spins: 6,
    maxMult: 5,
    rtp: 94.424,
    bonusRate: 1.4,
    hitRate: 36.7226,
    profitRate: 21.5004,
    maxWin: 92.6,
    sd: 2.901,
    meanHit: 2.571,
    interval: 71.43,
    description: "Minst fem like hvor som helst. Wild teller for én type. 6 / 7 / 8+ gir 2× / 3× / 5× grunnverdien.",
    bonus: "3 isfjell-symboler ved start gir 6 frispinn. +2 ved nytt treff, maks 10. +1× fra hvert andre frispinn. Tak 5×."
  }
];
function nt(f, e, t) {
  const i = f();
  return i < e.wild ? 8 : t && i < e.wild + e.scatterChance ? 7 : Math.floor(f() * 7);
}
function Sn(f, e, t, i) {
  const n = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (const l of f) n[l]++;
  const r = (l, d) => d < 5 ? 0 : t * Math.round(e.pay[l] * 5) * i * (d === 5 ? 1 : d === 6 ? 2 : d === 7 ? 3 : 5);
  let s = 0, a = -1;
  if (n[8]) for (let l = 0; l < 7; l++) {
    const d = r(l, n[l] + n[8]);
    n[l] && d > s && (s = d, a = l);
  }
  const o = [], c = [];
  let u = 0;
  for (let l = 0; l < 7; l++) {
    const d = r(l, n[l] + (l === a ? n[8] : 0));
    if (!d) continue;
    const h = [];
    for (let m = 0; m < 15; m++) (f[m] === l || f[m] === 8 && l === a) && (h.push(m), c.push(m));
    o.push({ symbol: l, ids: h, value: d }), u += d;
  }
  return { wins: o, removed: c, payout: u, scatter: n[7] };
}
function _n(f, e, t, i) {
  const n = f.slice();
  for (let r = 2; r < 15; r += 3) {
    let s = r;
    for (let a = r; a > r - 3; a--) e.includes(a) || (n[s--] = f[a]);
    for (; s > r - 3; ) n[s--] = nt(i, t, !1);
  }
  return n;
}
function kn(f, e, t, i) {
  if (i) {
    if (f.mode === "ice") {
      for (const n of t) e[n] = 8;
      for (let n = 0; n < 15 && t.length < 2; n++) e[n] === 8 && !t.includes(n) && t.push(n);
    }
    if (f.mode === "sky") {
      const n = e.indexOf(8);
      if (n >= 0)
        for (let r = n - n % 3; r < n - n % 3 + 3; r++) e[r] !== 7 && (e[r] = 8);
    }
  }
}
function In(f, e, t, i) {
  let n = 1 + Math.floor(t / 2);
  if (f.mode === "tide" && (n += Math.min(i, 3)), f.mode === "dragon" && e.includes(8) && n++, f.mode === "blast") {
    for (const r of e) r === 8 && (n += 2);
    t && (n += i);
  }
  return Math.min(f.maxMult, n);
}
const $ = En, ce = [5, 10, 20, 50, 100], st = 131072;
function vn(f) {
  let e = f | 0;
  return () => {
    let t = e = e + 1831565813 | 0;
    return t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function Hn(f, e, t) {
  const i = $[f];
  if (!i || !ce.includes(e) || !Number.isInteger(t) || t < 0 || t >= st) throw new RangeError("Ugyldig spill, innsats eller trekning");
  const n = vn(t + Math.imul(i.salt, 131072)), r = [], s = [];
  let a = 0, o = 0;
  for (let c = 0; c <= o; c++) {
    let u = [];
    for (let l = 0; l < 15; l++) u.push(nt(n, i, !0));
    kn(i, u, s, c);
    for (let l = 0; l < 12; l++) {
      const d = In(i, u, c, l), { wins: h, removed: m, payout: L, scatter: g } = Sn(u, i, e / 5, d), A = !l && g >= 3 ? Math.min(10 - o, c ? 2 : i.spins) : 0;
      if (o += A, a += L, r.push({ cells: u, wins: h, removed: m, locks: s.filter((x) => u[x] === 8), multiplier: d, free: c, newFree: A, remaining: o - c, cascade: l, payout: L, total: a, scatter: g }), !m.length || l === 11) break;
      u = _n(u, m, i, n);
    }
  }
  return { frames: r, payout: a, bet: e, freeSpins: o };
}
function Cn(f, e) {
  return Hn(f, e, crypto.getRandomValues(new Uint32Array(1))[0] & st - 1);
}
const Nn = [
  [
    ["M5 47Q14 48 20 30Q28 5 49 13Q60 17 57 29Q50 18 41 25Q32 33 43 41Q48 45 59 42Q39 62 5 47Z", "M15 44Q22 39 27 28Q33 15 46 17M27 45Q38 51 47 47"],
    ["M27 55L6 28Q2 17 14 18Q14 8 24 12Q32 3 40 12Q50 8 50 18Q62 17 58 28L37 55Z", "M17 21L29 46M26 16L31 46M38 16L33 46M47 21L35 46M25 49H39"],
    ["M8 32Q18 15 33 20L40 12L43 24L47 28L59 18L56 32L59 46L46 37Q26 56 8 32Z", "M21 25Q31 32 21 40M16 31h1M34 29l4 4-5 3"],
    ["M32 5Q36 22 40 23L59 25L44 38L49 56L32 46L15 56L20 38L5 25L25 23Z", "M32 18V32L21 46M32 32L43 46M32 32L46 28M32 32L18 28"],
    ["M6 35Q16 30 32 42Q44 31 58 35Q50 58 32 56Q14 57 6 35Z M17 26A15 15 0 1 0 47 26A15 15 0 1 0 17 26Z", "M23 24Q24 17 32 17M15 41Q28 53 47 44"],
    ["M12 42V27A20 20 0 0 1 52 27V42L58 47V54H6V47Z M26 7V4H38V7", "M19 29A13 13 0 1 0 45 29A13 13 0 1 0 19 29M24 24Q29 17 36 21M16 49H48M12 25H7V34H12M52 25H57V34H52"],
    ["M6 26Q6 13 19 13H45Q58 13 58 26V52H6Z", "M6 30H26V38H38V30H58M16 14V51M48 14V51M30 31H34M32 32V35M9 44H13M51 44H55"],
    ["M7 32A25 25 0 1 0 57 32A25 25 0 1 0 7 32Z", "M42 16L36 36L22 48L28 28Z M28 28L36 36M32 8V12M32 52V56M8 32H13M51 32H56"],
    ["M15 41Q11 32 15 21A18 18 0 0 1 49 21Q53 32 49 41L58 37Q60 50 45 49Q39 57 32 52Q25 57 19 49Q4 50 6 37Z", "M21 27l5 4M43 27l-5 4M25 44Q23 49 19 49M39 44Q41 49 45 49M32 44V52"]
  ],
  [
    ["M32 4L48 24H41L54 37H46L60 51H36V59H28V51H4L18 37H10L23 24H16Z", "M23 24H35M17 37H38M31 11L26 18"],
    ["M13 52L39 14L44 18L19 56Z M24 9Q38 18 52 14Q45 24 49 35Q30 34 24 9Z", "M34 16L41 26M12 50L21 56"],
    ["M3 50L23 14L31 29L41 7L61 50Z", "M14 30L21 27L25 31L28 25M33 25L39 21L43 24L48 20M31 30L21 50M9 51H55"],
    ["M6 40L14 24L27 20L35 10L52 16L59 36L45 51L20 54Z", "M14 24L27 37L20 54M27 37L40 31L52 16M40 31L45 51M27 20L40 31M18 29L25 27"],
    ["M13 9H24V18H21V35Q21 46 32 46Q43 46 43 35V18H40V9H51Q59 28 54 43Q49 57 32 57Q15 57 10 43Q5 28 13 9Z", "M15 24V26M15 35V37M49 24V26M49 35V37M24 50H25M39 50H40"],
    ["M5 36L32 43L58 35Q52 56 32 54Q11 56 5 36Z M30 7L13 33H30Z M35 11L51 32H35Z", "M32 6V43M16 45L19 48M27 48H28M37 48H38M48 45L45 48"],
    ["M6 15L22 28L32 9L42 28L58 15L50 52H14Z", "M14 44H50M32 25L37 33L32 39L27 33Z M15 31L18 35M49 31L46 35"],
    ["M32 3L38 14L50 9L49 22L61 27L51 35L55 47L42 46L38 59L29 50L17 57L17 44L4 40L13 31L6 20L19 19L21 6Z", "M19 32A13 13 0 1 0 45 32A13 13 0 1 0 19 32M25 28Q28 23 34 25"],
    ["M7 54L17 39L10 37L22 31L12 12L31 19L44 5L45 23L58 36L53 45L34 42L42 56Z", "M31 25L42 29L36 31ZM49 38H51M17 16L25 24"]
  ],
  [
    ["M32 4L38 24L59 32L38 40L32 60L26 40L5 32L26 24Z", "M32 18V46M20 32H44"],
    ["M32 7L36 25L54 18L40 32L54 46L36 39L32 57L28 39L10 46L24 32L10 18L28 25Z", "M32 4V60M8 17L56 47M8 47L56 17M25 9L32 15L39 9M25 55L32 49L39 55"],
    ["M43 6A26 26 0 1 0 57 40Q39 47 30 31Q23 14 43 6Z", "M18 20Q8 37 24 46M44 16V29M37 23H51"],
    ["M11 31A21 21 0 1 0 53 31A21 21 0 1 0 11 31Z", "M15 20Q9 27 7 38M12 31Q-5 46 14 43Q39 39 57 23Q65 13 49 20M27 46L40 41"],
    ["M4 51L27 12H42L60 51Z", "M27 12L48 51M17 51L27 31L37 51M25 8L33 20M18 50H36"],
    ["M14 20H50L45 49L51 55H13L19 49Z M23 19V12Q32 3 41 12V19Z", "M17 25H47M19 47H45M32 28Q44 43 32 43Q20 43 32 28Z"],
    ["M4 12L26 25L32 18L44 21L39 26L60 12L51 33L39 38L43 54L32 48L21 54L25 38L13 33Z", "M14 23L23 32M50 23L41 32M32 27H33"],
    ["M4 41L24 34L42 9L38 24L60 5L41 36L33 54L11 57Z", "M13 43A10 10 0 1 0 33 43A10 10 0 1 0 13 43M31 34L48 18"],
    ["M5 15Q19 31 34 14Q49 3 59 13L51 42L40 32L34 52L25 35L15 49Z", "M11 24Q25 36 40 19L51 16M20 30L17 41M32 27L34 40M46 24L50 31"]
  ],
  [
    ["M6 30A22 22 0 1 0 50 30A22 22 0 1 0 6 30M17 30A11 11 0 1 0 39 30A11 11 0 1 0 17 30M36 41L59 48L56 56L36 51Z", "M15 15L24 19M29 8L37 23M47 21L39 30M48 34L40 37M20 40L27 52M7 35L17 30"],
    ["M40 19A8 8 0 1 0 39 19V40Q26 57 17 39L25 38L8 21Q4 52 26 56Q50 58 48 20Z", "M37 11H42M26 50Q40 52 44 38"],
    ["M13 42L43 12L58 6L52 21L22 49Z M15 33L30 48L26 52L11 37Z M14 43L5 51L12 58L20 49Z", "M46 18L22 42M12 36L28 52"],
    ["M13 7H18V12Q32 5 42 14L56 10V36Q40 44 34 35L18 39V57H13Z", "M29 19L44 31M44 19L29 31M16 7V55"],
    ["M6 34L39 14L46 26L12 44Z M37 12L45 8L55 27L47 30Z M11 47H51V52H11Z", "M14 27L23 40M47 15L51 24M18 44A11 11 0 1 0 40 44A11 11 0 1 0 18 44M29 39V49M24 44H34"],
    ["M16 8H48Q59 32 48 56H16Q5 32 16 8Z", "M14 15H50M11 23H53M11 41H53M14 49H50M23 9Q18 32 23 55M41 9Q46 32 41 55"],
    ["M11 34Q2 9 32 7Q62 9 53 34L46 42V54H18V42Z", "M19 24L26 29L20 34L16 29Z M45 24L38 29L44 34L48 29Z M32 34L29 39H35Z M25 47V53M32 47V53M39 47V53"],
    ["M5 15L23 8L41 16L59 8V49L41 56L23 49L5 56Z", "M23 8V49M41 16V56M28 25L37 37M37 25L28 37M13 40L17 37M47 20H53"],
    ["M7 38A20 20 0 1 0 47 38A20 20 0 1 0 7 38M28 19L33 10L45 16L40 24Z", "M15 37Q16 28 26 27M40 13L51 12M52 7V17M47 12H57"]
  ],
  [
    ["M9 10H55L50 32L44 22L34 58L26 28L20 41Z", "M16 16H48M29 18L34 42M40 16L35 29"],
    ["M9 21L29 5L47 16L55 43L32 59L12 46Z", "M9 21L30 26L47 16M30 26L32 59M16 24L22 45M30 26L29 5"],
    ["M31 6L47 23H41L51 35H45L59 48H36V58H28V48H5L19 35H13L23 23H17Z", "M18 29L27 25L35 30L43 25M12 42L22 38L32 43L42 38L51 42"],
    ["M32 5L54 14V32Q51 49 32 59Q13 49 10 32V14Z", "M32 13L45 19V31Q42 41 32 49Q22 41 19 31V19ZM32 19V42"],
    ["M7 50V20H13V26H20V20H25V34H39V20H44V26H51V20H57V50Z M24 19L32 6L40 19V33H24Z", "M27 50V42Q32 36 37 42V50M32 24V28M15 33V37M49 33V37"],
    ["M5 25L17 10H47L59 25L32 56Z", "M5 25H59M17 10L23 25L32 56L41 25L47 10M23 25L32 10L41 25"],
    ["M5 11L22 25L32 5L42 25L59 11L51 53H13Z", "M11 40H53M13 46H51M32 18L38 28L32 36L26 28Z M14 26L19 32M50 26L45 32"],
    ["M5 45L18 19L26 28L38 7L59 45L35 56Z", "M18 19L22 35L5 45M26 28L35 56M38 7L44 35L59 45M35 56L44 35M15 43H50"],
    ["M8 7L24 18H40L56 7L52 34L32 58L12 34Z", "M16 22L25 31L18 29M48 22L39 31L46 29M25 41H39L32 48ZM32 33V41"]
  ]
], On = ["#5ed5fc", "#f79075", "#69edb6", "#c09aff", "#ff92bf", "#ffda8c", "#ffb73f", "#ffe57e", "#b8f6ff"];
function Pn(f, e) {
  const [t, i] = Nn[f][e];
  return '<svg viewBox="0 0 64 64" aria-hidden="true" style="color:' + On[e] + '"><path d="' + t + '" fill="currentColor" fill-rule="evenodd" stroke="#fff3bc" stroke-width="1.4" stroke-linejoin="round"/><path d="' + i + '" fill="none" stroke="#172837" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg>';
}
const G = (f) => f.toLocaleString("nb-NO", { maximumFractionDigits: 2 });
function Dn(f, e, t, i) {
  const n = $[e], r = document.createElement("div");
  r.className = "sol-reel", ["--main", "--deep", "--honey"].forEach((p, R) => r.style.setProperty(p, n.colors[R]));
  const s = (p, R, y) => '<button type="button" data-act="' + p + '" title="' + y + '" aria-label="' + y + '">' + R + "</button>";
  r.innerHTML = `
 <div class="sr-top">
   ${s("exit", "‹", "Gå fra automaten")}<div class="sr-brand"><small>SOLHAVN　✦　0${e + 1}</small><strong>${n.name}</strong></div>
   <div class="sr-free">Free Play – no real money</div>
   ${s("sound", "♫", "Skru lyd av eller på")}${s("info", "i", "Regler og gevinster")}
 </div>
 <div class="sr-meter"><span class="sr-note" role="status"></span><strong class="sr-mult"></strong></div>
 <div class="sr-field"></div>
 <div class="sr-bar">
  <div><small>SALDO</small><strong class="sr-coins"></strong></div>
  <div class="sr-stake">${s("minus", "−", "Senk innsatsen")}<div><small>INNSATS</small><strong class="sr-amount"></strong></div>${s("plus", "+", "Øk innsatsen")}</div>
  <div><small>UTBETALT</small><strong class="sr-award"></strong></div>
  ${s("auto", "Auto", "Auto eller stopp")}${s("spin", "Spinn", "Spinn")}
 </div>
 <div class="sr-pop" hidden></div>
 <div class="sr-coinsfx" aria-hidden="true"></div>`, f.replaceChildren(r);
  const a = (p) => r.querySelector(p), o = (p) => a('[data-act="' + p + '"]'), c = a(".sr-field"), u = a(".sr-note"), l = a(".sr-pop"), d = a(".sr-coins"), h = a(".sr-amount"), m = a(".sr-award"), L = a(".sr-mult"), g = Array.from({ length: 15 }, () => {
    let p = document.createElement("div");
    return c.append(p), p;
  }), A = new AbortController(), x = { signal: A.signal };
  let _ = 0, M = !0, w = null, I = !1, k = 0, C = !1, N = () => {
  }, U = 0;
  const ue = n.symbols.map((p, R) => Pn(e, R));
  function ge(p, R) {
    const y = g[p];
    y.className = "sr-die" + (R === 7 ? " sr-scatter" : R === 8 ? " sr-wild" : ""), y.innerHTML = ue[R] + (R > 6 ? "<b>" + (R === 7 ? "BONUS" : "WILD") + "</b>" : ""), y.setAttribute("aria-label", n.symbols[R]);
  }
  [2, 1, 5, 6, 3, 0, 7, 4, 2, 0, 1, 3, 2, 5, 6].forEach((p, R) => ge(R, p));
  const B = (p) => new Promise((R) => {
    N = () => R(!0), U = window.setTimeout(N, p);
  });
  function z() {
    h.textContent = ce[_], d.textContent = G(t.balance()), o("plus").disabled = I || _ === ce.length - 1, o("minus").disabled = I || !_, o("auto").textContent = k ? "Stopp " + k : "Auto", o("auto").disabled = I && !k, o("spin").disabled = o("info").disabled = I, o("spin").textContent = I ? "•••" : "Spinn";
  }
  function se() {
    if (!w) return;
    const p = w;
    w = null, t.earn(p.payout, p.payout > p.bet ? 3 : 1);
  }
  function fe(p) {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const R = a(".sr-coinsfx");
    for (let y = 0; y < p; y++) {
      let P = document.createElement("i");
      P.style.cssText = "left:" + Math.random() * 100 + "%;animation-delay:" + Math.random() * 0.32 + "s", P.onanimationend = () => P.remove(), R.append(P);
    }
  }
  function Q(p) {
    try {
      i(p);
    } catch {
    }
  }
  function Z() {
    k = 0, z();
  }
  function Me() {
    l.innerHTML = `<div class="sr-sheet">${s("back", "×", "Lukk")}
   <h2>${n.name} · ${n.theme}</h2>
   <p>${n.description} ${n.feature} Symbolene som gir treff forsvinner, og nye faller inn. Inntil 12 visninger per spinn.</p>
   <div class="sr-pay">${n.symbols.map((p, R) => "<div>" + ue[R] + p + "<b>" + (R === 7 ? "Bonus" : R === 8 ? "Wild" : G(n.pay[R]) + "×") + "</b></div>").join("")}</div>
   <p>Tabellen viser fem like. Seks gir 2× tabellen, sju gir 3× og åtte eller flere gir 5×. Wild teller for én gruppe per fall. ${n.bonus}</p>
   <p>Teoretisk tilbakebetaling ${G(n.rtp)} % · Treff ${G(n.hitRate)} % · Netto gevinst ${G(n.profitRate)} % · Bonus ${G(n.bonusRate)} % · Maks ${G(n.maxWin)}×.</p>
   <p>Hvert spinn er uavhengig. Kun spillmynter, uten kjøp eller uttak. Bruk mellomrom for spinn, piltastene for innsats og Esc for å gå.</p>
  </div>`, l.hidden = !1, o("back").focus();
  }
  function b() {
    l.innerHTML = `<div class="sr-sheet">${s("back", "×", "Lukk")}<h2>Automatiske spinn</h2>
  <p>Innsats ${ce[_]} mynter per spinn. Velg antall spinn.</p>
  <p>Stopper ved bonus, gevinst på 5× eller mer, for lav saldo, når du forlater fanen, eller etter valgt antall. Trykk «Stopp» for å avbryte etter inneværende runde.</p>
  <div class="sr-options">${[3, 5, 10].map((p) => s("run" + p, p + " spinn", "Start " + p + " spinn")).join("")}</div></div>`, l.hidden = !1, o("back").focus();
  }
  async function T() {
    if (!M || I) return;
    let p = ce[_];
    if (!t.pay(p)) {
      Z(), u.textContent = document.getElementById("purse") ? "Tomt for mynter · Ny påfylling i morgen" : "Ikke nok mynter · Tjen flere i Solhavn";
      return;
    }
    try {
      w = Cn(e, p);
    } catch {
      t.earn(p, 0), Z(), u.textContent = "Spinnet ble avbrutt. Innsatsen er tilbake.";
      return;
    }
    I = !0;
    const R = w;
    z(), m.textContent = "0", L.textContent = "1×", u.textContent = "Hjulene går …", Q("spin");
    let y = [];
    for (let v of R.frames) {
      if (!M) return;
      if (v.free && !v.cascade && Q("spin"), !v.cascade) {
        if (c.classList.add("sr-spin"), await B(310), !M) return;
        c.classList.remove("sr-spin");
      }
      v.cells.forEach((ee, X) => {
        ge(X, ee);
        let Oe = v.cascade ? y.filter((oe) => oe >= X && Math.floor(oe / 3) === Math.floor(X / 3)).length : 3;
        if (Oe) {
          const oe = g[X];
          oe.style.setProperty("--jump", -Oe * 102 + "%"), oe.style.setProperty("--delay", Math.floor(X / 3) * (v.cascade ? 15 : 52) + "ms"), oe.classList.add("sr-drop");
        }
        v.locks.includes(X) && g[X].classList.add("sr-locked");
      }), L.textContent = v.multiplier + "×";
      const ie = v.free ? "Frispinn " + v.free + " av " + (v.free + v.remaining) : n.name;
      if (u.textContent = ie + (v.cascade ? "　✦　Kaskade " + v.cascade : ""), await B(v.cascade ? 310 : 510), !M) return;
      Q("stop"), y = v.removed;
      for (let ee of y) g[ee].classList.add("sr-hot");
      if (v.newFree && (u.textContent = "✦　+" + v.newFree + " frispinn　✦", Q("bonus"), v.cells.forEach((ee, X) => {
        ee === 7 && g[X].classList.add("sr-hot");
      }), fe(10), await B(1150), !M))
        return;
      if (v.payout) {
        if (u.textContent = ie + "　·　+" + G(v.payout) + " mynter", m.textContent = G(v.total), await B(590), !M) return;
        for (let ee of y) g[ee].classList.add("sr-out");
        if (await B(190), !M) return;
      } else if (v.free && (await B(340), !M))
        return;
    }
    const P = t.balance(), D = R.payout, F = D - p, re = D >= 5 * p;
    if (se(), m.textContent = G(D), u.textContent = (re ? "Stor gevinst　✦　" : "") + (F > 0 ? "Netto +" + G(F) : F === 0 ? "Innsatsen tilbake" : "Netto −" + G(-F)) + " mynter", R.freeSpins || re || k === 1 ? k = 0 : k && k--, F > 0) {
      Q(re ? "big" : "win"), fe(re ? 34 : D >= p * 2 ? 16 : 6), re && r.classList.add("sr-big");
      let v = re ? 32 : 9;
      for (let ie = 1; ie <= v; ie++)
        if (d.textContent = G(P + Math.round(D * ie / v)), await B(33), !M) return;
      r.classList.remove("sr-big");
    }
    await B(k ? 580 : 155), M && (I = !1, z(), k && !document.hidden ? T() : Z());
  }
  function E(p) {
    if (M) {
      if (p === "exit") {
        i("exit");
        return;
      }
      if (!f.inert) {
        if (p === "sound") {
          C = !C, o("sound").textContent = C ? "∅" : "♫", o("sound").setAttribute("aria-pressed", String(!C)), Q(C ? "muted" : "unmuted");
          return;
        }
        if (p === "auto" && k) {
          Z();
          return;
        }
        if (!I) {
          if (!l.hidden) {
            p === "back" && (l.hidden = !0, o("spin").focus()), ["run3", "run5", "run10"].includes(p) && (k = Number(p.slice(3)), l.hidden = !0, T());
            return;
          }
          p === "spin" && T(), (p === "minus" || p === "plus") && (_ = Math.min(ce.length - 1, Math.max(0, _ + (p === "plus" ? 1 : -1))), z()), p === "info" && Me(), p === "auto" && b();
        }
      }
    }
  }
  f.addEventListener("click", (p) => {
    let R = p.target.closest("button[data-act]");
    R && !R.disabled && E(R.dataset.act);
  }, x), window.addEventListener("keydown", (p) => {
    const R = { Escape: l.hidden ? "exit" : "back", Space: "spin", ArrowLeft: "minus", ArrowRight: "plus" }[p.code];
    R && !p.altKey && !p.ctrlKey && !p.metaKey && (p.preventDefault(), p.stopImmediatePropagation(), p.repeat || E(R));
  }, { ...x, capture: !0 });
  const H = () => {
    I || z();
  };
  return window.addEventListener("harbor-wallet", H, x), document.addEventListener("visibilitychange", () => {
    document.hidden && Z();
  }, x), window.addEventListener("blur", Z, x), window.addEventListener("pagehide", () => {
    Z(), se();
  }, x), u.textContent = "5 like hvor som helst　·　3 bonusmerker gir frispinn", m.textContent = "0", L.textContent = "1×", z(), () => {
    M && (M = !1, A.abort(), clearTimeout(U), N(), se(), C && Q("unmuted"), r.remove());
  };
}
function Fn() {
  let f, e = !1;
  return (t) => {
    if (t === "muted") {
      e = !0;
      return;
    }
    if (t === "unmuted") {
      e = !1;
      return;
    }
    if (e || !window.AudioContext) return;
    f ??= new AudioContext(), f.state === "suspended" && f.resume().catch(() => {
    });
    const i = f;
    function n(r, s, a, o = 0, c = !1) {
      const u = i.currentTime + o, l = i.createGain();
      if (l.connect(i.destination), l.gain.setValueAtTime(1e-4, u), l.gain.exponentialRampToValueAtTime(a, u + 8e-3), l.gain.exponentialRampToValueAtTime(1e-4, u + s), c) {
        const d = i.createBufferSource(), h = i.createBuffer(1, Math.ceil(i.sampleRate * s), i.sampleRate), m = h.getChannelData(0);
        for (let g = 0; g < m.length; g++) m[g] = Math.random() * 2 - 1;
        const L = i.createBiquadFilter();
        L.frequency.value = r, L.type = "bandpass", d.buffer = h, d.connect(L), L.connect(l), d.start(u);
      } else {
        const d = i.createOscillator();
        d.frequency.setValueAtTime(r, u), d.frequency.exponentialRampToValueAtTime(0.77 * r, u + s), d.connect(l), d.start(u), d.stop(u + s);
      }
    }
    if (t === "seat" && (n(450, 0.41, 0.15, 0, !0), n(92, 0.14, 0.06, 0.27)), t === "spin" && (n(105, 0.15, 0.09), n(1850, 0.31, 0.045, 0.02, !0)), t === "stop" && (n(171, 0.078, 0.07), n(1200, 0.055, 0.05, 0, !0)), ["win", "bonus", "big"].includes(t)) for (let r = 0; r < (t === "big" ? 11 : t === "bonus" ? 6 : 2); r++)
      n(1630 + Math.random() * 700, 0.09, 0.017, r * 0.064), n(4500, 0.042, 0.025, r * 0.064, !0);
  };
}
function Ee(f, e, t) {
  const i = document.createElement("canvas");
  i.width = f, i.height = e, t(i.getContext("2d"));
  const n = new O.CanvasTexture(i);
  return n.colorSpace = O.SRGBColorSpace, n.anisotropy = 8, new O.MeshBasicMaterial({ map: n, toneMapped: !1 });
}
function Se(f, e, t, i, n, r, s) {
  let a = new O.Mesh(new O.PlaneGeometry(n, r), s);
  return a.position.set(e, t, i), f.add(a), a;
}
function Bn(f, e, t, i, n = !1) {
  const r = new O.Group();
  f.add(r);
  const s = document.createElement("section");
  s.id = "sol-display", s.hidden = !0, document.body.append(s);
  const a = wn(e, s), o = Fn();
  let c = -1, u = -1, l, d = 0, h = 0, m = !0;
  const L = [], g = [], A = [], x = [], _ = new O.BoxGeometry(), M = /* @__PURE__ */ new Map();
  function w(b, T, E, H, p, R, y, P = !1) {
    let D = y + P;
    M.has(D) || M.set(D, P ? new O.MeshBasicMaterial({ color: y, toneMapped: !1 }) : new O.MeshStandardMaterial({ color: y, roughness: 0.38, metalness: 0.18 }));
    const F = new O.Mesh(_, M.get(D));
    return F.position.set(b, T, E), F.scale.set(H, p, R), r.add(F), F;
  }
  const I = "#11212d", k = "#663934", C = "#c89250";
  w(34.5, 0, 5, 15, 0.2, 10, I), w(34.5, 4.22, 5, 15, 0.24, 10, I), w(42, 2.1, 5, 0.28, 4.2, 10, k);
  for (const b of [0.05, 9.95]) {
    w(34.5, 2.1, b, 15, 4.25, 0.2, "#144249");
    for (let T = 0; T <= 10; T++) w(27.1 + T * 1.48, 2.12, b < 2 ? 0.19 : 9.81, 0.083, 4, 0.14, k);
    for (let T of [0.3, 3.34, 3.92]) w(34.5, T, b < 2 ? 0.205 : 9.795, 15, 0.045, 0.05, C, !0);
  }
  n && w(27, 2.1, 5, 0.2, 4.25, 10, I), w(34.5, 0.106, 5, 15, 0.01, 3.8, "#61233a");
  for (const b of [3.2, 3.32, 6.68, 6.8]) w(34.5, 0.117, b, 15, 0.01, 0.032, C, !0);
  for (let b = 0; b < 11; b++) {
    let T = w(27.5 + 1.4 * b, 0.117, 5, 0.52, 0.01, 0.52, C, !0);
    T.rotation.y = 0.785, w(T.position.x, 0.124, 5, 0.28, 0.01, 0.28, "#441b2c").rotation.y = 0.785;
  }
  const N = new O.DirectionalLight(16769465, 2);
  N.position.set(35, 4, 6), N.target.position.set(35, 1, 1), n && r.add(N, N.target, new O.HemisphereLight(16772827, 9151164, 1.53));
  const U = new O.PointLight(16762246, 29, 12, 1.6);
  U.position.set(34.5, 3.5, 4), r.add(U);
  for (let b = 0; b < 5; b++) {
    const T = ae(b), E = $[b].colors[0], H = new O.Group();
    r.add(H), H.position.set(T, 0.1, 1.15), L.push(H), w(T, 3.61, 0.24, 1.9, 0.039, 0.04, E, !0), w(T, 3.88, 3.1, 0.055, 0.54, 0.055, C), w(T, 3.58, 3.1, 1.08, 0.07, 0.25, "#ffdb92", !0), w(T, 3.65, 3.1, 1.24, 0.09, 0.33, k), w(T, 0.11, 1.62, 2.52, 0.019, 2.64, "#0d1524");
    const p = Ee(1024, 152, (y) => {
      y.fillStyle = "#06171e", y.fillRect(0, 0, 1024, 152), y.textAlign = "center", y.fillStyle = E, y.font = "bold 101px Georgia", y.fillText($[b].name.toUpperCase(), 512, 111, 968);
    });
    Se(H, 0, 2.52, 0.598, 1.65, 0.24, p);
    const R = Ee(864, 540, (y) => {
      let P = y.createRadialGradient(432, 218, 20, 432, 248, 485);
      P.addColorStop(0, E), P.addColorStop(1, "#07152a"), y.fillStyle = P, y.fillRect(0, 0, 864, 540);
      for (let D = 0; D < 30; D++) {
        let F = D * Math.PI / 15;
        y.fillStyle = "#ffeba524", y.beginPath(), y.moveTo(432, 252), y.arc(432, 252, 680, F, F + 0.078), y.fill();
      }
      y.fillStyle = "#061424bd", y.fillRect(0, 187, 864, 164), y.textAlign = "center", y.fillStyle = "#fff3ce", y.font = "bold 78px Georgia", y.fillText($[b].name.toUpperCase(), 432, 270, 790), y.font = "bold 27px system-ui", y.fillText("SOLHAVN   ◆   " + String(b + 1).padStart(2, "0"), 432, 322), y.font = "88px Georgia", y.fillText(["⚓", "☀", "✧", "☠", "❄"][b], 432, 149), y.font = "bold 32px system-ui", y.fillText("E    ·    SETT DEG", 432, 441), y.font = "22px system-ui", y.fillText("Free Play – no real money", 432, 494);
    });
    g.push(Se(H, 0, 1.62, 0.513, 2, 1.25, R));
  }
  if (!n) {
    const b = Ee(768, 128, (T) => {
      T.fillStyle = I, T.fillRect(0, 0, 768, 128), T.textAlign = "center", T.fillStyle = "#ffe29a", T.font = "bold 74px Georgia", T.fillText("◆   SPILLSAL   ◆", 384, 90);
    });
    Se(r, 26.76, 3.72, 5, 2.88, 0.48, b).rotation.y = -Math.PI / 2;
  }
  const ue = new Bt().setDecoderPath(i + "draco/").setWorkerLimit(1), ge = new Ut().setDRACOLoader(ue).loadAsync(i + "sol.glb").then(({ scene: b }) => {
    for (let T = 0; T < 5; T++) {
      const E = b.clone(!0);
      L[T].add(E), E.traverse((H) => {
        if (H.isMesh && ["Accent", "Luminous enamel", "Leather"].includes(H.material.name)) {
          const p = H.material = H.material.clone();
          p.color.set($[T].colors[0]).multiplyScalar(p.name === "Leather" ? 0.25 : 0.7), p.name === "Luminous enamel" && p.emissive.set($[T].colors[0]);
        }
      }), A.push(E.getObjectByName("Stool")), x.push(E.getObjectByName("Lever"));
    }
    m = !1;
  }).catch((b) => {
    console.warn("Forenklet kabinett", b);
    for (let T = 0; T < 5; T++)
      w(ae(T), 1.52, 1.13, 2.29, 2.85, 1, I), w(ae(T), 2.98, 1.13, 2.32, 0.09, 1.1, C);
    m = !1;
  }).finally(() => ue.dispose());
  function B() {
    if (c < 0) return;
    const b = l;
    l = void 0, c = -1, b?.(), s.replaceChildren(), s.hidden = !0, document.body.classList.remove("playing", "in-arcade"), g[u].visible = !0, o("seat");
  }
  function z(b) {
    if (b === "exit") {
      B();
      return;
    }
    b === "spin" && (d = 1), b === "big" && a.win(), ["win", "bonus", "big"].includes(b) && (h = 1), o(b);
  }
  function se(b) {
    if (c !== -1 || !$[b]) return;
    document.exitPointerLock?.(), c = u = b, a.at(b), o("seat"), document.body.classList.add("playing", "in-arcade"), s.hidden = !1, s.style.opacity = "0", s.style.pointerEvents = "none";
    const T = t.level?.() || 1;
    s.style.setProperty("--edge", T >= 5 ? "#ffcf5b" : T >= 3 ? "#d5e7fa" : "#b58444"), s.inert = !0, l = Dn(s, b, t, z);
  }
  let fe = [];
  function Q() {
    const b = navigator.getGamepads?.().find(Boolean);
    if (!b) return;
    const T = b.buttons.map((H) => H.pressed);
    function E(H) {
      return T[H] && !fe[H];
    }
    if (c >= 0)
      if (E(1)) B();
      else {
        const H = { 0: "spin", 2: "info", 3: "auto", 4: "minus", 5: "plus", 8: "sound" };
        for (let [R, y] of Object.entries(H)) E(+R) && s.querySelector('[data-act="' + y + '"]')?.click();
        const p = [...s.querySelectorAll("button:not(:disabled),select,input")].filter((R) => R.offsetWidth);
        if ((E(12) || E(13) || E(14) || E(15)) && p.length) {
          const R = p.indexOf(document.activeElement), y = E(12) || E(14) ? -1 : 1;
          p[(R + y + p.length) % p.length].focus();
        }
        E(9) && p.includes(document.activeElement) && document.activeElement.click();
      }
    else n && ((E(14) || E(15)) && (u = ((u < 0 ? 2 : u) + (E(14) ? 4 : 1)) % 5, document.querySelectorAll("nav button")[u]?.focus()), E(0) && se(u < 0 ? 2 : u));
    fe = T;
  }
  function Z(b, T) {
    if ((n || c >= 0) && Q(), a.frame(T, c >= 0), c >= 0 && s.inert && a.progress > 0.91 && (s.inert = !1), d = Math.max(0, d - 2 * T), h = Math.max(0, h - T * 1.9), U.intensity = 29 + h * 14, !m) for (let E = 0; E < A.length; E++) {
      const H = E === c, p = A[E], R = x[E];
      p && (p.position.z += (1.41 + (H ? 0.32 : 0) - p.position.z) * (1 - Math.exp(-T * 10))), R && (R.rotation.x = H ? Math.sin(d * Math.PI) * 0.84 : 0), g[E].visible = !H || a.progress < 0.87;
    }
  }
  function Me(b, T) {
    let E = Math.round((b - ae(0)) / 2.76);
    return E >= 0 && E < 5 && T < 5.9 && T > 2 && Math.abs(b - ae(E)) < 1.38 ? E : -1;
  }
  return { frame: Z, enter: se, leave: B, nearest: Me, get active() {
    return c >= 0;
  }, ready: ge, idle: g };
}
export {
  Bn as gallery,
  $ as machines,
  ae as stationX
};
