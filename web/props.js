// props.js: Bengal set pieces built from primitives + painted textures. Each returns a THREE.Group already in the scene.
// Units: metres. y = 0 is the ground. rot is a yaw in radians.
import { THREE } from "./engine.js";
import * as P from "./paint.js";
import { rnd } from "./motion.js";

/** serrated palm-leaf half: flat shape along +z, width w, length L (tip=true tapers to a point) */
const frondGeo = (L, w, tip = false) => {
  const sh = new THREE.Shape(), n = 7; sh.moveTo(0, 0);
  for (let i = 1; i <= n; i++) { const t = i / n, ww = w * (tip ? 1 - t : 1 - 0.3 * t); sh.lineTo(ww * 0.5, t * L - L / n * 0.5); sh.lineTo(ww * 0.25, t * L); }
  for (let i = n; i >= 1; i--) { const t = i / n, ww = w * (tip ? 1 - t : 1 - 0.3 * t); sh.lineTo(-ww * 0.25, t * L); sh.lineTo(-ww * 0.5, t * L - L / n * 0.5); }
  const g = new THREE.ShapeGeometry(sh); g.rotateX(Math.PI / 2); return g;
};
/** broad smooth leaf half (banana): base half widens, tip half closes */
const leafGeo = (L, w, tip) => {
  const sh = new THREE.Shape(); sh.moveTo(-0.06, 0);
  if (!tip) { sh.quadraticCurveTo(-w * 0.5, L * 0.3, -w * 0.5, L); sh.lineTo(w * 0.5, L); sh.quadraticCurveTo(w * 0.5, L * 0.3, 0.06, 0); }
  else { sh.moveTo(-w * 0.5, 0); sh.quadraticCurveTo(-w * 0.45, L * 0.7, 0, L); sh.quadraticCurveTo(w * 0.45, L * 0.7, w * 0.5, 0); }
  sh.closePath(); const g = new THREE.ShapeGeometry(sh); g.rotateX(Math.PI / 2); return g;
};
const G = (E, pos = [0, 0, 0], rot = 0, parent) => { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = rot; (parent ?? E.scene).add(g); return g; };

/** gable roof from two slanted boxes. w along x, d along z, rise = ridge height above eaves, over = overhang */
export const gableRoof = (E, g, w, d, y, rise, mat, over = 0.35, thick = 0.12) => {
  const half = d / 2 + over, slope = Math.hypot(half, rise), a = Math.atan2(rise, half);
  for (const s of [-1, 1]) {
    const m = E.box(w + 2 * over, thick, slope, mat, [0, 0, 0], [0, 0, 0], 1.2, g);
    m.geometry.translate(0, -thick / 2, 0);
    m.position.set(0, y + rise / 2, s * half / 2); m.rotation.x = s * a;
  }
};
/** hip-ish thatched roof: a 4-sided pyramid frustum (classic Bengal do-chala/char-chala look) */
export const charChala = (E, g, w, d, y, rise, mat, over = 0.5) => {
  const geo = new THREE.CylinderGeometry(0.12, Math.hypot(w / 2 + over, d / 2 + over), rise, 4, 1, false, Math.PI / 4);
  geo.translate(0, rise / 2, 0); const m = E.mesh(geo, mat, [0, y, 0], [0, 0, 0], g);
  m.scale.set((w + 2 * over) / (d + 2 * over), 1, 1);
  const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 6, uv.getY(i) * 2);
  return m;
};

/** village hut: mud or bamboo walls, thatch or tin roof, a door hole, a raised plinth (ভিটা) */
export const hut = (E, pos, rot = 0, { w = 5, d = 3.6, h = 2.3, wall = "mud", roof = "thatch", door = true, seed = 1 } = {}) => {
  const g = G(E, pos, rot);
  E.box(w + 0.8, 0.35, d + 0.8, E.mat("#ffffff", P.earth("#b8875a")), [0, 0, 0], [0, 0, 0], 2, g);
  const wm = wall === "bamboo" ? E.mat("#ffffff", P.bamboo()) : wall === "brick" ? E.mat("#ffffff", P.brick()) : wall === "plaster" ? E.mat("#ffffff", P.plaster()) : E.mat("#ffffff", P.mudWall());
  E.box(w, h, d, wm, [0, 0.35, 0], [0, 0, 0], 1.6, g);
  if (door) { E.box(0.95, 1.85, 0.08, E.mat("#2b1d18"), [-w * 0.18, 0.35, d / 2], [0, 0, 0], 1, g); E.box(1.15, 0.12, 0.14, E.mat("#ffffff", P.planks("#6a4022")), [-w * 0.18, 2.2, d / 2], [0, 0, 0], 1, g); }
  E.box(0.7, 0.6, 0.06, E.mat("#2b1d18"), [w * 0.25, 1.25, d / 2 + 0.01], [0, 0, 0], 1, g);
  if (roof === "tin") gableRoof(E, g, w, d, h + 0.35, 1.1, E.mat("#ffffff", P.tin()), 0.4);
  else charChala(E, g, w, d, h + 0.3, 1.9, E.mat("#ffffff", P.thatch()), 0.6);
  return g;
};
/** tin-shed house with a veranda on bamboo posts */
export const tinHouse = (E, pos, rot = 0, { w = 6, d = 4, h = 2.6, wall = "#4a8fa8" } = {}) => {
  const g = G(E, pos, rot);
  E.box(w + 1, 0.3, d + 2.2, E.mat("#ffffff", P.earth()), [0, 0, 0.6], [0, 0, 0], 2, g);
  E.box(w, h, d, E.mat("#ffffff", P.tin(wall, false)), [0, 0.3, 0], [0, 0, 0], 1.6, g);
  E.box(1, 2, 0.08, E.mat("#e8c45a"), [0, 0.3, d / 2], [0, 0, 0], 1, g);
  for (const x of [-w / 2 + 0.2, w / 2 - 0.2]) E.cyl(0.07, 0.08, h, E.mat("#ffffff", P.pole()), [x, 0.3, d / 2 + 1.5], [0, 0, 0], 8, g);
  gableRoof(E, g, w, d + 3, h + 0.3, 1.0, E.mat("#ffffff", P.tin("#a9b3b8")), 0.3);
  return g;
};
/** banana tree (কলাগাছ): trunk + big drooping leaf blades */
export const banana = (E, pos, { h = 3.2, seed = 1 } = {}) => {
  const g = G(E, pos, rnd(seed) * 6), leaf = E.mat("#62b43c", null, { side: THREE.DoubleSide }), dark = E.mat("#4a9a2e", null, { side: THREE.DoubleSide });
  E.cyl(0.13, 0.2, h, E.mat("#ffffff", P.bark("#8aa05a")), [0, 0, 0], [0, 0, 0], 10, g);
  for (let i = 0; i < 7; i++) {
    const L = 1.9 + rnd(seed, i + 9) * 0.8, arm = new THREE.Group(); arm.position.set(0, h - 0.1, 0); arm.rotation.y = i * 0.9 + rnd(seed, i); g.add(arm);
    const up = -0.6 + 0.5 * rnd(seed, i + 3), droop = 0.7 + 0.4 * rnd(seed, i + 5);
    const a = new THREE.Mesh(leafGeo(L * 0.5, 0.75, false), i % 2 ? leaf : dark); a.rotation.x = up; arm.add(a);
    const b = new THREE.Mesh(leafGeo(L * 0.5, 0.75, true), i % 2 ? leaf : dark); b.position.set(0, -Math.sin(up) * L * 0.5, Math.cos(up) * L * 0.5); b.rotation.x = up + droop; arm.add(b);
    a.castShadow = b.castShadow = true;
  }
  return g;
};
/** coconut / betel / date palm (নারকেল / সুপারি): curved trunk + frond fan */
export const palm = (E, pos, { h = 8, lean = 0.15, seed = 1, betel = false } = {}) => {
  const g = G(E, pos, rnd(seed) * 6), tm = E.mat("#ffffff", P.bark("#8a7050")), fm = E.mat("#4f9a3a"), fm2 = E.mat("#3f7f2e");
  const segs = 6; let x = 0, y = 0;
  for (let i = 0; i < segs; i++) { const sh = h / segs, m = E.cyl(betel ? 0.09 : 0.16, betel ? 0.1 : 0.2, sh * 1.05, tm, [x, y, 0], [0, 0, -lean * (i / segs)], 8, g); x += Math.sin(lean * (i / segs)) * sh; y += Math.cos(lean * (i / segs)) * sh; }
  const n = betel ? 8 : 11, L = betel ? 1.9 : 3.2;
  for (let i = 0; i < n; i++) {
    const yaw = (i / n) * Math.PI * 2 + rnd(seed, i) * 0.3, arm = new THREE.Group(); arm.position.set(x, y, 0); arm.rotation.set(0, yaw, 0); g.add(arm);
    const up = -0.35 + 0.35 * rnd(seed, i + 4), droop = 0.55 + 0.35 * rnd(seed, i + 8);
    const a = new THREE.Mesh(frondGeo(L * 0.5, betel ? 0.5 : 0.8), i % 2 ? fm : fm2); a.rotation.x = up; arm.add(a);
    const b2 = new THREE.Mesh(frondGeo(L * 0.55, betel ? 0.45 : 0.7, true), i % 2 ? fm : fm2); b2.position.set(0, -Math.sin(up) * L * 0.5, Math.cos(up) * L * 0.5); b2.rotation.x = up + droop; arm.add(b2);
    a.castShadow = b2.castShadow = true;
  }
  if (!betel) for (let i = 0; i < 4; i++) E.sphere(0.16, E.mat("#6a8a2a"), [x + Math.cos(i * 1.6) * 0.22, y - 0.3, Math.sin(i * 1.6) * 0.22], [1, 1, 1], 8, g);
  return g;
};
/** round-canopy tree (mango / jackfruit / kadam). big=true -> banyan with aerial roots */
export const tree = (E, pos, { h = 4.5, r = 2.4, seed = 1, big = false, col = "#4f9a44" } = {}) => {
  const g = G(E, pos, rnd(seed) * 6), lm = E.mat("#ffffff", P.leaves(col)), bm = E.mat("#ffffff", P.bark());
  E.cyl(big ? 0.55 : 0.22, big ? 0.9 : 0.32, h, bm, [0, 0, 0], [0, 0, 0], 10, g);
  const n = big ? 9 : 5;
  for (let i = 0; i < n; i++) { const a = i * 2.4 + rnd(seed, i), rr = r * (0.55 + 0.35 * rnd(seed, i + 5)); E.sphere(rr, lm, [Math.cos(a) * r * 0.55, h + rnd(seed, i + 2) * r * 0.5, Math.sin(a) * r * 0.55], [1, 0.82, 1], 22, g); }
  if (big) for (let i = 0; i < 10; i++) { const a = rnd(seed, i + 20) * 6.28, rr = r * (0.4 + 0.5 * rnd(seed, i + 30)); E.cyl(0.04, 0.06, h + 0.5, bm, [Math.cos(a) * rr, 0, Math.sin(a) * rr], [0, 0, 0], 5, g); }
  return g;
};
/** bamboo clump (বাঁশঝাড়) */
export const bambooClump = (E, pos, { n = 14, h = 9, seed = 1 } = {}) => {
  const g = G(E, pos), pm = E.mat("#ffffff", P.pole("#8fb04a")), lm = E.mat("#ffffff", P.leaves("#7ab04a"));
  for (let i = 0; i < n; i++) { const a = rnd(seed, i) * 6.28, r = rnd(seed, i + 40) * 0.8, ln = 0.1 + 0.25 * rnd(seed, i + 60);
    const c = E.cyl(0.05, 0.07, h * (0.7 + 0.3 * rnd(seed, i + 7)), pm, [Math.cos(a) * r, 0, Math.sin(a) * r], [Math.sin(a) * ln, 0, -Math.cos(a) * ln], 6, g); }
  for (let i = 0; i < 6; i++) E.sphere(1.4, lm, [(rnd(seed, i + 80) - 0.5) * 3, h * 0.75 + rnd(seed, i) * 2, (rnd(seed, i + 90) - 0.5) * 3], [1.2, 0.6, 1.2], 10, g);
  return g;
};
/** country boat (নৌকা) with a curved hull, raised ends and a bamboo-mat canopy (ছই). Boat faces +x. */
export const boat = (E, pos, rot = 0, { L = 7, W = 1.6, canopy = true, col = "#a06a3c" } = {}) => {
  const g = G(E, pos, rot), hm = E.mat("#ffffff", P.planks(col));
  const shape = new THREE.Shape(); shape.moveTo(-L / 2, 0.9); shape.quadraticCurveTo(-L / 2 + 0.6, 0, -L / 4, 0); shape.lineTo(L / 4, 0); shape.quadraticCurveTo(L / 2 - 0.6, 0, L / 2, 0.9);
  shape.lineTo(L / 2 - 0.35, 0.95); shape.quadraticCurveTo(L / 2 - 1.0, 0.45, L / 4, 0.5); shape.lineTo(-L / 4, 0.5); shape.quadraticCurveTo(-L / 2 + 1.0, 0.45, -L / 2 + 0.35, 0.95); shape.closePath();
  for (const s of [-1, 1]) { const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.08, bevelEnabled: false }); geo.translate(0, 0, -0.04); const m = E.mesh(geo, [hm, E.mat("#5a3820")], [0, 0, s * W / 2], [0, 0, 0], g); m.rotation.y = 0; }
  E.box(L * 0.62, 0.08, W, hm, [0, 0.08, 0], [0, 0, 0], 1, g);
  for (const x of [-L * 0.25, 0, L * 0.25]) E.box(0.12, 0.42, W, hm, [x, 0.1, 0], [0, 0, 0], 1, g);
  if (canopy) { const geo = new THREE.CylinderGeometry(W * 0.55, W * 0.55, L * 0.3, 16, 1, true, -Math.PI / 2, Math.PI); geo.rotateZ(Math.PI / 2); const m = E.mesh(geo, E.mat("#ffffff", P.bamboo("#c9a058")), [0, 0.5, 0], [0, 0, 0], g); m.material.side = THREE.DoubleSide; }
  return g;
};
/** oar / long bamboo pole (লগি) to hand to a boatman card or prop */
export const lagi = (E, pos, rot = [0, 0, 0.3], L = 4) => E.cyl(0.035, 0.04, L, E.mat("#ffffff", P.pole()), pos, rot, 6);
/** river: water plane + mud banks. Scrolling crest marks give flow. dir: flow direction along x */
export const river = (E, { z = 0, width = 30, length = 600, y = -0.25, flow = 0.02, col = "#3f8fb0" } = {}) => {
  const tex = P.water(col, "r" + z), m = E.ground(length, width, E.mat("#ffffff", tex), [0, y, z], 6);
  m.userData.nd = "world";
  E.animate((f) => { tex.offset.x = f * flow; tex.offset.y = Math.sin(f * 0.02) * 0.02; });
  for (const s of [-1, 1]) { const b = E.box(length, 0.08, 3.2, E.mat("#ffffff", P.earth("#a08a62")), [0, y - 0.25, z + s * (width / 2 + 0.2)], [s * 0.22, 0, 0], 2); b.castShadow = false; }
  return m;
};
/** pond with brick ghat steps on one side */
export const pond = (E, pos, { w = 14, d = 10, steps = true } = {}) => {
  const g = G(E, pos), tex = P.water("#3a8a80", "p" + pos.join());
  E.ground(w, d, E.mat("#ffffff", tex), [0, -0.4, 0], 4, g); E.animate((f) => { tex.offset.x = Math.sin(f * 0.013) * 0.05; });
  if (steps) for (let i = 0; i < 5; i++) E.box(3.2, 0.2, 0.45, E.mat("#ffffff", P.brick()), [0, -0.4 + i * 0.12, d / 2 - 0.25 - i * 0.4 + 2], [0, 0, 0], 0.8, g);
  return g;
};
/** paddy field patch with raised earth bunds (আল) around it */
export const paddyField = (E, pos, { w = 30, d = 20, mature = false } = {}) => {
  const g = G(E, pos);
  E.ground(w, d, E.mat("#ffffff", P.paddy(mature)), [0, 0.02, 0], 1.6, g);
  for (const s of [-1, 1]) { E.box(w, 0.18, 0.4, E.mat("#ffffff", P.earth("#9a7a4a")), [0, 0, s * d / 2], [0, 0, 0], 1, g); E.box(0.4, 0.18, d, E.mat("#ffffff", P.earth("#9a7a4a")), [s * w / 2, 0, 0], [0, 0, 0], 1, g); }
  return g;
};
/** haystack (খড়ের গাদা) around a pole */
export const haystack = (E, pos, { r = 1.3, h = 3 } = {}) => {
  const g = G(E, pos), hm = E.mat("#ffffff", P.hay());
  E.cyl(r * 0.9, r, h * 0.45, hm, [0, 0, 0], [0, 0, 0], 14, g); E.cone(r * 0.95, h * 0.6, hm, [0, h * 0.45, 0], [0, 0, 0], 14, g);
  E.cyl(0.04, 0.04, h * 1.25, E.mat("#ffffff", P.pole()), [0, 0, 0], [0, 0, 0], 6, g);
  return g;
};
/** clay pot (কলসি) */
export const kolshi = (E, pos, { s = 1, col = "#b5543a" } = {}) => {
  const pts = [[0, 0], [0.12, 0.02], [0.2, 0.12], [0.22, 0.22], [0.17, 0.33], [0.08, 0.38], [0.07, 0.44], [0.1, 0.47]].map(([x, y]) => new THREE.Vector2(x * s, y * s));
  return E.mesh(new THREE.LatheGeometry(pts, 16), E.mat(col), pos);
};
/** bazaar stall: bamboo posts, plank counter, striped tarp roof, optional Bangla sign */
export const stall = (E, pos, rot = 0, { w = 3, d = 2, sign = null, tarp = "#2f6fb0" } = {}) => {
  const g = G(E, pos, rot), pm = E.mat("#ffffff", P.pole());
  for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) E.cyl(0.05, 0.05, 2.4, pm, [x, 0, z], [0, 0, 0], 6, g);
  E.box(w, 0.9, 0.5, E.mat("#ffffff", P.planks("#9a6a3a")), [0, 0, d / 2 - 0.25], [0, 0, 0], 1, g);
  const t = E.box(w + 0.6, 0.05, d + 0.8, E.mat(tarp), [0, 2.4, 0.1], [0.12, 0, 0], 1, g);
  if (sign) { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), new THREE.MeshBasicMaterial({ map: E.textTex(sign, { bg: "#f4e7c2", fill: "#b5232a" }) })); s.position.set(0, 2.15, d / 2 + 0.31); g.add(s); }
  return g;
};
/** bamboo fence along x */
export const fence = (E, pos, rot = 0, { L = 6, h = 1.1 } = {}) => {
  const g = G(E, pos, rot); E.box(L, h, 0.06, E.mat("#ffffff", P.bamboo()), [0, 0, 0], [0, 0, 0], 1, g);
  for (let x = -L / 2; x <= L / 2 + 0.01; x += 1.5) E.cyl(0.05, 0.05, h + 0.2, E.mat("#ffffff", P.pole()), [x, 0, 0.05], [0, 0, 0], 6, g);
  return g;
};
/** Bangla signboard on two posts */
export const signboard = (E, pos, rot, text, { w = 2.4, h = 0.8, bg = "#f4e7c2", fill = "#2a1d18" } = {}) => {
  const g = G(E, pos, rot);
  for (const x of [-w / 2 + 0.1, w / 2 - 0.1]) E.cyl(0.04, 0.04, 2.2, E.mat("#6a4a32"), [x, 0, -0.03], [0, 0, 0], 6, g);
  E.box(w + 0.1, h + 0.1, 0.05, E.mat("#6a4a32"), [0, 1.35, -0.04], [0, 0, 0], 1, g);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshToonMaterial({ map: E.textTex(text, { bg, fill, w: 1024, h: Math.round(1024 * h / w) }), gradientMap: E.ramp }));
  s.position.set(0, 1.35 + (h + 0.1) / 2, 0.0); g.add(s); return g;
};
/** distance dressing: rings of painted tree lines + clouds around a centre. Call once per location. */
export const horizon = (E, { at = [0, 0, 0], r = 160, clouds = 7, seed = 1, col = "#3f7a46", river = null } = {}) => {
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; E.backdrop(P.treeLine(seed + i, col), 2 * r * Math.tan(Math.PI / 8) * 1.15, 32, [at[0] + Math.sin(a) * r, 14, at[2] + Math.cos(a) * r], { yaw: a + Math.PI }); }
  for (let i = 0; i < clouds; i++) { const a = rnd(seed, i) * 6.28, d = 260 + rnd(seed, i + 3) * 200; E.backdrop(P.cloud(seed * 10 + i), 120, 60, [at[0] + Math.sin(a) * d, 70 + rnd(seed, i + 6) * 60, at[2] + Math.cos(a) * d], { yaw: a + Math.PI, fog: false }); }
  const gm = E.mat("#ffffff", P.grass("#79b552"));
  if (!river) E.ground(1400, 1400, gm, [at[0], -0.02, at[2]], 6);
  else { const z0 = river.z - river.width / 2 - 1.6, z1 = river.z + river.width / 2 + 1.6; // leave a channel for the water
    E.ground(1400, 700 + z0, gm, [at[0], -0.02, (z0 - 700) / 2], 6); E.ground(1400, 700 - z1, gm, [at[0], -0.02, (z1 + 700) / 2], 6); }
};
