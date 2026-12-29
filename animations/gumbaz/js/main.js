// Ko'k Gumbaz Siri — engine: shot sequencing, camera, faces, overlays; exposes renderAt(t).
import { THREE, scene, camera, renderer, glCanvas, ctx2d, W, H, clamp, lerp, ease, noise1, V, setShadowBox, key } from './core.js';
import { buildCast } from './chars.js';
import { applyLook, tickSets, domeFX, ROOF, SHOP, STREET } from './sets.js';
import * as OV from './overlay.js';

const q = new URLSearchParams(location.search);
const EP = q.get('ep') || '1';
const TL = window.TIMELINE[EP];
export const C = buildCast(scene);
const SHOTS = (await import(`./ep${EP}.js`)).default;

const ALL = [C.aziz, C.malika, C.usta];
function resetFrame() {
  for (const ch of [...ALL, C.nur]) { ch.setVisible(false); Object.assign(ch.face, { mood: 'neutral', mouth: 0, lookX: 0, lookY: 0, tear: 0, sweat: 0, closedSmile: false }); }
  C.nur.face.mood = 'happy';
  for (const ch of ALL) ch.root.scale.setScalar(1);
  domeFX.fade.value = 0; domeFX.restore.value = 0;
  ROOF.crackGlow.material.opacity = 0; ROOF.crack.visible = true; ROOF.kite.visible = false; ROOF.string.visible = false;
  for (const k of ['sand', 'stone', 'flame', 'newTile', 'rawTile', 'tongs']) SHOP[k].visible = false;
  SHOP.kilnDoor.visible = true; SHOP.shaft.material.opacity = 0; SHOP.winGlow.material.opacity = 0; SHOP.newTileGlow.material.opacity = 0;
  SHOP.book.visible = true;
  SHOP.sand.position.set(0.0, 0.87, -0.95); SHOP.stone.position.set(0.55, 0.87, -1.0); SHOP.rawTile.material.color.set(0x9aa0a8);
  SHOP.kilnDoor.position.x = 0; SHOP.lampL.intensity = 2.2; SHOP.lampGlow.material.opacity = 0.8; SHOP.crackLine.visible = true;
}

function envAt(shot, t) {
  if (!shot || t < shot.ls || t > shot.le) return 0;
  const i = Math.floor((t - shot.ls) * 30); return shot.env[i] || 0;
}
const SPKCH = { A: 'aziz', M: 'malika', U: 'usta', R: 'nur' };

let lastLookName = '';
const SHADOW = { roof: [0, -1.5, 6], street: [0, -6, 8], shop: [0, -0.6, 4.5] };
const KEYOFF = {};
function makeCtx(shot, t, idx) {
  const lt = t - shot.t0, d = shot.t1 - shot.t0;
  const fx = { speed: 0, hlines: 0, gloom: 0, flash: 0, sparkle: null, emotes: [], shake: 0, vig: 0.42, flashCol: '255,255,255' };
  const ctx = {
    t, lt, d, u: lt / d, shot, idx, C, fx, ls: shot.ls - shot.t0, le: shot.le - shot.t0,
    look(name, set) { lastLookName = name; setShadowBox(...(SHADOW[set] || [0, 0, 6])); applyLook(name, set); },
    cam(pos, tgt, fov = 35, roll = 0) {
      const sh = fx.shake;
      camera.position.set(pos[0] + noise1(t * 2.1) * 0.012 + noise1(t * 31) * sh, pos[1] + noise1(t * 1.7 + 5) * 0.01 + noise1(t * 29 + 3) * sh, pos[2]);
      camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(...tgt); camera.rotateZ(roll);
    },
    camPath(keys, k) { // keys: [[pos,tgt,fov], ...] eased between
      const n = keys.length - 1, x = clamp(k) * n, i = Math.min(n - 1, Math.floor(x)), f = ease(x - i);
      const A = keys[i], B = keys[i + 1] || A;
      this.cam(A[0].map((v, j) => lerp(v, B[0][j], f)), A[1].map((v, j) => lerp(v, B[1][j], f)), lerp(A[2] || 35, B[2] || 35, f), lerp(A[3] || 0, B[3] || 0, f));
    },
    talk(spk) { return shot.spk === spk ? envAt(shot, t) : 0; },
    show(...chs) { chs.forEach((c) => c.setVisible(true)); },
    face(ch, f) { Object.assign(ch.face, f); },
    shadow(cx, cz, half = 5) { setShadowBox(cx, cz, half); key.position.copy(key.target.position).add(KEYOFF[lastLookName] || new THREE.Vector3(6, 7, 9)); },
  };
  return ctx;
}

function finishFaces(ctx) {
  for (const ch of [...ALL, C.nur]) {
    if (!ch.root.visible) continue;
    const spk = Object.keys(SPKCH).find((k) => C[SPKCH[k]] === ch);
    const e = ctx.talk(spk);
    if (e > 0) ch.face.mouth = Math.max(ch.face.mouth, clamp(e * 1.15));
    const base = ch.face.open === undefined ? 1 : ch.face.eyes ?? 1;
    ch.face.open = Math.min(ch.face.eyes ?? 1, ch.blinkAt(ctx.t));
    if (ch !== C.nur) ch.paint();
  }
}

export function renderAt(t) {
  const shots = TL.shots;
  let idx = shots.findIndex((s) => t >= s.t0 && t < s.t1);
  if (idx < 0) idx = shots.length - 1;
  const shot = shots[idx];
  resetFrame();
  for (const ch of [...ALL, C.nur]) ch.face.eyes = 1;
  const ctx = makeCtx(shot, t, idx);
  const fn = SHOTS.shots[shot.id];
  fn(ctx);
  finishFaces(ctx);
  if (C.nur.root.visible) C.nur.update(t, ctx.nurOpts || {});
  tickSets(t);
  renderer.render(scene, camera);
  // composite
  ctx2d.drawImage(glCanvas, 0, 0, W, H);
  const fx = ctx.fx;
  OV.vignette(fx.vig);
  if (fx.gloom) OV.gloom(fx.gloom);
  if (fx.speed) OV.speedLines(fx.speed, t, fx.speedX, fx.speedY, fx.speedCol);
  if (fx.hlines) OV.hLines(fx.hlines, t);
  if (fx.sparkle) OV.sparkleBurst(fx.sparkle.a, t, fx.sparkle.x, fx.sparkle.y, fx.sparkle.r, fx.sparkle.col);
  for (const e of fx.emotes) OV.emote(e.kind, e.x, e.y, e.s, t);
  if (fx.flash) OV.flash(fx.flash, fx.flashCol);
  if (t < TL.end) OV.subtitle(shot, t);
  OV.titleCard(EP, SHOTS.title, t);
  OV.endCard(SHOTS.endLines, t, TL.end + 0.1);
}

await Promise.all([
  document.fonts.load('800 60px "Baloo 2"'), document.fonts.load('italic 700 54px "Baloo 2"'), document.fonts.load('110px "Bangers"'),
]);
await document.fonts.ready;
window.renderAt = renderAt;
window.DURATION = TL.dur;
window.FPS = 24;
if (q.has('t')) renderAt(parseFloat(q.get('t')));
window.__ready = true;
