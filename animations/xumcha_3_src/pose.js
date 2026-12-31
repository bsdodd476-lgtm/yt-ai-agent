// ───────────────────────────── Xumcha 3: per-shot choreography ─────────────────────────────
const BP = V(-0.55, 0, -1.2), RP = V(0.6, 0, 0.2), G0 = V(-1.3, 0, -2.13), NICHE_W = V(-1.3, 1.35, -2.45);
const B4 = V(-0.15, 0, 0.42);
const yB = yawTo(BP, RP), yR = yawTo(RP, BP), YR0 = -0.5;
const cam = { pos: V(), look: V(), fov: 38, focus: null, aperture: 0 };
let moneyState = { visible: false, pos: V(), fan: 0, wobble: 0, roll: 0, flat: false };
let noteState = { visible: false, pos: V(), quat: new THREE.Quaternion(), open: 0.8 };

for (const ch of [boy, rich, grandpa]) {
  ch.handMeshes = [...ch.armL.hand.children, ...ch.armR.hand.children].filter(m => m.isMesh);
  ch.handOrig = ch.handMeshes.map(m => m.material);
}
const dirtyMat = new THREE.MeshStandardMaterial({ color: '#7a4630', roughness: 0.5, bumpMap: clayBump, bumpScale: 0.5 });
function dirtyHands(ch, on) { ch.handMeshes.forEach((m, i) => { m.material = on ? dirtyMat : ch.handOrig[i]; }); }

function setCam(p0, p1, look, fov, lt, dur, focus = null, aperture = 0) {
  cam.pos.copy(vlerp(p0, p1, easeInOut(lt / dur)));
  cam.look.copy(look); cam.fov = fov; cam.focus = focus; cam.aperture = aperture;
}
function place(ch, p, yaw) { ch.root.position.copy(p); ch.root.rotation.y = yaw; }
function speakFace(ch, t, extra = {}) { setFace(ch, { open: mouthOpen(ch.name, t), blink: blinkAt(ch.name, t), ...extra }); }
const fwdOf = (ch) => V(Math.sin(ch.root.rotation.y), 0, Math.cos(ch.root.rotation.y));
function restHand(ch, arm) { ch.root.updateMatrixWorld(true); return arm.hand.localToWorld(V(0, -0.035, 0)); }
function shoulderW(ch, arm) { ch.root.updateMatrixWorld(true); return arm.shoulder.getWorldPosition(V()); }
function pointAt(ch, arm, targetW, k, pole) {
  const sh = shoulderW(ch, arm), rest = restHand(ch, arm);
  const tip = sh.clone().addScaledVector(targetW.clone().sub(sh).normalize(), (arm.L1 + arm.L2) * 0.97);
  ik(arm, vlerp(rest, tip, clamp(k)), pole);
  arm.finger.visible = k > 0.5;
}
let SACK_REST = null;
function sackRest() {
  if (!SACK_REST) {
    place(rich, RP, YR0); rich.root.updateMatrixWorld(true);
    SACK_REST = RP.clone().addScaledVector(rightOf(rich), -0.36).addScaledVector(fwdOf(rich), 0.3); SACK_REST.y = 0;
  }
  return SACK_REST.clone();
}
// guard pose: arms spread wide in front of the storeroom
function guardArms(k) {
  if (k <= 0.01) return;
  ik(boy.armR, vlerp(restHand(boy, boy.armR), BW(boy, -0.37, 0.33, 0.07), k), poleR);
  ik(boy.armL, vlerp(restHand(boy, boy.armL), BW(boy, 0.37, 0.33, 0.07), k), poleL);
}
function seatedGrandpa(t, look, smile = 0.5) {
  place(grandpa, G0, 0);
  grandpa.body.position.y = grandpa.bodyY + 0.003 * beat(t);
  if (look) aimHead(grandpa, look, 0.7);
  setFace(grandpa, { smile, lid: 0.4, blink: blinkAt('GRANDFATHER', t) });
}
// rich holding the collapsed clay blob in both palms; lift k: 0 chest, 1 overhead
function richHoldsBlob(lift, big = 1) {
  const c0 = BW(rich, 0, 0.36, 0.33), c1 = BW(rich, 0, 0.24, 0.46);
  const cc = vlerp(c0, c1, lift);
  const r = rightOf(rich);
  ik(rich.armR, cc.clone().addScaledVector(r, 0.085).add(V(0, -0.045, 0)), poleR);
  ik(rich.armL, cc.clone().addScaledVector(r, -0.085).add(V(0, -0.045, 0)), poleL);
  clayState = { visible: true, pos: cc, scale: V(1.42 * big, 0.62 * big, 1.3 * big), yaw: rich.root.rotation.y };
  return cc;
}
function heroPose(t, lt) {
  place(rich, RP, 0.12);
  const kl = easeOutBack(clamp((lt - 1.0) / 0.7));
  const lift = clamp(kl, 0, 1.08);
  rich.body.rotation.x = -0.06 * lift;
  const cc = richHoldsBlob(lift);
  { const k = clamp(lift), r = rightOf(rich);
    clayState.scale = vlerp(V(1.42, 0.62, 1.3), V(1.6, 1.4, 1.6), k);
    clayState.pos = cc.clone().add(V(0, 0.07 * k, 0));
    ik(rich.armR, cc.clone().addScaledVector(r, lerp(0.085, 0.11, k)).add(V(0, -0.05, 0)), poleR);
    ik(rich.armL, cc.clone().addScaledVector(r, -lerp(0.085, 0.11, k)).add(V(0, -0.05, 0)), poleL); }
  dirtyHands(rich, true);
  const sigh = 1 - sstep(0.8, 1.2, lt);
  aimHead(rich, lift > 0.3 ? vlerp(cam.pos, cc, 0.35) : cc, 0.9);
  speakFace(rich, t, { browTilt: 0.8 * sigh, browUp: 0.2 * sigh, smile: 0.9 * (1 - sigh), browAngry: 0.35 * (1 - sigh), gy: lift > 0.3 ? 0.3 : -0.6 });
  // boy cheers
  const hop = Math.abs(Math.sin(2 * Math.PI * t / (BEAT * 2))) * 0.03 * sstep(1.3, 1.6, lt);
  const bp = RP.clone().add(V(-0.62, hop, -0.42));
  place(boy, bp, 0.45);
  const up = sstep(1.3, 1.7, lt);
  if (up > 0.01) {
    ik(boy.armR, vlerp(restHand(boy, boy.armR), BW(boy, -0.21, 0.62, 0.06), up), poleR);
    ik(boy.armL, vlerp(restHand(boy, boy.armL), BW(boy, 0.21, 0.62, 0.06), up), poleL);
  }
  aimHead(boy, lift > 0.3 ? cc : headWorld(rich), 0.8);
  setFace(boy, { smile: 1, open: 0.2 + 0.25 * up, browUp: 0.6, blink: blinkAt('BOY', t) });
  seatedGrandpa(t, headWorld(rich), 1);
}

function pose(t) {
  const s = shotAt(t), lt = t - CUTS[s], dur = CUTS[s + 1] - CUTS[s];
  for (const ch of Object.values(CHARS)) { resetChar(ch); dirtyHands(ch, false); }
  moneyState.visible = false; noteState.visible = false; clayState.visible = false; dripState.visible = false;
  sackState = { visible: true, pos: sackRest(), squash: 0, yaw: 0.4 };
  seatedGrandpa(t, null);

  if (s === 0) {
    // HOOK: RICH slams a money sack down, points at the storeroom niche
    const imp = 0.38;
    const shAmt = lt >= imp ? Math.exp(-(lt - imp) * 9) : 0;
    const sr = rngFor(Math.floor(t * FPS) + 3);
    const shk = V((sr() - 0.5) * 0.07, (sr() - 0.5) * 0.07, 0).multiplyScalar(shAmt);
    setCam(V(1.15, 1.3, 3.7).add(shk), V(1.05, 1.26, 3.35).add(shk), V(0.05, 0.95, -0.6).add(shk), 42, lt, dur);
    place(rich, RP, YR0);
    rich.body.rotation.x = 0.1 + 0.04 * mouthOpen('RICH', t);
    const sp = sackRest();
    const fall = clamp((lt - 0.12) / (imp - 0.12));
    sp.y = lt < imp ? 0.48 * (1 - fall * fall) : 0;
    sackState.pos = sp;
    sackState.squash = lt >= imp ? 0.24 * Math.exp(-(lt - imp) * 9) * Math.cos((lt - imp) * 28) : 0;
    if (lt < 0.14) ik(rich.armL, sp.clone().add(V(0, 0.4, 0)), poleL);
    pointAt(rich, rich.armR, NICHE_W, easeOutBack(clamp((lt - 0.45) / 0.35)), poleR);
    aimHead(rich, vlerp(cam.pos, NICHE_W, 0.45), 0.9);
    speakFace(rich, t, { browAngry: 0.55, smile: 0.35 });
    // BOY jumps in front of the storeroom, arms wide
    place(boy, BP, yB);
    const react = sstep(0.45, 0.95, lt);
    guardArms(react);
    aimHead(boy, headWorld(rich), 0.85);
    setFace(boy, { browAngry: 0.75 * react, open: 0.12 * react, browUp: 0.4 * (1 - react), blink: blinkAt('BOY', t) });
    aimHead(grandpa, headWorld(rich), 0.7);
  }
  else if (s === 1) {
    // close-up: BOY blocks, shakes his head
    const P = BP;
    setCam(P.clone().add(V(0.78, 0.8, 1.68)), P.clone().add(V(0.68, 0.78, 1.48)), P.clone().add(V(0, 0.6, 0)), 38, lt, dur, P.clone().add(V(0, 0.62, 0.15)), 0.016);
    place(boy, P, 0.5);
    rich.root.visible = false;
    const shake = Math.sin(2 * Math.PI * 2 * (lt - 0.35)) * sstep(0.3, 0.55, lt) * (1 - sstep(1.4, 1.8, lt));
    boy.body.rotation.y = -0.06 * shake;
    guardArms(1);
    aimHead(boy, cam.pos, 1, [0.03, 0.34 * shake, 0.05 * shake]);
    speakFace(boy, t, { browAngry: 0.8, gx: -shake * 0.4 });
    aimHead(grandpa, headWorld(boy), 0.7);
  }
  else if (s === 2) {
    // RICH fans MONEY: "your grandpa said a hundred!"
    const P = RP;
    setCam(P.clone().add(V(0.25, 1.3, 2.7)), P.clone().add(V(0.2, 1.3, 2.48)), P.clone().add(V(-0.38, 1.05, 0.05)), 40, lt, dur, P.clone().add(V(0, 1.4, 0.2)), 0.006);
    place(rich, P, 0.08);
    rich.body.rotation.x = -0.04; rich.body.rotation.z = 0.03 * Math.sin(2 * Math.PI * t / (BEAT * 2));
    const fan = easeOutBack(clamp((lt - 0.15) / 0.5));
    const flick = Math.sin(2 * Math.PI * 2 * t) * sstep(0.6, 0.9, lt);
    aimHead(rich, cam.pos, 1, [0, 0, 0.05]);
    speakFace(rich, t, { browUp: sstep(0.1, 0.45, lt) * (0.85 + 0.15 * flick), smile: 0.6, gx: 0.2 });
    ik(rich.armR, BW(rich, -0.2, 0.42, 0.34).add(V(0, 0.02 * flick, 0)), poleR);
    ik(rich.armL, BW(rich, 0.22, 0.32, 0.3), poleL);
    moneyState = { visible: true, pos: handWorld(rich.armR), fan: clamp(fan, 0, 1.15), wobble: flick, roll: 0.15 + 0.08 * flick, flat: false };
    place(boy, BP, yB); guardArms(1);
    aimHead(boy, moneyState.pos, 0.85);
    setFace(boy, { browAngry: 0.7, blink: blinkAt('BOY', t) });
    aimHead(grandpa, headWorld(rich), 0.7);
  }
  else if (s === 3) {
    // GRANDFATHER on BENCH: "not for money — for labour"
    setCam(V(-1.1, 1.16, 0.15), V(-1.14, 1.14, -0.12), V(-1.3, 1.04, -2.0), 36, lt, dur, G0.clone().add(V(0, 1.15, 0.15)), 0.02);
    aimHead(grandpa, cam.pos, 0.85, [0.04 * beat(t), 0, 0.07]);
    speakFace(grandpa, t, { smile: 0.9, lid: 0.45, browUp: 0.15 + 0.25 * sstep(1.2, 1.5, lt) });
    const fin = sstep(1.15, 1.55, lt);
    const stroke = 0.5 - 0.5 * Math.cos(2 * Math.PI * lt / (BEAT * 2));
    grandpa.head.updateMatrixWorld(true);
    ik(grandpa.armR, grandpa.head.localToWorld(grandpa.HC.clone().add(V(0.01, -0.17 - 0.12 * stroke, 0.21))), V(-1, -0.8, 0.1));
    ik(grandpa.armL, vlerp(BW(grandpa, 0.13, 0.08, 0.36), BW(grandpa, 0.3, 0.66, 0.3), fin), V(1, -1, -0.2));
    grandpa.armL.finger.visible = fin > 0.5;
    place(boy, V(-0.42, 0, -1.48), yawTo(V(-0.42, 0, -1.48), G0));
    place(rich, RP, yR);
  }
  else if (s === 4) {
    // BOY hands RICH a lump of wet clay: "make one yourself!"
    setCam(V(-0.78, 1.06, 3.05), V(-0.7, 1.04, 2.85), V(0.22, 1.0, 0.28), 40, lt, dur);
    place(boy, B4, 0.5); place(rich, RP, -1.0);
    rich.body.rotation.x = 0.15 + 0.05 * sstep(0.2, 1.0, lt);
    const ext = easeInOut((lt - 0.3) / 0.6);
    const xfer = easeInOut((lt - 0.95) / 0.6);
    const cBoy = W2(boy, 0, lerp(0.5, 0.56, ext), lerp(0.2, 0.34, ext));
    const cRich = BW(rich, 0, 0.2, 0.34);
    const cc = vlerp(cBoy, cRich, xfer);
    clayState = { visible: true, pos: cc, scale: V(1, 1, 1), yaw: lerp(0.5, -1.0, xfer) };
    if (lt < 1.35) holdJarWith(boy, cc, 0.092, 0.0);
    else {
      const k = sstep(1.35, 1.7, lt);
      pointAt(boy, boy.armR, headWorld(rich), k, poleR);
      ik(boy.armL, vlerp(restHand(boy, boy.armL), BW(boy, 0.2, 0.1, 0.03), k), poleL);
    }
    aimHead(boy, lt < 1.6 ? headWorld(rich) : cam.pos, 0.85);
    speakFace(boy, t, { smile: 0.55, browUp: 0.35 });
    if (lt > 0.65) holdJarWith(rich, cc, 0.092, 0);
    aimHead(rich, cc, 0.9);
    const ew = sstep(1.3, 1.8, lt);
    setFace(rich, { open: 0.12 * ew, browTilt: 0.7 * ew, browAngry: 0.25 * ew, blink: blinkAt('RICH', t), gy: -0.6 });
  }
  else if (s === 5) {
    // RICH squeezes the clay — it oozes and collapses
    const P = RP;
    setCam(P.clone().add(V(0.05, 1.52, 1.6)), P.clone().add(V(0.03, 1.49, 1.4)), P.clone().add(V(0, 1.42, 0.1)), 40, lt, dur, P.clone().add(V(0, 1.4, 0.3)), 0.012);
    place(rich, P, 0.0);
    const ks = easeInOut((lt - 0.15) / 0.6);
    const kc = easeIn((lt - 0.95) / 0.45);
    const tremble = 0.006 * Math.sin(lt * 60) * (ks - kc > 0.2 ? 1 : 0);
    rich.body.rotation.x = 0.05 + 0.04 * ks * (1 - kc);
    const c0 = BW(rich, 0, 0.36, 0.34);
    const cc = c0.clone().add(V(tremble, -0.03 * kc, 0));
    const sx = lerp(lerp(1, 0.55, ks), 1.42, kc), sy = lerp(lerp(1, 1.35, ks), 0.62, kc), sz = lerp(lerp(1, 1.15, ks), 1.3, kc);
    clayState = { visible: true, pos: cc, scale: V(sx, sy, sz), yaw: 0 };
    const r = rightOf(rich);
    if (lt < 1.2) {
      const spread = lerp(0.095, 0.05, ks);
      ik(rich.armR, cc.clone().addScaledVector(r, spread), poleR);
      ik(rich.armL, cc.clone().addScaledVector(r, -spread), poleL);
    } else richHoldsBlob(0);
    dirtyHands(rich, lt > 0.4);
    // drip falls off and splats on the floor
    const d0 = 1.15;
    if (lt > d0) {
      const dt = lt - d0, y0 = c0.y - 0.08, y = y0 - 4.9 * dt * dt;
      dripState = { visible: true, pos: V(c0.x + 0.03, Math.max(0.006, y), c0.z + 0.04), flat: y <= 0.006 ? 1 : 0 };
    }
    const shock = sstep(0.95, 1.2, lt);
    aimHead(rich, lt < 1.6 ? cc : cam.pos, 0.95);
    speakFace(rich, t, { browAngry: 0.6 * (1 - shock), browUp: shock, browTilt: 0.5 * shock, gy: lt < 1.6 ? -0.7 : 0 });
    place(boy, P.clone().add(V(-0.75, 0, 0.3)), 1.2);
  }
  else if (s === 6) {
    // GRANDFATHER: "hard, isn't it? that's why it is gold" — fireworks start
    setCam(V(-0.86, 1.08, 0.82), V(-0.9, 1.05, 0.56), V(-1.04, 0.98, -1.95), 40, lt, dur, G0.clone().add(V(0, 1.1, 0.2)), 0.006);
    aimHead(grandpa, cam.pos, 0.9, [0.03 * beat(t), 0, -0.05]);
    speakFace(grandpa, t, { smile: 1, lid: 0.4, browUp: 0.25 });
    const show = sstep(1.0, 1.5, lt);
    ik(grandpa.armL, vlerp(BW(grandpa, 0.14, 0.08, 0.36), BW(grandpa, 0.44, 0.36, 0.22), show), V(1, -1, -0.2));
    grandpa.armL.hand.rotation.z = 0.6 * show;
    const stroke = 0.5 - 0.5 * Math.cos(2 * Math.PI * lt / (BEAT * 2));
    grandpa.head.updateMatrixWorld(true);
    ik(grandpa.armR, grandpa.head.localToWorld(grandpa.HC.clone().add(V(0.01, -0.17 - 0.12 * stroke, 0.21))), V(-1, -0.8, 0.1));
    const hop = Math.abs(Math.sin(2 * Math.PI * t / (BEAT * 2))) * 0.02 * sstep(0.6, 1.0, lt);
    place(boy, V(-0.76, hop, -1.6), -0.3);
    aimHead(boy, lt < 2.2 ? headWorld(grandpa) : cam.pos, 0.85);
    setFace(boy, { smile: 1, open: 0.25 + 0.15 * beat(t * 2), browUp: 0.6, blink: blinkAt('BOY', t) });
    ik(boy.armR, BW(boy, -0.2, 0.1, 0.03), poleR); ik(boy.armL, BW(boy, 0.2, 0.1, 0.03), poleL);
    place(rich, RP, yR);
  }
  else if (s === 7) {
    // RICH hero shot, low angle, fireworks over the wall: "I'll work this new year!"
    const P = RP;
    setCam(P.clone().add(V(-0.38, 0.62, 1.95)), P.clone().add(V(-0.32, 0.55, 1.72)), P.clone().add(V(0, 1.32, 0)), 46, lt, dur);
    heroPose(t, lt);
  }
  else {
    // END: camera tilts up from the hero to the fireworks
    const P = RP;
    const k = easeInOut(lt / 2.0);
    cam.pos.copy(P.clone().add(V(-0.32, 0.55, 1.72)).add(V(0, 0.15 * k, 0.3 * k)));
    cam.look.copy(vlerp(P.clone().add(V(0, 1.32, 0)), V(0.0, 7.5, -6), k));
    cam.fov = 46; cam.focus = null; cam.aperture = 0;
    heroPose(t, CUTS[8] - CUTS[7] + lt);
  }

  // apply props
  money.visible = moneyState.visible;
  if (money.visible) {
    money.position.copy(moneyState.pos);
    money.lookAt(cam.pos); money.rotateZ(moneyState.roll);
    setMoney(moneyState.fan, moneyState.wobble);
  }
  note.visible = false;
  clay.visible = clayState.visible;
  if (clay.visible) { clay.position.copy(clayState.pos); clay.scale.copy(clayState.scale); clay.rotation.set(0, clayState.yaw, 0); }
  drip.visible = dripState.visible;
  if (drip.visible) { drip.position.copy(dripState.pos); drip.scale.set(lerp(0.024, 0.04, dripState.flat), lerp(0.024, 0.006, dripState.flat), lerp(0.024, 0.04, dripState.flat)); }
  sack.visible = sackState.visible;
  sack.position.copy(sackState.pos); sack.rotation.y = sackState.yaw;
  sack.scale.set(1 + 0.6 * sackState.squash, 1 - sackState.squash, 1 + 0.6 * sackState.squash);
  sackShadow.visible = sack.visible; sackShadow.position.set(sackState.pos.x, 0.003, sackState.pos.z);
  sackShadow.material.opacity = 0.55;
  for (const ch of Object.values(CHARS)) {
    ch.shadow.visible = ch.root.visible;
    ch.shadow.position.set(ch.root.position.x, 0.003, ch.root.position.z + (ch === grandpa ? 0.3 : 0));
  }
}
