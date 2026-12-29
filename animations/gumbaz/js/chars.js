// Ko'k Gumbaz Siri — anime characters: painted faces, toon bodies, simple rigs, poses.
import { THREE, toon, basic, ink, sphere, mesh, group, capsuleGeo, canvasTex, SG, glow, sparkTex, clamp, lerp, noise1, hash } from './core.js';

const INK = 0x2a1712;
const PX = 1024 / 360; // face canvas px per degree (equirect 1024x512)
const FX = 256, FY = 256; // face centre (u=0.25 → +z, equator)

// ───────────────────────── face painting ─────────────────────────
function eye(g, x, y, w, h, side, f, st) {
  // side: -1 = screen-left eye, +1 = screen-right eye
  const open = clamp(f.open);
  const mood = f.mood;
  if (st.oldEyes && mood !== 'surprised' && mood !== 'amazed') {
    g.strokeStyle = st.lash; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath();
    if (open < 0.25 || mood === 'happy' || mood === 'proud') { g.arc(x, y + 6, w * 0.45, Math.PI * 1.1, Math.PI * 1.9); }
    else { g.moveTo(x - w * 0.45, y); g.quadraticCurveTo(x, y - h * 0.25 * open - 4, x + w * 0.45, y); }
    g.stroke(); return;
  }
  if (mood === 'happy' && f.open > 0.5 && f.closedSmile || open < 0.12) {
    g.strokeStyle = st.lash; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath();
    if (mood === 'happy' || mood === 'laugh') g.arc(x, y + h * 0.15, w * 0.42, Math.PI * 1.12, Math.PI * 1.88);
    else { g.moveTo(x - w * 0.5, y + 4); g.quadraticCurveTo(x, y + h * 0.18, x + w * 0.5, y + 4); }
    g.stroke(); return;
  }
  const sc = (mood === 'surprised' || mood === 'amazed') ? 1.12 : 1;
  const ew = w * sc, eh = h * sc * (0.35 + 0.65 * open);
  // lid tilt: inner corner up (sad/worried) or down (determined/impatient)
  const tilt = { sad: -0.32, worried: -0.26, determined: 0.3, impatient: 0.22, angry: 0.4 }[mood] || 0;
  const inner = -side; // inner corner is toward face centre
  g.save();
  g.beginPath(); g.ellipse(x, y, ew / 2, eh / 2, 0, 0, Math.PI * 2); g.clip();
  g.fillStyle = '#fbfbff'; g.fillRect(x - ew, y - eh, ew * 2, eh * 2);
  const ix = x + f.lookX * ew * 0.18, iy = y + f.lookY * eh * 0.12 + eh * 0.04;
  const iw = ew * 0.74, ih = eh * 0.86;
  const gr = g.createLinearGradient(0, iy - ih / 2, 0, iy + ih / 2);
  gr.addColorStop(0, st.iris[0]); gr.addColorStop(0.55, st.iris[1]); gr.addColorStop(1, st.iris[2]);
  g.fillStyle = gr; g.beginPath(); g.ellipse(ix, iy, iw / 2, ih / 2, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(10,6,20,0.92)'; g.beginPath(); g.ellipse(ix, iy + ih * 0.04, iw * 0.24, ih * 0.27, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x - ew, y - eh / 2, ew * 2, eh * 0.2);
  g.fillStyle = '#fff';
  g.beginPath(); g.ellipse(ix - iw * 0.2 * side, iy - ih * 0.2, iw * 0.17, ih * 0.13, -0.5, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(ix + iw * 0.2 * side, iy + ih * 0.22, iw * 0.07, 0, Math.PI * 2); g.fill();
  if (mood === 'amazed') { g.fillStyle = 'rgba(255,255,255,0.9)'; star(g, ix, iy, iw * 0.2); }
  // lid
  if (tilt) {
    g.fillStyle = st.skin; g.beginPath();
    const yi = y - eh / 2 + eh * Math.max(0, tilt) * 0.7, yo = y - eh / 2 + eh * Math.max(0, -tilt) * 0.7;
    g.moveTo(x + inner * ew / 2, yi); g.lineTo(x - inner * ew / 2, yo); g.lineTo(x - inner * ew, y - eh); g.lineTo(x + inner * ew, y - eh); g.fill();
  }
  g.restore();
  // lashes
  g.strokeStyle = st.lash; g.lineCap = 'round';
  g.lineWidth = st.lashW;
  const ti = Math.max(0, tilt) * eh * 0.7, to = Math.max(0, -tilt) * eh * 0.7;
  g.beginPath();
  g.moveTo(x + inner * ew * 0.52, y - eh * 0.28 + ti);
  g.quadraticCurveTo(x, y - eh * 0.62 + (ti + to) * 0.5, x - inner * ew * 0.55, y - eh * 0.3 + to);
  g.stroke();
  if (st.lashFlick) { g.beginPath(); g.moveTo(x - inner * ew * 0.5, y - eh * 0.32 + to); g.lineTo(x - inner * ew * 0.72, y - eh * 0.45 + to); g.stroke(); }
  g.lineWidth = 3; g.beginPath(); g.moveTo(x - ew * 0.3, y + eh * 0.5); g.quadraticCurveTo(x, y + eh * 0.56, x + ew * 0.3, y + eh * 0.5); g.stroke();
}
function star(g, x, y, r) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.35 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); }

function brow(g, x, y, len, side, mood, st) {
  const inner = -side;
  const d = { sad: -14, worried: -12, determined: 12, impatient: 9, angry: 16, surprised: -10, amazed: -10 }[mood] || 0;
  const lift = (mood === 'surprised' || mood === 'amazed') ? -10 : 0;
  g.strokeStyle = st.brow; g.lineWidth = st.browW; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x + inner * len / 2, y + d + lift); g.quadraticCurveTo(x, y - 6 + lift, x - inner * len / 2, y + lift - d * 0.2); g.stroke();
}

function mouth(g, x, y, f, st) {
  const o = clamp(f.mouth), mood = f.mood;
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (o < 0.08) {
    g.strokeStyle = '#5a2a22'; g.lineWidth = 5; g.beginPath();
    if (mood === 'happy' || mood === 'proud' || mood === 'laugh' || mood === 'amazed') { g.moveTo(x - 20, y - 3); g.quadraticCurveTo(x, y + 12, x + 20, y - 3); }
    else if (mood === 'sad' || mood === 'worried') { g.moveTo(x - 14, y + 5); g.quadraticCurveTo(x, y - 5, x + 14, y + 5); }
    else if (mood === 'determined' || mood === 'impatient') { g.moveTo(x - 16, y); g.lineTo(x + 16, y + 1); }
    else { g.moveTo(x - 12, y); g.quadraticCurveTo(x, y + 5, x + 12, y); }
    g.stroke(); return;
  }
  const happy = mood === 'happy' || mood === 'laugh' || mood === 'proud' || mood === 'amazed';
  const w = 16 + o * 14 + (happy ? 8 : 0), h = 6 + o * 30;
  g.fillStyle = '#6b1f24'; g.strokeStyle = '#4a1a16'; g.lineWidth = 4;
  g.beginPath();
  if (happy) { g.moveTo(x - w, y - h * 0.2); g.quadraticCurveTo(x, y - h * 0.35, x + w, y - h * 0.2); g.quadraticCurveTo(x + w * 0.6, y + h, x, y + h); g.quadraticCurveTo(x - w * 0.6, y + h, x - w, y - h * 0.2); }
  else g.ellipse(x, y + h * 0.3, w * 0.75, h * 0.6, 0, 0, Math.PI * 2);
  g.fill(); g.stroke();
  g.save(); g.clip(); g.fillStyle = '#e86a70'; g.beginPath(); g.ellipse(x, y + h * 0.95, w * 0.55, h * 0.4, 0, 0, Math.PI * 2); g.fill(); g.restore();
}

export function paintFace(g, f, st) {
  g.fillStyle = st.skin; g.fillRect(0, 0, 1024, 512);
  // soft cheek shading
  if (f.blush > 0) {
    g.fillStyle = `rgba(255,110,120,${0.35 * f.blush})`;
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(FX + s * 30 * PX, FY + 13 * PX, 15 * PX * 0.7, 6 * PX * 0.7, 0, 0, Math.PI * 2); g.fill(); }
  }
  const ey = FY + st.eyeY * PX, ex = st.eyeX * PX;
  for (const s of [-1, 1]) eye(g, FX + s * ex, ey, st.eyeW * PX, st.eyeH * PX, s, f, st);
  for (const s of [-1, 1]) brow(g, FX + s * ex * 1.02, ey - st.browY * PX, st.eyeW * PX * 1.05, s, f.mood, st);
  if (!st.noNose) { g.strokeStyle = 'rgba(150,80,60,0.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(FX + 2, FY + 9 * PX); g.lineTo(FX - 3, FY + 11 * PX); g.stroke(); }
  if (!st.noMouth) mouth(g, FX, FY + st.mouthY * PX, f, st);
  if (f.tear > 0) {
    g.fillStyle = `rgba(150,210,255,${0.9 * f.tear})`;
    for (const s of [-1, 1]) { const x = FX + s * ex * 1.05, y0 = ey + st.eyeH * PX * 0.4; g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + 9, y0 + 30 * f.tear, x, y0 + 40 * f.tear); g.quadraticCurveTo(x - 9, y0 + 30 * f.tear, x, y0); g.fill(); }
  }
  if (f.sweat > 0) {
    g.fillStyle = `rgba(170,220,255,${f.sweat})`; g.strokeStyle = `rgba(60,110,160,${f.sweat})`; g.lineWidth = 3;
    const x = FX + 42 * PX, y = FY - 22 * PX; g.beginPath(); g.moveTo(x, y - 30); g.quadraticCurveTo(x + 16, y + 6, x, y + 14); g.quadraticCurveTo(x - 16, y + 6, x, y - 30); g.fill(); g.stroke();
  }
  if (st.extra) st.extra(g, f);
}

// ───────────────────────── rig ─────────────────────────
const J = ['hips', 'spine', 'chest', 'neck', 'head', 'lUp', 'lLo', 'lHand', 'rUp', 'rLo', 'rHand', 'lTh', 'lSh', 'lFt', 'rTh', 'rSh', 'rFt'];
export const POSES = {
  stand: {},
  relaxed: { lUp: [0, 0, 0.12], rUp: [0, 0, -0.12], lLo: [-0.15, 0, 0], rLo: [-0.15, 0, 0] },
  handsHips: { lUp: [0.1, 0, 0.75], lLo: [-1.9, 0.4, 0], rUp: [0.1, 0, -0.75], rLo: [-1.9, -0.4, 0], chest: [-0.06, 0, 0] },
  point: { rUp: [-1.45, 0.25, -0.1], rLo: [-0.1, 0, 0], lUp: [0, 0, 0.15], chest: [0, -0.1, 0] },
  reachUp: { rUp: [-2.85, 0, 0.05], rLo: [-0.1, 0, 0], lUp: [-0.4, 0, 0.35], spine: [-0.1, 0, 0], chest: [-0.12, 0, 0], head: [-0.35, 0, 0], tiptoe: 1 },
  cup: { lUp: [-1.1, 0, 0.55], lLo: [-1.9, 0, 0.3], rUp: [-1.1, 0, -0.55], rLo: [-1.9, 0, -0.3], head: [-0.1, 0, 0], chest: [-0.06, 0, 0] },
  fist: { rUp: [-0.5, 0, -0.35], rLo: [-2.1, 0.3, 0], lUp: [0, 0, 0.18], lLo: [-0.6, 0, 0], chest: [-0.08, 0.1, 0], head: [-0.08, 0, 0] },
  bothFists: { rUp: [-0.35, 0, -0.45], rLo: [-2.2, 0.3, 0], lUp: [-0.35, 0, 0.45], lLo: [-2.2, -0.3, 0], chest: [-0.06, 0, 0] },
  armsCross: { lUp: [-0.55, 0.3, 0.35], lLo: [-1.9, 1.15, 0], rUp: [-0.55, -0.3, -0.35], rLo: [-1.9, -1.15, 0], chest: [-0.05, 0, 0] },
  hold: { lUp: [-0.8, 0, 0.12], lLo: [-0.9, 0, 0], rUp: [-0.8, 0, -0.12], rLo: [-0.9, 0, 0] },
  offer: { lUp: [-1.15, 0, 0.15], lLo: [-0.5, 0, 0], rUp: [-1.15, 0, -0.15], rLo: [-0.5, 0, 0], chest: [0.05, 0, 0] },
  cheer: { lUp: [-2.7, 0, 0.45], lLo: [-0.3, 0, 0], rUp: [-2.7, 0, -0.45], rLo: [-0.3, 0, 0], head: [-0.2, 0, 0] },
  gesture: { rUp: [-0.9, 0.3, -0.35], rLo: [-1.2, 0, 0], lUp: [-0.5, 0, 0.3], lLo: [-1.0, 0, 0] },
  shrug: { lUp: [-0.2, 0, 0.6], lLo: [-1.3, 0, 0], rUp: [-0.2, 0, -0.6], rLo: [-1.3, 0, 0], head: [0, 0, 0.12] },
  sitFloor: { hipY: -0.52, lTh: [-1.5, 0.2, 0.15], lSh: [1.5, 0, 0], rTh: [-1.5, -0.2, -0.15], rSh: [1.5, 0, 0], lUp: [-0.35, 0, 0.3], lLo: [-0.6, 0, 0], rUp: [-0.35, 0, -0.3], rLo: [-0.6, 0, 0] },
  sadSit: { hipY: -0.52, lTh: [-1.9, 0.15, 0.1], lSh: [2.2, 0, 0], rTh: [-1.9, -0.15, -0.1], rSh: [2.2, 0, 0], lUp: [-0.9, 0, 0.25], lLo: [-1.2, 0, 0], rUp: [-0.9, 0, -0.25], rLo: [-1.2, 0, 0], spine: [0.35, 0, 0], head: [0.4, 0, 0] },
  sitBack: { hipY: -0.5, lTh: [-1.3, 0.25, 0.2], lSh: [0.9, 0, 0], rTh: [-1.3, -0.25, -0.2], rSh: [0.9, 0, 0], lUp: [0.6, 0, 0.35], lLo: [-0.2, 0, 0], rUp: [0.6, 0, -0.35], rLo: [-0.2, 0, 0], spine: [-0.25, 0, 0] },
  kneel: { hipY: -0.32, lTh: [-1.4, 0, 0.1], lSh: [1.4, 0, 0], rTh: [0.1, 0, -0.05], rSh: [1.7, 0, 0], rFt: [0.6, 0, 0], spine: [0.15, 0, 0] },
  handOnShoulder: { rUp: [-1.25, 0.6, -0.1], rLo: [-0.5, 0, 0], lUp: [0, 0, 0.12] },
  peek: { spine: [0.25, 0, 0.1], chest: [0.15, 0, 0], lUp: [-1.2, 0, 0.3], lLo: [-1.4, 0, 0], rUp: [-1.2, 0, -0.3], rLo: [-1.4, 0, 0] },
  carry: { lUp: [-0.6, 0, 0.25], lLo: [-1.5, 0, 0.3], rUp: [-0.6, 0, -0.25], rLo: [-1.5, 0, -0.3] },
  tongs: { rUp: [-1.0, 0, -0.15], rLo: [-0.8, 0, 0], lUp: [-0.9, 0, 0.2], lLo: [-1.0, 0, 0], spine: [0.12, 0, 0] },
  doze: { hipY: -0.52, lTh: [-1.5, 0.2, 0.15], lSh: [1.5, 0, 0], rTh: [-1.5, -0.2, -0.15], rSh: [1.5, 0, 0], lUp: [-0.7, 0, 0.1], lLo: [-1.6, 0.8, 0], rUp: [-0.7, 0, -0.1], rLo: [-1.6, -0.8, 0], spine: [0.2, 0, 0], head: [0.25, 0, 0.15] },
};
export function blendPose(a, b, k) {
  const o = {};
  for (const j of [...J, 'hipY', 'tiptoe']) {
    const va = a[j], vb = b[j];
    if (va === undefined && vb === undefined) continue;
    if (j === 'hipY' || j === 'tiptoe') { o[j] = lerp(va || 0, vb || 0, k); continue; }
    const A = va || [0, 0, 0], B = vb || [0, 0, 0];
    o[j] = [lerp(A[0], B[0], k), lerp(A[1], B[1], k), lerp(A[2], B[2], k)];
  }
  return o;
}
const P = (n) => typeof n === 'string' ? (POSES[n] || {}) : n;

// ───────────────────────── character builder ─────────────────────────
export class Character {
  constructor(scene, def) {
    this.def = def; this.name = def.name;
    this.root = group(scene); const R = this.root;
    const s = def.size;
    this.hipH = s.thigh + s.shin + 0.04;
    this.j = {};
    const j = this.j;
    j.hips = group(R, [0, this.hipH, 0]);
    j.spine = group(j.hips, [0, 0.02, 0]);
    j.chest = group(j.spine, [0, s.torso * 0.5, 0]);
    j.neck = group(j.chest, [0, s.torso * 0.5, 0]);
    j.head = group(j.neck, [0, s.neck, 0]);
    const sw = s.shoulder;
    for (const [n, x] of [['l', sw], ['r', -sw]]) {
      j[n + 'Up'] = group(j.chest, [x, s.torso * 0.42, 0]);
      j[n + 'Lo'] = group(j[n + 'Up'], [0, -s.upper, 0]);
      j[n + 'Hand'] = group(j[n + 'Lo'], [0, -s.fore, 0]);
      const hx = x > 0 ? s.hipW : -s.hipW;
      j[n + 'Th'] = group(j.hips, [hx, 0, 0]);
      j[n + 'Sh'] = group(j[n + 'Th'], [0, -s.thigh, 0]);
      j[n + 'Ft'] = group(j[n + 'Sh'], [0, -s.shin, 0]);
    }
    // face canvas
    this.faceTex = canvasTex(1024, 512, () => {});
    this.face = { open: 1, mood: 'neutral', mouth: 0, lookX: 0, lookY: 0, blush: def.face.blush || 0, tear: 0, sweat: 0 };
    this._faceKey = '';
    def.build(this, s);
    this.j.head.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    this.meshes = [];
    R.traverse((o) => { if (o.isMesh && !o.userData.isOutline) this.meshes.push(o); });
    this.paint();
  }
  headMesh(r, sxyz, mat) {
    const m = sphere(r, mat, this.j.head, [0, r * 0.95, 0], sxyz);
    ink(m, 0.006); return m;
  }
  paint() {
    const f = this.face;
    const k = [f.open.toFixed(2), f.mood, f.mouth.toFixed(2), f.lookX.toFixed(2), f.lookY.toFixed(2), f.blush.toFixed(2), f.tear.toFixed(2), f.sweat.toFixed(2), f.closedSmile ? 1 : 0].join('|');
    if (k === this._faceKey) return;
    this._faceKey = k;
    paintFace(this.faceTex.userData.g, f, this.def.face);
    this.faceTex.needsUpdate = true;
  }
  pose(p, t = 0, o = {}) {
    // p: pose object; o: {walk, run, phase, talk, breathe, headTurn, bob}
    const j = this.j;
    for (const n of J) { const v = p[n]; j[n].rotation.set(v ? v[0] : 0, v ? v[1] : 0, v ? v[2] : 0); }
    let hipY = this.hipH + (p.hipY || 0) * this.hipH;
    const breathe = Math.sin(t * 2.4 + this.def.seed) * 0.012;
    j.chest.rotation.x += breathe * 0.6;
    if (o.run || o.walk) {
      const amp = o.run ? 1 : 0.45, ph = o.phase ?? t * (o.run ? 11 : 6.5);
      const sa = Math.sin(ph), ca = Math.cos(ph);
      j.lTh.rotation.x += -0.85 * amp * sa - 0.1 * amp; j.rTh.rotation.x += 0.85 * amp * sa - 0.1 * amp;
      j.lSh.rotation.x += amp * (0.25 + 0.9 * Math.max(0, -Math.sin(ph - 1.2)));
      j.rSh.rotation.x += amp * (0.25 + 0.9 * Math.max(0, Math.sin(ph - 1.2)));
      if (!o.armsBusy) {
        j.lUp.rotation.x += 0.75 * amp * sa; j.rUp.rotation.x += -0.75 * amp * sa;
        j.lLo.rotation.x += -0.7 * amp - 0.3; j.rLo.rotation.x += -0.7 * amp - 0.3;
        j.lUp.rotation.z += 0.12; j.rUp.rotation.z -= 0.12;
      }
      j.spine.rotation.x += 0.18 * amp; j.hips.rotation.y = 0.12 * amp * sa;
      j.chest.rotation.y = -0.18 * amp * sa;
      hipY += Math.abs(ca) * 0.05 * amp - 0.02 * amp;
    }
    if (p.tiptoe) { hipY += 0.07 * p.tiptoe; j.lFt.rotation.x += 0.6 * p.tiptoe; j.rFt.rotation.x += 0.6 * p.tiptoe; }
    if (o.talk) { j.head.rotation.x += Math.sin(t * 9) * 0.035 * o.talk; j.head.rotation.z += Math.sin(t * 5.3) * 0.02 * o.talk; }
    if (o.headTurn) j.neck.rotation.y += o.headTurn;
    if (o.headTilt) j.head.rotation.z += o.headTilt;
    if (o.lookDown) j.head.rotation.x += o.lookDown;
    j.hips.position.y = hipY + (o.bob || 0);
    j.head.rotation.x += breathe * 0.3;
  }
  place(x, y, z, rotY = 0) { this.root.position.set(x, y, z); this.root.rotation.y = rotY; return this; }
  setVisible(v) { this.root.visible = v; }
  blinkAt(t) { const p = (t + this.def.seed * 1.7) % 3.7; return p < 0.13 ? Math.abs(p - 0.065) / 0.065 : 1; }
}

// ───────────────────────── wardrobe helpers ─────────────────────────
function lathe(profile, seg = 40) {
  const g = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), seg, Math.PI, Math.PI * 2);
  g.computeVertexNormals(); return g;
}
function limb(parent, r, len, mat, inkW = 0.006) { const m = mesh(capsuleGeo(r, len), mat, parent); ink(m, inkW); return m; }
function shoe(parent, mat, s = 1) { const m = sphere(0.055 * s, mat, parent, [0, -0.02, 0.035 * s], [0.85, 0.6, 1.5]); ink(m, 0.005); return m; }
function hand(parent, mat, r = 0.042) { const m = sphere(r, mat, parent, [0, -0.02, 0], [0.9, 1.1, 0.8]); ink(m, 0.004); return m; }
function stripes(cols, w = 512, h = 64, dir = 'v') {
  return canvasTex(w, h, (g, W, H) => {
    const n = cols.length * 6;
    for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; if (dir === 'v') g.fillRect(i * W / n, 0, W / n + 1, H); else g.fillRect(0, i * H / n, W, H / n + 1); }
  });
}
// Uzbek atlas (ikat) pattern
function atlasTex() {
  return canvasTex(512, 512, (g, w, h) => {
    const cols = ['#d6246e', '#f6c21b', '#1c9a8c', '#3b3fa8', '#f6f0e0', '#d6246e', '#5a1a6a'];
    for (let x = 0; x < w; x += 2) {
      for (let y = 0; y < h; y += 2) {
        const band = Math.floor((x + Math.sin(y / 18) * 22 + Math.sin(y / 7) * 4) / 37);
        g.fillStyle = cols[((band % cols.length) + cols.length) % cols.length]; g.fillRect(x, y, 2, 2);
      }
    }
  }, { repeat: [3, 1] });
}

// ───────────────────────── cast ─────────────────────────
export function buildCast(scene) {
  const C = {};
  // AZIZ — 12, spiky black hair, blue vest with gold trim, white shirt
  C.aziz = new Character(scene, {
    name: 'Aziz', seed: 1,
    size: { torso: 0.36, neck: 0.05, shoulder: 0.13, upper: 0.21, fore: 0.2, hipW: 0.07, thigh: 0.31, shin: 0.3 },
    face: { skin: '#f4c9a4', iris: ['#3a1e0e', '#7a4520', '#c8873a'], lash: '#22140e', lashW: 9, brow: '#22140e', browW: 7, eyeX: 21, eyeY: 2, eyeW: 18, eyeH: 27, browY: 21, mouthY: 31, blush: 0.25 },
    build(ch, s) {
      const skin = toon(0xf4c9a4), hair = toon(0x1d1a2a), shirt = toon(0xf5f1e6), pants = toon(0x2e3550), shoeM = toon(0x6a3b22);
      const vestTex = canvasTex(512, 256, (g, w, h) => {
        g.fillStyle = '#f5f1e6'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#1f5fae'; g.fillRect(0, 0, w * 0.42, h); g.fillRect(w * 0.58, 0, w * 0.42, h);
        g.fillStyle = '#f0b93a'; g.fillRect(w * 0.42 - 8, 0, 8, h); g.fillRect(w * 0.58, 0, 8, h);
        g.fillStyle = '#16478a'; for (let x = 20; x < w * 0.4; x += 60) g.fillRect(x, 0, 6, h);
      });
      const vest = toon(0xffffff, { map: vestTex });
      const torso = mesh(lathe([[0.001, -0.02], [0.115, -0.01], [0.13, 0.08], [0.14, 0.22], [0.135, 0.32], [0.08, 0.37], [0.001, 0.38]]), vest, ch.j.spine);
      ink(torso, 0.007);
      const neck = mesh(capsuleGeo(0.04, 0.05), skin, ch.j.neck, [0, 0.05, 0]); ink(neck, 0.004);
      const headMat = toon(0xffffff, { map: ch.faceTex });
      ch.headMesh(0.165, [1, 1.04, 0.98], headMat);
      const hy = 0.165 * 0.95;
      // ears
      for (const x of [-1, 1]) { const e = sphere(0.035, skin, ch.j.head, [x * 0.16, hy - 0.01, 0], [0.5, 1, 0.8]); ink(e, 0.004); }
      // hair: cap + spikes
      const cap = mesh(new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.52), hair, ch.j.head, [0, hy + 0.012, -0.02], { scale: [0.178, 0.182, 0.18], rot: [-0.62, 0, 0] });
      ink(cap, 0.006);
      const back = mesh(new THREE.SphereGeometry(1, 32, 20), hair, ch.j.head, [0, hy + 0.01, -0.055], { scale: [0.17, 0.172, 0.135] }); ink(back, 0.006);
      const coneG = new THREE.ConeGeometry(1, 1, 12); coneG.translate(0, 0.5, 0);
      const rnd = [[0, 1.0, -0.2, 0.06, 0.15], [0.5, 0.8, -0.6, 0.055, 0.14], [-0.5, 0.8, -0.6, 0.055, 0.14], [0.9, 0.35, -0.7, 0.05, 0.12], [-0.9, 0.35, -0.7, 0.05, 0.12], [0.2, 0.55, -1.1, 0.06, 0.14], [-0.25, 0.6, -1.2, 0.06, 0.15], [0, 0.2, -1.5, 0.055, 0.13]];
      for (const [ax, ay, az, r, l] of rnd) {
        const dir = new THREE.Vector3(ax, ay, az).normalize();
        const m = mesh(coneG, hair, ch.j.head, [dir.x * 0.13, hy + dir.y * 0.13, dir.z * 0.13], { scale: [r, l, r * 0.7] });
        m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); ink(m, 0.005);
      }
      // bangs
      for (const [x, rz, l] of [[-0.1, 0.55, 0.075], [-0.04, 0.2, 0.085], [0.03, -0.15, 0.08], [0.1, -0.5, 0.07]]) {
        const m = mesh(coneG, hair, ch.j.head, [x, hy + 0.155, 0.1], { scale: [0.045, l, 0.025] });
        m.rotation.set(Math.PI - 0.95, 0, rz); ink(m, 0.004);
      }
      for (const n of ['l', 'r']) {
        limb(ch.j[n + 'Up'], 0.045, s.upper - 0.02, shirt); limb(ch.j[n + 'Lo'], 0.04, s.fore - 0.03, shirt);
        hand(ch.j[n + 'Hand'], skin);
        limb(ch.j[n + 'Th'], 0.06, s.thigh - 0.02, pants); limb(ch.j[n + 'Sh'], 0.05, s.shin - 0.03, pants);
        shoe(ch.j[n + 'Ft'], shoeM);
      }
      const belt = mesh(new THREE.CylinderGeometry(0.118, 0.118, 0.04, 28), toon(0x8a3a1f), ch.j.spine, [0, 0.0, 0]); ink(belt, 0.004);
    },
  });

  // MALIKA — 11, long black braids, atlas dress, tiny do'ppi
  C.malika = new Character(scene, {
    name: 'Malika', seed: 2,
    size: { torso: 0.33, neck: 0.05, shoulder: 0.115, upper: 0.2, fore: 0.19, hipW: 0.06, thigh: 0.29, shin: 0.29 },
    face: { skin: '#f6d2b2', iris: ['#2a1206', '#6a3418', '#d1923f'], lash: '#1a0e0a', lashW: 10, lashFlick: true, brow: '#2a1810', browW: 5, eyeX: 21, eyeY: 2, eyeW: 19, eyeH: 29, browY: 22, mouthY: 30, blush: 0.45 },
    build(ch, s) {
      const skin = toon(0xf6d2b2), hair = toon(0x1a1420), shoeM = toon(0xb0243f), legs = toon(0xd6246e);
      const atlas = toon(0xffffff, { map: atlasTex() });
      const dress = mesh(lathe([[0.001, -0.24], [0.2, -0.25], [0.17, -0.1], [0.12, 0.05], [0.12, 0.18], [0.125, 0.27], [0.075, 0.335], [0.001, 0.34]]), atlas, ch.j.spine);
      ink(dress, 0.007);
      mesh(capsuleGeo(0.037, 0.05), skin, ch.j.neck, [0, 0.05, 0]);
      const headMat = toon(0xffffff, { map: ch.faceTex });
      ch.headMesh(0.16, [1, 1.04, 0.98], headMat);
      const hy = 0.16 * 0.95;
      const cap = mesh(new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.55), hair, ch.j.head, [0, hy + 0.01, -0.02], { scale: [0.173, 0.177, 0.175], rot: [-0.6, 0, 0] });
      ink(cap, 0.006);
      const back = mesh(new THREE.SphereGeometry(1, 32, 20), hair, ch.j.head, [0, hy - 0.02, -0.05], { scale: [0.165, 0.17, 0.14] }); ink(back, 0.006);
      // fringe
      const coneG = new THREE.ConeGeometry(1, 1, 12); coneG.translate(0, 0.5, 0);
      for (const [x, rz, l] of [[-0.1, 0.4, 0.07], [-0.05, 0.15, 0.08], [0.0, 0.0, 0.075], [0.05, -0.15, 0.08], [0.1, -0.4, 0.07]]) {
        const m = mesh(coneG, hair, ch.j.head, [x, hy + 0.15, 0.1], { scale: [0.04, l, 0.022] }); m.rotation.set(Math.PI - 0.95, 0, rz); ink(m, 0.004);
      }
      // braids
      for (const x of [-1, 1]) {
        let p = group(ch.j.head, [x * 0.12, hy - 0.06, -0.07]);
        for (let i = 0; i < 6; i++) { const b = sphere(0.034 - i * 0.002, hair, p, [0, -i * 0.052, -i * 0.006], [1, 1.15, 1]); ink(b, 0.004); }
        const tie = sphere(0.022, toon(0xf6c21b), p, [0, -0.32, -0.04]); ink(tie, 0.003);
        ch['braid' + x] = p;
      }
      // little do'ppi
      const dop = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#7a1230'; g.fillRect(0, 0, w, h); g.fillStyle = '#f6c21b'; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(i * 32 + 16, 32, 9, 0, 7); g.fill(); } });
      const d = mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.05, 4, 1), toon(0xffffff, { map: dop }), ch.j.head, [0.03, hy + 0.17, -0.02], { rot: [-0.25, Math.PI / 4, 0.12] }); ink(d, 0.004);
      for (const n of ['l', 'r']) {
        limb(ch.j[n + 'Up'], 0.04, s.upper - 0.02, atlas); limb(ch.j[n + 'Lo'], 0.034, s.fore - 0.03, skin);
        hand(ch.j[n + 'Hand'], skin, 0.038);
        limb(ch.j[n + 'Th'], 0.045, s.thigh - 0.02, legs); limb(ch.j[n + 'Sh'], 0.04, s.shin - 0.03, legs);
        shoe(ch.j[n + 'Ft'], shoeM, 0.9);
      }
    },
  });

  // USTA RAHIM — old master, white beard, Chust do'ppi, striped chapan
  C.usta = new Character(scene, {
    name: 'Usta Rahim', seed: 3,
    size: { torso: 0.5, neck: 0.05, shoulder: 0.19, upper: 0.29, fore: 0.27, hipW: 0.09, thigh: 0.42, shin: 0.41 },
    face: { skin: '#d9a77f', iris: ['#1c120a', '#4a2c16', '#7a4c2a'], lash: '#3a2418', lashW: 7, brow: '#f4f1ea', browW: 13, eyeX: 20, eyeY: -1, eyeW: 15, eyeH: 15, browY: 15, mouthY: 33, oldEyes: true, noMouth: false,
      extra(g) { g.strokeStyle = 'rgba(120,70,40,0.5)'; g.lineWidth = 3; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 40 * 2.84, 256 + 4 * 2.84); g.quadraticCurveTo(256 + s * 44 * 2.84, 256 + 8, 256 + s * 40 * 2.84, 256 + 10 * 2.84); g.stroke(); } } },
    build(ch, s) {
      const skin = toon(0xd9a77f), white = toon(0xf4f1ea), shoeM = toon(0x3a2418);
      const chapan = toon(0xffffff, { map: stripes(['#1d4f8f', '#2e8a6a', '#1d4f8f', '#e6c35a', '#6a2a6a'], 512, 64) });
      const robe = mesh(lathe([[0.001, -0.62], [0.27, -0.63], [0.24, -0.3], [0.22, -0.05], [0.25, 0.15], [0.23, 0.38], [0.17, 0.48], [0.001, 0.5]]), chapan, ch.j.spine);
      ink(robe, 0.008);
      const sash = mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.07, 32), toon(0xc0392b), ch.j.spine, [0, 0.02, 0]); ink(sash, 0.005);
      mesh(capsuleGeo(0.055, 0.05), skin, ch.j.neck, [0, 0.05, 0]);
      const headMat = toon(0xffffff, { map: ch.faceTex });
      ch.headMesh(0.17, [1, 1.05, 1], headMat);
      const hy = 0.17 * 0.95;
      for (const x of [-1, 1]) { const e = sphere(0.04, skin, ch.j.head, [x * 0.165, hy, 0], [0.5, 1, 0.8]); ink(e, 0.004); }
      const nose = sphere(0.035, skin, ch.j.head, [0, hy - 0.025, 0.165], [0.9, 1, 0.9]); ink(nose, 0.004);
      // beard + mustache
      const beard = mesh(new THREE.SphereGeometry(1, 32, 20, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.65), white, ch.j.head, [0, hy - 0.04, 0.03], { scale: [0.165, 0.24, 0.14] }); ink(beard, 0.006);
      const coneG = new THREE.ConeGeometry(1, 1, 10); coneG.translate(0, 0.5, 0);
      const tip = mesh(coneG, white, ch.j.head, [0, hy - 0.2, 0.1], { scale: [0.075, 0.1, 0.05], rot: [Math.PI - 0.35, 0, 0] }); ink(tip, 0.005);
      for (const x of [-1, 1]) { const m = sphere(0.05, white, ch.j.head, [x * 0.045, hy - 0.06, 0.155], [1.1, 0.45, 0.6], { rot: [0, 0, x * -0.35] }); ink(m, 0.004); }
      // Chust do'ppi: black with white pepper motifs
      const dt = canvasTex(512, 128, (g, w, h) => {
        g.fillStyle = '#121014'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4f1ea';
        for (let i = 0; i < 4; i++) { const cx = i * 128 + 64; g.save(); g.translate(cx, 64); g.rotate(0.6); g.beginPath(); g.ellipse(0, 0, 40, 14, 0, 0, 7); g.fill(); g.restore(); g.fillStyle = '#121014'; g.beginPath(); g.ellipse(cx + 6, 60, 26, 6, 0.6, 0, 7); g.fill(); g.fillStyle = '#f4f1ea'; }
        g.fillRect(0, h - 10, w, 4);
      });
      const dop = mesh(new THREE.CylinderGeometry(0.158, 0.172, 0.1, 28, 1), [toon(0xffffff, { map: dt }), toon(0x121014), toon(0x121014)], ch.j.head, [0, hy + 0.15, -0.01], { rot: [-0.1, 0, 0] }); ink(dop, 0.004);
      for (const n of ['l', 'r']) {
        limb(ch.j[n + 'Up'], 0.062, s.upper - 0.02, chapan); limb(ch.j[n + 'Lo'], 0.058, s.fore - 0.03, chapan);
        hand(ch.j[n + 'Hand'], skin, 0.05);
        limb(ch.j[n + 'Th'], 0.07, s.thigh - 0.02, toon(0x3a3a46)); limb(ch.j[n + 'Sh'], 0.06, s.shin - 0.03, toon(0x3a3a46));
        shoe(ch.j[n + 'Ft'], shoeM, 1.2);
      }
    },
  });

  // NUR — little light spirit
  const nur = { root: group(scene), face: { open: 1, mood: 'happy', mouth: 0, lookX: 0, lookY: 0, blush: 0.6, tear: 0, sweat: 0 }, _faceKey: '' };
  nur.faceTex = canvasTex(1024, 512, () => {});
  nur.def = { face: { skin: '#e8fbff', iris: ['#0b4a8a', '#1fa3e0', '#9ff3ff'], lash: '#0b3a6a', lashW: 8, brow: '#5fb6e6', browW: 4, eyeX: 26, eyeY: 4, eyeW: 24, eyeH: 34, browY: 26, mouthY: 33, noNose: true, blush: 0.6 }, seed: 4 };
  nur.body = group(nur.root);
  nur.core = mesh(SG, new THREE.MeshBasicMaterial({ map: nur.faceTex }), nur.body, [0, 0, 0], { scale: 0.11, cast: false, recv: false });
  ink(nur.core, 0.004, 0x1a6fa8);
  const tuftG = new THREE.ConeGeometry(1, 1, 16); tuftG.translate(0, 0.5, 0);
  nur.tuft = mesh(tuftG, new THREE.MeshBasicMaterial({ color: 0xc9f6ff }), nur.body, [0.01, 0.095, -0.01], { scale: [0.045, 0.09, 0.045], rot: [-0.25, 0, -0.35], cast: false });
  ink(nur.tuft, 0.003, 0x1a6fa8);
  nur.hands = [-1, 1].map((x) => { const h = sphere(0.025, new THREE.MeshBasicMaterial({ color: 0xdffaff }), nur.body, [x * 0.14, -0.03, 0.02], [1, 1, 1], { cast: false }); ink(h, 0.003, 0x1a6fa8); return h; });
  nur.halo = glow(0x7fdcff, 0.75, nur.body, [0, 0, -0.02], 0.9);
  nur.halo2 = glow(0xffffff, 0.32, nur.body, [0, 0, 0.02], 0.5);
  nur.light = new THREE.PointLight(0x8fe4ff, 1.6, 2.4, 2); nur.body.add(nur.light);
  nur.sparks = [];
  for (let i = 0; i < 10; i++) nur.sparks.push(glow(0xbff4ff, 0.06, nur.root, [0, 0, 0], 0.9, sparkTex));
  nur.paint = Character.prototype.paint;
  nur.def.face.blush = 0.6;
  nur.update = function (t, { scale = 1, glowAmt = 1 } = {}) {
    this.body.position.y = Math.sin(t * 2.2) * 0.03;
    this.body.rotation.z = Math.sin(t * 1.7) * 0.08;
    this.hands.forEach((h, i) => { h.position.y = -0.03 + Math.sin(t * 3 + i * 2) * 0.02; });
    this.tuft.rotation.z = -0.35 + Math.sin(t * 4) * 0.15;
    this.root.scale.setScalar(scale);
    this.halo.material.opacity = 0.75 * glowAmt + Math.sin(t * 5) * 0.08; this.halo2.material.opacity = 0.45 * glowAmt;
    this.light.intensity = 1.6 * glowAmt;
    this.sparks.forEach((s, i) => {
      const a = t * (0.8 + hash(i) * 0.9) + i * 2.1, r = 0.17 + hash(i + 9) * 0.12;
      s.position.set(Math.cos(a) * r, Math.sin(a * 1.3 + i) * 0.12 + Math.sin(t + i) * 0.03, Math.sin(a) * r * 0.6);
      const tw = 0.5 + 0.5 * Math.sin(t * 6 + i * 1.7); s.scale.setScalar((0.03 + 0.05 * tw) * glowAmt); s.material.opacity = 0.9 * glowAmt;
    });
    this.paint();
  };
  nur.place = function (x, y, z, ry = 0) { this.root.position.set(x, y, z); this.root.rotation.y = ry; return this; };
  nur.setVisible = function (v) { this.root.visible = v; };
  nur.blinkAt = Character.prototype.blinkAt;
  nur.face.blush = 0.6;
  C.nur = nur;
  return C;
}
