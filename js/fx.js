// 스킬과 타격 효과 그림. 캐릭터와 같은 크기의 도트로, 색 단계(ramp)를 써서 그린다.
// 게임은 { t: 'fx', look: 스킬 이름, x, y, ... }만 남기고, 모양은 여기의 LOOK에서 정한다. 목록에 없는 이름은 기본 폭발로 보인다.
//   효과가 받는 값 e: x,y(발밑 화면 좌표) k(진행 0~1) a(흐른 시간) rx(범위의 가로 반지름) c(색 단계) n(몇 번째 타격) s(방향 1/-1) q(난수 씨앗)
import { ramp } from './ramp.js';
import fighter from './jobs/fighter-fx.js';
import painter from './jobs/painter-fx.js';
import bard from './jobs/bard-fx.js';
import fine from './fx-fine.js';
import { dots } from './dots.js';
import { Q } from './ground.js';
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
  // 전사
  '강타': { d: 0.42, dn: e => { cracks({ ...e, rx: 15 }, GOLD, 5); }, up: e => { slashAt(e, e.s > 0 ? -0.5 : Math.PI + 0.5, 20, 9, e.c, e.y - 9, e.s * 2.8); chips(e, 7, EARTH, 12, 13); } },
  '회전베기': { d: 0.45, dn: e => shock(e, DUST, 3), up: e => { spinBlades(e, 2, e.c); smoke(e, 7, DUST, e.rx * 0.8, 3); } },
  '돌진': { d: 0.4, up: e => { cross4(e, e.y - 9, 15, e.c); chips(e, 8, e.c, 9, 15); smoke(e, 6, DUST, 13, 4); } },
  '전투함성': { d: 0.8, dn: e => { for (const o of [0, 0.22, 0.44]) if (e.k > o) shock({ ...e, k: (e.k - o) / (1 - o) }, FIRE); }, up: e => { flames({ ...e, rx: 13 }, 12, FIRE, 26); motes(e, 8, GOLD, 30, 13); } },
  '방패 강타': { d: 0.42, up: e => { const s = Math.min(1, e.k * 5); al(out(e.k, 0.4)); hoop(e.x, e.y - 9, 14 * s, 14 * s, 1.5, e.c[3]); hoop(e.x, e.y - 9, 10 * s, 10 * s, 1, e.c[5]); al(1); cross4(e, e.y - 9, 13, e.c); chips(e, 8, WHITE, 8, 16); } },
  '수호의 방패': { d: 0.8, dn: e => rune({ ...e, rx: 20 }, e.c), up: e => { crest(e, e.c); motes(e, 10, e.c, 30, 14); } },
  '응징의 일격': { d: 0.6, dn: e => { flash(e, e.c[4]); cracks(e, e.c, 9); shock(e); }, up: e => { spikes(e, 11, e.c, 15); chips(e, 12, EARTH, 18); } },
  '피의 일격': { d: 0.45, up: e => { for (const i of [-1, 0, 1]) slashAt({ ...e, x: e.x + i * 4, k: Math.max(0, e.k - (i + 1) * 0.05) }, e.s > 0 ? -0.3 : Math.PI + 0.3, 17 + i * 2, 5, BLOOD, e.y - 9 + i * 4, e.s * 2.4); chips(e, 12, BLOOD, 13, 17); } },
  '대지 가르기': { d: 0.7, dn: e => { flash(e, FIRE[4]); cracks(e, FIRE, 11); shock(e, EARTH); }, up: e => { spikes(e, 15, EARTH, 17, e.rx * 0.9); chips(e, 14, EARTH, 22); } },
  '광폭화': { d: 0.8, dn: e => rune({ ...e, rx: 19 }, BLOOD, 19, 5, 3), up: e => { flames({ ...e, rx: 14 }, 18, BLOOD, 34); } },
  // 도적
  '급소찌르기': { d: 0.32, up: e => { const L = 24 * Math.min(1, e.k * 4); al(out(e.k, 0.4)); stroke(e.x - e.s * L, e.y - 9 - L * 0.2, e.x + e.s * L * 0.7, e.y - 9 + L * 0.14, 5, e.c); al(1); if (e.k < 0.6) star(e.x, e.y - 9, 9 * (1 - e.k), e.c[4]); chips(e, 5, e.c, 6, 12); } },
  '연속베기': { d: 0.24, up: e => flurry(e, e.c, e.n) },
  '그림자걸음': { d: 0.4, up: e => { smoke(e, 8, SHADE, 12, 9); slashAt(e, e.s > 0 ? 0.4 : Math.PI - 0.4, 17, 6, e.c, e.y - 9, -e.s * 2.4); } },
  '칼날폭풍': { d: 0.5, dn: e => shock(e, e.c, 5), up: e => { spinBlades(e, 4, e.c, 1.6); al(out(e.k, 0.6)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + e.k * 8 * e.s, r = e.rx * ease(e.k); knife(e.x + Math.cos(a) * r, e.y - 8 + Math.sin(a) * r / 2, a); } al(1); } },
  '그림자 베기': { d: 0.45, up: e => { smoke(e, 9, SHADE, 14, 10); for (const a of [0.65, 2.5]) { const L = 21 * Math.min(1, e.k * 4); al(out(e.k, 0.4)); stroke(e.x - Math.cos(a) * L, e.y - 9 - Math.sin(a) * L, e.x + Math.cos(a) * L, e.y - 9 + Math.sin(a) * L, 5, e.c); } al(1); } },
  '은신': { d: 0.7, up: e => { smoke(e, 13, SHADE, 17, 18); motes(e, 8, SHADE, 26, 12); } },
  '천 개의 칼날': { d: 0.26, up: e => { flurry(e, e.c, e.n); const a = rnd(e.n + 2) * TAU, r = 17 * (1 - ease(e.k)); knife(e.x - Math.cos(a) * r, e.y - 9 - Math.sin(a) * r, a); } },
  '강철 화살': { d: 0.35, up: e => { cross4(e, e.y - 9, 11, WHITE); chips(e, 7, WHITE, 8, 13); } },
  '폭발 덫': { d: 0.6, dn: e => { flash(e, FIRE[5]); shock(e, FIRE); }, up: e => { flames(e, 18, FIRE, 22); chips(e, 12, EARTH, 24); } },
  '화살비': { d: 0.35, fall: 0.3, dn: e => shock({ ...e, rx: e.rx * 0.9 }, DUST, 4), up: e => { for (let i = 0; i < 11; i++) { const a = rnd(e.q + i) * TAU, r = Math.sqrt(rnd(e.q + i * 3)) * e.rx, h = Math.max(0, 1 - e.k * 3.2 + rnd(e.q + i * 7) * 0.5) * 70; al(h > 0 ? 1 : out(e.k, 0.6)); arrow(e.x + Math.cos(a) * r - h * 0.25, e.y + Math.sin(a) * r / 2 - h - 3, 1.32); } al(1); } },
  // 마법사
  '화염구': { d: 0.55, dn: e => { flash(e, FIRE[5]); shock(e, FIRE); }, up: e => { flames(e, 20, FIRE, 20); chips(e, 9, FIRE, 18); } },
  '얼음창': { d: 0.6, up: e => { spikes({ ...e, rx: 11 }, 6, ICE, 14); chips(e, 9, ICE, 13, 15); } },
  '운석': { d: 0.75, fall: 0.3, drop: e => { const h = (1 - e.k) * 120, x = e.x + h * 0.35, y = e.y - h - 5; blobs(Array.from({ length: 8 }, (_, i) => [x + i * 1.9 + Math.sin(e.a * 40 + i) * 0.8, y - i * 4.6, 7.6 - i * 0.85]), FIRE, 1, 0.8); disc(x, y, 7.5, INK); disc(x, y, 7, EARTH[1]); disc(x - 1.4, y - 1, 5.2, EARTH[2]); disc(x - 2.4, y - 2.4, 2.4, EARTH[3]); line(x - 3, y + 3, x + 1, y, FIRE[4], 1); line(x + 1, y, x + 5, y + 1, FIRE[4], 1); }, dn: e => { flash(e, FIRE[5], 0.45); cracks(e, FIRE, 10); shock(e, FIRE); }, up: e => { flames(e, 17, FIRE, 28); chips(e, 16, EARTH, 32, e.rx, 3); } },
  '용암 분출': { d: 0.8, fall: 0.3, drop: e => rune({ ...e, k: e.k * 0.6 }, FIRE), dn: e => { al(out(e.k, 0.6)); const r = e.rx * 0.8 * Math.min(1, e.k * 5); disc(e.x, e.y, r, FIRE[1], r / 2); disc(e.x, e.y, r * 0.86, FIRE[3], r * 0.43); disc(e.x, e.y, r * 0.5, FIRE[5], r * 0.25); al(1); }, up: e => { for (let i = 0; i < 5; i++) { const x = e.x + (i - 2) * e.rx * 0.3, h = (30 - Math.abs(i - 2) * 7) * Math.sin(Math.PI * Math.min(1, e.k * 1.2)); blobs(Array.from({ length: 14 }, (_, j) => [x + Math.sin(e.a * 20 + j * 0.5 + i) * 1.1, e.y + Math.abs(i - 2) * -1.5 + 3 - h * j / 14, 5 - j * 0.27, 0.6]), FIRE, 1, 1.2); } chips(e, 14, FIRE, 34); } },
  '빙하 폭풍': { d: 0.5, fall: 0.3, drop: e => rune({ ...e, k: e.k * 0.6 }, ICE), dn: e => shock(e, ICE, 2), up: e => { spikes({ ...e, q: e.q + e.n }, 9, ICE, 15); al(out(e.k, 0.5)); for (let i = 0; i < 18; i++) { const a = i * 2.4 + e.a * 7, r = e.rx * (0.3 + 0.7 * rnd(e.q + i)), y = e.y - rnd(e.q + i * 3) * 26 + Math.sin(a) * r / 2; i % 4 ? dot(e.x + Math.cos(a) * r, y, '#fff', 2) : star(e.x + Math.cos(a) * r, y, 2.5, ICE[4]); } al(1); } },
  '쇠약의 저주': { d: 0.8, fall: 0.3, drop: e => rune({ ...e, k: e.k * 0.6 }, SHADE, e.rx, 5), dn: e => { al(0.4 * out(e.k, 0.4)); disc(e.x, e.y, e.rx, SHADE[1], e.rx / 2); al(1); rune(e, SHADE, e.rx, 5, -2); }, up: e => { wisps(e, 6, tone('#b060ff')); al(out(e.k, 0.5)); skull(e.x, e.y - 14 - e.k * 12, 1); al(1); } },
  '해골 소환': { d: 0.8, dn: e => rune(e, tone('#b060ff'), e.rx, 5, 2), up: e => { wisps(e, 6, tone('#b060ff')); chips(e, 10, tone('#d2c4a4'), 20); } },
  // 성직자
  '신성타격': { d: 0.45, up: e => { star(e.x, e.y - 9, 14 * (1 - e.k), GOLD[4]); al(out(e.k, 0.3)); hoop(e.x, e.y - 9, 12 * ease(e.k), 12 * ease(e.k), 1, GOLD[4]); al(1); motes({ ...e, y: e.y - 4 }, 7, GOLD, 14, 10); } },
  '치유': { d: 0.9, dn: e => rune({ ...e, rx: 17 }, HEAL, 17, 4), up: e => { pillar(e, 11, 46, HEAL, 1); for (let i = 0; i < 6; i++) { const t = (e.k + rnd(i + e.q)) % 1, x = e.x + (rnd(e.q + i * 3) - 0.5) * 26, y = e.y - t * 30; al((1 - t) * out(e.k, 0.7)); g.fillStyle = INK; g.fillRect(H(x) - 2, H(y) - 1, 4, 2); g.fillRect(H(x) - 1, H(y) - 2, 2, 4); g.fillStyle = HEAL[5]; g.fillRect(H(x) - 1.5, H(y) - 0.5, 3, 1); g.fillRect(H(x) - 0.5, H(y) - 1.5, 1, 3); } al(1); } },
  '축복': { d: 0.9, dn: e => rune({ ...e, rx: 20 }, GOLD), up: e => { pillar(e, 13, 70, GOLD, 1); feathers(e, 7); motes(e, 9, GOLD, 34, 15); } },
  '심판': { d: 0.65, fall: 0.3, drop: e => { rune({ ...e, k: e.k * 0.6 }, GOLD); holySword(e.x, e.y - 34 - (1 - ease(e.k)) * 50, 1); }, dn: e => { flash(e, GOLD[5], 0.45); shock(e, GOLD); cracks(e, GOLD, 7); }, up: e => { al(out(e.k, 0.45)); holySword(e.x, e.y - 14, 1); al(1); pillar({ ...e, k: Math.min(1, e.k * 1.3) }, 7, 150, GOLD); chips(e, 10, GOLD, 18); } },
  '빛의 장막': { d: 0.8, dn: e => rune({ ...e, rx: 20 }, e.c, 20, 8), up: e => { pillar(e, 14, 52, e.c, 1); feathers(e, 6); } },
  '성스러운 파동': { d: 0.7, dn: e => { flash(e, e.c[5]); for (const o of [0, 0.18, 0.36]) if (e.k > o) shock({ ...e, k: (e.k - o) / (1 - o) }, o === 0.18 ? GOLD : e.c); }, up: e => { feathers({ ...e }, 9, e.rx * 0.8); motes(e, 14, e.c, 24); } },
  '천상의 빛': { d: 0.9, fall: 0.3, drop: e => rune({ ...e, k: e.k * 0.6 }, GOLD, e.rx, 8), dn: e => { flash(e, '#fff', 0.5); shock(e, GOLD); rune(e, GOLD, e.rx, 8); }, up: e => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.4; pillar({ ...e, x: e.x + Math.cos(a) * e.rx * 0.62, y: e.y + Math.sin(a) * e.rx * 0.31, k: Math.min(1, e.k + rnd(i) * 0.1) }, 4, 160, GOLD); } pillar(e, 9, 170, e.c); feathers(e, 9, e.rx * 0.7); } },
  '성스러운 강타': { d: 0.5, dn: e => { shock({ ...e, rx: 20 }, GOLD); cracks({ ...e, rx: 17 }, GOLD, 6); }, up: e => { pillar(e, 6, 60, GOLD); cross4(e, e.y - 9, 17, GOLD); chips(e, 9, GOLD, 14, 16); } },
  '신성 지대': { d: 0.7, dn: e => { al(0.3 * out(e.k, 0.4)); disc(e.x, e.y, e.rx, GOLD[4], e.rx / 2); al(1); rune(e, GOLD, e.rx, 4, 0.8); }, up: e => motes(e, 18, GOLD, 26) },
  '빛의 돌격': { d: 0.5, dn: e => shock({ ...e, rx: 22 }, GOLD), up: e => { cross4(e, e.y - 9, 20, GOLD); feathers(e, 6, 15); chips(e, 9, GOLD, 12, 18); } },
  // 3차 전사
  '방벽 돌진': { d: 0.5, dn: e => shock({ ...e, rx: 22 }, e.c), up: e => { crest({ ...e, k: Math.min(1, e.k * 1.2) }, e.c); cross4(e, e.y - 9, 18, e.c); smoke(e, 7, DUST, 15, 4); } },
  '무쇠 파동': { d: 0.7, dn: e => { flash(e, WHITE[4]); for (const o of [0, 0.15, 0.3]) if (e.k > o) shock({ ...e, k: (e.k - o) / (1 - o) }, o === 0.15 ? e.c : WHITE); }, up: e => { chips(e, 16, WHITE, 16); smoke(e, 8, DUST, e.rx * 0.8, 4); } },
  '성채의 심판': { d: 0.8, dn: e => { flash(e, e.c[5], 0.45); cracks(e, e.c, 11); shock(e); }, up: e => { spikes(e, 16, WHITE, 19, e.rx * 0.95); pillar(e, 8, 130, e.c); chips(e, 14, EARTH, 24); } },
  '상처 벌리기': { d: 0.3, up: e => { flurry(e, BLOOD, e.n * 2); chips(e, 8, BLOOD, 12, 15); } },
  '피의 소용돌이': { d: 0.5, dn: e => shock(e, BLOOD, 4), up: e => { spinBlades({ ...e, q: e.q + e.n }, 3, BLOOD, 1.5); chips(e, 9, BLOOD, 16); } },
  '붉은 종말': { d: 0.8, dn: e => { flash(e, BLOOD[5], 0.45); cracks(e, BLOOD, 12); shock(e, BLOOD); }, up: e => { flames(e, 20, BLOOD, 34); chips(e, 16, BLOOD, 28); } },
  // 3차 도적
  '어둠 찌르기': { d: 0.45, up: e => { smoke(e, 10, SHADE, 15, 12); const L = 26 * Math.min(1, e.k * 4); al(out(e.k, 0.4)); stroke(e.x - e.s * L, e.y - 9, e.x + e.s * L, e.y - 9, 6, e.c); al(1); star(e.x, e.y - 9, 11 * (1 - e.k), e.c[4]); } },
  '그믐 난무': { d: 0.26, up: e => { flurry(e, e.c, e.n); slashAt(e, e.n * 1.9, 18, 5, SHADE); } },
  '달을 삼킨 칼': { d: 0.7, fall: 0.3, drop: e => { al(Math.min(1, e.k * 3)); disc(e.x, e.y - 34, 9, SHADE[1]); hoop(e.x, e.y - 34, 9, 9, 1, GOLD[4]); al(1); }, dn: e => { al(0.45 * out(e.k, 0.4)); disc(e.x, e.y, e.rx, SHADE[1], e.rx / 2); al(1); shock(e); }, up: e => { slashAt(e, e.s > 0 ? -0.4 : Math.PI + 0.4, 27, 11, e.c, e.y - 10, e.s * 3); smoke(e, 9, SHADE, 17, 12); } },
  '회오리 화살': { d: 0.45, up: e => { gust(e, GALE, 14); cross4(e, e.y - 9, 11, WHITE); } },
  '바람길 사격': { d: 0.4, up: e => gust(e, GALE, 11) },
  '폭풍의 눈': { d: 0.45, fall: 0.3, drop: e => rune({ ...e, k: e.k * 0.6 }, GALE), dn: e => shock(e, GALE, 3), up: e => { gust(e, GALE, e.rx * 0.9); for (let i = 0; i < 7; i++) { const a = rnd(e.q + i) * TAU, r = Math.sqrt(rnd(e.q + i * 3)) * e.rx, h = Math.max(0, 1 - e.k * 3.2 + rnd(e.q + i * 7) * 0.5) * 70; al(h > 0 ? 1 : out(e.k, 0.6)); arrow(e.x + Math.cos(a) * r - h * 0.25, e.y + Math.sin(a) * r / 2 - h - 3, 1.32); } al(1); } },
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
  // 3차 마법사
  '타오르는 숨결': { d: 0.7, dn: e => { flash(e, FIRE[5]); cracks(e, FIRE, 8); shock(e, FIRE); }, up: e => { flames(e, 24, FIRE, 30); chips(e, 12, FIRE, 24); } },
  '서리 결박': { d: 0.8, fall: 0.3, drop: e => rune({ ...e, k: e.k * 0.6 }, ICE), dn: e => { flash(e, ICE[5]); rune(e, ICE, e.rx, 6, -1); }, up: e => { spikes(e, 15, ICE, 20, e.rx * 0.95); chips(e, 10, ICE, 16); } },
  '원혼 폭풍': { d: 0.5, fall: 0.3, drop: e => rune({ ...e, k: e.k * 0.6 }, SHADE, e.rx, 5), dn: e => shock(e, SHADE, 2), up: e => wisps({ ...e, a: e.a + e.n }, 7, e.c) },
  '망자의 손아귀': { d: 0.8, fall: 0.3, drop: e => rune({ ...e, k: e.k * 0.6 }, VENOM, e.rx, 5), dn: e => { al(0.4 * out(e.k, 0.4)); disc(e.x, e.y, e.rx, SHADE[1], e.rx / 2); al(1); shock(e, SHADE); }, up: e => { spikes(e, 12, tone('#a8b89a'), 17); smoke(e, 8, SHADE, e.rx * 0.7, 8); } },
  '저승의 문': { d: 1, fall: 0.3, drop: e => rune({ ...e, k: e.k * 0.6 }, e.c, e.rx, 5), dn: e => { al(0.6 * out(e.k, 0.5)); disc(e.x, e.y, e.rx, INK, e.rx / 2); al(1); rune(e, e.c, e.rx, 8, -2.4); }, up: e => { pillar(e, 13, 110, SHADE, 1); wisps(e, 9, e.c); al(out(e.k, 0.5)); for (const i of [-1, 0, 1]) skull(e.x + i * 15, e.y - 14 - e.k * (18 + i * 4), 1); al(1); } },
  // 3차 성직자
  '여명의 빛': { d: 0.7, fall: 0.3, drop: e => rune({ ...e, k: e.k * 0.6 }, GOLD), dn: e => { flash(e, GOLD[5], 0.45); shock(e, GOLD); }, up: e => { pillar(e, 11, 130, GOLD, 1); motes(e, 14, GOLD, 30); } },
  '은총의 비': { d: 0.5, fall: 0.3, drop: e => rune({ ...e, k: e.k * 0.6 }, e.c, e.rx, 8), dn: e => shock(e, e.c, 3), up: e => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + e.n, r = e.rx * 0.6; pillar({ ...e, x: e.x + Math.cos(a) * r, y: e.y + Math.sin(a) * r / 2 }, 2.5, 100, e.c); } motes(e, 9, HEAL, 22); } },
  '첫 새벽': { d: 1, fall: 0.3, drop: e => rune({ ...e, k: e.k * 0.6 }, GOLD, e.rx, 8), dn: e => { flash(e, '#fff', 0.55); shock(e, GOLD); rune(e, GOLD, e.rx, 8); }, up: e => { pillar(e, 19, 180, GOLD); feathers(e, 14, e.rx * 0.8); motes(e, 16, GOLD, 40); } },
  '서광 돌파': { d: 0.5, dn: e => shock({ ...e, rx: 24 }, GOLD), up: e => { cross4(e, e.y - 9, 22, GOLD); pillar(e, 5, 70, GOLD); chips(e, 11, GOLD, 14, 20); } },
  '빛의 고리': { d: 0.5, dn: e => { shock(e, GOLD); rune(e, GOLD, e.rx, 8, 3); }, up: e => { spinBlades(e, 2, GOLD, 1.2); motes(e, 8, GOLD, 22); } },
  '태양 내리치기': { d: 0.8, dn: e => { flash(e, GOLD[5], 0.5); cracks(e, GOLD, 10); shock(e, FIRE); }, up: e => { al(out(e.k, 0.45)); holySword(e.x, e.y - 14, 1); al(1); flames(e, 14, FIRE, 24); pillar(e, 9, 150, GOLD); } },
  // 1차
  '내려찍기': { d: 0.45, dn: e => cracks({ ...e, rx: 18 }, FIRE, 7), up: e => { slashAt(e, Math.PI / 2, 19, 9, e.c, e.y - 12, 2.6); chips(e, 9, EARTH, 14, 14); } },
  '땅울림': { d: 0.6, dn: e => { for (const o of [0, 0.15, 0.3]) if (e.k > o) shock({ ...e, k: (e.k - o) / (1 - o) }, o === 0.15 ? EARTH : DUST); }, up: e => { spikes(e, 9, EARTH, 10); smoke(e, 7, DUST, e.rx * 0.8, 4); } },
  '발목 긋기': { d: 0.35, up: e => { slashAt(e, e.s > 0 ? 0.6 : Math.PI - 0.6, 18, 6, e.c, e.y - 3, e.s * 2.4); chips(e, 6, BLOOD, 7, 13); } },
  '독 단지': { d: 0.7, fall: 0.3, drop: e => { const h = (1 - e.k) * 40 + 4; disc(e.x - e.s * h * 0.5, e.y - h, 4, INK); disc(e.x - e.s * h * 0.5, e.y - h, 3.4, EARTH[3]); disc(e.x - e.s * h * 0.5, e.y - h - 2, 1.8, VENOM[4]); }, dn: e => { al(0.5 * out(e.k, 0.4)); disc(e.x, e.y, e.rx * 0.9, VENOM[2], e.rx * 0.45); al(1); shock(e, VENOM); }, up: e => { smoke(e, 10, VENOM, e.rx * 0.8, 14); chips(e, 9, EARTH, 14); } },
  '마력탄': { d: 0.45, up: e => { const r = 13 * ease(e.k); al(out(e.k, 0.3)); hoop(e.x, e.y - 9, r, r, 1.5, e.c[4]); al(1); star(e.x, e.y - 9, 13 * (1 - e.k), e.c[5]); chips({ ...e, y: e.y - 5 }, 8, e.c, 10, 15); } },
  '서리 고리': { d: 0.7, dn: e => { flash(e, ICE[5]); for (const o of [0, 0.15, 0.3]) if (e.k > o) shock({ ...e, k: (e.k - o) / (1 - o) }, o === 0.15 ? WHITE : ICE); }, up: e => { spikes(e, 12, ICE, 12, e.rx * 0.95); motes(e, 9, ICE, 16); } },
  '마력 보호막': { d: 0.8, dn: e => rune({ ...e, rx: 20 }, e.c, 20, 6), up: e => { const r = 18 * Math.min(1, e.k * 4); al(0.3 * out(e.k, 0.5)); disc(e.x, e.y - 11, r, e.c[4]); al(out(e.k, 0.5)); hoop(e.x, e.y - 11, r, r, 1, e.c[5]); al(1); motes(e, 9, e.c, 28, 14); } },
  '빛의 낙인': { d: 0.6, up: e => { rune({ ...e, y: e.y - 9, rx: 12 }, GOLD, 12, 4, 3); star(e.x, e.y - 9, 15 * (1 - e.k), GOLD[5]); motes(e, 6, GOLD, 18, 10); } },
  '빛무리': { d: 0.5, fall: 0.3, drop: e => rune({ ...e, k: e.k * 0.6 }, GOLD), dn: e => shock(e, GOLD, 3), up: e => { for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + e.n * 0.8, r = e.rx * 0.55; pillar({ ...e, x: e.x + Math.cos(a) * r, y: e.y + Math.sin(a) * r / 2 }, 2.2, 80, GOLD); } motes(e, 8, GOLD, 20); } },
  '수련의 기도': { d: 0.9, dn: e => rune({ ...e, rx: 19 }, GOLD, 19, 8, 2.4), up: e => { pillar(e, 10, 56, e.c, 1); motes(e, 12, WHITE, 32, 14); } },
  // 4차 전사
  '성문 강타': { d: 0.55, dn: e => { shock({ ...e, rx: 26 }, e.c); cracks({ ...e, rx: 22 }, e.c, 8); }, up: e => { crest({ ...e, k: Math.min(1, e.k * 1.2) }, e.c); cross4(e, e.y - 9, 22, WHITE); chips(e, 12, EARTH, 18, 20); } },
  '무너지는 성벽': { d: 0.8, dn: e => { flash(e, WHITE[4]); cracks(e, WHITE, 12); shock(e, EARTH); }, up: e => { spikes(e, 13, EARTH, 15); chips(e, 24, WHITE, 30, e.rx, 4); smoke(e, 11, DUST, e.rx * 0.9, 6); } },
  '천년 요새': { d: 1, dn: e => { flash(e, e.c[5], 0.5); rune(e, e.c, e.rx, 8); for (const o of [0, 0.15, 0.3]) if (e.k > o) shock({ ...e, k: (e.k - o) / (1 - o) }, o === 0.15 ? GOLD : e.c); }, up: e => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; pillar({ ...e, x: e.x + Math.cos(a) * e.rx * 0.8, y: e.y + Math.sin(a) * e.rx * 0.4 }, 5, 90, e.c); } spikes(e, 18, WHITE, 24, e.rx * 0.95); crest(e, e.c); } },
  '핏빛 도약': { d: 0.5, dn: e => { cracks({ ...e, rx: 24 }, BLOOD, 9); shock({ ...e, rx: 24 }, BLOOD); }, up: e => { slashAt(e, Math.PI / 2, 25, 11, BLOOD, e.y - 13, e.s * 3); chips(e, 15, BLOOD, 18, 22); } },
  '적월 난무': { d: 0.45, dn: e => { al(0.25 * out(e.k, 0.4)); disc(e.x, e.y, e.rx, BLOOD[3], e.rx / 2); al(1); shock(e, BLOOD, 3); }, up: e => { spinBlades({ ...e, q: e.q + e.n }, 4, BLOOD, 1.7); flurry(e, FIRE, e.n * 3); chips(e, 10, BLOOD, 20); } },
  '전장의 종언': { d: 1, dn: e => { flash(e, BLOOD[5], 0.5); cracks(e, FIRE, 15); for (const o of [0, 0.15, 0.3]) if (e.k > o) shock({ ...e, k: (e.k - o) / (1 - o) }, o === 0.15 ? FIRE : BLOOD); }, up: e => { flames(e, 26, BLOOD, 44); pillar(e, 14, 170, BLOOD); chips(e, 20, BLOOD, 36); } },
  // 4차 도적
  '월식 걸음': { d: 0.55, dn: e => { al(0.5 * out(e.k, 0.4)); disc(e.x, e.y, 22, SHADE[1], 11); al(1); hoop(e.x, e.y, 22 * ease(e.k), 11 * ease(e.k), 1, GOLD[4]); }, up: e => { smoke(e, 11, SHADE, 17, 13); for (const a of [0.4, 2.74]) { const L = 27 * Math.min(1, e.k * 4); al(out(e.k, 0.4)); stroke(e.x - Math.cos(a) * L, e.y - 9 - Math.sin(a) * L, e.x + Math.cos(a) * L, e.y - 9 + Math.sin(a) * L, 6, e.c); } al(1); star(e.x, e.y - 9, 13 * (1 - e.k), GOLD[5]); } },
  '빛을 벤 자리': { d: 0.28, up: e => { flurry(e, e.c, e.n); flurry(e, WHITE, e.n + 4); slashAt(e, e.n * 2.3, 21, 6, e.c); } },
  '그림자 장례': { d: 0.9, fall: 0.3, drop: e => { al(Math.min(1, e.k * 3)); disc(e.x, e.y - 40, 12, INK); hoop(e.x, e.y - 40, 12, 12, 1.5, GOLD[5]); al(1); rune({ ...e, k: e.k * 0.6 }, SHADE, e.rx, 5); }, dn: e => { al(0.6 * out(e.k, 0.5)); disc(e.x, e.y, e.rx, INK, e.rx / 2); al(1); shock(e); rune(e, SHADE, e.rx, 5, -2.4); }, up: e => { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, h = 46 * (1 - ease(Math.min(1, e.k * 2.4))); al(out(e.k, 0.6)); knife(e.x + Math.cos(a) * e.rx * 0.6, e.y - 7 - h + Math.sin(a) * e.rx * 0.3, Math.PI / 2); } al(1); slashAt(e, e.s > 0 ? -0.4 : Math.PI + 0.4, 30, 12, e.c, e.y - 12, e.s * 3.4); smoke(e, 10, SHADE, e.rx * 0.8, 16); } },
  '벼락 화살': { d: 0.5, dn: e => shock({ ...e, rx: 20 }, ZAP), up: e => { bolt(e.x + 8, e.y - 130, e.x, e.y - 6, ZAP, Math.floor(e.a * 25) + e.q, 1.6 * (1 - e.k)); cross4(e, e.y - 9, 16, e.c); chips(e, 10, ZAP, 14, 18); } },
  '하늘을 덮는 화살': { d: 0.45, fall: 0.3, drop: e => rune({ ...e, k: e.k * 0.6 }, e.c, e.rx, 8), dn: e => shock(e, e.c, 3), up: e => { for (let i = 0; i < 15; i++) { const a = rnd(e.q + e.n + i) * TAU, r = Math.sqrt(rnd(e.q + e.n + i * 3)) * e.rx, h = Math.max(0, 1 - e.k * 3.2 + rnd(e.q + i * 7) * 0.5) * 80; al(h > 0 ? 1 : out(e.k, 0.6)); arrow(e.x + Math.cos(a) * r - h * 0.25, e.y + Math.sin(a) * r / 2 - h - 3, 1.32, ZAP); } al(1); if (e.n % 2) bolt(e.x + 5, e.y - 120, e.x + (rnd(e.n) - 0.5) * e.rx, e.y, ZAP, Math.floor(e.a * 25) + e.n, 1); gust(e, GALE, e.rx * 0.8); } },
  // 4차 마법사
  '태초의 불': { d: 0.85, dn: e => { flash(e, FIRE[5], 0.5); cracks(e, FIRE, 11); for (const o of [0, 0.15, 0.3]) if (e.k > o) shock({ ...e, k: (e.k - o) / (1 - o) }, o === 0.15 ? GOLD : FIRE); }, up: e => { flames(e, 28, FIRE, 40); pillar(e, 7, 110, FIRE); chips(e, 14, FIRE, 32); } },
  '만년설': { d: 0.5, fall: 0.3, drop: e => rune({ ...e, k: e.k * 0.6 }, ICE, e.rx, 6), dn: e => { al(0.35 * out(e.k, 0.4)); disc(e.x, e.y, e.rx, ICE[5], e.rx / 2); al(1); shock(e, ICE, 2); }, up: e => { spikes({ ...e, q: e.q + e.n * 3 }, 13, ICE, 22, e.rx * 0.95); al(out(e.k, 0.5)); for (let i = 0; i < 16; i++) { const a = i * 2.4 + e.a * 6, r = e.rx * (0.3 + 0.7 * rnd(e.q + i)); star(e.x + Math.cos(a) * r, e.y - rnd(e.q + i * 3) * 34 + Math.sin(a) * r / 2, i % 3 ? 1.2 : 3, ICE[4]); } al(1); } },
  '별무리 낙하': { d: 1, fall: 0.3, drop: e => { rune({ ...e, k: e.k * 0.6 }, GOLD, e.rx, 8); for (let i = 0; i < 5; i++) { const h = (1 - e.k) * (90 + i * 22), x = e.x + (i - 2) * e.rx * 0.32 + h * 0.4, y = e.y - h; al(0.7); line(x, y, x + 13, y - 32, GOLD[4], 1.5); al(1); star(x, y, 7, GOLD[5]); disc(x, y, 2.6, '#fff'); } }, dn: e => { flash(e, GOLD[5], 0.5); cracks(e, GOLD, 12); shock(e, GOLD); rune(e, GOLD, e.rx, 8, 2.4); }, up: e => { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + e.q, r = e.rx * ease(e.k) * 0.9; al(out(e.k, 0.5)); star(e.x + Math.cos(a) * r, e.y - 6 - Math.sin(e.k * Math.PI) * 18 + Math.sin(a) * r / 2, 6 * (1 - e.k) + 1, i % 3 ? GOLD[4] : ICE[4]); } al(1); pillar(e, 12, 170, GOLD); chips(e, 16, GOLD, 30); } },
  '혼불 행렬': { d: 0.5, fall: 0.3, drop: e => rune({ ...e, k: e.k * 0.6 }, e.c, e.rx, 5), dn: e => shock(e, e.c, 2), up: e => { wisps({ ...e, a: e.a + e.n * 0.9 }, 9, e.c); motes(e, 8, SHADE, 30); } },
  '망자의 왕좌': { d: 1.1, fall: 0.3, drop: e => rune({ ...e, k: e.k * 0.6 }, e.c, e.rx, 5), dn: e => { al(0.65 * out(e.k, 0.5)); disc(e.x, e.y, e.rx, INK, e.rx / 2); al(1); cracks(e, e.c, 12); rune(e, e.c, e.rx, 8, -2.4); }, up: e => { spikes(e, 16, tone('#a8b89a'), 26, e.rx * 0.9); pillar(e, 16, 140, SHADE, 1); wisps(e, 8, e.c); al(out(e.k, 0.5)); for (let i = 0; i < 5; i++) skull(e.x + (i - 2) * 14, e.y - 16 - (2 - Math.abs(i - 2)) * 7 - e.k * 14, 1); al(1); } },
  // 4차 성직자
  '축복받은 창': { d: 0.6, dn: e => shock({ ...e, rx: 22 }, GOLD), up: e => { al(out(e.k, 0.4)); holySword(e.x, e.y - 15, 1); al(1); star(e.x, e.y - 9, 20 * (1 - e.k), GOLD[5]); feathers(e, 7, 15); } },
  '빛의 성가': { d: 0.55, fall: 0.3, drop: e => rune({ ...e, k: e.k * 0.6 }, e.c, e.rx, 8), dn: e => { shock(e, e.n % 2 ? GOLD : e.c); rune(e, GOLD, e.rx * 0.7, 6, -2); }, up: e => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + e.n * 0.5, r = e.rx * 0.65; pillar({ ...e, x: e.x + Math.cos(a) * r, y: e.y + Math.sin(a) * r / 2 }, 3, 120, e.n % 2 ? GOLD : e.c); } motes(e, 10, HEAL, 26); feathers(e, 4, e.rx * 0.6); } },
  '하늘문': { d: 1.1, fall: 0.3, drop: e => { rune({ ...e, k: e.k * 0.6 }, GOLD, e.rx, 8); al(e.k); hoop(e.x, e.y - 90, 26, 9, 1.5, GOLD[5]); hoop(e.x, e.y - 90, 20, 7, 1, '#fff'); al(1); }, dn: e => { flash(e, '#fff', 0.6); for (const o of [0, 0.15, 0.3]) if (e.k > o) shock({ ...e, k: (e.k - o) / (1 - o) }, o === 0.15 ? WHITE : GOLD); rune(e, GOLD, e.rx, 12); }, up: e => { pillar(e, 26, 200, GOLD); for (const s of [-1, 1]) pillar({ ...e, x: e.x + s * e.rx * 0.7 }, 5, 150, e.c); feathers(e, 18, e.rx * 0.9); motes(e, 18, GOLD, 50); } },
  '일출 돌격': { d: 0.55, dn: e => { shock({ ...e, rx: 27 }, FIRE); cracks({ ...e, rx: 22 }, GOLD, 8); }, up: e => { cross4(e, e.y - 9, 25, GOLD); flames({ ...e, rx: 18 }, 14, FIRE, 26); chips(e, 12, GOLD, 18, 24); } },
  '불타는 왕관': { d: 0.5, dn: e => { shock(e, FIRE); rune(e, GOLD, e.rx, 12, 3); }, up: e => { spinBlades({ ...e, q: e.q + e.n }, 3, FIRE, 1.3); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + e.a * 3 + e.n; flames({ ...e, q: e.q + i, x: e.x + Math.cos(a) * e.rx * 0.85, y: e.y + Math.sin(a) * e.rx * 0.42, rx: 5 }, 4, FIRE, 13); } } },
  '정오의 심판': { d: 1, dn: e => { flash(e, GOLD[5], 0.55); cracks(e, FIRE, 13); for (const o of [0, 0.15, 0.3]) if (e.k > o) shock({ ...e, k: (e.k - o) / (1 - o) }, o === 0.15 ? FIRE : GOLD); }, up: e => { al(out(e.k, 0.5)); disc(e.x, e.y - 58, 13, FIRE[3]); disc(e.x, e.y - 58, 11, GOLD[4]); disc(e.x, e.y - 58, 7, '#fff'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + e.a * 2; line(e.x + Math.cos(a) * 15, e.y - 58 + Math.sin(a) * 15, e.x + Math.cos(a) * (19 + i % 2 * 5), e.y - 58 + Math.sin(a) * (19 + i % 2 * 5), GOLD[4], 1); } al(1); pillar(e, 11, 58, GOLD); flames(e, 20, FIRE, 32); chips(e, 14, GOLD, 26); } },
  // 공통
  link: { d: 0.7, dn: e => { shock(e, GOLD); rune(e, GOLD, e.rx * 0.8, 6, 3); }, up: e => motes(e, 12, GOLD, 34, 12) },   // 연계가 이어질 때 발밑의 금빛 고리
  hit: { d: 0.22, up: e => { cross4(e, e.y - e.z, 7, WHITE); for (let i = 0; i < 5; i++) { const a = i * 1.26 + e.q, r = 3 + 8 * ease(e.k); al(1 - e.k); dot(e.x + Math.cos(a) * r, e.y - e.z + Math.sin(a) * r, i % 2 ? '#fff' : GOLD[4], 2); } al(1); } },
  die: { d: 0.4, up: e => { smoke(e, 7, WHITE, 9, 12); motes(e, 4, WHITE, 18, 7); } },
  level: { d: 1.1, dn: e => { rune({ ...e, rx: 24 }, GOLD, 24, 8); }, up: e => { pillar(e, 13, 100, GOLD, 1); motes(e, 16, GOLD, 44, 16); } },
  potHp: { d: 0.7, up: e => { motes(e, 12, tone('#f05a5a'), 26, 10); } }, potMp: { d: 0.7, up: e => { motes(e, 12, tone('#5a9aff'), 26, 10); } },
  scroll: { d: 0.8, dn: e => rune({ ...e, rx: 19 }, GOLD, 19, 6), up: e => motes(e, 10, GOLD, 30, 13) },
  job: { d: 1.3, dn: e => { rune(e, e.c, e.rx, 8, 2.4); shock(e); }, up: e => { pillar(e, 16, 180, e.c, 1); feathers(e, 10, 26); motes(e, 18, GOLD, 50, 24); } },
  burn: { d: 0.5, up: e => flames({ ...e, rx: 10 }, 9, FIRE, 18) }, frost: { d: 0.55, up: e => { spikes({ ...e, rx: 9 }, 5, ICE, 10); } },
  zap: { d: 0.2, up: e => { bolt(e.x + 6, e.y - 120, e.x, e.y - 6, ZAP, Math.floor(e.a * 25) + e.q, 1); star(e.x, e.y - 6, 7 * (1 - e.k), ZAP[4]); } },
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
// 휘감아 오르는 바람
function gust(e, c, R) { al(out(e.k, 0.55)); for (let i = 0; i < 5; i++) { const h = i * 6 * ease(Math.min(1, e.k * 2)), r = R * (0.5 + i * 0.14), a = e.k * 9 * e.s + i * 1.3; hoop(e.x, e.y - 1 - h, r, r * 0.4, i % 2 ? 0.5 : 1, c[3 + i % 3], a, a + 3.6); } al(1); }
function knife(x, y, a) { const c = Math.cos(a), s = Math.sin(a); line(x - c * 4, y - s * 4, x + c * 4.5, y + s * 4.5, INK, 2); line(x - c * 3.5, y - s * 3.5, x - c * 1.5, y - s * 1.5, EARTH[3], 1); line(x - c, y - s, x + c * 4, y + s * 4, WHITE[4], 1); }
function arrow(x, y, a, c = WHITE) { const k = Math.cos(a), s = Math.sin(a); line(x - k * 8, y - s * 8, x + k * 2, y + s * 2, INK, 1.5); line(x - k * 8, y - s * 8, x + k * 2, y + s * 2, EARTH[4]); line(x + k, y + s, x + k * 4, y + s * 4, c[4], 1.5); dot(x + k * 4.5, y + s * 4.5, '#fff', 2); for (const o of [0, 1.6]) for (const m of [-1, 1]) line(x - k * (7 - o), y - s * (7 - o), x - k * (9 - o) + s * 1.8 * m, y - s * (9 - o) - k * 1.8 * m, BLOOD[4]); }
function skull(x, y) { disc(x, y, 5, INK); disc(x, y, 4.5, '#efe6cc'); g.fillStyle = INK; g.fillRect(H(x) - 2.5, H(y) + 3, 5, 3); g.fillStyle = '#d2c4a4'; g.fillRect(H(x) - 2, H(y) + 3, 4, 2.5); disc(x - 1.9, y + 0.6, 1.4, INK); disc(x + 1.9, y + 0.6, 1.4, INK); dot(x - 2, y + 0.5, '#d08aff', 2); dot(x + 1.6, y + 0.5, '#d08aff', 2); for (const i of [-1, 0, 1]) { g.fillStyle = INK; g.fillRect(H(x) + i * 1.5, H(y) + 4, 0.5, 1.5); } }
function holySword(x, y) { for (let j = 0; j < 44; j++) { const w = j > 34 ? (44 - j) / 10 * 2.5 : 2.5, Y = H(y - 8 + j / 2); g.fillStyle = GOLD[2]; g.fillRect(H(x) - H(w) - 0.5, Y, H(w) * 2 + 1, 0.5); g.fillStyle = GOLD[5]; g.fillRect(H(x) - H(w), Y, H(w), 0.5); g.fillStyle = GOLD[4]; g.fillRect(H(x), Y, H(w), 0.5); } g.fillStyle = INK; g.fillRect(H(x) - 6.5, H(y) - 10, 13, 3); g.fillStyle = GOLD[3]; g.fillRect(H(x) - 6, H(y) - 9.5, 12, 2); g.fillStyle = GOLD[5]; g.fillRect(H(x) - 6, H(y) - 9.5, 12, 0.5); g.fillStyle = INK; g.fillRect(H(x) - 1.5, H(y) - 16, 3, 6); g.fillStyle = GOLD[2]; g.fillRect(H(x) - 1, H(y) - 15.5, 2, 5.5); disc(x, y - 16.5, 2, INK); disc(x, y - 16.5, 1.5, GOLD[4]); }
function crest(e, c) { al(out(e.k, 0.5)); const s = Math.min(1, e.k * 5), W = 11 * s, T = e.y - 25; for (let j = 0; j < 52 * s; j++) { const t = j / 52, w = H(W * (t < 0.45 ? 1 : Math.sqrt(Math.max(0, 1 - ((t - 0.45) / 0.56) ** 2)))), y = T + j / 2; g.globalAlpha *= 1; g.fillStyle = c[1]; g.fillRect(H(e.x) - w - 1, y, w * 2 + 2, 0.5); g.fillStyle = c[3]; g.fillRect(H(e.x) - w, y, w * 2, 0.5); g.fillStyle = c[4]; g.fillRect(H(e.x) - w + 1.5, y, Math.max(0, w - 2), 0.5); } g.fillStyle = GOLD[4]; g.fillRect(H(e.x) - 1, T + 4, 2, 15 * s); g.fillRect(H(e.x) - 5 * s, T + 8, 10 * s, 2); al(1); }
function wisps(e, n, c) { for (let i = 0; i < n; i++) { const a = i / n * TAU + e.a * 4, r = e.rx * (0.8 - e.k * 0.5); al(out(e.k, 0.6)); blobs(Array.from({ length: 7 }, (_, j) => { const b = a - j * 0.07; return [e.x + Math.cos(b) * r, e.y + Math.sin(b) * r / 2 - e.k * 24 * (0.5 + rnd(e.q + i)) - 2 + j * 0.4, 3.4 - j * 0.45]; }), c, 1); } al(1); }
function feathers(e, n, w = 14) { for (let i = 0; i < n; i++) { const t = Math.min(1, e.k * (0.8 + rnd(e.q + i) * 0.5)), x = e.x + (rnd(e.q + i * 3) - 0.5) * 2 * w + Math.sin(e.a * 6 + i) * 3, y = e.y - 36 + t * 32 - rnd(e.q + i * 7) * 10, a = Math.sin(e.a * 6 + i) * 0.6 + 0.6; al(out(e.k, 0.6)); stroke(x - Math.cos(a) * 3, y - Math.sin(a) * 3, x + Math.cos(a) * 3, y + Math.sin(a) * 3, 2.2, PLUME); } al(1); }

/* ----- 각인석의 효과(data.js의 RUNES) ----- */
Object.assign(LOOK, {
  '별무리 낙하': { d: 0.55, fall: 0.3, drop: e => rune({ ...e, k: e.k * 0.6 }, STAR, e.rx, 8, 2), dn: e => { shock(e, STAR, 3); }, up: e => { for (let i = 0; i < 6; i++) { const a = rnd(e.q + i + e.n * 5) * TAU, r = Math.sqrt(rnd(e.q + i * 3 + e.n)) * e.rx, t = Math.min(1, e.k * (2.2 + rnd(i) * 1.4)), h = (1 - t) * 80, x = e.x + Math.cos(a) * r + h * 0.4, y = e.y + Math.sin(a) * r / 2 - h - 2; if (t < 1) { line(x, y, x + 8, y - 20, STAR[3], 1); star(x, y, 3.5, STAR[4]); } else { al(out(e.k, 0.5)); star(x, y, 7 * (1 - e.k) + 1, STAR[5]); al(1); } } chips(e, 6, STAR, 12, e.rx * 0.8, 1); } },
  '심연의 창': { d: 0.6, dn: e => { al(0.5 * out(e.k, 0.4)); disc(e.x, e.y, 15, SHADE[1], 7.5); al(1); rune({ ...e, rx: 18 }, SHADE, 18, 5); }, up: e => { const L = 34 * ease(Math.min(1, e.k * 3)), t = Math.max(0, e.k - 0.35) * 24; al(out(e.k, 0.45)); stroke(e.x - e.s * (34 - t), e.y - 32 + t * 0.6, e.x - e.s * (34 - 2 * L), e.y - 32 + L * 1.3, 8, e.c); al(1); cross4(e, e.y - 10, 16, e.c); wisps({ ...e, rx: 20 }, 3, SHADE); } },
  '얼어붙은 시간': { d: 0.9, dn: e => { flash(e, ICE[5], 0.4); rune(e, ICE, e.rx, 12, 0.3); shock(e, ICE); }, up: e => { spikes(e, 13, ICE, 13, e.rx * 0.9); const o = out(e.k, 0.5), y = e.y - 34; al(o); hoop(e.x, y, 11, 11, 1, ICE[4]); line(e.x, y, e.x, y - 8, ICE[5], 1); line(e.x, y, e.x + 5, y + 2, ICE[5], 1); al(1); motes(e, 12, ICE, 22); } },
  '굶주린 덩굴': { d: 0.95, dn: e => { cracks(e, VENOM, 9); shock(e, VENOM, 2); }, up: e => { const n = 9, h = Math.min(1, e.k * 4) * (e.k > 0.7 ? (1 - e.k) / 0.3 : 1); for (let i = 0; i < n; i++) { const a = i * 2.4, r = e.rx * 0.85 * Math.sqrt((i + 0.4) / n), x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r / 2, H0 = (17 + rnd(e.q + i) * 11) * h; for (const [w, c] of [[3, INK], [2, LEAF[3]], [0.5, LEAF[5]]]) for (let j = 0; j < H0 * 2; j++) { const t = j / 2 / 26; g.fillStyle = c; g.fillRect(H(x + Math.sin(t * 6 + e.a * 5 + i) * 4 * t - w / 2), H(y - j / 2), Math.max(0.5, w * (1.2 - t)), 0.5); } if (h > 0.5) leaf(x + Math.sin(e.a * 5 + i) * 2, y - H0 * 0.6, i); } } },
  '돌 심장': { d: 0.8, dn: e => { cracks({ ...e, rx: 16 }, AMBER, 6); shock({ ...e, rx: 19 }, EARTH); }, up: e => { crest(e, EARTH); chips(e, 9, EARTH, 16, 16); motes(e, 6, AMBER, 26, 12); } },
  '전쟁의 낙인': { d: 0.8, dn: e => { rune({ ...e, rx: 20 }, FIRE, 20, 5, 2); shock({ ...e, rx: 22 }, BLOOD); }, up: e => { flames(e, 12, FIRE, 30, 12); cross4(e, e.y - 34, 11, e.c); } },
  '연쇄 폭발': { d: 0.4, dn: e => { flash(e, FIRE[5], 0.5); shock(e, FIRE); }, up: e => { flames(e, 9, FIRE, 16, e.rx * 0.5); chips(e, 9, FIRE, 18); } },
  '꺼지지 않는 불씨': { d: 1.1, dn: e => { flash(e, FIRE[5]); rune(e, FIRE, e.rx, 8); }, up: e => { pillar(e, 9, 80, FIRE, 1); flames(e, 16, FIRE, 36, 13); motes(e, 12, FIRE, 44, 16); } },
  메아리: { d: 0.5, dn: e => { for (const o of [0, 0.25]) if (e.k > o) shock({ ...e, k: (e.k - o) / (1 - o) }, ICE); } },
});

/* ----- 나중에 더한 직업의 효과(js/jobs/○○-fx.js) -----
   파일마다 (붓) => ({ look, shot, link })를 내보낸다. look은 LOOK과 같은 모양, shot은 날아가는 것 { 이름: ({ x, y, a 방향, c 색 단계, time }) => {} },
   link는 두 곳을 잇는 것 { 이름: ({ x, y, x2, y2, k 진행, c, a 흐른 시간, q }) => {} }. 도화지가 필요하면 부를 때마다 B.g로 읽는다 */
const BRUSH = { get g() { return g; }, TAU, INK, tone, H, rnd, al, out, ease, dot, disc, hoop, line, stroke, crescent, shard, star, puff, blobs, bolt, flash, shock, chips, motes, pillar, rune, slashAt, cross4, smoke, flames, cracks, spikes, spinBlades, flurry, crest, wisps, feathers,
  GOLD, FIRE, ICE, WHITE, EARTH, DUST, BLOOD, ZAP, SHADE, VENOM, HEAL, GALE, SEA, CLOUD, AMBER, STAR, NIGHT, LEAF };
const SHOTS = { '잔영': ({ x, y, a, c, time }) => { for (let i = 4; i > 0; i--) { al(0.5 - i * 0.1); disc(x - Math.cos(a) * i * 3, y - Math.sin(a) * i * 3, 2.4 - i * 0.4, c[2]); } al(1); knife(x, y, a); } }, LINKS = {};
for (const make of [fighter, painter, bard, fine]) if (make) { const M = make(BRUSH); Object.assign(LOOK, M.look); Object.assign(SHOTS, M.shot); Object.assign(LINKS, M.link); }

/* ----- 게임이 쓰는 함수 ----- */
export const fxTime = (look) => (LOOK[look] || LOOK.burst).d;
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
const tickOf = (a) => a < 0.12 ? Math.floor(a * 60) : 100 + Math.floor(a * 30);   // 터지는 순간만 1초에 60번
// part: 'dn' 바닥, 'up' 캐릭터 앞
export function drawFx(ctx, f, part, x, y, unit) {
  const L = LOOK[f.look] || LOOK.burst, draw = f.cast ? part === 'up' && L.ready : f.drop ? L[part === 'up' ? 'drop' : 'mark'] : L[part]; if (!draw) return;
  const e = { x, y, k: f.a / f.d, a: f.a, rx: (f.r || 1) * unit, c: tone(f.col || '#ffffff'), n: f.n || 0, s: f.s || 1, q: f.q || 0, z: f.z || 9 };
  if (L.fine) { e.m = f.memo ||= {}; e.tick = tickOf(f.a + e.q % 1 / 30); }   // 여러 효과가 같은 프레임에 몰려 새로 그려지지 않게 저마다 어긋나게 한다
  if (L.fine && part === 'dn' && ctx.paste) {
    const s = sheetFor(f, f.drop ? 'mark' : 'dn'); s.at = performance.now(); if (s.tick !== e.tick) { s.tick = e.tick; s.d.clear(); s.d.globalAlpha = 1; g = s.d; draw({ ...e, x: LW / 2, y: LH / 2 }); }
    ctx.paste(s.d, H(x) - LW / 2, H(y) - LH / 2);
  } else { g = ctx; draw(e); }
  ctx.globalAlpha = 1;
}
// 날아가는 것. look이 없으면 직업의 기본 공격
export function drawShot(ctx, s, x, y, tx, ty, time) {
  g = ctx; const a = Math.atan2(ty - y, tx - x), c = tone(s.col), k = Math.cos(a), v = Math.sin(a);
  if (SHOTS[s.look]) SHOTS[s.look]({ x, y, a, c, time });
  else if (s.look === '화염구' || s.look === '타오르는 숨결' || s.look === '태초의 불') { blobs(Array.from({ length: 8 }, (_, i) => [x - k * i * 2.4 + Math.sin(time * 30 + i) * 0.7, y - v * i * 2.4 - i * 0.35, 5.6 - i * 0.62]), FIRE, 1); disc(x + k, y + v, 1.6, '#fff'); }
  else if (s.look === '얼음창') { stroke(x - k * 15, y - v * 15, x + k * 9, y + v * 9, 6, ICE); for (let i = 1; i < 6; i++) { al(1 - i / 6); star(x - k * i * 5 + (rnd(i + Math.floor(time * 20)) - 0.5) * 7, y - v * i * 5 + (rnd(i * 3) - 0.5) * 6, 1.5, ICE[4]); } al(1); }
  else if (s.look === '강철 화살' || s.look === '회오리 화살' || s.look === '벼락 화살' || s.look === 'arrow') { const big = s.look !== 'arrow'; for (let i = 0; i < (big ? 3 : 1); i++) { al(0.5); line(x - k * 9, y - v * 9 + (i - (big ? 1 : 0)) * 2, x - k * (big ? 26 : 16), y - v * (big ? 26 : 16) + (i - (big ? 1 : 0)) * 2, big ? WHITE[4] : c[4]); } al(1); arrow(x, y, a); if (big) stroke(x - k * 3, y - v * 3, x + k * 8, y + v * 8, 4, WHITE); }
  else if (s.look === '신성타격' || s.look === '빛의 낙인' || s.look === '축복받은 창') { for (let i = 5; i > 0; i--) { al(1 - i / 6); disc(x - k * i * 3.4, y - v * i * 3.4, 3.4 - i * 0.5, GOLD[3]); } al(1); star(x, y, 7 + Math.sin(time * 40), GOLD[4]); disc(x, y, 2.5, '#fff'); }
  else { for (let i = 5; i > 0; i--) { al(1 - i / 6.5); disc(x - k * i * 2.6, y - v * i * 2.6, 3 - i * 0.45, c[i > 2 ? 2 : 3]); } al(1); disc(x, y, 3.5, c[1]); disc(x, y, 3, c[3]); disc(x - 0.5, y - 0.5, 1.8, c[5]); dot(x - 1, y - 1, '#fff', 2); }
  ctx.globalAlpha = 1;
}
// 두 곳을 잇는 효과: 번개, 영혼, 돌진 자국
export function drawLink(ctx, f, x, y, x2, y2) {
  g = ctx; const k = f.a / f.d, c = tone(f.col);
  if (LINKS[f.look]) LINKS[f.look]({ x, y, x2, y2, k, c, a: f.a, q: f.q || 0 });
  else if (f.look === 'dash') { for (let i = -2; i <= 2; i++) { const o = 1 - Math.abs(i) * 0.25, s = k * 0.8; al((1 - k) * o); stroke(x + (x2 - x) * s, y + (y2 - y) * s + i * 3.4, x2, y2 + i * 2.4, 4 * o, c); } }
  else if (f.look === '영혼 착취' || f.look === '명계의 사슬') { const n = 9; for (let i = 0; i < n; i++) { const t = 1 - ((k * 1.1 + i / n) % 1), w = Math.sin(t * Math.PI * 2 + i) * 5; al(1 - k * 0.7); puff(x + (x2 - x) * t, y + (y2 - y) * t + w, 3.2 - i * 0.2, c); } al(1 - k); bolt(x, y, x2, y2, c, 3, 0.4); }
  else if (f.look === '칼날 던지기') { al((1 - k) * 0.6); stroke(x + (x2 - x) * k * 0.6, y + (y2 - y) * k * 0.6, x2, y2, 2, c); al(1); knife(x + (x2 - x) * ease(k), y + (y2 - y) * ease(k), Math.atan2(y2 - y, x2 - x)); }
  else if (f.look === '바람길 사격' || f.look === '갈라지는 돌풍') { for (const o of [-3, 0, 3]) { al((1 - k) * (o ? 0.6 : 1)); stroke(x + (x2 - x) * k * 0.6, y + (y2 - y) * k * 0.6 + o, x2, y2 + o * 0.4, o ? 2 : 3.6, GALE); } al(1 - k); arrow(x + (x2 - x) * ease(k), y + (y2 - y) * ease(k), Math.atan2(y2 - y, x2 - x)); }
  else { const big = f.look === '천둥 사슬' || f.look === '하늘 벼락'; al(k < 0.6 ? 1 : (1 - k) / 0.4); bolt(x, y, x2, y2, ZAP, Math.floor(f.a * 24) * 13 + (f.q || 0), big ? 1.6 : 1); star(x2, y2, 8 * (1 - k), ZAP[4]); if (big) bolt(x2 + 5, y2 - 90, x2, y2, ZAP, Math.floor(f.a * 24) + 5, 0.8); }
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
