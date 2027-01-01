// 화면 그리기. 낮은 해상도 캔버스(도트)와 글자용 캔버스(선명한 한글) 두 장을 쓴다.
import { titleOf } from './feats.js';
import { G, team, giftPips } from './game.js';
import { riftSeen } from './rift.js';
import { iso, N, TW, TH } from './world.js';
import { draw, lookKey, topOf, hasArt } from './sprites.js';
import { Q } from './ground.js';
import { drawFx, fxFrame, drawShot, drawLink, drawTrap, drawZone, drawRift, drawFall, auraShield, auraRock, auraBuff, auraHits, drawShard, marks, ailments } from './fx.js';
import { dots } from './dots.js';
import { MYTHIC, GRADES, ELEMENTS, CLASSES, POWERS } from './data.js';
import { lookOf } from './items.js';
import { brush } from './clock.js';

const low = dots(), high = dots();   // 스킬 효과를 모아 그리는 판. low 바닥, high 캐릭터 앞
let inked = true;   // 글자용 캔버스에 지울 것이 있는지
let cv, ctx, tv, tx, cvS, tvS, W = 200, H = 400, SC = 2, DPR = 1, camX = 0, camY = 0, lowX = 0, lowY = 0, highX = 0, highY = 0, seen = null;
export function initRender(canvas, textCanvas) { cvS = canvas.style; tvS = textCanvas.style; [cv, ctx] = brush(canvas); [tv, tx] = brush(textCanvas); }
export function resize(cssW, cssH) {
  SC = Math.max(2, Math.round(Math.min(cssW, cssH) / 200)); W = Math.ceil(cssW / SC); H = Math.ceil(cssH / SC);
  cv.width = W * Q; cv.height = H * Q; low.resize(W, H, Q); high.resize(W, H, Q); cvS.width = W * SC + 'px'; cvS.height = H * SC + 'px';
  DPR = Math.min(3, window.devicePixelRatio || 1); tv.width = cssW * DPR; tv.height = cssH * DPR; tvS.width = cssW + 'px'; tvS.height = cssH + 'px';
}
const P = (x, y, z = 0) => { const [a, b] = iso(x, y); return [a - camX + W / 2, b - camY + H * 0.5 - z]; };
function shadow(x, y, w) { ctx.fillStyle = '#100a2255'; const a = w * 0.62, b = Math.max(2, Math.round(a * 0.42 * Q)); x = Math.round(x); y = Math.round(y); for (let j = -b; j <= b; j++) { const k = Math.round(a * Math.sqrt(1 - (j / (b + 0.5)) ** 2) * Q) / Q; ctx.fillRect(x - k, y + j / Q, k * 2, 1 / Q); } }
function ellipse(x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, 7); }

// Mythic 전용 이펙트: 금빛과 붉은빛이 섞인 문양, 떠오르는 불씨, 몸을 도는 빛 구슬
// 몬스터에게 남은 특성: 암살자의 표식(머리 위)과 원소술사의 원소(체력 막대 왼쪽)
const EL_COL = { fire: '#ff7a3a', ice: '#8adcff', bolt: '#fff27a', star: '#e8a0ff' };
function sign(ctx, x, y, col, r) { x = Math.round(x); y = Math.round(y); for (const [q, c] of [[r + 1, '#14101c'], [r, col]]) { ctx.fillStyle = c; for (let j = -q; j <= q; j++) ctx.fillRect(x - q + Math.abs(j), y + j, (q - Math.abs(j)) * 2 + 1, 1); } }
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

// 사냥터에 열린 시공의 틈. 열릴 때 주인공 가까운 빈자리에 생기고, 닫힐 때까지 그 자리에 있다
let rift = null;
function riftAt() {
  const S = riftSeen(), w = G.world, h = G.hero; if (!S) return rift = null;
  if (rift?.w !== w || rift.no !== S.no) { let b = 1e9; rift = { w, no: S.no, col: S.D.col, x: h.x, y: h.y }; for (const c of w.free) { const x = c % N + 0.5, y = (c / N | 0) + 0.5, d = Math.hypot(x - h.x - 1, y - h.y + 3); if (d < b) { b = d; rift.x = x; rift.y = y; } } }
  return rift;
}
export function hitRift(px, py) { if (!rift) return false; const [x, y] = P(rift.x, rift.y); return Math.abs(px / SC - x) < 14 && py / SC > y - 44 && py / SC < y + 8; }   // 화면의 이 점(CSS 픽셀)이 틈 위인지

export function render() {
  const w = G.world, h = G.hero; if (!w) return;
  const [hx, hy] = iso(h.x, h.y), sh = G.shake * 4;
  camX = hx + (Math.random() - 0.5) * sh; camY = hy + (Math.random() - 0.5) * sh;
  ctx.setTransform(Q, 0, 0, Q, 0, 0); ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = w.region.sky; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(w.img, Math.round(W / 2 - camX - N * TW / 2), Math.round(H * 0.5 - camY), w.img.width / Q, w.img.height / Q);

  let turn = fxFrame(G.time); if (seen !== w) { seen = w; turn = 0; }   // 찍지 않는 판은 지난번 그림을 화면이 움직인 만큼 밀어 쓴다
  const lowOn = turn !== 2, highOn = turn !== 1, UNIT = TW / 2 * 1.42, fxAt = (f, part) => { const o = f.follow || f, [x, y] = P(o.x, o.y), dn = part === 'dn'; drawFx((dn ? lowOn : highOn) ? dn ? low : high : null, f, part, x, y, UNIT); };
  for (const f of G.fx) if (f.t === 'fx') fxAt(f, 'dn');   // 바닥 효과
  if (lowOn) for (const p of G.traps) { const [x, y] = P(p.x, p.y); drawTrap(low, p, x, y, G.time); }
  if (lowOn) for (const z of G.zones) { const [x, y] = P(z.x, z.y); drawZone(low, x, y, z.r * UNIT, z.t / z.d, z.share ? '#7ce08a' : z.col, z.share); }   // 보스 기술 예고: 원 안쪽이 다 차면 터진다
  if (lowOn) { low.flush(ctx); lowX = camX; lowY = camY; } else low.again(ctx, lowX - camX, lowY - camY);
  const list = [];
  for (const s of G.run?.shards || []) list.push({ d: s.x + s.y, f: () => { const [x, y] = P(s.x, s.y); shadow(x, y, 7); drawShard(ctx, x, y, G.time); } });   // 봉인된 신전의 봉인 조각
  for (const C of team()) for (const p of C.pets) list.push({ d: p.x + p.y, f: () => { const [x, y] = P(p.x, p.y); shadow(x, y, 10); draw(ctx, 'pet:' + (p.pet || 'skeleton'), { back: p.back, action: p.swing > 0 ? 'attack' : p.moving ? 'walk' : 'idle', frame: Math.floor(G.time * 8) % 2, t: G.time, p: 1 - p.swing / 0.18 }, x, y - (p.fly || 0), p.flip); } });
  for (const o of w.objs) { const [x, y] = P(o.x, o.y); if (x < -24 || x > W + 24 || y < -10 || y > H + 50) continue; const s = w[o.k], art = hasArt(w.art); if (!art && !s) continue;
    list.push({ d: o.x + o.y, f: () => {
      if (!art) { ctx.drawImage(s.img, Math.round(x - s.ax), Math.round(y - s.ay)); return; }
      if (o.k === 'tree' && o.x + o.y > h.x + h.y && Math.abs(x - W / 2) < 18 && y - H / 2 < 44) ctx.globalAlpha = 0.45;   // 나무가 내 캐릭터를 가리면 비쳐 보이게
      draw(ctx, w.art, { frame: o.v }, x, y); ctx.globalAlpha = 1;
    } }); }
  const rf = riftAt(); if (rf) { const [x, y] = P(rf.x, rf.y); if (x > -30 && x < W + 30 && y > -10 && y < H + 60) list.push({ d: rf.x + rf.y, f: () => drawRift(ctx, x, y, G.time, rf.col) }); }
  for (const m of G.mons) {
    const [x, y] = P(m.x, m.y); if (x < -30 || x > W + 30 || y < -10 || y > H + 80) continue;
    list.push({ d: m.x + m.y, f: () => {
      const sc = m.size, fr = Math.floor(G.time * (m.fly ? 8 : 3) + m.ph) % 2;
      shadow(x, y, 10 * sc);
      if (sc > 2 && m.x + m.y > h.x + h.y && Math.hypot(m.x - h.x, m.y - h.y) < 2.2) ctx.globalAlpha = 0.7;   // 큰 보스가 내 캐릭터를 가리면 비쳐 보이게
      const key = 'mon:' + m.art + (m.def2 ? ':boss' : m.boss ? ':mini' : ''), hi = topOf(key), fly = hi === null ? m.fly * sc : m.fly * 0.5, hitT = m.cdm - m.acd;   // 때린 직후와 기술 준비 중에는 공격 동작
      draw(ctx, key, { lap: m.lap, back: m.back, action: m.root > 0 || (hitT < 0.4 && m.acd > 0) ? 'attack' : 'walk', frame: fr, flash: m.flash > 0, t: m.stun > 0 ? 0 : G.time + m.ph, p: m.root > 0 ? 0.1 : hitT / 0.4 }, x, y - fly, m.flip, sc, m.hue && hi !== null ? m.hue : m.tint); ctx.globalAlpha = 1;
      const top = y - (hi ?? (m.art === 'goblin' ? 21 : 12) * sc) - fly - 4, bw = 14 * sc;
      if (m !== G.boss) {   // 두목의 체력은 위쪽 이름판에만
        ctx.fillStyle = '#000'; ctx.fillRect(Math.round(x - bw / 2), Math.round(top), bw, 2);
        ctx.fillStyle = m.boss ? '#f0c24b' : '#e0524a'; ctx.fillRect(Math.round(x - bw / 2), Math.round(top), Math.max(0, Math.round(bw * m.hp / m.max)), 2);
      }
      ailments(ctx, m, x, y - fly, 14 * sc, G.time); marks(ctx, m, x, top, bw, G.time); if (m.mark > 0) sign(ctx, x, top - 7, '#d08aff', 3); if (m.elT > 0) sign(ctx, x - bw / 2 - 4, top - 1, EL_COL[m.el], 2);
    } });
  }
  for (const C of team()) { const h = C.hero; if (h.dead) continue; list.push({ d: h.x + h.y + 0.01, f: () => {
    const [x, y] = P(h.x, h.y), lunge = h.swing > 0 ? (h.flip ? -2 : 2) : 0;
    shadow(x, y, 10);
    if (G.party) { ctx.strokeStyle = C === G ? '#ffd36a' : '#ffffff55'; ctx.lineWidth = 1; ellipse(x, y, 9, 4.5); ctx.stroke(); }   // 지금 조작하는 캐릭터는 금빛 고리
    const myth = Object.values(C.eq).some(e => e && e.g === MYTHIC);
    if (myth) { mythGround(x, y, G.time); mythOrbs(x, y, G.time, false); }
    if (h.buffs.length || Object.values(C.scr || {}).some(t => t > 0)) auraBuff(ctx, x, y, G.time, '#ffd060');
    if (h.hits > 0) auraHits(ctx, x, y, h.hits, CLASSES[C.cls].hits.max, G.time, '#ffb040');
    { const p = giftPips(C); if (p) auraHits(ctx, x, y, p.n, p.max, G.time, p.col); }   // 쌓인 특성
    if (h.shield > 0) auraShield(ctx, x, y, G.time, '#8ab8ff', 'dn');
    if (h.rockT > 0) auraRock(ctx, x, y, G.time, h.rockT, 'dn');
    ctx.globalAlpha = h.stealth > 0 ? 0.4 : 1;
    draw(ctx, lookKey(C), { arm: lookOf(C.eq.weapon), back: h.back, action: h.swing > 0 ? 'attack' : h.moving ? 'walk' : 'idle', frame: Math.floor(G.time * 8) % 2, t: G.time, p: 0.99 - h.swing * 3.2 }, x + lunge, y, h.flip); ctx.globalAlpha = 1;
    if (h.ven > 0 || h.chill > 0) ailments(ctx, { dots: h.ven > 0 ? [{ name: '독' }] : [], slow: h.chill, ph: 0 }, x, y, 14, G.time);
    if (h.shield > 0) auraShield(ctx, x, y, G.time, '#8ab8ff', 'up');
    if (h.ward > 0) auraShield(ctx, x, y, -G.time, POWERS.ward.col, 'up');
    if (h.rockT > 0) auraRock(ctx, x, y, G.time, h.rockT, 'up');
    if (myth) mythOrbs(x, y, G.time, true);
    if (G.party) { ctx.fillStyle = '#000'; ctx.fillRect(Math.round(x - 7), Math.round(y - 32), 14, 2); ctx.fillStyle = '#7ccf5a'; ctx.fillRect(Math.round(x - 7), Math.round(y - 32), Math.max(0, Math.round(14 * h.hp / (h.max || 1))), 2); }
    } });
    const pal = h.pal; if (pal && C.fairy.own[pal.id]) {   // 페어리: 등급이 높을수록 둘레에 빛 조각이 많다
      const p = pal, g = C.fairy.own[p.id][0], key = `fairy:${p.id}:${g}`;
      if (hasArt(key)) list.push({ d: p.x + p.y, f: () => {
        const [x, y] = P(p.x, p.y), z = y - 13 + Math.sin(G.time * 2.6) * 1.8; shadow(x, y, 6);
        for (let i = 0; i < 2 + g * 2; i++) { const k = (G.time * 0.6 + i * 0.37) % 1; ctx.globalAlpha = 0.9 * (1 - k); ctx.fillStyle = i % 3 ? ELEMENTS[p.id].col : g > 1 ? GRADES[g].col : '#fff'; ctx.fillRect(Math.round((x + Math.sin(i * 5.3 + G.time) * (6 + g)) * 2) / 2, Math.round((z + 2 - k * 6 + (i % 4) * 2.5 - 8) * 2) / 2, i % 2 ? 0.5 : 1, i % 2 ? 0.5 : 1); }
        ctx.globalAlpha = 1; draw(ctx, key, { back: p.back, action: p.swing > 0 ? 'attack' : 'walk', t: G.time, p: 1 - p.swing / 0.4 }, x, z, p.flip);
      } });
    }
  }
  list.sort((a, b) => a.d - b.d).forEach(o => o.f());

  for (const f of G.fx) if (f.t === 'fx') fxAt(f, 'up');
  if (highOn) for (const s of G.shots) { const [x, y] = P(s.x, s.y, 11), [x2, y2] = P(s.t.x, s.t.y, 9); drawShot(high, s, x, y, x2, y2, G.time); }
  if (highOn) for (const z of G.zones) if (z.fall) { const [x, y] = P(z.x, z.y, (1 - z.t / z.d) * 130); drawFall(high, x, y, z.col, z.src.def2?.fire, G.time); }
  if (highOn) for (const f of G.fx) if (f.t === 'line') { const [x, y] = P(f.x, f.y, 11), [x2, y2] = P(f.x2, f.y2, 9); drawLink(high, f, x, y, x2, y2); }
  if (highOn) { high.flush(ctx); highX = camX; highY = camY; } else high.again(ctx, highX - camX, highY - camY);
  if (inked) tx.clearRect(0, 0, tv.width, tv.height); inked = false; tx.textAlign = 'center'; tx.lineJoin = 'round';
  for (const C of team()) {   // 칭호: 캐릭터 머리 위
    const s = !C.hero.dead && titleOf(C); if (!s) continue; inked = true; const [x, y] = P(C.hero.x, C.hero.y), q = SC * DPR; tx.font = `${11 * DPR}px Galmuri11, monospace`; tx.lineWidth = 3 * DPR; tx.strokeStyle = '#14111c'; tx.fillStyle = '#ffd36a'; tx.globalAlpha = C.hero.stealth > 0 ? 0.5 : 1;
    tx.strokeText(s, x * q, (y - 36) * q); tx.fillText(s, x * q, (y - 36) * q); tx.globalAlpha = 1;
  }
  for (const f of G.fx) {
    const k = f.a / f.d;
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
      inked = true; const [x, y] = P(f.x, f.y, f.z + k * 14), px = (f.big ? 15 : 12) * DPR, q = SC * DPR;
      tx.font = `${px}px Galmuri11, monospace`; tx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
      tx.lineWidth = 3 * DPR; tx.strokeStyle = '#14111c'; tx.strokeText(f.s, x * q, y * q); tx.fillStyle = f.col; tx.fillText(f.s, x * q, y * q); tx.globalAlpha = 1;
    }
  }
  if (h.dead) { ctx.fillStyle = '#000a'; ctx.fillRect(0, 0, W, H); }
}
