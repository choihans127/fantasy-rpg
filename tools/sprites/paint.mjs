// 두 배로 세밀하게 칠하기(spec.fine = 2). engine.mjs의 render가 비춘 점들을 받아 재질마다의 결, 열한 단계의 색, 빛받이 테두리, 드리운 그림자로 칠한다.
// 얼굴 그림(faces.mjs)과 전투용 그림이 같은 눈, 코, 입을 쓴다.
import { steps } from '../../js/ramp.js';
import { hex, sub, dot } from './engine.mjs';
export const LINE = [22, 15, 30], mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const S = Math.sin, C = Math.cos, A = Math.abs, frac = (v) => v - Math.floor(v), hash = (a, b = 0) => frac(S(a * 127.1 + b * 311.7) * 43758.5453);
// 부드러운 얼룩 -1~1
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return ((hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b) * 2 - 1; };
// 파인 줄: d는 줄까지의 거리. 줄은 어둡고 바로 아래 모서리는 밝다
const groove = (d, w = .22) => A(d) < w ? -.24 : d > 0 && d < w * 2.4 ? .14 : 0;
const METAL = new Set(['steel', 'dark', 'metal2']), SOFT = new Set(['fur', 'white']);
// 재질마다의 결. q: 도형 안의 자리(걸어도 무늬가 미끄러지지 않게 모형에 붙어 있다), m: 도형(kind, size)
export function grain(mat, m, q) {
  if (m.kind === 'quill') return 0; const k = m.kind, z = m.size || [3, 3, 3], big = Math.min(z[0], z[1]);
  if (METAL.has(mat)) {
    if (k === 'cone') return groove(frac(q[1] / 3.1 + .35) * 3.1 - 1.5) + (A(S(q[0] * 2)) > .97 ? .08 : 0);
    if (k === 'ell') { if (big < 2.2 || big > 5) return 0; const y = q[1] + q[0] * q[0] * .05; return groove(frac(y / 1.9 + .2) * 1.9 - .95) + (A(q[0]) < .2 ? .1 : 0); }
    return groove(z[1] - .75 - A(q[1]), .2) + noise(q[0] * .9, q[1] * 2.2) * .05;
  }
  if (mat === 'gold') return k === 'cone' ? (q[2] > 1.2 && frac(q[1] / 1.5) < .28 ? -.13 : 0) : S(q[0] * 3.1) * S(q[1] * 3.1 + q[2]) > .35 ? .13 : S(q[0] * 3.1) * S(q[1] * 3.1 + q[2]) < -.55 ? -.12 : 0;
  if (mat === 'leather') return noise(q[0] * 1.3, q[1] * 1.3 + 7) * .09 + (k === 'cone' && A(q[1] - m.len * .55) < .2 ? -.2 : 0) + (k === 'box' && frac(q[2] * .9) < .4 && A(q[1]) > z[1] - .2 ? .16 : 0);
  if (mat === 'wood') return k === 'cone' ? noise(q[0] * 2.6, q[1] * .5) * .2 : noise(q[0] * 2, q[1] * .6 + q[2]) * .18;
  if (mat === 'bone') return noise(q[0] * .8 + 3, q[1] * 1.1) > .62 ? -.16 : noise(q[0] * 2, q[1] * 2) * .05;
  if (SOFT.has(mat)) return k === 'cone' ? S(q[0] * 5 + S(q[1]) * .8) * .09 : S(q[0] * 2.7 + S(q[1] * 2.1) * 1.3) * S(q[1] * 1.5 + q[2] * 1.9) * .13;
  if (mat === 'leaf' || mat === 'wing') return k === 'cone' ? (A(S(q[0] * .5)) < .09 ? -.16 : 0) + S(q[1] * 2.6) * .06 : noise(q[0] * 1.2, q[1] * 1.2) * .1;
  if (/^(gem|ruby|ember|icy|zap|glow|mark)/.test(mat)) return k === 'ell' && big > 1.1 ? (q[0] < -.1 * z[0] && q[1] > .25 * z[1] && q[1] < .62 * z[1] && q[0] > -.55 * z[0] ? .34 : q[1] < -.35 * z[1] ? .1 : 0) : 0;
  if (mat === 'hair' || mat === 'skin' || mat === 'blade' || mat === 'jelly') return 0;
  // 천: 길게 흐르는 주름
  if (k === 'cone') return S(q[0] * 3 + S(q[1] * .7) * 1.1) * .08;
  if (k === 'skirt') { const a = Math.atan2(q[0], q[2]); return S(a * 11 + S(q[1] * .5)) * .07 + (A(S(a * 5.5)) < .1 ? -.1 : 0); }
  if (k === 'box') return S(q[0] * 2.1 + S(q[1] * .6) * .8) * .07;
  return S(q[0] * 1.9 + q[1] * .8) * .05 + noise(q[0] * .7, q[1] * .7) * .05;
}
// 색 단계 0~1 → 열한 단계 가운데 하나
const tone = (RAMP, mat, s) => (RAMP[mat].fine ||= steps(RAMP[mat]))[Math.max(0, Math.min(10, Math.round((s * 6 - .5) * 2)))];
// 정수리에서 흘러내리는 머리카락의 결과 둥근 윤기. v: 머리 좌표
const strand = (v) => { const a = Math.atan2(v[0], v[2] + 2), b = v[1] - 6 + S(a * 23) * .5; return (S(a * 23 + S(v[1] * .5) * .8) * .6 + S(a * 41 + 1) * .4) * .11 + (A(b) < .75 && v[2] > -4 ? .22 : A(b) < 1.3 ? .08 : 0); };
// 얼굴과 머리카락, 손은 작은 그림(low)의 점을 그대로 쓰고 계단진 가장자리만 다듬는다(scale2x). 새로 칠하면 눈매와 머리 모양의 느낌이 달라진다
const HEAD = ['hair', 'skin'];
function keep(low, W, H, RAMP, list) {
  const SOFTLY = new Set(list);
  const w = W / 2, h = H / 2, c = new Uint32Array(low.buffer), px = low.px, mine = (x, y) => x >= 0 && y >= 0 && x < w && y < h && px[y * w + x] && SOFTLY.has(px[y * w + x].mat), at = (x, y) => mine(x, y) ? c[y * w + x] : 0;
  const own = new Set(HEAD.flatMap(m => !RAMP[m] ? [] : RAMP[m].map(v => (v[0] | v[1] << 8 | v[2] << 16 | 255 << 24) >>> 0)));   // 눈과 입은 다듬지 않는다
  return (X, Y, mat) => { const x = X >> 1, y = Y >> 1; let v = 0;
    if (mine(x, y)) { v = c[y * w + x]; const u = at(x, y - 1), d = at(x, y + 1), l = at(x - 1, y), r = at(x + 1, y), a = X & 1 ? r : l, b = Y & 1 ? d : u, a2 = X & 1 ? l : r, b2 = Y & 1 ? u : d; if (own.has(v) && own.has(a) && a === b && a !== a2 && b !== b2) v = a; }
    else { const s = X & 1 ? 1 : -1, t = Y & 1 ? 1 : -1; for (const [i, j] of [[s, 0], [0, t], [s, t], [-s, 0], [0, -t], [-s, t], [s, -t], [-s, -t]]) if (mine(x + i, y + j) && px[(y + j) * w + x + i].mat === mat) { v = c[(y + j) * w + x + i]; break; } }
    return v ? [v & 255, v >> 8 & 255, v >> 16 & 255] : null; };
}
export function paint(spec, o, { hits, M, proj, W, H, K, SS, RAMP, low, was }) {
  const px = new Array(W * H).fill(null), at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? null : px[y * W + x], weapon = (m) => m.startsWith('w:'), base = (m) => weapon(m) ? m.slice(2) : m, EDGE = spec.edge && hex(spec.edge);
  const old = low && keep(low, W, H, RAMP, spec.keep || HEAD), SOFTLY = new Set(spec.keep || HEAD), Hd = M.Hd, h0 = spec.eyes && M.hv([0, 0, 0]);
  const cells = hits.cells = new Array(W * H).fill(null);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (was && !hits.fresh[y * W + x]) { const q = cells[y * W + x] = was.cells[y * W + x]; if (q) px[y * W + x] = { ...q }; continue; }   // 무기가 닿지 않은 자리는 몸만 그린 것과 같다
    let n = 0, best = null; const g = []; for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) { const h = hits[(y * SS + j) * W * SS + x * SS + i]; if (!h) continue; n++; let c = g.find(v => v.mat === h.mat); if (!c) g.push(c = { mat: h.mat, n: 0, s: 0, t: 0, nx: 0, ny: 0, p: h.p }); c.n++; c.s += h.s; c.t += h.t; c.nx += h.n[0]; c.ny += h.n[1]; }
    if (n < SS * SS * .42) continue; for (const c of g) if (!best || c.n > best.n) best = c;
    const mat = base(best.mat); let s = best.s / best.n;
    if (mat === 'hair' && h0) { const d = sub(best.p, h0); s += strand([dot(d, Hd[0]), dot(d, Hd[1]), dot(d, Hd[2])]); }
    if (mat === 'steel' || mat === 'white') s = .06 + s * .84; else if (mat === 'gold' && s > .6) s = .6 + (s - .6) * .7;   // 밝은 것이 하얗게 날아가지 않게
    if (mat === 'skin') s = .7 + (s - .66) * .66;
    px[y * W + x] = { mat: best.mat, s: Math.max(mat === 'hair' ? .16 : 0, Math.min(.999, s)), t: best.t / best.n * K / 2, nx: best.nx / best.n, ny: best.ny / best.n };   // t는 게임의 한 점(모형 1)을 1로 센 깊이
    cells[y * W + x] = { ...px[y * W + x] };
  }
  const out = new Uint8ClampedArray(W * H * 4), set = (x, y, c, a = 255) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) out.set([c[0], c[1], c[2], a], (y * W + x) * 4); };
  // 외톨이 밝기 점 정리
  const lv = (p) => Math.round(p.s * 12); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = at(x, y); if (!p) continue; const ns = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)].filter(q => q && q.mat === p.mat); if (ns.length > 3 && ns.every(q => A(lv(q) - lv(p)) > 1)) p.s = ns.reduce((v, q) => v + q.s, 0) / 4; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = at(x, y), L = at(x - 1, y), r = at(x + 1, y), u = at(x, y - 1), d = at(x, y + 1), nb = [L, r, u, d];
    if (!p) { if (nb.some(q => q)) set(x, y, EDGE && !nb.some(q => q && weapon(q.mat)) ? EDGE : LINE); continue; }
    if (old && SOFTLY.has(p.mat)) { const v = old(x, y, p.mat); if (v) { set(x, y, v); continue; } }
    const mat = base(p.mat), R = RAMP[p.mat], lim = mat === 'hair' ? .7 : mat === 'leaf' || mat === 'snow' || mat === 'wing' ? .9 : 1.1; let gap = 0; for (const q of nb) if (q && q.t - p.t > gap) gap = q.t - p.t;
    if (mat === 'skin' && gap > lim) { set(x, y, R[gap > 2.2 ? 1 : 2]); continue; }
    if (gap > lim) { set(x, y, gap > 2.4 ? tone(RAMP, p.mat, Math.min(.12, p.s * .3)) : tone(RAMP, p.mat, Math.max(.02, p.s - .3))); continue; }
    let s = p.s; const open = (q) => !q || p.t - q.t > lim, sf = mat === 'skin' || mat === 'glow' || mat === 'blade' ? .35 : 1;
    if (open(u) || open(L) && p.nx < -.15) s += .13 * sf; else if (open(d) || open(r)) s -= .1 * sf;   // 왼쪽 위에서 오는 빛을 받는 모서리와 반대쪽
    for (const i of [1, 2]) { const q = at(x - i, y - i - (i > 1)); if (q && q.t - p.t > 1.5 && q.t - p.t < 9) { s -= (i < 2 ? .15 : .1) * (mat === 'skin' ? .6 : 1); break; } }   // 앞에 있는 것이 드리운 그림자
    if (u && u.mat !== p.mat && u.t - p.t > .25 && !weapon(p.mat)) s -= .1;   // 재질이 바뀌는 자리
    set(x, y, tone(RAMP, p.mat, s));
  }
  // 바깥선을 작은 그림만큼 굵게
  if (low || spec.thick) { const e = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (out[(y * W + x) * 4 + 3]) continue; for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < W && Y < H && out[(Y * W + X) * 4 + 3] && !at(X, Y)) { e.push([x, y, [...out.subarray((Y * W + X) * 4, (Y * W + X) * 4 + 3)]]); break; } } } for (const v of e) set(...v); }
  return { out, px, at, set };
}
// 눈. lash: 속눈썹(L)과 눈 밑의 옅은 선(l)으로 화면 왼쪽 눈의 것이고 오른쪽은 뒤집는다. ball: 흰자(w, 그늘 s)와 눈동자(1~3 어두움 → 밝음, P 동공, H 반짝임, h 작은 반짝임)로, 두 눈이 같은 곳을 보게 뒤집지 않는다
export const EYES = {
  soft: { lash: ['..LLLLL..', '.LLLLLLL.', 'LL.....LL', 'L.......L', '.........', '.........', '.........', '.........', '...lll...'], ball: ['.........', '.........', '..s1111..', '.wHH1P1w.', '.wHHPP1w.', '.ww1PP1w.', '.ww2222w.', '..w23h2..', '.........'] },
  bold: { lash: ['LLLL.....', '.LLLLLLL.', '..LLLLLLL', '........L', '.........', '.........', '.........', '...lll...'], ball: ['.........', '.........', '.........', '.wsH1P1s.', '.wwHPP1w.', '..w1PP2w.', '..w22h2..', '.........'] },
  tiny: { lash: ['.LLLL.', 'LLLLLL', 'L....L', '......', '......', '......'], ball: ['......', '......', '.H1P1.', '.H1P1.', '.1222.', '..33..'] },   // 전투 화면의 페어리
};
// 얼굴을 점으로 찍는다. at: (x, y)의 점 { mat, t }, put: 찍기, get: 찍힌 색. f: { eye, iris, at 눈의 자리, mouth, ink }, deep: 눈과 얼굴의 깊이 차이(이보다 앞에 있으면 가려진 것)
export function features({ M, proj, RAMP, at, put, get }, f, { deep = 4, shout } = {}) {
  const spot = (v) => { const [x, y, t] = proj(M.hv(v)); return [Math.round(x), Math.round(y), t]; }, bare = (x, y, t, hair) => { const q = at(x, y); return q && (q.mat === 'skin' || hair && q.mat === 'hair') && A(q.t - t) < deep; };
  const SK = RAMP.skin, E = EYES[f.eye], [I1, I2, I3] = f.iris.map(hex), INK = f.ink || [40, 20, 32], W = E.lash[0].length, N = E.lash.length;
  const COL = { L: INK, l: mixc(SK[2], INK, .3), w: [255, 253, 250], s: [212, 202, 220], 1: I1, 2: I2, 3: I3, P: mixc(I1, INK, .6), H: [255, 255, 255], h: mixc(I3, [255, 255, 255], .6) };
  const L = [-1, 1].map(s => spot([s * f.at[0], f.at[1], f.at[2]])), ey = Math.round((L[0][1] + L[1][1]) / 2), turn = M.Hd[2][0];   // 두 눈의 높이를 맞춘다. 얼굴이 옆을 볼수록 먼 쪽 눈이 좁아진다
  for (const [k, s] of [-1, 1].entries()) {
    const [x0, , t] = L[k], far = turn * s > .34, ox = x0 - (W >> 1) - (far ? s : 0), oy = ey - (N >> 1);
    for (let j = 0; j < N; j++) for (let i = 0; i < W; i++) { const a = E.lash[j][s < 0 ? i : W - 1 - i], c = a !== '.' ? a : E.ball[j][i]; if (c !== '.' && !(far && i === (s < 0 ? 0 : W - 1)) && bare(ox + i, oy + j, t, 1)) put(ox + i, oy + j, COL[c]); }
    if (f.eye === 'tiny') continue;
    // 눈썹과 볼
    for (const [i, j] of E.brow || (f.eye === 'bold' ? [[1, -2], [2, -2], [3, -2], [4, -1], [5, -1], [6, -1], [5, 0], [6, 0]] : [[2, -2], [3, -2], [4, -2], [5, -2]])) { const X = ox + (s < 0 ? i : W - 1 - i), Y = oy + j; if (bare(X, Y, t, 0)) put(X, Y, mixc(RAMP.hair[1], SK[1], .2)); }
    const [cx, , ct] = spot([s * (f.at[0] + .9), f.at[1] - 3, f.at[2] - .8]), cy = oy + N; for (let j = 0; j < 2; j++) for (let i = -2; i <= 2; i++) if (bare(cx + i, cy + j, ct, 0) && A(i) + j < 3) put(cx + i, cy + j, mixc(get(cx + i, cy + j), [244, 110, 110], f.eye === 'bold' ? .14 : .28));
  }
  const [mx, , mt] = spot(f.mouth), my = oy0(ey, N, f), dark = [150, 62, 60]; if (!bare(mx, my, mt)) return;
  if (f.eye === 'tiny') { put(mx, my, dark); put(mx - 1, my, dark); return; }
  if (shout) { for (const [i, j, c] of [[-1, 0, dark], [0, 0, dark], [1, 0, dark], [-1, 1, [110, 26, 38]], [0, 1, [110, 26, 38]], [1, 1, [110, 26, 38]], [0, 2, [214, 84, 88]], [-1, 2, dark], [1, 2, dark]]) if (bare(mx + i, my + j, mt)) put(mx + i, my + j, c); }
  else for (const [i, j] of E.mouth || [[-1, 0], [0, 0], [1, 0]]) if (bare(mx + i, my + j, mt)) put(mx + i, my + j, mixc(dark, SK[2], .2));
  put(mx, my - 3, mixc(SK[2], SK[3], .35));
}
const oy0 = (ey, N, f) => ey - (N >> 1) + N + (f.eye === 'tiny' ? 1 : 2);
