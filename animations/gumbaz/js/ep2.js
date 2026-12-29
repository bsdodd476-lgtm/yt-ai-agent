// Episode 2 — "Usta" (The Master): Nur leads the kids through the old city to Usta Rahim.
import { PI, P, faceTo, handPos, headPos, mixV, clamp, sstep, ease, easeOut, easeOutBack, lerp, toScreen, THREE } from './kit.js';
import { STREET, SHOP } from './sets.js';
import { camera, toon, ink, mesh, canvasTex, glow } from './core.js';

// the master's carved door on the lane
const DOOR_Z = -10;
{
  const tex = canvasTex(256, 512, (g, w, h) => {
    g.fillStyle = '#7a4424'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a1e10'; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#5a2e16'; for (let y = 50; y < h - 40; y += 105) { g.fillRect(30, y, w - 60, 80); g.strokeStyle = '#c8873a'; g.lineWidth = 4; g.beginPath(); for (let a = 0; a < 16; a++) { const r = a % 2 ? 14 : 30; g.lineTo(w / 2 + Math.cos(a * Math.PI / 8) * r, y + 40 + Math.sin(a * Math.PI / 8) * r); } g.closePath(); g.stroke(); }
  });
  const d = mesh(new THREE.BoxGeometry(0.08, 2.1, 1.1), [toon(0x5a2e16), toon(0xffffff, { map: tex }), toon(0x5a2e16), toon(0x5a2e16), toon(0x5a2e16), toon(0x5a2e16)], STREET, [-1.56, 1.05, DOOR_Z]); ink(d, 0.008);
  const sign = mesh(new THREE.BoxGeometry(0.05, 0.42, 0.42), [toon(0x1aa6b7), toon(0xffffff, { map: canvasTex(128, 128, (g, w) => { g.fillStyle = '#1aa6b7'; g.fillRect(0, 0, w, w); g.fillStyle = '#f3f0e0'; g.beginPath(); for (let a = 0; a < 16; a++) { const r = a % 2 ? 22 : 50; g.lineTo(64 + Math.cos(a * Math.PI / 8) * r, 64 + Math.sin(a * Math.PI / 8) * r); } g.fill(); g.fillStyle = '#f0c04a'; g.beginPath(); g.arc(64, 64, 14, 0, 7); g.fill(); }) }), toon(0x1aa6b7), toon(0x1aa6b7), toon(0x1aa6b7), toon(0x1aa6b7)], STREET, [-1.55, 2.45, DOOR_Z - 0.9]); ink(sign, 0.006);
  STREET.doorGlow = glow(0xffb050, 1.4, STREET, [-1.45, 2.0, DOOR_Z + 0.75], 0.7);
}
function street(c) { c.look('dusk', 'street'); }
function shop(c) { c.look('shopEve', 'shop'); }
const USTA = [0.4, 0, -1.45];

export default {
  title: 'Usta',
  endLines: [{ text: 'DAVOMI BOR...', big: true, col: '#7ff0ff' }, { text: '3-qism — ertaga!', col: '#ffe9a8' }],
  shots: {
    // "Nur bolalarni eski shahar ko'chalari bo'ylab boshlab ketdi."
    N4(c) {
      street(c); const { aziz, malika, nur } = c.C; c.show(aziz, malika, nur);
      const k = c.u, z = lerp(2.5, -6.5, k);
      aziz.place(-0.35, 0, z, PI); aziz.pose(P('relaxed', {}, 1), c.t, { walk: true, phase: c.t * 7 });
      malika.place(0.38, 0, z + 0.35, PI); malika.pose(P('relaxed', {}, 1), c.t, { walk: true, phase: c.t * 7 + 2 });
      aziz.face.mood = 'happy'; malika.face.mood = 'happy';
      nur.place(0.05, 1.7, z - 1.4, PI * 0.0); c.nurOpts = { glowAmt: 1.2 };
      if (k < 0.5) c.cam([0.25, 1.6, z + 3.2], [0, 1.4, z - 6], 44);
      else { nur.root.rotation.y = 0; c.cam([0.5, 1.05, z - 2.9], [0, 1.15, z], 40); }
    },
    // Nur whispers at the carved door: "Mana, Usta Rahimning ustaxonasi..."
    R4(c) {
      street(c); const { aziz, malika, nur } = c.C; c.show(aziz, malika, nur);
      aziz.place(-1.15, 0, DOOR_Z + 1.15, faceTo([-1.15, 0, DOOR_Z + 1.15], [-1.6, 0, DOOR_Z])); aziz.pose(P('peek', {}, 1), c.t); aziz.face.mood = 'surprised'; aziz.face.lookX = -0.5;
      malika.place(-0.75, 0, DOOR_Z + 1.5, faceTo([-0.75, 0, DOOR_Z + 1.5], [-1.6, 0, DOOR_Z])); malika.pose(P('cup', {}, 0.4), c.t); malika.face.mood = 'curious';
      nur.place(-1.05, 1.75, DOOR_Z + 0.45, 0.9); c.nurOpts = { glowAmt: 0.9 }; nur.face.mood = 'neutral'; nur.face.lookX = -0.6;
      c.camPath([[[0.9, 1.35, DOOR_Z + 2.6], [-1.2, 1.35, DOOR_Z + 0.4], 40], [[0.7, 1.4, DOOR_Z + 2.2], [-1.2, 1.4, DOOR_Z + 0.4], 36]], c.u);
    },
    // inside: "Kechqurun nima qilib yuribsizlar, bolalar?"
    U1(c) {
      shop(c); const { usta } = c.C; c.show(usta); SHOP.book.visible = true;
      const turn = ease(clamp(c.lt / 0.9));
      usta.place(...USTA, lerp(-2.4, -0.75, turn)); usta.pose(P('hold', 'relaxed', turn), c.t, { talk: 1 });
      usta.face.mood = turn > 0.6 ? 'happy' : 'neutral';
      c.camPath([[[-1.15, 1.5, 0.75], [0.35, 1.45, -1.45], 34], [[-1.05, 1.55, 0.55], [0.35, 1.5, -1.45], 32]], c.u);
    },
    // "Usta bobo, gumbaz so'nyapti! Bizga yangi koshin kerak!"
    A4(c) {
      shop(c); const { aziz, malika, usta } = c.C; c.show(aziz, malika, usta);
      aziz.place(-1.2, 0, 0.55, faceTo([-1.2, 0, 0.55], USTA)); aziz.pose(P('gesture', 'bothFists', sstep(0.4, 0.7, c.u)), c.t, { talk: 1, bob: Math.abs(Math.sin(c.t * 7)) * 0.03 });
      aziz.face.mood = 'determined';
      malika.place(-1.7, 0, 1.05, faceTo([-1.7, 0, 1.05], USTA)); malika.pose(P('relaxed', {}, 1), c.t); malika.face.mood = 'worried';
      usta.place(...USTA, -0.75); usta.pose(P('relaxed', {}, 1), c.t);
      c.cam([-0.05, 1.25, -0.55], [-1.25, 1.18, 0.6], 34);
      c.fx.speed = 0.35;
    },
    // "Gumbaz rangining siri bor... Lekin retsept yo'qolgan." — then the torn book
    U2(c) {
      shop(c); const { usta, aziz, malika } = c.C; c.show(usta, aziz, malika);
      usta.place(...USTA, -0.3); usta.pose(P('relaxed', 'gesture', sstep(0.1, 0.4, c.u)), c.t, { talk: 1, lookDown: c.u > 0.6 ? 0.35 : 0 }); usta.face.mood = 'serious';
      aziz.place(-1.0, 0, 0.5, faceTo([-1.0, 0, 0.5], USTA)); aziz.pose(P('relaxed', {}, 1), c.t);
      malika.place(-1.6, 0, 0.95, faceTo([-1.6, 0, 0.95], USTA)); malika.pose(P('relaxed', {}, 1), c.t);
      if (c.u < 0.62) { c.camPath([[[-0.75, 1.62, 0.35], [0.4, 1.6, -1.45], 30], [[-0.6, 1.62, 0.1], [0.4, 1.6, -1.45], 28]], c.u / 0.62); c.fx.vig = 0.6; }
      else { c.cam([0.25, 1.35, -0.05], [0.1, 0.88, -0.48], 34); c.fx.vig = 0.7; }
    },
    // Malika: "Biz uni topamiz! Nima kerak?"
    M3(c) {
      shop(c); const { malika, aziz } = c.C; c.show(malika, aziz);
      malika.place(-1.5, 0, 0.85, faceTo([-1.5, 0, 0.85], USTA)); malika.pose(P('relaxed', 'fist', sstep(0.05, 0.3, c.u)), c.t, { talk: 1 }); malika.face.mood = 'determined';
      aziz.place(-1.0, 0, 0.45, faceTo([-1.0, 0, 0.45], USTA)); aziz.pose(P('relaxed', {}, 1), c.t, { headTurn: 0.6 }); aziz.face.mood = 'surprised';
      c.camPath([[[-1.95, 1.2, -0.6], [-1.5, 1.12, 0.85], 34], [[-1.95, 1.15, -0.4], [-1.5, 1.12, 0.85], 31]], c.u);
      c.fx.speed = 0.3 * sstep(0.05, 0.3, c.u); c.fx.speedY = 900;
    },
    // "Uchta narsa kerak: daryo qumi, ko'k tosh va to'g'ri olov." — three props pop on the table
    U3(c) {
      shop(c); const { usta, aziz, malika } = c.C; c.show(usta, aziz, malika);
      usta.place(...USTA, 0); const cnt = c.lt - c.ls;
      usta.pose(P('relaxed', 'gesture', sstep(0, 0.4, cnt)), c.t, { talk: 1 }); usta.face.mood = 'happy';
      aziz.place(-0.35, 0, 0.75, faceTo([-0.35, 0, 0.75], [0.4, 0.9, -0.7])); aziz.pose(P('relaxed', {}, 1), c.t, { lookDown: 0.25 }); aziz.face.mood = 'amazed';
      malika.place(0.95, 0, 0.8, faceTo([0.95, 0, 0.8], [0.4, 0.9, -0.7])); malika.pose(P('relaxed', {}, 1), c.t, { lookDown: 0.25 }); malika.face.mood = 'amazed';
      const pops = [['sand', 1.25], ['stone', 2.3], ['flame', 3.3]];
      let burst = null;
      for (const [k, at] of pops) {
        const s = easeOutBack(clamp((cnt - at) / 0.35)); SHOP[k].visible = s > 0.01; SHOP[k].scale.setScalar(Math.max(0.01, s));
        if (cnt > at && cnt < at + 0.6) burst = { k, a: 1 - (cnt - at) / 0.6 };
      }
      c.camPath([[[0.35, 1.75, 1.75], [0.45, 1.0, -0.75], 38], [[0.42, 1.6, 1.35], [0.5, 0.98, -0.8], 34]], c.u);
      if (burst) { const s = toScreen(camera, SHOP[burst.k].getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.12, 0))); c.fx.sparkle = { a: burst.a, x: s.x, y: s.y, r: 150, col: '#fff3b0' }; }
    },
    // "Bolalar yo'lga chiqishdi. Ammo ular hali eng muhim sirni bilishmasdi."
    N5(c) {
      c.look('dusk', 'street'); const { aziz, malika, nur } = c.C; c.show(aziz, malika, nur);
      const k = clamp(c.lt / c.d), z = lerp(DOOR_Z + 0.5, DOOR_Z - 9, k);
      aziz.place(-0.3, 0, z, PI); aziz.pose(P('relaxed', {}, 1), c.t, { run: true });
      malika.place(0.35, 0, z + 0.6, PI); malika.pose(P('relaxed', {}, 1), c.t, { run: true, phase: c.t * 11 + 1.5 });
      nur.place(0, 1.9, z - 1.5, PI); c.nurOpts = { glowAmt: 1.3 };
      const kk = clamp(c.lt / (c.d + 3));
      c.camPath([[[0.4, 1.4, DOOR_Z + 3.0], [0, 1.2, DOOR_Z - 4], 42], [[0.2, 5.5, DOOR_Z + 4.0], [0, 2.0, DOOR_Z - 22], 46]], kk);
      c.fx.vig = 0.55;
    },
  },
};
