// usage: node tools/qa.js <page> <outdir> <step_s> — renders contact frames every step and checks camera-inside-mesh for every 4th frame
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const [pageName, outDir, step = '0.5'] = process.argv.slice(2); const THREE_DIR = process.env.THREE_DIR;
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' }, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
  page.on('pageerror', (e) => console.log('pageerror:', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.log('console:', m.text().slice(0, 300)); });
  await page.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', (r) => { const rel = r.request().url().split('three@0.160.0/')[1]; r.fulfill({ path: path.join(THREE_DIR, rel), contentType: 'application/javascript' }); });
  await page.goto(`http://127.0.0.1:8123/${pageName}`);
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 180000 });
  const dur = await page.evaluate(() => window.DURATION), bad = [];
  for (let i = 0; i < Math.ceil(dur * 24); i += 4) { const r = await page.evaluate((t) => window.__qa(t), i / 24); if (r.hits.length) bad.push(r); }
  console.log('camera-inside hits:', bad.length); bad.slice(0, 40).forEach((b) => console.log(JSON.stringify(b)));
  for (let t = 0.25; t < dur; t += +step) { const d = await page.evaluate((t) => { window.renderAt(t); return document.getElementById('out').toDataURL('image/jpeg', 0.8); }, t); fs.writeFileSync(path.join(outDir, `q${t.toFixed(2).padStart(6, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64')); }
  await browser.close();
})();
