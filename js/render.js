// 화면 그리기. 낮은 해상도 캔버스(도트)와 글자용 캔버스(선명한 한글) 두 장을 쓴다.
import { titleOf } from './feats.js';
import { drawPlate } from './plate.js';
import { stat, G, team, skillOf, formOf, each, used, rankOf, bondLook, BOND_R } from './game.js';
import { fairyLooks } from './fairy.js';
import { riftSeen } from './rift.js';
import { iso, TW, TH } from './world.js';
import { draw, lookKey, topOf, headOf, hasArt } from './sprites.js';
import { Q, CLIFF } from './ground.js';
import { warmFx, drawFx, drawMid, midOf, fxFrame, drawShot, drawLink, drawTrap, drawZone, drawRift, drawFall, auraShield, auraRock, auraBuff, drawShard, drawProp, marks, ailments, sides, MATE } from './fx.js';
import { dots } from './dots.js';
import { isBuff, fxAt as atRank, MYTHIC, DIVINE, GRADES, ELEMENTS, POWERS, WINGS } from './data.js';
import { lookOf } from './items.js';
import { wingOf, wingStep } from './wing.js';
import { brush } from './clock.js';
import { drawClouds } from './clouds.js';
import { drawGold } from './coin.js';
import { bossBack, bossCrest } from './bossmark.js';
import { joltOf, held, dim } from './feel.js';

const low = dots(), high = dots();   // 스킬 효과를 모아 그리는 판. low 바닥, high 캐릭터 앞
export const veil = { on: null };   // 빛 견본(js/light.js)이 여기에 함수를 적으면 한 장을 다 그린 뒤 부른다. 게임에서는 비어 있다
let inked = true;   // 글자용 캔버스에 지울 것이 있는지
const F = 4;   // 본 캔버스의 촘촘함: 게임 한 칸에 점 넷. 캐릭터 그림이 이 크기로 세밀하다. 바닥과 효과 판은 Q(점 둘)로 찍어 늘려 그린다
let cv, ctx, tv, tx, cvS, tvS, W = 200, H = 400, SC = 2, DPR = 1, camX = 0, camY = 0, lowX = 0, lowY = 0, highX = 0, highY = 0, seen = null;
export function initRender(canvas, textCanvas) { cvS = canvas.style; tvS = textCanvas.style; [cv, ctx] = brush(canvas); [tv, tx] = brush(textCanvas); }
// 게임 한 칸의 크기(CSS px). 도트 한 점이 화면의 픽셀로 딱 떨어지게 조금만(10%까지) 키운다: 갤럭시 S25 Ultra는 2에서 2.13이 되어 작은 점 2픽셀, 큰 점 4픽셀.
// 작은 점(F)이 안 되면 바닥과 이펙트의 큰 점(Q)만 맞춘다. 예전처럼 두려면 SNAP을 1로 적는다
const SNAP = 1.1;
function cellOf(css, dpr) { const s = Math.max(2, Math.round(css / 200)); for (const n of [F, Q]) { const t = Math.ceil(s * dpr / n - 1e-3) * n / dpr; if (t <= s * SNAP) return Math.max(s, t); } return s; }
export function resize(cssW, cssH) {
  SC = cellOf(Math.min(cssW, cssH), window.devicePixelRatio || 1); W = Math.ceil(cssW / SC); H = Math.ceil(cssH / SC);
  cv.width = W * F; cv.height = H * F; low.resize(W, H, Q); high.resize(W, H, Q); cvS.width = W * SC + 'px'; cvS.height = H * SC + 'px';
  DPR = Math.min(3, window.devicePixelRatio || 1); tv.width = cssW * DPR; tv.height = cssH * DPR; tvS.width = cssW + 'px'; tvS.height = cssH + 'px';
}
const P = (x, y, z = 0) => { const [a, b] = iso(x, y); return [a - camX + W / 2, b - camY + H * 0.5 - z]; };
function shadow(x, y, w) { ctx.fillStyle = '#100a2255'; const a = w * 0.62, b = Math.max(2, Math.round(a * 0.42 * F)); x = Math.round(x); y = Math.round(y); for (let j = -b; j <= b; j++) { const k = Math.round(a * Math.sqrt(1 - (j / (b + 0.5)) ** 2) * F) / F; ctx.fillRect(x - k, y + j / F, k * 2, 1 / F); } }
// 날개가 어느 만큼 화려해지면(n 3~5) 날개 둘레에 흩날리는 빛 조각
function wingMotes(x, y, id, n) { const c = WINGS[id].col; for (let i = 0; i < n * 2 - 2; i++) { const q = (G.time * (0.3 + i % 3 * 0.06) + i * 0.618) % 1, a = Math.sin(i * 7.7) * (8 + n * 3); ctx.globalAlpha = Math.min(1, q * 6) * (1 - q); ctx.fillStyle = c[i % c.length]; const s = i % 2 ? 0.5 : 1; ctx.fillRect(Math.round((x + a + Math.sin(G.time * 2 + i) * 2) * 2) / 2, Math.round((y - 24 + Math.cos(i * 3.1) * 6 + q * 22) * 2) / 2, s, s); } ctx.globalAlpha = 1; }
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

/* Divine 전용 이펙트: 진주빛 바탕에 무지갯빛이 천천히 흐른다. 여섯 꽃잎 문양, 등 뒤의 빛 고리, 떠오르는 빛 결정, 꼬리를 끄는 구슬.
   색은 한 번만 만들어 둔다. tone(k): k가 1 늘면 무지개를 한 바퀴 돈다 */
const RB = Array.from({ length: 36 }, (_, i) => `hsl(${i * 10} 92% 76%)`), PEARL = '#fbf7ff', tone = (k) => RB[Math.floor((k % 1 + 1) % 1 * 36)];
const gem = (x, y, r, col) => { x = Math.round(x); y = Math.round(y); ctx.fillStyle = col; for (let j = -r; j <= r; j++) ctx.fillRect(x - r + Math.abs(j), y + j, (r - Math.abs(j)) * 2 + 1, 1); };   // 마름모
function divGround(x, y, t) {
  for (const [r, sp, n] of [[18, 0.5, 48], [12, -0.8, 30]]) for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + t * sp; ctx.globalAlpha = i % 2 ? 0.95 : 0.6; ctx.fillStyle = i % 4 ? tone(i / n + t * 0.12) : PEARL; ctx.fillRect(Math.round((x + Math.cos(a) * r) * 2) / 2, Math.round((y + Math.sin(a) * r / 2) * 2) / 2, 1, 1); }
  ctx.globalAlpha = 0.8; for (let i = 0; i < 48; i++) { const a = i / 48 * 6.2832, r = 9 + 6 * Math.abs(Math.cos(a * 3 + t * 0.4)); ctx.fillStyle = tone(i / 48 - t * 0.12); ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r / 2), 1, 1); }   // 꽃잎
  for (let i = 0; i < 6; i++) { const a = i * 1.0472 + t * 0.5; ctx.globalAlpha = 1; gem(x + Math.cos(a) * 18, y + Math.sin(a) * 9, 1, i % 2 ? PEARL : tone(i / 6 + t * 0.12)); }
  const g = ctx.createRadialGradient(x, y - 10, 1, x, y - 10, 20); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, tone(t * 0.08)); g.addColorStop(1, '#ffffff00');
  ctx.globalAlpha = 0.34 + 0.08 * Math.sin(t * 2.2); ctx.fillStyle = g; ctx.fillRect(x - 21, y - 31, 42, 42);
  for (let i = 0; i < 40; i++) { const a = i / 40 * 6.2832; ctx.globalAlpha = 0.9; ctx.fillStyle = i % 5 ? tone(i / 40 + t * 0.15) : PEARL; ctx.fillRect(Math.round((x + Math.cos(a) * 11) * 2) / 2, Math.round((y - 15 + Math.sin(a) * 11) * 2) / 2, 1, 1); }   // 등 뒤의 고리
  ctx.globalAlpha = 1;
}
function divOrbs(x, y, t, front) {
  for (let i = 0; i < 4; i++) for (let j = 7; j >= 0; j--) {
    const a = t * 2.4 + i * 1.5708 - j * 0.13; if ((Math.sin(a) > 0) !== front) continue;
    const X = x + Math.cos(a) * 14, Y = y - 11 + Math.sin(a) * 5 + Math.sin(a * 2 + i) * 3; ctx.globalAlpha = 1 - j * 0.12; if (j) { ctx.fillStyle = tone(i / 4 + j * 0.06 + t * 0.12); ctx.fillRect(Math.round(X), Math.round(Y), 1, 1); } else gem(X, Y, 1, PEARL);
  }
  if (front) for (let i = 0; i < 12; i++) { const k = (t * 0.35 + i * 0.381) % 1, X = x + Math.sin(i * 7.3) * 14 + Math.sin(t * 1.6 + i) * 2, Y = y + 2 - k * 36; ctx.globalAlpha = Math.min(1, k * 6) * (1 - k); i % 3 ? (ctx.fillStyle = tone(i / 12 + t * 0.12), ctx.fillRect(Math.round(X), Math.round(Y), 1, 2)) : gem(X, Y, 1, PEARL); }
  ctx.globalAlpha = 1;
}

// 사냥터에 열린 시공의 틈. 열릴 때 주인공 가까운 빈자리에 생기고, 닫힐 때까지 그 자리에 있다
let rift = null;
function riftAt() {
  const S = riftSeen(), w = G.world, h = G.hero; if (!S) return rift = null;
  if (rift?.w !== w || rift.no !== S.no) { let b = 1e9; rift = { w, no: S.no, col: S.D.col, x: h.x, y: h.y }; for (const c of w.free) { const x = c % w.n + 0.5, y = (c / w.n | 0) + 0.5, d = Math.hypot(x - h.x - 1, y - h.y + 3); if (d < b) { b = d; rift.x = x; rift.y = y; } } }
  return rift;
}
export function hitRift(px, py) { if (!rift) return false; const [x, y] = P(rift.x, rift.y); return Math.abs(px / SC - x) < 14 && py / SC > y - 44 && py / SC < y + 8; }   // 화면의 이 점(CSS 픽셀)이 틈 위인지

// 캐릭터의 공격 동작: 때리기 직전(WIND초)에는 다음 동작으로 무기를 당기고, 때린 순간부터 휘두른다. 걷기 시작하면 일찍 거둔다. 공격 중이 아니면 null
const WIND = 0.14;
function motion(h) {
  const L = h.long || 0.25, e = L - h.swing, wait = h.wait || 0, pose = h.pose || '';
  if (h.swing > 0 && pose === 'whirl') return { move: 2, pose: 'spin', p: 0.65, turn: Math.floor(e / 0.07) % 4 };   // 무기나 발을 뻗은 채 네 방향을 차례로 보며 계속 돈다. 걸어도 이어진다
  if (h.swing > 0 && !(h.moving && e > wait + 0.18)) {
    if (pose === 'flurry') return { move: ((h.move || 0) + Math.floor(e / 0.17)) % 3, p: 0.4 + 0.59 * (e / 0.17 % 1) };   // 세 동작을 빠르게 잇는다
    return { move: h.move || 0, pose, p: e < wait ? 0.4 * e / wait : held(h, Math.min(0.99, 0.4 + 0.59 * (e - wait) / (L - wait)), h.swing) };
  }
  const w = Math.min(WIND, (h.gap || 1) * 0.3); return h.ready && h.acd < w ? { move: ((h.move ?? -1) + 1) % 3, p: 0.4 * (1 - Math.max(0.01, h.acd) / w) } : null;
}
export function render() {
  const w = G.world, h = G.hero, fresh = seen !== w; if (!w) return;
  const [hx, hy] = iso(h.x, h.y), sh = G.shake * 4;
  camX = hx + (Math.random() - 0.5) * sh; camY = hy + (Math.random() - 0.5) * sh;
  ctx.setTransform(F, 0, 0, F, 0, 0); ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = w.region.sky; ctx.fillRect(0, 0, W, H); if (w.region.clouds) drawClouds(ctx, w.region, W, H, camX, camY, G.time);
  ctx.drawImage(w.img, Math.round(W / 2 - camX - w.n * TW / 2), Math.round(H * 0.5 - camY), w.n * TW, w.n * TH + CLIFF / Q);
  const dark = dim(); if (dark > 0) { ctx.globalAlpha = dark; ctx.fillStyle = '#08060f'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }   // 큰 스킬과 보스의 마지막 순간: 땅만 어두워지고 바닥 예고와 이펙트는 그대로 밝다

  let turn = fxFrame(G.time); if (seen !== w) { seen = w; turn = 0; }   // 찍지 않는 판은 지난번 그림을 화면이 움직인 만큼 밀어 쓴다
  const lowOn = turn < 2, highOn = turn === 0 || turn === 2, UNIT = TW / 2 * 1.42, fxAt = (f, part) => { const o = f.follow || f, [x, y] = P(o.x, o.y), dn = part === 'dn'; drawFx((dn ? lowOn : highOn) ? dn ? low : high : null, f, part, x, y, UNIT); };
  if (fresh) each(() => { for (const s of used().sort((a, b) => isBuff(b) - isBuff(a))) { const f = atRank(s, rankOf(s.id) || 1); warmFx(s.name, (f.r * (s.link ? 1 + stat('cWide') : 1) || { summon: 1.8, buff: 1.5, shield: 1.4, heal: s.rune ? 1.4 : 1 }[f.type] || 1) * UNIT, f.n || 1, formOf()); if (s.rune) { warmFx(bondLook(), BOND_R * UNIT, 1); if (f.more) warmFx(s.name, f.r * UNIT, f.n + f.more); } } for (const [name, r, of] of fairyLooks()) warmFx(name, r * UNIT, of); });   // 무거운 스킬 그림은 쓰기 전에 미리 그려 둔다. 버프는 들어가자마자 쓰니 먼저. 레이드에서는 네 명의 것 모두
  if (G.party) sides([G.fx, G.shots, G.traps], G.lead, G.zones.length > 0, G.time);   // 동료의 스킬은 비치게
  for (const f of G.fx) if (f.t === 'fx') fxAt(f, 'dn');   // 바닥 효과
  if (lowOn) for (const p of G.traps) { const [x, y] = P(p.x, p.y); drawTrap(low, p, x, y, G.time); }
  if (lowOn) for (const z of G.zones) { const [x, y] = P(z.x, z.y); drawZone(low, x, y, z.r * UNIT, Math.min(1, z.t / z.d), z.share ? '#7ce08a' : z.col, z.share, z); }   // 보스 기술 예고: 원 안쪽이 다 차면 터진다
  if (lowOn) { low.flush(ctx); lowX = camX; lowY = camY; } else low.again(ctx, lowX - camX, lowY - camY);
  const list = [];
  for (const s of G.run?.shards || []) list.push({ d: s.x + s.y, f: () => { const [x, y] = P(s.x, s.y); shadow(x, y, 7); drawShard(ctx, x, y, G.time); } });   // 봉인된 신전의 봉인 조각
  if (G.run?.props) for (const o of G.run.props()) { const [x, y] = P(o.x, o.y); if (x > -60 && x < W + 60 && y > -30 && y < H + 70) list.push({ d: o.x + o.y + (o.back || 0), f: () => { if (o.art !== undefined) draw(ctx, o.sheet || 'map:deeps', { frame: o.art }, x, y - (o.z || 0)); drawProp(ctx, o, x, y, G.time); } }); }   // 원정 던전의 문, 등불, 발판
  for (const C of team()) for (const p of C.pets) list.push({ d: p.x + p.y, f: () => { const [x, y] = P(p.x, p.y); shadow(x, y, 10); draw(ctx, 'pet:' + (p.pet || 'skeleton'), { back: p.back, action: p.swing > 0 ? 'attack' : p.moving ? 'walk' : 'idle', frame: Math.floor(G.time * 8) % 2, t: G.time, move: p.move || 0, p: 0.99 - p.swing / (p.long || 0.18) }, x, y - (p.fly || 0), p.flip); } });
  for (const o of w.objs) { const [x, y] = P(o.x, o.y); if (x < -24 || x > W + 24 || y < -10 || y > H + 50) continue; const s = w[o.k], art = hasArt(o.art || w.art); if (!art && !s) continue;
    list.push({ d: o.x + o.y, f: () => {
      if (!art) { ctx.drawImage(s.img, Math.round(x - s.ax), Math.round(y - s.ay)); return; }
      if (dark > 0) ctx.globalAlpha = 1 - dark * 0.7;
      if (o.k === 'tree' && o.x + o.y > h.x + h.y && Math.abs(x - W / 2) < 18 && y - H / 2 < 44) ctx.globalAlpha = 0.45;   // 나무가 내 캐릭터를 가리면 비쳐 보이게
      draw(ctx, o.art || w.art, { frame: o.v }, x, y); ctx.globalAlpha = 1;
    } }); }
  const rf = riftAt(); if (rf) { const [x, y] = P(rf.x, rf.y); if (x > -30 && x < W + 30 && y > -10 && y < H + 60) list.push({ d: rf.x + rf.y, f: () => drawRift(ctx, x, y, G.time, rf.col) }); }
  for (const m of G.mons) {
    const J = joltOf(m); let [x, y] = P(m.x, m.y); if (x < -30 || x > W + 30 || y < -10 || y > H + 80) continue; x += J.x; y += J.y;
    list.push({ d: m.x + m.y + (m.cage ? 0.9 : 0), f: () => {
      const sc = m.size, fr = Math.floor(G.time * (m.fly ? 8 : 3) + m.ph) % 2;
      shadow(x, y, 10 * sc);
      if (sc > 2 && m.x + m.y > h.x + h.y && Math.hypot(m.x - h.x, m.y - h.y) < 2.2) ctx.globalAlpha = 0.7;   // 큰 보스가 내 캐릭터를 가리면 비쳐 보이게
      const key = 'mon:' + m.art + (m.def2 ? ':boss' : m.boss ? ':mini' : ''), hi = topOf(key), fly = hi === null ? m.fly * sc : m.fly * 0.5, hitT = m.cdm - m.acd;   // 때린 직후와 기술 준비 중에는 공격 동작
      const st = { lap: m.lap, back: m.back, action: m.root > 0 || (hitT < 0.4 && m.acd > 0) ? 'attack' : 'walk', frame: fr, flash: m.flash > 0, t: m.stun > 0 ? 0 : (J.still || G.time) + m.ph, p: m.root > 0 ? 0.1 : hitT / 0.4 };
      if (m.boss && hi !== null) bossBack(ctx, m.boss, key, st, x, y - fly, m.flip, hi, G.time + m.ph);   // 보스와 지역 보스는 빛나는 테두리와 기운으로 구별한다
      if (m.cage) { ctx.globalAlpha = m.flash > 0 ? 0.5 : 0.78; draw(ctx, 'map:deeps', { frame: 7 }, x, y + 3); ctx.globalAlpha = 1; } else draw(ctx, key, st, x, y - fly, m.flip, sc, m.hue && hi !== null ? m.hue : m.tint); ctx.globalAlpha = 1;
      const top = y - (hi ?? (m.art === 'goblin' ? 21 : 12) * sc) - fly - 4, bw = 14 * sc;
      if (m !== G.boss) {   // 보스의 체력은 위쪽 이름판에만
        ctx.fillStyle = '#000'; ctx.fillRect(Math.round(x - bw / 2), Math.round(top), bw, 2);
        ctx.fillStyle = m.boss ? '#f0c24b' : '#e0524a'; ctx.fillRect(Math.round(x - bw / 2), Math.round(top), Math.max(0, Math.round(bw * m.hp / m.max)), 2);
      }
      if (m.boss) bossCrest(ctx, m.boss, x, Math.round(hi === null ? top : y - fly - headOf(key)), G.time);
      ailments(ctx, m, x, y - fly, 14 * sc, G.time); marks(ctx, m, x, top, bw, G.time); if (m.mark > 0) sign(ctx, m.boss ? x + 18 : x, top - 7, '#d08aff', 3); if (m.elT > 0) sign(ctx, x - bw / 2 - 4, top - 1, EL_COL[m.el], 2);
    } });
  }
  for (const f of G.fx) if (f.t === 'gone' && f.w === w) list.push({ d: f.x + f.y, f: () => {   // 쓰러진 몬스터: 맞은 쪽으로 날아가며 흐려진다
    const m = f.m, k = Math.min(1, f.a / f.d), e = 1 - (1 - k) ** 2, j = f.j, r = j ? 5 + j.k * 1.6 : 0, [x0, y0] = P(f.x, f.y), x = x0 + (j ? j.x * r * e : 0), y = y0 + (j ? j.y * r * e : 0), key = 'mon:' + m.art + (m.def2 ? ':boss' : m.boss ? ':mini' : ''), hi = topOf(key), fly = (hi === null ? m.fly * m.size : m.fly * 0.5) + (j ? Math.sin(k * 3.14) * 3 : 0);
    ctx.globalAlpha = k < 0.35 ? 1 : 1 - (k - 0.35) / 0.65; draw(ctx, key, { lap: m.lap, back: m.back, action: 'walk', frame: 0, flash: k < 0.5, t: m.ph }, x, y - fly, m.flip, m.size, m.hue && hi !== null ? m.hue : m.tint); ctx.globalAlpha = 1;
  } });
  for (const C of team()) { const h = C.hero; if (h.dead) continue; list.push({ d: h.x + h.y + 0.01, f: () => {
    const [x, y] = P(h.x, h.y), A = motion(h), lunge = A && A.p >= 0.4 ? (h.flip ? -2 : 2) : 0;
    { const W = wingOf(C); if (W) { ctx.globalAlpha = 0.55; shadow(x, y, 18 + wingStep(C.wing.eq) * 3); ctx.globalAlpha = 1; } }   // 펼친 날개의 옅은 그림자
    shadow(x, y, 10);
    if (G.party) { ctx.strokeStyle = C === G ? '#ffd36a' : '#ffffff55'; ctx.lineWidth = 1; ellipse(x, y, 9, 4.5); ctx.stroke(); }   // 지금 조작하는 캐릭터는 금빛 고리
    const top = Math.max(0, ...Object.values(C.eq).map(e => e ? e.g : 0)), div = top >= DIVINE, myth = top === MYTHIC;
    if (div) { divGround(x, y, G.time); divOrbs(x, y, G.time, false); } else if (myth) { mythGround(x, y, G.time); mythOrbs(x, y, G.time, false); }
    if (h.buffs.length || Object.values(C.scr || {}).some(t => t > 0)) auraBuff(ctx, x, y, G.time, '#ffd060');
    if (h.shield > 0 || h.soak > 0 && h.mp >= 1) auraShield(ctx, x, y, G.time, '#8ab8ff', 'dn');
    if (h.ward > 0) auraShield(ctx, x, y, -G.time, POWERS.ward.col, 'dn');
    if (h.rockT > 0) auraRock(ctx, x, y, G.time, h.rockT, 'dn');
    ctx.globalAlpha = h.stealth > 0 ? 0.4 : 1;
    const W = wingOf(C), back = A?.turn >= 0 ? A.turn > 1 : h.back, flip = A?.turn >= 0 ? A.turn === 1 || A.turn === 2 : h.flip;   // 날개: 앞을 보면 몸 뒤에, 돌아서면 몸 앞에
    const wing = (front) => { if (W && front === !!back) draw(ctx, W, { back, action: 'idle', t: h.moving ? G.time * 1.8 : G.time }, x + lunge, y, flip); };
    wing(false);
    draw(ctx, lookKey(C), { bare: !!W, arm: lookOf(C), back, action: A ? 'attack' : h.moving ? 'walk' : 'idle', frame: Math.floor(G.time * 8) % 2, t: G.time, move: A ? A.move : 0, pose: A?.pose, p: A?.p }, x + lunge, y, flip); wing(true); ctx.globalAlpha = 1;
    if (W && wingStep(C.wing.eq) > 1) wingMotes(x, y, C.wing.on, wingStep(C.wing.eq) + 1);
    if (h.ven > 0 || h.chill > 0) ailments(ctx, { dots: h.ven > 0 ? [{ name: '독' }] : [], slow: h.chill, ph: 0 }, x, y, 14, G.time);
    if (h.shield > 0 || h.soak > 0 && h.mp >= 1) auraShield(ctx, x, y, G.time, '#8ab8ff', 'up');
    if (h.ward > 0) auraShield(ctx, x, y, -G.time, POWERS.ward.col, 'up');
    if (h.rockT > 0) auraRock(ctx, x, y, G.time, h.rockT, 'up');
    if (div) divOrbs(x, y, G.time, true); else if (myth) mythOrbs(x, y, G.time, true);
    if (G.party) { ctx.fillStyle = '#000'; ctx.fillRect(Math.round(x - 7), Math.round(y - 32), 14, 2); ctx.fillStyle = '#7ccf5a'; ctx.fillRect(Math.round(x - 7), Math.round(y - 32), Math.max(0, Math.round(14 * h.hp / (h.max || 1))), 2); }
    } });
    const pal = h.pal; if (pal && C.fairy.own[pal.id]) {   // 페어리: 등급이 높을수록 둘레에 빛 조각이 많다
      const p = pal, g = C.fairy.own[p.id][0], key = `fairy:${p.id}:${g}`;
      if (hasArt(key)) list.push({ d: p.x + p.y, f: () => {
        const [x, y] = P(p.x, p.y), z = y - 13 + Math.sin(G.time * 2.6) * 1.8; shadow(x, y, 6);
        for (let i = 0; i < 2 + g * 2; i++) { const k = (G.time * 0.6 + i * 0.37) % 1; ctx.globalAlpha = 0.9 * (1 - k); ctx.fillStyle = i % 3 ? ELEMENTS[p.id].col : g > 1 ? GRADES[g].col : '#fff'; ctx.fillRect(Math.round((x + Math.sin(i * 5.3 + G.time) * (6 + g)) * 2) / 2, Math.round((z + 2 - k * 6 + (i % 4) * 2.5 - 8) * 2) / 2, i % 2 ? 0.5 : 1, i % 2 ? 0.5 : 1); }
        ctx.globalAlpha = 1; draw(ctx, key, { back: p.back, action: p.swing > 0 ? 'attack' : 'walk', t: G.time, move: p.move || 0, p: 0.99 - p.swing / (p.long || 0.4) }, x, z, p.flip);
      } });
    }
  }
  for (const f of G.fx) if (f.t === 'fx' && midOf(f)) list.push({ d: Math.min(f.x + f.y - midOf(f), h.x + h.y - 0.02), f: () => drawMid(ctx, f, ...P(f.x, f.y), UNIT) });   // 큰 파도처럼 서 있는 효과. 내 캐릭터는 가리지 않는다
  list.sort((a, b) => a.d - b.d).forEach(o => o.f());

  for (const f of G.fx) if (f.t === 'fx') fxAt(f, 'up');
  if (highOn) for (const s of G.shots) { const [x, y] = P(s.x, s.y, 11), [x2, y2] = P(s.t.x, s.t.y, 9); drawShot(high, s, x, y, x2, y2, G.time); }
  if (highOn) for (const z of G.zones) if (z.fall && !z.live) { const [x, y] = P(z.x, z.y, (1 - z.t / z.d) * 130); drawFall(high, x, y, z.col, z.src.def2?.fire, G.time); }
  if (highOn) for (const f of G.fx) if (f.t === 'line') { const [x, y] = P(f.x, f.y, 11), [x2, y2] = P(f.x2, f.y2, 9); drawLink(high, f, x, y, x2, y2); }
  if (highOn) { high.flush(ctx); highX = camX; highY = camY; } else high.again(ctx, highX - camX, highY - camY);
  if (inked) tx.clearRect(0, 0, tv.width, tv.height); inked = false; tx.textAlign = 'center'; tx.lineJoin = 'round';
  { const T = !h.dead && titleOf(G); if (T) { inked = true; const [x, y] = P(h.x, h.y), q = SC * DPR; tx.globalAlpha = h.stealth > 0 ? 0.5 : 1; drawPlate(tx, T.name, T.g, x * q, (y - (G.party ? 34 : 29)) * q, DPR, G.time); tx.globalAlpha = 1; } }   // 칭호. 함께 싸울 때는 조작하는 캐릭터만 보여 위험 표시를 가리지 않는다
  for (const f of G.fx) {
    const k = f.a / f.d;
    if (f.t === 'beam') {   // 드롭 빛기둥. 등급 색으로, Mythic은 더 굵고 오래 가고 Divine은 무지갯빛이 흐른다
      const div = f.g >= DIVINE, myth = f.g >= MYTHIC, [x, y] = P(h.x, h.y), o = Math.min(1, k * 8) * (k > 0.7 ? (1 - k) / 0.3 : 1), w0 = (div ? 17 : myth ? 13 : 5) + Math.sin(f.a * 18) * 1.5;
      for (const [w1, al, col] of [[w0 * 2, 0.22, div ? tone(f.a * 0.3) : f.col], [w0, 0.45, div ? tone(f.a * 0.3 + 0.35) : myth ? MC[1] : f.col], [w0 * 0.35, 0.95, '#fff']]) { ctx.globalAlpha = al * o; ctx.fillStyle = col; ctx.fillRect(Math.round(x - w1 / 2), 0, Math.max(1, Math.round(w1)), Math.max(0, Math.round(y))); }
      if (div) for (let i = 0; i < 10; i++) { const X = x + (i - 4.5) * 3.4; ctx.globalAlpha = o * 0.5; ctx.fillStyle = tone(i / 10 + f.a * 0.3); ctx.fillRect(Math.round(X), 0, 1, Math.max(0, Math.round(y))); }   // 무지개 빛줄기
      if (myth) for (let i = 0; i < (div ? 28 : 16); i++) { const a = i * (div ? 0.2244 : 0.393) + f.a, r = (f.a * 40 + i * 9) % (div ? 90 : 60); ctx.globalAlpha = o * (1 - r / (div ? 90 : 60)); ctx.fillStyle = div ? (i % 4 ? tone(i / 28 + f.a * 0.2) : PEARL) : MC[i % 4]; ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r / 2), 2, 2); }
      ctx.globalAlpha = 1;
    }
    if (f.t === 'mythHit') {   // Mythic 무기 타격: 교차하는 빛줄기와 흩어지는 조각. Divine은 세 줄기와 무지개 조각
      const div = f.g >= DIVINE, [x, y] = P(f.x, f.y, f.z); ctx.globalAlpha = (1 - k) * (f.mate ? MATE : 1);
      for (let i = 0; i < (div ? 3 : 2); i++) { const a = f.rot + i * (div ? 1.047 : 1.4), l = 7 + k * 11, dx = Math.cos(a) * l, dy = Math.sin(a) * l * 0.7; ctx.strokeStyle = div ? tone(f.rot + i / 3) : MC[i]; ctx.lineWidth = 3 * (1 - k) + 0.5; ctx.beginPath(); ctx.moveTo(x - dx, y - dy); ctx.lineTo(x + dx, y + dy); ctx.stroke(); }
      for (let i = 0; i < (div ? 10 : 6); i++) { const a = f.rot + i * (div ? 0.6283 : 1.047), r = 4 + k * (div ? 20 : 16); ctx.fillStyle = div ? (i % 3 ? tone(i / 10) : PEARL) : MC[i % 4]; ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 0.7), 2, 2); }
      ctx.globalAlpha = 1;
    }
    if (f.t === 'gold') { inked = true; const [x, y] = P(f.x, f.y), q = SC * DPR; drawGold(tx, f, x * q, y * q, q, DPR); }
    if (f.t === 'txt') {
      inked = true; const [x, y] = P(f.x, f.y, f.z + k * 14), px = (f.soft && dark > 0.1 || f.mate ? 9 : f.big === 2 ? 20 : f.big === -1 ? 10 : f.big ? 15 : 12) * DPR, q = SC * DPR;   // soft: 큰 스킬이 나오는 동안 작게 물러나는 숫자
      tx.font = `${px}px Galmuri11, monospace`; tx.globalAlpha = (k > 0.7 ? (1 - k) / 0.3 : 1) * (f.mate ? 0.5 : 1);
      tx.lineWidth = 3 * DPR; tx.strokeStyle = '#14111c'; tx.strokeText(f.s, x * q, y * q); tx.fillStyle = f.col; tx.fillText(f.s, x * q, y * q); tx.globalAlpha = 1;
    }
  }
  if (h.dead) { ctx.fillStyle = '#000a'; ctx.fillRect(0, 0, W, H); }
  veil.on?.({ cv, W, H, F, SC, camX, camY, dark });
}
