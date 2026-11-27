// paint.js: painted Canvas2D textures for a Bengal world. Flat colours, dark seams, a little jitter. All cached by key.
import * as THREE from "../vendor/three.module.js";

const cache = new Map();
export const rng = (seed) => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
export const ctex = (key, w, h, draw, { repeat = true, srgb = true } = {}) => {
  if (cache.has(key)) return cache.get(key);
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const g = cv.getContext("2d"); draw(g, rng([...key].reduce((a, c) => a * 31 + c.charCodeAt(0), 7)), w, h);
  const t = new THREE.CanvasTexture(cv);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8; cache.set(key, t); return t;
};
/** colour jitter: hex -> slightly varied css colour */
export const jit = (r, hex, dv = 0.08) => { const c = new THREE.Color(hex), k = 1 + (r() - 0.5) * 2 * dv; return `rgb(${Math.min(255, c.r * 255 * k) | 0},${Math.min(255, c.g * 255 * k) | 0},${Math.min(255, c.b * 255 * k) | 0})`; };
const dark = (hex, k = 0.6) => { const c = new THREE.Color(hex); return `rgb(${c.r * 255 * k | 0},${c.g * 255 * k | 0},${c.b * 255 * k | 0})`; };
const speck = (g, r, w, h, n, col, s = 3) => { g.fillStyle = col; for (let i = 0; i < n; i++) { g.globalAlpha = 0.15 + r() * 0.25; g.beginPath(); g.ellipse(r() * w, r() * h, s * (0.5 + r()), s * (0.3 + r() * 0.5), r() * 3, 0, 7); g.fill(); } g.globalAlpha = 1; };

/** mud wall (মাটির দেয়াল): smooth ochre plaster with hand-swipe marks and a darker plinth band */
export const mudWall = (base = "#c98c5a") => ctex("mud" + base, 512, 512, (g, r, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 14; i++) { g.strokeStyle = jit(r, base, 0.06); g.globalAlpha = 0.3; g.lineWidth = 18 + r() * 30; g.beginPath(); const x = r() * w, y = r() * h; g.arc(x, y, 40 + r() * 60, r() * 3, r() * 3 + 1.6); g.stroke(); }
  g.globalAlpha = 1; speck(g, r, w, h, 60, dark(base, 0.8), 3);
  for (let i = 0; i < 6; i++) { g.strokeStyle = dark(base, 0.55); g.lineWidth = 2; g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 40; y += 10 + r() * 20; g.lineTo(x, y); } g.stroke(); }
});
/** lime-washed plaster wall */
export const plaster = (base = "#efe6d2") => ctex("plaster" + base, 512, 512, (g, r, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); speck(g, r, w, h, 80, dark(base, 0.8), 6);
  for (let i = 0; i < 5; i++) { g.fillStyle = dark(base, 0.85); g.globalAlpha = 0.35; g.beginPath(); g.ellipse(r() * w, r() * h, 30 + r() * 50, 14 + r() * 20, r(), 0, 7); g.fill(); }
  g.globalAlpha = 1;
});
/** thatch roof (খড়ের চাল): straw strokes in rows */
export const thatch = (base = "#d8b25a") => ctex("thatch" + base, 512, 512, (g, r, w, h) => {
  g.fillStyle = dark(base, 0.8); g.fillRect(0, 0, w, h);
  for (let y = -20; y < h + 20; y += 32) {
    for (let i = 0; i < 120; i++) { const x = r() * w; g.strokeStyle = jit(r, base, 0.18); g.lineWidth = 2 + r() * 2.5; g.beginPath(); g.moveTo(x, y + r() * 6); g.lineTo(x + (r() - 0.5) * 8, y + 38 + r() * 8); g.stroke(); }
    g.fillStyle = dark(base, 0.55); g.globalAlpha = 0.6; g.fillRect(0, y + 36, w, 4); g.globalAlpha = 1;
  }
});
/** corrugated tin (টিনের চাল): ridges + rust patches */
export const tin = (base = "#9aa7ad", rust = true) => ctex("tin" + base + rust, 512, 512, (g, r, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 32) { const gr = g.createLinearGradient(x, 0, x + 32, 0); gr.addColorStop(0, dark(base, 0.72)); gr.addColorStop(0.45, base); gr.addColorStop(0.6, "#e6eef0"); gr.addColorStop(1, dark(base, 0.72)); g.fillStyle = gr; g.fillRect(x, 0, 32, h); }
  if (rust) for (let i = 0; i < 9; i++) { g.fillStyle = jit(r, "#a0522d", 0.2); g.globalAlpha = 0.45; g.beginPath(); g.ellipse(r() * w, r() * h, 20 + r() * 60, 10 + r() * 40, r(), 0, 7); g.fill(); }
  g.globalAlpha = 1; g.fillStyle = dark(base, 0.5); g.fillRect(0, 0, w, 3); g.fillRect(0, 254, w, 3);
});
/** woven bamboo mat wall / fence (বেড়া) */
export const bamboo = (base = "#d9bd7a") => ctex("bamboo" + base, 512, 512, (g, r, w, h) => {
  const s = 32; g.fillStyle = dark(base, 0.72); g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) {
    const hor = ((x / s) + (y / s)) % 2 === 0; g.fillStyle = jit(r, base, 0.12);
    if (hor) g.fillRect(x + 1, y + 3, s - 2, s - 6); else g.fillRect(x + 3, y + 1, s - 6, s - 2);
    g.strokeStyle = dark(base, 0.85); g.lineWidth = 1.5; g.beginPath();
    if (hor) { g.moveTo(x + 2, y + s / 2); g.lineTo(x + s - 2, y + s / 2); } else { g.moveTo(x + s / 2, y + 2); g.lineTo(x + s / 2, y + s - 2); } g.stroke();
  }
});
/** bamboo pole (vertical): knots every ~0.5 m */
export const pole = (base = "#c9a55a") => ctex("pole" + base, 128, 512, (g, r, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(w * 0.2, 0, w * 0.15, h);
  for (let y = 40; y < h; y += 128) { g.fillStyle = dark(base, 0.55); g.fillRect(0, y, w, 8); }
});
/** red brick (ইট) with mortar */
export const brick = (base = "#b5543a", mortar = "#d8c8b0") => ctex("brick" + base, 512, 512, (g, r, w, h) => {
  g.fillStyle = mortar; g.fillRect(0, 0, w, h);
  const bh = 32, bw = 96;
  for (let y = 0, row = 0; y < h; y += bh, row++) for (let x = (row % 2) * -bw / 2; x < w; x += bw) { g.fillStyle = jit(r, base, 0.12); g.fillRect(x + 3, y + 3, bw - 6, bh - 6); }
  speck(g, r, w, h, 60, dark(base, 0.6), 4);
});
/** boat planks (নৌকার কাঠ): dark tarred wood */
export const planks = (base = "#7a4b2a") => ctex("planks" + base, 512, 512, (g, r, w, h) => {
  for (let y = 0; y < h; y += 64) { g.fillStyle = jit(r, base, 0.12); g.fillRect(0, y, w, 64); g.fillStyle = dark(base, 0.5); g.fillRect(0, y + 60, w, 4);
    for (let i = 0; i < 6; i++) { g.strokeStyle = dark(base, 0.75); g.lineWidth = 1.5; g.beginPath(); const yy = y + 8 + r() * 48; g.moveTo(0, yy); g.bezierCurveTo(w / 3, yy + 6, 2 * w / 3, yy - 6, w, yy); g.stroke(); } }
});
/** courtyard earth (উঠান): smooth swept clay */
export const earth = (base = "#c9a072") => ctex("earth" + base, 512, 512, (g, r, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); speck(g, r, w, h, 220, dark(base, 0.75), 4); speck(g, r, w, h, 60, "#efe0c8", 5);
});
/** grass */
export const grass = (base = "#6fae4a") => ctex("grass" + base, 512, 512, (g, r, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { g.fillStyle = jit(r, base, 0.05); g.globalAlpha = 0.5; g.beginPath(); g.ellipse(r() * w, r() * h, 40 + r() * 60, 20 + r() * 30, r(), 0, 7); g.fill(); } g.globalAlpha = 1;
  for (let i = 0; i < 160; i++) { const x = r() * w, y = r() * h; g.strokeStyle = jit(r, base, 0.12); g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 8 - r() * 8); g.stroke(); }
});
/** paddy field (ধানক্ষেত): rows of rice clumps on wet earth; mature=true gives golden rice */
export const paddy = (mature = false) => ctex("paddy" + mature, 512, 512, (g, r, w, h) => {
  const soil = mature ? "#b89a58" : "#6b8a4a", leaf = mature ? "#e0b84a" : "#7cc04e";
  g.fillStyle = soil; g.fillRect(0, 0, w, h);
  for (let y = 16; y < h; y += 32) for (let x = 16; x < w; x += 28) {
    const cx = x + (r() - 0.5) * 6, cy = y + (r() - 0.5) * 6;
    for (let k = 0; k < 7; k++) { g.strokeStyle = jit(r, leaf, 0.18); g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy + 6); g.lineTo(cx + (r() - 0.5) * 18, cy - 10 - r() * 8); g.stroke(); }
  }
});
/** river / pond water with crest marks; animate by scrolling map.offset */
export const water = (base = "#3f8fb0", key = "") => ctex("water" + base + key, 512, 512, (g, r, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { const x = r() * w, y = r() * h, l = 20 + r() * 50; g.strokeStyle = i % 4 ? "rgba(255,255,255,0.35)" : "rgba(20,40,70,0.35)"; g.lineWidth = 3; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 5, x + l, y); g.stroke(); }
});
/** hay (খড়) for haystacks */
export const hay = () => thatch("#e2c06a");
/** a painted cloud card */
export const cloud = (seed = 1, lit = "#fbf8f1", shade = "#c9d3ea") => ctex("cloud" + seed + lit, 1024, 512, (g, rr) => {
  const r = rng(seed * 99 + 3);
  const puffs = []; for (let i = 0; i < 9; i++) puffs.push([180 + r() * 660, 250 + (r() - 0.3) * 90, 70 + r() * 110]);
  g.fillStyle = shade; for (const [x, y, s] of puffs) { g.beginPath(); g.arc(x, y + 22, s, 0, 7); g.fill(); }
  g.fillStyle = lit; for (const [x, y, s] of puffs) { g.beginPath(); g.arc(x - 8, y, s * 0.92, 0, 7); g.fill(); }
  g.clearRect(0, 330, 1024, 200);
}, { repeat: false });
/** far tree line silhouette (palms, bamboo clumps, rounded trees) for backdrops */
export const treeLine = (seed = 1, col = "#3f7a46", far = "#7fae86") => ctex("treeline" + seed + col, 2048, 512, (g) => {
  const r = rng(seed * 7 + 1);
  g.fillStyle = far; g.beginPath(); g.moveTo(0, 512); for (let x = 0; x <= 2048; x += 60) g.lineTo(x, 330 - r() * 60); g.lineTo(2048, 512); g.fill();
  g.fillStyle = col;
  for (let x = 0; x < 2048; x += 40 + r() * 70) {
    const k = r();
    if (k < 0.3) { // palm
      const ht = 200 + r() * 120; g.fillRect(x - 3, 512 - ht, 6, ht);
      for (let a = 0; a < 7; a++) { const an = -Math.PI / 2 + (a - 3) * 0.5; g.beginPath(); g.ellipse(x + Math.cos(an) * 40, 512 - ht + Math.sin(an) * 18 + 10, 48, 10, an, 0, 7); g.fill(); }
    } else { const rad = 50 + r() * 70; g.beginPath(); g.arc(x, 512 - 80 - rad * 0.8, rad, 0, 7); g.arc(x + rad * 0.7, 512 - 60 - rad * 0.5, rad * 0.8, 0, 7); g.fill(); g.fillRect(x - rad, 512 - 120, rad * 2.4, 120); }
  }
}, { repeat: false });
/** leaf texture for tree canopies */
export const leaves = (base = "#5aa84a") => ctex("leaves" + base, 512, 512, (g, r, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) { g.fillStyle = jit(r, base, 0.1); g.beginPath(); g.ellipse(r() * w, r() * h, 14 + r() * 10, 7 + r() * 5, r() * 3, 0, 7); g.fill(); }
});
/** bark */
export const bark = (base = "#6a4a32") => ctex("bark" + base, 256, 512, (g, r, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 30; i++) { g.strokeStyle = dark(base, 0.6); g.lineWidth = 2 + r() * 3; g.beginPath(); const x = r() * w; g.moveTo(x, 0); g.bezierCurveTo(x + 10, h / 3, x - 10, 2 * h / 3, x + (r() - 0.5) * 20, h); g.stroke(); }
});
/** alpona (আলপনা): white rice-paste floor art on red earth, for festivals */
export const alpona = () => ctex("alpona", 1024, 1024, (g, r, w, h) => {
  g.fillStyle = "#b5543a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#fbf6ea"; g.fillStyle = "#fbf6ea"; g.lineWidth = 10; g.lineCap = "round";
  const cx = w / 2, cy = h / 2;
  for (let ring = 1; ring <= 4; ring++) { g.beginPath(); g.arc(cx, cy, ring * 100, 0, 7); g.stroke(); }
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; g.beginPath(); g.ellipse(cx + Math.cos(a) * 250, cy + Math.sin(a) * 250, 60, 22, a, 0, 7); g.stroke(); g.beginPath(); g.arc(cx + Math.cos(a) * 360, cy + Math.sin(a) * 360, 14, 0, 7); g.fill(); }
  g.beginPath(); g.arc(cx, cy, 40, 0, 7); g.fill();
}, { repeat: false });
/** rickshaw / boat art panel: bright flowers on a coloured ground */
export const folkArt = (bg = "#2f6fb0") => ctex("folk" + bg, 512, 256, (g, r, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); const cols = ["#e8c45a", "#e2453c", "#f4f1e6", "#3aa35a", "#f08a2c"];
  for (let i = 0; i < 9; i++) { const x = 30 + r() * (w - 60), y = 30 + r() * (h - 60), c = cols[i % 5];
    for (let k = 0; k < 6; k++) { const a = k * 1.047; g.fillStyle = c; g.beginPath(); g.ellipse(x + Math.cos(a) * 16, y + Math.sin(a) * 16, 14, 7, a, 0, 7); g.fill(); }
    g.fillStyle = "#241726"; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); }
  g.strokeStyle = "#e8c45a"; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
}, { repeat: false });
