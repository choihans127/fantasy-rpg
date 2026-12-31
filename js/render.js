// 화면 그리기. 낮은 해상도 캔버스(도트)와 글자용 캔버스(선명한 한글) 두 장을 쓴다.
import { G } from './game.js';
import { iso, N, TW, TH } from './world.js';
import { draw, heroKey } from './sprites.js';

let cv, ctx, tv, tx, W = 200, H = 400, SC = 2, DPR = 1, camX = 0, camY = 0;
export function initRender(canvas, textCanvas) { cv = canvas; ctx = cv.getContext('2d'); tv = textCanvas; tx = tv.getContext('2d'); }
export function resize(cssW, cssH) {
  SC = Math.max(2, Math.round(Math.min(cssW, cssH) / 200)); W = Math.ceil(cssW / SC); H = Math.ceil(cssH / SC);
  cv.width = W; cv.height = H; cv.style.width = W * SC + 'px'; cv.style.height = H * SC + 'px';
  DPR = Math.min(3, window.devicePixelRatio || 1); tv.width = cssW * DPR; tv.height = cssH * DPR; tv.style.width = cssW + 'px'; tv.style.height = cssH + 'px';
}
const P = (x, y, z = 0) => { const [a, b] = iso(x, y); return [a - camX + W / 2, b - camY + H * 0.5 - z]; };
function shadow(x, y, w) { ctx.fillStyle = '#0005'; ctx.fillRect(Math.round(x - w / 2), Math.round(y - 1), w, 2); ctx.fillRect(Math.round(x - w / 2 + 1), Math.round(y - 2), w - 2, 4); }
function ellipse(x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, 7); }

export function render() {
  const w = G.world, h = G.hero; if (!w) return;
  const [hx, hy] = iso(h.x, h.y), sh = G.shake * 4;
  camX = hx + (Math.random() - 0.5) * sh; camY = hy + (Math.random() - 0.5) * sh;
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = w.region.sky; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(w.img, Math.round(W / 2 - camX - N * TW / 2), Math.round(H * 0.5 - camY));

  for (const f of G.fx) if (f.t === 'ring') {   // 바닥 효과
    const [x, y] = P(f.x, f.y), k = f.a / f.d, rx = f.r * TW / 2 * 1.42 * (0.35 + 0.65 * k);
    ctx.globalAlpha = 1 - k; ctx.strokeStyle = f.col; ctx.lineWidth = 2; ellipse(x, y, rx, rx / 2); ctx.stroke();
    if (f.fill) { ctx.globalAlpha = (1 - k) * 0.35; ctx.fillStyle = f.col; ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  for (const p of G.traps) {   // 바닥의 덫
    const [x, y] = P(p.x, p.y); ctx.fillStyle = '#1a1420'; ctx.fillRect(x - 6 | 0, y - 3 | 0, 12, 6); ctx.fillStyle = p.arm > 0 ? '#8a7a5a' : p.col; ctx.fillRect(x - 5 | 0, y - 2 | 0, 10, 4); ctx.fillStyle = '#1a1420'; ctx.fillRect(x - 2 | 0, y - 1 | 0, 4, 2);
  }
  const list = [];
  for (const p of G.pets) list.push({ d: p.x + p.y, f: () => { const [x, y] = P(p.x, p.y); shadow(x, y, 10); draw(ctx, 'pet:skeleton', { back: p.back, action: p.swing > 0 ? 'attack' : p.moving ? 'walk' : 'idle', frame: Math.floor(G.time * 8) % 2 }, x, y, p.flip); } });
  for (const o of w.objs) { const [x, y] = P(o.x, o.y); if (x < -20 || x > W + 20 || y < -10 || y > H + 40) continue; const s = w[o.k]; list.push({ d: o.x + o.y, f: () => ctx.drawImage(s.img, Math.round(x - s.ax), Math.round(y - s.ay)) }); }
  for (const m of G.mons) {
    const [x, y] = P(m.x, m.y); if (x < -30 || x > W + 30 || y < -10 || y > H + 60) continue;
    list.push({ d: m.x + m.y, f: () => {
      const sc = m.boss ? 2 : 1, fr = Math.floor(G.time * (m.fly ? 8 : 3) + m.ph) % 2;
      shadow(x, y, 10 * sc);
      draw(ctx, 'mon:' + m.kind, { back: m.back, action: 'walk', frame: fr, flash: m.flash > 0 }, x, y - m.fly * sc, m.flip, sc, m.tint);
      const top = y - (m.kind === 'goblin' ? 21 : 12) * sc - m.fly * sc - 4, bw = 14 * sc;
      ctx.fillStyle = '#000'; ctx.fillRect(Math.round(x - bw / 2), Math.round(top), bw, 2);
      ctx.fillStyle = m.boss ? '#f0c24b' : '#e0524a'; ctx.fillRect(Math.round(x - bw / 2), Math.round(top), Math.max(0, Math.round(bw * m.hp / m.max)), 2);
      if (m.vuln > 0 || m.dots.length) { ctx.fillStyle = '#b06aff'; ctx.fillRect(Math.round(x + bw / 2 + 1), Math.round(top), 2, 2); }
      if (m.stun > 0) { ctx.fillStyle = '#fff27a'; ctx.fillRect(Math.round(x - 3 + Math.sin(G.time * 10) * 3), Math.round(top - 4), 2, 2); }
    } });
  }
  if (!h.dead) list.push({ d: h.x + h.y + 0.01, f: () => {
    const [x, y] = P(h.x, h.y), lunge = h.swing > 0 ? (h.flip ? -2 : 2) : 0;
    shadow(x, y, 10);
    if (h.buffs.length) { ctx.globalAlpha = 0.5 + 0.3 * Math.sin(G.time * 6); ctx.strokeStyle = '#fff2a8'; ctx.lineWidth = 1; ellipse(x, y, 9, 4.5); ctx.stroke(); ctx.globalAlpha = 1; }
    if (h.shield > 0) { ctx.globalAlpha = 0.25; ctx.fillStyle = '#9ac4ff'; ellipse(x, y - 9, 11, 14); ctx.fill(); ctx.globalAlpha = 0.8; ctx.strokeStyle = '#cfe4ff'; ctx.lineWidth = 1; ctx.stroke(); }
    ctx.globalAlpha = h.stealth > 0 ? 0.4 : 1;
    draw(ctx, heroKey(G.cls, G.job), { back: h.back, action: h.swing > 0 ? 'attack' : h.moving ? 'walk' : 'idle', frame: Math.floor(G.time * 8) % 2 }, x + lunge, y, h.flip); ctx.globalAlpha = 1;
  } });
  list.sort((a, b) => a.d - b.d).forEach(o => o.f());

  for (const s of G.shots) { const [x, y] = P(s.x, s.y, 9); ctx.fillStyle = s.col; ctx.fillRect(x - 2 | 0, y - 2 | 0, 4, 4); ctx.fillStyle = '#fff'; ctx.fillRect(x - 1 | 0, y - 1 | 0, 2, 2); }
  tx.clearRect(0, 0, tv.width, tv.height); tx.textAlign = 'center'; tx.lineJoin = 'round';
  for (const f of G.fx) {
    const k = f.a / f.d;
    if (f.t === 'spark') { const [x, y] = P(f.x, f.y, f.z), d = 2 + k * 5 | 0; ctx.fillStyle = '#fff'; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) ctx.fillRect(x + a * d | 0, y + b * d | 0, 2, 2); }
    if (f.t === 'line') { const [x, y] = P(f.x, f.y, 9), [x2, y2] = P(f.x2, f.y2, 9); ctx.globalAlpha = 1 - k; ctx.strokeStyle = f.col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo((x + x2) / 2 + 3, (y + y2) / 2 - 3); ctx.lineTo(x2, y2); ctx.stroke(); ctx.globalAlpha = 1; }
    if (f.t === 'fall') { const [x, y] = P(f.x, f.y, (1 - k) * 120); ctx.fillStyle = f.col; ctx.fillRect(x - 3 | 0, y - 8 | 0, 6, 8); ctx.fillStyle = '#fff'; ctx.fillRect(x - 1 | 0, y - 3 | 0, 3, 3); }
    if (f.t === 'txt') {
      const [x, y] = P(f.x, f.y, f.z + k * 14), px = (f.big ? 15 : 12) * DPR, q = SC * DPR;
      tx.font = `${px}px Galmuri11, monospace`; tx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
      tx.lineWidth = 3 * DPR; tx.strokeStyle = '#14111c'; tx.strokeText(f.s, x * q, y * q); tx.fillStyle = f.col; tx.fillText(f.s, x * q, y * q); tx.globalAlpha = 1;
    }
  }
  if (h.dead) { ctx.fillStyle = '#000a'; ctx.fillRect(0, 0, W, H); }
}
