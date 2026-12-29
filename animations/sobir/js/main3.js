// Sobir bobo 3-qism «Choynak siri» — shots, camera, faces, FX; exposes renderAt(t) and __qa(t).
import { THREE, scene, camera, composer, glCanvas, ctx2d, W, H, clamp, lerp, ease, easeOut, easeIn, easeOutBack, sstep, noise1, hash, mulberry32, canvasTex, glowTex, flameTex, glow, plastic, block, mesh, group, hemi, key, rim } from './core.js';
import { buildCast, makeTeapot } from './block.js';
import { applyLook, setEyes, setDust, setStones, setAura, setShadow, RUBBLE, SHOP, RING, SHOCK, goldLight, EYES, skyU } from './set.js';
import * as OV from './overlay.js';

const TL = window.TIMELINE;
const C = buildCast(scene);
const B = C.bobo, G = C.g1;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const wp = (o, off = [0, 0, 0]) => { o.updateWorldMatrix(true, false); return o.localToWorld(V(...off)); };
const BOBO_AT = [0.2, 0, 0.6];

// ───────────── props ─────────────
const teapot = makeTeapot(B.j.lHand); teapot.scale.setScalar(1.25);
const LID0 = teapot.userData.lid.position.clone(), R0 = teapot.userData.mat.roughness;
function holdTea(armL) { teapot.rotation.set(-armL, Math.PI / 2, 0); teapot.position.set(0, -0.05, 0.12); }
// cloth wrapped round the held teapot
const clothMat = plastic(0xb8ab94, { rough: 0.95, side: THREE.DoubleSide, transparent: true });
const cloth = mesh(new THREE.CylinderGeometry(0.238, 0.238, 1, 28, 1, true), clothMat, teapot, [0, 0.1, 0], { cast: false });
// world teapot + big samovar on the tapchan (pour close-up)
const tpW = makeTeapot(scene); tpW.position.set(1.35, 0.56, -0.2); tpW.rotation.y = -0.5;
const SAM = group(scene, [0.95, 0.56, -0.75]);
{
  const brass = plastic(0xb8843a, { metal: 0.7, rough: 0.38 }), dark = plastic(0x5a3a1a, { rough: 0.4 });
  mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.1, 24), brass, SAM, [0, 0.05, 0]);
  mesh(new THREE.CylinderGeometry(0.19, 0.17, 0.52, 28), brass, SAM, [0, 0.36, 0]);
  mesh(new THREE.SphereGeometry(0.19, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), brass, SAM, [0, 0.62, 0]);
  mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.14, 16), brass, SAM, [0, 0.86, 0]);
  for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 16), dark, SAM, [s * 0.2, 0.55, 0], { rot: [0, Math.PI / 2, 0] });
  const tap = group(SAM, [0, 0.42, 0]); tap.rotation.y = Math.atan2(0.4, 0.55);
  mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.2, 10), brass, tap, [0, 0, 0.27], { rot: [Math.PI / 2 - 0.35, 0, 0] });
  block(0.08, 0.03, 0.03, dark, tap, [0, 0.05, 0.22], { r: 0.01 });
  SAM.userData.tip = V(0, 0.38, 0.36).applyAxisAngle(V(0, 1, 0), tap.rotation.y);
}
// sprite pools
function pool(n, { add = true, tex = glowTex, color = 0xffffff } = {}) {
  const arr = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: !add })); s.visible = false; scene.add(s); arr.push(s); }
  return arr;
}
const GOLD = pool(70, { color: 0xffc23a });                       // streams, steam
const SMOKE = pool(40, { add: false, color: 0x4a0a10 });          // dark red smoke
const VORTEX = pool(70, { add: false, color: 0x120a1c });         // shadow being sucked in
const hidePool = (p) => p.forEach((s) => (s.visible = false));
// dome shield
const domeTex = canvasTex(1024, 512, () => {});
function paintDome(crack) {
  const g = domeTex.userData.g, w = 1024, h = 512; g.clearRect(0, 0, w, h); g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,220,140,0.9)'; g.lineWidth = 3; const R = 26;
  for (let row = 0; row < h / (R * 1.5) + 1; row++) for (let col = 0; col < w / (R * 1.73) + 1; col++) {
    const cx = col * R * 1.732 + (row % 2) * R * 0.866, cy = row * R * 1.5; g.beginPath();
    for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; g[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * R, cy + Math.sin(a) * R); } g.closePath(); g.stroke();
  }
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,200,90,0.35)'); gr.addColorStop(1, 'rgba(255,200,90,0.05)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (crack > 0) {
    const r = mulberry32(5); g.strokeStyle = '#ff5a3a'; g.lineCap = 'round';
    for (let i = 0; i < Math.ceil(crack * 9); i++) { let x = 120 + r() * 780, y = 4; g.lineWidth = 9; g.beginPath(); g.moveTo(x, y); const n = 3 + Math.floor(crack * 6); for (let k = 0; k < n; k++) { x += (r() - 0.5) * 120; y += 30 + r() * 40; g.lineTo(x, y); } g.stroke(); }
  }
  domeTex.needsUpdate = true;
}
let domeKey = -1;
const DOME = mesh(new THREE.SphereGeometry(5.5, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ map: domeTex, color: new THREE.Color(1.8, 1.25, 0.45), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false }), scene, [0.2, 0, 0.6], { cast: false, recv: false });
function setDome(k, crack = 0, op = 1) { DOME.visible = k > 0.01; DOME.scale.setScalar(Math.max(0.01, k)); DOME.material.opacity = op; const ck = Math.round(crack * 20); if (ck !== domeKey) { domeKey = ck; paintDome(ck / 20); } }
// giant shadow hand
const handCrack = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const r = mulberry32(14); g.strokeStyle = '#fff'; g.lineWidth = 4; for (let i = 0; i < 9; i++) { let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 70; y += (r() - 0.5) * 70; g.lineTo(x, y); } g.stroke(); } });
const handMat = plastic(0x0e0c14, { rough: 0.5, emissive: 0xff2a1a, emissiveMap: handCrack, ei: 2.2 });
const HAND = group(scene);
{
  block(3.4, 0.9, 3.2, handMat, HAND, [0, 0, 0], { r: 0.25 });
  [-1.2, -0.4, 0.4, 1.2].forEach((x, i) => { const f = group(HAND, [x, 0, 1.6]); f.rotation.x = 0.65; block(0.7, 0.7, 2.2 - Math.abs(i - 1.5) * 0.25, handMat, f, [0, 0, 1.0], { r: 0.2 }); const tip = group(f, [0, 0, 2.0]); tip.rotation.x = 0.6; block(0.62, 0.62, 1.1, handMat, tip, [0, 0, 0.5], { r: 0.2 }); });
  const th = group(HAND, [2.0, 0, 0.4]); th.rotation.set(0.4, 0.7, 0); block(0.75, 0.75, 1.9, handMat, th, [0, 0, 0.9], { r: 0.2 });
  block(2.6, 2.6, 14, handMat, HAND, [0, 0.9, -7.6], { r: 0.4, rot: [0.12, 0, 0] });
  for (const [x, z] of [[-0.8, -0.3], [0.9, 0.6], [0, 1.2]]) glow(0xff3010, 2.2, HAND, [x, -0.6, z], 0.5);
}
HAND.visible = false;
// golden eye inside the teapot
const geTex = canvasTex(512, 256, () => {});
function paintGoldEye(open) {
  const g = geTex.userData.g, w = 512, h = 256; g.clearRect(0, 0, w, h); if (open <= 0.01) { geTex.needsUpdate = true; return; }
  g.save(); g.translate(w / 2, h / 2); const ew = 230, eh = 95 * open;
  g.beginPath(); g.moveTo(-ew, 0); g.quadraticCurveTo(0, -eh * 2, ew, 0); g.quadraticCurveTo(0, eh * 2, -ew, 0); g.closePath();
  const gr = g.createRadialGradient(0, 0, 4, 0, 0, ew); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.22, '#fff0a0'); gr.addColorStop(0.6, '#ffb020'); gr.addColorStop(1, '#a05a00');
  g.fillStyle = gr; g.fill(); g.clip(); g.fillStyle = '#3a1a00'; g.beginPath(); g.ellipse(0, 0, 15, 90, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.ellipse(-55, -26 * open, 24, 11, -0.3, 0, 7); g.fill(); g.restore(); geTex.needsUpdate = true;
}
let geKey = -1;
const GEYE = mesh(new THREE.PlaneGeometry(0.42, 0.21), new THREE.MeshBasicMaterial({ map: geTex, transparent: true, depthWrite: false, toneMapped: false, color: new THREE.Color(1.3, 1.2, 1.0) }), scene, [0, 0, 0], { cast: false, recv: false });
const GEYE_HALO = glow(0xffc23a, 0.9, scene, [0, 0, 0], 0);
function setGoldEye(open, pos) { GEYE.visible = open > 0.01; GEYE_HALO.material.opacity = 0.35 * open; if (!GEYE.visible) return; const k = Math.round(open * 30); if (k !== geKey) { geKey = k; paintGoldEye(k / 30); } GEYE.position.copy(pos); GEYE.lookAt(camera.position); GEYE_HALO.position.copy(pos); }

// ───────────── frame helpers ─────────────
function envAt(shot, t) { if (!shot || t < shot.ls || t > shot.le) return 0; return shot.env[Math.floor((t - shot.ls) * 24)] || 0; }
function resetFrame() {
  for (const ch of C.all) { ch.setVisible(false); Object.assign(ch.face, { mood: 'neutral', mouth: 0, lookX: 0, lookY: 0, glow: 0, eyes: 1 }); ch.root.scale.setScalar(1); ch.root.rotation.set(0, 0, 0); }
  B.setYoung(false);
  teapot.visible = true; teapot.userData.mat.color.setScalar(0.72); teapot.userData.mat.roughness = R0; teapot.setCrack(1); teapot.userData.mat.emissiveIntensity = 1.6; teapot.userData.lid.position.copy(LID0); teapot.userData.lid.rotation.set(0, 0, 0); teapot.userData.lid.visible = true;
  cloth.visible = false; clothMat.opacity = 1;
  tpW.visible = false; SAM.visible = false;
  B.eyeGlow.forEach((g) => (g.material.opacity = 0));
  setDust(V(0, 0, 0), 0, 0); setStones('off'); setAura(V(), 0, 0);
  RING.visible = false; SHOCK.visible = false; goldLight.intensity = 0;
  EYES.position.set(0, 140, -230); EYES.scale.setScalar(1); setEyes(0);
  RUBBLE.visible = true; SHOP.visible = true; HAND.visible = false; HAND.scale.setScalar(1); setDome(0); setGoldEye(0, V());
  hidePool(GOLD); hidePool(SMOKE); hidePool(VORTEX);
}
function makeCtx(shot, t) {
  const lt = t - shot.t0, d = shot.t1 - shot.t0;
  const fx = { speed: 0, speedCol: 'rgba(255,255,255,0.75)', flash: 0, flashCol: '255,255,255', shake: 0, vig: 0.5, bolt: 0, boltSeed: 1, boltX: W * 0.7, tint: 0, tintCol: '255,255,255', filter: 'none', label: '' };
  return {
    t, lt, d, u: lt / d, shot, fx, ls: shot.ls - shot.t0, le: shot.le - shot.t0,
    cam(pos, tgt, fov = 35, roll = 0) {
      const sh = fx.shake;
      camera.position.set(pos[0] + noise1(t * 1.3) * 0.012 + noise1(t * 31) * sh, pos[1] + noise1(t * 1.1 + 5) * 0.01 + noise1(t * 29 + 3) * sh, pos[2] + noise1(t * 27 + 9) * sh * 0.5);
      camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(...tgt); camera.rotateZ(roll);
    },
    camPath(keys, k) {
      const n = keys.length - 1, x = clamp(k) * n, i = Math.min(n - 1, Math.floor(x)), f = ease(x - i), A = keys[i], Bk = keys[i + 1] || A;
      this.cam(A[0].map((v, j) => lerp(v, Bk[0][j], f)), A[1].map((v, j) => lerp(v, Bk[1][j], f)), lerp(A[2] || 35, Bk[2] || 35, f), lerp(A[3] || 0, Bk[3] || 0, f));
    },
    talk(spk) { return shot.spk === spk ? envAt(shot, t) : 0; },
  };
}
const boboStand = (ry = 0, y = 0) => { B.setVisible(true); B.place(BOBO_AT[0], y, BOBO_AT[2], ry); };
function smokeFrom(p, t, amt) { SMOKE.forEach((s, i) => { const ph = (t * (0.35 + hash(i) * 0.3) + hash(i + 9)) % 1; s.visible = amt > 0; s.position.set(p.x + Math.sin(i * 7 + t) * 0.12 * ph + (hash(i + 2) - 0.5) * 0.1, p.y + ph * 1.1, p.z + (hash(i + 4) - 0.5) * 0.12 * ph); const sc = (0.12 + ph * 0.45) * (0.7 + hash(i) * 0.6); s.scale.set(sc, sc, 1); s.material.opacity = amt * Math.sin(ph * Math.PI) * 0.65; }); }
function steamFrom(p, t, amt, height = 1.2, spread = 0.15, n = GOLD.length) { GOLD.forEach((s, i) => { if (i >= n) return; const ph = (t * (0.5 + hash(i) * 0.4) + hash(i + 3)) % 1; s.visible = amt > 0; s.position.set(p.x + Math.sin(i * 3 + t * 2) * spread * (0.3 + ph), p.y + ph * height, p.z + Math.cos(i * 5 + t * 1.7) * spread * (0.3 + ph)); const sc = (0.08 + ph * 0.3) * (0.6 + hash(i + 1) * 0.8); s.scale.set(sc, sc, 1); s.material.opacity = amt * Math.sin(ph * Math.PI) * 0.7; }); }

// ───────────── shots ─────────────
const SHOTS = {
  // 1. Night. Bobo wraps the cracked teapot in a cloth.
  c01(c) {
    applyLook(1, c.t); setShadow(0, 1, 5);
    boboStand(0.1);
    const wrap = Math.sin(c.t * 4.2);
    B.pose({ lArm: [-1.05, 0, 0.3], rArm: [-0.75 + wrap * 0.1, 0, 0.75 + wrap * 0.08], head: [0.28, 0.05, 0] }, c.t, { talk: c.talk('B') * 0.4 });
    holdTea(-1.05);
    cloth.visible = true; const h = lerp(0.06, 0.2, sstep(0.0, 2.6, c.lt)); cloth.scale.set(1, h, 1); cloth.position.y = h / 2 + 0.005; cloth.rotation.y = c.t * 0.6;
    teapot.userData.mat.emissiveIntensity = 0.9 + 0.2 * Math.sin(c.t * 5);
    Object.assign(B.face, { mood: 'sad', mouth: c.talk('B'), eyes: B.blinkAt(c.t), lookX: 0.05, lookY: 0.9 });
    const tp = wp(teapot, [0, 0.2, 0]); goldLight.position.copy(tp).add(V(0, 0.2, 0.3)); goldLight.intensity = 0.5;
    setDust(V(0, 0, 1.5), 0.3, c.t, 0xff7040, 0xffc080);
    { const hd = wp(B.j.head, [0, 0.4, 0]), m = tp.clone().lerp(hd, 0.45), z = lerp(3.6, 3.0, ease(c.u)); c.cam([m.x + 0.55, m.y + 0.15, m.z + z], m.toArray(), 32); }
    c.fx.vig = 0.55;
  },
  // 2. The young guard comes out from behind the wall.
  c02(c) {
    applyLook(1, c.t); setShadow(-1, 1.5, 6);
    boboStand(-0.9); B.pose({ lArm: [-0.9, 0, 0.25], head: [0.05, -0.2, 0] }, c.t); holdTea(-0.9);
    cloth.visible = true; cloth.scale.set(1, 0.2, 1); cloth.position.y = 0.105;
    Object.assign(B.face, { mood: 'calm', eyes: B.blinkAt(c.t) });
    const k = easeOut(clamp(c.lt / 2.6)); const gx = lerp(-3.7, -1.8, k), gz = lerp(2.0, 2.3, k);
    G.setVisible(true); G.place(gx, 0, gz, Math.atan2(1.2 - gx, 2.5 - gz) - 0.25);
    G.pose({ hipY: -0.06, torso: [0.18, 0, 0], lArm: [-0.55, 0, -0.35], rArm: [-0.55, 0, 0.35], head: [0.05, 0.2, 0] }, c.t, { walk: 0.7 * (1 - sstep(2.2, 2.7, c.lt)), shiver: 0.6, talk: c.talk('G') });
    Object.assign(G.face, { mood: 'wide', mouth: c.talk('G'), eyes: G.blinkAt(c.t), lookX: 0.3 });
    c.camPath([[[1.3, 1.7, 2.6], [-2.2, 1.75, 2.2], 36], [[1.15, 1.68, 2.6], [-1.8, 1.8, 2.25], 36]], ease(c.u));
    c.fx.vig = 0.55;
  },
  // 3. Bobo, under the three eyes: "I sealed it thirty years ago."
  c03(c) {
    applyLook(1, c.t); setShadow(0, 1, 6);
    boboStand(0); B.pose({ lArm: [-0.85, 0, 0.25], head: [0.22, 0, 0] }, c.t, { talk: c.talk('B') * 0.5 }); holdTea(-0.85);
    cloth.visible = true; cloth.scale.set(1, 0.2, 1); cloth.position.y = 0.105;
    Object.assign(B.face, { mood: 'sad', mouth: c.talk('B'), eyes: B.blinkAt(c.t + 0.7), lookY: 0.4 });
    setEyes(1, 0.1, c.t);
    setDust(V(0, 0, 2), 0.5, c.t, 0xff5030, 0xffb080);
    c.camPath([[[0.9, 1.0, 7.8], [0.1, 6.2, -8], 50], [[0.55, 1.75, 4.0], [0.2, 1.85, 0.6], 34]], ease(clamp(c.lt / 4.0)));
    c.fx.vig = 0.6;
  },
  // 4. FLASHBACK: young Sobir seals the shadow in the teapot with a golden stream.
  c04(c) {
    applyLook(1, c.t); setShadow(0, 1, 6);
    skyU.top.value.set(0x050a22); skyU.mid.value.set(0x1a2a5a); skyU.bot.value.set(0x3a4a7a); skyU.stars.value = 0.6;
    hemi.color.set(0x9ab8ff); hemi.groundColor.set(0x1a2030); hemi.intensity = 0.8; key.color.set(0xaac4ff); key.intensity = 1.8; rim.color.set(0xffd080); rim.intensity = 2.4;
    scene.fog.color.set(0x1a2448);
    SHOP.visible = false; RUBBLE.visible = false;
    B.setYoung(true); boboStand(0);
    const up = sstep(0.0, 0.8, c.lt);
    B.pose({ lArm: [lerp(-0.9, -2.95, up), 0, lerp(0.2, 0.55, up)], rArm: [lerp(0, -0.35, up), 0, -0.7 * up], head: [-0.3 * up, 0, 0], torso: [-0.06 * up, 0, 0] }, c.t, { talk: c.talk('B') * 0.4 });
    holdTea(lerp(-0.9, -2.95, up)); teapot.setCrack(0); teapot.userData.mat.emissiveIntensity = 0;
    Object.assign(B.face, { mood: 'focus', mouth: c.talk('B'), glow: sstep(0.6, 1.0, c.lt), lookY: -1, eyes: 1 });
    B.eyeGlow.forEach((g) => (g.material.opacity = 0.7 * sstep(0.6, 1.0, c.lt)));
    const tip = wp(teapot, [0, 0.36, 0]);
    // the three eyes are pulled down into the teapot
    const pk = easeIn(sstep(1.0, 3.9, c.lt)); const far = V(0, 140, -230);
    EYES.position.copy(far.clone().lerp(tip, pk)); EYES.scale.setScalar(Math.max(0.0005, EYES.position.distanceTo(tip) / 270) * (1 - pk * 0.5));
    setEyes(1 - sstep(3.7, 3.95, c.lt), 0, c.t);
    // golden stream from the spout up into the sky
    const sk = sstep(0.7, 1.2, c.lt) * (1 - sstep(3.9, 4.3, c.lt));
    GOLD.forEach((s, i) => { const f = ((i / GOLD.length) + c.t * 0.9) % 1; s.visible = sk > 0; const dir = far.clone().sub(tip).normalize(); const p = tip.clone().addScaledVector(dir, f * 26); p.x += Math.sin(f * 20 + c.t * 6) * 0.12 * f * 4; s.position.copy(p); const sc = 0.18 + f * 1.6; s.scale.set(sc, sc, 1); s.material.opacity = sk * (1 - f) * 0.9; });
    // shadow wisps spiral into the teapot
    const vk = sstep(1.2, 2.0, c.lt) * (1 - sstep(3.8, 4.1, c.lt));
    VORTEX.forEach((s, i) => { const ph = (c.t * 0.55 + hash(i)) % 1, r = (1 - ph) * (1.4 + hash(i + 3) * 1.8), a = hash(i + 5) * 6.28 + ph * 9; s.visible = vk > 0; s.position.set(tip.x + Math.cos(a) * r, tip.y + (1 - ph) * (0.8 + hash(i + 7) * 2.5), tip.z + Math.sin(a) * r * 0.7); const sc = 0.15 + (1 - ph) * 0.6; s.scale.set(sc, sc, 1); s.material.opacity = vk * Math.min(1, ph * 3) * 0.75; });
    goldLight.position.copy(tip).add(V(0, 0.3, 0.5)); goldLight.intensity = 1.2 * sk;
    setDust(V(0, 0, 1), 0.4, c.t, 0xbfd8ff, 0xffd040);
    c.camPath([[[0.7, 0.55, 4.4], [0.2, 3.3, -2], 50], [[0.5, 0.5, 4.0], [0.2, 3.6, -2], 48]], ease(c.u));
    c.fx.flash = c.lt > 3.85 ? 0.8 * Math.exp(-(c.lt - 3.85) * 6) : 0; c.fx.flashCol = '255,240,200';
    c.fx.filter = 'saturate(0.45) contrast(1.05)'; c.fx.tint = 0.35; c.fx.tintCol = '160,190,255'; c.fx.vig = 0.75; c.fx.label = "30 YIL OLDIN";
  },
  // 5. The crack widens, red smoke seeps out; the eyes come lower.
  c05(c) {
    applyLook(1, c.t); setShadow(0, 1, 5);
    boboStand(0); const aL = -1.15; B.pose({ lArm: [aL, 0, 0.35], head: [0.3, -0.1, 0] }, c.t, { shiver: 0.4 }); holdTea(aL);
    const ck = 1 + sstep(0.3, 1.8, c.lt); teapot.setCrack(ck); teapot.userData.mat.emissiveIntensity = 1.0 + 0.6 * (ck - 1);
    cloth.visible = c.lt < 1.2; clothMat.opacity = 1 - sstep(0.2, 1.1, c.lt); cloth.scale.set(1, 0.2 * (1 - 0.6 * sstep(0.2, 1.1, c.lt)), 1); cloth.position.y = 0.1 - 0.05 * sstep(0.2, 1.1, c.lt);
    Object.assign(B.face, { mood: 'wide', eyes: B.blinkAt(c.t), lookY: 0.8 });
    const tp = wp(teapot, [0, 0.2, 0]); smokeFrom(wp(teapot, [-0.2, 0.22, 0]), c.t, sstep(0.4, 1.2, c.lt));
    goldLight.position.copy(tp).add(V(0, 0.4, 0.9)); goldLight.intensity = 0.3;
    const low = sstep(2.0, 4.0, c.lt); EYES.position.set(0, lerp(140, 95, low), lerp(-230, -170, low)); setEyes(1, 0, c.t);
    if (c.lt < 2.2) { const hd = wp(B.j.head, [0, 0.4, 0]); c.cam([tp.x + 0.3, tp.y + 0.3, tp.z + 1.9], [tp.x, lerp(tp.y, hd.y, 0.25 * sstep(0.8, 2.2, c.lt)), tp.z], 30); }
    else c.camPath([[[0.9, 0.9, 7.8], [0.1, 6.0, -8], 50], [[0.8, 0.8, 7.5], [0.1, 6.6, -8], 50]], ease((c.lt - 2.2) / 1.8));
    c.fx.shake = 0.02 * sstep(2.2, 3.0, c.lt); c.fx.vig = 0.65;
  },
  // 6. A giant shadow hand reaches down from the sky. The guard panics.
  c06(c) {
    applyLook(1, c.t); setShadow(-1, 3, 6); RUBBLE.visible = false;
    G.setVisible(true); G.place(-1.0, 0, 3.2, 0.2);
    const pt = sstep(0.6, 1.2, c.lt);
    G.pose({ lArm: [lerp(-0.4, -2.9, pt), 0, 0.35], rArm: [-0.5, 0, 0.3], head: [lerp(0, -0.25, pt), lerp(0, 0.5, pt), 0], torso: [-0.08, 0, 0] }, c.t, { shiver: 1, talk: c.talk('G') });
    Object.assign(G.face, { mood: 'wide', mouth: c.talk('G') || 0.2, eyes: 1, lookX: -0.4, lookY: -0.6 });
    HAND.visible = true; HAND.scale.setScalar(1.4); const hk = easeOut(clamp(c.lt / 3.6)); HAND.position.set(0.4, lerp(24, 11, hk), lerp(-14, -5, hk)); HAND.rotation.set(0.55, -0.1, 0.05);
    setEyes(1, 0, c.t); EYES.position.set(0, 95, -170);
    setDust(V(0, 0, 3), 0.6, c.t, 0xff4020, 0xff9060);
    c.camPath([[[-0.4, 1.0, 6.4], [-0.3, 6.2, -6], 52], [[-0.45, 0.95, 6.2], [-0.2, 6.8, -6], 52]], ease(c.u));
    c.fx.shake = 0.035 + 0.02 * Math.sin(c.t * 3); c.fx.vig = 0.6;
  },
  // 7. Bobo, calm: "We won't run. We'll brew tea."
  c07(c) {
    applyLook(1, c.t); setShadow(0, 1, 6);
    const turn = sstep(2.6, 3.5, c.lt);
    boboStand(0); B.pose({ lArm: [-0.8, 0, 0.25], rArm: [0, 0, -0.08], head: [0.02, lerp(0, 0.35, turn), 0] }, c.t, { talk: c.talk('B') * 0.5 }); holdTea(-0.8);
    Object.assign(B.face, { mood: c.lt > c.le - 0.6 ? 'smile' : 'calm', mouth: c.talk('B'), eyes: B.blinkAt(c.t + 1.3) });
    G.setVisible(true); G.place(-1.25, 0, -0.1, 0.45); G.pose({ hipY: -0.18, torso: [0.25, 0, 0], lArm: [-0.9, 0, 0.3], rArm: [-0.9, 0, -0.3], head: [-0.05, 0.4, 0] }, c.t, { shiver: 1 });
    Object.assign(G.face, { mood: 'wide', eyes: 1, lookX: 0.7, mouth: 0.15 });
    c.camPath([[[0.15, 1.75, 4.9], [-0.25, 1.55, 0.4], 36], [[0.2, 1.75, 4.2], [-0.15, 1.62, 0.4], 36]], ease(c.u));
    c.fx.shake = 0.012; c.fx.vig = 0.55;
  },
  // 8. Close-up: boiling tea pours from the samovar into the teapot; golden steam.
  c08(c) {
    applyLook(1, c.t); setShadow(1.2, -0.5, 3);
    SAM.visible = true; tpW.visible = true; tpW.setCrack(1.6); tpW.userData.mat.emissiveIntensity = 1.0 + sstep(0.6, 3.0, c.lt) * 0.8;
    const lid = tpW.userData.lid; lid.position.set(0.26, -0.32, 0.12); lid.rotation.set(0, 0, 0); // lid set down beside the pot
    const tip = wp(SAM, SAM.userData.tip.toArray()), top = wp(tpW, [0, 0.33, 0]);
    const pour = sstep(0.25, 0.6, c.lt);
    GOLD.forEach((s, i) => {
      if (i < 30) { const f = ((i / 30) + c.t * 1.6) % 1; s.visible = pour > 0; const p = tip.clone().lerp(top, f); p.y -= Math.sin(f * Math.PI) * 0.0 + (f * f) * 0.0; p.y = lerp(tip.y, top.y, f * f); s.position.copy(p); s.scale.set(0.06, 0.06, 1); s.material.opacity = pour * 0.95; }
      else { const ph = (c.t * (0.45 + hash(i) * 0.4) + hash(i + 3)) % 1; const sk = sstep(0.8, 1.6, c.lt); s.visible = sk > 0; s.position.set(top.x + Math.sin(i * 3 + c.t * 2) * 0.12 * (0.3 + ph), top.y + 0.05 + ph * 1.3, top.z + Math.cos(i * 5 + c.t * 1.7) * 0.12 * (0.3 + ph)); const sc = (0.08 + ph * 0.35) * (0.6 + hash(i + 1) * 0.8); s.scale.set(sc, sc, 1); s.material.opacity = sk * Math.sin(ph * Math.PI) * 0.6; }
    });
    goldLight.position.copy(top).add(V(0.2, 0.3, 0.5)); goldLight.intensity = 0.5 + 0.6 * sstep(0.8, 2, c.lt);
    c.camPath([[[2.45, 1.4, 1.75], [1.15, 0.95, -0.45], 34], [[2.2, 1.3, 1.5], [1.15, 1.0, -0.45], 33]], ease(c.u));
    c.fx.vig = 0.6;
  },
  // 9. "This street is MY street!" — the steam becomes a dome; the hand slams into it.
  c09(c) {
    applyLook(1, c.t); setShadow(0, 1, 8);
    boboStand(0, 0.1 * sstep(0.2, 0.8, c.lt));
    const up = sstep(0.0, 0.5, c.lt);
    B.pose({ lArm: [lerp(-0.9, -2.75, up), 0, 0.1], rArm: [lerp(0, -0.4, up), 0, -0.6 * up], head: [-0.12, 0, 0], torso: [-0.05, 0, 0] }, c.t, { talk: c.talk('B') * 0.5 }); holdTea(lerp(-0.9, -2.75, up));
    teapot.userData.mat.emissiveIntensity = 1.4;
    Object.assign(B.face, { mood: 'angry', mouth: c.talk('B'), glow: 1, eyes: 1 });
    B.eyeGlow.forEach((g) => (g.material.opacity = 0.45));
    const ctr = wp(B.root), top = wp(teapot, [0, 0.36, 0]);
    setAura(ctr, 0.28, c.t);
    steamFrom(top, c.t, 0.25 * sstep(0.3, 0.8, c.lt), 5.0, 0.3);
    const dk = easeOutBack(sstep(1.6, 2.7, c.lt)); setDome(dk, 0, 0.85);
    const hit = 2.95; HAND.visible = true;
    const hk = c.lt < hit ? easeIn(sstep(1.9, hit, c.lt)) : 1 - 0.04 * Math.exp(-(c.lt - hit) * 6);
    HAND.position.set(0.25, lerp(24, 9.4, hk), lerp(-12, -0.5, hk)); HAND.rotation.set(0.75, 0.1, 0.05);
    setEyes(1, 0, c.t); EYES.position.set(0, 95, -170);
    goldLight.position.set(ctr.x, 1.2, ctr.z + 1.2); goldLight.intensity = 0.8 + (c.lt > hit ? 3 * Math.exp(-(c.lt - hit) * 4) : 0);
    setDust(ctr, 0.6, c.t, 0xffd040, 0xffffff);
    if (c.lt < 2.25) c.camPath([[[0.9, 0.75, 3.7], [0.2, 2.1, 0.6], 40], [[0.6, 0.7, 3.5], [0.2, 2.3, 0.6], 40]], ease(c.lt / 2.25));
    else c.camPath([[[7.2, 2.4, 11.2], [0.2, 3.6, 0.6], 50], [[7.6, 2.5, 11.8], [0.2, 3.8, 0.6], 50]], ease((c.lt - 2.25) / 1.55));
    c.fx.flash = c.lt > hit ? 0.8 * Math.exp(-(c.lt - hit) * 6) : 0; c.fx.flashCol = '255,230,160';
    c.fx.shake = c.lt > hit ? 0.1 * Math.exp(-(c.lt - hit) * 3) : 0;
    c.fx.speed = c.lt > 0.3 && c.lt < 2.2 ? 0.35 : 0; c.fx.speedCol = 'rgba(255,225,140,0.5)'; c.fx.vig = 0.5;
  },
  // 10. The shield cracks; Bobo strains under the weight.
  c10(c) {
    applyLook(1, c.t); setShadow(0, 1, 8);
    const st = sstep(0.0, 1.4, c.lt);
    boboStand(0, 0);
    B.pose({ hipY: -0.2 * st, torso: [0.22 * st, 0, 0], lArm: [-2.75, 0, 0.1], rArm: [-2.4, 0, -0.25], lLeg: [-0.35 * st, 0, 0.1], rLeg: [0.25 * st, 0, -0.1], head: [-0.25, 0, 0] }, c.t, { shiver: 0.7, talk: c.talk('B') * 0.4 });
    holdTea(-2.75); teapot.userData.mat.emissiveIntensity = 1.3; teapot.setCrack(2);
    Object.assign(B.face, { mood: 'angry', mouth: c.talk('B'), glow: 0.6, eyes: 0.8 });
    B.eyeGlow.forEach((g) => (g.material.opacity = 0.5));
    const ctr = wp(B.root);
    setAura(ctr, 0.22, c.t);
    setDome(1, sstep(0.3, 3.0, c.lt), 0.8 + 0.15 * Math.sin(c.t * 23));
    HAND.visible = true; HAND.position.set(0.25 + Math.sin(c.t * 9) * 0.04, 9.4 - 0.15 * st, -0.5); HAND.rotation.set(0.75, 0.1, 0.05);
    setEyes(1, 0, c.t); EYES.position.set(0, 95, -170);
    goldLight.position.set(ctr.x, 1.4, ctr.z + 1.2); goldLight.intensity = 0.8;
    c.camPath([[[1.3, 0.7, 4.6], [0.2, 2.6, 0.6], 48], [[0.9, 0.65, 4.2], [0.2, 2.9, 0.6], 48]], ease(c.u));
    c.fx.shake = 0.03; c.fx.vig = 0.6;
  },
  // 11. The eyes squint as if laughing: "The tea is going cold, old man."
  c11(c) {
    applyLook(1, c.t); setShadow(0, 1, 8);
    boboStand(0); B.pose({ hipY: -0.2, torso: [0.22, 0, 0], lArm: [-2.75, 0, 0.1], rArm: [-2.4, 0, -0.25], lLeg: [-0.35, 0, 0.1], rLeg: [0.25, 0, -0.1], head: [-0.3, 0, 0] }, c.t, { shiver: 0.7 }); holdTea(-2.75);
    teapot.setCrack(2); teapot.userData.mat.emissiveIntensity = 2.2;
    Object.assign(B.face, { mood: 'angry', glow: 0.5, eyes: 0.8 });
    setDome(1, 1, 0.5); HAND.visible = true; HAND.position.set(0.25, 9.25, -0.5); HAND.rotation.set(0.75, 0.1, 0.05);
    const laugh = sstep(0.3, 0.8, c.lt) * (1 - sstep(1.6, 2.0, c.lt)), mock = sstep(1.6, 2.2, c.lt);
    setEyes(1, Math.max(laugh * (0.75 + 0.25 * Math.sin(c.t * 18)), 0.25 + 0.45 * mock), c.t);
    EYES.position.set(0, 205, -170); EYES.scale.setScalar(1.25 + c.talk('S') * 0.06);
    setDust(V(0, 0, 2), 0.6, c.t, 0xff5030, 0xffb080);
    c.camPath([[[0.6, 1.0, 12.5], [0.0, 20.0, -11], 52], [[0.5, 1.0, 11.8], [0.0, 20.8, -11], 52]], ease(c.u));
    c.fx.shake = 0.02 + 0.02 * laugh; c.fx.vig = 0.6;
  },
  // 12. The lid pops off; a fourth, golden eye opens inside the teapot. "KEYINGISI."
  c12(c) {
    applyLook(1, c.t); setShadow(0, 1, 5);
    boboStand(0); const aL = -1.15; B.pose({ lArm: [aL, 0, 0.35], rArm: [0, 0, -0.1], head: [0.28, -0.1, 0] }, c.t, { talk: c.talk('B') * 0.3 }); holdTea(aL);
    teapot.setCrack(2); teapot.userData.mat.emissiveIntensity = 1.1; teapot.userData.crackGlow.material.opacity *= 0.35; teapot.userData.mat.roughness = 0.6;
    setDome(1, 1, 0.45); HAND.visible = true; HAND.position.set(0.25, 9.25, -0.5); HAND.rotation.set(0.75, 0.1, 0.05);
    const pop = 0.55, lk = clamp((c.lt - pop) / 0.9), lid = teapot.userData.lid;
    if (c.lt > pop) { lid.position.set(LID0.x + lk * 0.25, LID0.y + Math.sin(lk * Math.PI * 0.8) * 0.9, LID0.z); lid.rotation.set(lk * 9, 0, lk * 4); lid.visible = lk < 0.98; }
    const top = wp(teapot, [0, 0.4, 0]);
    const eo = sstep(pop + 0.25, pop + 1.0, c.lt);
    setGoldEye(eo, top.clone().add(V(0, 0.06 + 0.05 * eo, 0.02)));
    steamFrom(top, c.t, sstep(pop, pop + 0.4, c.lt) * 0.25, 0.9, 0.08, 30);
    Object.assign(B.face, { mood: c.lt < pop ? 'sad' : 'wide', mouth: c.talk('B') * 0.7, eyes: 1, lookY: 0.7, lookX: -0.1 });
    goldLight.position.copy(top).add(V(0, 0.5, 0.9)); goldLight.intensity = 0.15 + 0.4 * eo;
    const hd = wp(B.j.head, [0, 0.45, 0.4]); const k = sstep(1.7, 3.2, c.lt);
    const camA = [top.x + 0.22, top.y + 0.38, top.z + 1.55], camB = [hd.x + 0.35, hd.y - 0.35, hd.z + 3.4];
    const tg = [lerp(top.x, lerp(top.x, hd.x, 0.6), k), lerp(top.y, lerp(top.y, hd.y - 0.2, 0.8), k), lerp(top.z, hd.z, k)];
    c.cam(camA.map((v, i) => lerp(v, camB[i], ease(k))), tg, lerp(30, 34, k));
    c.fx.flash = c.lt > pop ? 0.25 * Math.exp(-(c.lt - pop) * 7) : 0; c.fx.flashCol = '255,225,150';
    c.fx.vig = 0.7;
  },
};

function shotAt(t) { for (const s of TL.shots) if (t < s.t1) return s; return TL.shots[TL.shots.length - 1]; }
let lastShot = null;
window.renderAt = function (t) {
  resetFrame();
  const shot = shotAt(t), c = makeCtx(shot, t); lastShot = shot;
  SHOTS[shot.id](c);
  goldLight.intensity *= 0.35;
  for (const ch of C.all) if (ch.root.visible) ch.paint();
  composer.render();
  const g = ctx2d; g.setTransform(1, 0, 0, 1, 0, 0);
  g.filter = c.fx.filter; g.drawImage(glCanvas, 0, 0, W, H); g.filter = 'none';
  OV.tint(c.fx.tint, c.fx.tintCol);
  OV.vignette(c.fx.vig);
  OV.speedLines(c.fx.speed, t, W / 2, H * 0.42, c.fx.speedCol);
  OV.lightning(c.fx.bolt, t, c.fx.boltSeed, c.fx.boltX);
  OV.flash(c.fx.flash, c.fx.flashCol);
  if (c.fx.label) { g.save(); g.font = '800 54px "Baloo 2"'; g.textAlign = 'left'; g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = 'rgba(10,10,30,0.9)'; g.strokeText(c.fx.label, 70, 210); g.fillStyle = '#dfe8ff'; g.fillText(c.fx.label, 70, 210); g.restore(); }
  if (t < 4) OV.titleCard(t, '3-qism · Choynak siri');
  OV.subtitle(shot, t);
  if (shot.id === 'c12') OV.nextCard(t, shot.le + 0.15, '4-qism tez orada!');
};
// QA: is the camera inside any visible solid?
const _b = new THREE.Box3();
window.__qa = function (t) {
  window.renderAt(t); const hits = [], cp = camera.position;
  scene.traverseVisible((o) => {
    if (!o.isMesh || o.isInstancedMesh || o === DOME || o.material.blending === THREE.AdditiveBlending) return;
    const gp = o.geometry; if (gp.type === 'PlaneGeometry' && !o.parent) return;
    _b.setFromObject(o); const s = _b.getSize(V(0, 0, 0)); if (s.x > 60 || s.z > 60) return;
    if (_b.containsPoint(cp)) hits.push(`${gp.type}@${_b.getCenter(V(0, 0, 0)).toArray().map((v) => v.toFixed(1)).join(',')}`);
  });
  return { t, shot: lastShot.id, cam: cp.toArray().map((v) => +v.toFixed(2)), hits };
};
window.DURATION = TL.dur;
await document.fonts.load('120px "Bangers"'); await document.fonts.load('800 60px "Baloo 2"'); await document.fonts.ready;
window.renderAt(0.5);
window.__ready = true;
