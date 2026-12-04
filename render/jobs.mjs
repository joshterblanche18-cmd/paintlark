export const COLOURS = { aloe: "#cf3d17", algoa: "#1f52b5", fynbos: "#23694a", protea: "#b92f5c", karoo: "#a4600f", kingfisher: "#0a6a7d" };
const J = [], L = { w: 1920, h: 1080, samples: 44 }, P = { w: 1000, h: 1500, samples: 44 };
for (const night of [false, true]) for (const [c, hex] of [["bare", null], ...Object.entries(COLOURS)]) {
  const n = night ? "-night" : "", exposure = 1;
  J.push({ name: `room-wide-${c}${n}`, scene: "room", opts: { colour: hex, night }, ...L, exposure });
  J.push({ name: `room-tall-${c}${n}`, scene: "room", opts: { colour: hex, night, portrait: true }, ...P, exposure });
}
J.push({ name: "room-wide-mask", scene: "room", opts: { colour: "#fff" }, mask: true, ...L }, { name: "room-tall-mask", scene: "room", opts: { colour: "#fff", portrait: true }, mask: true, ...P });
for (const [c, hex] of Object.entries(COLOURS)) { for (const k of ["inside", "outside", "roofs", "doors", "decks", "cracks"]) J.push({ name: `${k}-${c}`, scene: k, opts: { colour: hex }, w: 800, h: 600, samples: 48 }); J.push({ name: `roller-${c}`, scene: "rollerCut", opts: { colour: hex }, w: 640, h: 640, samples: 60, alpha: true }); }
J.push({ name: "tins", scene: "tins", w: 1600, h: 800, samples: 60 });
export const JOBS = J;
