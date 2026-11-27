// scene.js: WORKED EXAMPLE "মাঝি ও পণ্ডিত" (folk tale). Replace per video. Pure functions of the frame number.
// Exports: TOTAL, build(E) once, frame(f, E) -> { cam, light, lightTo, lightT, actors, dof, flash, fade, shadow, ink }
import { THREE } from "./engine.js";
import * as T from "./toon.js";
import * as P from "./props.js";
import * as M from "./motion.js";
const { span, smoother, easeOut, back, spring, clamp, lerp, camFromKeys, idle, blinkAt } = M;

export const TOTAL = 1060;                      // = round(voice duration * 30)
// phrase frames from work/phrases.json (f0 of each phrase)
const PH = [11, 88, 131, 183, 262, 370, 431, 503, 596, 636, 695, 749, 826, 868, 893, 932];
const STORM = 596, SWIM_Q = 749, NO = 868, END = 932;

const q = (x, s = 20) => Math.round(x * s) / s;  // round card parameters so textures redraw only on visible change
let boatG, lagiM, rain = [];

export const build = async (E) => {
  P.horizon(E, { at: [0, 0, 0], r: 170, seed: 3, river: { z: 0, width: 36 } });
  P.river(E, { z: 0, width: 36, length: 700, flow: 0.004 });
  // far bank (z < 0): village
  P.hut(E, [-14, 0, -26], 0.2, { roof: "thatch" }); P.hut(E, [-3, 0, -29], -0.1, { roof: "tin", wall: "bamboo" });
  P.tinHouse(E, [9, 0, -27], 0.1);
  for (let i = 0; i < 10; i++) P.palm(E, [-40 + i * 9 + (i % 3), 0, -22 - (i % 2) * 6], { h: 7 + (i % 3), seed: i + 1, betel: i % 4 === 1 });
  P.bambooClump(E, [20, 0, -24], { seed: 4 }); P.tree(E, [-24, 0, -30], { h: 5, r: 4, big: true, seed: 2 });
  P.haystack(E, [3, 0, -22]); P.signboard(E, [-9.5, 0, -20.2], 0, "খেয়াঘাট"); P.banana(E, [-8, 0, -21], { seed: 2 }); P.banana(E, [14, 0, -21.5], { seed: 5 });
  // near bank (z > 0): paddy + ghat
  P.paddyField(E, [0, 0, 32], { w: 60, d: 16 });
  P.banana(E, [-12, 0, 21], { seed: 7 }); P.palm(E, [10, 0, 22], { h: 8, seed: 9 });
  boatG = P.boat(E, [0, -0.2, 0], 0, { L: 7.2, W: 1.7 });
  lagiM = P.lagi(E, [0, 0, 0], [0, 0, 0], 4.5); boatG.add(lagiM); lagiM.position.set(-3.1, 0.3, 0.45);
};

// boat drifts +x; storm rocks it; the payoff tips it
const boatAt = (f) => {
  const x = -6 + f * 0.012, storm = span(f, STORM, STORM + 20) * (1 - span(f, 860, 900)), tip = span(f, 990, 1006, back);
  const roll = 0.025 * Math.sin(f * 0.09) + storm * 0.16 * Math.sin(f * 0.32) + tip * 0.42;
  const y = -0.2 + 0.03 * Math.sin(f * 0.12) + storm * 0.12 * Math.sin(f * 0.27);
  return { x, y, roll, pitch: storm * 0.06 * Math.sin(f * 0.21 + 1) };
};
// a point on the deck (local x along the boat, z across) -> world, following roll/pitch
const deck = (f, lx, lz = 0, ly = 0.16) => {
  const b = boatAt(f), v = new THREE.Vector3(lx, ly, lz).applyEuler(new THREE.Euler(b.roll, 0, b.pitch));
  return [b.x + v.x, b.y + v.y, v.z];
};

const kalu = (f, o) => {
  const k = `kalu|${o.view}|${o.expr}|${o.mode}|${q(o.phase ?? 0)}|${q(o.pose ?? 0)}|${q(o.blink ?? 0, 2)}|${q(o.tilt ?? 0, 2)}|${o.wave ?? ""}`;
  return { key: k, draw: (p) => o.view === "side"
    ? T.bodySide(p, T.BN.boatman, { mode: o.mode, phase: o.phase, pose: o.pose, expr: o.expr, blink: o.blink, seed: 4 })
    : T.bodyFront(p, T.BN.boatman, { mode: o.mode, expr: o.expr, facing: o.facing ?? 1, blink: o.blink, tilt: o.tilt, headTilt: o.tilt, seed: 4, wave: o.wave }) };
};
const pandit = (f, o) => {
  const k = `pandit|${o.expr}|${o.mode}|${q(o.blink ?? 0, 2)}|${q(o.tilt ?? 0, 2)}|${o.facing}`;
  return { key: k, draw: (p) => T.bodyFront(p, { ...T.BN.pandit, glasses: true }, { mode: o.mode, expr: o.expr, facing: o.facing ?? -1, blink: o.blink, tilt: o.tilt, headTilt: o.tilt, seed: 9 }) };
};

const CAM = [
  // hook: MCU on Kalu, then pull back to the wide river
  { f: 0, pos: [-7.6, 1.75, 4.2], look: [-8.4, 1.45, 0], fov: 34 },
  { f: 60, pos: [-7.6, 1.75, 4.2], look: [-8.4, 1.45, 0], fov: 34 },
  { f: 125, pos: [-3, 4.5, 19], look: [-6.5, 1.2, 0], fov: 42, ease: "smooth" },
  // tracking side shot along the bank
  { f: 182, pos: [-2, 2.2, 11], look: [-5.6, 1.2, 0], fov: 38 },
  { f: 255, pos: [-0.5, 1.9, 8.2], look: [-5.2, 1.3, 0], fov: 36 },
  // time jump (flash): pandit at the bow
  { f: 262, cut: true, pos: [-3.4, 1.6, 5.6], look: [-4.5, 1.3, 0], fov: 38 },
  { f: 360, pos: [-3.2, 1.7, 6.6], look: [-4.6, 1.2, 0], fov: 38 },
  // two-shot, push in on Kalu at "বৃথা"
  { f: 370, cut: true, pos: [-6.4, 1.7, 10.2], look: [-6.4, 1.15, 0], fov: 44 },
  { f: 520, pos: [-6.4, 1.7, 9.4], look: [-6.4, 1.15, 0], fov: 44 },
  { f: 575, pos: [-7.7, 1.75, 3.0], look: [-8.3, 1.55, 0], fov: 32, ease: "out" },
  // storm: wide, low, rolling
  { f: 596, cut: true, pos: [-2.5, 1.2, 13], look: [-6, 1.2, 0], fov: 44, roll: -3 },
  { f: 690, pos: [-3.5, 1.5, 10], look: [-6, 1.2, 0], fov: 42, roll: 3 },
  // question: Kalu close-up
  { f: 695, cut: true, pos: [-7.5, 1.8, 3.4], look: [-8.3, 1.5, 0], fov: 34 },
  { f: 820, pos: [-7.5, 1.75, 3.0], look: [-8.3, 1.5, 0], fov: 32 },
  // "না।" pandit shock close-up, push with roll
  { f: 826, cut: true, pos: [-5.4, 1.05, 3.2], look: [-4.55, 0.85, 0], fov: 34 },
  { f: 890, pos: [-5.2, 1.0, 2.5], look: [-4.55, 0.85, 0], fov: 30, roll: 4, ease: "out" },
  // payoff: wide as the boat tips on the last word
  { f: 893, cut: true, pos: [-6.2, 2.2, 10.5], look: [-6.2, 0.8, 0], fov: 44 },
  { f: 1059, pos: [-6.0, 1.9, 9.6], look: [-6.0, 0.7, 0], fov: 44 },
];
const KICKS = [{ f: 598, amp: 1.2 }, { f: 640, amp: 0.8 }, { f: 1000, amp: 1.5 }];

export const frame = (f, E) => {
  const b = boatAt(f);
  boatG.position.set(b.x, b.y, 0); boatG.rotation.set(b.roll, 0, b.pitch);
  lagiM.rotation.set(0.2, 0, 0.35 + 0.15 * Math.sin(f * 0.05));
  const cam = camFromKeys(CAM, f, { kicks: KICKS });
  cam.pos[0] += b.x + 6; cam.look[0] += b.x + 6;                 // cameras ride along with the drifting boat
  const actors = [];
  // ---- Kalu at the stern ----
  const kI = idle(f, 4), kb = blinkAt(f, 4);
  let kExpr = "grin", kMode = "stand", kView = "front", kPhase = 0, kPose = 0;
  if (f >= 183 && f < 262) kExpr = f > 205 ? "nervous" : "smile";
  if (f >= 262 && f < 370) { kView = "side"; kMode = "push"; kPose = 0.5 + 0.5 * Math.sin(f * 0.08); kExpr = "neutral"; }
  if (f >= 431 && f < 596) kExpr = f > 520 ? "nervous" : "smile";
  if (f >= 596 && f < 695) kExpr = "shock";
  if (f >= 695 && f < 826) kExpr = f < 749 ? "neutral" : "smile";
  if (f >= 826 && f < 932) kExpr = "smile";
  if (f >= 932) kExpr = f > 1006 ? "laugh" : "grin";
  const kp = deck(f, -2.3, 0.25);
  actors.push({ ...kalu(f, { view: kView, mode: kMode, expr: kExpr, phase: kPhase, pose: kPose, blink: kb, tilt: kI.tilt + (kExpr === "laugh" ? 5 * Math.sin(f * 0.6) : 0) }),
    pos: [kp[0], kp[1] + kI.bob, kp[2]], roll: b.roll * 0.6, groundY: kp[1] });
  // ---- Pandit at the bow (appears after the time jump) ----
  if (f >= 262) {
    const sit = f >= 330, pI = idle(f, 9);
    let pExpr = sit ? "smile" : "neutral";
    if (f >= 370 && f < 596) pExpr = f < 431 ? "laugh" : f < 503 ? "grin" : "smile_closed";
    if (f >= 596 && f < 826) pExpr = f < 749 ? "nervous" : "neutral";
    if (f >= 826) pExpr = f < 868 ? "nervous" : "shock";
    const fall = f >= 1000, pp = deck(f, 1.6, -0.1, sit ? 0.0 : 0.16);
    const dip = fall ? -span(f, 1000, 1016, easeOut) * 0.9 : 0;
    actors.push({ ...pandit(f, { mode: fall ? "fall" : sit ? "sit" : "stand", expr: pExpr, blink: blinkAt(f, 9), tilt: pI.tilt + (pExpr === "laugh" ? 4 * Math.sin(f * 0.7) : 0), facing: -1 }),
      pos: [pp[0] + (fall ? 0.6 : 0), pp[1] + dip + pI.bob, pp[2]], roll: b.roll * 0.6, groundY: pp[1], blob: !fall });
  }
  // ---- effects ----
  if (f >= 600 && f < 868) { // rain: one soft card of streaks in front of the lens, 6 looping variants
    const v = f % 6, d = 2.5, dir = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]], n = Math.hypot(...dir);
    actors.push({ key: "rain" + v, fx: true, soft: true, fog: false, cw: 600, ch: 1000, ax: 300, ay: 500, scale: 1.6,
      draw: (p, g) => { g.globalAlpha = 0.55; for (let i = 0; i < 90; i++) { const x = (i * 97 + v * 31) % 600, y = (i * 131 + v * 170) % 1000; p.stroke([[x, y], [x - 8, y + 70]], 3, "#e6f0fa"); } },
      pos: [cam.pos[0] + dir[0] / n * d, cam.pos[1] + dir[1] / n * d - 1.1, cam.pos[2] + dir[2] / n * d] });
  }
  if (f >= 1000 && f < 1040) { const t = (f - 1000) / 40, sp = deck(f, 2.3, 0.2); actors.push({ key: `splash|${q(t, 10)}`, fx: true, draw: (p) => T.fxSplash(p, t), pos: [sp[0], -0.45, 1.0], scale: 0.8 }); }
  // ---- light, lens, flash ----
  const light = f >= STORM && f < 870 ? "monsoon" : f >= 870 ? "golden" : "day";
  const lt = f >= STORM && f < STORM + 12 ? { light: "day", lightTo: "monsoon", lightT: (f - STORM) / 12 } : f >= 870 && f < 890 ? { light: "monsoon", lightTo: "golden", lightT: (f - 870) / 20 } : { light };
  const close = (f < 70) || (f >= 695 && f < 892) || (f >= 540 && f < 596);
  const focusD = Math.hypot(cam.pos[0] - cam.look[0], cam.pos[2] - cam.look[2]);
  const flash = f >= 262 && f < 268 ? 1 - (f - 262) / 6 : 0;
  return { cam, ...lt, actors, dof: close ? { focus: focusD, range: 3, max: 11 } : null, flash, shadow: { at: [b.x, 0, 0], r: 10 } };
};
