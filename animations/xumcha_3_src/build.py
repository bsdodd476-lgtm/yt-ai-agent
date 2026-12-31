#!/usr/bin/env python3
"""Build engine.html for Xumcha 3-qism from the Xumcha 1 clay engine (xumcha_1_engine_orig.html)
+ props.js + pose.js. Same characters, set and materials; new script, night/New Year lighting, props."""
import os
D = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(D, 'xumcha_1_engine_orig.html')).read()

def rep(old, new, count=1):
    global src
    assert src.count(old) == count, (old[:70], src.count(old))
    src = src.replace(old, new)

def cut(start, end, new):
    """replace from start marker (inclusive) to end marker (exclusive)"""
    global src
    i = src.index(start); j = src.index(end, i)
    src = src[:i] + new + src[j:]

rep('<link rel="preconnect" href="https://fonts.googleapis.com">\n', '')
rep('<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n', '')
rep('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Caveat:wght@700&display=block">\n', '')
rep('"three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"', '"three": "./node_modules/three/build/three.module.js"')
rep('"three/addons/": "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"', '"three/addons/": "./node_modules/three/examples/jsm/"')

# ── format / script
cut('const W = 1080, H = 1920, FPS = 30', '// ───────────────────────────── utils', '''const W = 1080, H = 1920, FPS = 24, DURATION = 32.5, BPM = 120, BEAT = 60 / BPM;
const CUTS = [0, 3.6, 7.2, 10.7, 14.2, 17.9, 21.6, 25.5, 29.4, 32.5];
const LINES = [
  ['RICH',        "Yuzta xumchaning hammasini olaman!",            0.45, 3.2],
  ['BOY',         "Sotilmaydi! Ular ichida oltin yo'q.",            3.95, 6.9],
  ['RICH',        "Bobong aytdi — omborda yuztasi bor!",            7.5, 10.4],
  ['GRANDFATHER', "Bor. Lekin pulga emas — mehnatga beraman.",      10.95, 14.0],
  ['BOY',         "Mana, loy. Bittasini o'zingiz yasang!",          14.45, 17.6],
  ['RICH',        "Bo'lmayapti! Qo'lim loy bo'ldi!",                18.4, 21.3],
  ['GRANDFATHER', "Qiyin-a? Shuning uchun u — oltin.",              21.9, 25.2],
  ['RICH',        "Mayli... Yangi yilda men ham mehnat qilaman!",   25.85, 29.1],
];
const NOTE_TEXT = ['Haqiqiy oltin —', 'mehnat'];
// fireworks: [time, x, y, colour]
const BURSTS = [[21.75, -2.2, 10.5, '#ffd34d'], [23.3, 2.0, 11.5, '#ff5a7a'], [24.6, -0.5, 12.2, '#7ad7ff'], [25.7, 1.6, 10.8, '#ffd34d'],
  [26.8, -1.8, 11.8, '#9cff7a'], [27.9, 0.4, 12.5, '#ff8a3d'], [29.1, -1.0, 11.0, '#ff5a7a'], [29.8, 1.9, 12.4, '#ffd34d'],
  [30.5, -2.1, 12.8, '#7ad7ff'], [31.2, 0.3, 11.6, '#ffffff']];

''')

# ── night sky
cut('const skyTex = canvasTex(16, 512,', 'skyTex.wrapS = skyTex.wrapT', '''const skyTex = canvasTex(540, 960, (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, '#040a1c'); grd.addColorStop(0.5, '#0A192F'); grd.addColorStop(0.82, '#1c2a4e'); grd.addColorStop(1, '#3b3150');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  const r = rngFor(77);
  for (let i = 0; i < 320; i++) { const s = r() < 0.12 ? 2 : 1; g.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.65})`; g.fillRect(r() * w, r() * h * 0.75, s, s); }
});
''')

# ── night lighting (warm lantern key, cool moon rim)
cut('const hemi = new THREE.HemisphereLight(', '// ───────────────────────────── set: Bukhara courtyard', '''const hemi = new THREE.HemisphereLight(0x8a9fd0, 0x6a3a22, 0.9); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffb878, 3.0);
sun.position.set(-3.6, 3.4, 3.2); sun.target.position.set(0, 0.6, -0.6);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 14 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.025;
scene.add(sun, sun.target);
const rimA = new THREE.DirectionalLight(0xa8c0ff, 1.9); rimA.position.set(2.8, 2.6, -4); scene.add(rimA);
const rimB = new THREE.DirectionalLight(0xffc890, 0.8); rimB.position.set(-3.2, 2.4, -3.6); scene.add(rimB);
const faceFill = new THREE.PointLight(0xfff1e0, 0.0, 4, 2); scene.add(faceFill);
const fwLight = new THREE.PointLight(0xffffff, 0, 40, 1.0); fwLight.position.set(0, 7, -4); scene.add(fwLight);
const BASE = { hemi: 0.9, sun: 3.0 };

''')

# ── drop the hero jar, niche jars stay; replace shard sim with new props
rep('const jar = makeJar(scene);\n', '')
cut('// shards — deterministic precomputed simulation', '// ───────────────────────────── money', open(os.path.join(D, 'props.js')).read() + '\n')

# ── speech timing from explicit line times
cut('const WORDS = LINES.map(', 'function mouthOpen(name, t) {', '''const WORDS = LINES.map(([speaker, text, a, b], s) => {
  const words = text.split(' '); const d = (b - a - 0.3) / words.length;
  return { speaker, words: words.map((w, i) => ({ text: w.toUpperCase(), t0: a + i * d, t1: a + (i + 1) * d })) };
});
function shotAt(t) { for (let i = CUTS.length - 2; i >= 0; i--) if (t >= CUTS[i]) return i; return 0; }
function activeWord(t) {
  for (let s = 0; s < WORDS.length; s++) { const L = WORDS[s];
    for (let i = 0; i < L.words.length; i++) if (t >= L.words[i].t0 && t < L.words[i].t1) return { s, i, w: L.words[i], speaker: L.speaker }; }
  return null;
}
''')

# ── choreography
cut('// ───────────────────────────── per-shot choreography', '// ───────────────────────────── post: DOF, grain, vignette', open(os.path.join(D, 'pose.js')).read() + '\n')

# ── render: fireworks + flash, no in-engine captions (subtitles are burned later)
rep('''  faceFill.position.copy(cam.pos).add(V(0.3, 0.3, 0)); faceFill.intensity = 0.6;''',
'''  faceFill.position.copy(cam.pos).add(V(0.3, 0.3, 0)); faceFill.intensity = 0.75;
  const fw = updateFireworks(t);
  const fl = Math.min(fw.flash, 1.6);
  hemi.intensity = BASE.hemi + 0.35 * fl;
  fwLight.intensity = 9 * fl;
  if (fl > 0.001) fwLight.color.setRGB(fw.fc.r / fw.flash, fw.fc.g / fw.flash, fw.fc.b / fw.flash);''')
rep('  drawCaption(t);\n}', '}')
cut('async function boot() {', 'window.ready = boot();', '''async function boot() {
  buildNote();
  window.renderAt = renderAt;
  window.renderFrame = (t) => { renderAt(t); return out.toDataURL('image/jpeg', 0.93); };
  window.FPS = FPS; window.DURATION = DURATION; window.TOTAL_FRAMES = Math.round(FPS * DURATION);
  const q = new URLSearchParams(location.search);
  if (q.has('t')) { renderAt(parseFloat(q.get('t')) || 0); window.__frozen = true; }
  else if (!q.has('headless')) {
    renderAt(0);
    const start = performance.now();
    const loop = () => { renderAt(((performance.now() - start) / 1000) % DURATION); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  window.__ready = true;
}
''')
rep('<title>Xumcha — Haqiqiy oltin</title>', '<title>Xumcha 3-qism — Boyning loyi</title>')
open(os.path.join(D, 'engine.html'), 'w').write(src)
print('engine.html', len(src))
