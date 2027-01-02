// 스킬과 타격 효과 그림. 캐릭터와 같은 크기의 도트로, 색 단계(ramp)를 써서 그린다.
// 게임은 { t: 'fx', look: 스킬 이름, x, y, ... }만 남기고, 모양은 js/fine/의 look에서 정한다. 목록에 없는 이름은 기본 폭발로 보인다.
//   효과가 받는 값 e: x,y(발밑 화면 좌표) k(진행 0~1) a(흐른 시간) rx(범위의 가로 반지름) c(색 단계) n(몇 번째 타격) form(정령이 자란 단계 0~2) s(방향 1/-1) q(난수 씨앗)
import { ZONES, PROPS } from './fxdeep.js';
import { ramp } from './ramp.js';
import { AILS, ELEMENTS } from './data.js';
import { DIVE } from './fine/kit.js';
import fine from './fx-fine.js';
import { dots } from './dots.js';
import { Q } from './ground.js';
import { fault } from './guard.js';
import { onLost } from './lost.js';
let g = null;
// 그림 하나가 잘못돼도 그것만 빠지고 화면은 이어진다. 한 번 실패한 것은 다시 그리지 않는다(반쯤 그려진 것이 깜박이지 않게)
const broken = new Set();
function safely(key, draw) { if (broken.has(key)) return; try { draw(); } catch (e) { broken.add(key); fault('효과 ' + key, e); } }
const TAU = Math.PI * 2, memo = {}, INK = '#160f1e';
export const tone = (col) => memo[col] ||= ramp(col).map(v => `rgb(${v.join()})`);
const H = (v) => Math.round(v * 2) / 2, rnd = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const al = (v) => { g.globalAlpha = Math.max(0, Math.min(1, v)); }, ease = (k) => 1 - (1 - k) ** 3;

/* ----- 붓 (도트 한 칸 = 0.5) ----- */
const dot = (x, y, c, s = 1) => { g.fillStyle = c; g.fillRect(H(x), H(y), s / 2, s / 2); };
function disc(x, y, r, c, ry = r) { g.fillStyle = c; x = H(x); y = H(y); for (let j = -Math.round(ry * 2); j <= ry * 2; j++) { const w = H(r * Math.sqrt(Math.max(0, 1 - (j / 2 / (ry + 0.25)) ** 2))); if (w > 0) g.fillRect(x - w, y + j / 2, w * 2, 0.5); } }
// 띠. 0~TAU 사이의 각도, w는 두께. gap을 주면 끊어진 띠
function hoop(x, y, rx, ry, w, c, a0 = 0, a1 = TAU, gap = 0) {
  g.fillStyle = c; const n = Math.ceil(Math.max(rx, ry) * 2 * (a1 - a0) * 1.1), d = (a1 - a0) / n, C = Math.cos(d), S = Math.sin(d); let u = Math.cos(a0), v = Math.sin(a0), at = NaN, off = false, px = NaN, py = NaN;   // (u, v)를 한 점마다 d만큼 돌린다. 점마다 sin, cos을 부르면 느리다
  for (let i = 0; i <= n; i++) {
    if (gap) { const k = Math.floor((a0 + d * i) * 5); if (k !== at) { at = k; off = rnd(k + gap) < 0.35; } }
    if (!off) { const X = H(x + u * rx), Y = H(y + v * ry); if (X !== px || Y !== py) g.fillRect(px = X, py = Y, w, w); }   // 같은 자리를 두 번 찍지 않는다
    const t = u * C - v * S; v = u * S + v * C; u = t;
  }
}
function line(x, y, x2, y2, c, w = 0.5) { g.fillStyle = c; const n = Math.ceil(Math.max(Math.abs(x2 - x), Math.abs(y2 - y)) * 2) || 1; for (let i = 0; i <= n; i++) g.fillRect(H(x + (x2 - x) * i / n - w / 2), H(y + (y2 - y) * i / n - w / 2), w, w); }
// 솟은 조각(얼음, 바위). h 높이, lean 기울기
function shard(x, y, h, w, lean, c) { if (h < 1) return; for (let j = 0; j <= h * 2; j++) { const t = j / 2 / h, r = H(w * (1 - t) ** 0.8), X = H(x + lean * t * h), Y = H(y - j / 2); g.fillStyle = INK; g.fillRect(X - r - 0.5, Y, r * 2 + 1, 0.5); if (r > 0) { g.fillStyle = c[4]; g.fillRect(X - r, Y, r, 0.5); g.fillStyle = c[2]; g.fillRect(X, Y, r, 0.5); g.fillStyle = c[5]; g.fillRect(X - H(r * 0.4), Y, 0.5, 0.5); } } dot(x + lean * h, y - h - 0.5, INK); }
const star = (x, y, r, c, w = '#fff') => { line(x - r, y, x + r, y, c); line(x, y - r, x, y + r, c); if (r > 2) { line(x - r / 2, y, x + r / 2, y, w); line(x, y - r / 2, x, y + r / 2, w); } dot(x - 0.5, y - 0.5, w, 2); };
// 불덩이·연기 한 점: 바깥은 어둡고 안은 밝다
const puff = (x, y, r, c, hot = 1) => { if (r < 0.5) return; disc(x, y, r, c[1]); disc(x, y + r * 0.08, r * 0.82, c[hot ? 3 : 2]); disc(x - r * 0.1, y + r * 0.2, r * 0.5, c[hot ? 4 : 3]); if (hot && r > 1.6) disc(x - r * 0.1, y + r * 0.28, r * 0.24, c[5]); };
const GOLD = tone('#ffd060'), FIRE = ['#4a1014', '#8f2016', '#d8441a', '#ff8a22', '#ffcc40', '#fff4b4'], ICE = tone('#8ad4ff'), WHITE = tone('#dfe8f6'), EARTH = tone('#9a7048'), BLOOD = tone('#d02a3a'), ZAP = tone('#ffe04a'), SHADE = tone('#7a48c0'), VENOM = tone('#8ad04a');


/* ----- 다른 파일에 있는 효과 -----
   직업의 스킬과 모두가 함께 쓰는 효과는 js/fx-fine.js가 js/fine/에서 모아 온다. 형식은 (붓) => ({ look, shot, link }).
   look은 LOOK과 같은 모양, shot은 날아가는 것 { 이름: ({ x, y, a 방향, c 색 단계, time }) => {} }(없으면 base),
   link는 두 곳을 잇는 것 { 이름: ({ x, y, x2, y2, k 진행, c, a 흐른 시간, q }) => {} }(없으면 연쇄번개). 도화지가 필요하면 부를 때마다 B.g로 읽는다 */
const BRUSH = { get g() { return g; }, TAU, INK, tone, H, rnd, al, ease, dot, disc, hoop, line, star, WHITE };
const { look: LOOK, shot: SHOTS, link: LINKS } = fine(BRUSH);

/* ----- 게임이 쓰는 함수 ----- */
export const fxTime = (look) => (LOOK[look] || LOOK.burst).d;
export const drawn = (look) => !!LOOK[look];   // 자기 모양이 있는지
export const stands3d = (look) => !!LOOK[look]?.mid;   // 사이에 서는 입체 그림이 있는지
export const fallOf = (look) => { const L = LOOK[look]; return L?.dive ? DIVE : L?.fall ? 0.3 : 0; };   // 맞기 전에 떨어지거나 모이는 시간(초). 위에서 내리꽂히는 것(dive)은 천천히 나타났다가 빨라지느라 더 길다
export const castOf = (look) => LOOK[look]?.cast || 0;   // 쓰는 순간 캐릭터 곁에 보이는 준비 동작의 시간(초). 없으면 0. once는 첫 타격의 그림 하나로 끝까지 잇는 것
export const warmFx = (look, rx, of, form) => { LOOK[look]?.warm?.(rx, of, form); };   // 무거운 그림을 미리 그려 두는 스킬이면 시킨다
export const stays = (look) => !!LOOK[look]?.stay;   // 캐릭터를 따라가지 않고 쓴 자리에 남는지
// 함께 싸울 때 내가 조작하지 않는 동료의 스킬(mate)은 비치게 그린다. 내 스킬, 보스의 몸과 예고가 묻히지 않게 한다. 누구의 것인지는 by에 적혀 있고, 조작하는 캐릭터를 바꾸면 바로 따라 바뀐다
// 동료의 것은 모두 따로 찍어 둔 그림을 옮기고, 새로 그리는 횟수(HZ)도 줄여 그리는 시간을 아낀다
const SEEN = 0.45, WARN = 0.28;   // 얼마나 진하게 그리는지. 뒤의 것은 보스의 바닥 예고가 나와 있는 동안(여럿이 겹쳐도 예고가 비쳐 보인다)
export let MATE = SEEN; let eased = 0;
const HZ = 12, LOWHZ = 8;   // 동료의 그림을 1초에 몇 번 새로 그리는지. 뒤의 것은 많이 겹치거나 "가벼운 효과"일 때
// 매 프레임 그리기 전에. 흩어진 뒤(lead가 없을 때)에는 마지막 모습 그대로 둔다. foe: 몬스터가 쏜 것(who는 맞을 캐릭터)
export function sides(lists, lead, warn, t) {
  const d = Math.max(0, Math.min(0.1, t - eased)), to = warn ? WARN : SEEN; eased = t; MATE += Math.max(-d, Math.min(d, to - MATE));
  for (const l of lists) for (const f of l) { const by = f.by || f.who; f.mate = !!by && by !== lead && !f.foe; }
}
// 바닥 그림은 넓어서, 효과마다 따로 찍어 두고 1초에 30번만 새로 그린다. 옮겨 붙이는 것은 매 프레임이라 자리는 부드럽게 따라간다
const FOOT = 180;   // 동료의 앞쪽 그림에서 발밑의 높이
const sheets = [], over = (f) => !f || f.a >= f.d;
function sheetFor(f, part, rx, tall) {
  let s = sheets.find(s => s.f === f && s.part === part); if (s) return s; const big = tall || rx > 78 || LOOK[f.look]?.wide, w = big ? 320 : 200, h = tall ? 240 : big ? 170 : 112;   // 아주 넓은 것만 큰 판에
  s = sheets.find(s => s.w === w && s.h === h && (over(s.f) || s.at < performance.now() - 500)); if (!s) { s = { d: dots(true), w, h }; s.d.resize(w, h, Q); sheets.push(s); }   // 끝났거나 한동안 그리지 않은 효과의 것을 다시 쓴다
  return Object.assign(s, { f, part, tick: -1 });
}
// 터지는 순간만 1초에 60번. 한 화면에 효과가 많이 겹치면(레이드, 무리 사냥) 새로 그리는 횟수를 줄여 부드러움을 지킨다
let load = 0, drawnNow = 0, frame = -1, light = false, turn = 0, turns = 0, gap = 0.02;
export const fxLight = (on) => { light = on; };   // 설정의 "가벼운 효과"
// 매 프레임 처음에 부른다. 이번에 찍을 판을 알려 준다: 0 둘 다, 1 바닥만, 2 앞쪽만, 3과 4 판은 쉬고 다음에 옮길 바닥 그림만 새로 그린다(효과의 절반씩)
// 화면이 1초에 60번보다 빠르고 효과가 많으면 두 판을 번갈아 찍고(판마다 1초에 60번), 레이드처럼 아주 많으면 네 프레임에 한 번씩 찍는다(1초에 30번). 쉬는 판은 지난 그림을 밀어 쓰니 캐릭터와 화면은 그대로 부드럽다
export function fxFrame(t) {
  const d = t - frame; frame = t; if (!d) return 0; gap += ((d > 0 && d < 0.1 ? d : 0.02) - gap) * 0.2; load += (drawnNow - load) * 0.3; drawnNow = 0;
  turns = gap < 0.012 ? load > 16 ? 4 : load > 10 ? 2 : 0 : load > 16 ? 2 : 0; return turn = turns ? turn % turns + 1 : 0;
}
const tickOf = (a, mate) => { if (mate) return 100 + Math.floor(a * (light || load > 16 ? LOWHZ : HZ)); const r = light ? 14 : load < 8 ? 30 : load < 14 ? 24 : load < 22 ? 18 : load < 32 ? 14 : 11; return a < 0.12 && load < 14 && !light ? Math.floor(a * 60) : 100 + Math.floor(a * (a > 0.7 ? r * 0.7 : r)); };
// part: 'dn' 바닥, 'up' 캐릭터 앞. ctx가 없으면 이번에는 찍지 않고 수만 센다
export function drawFx(ctx, f, part, x, y, unit) {
  const L = LOOK[f.look] || LOOK.burst, draw = f.cast ? L[part === 'up' ? 'ready' : 'base'] : f.drop ? L[part === 'up' ? 'drop' : 'mark'] : L[part]; if (!draw) return;
  // 많이 겹치면(또는 "가벼운 효과"면) 터진 뒤의 흔적만 빨리 흐르게 한다. 빠르기는 효과가 처음 보일 때 정해 도중에 바뀌지 않는다
  let t = f.a; if (!L.last && !f.cast && !f.drop && t > 0.3) { t = 0.3 + (t - 0.3) * (f.fast ||= light ? 2.2 : load > 16 ? 1.6 : load > 10 ? 1.3 : 1); if (t >= f.d) return; }
  drawnNow++; if (!ctx && !(turn > 2 && part === 'dn' && (f.q & 1) === (turn & 1))) return; const key = `${f.look} ${f.cast ? part === 'up' ? 'ready' : 'base' : f.drop ? part === 'up' ? 'drop' : 'mark' : part}`, e = { x, y, k: t / f.d, a: t, rx: (f.r || 1) * unit, c: tone(f.col || '#ffffff'), n: f.n || 0, of: f.of || 1, form: f.form || 0, d: f.d, s: f.s || 1, q: f.q || 0, z: f.z || 9 }; if (f.drop && L.dive && part === 'up') { const k = e.k; e.k = k ** 3; e.y -= 40 * (1 - Math.min(1, k * 6)) ** 2; }   // 하늘에서 들어와 머뭇거리다 점점 빨라진다
 
  e.m = f.memo ||= {}; e.tick = tickOf(t + e.q % 1 / (f.mate ? HZ : 30) + (part === 'up') / 120, f.mate);   // 여러 효과가 같은 프레임에 몰려 새로 그려지지 않게 저마다 어긋나게 한다
  if (part === 'dn' && L.hold && !f.cast && t > L.hold[0] && t < L.hold[1]) e.tick = 9e3;   // 바닥 그림이 멈춰 있는 동안
  if (part === 'dn' && (!ctx || ctx.paste)) {
    const s = sheetFor(f, f.drop ? 'mark' : f.cast ? 'base' : 'dn', e.rx); s.at = performance.now(); if (s.tick !== e.tick && (!ctx || turns < 4 || s.tick < 0)) { s.tick = e.tick; s.d.clear(); s.d.globalAlpha = 1; g = s.d; safely(key, () => draw({ ...e, x: s.w / 2, y: s.h / 2 })); }
    if (!ctx) return; ctx.fade = f.mate ? MATE : 1; ctx.paste(s.d, H(x) - s.w / 2, H(y) - s.h / 2);
  } else if (f.mate && ctx.paste) {   // 동료의 앞쪽 그림: 한 장으로 찍어 통째로 비치게 한다(점마다 비치게 찍으면 겹친 곳이 진해진다)
    const s = sheetFor(f, key, e.rx, true); s.at = performance.now(); if (s.tick !== e.tick) { s.tick = e.tick; s.d.clear(); s.d.globalAlpha = 1; g = s.d; safely(key, () => draw({ ...e, x: s.w / 2, y: FOOT + e.y - y })); }
    ctx.fade = MATE; ctx.paste(s.d, H(x) - s.w / 2, H(y) - FOOT);
  } else { g = ctx; safely(key, () => draw(e)); }
  ctx.globalAlpha = ctx.fade = 1;
}
// 미리 그려 둔 것을 아직 못 받았으면 그 자리에서 그리되 1초에 8장만 그린다(filmed). 버프와 회복(calm), 동료의 것은 그리지 않고 받을 때까지 바닥 그림만 보인다: 싸움이 시작될 때 네 명이 한꺼번에 써서 끊기지 않게
// 캐릭터 사이에 서는 큰 덩어리(mid). 뒤에 있는 것은 가리고 앞에 있는 것은 가리지 않는다. 효과마다 판을 따로 두고 1초에 30번만 새로 찍어 옮긴다(바닥, 앞쪽과 한 프레임에 몰리지 않게 어긋난다). 덩어리가 둘이면 하나는 e.tick, 하나는 e.tick2에 새로 만들어 한 프레임의 일을 반으로 나눈다
export const midOf = (f) => !f.cast && LOOK[f.look]?.mid && !(f.n && LOOK[f.look].once) && !(f.a >= f.d) ? LOOK[f.look].back || 1 : 0;   // 효과의 자리보다 얼마나 뒤에 서는지. 없으면 0
const stands = [], SW = 384, SH = 216, SX = 192, SY = 145;
export function drawMid(ctx, f, x, y, unit) {
  let s = stands.find(s => s.f === f); if (!s) { s = stands.find(s => over(s.f) || s.at < performance.now() - 500); if (!s) { s = { d: dots() }; s.d.resize(SW, SH, Q); stands.push(s); } s.f = f; s.tick = -1; }
  drawnNow++; s.at = performance.now(); const L = LOOK[f.look], at = f.a + (f.q || 0) % 1 / (f.mate ? HZ : 30), rx = (f.r || 1) * unit, wait = L.filmed && !L.filmed(rx, f.of || 1); if (wait && (L.calm || f.mate) && L.coming()) return; const tick = wait ? 1e3 + Math.floor(at * 8) : tickOf(at + 1 / 60, f.mate), tick2 = wait || f.mate ? tick : tickOf(at + 1 / 40), both = tick * 1e4 + tick2, X = H(x) - SX, Y = H(y) - SY; if (s.tick === both) { s.d.again(ctx, X, Y, f.mate ? MATE : 1); ctx.globalAlpha = 1; return; }
  const top = s.tick >= 0 && !f.drop && L.same?.(f.a); if (top && s.top === top) { s.tick = both; s.d.again(ctx, X, Y, f.mate ? MATE : 1); ctx.globalAlpha = 1; return; } s.top = top || null;   // 멈춰 있는 그림은 다시 찍지 않는다
  s.tick = both; g = s.d; g.globalAlpha = 1; safely(`${f.look} mid`, () => L.mid({ x: SX, y: SY, k: f.a / f.d, a: f.a, d: f.d, rx, c: tone(f.col || '#ffffff'), n: f.n || 0, of: f.of || 1, form: f.form || 0, s: f.s || 1, q: f.q || 0, drop: f.drop, m: f.memo ||= {}, tick, tick2 }));
  ctx.save(); ctx.translate(X, Y); s.d.flush(ctx, f.mate ? MATE : 1); ctx.restore();
}
// 날아가는 것. look이 없으면 직업의 기본 공격
export function drawShot(ctx, s, x, y, tx, ty, time) {
  g = ctx; g.fade = s.mate ? MATE : 1; const a = Math.atan2(ty - y, tx - x), c = tone(s.col);
  if (s.el) { const E = tone(ELEMENTS[s.el].col), C = Math.cos(a), S = Math.sin(a); for (let i = 6; i > 0; i--) { const w = Math.sin(time * 22 - i) * 1.6; al(0.75 - i * 0.1); disc(x - C * i * 3 - S * w, y - S * i * 3 + C * w, 3.4 - i * 0.42, E[i > 3 ? 2 : 3]); } al(0.55); disc(x, y, 4.6, E[3]); al(1); }   // 무기에 입힌 속성의 꼬리
  safely(`${s.look} shot`, () => (SHOTS[s.look] || SHOTS.base)({ x, y, a, c, time }));
  ctx.globalAlpha = ctx.fade = 1;
}
// 두 곳을 잇는 효과: 번개, 영혼, 돌진 자국
export function drawLink(ctx, f, x, y, x2, y2) {
  g = ctx; g.fade = f.mate ? MATE : 1; const k = f.a / f.d, c = tone(f.col);
  safely(`${f.look} link`, () => (LINKS[f.look] || LINKS['연쇄번개'])({ x, y, x2, y2, k, c, a: f.a, q: f.q || 0 }));
  ctx.globalAlpha = ctx.fade = 1;
}
export function drawTrap(ctx, p, x, y, time) {
  g = ctx; g.fade = p.mate ? MATE : 1; disc(x, y, 8, INK, 4); disc(x, y - 0.5, 7, '#6b7893', 3.4); disc(x, y - 0.5, 5.4, '#232840', 2.6); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; shard(x + Math.cos(a) * 6.4, y + Math.sin(a) * 3.1, 3, 0.9, -Math.cos(a) * 0.3, WHITE); }
  const on = p.arm <= 0 && time * 3 % 1 < 0.5; disc(x, y - 1.5, 2, INK); disc(x, y - 1.5, 1.5, on ? FIRE[5] : BLOOD[3]); g.fade = 1;
}
// 사냥터에 열린 시공의 틈: 세로로 찢어진 빛, 안쪽의 어둠과 별, 빨려 드는 조각
export function drawRift(ctx, x, y, time, col) {
  g = ctx; const c = tone(col), Y = y - 20, w = 6.5 + Math.sin(time * 2.2) * 0.8, H = 19;
  al(0.3); disc(x, y, 14, c[2], 6); al(0.8); hoop(x, y, 13, 5.5, 0.6, c[4], time * 0.8, time * 0.8 + 4.4, 7); hoop(x, y, 10, 4.2, 0.5, c[5], -time * 1.3, -time * 1.3 + 3, 5);
  for (const [k, a, q] of [[1.7, 0.18, c[3]], [1.35, 0.4, c[4]], [1.12, 1, c[5]], [0.86, 1, '#0a0618']]) {   // 바깥 빛부터 안쪽 어둠까지
    al(a); g.fillStyle = q; for (let j = -H * 2; j <= H * 2; j++) { const v = j / (H * 2), e = w * k * Math.pow(1 - Math.abs(v), 0.8) + (Math.abs(v) < 0.96 ? 0 : -1), s = Math.sin(v * 9 + 1) * 1.6 + Math.sin(v * 21 + time * 3) * 0.5; if (e > 0.2) g.fillRect(x + s - e, Y + j / 2, e * 2, 0.5); }
  }
  for (let i = 0; i < 9; i++) { const v = ((i * 0.37 + time * 0.12) % 1) * 1.4 - 0.7, e = w * 0.6 * (1 - Math.abs(v)); al(0.5 + 0.5 * Math.sin(time * 4 + i * 2)); g.fillStyle = i % 3 ? WHITE : c[4]; g.fillRect(Math.round((x + Math.sin(v * 9 + 1) * 1.6 + Math.sin(i * 5.1) * e) * 2) / 2, Math.round((Y + v * H) * 2) / 2, i % 4 ? 0.5 : 1, i % 4 ? 0.5 : 1); }
  for (let i = 0; i < 10; i++) { const k = 1 - (time * 0.45 + i * 0.31) % 1, a = i * 2.4 + k * 2.6, r = 5 + k * 17; al(1 - k); g.fillStyle = i % 2 ? c[5] : c[4]; g.fillRect(x + Math.cos(a) * r, Y + Math.sin(a) * r * 0.9, 1, i % 3 ? 1 : 1.5); }
  al(1);
}
// 바닥 경고 원: 안쪽이 다 차면 터진다
// 가운데가 빈 타원(r0~r1)과, 가운데에서 a 방향으로 뻗은 띠(길이 r, 너비의 절반 w). 둘 다 바닥에 누운 모양이라 세로가 절반이다
function band(x, y, r0, r1, c) { g.fillStyle = c; x = H(x); y = H(y); const half = (r, j) => H(r * Math.sqrt(Math.max(0, 1 - (j / r) ** 2))); for (let j = -Math.round(r1); j <= r1; j++) { const o = half(r1, j), i = Math.abs(j) < r0 ? half(r0, j) : 0; if (i) { g.fillRect(x - o, y + j / 2, o - i, 0.5); g.fillRect(x + i, y + j / 2, o - i, 0.5); } else if (o) g.fillRect(x - o, y + j / 2, o * 2, 0.5); } }
function strip(x, y, a, r, w, c, edge) {
  const C = Math.cos(a), S = Math.sin(a), L = [[0, -w], [r, -w], [r, w], [0, w]].map(([u, v]) => [x + u * C - v * S, y + (u * S + v * C) / 2]), lo = Math.min(...L.map(p => p[1])), hi = Math.max(...L.map(p => p[1])); g.fillStyle = c;
  for (let Y = H(lo); Y <= hi; Y += 0.5) { let p = 1e9, q = -1e9; L.forEach(([X, V], i) => { const [X2, V2] = L[(i + 1) % 4]; if ((V <= Y) === (V2 <= Y)) return; const t = X + (X2 - X) * (Y - V) / (V2 - V); p = Math.min(p, t); q = Math.max(q, t); }); if (q > p) g.fillRect(H(p), Y, Math.max(0.5, H(q - p)), 0.5); }
  if (edge) for (let i = 0; i < 3; i++) line(...L[i], ...L[i + 1], edge, 1);
}
const arc = (x, y, r, a, half, w, c) => { g.fillStyle = c; for (let b = a - half; b <= a + half; b += 0.7 / r) g.fillRect(H(x + Math.cos(b) * r - w / 2), H(y + Math.sin(b) * r / 2 - w / 4), w, H(w * 0.7) || 0.5); };   // 바닥에 누운 굵은 활 모양
function emblem(x, y, r, on, flat = 1) {   // 해(1)와 달(-1)의 표식. flat: 바닥에 누우면 0.5
  al(1); if (on > 0) { for (const [e, c] of [[1, INK], [0, GOLD[3]]]) { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; for (let q = r; q < r * 1.75 + e; q += 0.5) { const w = (1 - (q - r) / (r * 0.75 + e)) * r * 0.28 + e; disc(x + Math.cos(a) * q, y + Math.sin(a) * q * flat, w, c, w * flat); } } disc(x, y, r + e, c, (r + e) * flat); } disc(x, y, r * 0.8, GOLD[4], r * 0.8 * flat); disc(x - r * 0.2, y - r * 0.2 * flat, r * 0.45, GOLD[5], r * 0.45 * flat); return; }
  for (const [e, c] of [[1, INK], [0, '#a89aff'], [-r * 0.22, '#dcd6ff']]) { const R = r * 1.35 + e, S = r * 1.12 - e; g.fillStyle = c; for (let v = -R; v <= R; v += 0.5) for (let u = -R; u <= R; u += 0.5) if (Math.hypot(u, v) < R && Math.hypot(u - r * 0.62, v + r * 0.2) > S) g.fillRect(H(x + u), H(y + v * flat), 0.5, 0.5); }
}
function halfZone(x, y, rx, k, z) {   // 해의 땅과 달의 땅으로 나뉜 바닥. 가운데서부터 빛이 차오르고 다 차면 터진다
  const A = z.ang + Math.PI / 4, C = Math.cos(A), S = Math.sin(A), SUN = ['#8a5a10', '#f0b83a', '#fff0a8'], MOON = ['#2a2478', '#7a68e8', '#d4ccff'];
  const fill = (r, i, v) => { al(v); for (let j = -Math.round(r); j <= r; j++) { const w = Math.sqrt(Math.max(0, r * r - j * j)), cut = Math.abs(C) < 1e-3 ? (j * S > 0 ? -w : w)  : Math.max(-w, Math.min(w, -j * S / C)), right = Math.abs(C) < 1e-3 || C > 0; g.fillStyle = (right ? SUN : MOON)[i]; g.fillRect(H(x + cut), H(y + j / 2), H(w - cut), 0.5); g.fillStyle = (right ? MOON : SUN)[i]; g.fillRect(H(x - w), H(y + j / 2), H(w + cut), 0.5); } };
  fill(rx, 0, 0.42); fill(rx * k, 1, 0.4); al(0.95); hoop(x, y, rx, rx / 2, 1, '#fff2c8'); line(x - S * rx, y + C * rx / 2, x + S * rx, y - C * rx / 2, INK, 3); line(x - S * rx, y + C * rx / 2, x + S * rx, y - C * rx / 2, '#fff8e0', 1.5);
  for (const s of [1, -1]) emblem(x + C * rx * 0.55 * s, y + S * rx * 0.275 * s, 11, s, 0.5);
}
function sunZone(x, y, rx, k, z) {   // 타오르기 전의 해. 바위 뒤의 그늘만 안전하다
  const u = rx / z.r, G2 = tone('#3fd86a'); al(0.3); disc(x, y, rx, FIRE[3], rx / 2); al(0.38); disc(x, y, rx * k, FIRE[4], rx * k / 2); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + k * 2; al(0.5); line(x + Math.cos(a) * rx * 0.2, y + Math.sin(a) * rx * 0.1, x + Math.cos(a) * rx * (0.3 + 0.65 * k), y + Math.sin(a) * rx * (0.15 + 0.325 * k), FIRE[5], 1); } al(0.9); hoop(x, y, rx, rx / 2, 1, FIRE[4]);
  for (const q of z.rocks) { const dx = q.x - z.x, dy = q.y - z.y, a = Math.atan2(dy, dx) + Math.PI / 4, d = (Math.hypot(dx, dy) + 0.5) * u, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d / 2; al(0.72); strip(X, Y, a, 2.9 * u, 1.1 * u, '#1c2c40', G2[4]); al(0.35); strip(X, Y, a, 2.9 * u, 1.1 * u, G2[3]); }
}
const B = { al, disc, hoop, line, band, shard, tone, H, INK, FIRE, ICE, get g() { return g; } };   // fxdeep.js에 빌려주는 붓
export function drawZone(ctx, x, y, rx, k, col, safe, z = {}) {   // safe: 들어가야 하는 원. 붉은색 대신 초록색 / z.hole: 가운데만 안전한 고리, z.arms: 갈래
  g = ctx; const c = tone(col), R = tone(safe ? '#3fd86a' : '#ff4a30');
  if (ZONES[z.kind]) { ZONES[z.kind](B, x, y, rx, k, z); ctx.globalAlpha = 1; return; }
  if (z.kind === 'half') { halfZone(x, y, rx, k, z); ctx.globalAlpha = 1; return; } if (z.kind === 'sun') { sunZone(x, y, rx, k, z); ctx.globalAlpha = 1; return; }
  if (z.band) { const r = rx * z.hole / z.r; al(0.26); band(x, y, r, rx, R[3]); al(0.42); band(x, y, r, r + (rx - r) * k, c[3]); al(0.9); hoop(x, y, rx, rx / 2, 1, R[4]); hoop(x, y, r, r / 2, 1, R[4]); ctx.globalAlpha = 1; return; }   // 안과 밖이 모두 안전한 고리
  if (z.hole) {
    const r = rx * z.hole / z.r, G = tone('#3fd86a'); al(0.24); band(x, y, r, rx, R[3]); al(0.4); band(x, y, r, r + (rx - r) * k, c[3]); al(0.2); disc(x, y, r, G[4], r / 2); al(0.9); hoop(x, y, rx, rx / 2, 1, R[4]); hoop(x, y, r, r / 2, 1, G[5]);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, q = r * (1.55 - 0.3 * (k * 3 % 1)), p = (b, m) => [x + Math.cos(b) * m, y + Math.sin(b) * m / 2]; line(...p(a - 0.1, q + 4), ...p(a, q), G[5], 1); line(...p(a + 0.1, q + 4), ...p(a, q), G[5], 1); }   // 안쪽을 가리키는 화살표
    ctx.globalAlpha = 1; return;
  }
  if (z.arms) { const w = rx * z.w / z.r; for (let i = 0; i < z.arms; i++) { const a = z.ang + Math.PI / 4 + i / z.arms * TAU; al(0.28); strip(x, y, a, rx, w, R[3], R[4]); al(0.42); strip(x, y, a, rx * k, w, c[3]); } ctx.globalAlpha = 1; return; }   // 맵의 방향은 화면에서 45도 돌아가 있다
  al(0.24); disc(x, y, rx, R[3], rx / 2); al(0.42); disc(x, y, rx * k, c[3], rx * k / 2); al(0.9); hoop(x, y, rx, rx / 2, 1, R[4]); hoop(x, y, rx * 0.93, rx * 0.465, 0.5, R[3], 0, TAU, 5); if (k > 0.05) hoop(x, y, rx * k, rx * k / 2, 0.5, c[5]);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + k * 1.2; line(x + Math.cos(a) * rx * 0.93, y + Math.sin(a) * rx * 0.465, x + Math.cos(a) * rx * 0.8, y + Math.sin(a) * rx * 0.4, R[4], 1); } ctx.globalAlpha = 1;
}
// 하늘에서 떨어지는 보스의 기술. kind: 박쥐는 불덩이, 나머지는 고드름
export function drawFall(ctx, x, y, col, fire, time) { g = ctx; SHOTS[fire ? 'bossFire' : 'bossIce']({ x, y, c: tone(col), time }); ctx.globalAlpha = 1; }
// 몸에 붙어 있는 상태
// 움직이지 않는 부분은 한 번만 찍어 두고 옮긴다(레이드에서는 네 명 몫을 매 프레임 그려서)
const still = {};
onLost(() => { for (const k in still) delete still[k]; });
function stillAt(ctx, key, w, h, x, y, draw) { let c = still[key]; if (!c) { c = still[key] = document.createElement('canvas'); c.width = w * Q; c.height = h * Q; const o = c.getContext('2d'), d = dots(); d.resize(w, h, Q); g = d; draw(w / 2, h / 2); o.scale(Q, Q); d.flush(o); } ctx.globalAlpha = 1; ctx.drawImage(c, H(x) - w / 2, H(y) - h / 2, w, h); }
// 보호막: 둥근 유리의 테두리와 빛나는 모서리만 그려 몸이 그대로 보이게 하고, 둘레를 작은 방패 셋이 돈다. part로 몸의 뒤와 앞을 나눈다
function tube(x, y, rx, ry, w, c, a0 = 0, a1 = TAU) { hoop(x, y, rx, ry, w + 1, INK, a0, a1); hoop(x, y, rx, ry, w, c[3], a0, a1); hoop(x, y - w * 0.25, rx, ry, w * 0.45, c[5], a0, a1); }   // 도톰한 고리
export function auraShield(ctx, x, y, t, col, part) {
  g = ctx; const c = tone(col), back = part === 'dn'; y -= 12;
  if (back) stillAt(ctx, 'shieldB' + col, 40, 44, x, y, (x, y) => { al(0.1); disc(x, y, 15.5, c[4], 17.5); al(0.5); hoop(x, y - 7, 14, 5, 0.5, c[3]); hoop(x, y + 2, 15.4, 5.6, 0.5, c[3], Math.PI, TAU); al(0.85); tube(x, y + 12, 15, 6.5, 1.2, c); });
  else stillAt(ctx, 'shieldF' + col, 40, 44, x, y, (x, y) => { al(0.55); hoop(x, y, 15.5, 17.5, 1, c[3]); al(0.9); hoop(x, y, 15.5, 17.5, 0.5, c[5]); hoop(x, y, 14, 16, 1.5, c[5], 3.4, 4.3); hoop(x, y, 14, 16, 1, c[5], 4.45, 4.6); hoop(x, y, 14.2, 16.2, 1, c[3], 0.15, 1.1); });
  g = ctx; for (let i = 0; i < 3; i++) { const a = t * 1.6 + i / 3 * TAU, s = Math.sin(a), f = Math.cos(a); if (s < 0 !== back) continue; const X = H(x + f * 16.5), Y = H(y + 5 + s * 5), w = H(1.5 + 1.5 * Math.abs(s));   // 옆을 보면 좁아진다
    al(1); for (let j = 0; j < 14; j++) { const v = j / 14, r = H(w * (v < 0.55 ? 1 : 1 - ((v - 0.55) / 0.45) ** 1.6)); g.fillStyle = INK; g.fillRect(X - r - 0.5, Y - 3.5 + j / 2, r * 2 + 1, 0.5); if (r > 0 && j && j < 13) { g.fillStyle = j < 2 ? GOLD[5] : c[back ? 2 : 4]; g.fillRect(X - r, Y - 3.5 + j / 2, r, 0.5); g.fillStyle = j < 2 ? GOLD[3] : c[back ? 1 : 2]; g.fillRect(X, Y - 3.5 + j / 2, r, 0.5); } } g.fillStyle = GOLD[back ? 3 : 5]; g.fillRect(X - 0.5, Y - 2.5, 0.5, 4); } al(1);
}
// 원정 던전의 문(사슬 창살), 등불, 발판, 길잡이 화살표
export function drawProp(ctx, o, x, y, t) {
  g = ctx; if (PROPS[o.t]) { PROPS[o.t](B, o, x, y, t); al(1); return; }
  if (o.t === 'bar') { const c = tone(o.col), k = (t * 0.5 + o.i * 0.37) % 1; al(0.16 + 0.05 * Math.sin(t * 3 + o.i)); g.fillStyle = c[4]; g.fillRect(H(x) - 6, H(y) - 20, 12, 20); al(1 - k); g.fillStyle = c[5]; g.fillRect(H(x + Math.sin(o.i * 2.7) * 5), H(y - k * 24), 1, 2); }   // 문을 막는 빛. 창살은 map-deeps 그림
  if (o.t === 'lamp' && o.on) { al(0.1); disc(x, y, 30, GOLD[4], 15); al(0.14 + 0.03 * Math.sin(t * 9)); disc(x, y - 22, 13, GOLD[4]); al(0.2); disc(x, y - 22, 7, GOLD[5]); }
  if (o.t === 'pad') { const c = o.on ? tone('#5fe08a') : ICE; al(o.on ? 0.3 : 0.1); g.fillStyle = c[4]; g.fillRect(H(x) - 9, H(y) - 40, 18, 40); al(1); for (let i = 0; i < 6; i++) { const k = (t * 0.7 + i * 0.37) % 1, a = i * 1.05; g.fillStyle = c[5]; g.fillRect(H(x + Math.cos(a) * 11), H(y + Math.sin(a) * 5 - k * 26), 1, 2); } }
  if (o.t === 'star') { const c = tone('#9ab8ff'), Y = y - 12 + Math.sin(t * 4 + o.i) * 1.5; al(0.3); disc(x, y, 7, c[1], 3.5); al(0.16); disc(x, Y, 15, c[4]); al(0.3); disc(x, Y, 10, c[4]); stillAt(ctx, 'dstar', 24, 24, x, Y, (x, y) => { for (const [r, q] of [[9.6, INK], [8.6, c[3]], [7, c[4]], [4.4, c[5]], [2.4, '#ffffff']]) { g.fillStyle = q; al(1); for (let v = -r; v <= r; v += 0.5) for (let u = -r; u <= r; u += 0.5) { const a = Math.atan2(u, -v) / TAU * 5, e = Math.abs(a - Math.round(a)) * 2; if (Math.hypot(u, v) < r * (1 - e * 0.56)) g.fillRect(H(x + u), H(y + v), 0.5, 0.5); } } }); g = ctx; for (let i = 0; i < 4; i++) { const k = (t * 0.9 + i * 0.27) % 1, a = i * 2.4 + o.i; al(1 - k); star(x + Math.cos(a) * 12 * k, Y + Math.sin(a) * 9 * k, 1.5, c[5]); } }
  if (o.t === 'omen') { const Y = y - 39 + Math.sin(t * 5) * 1.2; al(0.22); disc(x, Y, 9, o.on > 0 ? GOLD[4] : '#9a8aff'); stillAt(ctx, 'omen' + o.on, 22, 22, x, Y, (x, y) => emblem(x, y, 5, o.on)); g = ctx; }
  if (o.t === 'front') { const a = o.a + Math.PI / 4, S = Math.sin(t * 4) * 1; for (const [r, w, q, v] of [[30, 5, INK, 0.5], [30, 3.5, GOLD[3], 0.95], [30, 1, GOLD[5], 1], [25 + S, 1, GOLD[4], 0.6]]) { al(v); arc(x, y, r, a, 1.35, w, q); } for (const s of [-1, 0, 1]) { const b = a + s * 0.7, X = x + Math.cos(b) * 30, Y = y + Math.sin(b) * 15; al(1); disc(X, Y, 3.4, INK, 2.6); disc(X, Y, 2.6, GOLD[4], 1.9); } }
  if (o.t === 'heart') { const k = 1 + Math.sin(t * 6) * 0.15; al(0.18); disc(x, y - 17, 10 * k, '#ff9a4a'); al(0.35); disc(x, y - 17, 5 * k, '#ffc86a'); }
  if (o.t === 'ring') { for (let i = 0; i < 3; i++) { const k = o.k - i * 0.14; if (k <= 0) continue; al(1 - k); hoop(x, y - 34, 12 + k * 46, 6 + k * 23, 1.5, GOLD[4]); } }
  if (o.t === 'seal') { const c = ICE, r = 26 + Math.sin(t * 4); al(0.14); disc(x, y - 18, r, c[4]); al(0.85); hoop(x, y - 18, r, r, 1, c[4]); hoop(x, y - 18, r - 2, r - 2, 0.5, c[5], t, t + 2); hoop(x, y - 18, r - 2, r - 2, 0.5, c[5], t + 3.1, t + 5.1); al(1); }
  if (o.t === 'way') { const a = o.a, d = 17 + Math.sin(t * 5) * 1.5, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d / 2, p = (b, r) => [X + Math.cos(a + b) * r, Y + Math.sin(a + b) * r / 2]; for (const [w, col] of [[3, INK], [1.5, GOLD[4]]]) for (const s of [-1, 1]) line(...p(0, 5), ...p(s * 2.3, 6), col, w); }
  al(1);
}
// 봉인된 신전 바닥의 봉인 조각: 떠서 도는 금빛 수정과 빛기둥
export function drawShard(ctx, x, y, t) {
  g = ctx; const z = y - 9 + Math.sin(t * 3 + x) * 1.5, w = 1.5 + 3 * Math.abs(Math.cos(t * 2)); al(0.16); g.fillStyle = GOLD[4]; g.fillRect(H(x) - 4, H(y) - 44, 8, 44); al(0.8); hoop(x, y, 9, 4.5, 0.5, GOLD[4], 0, TAU, 2); al(1);
  for (let j = -14; j <= 14; j++) { const r = H(w * (1 - Math.abs(j) / 15)); g.fillStyle = INK; g.fillRect(H(x) - r - 0.5, H(z + j / 2), r * 2 + 1, 0.5); if (r > 0) { g.fillStyle = GOLD[j < 0 ? 5 : 4]; g.fillRect(H(x) - r, H(z + j / 2), r, 0.5); g.fillStyle = GOLD[j < 0 ? 3 : 2]; g.fillRect(H(x), H(z + j / 2), r, 0.5); } }
}
export function auraRock(ctx, x, y, t, left, part) {   // 둘레를 도는 바위. part로 몸의 뒤와 앞을 나눈다
  g = ctx; if (left < 1.5 && t * 8 % 1 < 0.4) return; for (let i = 0; i < 6; i++) { const a = t * 1.8 + i / 6 * TAU, s = Math.sin(a); if ((s < 0) !== (part === 'dn')) continue; const X = x + Math.cos(a) * 14, Y = y - 8 + s * 5 + Math.sin(t * 3 + i * 2) * 1.5 - i % 2 * 6, r = 2.6 + i % 3 * 0.6; disc(X, Y, r + 0.5, INK); disc(X, Y, r, EARTH[1]); disc(X - 0.4, Y - 0.5, r * 0.8, EARTH[2]); g.fillStyle = EARTH[4]; for (let j = 0; j < 4; j++) g.fillRect(H(X - r * 0.7 + j * 0.3), H(Y - r * 0.75) + j / 2, H(r * 1.1 - j * 0.3), 0.5); g.fillStyle = EARTH[5]; g.fillRect(H(X - r * 0.6), H(Y - r * 0.75), H(r * 0.6), 0.5); }
}
// 버프: 발밑에 누운 도톰한 고리와 그 위를 도는 구슬 둘, 바닥에서 오르는 작은 빛. 몸보다 먼저 그려 가리지 않는다
export function auraBuff(ctx, x, y, t, col) {
  const c = tone(col); stillAt(ctx, 'buff' + col, 32, 20, x, y, (x, y) => { al(0.8); tube(x, y, 12.5, 6, 1, c); }); g = ctx;
  for (const q of [0, Math.PI]) { const a = t * 2 + q; for (let i = 5; i >= 0; i--) { const b = a - i * 0.16, X = x + Math.cos(b) * 12.5, Y = y + Math.sin(b) * 6 - 1, r = 2 - i * 0.28; al(1); if (i < 2) disc(X, Y, r + 0.5, INK); disc(X, Y, r, c[i ? 4 : 3]); if (!i) disc(X - 0.5, Y - 0.5, 1, c[5]); } }
  for (let i = 0; i < 5; i++) { const k = (t * 0.8 + i * 0.37) % 1, X = H(x + Math.cos(i * 2.4) * 11.5), Y = H(y - k * 22), h = H(3 * (1 - k)); al(1 - k); g.fillStyle = c[3]; g.fillRect(X, Y, 1, h); g.fillStyle = c[5]; g.fillRect(X, Y, 0.5, h); } al(1);
}
function held(a, x, y, w, t, ph) {   // 기절이 아니라 이름이 있는 멈춤
  if (a === 'freeze') { al(0.3); disc(x, y - w * 0.45, w * 0.55, ICE[3], w * 0.55); al(0.9); for (let i = 0; i < 6; i++) { const u = (i - 2.5) / 2.5; shard(x + u * w * 0.55, y + (1 - Math.abs(u)) * 2.5, w * (0.35 + (i * 0.37 + ph) % 0.4), 2, u * 0.25, ICE); } }
  else if (a === 'shock') { al(1); const s = Math.floor(t * 14); for (let i = 0; i < 3; i++) { let X = x + (rnd(s + i * 7) - 0.5) * w, Y = y - w * 0.95; for (let j = 1; j <= 4; j++) { const X2 = x + (rnd(s + i * 7 + j) - 0.5) * w * 1.1, Y2 = Y + w * 0.24; line(X, Y, X2, Y2, ZAP[3], 1); line(X, Y, X2, Y2, ZAP[5], 0.5); X = X2; Y = Y2; } } }
  else if (a === 'bind') { al(1); const c = PAL(a); for (let i = 0; i < 3; i++) { const Y = y - 2 - i * w * 0.28, r = w * (0.5 - i * 0.05); hoop(x, Y + 0.5, r, r * 0.3, 2, INK, 0, Math.PI); hoop(x, Y, r, r * 0.3, 1.5, c[3], 0, Math.PI); hoop(x, Y - 0.5, r, r * 0.3, 0.5, c[5], 0.3, Math.PI - 0.3); } }
  else if (a === 'sleep') { const c = PAL(a); for (let i = 0; i < 2; i++) { const k = (t * 0.7 + i * 0.5) % 1, X = x + 5 + k * 6, Y = y - w - k * 12, r = 1.5 + k * 1.5; al(1 - k * k); for (const [q, e] of [[INK, 1.5], [c[5], 0.5]]) { line(X - r, Y - r, X + r, Y - r, q, e); line(X + r, Y - r, X - r, Y + r, q, e); line(X - r, Y + r, X + r, Y + r, q, e); } } }
  else if (a === 'halt') { const c = PAL(a), Y = y - w * 0.5; al(0.9); hoop(x, Y, w * 0.65, w * 0.65, 1, c[3]); for (let i = 0; i < 12; i++) { const q = i / 12 * TAU; dot(x + Math.cos(q) * w * 0.54, Y + Math.sin(q) * w * 0.54, c[5], 2); } line(x, Y, x, Y - w * 0.42, c[5], 1); line(x, Y, x + w * 0.28, Y, c[5], 1); }
  al(1);
}
export function marks(ctx, m, x, top, bw, t) {   // 몬스터 머리 위와 몸의 이상 상태
  g = ctx; if (m.stun > 0 && !m.stunA) for (let i = 0; i < 3; i++) { const a = t * 5 + i / 3 * TAU; star(x + Math.cos(a) * 7, top - 3 + Math.sin(a) * 2.4, 2.5, ZAP[4]); }
  if (m.paint) for (let i = 0; i < m.paint; i++) { const X = x - 6 + i * 3, c = ['#ff5a7a', '#ffc83a', '#6ad05a', '#3ab8e8', '#c07aff'][i]; disc(X, top + 5, 1.6, INK); disc(X, top + 5, 1.1, c); }   // 쌓인 색
  if (m.vuln > 0) { const X = H(x + bw / 2 + 4), c = m.vulnA ? PAL(m.vulnA)[4] : SHADE[4]; for (let j = 0; j < 3; j++) { line(X - 2 + j * 0.5, top - 1 + j, X + 2 - j * 0.5, top - 1 + j, c); } }
  if (m.weak > 0) { const X = H(x - bw / 2 - 4), c = m.weakA ? PAL(m.weakA)[4] : BLOOD[4]; line(X, top - 4, X, top, c, 1); for (let j = 0; j < 3; j++) line(X - 2 + j, top + j - 0.5, X + 2 - j, top + j - 0.5, c); }   // 공격력이 약해짐
}
// 몸에 남은 상태 이상. 지속 피해는 이름(AILS)마다 색과 모양이 다르고, 멈춘 적은 얼음, 번개, 덩굴에 싸인다
const PAL = (a) => a === 'burn' ? FIRE : a === 'bleed' ? BLOOD : a === 'poison' ? VENOM : tone(AILS[a || 'curse'].col), DROPS = ['#ff5a7a', '#ffc83a', '#3ab8e8', '#c07aff'];
export function ailments(ctx, m, x, y, w, t) {
  g = ctx; for (const d of m.dots) {
    const a = d.ail || (/독/.test(d.name || '') ? 'poison' : 'curse'), c = PAL(a), L = AILS[a].look;
    for (let i = 0; i < 4; i++) {
      const k = (t * (L === 'ring' ? 0.6 : 1.1) + i * 0.27 + m.ph) % 1, X = x + Math.sin(i * 2.6 + m.ph) * w * 0.4;
      if (L === 'drip') { const Y = y - w * (0.75 - k * k * 0.75), r = 1.5 - k * 0.3, q = a === 'smear' ? DROPS[i] : c[3]; al(1 - k * 0.3); disc(X, Y, r + 0.5, INK); disc(X, Y, r, q); line(X, Y - r - 2, X, Y - r, q, 1); dot(X - 0.5, Y - 0.5, c[5]); }
      else if (L === 'star') { al(1 - k); star(X, y - 3 - ((i * 0.37 + m.ph) % 1) * w * 0.8, 1 + k * 3, c[4], c[5]); }
      else if (L === 'ring') { if (i < 2) { al(1 - k); hoop(x, y - w * 0.45, w * (0.25 + k * 0.4), w * (0.18 + k * 0.28), 1, c[i ? 3 : 4]); } }
      else { al(1 - k * 0.7); puff(X, y - 2 - k * w, (a === 'burn' ? 2.2 : 1.6) * (1 - k * 0.6), c, 1); }
    }
  }
  if (m.stun > 0) held(m.stunA, x, y, w, t, m.ph);
  if (m.slow > 0) for (let i = 0; i < 4; i++) { const a = i * 1.7 + m.ph; shard(x + Math.cos(a) * w * 0.42, y + Math.sin(a) * w * 0.14 + 1, 3 + i % 2 * 2, 1, Math.cos(a) * 0.3, ICE); } al(1); }
