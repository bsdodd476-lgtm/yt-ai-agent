// Sobir bobo — 2D overlay: word-by-word subtitles (yellow keywords), title, "KEYINGISI.", anime FX.
import { ctx2d as g, W, H, clamp, sstep, mulberry32, easeOutBack, easeOut } from './core.js';

export function subtitle(shot, t) {
  if (!shot || t < shot.ls - 0.05 || t > shot.le + 0.45) return;
  const words = shot.words.filter((w) => w.t <= t + 0.04);
  if (!words.length) return;
  const fade = 1 - sstep(shot.le + 0.2, shot.le + 0.45, t);
  const big = shot.big || shot.id === 'B4';
  g.save(); g.globalAlpha = fade; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const fs = big ? 150 : 84; g.font = big ? `${fs}px "Bangers"` : `800 ${fs}px "Baloo 2"`;
  // lay out in lines of max width
  const items = words.map((w) => { const hl = w.w.includes('*'); const txt = w.w.replace(/\*/g, ''); return { txt, hl, t: w.t, wd: g.measureText(txt).width }; });
  const space = fs * 0.28, maxW = 930, lines = [[]]; let lw = 0;
  for (const it of items) { if (lw + it.wd > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push(it); lw += it.wd + space; }
  const lh = fs * 1.08, y0 = (big ? 1180 : 1330) - (lines.length - 1) * lh / 2;
  lines.forEach((ln, li) => {
    const tot = ln.reduce((a, b) => a + b.wd, 0) + space * (ln.length - 1); let x = W / 2 - tot / 2;
    for (const it of ln) {
      const k = easeOutBack(clamp((t - it.t) / 0.16)), y = y0 + li * lh;
      g.save(); g.translate(x + it.wd / 2, y); g.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k);
      g.textAlign = 'center';
      g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillText(it.txt, 5, 8);
      g.lineWidth = big ? 22 : 16; g.strokeStyle = '#0a0612'; g.strokeText(it.txt, 0, 0);
      g.fillStyle = it.hl ? '#ffd23a' : '#ffffff'; g.fillText(it.txt, 0, 0);
      g.restore(); x += it.wd + space;
    }
  });
  g.restore();
}

export function titleCard(t, sub = "2-qism · Uch ko'z") {
  const a = sstep(0.2, 0.6, t) * (1 - sstep(2.8, 3.4, t)); if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const k = easeOutBack(clamp((t - 0.2) / 0.6)); g.translate(W / 2, 250); g.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k);
  g.font = '120px "Bangers"'; g.lineWidth = 24; g.strokeStyle = '#120a06'; g.strokeText('SOBIR BOBO', 0, 0);
  const gr = g.createLinearGradient(0, -60, 0, 60); gr.addColorStop(0, '#fff3c0'); gr.addColorStop(0.5, '#ffc23a'); gr.addColorStop(1, '#c07010');
  g.fillStyle = gr; g.fillText('SOBIR BOBO', 0, 0);
  g.font = '800 60px "Baloo 2"'; g.lineWidth = 12; g.strokeText(sub, 0, 100); g.fillStyle = '#ffffff'; g.fillText(sub, 0, 100);
  g.restore();
}

export function nextCard(t, t0, sub = '3-qism tez orada!') {
  const a = sstep(t0, t0 + 0.25, t); if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const k = easeOutBack(clamp((t - t0) / 0.45)); g.translate(W / 2, 880); g.scale(0.4 + 0.6 * k, 0.4 + 0.6 * k); g.rotate(-0.04);
  g.font = '230px "Bangers"'; g.lineWidth = 40; g.strokeStyle = '#0a0410'; g.strokeText('KEYINGISI.', 0, 0);
  const gr = g.createLinearGradient(0, -110, 0, 110); gr.addColorStop(0, '#ffe6a0'); gr.addColorStop(0.5, '#ff4a2a'); gr.addColorStop(1, '#a00a0a');
  g.fillStyle = gr; g.fillText('KEYINGISI.', 0, 0); g.lineWidth = 5; g.strokeStyle = '#ffd23a'; g.strokeText('KEYINGISI.', 0, 0);
  g.font = '800 62px "Baloo 2"'; g.lineWidth = 12; g.strokeStyle = '#0a0410'; g.strokeText(sub, 0, 190); g.fillStyle = '#ffffff'; g.fillText(sub, 0, 190);
  g.restore();
}

export function vignette(k = 0.5, col = '8,4,20') {
  const gr = g.createRadialGradient(W / 2, H / 2, H * 0.28, W / 2, H / 2, H * 0.75);
  gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(1, `rgba(${col},${k})`); g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
export function flash(amt, col = '255,255,255') { if (amt <= 0) return; g.save(); g.fillStyle = `rgba(${col},${clamp(amt)})`; g.fillRect(0, 0, W, H); g.restore(); }
export function tint(amt, col) { if (amt <= 0) return; g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(${col},${clamp(amt)})`; g.fillRect(0, 0, W, H); g.restore(); }
export function speedLines(amt, t, cx = W / 2, cy = H * 0.45, col = 'rgba(255,255,255,0.8)') {
  if (amt <= 0) return; const r = mulberry32(Math.floor(t * 12) * 7 + 3);
  g.save(); g.globalAlpha = clamp(amt); g.fillStyle = col;
  for (let i = 0; i < 80; i++) { const a = r() * Math.PI * 2, w = 0.004 + r() * 0.01, r0 = 420 + r() * 300; g.beginPath(); g.moveTo(cx + Math.cos(a - w) * 1700, cy + Math.sin(a - w) * 1700); g.lineTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a + w) * 1700, cy + Math.sin(a + w) * 1700); g.fill(); }
  g.restore();
}
export function lightning(amt, t, seed, x0 = W * 0.7) {
  if (amt <= 0) return; const r = mulberry32(seed);
  g.save(); g.globalAlpha = clamp(amt); g.lineJoin = 'miter';
  const pts = [[x0, -20]]; let x = x0; for (let y = 0; y < 900; y += 60 + r() * 50) { x += (r() - 0.5) * 120; pts.push([x, y]); }
  for (const [lw, col] of [[22, 'rgba(255,120,120,0.35)'], [9, 'rgba(255,220,220,0.9)'], [3, '#ffffff']]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); }
  g.restore();
}
export function letterbox(k) { if (k <= 0) return; g.fillStyle = '#000'; g.fillRect(0, 0, W, 150 * k); g.fillRect(0, H - 150 * k, W, 150 * k); }
