// engine.js: toon 3D world + 2D cartoon cards, ink outlines, grade, lens blur. Deterministic: render(frameState) only.
// Passes: colour (MSAA, HalfFloat) -> normal+depth (material swap) -> ink + grade -> lens blur to screen.
import * as THREE from "../vendor/three.module.js";
import { Pen } from "./toon.js";

export { THREE };
export const SU = 0.00225; // metres per design unit: a 1000-unit card is 2.25 m tall (soles at y = 975)

// ---------------- light presets (sky, sun, fog, grade) ----------------
export const LIGHTS = {
  day:     { top: "#4d8fe0", hor: "#cfe6f7", gnd: "#9fbf7a", sun: "#fff4dc", sunI: 2.6, az: -35, el: 48, hemiS: "#d9ecff", hemiG: "#8a9a5a", hemiI: 1.25, fog: [60, 420], card: "#ffffff", sat: 1.12, lift: [0, 0, 0.01], gain: [1, 1, 1], vig: 0.22 },
  golden:  { top: "#5a78c8", hor: "#ffc98f", gnd: "#b8965a", sun: "#ffc27a", sunI: 2.5, az: -60, el: 16, hemiS: "#ffd9b0", hemiG: "#7a5a4a", hemiI: 1.0, fog: [50, 360], card: "#ffe6c8", sat: 1.18, lift: [0.02, 0.0, 0.0], gain: [1.04, 0.98, 0.9], vig: 0.3 },
  dusk:    { top: "#2f3f86", hor: "#f08a6a", gnd: "#6a4a5a", sun: "#ff9a70", sunI: 1.6, az: -70, el: 7, hemiS: "#b8a0d8", hemiG: "#4a3a4a", hemiI: 0.9, fog: [40, 300], card: "#f2c8c0", sat: 1.1, lift: [0.02, 0.0, 0.03], gain: [1.0, 0.92, 0.95], vig: 0.35 },
  night:   { top: "#0d1838", hor: "#2c4a7a", gnd: "#1a2a3a", sun: "#9ab8ff", sunI: 1.0, az: 30, el: 40, hemiS: "#4a6aa8", hemiG: "#151d2a", hemiI: 0.9, fog: [30, 240], card: "#a8b8e8", sat: 0.95, lift: [0.0, 0.01, 0.04], gain: [0.85, 0.92, 1.1], vig: 0.42 },
  dawn:    { top: "#6a8ad0", hor: "#f6d0c0", gnd: "#a0a888", sun: "#ffe0c0", sunI: 1.9, az: 60, el: 12, hemiS: "#e8e0ff", hemiG: "#8a8a70", hemiI: 1.1, fog: [50, 380], card: "#fff0e6", sat: 1.05, lift: [0.01, 0.01, 0.02], gain: [1, 0.98, 0.98], vig: 0.25 },
  monsoon: { top: "#5a6a7a", hor: "#b8c4c8", gnd: "#6a7a5a", sun: "#e8eef0", sunI: 1.1, az: -20, el: 55, hemiS: "#c8d4dc", hemiG: "#5a6a4a", hemiI: 1.4, fog: [25, 200], card: "#e6ecf0", sat: 0.9, lift: [0.0, 0.01, 0.02], gain: [0.95, 1.0, 1.02], vig: 0.3 },
  indoor:  { top: "#3a2a20", hor: "#6a4a30", gnd: "#3a2a20", sun: "#ffd090", sunI: 1.4, az: -40, el: 35, hemiS: "#ffcc90", hemiG: "#4a3020", hemiI: 1.1, fog: [30, 120], card: "#ffe0b8", sat: 1.1, lift: [0.02, 0.01, 0.0], gain: [1.05, 0.98, 0.9], vig: 0.4 },
};

const C = (h) => new THREE.Color(h);
const FS_VERT = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";

export class Engine {
  constructor(canvas, { W = 1080, H = 1920 } = {}) {
    this.W = W; this.H = H;
    const r = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" }));
    r.setPixelRatio(1); r.setSize(W, H, false);
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NoToneMapping;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 3000);
    this.scene.fog = new THREE.Fog(0xcfe6f7, 60, 420);
    // toon ramp: 2 steps
    const ramp = new Uint8Array([150, 150, 150, 255, 255, 255, 255, 255]);
    this.ramp = new THREE.DataTexture(ramp, 2, 1, THREE.RGBAFormat); this.ramp.minFilter = this.ramp.magFilter = THREE.NearestFilter; this.ramp.needsUpdate = true;
    // lights
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x777777, 1.2); this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xffffff, 2.5); this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.03;
    this.scene.add(this.sun, this.sun.target);
    // sky dome
    this.skyU = { top: { value: C("#4d8fe0") }, hor: { value: C("#cfe6f7") }, gnd: { value: C("#9fbf7a") } };
    const sky = new THREE.Mesh(new THREE.SphereGeometry(1400, 32, 16), new THREE.ShaderMaterial({
      uniforms: this.skyU, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w * 0.99999; }",
      fragmentShader: `uniform vec3 top, hor, gnd; varying vec3 vP;
        void main(){ float h = normalize(vP).y; vec3 c = h > 0.0 ? mix(hor, top, pow(smoothstep(0.0, 0.7, h), 0.7)) : mix(hor, gnd, smoothstep(0.0, -0.06, h));
        gl_FragColor = vec4(c, 1.0); }`,
    }));
    sky.userData.nd = "hide"; sky.renderOrder = -1; sky.frustumCulled = false; this.sky = sky; this.scene.add(sky);
    // render targets
    const opt = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    this.rtC = new THREE.WebGLRenderTarget(W, H, { ...opt, samples: 4 });
    this.rtN = new THREE.WebGLRenderTarget(W, H, { ...opt, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.rtP = new THREE.WebGLRenderTarget(W, H, opt);
    this.fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.fsScene = new THREE.Scene();
    this.fsQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.fsQuad.frustumCulled = false; this.fsScene.add(this.fsQuad);
    this._mkPost();
    // ND materials
    const ndV = `#include <common>
      varying vec3 vN; varying float vD; varying vec2 vUv;
      void main(){
        vUv = uv;
        #include <beginnormal_vertex>
        #include <defaultnormal_vertex>
        #include <begin_vertex>
        #include <project_vertex>
        vN = normalize(transformedNormal); vD = -mvPosition.z;
      }`;
    this.ndWorld = new THREE.ShaderMaterial({ vertexShader: ndV, fragmentShader: "varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*0.5+0.5, vD); }", side: THREE.DoubleSide });
    this.ndCardMats = new Map();
    // cards
    this.texCache = new Map(); this.geoCache = new Map(); this.cardPool = []; this.blobPool = []; this.used = 0; this.usedBlobs = 0;
    this.blobTex = this._blobTexture();
    this.mats = new Map(); this.frameNo = 0; this.animated = [];
    this.light = null; this.setLight("day");
  }

  // ---------------- materials & primitives ----------------
  /** toon material; tex optional (CanvasTexture from paint.js); opts.emissive for lamps/fire */
  mat(color = "#ffffff", tex = null, opts = {}) {
    const k = color + (tex ? tex.uuid : "") + JSON.stringify(opts);
    if (!this.mats.has(k)) this.mats.set(k, new THREE.MeshToonMaterial({ color: C(color), map: tex, gradientMap: this.ramp, ...opts }));
    return this.mats.get(k);
  }
  /** add a mesh with shadows; parent defaults to the scene */
  add(obj, parent = this.scene, { cast = true, receive = true } = {}) {
    obj.traverse((o) => { if (o.isMesh) { o.castShadow = cast && o.castShadow !== false; o.receiveShadow = receive; } });
    parent.add(obj); return obj;
  }
  mesh(geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], parent) {
    const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.rotation.set(...rot); return this.add(m, parent);
  }
  /** box with constant texel density: tile = metres per texture repeat. Origin at the bottom centre. */
  box(w, h, d, mat, pos = [0, 0, 0], rot = [0, 0, 0], tile = 1, parent) {
    const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0);
    const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]], uv = g.attributes.uv;
    for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const j = f * 4 + i; uv.setXY(j, uv.getX(j) * dims[f][0] / tile, uv.getY(j) * dims[f][1] / tile); }
    return this.mesh(g, mat, pos, rot, parent);
  }
  cyl(rt, rb, h, mat, pos = [0, 0, 0], rot = [0, 0, 0], seg = 12, parent) {
    const g = new THREE.CylinderGeometry(rt, rb, h, seg); g.translate(0, h / 2, 0); return this.mesh(g, mat, pos, rot, parent);
  }
  cone(r, h, mat, pos = [0, 0, 0], rot = [0, 0, 0], seg = 12, parent) {
    const g = new THREE.ConeGeometry(r, h, seg); g.translate(0, h / 2, 0); return this.mesh(g, mat, pos, rot, parent);
  }
  sphere(r, mat, pos = [0, 0, 0], scale = [1, 1, 1], seg = 16, parent) {
    const m = this.mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg * 0.6 | 0)), mat, pos, [0, 0, 0], parent); m.scale.set(...scale); return m;
  }
  /** flat ground/water plane at height y; tile = metres per repeat */
  ground(w, d, mat, pos = [0, 0, 0], tile = 4, parent) {
    const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tile, uv.getY(i) * d / tile);
    const m = this.mesh(g, mat, pos, [0, 0, 0], parent); m.castShadow = false; return m;
  }
  /** painted billboard that never gets ink or depth-of-field mask (clouds, far tree lines, smoke) */
  backdrop(tex, w, h, pos, { opacity = 1, fog = true, yaw = 0 } = {}) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity, depthWrite: false, fog }));
    m.position.set(...pos); m.rotation.y = yaw; m.userData.nd = "hide"; m.renderOrder = 1; this.scene.add(m); return m;
  }
  /** called every frame before rendering (water scroll, flags). fn(f, E) */
  animate(fn) { this.animated.push(fn); }

  // ---------------- light ----------------
  setLight(name, mixTo = null, t = 0) {
    let L = LIGHTS[name] ?? name;
    if (mixTo) { const B = LIGHTS[mixTo] ?? mixTo; L = lerpLight(L, B, t); }
    this.light = L;
    this.skyU.top.value.set(L.top); this.skyU.hor.value.set(L.hor); this.skyU.gnd.value.set(L.gnd);
    this.scene.fog.color.set(L.hor); this.scene.fog.near = L.fog[0]; this.scene.fog.far = L.fog[1];
    this.hemi.color.set(L.hemiS); this.hemi.groundColor.set(L.hemiG); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sun); this.sun.intensity = L.sunI;
    this.post.uniforms.sat.value = L.sat; this.post.uniforms.lift.value.set(...L.lift); this.post.uniforms.gain.value.set(...L.gain); this.post.uniforms.vig.value = L.vig;
    this.cardTint = C(L.card);
  }
  /** shadow camera around the action: centre [x,y,z], radius in m */
  shadowAt(at = [0, 0, 0], r = 18) {
    const L = this.light, az = THREE.MathUtils.degToRad(L.az), el = THREE.MathUtils.degToRad(L.el);
    const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    this.sun.target.position.set(...at); this.sun.position.copy(this.sun.target.position).addScaledVector(dir, 80);
    const c = this.sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.near = 1; c.far = 200; c.updateProjectionMatrix();
  }

  // ---------------- cards (2D characters / props / fx) ----------------
  /** text texture with a Bangla font (signs, carved words). Chromium shapes conjuncts correctly. */
  textTex(text, { w = 1024, h = 256, font = "700 150px 'Hind Siliguri'", fill = "#2a1d18", bg = null, stroke = null, sw = 10 } = {}) {
    const k = "txt|" + text + font + fill + bg + stroke + w + h;
    if (this.texCache.has(k)) return this.texCache.get(k);
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const g = cv.getContext("2d");
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
    g.font = font; g.textAlign = "center"; g.textBaseline = "middle";
    if (stroke) { g.lineWidth = sw; g.strokeStyle = stroke; g.lineJoin = "round"; g.strokeText(text, w / 2, h / 2 + 8); }
    g.fillStyle = fill; g.fillText(text, w / 2, h / 2 + 8);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; this.texCache.set(k, t); return t;
  }
  _cardTex(key, draw, cw, ch) {
    let t = this.texCache.get(key);
    if (t) { t.userData.last = this.frameNo; return t; }
    const S = 2, cv = document.createElement("canvas"); cv.width = cw * S; cv.height = ch * S;
    const g = cv.getContext("2d"); g.scale(S, S); draw(new Pen(g), g);
    t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.userData.last = this.frameNo;
    this.texCache.set(key, t);
    if (this.texCache.size > 220) { // evict least recently used card textures
      const old = [...this.texCache.entries()].filter(([k]) => !k.startsWith("txt|")).sort((a, b) => a[1].userData.last - b[1].userData.last).slice(0, 60);
      for (const [k, v] of old) { v.dispose(); this.texCache.delete(k); }
    }
    return t;
  }
  _cardGeo(cw, ch, ax, ay) {
    const k = `${cw}x${ch}@${ax},${ay}`;
    if (!this.geoCache.has(k)) { const g = new THREE.PlaneGeometry(cw * SU, ch * SU); g.translate((cw / 2 - ax) * SU, (ay - ch / 2) * SU, 0); this.geoCache.set(k, g); }
    return this.geoCache.get(k);
  }
  _ndCard(tex) {
    if (!this.ndCardMats.has(tex.uuid)) this.ndCardMats.set(tex.uuid, new THREE.ShaderMaterial({
      uniforms: { map: { value: tex } }, side: THREE.DoubleSide,
      vertexShader: "varying vec2 vUv; varying float vD; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vD = -mv.z; gl_Position = projectionMatrix * mv; }",
      fragmentShader: "uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map, vUv).a < 0.5) discard; gl_FragColor = vec4(0.0,0.0,0.0, vD); }",
    }));
    return this.ndCardMats.get(tex.uuid);
  }
  _blobTexture() {
    const cv = document.createElement("canvas"); cv.width = cv.height = 128; const g = cv.getContext("2d");
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(30,20,40,0.75)"); gr.addColorStop(0.55, "rgba(30,20,40,0.45)"); gr.addColorStop(1, "rgba(30,20,40,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(cv); return t;
  }
  _placeCard(a, cam) {
    const cw = a.cw ?? 600, ch = a.ch ?? 1000, ax = a.ax ?? cw / 2, ay = a.ay ?? (ch === 1000 ? 975 : ch);
    const tex = this._cardTex(a.key, a.draw, cw, ch);
    let m = this.cardPool[this.used++];
    if (!m) {
      m = new THREE.Mesh(this._cardGeo(cw, ch, ax, ay), new THREE.MeshBasicMaterial({ alphaTest: 0.5, side: THREE.DoubleSide }));
      m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: 0.5 });
      this.cardPool.push(m); this.scene.add(m);
    }
    m.geometry = this._cardGeo(cw, ch, ax, ay);
    m.material.map = tex; m.material.color.copy(this.cardTint).multiply(C(a.tint ?? "#ffffff")); m.material.needsUpdate = m.material.userData.t !== tex.uuid; m.material.userData.t = tex.uuid;
    m.customDepthMaterial.map = tex; m.customDepthMaterial.needsUpdate = true;
    m.material.fog = a.fog !== false;
    m.visible = true; m.castShadow = a.shadow !== false && !a.fx; m.receiveShadow = false;
    m.userData.nd = a.fx && a.soft ? "hide" : "card"; m.userData.tex = tex;
    const [x, y, z] = a.pos, s = a.scale ?? 1;
    m.position.set(x, y, z);
    m.scale.set((a.flip ? -1 : 1) * s, s, s);
    if (a.flat) m.rotation.set(-Math.PI / 2, 0, a.rot ?? 0);
    else { const yaw = typeof a.yaw === "number" ? a.yaw : Math.atan2(cam.x - x, cam.z - z); m.rotation.set(0, yaw, a.roll ?? 0); }
    m.renderOrder = a.fx ? 2 : 0;
    if (a.blob !== false && !a.fx && !a.flat) {
      let b = this.blobPool[this.usedBlobs++];
      if (!b) {
        const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2);
        b = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: this.blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
        b.userData.nd = "hide"; b.renderOrder = 1; this.blobPool.push(b); this.scene.add(b);
      }
      const bw = (a.blobW ?? 0.75) * s; b.scale.set(bw, 1, bw * 0.55); b.position.set(x, (a.groundY ?? y) + 0.01, z); b.visible = true;
      b.material.opacity = a.blobA ?? 0.8;
    }
  }

  // ---------------- post ----------------
  _mkPost() {
    this.post = new THREE.ShaderMaterial({
      uniforms: {
        tC: { value: null }, tN: { value: null }, px: { value: new THREE.Vector2(1 / this.W, 1 / this.H) }, inkR: { value: 2.5 }, ink: { value: C("#241726") },
        inkFar: { value: new THREE.Vector2(70, 240) }, inkK: { value: 1 }, sat: { value: 1.1 }, lift: { value: new THREE.Vector3() }, gain: { value: new THREE.Vector3(1, 1, 1) },
        vig: { value: 0.25 }, flash: { value: 0 }, fade: { value: 0 }, flashCol: { value: C("#ffffff") },
      },
      vertexShader: FS_VERT,
      fragmentShader: `uniform sampler2D tC, tN; uniform vec2 px, inkFar; uniform float inkR, inkK, sat, vig, flash, fade; uniform vec3 ink, lift, gain, flashCol; varying vec2 vUv;
        bool isCard(vec4 q){ return q.w < 9000.0 && dot(q.xyz, q.xyz) < 0.003; }
        void main(){
          vec3 c = texture2D(tC, vUv).rgb; vec4 c0 = texture2D(tN, vUv); float e = 0.0;
          if (c0.w < 9000.0 && !isCard(c0)) {
            vec3 n0 = c0.xyz * 2.0 - 1.0;
            for (int i = 0; i < 16; i++) {
              float a = float(i) * 0.785398; vec2 o = vec2(cos(a), sin(a)) * px * inkR * (i < 8 ? 1.0 : 0.5);
              vec4 q = texture2D(tN, vUv + o);
              if (isCard(q)) continue;
              float dd = (q.w - c0.w) / c0.w;
              e = max(e, smoothstep(0.035, 0.07, dd));
              if (q.w < 9000.0) { float nd = dot(n0, q.xyz * 2.0 - 1.0); e = max(e, 0.85 * smoothstep(0.8, 0.55, nd)); }
            }
            e *= 1.0 - smoothstep(inkFar.x, inkFar.y, c0.w);
          }
          c = mix(c, ink * 0.25, e * inkK);
          float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l), c, sat);
          c = c * gain + lift * (1.0 - c);
          vec2 d = vUv - 0.5; c *= 1.0 - vig * smoothstep(0.25, 0.85, length(d * vec2(0.9, 1.2)));
          c = mix(c, flashCol, flash); c = mix(c, vec3(0.0), fade);
          gl_FragColor = vec4(c, 1.0);
        }`,
    });
    this.dof = new THREE.ShaderMaterial({
      uniforms: { tP: { value: null }, tN: { value: null }, px: { value: new THREE.Vector2(1 / this.W, 1 / this.H) }, focus: { value: 5 }, range: { value: 4 }, maxR: { value: 0 } },
      vertexShader: FS_VERT,
      fragmentShader: `uniform sampler2D tP, tN; uniform vec2 px; uniform float focus, range, maxR; varying vec2 vUv;
        float coc(float d){ return maxR * clamp(abs(d - focus) / range, 0.0, 1.0); }
        void main(){
          vec3 c0 = texture2D(tP, vUv).rgb;
          if (maxR < 0.5) { gl_FragColor = vec4(c0, 1.0);
            #include <colorspace_fragment>
            return; }
          float d0 = min(texture2D(tN, vUv).w, 9000.0), k0 = coc(d0);
          vec3 acc = c0; float w = 1.0;
          for (int i = 1; i < 48; i++) {
            float fi = float(i), r = sqrt(fi / 48.0) * maxR, a = fi * 2.39996;
            vec2 uv = vUv + vec2(cos(a), sin(a)) * r * px;
            float ds = min(texture2D(tN, uv).w, 9000.0), ks = coc(ds);
            float k = ds > d0 ? min(ks, k0) : ks;            // a farther sample may not blur onto a sharper nearer pixel
            float wi = smoothstep(r - 1.5, r + 0.5, k);
            acc += texture2D(tP, uv).rgb * wi; w += wi;
          }
          gl_FragColor = vec4(acc / w, 1.0);
          #include <colorspace_fragment>
        }`,
    });
  }

  // ---------------- frame ----------------
  /** st = { cam:{pos,look,fov,roll}, light, lightTo, lightT, actors:[], dof:{focus,range,max}|null, flash, fade, shadow:{at,r}, ink } */
  render(st, f = 0) {
    this.frameNo = f;
    if (st.light) this.setLight(st.light, st.lightTo, st.lightT ?? 0);
    const cam = this.camera, c = st.cam;
    cam.fov = c.fov ?? 40; cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look);
    if (c.roll) cam.rotateZ(THREE.MathUtils.degToRad(c.roll));
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    this.sky.position.copy(cam.position);
    for (const fn of this.animated) fn(f, this);
    this.shadowAt(st.shadow?.at ?? c.look, st.shadow?.r ?? 18);
    // cards
    for (let i = 0; i < this.used; i++) this.cardPool[i].visible = false;
    for (let i = 0; i < this.usedBlobs; i++) this.blobPool[i].visible = false;
    this.used = 0; this.usedBlobs = 0;
    for (const a of st.actors ?? []) this._placeCard(a, cam.position);
    for (let i = this.used; i < this.cardPool.length; i++) this.cardPool[i].visible = false;
    for (let i = this.usedBlobs; i < this.blobPool.length; i++) this.blobPool[i].visible = false;
    const r = this.renderer;
    // 1 colour
    r.shadowMap.needsUpdate = true;
    r.setRenderTarget(this.rtC); r.setClearColor(0x000000, 1); r.clear(); r.render(this.scene, cam);
    // 2 normal + depth
    const swapped = [], fog = this.scene.fog; this.scene.fog = null;
    this.scene.traverse((o) => {
      if (!o.isMesh && !o.isPoints && !o.isLine) return;
      const k = o.userData.nd ?? "world";
      if (k === "hide") { if (o.visible) { swapped.push([o, o.material, true]); o.visible = false; } return; }
      swapped.push([o, o.material, false]);
      o.material = k === "card" ? this._ndCard(o.userData.tex) : this.ndWorld;
    });
    r.setRenderTarget(this.rtN); r.setClearColor(0x000000, 1); r.setClearAlpha(1e4); r.clear(); r.render(this.scene, cam);
    for (const [o, m, hid] of swapped) { if (hid) o.visible = true; else o.material = m; }
    this.scene.fog = fog; r.setClearAlpha(1);
    // 3 ink + grade
    const P = this.post.uniforms; P.tC.value = this.rtC.texture; P.tN.value = this.rtN.texture;
    P.flash.value = st.flash ?? 0; P.fade.value = st.fade ?? 0; P.inkK.value = st.ink ?? 1; P.inkR.value = (st.inkR ?? 3.4) * this.H / 1920;
    this.fsQuad.material = this.post; r.setRenderTarget(this.rtP); r.render(this.fsScene, this.fsCam);
    // 4 lens blur -> screen
    const D = this.dof.uniforms; D.tP.value = this.rtP.texture; D.tN.value = this.rtN.texture;
    const dof = st.dof; D.maxR.value = dof ? (dof.max ?? 10) * this.H / 1920 : 0; if (dof) { D.focus.value = dof.focus; D.range.value = dof.range ?? Math.max(1.5, dof.focus * 0.9); }
    this.fsQuad.material = this.dof; r.setRenderTarget(null); r.render(this.fsScene, this.fsCam);
  }
}

const lerpC = (a, b, t) => "#" + C(a).lerp(C(b), t).getHexString();
const lerpA = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const lerpLight = (A, B, t) => {
  const o = {};
  for (const k of Object.keys(A)) {
    const a = A[k], b = B[k];
    o[k] = typeof a === "string" ? lerpC(a, b, t) : Array.isArray(a) ? lerpA(a, b, t) : a + (b - a) * t;
  }
  return o;
};
