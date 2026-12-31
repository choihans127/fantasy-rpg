// 스킬과 타격 효과 그림. 캐릭터와 같은 크기의 도트로, 색 단계(ramp)를 써서 그린다.
// 게임은 { t: 'fx', look: 스킬 이름, x, y, ... }만 남기고, 모양은 여기의 LOOK에서 정한다. 목록에 없는 이름은 기본 폭발로 보인다.
//   효과가 받는 값 e: x,y(발밑 화면 좌표) k(진행 0~1) a(흐른 시간) rx(범위의 가로 반지름) c(색 단계) n(몇 번째 타격) s(방향 1/-1) q(난수 씨앗)
import { ramp } from './ramp.js';
import fine from './fx-fine.js';
import { dots } from './dots.js';
import { Q } from './ground.js';
import runes from './runes-fx.js';   // 각인석
let g = null;
const TAU = Math.PI * 2, memo = {}, INK = '#160f1e';
export const tone = (col) => memo[col] ||= ramp(col).map(v => `rgb(${v.join()})`);
const H = (v) => Math.round(v * 2) / 2, rnd = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const al = (v) => { g.globalAlpha = Math.max(0, Math.min(1, v)); }, out = (k, p = 0.6) => k < p ? 1 : (1 - k) / (1 - p), ease = (k) => 1 - (1 - k) ** 3;

/* ----- 붓 (도트 한 칸 = 0.5) ----- */
const dot = (x, y, c, s = 1) => { g.fillStyle = c; g.fillRect(H(x), H(y), s / 2, s / 2); };
function disc(x, y, r, c, ry = r) { g.fillStyle = c; x = H(x); y = H(y); for (let j = -Math.round(ry * 2); j <= ry * 2; j++) { const w = H(r * Math.sqrt(Math.max(0, 1 - (j / 2 / (ry + 0.25)) ** 2))); if (w > 0) g.fillRect(x - w, y + j / 2, w * 2, 0.5); } }
// 띠. 0~TAU 사이의 각도, w는 두께. gap을 주면 끊어진 띠
function hoop(x, y, rx, ry, w, c, a0 = 0, a1 = TAU, gap = 0) {
  g.fillStyle = c; const n = Math.ceil(Math.max(rx, ry) * 2 * (a1 - a0) * 1.1), d = (a1 - a0) / n, C = Math.cos(d), S = Math.sin(d); let u = Math.cos(a0), v = Math.sin(a0), at = NaN, off = false;   // (u, v)를 한 점마다 d만큼 돌린다. 점마다 sin, cos을 부르면 느리다
  for (let i = 0; i <= n; i++) {
    if (gap) { const k = Math.floor((a0 + d * i) * 5); if (k !== at) { at = k; off = rnd(k + gap) < 0.35; } }
    if (!off) g.fillRect(H(x + u * rx), H(y + v * ry), w, w);
    const t = u * C - v * S; v = u * S + v * C; u = t;
  }
}
function line(x, y, x2, y2, c, w = 0.5) { g.fillStyle = c; const n = Math.ceil(Math.max(Math.abs(x2 - x), Math.abs(y2 - y)) * 2) || 1; for (let i = 0; i <= n; i++) g.fillRect(H(x + (x2 - x) * i / n - w / 2), H(y + (y2 - y) * i / n - w / 2), w, w); }
// 끝이 뾰족한 획: 어두운 테두리 → 색 → 밝은 심
function stroke(x, y, x2, y2, w, c) { for (const [k, col] of [[1, c[1]], [0.68, c[3]], [0.3, c[5]]]) { g.fillStyle = col; const n = Math.ceil(Math.hypot(x2 - x, y2 - y) * 2) || 1; for (let i = 0; i <= n; i++) { const t = i / n, r = w * k * Math.sin(Math.PI * (0.08 + t * 0.9)); if (r > 0.2) g.fillRect(H(x + (x2 - x) * t - r / 2), H(y + (y2 - y) * t - r / 2), H(r) || 0.5, H(r) || 0.5); } } }
// 휘두른 초승달. a0에서 a1로 지나간 자국이고 a1 쪽이 두껍고 밝다
function crescent(x, y, R, a0, a1, w, c, flat = 1) {
  const n = Math.ceil(R * Math.abs(a1 - a0) * 2.4); for (let i = 0; i <= n; i++) { const t = i / n, a = a0 + (a1 - a0) * t, th = w * Math.sin(Math.PI * Math.min(1, t * 0.94 + 0.03) ** 1.7); for (let j = 0; j <= th * 2; j++) { const u = j / 2 / Math.max(0.5, th), r = R - j / 2, z = t * 0.6 + (1 - u) * 0.55; if (z < 0.35 && (i + j) % 2) continue; dot(x + Math.cos(a) * r, y + Math.sin(a) * r * flat, z > 0.88 ? c[5] : z > 0.66 ? c[4] : z > 0.4 ? c[3] : c[2]); } }
}
// 솟은 조각(얼음, 바위). h 높이, lean 기울기
function shard(x, y, h, w, lean, c) { if (h < 1) return; for (let j = 0; j <= h * 2; j++) { const t = j / 2 / h, r = H(w * (1 - t) ** 0.8), X = H(x + lean * t * h), Y = H(y - j / 2); g.fillStyle = INK; g.fillRect(X - r - 0.5, Y, r * 2 + 1, 0.5); if (r > 0) { g.fillStyle = c[4]; g.fillRect(X - r, Y, r, 0.5); g.fillStyle = c[2]; g.fillRect(X, Y, r, 0.5); g.fillStyle = c[5]; g.fillRect(X - H(r * 0.4), Y, 0.5, 0.5); } } dot(x + lean * h, y - h - 0.5, INK); }
const star = (x, y, r, c, w = '#fff') => { line(x - r, y, x + r, y, c); line(x, y - r, x, y + r, c); if (r > 2) { line(x - r / 2, y, x + r / 2, y, w); line(x, y - r / 2, x, y + r / 2, w); } dot(x - 0.5, y - 0.5, w, 2); };
// 불덩이·연기 한 점: 바깥은 어둡고 안은 밝다
const puff = (x, y, r, c, hot = 1) => { if (r < 0.5) return; disc(x, y, r, c[1]); disc(x, y + r * 0.08, r * 0.82, c[hot ? 3 : 2]); disc(x - r * 0.1, y + r * 0.2, r * 0.5, c[hot ? 4 : 3]); if (hot && r > 1.6) disc(x - r * 0.1, y + r * 0.28, r * 0.24, c[5]); };
// 여러 점을 한 덩어리로: 바깥 색을 먼저 다 칠하고 안쪽을 겹쳐서 낱개 공으로 보이지 않게 한다. tip: 위로 뾰족한 불꽃 끝
const blobs = (L, c, hot, tip = 0) => { for (const [m, col, dy] of hot ? [[1.18, c[1], 0], [0.95, c[2], 0.1], [0.72, c[3], 0.2], [0.46, c[4], 0.32], [0.22, c[5], 0.4]] : [[1.1, c[1], 0], [0.88, c[2], -0.05], [0.55, c[3], -0.18]]) for (const [x, y, r, l = 0] of L) { const q = r * m; if (q < 0.4) continue; const Y = y + r * dy; disc(x, Y, q, col); if (tip) { const h = q * tip; g.fillStyle = col; for (let j = 0; j <= h * 2; j++) { const t = j / 2 / h, w = H(q * (1 - t) ** 0.9 * 0.92); if (w > 0) g.fillRect(H(x + l * t * t * 3) - w, H(Y - q * 0.35 - j / 2), w * 2, 0.5); } } } };
// 삐죽삐죽한 번개
function bolt(x, y, x2, y2, c, q, w = 1) { const L = Math.hypot(x2 - x, y2 - y), n = Math.max(3, Math.round(L / 6)), nx = -(y2 - y) / (L || 1), ny = (x2 - x) / (L || 1), P = [[x, y]]; for (let i = 1; i < n; i++) { const t = i / n, o = (rnd(q + i * 3.7) - 0.5) * Math.min(11, L * 0.32); P.push([x + (x2 - x) * t + nx * o, y + (y2 - y) * t + ny * o]); } P.push([x2, y2]);
  for (const [v, col] of [[w * 2.4, c[2]], [w * 1.4, c[4]], [0.5, '#fff']]) for (let i = 0; i < n; i++) line(...P[i], ...P[i + 1], col, H(v)); for (let i = 1; i < n; i += 2) { const [a, b] = P[i], r = 3 + rnd(q + i) * 4, d = rnd(q + i * 9) * TAU; line(a, b, a + Math.cos(d) * r, b + Math.sin(d) * r, c[4]); } }

/* ----- 자주 쓰는 조합 ----- */
const flash = (e, col, p = 0.35) => { if (e.k > p) return; al(0.5 * (1 - e.k / p)); disc(e.x, e.y, e.rx, col, e.rx / 2); al(1); };
// 바닥에 퍼지는 충격 고리
const shock = (e, c = e.c, gap = 0) => { const r = e.rx * (0.3 + 0.7 * ease(e.k)); al(out(e.k, 0.35)); hoop(e.x, e.y, r, r / 2, 1.5, c[2], 0, TAU, gap); hoop(e.x, e.y - 0.5, r - 1, r / 2 - 0.5, 1, c[4], 0, TAU, gap); if (e.k < 0.6) hoop(e.x, e.y, r * 0.78, r * 0.39, 0.5, c[3], 0, TAU, 7); al(1); };
// 흩어지는 조각. up: 솟는 높이, v: 퍼지는 거리
const chips = (e, n, c, up = 14, v = e.rx * 0.8, big = 2) => { al(out(e.k, 0.55)); for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(e.q + i) * 0.8, r = v * (0.35 + 0.65 * rnd(e.q + i * 7)) * ease(e.k), h = up * (0.5 + rnd(e.q + i * 3)) * Math.sin(Math.PI * Math.min(1, e.k * 1.15)), x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r / 2 - h, s = Math.max(1, Math.round(big * (1.4 - e.k) * (0.7 + rnd(e.q + i * 5) * 0.8))); dot(x - 0.5, y - 0.5, INK, s + 2); dot(x, y, c[3 + i % 3], s); } al(1); };
// 떠오르는 빛가루
const motes = (e, n, c, h = 26, w = e.rx) => { for (let i = 0; i < n; i++) { const t = (e.k * 1.3 + rnd(e.q + i * 3)) % 1, x = e.x + (rnd(e.q + i) - 0.5) * 2 * w, y = e.y - t * h - rnd(e.q + i * 11) * 4 + 3; al(Math.min(1, (1 - t) * 1.6) * out(e.k, 0.7)); i % 3 ? dot(x, y, c[4 + i % 2], 2) : star(x, y, 1.5 + rnd(e.q + i) * 1.5, c[4]); } al(1); };
// 빛기둥
const pillar = (e, w, h, c, soft = 0) => { const o = Math.min(1, e.k * 7) * out(e.k, 0.5), W = w * (e.k < 0.15 ? e.k / 0.15 : 1 - (e.k - 0.15) * 0.45), y0 = H(e.y), T = Math.min(h * 0.45, 40) / 8;
  for (const [m, a, col] of [[1, 0.35, c[3]], [0.72, soft ? 0.3 : 0.5, c[4]], [0.34, soft ? 0.3 : 0.95, '#fff']]) { const q = H(W * m); g.fillStyle = col; al(a * o); g.fillRect(H(e.x) - q, y0 - H(h - T * 8), q * 2, H(h - T * 8)); disc(e.x, e.y, W * m, col, W * m * 0.4); for (let i = 0; i < 8; i++) { al(a * o * (1 - (i + 0.5) / 8)); g.fillStyle = col; const b = H(h - T * 8 + T * i), t = H(h - T * 8 + T * (i + 1)); g.fillRect(H(e.x) - q, y0 - t, q * 2, t - b); } }
  al(o); for (let i = 0; i < 7; i++) { const x = e.x + (rnd(e.q + i) - 0.5) * W * 1.9, y = e.y - (rnd(e.q + i * 5) * h * 0.8 + e.a * 60) % (h * 0.8); g.fillStyle = c[5]; g.fillRect(H(x), H(y), 0.5, 5); } al(1); };
// 마법진: 겹고리, 도는 별 모양, 글자
const rune = (e, c, r = e.rx, pts = 6, spin = 1.6) => { al(Math.min(1, e.k * 6) * out(e.k, 0.65)); const R = r * Math.min(1, 0.5 + e.k * 4), rot = e.a * spin; hoop(e.x, e.y, R, R / 2, 1, c[3]); hoop(e.x, e.y, R * 0.84, R * 0.42, 0.5, c[4]); const p = (i, m = 0.84) => { const a = rot + i / pts * TAU; return [e.x + Math.cos(a) * R * m, e.y + Math.sin(a) * R * m / 2]; }, st = pts > 5 ? 2 : pts === 5 ? 2 : 1; for (let i = 0; i < pts; i++) { line(...p(i), ...p(i + st), c[3]); const [x, y] = p(i + 0.5, 0.92); dot(x - 0.5, y - 0.5, c[5], 2); } al(1); };
const slashAt = (e, a, R, w, c, y = e.y - 9, sweep = 2.2) => { const h = Math.min(1, e.k * 2.6), t = e.k > 0.4 ? (e.k - 0.4) / 0.6 : 0; al(out(e.k, 0.45)); crescent(e.x, y, R, a - sweep / 2 + sweep * t * 0.8, a - sweep / 2 + sweep * h, w * (1 - t * 0.7), c, 0.8); al(1); };
const cross4 = (e, y, r, c) => { const s = r * (e.k < 0.3 ? e.k / 0.3 : 1 - (e.k - 0.3) / 0.7); if (s < 0.6) return; for (const a of [0.5, 2.07]) stroke(e.x - Math.cos(a) * s, y - Math.sin(a) * s, e.x + Math.cos(a) * s, y + Math.sin(a) * s, 2.6, c); };
const smoke = (e, n, c, v = 9, h = 8) => { al(out(e.k, 0.35) * 0.8); const L = []; for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(e.q + i), r = v * ease(e.k) * (0.6 + rnd(e.q + i * 3) * 0.5); L.push([e.x + Math.cos(a) * r, e.y - 3 + Math.sin(a) * r / 2 - h * e.k * rnd(e.q + i * 5), (3.8 - 2.6 * e.k) * (0.7 + rnd(e.q + i) * 0.6)]); } blobs(L, c, 0); al(1); };
// 타오르는 불꽃: 아래는 굵고 위로 갈수록 뾰족해지며 흔들린다
const flames = (e, n, c, h = 18, w = e.rx * 0.75) => { n = Math.round(n * Math.max(1, w / 16)); const L = []; for (let i = 0; i < n; i++) { const d = rnd(e.q + i * 3) * 0.3, t = (e.k - d) / 0.7; if (t <= 0 || t >= 1) continue; const a = rnd(e.q + i) * TAU, r = Math.sqrt(rnd(e.q + i * 9)) * w, up = 0.4 + rnd(e.q + i * 7) * 0.6; L.push([e.x + Math.cos(a) * r * (1 - t * 0.35), e.y + Math.sin(a) * r / 2 - t * h * up, (w > 16 ? 4.6 : 3.7) * Math.sin(Math.PI * (0.3 + t * 0.7)) * (0.55 + rnd(e.q + i * 5) * 0.6), Math.sin(e.a * 16 + i)]); } L.sort((a, b) => a[1] - b[1]); blobs(L, c, 1, 2.6); };
const GOLD = tone('#ffd060'), FIRE = ['#4a1014', '#8f2016', '#d8441a', '#ff8a22', '#ffcc40', '#fff4b4'], ICE = tone('#8ad4ff'), WHITE = tone('#dfe8f6'), PLUME = ['', '#b4bcd8', '', '#eef2ff', '', '#ffffff'], EARTH = tone('#9a7048'), DUST = tone('#b8a48c'), BLOOD = tone('#d02a3a'), ZAP = tone('#ffe04a'), SHADE = tone('#7a48c0'), VENOM = tone('#8ad04a'), HEAL = tone('#5ad07a'), GALE = tone('#8ae8b8');
const cracks = (e, c, n = 7) => { al(out(e.k, 0.6)); for (let i = 0; i < n; i++) { let a = i / n * TAU + rnd(e.q + i) * 0.5, x = e.x, y = e.y; const L = e.rx * Math.min(1, e.k * 4) * (0.6 + rnd(e.q + i * 3) * 0.4); for (let j = 0; j < 4; j++) { const x2 = x + Math.cos(a) * L / 4, y2 = y + Math.sin(a) * L / 8; line(x, y + 0.5, x2, y2 + 0.5, INK, 2 - j * 0.4); line(x, y, x2, y2, c[4], 1); x = x2; y = y2; a += (rnd(e.q + i * 5 + j) - 0.5) * 1.3; } } al(1); };
const spikes = (e, n, c, h, r = e.rx * 0.8) => { const up = e.k < 0.18 ? ease(e.k / 0.18) : e.k > 0.7 ? (1 - e.k) / 0.3 : 1, L = []; for (let i = 0; i < n; i++) { const a = i * 2.4 + rnd(e.q + i), R = r * Math.sqrt((i + 0.4) / n); L.push([e.x + Math.cos(a) * R, e.y + Math.sin(a) * R / 2, h * (0.6 + rnd(e.q + i * 3) * 0.6) * (1.15 - R / r * 0.5), Math.cos(a) * 0.3 * R / r]); } L.sort((a, b) => a[1] - b[1]).forEach(([x, y, q, l]) => shard(x, y, q * up, 1.6 + q * 0.09, l, c)); };
const spinBlades = (e, n, c, turns = 1.3) => { const R = e.rx * (0.75 + 0.25 * ease(e.k)), a = e.k * TAU * turns * e.s; al(out(e.k, 0.6)); for (let i = 0; i < n; i++) { const b = a + i / n * TAU; crescent(e.x, e.y - 7, R, b - e.s * TAU / n * 0.85, b, 6, c, 0.5); } al(1); };
const flurry = (e, c, n) => { const a = [0.5, 2.5, -0.4, 3.5, 1.2, -1.1, 2.1, 0][n % 8], y = e.y - 9 + (rnd(n + 3) - 0.5) * 7, x = e.x + (rnd(n + 9) - 0.5) * 6, L = 15 * Math.min(1, e.k * 3.5), t = e.k * 0.5; al(out(e.k, 0.4)); stroke(x + Math.cos(a) * (-L + L * t), y + Math.sin(a) * (-L + L * t), x + Math.cos(a) * L, y + Math.sin(a) * L, 3.2, c); al(1); };

/* ----- 스킬별 모양. d: 보이는 시간(초), up: 캐릭터보다 앞에 그림, dn: 바닥에 그림 ----- */
const LOOK = {
  // 페어리의 기본 공격
  '페어리': { d: 0.4, up: e => { chips(e, 7, e.c, 11, 9); al(out(e.k, 0.4)); star(e.x, e.y - 9, 6 * (1 - e.k) + 2, e.c[4]); al(1); } },
  // 페어리의 큰 기술. n: 등급(0~5). 등급이 오를수록 조각과 빛이 늘고, Mythic은 저마다의 상징이 더해진다
  '유성 낙하': { d: 0.95, fall: 0.45, drop: e => { rune({ ...e, k: e.k * 0.6 }, FIRE, e.rx, 8, 2); for (let i = 0; i < 1 + e.n; i++) { const a = i * 2.4, r = i ? e.rx * 0.75 : 0, k = Math.min(1, e.k * (1 + rnd(i + 3) * 0.35)); meteor(e, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r / 2, (1 - k) * 130, i ? 2.8 : 7 + e.n * 0.8); } }, dn: e => { flash(e, FIRE[5], 0.45); cracks(e, FIRE, 9 + e.n); shock(e, FIRE); }, up: e => { flames(e, 16 + e.n * 2, FIRE, 26 + e.n * 3); chips(e, 14 + e.n * 3, EARTH, 34, e.rx, 3); if (e.n > 2) chips({ ...e, q: e.q + 9 }, 6 + e.n * 2, FIRE, 46); if (e.n > 4) sun(e, e.x, e.y - 30 - e.k * 12, 9); } },
  '치유의 비': { d: 1.7, dn: e => { al(0.3 * out(e.k, 0.7)); disc(e.x, e.y, e.rx, SEA[2], e.rx / 2); al(1); for (let i = 0; i < 4 + e.n; i++) { const t = (e.k * 3 + i * 0.31) % 1, a = i * 2.4, r = e.rx * 0.8 * Math.sqrt(rnd(i + 1)); al((1 - t) * out(e.k, 0.7)); hoop(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r / 2, t * 6, t * 3, 0.5, SEA[5]); } al(1); if (e.n > 2) rune(e, SEA, e.rx, 6, 1); }, up: e => {
    const o = Math.min(1, e.k * 6) * out(e.k, 0.75), top = e.y - 52; al(o); for (let i = 0; i < 14 + e.n * 4; i++) { const t = (e.a * 2.6 + rnd(i + 2)) % 1, x = e.x + (rnd(i * 3 + 1) - 0.5) * e.rx * 1.8, y = top + 6 + t * 46; line(x + 2, y - 6, x, y, i % 3 ? SEA[4] : SEA[5], i % 3 ? 0.5 : 1); }
    const w = e.rx * 0.95; const m = Math.ceil(w / 3.4); blobs(Array.from({ length: m * 2 + 1 }, (_, i) => { const q = (i - m) / m * 0.9; return [e.x + q * w + Math.sin(e.a * 2 + i) * 0.7, top + Math.abs(q) * 3 - (i % 2) * 3, w * 0.3 * (1 - Math.abs(q) * 0.5)]; }), CLOUD, 0); al(1); plus(e, 4 + e.n, SEA); if (e.n > 3) arcs(e, top + 8, e.rx); } },
  '회오리': { d: 1.35, dn: e => { al(0.8 * out(e.k, 0.8)); for (let i = 0; i < 3; i++) { const t = 1 - (e.k * 2.4 + i / 3) % 1, r = e.rx * t; hoop(e.x, e.y, r, r / 2, 1, GALE[2 + i], e.a * 6 + i * 2, e.a * 6 + i * 2 + 4.2); } al(1); }, up: e => {
    const o = Math.min(1, e.k * 6) * out(e.k, 0.8), H0 = 42 + e.n * 5, R = 13 + e.n * 1.6; for (let i = 0; i < 15; i++) { const t = i / 14, r = R * (0.22 + 0.78 * t ** 1.3), a = e.a * 15 - i * 0.75, x = e.x + Math.sin(e.a * 7 + t * 3) * 3 * t, y = e.y - 1 - t * H0; al(o * 0.35); hoop(x, y, r, r * 0.34, 1.5, GALE[2]); al(o); hoop(x, y, r, r * 0.34, 1, GALE[3 + i % 3], a, a + 2.7); }
    for (let i = 0; i < 9 + e.n * 3; i++) { const t = (e.a * 0.9 + rnd(i + e.q)) % 1, a = e.a * 11 + i * 2.1, r = (R + 4) * (0.35 + 0.8 * t); al(o * (1 - t * 0.6)); const x = e.x + Math.cos(a) * r, y = e.y - t * H0 + Math.sin(a) * r * 0.34; i % 3 ? leaf(x, y, a) : dot(x, y, DUST[4], 2); } al(1); if (e.n > 3) for (let i = 0; i < e.n - 2; i++) { const a = e.a * 9 + i / (e.n - 2) * TAU; al(o); crescent(e.x, e.y - 14, R + 9, a - 1, a, 4, GALE, 0.45); } al(1); } },
  '바위 갑옷': { d: 0.95, dn: e => { flash(e, EARTH[5]); cracks(e, e.n > 2 ? AMBER : EARTH, 8 + e.n); shock(e, EARTH); }, up: e => { const n = 9 + e.n * 2, up = e.k < 0.2 ? ease(e.k / 0.2) : e.k > 0.65 ? (1 - e.k) / 0.35 : 1, L = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; L.push([e.x + Math.cos(a) * e.rx * 0.82, e.y + Math.sin(a) * e.rx * 0.41, 9 + rnd(e.q + i) * 7 + e.n, Math.cos(a) * 0.35, i]); } L.sort((a, b) => a[1] - b[1]).forEach(([x, y, q, l, i]) => shard(x, y, q * up, 3 + rnd(i) * 1.4, l, e.n > 1 && i % 3 === 0 ? AMBER : EARTH)); smoke(e, 9, DUST, e.rx * 0.9, 5); chips(e, 9 + e.n * 2, EARTH, 20); if (e.n > 4) pillar(e, 7, 90, AMBER); } },
  '별의 축복': { d: 1.5, dn: e => { const o = Math.min(1, e.k * 5) * out(e.k, 0.7); for (let b = 0; b < 2 + (e.n > 2) + (e.n > 4); b++) for (let i = 0; i < 26; i++) { const t = i / 26, a = b / (2 + (e.n > 2) + (e.n > 4)) * TAU + t * 3.6 - e.a * 2.4, r = e.rx * (0.12 + t * 0.95); al(o * (1 - t * 0.6)); dot(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r / 2, i % 4 ? STAR[3 + i % 2] : '#fff', i % 5 ? 2 : 3); } al(o); hoop(e.x, e.y, e.rx, e.rx / 2, 0.5, STAR[4]); al(1); }, up: e => {
    const n = 5 + e.n, o = Math.min(1, e.k * 5) * out(e.k, 0.8), P = []; for (let i = 0; i < n; i++) { const a = i / n * TAU + e.a * 1.5, r = e.rx * (0.95 - 0.75 * Math.max(0, e.k - 0.45) / 0.55); P.push([e.x + Math.cos(a) * r, e.y - 22 + Math.sin(a) * r * 0.42]); } al(o * 0.6); for (let i = 0; i < n; i++) line(...P[i], ...P[(i + 2) % n], STAR[3]); al(o); for (const [i, [x, y]] of P.entries()) star(x, y, 3 + (Math.sin(e.a * 12 + i) + 1), STAR[4]); motes(e, 7 + e.n * 2, STAR, 34, 13); if (e.k > 0.5) { al((1 - e.k) * 2); star(e.x, e.y - 14, 18 * (e.k - 0.4) + e.n, STAR[5]); } al(1); } },
  '그믐의 낫': { d: 0.85, fall: 0.4, drop: e => { al(Math.min(1, e.k * 4)); const y = e.y - 42; disc(e.x, y, 9 + e.n, SHADE[1]); crescent(e.x, y, 9 + e.n, 1, 5, 4, NIGHT, 1); al(1); rune({ ...e, k: e.k * 0.6 }, NIGHT, e.rx, 5, -3); scythe(e, e.x - e.s * 20, e.y - 32, -1.7 * e.s, 1 + e.n * 0.06, Math.min(1, e.k * 3)); }, dn: e => { al(0.5 * out(e.k, 0.4)); disc(e.x, e.y, e.rx, INK, e.rx / 2); al(1); shock(e, NIGHT); }, up: e => { const h = ease(Math.min(1, e.k * 3)), R = 25 + e.n * 2, a0 = e.s > 0 ? -2.4 : Math.PI + 2.4; al(out(e.k, 0.4)); crescent(e.x, e.y - 14, R, a0, a0 + e.s * 3.9 * h, 11 + e.n, NIGHT, 0.8); al(1); wisps(e, 4 + e.n, NIGHT); smoke(e, 8, SHADE, 17, 12); chips(e, 6 + e.n * 2, NIGHT, 18, 20); if (e.n > 4) { al(out(e.k, 0.5)); skull(e.x, e.y - 34 - e.k * 10, 1); al(1); } } },
  // 공통
  bossSummon: { d: 0.8, dn: e => rune(e, e.c, e.rx, 5, 2), up: e => wisps(e, 7, e.c) },
  bossHit: { d: 0.6, dn: e => { flash(e, e.c[5]); cracks(e, e.c, 9); shock(e); }, up: e => { spikes(e, 10, e.c, 13); chips(e, 12, EARTH, 20); } },
  // 권능석
  '천벌': { d: 0.5, dn: e => { flash({ ...e, rx: 20 }, ZAP[5], 0.5); cracks({ ...e, rx: 18 }, ZAP, 8); shock({ ...e, rx: 22 }, GOLD); }, up: e => { pillar(e, 7, 150, ZAP); if (e.k < 0.6) for (const i of [-1, 1]) bolt(e.x + i * 14, e.y - 140, e.x, e.y - 4, ZAP, Math.floor(e.a * 25) + e.q + i, 1.6 * (1 - e.k)); chips(e, 9, ZAP, 18, 20); } },
  '빙결': { d: 0.6, drop: e => { const h = 26 * Math.min(1, e.k * 4); al(0.75); for (const [x, w, l] of [[-5, 4, -0.15], [5, 4, 0.15], [0, 6, 0]]) shard(e.x + x, e.y + 2, h * (x ? 0.75 : 1), w, l, ICE); al(1); motes(e, 5, ICE, 18, 9); }, dn: e => { flash(e, ICE[5]); shock(e, ICE); }, up: e => { chips(e, 20, ICE, 24, e.rx * 0.95, 4); spikes({ ...e, k: Math.min(1, 0.4 + e.k) }, 8, ICE, 11, e.rx * 0.9); star(e.x, e.y - 9, 16 * (1 - e.k), '#fff'); } },
  '균열': { d: 4.3, dn: e => { const o = Math.min(1, e.a * 5) * Math.min(1, (e.k < 1 ? (1 - e.k) * 8 : 0)); const L = { ...e, k: Math.min(0.55, e.a * 0.8) }; al(0.3 * o); disc(e.x, e.y, e.rx, INK, e.rx / 2); al(1); if (o > 0.3) { cracks({ ...L, q: e.q }, FIRE, 9); cracks({ ...L, q: e.q + 5, rx: e.rx * 0.7 }, FIRE, 6); } al(0.5 * o); hoop(e.x, e.y, e.rx, e.rx / 2, 0.5, FIRE[3], 0, TAU, 3); al(1); }, up: e => { if (e.k < 0.93) flames({ ...e, k: (e.a * 1.1) % 1, q: e.q + Math.floor(e.a * 1.1) * 7 }, 5, FIRE, 13, e.rx * 0.7); } },
  '잔영': { d: 0.3, up: e => { flurry(e, NIGHT, e.n * 2 + 1); chips(e, 4, NIGHT, 8, 11); } },
  '위압': { d: 0.8, dn: e => { const c = tone('#ff6a9a'); for (const o of [0, 0.2, 0.4]) if (e.k > o) shock({ ...e, k: (e.k - o) / (1 - o) }, c); }, up: e => { const y = e.y - 40, o = Math.min(1, e.k * 5) * out(e.k, 0.6), c = tone('#ff6a9a'); al(o); const w = 13, h = 6.5 * Math.min(1, e.k * 5); disc(e.x, y, w + 1, INK, h + 1); disc(e.x, y, w, c[2], h); disc(e.x, y, w * 0.7, c[4], h * 0.8); disc(e.x, y, 2, INK, h * 0.8); al(1); } },
  '가호': { d: 0.7, dn: e => rune({ ...e, rx: 18 }, HEAL, 18, 4), up: e => { crest(e, HEAL); motes(e, 8, HEAL, 26, 12); } },
  '봉인 조각': { d: 0.7, dn: e => shock({ ...e, rx: 16 }, GOLD), up: e => { star(e.x, e.y - 10, 14 * (1 - e.k), GOLD[5]); motes(e, 10, GOLD, 30, 10); } },
  burst: { d: 0.5, dn: e => { flash(e, e.c[4]); shock(e); }, up: e => chips(e, 12, e.c, 16) },
};
/* ----- 작은 그림 ----- */
const SEA = tone('#4aa8f0'), CLOUD = tone('#9ac0e0'), AMBER = tone('#f0a840'), STAR = tone('#ffcf3a'), NIGHT = tone('#a050f0'), LEAF = tone('#6ac85a');
function meteor(e, x, y, h, r) { x += h * 0.4; y -= h + r * 0.6; blobs(Array.from({ length: 8 }, (_, i) => [x + i * r * 0.27 + Math.sin(e.a * 40 + i) * 0.7, y - i * r * 0.62, r * (1.06 - i * 0.12)]), FIRE, 1, 0.8); disc(x, y, r * 0.92, INK); disc(x, y, r * 0.84, EARTH[1]); disc(x - r * 0.2, y - r * 0.14, r * 0.62, EARTH[2]); if (r > 5) { line(x - r * 0.4, y + r * 0.4, x + r * 0.15, y, FIRE[4], 1); line(x + r * 0.15, y, x + r * 0.7, y + r * 0.15, FIRE[4], 1); } }
function sun(e, x, y, r) { al(out(e.k, 0.4)); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + e.a * 2; stroke(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * r * 2, y + Math.sin(a) * r * 2, 3, FIRE); } disc(x, y, r, FIRE[3]); disc(x, y, r * 0.75, FIRE[4]); disc(x, y, r * 0.45, FIRE[5]); al(1); }
function plus(e, n, c) { for (let i = 0; i < n; i++) { const t = (e.k * 1.6 + rnd(i + e.q)) % 1, x = H(e.x + (rnd(e.q + i * 3) - 0.5) * 24), y = H(e.y - 2 - t * 28); al((1 - t) * out(e.k, 0.7)); g.fillStyle = INK; g.fillRect(x - 2, y - 1, 4, 2); g.fillRect(x - 1, y - 2, 2, 4); g.fillStyle = c[5]; g.fillRect(x - 1.5, y - 0.5, 3, 1); g.fillRect(x - 0.5, y - 1.5, 1, 3); } al(1); }
function arcs(e, y, r) { al(0.75 * Math.min(1, e.k * 4) * out(e.k, 0.7)); ['#ff7a6a', '#ffd060', '#7ae08a', '#6ab8ff', '#b08aff'].forEach((c, i) => hoop(e.x, e.y - 3, r * 1.3 - i, 40 - i, 1, c, Math.PI, TAU)); al(1); }   // 무지개
const leaf = (x, y, a) => { const c = Math.cos(a) * 1.6, s = Math.sin(a) * 1.2; line(x - c, y - s, x + c, y + s, INK, 2); line(x - c, y - s, x + c, y + s, LEAF[4], 1); };
// 큰 낫. a: 자루가 기운 각도, k: 크기, o: 진하기
function scythe(e, x, y, a, k, o) { al(o); const c = Math.sin(a), s = -Math.cos(a), L = 19 * k; line(x - c * L, y - s * L, x + c * L, y + s * L, INK, 3); line(x - c * L, y - s * L, x + c * L, y + s * L, SHADE[2], 1.5); const b = Math.atan2(s, c); crescent(x + c * L * 0.55 + s * 9 * e.s, y + s * L * 0.55 - c * 9 * e.s, 14 * k, b - 1.5 * e.s, b + 1.1 * e.s, 6 * k, NIGHT); al(1); }
function knife(x, y, a) { const c = Math.cos(a), s = Math.sin(a); line(x - c * 4, y - s * 4, x + c * 4.5, y + s * 4.5, INK, 2); line(x - c * 3.5, y - s * 3.5, x - c * 1.5, y - s * 1.5, EARTH[3], 1); line(x - c, y - s, x + c * 4, y + s * 4, WHITE[4], 1); }
function skull(x, y) { disc(x, y, 5, INK); disc(x, y, 4.5, '#efe6cc'); g.fillStyle = INK; g.fillRect(H(x) - 2.5, H(y) + 3, 5, 3); g.fillStyle = '#d2c4a4'; g.fillRect(H(x) - 2, H(y) + 3, 4, 2.5); disc(x - 1.9, y + 0.6, 1.4, INK); disc(x + 1.9, y + 0.6, 1.4, INK); dot(x - 2, y + 0.5, '#d08aff', 2); dot(x + 1.6, y + 0.5, '#d08aff', 2); for (const i of [-1, 0, 1]) { g.fillStyle = INK; g.fillRect(H(x) + i * 1.5, H(y) + 4, 0.5, 1.5); } }
function crest(e, c) { al(out(e.k, 0.5)); const s = Math.min(1, e.k * 5), W = 11 * s, T = e.y - 25; for (let j = 0; j < 52 * s; j++) { const t = j / 52, w = H(W * (t < 0.45 ? 1 : Math.sqrt(Math.max(0, 1 - ((t - 0.45) / 0.56) ** 2)))), y = T + j / 2; g.globalAlpha *= 1; g.fillStyle = c[1]; g.fillRect(H(e.x) - w - 1, y, w * 2 + 2, 0.5); g.fillStyle = c[3]; g.fillRect(H(e.x) - w, y, w * 2, 0.5); g.fillStyle = c[4]; g.fillRect(H(e.x) - w + 1.5, y, Math.max(0, w - 2), 0.5); } g.fillStyle = GOLD[4]; g.fillRect(H(e.x) - 1, T + 4, 2, 15 * s); g.fillRect(H(e.x) - 5 * s, T + 8, 10 * s, 2); al(1); }
function wisps(e, n, c) { for (let i = 0; i < n; i++) { const a = i / n * TAU + e.a * 4, r = e.rx * (0.8 - e.k * 0.5); al(out(e.k, 0.6)); blobs(Array.from({ length: 7 }, (_, j) => { const b = a - j * 0.07; return [e.x + Math.cos(b) * r, e.y + Math.sin(b) * r / 2 - e.k * 24 * (0.5 + rnd(e.q + i)) - 2 + j * 0.4, 3.4 - j * 0.45]; }), c, 1); } al(1); }
function feathers(e, n, w = 14) { for (let i = 0; i < n; i++) { const t = Math.min(1, e.k * (0.8 + rnd(e.q + i) * 0.5)), x = e.x + (rnd(e.q + i * 3) - 0.5) * 2 * w + Math.sin(e.a * 6 + i) * 3, y = e.y - 36 + t * 32 - rnd(e.q + i * 7) * 10, a = Math.sin(e.a * 6 + i) * 0.6 + 0.6; al(out(e.k, 0.6)); stroke(x - Math.cos(a) * 3, y - Math.sin(a) * 3, x + Math.cos(a) * 3, y + Math.sin(a) * 3, 2.2, PLUME); } al(1); }

/* ----- 다른 파일에 있는 효과 -----
   직업의 스킬과 모두가 함께 쓰는 효과는 js/fx-fine.js가 js/fine/에서 모아 온다. 형식은 (붓) => ({ look, shot, link }).
   look은 LOOK과 같은 모양, shot은 날아가는 것 { 이름: ({ x, y, a 방향, c 색 단계, time }) => {} }(없으면 base),
   link는 두 곳을 잇는 것 { 이름: ({ x, y, x2, y2, k 진행, c, a 흐른 시간, q }) => {} }(없으면 연쇄번개). 도화지가 필요하면 부를 때마다 B.g로 읽는다 */
const BRUSH = { get g() { return g; }, TAU, INK, tone, H, rnd, al, out, ease, dot, disc, hoop, line, stroke, crescent, shard, star, puff, blobs, bolt, flash, shock, chips, motes, pillar, rune, slashAt, cross4, smoke, flames, cracks, spikes, spinBlades, flurry, crest, wisps, feathers,
  GOLD, FIRE, ICE, WHITE, EARTH, DUST, BLOOD, ZAP, SHADE, VENOM, HEAL, GALE, SEA, CLOUD, AMBER, STAR, NIGHT, LEAF };
const SHOTS = { '잔영': ({ x, y, a, c, time }) => { for (let i = 4; i > 0; i--) { al(0.5 - i * 0.1); disc(x - Math.cos(a) * i * 3, y - Math.sin(a) * i * 3, 2.4 - i * 0.4, c[2]); } al(1); knife(x, y, a); } }, LINKS = {};
{ const M = fine(BRUSH); Object.assign(LOOK, M.look); Object.assign(SHOTS, M.shot); Object.assign(LINKS, M.link); }
Object.assign(LOOK, runes(BRUSH));

/* ----- 게임이 쓰는 함수 ----- */
export const fxTime = (look) => (LOOK[look] || LOOK.burst).d;
export const drawn = (look) => !!LOOK[look];   // 자기 모양이 있는지
export const fallOf = (look) => !!LOOK[look]?.fall;
export const castOf = (look) => LOOK[look]?.cast || 0;   // 쓰는 순간 캐릭터 곁에 보이는 준비 동작의 시간(초). 없으면 0
export const stays = (look) => !!LOOK[look]?.stay;   // 캐릭터를 따라가지 않고 쓴 자리에 남는지
// 세밀한 효과(L.fine)의 바닥 그림은 넓어서, 효과마다 따로 찍어 두고 1초에 30번만 새로 그린다. 옮겨 붙이는 것은 매 프레임이라 자리는 부드럽게 따라간다
const LW = 200, LH = 112, sheets = [], over = (f) => !f || f.a >= f.d;
function sheetFor(f, part) {
  let s = sheets.find(s => s.f === f && s.part === part); if (s) return s;
  s = sheets.find(s => over(s.f) || s.at < performance.now() - 500); if (!s) { s = { d: dots(true) }; s.d.resize(LW, LH, Q); sheets.push(s); }   // 끝났거나 한동안 그리지 않은 효과의 것을 다시 쓴다
  return Object.assign(s, { f, part, tick: -1 });
}
// 터지는 순간만 1초에 60번. 한 화면에 효과가 많이 겹치면(레이드, 무리 사냥) 새로 그리는 횟수를 줄여 부드러움을 지킨다
let load = 0, drawnNow = 0, frame = -1, light = false;
export const fxLight = (on) => { light = on; };   // 설정의 "가벼운 효과"
export function fxFrame(t) { if (t !== frame) { frame = t; load += (drawnNow - load) * 0.3; drawnNow = 0; } }   // 매 프레임 처음에 부른다
const tickOf = (a) => { const r = light ? 14 : load < 8 ? 30 : load < 14 ? 24 : load < 22 ? 18 : 14; return a < 0.12 && load < 14 && !light ? Math.floor(a * 60) : 100 + Math.floor(a * (a > 0.7 ? r * 0.7 : r)); };
// part: 'dn' 바닥, 'up' 캐릭터 앞
export function drawFx(ctx, f, part, x, y, unit) {
  const L = LOOK[f.look] || LOOK.burst, draw = f.cast ? part === 'up' && L.ready : f.drop ? L[part === 'up' ? 'drop' : 'mark'] : L[part]; if (!draw) return;
  // 많이 겹치면(또는 "가벼운 효과"면) 터진 뒤의 흔적만 빨리 흐르게 한다. 빠르기는 효과가 처음 보일 때 정해 도중에 바뀌지 않는다
  let t = f.a; if (L.fine && !f.cast && !f.drop && t > 0.3) { t = 0.3 + (t - 0.3) * (f.fast ||= light ? 2.2 : load > 16 ? 1.6 : load > 10 ? 1.3 : 1); if (t >= f.d) return; }
  drawnNow++; const e = { x, y, k: t / f.d, a: t, rx: (f.r || 1) * unit, c: tone(f.col || '#ffffff'), n: f.n || 0, s: f.s || 1, q: f.q || 0, z: f.z || 9 };
  if (L.fine) { e.m = f.memo ||= {}; e.tick = tickOf(t + e.q % 1 / 30); }   // 여러 효과가 같은 프레임에 몰려 새로 그려지지 않게 저마다 어긋나게 한다
  if (L.fine && part === 'dn' && ctx.paste) {
    const s = sheetFor(f, f.drop ? 'mark' : 'dn'); s.at = performance.now(); if (s.tick !== e.tick) { s.tick = e.tick; s.d.clear(); s.d.globalAlpha = 1; g = s.d; draw({ ...e, x: LW / 2, y: LH / 2 }); }
    ctx.paste(s.d, H(x) - LW / 2, H(y) - LH / 2);
  } else { g = ctx; draw(e); }
  ctx.globalAlpha = 1;
}
// 날아가는 것. look이 없으면 직업의 기본 공격
export function drawShot(ctx, s, x, y, tx, ty, time) {
  g = ctx; const a = Math.atan2(ty - y, tx - x), c = tone(s.col);
  (SHOTS[s.look] || SHOTS.base)({ x, y, a, c, time });
  ctx.globalAlpha = 1;
}
// 두 곳을 잇는 효과: 번개, 영혼, 돌진 자국
export function drawLink(ctx, f, x, y, x2, y2) {
  g = ctx; const k = f.a / f.d, c = tone(f.col);
  (LINKS[f.look] || LINKS['연쇄번개'])({ x, y, x2, y2, k, c, a: f.a, q: f.q || 0 });
  ctx.globalAlpha = 1;
}
export function drawTrap(ctx, p, x, y, time) {
  g = ctx; disc(x, y, 8, INK, 4); disc(x, y - 0.5, 7, '#6b7893', 3.4); disc(x, y - 0.5, 5.4, '#232840', 2.6); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; shard(x + Math.cos(a) * 6.4, y + Math.sin(a) * 3.1, 3, 0.9, -Math.cos(a) * 0.3, WHITE); }
  const on = p.arm <= 0 && time * 3 % 1 < 0.5; disc(x, y - 1.5, 2, INK); disc(x, y - 1.5, 1.5, on ? FIRE[5] : BLOOD[3]);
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
export function drawZone(ctx, x, y, rx, k, col, safe) {   // safe: 들어가야 하는 원. 붉은색 대신 초록색
  g = ctx; const c = tone(col), R = tone(safe ? '#3fd86a' : '#ff4a30'); al(0.24); disc(x, y, rx, R[3], rx / 2); al(0.42); disc(x, y, rx * k, c[3], rx * k / 2); al(0.9); hoop(x, y, rx, rx / 2, 1, R[4]); hoop(x, y, rx * 0.93, rx * 0.465, 0.5, R[3], 0, TAU, 5); if (k > 0.05) hoop(x, y, rx * k, rx * k / 2, 0.5, c[5]);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + k * 1.2; line(x + Math.cos(a) * rx * 0.93, y + Math.sin(a) * rx * 0.465, x + Math.cos(a) * rx * 0.8, y + Math.sin(a) * rx * 0.4, R[4], 1); } ctx.globalAlpha = 1;
}
// 하늘에서 떨어지는 보스의 기술. kind: 박쥐는 불덩이, 나머지는 고드름
export function drawFall(ctx, x, y, col, fire) { g = ctx; const c = tone(col); if (fire) { blobs(Array.from({ length: 7 }, (_, i) => [x, y - i * 3.4, 5.4 - i * 0.7]), FIRE, 1); } else for (let j = 0; j < 36; j++) { const w = H(3.6 * j / 36), Y = H(y - j / 2); g.fillStyle = INK; g.fillRect(H(x) - w - 0.5, Y, w * 2 + 1, 0.5); g.fillStyle = c[4]; g.fillRect(H(x) - w, Y, w, 0.5); g.fillStyle = c[2]; g.fillRect(H(x), Y, w, 0.5); } }
// 몸에 붙어 있는 상태
export function auraShield(ctx, x, y, t, col, part) {
  g = ctx; const c = tone(col); y -= 12; if (part === 'dn') { al(0.6); hoop(x, y + 12, 14, 6.5, 0.5, c[4]); al(1); return; }
  al(0.13); disc(x, y, 15, c[4], 17); al(0.8); hoop(x, y, 15, 17, 0.5, c[4]); al(0.95); hoop(x, y, 14, 16, 1, c[5], 3.5, 4.5); hoop(x, y, 14, 16, 0.5, c[5], 0.4, 1);
  for (let i = 0; i < 3; i++) { const a = t * 1.6 + i / 3 * TAU, X = x + Math.cos(a) * 15.5, Y = y + Math.sin(a) * 5 + 2; if (Math.sin(a) < -0.2) continue; al(1); g.fillStyle = INK; g.fillRect(H(X) - 2, H(Y) - 2.5, 4, 5); g.fillStyle = c[3]; g.fillRect(H(X) - 1.5, H(Y) - 2, 3, 3.5); g.fillStyle = c[5]; g.fillRect(H(X) - 1.5, H(Y) - 2, 1, 3); g.fillStyle = GOLD[4]; dot(X - 0.5, Y - 1, GOLD[4], 2); } al(1);
}
// 봉인된 신전 바닥의 봉인 조각: 떠서 도는 금빛 수정과 빛기둥
export function drawShard(ctx, x, y, t) {
  g = ctx; const z = y - 9 + Math.sin(t * 3 + x) * 1.5, w = 1.5 + 3 * Math.abs(Math.cos(t * 2)); al(0.16); g.fillStyle = GOLD[4]; g.fillRect(H(x) - 4, H(y) - 44, 8, 44); al(0.8); hoop(x, y, 9, 4.5, 0.5, GOLD[4], 0, TAU, 2); al(1);
  for (let j = -14; j <= 14; j++) { const r = H(w * (1 - Math.abs(j) / 15)); g.fillStyle = INK; g.fillRect(H(x) - r - 0.5, H(z + j / 2), r * 2 + 1, 0.5); if (r > 0) { g.fillStyle = GOLD[j < 0 ? 5 : 4]; g.fillRect(H(x) - r, H(z + j / 2), r, 0.5); g.fillStyle = GOLD[j < 0 ? 3 : 2]; g.fillRect(H(x), H(z + j / 2), r, 0.5); } }
}
export function auraRock(ctx, x, y, t, left, part) {   // 둘레를 도는 바위. part로 몸의 뒤와 앞을 나눈다
  g = ctx; if (left < 1.5 && t * 8 % 1 < 0.4) return; for (let i = 0; i < 6; i++) { const a = t * 1.8 + i / 6 * TAU, s = Math.sin(a); if ((s < 0) !== (part === 'dn')) continue; const X = x + Math.cos(a) * 14, Y = y - 8 + s * 5 + Math.sin(t * 3 + i * 2) * 1.5 - i % 2 * 6, r = 2.6 + i % 3 * 0.6; disc(X, Y, r + 0.5, INK); disc(X, Y, r, EARTH[2]); disc(X - 0.6, Y - 0.6, r * 0.65, EARTH[4]); dot(X - 1, Y - 1.4, EARTH[5], 2); }
}
// 격투가의 연타: 발밑에 쌓인 만큼 불이 켜진다
export function auraHits(ctx, x, y, n, max, t, col) {
  g = ctx; const c = tone(col), full = n >= max; for (let i = 0; i < max; i++) { const a = Math.PI * (0.94 - 0.88 * i / (max - 1)), X = x + Math.cos(a) * 14, Y = y + 2 + Math.sin(a) * 7, on = i < n; al(on ? 1 : 0.35); disc(X, Y, 1.5, INK); disc(X, Y, 1, on ? full && t * 6 % 1 < 0.5 ? '#fff' : c[4] : c[1]); } ctx.globalAlpha = 1;
}
export function auraBuff(ctx, x, y, t, col) { g = ctx; const c = tone(col); al(0.75); hoop(x, y, 12, 6, 0.5, c[3]); hoop(x, y, 12, 6, 1, c[5], t * 2 % TAU, t * 2 % TAU + 1); hoop(x, y, 12, 6, 1, c[5], (t * 2 + Math.PI) % TAU, (t * 2 + Math.PI) % TAU + 1); for (let i = 0; i < 6; i++) { const k = (t * 0.8 + i * 0.37) % 1, X = x + Math.cos(i * 2.4) * 11; al(1 - k); g.fillStyle = c[4]; g.fillRect(H(X), H(y - k * 24), 0.5, 3); } al(1); }
export function marks(ctx, m, x, top, bw, t) {   // 몬스터 머리 위와 몸의 이상 상태
  g = ctx; if (m.stun > 0) for (let i = 0; i < 3; i++) { const a = t * 5 + i / 3 * TAU; star(x + Math.cos(a) * 7, top - 3 + Math.sin(a) * 2.4, 2.5, ZAP[4]); }
  if (m.paint) for (let i = 0; i < m.paint; i++) { const X = x - 6 + i * 3, c = ['#ff5a7a', '#ffc83a', '#6ad05a', '#3ab8e8', '#c07aff'][i]; disc(X, top + 5, 1.6, INK); disc(X, top + 5, 1.1, c); }   // 쌓인 색
  if (m.vuln > 0) { const X = H(x + bw / 2 + 4); for (let j = 0; j < 3; j++) { line(X - 2 + j * 0.5, top - 1 + j, X + 2 - j * 0.5, top - 1 + j, SHADE[4]); } }
  if (m.weak > 0) { const X = H(x - bw / 2 - 4); line(X, top - 4, X, top, BLOOD[4], 1); for (let j = 0; j < 3; j++) line(X - 2 + j, top + j - 0.5, X + 2 - j, top + j - 0.5, BLOOD[4]); }   // 공격력이 약해짐
}
export function ailments(ctx, m, x, y, w, t) { g = ctx; for (const d of m.dots) { const c = /독/.test(d.name || '') ? VENOM : /화염|용암|숨결|태초|정오/.test(d.name || '') ? FIRE : tone('#b060ff'), hot = c === FIRE; for (let i = 0; i < 4; i++) { const k = (t * 1.1 + i * 0.27 + m.ph) % 1; al(1 - k * 0.7); puff(x + Math.sin(i * 2.6 + m.ph) * w * 0.4, y - 2 - k * w, (hot ? 2.2 : 1.6) * (1 - k * 0.6), c, 1); } } if (m.slow > 0) for (let i = 0; i < 4; i++) { const a = i * 1.7 + m.ph; shard(x + Math.cos(a) * w * 0.42, y + Math.sin(a) * w * 0.14 + 1, 3 + i % 2 * 2, 1, Math.cos(a) * 0.3, ICE); } al(1); }
