// 화면 그리기. 낮은 해상도 캔버스(도트)와 글자용 캔버스(선명한 한글) 두 장을 쓴다.
import { G } from './game.js';
import { iso, N, TW, TH } from './world.js';
import { draw, heroKey, topOf, hasArt } from './sprites.js';
import { Q } from './ground.js';
import { MYTHIC } from './data.js';

let cv, ctx, tv, tx, W = 200, H = 400, SC = 2, DPR = 1, camX = 0, camY = 0;
export function initRender(canvas, textCanvas) { cv = canvas; ctx = cv.getContext('2d'); tv = textCanvas; tx = tv.getContext('2d'); }
export function resize(cssW, cssH) {
  SC = Math.max(2, Math.round(Math.min(cssW, cssH) / 200)); W = Math.ceil(cssW / SC); H = Math.ceil(cssH / SC);
  cv.width = W * Q; cv.height = H * Q; cv.style.width = W * SC + 'px'; cv.style.height = H * SC + 'px';
  DPR = Math.min(3, window.devicePixelRatio || 1); tv.width = cssW * DPR; tv.height = cssH * DPR; tv.style.width = cssW + 'px'; tv.style.height = cssH + 'px';
}
const P = (x, y, z = 0) => { const [a, b] = iso(x, y); return [a - camX + W / 2, b - camY + H * 0.5 - z]; };
function shadow(x, y, w) { ctx.fillStyle = '#100a2255'; const a = w * 0.62, b = Math.max(2, Math.round(a * 0.42 * Q)); x = Math.round(x); y = Math.round(y); for (let j = -b; j <= b; j++) { const k = Math.round(a * Math.sqrt(1 - (j / (b + 0.5)) ** 2) * Q) / Q; ctx.fillRect(x - k, y + j / Q, k * 2, 1 / Q); } }
function ellipse(x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, 7); }

// Mythic 전용 이펙트: 금빛과 붉은빛이 섞인 문양, 떠오르는 불씨, 몸을 도는 빛 구슬
const MC = ['#ff4f7a', '#ffd36a', '#ff8a4a', '#fff2c8'];
function mythGround(x, y, t) {
  for (const [r, sp, col] of [[15, 1, MC[0]], [11, -1.4, MC[1]]]) {
    ctx.globalAlpha = 0.55 + 0.2 * Math.sin(t * 3 + r); ctx.strokeStyle = col; ctx.lineWidth = 1; ellipse(x, y, r, r / 2); ctx.stroke();
    ctx.globalAlpha = 0.95; ctx.fillStyle = col; for (let i = 0; i < 6; i++) { const a = t * sp + i * Math.PI / 3; ctx.fillRect(Math.round(x + Math.cos(a) * r) - 1, Math.round(y + Math.sin(a) * r / 2) - 1, 2, 2); }
  }
  const g = ctx.createRadialGradient(x, y - 9, 1, x, y - 9, 17); g.addColorStop(0, '#ff7a5a'); g.addColorStop(1, '#ff4f7a00');
  ctx.globalAlpha = 0.45 + 0.12 * Math.sin(t * 5); ctx.fillStyle = g; ctx.fillRect(x - 18, y - 28, 36, 38); ctx.globalAlpha = 1;
}
function mythOrbs(x, y, t, front) {   // 몸 뒤쪽과 앞쪽으로 나눠 그려 실제로 도는 것처럼 보이게 한다
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) {
    const a = t * 3.2 + i * 2.094 - j * 0.16; if ((Math.sin(a) > 0) !== front) continue;
    ctx.globalAlpha = 1 - j * 0.24; ctx.fillStyle = j ? MC[i] : MC[3]; const s = j ? 1 : 2; ctx.fillRect(Math.round(x + Math.cos(a) * 12), Math.round(y - 10 + Math.sin(a) * 5 + Math.sin(t * 2 + i) * 2), s, s);
  }
  if (front) for (let i = 0; i < 9; i++) { const k = (t * 0.7 + i * 0.37) % 1; ctx.globalAlpha = 1 - k; ctx.fillStyle = MC[i % 3]; ctx.fillRect(Math.round(x + Math.sin(i * 7.3) * 10 + Math.sin(t * 3 + i) * 1.5), Math.round(y - k * 30), 1, k < 0.5 ? 2 : 1); }
  ctx.globalAlpha = 1;
}

export function render() {
  const w = G.world, h = G.hero; if (!w) return;
  const [hx, hy] = iso(h.x, h.y), sh = G.shake * 4;
  camX = hx + (Math.random() - 0.5) * sh; camY = hy + (Math.random() - 0.5) * sh;
  ctx.setTransform(Q, 0, 0, Q, 0, 0); ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = w.region.sky; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(w.img, Math.round(W / 2 - camX - N * TW / 2), Math.round(H * 0.5 - camY), w.img.width / Q, w.img.height / Q);

  for (const f of G.fx) if (f.t === 'ring') {   // 바닥 효과
    const [x, y] = P(f.x, f.y), k = f.a / f.d, rx = f.r * TW / 2 * 1.42 * (0.35 + 0.65 * k);
    ctx.globalAlpha = 1 - k; ctx.strokeStyle = f.col; ctx.lineWidth = 2; ellipse(x, y, rx, rx / 2); ctx.stroke();
    if (f.fill) { ctx.globalAlpha = (1 - k) * 0.35; ctx.fillStyle = f.col; ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  for (const p of G.traps) {   // 바닥의 덫
    const [x, y] = P(p.x, p.y); ctx.fillStyle = '#1a1420'; ctx.fillRect(x - 6 | 0, y - 3 | 0, 12, 6); ctx.fillStyle = p.arm > 0 ? '#8a7a5a' : p.col; ctx.fillRect(x - 5 | 0, y - 2 | 0, 10, 4); ctx.fillStyle = '#1a1420'; ctx.fillRect(x - 2 | 0, y - 1 | 0, 4, 2);
  }
  for (const z of G.zones) {   // 보스 기술 예고: 원 안쪽이 다 차면 터진다
    const [x, y] = P(z.x, z.y), k = z.t / z.d, rx = z.r * TW / 2 * 1.42;
    ctx.globalAlpha = 0.25; ctx.fillStyle = '#ff3a2a'; ellipse(x, y, rx, rx / 2); ctx.fill(); ctx.globalAlpha = 0.9; ctx.strokeStyle = '#ff5a3a'; ctx.lineWidth = 1; ctx.stroke();
    ctx.globalAlpha = 0.4; ctx.fillStyle = z.col; ellipse(x, y, rx * k, rx * k / 2); ctx.fill(); ctx.globalAlpha = 1;
  }
  const list = [];
  for (const p of G.pets) list.push({ d: p.x + p.y, f: () => { const [x, y] = P(p.x, p.y); shadow(x, y, 10); draw(ctx, 'pet:skeleton', { back: p.back, action: p.swing > 0 ? 'attack' : p.moving ? 'walk' : 'idle', frame: Math.floor(G.time * 8) % 2, t: G.time, p: 1 - p.swing / 0.18 }, x, y, p.flip); } });
  for (const o of w.objs) { const [x, y] = P(o.x, o.y); if (x < -24 || x > W + 24 || y < -10 || y > H + 50) continue; const s = w[o.k], art = hasArt(w.art); if (!art && !s) continue;
    list.push({ d: o.x + o.y, f: () => {
      if (!art) { ctx.drawImage(s.img, Math.round(x - s.ax), Math.round(y - s.ay)); return; }
      if (o.k === 'tree' && o.x + o.y > h.x + h.y && Math.abs(x - W / 2) < 18 && y - H / 2 < 44) ctx.globalAlpha = 0.45;   // 나무가 내 캐릭터를 가리면 비쳐 보이게
      draw(ctx, w.art, { frame: o.v }, x, y); ctx.globalAlpha = 1;
    } }); }
  for (const m of G.mons) {
    const [x, y] = P(m.x, m.y); if (x < -30 || x > W + 30 || y < -10 || y > H + 80) continue;
    list.push({ d: m.x + m.y, f: () => {
      const sc = m.size, fr = Math.floor(G.time * (m.fly ? 8 : 3) + m.ph) % 2;
      shadow(x, y, 10 * sc);
      if (sc > 2 && m.x + m.y > h.x + h.y && Math.hypot(m.x - h.x, m.y - h.y) < 2.2) ctx.globalAlpha = 0.7;   // 큰 보스가 내 캐릭터를 가리면 비쳐 보이게
      const key = 'mon:' + (m.def2?.art || m.kind) + (m.def2 ? ':boss' : m.boss ? ':mini' : ''), hi = topOf(key), fly = hi === null ? m.fly * sc : m.fly * 0.5, hitT = 1.2 - m.acd;   // 때린 직후와 기술 준비 중에는 공격 동작
      draw(ctx, key, { back: m.back, action: m.root > 0 || (hitT < 0.4 && m.acd > 0) ? 'attack' : 'walk', frame: fr, flash: m.flash > 0, t: m.stun > 0 ? 0 : G.time + m.ph, p: m.root > 0 ? 0.1 : hitT / 0.4 }, x, y - fly, m.flip, sc, m.tint); ctx.globalAlpha = 1;
      const top = y - (hi ?? (m.kind === 'goblin' ? 21 : 12) * sc) - fly - 4, bw = 14 * sc;
      ctx.fillStyle = '#000'; ctx.fillRect(Math.round(x - bw / 2), Math.round(top), bw, 2);
      ctx.fillStyle = m.boss ? '#f0c24b' : '#e0524a'; ctx.fillRect(Math.round(x - bw / 2), Math.round(top), Math.max(0, Math.round(bw * m.hp / m.max)), 2);
      if (m.vuln > 0 || m.dots.length) { ctx.fillStyle = '#b06aff'; ctx.fillRect(Math.round(x + bw / 2 + 1), Math.round(top), 2, 2); }
      if (m.stun > 0) { ctx.fillStyle = '#fff27a'; ctx.fillRect(Math.round(x - 3 + Math.sin(G.time * 10) * 3), Math.round(top - 4), 2, 2); }
    } });
  }
  if (!h.dead) list.push({ d: h.x + h.y + 0.01, f: () => {
    const [x, y] = P(h.x, h.y), lunge = h.swing > 0 ? (h.flip ? -2 : 2) : 0;
    shadow(x, y, 10);
    const myth = Object.values(G.eq).some(e => e && e.g === MYTHIC);
    if (myth) { mythGround(x, y, G.time); mythOrbs(x, y, G.time, false); }
    if (h.buffs.length) { ctx.globalAlpha = 0.5 + 0.3 * Math.sin(G.time * 6); ctx.strokeStyle = '#fff2a8'; ctx.lineWidth = 1; ellipse(x, y, 9, 4.5); ctx.stroke(); ctx.globalAlpha = 1; }
    if (h.shield > 0) { ctx.globalAlpha = 0.25; ctx.fillStyle = '#9ac4ff'; ellipse(x, y - 9, 11, 14); ctx.fill(); ctx.globalAlpha = 0.8; ctx.strokeStyle = '#cfe4ff'; ctx.lineWidth = 1; ctx.stroke(); }
    ctx.globalAlpha = h.stealth > 0 ? 0.4 : 1;
    draw(ctx, heroKey(G.cls, G.job), { back: h.back, action: h.swing > 0 ? 'attack' : h.moving ? 'walk' : 'idle', frame: Math.floor(G.time * 8) % 2, t: G.time, p: 0.99 - h.swing * 3.2 }, x + lunge, y, h.flip); ctx.globalAlpha = 1;
    if (myth) mythOrbs(x, y, G.time, true);
  } });
  list.sort((a, b) => a.d - b.d).forEach(o => o.f());

  for (const s of G.shots) { const [x, y] = P(s.x, s.y, 9); ctx.fillStyle = s.col; ctx.fillRect(x - 2 | 0, y - 2 | 0, 4, 4); ctx.fillStyle = '#fff'; ctx.fillRect(x - 1 | 0, y - 1 | 0, 2, 2); }
  for (const z of G.zones) if (z.fall) { const [x, y] = P(z.x, z.y, (1 - z.t / z.d) * 130); ctx.fillStyle = z.col; ctx.fillRect(x - 3 | 0, y - 9 | 0, 6, 9); ctx.fillStyle = '#fff'; ctx.fillRect(x - 1 | 0, y - 3 | 0, 3, 3); }
  tx.clearRect(0, 0, tv.width, tv.height); tx.textAlign = 'center'; tx.lineJoin = 'round';
  for (const f of G.fx) {
    const k = f.a / f.d;
    if (f.t === 'spark') { const [x, y] = P(f.x, f.y, f.z), d = 2 + k * 5 | 0; ctx.fillStyle = '#fff'; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) ctx.fillRect(x + a * d | 0, y + b * d | 0, 2, 2); }
    if (f.t === 'line') { const [x, y] = P(f.x, f.y, 9), [x2, y2] = P(f.x2, f.y2, 9); ctx.globalAlpha = 1 - k; ctx.strokeStyle = f.col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo((x + x2) / 2 + 3, (y + y2) / 2 - 3); ctx.lineTo(x2, y2); ctx.stroke(); ctx.globalAlpha = 1; }
    if (f.t === 'fall') { const [x, y] = P(f.x, f.y, (1 - k) * 120); ctx.fillStyle = f.col; ctx.fillRect(x - 3 | 0, y - 8 | 0, 6, 8); ctx.fillStyle = '#fff'; ctx.fillRect(x - 1 | 0, y - 3 | 0, 3, 3); }
    if (f.t === 'beam') {   // 드롭 빛기둥. 등급 색으로, Mythic은 더 굵고 오래 간다
      const [x, y] = P(h.x, h.y), o = Math.min(1, k * 8) * (k > 0.7 ? (1 - k) / 0.3 : 1), w0 = (f.myth ? 13 : 5) + Math.sin(f.a * 18) * 1.5;
      for (const [w1, al, col] of [[w0 * 2, 0.22, f.col], [w0, 0.45, f.myth ? MC[1] : f.col], [w0 * 0.35, 0.95, '#fff']]) { ctx.globalAlpha = al * o; ctx.fillStyle = col; ctx.fillRect(Math.round(x - w1 / 2), 0, Math.max(1, Math.round(w1)), Math.max(0, Math.round(y))); }
      if (f.myth) for (let i = 0; i < 16; i++) { const a = i * 0.393 + f.a, r = (f.a * 40 + i * 9) % 60; ctx.globalAlpha = o * (1 - r / 60); ctx.fillStyle = MC[i % 4]; ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r / 2), 2, 2); }
      ctx.globalAlpha = 1;
    }
    if (f.t === 'mythHit') {   // Mythic 무기 타격: 교차하는 빛줄기와 흩어지는 조각
      const [x, y] = P(f.x, f.y, f.z); ctx.globalAlpha = 1 - k;
      for (let i = 0; i < 2; i++) { const a = f.rot + i * 1.4, l = 7 + k * 11, dx = Math.cos(a) * l, dy = Math.sin(a) * l * 0.7; ctx.strokeStyle = MC[i]; ctx.lineWidth = 3 * (1 - k) + 0.5; ctx.beginPath(); ctx.moveTo(x - dx, y - dy); ctx.lineTo(x + dx, y + dy); ctx.stroke(); }
      for (let i = 0; i < 6; i++) { const a = f.rot + i * 1.047, r = 4 + k * 16; ctx.fillStyle = MC[i % 4]; ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 0.7), 2, 2); }
      ctx.globalAlpha = 1;
    }
    if (f.t === 'txt') {
      const [x, y] = P(f.x, f.y, f.z + k * 14), px = (f.big ? 15 : 12) * DPR, q = SC * DPR;
      tx.font = `${px}px Galmuri11, monospace`; tx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
      tx.lineWidth = 3 * DPR; tx.strokeStyle = '#14111c'; tx.strokeText(f.s, x * q, y * q); tx.fillStyle = f.col; tx.fillText(f.s, x * q, y * q); tx.globalAlpha = 1;
    }
  }
  if (h.dead) { ctx.fillStyle = '#000a'; ctx.fillRect(0, 0, W, H); }
}
