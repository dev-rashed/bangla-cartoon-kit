// motion.js: easing, camera keys, idle life, blinks, walks. Everything is a pure function of the frame number.
export const FPS = 30;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const smoother = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
export const easeIn = (t) => clamp(t) ** 3;
export const back = (t, s = 1.7) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; };           // overshoot
export const spring = (t, k = 4.5, d = 5) => { t = Math.max(0, t); return 1 - Math.exp(-d * t) * Math.cos(k * Math.PI * t); };
/** 0..1 over [a, b] frames */
export const span = (f, a, b, ease = smoother) => ease((f - a) / Math.max(1e-6, b - a));
/** deterministic noise */
export const rnd = (s, k = 0) => { const x = Math.sin(s * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
export const wob = (f, seed = 1, speed = 1) => Math.sin(f * 0.051 * speed + seed * 1.7) * 0.6 + Math.sin(f * 0.023 * speed + seed * 4.1) * 0.4;

const catmull = (p0, p1, p2, p3, t) => p1.map((_, i) => 0.5 * (2 * p1[i] + (-p0[i] + p2[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t * t + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t * t * t));
const alongPath = (pts, t) => {
  const n = pts.length - 1, x = clamp(t) * n, i = Math.min(n - 1, Math.floor(x)), u = x - i;
  return catmull(pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(n, i + 2)], u);
};
/** camera from keys: [{f, pos, look, fov?, roll?, ease?: 'smooth'|'out'|'in'|'linear', cut?: true, path?: [via points]}]
 *  Between key i and i+1 the move uses key i+1's ease (default smoother) over the whole gap; cut:true jumps.
 *  creep (default 0.06 m) keeps every hold alive. kicks: [{f, amp}] 7-frame flip-shakes. */
export const camFromKeys = (keys, f, { creep = 0.06, kicks = [] } = {}) => {
  let i = 0; while (i < keys.length - 1 && keys[i + 1].f <= f) i++;
  const A = keys[i], B = keys[i + 1];
  let pos = [...A.pos], look = [...A.look], fov = A.fov ?? 40, roll = A.roll ?? 0; // copies: callers may offset them
  if (B && !B.cut) {
    const E = { smooth: smooth, out: easeOut, in: easeIn, linear: (t) => clamp(t) }[B.ease] ?? smoother;
    const t = E((f - A.f) / (B.f - A.f));
    pos = B.path ? alongPath([A.pos, ...B.path, B.pos], t) : lerp3(A.pos, B.pos, t);
    look = lerp3(A.look, B.look, t); fov = lerp(fov, B.fov ?? 40, t); roll = lerp(roll, B.roll ?? 0, t);
  }
  pos = [pos[0] + creep * wob(f, 1), pos[1] + creep * 0.5 * wob(f, 2), pos[2] + creep * wob(f, 3)];
  for (const k of kicks) {
    const d = f - k.f;
    if (d >= 0 && d < 7) { const a = (k.amp ?? 1) * (1 - d / 7) * (d % 2 ? -1 : 1); roll += 1.6 * a; pos = [pos[0] + 0.03 * a, pos[1] + 0.04 * a, pos[2]]; }
  }
  return { pos, look, fov, roll };
};
/** idle life for a card: tiny bob, sway and breathing. Use bob as a y-offset (m) and tilt as headTilt/tilt (deg). */
export const idle = (f, seed = 1, amt = 1) => ({ bob: 0.008 * amt * Math.sin(f * 0.21 + seed), tilt: 1.6 * amt * wob(f, seed + 3, 1.4), look: 0.4 * wob(f, seed + 7, 0.6) });
/** blink 0..1 (pass as opts.blink). Every 2.5-4.5 s, 5 frames long. */
export const blinkAt = (f, seed = 1) => {
  let t = (seed * 37) % 60;
  for (let i = 0; i < 200 && t <= f; i++) { if (f - t < 5) return [0.5, 1, 1, 0.5, 0][f - t | 0]; t += 75 + Math.floor(rnd(seed, i) * 60); }
  return 0;
};
/** walking: speed m/s, step rate steps/s. Returns distance walked since f0 and step phase 0..1 */
export const walk = (f, f0, speed = 1.1, steps = 1.8) => { const t = Math.max(0, (f - f0) / FPS); return { dist: speed * t, phase: (t * steps / 2) % 1 }; };
/** stress bob on spoken words: words = [{start,end}] seconds -> 0..1 pulse */
export const wordPulse = (f, words) => { const t = f / FPS; let v = 0; for (const w of words) { const d = t - w.start; if (d > -0.05 && d < 0.25) v = Math.max(v, Math.sin(Math.PI * clamp((d + 0.05) / 0.3))); } return v; };
