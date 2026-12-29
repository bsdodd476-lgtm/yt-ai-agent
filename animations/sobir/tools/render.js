// usage: node render.js <ep> <outdir> [times...]   (no times = all frames; RANGE=a:b for frame slice)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [ep, outDir, ...times] = process.argv.slice(2);
const THREE_DIR = process.env.THREE_DIR;
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' }, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
  page.on('response', (r) => { if (r.status() >= 400) console.log('HTTP', r.status(), r.url().slice(0, 120)); });
  page.on('pageerror', (e) => console.log('pageerror:', e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('console:', m.text().slice(0, 300)); });
  await page.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', (r) => { const rel = r.request().url().split('three@0.160.0/')[1]; r.fulfill({ path: path.join(THREE_DIR, rel), contentType: 'application/javascript' }); });
  await page.goto(`http://127.0.0.1:${process.env.PORT || 8123}/${process.env.PAGE || 'index.html'}?ep=${ep}`);
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 180000 });
  const fps = 24, dur = await page.evaluate(() => window.DURATION);
  let list;
  if (times.length) list = times.map((t) => ({ t: +t, name: `t${(+t).toFixed(2)}` }));
  else { const n = Math.ceil(dur * fps); const [a, b] = (process.env.RANGE || `0:${n}`).split(':').map(Number); list = []; for (let i = a; i < Math.min(b, n); i++) list.push({ t: i / fps, name: String(i).padStart(5, '0') }); }
  let t0 = Date.now();
  for (const [k, it] of list.entries()) {
    const f = path.join(outDir, it.name + '.jpg'); if (!times.length && fs.existsSync(f)) continue;
    const data = await page.evaluate((t) => { window.renderAt(t); return document.getElementById('out').toDataURL('image/jpeg', 0.9); }, it.t);
    fs.writeFileSync(f, Buffer.from(data.split(',')[1], 'base64'));
    if (k % 48 === 0) { console.log(ep, it.name, ((Date.now() - t0) / (k + 1)).toFixed(0), 'ms/frame'); }
  }
  await browser.close();
})();
