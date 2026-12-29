// Sobir bobo — blocky toy figures (rounded boxes, painted anime faces) and props.
import { THREE, plastic, basic, block, mesh, group, canvasTex, glow, clamp, lerp, mulberry32 } from './core.js';

// ───────────── face painter (square canvas on a plane in front of the head) ─────────────
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function paintFace(g, f, st) {
  const S = 512; g.clearRect(0, 0, S, S);
  const mood = f.mood, open = clamp(f.eyes ?? 1);
  // blush
  if (st.blush) { g.fillStyle = `rgba(255,120,120,${st.blush})`; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(256 + s * 150, 340, 46, 22, 0, 0, 7); g.fill(); } }
  // wrinkles
  if (st.old) { g.strokeStyle = 'rgba(110,60,40,0.45)'; g.lineWidth = 5; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 178, 238); g.lineTo(256 + s * 200, 226); g.moveTo(256 + s * 180, 256); g.lineTo(256 + s * 204, 256); g.stroke(); } g.beginPath(); g.moveTo(220, 120); g.lineTo(292, 120); g.moveTo(232, 140); g.lineTo(280, 140); g.stroke(); }
  const ey = st.eyeY, ex = st.eyeX;
  for (const s of [-1, 1]) {
    const x = 256 + s * ex;
    let w = st.eyeW, h = st.eyeH * (mood === 'wide' ? 1.25 : 1);
    let lid = { calm: 0.42, focus: 0.3, angry: 0.35, whisper: 0.5, wide: 0, neutral: 0.1, sad: 0.25, smile: 1 }[mood] ?? 0.1;
    lid = 1 - (1 - lid) * open;
    if (lid > 0.9 || mood === 'smile') { // closed / smiling arcs
      g.strokeStyle = st.lash; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath();
      if (mood === 'smile') g.arc(x, ey + 14, w * 0.42, Math.PI * 1.15, Math.PI * 1.85); else { g.moveTo(x - w * 0.5, ey + 6); g.quadraticCurveTo(x, ey + 22, x + w * 0.5, ey + 6); }
      g.stroke(); continue;
    }
    g.save(); rr(g, x - w / 2, ey - h / 2, w, h, w * 0.42); g.clip();
    g.fillStyle = '#ffffff'; g.fillRect(x - w, ey - h, w * 2, h * 2);
    const ix = x + (f.lookX || 0) * w * 0.16, iy = ey + (f.lookY || 0) * h * 0.1 + h * 0.06;
    const iw = w * 0.78, ih = h * 0.88;
    const glowK = clamp(f.glow || 0);
    const cols = glowK > 0 ? ['#fff6c0', '#ffd23a', '#ff9a10'] : st.iris;
    const gr = g.createLinearGradient(0, iy - ih / 2, 0, iy + ih / 2); gr.addColorStop(0, cols[0]); gr.addColorStop(0.5, cols[1]); gr.addColorStop(1, cols[2]);
    g.fillStyle = gr; rr(g, ix - iw / 2, iy - ih / 2, iw, ih, iw * 0.45); g.fill();
    if (glowK < 0.5) { g.fillStyle = 'rgba(8,6,20,0.9)'; g.beginPath(); g.ellipse(ix, iy + ih * 0.05, iw * 0.24, ih * 0.27, 0, 0, 7); g.fill(); }
    else { g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.ellipse(ix, iy, iw * 0.2, ih * 0.24, 0, 0, 7); g.fill(); }
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix - iw * 0.18, iy - ih * 0.22, iw * 0.15, ih * 0.11, -0.4, 0, 7); g.fill();
    g.beginPath(); g.arc(ix + iw * 0.2, iy + ih * 0.22, iw * 0.06, 0, 7); g.fill();
    // upper lid
    if (lid > 0) { g.fillStyle = st.skin; const tilt = mood === 'angry' || mood === 'focus' ? s * -0.25 : (mood === 'sad' ? s * 0.25 : 0); g.save(); g.translate(x, ey - h / 2 + h * lid); g.rotate(tilt); g.fillRect(-w, -h * 2, w * 2, h * 2); g.restore(); }
    g.restore();
    // lash line
    g.strokeStyle = st.lash; g.lineWidth = st.lashW; g.lineCap = 'round';
    const ly = ey - h / 2 + h * lid; const tilt = mood === 'angry' || mood === 'focus' ? -s * 0.25 : (mood === 'sad' ? s * 0.25 : 0);
    g.save(); g.translate(x, ly); g.rotate(tilt); g.beginPath(); g.moveTo(-w * 0.55, 6); g.quadraticCurveTo(0, -8, w * 0.55, 6); g.stroke(); g.restore();
  }
  // brows
  for (const s of [-1, 1]) {
    const x = 256 + s * ex, y = ey - st.eyeH * 0.5 - st.browY;
    const d = { angry: 22, focus: 16, calm: 4, wide: -14, sad: -14, whisper: 6 }[mood] || 0;
    g.fillStyle = st.brow; g.save(); g.translate(x, y + (mood === 'wide' ? -12 : 0)); g.rotate(-s * d * 0.012);
    rr(g, -st.eyeW * 0.6, -st.browH / 2 + (s < 0 ? d * 0.3 : d * 0.3), st.eyeW * 1.2, st.browH, st.browH / 2); g.fill(); g.restore();
  }
  // scar over the character's left eye (screen right)
  if (st.scar) { g.strokeStyle = 'rgba(150,70,60,0.85)'; g.lineWidth = 9; g.lineCap = 'round'; const x = 256 + ex; g.beginPath(); g.moveTo(x - 30, ey - 95); g.lineTo(x + 26, ey + 70); g.stroke(); g.lineWidth = 5; for (const k of [0.25, 0.5, 0.75]) { const px = lerp(x - 30, x + 26, k), py = lerp(ey - 95, ey + 70, k); g.beginPath(); g.moveTo(px - 14, py + 4); g.lineTo(px + 14, py - 4); g.stroke(); } }
  // mouth
  const mo = clamp(f.mouth || 0), my = st.mouthY;
  g.lineCap = 'round';
  if (mo < 0.08) {
    g.strokeStyle = '#5a2a22'; g.lineWidth = 8; g.beginPath();
    if (mood === 'smile' || mood === 'calm') { g.moveTo(226, my); g.quadraticCurveTo(256, my + 14, 286, my); }
    else if (mood === 'angry' || mood === 'sad') { g.moveTo(230, my + 6); g.quadraticCurveTo(256, my - 6, 282, my + 6); }
    else if (mood === 'wide') { g.fillStyle = '#4a1a18'; g.ellipse(256, my, 14, 18, 0, 0, 7); g.fill(); g.stroke(); return; }
    else { g.moveTo(236, my); g.lineTo(276, my); }
    g.stroke(); return;
  }
  g.fillStyle = '#4a1418'; g.strokeStyle = '#3a1010'; g.lineWidth = 6;
  const w = 26 + mo * 22 + (mood === 'angry' ? 16 : 0), h = 10 + mo * 46;
  rr(g, 256 - w, my - h * 0.3, w * 2, h, Math.min(w, h) * 0.6); g.fill(); g.stroke();
  g.save(); g.clip(); g.fillStyle = '#d8606a'; g.beginPath(); g.ellipse(256, my + h * 0.75, w * 0.6, h * 0.35, 0, 0, 7); g.fill(); g.restore();
}

// ───────────── figure ─────────────
export class Fig {
  constructor(scene, def) {
    this.def = def; this.root = group(scene);
    const R = this.root, j = (this.j = {});
    j.hips = group(R, [0, 0.8, 0]);
    j.torso = group(j.hips, [0, 0, 0]);
    j.neck = group(j.torso, [0, 0.82, 0]);
    j.head = group(j.neck, [0, 0, 0]);
    for (const [n, x] of [['l', 1], ['r', -1]]) {
      j[n + 'Arm'] = group(j.torso, [x * 0.6, 0.74, 0]);
      j[n + 'Hand'] = group(j[n + 'Arm'], [0, -0.76, 0.02]);
      j[n + 'Leg'] = group(j.hips, [x * 0.2, 0.02, 0]);
    }
    this.face = { mood: 'neutral', eyes: 1, mouth: 0, lookX: 0, lookY: 0, glow: 0 };
    this.faceTex = canvasTex(512, 512, () => {});
    this.faceMesh = mesh(new THREE.PlaneGeometry(0.74, 0.74), new THREE.MeshBasicMaterial({ map: this.faceTex, transparent: true, toneMapped: false }), j.head, [0, 0.4, 0.404], { cast: false, recv: false });
    this.faceMesh.renderOrder = 2;
    this._fk = '';
    def.build(this);
    if (!def.noFace) this.paint(); else this.faceMesh.visible = false;
  }
  limb(parent, w, h, d, mat, y0 = 0) { return block(w, h, d, mat, parent, [0, y0 - h / 2, 0], { r: 0.05 }); }
  paint() {
    if (this.def.noFace) return;
    const f = this.face, k = [f.mood, (f.eyes ?? 1).toFixed(2), f.mouth.toFixed(2), f.lookX.toFixed(2), f.lookY.toFixed(2), f.glow.toFixed(2)].join('|');
    if (k === this._fk) return; this._fk = k;
    paintFace(this.faceTex.userData.g, f, this.def.face); this.faceTex.needsUpdate = true;
  }
  pose(p = {}, t = 0, o = {}) {
    const j = this.j;
    for (const n of ['torso', 'head', 'lArm', 'rArm', 'lLeg', 'rLeg', 'hips']) { const v = p[n]; j[n].rotation.set(v ? v[0] : 0, v ? v[1] : 0, v ? v[2] : 0); }
    j.hips.position.y = 0.8 + (p.hipY || 0);
    const br = Math.sin(t * 2.2 + (this.def.seed || 0)) * 0.012; j.torso.rotation.x += br; j.head.rotation.x -= br * 0.5;
    if (o.walk) { const ph = t * 7, a = 0.5 * o.walk; j.lLeg.rotation.x += Math.sin(ph) * a; j.rLeg.rotation.x -= Math.sin(ph) * a; j.lArm.rotation.x -= Math.sin(ph) * a * 0.7; j.rArm.rotation.x += Math.sin(ph) * a * 0.7; j.hips.position.y += Math.abs(Math.cos(ph)) * 0.03; }
    if (o.talk) { j.head.rotation.x += Math.sin(t * 9) * 0.03 * o.talk; j.head.rotation.z += Math.sin(t * 5.1) * 0.02 * o.talk; }
    if (o.shiver) { j.head.rotation.z += Math.sin(t * 40) * 0.025 * o.shiver; j.torso.rotation.z += Math.sin(t * 37) * 0.01 * o.shiver; }
    if (this.beard) this.beard.position.y = this.beardY - (this.face.mouth || 0) * 0.035;
  }
  place(x, y, z, ry = 0) { this.root.position.set(x, y, z); this.root.rotation.y = ry; return this; }
  setVisible(v) { this.root.visible = v; }
  blinkAt(t) { const p = (t + (this.def.seed || 0) * 1.37) % 3.9; return p < 0.14 ? Math.abs(p - 0.07) / 0.07 : 1; }
}

// ───────────── textures ─────────────
const chopanTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#23307a'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 22) { g.fillStyle = '#1b2563'; g.fillRect(x, 0, 8, h); }
  g.fillStyle = 'rgba(120,140,230,0.25)'; for (let x = 11; x < w; x += 22) g.fillRect(x, 0, 2, h);
});
const chopanFront = canvasTex(256, 256, (g, w, h) => {
  g.drawImage(chopanTex.userData.canvas, 0, 0);
  g.fillStyle = '#f2efe6'; g.fillRect(w * 0.42, 0, w * 0.16, h); // shirt
  g.fillStyle = '#e8b43a'; g.fillRect(w * 0.36, 0, w * 0.06, h); g.fillRect(w * 0.58, 0, w * 0.06, h);
  g.fillStyle = '#b07a18'; g.fillRect(w * 0.36, 0, 3, h); g.fillRect(w * 0.64 - 3, 0, 3, h);
  for (let y = 10; y < h; y += 28) { g.fillStyle = '#fff3c0'; g.beginPath(); g.arc(w * 0.39, y, 3, 0, 7); g.arc(w * 0.61, y, 3, 0, 7); g.fill(); }
});
const skirtFront = canvasTex(256, 128, (g, w, h) => {
  g.drawImage(chopanTex.userData.canvas, 0, 0, w, h * 2);
  g.fillStyle = '#e8b43a'; g.fillRect(w * 0.47, 0, w * 0.06, h); g.fillRect(0, h - 16, w, 16);
  g.fillStyle = '#0f1640'; g.fillRect(w * 0.5 - 1, 0, 2, h);
});
const skirtSide = canvasTex(256, 128, (g, w, h) => { g.drawImage(chopanTex.userData.canvas, 0, 0, w, h * 2); g.fillStyle = '#e8b43a'; g.fillRect(0, h - 16, w, 16); });
const sallaTex = canvasTex(256, 128, (g, w, h) => {
  g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(150,150,165,0.55)'; g.lineWidth = 4; for (let x = -h; x < w + h; x += 26) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h * 0.7, h); g.stroke(); }
}, { repeat: [2, 1] });
const sashTex = canvasTex(128, 32, (g, w, h) => { g.fillStyle = '#b81f2e'; g.fillRect(0, 0, w, h); g.fillStyle = '#e03a44'; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 5, h); g.fillStyle = '#f0c04a'; g.fillRect(0, 2, w, 3); g.fillRect(0, h - 5, w, 3); }, { repeat: [3, 1] });
const cuffMat = plastic(0xe8b43a, { rough: 0.3, metal: 0.4 });
function sixMat(front, side, top = side) { return [side, side, top, top, front, side]; } // +x -x +y -y +z -z

// ───────────── props ─────────────
export function makeTeapot(parent) {
  const G = group(parent);
  const body = canvasTex(1024, 256, (g, w, h) => {
    g.fillStyle = '#f7f9fc'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1f4fb4'; g.fillRect(0, h * 0.06, w, 10); g.fillRect(0, h * 0.86, w, 10);
    for (let i = 0; i < 6; i++) { // paxta (cotton boll) motif
      const cx = i * w / 6 + w / 12, cy = h * 0.48; g.save(); g.translate(cx, cy);
      g.fillStyle = '#1f4fb4'; for (let k = 0; k < 4; k++) { g.save(); g.rotate(k * Math.PI / 2); g.beginPath(); g.ellipse(0, -30, 18, 30, 0, 0, 7); g.fill(); g.restore(); }
      g.fillStyle = '#f7f9fc'; g.beginPath(); g.arc(0, 0, 14, 0, 7); g.fill(); g.fillStyle = '#3c7be0'; g.beginPath(); g.arc(0, 0, 7, 0, 7); g.fill();
      g.restore();
      g.fillStyle = '#3c7be0'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(cx + w / 12, h * 0.25 + k * 50, 5, 0, 7); g.fill(); }
    }
  });
  const crack = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); });
  const mat = new THREE.MeshStandardMaterial({ color: 0xd8dde6, map: body, roughness: 0.22, metalness: 0.0, emissive: 0xffc23a, emissiveMap: crack, emissiveIntensity: 0 });
  const prof = [[0.001, 0], [0.13, 0.005], [0.2, 0.06], [0.225, 0.15], [0.205, 0.24], [0.14, 0.3], [0.1, 0.31]].map(([r, y]) => new THREE.Vector2(r, y));
  const bm = mesh(new THREE.LatheGeometry(prof, 48), mat, G, [0, 0, 0]);
  const lidG = group(G, [0, 0.325, 0]);
  mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.03, 32), plastic(0x1f4fb4, { rough: 0.2 }), lidG, [0, 0, 0]);
  mesh(new THREE.SphereGeometry(0.035, 16, 12), plastic(0xf7f9fc, { rough: 0.2 }), lidG, [0, 0.03, 0]);
  const sp = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.1, 0.19), new THREE.Vector3(0, 0.16, 0.29), new THREE.Vector3(0, 0.26, 0.36), new THREE.Vector3(0, 0.3, 0.4)]);
  const spout = mesh(new THREE.TubeGeometry(sp, 20, 0.032, 12), plastic(0xf7f9fc, { rough: 0.2 }), G);
  const hd = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.25, -0.17), new THREE.Vector3(0, 0.3, -0.3), new THREE.Vector3(0, 0.15, -0.33), new THREE.Vector3(0, 0.06, -0.2)]);
  mesh(new THREE.TubeGeometry(hd, 20, 0.025, 10), plastic(0x1f4fb4, { rough: 0.2 }), G);
  const crackGlow = glow(0xffb020, 0.3, G, [-0.24, 0.16, 0], 0);
  G.userData = { mat, crack, lid: lidG, crackGlow, spoutTip: new THREE.Vector3(0, 0.3, 0.4) };
  G.setCrack = (k) => { // k 0..1 grows the crack; glows
    const g = crack.userData.g, w = 1024, h = 256; g.fillStyle = '#000'; g.fillRect(0, 0, w, h); crackGlow.material.opacity = 0;
    if (k > 0) {
      const r = mulberry32(9), pts = [[w * 0.75, h * 0.08]]; for (let i = 0; i < 9; i++) { const p = pts[pts.length - 1]; pts.push([p[0] + (r() - 0.5) * 70, p[1] + h * 0.095]); }
      const n = Math.min(pts.length - 1, Math.max(1, Math.floor(k * (pts.length - 1))));
      const wide = Math.max(0, k - 1); g.strokeStyle = '#fff'; g.lineWidth = 14 + wide * 22; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i <= n; i++) g.lineTo(...pts[i]); g.stroke();
      g.lineWidth = 7; if (n > 4) { g.beginPath(); g.moveTo(...pts[4]); g.lineTo(pts[4][0] + 46, pts[4][1] + 34); g.stroke(); }
      if (wide > 0) { const r2 = mulberry32(21); g.lineWidth = 6 + wide * 8; for (let b = 0; b < Math.ceil(wide * 5); b++) { const p = pts[1 + Math.floor(r2() * 8)]; g.beginPath(); g.moveTo(...p); g.lineTo(p[0] + (r2() - 0.5) * 140 * wide, p[1] + (r2() - 0.3) * 60); g.stroke(); } }
      crackGlow.material.opacity = Math.min(0.6, k * 0.9); crackGlow.scale.setScalar(0.3 + wide * 0.12);
    }
    crack.needsUpdate = true;
  };
  return G;
}
export function makeCup(parent) {
  const t = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#f7f9fc'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f4fb4'; g.fillRect(0, 6, w, 6); for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(i * w / 6 + 20, 38, 9, 0, 7); g.fill(); } });
  const prof = [[0.001, 0], [0.05, 0.002], [0.08, 0.03], [0.1, 0.09], [0.095, 0.092]].map(([r, y]) => new THREE.Vector2(r, y));
  const G = group(parent); mesh(new THREE.LatheGeometry(prof, 32), new THREE.MeshStandardMaterial({ map: t, roughness: 0.18, side: THREE.DoubleSide }), G);
  const tea = mesh(new THREE.CircleGeometry(0.088, 32), plastic(0xc0722a, { rough: 0.1 }), G, [0, 0.075, 0], { rot: [-Math.PI / 2, 0, 0] });
  G.userData.tea = tea; return G;
}
export function makeBroom(parent) {
  const G = group(parent);
  mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.3, 10), plastic(0x8a5a2a), G, [0, 0.0, 0]);
  const b = mesh(new THREE.ConeGeometry(0.2, 0.55, 10, 1, true), plastic(0xd9b45a, { rough: 0.8, side: THREE.DoubleSide }), G, [0, -0.85, 0], { rot: [Math.PI, 0, 0] });
  mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 10), plastic(0xb81f2e), G, [0, -0.6, 0]);
  return G;
}

// ───────────── cast ─────────────
export function buildCast(scene) {
  const C = {};
  const skinB = plastic(0xe0ad84, { rough: 0.38 });
  // SOBIR BOBO — new look: white salla, long grey beard, scar over his left eye, indigo chopon with gold trim, red sash.
  C.bobo = new Fig(scene, {
    seed: 1, name: 'Sobir bobo',
    face: { skin: '#e0ad84', iris: ['#2a1a10', '#5a3a22', '#8a6040'], lash: '#2a1a14', lashW: 9, brow: '#d9dce2', browH: 22, browY: 20, eyeX: 92, eyeY: 236, eyeW: 92, eyeH: 74, mouthY: 352, old: true, scar: true, blush: 0.12 },
    build(ch) {
      const j = ch.j, cm = plastic(0xffffff, { map: chopanTex, rough: 0.55 });
      block(0.84, 0.84, 0.44, sixMat(plastic(0xffffff, { map: chopanFront, rough: 0.55 }), cm), j.torso, [0, 0.42, 0], { r: 0.05 });
      block(0.9, 0.13, 0.5, plastic(0xffffff, { map: sashTex, rough: 0.5 }), j.torso, [0, 0.08, 0], { r: 0.04 });
      const knot = block(0.14, 0.26, 0.06, plastic(0xb81f2e), j.torso, [0.22, -0.06, 0.25], { r: 0.03, rot: [0, 0, 0.15] });
      block(0.9, 0.56, 0.5, sixMat(plastic(0xffffff, { map: skirtFront, rough: 0.55 }), plastic(0xffffff, { map: skirtSide, rough: 0.55 })), j.hips, [0, -0.26, 0], { r: 0.05 });
      block(0.8, 0.8, 0.8, skinB, j.head, [0, 0.4, 0], { r: 0.1 });
      // beard + mustache (grey)
      const grey = plastic(0xd2d5da, { rough: 0.6 }); ch.greyMat = grey;
      ch.beard = block(0.62, 0.5, 0.16, grey, j.head, [0, 0.0, 0.36], { r: 0.07 }); ch.beardY = 0.0;
      block(0.3, 0.2, 0.12, grey, ch.beard, [0, -0.3, 0], { r: 0.05 });
      for (const s of [-1, 1]) block(0.2, 0.08, 0.06, grey, j.head, [s * 0.13, 0.2, 0.42], { r: 0.03, rot: [0, 0, s * -0.3] });
      for (const s of [-1, 1]) block(0.08, 0.36, 0.3, grey, j.head, [s * 0.41, 0.22, 0.12], { r: 0.03 }); // side whiskers
      // salla (turban) + kulloh top + gold pin
      const sal = plastic(0xffffff, { map: sallaTex, rough: 0.6 });
      block(0.92, 0.26, 0.92, sal, j.head, [0, 0.86, 0], { r: 0.1 });
      block(0.84, 0.2, 0.84, sal, j.head, [0, 1.06, -0.02], { r: 0.09, rot: [0, 0.2, 0.04] });
      block(0.5, 0.12, 0.5, plastic(0x23307a), j.head, [0, 1.19, -0.02], { r: 0.05 });
      block(0.1, 0.12, 0.04, plastic(0xe8b43a, { rough: 0.2, metal: 0.6, emissive: 0x3a2200 }), j.head, [0, 0.9, 0.47], { r: 0.02 });
      ch.eyeGlow = [-1, 1].map((s) => glow(0xffc23a, 0.3, j.head, [s * 0.133, 0.429, 0.44], 0));
      for (const n of ['l', 'r']) {
        ch.limb(j[n + 'Arm'], 0.36, 0.64, 0.38, cm, 0.08);
        block(0.38, 0.1, 0.4, cuffMat, j[n + 'Arm'], [0, -0.58, 0], { r: 0.03 });
        block(0.3, 0.26, 0.3, skinB, j[n + 'Arm'], [0, -0.74, 0], { r: 0.06 });
        ch.limb(j[n + 'Leg'], 0.38, 0.62, 0.4, plastic(0x2a2a34), 0);
        block(0.4, 0.2, 0.48, plastic(0x2a1a14, { rough: 0.3 }), j[n + 'Leg'], [0, -0.7, 0.04], { r: 0.05 });
      }
    },
  });
  // GUARDS — helmets, brown-red tunics, scared faces
  for (const [k, seed, skin] of [['g1', 2, 0xd99a6c], ['g2', 3, 0xc78a5e]]) {
    const sk = plastic(skin, { rough: 0.38 });
    C[k] = new Fig(scene, {
      seed, name: 'Qorovul',
      face: { skin: '#' + skin.toString(16), iris: ['#3a1e0e', '#8a4a20', '#d0903a'], lash: '#22140e', lashW: 10, brow: '#2a1810', browH: 14, browY: 22, eyeX: 96, eyeY: 250, eyeW: 96, eyeH: 112, mouthY: 372, blush: 0.25 },
      build(ch) {
        const j = ch.j, tun = plastic(0x8a2a22, { rough: 0.5 }), steel = plastic(0x9aa3ad, { rough: 0.25, metal: 0.8 });
        block(0.84, 0.84, 0.44, tun, j.torso, [0, 0.42, 0], { r: 0.05 });
        block(0.6, 0.5, 0.06, steel, j.torso, [0, 0.5, 0.23], { r: 0.03 });
        block(0.9, 0.12, 0.48, plastic(0x3a2418), j.torso, [0, 0.06, 0], { r: 0.03 });
        block(0.8, 0.8, 0.8, sk, j.head, [0, 0.4, 0], { r: 0.1 });
        block(0.92, 0.3, 0.92, steel, j.head, [0, 0.86, 0], { r: 0.08 });
        block(1.0, 0.06, 1.0, steel, j.head, [0, 0.73, 0], { r: 0.03 });
        mesh(new THREE.ConeGeometry(0.06, 0.22, 8), steel, j.head, [0, 1.12, 0]);
        block(0.08, 0.26, 0.06, steel, j.head, [0, 0.62, 0.43], { r: 0.02 });
        for (const n of ['l', 'r']) {
          ch.limb(j[n + 'Arm'], 0.36, 0.6, 0.38, tun, 0.08);
          block(0.3, 0.3, 0.3, sk, j[n + 'Arm'], [0, -0.7, 0], { r: 0.06 });
          ch.limb(j[n + 'Leg'], 0.38, 0.8, 0.4, plastic(0x2e2a30), 0);
        }
      },
    });
  }
  // SHADOW WARRIORS — black glossy blocks, red cracks, red eye slits, swords
  const crackTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const r = mulberry32(4); g.strokeStyle = '#fff'; g.lineWidth = 3;
    for (let i = 0; i < 7; i++) { let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); }
  });
  C.warriors = [];
  for (let i = 0; i < 3; i++) {
    const w = new Fig(scene, {
      seed: 5 + i, noFace: true, name: 'Jangchi',
      build(ch) {
        const j = ch.j, blk = plastic(0x0e0c14, { rough: 0.5, emissive: 0xff2a1a, emissiveMap: crackTex, ei: 1.6 });
        block(0.9, 0.88, 0.46, blk, j.torso, [0, 0.44, 0], { r: 0.05 });
        for (const s of [-1, 1]) block(0.42, 0.22, 0.52, blk, j.torso, [s * 0.58, 0.8, 0], { r: 0.05, rot: [0, 0, s * -0.2] });
        block(0.8, 0.8, 0.8, blk, j.head, [0, 0.4, 0], { r: 0.1 });
        const hornM = plastic(0x0e0c14, { rough: 0.2 });
        for (const s of [-1, 1]) { const h = mesh(new THREE.ConeGeometry(0.08, 0.5, 6), hornM, j.head, [s * 0.32, 0.95, 0], { rot: [0, 0, s * -0.45] }); }
        const eyeM = basic(0xff3020, { toneMapped: false });
        for (const s of [-1, 1]) { block(0.2, 0.06, 0.04, eyeM, j.head, [s * 0.16, 0.45, 0.41], { r: 0.02, rot: [0, 0, s * 0.25], cast: false }); glow(0xff2a10, 0.42, j.head, [s * 0.16, 0.45, 0.46], 0.9); }
        for (const n of ['l', 'r']) {
          ch.limb(j[n + 'Arm'], 0.36, 0.8, 0.38, blk, 0.08);
          ch.limb(j[n + 'Leg'], 0.4, 0.8, 0.42, blk, 0);
        }
        const sw = group(j.rHand, [0, 0, 0.05]); sw.rotation.x = Math.PI / 2;
        block(0.1, 0.3, 0.1, plastic(0x3a1a14), sw, [0, 0, 0], { r: 0.02 });
        block(0.34, 0.06, 0.12, plastic(0x222228, { metal: 0.7, rough: 0.3 }), sw, [0, 0.17, 0], { r: 0.02 });
        block(0.1, 1.5, 0.03, plastic(0x18141c, { metal: 0.6, rough: 0.2, emissive: 0xff2010, ei: 0.3 }), sw, [0, 0.95, 0], { r: 0.01 });
        ch.sword = sw;
      },
    });
    w.face.mood = 'angry';
    C.warriors.push(w);
  }
  C.bobo.setYoung = (y) => { // flashback: black beard, no wrinkles/scar
    const f = C.bobo.def.face; C.bobo.greyMat.color.set(y ? 0x2a1e18 : 0xd2d5da); f.brow = y ? '#2a1a14' : '#d9dce2'; f.old = !y; f.scar = !y; C.bobo._fk = '';
  };
  C.all = [C.bobo, C.g1, C.g2, ...C.warriors];
  return C;
}
