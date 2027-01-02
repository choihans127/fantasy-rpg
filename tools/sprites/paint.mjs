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
  const k = m.kind, z = m.size || [3, 3, 3], big = Math.min(z[0], z[1]);
  if (METAL.has(mat)) {
    if (k === 'cone') return groove(frac(q[1] / 3.1 + .35) * 3.1 - 1.5) + (A(S(q[0] * 2)) > .97 ? .08 : 0);
    if (k === 'ell') { if (big < 2.2) return 0; const y = q[1] + q[0] * q[0] * .05; return groove(frac(y / 1.9 + .2) * 1.9 - .95) + (A(q[0]) < .2 ? .1 : 0); }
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
export function paint(spec, o, { hits, M, proj, W, H, K, SS, RAMP }) {
  const px = new Array(W * H).fill(null), at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? null : px[y * W + x], weapon = (m) => m.startsWith('w:'), base = (m) => weapon(m) ? m.slice(2) : m, EDGE = spec.edge && hex(spec.edge);
  const Hd = M.Hd, h0 = spec.eyes && M.hv([0, 0, 0]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let n = 0, best = null; const g = []; for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) { const h = hits[(y * SS + j) * W * SS + x * SS + i]; if (!h) continue; n++; let c = g.find(v => v.mat === h.mat); if (!c) g.push(c = { mat: h.mat, n: 0, s: 0, t: 0, nx: 0, ny: 0, p: h.p }); c.n++; c.s += h.s; c.t += h.t; c.nx += h.n[0]; c.ny += h.n[1]; }
    if (n < SS * SS * .42) continue; for (const c of g) if (!best || c.n > best.n) best = c;
    const mat = base(best.mat); let s = best.s / best.n;
    if (mat === 'hair' && h0) { const d = sub(best.p, h0); s += strand([dot(d, Hd[0]), dot(d, Hd[1]), dot(d, Hd[2])]); }
    if (mat === 'steel' || mat === 'white') s = .06 + s * .84; else if (mat === 'gold' && s > .6) s = .6 + (s - .6) * .7;   // 밝은 것이 하얗게 날아가지 않게
    if (mat === 'skin') s = .7 + (s - .66) * .66;
    px[y * W + x] = { mat: best.mat, s: Math.max(mat === 'hair' ? .16 : 0, Math.min(.999, s)), t: best.t / best.n * K / 2, nx: best.nx / best.n, ny: best.ny / best.n };   // t는 게임의 한 점(모형 1)을 1로 센 깊이
  }
  const out = new Uint8ClampedArray(W * H * 4), set = (x, y, c, a = 255) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) out.set([c[0], c[1], c[2], a], (y * W + x) * 4); };
  // 외톨이 밝기 점 정리
  const lv = (p) => Math.round(p.s * 12); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = at(x, y); if (!p) continue; const ns = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)].filter(q => q && q.mat === p.mat); if (ns.length > 3 && ns.every(q => A(lv(q) - lv(p)) > 1)) p.s = ns.reduce((v, q) => v + q.s, 0) / 4; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = at(x, y), L = at(x - 1, y), r = at(x + 1, y), u = at(x, y - 1), d = at(x, y + 1), nb = [L, r, u, d];
    if (!p) { if (nb.some(q => q)) set(x, y, EDGE && !nb.some(q => q && weapon(q.mat)) ? EDGE : LINE); continue; }
    const mat = base(p.mat), R = RAMP[p.mat], lim = mat === 'hair' ? .7 : mat === 'leaf' || mat === 'snow' || mat === 'wing' ? .9 : 1.1; let gap = 0; for (const q of nb) if (q && q.t - p.t > gap) gap = q.t - p.t;
    if (mat === 'skin' && gap > lim) { set(x, y, R[gap > 2.2 ? 1 : 2]); continue; }
    if (gap > lim) { set(x, y, gap > 2.4 ? tone(RAMP, p.mat, Math.min(.12, p.s * .3)) : tone(RAMP, p.mat, Math.max(.02, p.s - .3))); continue; }
    let s = p.s; const open = (q) => !q || p.t - q.t > lim, sf = mat === 'skin' || mat === 'glow' || mat === 'blade' ? .35 : 1;
    if (open(u) || open(L) && p.nx < -.15) s += .13 * sf; else if (open(d) || open(r)) s -= .1 * sf;   // 왼쪽 위에서 오는 빛을 받는 모서리와 반대쪽
    for (const i of [1, 2]) { const q = at(x - i, y - i - (i > 1)); if (q && q.t - p.t > 1.5 && q.t - p.t < 9) { s -= (i < 2 ? .15 : .1) * (mat === 'skin' ? .6 : 1); break; } }   // 앞에 있는 것이 드리운 그림자
    if (u && u.mat !== p.mat && u.t - p.t > .25 && !weapon(p.mat)) s -= .1;   // 재질이 바뀌는 자리
    set(x, y, tone(RAMP, p.mat, s));
  }
  return { out, px, at, set };
}
// 눈 한쪽(화면 왼쪽). L 속눈썹, l 옅은 선, w 흰자, s 흰자의 그늘, 1~3 눈동자(어두움 → 밝음), P 동공. 오른쪽 눈은 좌우를 뒤집고 반짝임만 그대로 둔다
export const EYES = {
  soft: ['..LLLLL..', '.LLLLLLL.', 'LLs1111LL', 'L.w1PP11L', '..w1PP11L', '..w1PP2w.', '..w2222w.', '..w2332..', '...333...', '...lll...'],
  bold: ['.........', '.LLLLLL..', 'LLLLLLLL.', '.Ls1111LL', '..w1PP1L.', '..w1PP2w.', '..w2222w.', '...332...', '...ll....'],
  pixie: ['..LLLLL..', '.LLLLLLL.', 'LL11111LL', 'L.1PPP11L', '..1PPP11.', '..1PPP12.', '..222222.', '..233332.', '...2332..', '....ll...'],
  tiny: ['.LLLL.', 'LLLLLL', 'L1PP1L', '.1PP2.', '.2222.', '..33..'],   // 전투 화면의 페어리
};
const SHINE = { soft: [[3, 3], [4, 3], [3, 4], [4, 4], [6, 6]], bold: [[3, 4], [4, 4], [3, 5], [6, 6]], pixie: [[3, 3], [4, 3], [3, 4], [4, 4], [3, 5], [6, 7]], tiny: [[1, 2], [2, 2], [1, 3]] };
// 얼굴을 점으로 찍는다. at: (x, y)의 점 { mat, t }, put: 찍기, get: 찍힌 색. f: { eye, iris, at 눈의 자리, u 얼굴의 크기, mouth, ink }, deep: 눈과 얼굴의 깊이 차이(이보다 앞에 있으면 가려진 것)
export function features({ M, proj, RAMP, at, put, get }, f, { deep = 4, shout, brow = 1 } = {}) {
  const spot = (v) => { const [x, y, t] = proj(M.hv(v)); return [Math.round(x), Math.round(y), t]; }, bare = (x, y, t, hair) => { const q = at(x, y); return q && (q.mat === 'skin' || hair && q.mat === 'hair') && A(q.t - t) < deep; };
  const SK = RAMP.skin, EYE = EYES[f.eye], [I1, I2, I3] = f.iris.map(hex), INK = f.ink || [40, 20, 32], COL = { L: INK, l: mixc(SK[2], INK, .35), w: [255, 253, 250], s: [206, 196, 216], 1: I1, 2: I2, 3: I3, P: mixc(I1, INK, .6) };
  const turn = M.Hd[2][0];   // 얼굴이 옆을 볼수록 먼 쪽 눈이 좁아진다
  for (const s of [-1, 1]) {
    const [x0, y0, t] = spot([s * f.at[0], f.at[1], f.at[2]]), far = turn * s > .34, W = EYE[0].length, ox = x0 - (W >> 1), oy = y0 - (EYE.length >> 1), set = (i, j, v) => bare(ox + i, oy + j, t, 1) && put(ox + i, oy + j, v);
    EYE.forEach((row, j) => { for (let i = 0; i < W; i++) { const ch = row[s < 0 ? i : W - 1 - i]; if (ch !== '.' && !(far && i === (s < 0 ? 0 : W - 1))) set(i, j, COL[ch]); } });
    for (const [i, j] of SHINE[f.eye]) set(i, j, i > 5 ? mixc(I3, [255, 255, 255], .6) : [255, 255, 255]);
    if (f.eye === 'tiny') continue;
    // 눈썹과 볼
    const by = oy - (f.eye === 'bold' ? 1 : 2), br = f.eye === 'bold' ? [[1, 0], [2, 0], [3, 0], [4, 1], [5, 1], [6, 1], [3, 1], [2, 1]] : [[1, 1], [2, 0], [3, 0], [4, 0], [5, 0]];
    if (brow) for (const [i, j] of br) { const X = ox + (s < 0 ? i : W - 1 - i), Y = by + j; if (bare(X, Y, t, 0)) put(X, Y, RAMP.hair[1]); }
    const [cx, cy, ct] = spot([s * (f.at[0] + 1.3 * f.u), f.at[1] - 3.1 * f.u, f.at[2] - .8]); for (let j = -1; j <= 1; j++) for (let i = -3; i <= 3; i++) if (bare(cx + i, cy + j, ct, 0) && A(i) + A(j) < 4) put(cx + i, cy + j, mixc(get(cx + i, cy + j), [244, 110, 110], f.eye === 'bold' ? .16 : .34));
  }
  const [mx, my, mt] = spot(f.mouth), dark = [150, 52, 56]; if (!bare(mx, my, mt)) return;
  if (f.eye === 'tiny') { put(mx, my, dark); put(mx - 1, my, dark); return; }
  if (shout) { for (const [i, j, c] of [[-1, -1, dark], [0, -1, dark], [1, -1, dark], [-1, 0, [96, 20, 34]], [0, 0, [96, 20, 34]], [1, 0, [96, 20, 34]], [-1, 1, [214, 84, 88]], [0, 1, [214, 84, 88]], [1, 1, dark], [0, 2, dark], [2, 0, dark], [-2, 0, dark]]) if (bare(mx + i, my + j, mt)) put(mx + i, my + j, c); }
  else { const m = f.eye === 'bold' ? [[-1, 0], [0, 0], [1, 0], [2, -1]] : [[-2, -1], [-1, 0], [0, 0], [1, 0], [2, -1]]; for (const [i, j] of m) put(mx + i, my + j, dark); if (f.eye === 'pixie') for (const i of [-1, 0, 1]) { put(mx + i, my - 1, dark); put(mx + i, my, [232, 92, 96]); put(mx + i, my + 1, i ? SK[3] : dark); } }
  put(mx, my - 3, mixc(SK[2], SK[3], .5)); put(mx + 1, my - 4, SK[5]);
}
