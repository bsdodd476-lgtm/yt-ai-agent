// Sobir bobo — set: old-town street, the teahouse, demon rubble, guard wall, sky with three eyes, FX.
import { THREE, scene, plastic, basic, block, mesh, group, canvasTex, glow, glowTex, flameTex, mulberry32, clamp, lerp, sstep, hash, hemi, key, rim, setShadowBox, bloom, renderer } from './core.js';

// ───────────── sky ─────────────
const skyU = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0.6, 0.08, -1).normalize() }, sunCol: { value: new THREE.Color() }, stars: { value: 0 }, time: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 24), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
  vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform vec3 top, mid, bot, sunCol, sunDir; uniform float stars, time; varying vec3 vD;
    float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164)))*43758.5453); }
    void main(){ float y = vD.y; vec3 c = y > 0.1 ? mix(mid, top, smoothstep(0.1, 0.6, y)) : mix(bot, mid, smoothstep(-0.05, 0.1, y));
      float s = max(dot(vD, sunDir), 0.0); c += sunCol * (pow(s, 10.0) * 0.5 + pow(s, 300.0) * 1.5);
      if (stars > 0.0) { vec3 q = floor(vD * 300.0); float r = h(q); c += vec3(1.0) * step(0.997, r) * stars * smoothstep(0.1, 0.4, y); }
      gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
    }`,
}));
sky.renderOrder = -10; scene.add(sky);

// clouds (sprites, tinted per look)
function cloudTex(seed) {
  return canvasTex(512, 256, (g, w, h) => {
    const r = mulberry32(seed); const puffs = [];
    for (let i = 0; i < 10; i++) puffs.push([50 + r() * 410, 150 - r() * 60 - Math.sin(i / 9 * Math.PI) * 50, 36 + r() * 52]);
    g.fillStyle = 'rgba(255,255,255,0.55)'; for (const [x, y, s] of puffs) { g.beginPath(); g.arc(x, y + 12, s, 0, 7); g.fill(); }
    g.fillStyle = '#ffffff'; for (const [x, y, s] of puffs) { g.beginPath(); g.arc(x - 6, y - 4, s * 0.85, 0, 7); g.fill(); }
    g.globalCompositeOperation = 'destination-out'; const gr = g.createLinearGradient(0, 170, 0, 230); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = gr; g.fillRect(0, 170, w, 86);
  });
}
const clouds = []; { const r = mulberry32(11);
  for (let i = 0; i < 18; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex(i + 2), transparent: true, depthWrite: false, fog: false, toneMapped: false }));
    const a = -Math.PI / 2 + (r() - 0.5) * 2.4, d = 220 + r() * 80;
    s.position.set(Math.cos(a) * d, 25 + r() * 90, Math.sin(a) * d); const sc = 60 + r() * 70; s.scale.set(sc, sc / 2, 1);
    s.userData.base = s.position.clone(); s.userData.sp = 0.5 + r(); scene.add(s); clouds.push(s);
  } }
const sun = glow(0xffd9a0, 40, scene, [0, 0, 0], 1); const sunHalo = glow(0xff9a60, 140, scene, [0, 0, 0], 0.5);
const moon = glow(0xeef2ff, 18, scene, [-60, 120, -300], 0);

// ───────────── the three eyes ─────────────
export const EYES = group(scene, [0, 140, -230]);
function eyeCanvas(g, open, squint) {
  const w = 512, h = 256; g.clearRect(0, 0, w, h); if (open <= 0.01) return;
  g.save(); g.translate(w / 2, h / 2);
  const ew = 220, eh = 90 * open;
  if (squint > 0.5) { // laughing crescent
    g.strokeStyle = '#ffb090'; g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); g.ellipse(0, 40, ew * 0.95, 70 * (1.4 - squint * 0.4), 0, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
    g.strokeStyle = '#ff2a10'; g.lineWidth = 18; g.stroke(); g.restore(); return;
  }
  const sq = 1 - squint * 0.9;
  g.beginPath(); g.moveTo(-ew, 0); g.quadraticCurveTo(0, -eh * 2 * sq, ew, 0); g.quadraticCurveTo(0, eh * 2 * sq, -ew, 0); g.closePath();
  const gr = g.createRadialGradient(0, 0, 4, 0, 0, ew); gr.addColorStop(0, '#fff2c8'); gr.addColorStop(0.25, '#ff6a2a'); gr.addColorStop(0.7, '#d01008'); gr.addColorStop(1, '#600000');
  g.fillStyle = gr; g.fill(); g.clip();
  g.fillStyle = '#140000'; g.beginPath(); g.ellipse(0, 0, 16, 92, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.ellipse(-50, -24 * sq, 22, 10, -0.3, 0, 7); g.fill();
  g.restore();
}
const eyeList = [[-27, 0], [27, 0], [0, 24]].map(([x, y], i) => {
  const tex = canvasTex(512, 256, () => {});
  const m = mesh(new THREE.PlaneGeometry(40, 20), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, toneMapped: false, color: new THREE.Color(2.2, 2.2, 2.2) }), EYES, [x, y, 0], { cast: false, recv: false });
  const halo = glow(0xff2010, 70, EYES, [x, y, -1], 0);
  return { m, tex, halo, key: '' };
});
export function setEyes(open, squint = 0, t = 0) {
  EYES.visible = open > 0.01;
  eyeList.forEach((e, i) => {
    const o = clamp(open * 1.3 - i * 0.15), k = o.toFixed(2) + ':' + squint.toFixed(2);
    if (k !== e.key) { e.key = k; eyeCanvas(e.tex.userData.g, o, squint); e.tex.needsUpdate = true; }
    e.halo.material.opacity = 0.75 * o * (0.85 + 0.15 * Math.sin(t * 5 + i));
  });
}

// ───────────── ground: wet cobblestones ─────────────
export const STREET = group(scene);
{
  const r = mulberry32(3), n = 34 * 26, geo = new THREE.BoxGeometry(0.46, 0.14, 0.46);
  const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.18, metalness: 0.1 }), n);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(); let i = 0;
  for (let gx = 0; gx < 34; gx++) for (let gz = 0; gz < 26; gz++) {
    const x = -8.5 + gx * 0.5 + (gz % 2) * 0.25, z = -4 + gz * 0.5;
    q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.05, (r() - 0.5) * 0.2, (r() - 0.5) * 0.05));
    m4.compose(new THREE.Vector3(x, -0.06 + r() * 0.03, z), q, new THREE.Vector3(0.9 + r() * 0.15, 1, 0.9 + r() * 0.15));
    im.setMatrixAt(i, m4); col.setHSL(0.62, 0.08 + r() * 0.06, 0.26 + r() * 0.12); im.setColorAt(i, col); i++;
  }
  im.receiveShadow = true; STREET.add(im);
  mesh(new THREE.PlaneGeometry(200, 200), plastic(0x23252e, { rough: 0.5 }), STREET, [0, -0.07, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
}

// ───────────── houses ─────────────
const plasterTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#c9a57c'; g.fillRect(0, 0, w, h); const r = mulberry32(5); for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(90,60,40,${r() * 0.12})`; g.fillRect(r() * w, r() * h, 6 + r() * 26, 4 + r() * 10); } }, { repeat: [2, 2] });
const winMats = [];
function house(parent, x, z, w, h, d, ry = 0, seed = 1) {
  const G = group(parent, [x, 0, z]); G.rotation.y = ry; const r = mulberry32(seed);
  const tint = new THREE.Color().setHSL(0.07 + r() * 0.03, 0.35, 0.5 + r() * 0.12);
  block(w, h, d, plastic(tint, { map: plasterTex, rough: 0.8 }), G, [0, h / 2, 0], { r: 0.06 });
  block(w + 0.3, 0.2, d + 0.3, plastic(0x5a3a26, { rough: 0.6 }), G, [0, h + 0.1, 0], { r: 0.05 });
  for (let k = 0; k < 6; k++) block(0.12, 0.12, d + 0.5, plastic(0x4a2e1e), G, [-w / 2 + 0.2 + k * (w - 0.4) / 5, h - 0.15, 0.05], { r: 0.02 });
  const cols = Math.max(1, Math.floor(w / 1.1)), rows = Math.max(1, Math.floor(h / 1.4));
  for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) {
    if (r() < 0.25) continue;
    const wx = -w / 2 + (a + 0.5) * w / cols, wy = 0.9 + b * 1.4;
    const wm = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.05, 0.4), toneMapped: false }); winMats.push(wm);
    block(0.5, 0.62, 0.06, wm, G, [wx, wy, d / 2 + 0.01], { r: 0.02, cast: false });
    block(0.62, 0.08, 0.1, plastic(0x4a2e1e), G, [wx, wy - 0.35, d / 2 + 0.04], { r: 0.02 });
    block(0.06, 0.62, 0.08, plastic(0x4a2e1e), G, [wx, wy, d / 2 + 0.05], { r: 0.01 });
  }
  return G;
}
{ const r = mulberry32(21); let x = -9;
  while (x < 10) { const w = 1.8 + r() * 1.6, h = 2.6 + r() * 2.4; if (Math.abs(x + w / 2) > 2.2) house(STREET, x + w / 2, -4.6 - r() * 0.6, w, h, 2, 0, 30 + Math.floor(x * 7)); x += w + 0.15; }
  for (let i = 0; i < 9; i++) { const w = 2 + r() * 2, h = 3 + r() * 4; house(STREET, -14 + i * 3.6, -10 - r() * 3, w, h, 2.5, 0, 90 + i); }
  for (let i = 0; i < 7; i++) { const w = 2 + r() * 1.4; house(STREET, -9 + i * 3, 13 + r() * 0.8, w, 2.8 + r() * 2.6, 2.2, Math.PI, 170 + i); }
  for (let i = 0; i < 4; i++) { house(STREET, -8.6, -1 + i * 2.6, 2.2, 3 + r() * 2, 2.2, Math.PI / 2, 140 + i); house(STREET, 8.8, -1 + i * 2.6, 2.2, 3 + r() * 2, 2.2, -Math.PI / 2, 150 + i); }
}
// distant domes + minaret silhouettes
{ const far = plastic(0x2a2f4a, { rough: 0.9 }), dm = plastic(0x1e6a8a, { rough: 0.5 });
  for (const [x, z, s] of [[-18, -40, 3], [14, -46, 4], [3, -60, 5]]) { block(s * 1.6, s * 1.3, s * 1.6, far, STREET, [x, s * 0.65, z]); mesh(new THREE.SphereGeometry(s * 0.75, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), dm, STREET, [x, s * 1.3, z]); }
  for (const [x, z] of [[-8, -52], [22, -58]]) { mesh(new THREE.CylinderGeometry(0.7, 1, 16, 12), far, STREET, [x, 8, z]); block(2, 1, 2, far, STREET, [x, 16.5, z]); }
}

// ───────────── the teahouse (choyxona) ─────────────
export const SHOP = group(scene);
{
  const wood = plastic(0x7a4a26, { rough: 0.5 }), dark = plastic(0x4a2a16, { rough: 0.5 });
  // back wall + roof + awning
  block(6, 3.2, 0.3, plastic(0xc9a57c, { map: plasterTex, rough: 0.8 }), SHOP, [0.6, 1.6, -2.6], { r: 0.05 });
  block(6.6, 0.25, 3.2, dark, SHOP, [0.6, 3.3, -1.2], { r: 0.05 });
  const awn = canvasTex(256, 64, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#f2e6c8' : '#b81f2e'; g.fillRect(i * 16, 0, 16, h); } g.fillStyle = '#e8b43a'; g.fillRect(0, h - 8, w, 8); });
  block(6.6, 0.08, 1.2, plastic(0xffffff, { map: awn, rough: 0.6 }), SHOP, [0.6, 3.0, 0.55], { r: 0.03, rot: [0.28, 0, 0] });
  for (const x of [-2.2, 3.4]) { block(0.24, 3.2, 0.24, wood, SHOP, [x, 1.6, 0.25], { r: 0.04 }); for (let k = 0; k < 4; k++) block(0.32, 0.08, 0.32, plastic(0xe8b43a, { metal: 0.5, rough: 0.3 }), SHOP, [x, 0.5 + k * 0.8, 0.25], { r: 0.02 }); }
  // sign
  const sign = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#2a1a10'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8b43a'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#ffd56a'; g.font = '800 72px "Baloo 2"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CHOYXONA', w / 2, h / 2 + 6); });
  SHOP.userData.signTex = sign;
  block(2.4, 0.6, 0.08, [dark, dark, dark, dark, plastic(0xffffff, { map: sign, rough: 0.5, emissive: 0xffffff, emissiveMap: sign, ei: 0.25 }), dark], SHOP, [0.6, 2.55, -2.42], { r: 0.02 });
  // doorway + windows glowing
  block(1.0, 2.0, 0.06, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 0.55, 0.2), toneMapped: false }), SHOP, [-1.0, 1.0, -2.44], { r: 0.02, cast: false });
  for (const x of [1.4, 2.6]) { const wm = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.7, 0.3), toneMapped: false }); winMats.push(wm); block(0.8, 0.9, 0.06, wm, SHOP, [x, 1.5, -2.44], { r: 0.02, cast: false }); }
  // tapchan (platform) with suzani carpet, cushions, low table
  const suz = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#9a1a26'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8b43a'; g.lineWidth = 14; g.strokeRect(20, 20, w - 40, h - 40);
    for (const [x, y, r] of [[w / 2, h / 2, 120], [130, 130, 60], [w - 130, 130, 60], [130, h - 130, 60], [w - 130, h - 130, 60]]) {
      g.fillStyle = '#e04050'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#f2e6c8'; g.beginPath(); g.arc(x, y, r * 0.6, 0, 7); g.fill(); g.fillStyle = '#1f4fb4'; g.beginPath(); g.arc(x, y, r * 0.3, 0, 7); g.fill();
    }
  });
  const T = group(SHOP, [1.9, 0, -0.9]); SHOP.userData.tapchan = T;
  block(2.6, 0.5, 1.9, wood, T, [0, 0.25, 0], { r: 0.05 });
  for (const [x, z] of [[-1.2, -0.85], [1.2, -0.85], [-1.2, 0.85], [1.2, 0.85]]) block(0.16, 0.5, 0.16, dark, T, [x, 0.25, z], { r: 0.03 });
  block(2.5, 0.06, 1.8, plastic(0xffffff, { map: suz, rough: 0.8 }), T, [0, 0.53, 0], { r: 0.02 });
  block(2.4, 0.5, 0.25, plastic(0x23307a, { rough: 0.7 }), T, [0, 0.8, -0.82], { r: 0.1 });
  block(0.9, 0.22, 0.7, dark, T, [0.2, 0.67, 0.1], { r: 0.04 });
  // samovar-ish brass urn on the table corner
  const brass = plastic(0xd9a24a, { metal: 0.85, rough: 0.25 });
  mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.5, 24), brass, T, [-0.9, 0.81, -0.4]); mesh(new THREE.SphereGeometry(0.1, 16, 10), brass, T, [-0.9, 1.1, -0.4]);
  // hanging lanterns
  SHOP.userData.lamps = [];
  for (const x of [-1.2, 2.6]) { const L = group(SHOP, [x, 2.5, 0.4]); block(0.02, 0.4, 0.02, dark, L, [0, 0.2, 0]); block(0.26, 0.34, 0.26, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.9, 0.35), toneMapped: false }), L, [0, -0.15, 0], { r: 0.05, cast: false }); const pl = new THREE.PointLight(0xffa850, 3, 6, 1.6); pl.position.set(0, -0.2, 0); L.add(pl); SHOP.userData.lamps.push(pl); glow(0xffa040, 1.2, L, [0, -0.15, 0], 0.6); }
}

// ───────────── demon rubble (from part 1) ─────────────
export const RUBBLE = group(scene);
{
  const lava = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const r = mulberry32(8); g.strokeStyle = '#fff'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 50; y += (r() - 0.5) * 50; g.lineTo(x, y); } g.stroke(); } });
  const m = plastic(0x2a2430, { rough: 0.5, emissive: 0xff5010, emissiveMap: lava, ei: 0.7 });
  const r = mulberry32(17);
  for (let i = 0; i < 16; i++) {
    const a = r() * Math.PI * 2, d = 0.9 + r() * 3.2, s = 0.25 + r() * 0.55;
    block(s * (1 + r() * 0.6), s, s * (1 + r() * 0.4), m, RUBBLE, [Math.cos(a) * d - 0.8, s / 2 - 0.02, Math.sin(a) * d * 0.6 + 1.0], { r: 0.04, rot: [r() * 0.4, r() * 3, r() * 0.4] });
  }
  // the demon's broken horn
  const horn = mesh(new THREE.ConeGeometry(0.22, 1.3, 7), plastic(0x3a2a3a, { rough: 0.4 }), RUBBLE, [-2.4, 0.25, 0.6], { rot: [0, 0, 1.35] });
  // small pebbles Bobo sweeps
  RUBBLE.userData.pebbles = [];
  for (let i = 0; i < 14; i++) { const p = block(0.09 + r() * 0.06, 0.06, 0.09 + r() * 0.06, m, RUBBLE, [0, 0.03, 0], { r: 0.02 }); p.userData.base = [0.35 + r() * 0.6, 0.6 + r() * 0.5]; RUBBLE.userData.pebbles.push(p); }
}

// ───────────── guard wall ─────────────
export const WALL = group(scene, [-5.2, 0, 3.2]);
{
  const r = mulberry32(31), mats = [0x7a6a5e, 0x6a5a50, 0x857565].map((c) => plastic(c, { rough: 0.7 }));
  for (let row = 0; row < 3; row++) for (let k = 0; k < 6; k++) block(0.62, 0.4, 0.5, mats[Math.floor(r() * 3)], WALL, [-1.6 + k * 0.64 + (row % 2) * 0.32, 0.2 + row * 0.42, 0], { r: 0.05 });
}

// ───────────── FX: dust/embers, flying stones, aura flames, tea ring, shockwave ─────────────
export const FX = group(scene);
const NP = 500, pgeo = new THREE.BufferGeometry(), seeds = new Float32Array(NP * 4);
{ const r = mulberry32(77); for (let i = 0; i < NP * 4; i++) seeds[i] = r(); }
pgeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NP * 3), 3));
pgeo.setAttribute('seed', new THREE.BufferAttribute(seeds, 4));
const pU = { time: { value: 0 }, center: { value: new THREE.Vector3() }, colA: { value: new THREE.Color(0x7fe8ff) }, colB: { value: new THREE.Color(0xffd040) }, amt: { value: 1 }, size: { value: 26 } };
const points = new THREE.Points(pgeo, new THREE.ShaderMaterial({
  uniforms: pU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
  vertexShader: `attribute vec4 seed; uniform float time, amt, size; uniform vec3 center; varying vec3 vC; varying float vA; uniform vec3 colA, colB;
    void main(){ vec3 p = center + vec3((seed.x-0.5)*10.0, mod(seed.y*6.0 + time*(0.2+seed.z*0.4), 6.0) - 0.5, (seed.w-0.5)*8.0);
      p.x += sin(time*0.7 + seed.y*20.0)*0.3; vec4 mv = modelViewMatrix * vec4(p,1.0); gl_Position = projectionMatrix * mv;
      float tw = 0.5 + 0.5*sin(time*4.0 + seed.x*40.0); gl_PointSize = size * (0.4 + seed.z) * tw / -mv.z * 6.0;
      vC = mix(colA, colB, step(0.5, seed.w)); vA = amt * step(seed.z, amt + 0.001); }`,
  fragmentShader: `varying vec3 vC; varying float vA; void main(){ vec2 d = gl_PointCoord - 0.5; float a = smoothstep(0.5, 0.0, length(d)); gl_FragColor = vec4(vC * 2.0, a * vA); }`,
}));
points.frustumCulled = false; FX.add(points);
export function setDust(center, amt, t, colA = 0x7fe8ff, colB = 0xffd040) { pU.center.value.copy(center); pU.amt.value = amt; pU.time.value = t; pU.colA.value.set(colA); pU.colB.value.set(colB); points.visible = amt > 0; }

// flying stones
const NS = 60, stoneIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), plastic(0x4a4458, { rough: 0.5 }), NS);
stoneIM.castShadow = true; FX.add(stoneIM); const sR = mulberry32(55), sS = Array.from({ length: NS }, () => [sR(), sR(), sR(), sR(), sR()]);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
export function setStones(mode, center, t, k = 1) {
  stoneIM.visible = mode !== 'off'; if (!stoneIM.visible) return;
  for (let i = 0; i < NS; i++) {
    const [a, b, c, d, e] = sS[i]; let x, y, z, s = 0.08 + c * 0.22;
    if (mode === 'orbit') { const ang = a * 6.28 + t * (0.3 + b * 0.5), rad = 1.4 + d * 2.6; x = center.x + Math.cos(ang) * rad; z = center.z + Math.sin(ang) * rad * 0.7 - 0.5; y = (0.3 + ((b * 4 + t * (0.25 + e * 0.3)) % 4)) * k; s *= k; }
    else if (mode === 'burst') { const ang = a * 6.28, sp = 2 + d * 5, tt = k; x = center.x + Math.cos(ang) * sp * tt; z = center.z + Math.sin(ang) * sp * tt * 0.7; y = Math.max(0.05, center.y + (2 + b * 5) * tt - 6 * tt * tt); }
    else { const ang = a * 6.28; x = center.x + Math.cos(ang) * (1 + d * 5); z = center.z + Math.sin(ang) * (1 + d * 3); y = 6 + b * 10 - t * (8 + e * 6); if (y < 0) { y = -5; } }
    _e.set(t * (1 + a * 3), t * (0.5 + b * 2), e * 3); _q.setFromEuler(_e);
    _m.compose(new THREE.Vector3(x, y, z), _q, new THREE.Vector3(s, s, s)); stoneIM.setMatrixAt(i, _m);
  }
  stoneIM.instanceMatrix.needsUpdate = true;
}
// aura flames
const flames = []; for (let i = 0; i < 34; i++) flames.push(glow(0xffc23a, 0.6, FX, [0, 0, 0], 0, flameTex));
export function setAura(center, amt, t, col = 0xffc23a, height = 2.2) {
  flames.forEach((f, i) => {
    f.visible = amt > 0; if (!amt) return;
    const ph = (t * (0.9 + hash(i) * 0.8) + hash(i + 3)) % 1, ang = hash(i + 7) * 6.28 + t * 0.4;
    const rad = 0.55 + hash(i + 11) * 0.35;
    f.position.set(center.x + Math.cos(ang) * rad, center.y + 0.2 + ph * height, center.z - Math.abs(Math.sin(ang)) * rad * 0.6 - 0.2);
    const sc = (0.5 + hash(i + 5) * 0.7) * (1 - ph * 0.5) * amt; f.scale.set(sc * 0.55, sc, 1);
    f.material.color.set(col); f.material.opacity = amt * Math.sin(ph * Math.PI) * 0.4;
  });
}
// tea ring + ground shockwave
export const RING = mesh(new THREE.TorusGeometry(1, 0.06, 12, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.0, 2.0, 0.6), transparent: true, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending }), FX, [0, 1.1, 0], { rot: [Math.PI / 2, 0, 0], cast: false, recv: false });
export const SHOCK = mesh(new THREE.RingGeometry(0.85, 1, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.6, 0.5), transparent: true, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), FX, [0, 0.05, 0], { rot: [-Math.PI / 2, 0, 0], cast: false, recv: false });
export const BEAM = []; for (let i = 0; i < 3; i++) BEAM.push(glow(0xff3010, 1, FX, [0, 0, 0], 0));
export const goldLight = new THREE.PointLight(0xffc23a, 0, 7, 1.5); scene.add(goldLight);

// ───────────── looks ─────────────
const LOOKS = {
  dawn: { top: 0x3a5aa8, mid: 0xf0a3a0, bot: 0xffd2a0, sun: 0xffc890, sunOn: 1, stars: 0, hemiSky: 0xbcd4ff, hemiGround: 0x6a4a3a, hemiI: 0.75, key: 0xffcf9a, keyI: 2.6, keyPos: [9, 5, 6], rim: 0x8ad8ff, rimI: 1.2, fog: 0xd8a8a0, fogD: 0.012, win: 0.25, exp: 1.05, cloud: 0xfff0e8, cloudO: 0.95, lamps: 0.6, env: 0.6 },
  dark: { top: 0x050208, mid: 0x5a0a0a, bot: 0x8a1a0a, sun: 0x000000, sunOn: 0, stars: 0.4, hemiSky: 0x6a4a8a, hemiGround: 0x2a1a20, hemiI: 0.7, key: 0xff5a3a, keyI: 1.3, keyPos: [-4, 8, -10], rim: 0x8fe0ff, rimI: 3.2, fog: 0x3a0a0e, fogD: 0.03, win: 1, exp: 1.1, cloud: 0x6a1a1a, cloudO: 0.9, lamps: 1, env: 0.22 },
};
scene.fog = new THREE.FogExp2(0x000000, 0.01);
const _c = new THREE.Color();
export function applyLook(k, t = 0) { // k: 0 dawn → 1 dark
  const A = LOOKS.dawn, B = LOOKS.dark, mix = (a, b) => _c.set(a).lerp(new THREE.Color(b), k).clone();
  skyU.top.value.copy(mix(A.top, B.top)); skyU.mid.value.copy(mix(A.mid, B.mid)); skyU.bot.value.copy(mix(A.bot, B.bot));
  skyU.sunCol.value.copy(mix(A.sun, B.sun)); skyU.stars.value = lerp(A.stars, B.stars, k); skyU.time.value = t;
  hemi.color.copy(mix(A.hemiSky, B.hemiSky)); hemi.groundColor.copy(mix(A.hemiGround, B.hemiGround)); hemi.intensity = lerp(A.hemiI, B.hemiI, k);
  key.color.copy(mix(A.key, B.key)); key.intensity = lerp(A.keyI, B.keyI, k);
  key.position.set(...A.keyPos.map((v, i) => lerp(v, B.keyPos[i], k))).add(key.target.position);
  rim.color.copy(mix(A.rim, B.rim)); rim.intensity = lerp(A.rimI, B.rimI, k); rim.position.set(-6, 4, -8).add(rim.target.position);
  scene.fog.color.copy(mix(A.fog, B.fog)); scene.fog.density = lerp(A.fogD, B.fogD, k);
  winMats.forEach((m, i) => { const w = lerp(A.win, B.win, k) * (0.85 + 0.15 * hash(i)); m.color.setRGB(1.0 * w + 0.2 * (1 - w), 0.72 * w + 0.2 * (1 - w), 0.25 * w + 0.2 * (1 - w)); });
  renderer.toneMappingExposure = lerp(A.exp, B.exp, k);
  scene.environmentIntensity = lerp(A.env, B.env, k);
  SHOP.userData.lamps.forEach((l) => (l.intensity = 3 * lerp(A.lamps, B.lamps, k)));
  const sd = new THREE.Vector3(0.6, 0.06, -1).normalize(); sun.position.copy(sd).multiplyScalar(330); sunHalo.position.copy(sd).multiplyScalar(320);
  sun.material.opacity = 1 - k; sunHalo.material.opacity = 0.5 * (1 - k); moon.material.opacity = 0;
  clouds.forEach((c, i) => { c.material.color.copy(mix(A.cloud, B.cloud)); c.material.opacity = lerp(A.cloudO, B.cloudO, k); const b = c.userData.base; c.position.set(b.x + Math.sin(t * 0.05 * c.userData.sp + i) * 6, b.y, b.z); });
}
export { sky, skyU };
export function setShadow(cx, cz, half = 6) { setShadowBox(cx, cz, half); }
