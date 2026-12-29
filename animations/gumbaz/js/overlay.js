// Ko'k Gumbaz Siri — 2D overlay: subtitles, title and end cards, anime screen effects.
import { ctx2d as g, W, H, clamp, sstep, mulberry32, easeOutBack } from './core.js';

export const SPK = {
  N: { name: 'Hikoyachi', col: '#c9b8ff', hide: true },
  A: { name: 'AZIZ', col: '#4aa8ff' },
  M: { name: 'MALIKA', col: '#ff5f9e' },
  R: { name: 'NUR', col: '#7ff0ff' },
  U: { name: 'USTA RAHIM', col: '#ffc04a' },
};

function wrap(text, maxW) {
  const words = text.split(' '); const lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}
function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

export function subtitle(shot, t) {
  if (!shot) return;
  const a = sstep(shot.ls - 0.15, shot.ls + 0.05, t) * (1 - sstep(shot.le + 0.15, shot.le + 0.4, t));
  if (a <= 0) return;
  const S = SPK[shot.spk];
  g.save(); g.globalAlpha = a;
  const narr = S.hide;
  g.font = narr ? 'italic 700 54px "Baloo 2"' : '800 60px "Baloo 2"';
  const lines = wrap(shot.text, 900);
  const lh = narr ? 64 : 70, boxH = lines.length * lh + 44, y0 = 1430 - boxH / 2 + (narr ? 30 : 0);
  // reveal words progressively (typewriter by time)
  const prog = clamp((t - shot.ls) / Math.max(0.5, shot.le - shot.ls) * 1.15);
  const total = shot.text.length; let shown = Math.ceil(total * prog);
  if (!narr) {
    g.fillStyle = 'rgba(14,10,30,0.72)'; rr(60, y0, W - 120, boxH, 30); g.fill();
    g.strokeStyle = S.col; g.lineWidth = 5; rr(60, y0, W - 120, boxH, 30); g.stroke();
    g.font = '800 40px "Baloo 2"'; const nw = g.measureText(S.name).width + 48;
    g.fillStyle = S.col; rr(90, y0 - 34, nw, 58, 29); g.fill();
    g.fillStyle = '#140c24'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(S.name, 114, y0 - 4);
    g.font = '800 60px "Baloo 2"';
  }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((ln, i) => {
    const y = y0 + 22 + lh * (i + 0.5) + 4;
    const vis = ln.slice(0, Math.max(0, shown)); shown -= ln.length + 1;
    const full = g.measureText(ln).width; const x0 = W / 2 - full / 2;
    g.textAlign = 'left';
    g.lineJoin = 'round'; g.strokeStyle = narr ? 'rgba(20,10,40,0.95)' : 'rgba(0,0,0,0.0)'; g.lineWidth = narr ? 12 : 0;
    if (narr) g.strokeText(vis, x0, y);
    g.fillStyle = narr ? '#fff6e8' : '#ffffff'; g.fillText(vis, x0, y);
  });
  g.restore();
}

export function titleCard(ep, sub, t) {
  const a = sstep(0.15, 0.6, t) * (1 - sstep(3.6, 4.4, t));
  if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle';
  const k = easeOutBack(clamp((t - 0.15) / 0.7));
  g.translate(W / 2, 330); g.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k);
  g.font = '110px "Bangers"'; g.lineJoin = 'round';
  g.lineWidth = 26; g.strokeStyle = '#0b1a40'; g.strokeText("KO'K GUMBAZ SIRI", 0, 0);
  const gr = g.createLinearGradient(0, -55, 0, 55); gr.addColorStop(0, '#bff7ff'); gr.addColorStop(0.5, '#2fc8e6'); gr.addColorStop(1, '#1257b8');
  g.fillStyle = gr; g.fillText("KO'K GUMBAZ SIRI", 0, 0);
  g.lineWidth = 4; g.strokeStyle = '#f0c04a'; g.strokeText("KO'K GUMBAZ SIRI", 0, 0);
  g.font = '800 58px "Baloo 2"'; g.lineWidth = 12; g.strokeStyle = '#0b1a40';
  g.strokeText(`${ep}-qism · ${sub}`, 0, 105); g.fillStyle = '#ffe9a8'; g.fillText(`${ep}-qism · ${sub}`, 0, 105);
  g.restore();
}

export function endCard(lines, t, t0) {
  const a = sstep(t0, t0 + 0.6, t);
  if (a <= 0) return;
  g.save(); g.globalAlpha = a;
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(8,10,40,0.35)'); gr.addColorStop(0.5, 'rgba(8,10,40,0.75)'); gr.addColorStop(1, 'rgba(8,10,40,0.35)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  lines.forEach((l, i) => {
    const k = easeOutBack(clamp((t - t0 - 0.2 - i * 0.25) / 0.5));
    g.save(); g.translate(W / 2, 860 + i * 130); g.scale(k, k);
    g.font = l.big ? '120px "Bangers"' : '800 64px "Baloo 2"';
    g.lineWidth = l.big ? 22 : 12; g.strokeStyle = '#0b1a40'; g.strokeText(l.text, 0, 0);
    g.fillStyle = l.col || '#ffffff'; g.fillText(l.text, 0, 0); g.restore();
  });
  g.restore();
}

// focus/speed lines radiating from (cx,cy)
export function speedLines(amt, t, cx = W / 2, cy = H * 0.42, col = 'rgba(255,255,255,0.75)') {
  if (amt <= 0) return;
  const r = mulberry32(Math.floor(t * 12) * 7 + 3);
  g.save(); g.globalAlpha = clamp(amt); g.fillStyle = col;
  for (let i = 0; i < 70; i++) {
    const a = r() * Math.PI * 2, w = 0.004 + r() * 0.01, r0 = 380 + r() * 260;
    g.beginPath();
    g.moveTo(cx + Math.cos(a - w) * 1600, cy + Math.sin(a - w) * 1600);
    g.lineTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    g.lineTo(cx + Math.cos(a + w) * 1600, cy + Math.sin(a + w) * 1600); g.fill();
  }
  g.restore();
}
export function hLines(amt, t) { // horizontal action streaks
  if (amt <= 0) return; const r = mulberry32(Math.floor(t * 14) + 11);
  g.save(); g.globalAlpha = clamp(amt) * 0.6; g.fillStyle = '#fff';
  for (let i = 0; i < 26; i++) { const y = r() * H, x = r() * W, l = 200 + r() * 500; g.fillRect(x - l / 2, y, l, 2 + r() * 4); }
  g.restore();
}
export function gloom(amt) { // anime depression lines
  if (amt <= 0) return;
  g.save(); g.globalAlpha = clamp(amt);
  const gr = g.createLinearGradient(0, 0, 0, H * 0.6); gr.addColorStop(0, 'rgba(40,40,120,0.55)'); gr.addColorStop(1, 'rgba(40,40,120,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.6);
  g.strokeStyle = 'rgba(20,20,70,0.55)'; g.lineWidth = 5;
  for (let i = 0; i < 18; i++) { const x = 60 + i * 56; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 300 + (i * 97 % 260)); g.stroke(); }
  g.restore();
}
export function flash(amt, col = '255,255,255') { if (amt <= 0) return; g.save(); g.fillStyle = `rgba(${col},${clamp(amt)})`; g.fillRect(0, 0, W, H); g.restore(); }
export function sparkleBurst(amt, t, cx, cy, spread = 420, col = '#bff7ff') {
  if (amt <= 0) return; const r = mulberry32(5);
  g.save(); g.globalAlpha = clamp(amt); g.fillStyle = col;
  for (let i = 0; i < 26; i++) {
    const a = r() * Math.PI * 2, d = (0.3 + r() * 0.7) * spread, tw = 0.5 + 0.5 * Math.sin(t * 8 + i * 1.7);
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 1.2, s = (8 + r() * 18) * tw;
    g.beginPath(); g.moveTo(x, y - s * 2); g.quadraticCurveTo(x, y, x + s * 2, y); g.quadraticCurveTo(x, y, x, y + s * 2); g.quadraticCurveTo(x, y, x - s * 2, y); g.quadraticCurveTo(x, y, x, y - s * 2); g.fill();
  }
  g.restore();
}
export function vignette(k = 0.45) {
  const gr = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.72);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(10,5,25,${k})`); g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
export function emote(kind, x, y, s, t) { // manga marks: '!' '?' '💢'-like anger, '...'
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (kind === '!' || kind === '?') { g.font = '150px "Bangers"'; g.lineWidth = 18; g.strokeStyle = '#140c24'; g.strokeText(kind, 0, 0); g.fillStyle = kind === '!' ? '#ffd23a' : '#7ff0ff'; g.fillText(kind, 0, 0); }
  if (kind === 'anger') { g.strokeStyle = '#ff3a4a'; g.lineWidth = 14; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2); g.beginPath(); g.moveTo(10, -40); g.quadraticCurveTo(12, -12, 40, -10); g.stroke(); g.restore(); } }
  if (kind === 'dots') { g.fillStyle = '#140c24'; for (let i = 0; i < 3; i++) if (t * 3 % 4 > i) { g.beginPath(); g.arc(-40 + i * 40, 0, 12, 0, 7); g.fill(); } }
  if (kind === 'heart') { g.fillStyle = '#ff5f9e'; g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(-60, -10, -30, -60, 0, -25); g.bezierCurveTo(30, -60, 60, -10, 0, 30); g.fill(); }
  g.restore();
}
