import * as THREE from "three";
import { WebGLPathTracer } from "three-gpu-pathtracer";
import * as S from "./scenes.js";
await document.fonts.load("800 70px Gabarito");
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, alpha: true });
renderer.toneMapping = THREE.NoToneMapping; renderer.setPixelRatio(1); document.body.append(renderer.domElement);
renderer.domElement.addEventListener("webglcontextlost", () => console.error("CONTEXT LOST"));
const gl = renderer.getContext(), dbg = gl.getExtension("WEBGL_debug_renderer_info");
window.gpu = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : "?";
const pt = new WebGLPathTracer(renderer);
pt.renderToCanvas = false; pt.rasterizeScene = false; pt.dynamicLowRes = false; pt.renderDelay = 0; pt.fadeDuration = 0; pt.minSamples = 1;
pt.multipleImportanceSampling = true; pt.filterGlossyFactor = 0.5;
const settle = async () => { const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); while (true) { const r = gl.clientWaitSync(s, 0, 0); if (r === gl.ALREADY_SIGNALED || r === gl.CONDITION_SATISFIED || r === gl.WAIT_FAILED) break; await new Promise(q => setTimeout(q)); } gl.deleteSync(s); };
const curve = x => { // linear light to screen, with a soft shoulder so highlights roll off instead of clipping
  x = x <= 0.72 ? x : 0.72 + 0.28 * (1 - Math.exp(-(x - 0.72) / 0.28)); return x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055; };
// Guides for the grain remover, drawn the ordinary way at 2x: what colour each surface is, and which way it faces.
function guides(b, w, h) {
  const read = () => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; g.drawImage(renderer.domElement, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
  const keep = new Map(), N = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide }), bg = b.scene.background, en = b.scene.environment;
  b.scene.traverse(o => { if (o.isMesh) keep.set(o, o.material); }); b.scene.background = new THREE.Color("#fff"); b.scene.environment = null;
  renderer.setSize(w * 2, h * 2); renderer.setRenderTarget(null); renderer.toneMapping = THREE.NoToneMapping;
  for (const [o, m] of keep) o.material = new THREE.MeshBasicMaterial({ color: m.metalness > 0.4 ? "#fff" : m.color, map: m.map, side: THREE.DoubleSide });
  renderer.render(b.scene, b.camera); const albedo = read();
  for (const [o] of keep) o.material = N; renderer.render(b.scene, b.camera); const normal = read();
  for (const [o, m] of keep) o.material = m; b.scene.background = bg; b.scene.environment = en; renderer.setSize(w, h); return { albedo, normal };
}
const lin = new Float32Array(256).map((_, i) => { const c = i / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
// Splits the picture into surface colour x light, smooths only the light (five widening passes that stop
// at edges, corners and shadow lines), then puts the colour back. Keeps wood grain and labels sharp.
function develop(f, w, h, exposure, g, alpha) {
  const n = w * h; let L = new Float32Array(n * 3), M = new Float32Array(n * 3); const A = new Float32Array(n * 3), al = new Float32Array(n);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((h - 1 - y) * w + x) * 4, o = y * w + x; al[o] = f[i + 3] || 0; for (let c = 0; c < 3; c++) { A[o * 3 + c] = Math.max(0.03, lin[g.albedo[o * 4 + c]]); L[o * 3 + c] = Math.min(12, f[i + c] || 0) / A[o * 3 + c]; } }
  const K = [0.0625, 0.25, 0.375, 0.25, 0.0625], lum = (b, q) => Math.log(0.02 + b[q] * 0.35 + b[q + 1] * 0.45 + b[q + 2] * 0.2);
  for (let pass = 0; pass < 5; pass++) {
    const st = 1 << pass, sl = 0.5 / (1 + pass * 0.55), lg = new Float32Array(n); for (let i = 0; i < n; i++) lg[i] = lum(L, i * 3);
    // compare brightness using a small local average, so a single grainy dot doesn't protect itself
    const bl = new Float32Array(n); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let t = 0, k = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < w && Y < h) { t += lg[Y * w + X]; k++; } } bl[y * w + x] = t / k; }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const o = y * w + x; let r = 0, gg = 0, b = 0, W = 0;
      for (let j = -2; j <= 2; j++) { const Y = y + j * st; if (Y < 0 || Y >= h) continue; for (let i = -2; i <= 2; i++) { const X = x + i * st; if (X < 0 || X >= w) continue; const q = Y * w + X;
        const n0 = g.normal[q * 4] - g.normal[o * 4], n1 = g.normal[q * 4 + 1] - g.normal[o * 4 + 1], n2 = g.normal[q * 4 + 2] - g.normal[o * 4 + 2], d = bl[q] - bl[o];
        const a0 = g.albedo[q * 4] - g.albedo[o * 4], a1 = g.albedo[q * 4 + 1] - g.albedo[o * 4 + 1], a2 = g.albedo[q * 4 + 2] - g.albedo[o * 4 + 2];
        const k = K[i + 2] * K[j + 2] * Math.exp(-(n0 * n0 + n1 * n1 + n2 * n2) / 260 - (a0 * a0 + a1 * a1 + a2 * a2) / 1800 - (d * d) / (2 * sl * sl * 0.12)) * (alpha ? al[q] + 1e-4 : 1);
        r += L[q * 3] * k; gg += L[q * 3 + 1] * k; b += L[q * 3 + 2] * k; W += k; } }
      M[o * 3] = r / W; M[o * 3 + 1] = gg / W; M[o * 3 + 2] = b / W;
    }
    [L, M] = [M, L];
  }
  const out = new ImageData(w, h);
  for (let o = 0; o < n; o++) { const dz = (Math.random() - 0.5) * 1.4; for (let c = 0; c < 3; c++) out.data[o * 4 + c] = curve(L[o * 3 + c] * A[o * 3 + c] * exposure) * 255 + dz; out.data[o * 4 + 3] = alpha ? al[o] * 255 : 255; }
  const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").putImageData(out, 0, 0); return c.toDataURL("image/png");
}
// Renders one picture: { scene, opts, w, h, samples, exposure, denoise, alpha }. Returns a PNG data URL.
window.shoot = async ({ scene, opts = {}, w, h, samples = 200, exposure = 1, denoise = true, bounces = 6, tiles = 4, alpha = false }) => {
  const b = S[scene](opts); b.camera.aspect = w / h; b.camera.updateProjectionMatrix(); b.scene.updateMatrixWorld(true); b.camera.updateMatrixWorld(true); b.camera.updateMatrixWorld(true);
  if (alpha) b.scene.background = null;
  renderer.setSize(w, h); renderer.toneMappingExposure = exposure; pt.bounces = bounces; pt.transmissiveBounces = 2; pt.tiles.set(tiles, tiles);
  pt.setScene(b.scene, b.camera); pt.reset();
  const t0 = performance.now();
  while (pt.samples < samples) { if (gl.isContextLost()) throw new Error("context lost at sample " + pt.samples); pt.renderSample(); await settle(); }
  const tr = performance.now(); const f = new Float32Array(w * h * 4); renderer.readRenderTargetPixels(pt.target, 0, 0, w, h, f);
  return { url: develop(f, w, h, exposure, guides(b, w, h), alpha), s: (performance.now() - t0) / 1000, trace: (tr - t0) / 1000 };
};
// A cut-out mask: white where furniture is in front of the wall and floor.
window.mask = ({ scene, opts = {}, w, h }) => {
  const b = S[scene](opts); b.camera.aspect = w / h; b.camera.updateProjectionMatrix();
  const W = new THREE.MeshBasicMaterial({ color: "#fff", side: THREE.DoubleSide }), K = new THREE.MeshBasicMaterial({ color: "#000", side: THREE.DoubleSide });
  const front = new Set(); b.furniture.traverse(o => front.add(o));
  b.scene.traverse(o => { if (o.isMesh) { o.material = front.has(o) ? W : K; if (o.name === "" && !front.has(o)) o.visible = false; } });
  b.scene.background = new THREE.Color("#000"); renderer.setSize(w * 2, h * 2); renderer.toneMapping = THREE.NoToneMapping; renderer.setRenderTarget(null); renderer.render(b.scene, b.camera);
  return { url: renderer.domElement.toDataURL("image/png") };
};
const warm = S.room({ colour: "#888888" }); warm.camera.updateMatrixWorld(); renderer.setSize(64, 36); pt.tiles.set(1, 1); pt.setScene(warm.scene, warm.camera);
while (pt.samples < 3) { pt.renderSample(); await new Promise(r => setTimeout(r, 20)); }
window.ready = true;
