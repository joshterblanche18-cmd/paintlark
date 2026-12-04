// Every picture on the Paintlark site is rendered from these scenes. No photographs, so nobody's
// property, people or copyright are involved. Units are metres. Each builder returns { scene, camera }.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { GradientEquirectTexture, PhysicalSpotLight } from "three-gpu-pathtracer";

export const COLOURS = {
  aloe: "#cf3d17", algoa: "#1f52b5", fynbos: "#23694a", protea: "#b92f5c", karoo: "#a4600f", kingfisher: "#0a6a7d"
};

// ---------- helpers ----------
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const R = (a, b) => a + (b - a) * rnd();
const mat = (color, roughness = 0.6, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, ...extra });
const metal = (color = "#b9bcc0", roughness = 0.28) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 1 });
function mesh(geo, m, x = 0, y = 0, z = 0, parent) {
  const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); parent?.add(o); return o;
}
const box = (w, h, d, m, x, y, z, p, r = 0.004) => mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m, x, y, z, p);
const cyl = (r1, r2, h, m, x, y, z, p, seg = 64) => mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m, x, y, z, p);
function rod(a, b, r, m, p) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 20), m);
  o.position.copy(A).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); p.add(o); return o;
}
function beam(a, b, w, t, m, p) { // a flat timber from a to b
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  const o = new THREE.Mesh(new RoundedBoxGeometry(w, d.length(), t, 3, 0.004), m);
  o.position.copy(A).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); p.add(o); return o;
}
function canvasTex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
}
// Wooden boards that repeat without a seam: every board that runs off one side comes back in on the other.
// Uses its own random numbers, so changing the wood never moves the plants. long: no joins along a board.
function boards(g, w, h, { base = [196, 158, 112], n = 9, spread = 18, gap = "rgba(60,38,18,.75)", vertical = false, long = false } = {}) {
  let q = n * 7919 + Math.round(base[0] * 31 + base[2]); const rn = () => { q = (q * 16807) % 2147483647; return (q - 1) / 2147483646; }, R = (a, b) => a + (b - a) * rn(); for (let i = 0; i < 9; i++) rn();
  if (vertical) { g.translate(w, 0); g.rotate(Math.PI / 2); [w, h] = [h, w]; }
  const bh = h / n;
  for (let i = 0; i < n; i++) {
    const cut = R(0.36, 0.64), lens = long ? [w] : [w * cut, w * (1 - cut)]; let x = long ? 0 : (i * 0.382 + R(0, 0.12)) % 1 * w;
    for (const len of lens) {
      const k = R(-spread, spread), grain = Array.from({ length: 26 }, () => ({ y: R(0, bh), a: R(0.02, 0.1), t: R(0.6, 2.4), p: R(0, 6), m: R(0.5, 5), f: 1 + (rn() * 3 | 0) }));
      for (const X of [x, x - w]) {
        g.fillStyle = `rgb(${base.map((c, j) => c + k * (1 - j * 0.12)).join(",")})`; g.fillRect(X, i * bh, len, bh);
        g.save(); g.beginPath(); g.rect(X, i * bh, len, bh); g.clip();
        for (const l of grain) { g.strokeStyle = `rgba(92,58,26,${l.a})`; g.lineWidth = l.t; g.beginPath(); for (let u = 0; u <= len + 16; u += 16) { const v = Math.min(u, len); g.lineTo(X + v, i * bh + l.y + Math.sin(v / len * Math.PI * 2 * l.f + l.p) * l.m); } g.stroke(); }
        g.restore(); if (!long) { g.fillStyle = gap; g.fillRect(X + len - 1.2, i * bh, 2, bh); }
      }
      x = (x + len) % w;
    }
    g.fillStyle = gap; g.fillRect(0, i * bh, w, 2);
  }
}
const wood = (c = [190, 146, 96], n = 1, o = {}) => mat("#ffffff", 0.55, { map: canvasTex(512, 512, (g, w, h) => boards(g, w, h, { base: c, n, spread: 8, gap: "rgba(0,0,0,0)", long: true, ...o })) });

function env(scene, top, bottom, intensity, power = 1.4) {
  const t = new GradientEquirectTexture(512); t.topColor.set(top); t.bottomColor.set(bottom); t.exponent = power; t.update();
  scene.environment = t; scene.environmentIntensity = intensity; scene.background = t; scene.backgroundIntensity = intensity; return t;
}
function spot(scene, pos, target, intensity, color, radius, angle = 0.5) {
  const l = new PhysicalSpotLight(color); l.position.set(...pos); l.target.position.set(...target);
  l.intensity = intensity; l.radius = radius; l.angle = angle; l.penumbra = 0.2; l.decay = 2; l.distance = 0; scene.add(l, l.target); return l;
}

// A strelitzia or banana-like leaf: a bent, folded paddle on a stem.
function leaf(p, m, stemM, { x, z, y = 0.3, yaw, lean, stem, len, wid, droop }) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw; p.add(g);
  const pts = []; const N = 24;
  for (let i = 0; i <= N; i++) { const t = i / N; pts.push(new THREE.Vector3(Math.sin(lean) * stem * t * t, stem * t, 0)); }
  const cv = new THREE.CatmullRomCurve3(pts); g.add(new THREE.Mesh(new THREE.TubeGeometry(cv, 20, 0.011, 10), stemM));
  const nu = 26, nv = 10, pos = [], uv = [], idx = [];
  let px = pts[N].x, py = pts[N].y, ang = Math.PI / 2 - lean * 1.2;
  for (let i = 0; i <= nu; i++) {
    const t = i / nu; const w = wid * Math.pow(Math.sin(Math.PI * Math.min(1, 0.04 + t * 0.96)), 0.62) * (1 - 0.25 * t);
    for (let j = 0; j <= nv; j++) {
      const s = (j / nv) * 2 - 1, fold = Math.abs(s) * w * 0.34, wav = Math.sin(t * 19 + s * 2) * 0.006 * Math.abs(s);
      pos.push(px - Math.sin(ang) * -fold * 0.6, py + fold * Math.cos(ang) * 0.6 + fold * 0.4 + wav, s * w); uv.push(t, j / nv);
    }
    px += Math.cos(ang) * len / nu; py += Math.sin(ang) * len / nu; ang -= droop / nu;
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo, m));
}
function plant(p, x, z, s = 1, n = 10, pot = "#f3f1ec") {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g);
  const prof = [[0.0, 0], [0.15, 0], [0.17, 0.02], [0.215, 0.36], [0.215, 0.38], [0.195, 0.38], [0.19, 0.33], [0, 0.33]].map(a => new THREE.Vector2(...a));
  mesh(new THREE.LatheGeometry(prof, 72), mat(pot, 0.75, { side: THREE.DoubleSide }), 0, 0, 0, g);
  cyl(0.19, 0.19, 0.01, mat("#3b2a1e", 1), 0, 0.335, 0, g);
  const lm = canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = "#3c7a3f"; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { c.strokeStyle = i % 2 ? "rgba(20,60,28,.22)" : "rgba(150,200,120,.16)"; c.lineWidth = 2; const u = i / 90 * w; c.beginPath(); c.moveTo(u, h / 2); c.lineTo(u + 46, 0); c.moveTo(u, h / 2); c.lineTo(u + 46, h); c.stroke(); }
    c.fillStyle = "rgba(190,215,140,.7)"; c.fillRect(0, h / 2 - 3, w, 6);
  });
  const m = mat("#ffffff", 0.42, { map: lm, side: THREE.DoubleSide }), st = mat("#5d8a45", 0.5);
  for (let i = 0; i < n; i++) leaf(g, m, st, { x: R(-0.05, 0.05), z: R(-0.05, 0.05), y: 0.33, yaw: i / n * Math.PI * 2 + R(-0.25, 0.25), lean: R(0.12, 0.5), stem: R(0.35, 0.85), len: R(0.42, 0.62), wid: R(0.09, 0.135), droop: R(0.7, 1.5) });
  return g;
}
function tin(p, x, y, z, colour, { r = 0.095, h = 0.21, open = true, yaw = 0, label = true } = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw - Math.PI / 2; p.add(g); // the name faces forward at 0
  const prof = [[0, 0.004], [r * 0.97, 0.004], [r, 0], [r, 0.006], [r * 0.985, 0.01], [r * 0.985, h - 0.01], [r, h - 0.006], [r, h], [r * 0.9, h], [r * 0.9, h - 0.012], [r * 0.975, h - 0.014], [r * 0.975, 0.01]].map(a => new THREE.Vector2(...a));
  mesh(new THREE.LatheGeometry(prof, 96), new THREE.MeshStandardMaterial({ color: "#c9ccd0", roughness: 0.25, metalness: 1, side: THREE.DoubleSide }), 0, 0, 0, g);
  if (label) {
    const lt = canvasTex(1024, 256, (c, w, hh) => {
      c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, hh); c.fillStyle = colour; c.fillRect(0, hh * 0.62, w, hh * 0.38);
      c.fillStyle = "#111"; c.font = "800 68px Gabarito, Arial"; c.textAlign = "center"; for (const k of [0.25, 0.75]) c.fillText("paintlark", w * k, hh * 0.43);
    });
    mesh(new THREE.CylinderGeometry(r * 0.992, r * 0.992, h * 0.74, 96, 1, true), mat("#ffffff", 0.45, { map: lt }), 0, h * 0.47, 0, g);
  }
  if (open) mesh(new THREE.CylinderGeometry(r * 0.96, r * 0.96, 0.004, 64), mat(colour, 0.12), 0, h * 0.86, 0, g);
  else { cyl(r * 0.9, r * 0.9, 0.006, metal("#d3d6da", 0.2), 0, h - 0.006, 0, g); cyl(r * 0.8, r * 0.8, 0.004, metal("#d3d6da", 0.25), 0, h - 0.004, 0, g); }
  // bail handle, hanging down the back so it never crosses the name
  const hp = []; for (let i = 0; i <= 30; i++) { const a = Math.PI * i / 30; hp.push(new THREE.Vector3(-r * 0.2 - Math.sin(a) * r * 0.86, h * 0.72 - Math.sin(a) * r * 1.02, Math.cos(a) * r * 1.04)); }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hp), 48, 0.0021, 8), metal("#aeb1b5", 0.3)));
  return g;
}
export function roller(p, colour, { w = 0.26, r = 0.027, handle = 0.16, pole = 0 } = {}) {
  const g = new THREE.Group(); p.add(g);
  // fluffy sleeve: a cylinder with a bumpy surface
  const geo = new THREE.CylinderGeometry(r, r, w, 160, 260), pos = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); const rr = Math.hypot(v.x, v.z); if (rr > r * 0.9) { const k = 1 + (Math.sin(v.y * 900 + Math.atan2(v.z, v.x) * 31) * 0.014 + R(-0.022, 0.022)); pos.setXYZ(i, v.x * k, v.y, v.z * k); } }
  geo.computeVertexNormals(); geo.rotateZ(Math.PI / 2);
  g.add(new THREE.Mesh(geo, mat(colour, 0.45)));
  for (const s of [-1, 1]) { const c = cyl(r * 0.8, r * 0.8, 0.01, mat("#e9e9e9", 0.4), s * (w / 2 + 0.004), 0, 0, g); c.rotation.z = Math.PI / 2; }
  const wire = metal("#c3c6ca", 0.22), X = w / 2 + 0.028, dn = -0.13;
  const path = new THREE.CatmullRomCurve3([[w / 2 + 0.006, 0, 0], [X - 0.006, 0, 0], [X, -0.008, 0.004], [X, dn + 0.03, 0.03], [X - 0.012, dn + 0.012, 0.034], [0.012, dn, 0.04], [0, dn - 0.012, 0.042], [0, dn - 0.05, 0.046]].map(a => new THREE.Vector3(...a)), false, "catmullrom", 0.08);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(path, 140, 0.0042, 14), wire));
  const hg = new THREE.Group(); hg.position.set(0, dn - 0.05, 0.046); g.add(hg);
  const prof = [[0, 0.004], [0.011, 0.002], [0.0145, -0.012], [0.0125, -0.04], [0.0165, -0.075], [0.016, -handle + 0.02], [0.013, -handle + 0.004], [0, -handle]].map(a => new THREE.Vector2(...a)).reverse();
  mesh(new THREE.LatheGeometry(prof, 48), mat("#161616", 0.5), 0, 0, 0, hg);
  if (pole) { const c = cyl(0.0125, 0.0125, pole, wood([214, 170, 112]), 0, -handle - pole / 2 + 0.02, 0, hg, 32); c.name = "pole"; }
  return g;
}
function ladder(p, x, z, yaw, H = 1.75) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; p.add(g);
  const w = wood([212, 172, 118]), st = metal("#9a9da1", 0.35), sp = 0.62, B = 0.27, T = 0.17;
  for (const s of [-1, 1]) { beam([s * B, 0, sp / 2], [s * T, H, 0.03], 0.028, 0.07, w, g); beam([s * B, 0, -sp / 2], [s * T, H, -0.03], 0.024, 0.045, w, g); rod([s * 0.235, H * 0.36, sp / 2 * 0.64], [s * 0.235, H * 0.36, -sp / 2 * 0.64], 0.005, st, g); }
  for (let i = 1; i <= 6; i++) { const t = i / 7, y = H * t, zz = sp / 2 + (0.03 - sp / 2) * t, ww = (B + (T - B) * t) * 2; box(ww - 0.02, 0.022, 0.088, w, 0, y, zz, g); }
  for (const t of [0.22, 0.72]) beam([-(B + (T - B) * t), H * t, -sp / 2 * (1 - t) - 0.03 * t], [(B + (T - B) * t), H * t, -sp / 2 * (1 - t) - 0.03 * t], 0.04, 0.02, w, g);
  box(T * 2 + 0.08, 0.026, 0.2, w, 0, H + 0.01, 0, g); return g;
}
function armchair(p, x, z, yaw) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; p.add(g);
  const f = mat("#ece5d8", 0.95), leg = wood([150, 104, 62]);
  box(0.8, 0.2, 0.74, f, 0, 0.27, 0, g, 0.07); box(0.6, 0.17, 0.62, f, 0, 0.44, 0.06, g, 0.075);
  const b = box(0.8, 0.62, 0.2, f, 0, 0.62, -0.3, g, 0.095); b.rotation.x = -0.16;
  const c = box(0.54, 0.42, 0.16, f, 0, 0.67, -0.17, g, 0.075); c.rotation.x = -0.2;
  for (const s of [-1, 1]) { box(0.17, 0.36, 0.76, f, s * 0.37, 0.42, 0.01, g, 0.08); for (const q of [-1, 1]) rod([s * 0.31, 0.2, q * 0.27], [s * 0.35, 0, q * 0.32], 0.016, leg, g); }
  return g;
}
function lamp(p, x, z, on) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g); const k = mat("#191919", 0.4);
  cyl(0.14, 0.145, 0.022, k, 0, 0.011, 0, g); rod([0, 0.02, 0], [0, 1.42, 0], 0.009, k, g);
  mesh(new THREE.SphereGeometry(0.125, 64, 40), on ? new THREE.MeshStandardMaterial({ color: "#fff", emissive: "#ffd9a0", emissiveIntensity: 2.2 }) : mat("#fffdf8", 0.35), 0, 1.54, 0, g);
  cyl(0.05, 0.05, 0.02, k, 0, 1.42, 0, g);
  // The glow comes from two soft lights either side of the globe: far less grain than a glowing ball.
  if (on) { let sc = p; while (sc.parent) sc = sc.parent; spot(sc, [x, 1.56, z - 0.14], [x, 1.5, -1], 1.9, "#ffcf94", 0.1, 1.45); spot(sc, [x, 1.5, z + 0.15], [x + 0.35, 0.2, z + 1.2], 3.4, "#ffd6a3", 0.1, 1.4); }
  return g;
}
function cloth(p, x, z, w, d) {
  const geo = new THREE.PlaneGeometry(w, d, 130, 130); geo.rotateX(-Math.PI / 2); const a = geo.attributes.position;
  for (let i = 0; i < a.count; i++) { const X = a.getX(i), Z = a.getZ(i); const e = Math.max(Math.abs(X) / (w / 2), Math.abs(Z) / (d / 2)); const y = 0.008 + Math.abs(Math.sin(X * 7 + Math.sin(Z * 5) * 1.3) * Math.sin(Z * 6 + X * 2.2)) * 0.02 + Math.max(0, Math.sin(X * 17 + Z * 9)) * 0.005; a.setXYZ(i, X + Math.sin(Z * 8) * 0.025 * e, y, Z + Math.sin(X * 7) * 0.03 * e); }
  geo.computeVertexNormals(); return mesh(geo, mat("#f4f1ea", 0.95, { side: THREE.DoubleSide }), x, 0, z, p);
}
const bareWall = () => canvasTex(2048, 1024, (g, w, h) => {
  g.fillStyle = "#fbfaf8"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { // filler patches, like a wall that has just been prepped
    const x = R(0, w), y = R(0, h), r = R(14, 60); g.fillStyle = `rgba(${226 + R(-6, 6)},${219 + R(-6, 6)},${206},${R(0.25, 0.5)})`; g.beginPath();
    for (let k = 0; k <= 26; k++) { const a = k / 26 * Math.PI * 2, q = r * (1 + 0.25 * Math.sin(a * 3 + i) + R(-0.07, 0.07)); g.lineTo(x + Math.cos(a) * q * 1.5, y + Math.sin(a) * q * 0.8); } g.fill();
  }
});
// Sunlight through a four-pane window that is out of shot: a spot with a frame held in front of it.
function sunWindow(scene, from, to, patch, intensity, color = "#fff0d6", radius = 0.05) {
  const F = new THREE.Vector3(...from), T = new THREE.Vector3(...to), k = 0.42;
  spot(scene, from, to, intensity, color, radius, 0.24);
  const g = new THREE.Group(); g.position.copy(F).lerp(T, k); g.lookAt(F); scene.add(g);
  const m = mat("#000", 1, { side: THREE.DoubleSide }), w = patch[0] * k, h = patch[1] * k, B = 1.3;
  box(B, h + 2 * B, 0.01, m, -w / 2 - B / 2, 0, 0, g, 0.002); box(B, h + 2 * B, 0.01, m, w / 2 + B / 2, 0, 0, g, 0.002);
  box(w, B, 0.01, m, 0, h / 2 + B / 2, 0, g, 0.002); box(w, B, 0.01, m, 0, -h / 2 - B / 2, 0, g, 0.002);
  box(0.03, h, 0.01, m, 0, 0, 0, g, 0.002); box(w, 0.03, 0.01, m, 0, 0, 0, g, 0.002);
}

// ---------- scenes ----------
// The hero: one long wall with a lot of empty space for the headline.
export function room({ colour, night = false, portrait = false, mask = false }) {
  seed = 11; const s = new THREE.Scene();
  const wallM = colour ? mat(colour, 0.72) : mat("#ffffff", 0.9, { map: bareWall() });
  if (night) env(s, "#a9b9e2", "#776d62", 0.36); else env(s, "#ffffff", "#fff8ee", 1.12);
  mesh(new THREE.PlaneGeometry(14, 6), wallM, 0, 3, 0, s).name = "wall";
  const floorM = mat("#ffffff", 0.42, { map: canvasTex(2048, 2048, (g, w, h) => boards(g, w, h, { n: 14, base: [206, 168, 122] }), 4, 4) });
  const fl = mesh(new THREE.PlaneGeometry(14, 14), floorM, 0, 0, 7, s); fl.rotation.x = -Math.PI / 2; fl.name = "floor";
  box(14, 0.14, 0.022, mat("#ffffff", 0.4), 0, 0.07, 0.011, s).name = "skirt";
  const f = new THREE.Group(); s.add(f); const C = colour || "#e9e6df";
  if (portrait) { armchair(f, -0.42, 0.95, 0.42); plant(f, -1.0, 0.45, 1.02, 11); ladder(f, 0.72, 0.62, -0.38, 1.5); cloth(f, 0.66, 0.9, 1.15, 1.2); tin(f, 0.28, 0.022, 1.35, C, { yaw: -0.2 }); tin(f, 0.52, 0.022, 1.5, C, { open: false, yaw: 0.05 }); }
  else { armchair(f, 1.02, 0.95, 0.34); lamp(f, 0.3, 0.5, night); plant(f, 2.72, 0.5, 1.08, 12); ladder(f, 1.98, 0.62, -0.42, 1.72); cloth(f, 1.98, 1.0, 1.35, 1.35); tin(f, 1.5, 0.022, 1.5, C, { yaw: -0.36 }); tin(f, 1.78, 0.022, 1.62, C, { open: false, yaw: -0.2 }); }
  if (portrait && night) lamp(f, 0.12, 0.35, true);
  if (!night) sunWindow(s, portrait ? [-5, 6, 8.5] : [-4.4, 6, 9], [portrait ? 0.5 : 2.0, portrait ? 1.12 : 1.45, 0], [1.25, portrait ? 1.2 : 1.5], 900);
  const cam = new THREE.PerspectiveCamera(portrait ? 31 : 29, 1, 0.1, 60);
  if (portrait) { cam.position.set(-0.1, 1.62, 7.2); cam.lookAt(-0.1, 1.62, 0); } else { cam.position.set(0, 1.28, 6.9); cam.lookAt(0, 1.28, 0); }
  return { scene: s, camera: cam, furniture: f };
}

// ---------- the six services, and the row of tins ----------
const sky = s => env(s, "#5b9be0", "#e8eef2", 1.0, 0.75);
function corrugated(w, d, m, waves = 26) { // a roof sheet: waves run down the slope
  const nx = waves * 14, geo = new THREE.PlaneGeometry(w, d, nx, 1); geo.rotateX(-Math.PI / 2); const a = geo.attributes.position;
  for (let i = 0; i < a.count; i++) a.setY(i, Math.sin(a.getX(i) / w * waves * Math.PI * 2) * 0.011); geo.computeVertexNormals(); return new THREE.Mesh(geo, m);
}
function lawn(s, w, d, z) {
  const t = canvasTex(1024, 1024, (g, W, H) => { g.fillStyle = "#5f8f3c"; g.fillRect(0, 0, W, H); for (let i = 0; i < 26000; i++) { g.strokeStyle = `rgba(${R(50, 150)},${R(110, 180)},${R(30, 80)},.35)`; g.beginPath(); const x = R(0, W), y = R(0, H); g.moveTo(x, y); g.lineTo(x + R(-3, 3), y - R(4, 13)); g.stroke(); } }, 6, 6);
  const l = mesh(new THREE.PlaneGeometry(w, d), mat("#fff", 1, { map: t }), 0, 0, z, s); l.rotation.x = -Math.PI / 2;
}
function frame(p, x, y, z, w, h, t = 0.07) { // white window
  const m = mat("#ffffff", 0.4), gl = new THREE.MeshStandardMaterial({ color: "#26333d", roughness: 0.04, metalness: 0.55 });
  box(w, h, 0.02, gl, x, y, z - 0.03, p); for (const s of [-1, 1]) { box(t, h + t, 0.1, m, x + s * w / 2, y, z, p); box(w + t, t, 0.1, m, x, y + s * h / 2, z, p); }
  box(t * 0.6, h, 0.06, m, x, y, z, p); box(w, t * 0.5, 0.06, m, x, y + h * 0.18, z, p); box(w + 0.22, 0.06, 0.2, m, x, y - h / 2 - 0.06, z + 0.05, p);
}
function cam(fov, from, to) { const c = new THREE.PerspectiveCamera(fov, 4 / 3, 0.05, 90); c.position.set(...from); c.lookAt(...to); return c; }

export function outside({ colour }) {
  seed = 5; const s = new THREE.Scene(); sky(s); lawn(s, 60, 40, 6);
  const wall = mat(colour, 0.85), white = mat("#ffffff", 0.45), roof = new THREE.MeshStandardMaterial({ color: "#3a3f45", roughness: 0.42, metalness: 0.3 });
  box(9, 2.9, 5, wall, 0, 1.45, -2.5, s, 0.01); box(9.06, 0.3, 5.06, mat("#d9d7d2", 0.9), 0, 0.15, -2.5, s, 0.01);
  for (const [z, q] of [[-0.95, 1], [-4.05, -1]]) { const r = corrugated(9.9, 3.5, roof, 52); r.position.set(0, 3.5, z + q * 0.1); r.rotation.x = q * 0.46; s.add(r); }
  const tri = new THREE.Shape([[-2.55, 0], [2.55, 0], [0, 1.28]].map(a => new THREE.Vector2(...a))), G = new THREE.ExtrudeGeometry(tri, { depth: 8.96, bevelEnabled: false }); G.rotateY(Math.PI / 2); mesh(G, wall, -4.48, 2.9, -2.5, s);
  box(9.9, 0.2, 0.04, white, 0, 2.74, 0.78, s); rod([-4.95, 2.83, 0.86], [4.95, 2.83, 0.86], 0.055, white, s); rod([4.2, 2.78, 0.84], [4.2, 2.5, 0.07], 0.04, white, s); rod([4.2, 2.5, 0.07], [4.2, 0.05, 0.07], 0.04, white, s);
  frame(s, -2.75, 1.55, 0.03, 1.7, 1.3); frame(s, 2.6, 1.55, 0.03, 1.7, 1.3);
  box(1.2, 2.2, 0.06, white, 0, 1.1, 0.02, s); box(1.0, 2.06, 0.08, wood([150, 100, 58], 5, { vertical: true, gap: "rgba(50,28,10,.7)", spread: 5 }), 0, 1.04, 0.04, s); cyl(0.02, 0.02, 0.26, metal("#d7b56a", 0.25), 0.4, 1.02, 0.13, s);
  box(2.3, 0.14, 1.5, mat("#cfcac2", 0.9), 0, 0.07, 0.75, s); for (let i = 0; i < 6; i++) box(1.1, 0.04, 0.62, mat("#d8d3ca", 0.9), R(-0.04, 0.04), 0.02, 1.95 + i * 0.78, s);
  plant(s, -1.65, 0.6, 1.35, 11, "#ffffff"); plant(s, 1.65, 0.6, 1.2, 10, "#ffffff"); plant(s, -4.2, 0.8, 1.9, 14, "#6f6a62"); plant(s, 4.9, 1.2, 1.7, 13, "#6f6a62");
  spot(s, [-16, 17, 20], [0, 1, 0], 4300, "#fff1da", 0.3, 0.4);
  return { scene: s, camera: cam(39, [-2.6, 1.8, 11.6], [0.15, 1.75, 0]) };
}
export function roofs({ colour }) {
  seed = 9; const s = new THREE.Scene(); sky(s);
  const rust = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = "#a39b90"; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${R(120, 165)},${R(70, 95)},${R(40, 60)},${R(0.04, 0.2)})`; g.beginPath(); g.ellipse(R(0, w), R(0, h), R(3, 26), R(10, 90), 0, 0, 7); g.fill(); } });
  const g = new THREE.Group(); g.rotation.x = 0.42; s.add(g);
  const old = corrugated(3.2, 5, mat("#fff", 0.85, { map: rust }), 34); old.position.set(1.6, 0, 0); g.add(old);
  const fresh = corrugated(3.2, 5, new THREE.MeshStandardMaterial({ color: colour, roughness: 0.3 }), 34); fresh.position.set(-1.6, 0, 0); g.add(fresh);
  const part = corrugated(0.5647, 2.9, new THREE.MeshStandardMaterial({ color: colour, roughness: 0.25 }), 6); part.position.set(0.2824, 0.003, -1.05); g.add(part);
  const r = new THREE.Group(); r.position.set(0.28, 0.05, 0.42); r.rotation.set(-Math.PI / 2 - 0.3, 0, 0.0); g.add(r); roller(r, colour, { w: 0.52, r: 0.045, handle: 0.3, pole: 1.6 });
  box(6.6, 0.05, 0.36, new THREE.MeshStandardMaterial({ color: colour, roughness: 0.35 }), 0, 0.03, -2.52, g, 0.02);
  spot(s, [-9, 13, 9], [0, 0, 0], 1500, "#fff1da", 0.25, 0.35);
  return { scene: s, camera: cam(34, [0.9, 2.55, 4.3], [0.05, 0.02, -0.15]) };
}
export function inside({ colour }) {
  seed = 13; const s = new THREE.Scene(); env(s, "#ffffff", "#fff3e2", 1.08);
  mesh(new THREE.PlaneGeometry(8, 5), mat("#ffffff", 0.9, { map: bareWall() }), 0, 2.2, 0, s);
  // painted part: rows of overlapping roller strokes with uneven ends
  const pm = mat(colour, 0.5); let x = -3.2, i = 0;
  while (x < 0.42) { const top = 3.4, bot = -0.02; mesh(new THREE.PlaneGeometry(0.27, top - bot), pm, x + 0.125, (top + bot) / 2, 0.0012 + i * 0.00008, s); x += 0.25; i++; }
  mesh(new THREE.PlaneGeometry(0.26, 1.5), mat(colour, 0.32), 0.6, 2.06, 0.0034, s);
  const r = new THREE.Group(); r.position.set(0.6, 1.33, 0.034); r.rotation.x = -0.2; s.add(r); roller(r, colour, { w: 0.26, pole: 0.9 });
  box(8, 0.16, 0.024, mat("#fff", 0.35), 0, 0.08, 0.012, s); box(8, 0.03, 0.003, mat("#3f86d8", 0.6), 0, 0.176, 0.006, s);
  const fl = mesh(new THREE.PlaneGeometry(8, 5), mat("#fff", 0.42, { map: canvasTex(1024, 1024, (g, w, h) => boards(g, w, h, { n: 8, base: [206, 168, 122] }), 3, 2) }), 0, 0, 2.5, s); fl.rotation.x = -Math.PI / 2;
  cloth(s, 0.5, 0.75, 3.2, 1.2); tin(s, 1.02, 0.022, 0.62, colour, { r: 0.13, h: 0.28, yaw: -0.22 });
  ladder(s, -1.05, 0.62, 0.5, 1.75);
  sunWindow(s, [-4.4, 4.6, 7.5], [-0.3, 1.5, 0], [1.2, 1.3], 620);
  return { scene: s, camera: cam(35, [0.35, 1.2, 4.35], [0.12, 1.0, 0]) };
}
export function doors({ colour }) {
  seed = 21; const s = new THREE.Scene(); env(s, "#ffffff", "#f3e7d6", 1.0);
  const wall = mat("#f6f3ee", 0.95), d = new THREE.MeshStandardMaterial({ color: colour, roughness: 0.22 }), w = mat("#ffffff", 0.35);
  mesh(new THREE.PlaneGeometry(9, 6), wall, 0, 3, 0, s);
  for (const q of [-1, 1]) box(0.11, 2.2, 0.09, w, q * 0.52, 1.1, 0.03, s); box(1.36, 0.16, 0.1, w, 0, 2.25, 0.035, s); box(1.44, 0.035, 0.15, w, 0, 2.345, 0.05, s);
  box(0.94, 2.14, 0.05, d, 0, 1.09, 0.012, s);
  for (const [x, y, ww, h] of [[-0.215, 1.62, 0.32, 0.78], [0.215, 1.62, 0.32, 0.78], [-0.215, 0.62, 0.32, 0.74], [0.215, 0.62, 0.32, 0.74]]) { for (const q of [-1, 1]) { box(0.028, h, 0.03, d, x + q * ww / 2, y, 0.04, s, 0.012); box(ww, 0.028, 0.03, d, x, y + q * h / 2, 0.04, s, 0.012); } box(ww - 0.09, h - 0.09, 0.022, d, x, y, 0.036, s, 0.01); }
  const b = metal("#d9b463", 0.18); mesh(new THREE.SphereGeometry(0.034, 48, 32), b, 0.39, 1.08, 0.105, s); const p1 = cyl(0.014, 0.014, 0.07, b, 0.39, 1.08, 0.065, s); p1.rotation.x = Math.PI / 2; const p2 = cyl(0.04, 0.04, 0.01, b, 0.39, 1.08, 0.04, s); p2.rotation.x = Math.PI / 2;
  box(0.26, 0.055, 0.014, b, 0, 1.12, 0.042, s, 0.006);
  const kp = new THREE.TorusGeometry(0.045, 0.009, 20, 60); mesh(kp, b, 0, 1.72, 0.062, s);
  box(1.8, 0.14, 0.9, mat("#d4cfc6", 0.9), 0, -0.06, 0.5, s, 0.012); const g = mesh(new THREE.PlaneGeometry(12, 8), mat("#c9c3b8", 0.95), 0, -0.13, 4, s); g.rotation.x = -Math.PI / 2;
  box(0.75, 0.018, 0.42, mat("#8d6f4c", 1), 0, 0.02, 0.48, s); plant(s, -1.0, 0.42, 1.1, 11, "#2c2c2c"); plant(s, 1.02, 0.4, 0.95, 10, "#2c2c2c");
  const f = new THREE.Group(); f.position.set(0.62, -0.13, 1.0); s.add(f); tin(f, 0, 0, 0, colour, { r: 0.1, h: 0.21, yaw: -0.1 });
  sunWindow(s, [-5, 6.2, 8], [0.35, 1.25, 0], [2.6, 2.3], 480);
  return { scene: s, camera: cam(33, [0.42, 1.3, 4.55], [0, 1.13, 0]) };
}
export function decks({ colour }) {
  seed = 31; const s = new THREE.Scene(); sky(s); lawn(s, 60, 40, -10);
  const mk = (base, r) => mat("#fff", r, { map: canvasTex(1024, 128, (g, w, h) => boards(g, w, h, { n: 1, base, spread: 10, gap: "rgba(0,0,0,0)", long: true })) });
  const oiled = [0, 1, 2].map(i => mk([150 + i * 6, 86 + i * 5, 44], 0.28)), dry = [0, 1, 2].map(i => mk([176 + i * 4, 168 + i * 3, 156], 0.9));
  for (let i = 0; i < 26; i++) { const z = 2.6 - i * 0.145, cut = i < 9 ? (i < 8 ? -9 : 0.15) : 9; const L = 6; if (cut > -3 && cut < 3) { box(cut + 3, 0.03, 0.138, oiled[i % 3], (cut - 3) / 2, 0, z, s); box(3 - cut, 0.0299, 0.138, dry[i % 3], (cut + 3) / 2, 0, z, s); } else box(L, 0.03, 0.138, cut > 0 ? oiled[i % 3] : dry[i % 3], 0, 0, z, s); }
  box(6, 0.4, 0.05, mk([140, 82, 42], 0.5), 0, -0.2, -1.1, s);
  const br = new THREE.Group(); br.position.set(0.2, 0.05, 1.3); br.rotation.set(0, -0.35, 0); s.add(br); // a wide brush lying on the wet edge
  box(0.02, 0.028, 0.12, mat("#4a3524", 0.9), -0.07, 0, 0, br); box(0.05, 0.03, 0.125, metal("#c9ccd0", 0.25), -0.035, 0, 0, br); box(0.05, 0.026, 0.11, wood([214, 170, 112]), 0.012, 0, 0, br, 0.012); const h = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.14, 8, 24), wood([214, 170, 112])); h.rotation.z = Math.PI / 2; h.position.set(0.11, 0, 0); br.add(h);
  tin(s, 0.95, 0.016, 1.12, colour, { r: 0.1, h: 0.2, yaw: -0.1 });
  const pot = new THREE.Group(); pot.position.set(-1.55, 0.016, -0.35); s.add(pot); plant(pot, 0, 0, 1.15, 12, colour); const pt2 = new THREE.Group(); pt2.position.set(1.95, 0.016, -0.6); s.add(pt2); plant(pt2, 0, 0, 0.95, 11, "#ffffff");
  const bench = wood([170, 112, 62]); for (let i = 0; i < 4; i++) box(1.7, 0.035, 0.1, bench, 0.15, 0.45, -0.72 + i * 0.115, s); for (const q of [-1, 1]) box(0.06, 0.44, 0.42, mat("#222", 0.5), 0.15 + q * 0.68, 0.225, -0.55, s);
  box(0.46, 0.14, 0.4, mat(colour, 0.95), -0.28, 0.54, -0.56, s, 0.06);
  spot(s, [-8, 11, 5], [0, 0, -0.6], 1350, "#ffeccb", 0.2, 0.75);
  box(14, 1.5, 0.2, mat("#f3f1ec", 0.9), 0, 0.55, -3.2, s); box(14, 0.07, 0.3, mat("#e3dfd7", 0.8), 0, 1.33, -3.2, s); for (let i = 0; i < 6; i++) plant(s, -3.6 + i * 1.35, -2.6 + R(-0.15, 0.15), R(0.9, 1.25), 11, "#6f6a62");
  return { scene: s, camera: cam(35, [0.75, 1.5, 4.1], [0.05, 0.25, 0.35]) };
}
export function cracks({ colour }) {
  seed = 43; const s = new THREE.Scene(); env(s, "#ffffff", "#fff3e2", 0.92);
  const path = []; let cx = 620, cy = -10; while (cy < 1050) { path.push([cx, cy]); cx += R(-34, 46); cy += R(22, 46); }
  const t = canvasTex(2048, 1024, (g, w, h) => {
    g.fillStyle = "#efece6"; g.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(170,160,145,${R(0.01, 0.05)})`; g.beginPath(); g.ellipse(R(0, w), R(0, h), R(20, 160), R(20, 100), 0, 0, 7); g.fill(); }
    const line = (P, W, c) => { for (let i = 1; i < P.length; i++) { g.strokeStyle = c; g.lineWidth = W * R(0.6, 1.4); g.lineCap = "round"; g.beginPath(); g.moveTo(...P[i - 1]); g.lineTo(...P[i]); g.stroke(); } };
    line(path, 13, "rgba(120,108,92,.25)"); line(path, 5.5, "#3b342c"); for (const k of [6, 11, 16, 21]) { const P = [path[k] || path[4]]; for (let i = 0; i < 7; i++) P.push([P[i][0] + R(10, 40) * (k % 2 ? 1 : -1), P[i][1] + R(-8, 28)]); line(P, 2.4, "#514a40"); }
    // the filled half of the crack: smooth white filler over the lower part
    g.fillStyle = "#ffffff"; g.beginPath(); const low = path.filter(q => q[1] > 470); low.forEach((q, i) => g.lineTo(q[0] - 58 - Math.sin(i * 1.3) * 14, q[1])); [...low].reverse().forEach((q, i) => g.lineTo(q[0] + 62 + Math.sin(i) * 14, q[1])); g.fill();
  });
  mesh(new THREE.PlaneGeometry(4, 2), mat("#fff", 0.92, { map: t }), 0, 1, 0, s);
  mesh(new THREE.PlaneGeometry(1.4, 2), mat(colour, 0.5), 1.15, 1, 0.002, s); mesh(new THREE.PlaneGeometry(0.16, 1.28), mat(colour, 0.36), 0.39, 1.36, 0.003, s);
  const k = new THREE.Group(); k.position.set(-0.71, 1.04, 0.035); k.rotation.set(-0.42, 0, -0.5); s.add(k); // filling knife
  box(0.15, 0.1, 0.0016, metal("#d8dbdf", 0.16), 0, 0, 0, k, 0.0006); box(0.05, 0.05, 0.004, metal("#d8dbdf", 0.2), 0, -0.07, 0, k, 0.001); box(0.03, 0.15, 0.022, wood([196, 120, 60]), 0, -0.16, 0, k, 0.01);
  mesh(new THREE.SphereGeometry(0.03, 32, 20), mat("#fff", 0.6), 0.01, 0.045, 0.012, k).scale.set(1.9, 0.6, 0.45);
  const sh = wood([206, 160, 108]); box(4, 0.04, 0.34, sh, 0, 0.42, 0.17, s); tin(s, 0.12, 0.44, 0.17, colour, { r: 0.075, h: 0.16, yaw: -0.14 }); 
  const tub = [[0, 0], [0.075, 0], [0.085, 0.11], [0.09, 0.112], [0.09, 0.12], [0.078, 0.12], [0.072, 0.1], [0, 0.098]].map(a => new THREE.Vector2(...a)); mesh(new THREE.LatheGeometry(tub, 64), mat("#ffffff", 0.4, { side: THREE.DoubleSide }), -0.22, 0.44, 0.18, s);
  spot(s, [-2.4, 3.4, 2.6], [0, 1, 0], 26, "#fff0d8", 0.08, 0.6);
  return { scene: s, camera: cam(30, [-0.18, 1.12, 2.35], [-0.18, 1.02, 0]) };
}
export function tins() { // all six colours in a row
  seed = 3; const s = new THREE.Scene(); env(s, "#ffffff", "#ffffff", 0.95); const m = mat("#ffffff", 0.8);
  const f = mesh(new THREE.PlaneGeometry(20, 20), m, 0, 0, 0, s); f.rotation.x = -Math.PI / 2; mesh(new THREE.PlaneGeometry(20, 10), m, 0, 5, -3, s);
  Object.values(COLOURS).forEach((c, i) => tin(s, (i - 2.5) * 0.27, 0, (i % 2) * 0.05, c, { r: 0.105, h: 0.23, yaw: -0.05 }));
  spot(s, [-3, 4, 3], [0, 0, 0], 52, "#fff3e0", 0.12, 0.6);
  const c = new THREE.PerspectiveCamera(16, 2, 0.05, 50); c.position.set(0, 1.0, 3.4); c.lookAt(0, 0.09, 0); return { scene: s, camera: c };
}
// The roller on its own, face on, with a see-through background, for moving across the hero.
export function rollerCut({ colour }) {
  seed = 17; const s = new THREE.Scene(); env(s, "#ffffff", "#e9e2d8", 1.1); roller(s, colour, { w: 0.26, r: 0.03, handle: 0.17, pole: 0 });
  spot(s, [-1.5, 2, 2.4], [0, 0, 0], 22, "#fff0d8", 0.08, 0.6);
  const c = new THREE.PerspectiveCamera(8, 1, 0.1, 20); c.position.set(0.0, -0.15, 3.35); c.lookAt(0, -0.15, 0); return { scene: s, camera: c };
}
