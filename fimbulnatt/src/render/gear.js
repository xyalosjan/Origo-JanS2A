// Glatte våpen og utstyr til heltene (lathe, kapsler, rør, avrundet ekstrudering). Ingen bokser.
import * as THREE from 'three';

const metal = (c = 0x2a3038, r = 0.34, m = 0.75) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const paintM = (c, r = 0.45, m = 0.3) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const glow = (c, i = 2) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.25, metalness: 0.1 });

// profil (r,y)-punkter -> glatt omdreiningslegeme, langs +Y
const lathe = (pts, seg = 24) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg);
// langs +Z i stedet
const latheZ = (pts, seg = 24) => lathe(pts, seg).rotateX(Math.PI / 2);
const caps = (r, len, seg = 12) => new THREE.CapsuleGeometry(r, len, 8, seg);
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
const smooth = (o) => { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.userData.fx = true; } }); return o; };

// Avrundet profil for løp: [radius, y] fra bakre til fremre ende
const barrel = (r0, r1, len, flare = 0) => {
  const pts = [[0.001, 0], [r0, 0.01], [r0 * 1.05, len * 0.08], [r1, len * 0.3], [r1, len * (1 - flare)], [r1 * (1 + flare * 3), len * 0.97], [r1 * (1 + flare * 2.2), len], [0.001, len]];
  return pts;
};

export function makeWeapon(kind, tint) {
  const g = new THREE.Group(), dark = metal(0x20262e), steel = metal(0x7a8696, 0.28, 0.9), wood = paintM(0x4a3020, 0.7, 0.05), cy = glow(tint, 2.2);
  const grip = (x, y, z, rx) => { const gp = mesh(caps(0.034, 0.1), wood, x, y, z); gp.rotation.x = rx; return gp; };
  if (kind === 'pistol') {
    g.add(mesh(caps(0.05, 0.2), dark, 0, 0.04, 0.2).rotateX(Math.PI / 2));
    g.add(mesh(latheZ(barrel(0.026, 0.02, 0.3, 0.1)), steel, 0, 0.055, 0.28));
    g.add(grip(0, -0.07, 0.1, 0.35));
    g.add(mesh(new THREE.SphereGeometry(0.03, 14, 10), cy, 0, 0.09, 0.22));
  } else if (kind === 'revolver') {
    g.add(mesh(caps(0.04, 0.16), dark, 0, 0.04, 0.17).rotateX(Math.PI / 2));
    g.add(mesh(lathe([[0.001, -0.06], [0.06, -0.06], [0.065, -0.04], [0.065, 0.04], [0.06, 0.06], [0.001, 0.06]]), steel, 0, 0.03, 0.2).rotateZ(Math.PI / 2).rotateY(0));
    g.add(mesh(latheZ(barrel(0.022, 0.017, 0.42, 0.08)), steel, 0, 0.055, 0.28));
    g.add(grip(0, -0.075, 0.08, 0.5));
    g.add(mesh(new THREE.SphereGeometry(0.022, 12, 8), cy, 0, 0.1, 0.24));
  } else if (kind === 'flint') {
    g.add(mesh(caps(0.038, 0.3), wood, 0, 0.0, 0.2).rotateX(Math.PI / 2));
    g.add(mesh(latheZ(barrel(0.03, 0.022, 0.55, 0.16)), steel, 0, 0.045, 0.28));
    g.add(mesh(new THREE.TorusGeometry(0.03, 0.007, 8, 18), metal(0xb08a48, 0.3, 0.9), 0, 0.045, 0.5));
    g.add(mesh(new THREE.SphereGeometry(0.03, 12, 10), cy, 0, 0.1, 0.2));
    g.add(grip(0, -0.07, 0.05, 0.6));
  } else if (kind === 'rifle') {
    g.add(mesh(caps(0.05, 0.4), dark, 0, 0.02, 0.28).rotateX(Math.PI / 2));
    g.add(mesh(latheZ(barrel(0.024, 0.02, 0.5, 0.06)), steel, 0, 0.04, 0.6));
    g.add(mesh(lathe([[0.001, 0], [0.035, 0.02], [0.04, 0.1], [0.035, 0.2], [0.001, 0.21]]), dark, 0, 0.1, 0.34).rotateX(Math.PI / 2));
    g.add(mesh(caps(0.04, 0.16), dark, 0, -0.01, -0.02).rotateX(Math.PI / 2 - 0.2));
    g.add(grip(0, -0.1, 0.18, 0.4));
    g.add(mesh(new THREE.SphereGeometry(0.03, 12, 10), cy, 0, 0.1, 0.42));
  } else if (kind === 'blaster') {
    g.add(mesh(caps(0.075, 0.26), paintM(0x39414c, 0.4, 0.6), 0, 0.03, 0.25).rotateX(Math.PI / 2));
    g.add(mesh(latheZ([[0.001, 0], [0.04, 0.0], [0.05, 0.06], [0.04, 0.2], [0.05, 0.26], [0.001, 0.27]]), steel, 0, 0.03, 0.5));
    g.add(mesh(new THREE.SphereGeometry(0.052, 16, 12), cy, 0, 0.09, 0.2));
    g.add(mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 20), cy, 0, 0.03, 0.4).rotateY(Math.PI / 2 * 0));
    g.add(grip(0, -0.1, 0.15, 0.4));
  } else if (kind === 'cannon') {
    g.add(mesh(caps(0.09, 0.3), paintM(0x333b46, 0.4, 0.7), 0, 0.03, 0.3).rotateX(Math.PI / 2));
    g.add(mesh(latheZ(barrel(0.075, 0.06, 0.5, 0.2)), steel, 0, 0.03, 0.5));
    g.add(mesh(lathe([[0.001, -0.1], [0.12, -0.1], [0.13, -0.07], [0.13, 0.07], [0.12, 0.1], [0.001, 0.1]], 28), dark, 0, -0.07, 0.3).rotateZ(Math.PI / 2));
    g.add(mesh(new THREE.TorusGeometry(0.07, 0.014, 8, 22), cy, 0, 0.03, 0.62));
    g.add(mesh(new THREE.SphereGeometry(0.045, 12, 10), cy, 0, 0.14, 0.22));
    g.add(grip(0, -0.12, 0.12, 0.3));
  } else if (kind === 'bow') {
    const pts = [[0, -0.72, 0.04], [0, -0.38, 0.2], [0, 0, 0.26], [0, 0.38, 0.2], [0, 0.72, 0.04]].map(p => new THREE.Vector3(...p));
    const curve = new THREE.CatmullRomCurve3(pts);
    g.add(mesh(new THREE.TubeGeometry(curve, 40, 0.026, 10), paintM(0x3a2a22, 0.5, 0.2)));
    g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => p.clone().multiplyScalar(0.999).setZ(p.z + 0.01))), 40, 0.012, 8), cy));
    for (const s of [-1, 1]) g.add(mesh(new THREE.SphereGeometry(0.03, 10, 8), cy, 0, 0.72 * s, 0.04));
    g.add(mesh(new THREE.CylinderGeometry(0.004, 0.004, 1.44, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, 0, 0.04));
    g.add(mesh(caps(0.036, 0.14), wood, 0, 0, 0.26));
  } else if (kind === 'blade') {
    // buet, avsmalnende klinge (katana-aktig) som glatt ekstrudering
    const s = new THREE.Shape(); s.moveTo(-0.035, 0); s.lineTo(0.03, 0); s.bezierCurveTo(0.034, 0.5, 0.034, 0.9, 0.0, 1.2); s.bezierCurveTo(-0.02, 0.9, -0.03, 0.5, -0.035, 0);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.012, bevelSegments: 4, curveSegments: 20 }); geo.translate(0, 0, -0.006);
    const bl = mesh(geo, new THREE.MeshStandardMaterial({ color: 0xbfd0e0, roughness: 0.15, metalness: 1, emissive: tint, emissiveIntensity: 0.25 }), 0, 0.18, 0); bl.rotation.x = 0.0; g.add(bl);
    const tsuba = mesh(new THREE.SphereGeometry(0.09, 20, 12), metal(0xb08a48, 0.3, 0.9), 0, 0.17, 0); tsuba.scale.set(1, 0.12, 0.45); g.add(tsuba);
    g.add(mesh(caps(0.026, 0.2), paintM(0x22262e, 0.6, 0.1), 0, 0.02, 0));
    g.add(mesh(new THREE.SphereGeometry(0.034, 12, 10), cy, 0, -0.1, 0));
  } else if (kind === 'staff') {
    g.add(mesh(lathe([[0.001, -0.4], [0.026, -0.4], [0.022, 0], [0.026, 0.6], [0.04, 0.85], [0.026, 0.95], [0.001, 0.95]], 16), paintM(0x2a2230, 0.5, 0.4), 0, 0, 0));
    g.add(mesh(new THREE.TorusGeometry(0.075, 0.014, 10, 28), metal(0xb08a48, 0.3, 0.9), 0, 1.1, 0));
    g.add(mesh(new THREE.TorusGeometry(0.075, 0.014, 10, 28), metal(0xb08a48, 0.3, 0.9), 0, 1.1, 0).rotateY(Math.PI / 2));
    g.add(mesh(new THREE.SphereGeometry(0.075, 24, 16), cy, 0, 1.1, 0));
  } else if (kind === 'orb') {
    g.add(mesh(new THREE.SphereGeometry(0.1, 24, 16), cy, 0, 0.25, 0.1));
    g.add(mesh(new THREE.TorusGeometry(0.17, 0.008, 8, 36), cy, 0, 0.25, 0.1).rotateX(Math.PI / 2));
    g.add(mesh(new THREE.TorusGeometry(0.2, 0.006, 8, 36), cy, 0, 0.25, 0.1).rotateY(0.6));
  }
  return smooth(g);
}

// utstyr festet til skjelettet. Lengder i meter etter at beinets skala er fjernet.
export function makeGear(kind, color, tint) {
  const c = new THREE.Color(color || '#444'), g = new THREE.Group();
  const cm = paintM(c, 0.5, 0.35), dk = metal(0x222831), cy = glow(tint || c, 2.2), gold = metal(0xb08a48, 0.3, 0.9);
  if (kind === 'helmet') {
    g.add(mesh(new THREE.SphereGeometry(0.17, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.62), cm, 0, 0.1, -0.01));
    g.add(mesh(new THREE.TorusGeometry(0.165, 0.014, 10, 32), dk, 0, 0.1, -0.01).rotateX(Math.PI / 2));
  } else if (kind === 'visor') {
    const s = mesh(new THREE.SphereGeometry(0.168, 30, 14, -Math.PI * 0.4, Math.PI * 0.8, Math.PI * 0.38, Math.PI * 0.2), cy, 0, 0.1, -0.01);
    s.rotation.y = 0; g.add(s);
  } else if (kind === 'brim') {
    g.add(mesh(lathe([[0.001, 0.2], [0.1, 0.2], [0.16, 0.17], [0.17, 0.1], [0.3, 0.075], [0.37, 0.085], [0.37, 0.07], [0.17, 0.05], [0.001, 0.05]], 36), cm, 0, 0.06, -0.02));
    g.add(mesh(new THREE.TorusGeometry(0.17, 0.012, 8, 30), gold, 0, 0.16, -0.02).rotateX(Math.PI / 2));
  } else if (kind === 'hood') {
    g.add(mesh(new THREE.SphereGeometry(0.19, 30, 20, 0, Math.PI * 2, 0, Math.PI * 0.7), cm, 0, 0.1, -0.03));
    g.add(mesh(lathe([[0.001, 0], [0.1, 0.01], [0.19, 0.0], [0.17, -0.12], [0.07, -0.2], [0.001, -0.2]], 28), cm, 0, 0.08, -0.04));
  } else if (kind === 'horns') {
    for (const s of [-1, 1]) {
      const cv = new THREE.CatmullRomCurve3([new THREE.Vector3(0.12 * s, 0.2, 0), new THREE.Vector3(0.2 * s, 0.3, 0.02), new THREE.Vector3(0.23 * s, 0.42, 0.06), new THREE.Vector3(0.18 * s, 0.52, 0.14)]);
      g.add(mesh(new THREE.TubeGeometry(cv, 24, 0.028, 10), cm));
      g.add(mesh(new THREE.SphereGeometry(0.028, 10, 8), cy, 0.18 * s, 0.52, 0.14));
    }
  } else if (kind === 'halo') {
    g.add(mesh(new THREE.TorusGeometry(0.22, 0.016, 12, 48), cy, 0, 0.46, -0.02).rotateX(Math.PI / 2));
  } else if (kind === 'antenna') {
    for (const s of [-1, 1]) {
      const cv = new THREE.CatmullRomCurve3([new THREE.Vector3(0.07 * s, 0.22, 0), new THREE.Vector3(0.12 * s, 0.4, 0.04), new THREE.Vector3(0.1 * s, 0.58, 0.1)]);
      g.add(mesh(new THREE.TubeGeometry(cv, 20, 0.016, 8), dk));
      g.add(mesh(new THREE.SphereGeometry(0.036, 12, 10), cy, 0.1 * s, 0.58, 0.1));
    }
  } else if (kind === 'pauldrons') {
    for (const s of [-1, 1]) {
      const p = mesh(new THREE.SphereGeometry(0.15, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), cm, 0.02 * s, 0.03, 0); p.scale.set(1.15, 0.9, 1.05); p.rotation.z = -0.35 * s; p.userData.side = s; g.add(p);
    }
  } else if (kind === 'backpack') {
    g.add(mesh(caps(0.12, 0.26), cm, 0, 0, -0.2));
    g.add(mesh(new THREE.SphereGeometry(0.06, 14, 10), cy, 0, 0.06, -0.34));
    for (const s of [-1, 1]) g.add(mesh(lathe([[0.001, -0.2], [0.05, -0.2], [0.055, 0.2], [0.04, 0.26], [0.001, 0.27]], 14), dk, 0.19 * s, 0.02, -0.18));
  } else if (kind === 'tanks') {
    for (const s of [-1, 1]) g.add(mesh(lathe([[0.001, -0.3], [0.08, -0.3], [0.1, -0.2], [0.1, 0.2], [0.08, 0.3], [0.001, 0.3]], 20), cm, 0.15 * s, 0, -0.2));
    g.add(mesh(new THREE.TorusGeometry(0.1, 0.012, 8, 20), cy, 0.15, 0.15, -0.2).rotateX(Math.PI / 2));
    g.add(mesh(new THREE.TorusGeometry(0.1, 0.012, 8, 20), cy, -0.15, 0.15, -0.2).rotateX(Math.PI / 2));
  } else if (kind === 'fist') {
    g.add(mesh(new THREE.SphereGeometry(0.13, 20, 14), cm, 0, 0, 0));
    g.add(mesh(new THREE.TorusGeometry(0.12, 0.014, 8, 20), cy, 0, 0.08, 0).rotateX(Math.PI / 2));
  } else if (kind === 'claws') {
    for (let i = -1; i <= 1; i++) { const cn = mesh(new THREE.ConeGeometry(0.02, 0.2, 10), cy, i * 0.04, 0, 0.14); cn.rotation.x = Math.PI / 2; g.add(cn); }
  }
  return smooth(g);
}

// Omfarger teksturen: aksent (rødt) og mørk stoff; hud og lyse deler beholdes
export function paintTexture(srcImg, paint, size = 1024) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const cx = cv.getContext('2d', { willReadFrequently: true });
  cx.drawImage(srcImg, 0, 0, size, size);
  const im = cx.getImageData(0, 0, size, size), d = im.data;
  const hsl = (hex) => { const c = new THREE.Color(hex), o = {}; c.getHSL(o); return o; };
  const A = paint.acc ? hsl(paint.acc) : null, C = paint.cloth ? hsl(paint.cloth) : null;
  const hue2rgb = (p, q, t) => { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; };
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, dl = mx - mn;
    let h = 0, s = 0;
    if (dl > 1e-5) { s = l > 0.5 ? dl / (2 - mx - mn) : dl / (mx + mn); h = mx === r ? ((g - b) / dl + (g < b ? 6 : 0)) : mx === g ? (b - r) / dl + 2 : (r - g) / dl + 4; h /= 6; }
    let nh = h, ns = s, nl = l, w = 0;
    const redHue = (h < 0.045 || h > 0.94);
    if (A && s > 0.5 && redHue && l > 0.08 && l < 0.62) { w = 1; nh = A.h; ns = Math.min(1, A.s * (0.6 + s * 0.5)); nl = Math.min(0.85, l * (A.l / 0.3)); }
    else if (C) {
      const skin = h > 0.02 && h < 0.12 && s > 0.2 && s < 0.75 && l > 0.38;
      const dark = 1 - ss(0.22, 0.4, l);
      if (!skin && dark > 0 && s < 0.5) { w = dark; nh = C.h; ns = C.s * (0.5 + 0.6 * (1 - l)); nl = Math.min(0.7, l * (0.55 + C.l * 2.6)); }
    }
    if (w > 0) {
      const H = nh, S = Math.min(1, Math.max(0, s + (ns - s) * w)), L = l + (nl - l) * w, Hh = h + ((((nh - h) % 1) + 1.5) % 1 - 0.5) * w;
      const q = L < 0.5 ? L * (1 + S) : L + S - L * S, p = 2 * L - q;
      let hh = (Hh + 1) % 1; void H;
      if (S < 1e-4) { d[i] = d[i + 1] = d[i + 2] = L * 255; }
      else { d[i] = hue2rgb(p, q, hh + 1 / 3) * 255; d[i + 1] = hue2rgb(p, q, hh) * 255; d[i + 2] = hue2rgb(p, q, hh - 1 / 3) * 255; }
    }
  }
  cx.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true;
  return t;
}
