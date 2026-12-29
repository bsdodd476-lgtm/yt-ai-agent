// Ko'k Gumbaz Siri — core: renderer, toon materials with rim light, ink outlines, helpers.
import * as THREE from 'three';
export { THREE };
export const W = 1080, H = 1920, FPS = 24;

export const out = document.getElementById('out');
export const ctx2d = out.getContext('2d');
export const glCanvas = document.createElement('canvas');
glCanvas.width = W; glCanvas.height = H;
export const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(35, W / H, 0.05, 400);

// ── math ──
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const ease = (k) => (k = clamp(k), k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export const easeOut = (k) => 1 - Math.pow(1 - clamp(k), 3);
export const easeOutBack = (k) => { k = clamp(k); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const noise1 = (t) => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; };

// ── textures ──
export function canvasTex(w, h, draw, { repeat, srgb = true, nearest = false } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  t.anisotropy = 4;
  if (nearest) t.magFilter = THREE.NearestFilter;
  t.userData.canvas = c; t.userData.g = g;
  return t;
}

// ── toon ramp + global rim light ──
const ramp = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255, 196, 196, 196, 255, 255, 255, 255, 255]), 3, 1);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
export const RIM = { color: { value: new THREE.Color(0xffb27a) }, power: { value: 1.0 } };

export function toon(color, { map = null, emissive = 0x000000, rim = 1, side = THREE.FrontSide, transparent = false, opacity = 1 } = {}) {
  const m = new THREE.MeshToonMaterial({ color, map, gradientMap: ramp, emissive, side, transparent, opacity });
  m.userData.rim = rim;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uRimColor = RIM.color; sh.uniforms.uRimPower = RIM.power;
    sh.uniforms.uRimAmt = { value: rim };
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uRimColor; uniform float uRimPower; uniform float uRimAmt;')
      .replace('#include <opaque_fragment>', `
        { vec3 nV = normalize(normal); float fr = 1.0 - clamp(dot(nV, normalize(vViewPosition)), 0.0, 1.0);
          float rimS = smoothstep(0.62, 0.70, fr) * uRimAmt * uRimPower;
          outgoingLight += uRimColor * rimS * 0.55; }
        #include <opaque_fragment>`);
  };
  return m;
}
export function basic(color, o = {}) { return new THREE.MeshBasicMaterial({ color, ...o }); }

// ── ink outline (inverted hull) ──
const outlineMats = new Map();
export function outlineMat(thick, color = 0x2a1712) {
  const key = thick.toFixed(4) + ':' + color;
  if (outlineMats.has(key)) return outlineMats.get(key);
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uThick = { value: thick };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uThick;')
      .replace('#include <begin_vertex>', 'vec3 transformed = vec3(position) + normalize(normal) * uThick;');
  };
  m.customProgramCacheKey = () => 'ol' + key;
  outlineMats.set(key, m); return m;
}
export function ink(mesh, worldThick = 0.008, color) {
  const s = (Math.abs(mesh.scale.x) + Math.abs(mesh.scale.y) + Math.abs(mesh.scale.z)) / 3 || 1;
  const o = new THREE.Mesh(mesh.geometry, outlineMat(worldThick / s, color));
  o.castShadow = false; o.receiveShadow = false; o.userData.isOutline = true;
  mesh.add(o); return o;
}

// ── mesh helpers ──
export const SG = new THREE.SphereGeometry(1, 48, 32);
export const SG_LO = new THREE.SphereGeometry(1, 24, 16);
const capCache = new Map();
export function capsuleGeo(r, len) {
  const k = r.toFixed(3) + ':' + len.toFixed(3);
  if (!capCache.has(k)) { const g = new THREE.CapsuleGeometry(r, len, 8, 20); g.translate(0, -len / 2, 0); capCache.set(k, g); }
  return capCache.get(k);
}
export function mesh(geo, mat, parent, pos = [0, 0, 0], { scale, rot, cast = true, recv = true } = {}) {
  const m = new THREE.Mesh(geo, mat); m.position.set(...pos);
  if (scale) m.scale.set(...(Array.isArray(scale) ? scale : [scale, scale, scale]));
  if (rot) m.rotation.set(...rot);
  m.castShadow = cast; m.receiveShadow = recv; parent.add(m); return m;
}
export const sphere = (r, mat, parent, pos, s = [1, 1, 1], o = {}) => mesh(SG, mat, parent, pos, { scale: [r * s[0], r * s[1], r * s[2]], ...o });
export const group = (parent, pos = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...pos); parent.add(g); return g; };

// ── glow sprites ──
export const glowTex = canvasTex(256, 256, (g, w) => {
  const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.2, 'rgba(255,255,255,0.55)');
  gr.addColorStop(0.5, 'rgba(255,255,255,0.14)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, w);
});
export const sparkTex = canvasTex(128, 128, (g, w) => {
  g.translate(w / 2, w / 2); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 20);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 20, 0, 7); g.fill();
  g.fillStyle = '#fff';
  for (const a of [0, Math.PI / 2]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-60, 0); g.quadraticCurveTo(0, -5, 60, 0); g.quadraticCurveTo(0, 5, -60, 0); g.fill(); g.restore(); }
});
export function glow(color, size, parent, pos = [0, 0, 0], opacity = 1, tex = glowTex) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.set(size, size, 1); s.position.set(...pos); parent.add(s); return s;
}

// ── lights (shared rig, configured per set) ──
export const ambient = new THREE.AmbientLight(0xffffff, 0.9); scene.add(ambient);
export const hemi = new THREE.HemisphereLight(0xbfd8ff, 0x8a5a3a, 0.5); scene.add(hemi);
export const key = new THREE.DirectionalLight(0xffd6a8, 2.2);
key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02;
scene.add(key); scene.add(key.target);
export function setShadowBox(cx, cz, half, y = 0) {
  const c = key.shadow.camera; c.left = -half; c.right = half; c.top = half; c.bottom = -half; c.near = 0.5; c.far = 80;
  c.updateProjectionMatrix(); key.target.position.set(cx, y, cz);
}
