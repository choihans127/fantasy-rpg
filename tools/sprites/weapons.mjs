// 캐릭터가 드는 무기. 종류(KIND)마다 아홉 가지 디자인이 있고, 게임은 전직 차수에 맞는 것을 골라 갈래나 의상의 색으로 물들인다(js/items.js의 lookOf). 착용한 장비와는 상관없다.
import { R, add, mul, mix, norm, ap, mm, ry, basis, cone, ell, box, tri } from './engine.mjs';
const PI = Math.PI, NV = [0, Math.sin(20 * PI / 180), Math.cos(20 * PI / 180)];
/* ----- 디자인: 번호가 클수록 좋은 무기. 색(ramp)과 휘두른 자국(trail), 모양은 n으로 나눈다 -----
   0 낡은 것, 1 강철, 2 명품(여기까지 Normal), 3 Rare, 4 Epic, 5 Elite, 6 Legendary, 7 Mythic, 8 Divine(진주빛 바탕에 무지갯빛 p0~p4가 흐른다) */
const D = (blade, gold, ruby, glow, steel, wood, trail) => ({ ramp: { blade: R(blade), gold: R(gold), ruby: R(ruby), glow: R(glow), steel: R(steel), wood: R(wood), cloth: R(ruby) }, trail, spark: trail.slice(1).reverse() });
export const DESIGNS = [
  D('#8c7a6c', '#6e5a4c', '#7a5a48', '#b8a888', '#7c7068', '#6a4a34', ['#6a5a50', '#a89484', '#d8ccc0', '#f4ece0']),
  D('#98a6bc', '#a88452', '#8a5a3a', '#7ac0f0', '#98a6ba', '#8a5c38', ['#7a90b8', '#b8cce4', '#e4eef8', '#ffffff']),
  D('#bccce2', '#e0a83c', '#d83a4a', '#ffd86a', '#b8c6da', '#a86a34', ['#d66040', '#f8b054', '#ffe8a0', '#ffffff']),
  D('#7cc0f8', '#c8d8ec', '#2a7ae8', '#7ae0ff', '#5a90d0', '#4a6a9c', ['#2a6ad0', '#5ab0ff', '#b0e4ff', '#ffffff']),
  D('#b48cf4', '#8a5ad0', '#e05ae0', '#e08cff', '#6a4aa8', '#4a3a72', ['#5a2ab0', '#a860f0', '#e0b0ff', '#ffffff']),
  D('#6ae8b4', '#e4d078', '#18b888', '#8affd0', '#2f9a7c', '#3a7a52', ['#128a6a', '#3fe0a8', '#b0ffe0', '#ffffff']),
  D('#ffc45a', '#f0a02a', '#ff5a2a', '#ffe27a', '#d88a34', '#a04a24', ['#d8501a', '#ff9a2a', '#ffe07a', '#ffffff']),
  D('#5e1838', '#ff6a90', '#ff2a5a', '#ff6a9a', '#5c2444', '#4a1c34', ['#a0103a', '#ff3a6a', '#ff9ab8', '#fff0f4']),
  D('#b9aee6', '#f0dca0', '#5ab8ff', '#d8c8ff', '#a89cd8', '#7a6ab0', ['#a88af0', '#7ae0f0', '#ffc8e4', '#ffffff']),
];
const TOP = 8, PRISM = { p0: R('#f0509c'), p1: R('#f0a830'), p2: R('#3cc880'), p3: R('#3a98f0'), p4: R('#8a5af0') };
const hue = (v) => 'p' + ((Math.floor(v) % 5) + 5) % 5;   // v가 1 늘 때마다 다음 무지개색
export const face = (d) => basis(d, norm(add(NV, [.35, .1, 0])));
// 칼날의 명암과 가운데 빛줄기
const edge = (n, h) => q => n === TOP && Math.abs(q[0]) < .8 && q[1] < h * .8 ? { mat: hue(q[1] / 3.4 + 40), s: .02 } : (n >= 6 && Math.abs(q[0]) < .72 && q[1] < h * .72) || (n === 4 && Math.abs(q[0]) < .6 && Math.abs(q[1]) < h * .5) ? { mat: 'glow', s: .15 } : { y: q[1], s: (Math.abs(q[0]) < .75 && q[1] < h - 4 ? -.27 : q[0] > 0 ? .12 : -.08) - (n === 0 && Math.sin(q[1] * 2.3 + q[0]) > .55 ? .22 : 0) };
// 손잡이 위의 날밑: c 가운데, w 너비
function guard(c, w, B, n) {
  const p = (x, y) => add(c, add(mul(B[0], x), mul(B[1], y))), I = B;
  box(c, [w, .6, .55], B, .5, 'gold');
  if (n >= 2) ell(c, [1.5, 1.5, 1.45], B, 'ruby');
  if (n === 3 || n === 5) for (const s of [-1, 1]) cone(p(s * w, 0), p(s * (w + 1.6), n === 3 ? 2.8 : 3.4), 1, .3, 'gold');
  if (n === 4) for (const s of [-1, 1]) { cone(p(s * w * .7, 0), p(s * (w + 1), -2.6), 1, .25, 'gold'); cone(p(s * w * .7, 0), p(s * (w + .4), 2.6), 1, .25, 'gold'); }
  if (n === 6) for (const s of [-1, 1]) { cone(p(s * w * .8, .2), p(s * (w + 3.8), 4.4), 1.4, .25, 'gold'); cone(p(s * w * .6, .2), p(s * (w + 1.4), 5.4), 1, .25, 'gold'); cone(p(s * w * .8, 0), p(s * (w + 1.4), -2), .9, .3, 'gold'); }
  if (n >= 7) { ell(c, [2, 2, 1.8], I, 'glow'); for (const s of [-1, 1]) { cone(p(s * w * .7, 0), p(s * (w + 2.8), 4.8), 1.3, .2, 'gold'); cone(p(s * w * .7, 0), p(s * (w + 2.6), -2.8), 1.1, .2, 'gold'); } }
  if (n === TOP) for (const s of [-1, 1]) for (const [i, l] of [6.6, 5.4, 4].entries()) cone(p(s * w * .6, i * .5), p(s * (w + l * .8), 6.6 - i * 2.9), 1.1, .2, i ? hue(i + 2) : 'glow');   // 펼친 깃
}
// 칼: h 손 위치, d 방향, L 날 길이, w 날 너비, g 손잡이 길이
export function blade(h, d, L, w, n, g = 4) {
  const B = face(d), q = t => add(h, mul(d, t)), side = (t, x) => add(q(t), mul(B[0], x)), wd = w * (n === 0 ? .85 : n >= 6 ? 1.15 : 1);
  cone(q(-g), q(2), .8, .8, 'leather'); ell(q(-g - .8), [1.25, 1.25, 1.25], B, n > 3 ? 'ruby' : 'gold'); guard(q(2.6), wd * 1.5, B, n);
  box(q(3.4 + L / 2), [wd, L / 2, .25], B, .3, 'blade', edge(n, L / 2), n === 5 ? -.16 : .08);
  box(q(3.4 + L + wd * .8), [wd * (n === 5 ? .62 : .49), wd * .95, .2], B, .3, 'blade', edge(0.5, -9), .88);
  if (n === 4 || n >= 7) for (const s of [-1, 1]) for (const t of n >= 7 ? [.24, .5, .76] : [.2]) cone(side(3.4 + L * t, s * wd * .8), side(3.4 + L * t + (n >= 7 ? 2 : 3), s * (wd + 2.7)), 1.25, .15, n === TOP ? hue(t * 4) : 'blade', () => ({ s: s * .08 }));
  if (n === 6) for (const s of [-1, 1]) cone(side(3.4 + L * .12, s * wd * .8), side(3.4 + L * .34, s * (wd + 2.4)), 1.3, .2, 'blade');
  return q(4.6 + L + wd * 1.4);
}
export const glint = (X, p, n, dz, r = 5) => { if (n >= 5) X.sparks.push([p, dz.spark, n - 3, r, (X.o.ph || 0) + 1]); };   // Elite 이상은 둘레에 빛 조각이 돈다
const sword = (L, w) => (X, n, dz) => { X.tip = blade(X.hrT, X.dir, L + (n >= 6 ? 1.5 : 0), w, n); glint(X, mix(X.hrT, X.tip, .7), n, dz, 6); };
const shield = (r = 1) => (X, n) => {
  const { hl, T, o } = X, F = mm(T, ry(o.back ? .5 : .12)), c = add(hl, ap(F, [.8, -.4, 2])), at = v => add(c, ap(F, v)), W = 5.6 * r, H = (n > 2 ? 7.6 : 7) * r;
  ell(c, [W, H, 1.5], F, n ? 'steel' : 'wood', q => { const a = Math.hypot(q[0] / W, q[1] / H); return a > .8 ? { mat: 'gold' } : n === 0 ? { s: Math.abs(q[0] % 2) < .4 ? -.2 : 0 } : Math.abs(q[0]) < .9 || Math.abs(q[1] - 1) < .9 ? { mat: n >= 6 ? 'glow' : 'steel', s: .12 } : { mat: n > 1 ? 'cloth' : 'steel', s: -.1 }; });
  ell(at([0, 1, 1.3]), [n > 3 ? 2 : 1.6, n > 3 ? 2 : 1.6, 1.1], F, n > 3 ? 'ruby' : 'gold');
  if (n >= 4) for (const s of [-1, 1]) cone(at([s * W * .7, H * .6, 0]), at([s * (W + .8), H * 1.12, .3]), 1.3, .25, 'gold'); if (n >= 6) { cone(at([0, H * .85, 0]), at([0, H * 1.32, .4]), 1.5, .25, 'gold'); cone(at([0, -H * .8, 0]), at([0, -H * 1.25, .3]), 1.5, .25, 'gold'); }
  if (n === TOP) for (let i = 0; i < 5; i++) { const a = (i - 2) * .5; ell(at([Math.sin(a) * W * .62, Math.cos(a) * H * .62, 1.3]), [.9, .9, .7], F, hue(i)); }
};
const daggers = (X, n, dz) => { const L = n >= 6 ? 10.5 : 9, w = 1.35, d2 = ap(X.T, norm(X.o.blade2 || [.55, -.25, .6])); X.tip = blade(X.hrT, X.dir, L, w, n, 2); const t2 = X.tip2 = blade(X.hl, d2, L, w, n, 2); glint(X, X.tip, n, dz, 4); glint(X, t2, n, dz, 4); };
const staff = (kind) => (X, n, dz) => {
  const { sp, I, B, o } = X, g = o.cast || 0, top = sp(16.4), r = 2.6 + n * .14 + g * .8, F = v => add(top, ap(B, v)), long = kind === 'mace' ? -5 : -10;
  cone(sp(long), sp(13), .8, .95, kind === 'mace' && n ? 'steel' : 'wood', q => n > 2 && Math.abs(q[1] - .35) < .05 ? { mat: 'gold' } : null); ell(sp(long), [1.15, 1.15, 1.15], I, 'gold'); ell(sp(11.5), [1.5, 1.2, 1.5], B, 'gold');
  const ring = (R0, w, m = 'gold', a0 = 0, a1 = 1) => { for (let i = 0; i < 14; i++) { const t = a0 + (a1 - a0) * i / 14, u = a0 + (a1 - a0) * (i + 1) / 14, p = v => F([Math.sin(v * PI * 2) * R0, Math.cos(v * PI * 2) * R0, 0]); cone(p(t), p(u), w, w, m); } };
  const ray = (a, r0, r1, w = 1.1, m = 'gold') => cone(F([Math.sin(a) * r0, Math.cos(a) * r0, 0]), F([Math.sin(a) * r1, Math.cos(a) * r1, 0]), w, .2, m);
  if (kind === 'spirit') {   // 정령 지팡이: 살아 있는 가지가 초승달처럼 휘어 정령 구슬을 감싼다
    const R0 = 5.2 + (n > 4 ? .8 : 0), W = n > 2 ? 'gold' : 'wood', p = (a, k = R0) => F([Math.sin(a) * k, Math.cos(a) * k * 1.08 + 1.2, 0]);
    ell(F([0, 1.2, 0]), [r * .95, r, r * .95], B, 'glow', () => ({ s: .1 }));
    for (const [s, e] of [[1, .5], [-1, 1.25]]) for (let i = 0; i < 7; i++) { const a = PI - (PI - e) * i / 7, c = PI - (PI - e) * (i + 1) / 7, w = k => 1.45 * (1 - k * .8); cone(p(s * a), p(s * c), w(i / 7), w((i + 1) / 7), W); }
    const leaf = (a, l) => cone(p(a, R0), p(a + .12 * Math.sign(a), R0 + l), 1.5, .2, n > 5 ? 'glow' : 'leaf', () => ({ s: .05 })); for (const a of [-2.1, 1.7, ...(n > 1 ? [-1.5] : []), ...(n > 2 ? [2.4, 1] : []), ...(n > 4 ? [-2.7] : [])]) leaf(a, 3 + (n > 4 ? .9 : 0));
    if (n >= 3) ell(sp(11.5), [1.7, 1.5, 1.7], B, 'ruby'); if (n >= 4) cone(p(.5), p(.3, R0 + 4.4), 1, .2, W); if (n >= 6) { cone(p(-1.25), p(-1, R0 + 4.6), 1, .2, W); for (const [i, m] of ['ember', 'icy', 'leaf', 'zap'].entries()) { const b = (o.ph || 0) * .5 + i / 4 * PI * 2; ell(F([Math.sin(b) * 8.6, Math.cos(b) * 7.6 + 1.2, Math.sin(b) * 2]), [1.3, 1.3, 1.3], I, m, () => ({ s: .2 })); } }
  } else if (kind === 'mace') {   // 철퇴: 날개 달린 머리
    ell(top, [2.6, 3.1, 2.6], B, n ? 'steel' : 'wood'); const k = n > 3 ? 5 : 4.4; for (const s of [-1, 1]) { box(F([s * 2.6, 0, 0]), [k - 2.6, 2.4, .5], B, .4, n ? 'blade' : 'wood'); if (n >= 4) cone(F([s * k, .6, 0]), F([s * (k + 1.9), 2.6, 0]), 1, .2, 'gold'); } box(F([0, 0, 2.6]), [.5, 2.4, 1.4], B, .4, n ? 'blade' : 'wood');
    cone(F([0, 2.6, 0]), F([0, n > 4 ? 7.4 : 5.6, 0]), 1.3, .25, 'gold'); ell(F([0, 0, 3.4]), [1.2 + g * .4, 1.2 + g * .4, 1], B, n > 1 ? 'glow' : 'gold'); if (n >= 6) ring(6.2, .6, 'gold', -.32, .32);
  } else if (kind === 'sun') {   // 홀: 해 모양 테
    ell(top, [r, r, r], B, 'glow'); ring(4.8, n ? .8 : .6); const k = n < 2 ? 2 : n < 5 ? 4 : 8; for (let i = 0; i < k; i++) ray(i / k * PI * 2, 4.8, i % 2 && k > 4 ? 6.8 : 7.4 + (n > 5 ? 1 : 0)); if (n >= 7) ring(7.2, .45, 'glow'); if (n === 6) for (const s of [-1, 1]) { ray(s * 1.9, 5, 9.4, 1.3); ray(s * 2.3, 5, 8.2, 1.1); }
  } else {   // 지팡이: 보석을 감싼 발톱. 원소 지팡이는 세 원소가 돈다
    ell(top, [r, r * 1.15, r], B, 'glow'); const c = n < 1 ? 2.6 : 3.7 + (n > 4 ? .8 : 0); for (const s of [-1, 1]) { cone(sp(12), add(sp(15), mul(B[0], s * c)), .9, .9, 'gold'); cone(add(sp(15), mul(B[0], s * c)), add(sp(n > 2 ? 20.6 : 19.4), mul(B[0], s * c * .75)), .9, .3, 'gold'); if (n >= 4) cone(add(sp(14.6), mul(B[0], s * c)), add(sp(17), mul(B[0], s * (c + 2.8))), .9, .2, 'gold'); }
    if (n >= 6) { cone(F([0, 2, 0]), F([0, 7.6, 0]), 1.5, .2, 'glow'); ring(6, .45, 'gold', -.3, .3); }
    if (kind === 'trio') { const a = (o.ph || 0) * .5; for (const [i, m] of ['ember', 'icy', 'zap'].entries()) { const b = a + i / 3 * PI * 2; ell(F([Math.sin(b) * 6.4, Math.cos(b) * 5.4 + 1, Math.sin(b * 1) * 1.5]), [1.35, 1.35, 1.35], I, m, () => ({ s: .2 })); } }
  }
  if (n === TOP) { const a0 = (o.ph || 0) * .3; for (let i = 0; i < 20; i++) { const a = a0 + i / 20 * PI * 2, b = a0 + (i + 1) / 20 * PI * 2, q = v => F([Math.sin(v) * 7.8, Math.cos(v) * 7.8 + .6, -1]); cone(q(a), q(b), .6, .6, hue(i / 4)); } }   // 무지개 고리
  if (g) X.sparks.push([top, X.c.spark && n < 3 ? X.c.spark : dz.spark, 12 + g * 9, 7 + g * 2.4, g * 3]); else glint(X, top, n, dz, 7); X.tip = top;
};
const bow = (X, n, dz) => {
  const { hr: nk, hl: hr, T, o } = X, f = ap(T, [0, 0, 1]), u = ap(T, norm([(o.back ? -1 : 1) * (o.tilt || .2), 1, 0])), k = 12.5 + (n > 3 ? 1.2 : 0), P0 = (a, e = 0) => add(hr, add(mul(u, Math.sin(a) * (k + e)), mul(f, (Math.cos(a) - 1) * 6.4 + e))), N = 8, A = 1.25;
  for (let i = 0; i < N; i++) { const a = -A + i / N * 2 * A, b = -A + (i + 1) / N * 2 * A, w = n > 2 ? 1.35 : 1.15; cone(P0(a), P0(b), w, w, i === 3 || i === 4 ? 'leather' : n === TOP ? hue(i) : n > 2 && (i === 1 || i === 6) ? 'gold' : n > 3 ? 'blade' : 'wood'); }
  for (const s of [-1, 1]) { ell(P0(s * A), [1.3, 1.3, 1.3], T, n > 4 ? 'ruby' : 'gold'); if (n >= 3) cone(P0(s * A), add(P0(s * A), add(mul(u, s * 3.4), mul(f, 2.4))), 1, .2, 'gold'); if (n >= 4) cone(P0(s * .6), add(P0(s * .75), mul(f, n > 5 ? 4.4 : 3)), 1.2, .2, n > 5 ? 'gold' : 'blade'); if (n >= 6) cone(P0(s * .95), add(P0(s * 1.1), mul(f, 4)), 1.1, .2, 'gold'); }
  if (n >= 2) ell(add(hr, mul(f, 1.5)), [1.3, 1.5, 1.3], T, n > 5 ? 'glow' : 'ruby');
  const nock = o.draw ? nk : mix(P0(-A), P0(A), .5), st = n > 4 ? 'glow' : 'white'; cone(P0(-A), nock, .32, .32, st); cone(nock, P0(A), .32, .32, st);
  if (o.draw) { const d = norm(add(hr, mul(nock, -1))), e = add(hr, mul(d, 4.5)); cone(nock, e, .5, .5, n > 4 ? 'glow' : 'wood'); cone(e, add(e, mul(d, 3)), 1.2, .2, 'blade'); cone(nock, add(nock, mul(d, 2)), 1.1, .9, 'ruby'); }
  if (n === TOP) for (const s of [-1, 1]) for (const [i, l] of [7, 5.6].entries()) cone(P0(s * (.5 + i * .35)), add(P0(s * (.75 + i * .4)), mul(f, l)), 1.1, .2, 'glow');
  glint(X, P0(A), n, dz, 5); X.tip = hr;
};
const hammer = (X, n, dz) => {
  const { sp, B, I } = X, W = 5 + (n > 2 ? .6 : 0) + (n > 5 ? .5 : 0), c = sp(15.5), F = v => add(c, ap(B, v));
  cone(sp(-4), sp(14), .85, .85, n > 3 ? 'steel' : 'wood'); ell(sp(-4.6), [1.3, 1.3, 1.3], I, 'gold');
  box(c, [W, 2.6, 2.4], B, .7, n ? 'steel' : 'wood', q => Math.abs(q[0]) > W - 1.2 ? { mat: 'gold' } : n && Math.abs(q[0]) < 1.2 ? { mat: 'gold' } : null);
  if (n >= 2) ell(F([0, 0, 3]), [1.4, 1.4, .8], B, 'glow'); if (n >= 3) cone(F([0, 2.4, 0]), F([0, n > 5 ? 7 : 5.4, 0]), 1.4, .2, 'gold'); if (n >= 4) for (const s of [-1, 1]) cone(F([s * W, 0, 0]), F([s * (W + 2.6), 0, 0]), 1.6, .2, n > 5 ? 'glow' : 'blade'); if (n >= 6) for (const s of [-1, 1]) cone(F([s * W * .7, 2, 0]), F([s * (W + 1.6), 5.4, 0]), 1.2, .2, 'gold');
  if (n === TOP) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) cone(F([s * (W - 1), 1.6 - i * 1.6, 1]), F([s * (W + 5.2 - i), 7 - i * 3.4, .5]), 1.2, .2, i ? hue(i + (s > 0 ? 2 : 0)) : 'glow');
  X.tip = sp(20); glint(X, c, n, dz, 7);
};
const both = (...f) => (...a) => f.forEach(g => g(...a));
// 무기 종류. 이름은 js/data.js의 JOB_WEAPON, GEAR_NAME과 짝이 맞는다
// 3등신 전사의 넓은 칼: 긴 금빛 날밑, 날 밑동의 금빛 쐐기, 가운데가 꺾인 넓은 날
const broad = (L, W) => (X, n, dz) => {
  const B = face(X.dir), q = (t, x = 0) => add(add(X.hrT, mul(X.dir, t)), mul(B[0], x)), up = B[0][1] > 0 ? 1 : -1, tip = L - W * 1.1, side = (x) => x * up > 0 ? .1 : -.2;
  cone(q(-3), q(2.4), .85, .85, 'leather'); cone(q(2.6, -5.2), q(2.6, 5.2), .72, .72, 'gold'); for (const s of [-1, 1]) ell(q(2.7, s * 5.5), [1.05, 1.05, 1.05], B, 'gold');
  box(q(3 + tip / 2), [W, tip / 2, .3], B, .12, 'blade', v => ({ s: Math.abs(v[0]) < .2 ? .2 : side(v[0]) }));
  for (const s of [-1, 1]) tri(q(3 + tip, 0), q(3 + tip, s * (W + .1)), q(3 + L + W * .5), .36, 'blade', () => ({ s: side(-s) * .7 }));
  cone(q(3), q(8.4), 2.1, .2, 'gold'); ell(q(2.7), [1.5, 1.3, 1.3], B, n > 3 ? 'ruby' : 'gold'); X.tip = q(3 + L + W * .5); glint(X, mix(X.hrT, X.tip, .7), n, dz, 6);
};
export const KIND = {
  '금날개 대검': broad(24, 2.7),
  '대검': sword(25, 2.7), '검과 방패': both(sword(20, 2.2), shield()), '양손대검': sword(26, 3.3), '단검': daggers, '쌍단검': daggers, '활': bow,
  '지팡이': staff('orb'), '원소 지팡이': staff('trio'), '정령 지팡이': staff('spirit'), '철퇴': staff('mace'), '홀': staff('sun'), '망치와 방패': both(hammer, shield(1.1)),
};
const ELEM = { ember: R('#ff6a2a'), icy: R('#7ad0ff'), zap: R('#ffe04a'), leaf: R('#6ac84a') };
export const weapon = (kind, n) => { const dz = DESIGNS[n]; return { ramp: { ...dz.ramp, ...ELEM, ...PRISM }, trail: dz.trail, make: (X) => KIND[kind](X, n, dz) }; };
