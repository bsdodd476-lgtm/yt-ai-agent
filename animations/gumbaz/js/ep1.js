// Episode 1 — "Uyg'onish" (The Awakening): rooftop at sunset, the kite, the cracked tile, Nur.
import { PI, P, faceTo, handPos, headPos, mixV, clamp, sstep, ease, easeOut, easeOutBack, lerp, toScreen, THREE } from './kit.js';
import { ROOF, setKite, domeFX, setSkyLerp } from './sets.js';
import { camera } from './core.js';

const CRACK = [0, 1.45, -2.59];
const kiteStuck = new THREE.Vector3(0.28, 2.12, -2.46);

function roof(c, look = 'sunset') { c.look(look, 'roof'); }

export default {
  title: "Uyg'onish",
  endLines: [{ text: 'DAVOMI BOR...', big: true, col: '#7ff0ff' }, { text: '2-qism — ertaga!', col: '#ffe9a8' }],
  shots: {
    // Samarqand at sunset — crane down from the sky, kite dancing above the roof
    N1(c) {
      roof(c); const { aziz } = c.C; c.show(aziz);
      const k = c.u;
      c.camPath([[[0, 14, 30], [0, 6, -5], 48], [[3.5, 3.2, 10.5], [0, 2.4, -3], 46]], k);
      const ax = lerp(-4.5, -1.2, k);
      aziz.place(ax, 0, 2.2, faceTo([ax, 0, 2.2], [0, 0, -1]));
      aziz.pose(P('relaxed', { rUp: [-2.3, 0, -0.2], rLo: [-0.3, 0, 0] }, 1), c.t, { run: true });
      aziz.face.mood = 'happy';
      ROOF.kite.visible = true;
      const kp = new THREE.Vector3(lerp(-2.5, 1.5, k), 5.6 + Math.sin(c.t * 1.3) * 0.4, lerp(-0.5, -1.8, k));
      setKite(kp, c.t, 1.4, handPos(aziz));
    },
    // "To'xta, varragim! Qochma!" — running at camera, kite string up out of frame
    A1(c) {
      roof(c); const { aziz } = c.C; c.show(aziz);
      const k = c.u, p = mixV([-1.6, 0, 3.0], [-0.3, 0, -0.2], k);
      aziz.place(...p, faceTo(p, [0.4, 0, -2.0]));
      aziz.pose(P('stand', { rUp: [-2.6, 0, -0.25], rLo: [-0.2, 0, 0] }, 1), c.t, { run: true, armsBusy: false });
      aziz.face.mood = 'determined'; aziz.face.lookY = -0.8;
      c.cam([p[0] + 0.55, 0.75, p[2] - 1.5], [p[0], 1.15, p[2]], 44, 0.06);
      ROOF.kite.visible = true;
      const kp = new THREE.Vector3(0.6, 4.6, -2.8); setKite(kp, c.t, 1.6, handPos(aziz));
      c.fx.hlines = 0.8;
    },
    // Malika at the stair kiosk: "Aziz, sekinroq! Yiqilasan!"
    M1(c) {
      roof(c); const { malika } = c.C; c.show(malika);
      malika.place(4.0, 0, 2.75, faceTo([4.0, 0, 2.75], [2.0, 0, 4.5]));
      malika.pose(P('stand', 'cup', sstep(0, 0.3, c.u)), c.t, { talk: 1 });
      malika.face.mood = 'worried';
      c.camPath([[[3.05, 1.0, 4.15], [4.0, 1.12, 2.75], 30], [[3.15, 1.05, 3.95], [4.0, 1.16, 2.75], 26]], c.u);
    },
    // Kite snags on the drum; Aziz stretches up and touches the cracked tile
    N2(c) {
      roof(c); const { aziz } = c.C; c.show(aziz);
      ROOF.kite.visible = true;
      if (c.u < 0.42) {
        const k = c.u / 0.42;
        const kp = new THREE.Vector3().lerpVectors(new THREE.Vector3(1.2, 3.6, -1.6), kiteStuck, easeOut(k));
        const p = mixV([1.0, 0, 1.2], [0.05, 0, -2.25], ease(k));
        aziz.place(...p, faceTo(p, [0, 0, -3])); aziz.pose(P('stand', { rUp: [-2.0, 0, -0.2] }, 1), c.t, { run: k < 0.95 });
        aziz.face.mood = 'surprised';
        setKite(kp, c.t, 1 - k * 0.6, handPos(aziz));
        c.cam([3.2, 1.7, 2.6], [0.1, 1.7, -2.4], 42);
      } else {
        const k = (c.u - 0.42) / 0.58;
        aziz.place(0.04, 0, -2.29, PI);
        aziz.pose(P('stand', { ...{ rUp: [-2.45, 0, -0.05], rLo: [-0.1, 0, 0], lUp: [-0.3, 0, 0.3], head: [-0.45, 0, 0], tiptoe: 1 } }, sstep(0, 0.5, k)), c.t);
        aziz.face.mood = 'neutral'; aziz.face.lookY = -1;
        setKite(kiteStuck, c.t, 0.4, null);
        const touch = sstep(0.62, 0.8, k);
        ROOF.crackGlow.material.opacity = touch * (0.8 + 0.2 * Math.sin(c.t * 20));
        c.fx.flash = sstep(0.62, 0.7, k) * (1 - sstep(0.7, 0.95, k)) * 0.5; c.fx.flashCol = '190,250,255';
        c.camPath([[[1.25, 1.15, -1.2], [0.05, 1.35, -2.45], 34], [[0.95, 1.3, -1.55], [0.02, 1.42, -2.5], 30]], k);
      }
    },
    // Nur pops out of the crack: "Voy! Nihoyat kimdir meni uyg'otdi!"
    R1(c) {
      roof(c); const { aziz, nur } = c.C; c.show(aziz, nur);
      ROOF.kite.visible = true; setKite(kiteStuck, c.t, 0.4, null);
      const pop = easeOutBack(clamp(c.lt / 0.6));
      nur.place(0, lerp(1.45, 1.62, pop), lerp(-2.55, -2.1, pop), 0.25);
      c.nurOpts = { scale: Math.max(0.01, pop), glowAmt: 1 + (1 - sstep(0, 1, c.lt)) * 1.5 };
      nur.face.mood = c.lt > 0.6 ? 'happy' : 'surprised';
      nur.face.eyes = c.lt < 0.9 ? sstep(0.4, 0.9, c.lt) : 1;
      const fall = easeOut(clamp(c.lt / 0.5));
      aziz.place(0.15, 0, lerp(-2.25, -1.55, fall), PI + 0.15);
      aziz.pose(P('stand', 'sitBack', fall), c.t);
      aziz.face.mood = 'surprised';
      ROOF.crackGlow.material.opacity = 1.2 - sstep(0, 1.5, c.lt) * 0.7;
      c.fx.flash = (1 - sstep(0, 0.35, c.lt)) * 0.8; c.fx.flashCol = '200,250,255';
      c.cam([0.95, 1.25, -0.55], [0.05, 1.45, -2.15], 36);
      const s = toScreen(camera, new THREE.Vector3(0, 1.62, -2.1));
      c.fx.sparkle = { a: 1, x: s.x, y: s.y, r: 360, col: '#c8f8ff' };
    },
    // Aziz: "Sen kimsan? Gapiradigan chiroqmisan?"
    A2(c) {
      roof(c); const { aziz, nur } = c.C; c.show(aziz, nur);
      aziz.place(0.15, 0, -1.55, PI + 0.15);
      aziz.pose(P('sitBack', { ...POSE_SIT_POINT }, sstep(0, 0.35, c.u)), c.t, { talk: 1 });
      aziz.face.mood = 'surprised'; aziz.face.sweat = 1; aziz.face.lookY = -0.6;
      nur.place(0, 1.62, -2.1, 0.25); c.nurOpts = { scale: 1 };
      c.cam([-0.2, 1.25, -2.45], [0.15, 0.8, -1.55], 34, -0.05);
      c.fx.speed = 0.55;
      const h = toScreen(camera, headPos(aziz).add(new THREE.Vector3(0.12, 0.45, 0)));
      if (c.lt < 1.2) c.fx.emotes.push({ kind: '!', x: h.x + 120, y: h.y - 40, s: easeOutBack(clamp(c.lt / 0.3)) });
    },
    // Nur: "Men Nurman. Shu gumbazning ruhiman." — Malika arrives, both kids gaze up
    R2(c) {
      roof(c); const { aziz, malika, nur } = c.C; c.show(aziz, malika, nur);
      aziz.place(-0.3, 0, -1.3, PI + 0.2); aziz.pose(P('relaxed', {}, 1), c.t, { lookDown: -0.35 }); aziz.face.mood = 'amazed';
      const mk = ease(clamp(c.u / 0.5));
      const mp = mixV([1.6, 0, 0.2], [0.35, 0, -1.15], mk);
      malika.place(...mp, faceTo(mp, [0, 0, -2.2])); malika.pose(P('relaxed', {}, 1), c.t, { walk: mk < 0.98, lookDown: -0.3 }); malika.face.mood = 'surprised';
      nur.place(0, 1.7 + Math.sin(c.t) * 0.03, -2.1, 0); c.nurOpts = { scale: 1.08, glowAmt: 1.2 };
      nur.face.mood = 'proud'; nur.face.eyes = 1;
      c.camPath([[[0.15, 0.95, 0.85], [0, 1.45, -2.1], 40], [[0.1, 1.0, 0.45], [0, 1.5, -2.1], 36]], c.u);
      const s = toScreen(camera, new THREE.Vector3(0, 1.7, -2.1));
      c.fx.sparkle = { a: 0.7, x: s.x, y: s.y, r: 260, col: '#fff3b0' };
    },
    // Nur, sad: "Gumbaz so'nyapti... Yordam beringlar!"
    R3(c) {
      roof(c); const { nur, aziz, malika } = c.C; c.show(nur, aziz, malika);
      aziz.place(-0.3, 0, -1.3, PI + 0.2); aziz.pose(P('relaxed', {}, 1), c.t); aziz.face.mood = 'worried';
      malika.place(0.35, 0, -1.15, PI - 0.25); malika.pose(P('cup', {}, 1), c.t); malika.face.mood = 'worried';
      nur.place(0, 1.62, -2.12, 0); c.nurOpts = { scale: 1, glowAmt: 0.75 };
      nur.face.mood = 'sad'; nur.face.tear = sstep(0.3, 0.6, c.u);
      domeFX.fade.value = sstep(0.55, 1, c.u) * 0.06;
      c.camPath([[[0.25, 1.62, -1.15], [0, 1.6, -2.15], 30], [[0.18, 1.62, -1.35], [0, 1.6, -2.15], 28]], c.u);
    },
    // The dome loses its colour — grey spreading out from the crack
    N3(c) {
      roof(c); const { aziz, malika, nur } = c.C; c.show(aziz, malika, nur);
      const k = c.u;
      domeFX.fade.value = 0.06 + sstep(0.08, 0.9, k) * 0.94;
      setSkyLerp('sunset', 'grey', sstep(0.1, 0.9, k));
      aziz.place(-0.3, 0, -1.3, PI + 0.2); aziz.pose(P('relaxed', {}, 1), c.t, { lookDown: -0.5 }); aziz.face.mood = 'surprised';
      malika.place(0.35, 0, -1.15, PI - 0.25); malika.pose(P('cup', {}, 1), c.t, { lookDown: -0.5 }); malika.face.mood = 'worried';
      nur.place(0, 1.62, -2.12, 0); c.nurOpts = { scale: 1, glowAmt: 0.6 }; nur.face.mood = 'sad'; nur.face.tear = 1;
      c.camPath([[[0.5, 0.6, 7.5], [0, 3.0, -5], 52], [[0.4, 1.1, 5.2], [0, 3.4, -5], 50]], k);
      c.fx.vig = 0.6;
    },
    // Aziz, hero angle: "Qo'rqma, Nur! Biz gumbazni qutqaramiz!"
    A3(c) {
      roof(c, 'grey'); domeFX.fade.value = 1;
      const { aziz, nur } = c.C; c.show(aziz, nur);
      aziz.place(0.05, 0, -1.45, 0.08);
      aziz.pose(P('relaxed', 'fist', sstep(0.1, 0.4, c.u)), c.t, { talk: 1 });
      aziz.face.mood = 'determined';
      nur.place(0.42, 1.55, -1.7, -0.5); c.nurOpts = { scale: 0.9, glowAmt: 0.8 }; nur.face.mood = 'surprised';
      c.camPath([[[0.32, 0.62, -0.35], [0.02, 1.3, -1.5], 42], [[0.28, 0.66, -0.5], [0.02, 1.32, -1.5], 38]], c.u);
      c.fx.speed = 0.5 * sstep(0.15, 0.4, c.u); c.fx.speedY = 760;
    },
    // Malika: "Lekin qanday qilib?" — then "to be continued"
    M2(c) {
      roof(c, 'grey'); domeFX.fade.value = 1;
      const { aziz, malika, nur } = c.C; c.show(aziz, malika, nur);
      aziz.place(0.05, 0, -1.45, 0.08); aziz.pose(P('fist', {}, 0), c.t); aziz.face.mood = 'determined';
      malika.place(-0.5, 0, -1.3, 0.75); malika.pose(P('relaxed', 'shrug', sstep(0, 0.3, c.u)), c.t, { talk: 1, headTilt: 0.15 }); malika.face.mood = 'worried';
      nur.place(0.42, 1.55, -1.7, -0.5); c.nurOpts = { scale: 0.9, glowAmt: 0.8 }; nur.face.mood = 'neutral';
      c.camPath([[[-0.3, 1.1, 0.65], [-0.22, 1.15, -1.4], 34], [[-0.25, 1.4, 1.4], [-0.15, 1.6, -1.4], 40]], clamp(c.lt / (c.d + 3)));
      const h = toScreen(camera, headPos(malika).add(new THREE.Vector3(-0.1, 0.42, 0)));
      if (c.lt > c.ls + 0.4 && c.lt < c.le + 0.8) c.fx.emotes.push({ kind: '?', x: h.x - 60, y: h.y - 30, s: easeOutBack(clamp((c.lt - c.ls - 0.4) / 0.3)) * 0.9 });
    },
  },
};
const POSE_SIT_POINT = { hipY: -0.5, lTh: [-1.3, 0.25, 0.2], lSh: [0.9, 0, 0], rTh: [-1.3, -0.25, -0.2], rSh: [0.9, 0, 0], lUp: [0.6, 0, 0.35], lLo: [-0.2, 0, 0], rUp: [-1.6, 0.2, -0.15], rLo: [-0.15, 0, 0], spine: [-0.25, 0, 0] };
