// ───────────────────────────── Xumcha 3: props (clay lump, money sack, New Year decor, fireworks) ─────────────────────────────
// wet clay lump (loy)
const clayMat = new THREE.MeshStandardMaterial({ color: '#9a5634', roughness: 0.36, metalness: 0, bumpMap: clayBump, bumpScale: 0.5 });
const clayGeo = (() => {
  const g = new THREE.SphereGeometry(0.085, 40, 28); const p = g.attributes.position; const r = rngFor(404); const v = V();
  const k = [r() * 6, r() * 6, r() * 6];
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const n = v.clone().normalize();
    const d = 1 + 0.12 * Math.sin(n.x * 5 + k[0]) * Math.sin(n.y * 4 + k[1]) + 0.07 * Math.sin(n.z * 7 + k[2]);
    v.copy(n).multiplyScalar(0.085 * d); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); return g;
})();
const clay = mesh(clayGeo, clayMat, scene);
const drip = sphere(0.024, clayMat, scene, [0, 0, 0]);
let clayState = { visible: false, pos: V(), scale: V(1, 1, 1), yaw: 0 };
let dripState = { visible: false, pos: V(), flat: 0 };

// money sack (qop)
const burlapTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#b38f58'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(90,60,25,0.35)'; g.lineWidth = 3;
  for (let i = 0; i < w; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
  const r = rngFor(9); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '70,45,20' : '230,200,150'},${r() * 0.08})`; g.fillRect(r() * w, r() * h, 3, 3); }
}, { repeat: [3, 2] });
const sack = group(scene);
{
  const prof = [[0, 0], [0.12, 0], [0.19, 0.05], [0.21, 0.14], [0.19, 0.24], [0.13, 0.31], [0.07, 0.34], [0.06, 0.36], [0.09, 0.41], [0.0, 0.41]].map(([x, y]) => new THREE.Vector2(x, y));
  mesh(new THREE.LatheGeometry(prof, 32), new THREE.MeshStandardMaterial({ map: burlapTex, roughness: 0.9, bumpMap: clayBump, bumpScale: 0.4 }), sack);
  mesh(new THREE.TorusGeometry(0.064, 0.014, 8, 20), M('#6e4520'), sack, [0, 0.345, 0], { rot: [Math.PI / 2, 0, 0] });
  const face = new THREE.MeshStandardMaterial({ map: banknoteTex, roughness: 0.7 }); const edge = M('#5e9468');
  const bmats = [edge, edge, edge, edge, face, face];
  for (const k of [-1, 0, 1]) mesh(new THREE.BoxGeometry(0.16, 0.075, 0.002), bmats, sack, [k * 0.025, 0.44, k * 0.012], { rot: [0, k * 0.6, k * 0.3] });
}
const sackShadow = blob(0.55, 0.55);
let sackState = { visible: true, pos: V(), squash: 0, yaw: 0 };

// New Year decor: string lights along the cornice + lantern on the mulberry tree
{
  const cols = ['#ff4d4d', '#ffd34d', '#5dff8a', '#4db8ff', '#ff8ad8'];
  const mats = cols.map(c => new THREE.MeshBasicMaterial({ color: c }));
  const bg = new THREE.SphereGeometry(0.036, 12, 8); const pts = [];
  for (let i = 0; i <= 44; i++) {
    const x = -4.8 + i * 0.22, sag = 0.14 * Math.sin(((i % 9) / 9) * Math.PI);
    const p = V(x, 3.02 - sag, WALL_Z + 0.12); pts.push(p);
    const m = new THREE.Mesh(bg, mats[i % 5]); m.position.copy(p).add(V(0, -0.04, 0)); scene.add(m);
  }
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.006, 5, false), M('#1a1a1a', { bumpMap: null }), scene, [0, 0, 0], { cast: false });
}
const LANTERN = V(1.62, 1.62, -1.72);
{
  const lg = group(scene, LANTERN.toArray());
  mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.42, 6), M('#222222', { bumpMap: null }), lg, [0, 0.33, 0], { cast: false });
  const glow = new THREE.MeshStandardMaterial({ color: '#ffcf8a', emissive: '#ff9a3c', emissiveIntensity: 2.4, roughness: 0.5 });
  mesh(new THREE.SphereGeometry(0.085, 24, 16), glow, lg, [0, 0, 0], { scale: [1, 1.25, 1], cast: false });
  mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.03, 16), M('#8a1f1f'), lg, [0, 0.11, 0], { cast: false });
  mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.03, 16), M('#8a1f1f'), lg, [0, -0.11, 0], { cast: false });
}
const lanternLight = new THREE.PointLight(0xffa860, 2.4, 4.5, 2); lanternLight.position.copy(LANTERN); scene.add(lanternLight);

// fireworks (deterministic)
const sparkTex = canvasTex(64, 64, (g, w) => {
  const grd = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.25, 'rgba(255,255,255,0.8)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd; g.fillRect(0, 0, w, w);
});
sparkTex.wrapS = sparkTex.wrapT = THREE.ClampToEdgeWrapping;
const FW = BURSTS.map(([t0, x, y, col], bi) => {
  const r = rngFor(500 + bi), N = 80, TR = 3;
  const dirs = [];
  for (let i = 0; i < N; i++) { const u = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u); dirs.push(V(s * Math.cos(a), u, s * Math.sin(a)).multiplyScalar(0.8 + 0.35 * r())); }
  const geo = new THREE.BufferGeometry(); const pos = new Float32Array(N * TR * 3), ca = new Float32Array(N * TR * 3);
  const c = hex(col);
  for (let i = 0; i < N; i++) for (let k = 0; k < TR; k++) { const f = [1, 0.45, 0.18][k]; ca.set([c.r * f, c.g * f, c.b * f], (i * TR + k) * 3); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(ca, 3));
  const mat = new THREE.PointsMaterial({ size: 0.34, map: sparkTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; scene.add(pts);
  const rocket = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: col })); scene.add(rocket);
  return { t0, c: V(x, y, -8), col: c, dirs, pts, mat, pos, N, TR, rocket };
});
function updateFireworks(t) {
  let flash = 0; const fc = new THREE.Color(0, 0, 0);
  for (const b of FW) {
    const dt = t - b.t0;
    const rl = (t - (b.t0 - 0.7)) / 0.7;
    b.rocket.visible = rl >= 0 && rl < 1;
    if (b.rocket.visible) b.rocket.position.set(b.c.x + 0.2 * Math.sin(rl * 6), lerp(3.2, b.c.y, 1 - Math.pow(1 - rl, 2)), b.c.z);
    if (dt < 0 || dt > 2.4) { b.pts.visible = false; continue; }
    b.pts.visible = true;
    b.mat.opacity = Math.pow(clamp(1 - dt / 2.4), 1.3);
    for (let i = 0; i < b.N; i++) for (let k = 0; k < b.TR; k++) {
      const tt = Math.max(0, dt - k * 0.07), d = b.dirs[i], s = 3.6 * (1 - Math.exp(-tt * 2.6));
      b.pos.set([b.c.x + d.x * s, b.c.y + d.y * s - 0.55 * tt * tt, b.c.z + d.z * s], (i * b.TR + k) * 3);
    }
    b.pts.geometry.attributes.position.needsUpdate = true;
    const f = Math.exp(-dt * 3.2); flash += f; fc.r += b.col.r * f; fc.g += b.col.g * f; fc.b += b.col.b * f;
  }
  return { flash, fc };
}
