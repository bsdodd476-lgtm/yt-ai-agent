// Episode 3 — "Sinov" (The Trial): first tile cracks in the kiln; Aziz learns the last secret — patience.
import { PI, P, faceTo, handPos, headPos, mixV, clamp, sstep, ease, easeOut, easeOutBack, lerp, toScreen, THREE } from './kit.js';
import { SHOP } from './sets.js';
import { camera } from './core.js';

const USTA = [0.4, 0, -1.45];
const KILN_MOUTH = new THREE.Vector3(-2.2, 0.62, -1.27);
function shop(c) { c.look('shopEve', 'shop'); }
function tableProps(c, k = 1) { for (const n of ['sand', 'stone', 'flame']) { SHOP[n].visible = true; SHOP[n].scale.setScalar(1); } }

export default {
  title: 'Sinov',
  endLines: [{ text: 'DAVOMI BOR...', big: true, col: '#7ff0ff' }, { text: '4-qism — ertaga!', col: '#ffe9a8' }],
  shots: {
    // "Bolalar daryo qumini va ko'k toshni topib kelishdi."
    N6(c) {
      shop(c); const { aziz, malika, usta, nur } = c.C; c.show(aziz, malika, usta, nur);
      const k = c.u;
      const ap = mixV([-2.6, 0, 1.4], [-0.15, 0, 0.35], ease(clamp(k / 0.55)));
      const mp = mixV([-3.0, 0, 1.8], [0.75, 0, 0.4], ease(clamp((k - 0.08) / 0.55)));
      aziz.place(...ap, faceTo(ap, [0, 0, -1])); aziz.pose(P('carry', 'relaxed', sstep(0.55, 0.7, k)), c.t, { walk: k < 0.55, armsBusy: true }); aziz.face.mood = 'happy';
      malika.place(...mp, faceTo(mp, [0.6, 0, -1])); malika.pose(P('carry', 'relaxed', sstep(0.62, 0.77, k)), c.t, { walk: k < 0.63, armsBusy: true }); malika.face.mood = 'happy';
      usta.place(...USTA, 0); usta.pose(P('armsCross', {}, 1), c.t); usta.face.mood = 'happy';
      nur.place(0.5, 1.75, -0.2, 0); nur.face.mood = 'happy';
      SHOP.sand.visible = true; SHOP.stone.visible = true;
      if (k < 0.58) { SHOP.sand.position.copy(handPos(aziz, 'r')).add(new THREE.Vector3(0.05, -0.05, 0.05)); }
      else SHOP.sand.position.set(0.0, 0.87, -0.95);
      if (k < 0.65) { SHOP.stone.position.copy(handPos(malika, 'l')).add(new THREE.Vector3(0, -0.04, 0.04)); }
      else SHOP.stone.position.set(0.55, 0.87, -1.0);
      c.camPath([[[1.9, 1.7, 2.6], [-0.3, 1.0, -0.4], 46], [[1.6, 1.65, 2.2], [0.1, 1.0, -0.6], 42]], k);
    },
    // "Endi koshinni xumdonga qo'yamiz." — tile into the kiln
    U4(c) {
      shop(c); const { usta, aziz } = c.C; c.show(usta, aziz); tableProps(c);
      usta.place(-1.7, 0, -0.35, faceTo([-1.7, 0, -0.35], [-2.2, 0, -2.3])); usta.pose(P('tongs', {}, 1), c.t, { talk: 1 }); usta.face.mood = 'neutral';
      aziz.place(-0.9, 0, 0.35, faceTo([-0.9, 0, 0.35], [-2.2, 0.6, -1.3])); aziz.pose(P('relaxed', {}, 1), c.t, { headTurn: 0 }); aziz.face.mood = 'amazed';
      SHOP.kilnDoor.visible = false; SHOP.rawTile.visible = true; SHOP.crackLine.visible = false;
      const push = ease(clamp(c.u / 0.8));
      const tp = new THREE.Vector3().lerpVectors(new THREE.Vector3(-1.85, 0.95, -0.75), KILN_MOUTH.clone().add(new THREE.Vector3(0, 0, -0.25)), push);
      SHOP.rawTile.position.copy(tp); SHOP.rawTile.rotation.set(-Math.PI / 2 + 0.2, 0, 0);
      SHOP.tongs.visible = true; SHOP.tongs.position.copy(tp); SHOP.tongs.lookAt(handPos(usta, 'r')); SHOP.tongs.rotateY(Math.PI);
      c.camPath([[[-0.95, 1.05, -0.2], [-2.05, 0.75, -1.35], 34], [[-1.05, 0.95, -0.45], [-2.15, 0.7, -1.3], 32]], c.u);
    },
    // Aziz: "Bo'ldi, tayyor bo'lgandir!" — impatience
    A5(c) {
      shop(c); const { aziz, usta } = c.C; c.show(aziz); tableProps(c);
      const hop = Math.abs(Math.sin(c.lt * 9)) * 0.06 * (1 - sstep(0.6, 1, c.u));
      aziz.place(-1.2, 0, 0.15, faceTo([-1.2, 0, 0.15], [-2.2, 0, -1.3])); aziz.pose(P('bothFists', 'reachUp', sstep(0.6, 0.9, c.u)), c.t, { talk: 1, bob: hop }); aziz.face.mood = 'impatient';
      usta.place(-1.6, 0, -0.6, 0.6); usta.pose(P('relaxed', {}, 1), c.t); usta.face.mood = 'surprised';
      SHOP.kilnDoor.visible = true;
      c.cam([-2.0, 1.1, -1.05], [-1.2, 1.1, 0.15], 36);
      const h = toScreen(camera, headPos(aziz).add(new THREE.Vector3(0.1, 0.4, 0)));
      c.fx.emotes.push({ kind: 'anger', x: h.x + 110, y: h.y - 40, s: 0.9 + Math.sin(c.t * 14) * 0.08 });
    },
    // "Qars! Koshin yorilib ketdi." — pulled out too early, the tile cracks
    N7(c) {
      shop(c); const { aziz, usta } = c.C; c.show(aziz, usta); tableProps(c);
      aziz.place(-1.5, 0, -0.45, faceTo([-1.5, 0, -0.45], [-2.2, 0, -2.3])); aziz.pose(P('tongs', {}, 1), c.t); aziz.face.mood = 'surprised';
      usta.place(-0.8, 0, -0.9, -0.9); usta.pose(P('relaxed', {}, 1), c.t); usta.face.mood = 'surprised';
      SHOP.kilnDoor.visible = false; SHOP.rawTile.visible = true;
      const crack = c.ls + 0.15;
      SHOP.rawTile.position.set(-1.7, 1.0, -0.95); SHOP.rawTile.rotation.set(0.2, 0.5, 0);
      SHOP.rawTile.material.color.setRGB(1.0, lerp(0.55, 0.62, sstep(crack, crack + 2, c.lt)), lerp(0.3, 0.6, sstep(crack, crack + 2, c.lt)));
      SHOP.crackLine.visible = c.lt > crack;
      c.fx.shake = c.lt > crack ? 0.05 * (1 - sstep(crack, crack + 0.6, c.lt)) : 0;
      c.fx.flash = c.lt > crack ? 0.8 * (1 - sstep(crack, crack + 0.3, c.lt)) : 0; c.fx.flashCol = '255,200,120';
      c.cam([-0.75, 1.25, -1.45], [-1.6, 1.02, -0.85], 38);
      c.fx.speed = c.lt > crack ? 0.8 * (1 - sstep(crack + 0.4, crack + 1.5, c.lt)) : 0;
    },
    // Aziz, defeated: "Men hech narsaga yaramayman. Taslim bo'laman."
    A6(c) {
      shop(c); const { aziz } = c.C; c.show(aziz); tableProps(c);
      aziz.place(-0.6, 0, 1.2, 0.35); aziz.pose(P('sadSit', {}, 1), c.t, { talk: 0.5 }); aziz.face.mood = 'sad'; aziz.face.tear = sstep(0.2, 0.5, c.u); aziz.face.lookY = 0.6; aziz.j.head.rotation.x -= 0.25;
      c.camPath([[[-0.3, 0.72, 2.4], [-0.6, 0.62, 1.2], 36], [[-0.32, 0.7, 2.25], [-0.6, 0.62, 1.2], 34]], c.u);
      c.fx.gloom = 0.9; c.fx.vig = 0.65;
    },
    // Malika: "Aziz, birinchi urinishda hech kim usta bo'lmagan."
    M4(c) {
      shop(c); const { aziz, malika } = c.C; c.show(aziz, malika); tableProps(c);
      aziz.place(-0.6, 0, 1.2, 0.35); aziz.pose(P('sadSit', {}, 1), c.t, { lookDown: -0.25 * sstep(0.4, 0.8, c.u) }); aziz.face.mood = 'sad'; aziz.face.tear = 1 - sstep(0.5, 0.9, c.u);
      malika.place(-0.05, 0, 1.25, -1.1); malika.pose(P('kneel', 'handOnShoulder', 0.6), c.t, { talk: 1, headTilt: 0.15 }); malika.face.mood = 'happy'; malika.face.closedSmile = false;
      c.camPath([[[0.6, 0.95, 3.0], [-0.3, 0.62, 1.2], 40], [[0.5, 0.92, 2.8], [-0.3, 0.64, 1.2], 37]], c.u);
    },
    // Nur: "Shoshma. Oxirgi sir, bu sabr..."
    R5(c) {
      shop(c); const { aziz, malika, nur } = c.C; c.show(aziz, malika, nur); tableProps(c);
      aziz.place(-0.6, 0, 1.2, 0.35); aziz.pose(P('sadSit', 'sitFloor', sstep(0.2, 0.6, c.u)), c.t, { lookDown: -0.45 }); aziz.face.mood = c.u > 0.6 ? 'neutral' : 'sad'; aziz.face.lookY = -0.8;
      malika.place(-0.05, 0, 1.25, -1.1); malika.pose(P('kneel', {}, 1), c.t, { lookDown: -0.4 }); malika.face.mood = 'happy';
      nur.place(-0.35, 1.25, 1.75, PI + 0.3); c.nurOpts = { glowAmt: 1.3 }; nur.face.mood = 'happy'; nur.face.closedSmile = c.u < 0.35;
      c.camPath([[[-0.15, 0.85, 0.15], [-0.4, 1.05, 1.6], 38], [[-0.2, 0.85, 0.35], [-0.4, 1.1, 1.6], 34]], c.u);
      const s = toScreen(camera, new THREE.Vector3(-0.35, 1.25, 1.75)); c.fx.sparkle = { a: 0.8, x: s.x, y: s.y, r: 280, col: '#c8f8ff' };
    },
    // Usta: "To'g'ri aytadi. Olov shoshilganni yoqtirmaydi."
    U5(c) {
      shop(c); const { usta, aziz, malika, nur } = c.C; c.show(usta, aziz, malika, nur); tableProps(c);
      usta.place(0.5, 0, 0.0, -1.9); usta.pose(P('armsCross', {}, 1), c.t, { talk: 1, lookDown: 0.15 }); usta.face.mood = 'happy';
      aziz.place(-0.6, 0, 1.2, 0.35); aziz.pose(P('sitFloor', {}, 1), c.t, { headTurn: 0.9, lookDown: -0.3 }); aziz.face.mood = 'neutral';
      malika.place(-0.05, 0, 1.25, -1.1); malika.pose(P('kneel', {}, 1), c.t); malika.face.mood = 'happy';
      nur.place(-0.35, 1.25, 1.75, PI); nur.face.mood = 'happy';
      const kk = clamp(c.lt / (c.d + 3));
      c.camPath([[[-1.05, 1.55, 0.85], [0.5, 1.55, 0.0], 32], [[-1.9, 1.9, 2.6], [0.0, 1.0, 0.3], 42]], kk);
    },
  },
};
