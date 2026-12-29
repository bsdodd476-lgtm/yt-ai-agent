// Sobir bobo 2-qism — engine: shots, camera, faces, FX; exposes renderAt(t).
import { THREE, scene, camera, composer, glCanvas, ctx2d, W, H, clamp, lerp, ease, easeOut, easeIn, easeOutBack, sstep, noise1, hash } from './core.js';
import { buildCast, makeTeapot, makeCup, makeBroom } from './block.js';
import { applyLook, setEyes, setDust, setStones, setAura, setShadow, RUBBLE, SHOP, RING, SHOCK, goldLight, EYES } from './set.js';
import * as OV from './overlay.js';

const TL = window.TIMELINE;
const C = buildCast(scene);
const B = C.bobo, WS = C.warriors;
const teapot = makeTeapot(B.j.lHand); teapot.scale.setScalar(1.25);
const cup = makeCup(B.j.rHand); cup.scale.setScalar(1.2);
const broom = makeBroom(B.j.torso);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const wp = (o, off = [0, 0, 0]) => { o.updateWorldMatrix(true, false); return o.localToWorld(V(...off)); };

const BOBO_AT = [0.2, 0, 0.6];
const WAR_AT = [[-1.45, 4.0], [-0.5, 4.6], [1.1, 4.0]];

function envAt(shot, t) { if (!shot || t < shot.ls || t > shot.le) return 0; return shot.env[Math.floor((t - shot.ls) * 24)] || 0; }

// ─── poses ───
const P = {
  stand: { lArm: [0, 0, 0.08], rArm: [0, 0, -0.08] },
  sweep: (t) => ({ torso: [0.22, Math.sin(t * 5) * 0.12, 0], head: [-0.1, 0, 0], rArm: [-0.75, 0, -0.25], lArm: [-0.95, 0, 0.35], lLeg: [-0.1, 0, 0], rLeg: [0.1, 0, 0] }),
  holdTea: (a = -1.1) => ({ lArm: [a, 0, 0.18], rArm: [0, 0, -0.08] }),
};
function holdProps(armL, armR) { teapot.rotation.set(-armL, Math.PI / 2, 0); teapot.position.set(0, -0.05, 0.12); cup.rotation.set(-armR, 0, 0); cup.position.set(0, -0.04, 0.14); }

// ─── per-frame reset ───
function resetFrame() {
  for (const ch of C.all) { ch.setVisible(false); Object.assign(ch.face, { mood: 'neutral', mouth: 0, lookX: 0, lookY: 0, glow: 0, eyes: 1 }); ch.root.scale.setScalar(1); ch.root.rotation.set(0, 0, 0); }
  WS.forEach((w) => (w.face.mood = 'angry'));
  teapot.visible = true; cup.visible = false; broom.visible = false; teapot.setCrack(0);
  teapot.userData.mat.emissiveIntensity = 0;
  B.eyeGlow.forEach((g) => (g.material.opacity = 0));
  setDust(V(0, 0, 0), 0, 0); setStones('off'); setAura(V(), 0, 0);
  RING.visible = false; SHOCK.visible = false; goldLight.intensity = 0; setEyes(0);
  RUBBLE.visible = true;
}

function makeCtx(shot, t) {
  const lt = t - shot.t0, d = shot.t1 - shot.t0;
  const fx = { speed: 0, speedCol: 'rgba(255,255,255,0.75)', flash: 0, flashCol: '255,255,255', shake: 0, vig: 0.45, bolt: 0, boltSeed: 1, boltX: W * 0.7, tint: 0, tintCol: '255,255,255', box: 0 };
  return {
    t, lt, d, u: lt / d, shot, fx, ls: shot.ls - shot.t0, le: shot.le - shot.t0,
    cam(pos, tgt, fov = 35, roll = 0) {
      const sh = fx.shake;
      camera.position.set(pos[0] + noise1(t * 1.3) * 0.015 + noise1(t * 31) * sh, pos[1] + noise1(t * 1.1 + 5) * 0.012 + noise1(t * 29 + 3) * sh, pos[2] + noise1(t * 27 + 9) * sh * 0.5);
      camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(...tgt); camera.rotateZ(roll);
    },
    camPath(keys, k) {
      const n = keys.length - 1, x = clamp(k) * n, i = Math.min(n - 1, Math.floor(x)), f = ease(x - i), A = keys[i], Bk = keys[i + 1] || A;
      this.cam(A[0].map((v, j) => lerp(v, Bk[0][j], f)), A[1].map((v, j) => lerp(v, Bk[1][j], f)), lerp(A[2] || 35, Bk[2] || 35, f), lerp(A[3] || 0, Bk[3] || 0, f));
    },
    talk(spk) { return shot.spk === spk ? envAt(shot, t) : 0; },
  };
}

// ─── shots ───
const SHOTS = {
  // 1. Dawn: Bobo sweeps the demon's stones.
  B1(c) {
    applyLook(0, c.t); setShadow(0, 1, 6);
    B.setVisible(true); B.place(...BOBO_AT, -0.35);
    const talk = c.talk('B'), speaking = c.lt > c.ls - 0.2 && c.lt < c.le + 0.3;
    const sw = speaking ? lerp(1, 0.25, sstep(c.ls - 0.3, c.ls, c.lt)) : 1;
    const p = P.sweep(c.t); if (speaking) { p.torso[0] *= 0.4; p.head = [0.05, 0.25, 0]; }
    B.pose(p, c.t, { talk });
    broom.visible = true; broom.position.set(0.05, 0.25, 0.62); broom.rotation.set(-0.42, 0, Math.sin(c.t * 5) * 0.32 * sw);
    teapot.visible = false;
    Object.assign(B.face, { mood: speaking ? 'calm' : 'neutral', mouth: talk, eyes: B.blinkAt(c.t), lookX: speaking ? 0.3 : -0.2, lookY: speaking ? 0 : 0.6 });
    RUBBLE.userData.pebbles.forEach((pb, i) => { const [a, b] = pb.userData.base, k = (c.t * 0.25 + hash(i)) % 1; pb.position.set(0.2 + a * 0.6 - k * 0.9 - 0.2, 0.03, 0.6 + b + 0.3 - k * 0.3); });
    setDust(V(0, 0, 1), 0.35, c.t, 0xffe0b0, 0xffffff);
    c.camPath([[[2.6, 3.4, 8.4], [0.4, 1.4, 0.2], 34], [[1.4, 2.0, 5.0], [0.2, 1.6, 0.5], 32]], ease(c.u * 1.05));
    c.fx.vig = 0.3;
  },
  // 2. Three red eyes open in the sky; the city darkens.
  S1(c) {
    const k = sstep(0.1, 1.6, c.lt); applyLook(k, c.t); setShadow(0, 1, 7);
    B.setVisible(true); B.place(...BOBO_AT, Math.PI); B.pose({ ...P.stand, head: [0.35, 0, 0] }, c.t);
    broom.visible = true; broom.position.set(0.25, 0.3, 0.4); broom.rotation.set(-0.15, 0, 0.12); teapot.visible = false;
    setEyes(sstep(0.7, 1.9, c.lt), 0, c.t);
    setDust(V(0, 0, 2), 0.5 * k, c.t, 0xff5030, 0xffb080);
    c.camPath([[[0.6, 0.55, 6.6], [0.1, 3.2, -2], 46], [[0.4, 0.5, 5.6], [0.0, 4.6, -3], 44]], ease(c.u));
    c.fx.bolt = (c.lt > 1.5 && c.lt < 1.62) || (c.lt > 2.9 && c.lt < 2.98) ? 1 : 0; c.fx.boltSeed = c.lt < 2.5 ? 3 : 8; c.fx.boltX = c.lt < 2.5 ? W * 0.78 : W * 0.2;
    c.fx.flash = c.fx.bolt * 0.35; c.fx.flashCol = '255,180,170';
    c.fx.shake = 0.03 * sstep(0.6, 1.0, c.lt) * (1 - sstep(2.0, 3.0, c.lt));
    c.fx.vig = lerp(0.3, 0.6, k);
  },
  // 3. Bobo freezes; the cup trembles.
  B2(c) {
    applyLook(1, c.t); setShadow(0, 1, 5);
    B.setVisible(true); B.place(...BOBO_AT, 0.15);
    const aR = -1.1, aL = -0.2; B.pose({ rArm: [aR, 0, 0.45], lArm: [aL, 0, 0.12], head: [-0.12 + c.u * 0.05, 0, 0] }, c.t, { talk: c.talk('B') * 0.5, shiver: 0.6 });
    teapot.visible = false; cup.visible = true; holdProps(aL, aR);
    cup.position.x += Math.sin(c.t * 47) * 0.008; cup.rotation.z = Math.sin(c.t * 39) * 0.06;
    cup.userData.tea.scale.setScalar(1 + Math.sin(c.t * 60) * 0.04);
    Object.assign(B.face, { mood: c.lt < c.ls ? 'wide' : 'sad', mouth: c.talk('B'), eyes: B.blinkAt(c.t + 1), lookX: -0.1, lookY: -0.3 });
    c.camPath([[[0.4, 1.8, 5.4], [0.05, 1.5, 0.6], 30], [[0.3, 1.85, 4.4], [0.05, 1.62, 0.6], 30]], ease(c.u));
    c.fx.vig = 0.65; c.fx.tint = 0.15; c.fx.tintCol = '255,170,170';
  },
  // 4. The guards behind the wall.
  G1(c) {
    applyLook(1, c.t); setShadow(-5, 3, 5);
    const talk = c.talk('G');
    [[C.g1, -5.9, 0.0], [C.g2, -4.6, 0.6]].forEach(([g, x, s], i) => {
      g.setVisible(true); g.place(x, 0, 2.35, i ? -0.15 : 0.12);
      g.pose({ hipY: -0.36 + Math.sin(c.t * 3 + s) * 0.02, lArm: [-0.95, 0, 0.12], rArm: [-0.95, 0, -0.12], head: [0, i ? 0.25 : -0.1, i ? -0.06 : 0.05], torso: [0.12, 0, 0] }, c.t, { shiver: 1, talk: i === 0 ? talk : 0 });
      Object.assign(g.face, { mood: 'wide', mouth: i === 0 ? talk : 0.15 + 0.1 * Math.sin(c.t * 9), eyes: 1, lookX: i ? -0.6 : 0.6, lookY: 0 });
    });
    c.camPath([[[-5.0, 1.45, 7.6], [-5.2, 1.5, 2.6], 30], [[-5.1, 1.5, 6.6], [-5.2, 1.58, 2.6], 30]], ease(c.u));
    c.fx.vig = 0.55;
  },
  // 5. Three shadow warriors drop from the sky; stones fly.
  W1(c) {
    applyLook(1, c.t); setShadow(0, 2.5, 7);
    B.setVisible(true); B.place(...BOBO_AT, 0); B.pose({ ...P.holdTea(-0.5), head: [0.05, 0, 0] }, c.t); holdProps(-0.5, 0);
    Object.assign(B.face, { mood: 'focus', eyes: B.blinkAt(c.t) });
    const land = [0.75, 0.95, 1.1];
    WS.forEach((w, i) => {
      w.setVisible(true); const [x, z] = WAR_AT[i]; const k = clamp(c.lt / land[i]);
      const y = c.lt < land[i] ? lerp(16, 0, easeIn(k)) : 0;
      const sq = c.lt > land[i] ? 1 - 0.25 * Math.exp(-(c.lt - land[i]) * 9) * Math.sin((c.lt - land[i]) * 20 + 1.6) : 1;
      w.place(x, y, z, Math.PI + (i - 1) * 0.25);
      const crouch = c.lt > land[i] ? Math.exp(-(c.lt - land[i]) * 3) : 0;
      const point = i === 1 ? sstep(c.ls - 0.4, c.ls, c.lt) : 0;
      w.pose({ hipY: -0.35 * crouch, torso: [0.35 * crouch, 0, 0], lLeg: [-0.6 * crouch, 0, 0.2], rLeg: [0.3 * crouch, 0, -0.2], rArm: [lerp(-0.3, -1.45, point), 0, -0.3 + 0.2 * point], lArm: [0.2, 0, 0.35] }, c.t + i, { talk: i === 1 ? c.talk('W') : 0 });
      w.root.scale.set(1.15 * (2 - sq), 1.15 * sq, 1.15 * (2 - sq));
    });
    const imp = c.lt - 0.75;
    setStones(imp > 0 ? 'burst' : 'off', V(0, 0.2, 4.4), c.t, clamp(imp / 1.6));
    setDust(V(0, 0, 3), 0.9, c.t, 0xff4020, 0xff9060);
    c.fx.shake = imp > 0 ? 0.09 * Math.exp(-imp * 3.5) : 0;
    c.fx.flash = imp > 0 ? 0.55 * Math.exp(-imp * 7) : 0; c.fx.flashCol = '255,120,90';
    c.fx.speed = c.lt < 0.9 ? 0.5 : 0; c.fx.speedCol = 'rgba(255,200,190,0.6)';
    const cut = c.lt > 2.0;
    if (!cut) c.camPath([[[0.85, 0.9, 10.6], [0.2, 4.2, 2.0], 50], [[0.85, 1.5, 10.3], [0.2, 1.8, 2.0], 46]], ease(c.lt / 1.7));
    else c.camPath([[[0.2, 1.4, 1.0], [-0.5, 1.85, 4.6], 40], [[0.1, 1.35, 1.4], [-0.5, 1.95, 4.6], 40]], ease((c.lt - 2) / 2.6));
    c.fx.vig = 0.6;
  },
  // 6. Bobo rises; his eyes glow gold.
  B3(c) {
    applyLook(1, c.t); setShadow(0, 1, 6);
    const r = sstep(0.0, 1.2, c.lt);
    B.setVisible(true); B.place(BOBO_AT[0], 0.28 * ease(r) + Math.sin(c.t * 2.5) * 0.03 * r, BOBO_AT[2], 0);
    B.pose({ ...P.holdTea(lerp(-0.5, -1.25, r)), rArm: [0, 0, lerp(-0.08, -0.45, r)], head: [lerp(0.15, -0.08, r), 0, 0], torso: [lerp(0.18, -0.05, r), 0, 0], lLeg: [0, 0, 0.06 * r], rLeg: [0, 0, -0.06 * r] }, c.t, { talk: c.talk('B') * 0.4 });
    holdProps(lerp(-0.5, -1.25, r), 0);
    const gl = sstep(0.55, 1.1, c.lt);
    Object.assign(B.face, { mood: 'focus', mouth: c.talk('B'), glow: gl, eyes: 1 });
    B.eyeGlow.forEach((g) => { g.material.opacity = gl * (0.85 + 0.15 * Math.sin(c.t * 13)); });
    teapot.userData.mat.emissiveIntensity = 0;
    const ctr = wp(B.root);
    setAura(V(ctr.x, ctr.y, ctr.z), 0.6 * sstep(0.4, 1.3, c.lt), c.t);
    setStones('orbit', V(ctr.x, 0, ctr.z + 0.4), c.t, sstep(0.3, 1.6, c.lt));
    setDust(ctr, 0.5, c.t, 0xffd040, 0x7fe8ff);
    goldLight.position.set(ctr.x, 0.4 + ctr.y, ctr.z + 0.9); goldLight.intensity = 0.7 * sstep(0.4, 1.3, c.lt);
    c.camPath([[[1.8, 0.7, 5.4], [0.2, 1.75, 0.6], 38], [[-0.7, 0.6, 4.9], [0.2, 1.95, 0.6], 36]], ease(c.u));
    c.fx.speed = 0.35 * sstep(0.5, 1.2, c.lt); c.fx.speedCol = 'rgba(255,225,140,0.55)';
    c.fx.flash = 0.25 * Math.exp(-Math.max(0, c.lt - 0.6) * 6) * (c.lt > 0.6 ? 1 : 0); c.fx.flashCol = '255,220,140';
    c.fx.vig = 0.55;
  },
  // 7. One spin: golden tea ring blasts the warriors away.
  B4(c) {
    applyLook(1, c.t); setShadow(0, 2.5, 8);
    const spin = sstep(0.15, 0.75, c.lt);
    B.setVisible(true); B.place(BOBO_AT[0], 0.28, BOBO_AT[2], spin * Math.PI * 2);
    B.pose({ lArm: [-1.25, 0, lerp(0.18, 1.2, sstep(0.1, 0.4, c.lt) * (1 - sstep(0.9, 1.4, c.lt)))], rArm: [0, 0, -1.2 * sstep(0.1, 0.4, c.lt)], torso: [0, 0, 0], head: [-0.05, 0, 0] }, c.t, { talk: c.talk('B') * 0.5 });
    holdProps(-1.25, 0);
    Object.assign(B.face, { mood: 'angry', mouth: c.talk('B'), glow: 1, eyes: 1 });
    B.eyeGlow.forEach((g) => (g.material.opacity = 0.9));
    const ctr = wp(B.root);
    const rk = clamp((c.lt - 0.5) / 1.1);
    RING.visible = rk > 0 && rk < 1; RING.position.set(ctr.x, 1.35, ctr.z); RING.scale.setScalar(0.6 + easeOut(rk) * 9); RING.material.opacity = 1 - rk;
    SHOCK.visible = rk > 0 && rk < 1; SHOCK.position.set(ctr.x, 0.06, ctr.z); SHOCK.scale.setScalar(0.5 + easeOut(rk) * 11); SHOCK.material.opacity = (1 - rk) * 0.9;
    WS.forEach((w, i) => {
      w.setVisible(true); const [x, z] = WAR_AT[i]; const hit = 0.75 + i * 0.06, k = clamp((c.lt - hit) / 1.5);
      const dir = V(x - ctr.x, 0, z - ctr.z).normalize();
      w.place(x + dir.x * easeOut(k) * 9, Math.max(0, Math.sin(k * Math.PI) * 3.5), z + dir.z * easeOut(k) * 9, Math.PI + (i - 1) * 0.25);
      w.root.rotation.x = -k * 5 * (i % 2 ? 1 : -1); w.root.rotation.z = k * 2.5 * (i - 1);
      w.pose({ lArm: [-2.6 * clamp(k * 3), 0, 0.6], rArm: [-2.6 * clamp(k * 3), 0, -0.6] }, c.t);
      w.root.scale.setScalar(1.15);
    });
    setAura(ctr, 0.6, c.t); setStones('burst', V(ctr.x, 0.6, ctr.z), c.t, clamp((c.lt - 0.55) / 2));
    setDust(ctr, 0.6, c.t, 0xffd040, 0xffffff);
    goldLight.position.set(ctr.x, 0.5, ctr.z + 1.2); goldLight.intensity = 0.6 + 3 * Math.exp(-Math.max(0, c.lt - 0.5) * 3) * (c.lt > 0.5 ? 1 : 0);
    c.camPath([[[5.8, 3.0, 7.2], [0.3, 1.2, 2.4], 40], [[6.6, 3.6, 8.4], [0.3, 1.3, 2.8], 42]], ease(c.u));
    c.fx.flash = c.lt > 0.5 ? 0.85 * Math.exp(-(c.lt - 0.5) * 5) : 0; c.fx.flashCol = '255,235,170';
    c.fx.shake = c.lt > 0.5 ? 0.12 * Math.exp(-(c.lt - 0.5) * 2.5) : 0;
    c.fx.speed = c.lt > 0.45 && c.lt < 1.6 ? 0.7 : 0; c.fx.speedCol = 'rgba(255,230,150,0.6)';
    c.fx.vig = 0.5;
  },
  // 8. Close-up: a crack in the teapot leaks gold light.
  B5(c) {
    applyLook(1, c.t); setShadow(0, 1, 4);
    B.setVisible(true); B.place(BOBO_AT[0], 0, BOBO_AT[2], 0);
    const aL = -1.15; B.pose({ lArm: [aL, 0, 0.35], rArm: [0, 0, -0.08], head: [0.3, -0.12, 0] }, c.t, { talk: c.talk('B') * 0.3 });
    holdProps(aL, 0);
    const ck = sstep(0.25, 1.1, c.lt); teapot.setCrack(ck);
    teapot.userData.mat.emissiveIntensity = 2.2 * ck * (0.85 + 0.15 * Math.sin(c.t * 9));
    Object.assign(B.face, { mood: c.lt < c.ls ? 'wide' : 'whisper', mouth: c.talk('B') * 0.7, eyes: B.blinkAt(c.t + 2), lookX: -0.15, lookY: 0.8, glow: 0 });
    const tp = wp(teapot, [0, 0.17, 0]), hd = wp(B.j.head, [0, 0.45, 0.4]);
    goldLight.position.copy(tp).add(V(0, 0.15, 0.5)); goldLight.intensity = 0.8 * ck;
    const k = sstep(1.6, 3.2, c.lt);
    const camA = [tp.x + 0.25, tp.y + 0.3, tp.z + 1.9], camB = [hd.x + 0.4, hd.y - 0.35, hd.z + 2.7];
    const tg = [lerp(tp.x, lerp(tp.x, hd.x, 0.6), k), lerp(tp.y, lerp(tp.y, hd.y, 0.55), k), lerp(tp.z, hd.z, k)];
    c.cam(camA.map((v, i) => lerp(v, camB[i], ease(k))), tg, lerp(30, 34, k));
    c.fx.vig = 0.7;
  },
  // 9. The eyes squint as if laughing. "KEYINGISI."
  S2(c) {
    applyLook(1, c.t); setShadow(0, 1, 6);
    B.setVisible(true); B.place(...BOBO_AT, -0.2);
    B.pose({ lArm: [-0.8, 0, 0.3], head: [-0.4, 0, 0] }, c.t); holdProps(-0.8, 0);
    Object.assign(B.face, { mood: 'sad', eyes: B.blinkAt(c.t), lookY: -1, lookX: 0.1 });
    teapot.setCrack(1); teapot.userData.mat.emissiveIntensity = 2;
    setEyes(1, 0.15 + 0.85 * sstep(c.le - 0.3, c.le + 0.4, c.lt), c.t);
    const sh = c.talk('S');
    EYES.scale.setScalar(1 + sh * 0.05);
    setDust(V(0, 0, 2), 0.6, c.t, 0xff5030, 0xffb080);
    goldLight.position.copy(wp(teapot, [0, 0.2, 0])); goldLight.intensity = 0.3;
    c.camPath([[[0.9, 1.0, 7.6], [0.1, 6.4, -8], 50], [[0.7, 0.9, 6.9], [0.1, 7.0, -8], 48]], ease(clamp(c.lt / 4.6)));
    c.fx.shake = 0.03 * sh;
    c.fx.bolt = c.lt > 3.1 && c.lt < 3.2 ? 1 : 0; c.fx.boltSeed = 12; c.fx.boltX = W * 0.3; c.fx.flash = c.fx.bolt * 0.3; c.fx.flashCol = '255,160,150';
    c.fx.vig = 0.6; c.fx.box = 0;
  },
};

function shotAt(t) { for (const s of TL.shots) if (t < s.t1) return s; return TL.shots[TL.shots.length - 1]; }

window.renderAt = function (t) {
  resetFrame();
  const shot = shotAt(t), c = makeCtx(shot, t);
  SHOTS[shot.id](c);
  for (const ch of C.all) if (ch.root.visible) ch.paint();
  composer.render();
  const g = ctx2d; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(glCanvas, 0, 0, W, H);
  OV.tint(c.fx.tint, c.fx.tintCol);
  OV.vignette(c.fx.vig);
  OV.speedLines(c.fx.speed, t, W / 2, H * 0.42, c.fx.speedCol);
  OV.lightning(c.fx.bolt, t, c.fx.boltSeed, c.fx.boltX);
  OV.flash(c.fx.flash, c.fx.flashCol);
  if (t < 4) OV.titleCard(t);
  OV.subtitle(shot, t);
  if (shot.id === 'S2') OV.nextCard(t, shot.le + 0.15);
};
window.DURATION = TL.dur;
await document.fonts.load('120px "Bangers"'); await document.fonts.load('800 60px "Baloo 2"'); await document.fonts.ready;
window.renderAt(0.5);
window.__ready = true;
