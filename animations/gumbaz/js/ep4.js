// Episode 4 — "Ko'k nur" (Blue Light): the patient night, the perfect tile, the dome reborn at sunrise.
import { PI, P, faceTo, handPos, headPos, mixV, clamp, sstep, ease, easeOut, easeOutBack, lerp, toScreen, THREE } from './kit.js';
import { SHOP, ROOF, setKite, domeFX, setSkyLerp, applyLook } from './sets.js';
import { camera } from './core.js';

const USTA = [0.4, 0, -1.45];
const CRACK = new THREE.Vector3(0, 1.45, -2.59);
const kiteStuck = new THREE.Vector3(0.28, 2.12, -2.46);
function tableProps() { for (const n of ['sand', 'stone', 'flame']) { SHOP[n].visible = true; SHOP[n].scale.setScalar(1); } }

export default {
  title: "Ko'k nur",
  endLines: [{ text: 'TAMOM', big: true, col: '#7ff0ff' }, { text: 'Sabr — eng katta sir.', col: '#ffe9a8' }, { text: "Ko'k Gumbaz Siri · 4 qism", col: '#c9b8ff' }],
  shots: {
    // "Bu safar Aziz kutdi. Butun tun." — night vigil by the kiln
    N8(c) {
      c.look('shopNight', 'shop'); const { aziz, nur } = c.C; c.show(aziz, nur); tableProps();
      aziz.place(-1.75, 0, -0.35, faceTo([-1.75, 0, -0.35], [-2.2, 0, -2.3]) + 0.4);
      const doze = sstep(0.55, 0.8, c.u) * (1 - sstep(0.85, 0.95, c.u));
      aziz.pose(P('sitFloor', 'doze', doze), c.t, { headTurn: -0.3 }); aziz.face.mood = doze > 0.5 ? 'neutral' : 'determined'; aziz.face.eyes = 1 - doze * 0.85;
      nur.place(-1.45, 1.05, -0.15, -0.6); c.nurOpts = { glowAmt: 0.6, scale: 0.8 }; nur.face.mood = 'happy'; nur.face.closedSmile = true; nur.face.eyes = 0.05;
      SHOP.lampL.intensity = 0.6; SHOP.lampGlow.material.opacity = 0.3;
      c.camPath([[[-0.25, 1.35, 1.2], [-1.85, 0.75, -0.6], 40], [[-0.6, 1.1, 0.6], [-1.85, 0.7, -0.6], 36]], c.u);
      c.fx.vig = 0.7;
    },
    // "Tong otdi. Aziz xumdonni sekin ochdi." — dawn light, blue glow from inside
    N9(c) {
      c.look('shopDawn', 'shop'); const { aziz } = c.C; c.show(aziz); tableProps();
      SHOP.lampL.intensity = 0.8; SHOP.shaft.material.opacity = 0.18; SHOP.winGlow.material.opacity = 0.6;
      aziz.place(-1.95, 0, -0.55, PI); const open = sstep(0.35, 0.8, c.u);
      aziz.pose(P('kneel', 'offer', open * 0.6), c.t, { lookDown: 0.2 }); aziz.face.mood = open > 0.7 ? 'amazed' : 'determined';
      SHOP.kilnDoor.visible = open < 0.5; SHOP.kilnDoor.position.x = open * 0.7;
      SHOP.newTile.visible = open > 0.4; SHOP.newTile.position.set(-2.2, 0.62, -1.4); SHOP.newTile.rotation.set(0, 0, 0);
      SHOP.newTileGlow.material.opacity = open * 1.2;
      if (c.u < 0.4) c.cam([-0.6, 1.1, 0.9], [-1.95, 0.8, -1.2], 42);
      else { c.cam([-0.9, 1.0, -1.65], [-2.0, 0.8, -0.85], 40); const s = toScreen(camera, headPos(aziz)); c.fx.sparkle = { a: open, x: s.x, y: s.y + 140, r: 300, col: '#9ff3ff' }; }
    },
    // Usta: "Sabr qilding, bolam. Mana uning mevasi."
    U6(c) {
      c.look('shopDawn', 'shop'); const { usta, aziz, malika } = c.C; c.show(usta, aziz, malika); tableProps();
      SHOP.shaft.material.opacity = 0.18; SHOP.winGlow.material.opacity = 0.6;
      usta.place(-0.7, 0, -0.9, 0.5); usta.pose(P('offer', {}, 1), c.t, { talk: 1, lookDown: 0.2 }); usta.face.mood = 'proud';
      aziz.place(-0.15, 0, 0.0, faceTo([-0.15, 0, 0], [-0.7, 0, -0.9])); aziz.pose(P('relaxed', 'cup', sstep(0.5, 0.8, c.u)), c.t, { lookDown: 0.2 }); aziz.face.mood = 'amazed';
      malika.place(0.45, 0, 0.3, faceTo([0.45, 0, 0.3], [-0.7, 0, -0.9])); malika.pose(P('relaxed', {}, 1), c.t); malika.face.mood = 'happy';
      const hp = handPos(usta, 'l').add(handPos(usta, 'r')).multiplyScalar(0.5);
      SHOP.newTile.visible = true; SHOP.newTile.position.copy(hp).add(new THREE.Vector3(0, 0.04, 0)); SHOP.newTile.rotation.set(-1.2, 0.5, 0); SHOP.newTileGlow.material.opacity = 1;
      c.camPath([[[0.9, 1.45, 0.4], [-0.55, 1.2, -0.6], 38], [[0.8, 1.4, 0.2], [-0.55, 1.2, -0.6], 34]], c.u);
      const s = toScreen(camera, hp); c.fx.sparkle = { a: 0.9, x: s.x, y: s.y, r: 220, col: '#bff7ff' };
    },
    // Rooftop at sunrise — Malika: "Ehtiyot bo'l, Aziz!"
    M5(c) {
      c.look('grey', 'roof'); setSkyLerp('grey', 'sunrise', 0.25); domeFX.fade.value = 1;
      const { aziz, malika } = c.C; c.show(aziz, malika);
      ROOF.kite.visible = true; setKite(kiteStuck, c.t, 0.4, null);
      aziz.place(0.04, 0, -2.29, PI); aziz.pose(P('stand', { rUp: [-2.3, 0, -0.05], rLo: [-0.2, 0, 0], tiptoe: 1, head: [-0.4, 0, 0] }, sstep(0, 0.6, c.u)), c.t);
      const hp = handPos(aziz, 'r'); SHOP.newTile.visible = false;
      ROOF.crackGlow.material.opacity = 0.3;
      malika.place(0.9, 0, -0.9, faceTo([0.9, 0, -0.9], [0.04, 0, -2.29])); malika.pose(P('cup', {}, 1), c.t, { talk: 1 }); malika.face.mood = 'worried';
      c.cam([1.9, 1.25, -0.2], [0.45, 1.3, -1.6], 40);
    },
    // "Koshin o'z joyiga tushdi va gumbaz bo'ylab ko'k nur taraldi!"
    N10(c) {
      c.look('grey', 'roof'); const k = c.u, place = 0.3;
      const { aziz, malika, nur } = c.C; c.show(aziz, malika, nur);
      const restore = sstep(place, 0.95, k);
      domeFX.fade.value = 1; domeFX.restore.value = restore;
      setSkyLerp('grey', 'sunrise', 0.25 + 0.75 * sstep(place, 1, k));
      ROOF.kite.visible = true; setKite(kiteStuck, c.t, 0.4, null);
      ROOF.crack.visible = k < place; ROOF.crackGlow.material.opacity = k < place ? 0.4 : 1.4 * (1 - sstep(place, place + 0.4, k));
      aziz.place(0.04, 0, lerp(-2.29, -1.6, sstep(place, place + 0.25, k)), PI);
      aziz.pose(P({ rUp: [-2.4, 0, -0.05], rLo: [-0.1, 0, 0], tiptoe: 1, head: [-0.4, 0, 0] }, 'relaxed', sstep(place, place + 0.2, k)), c.t, { lookDown: -0.5 });
      malika.place(0.9, 0, -0.9, faceTo([0.9, 0, -0.9], [0, 0, -2.5])); malika.pose(P('cup', 'cheer', sstep(0.5, 0.7, k)), c.t, { lookDown: -0.4 }); malika.face.mood = 'amazed';
      nur.place(0, lerp(1.4, 2.4, sstep(place, 0.9, k)), lerp(-2.4, -1.9, sstep(place, 0.9, k)), 0); c.nurOpts = { glowAmt: 1 + restore, scale: k < place ? 0.01 : lerp(0.3, 1.1, sstep(place, place + 0.2, k)) };
      c.fx.flash = sstep(place - 0.02, place, k) * (1 - sstep(place, place + 0.12, k)) * 0.9; c.fx.flashCol = '190,250,255';
      if (k < place) c.cam([0.9, 1.35, -1.45], [0.02, 1.45, -2.5], 30);
      else c.camPath([[[0.6, 1.0, 3.2], [0, 2.4, -5], 50], [[0.3, 1.4, 6.5], [0, 3.2, -5], 52]], (k - place) / (1 - place));
      if (k > place) { const s = toScreen(camera, new THREE.Vector3(0, 3.5, -5)); c.fx.sparkle = { a: restore, x: s.x, y: s.y, r: 520, col: '#bff7ff' }; }
    },
    // Aziz: "Qaranglar! Xuddi osmondek ko'k!"
    A7(c) {
      c.look('sunrise', 'roof'); domeFX.fade.value = 1; domeFX.restore.value = 1;
      const { aziz, malika } = c.C; c.show(aziz, malika);
      aziz.place(0.05, 0, -1.35, 0.1); aziz.pose(P('relaxed', 'cheer', sstep(0.15, 0.4, c.u)), c.t, { talk: 1, bob: Math.abs(Math.sin(c.t * 6)) * 0.04 }); aziz.face.mood = 'amazed';
      malika.place(-0.55, 0, -1.2, 0.3); malika.pose(P('cheer', {}, 1), c.t, { bob: Math.abs(Math.sin(c.t * 6 + 1)) * 0.04 }); malika.face.mood = 'happy'; malika.face.closedSmile = true;
      c.camPath([[[0.25, 0.85, -0.2], [0.0, 1.35, -1.35], 40], [[0.2, 0.8, -0.35], [0.0, 1.38, -1.35], 36]], c.u);
      c.fx.speed = 0.4; c.fx.speedCol = 'rgba(200,250,255,0.7)'; c.fx.speedY = 700;
    },
    // Nur: "Rahmat, do'stlarim! Gumbaz yana tirik!"
    R6(c) {
      c.look('sunrise', 'roof'); domeFX.fade.value = 1; domeFX.restore.value = 1;
      const { aziz, malika, nur } = c.C; c.show(aziz, malika, nur);
      aziz.place(-0.35, 0, -0.75, PI + 0.3); aziz.pose(P('cheer', {}, 1), c.t, { bob: Math.abs(Math.sin(c.t * 6)) * 0.04, lookDown: -0.3 }); aziz.face.mood = 'happy';
      malika.place(0.35, 0, -0.55, PI - 0.3); malika.pose(P('cheer', {}, 1), c.t, { bob: Math.abs(Math.sin(c.t * 6 + 1)) * 0.04, lookDown: -0.3 }); malika.face.mood = 'happy';
      const a = c.lt * 2.2; nur.place(Math.sin(a) * 0.45, 1.75 + Math.sin(a * 2) * 0.08, -1.65 + Math.cos(a) * 0.25, 0); c.nurOpts = { glowAmt: 1.6, scale: 1.1 }; nur.face.mood = 'happy';
      c.camPath([[[1.7, 1.3, 0.3], [0.0, 1.5, -1.6], 44], [[1.5, 1.35, 0.1], [0.0, 1.55, -1.6], 40]], c.u);
      const s = toScreen(camera, nur.root.position.clone()); c.fx.sparkle = { a: 1, x: s.x, y: s.y, r: 380, col: '#fff3b0' };
    },
    // Aziz: "Varragim ham qaytib keldi!" — the kite drifts down into his arms
    A8(c) {
      c.look('sunrise', 'roof'); domeFX.fade.value = 1; domeFX.restore.value = 1;
      const { aziz } = c.C; c.show(aziz);
      const k = ease(clamp(c.u / 0.6));
      ROOF.kite.visible = true;
      aziz.place(0.05, 0, -1.3, 0.1);
      aziz.pose(P('relaxed', 'cheer', sstep(0.3, 0.6, c.u)), c.t, { talk: 1, lookDown: -0.3 }); aziz.face.mood = 'laugh';
      const hp = handPos(aziz, 'r').lerp(handPos(aziz, 'l'), 0.5);
      setKite(new THREE.Vector3().lerpVectors(new THREE.Vector3(0.3, 2.6, -2.3), headPos(aziz).add(new THREE.Vector3(0.32, 0.42, -0.25)), k), c.t, 1 - k * 0.7, null);
      c.camPath([[[0.3, 1.05, 0.2], [0.05, 1.5, -1.3], 42], [[0.25, 1.0, 0.0], [0.05, 1.42, -1.3], 38]], c.u);
    },
    // Usta: "Har bir buyuk ish bitta kichik g'ishtdan boshlanadi." — final wide
    U7(c) {
      c.look('sunrise', 'roof'); domeFX.fade.value = 1; domeFX.restore.value = 1;
      const { aziz, malika, usta, nur } = c.C; c.show(aziz, malika, usta, nur);
      usta.place(1.2, 0, -0.4, faceTo([1.2, 0, -0.4], [0, 0, -1.3])); usta.pose(P('relaxed', {}, 1), c.t, { talk: 1 }); usta.face.mood = 'happy';
      aziz.place(0.05, 0, -1.3, 0.6); aziz.pose(P('hold', {}, 1), c.t); aziz.face.mood = 'happy';
      malika.place(-0.5, 0, -1.1, 0.6); malika.pose(P('relaxed', {}, 1), c.t); malika.face.mood = 'happy';
      ROOF.kite.visible = true; setKite(handPos(aziz, 'l').add(new THREE.Vector3(0.3, 0.25, -0.1)), c.t, 0.2, null);
      nur.place(0.3, 1.9, -1.6, 0.3); nur.face.mood = 'happy';
      const kk = clamp(c.lt / (c.d + 3.5));
      c.camPath([[[1.5, 1.4, 1.6], [0.4, 1.25, -0.9], 36], [[0.6, 2.6, 7.5], [0, 3.0, -4.5], 50]], kk);
    },
  },
};
