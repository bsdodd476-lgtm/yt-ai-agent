// Ko'k Gumbaz Siri — sets: madrasa rooftop + blue dome, old-city lane, master's workshop.
import { THREE, scene, toon, basic, ink, mesh, sphere, group, canvasTex, glow, glowTex, mulberry32, clamp, lerp, RIM, ambient, hemi, key, setShadowBox } from './core.js';

// ───────────── sky ─────────────
const skyU = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 0.2, -1).normalize() }, sunCol: { value: new THREE.Color(0xffe0a0) }, stars: { value: 0 }, time: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 48, 24), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform vec3 top, mid, bot, sunCol, sunDir; uniform float stars, time; varying vec3 vD;
    float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164)))*43758.5453); }
    void main(){ float y = vD.y; vec3 c = y > 0.12 ? mix(mid, top, smoothstep(0.12, 0.65, y)) : mix(bot, mid, smoothstep(-0.05, 0.12, y));
      float s = max(dot(vD, sunDir), 0.0); c += sunCol * (pow(s, 12.0) * 0.45 + pow(s, 200.0) * 1.2);
      if (stars > 0.0) { vec3 q = floor(vD * 260.0); float r = h(q); float tw = 0.6 + 0.4 * sin(time * 3.0 + r * 50.0);
        c += vec3(1.0) * step(0.9965, r) * stars * smoothstep(0.05, 0.3, y) * tw; }
      gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
    }`,
}));
sky.renderOrder = -10; scene.add(sky);
const sunDisc = glow(0xfff1c8, 26, scene, [0, 0, 0], 1);
const sunHalo = glow(0xffa860, 90, scene, [0, 0, 0], 0.55);
const moon = glow(0xeaf2ff, 9, scene, [0, 0, 0], 0);

// anime clouds
function cloudTex(seed, lit, shade) {
  return canvasTex(512, 256, (g, w, h) => {
    const r = mulberry32(seed); const puffs = [];
    for (let i = 0; i < 9; i++) puffs.push([60 + r() * 390, 150 - r() * 60 - Math.sin(i / 8 * Math.PI) * 50, 40 + r() * 50]);
    g.fillStyle = shade; for (const [x, y, s] of puffs) { g.beginPath(); g.arc(x, y + 14, s, 0, 7); g.fill(); }
    g.fillStyle = lit; for (const [x, y, s] of puffs) { g.beginPath(); g.arc(x - 6, y - 4, s * 0.86, 0, 7); g.fill(); }
    g.globalCompositeOperation = 'destination-out'; g.fillRect(0, 196, w, 60);
  });
}
const clouds = group(scene);
const cloudSprites = [];
function makeClouds(lit, shade) {
  while (clouds.children.length) clouds.remove(clouds.children[0]);
  cloudSprites.length = 0;
  const r = mulberry32(7);
  for (let i = 0; i < 14; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex(i + 3, lit, shade), transparent: true, depthWrite: false, fog: false }));
    const a = -Math.PI / 2 + (r() - 0.5) * 2.6, d = 150 + r() * 60;
    s.position.set(Math.cos(a) * d, 18 + r() * 55, Math.sin(a) * d);
    const sc = 40 + r() * 50; s.scale.set(sc, sc / 2, 1); s.userData.base = s.position.clone(); s.userData.sp = 0.3 + r() * 0.6;
    clouds.add(s); cloudSprites.push(s);
  }
}

// ───────────── shared textures ─────────────
const brickTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#d9a874'; g.fillRect(0, 0, w, h);
  const r = mulberry32(3);
  for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 ? -32 : 0; x < w; x += 64) {
    g.fillStyle = `hsl(${28 + r() * 8},${45 + r() * 10}%,${62 + r() * 8}%)`; g.fillRect(x + 2, y + 2, 60, 28);
  }
}, { repeat: [10, 10] });
const plasterTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#e8cfa3'; g.fillRect(0, 0, w, h); const r = mulberry32(5);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(150,100,60,${r() * 0.07})`; g.beginPath(); g.arc(r() * w, r() * h, 4 + r() * 18, 0, 7); g.fill(); }
}, { repeat: [3, 2] });
function girihTex(base = '#1aa6b7', dark = '#0b5f8a', light = '#f3f0e0', gold = '#f0c04a') {
  return canvasTex(512, 512, (g, w) => {
    g.fillStyle = base; g.fillRect(0, 0, w, w);
    g.strokeStyle = dark; g.lineWidth = 10;
    for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) {
      const cx = i * 128 + 64, cy = k * 128 + 64; g.save(); g.translate(cx, cy);
      g.fillStyle = light; g.beginPath(); for (let a = 0; a < 16; a++) { const rr = a % 2 ? 26 : 48; g.lineTo(Math.cos(a * Math.PI / 8) * rr, Math.sin(a * Math.PI / 8) * rr); } g.closePath(); g.fill(); g.stroke();
      g.fillStyle = gold; g.beginPath(); g.arc(0, 0, 12, 0, 7); g.fill(); g.restore();
    }
    g.strokeStyle = 'rgba(0,40,70,0.35)'; g.lineWidth = 3; for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, w); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); }
  });
}
const kufic = canvasTex(1024, 128, (g, w, h) => {
  g.fillStyle = '#0d3f7a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f3f0e0';
  for (let x = 0; x < w; x += 64) { g.fillRect(x + 6, 20, 10, 88); g.fillRect(x + 6, 98, 44, 10); g.fillRect(x + 40, 40, 10, 68); g.fillRect(x + 22, 20, 28, 10); }
  g.fillStyle = '#f0c04a'; g.fillRect(0, 0, w, 8); g.fillRect(0, h - 8, w, 8);
}, { repeat: [6, 1] });

// ───────────── the blue dome (with fade-to-grey + restore wave) ─────────────
export const domeFX = { fade: { value: 0 }, restore: { value: 0 }, origin: { value: new THREE.Vector3(0, 1.45, -2.59) }, glowC: { value: new THREE.Color(0x7ff0ff) } };
function fadeMaterial(tex) {
  const m = toon(0xffffff, { map: tex });
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh) => {
    prev(sh);
    sh.uniforms.uFade = domeFX.fade; sh.uniforms.uOrigin = domeFX.origin; sh.uniforms.uRestore = domeFX.restore; sh.uniforms.uGlowC = domeFX.glowC;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFadeW;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvFadeW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uFade, uRestore; uniform vec3 uOrigin; uniform vec3 uGlowC; varying vec3 vFadeW;\nfloat hh(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7)))*43758.5453); }')
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec3 tid = floor(vFadeW * 2.2);
        float thr = distance(vFadeW, uOrigin) / 8.0 + hh(tid) * 0.12;
        float grey = step(thr, uFade * 1.15);
        float back = step(thr, uRestore * 1.15);
        float gray = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
        vec3 dull = mix(vec3(gray), vec3(0.52, 0.52, 0.56), 0.55) * 0.78;
        diffuseColor.rgb = mix(diffuseColor.rgb, dull, grey * (1.0 - back));
        float wave = (1.0 - smoothstep(0.0, 0.05, abs(thr - uRestore * 1.15))) * step(0.001, uRestore) * step(uRestore, 0.999);`)
      .replace('#include <opaque_fragment>', 'outgoingLight += uGlowC * wave * 1.4;\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'fadeW';
  return m;
}
function buildDome(parent, s = 1, withFX = true) {
  const G = group(parent); G.scale.setScalar(s);
  const drumMat = withFX ? fadeMaterial(girihTex()) : toon(0xffffff, { map: girihTex() });
  if (withFX) drumMat.map.wrapS = THREE.RepeatWrapping;
  const drum = mesh(new THREE.CylinderGeometry(2.4, 2.4, 1.8, 72, 1, true), drumMat, G, [0, 0.9, 0]);
  drum.material.map.repeat.set(8, 1); ink(drum, 0.02);
  const band = mesh(new THREE.CylinderGeometry(2.46, 2.46, 0.4, 72, 1, true), withFX ? fadeMaterial(kufic) : toon(0xffffff, { map: kufic }), G, [0, 1.95, 0]); ink(band, 0.015);
  // ribbed melon dome
  const prof = []; for (let i = 0; i <= 40; i++) { const t = i / 40; const a = t * Math.PI * 0.5; prof.push(new THREE.Vector2(Math.max(0.001, 2.55 * Math.cos(a) * (1 + 0.12 * Math.sin(t * Math.PI))), 2.15 + Math.sin(a) * 3.1 + Math.pow(t, 6) * 0.4)); }
  const dg = new THREE.LatheGeometry(prof, 120);
  const p = dg.attributes.position, uv = dg.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), a = Math.atan2(x, z); const rib = Math.pow(Math.abs(Math.cos(a * 16)), 0.6);
    const k = 1 + 0.045 * rib * (1 - uv.getY(i) * 0.7); p.setX(i, x * k); p.setZ(i, z * k);
  }
  dg.computeVertexNormals();
  const domeTex = canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = '#16a5c2'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 32; i++) { const x = i * w / 32; const gr = g.createLinearGradient(x, 0, x + w / 32, 0); gr.addColorStop(0, '#0e7fa8'); gr.addColorStop(0.5, '#3fd0dc'); gr.addColorStop(1, '#0e7fa8'); g.fillStyle = gr; g.fillRect(x, 0, w / 32, h); }
    g.strokeStyle = 'rgba(6,60,90,0.5)'; g.lineWidth = 2; for (let y = 0; y < h; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = '#f0c04a'; for (let i = 0; i < 32; i++) for (let y = 40; y < h * 0.7; y += 88) { g.beginPath(); g.arc(i * w / 32 + w / 64, y, 4, 0, 7); g.fill(); }
  });
  const domeMat = withFX ? fadeMaterial(domeTex) : toon(0xffffff, { map: domeTex });
  const dome = mesh(dg, domeMat, G); ink(dome, 0.025);
  const fin = group(G, [0, 5.65, 0]);
  const gold = toon(0xf0c04a, { emissive: 0x3a2000 });
  ink(sphere(0.22, gold, fin, [0, 0.15, 0]), 0.01); ink(sphere(0.14, gold, fin, [0, 0.5, 0]), 0.01);
  const sp = mesh(new THREE.ConeGeometry(0.06, 0.6, 8), gold, fin, [0, 0.9, 0]); ink(sp, 0.008);
  const crescent = mesh(new THREE.TorusGeometry(0.16, 0.03, 8, 24, Math.PI * 1.4), gold, fin, [0, 1.3, 0], { rot: [0, 0, -0.5] });
  return { G, drum, dome };
}
function minaret(parent, x, z, h = 10) {
  const g = group(parent, [x, 0, z]);
  const t = toon(0xffffff, { map: girihTex('#d9a874', '#8a5a34', '#1aa6b7', '#0b5f8a') }); t.map.repeat.set(3, 6); t.map.wrapS = t.map.wrapT = THREE.RepeatWrapping;
  const shaft = mesh(new THREE.CylinderGeometry(0.36, 0.48, h, 32), t, g, [0, h / 2, 0]); ink(shaft, 0.02);
  for (const y of [h * 0.35, h * 0.6]) { const b = mesh(new THREE.CylinderGeometry(0.47 - y / h * 0.1, 0.47 - y / h * 0.1, 0.35, 32), toon(0xffffff, { map: kufic }), g, [0, y, 0]); ink(b, 0.012); }
  const balc = mesh(new THREE.CylinderGeometry(0.62, 0.38, 0.5, 32), toon(0x1aa6b7), g, [0, h + 0.2, 0]); ink(balc, 0.015);
  const lan = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.8, 16), toon(0xe8cfa3), g, [0, h + 0.85, 0]); ink(lan, 0.012);
  const cap = mesh(new THREE.SphereGeometry(0.48, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon(0x16a5c2), g, [0, h + 1.25, 0], { scale: [1, 1.3, 1] }); ink(cap, 0.012);
  return g;
}
function portal(parent, x, z, w, h, rotY = 0) {
  const g = group(parent, [x, 0, z]); g.rotation.y = rotY;
  const tex = canvasTex(512, 512, (c, W, H) => {
    c.fillStyle = '#d9a874'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#1aa6b7'; c.fillRect(30, 30, W - 60, H - 30);
    c.fillStyle = '#0d3f7a'; c.beginPath(); c.moveTo(110, H); c.lineTo(110, 240); c.quadraticCurveTo(110, 120, W / 2, 80); c.quadraticCurveTo(W - 110, 120, W - 110, 240); c.lineTo(W - 110, H); c.fill();
    c.fillStyle = '#3a2a40'; c.beginPath(); c.moveTo(150, H); c.lineTo(150, 260); c.quadraticCurveTo(150, 160, W / 2, 125); c.quadraticCurveTo(W - 150, 160, W - 150, 260); c.lineTo(W - 150, H); c.fill();
    c.strokeStyle = '#f0c04a'; c.lineWidth = 6; c.strokeRect(30, 30, W - 60, H - 30);
  });
  const m = mesh(new THREE.BoxGeometry(w, h, 0.8), [toon(0xd9a874), toon(0xd9a874), toon(0x1aa6b7), toon(0xd9a874), toon(0xffffff, { map: tex }), toon(0xd9a874)], g, [0, h / 2, 0]);
  ink(m, 0.02); return g;
}
function cityBlocks(parent, seed, count, rMin, rMax, arc = [0, Math.PI * 2], tint = 0xd9b48a, y0 = -0.2) {
  const r = mulberry32(seed);
  const box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, 0.5, 0);
  const im = new THREE.InstancedMesh(box, toon(tint, { rim: 0.6 }), count);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const a = arc[0] + r() * (arc[1] - arc[0]), d = rMin + r() * (rMax - rMin);
    const sx = 2 + r() * 5, sy = 1.5 + r() * 4, sz = 2 + r() * 5;
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * Math.PI);
    m4.compose(new THREE.Vector3(Math.cos(a) * d, y0, Math.sin(a) * d), q, new THREE.Vector3(sx, sy, sz));
    im.setMatrixAt(i, m4); c.setHSL(0.08 + r() * 0.03, 0.35 + r() * 0.15, 0.62 + r() * 0.12); im.setColorAt(i, c);
  }
  im.castShadow = false; im.receiveShadow = true; parent.add(im); return im;
}

// ───────────── SET: rooftop ─────────────
export const ROOF = group(scene); ROOF.visible = false;
{
  const floor = mesh(new THREE.PlaneGeometry(14, 12), toon(0xffffff, { map: brickTex, rim: 0 }), ROOF, [0, 0, -1], { rot: [-Math.PI / 2, 0, 0], cast: false });
  floor.material.map.repeat.set(7, 6);
  const wallM = toon(0xe0b98a, { rim: 0.6 });
  for (const [x, z, w, d] of [[0, 5, 14, 0.35], [-7, -1, 0.35, 12], [7, -1, 0.35, 12]]) {
    const m = mesh(new THREE.BoxGeometry(w, 0.55, d), wallM, ROOF, [x, 0.27, z]); ink(m, 0.012);
    const n = Math.floor(Math.max(w, d) / 0.7);
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n - 0.5; const b = mesh(new THREE.BoxGeometry(w > d ? 0.35 : 0.36, 0.25, w > d ? 0.36 : 0.35), wallM, ROOF, [x + (w > d ? t * w : 0), 0.66, z + (w > d ? 0 : t * d)]); ink(b, 0.008); }
  }
  // building mass under the rooftop edge (seen from far shots)
  const mass = mesh(new THREE.BoxGeometry(14.2, 8.3, 12.2), toon(0xd4a874, { rim: 0.4 }), ROOF, [0, -4.16, -1]); ink(mass, 0.03);
  ROOF.dome = buildDome(ROOF); ROOF.dome.G.position.set(0, 0, -5.0);
  minaret(ROOF, -5.6, -6.6, 9); minaret(ROOF, 5.6, -6.6, 9);
  portal(ROOF, -4.6, 3.6, 2.2, 3.4, 0.4);
  // stair kiosk (where Malika emerges)
  const k = mesh(new THREE.BoxGeometry(1.4, 2.3, 1.4), toon(0xe0b98a), ROOF, [4.3, 1.15, 1.8]); ink(k, 0.012);
  const door = mesh(new THREE.PlaneGeometry(0.8, 1.7), basic(0x2a1c2c), ROOF, [4.3, 0.85, 2.51], { cast: false });
  const kcap = mesh(new THREE.SphereGeometry(0.75, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon(0x16a5c2), ROOF, [4.3, 2.3, 1.8]); ink(kcap, 0.01);
  // far city + Registan-like silhouettes
  cityBlocks(ROOF, 11, 260, 12, 90, [0, Math.PI * 2], 0xd9b48a, -8.2);
  for (const [x, z, s] of [[-28, -45, 0.9], [26, -52, 1.1], [-55, 10, 0.8], [48, -18, 0.7], [8, -80, 1.4]]) { const d = buildDome(ROOF, s, false); d.G.position.set(x, -8, z); }
  for (const [x, z] of [[-36, -48], [-20, -48], [18, -58], [34, -58], [0, -85]]) minaret(ROOF, x, z, 16).position.y = -8;
  const ground = mesh(new THREE.PlaneGeometry(600, 600), toon(0xb98b62, { rim: 0 }), ROOF, [0, -8.3, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  // cracked tile (front of the drum, reachable)
  const crackTex = canvasTex(256, 256, (g, w) => {
    g.clearRect(0, 0, w, w); g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(128, 20); g.lineTo(110, 80); g.lineTo(140, 120); g.lineTo(118, 170); g.lineTo(135, 236); g.moveTo(140, 120); g.lineTo(200, 140); g.moveTo(110, 80); g.lineTo(60, 70); g.stroke();
  });
  ROOF.crack = mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ map: crackTex, color: 0x3a2a30, transparent: true, depthWrite: false }), ROOF, [0.0, 1.45, -2.585], { cast: false });
  ROOF.crackGlow = glow(0x9ff3ff, 1.2, ROOF, [0, 1.45, -2.5], 0);
  // the kite
  const kg = group(ROOF); ROOF.kite = kg;
  const kTex = canvasTex(256, 256, (g, w) => { g.fillStyle = '#e8384f'; g.beginPath(); g.moveTo(128, 0); g.lineTo(256, 110); g.lineTo(128, 256); g.lineTo(0, 110); g.fill(); g.fillStyle = '#f6c21b'; g.beginPath(); g.moveTo(128, 0); g.lineTo(256, 110); g.lineTo(128, 110); g.fill(); g.beginPath(); g.moveTo(128, 256); g.lineTo(0, 110); g.lineTo(128, 110); g.fill(); });
  const kGeo = new THREE.BufferGeometry();
  { const w = 0.275, h = 0.325, my = h - 0.65 * (110 / 256); // diamond: top, right, bottom, left (+ uv)
    kGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, h, 0, w, my, 0, 0, -h, 0, -w, my, 0], 3));
    kGeo.setAttribute('uv', new THREE.Float32BufferAttribute([0.5, 1, 1, 1 - 110 / 256, 0.5, 0, 0, 1 - 110 / 256], 2));
    kGeo.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); kGeo.setIndex([0, 3, 2, 0, 2, 1]); }
  const kite = mesh(kGeo, toon(0xffffff, { map: kTex, side: THREE.DoubleSide }), kg, [0, 0, 0], { cast: true });
  const kEdge = new THREE.LineLoop(new THREE.BufferGeometry().setAttribute('position', kGeo.getAttribute('position')), new THREE.LineBasicMaterial({ color: 0x15101a })); kg.add(kEdge);
  const kSpar = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.325, 0.002), new THREE.Vector3(0, -0.325, 0.002), new THREE.Vector3(-0.275, 0.325 - 0.65 * 110 / 256, 0.002), new THREE.Vector3(0.275, 0.325 - 0.65 * 110 / 256, 0.002)]), new THREE.LineBasicMaterial({ color: 0x5a3a1a })); kg.add(kSpar);
  ROOF.kiteTail = [];
  for (let i = 0; i < 6; i++) { const b = mesh(new THREE.PlaneGeometry(0.08, 0.05), toon(i % 2 ? 0xf6c21b : 0x1c9a8c, { side: THREE.DoubleSide }), kg, [0, -0.35 - i * 0.12, 0]); ROOF.kiteTail.push(b); }
  const strG = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 24 }, () => new THREE.Vector3()));
  ROOF.string = new THREE.Line(strG, new THREE.LineBasicMaterial({ color: 0xf6f0e0 })); ROOF.add(ROOF.string);
}
export function setKite(pos, t, sway = 1, anchor = null) {
  const k = ROOF.kite; k.position.copy(pos); k.rotation.set(Math.sin(t * 2.3) * 0.15 * sway, Math.sin(t * 1.4) * 0.3 * sway, Math.sin(t * 1.9) * 0.25 * sway);
  ROOF.kiteTail.forEach((b, i) => { b.position.x = Math.sin(t * 5 - i * 0.8) * 0.04 * (i + 1) * sway; b.rotation.z = Math.sin(t * 5 - i) * 0.5 * sway; });
  const g = ROOF.string.geometry, p = g.attributes.position;
  ROOF.string.visible = !!anchor;
  if (anchor) { for (let i = 0; i < p.count; i++) { const u = i / (p.count - 1); const v = new THREE.Vector3().lerpVectors(pos, anchor, u); v.y -= Math.sin(u * Math.PI) * 0.4; p.setXYZ(i, v.x, v.y, v.z); } p.needsUpdate = true; g.computeBoundingSphere(); }
}

// ───────────── SET: old-city lane ─────────────
export const STREET = group(scene); STREET.visible = false;
{
  const ground = mesh(new THREE.PlaneGeometry(8, 60), toon(0xffffff, { map: canvasTex(256, 256, (g, w) => { g.fillStyle = '#9c7a5a'; g.fillRect(0, 0, w, w); const r = mulberry32(9); for (let y = 0; y < w; y += 32) for (let x = 0; x < w; x += 32) { g.fillStyle = `hsl(28,${22 + r() * 10}%,${46 + r() * 12}%)`; g.beginPath(); g.ellipse(x + 16, y + 16, 13, 12, 0, 0, 7); g.fill(); } }, { repeat: [4, 30] }), rim: 0 }), STREET, [0, 0, -20], { rot: [-Math.PI / 2, 0, 0], cast: false });
  const r = mulberry32(21); STREET.lamps = [];
  const doorTex = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#6a3b22'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a1e10'; g.lineWidth = 8; for (let y = 40; y < h; y += 90) g.strokeRect(24, y, w - 48, 70); g.fillStyle = '#f0c04a'; g.beginPath(); g.arc(w * 0.75, h * 0.55, 10, 0, 7); g.fill(); });
  for (const side of [-1, 1]) {
    let z = 4;
    while (z > -48) {
      const len = 3 + r() * 4, hgt = 2.8 + r() * 2.2;
      const b = mesh(new THREE.BoxGeometry(2, hgt, len), toon(new THREE.Color().setHSL(0.08 + r() * 0.03, 0.4, 0.62 + r() * 0.1), { map: plasterTex }), STREET, [side * 2.6, hgt / 2, z - len / 2]); ink(b, 0.015);
      if (r() < 0.7) { const d = mesh(new THREE.PlaneGeometry(0.9, 1.8), toon(0xffffff, { map: doorTex }), STREET, [side * 1.59, 0.9, z - len / 2], { rot: [0, -side * Math.PI / 2, 0], cast: false }); }
      if (r() < 0.6) { const wdw = mesh(new THREE.PlaneGeometry(0.5, 0.6), basic(0xffc46a), STREET, [side * 1.59, 2.2, z - len * 0.25], { rot: [0, -side * Math.PI / 2, 0], cast: false }); glow(0xffa040, 1.2, STREET, [side * 1.5, 2.2, z - len * 0.25], 0.4); }
      if (r() < 0.5) { const l = group(STREET, [side * 1.45, 2.6, z - len * 0.7]); const lm = sphere(0.12, basic(0xffd27a), l, [0, 0, 0], [1, 1.3, 1]); ink(lm, 0.005); glow(0xffb050, 1.6, l, [0, 0, 0], 0.7); STREET.lamps.push(l); }
      z -= len;
    }
  }
  STREET.dome = buildDome(STREET, 1.6, false); STREET.dome.G.position.set(0, -1, -62);
  minaret(STREET, -6, -64, 14); minaret(STREET, 6, -64, 14);
  cityBlocks(STREET, 5, 120, 30, 90, [Math.PI * 1.1, Math.PI * 1.9]);
  STREET.fire = new THREE.PointLight(0xffa850, 3, 9, 2); STREET.fire.position.set(0, 2.5, -6); STREET.add(STREET.fire);
}

// ───────────── SET: master's workshop ─────────────
export const SHOP = group(scene); SHOP.visible = false;
{
  const floor = mesh(new THREE.PlaneGeometry(8, 8), toon(0xffffff, { map: brickTex, rim: 0 }), SHOP, [0, 0, 0], { rot: [-Math.PI / 2, 0, 0], cast: false }); floor.material = floor.material.clone(); floor.material.map = brickTex.clone(); floor.material.map.repeat.set(4, 4); floor.material.map.needsUpdate = true;
  const wallMat = toon(0xffffff, { map: plasterTex, rim: 0 });
  const back = mesh(new THREE.PlaneGeometry(8, 4.2), wallMat, SHOP, [0, 2.1, -3.5], { cast: false });
  const left = mesh(new THREE.PlaneGeometry(8, 4.2), wallMat, SHOP, [-3.6, 2.1, 0], { rot: [0, Math.PI / 2, 0], cast: false });
  const right = mesh(new THREE.PlaneGeometry(8, 4.2), wallMat, SHOP, [3.6, 2.1, 0], { rot: [0, -Math.PI / 2, 0], cast: false });
  const front = mesh(new THREE.PlaneGeometry(8, 4.2), wallMat, SHOP, [0, 2.1, 3.6], { rot: [0, Math.PI, 0], cast: false });
  const ceil = mesh(new THREE.PlaneGeometry(8, 8), toon(0x7a5232, { rim: 0 }), SHOP, [0, 4.2, 0], { rot: [Math.PI / 2, 0, 0], cast: false });
  for (let i = -3; i <= 3; i++) { const b = mesh(new THREE.BoxGeometry(0.18, 0.18, 8), toon(0x5a3a22), SHOP, [i * 1.1, 4.1, 0]); ink(b, 0.01); }
  // tile panel dado
  const dado = mesh(new THREE.PlaneGeometry(8, 1.1), toon(0xffffff, { map: (() => { const t = girihTex(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 1.1); return t; })(), rim: 0 }), SHOP, [0, 0.55, -3.49], { cast: false });
  // arched window with panjara + sky behind
  const winTex = canvasTex(256, 384, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = '#4a2e1a'; g.lineWidth = 9;
    g.beginPath(); g.moveTo(0, h); g.lineTo(0, 120); g.quadraticCurveTo(0, 0, w / 2, 0); g.quadraticCurveTo(w, 0, w, 120); g.lineTo(w, h); g.stroke();
    g.lineWidth = 6; for (let i = -6; i < 12; i++) { g.beginPath(); g.moveTo(i * 40, 0); g.lineTo(i * 40 + h, h); g.stroke(); g.beginPath(); g.moveTo(i * 40 + h, 0); g.lineTo(i * 40, h); g.stroke(); }
  });
  SHOP.winSky = mesh(new THREE.PlaneGeometry(1.2, 1.8), basic(0x2a3a7a), SHOP, [1.6, 2.4, -3.48], { cast: false });
  const win = mesh(new THREE.PlaneGeometry(1.2, 1.8), new THREE.MeshBasicMaterial({ map: winTex, transparent: true }), SHOP, [1.6, 2.4, -3.47], { cast: false });
  SHOP.winGlow = glow(0xffd9a0, 3.5, SHOP, [1.6, 2.4, -3.3], 0);
  SHOP.shaft = mesh(new THREE.CylinderGeometry(0.5, 1.2, 5, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe2b0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), SHOP, [1.0, 1.6, -1.8], { rot: [0.9, 0, 0.3], cast: false });
  // kiln (xumdon)
  const kiln = group(SHOP, [-2.2, 0, -2.3]); SHOP.kiln = kiln;
  const kb = mesh(new THREE.CylinderGeometry(1.0, 1.1, 0.7, 32), toon(0xffffff, { map: brickTex }), kiln, [0, 0.35, 0]); ink(kb, 0.015);
  const kd = mesh(new THREE.SphereGeometry(1.0, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), toon(0xc98a58), kiln, [0, 0.7, 0], { scale: [1, 0.95, 1] }); ink(kd, 0.015);
  const chim = mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.6, 16), toon(0x9a6440), kiln, [0, 1.75, 0]); ink(chim, 0.01);
  const mouthTex = canvasTex(256, 256, (g, w) => { const gr = g.createRadialGradient(w / 2, w * 0.65, 10, w / 2, w * 0.65, w * 0.55); gr.addColorStop(0, '#fff2b0'); gr.addColorStop(0.4, '#ff9a2a'); gr.addColorStop(1, '#8a1e08'); g.fillStyle = gr; g.beginPath(); g.moveTo(40, w); g.lineTo(40, 110); g.quadraticCurveTo(40, 20, w / 2, 20); g.quadraticCurveTo(w - 40, 20, w - 40, 110); g.lineTo(w - 40, w); g.fill(); });
  SHOP.kilnMouth = mesh(new THREE.PlaneGeometry(0.6, 0.6), new THREE.MeshBasicMaterial({ map: mouthTex, transparent: true }), kiln, [0, 0.62, 1.03], { cast: false });
  SHOP.kilnMouth.rotation.y = 0;
  SHOP.kilnGlow = glow(0xff8a30, 2.2, kiln, [0, 0.62, 1.15], 0.7);
  SHOP.kilnDoor = mesh(new THREE.CircleGeometry(0.34, 24), toon(0x3a3a40), kiln, [0, 0.62, 1.06], { cast: false }); ink(SHOP.kilnDoor, 0.008);
  SHOP.fire = new THREE.PointLight(0xff8a30, 4, 6, 2); SHOP.fire.position.set(-2.2, 0.8, -1.0); SHOP.add(SHOP.fire);
  // worktable
  const wood = toon(0x8a5a34);
  const top = mesh(new THREE.BoxGeometry(2.2, 0.1, 1.1), wood, SHOP, [0.4, 0.82, -0.6]); ink(top, 0.01);
  for (const [x, z] of [[-0.6, -1.05], [1.4, -1.05], [-0.6, -0.15], [1.4, -0.15]]) { const l = mesh(new THREE.BoxGeometry(0.1, 0.8, 0.1), wood, SHOP, [x, 0.4, z]); ink(l, 0.006); }
  SHOP.table = top;
  // book
  const pageTex = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#f2e6c8'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a5a3a'; for (let y = 16; y < h - 10; y += 12) { g.fillRect(14, y, w / 2 - 30, 3); } g.strokeStyle = '#7a5a3a'; g.lineWidth = 2; g.beginPath(); g.moveTo(w * 0.55, 6); for (let y = 6; y < h; y += 10) g.lineTo(w * 0.55 + (y % 20 ? 8 : -4), y); g.stroke(); g.fillStyle = 'rgba(80,50,30,0.25)'; g.fillRect(w / 2 - 2, 0, 4, h); });
  SHOP.book = mesh(new THREE.BoxGeometry(0.56, 0.03, 0.3), [toon(0x7a2a1a), toon(0x7a2a1a), toon(0xffffff, { map: pageTex }), toon(0x7a2a1a), toon(0x7a2a1a), toon(0x7a2a1a)], SHOP, [0.1, 0.885, -0.45], { rot: [0, 0.2, 0] }); ink(SHOP.book, 0.004);
  // pigment bowls & tiles
  for (const [x, c] of [[1.0, 0x1aa6b7], [1.25, 0x0d3f7a], [0.75, 0xf6f0e0]]) { const b = mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.07, 20), toon(0xc98a58), SHOP, [x, 0.905, -0.85]); ink(b, 0.004); mesh(new THREE.CircleGeometry(0.075, 20), toon(c), SHOP, [x, 0.942, -0.85], { rot: [-Math.PI / 2, 0, 0], cast: false }); }
  // shelves with tiles & jars
  for (const y of [1.3, 2.0, 2.7]) {
    const sh = mesh(new THREE.BoxGeometry(0.4, 0.06, 3.0), wood, SHOP, [3.38, y, -1.2]); ink(sh, 0.006);
    for (let i = 0; i < 6; i++) { const c = [0x1aa6b7, 0x0d3f7a, 0xf0c04a, 0x2e8a6a, 0xf6f0e0, 0x16a5c2][(i + y * 3) % 6 | 0]; const t = mesh(new THREE.BoxGeometry(0.04, 0.28, 0.28), toon(c), SHOP, [3.3, y + 0.17, -2.4 + i * 0.45], { rot: [0, 0, -0.2] }); ink(t, 0.004); }
  }
  for (const [x, z, s, c] of [[3.0, 1.5, 1, 0x16a5c2], [3.1, 2.1, 0.8, 0xc98a58], [-3.0, 1.6, 1.2, 0x0d3f7a]]) { const j = mesh(new THREE.LatheGeometry([[0, 0], [0.12, 0], [0.18, 0.12], [0.16, 0.26], [0.08, 0.34], [0.09, 0.4], [0, 0.4]].map(([a, b]) => new THREE.Vector2(a * s, b * s)), 24), toon(c), SHOP, [x, 0, z]); ink(j, 0.006); }
  // hanging lamp
  const lamp = group(SHOP, [0.4, 3.2, -0.5]); SHOP.lamp = lamp;
  mesh(new THREE.CylinderGeometry(0.005, 0.005, 1.0, 4), basic(0x2a1a10), lamp, [0, 0.5, 0], { cast: false });
  const lb = sphere(0.14, toon(0xc98a58), lamp, [0, 0, 0], [1, 0.6, 1]); ink(lb, 0.006);
  SHOP.lampGlow = glow(0xffc070, 1.4, lamp, [0, 0.1, 0], 0.8);
  SHOP.lampL = new THREE.PointLight(0xffc080, 2.2, 7, 2); lamp.add(SHOP.lampL);
  // the street door (front wall gap seen from inside is off-camera)
  const dfr = mesh(new THREE.BoxGeometry(1.2, 2.3, 0.2), toon(0x6a3b22), SHOP, [-3.55, 1.15, 1.6], { rot: [0, Math.PI / 2, 0] }); ink(dfr, 0.01);
  // props for episode 2–4
  SHOP.sand = group(SHOP, [0.0, 0.87, -0.95]);
  { const bag = sphere(0.13, toon(0xc8a46a), SHOP.sand, [0, 0.1, 0], [1, 0.85, 1]); ink(bag, 0.005); const s = sphere(0.1, toon(0xf0d9a0), SHOP.sand, [0, 0.16, 0], [1, 0.4, 1]); }
  SHOP.stone = group(SHOP, [0.55, 0.87, -1.0]);
  { const st = mesh(new THREE.IcosahedronGeometry(0.1, 0), toon(0x1f4fb8, { emissive: 0x061a40 }), SHOP.stone, [0, 0.08, 0]); ink(st, 0.005); SHOP.stoneGlow = glow(0x4a8aff, 0.5, SHOP.stone, [0, 0.08, 0.02], 0.5); }
  SHOP.flame = group(SHOP, [1.15, 0.87, -0.55]);
  { const fg = new THREE.ConeGeometry(0.07, 0.22, 12); fg.translate(0, 0.11, 0); const f = mesh(fg, basic(0xffa030), SHOP.flame, [0, 0.02, 0], { cast: false }); const f2 = mesh(fg, basic(0xfff0a0), SHOP.flame, [0, 0.02, 0.01], { scale: [0.55, 0.6, 0.55], cast: false }); glow(0xff9030, 0.7, SHOP.flame, [0, 0.12, 0], 0.8); const cup = mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.05, 16), toon(0xc98a58), SHOP.flame, [0, 0.0, 0]); }
  // the tile being made (tongs-held / finished)
  const tileTex = girihTex(); tileTex.repeat.set(0.25, 0.25);
  SHOP.newTile = mesh(new THREE.BoxGeometry(0.3, 0.3, 0.03), [toon(0x1aa6b7), toon(0x1aa6b7), toon(0x1aa6b7), toon(0x1aa6b7), toon(0xffffff, { map: tileTex }), toon(0x1aa6b7)], SHOP, [0, 1, 0]); ink(SHOP.newTile, 0.004);
  SHOP.newTileGlow = glow(0x8ff0ff, 0.9, SHOP.newTile, [0, 0, 0.05], 0);
  SHOP.rawTile = mesh(new THREE.BoxGeometry(0.3, 0.3, 0.03), toon(0x9aa0a8), SHOP, [0, 1, 0]); ink(SHOP.rawTile, 0.004);
  SHOP.crackLine = mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshBasicMaterial({ map: ROOF.crack.material.map, color: 0x1a1010, transparent: true, depthWrite: false }), SHOP.rawTile, [0, 0, 0.017], { cast: false });
  SHOP.tongs = group(SHOP);
  for (const s of [-1, 1]) { const b = mesh(new THREE.BoxGeometry(0.02, 0.02, 0.7), toon(0x3a3a40), SHOP.tongs, [s * 0.03, 0, 0.35], { rot: [0, -s * 0.05, 0] }); ink(b, 0.003); }
}

// ───────────── per-set lighting looks ─────────────
const LOOKS = {
  sunset: { top: 0x3a3f8f, mid: 0xf2806a, bot: 0xffc27a, sun: [-0.55, 0.12, -1], sunCol: 0xffd090, amb: [0xffe6d0, 0.62], hemi: [0xb0c8ff, 0x9a5a3a, 0.5], key: [0xffc896, 2.3, [6, 7, 9]], rim: 0xffb27a, fog: [0xf0a080, 40, 200], clouds: ['#ffd7c0', '#c87a9a'] },
  dusk: { top: 0x141a4a, mid: 0x5a3f8a, bot: 0xe07a6a, sun: [-0.3, -0.05, -1], sunCol: 0xff9a70, amb: [0xc8c0ff, 0.5], hemi: [0x8a90ff, 0x6a3a3a, 0.45], key: [0xa0a8ff, 1.0, [-5, 8, 4]], rim: 0x9ab0ff, fog: [0x5a4a8a, 20, 120], clouds: ['#9a8ac8', '#4a3a7a'], stars: 0.6 },
  grey: { top: 0x3a3a5a, mid: 0x8a6a7a, bot: 0xa88a80, sun: [-0.55, 0.06, -1], sunCol: 0xa07a6a, amb: [0xc8c0c8, 0.55], hemi: [0x9090a8, 0x5a4a4a, 0.45], key: [0xc8a8a0, 1.5, [6, 7, 9]], rim: 0xa08aa0, fog: [0x8a7080, 30, 160], clouds: ['#a898a8', '#6a5a70'] },
  sunrise: { top: 0x4a8ad8, mid: 0xffc0a0, bot: 0xfff0c0, sun: [0.6, 0.1, -1], sunCol: 0xfff0c0, amb: [0xfff0e0, 0.7], hemi: [0xc0e0ff, 0x9a7a5a, 0.55], key: [0xfff0d0, 2.4, [-6, 8, 8]], rim: 0xfff0c0, fog: [0xffd8c0, 40, 220], clouds: ['#ffffff', '#f0a8b8'] },
  shopEve: { amb: [0xffd8b0, 0.55], hemi: [0xffd8b0, 0x6a3a2a, 0.35], key: [0xffc080, 0.9, [2, 6, 4]], rim: 0xffa060, win: 0x3a3a8a, fireI: 4 },
  shopNight: { amb: [0x8a90d0, 0.38], hemi: [0x6a70c0, 0x3a2020, 0.3], key: [0x8090ff, 0.35, [2, 6, 4]], rim: 0xff8a40, win: 0x0a1030, fireI: 3.2 },
  shopDawn: { amb: [0xffeedd, 0.65], hemi: [0xffe8d0, 0x7a5a4a, 0.4], key: [0xffe0b0, 1.4, [3, 5, -6]], rim: 0xffe0a0, win: 0xffd0a0, fireI: 1.2 },
};
export let currentLook = null;
export function applyLook(name, setName) {
  const L = LOOKS[name]; currentLook = name;
  ROOF.visible = setName === 'roof'; STREET.visible = setName === 'street'; SHOP.visible = setName === 'shop';
  const outdoor = setName !== 'shop';
  sky.visible = outdoor; clouds.visible = outdoor; sunDisc.visible = sunHalo.visible = outdoor && name !== 'dusk';
  ambient.color.set(L.amb[0]); ambient.intensity = L.amb[1];
  hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2];
  key.color.set(L.key[0]); key.intensity = L.key[1]; key.position.set(...L.key[2]).add(key.target.position);
  RIM.color.value.set(L.rim);
  if (outdoor) {
    skyU.top.value.set(L.top); skyU.mid.value.set(L.mid); skyU.bot.value.set(L.bot); skyU.sunCol.value.set(L.sunCol);
    const sd = new THREE.Vector3(...L.sun).normalize(); skyU.sunDir.value.copy(sd); skyU.stars.value = L.stars || 0;
    sunDisc.position.copy(sd.clone().multiplyScalar(250)); sunHalo.position.copy(sunDisc.position);
    sunDisc.material.color.set(L.sunCol); sunHalo.material.color.set(L.sunCol);
    scene.fog = new THREE.Fog(L.fog[0], L.fog[1], L.fog[2]);
    if (clouds.userData.look !== name) { makeClouds(...L.clouds); clouds.userData.look = name; }
  } else {
    scene.fog = null;
    SHOP.winSky.material.color.set(L.win); SHOP.fire.intensity = L.fireI;
  }
}
export function tickSets(t) {
  skyU.time.value = t;
  cloudSprites.forEach((s) => { s.position.x = s.userData.base.x + t * s.userData.sp; });
  if (SHOP.visible) { const f = 0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 7.3); SHOP.fire.intensity *= f; SHOP.kilnGlow.material.opacity = 0.55 + 0.2 * f; }
  STREET.lamps.forEach((l, i) => { l.rotation.z = Math.sin(t * 1.5 + i) * 0.06; });
}
export function setSkyLerp(a, b, k) {
  const A = LOOKS[a], B = LOOKS[b];
  for (const n of ['top', 'mid', 'bot']) skyU[n].value.set(A[n]).lerp(new THREE.Color(B[n]), k);
  ambient.color.set(A.amb[0]).lerp(new THREE.Color(B.amb[0]), k); ambient.intensity = lerp(A.amb[1], B.amb[1], k);
  key.intensity = lerp(A.key[1], B.key[1], k); key.color.set(A.key[0]).lerp(new THREE.Color(B.key[0]), k);
  RIM.color.value.set(A.rim).lerp(new THREE.Color(B.rim), k);
  if (scene.fog) scene.fog.color.set(A.fog[0]).lerp(new THREE.Color(B.fog[0]), k);
}
export { sky, skyU, sunDisc, sunHalo, moon };
