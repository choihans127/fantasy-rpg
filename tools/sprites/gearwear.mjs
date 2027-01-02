// 장비 창에 나오는 왼손 장비, 방어구, 장신구 그림. 판과 등급의 주제는 무기(gearart.mjs)와 같다.
//   왼손은 '직업-off-번호', 방어구는 '직업-부위', 반지와 귀걸이는 모든 직업이 함께 쓴다.
import { bend, mirror, PRISM } from './gearkit.mjs'; import { prism, flow, orn, jewel } from './gearmood.mjs';
const up = (B, x = 24, y = 24, a = 90, k = 1) => B.frame(x, y, a, k);   // u 위쪽, v 오른쪽
const sym = (p, n = 6) => mirror(bend(p, n)), D = Math.PI / 180;
const grow = (p, k, du = 0) => p.map(([u, v]) => [u * k + du, v * k]);
// 등급마다의 결: 낡은 흠집, 흐르는 빛, 비늘, 잎맥, 타는 결, 어두운 골, 무지갯빛 광택
const tex = (g, k = 1) => (u, v) => [Math.sin(u * 2.1 + v * 3.1) > .92 ? -.22 : 0, flow(.34, .09)(u, v), Math.sin(u * .9 + Math.abs(v) * .9) > .6 ? .09 : 0, Math.sin(u * .8 - Math.abs(v) * .9) > .8 ? -.13 : 0, Math.sin(u * .6 + Math.sin(v * .6) * 2) > .7 ? .12 : 0, Math.sin(u * .9 + Math.sin(v * .8) * 1.6) > .84 ? -.16 : 0, flow(.42, .12)(u, v)][g] * k;
// 천의 주름: 아래로 갈수록 벌어진다
const fold = (g, n = 1) => (u, v) => Math.sin(v * n + u * .06 * Math.sign(v)) > .62 ? -.15 : Math.sin(v * n + u * .06 * Math.sign(v)) < -.7 ? .08 : 0;
// 옷자락의 끝: v = w에서 v = -w까지 등급마다 다른 모양으로 이어지는 점들
function hem(g, u, w, d = 2.6) {
  const n = [7, 2, 4, 4, 5, 5, 5][g], o = []; if (g === 1) return [[u, w], [u, -w]];
  for (let i = 0; i < n; i++) { const a = w - 2 * w * i / n, s = 2 * w / n; if (g === 0) o.push([u + (i % 3 - 1) * .7, a], [u - (i % 2) * 1.1, a - s * .5]); else if (g === 2) o.push([u, a], [u - d * 1.2, a - s * .5]); else if (g === 3 || g === 6) o.push([u + .6, a], [u - d * .6, a - s * .2], [u - d, a - s * .5], [u - d * .6, a - s * .8]); else if (g === 4) o.push([u, a], [u - d * .5, a - s * .2], [u - d * 1.5, a - s * .66], [u - d * .2, a - s * .86]); else o.push([u, a], [u - d * (i % 2 ? .9 : 1.7), a - s * .5]); }
  return [...o, [u, -w]];
}
const rim = (F, p, r, mat, o) => F.tube([...p, p[0]], r, r, mat, { b: r, ...o });
const glowy = (g) => g === 5 ? ['gem', { line: 0, lit: .5 }] : g === 6 ? [prism(.22), { line: 0, lit: .6 }] : g >= 3 ? ['glow', { line: 0, lit: .6 }] : ['metal', { line: 0 }];
// 장식 줄: 높은 등급은 빛난다
const line = (F, p, r, g) => { const [m, o] = glowy(g); F.tube(p, r, r, m, { thin: 1, ...o }); };
/* ----- 방패 ----- */
const SHIELD = [
  [[17, 0], [14.6, 9], [6, 15.6], [-6, 15.6], [-14.6, 9], [-17, 0]],
  [[17, 0], [15.4, 8], [17, 14.4], [5, 15.4], [-7, 11.4], [-20, 0]],
  [[11, 0], [13, 6.4], [21, 14.6], [9, 15.4], [-5, 11.6], [-21, 0]],
  [[20.6, 0], [14, 7.6], [8, 14.6], [-3, 14.8], [-12, 8.6], [-21.6, 0]],
  [[14, 0], [20, 4.4], [15.6, 8.6], [20.6, 14.4], [7, 15], [-7, 11.6], [-20.6, 0]],
  [[19, 0], [13.6, 4.6], [20.6, 15], [11, 12.6], [6, 17], [0, 12.6], [-6, 14], [-9, 9], [-21.6, 0]],
  [[19, 0], [15, 5.4], [16.4, 12.6], [5, 14], [-8, 10.4], [-21, 0]],
];
const shield = (kind) => (B, g) => {
  const F = up(B), k = kind === 1 ? [1.02, .9] : [1, 1], P = SHIELD[g].map(([u, v]) => [u * k[0], v * k[1]]), sharp = g === 2 || g === 5, out = sharp ? mirror(P) : sym(P), inn = out.map(([u, v]) => [u * .78 + .2, v * .78]), base = g === 0 ? 'wood' : kind === 2 ? 'acc' : 'blade';
  if (g === 6) for (const [a, l, u] of [[30, 15, 7], [52, 17, 4], [76, 15, 0], [100, 12, -4]]) F.both(f => f.plume(u, 8, a, l, 2.8, a === 52 ? 'soft' : 'acc', { add: () => .1 }));
  if (g === 3) F.both(f => { f.leaf(8, 11, 62, 10, 3, 'acc'); f.leaf(-7, 10, 110, 9, 2.7, 'soft'); }); if (g === 4) F.both(f => { f.fire(4, 12, 46, 10, 3, 'acc'); f.fire(-5, 10, 60, 9, 2.6, 'acc'); });
  F.poly(out, g === 5 ? 'metal' : 'metal', { as: 'round', b: 3.4 });
  const quarter = (u, v) => (u > 1) === (v > 0) ? 'blade' : g === 0 ? 'acc' : g === 6 ? 'soft' : 'cloth';
  F.poly(inn, kind === 1 ? quarter : base, { as: 'round', b: 9, add: g === 0 && kind !== 1 ? (u, v) => Math.abs(((v + 50) % 5) - 2.5) < .5 ? -.3 : tex(0)(u, v) : tex(g) });
  if (g > 1) rim(F, out.map(([u, v]) => [u * .78 + .2, v * .78]), .55, g === 5 ? 'gem' : g === 6 ? prism(.2) : g === 2 ? 'glow' : 'glow', { line: 0, lit: .5, thin: 1 });
  if (kind === 0) {
    if (g === 0) { F.tube([[0, -13], [0, 13]], 1.3, 1.3, 'metal'); F.ell(0, 0, 5, 5, 'metal'); F.ell(0, 0, 2.4, 2.4, 'blade'); for (const a of [45, 135, 225, 315]) F.ell(Math.cos(a * D) * 14.6, Math.sin(a * D) * 14.6, 1.1, 1.1, 'blade'); return; }
    if (g === 1) { F.poly([[12, 0], [3, 3], [-13, 0], [3, -3]], 'metal'); F.tube([[2, -9.6], [2, 9.6]], 1.4, 1.4, 'metal'); }
    if (g === 2) { F.poly(mirror([[6, 0], [9, 4], [5, 8.6], [-1, 9.4], [-7, 5], [-4, 4.8], [0, 5.4], [2, 3.4], [1, 0]]), 'metal'); F.dia(-9, 0, 4, 1.8); }
    if (g === 3) { F.tube([[-15, 0], [12, 0]], .9, .6, 'metal'); F.both(f => { f.leaf(-9, .4, 48, 7.6, 2, 'acc'); f.leaf(4, .4, 44, 8, 2, 'soft'); }); }
    if (g === 4) { for (let i = 0; i < 8; i++) F.fire(1, 0, i * 45, i % 2 ? 9 : 11.6, 2.3, i % 2 ? 'metal' : 'acc'); }
    if (g === 5) { F.both(f => { f.tube([[3, 3], [9, 6], [12, 4]], 1.5, .2, 'metal'); f.tube([[-3, 3], [-8, 5], [-13, 1.4]], 1.5, .2, 'metal'); }); }
    if (g === 6) { F.poly([[13, 0], [3, 2.6], [1, 9], [-1, 2.6], [-15, 0], [-1, -2.6], [1, -9], [3, -2.6]], 'metal'); F.ring(1, 0, 7, .6, prism(.3), { thin: 1 }); }
    jewel(F, g, 1, 0, 3.6);
  }
  if (kind === 1) {   // 네 칸 문장과 왕관
    F.tube([[13, 0], [-15, 0]], 1, 1, 'metal'); F.tube([[1, -10.4], [1, 10.4]], 1, 1, 'metal');
    if (g === 0) { F.ell(1, 0, 3, 3, 'metal'); F.both(f => f.ell(7.6, 6, 1.5, 1.5, 'metal')); return; }
    F.both(f => orn(f, g, 3, 2, [0, 60, 54, 50, 50, 52, 46][g], g === 1 ? 7 : 8.4)); F.poly(mirror([[-3, 0], [-3, 4.6], [5.6, 5.8], [1.6, 2.9], [7.4, 0]]), g === 5 ? 'acc' : 'metal', { as: 'flat' }); jewel(F, g, -4.6, 0, 2.7);
    if (g !== 5) F.both(f => f.dia(-8, 4.6, 2, 1.3, g === 2 ? 'glow' : 'gem'));
  }
  if (kind === 2) {   // 해와 십자
    const n = g < 2 ? 8 : 12; if (g) for (let i = 0; i < n; i++) F.sub(2, 0, i * 360 / n).poly([[5, -1.4], [i % 2 ? 8.4 : 10.6, 0], [5, 1.4]], g === 5 ? 'metal' : i % 2 ? 'metal' : 'glow');
    F.poly([[13, -1.7], [13, 1.7], [4, 1.5], [4, 8.6], [0, 8.6], [0, 1.5], [-15, 1], [-15, -1], [0, -1.5], [0, -8.6], [4, -8.6], [4, -1.5]], g === 0 ? 'metal' : g === 6 ? 'glow' : 'metal', { as: 'flat', add: flow(.5, .1) }); jewel(F, g, 2, 0, g ? 3.1 : 2.4);
  }
  if (g === 1 && kind !== 1) F.dia(16.4, 0, 3, 2.4); if (g === 2) F.dia(11.6, 0, 4.6, 2.4); if (g === 4) F.fire(13, 0, 0, 9, 2.4, 'acc'); if (g === 6) { F.ell(17, 0, 2.6, 2.6, 'metal'); F.gem(17, 0, 1.8); } if (g === 3) F.gem(17, 0, 2);
};
/* ----- 전사 둘째: 사슬을 감은 완갑 ----- */
function chainArm(B, g) {
  const F = up(B, 24, 24, 58); const m = g === 0 ? 'hide' : g === 5 ? 'metal' : 'blade';
  if (g > 1) F.both(f => { orn(f, g, 8, 6.6, [0, 0, 48, 46, 46, 50, 40][g], 11); if (g > 2) orn(f, g, -4, 6, [0, 0, 60, 60, 56, 62, 54][g], 9); });
  F.poly(sym([[19, 0], [18.4, 6.4], [14, 8.6], [4, 7.6], [-8, 6], [-17, 6.8], [-18, 0]]), m, { as: 'round', b: 7, add: tex(g) });
  F.poly(mirror([[22.4, 0], [19, 5], [11, 5.6], [-2, 3.6], [-9, 0]]), g === 0 ? 'metal' : g === 5 ? 'blade' : 'metal', { as: 'facet', add: tex(g) });
  F.tube([[-17, -6.4], [-17, 6.4]], 1.6, 1.6, 'metal'); F.tube([[17, -7], [15.6, 0], [17, 7]].map(([u, v]) => [u - 4, v * 1.1]), 1.3, 1.3, 'metal');
  for (const u0 of [5.4, -8.6]) for (let j = 0; j < 5; j++) { const v = -8 + j * 4, u = u0 - j * 1.1, e = g === 0 ? 'soft' : g === 5 ? 'acc' : g === 4 || g === 6 ? 'glow' : 'metal'; if (j % 2) F.tube([[u + .5, v - 1.8], [u - .5, v + 1.8]], 1.1, 1.1, e); else F.put((x, y) => Math.abs(Math.hypot((x - u) / .8, y - v) - 2) - .8, e, { b: .9 }); }   // 두 번 감은 사슬
  jewel(F, g, 15.4, 0, 2.8); const T = up(B, 35, 29, -80); for (let j = 0; j < 4; j++) { const u = j * 3.3; if (j % 2) T.tube([[u - 1.4, 0], [u + 1.4, 0]], .8, .8, g > 3 ? 'glow' : 'metal'); else T.put((x, y) => Math.abs(Math.hypot((x - u) / 1.3, y) - 1.7) - .7, g > 3 ? 'glow' : 'metal', { b: .9 }); } if (g) T.dia(13, 0, 3.4, 2.2, g === 5 ? 'metal' : 'gem'); else T.ell(12, 0, 2, 2, 'metal');
}
/* ----- 화살통 ----- */
function quiver(B, g) {
  const F = up(B, 22.4, 27.6, 66, .86);
  for (const [v, a, l] of [[-4.4, -12, 20], [4.4, 12, 20], [0, 0, 22.6], [-2.2, -5, 17], [2.4, 6, 17]]) { const f = F.sub(7, v, a); f.tube([[0, 0], [l - 4, 0]], .7, .7, g > 3 ? 'glow' : 'soft'); const c = l < 18 ? 'soft' : g === 0 ? 'acc' : g === 6 ? PRISM[(v + 5 | 0) % 5] : 'gem'; for (const s of [1, -1]) if (g === 3) f.leaf(l - 9, 0, s * 26, 9.4, 1.9, c === 'gem' ? 'acc' : c); else if (g === 4) f.fire(l - 8, 0, s * 20, 9, 1.8, l < 18 ? 'metal' : 'acc'); else f.plume(l - 9, 0, s * 17, g === 6 ? 11 : 9, 1.9, c); }
  if (g > 1) F.both(f => orn(f, g, 5, 5.6, [0, 0, 74, 66, 62, 70, 58][g], [0, 0, 10, 10, 10, 11, 12][g]));
  F.poly(sym([[9, 0], [9, 6.6], [0, 6], [-16, 4.6], [-20, 3], [-21, 0]]), g === 0 ? 'hide' : g === 5 ? 'metal' : g === 1 ? 'cloth' : 'cloth', { as: 'round', b: 7, add: tex(g) });
  F.poly(mirror([[6, 0], [2, 2.6], [-10, 1.8], [-14, 0]]), g === 0 ? 'wood' : g === 5 ? 'blade' : 'blade', { as: 'flat', add: tex(g) });
  F.tube([[8.6, -6.6], [7.6, 0], [8.6, 6.6]], 1.7, 1.7, 'metal'); F.tube([[-13.6, -5], [-14.4, 0], [-13.6, 5]], 1.4, 1.4, 'metal'); if (g === 0) for (const u of [3, -2, -7]) F.tube([[u, -2], [u - 1.6, 2]], .5, .5, 'soft', { line: 0, thin: 1 });
  jewel(F, g, -20, 0, 1.9); jewel(F, g, 1, 0, g ? 2.6 : 2); F.tube([[5, 6.4], [-3, 12.6], [-14, 5.4]], 1, 1, 'hide', { b: 1.4 }); F.ell(-3, 12.3, 1.7, 1.7, 'metal');
}
/* ----- 책 넷 ----- */
const book = (kind) => (B, g) => {
  const F = up(B, 24, 24.5, 82), W = 12.6, H = 16.4, cov = g === 0 ? 'hide' : g === 5 ? 'blade' : kind === 'pray' ? (g === 6 ? 'acc' : g === 1 ? 'soft' : 'cloth') : kind === 'song' ? (g === 6 ? 'soft' : g === 1 ? 'soft' : 'cloth') : g === 6 ? 'soft' : 'cloth', page = g === 6 ? '#fffaf0' : g === 5 ? '#d8b8b0' : '#f0e2c0';
  if (g > 1) F.both(f => orn(f, g, H - 5, W - 3, [0, 0, 44, 44, 40, 46, 34][g], [0, 0, 11, 11, 10, 11, 13][g])); if (g === 5 || g === 2) F.both(f => orn(f, g, 5 - H, W - 2, g === 2 ? 130 : 110, 8)); if (g === 6) F.both(f => f.plume(-4, W - 2, 78, 10, 2.5, 'soft'));
  F.poly([[H - 2, -W + 2], [H - 2, W + 2.4], [-H - 2.4, W + 2.4], [-H - 2.4, -W + 2]], cov, { as: 'flat', add: () => -.2 });   // 뒤표지
  F.poly([[H - 2, -W + 2], [H - 2, W + 1.4], [-H - 1.2, W + 1.4], [-H - 1.2, -W + 2]], page, { as: 'flat', add: (u, v) => Math.sin(v * 5) > .3 || u < -H && Math.sin(u * 6) > 0 ? -.16 : 0 });   // 속지
  F.poly([[H, -W], [H, W - .6], [-H, W - .6], [-H, -W]], cov, { as: 'round', b: 2.4, add: tex(g) });
  F.poly([[H, -W - .8], [H, -W + 3], [-H, -W + 3], [-H, -W - .8]], g === 0 ? 'grip' : g === 5 ? 'metal' : 'hide', { as: 'round', b: 3, add: (u) => Math.abs(((u + 50) % 8) - 4) < .9 ? .3 : 0 });
  const cm = g === 0 ? 'metal' : 'metal', c = 1.2;   // 모서리 쇠: 등급마다 크기가 다르다
  for (const [s, t] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const u = s * H, v = t > 0 ? W - .6 : -W + 3, q = [3.4, 5, 5, 4.4, 5.4, 5.4, 6][g], a = (x, y) => [u - s * x, v - t * y]; if (g === 0 && t < 0) continue; F.poly(g === 2 || g === 5 ? [a(-.6, -.6), a(-.6, q), a(q * .36, q * .36), a(q, -.6)] : g === 4 ? [a(-.6, -.6), a(-.6, q), a(1.4, q * .5), a(q * .6, q * .7), a(q * .5, 1.4), a(q, -.6)] : [a(-.6, -.6), a(-.6, q), a(q, -.6)], cm, { as: 'flat' }); }
  const r = F.sub(0, c, 0), R = [[H - 3.4, 4.6], [H - 3.4, W - 5], [3 - H + .4, W - 5], [3 - H + .4, 4.6]]; if (g > 0) { const y0 = -W + 4.8, y1 = W - 2.6; line(F, [[H - 2, y0 + 4], [H - 2, y1 - 4]], .5, g); line(F, [[2 - H, y0 + 4], [2 - H, y1 - 4]], .5, g); line(F, [[H - 7, y1], [7 - H, y1]], .5, g); }
  if (kind === 'magic') {   // 별과 눈
    const n = [4, 4, 4, 6, 8, 5, 8][g]; if (g) { r.ring(0, 0, 7, .8, g === 6 ? prism(.3) : 'metal'); for (let i = 0; i < n; i++) { const f = r.sub(0, 0, i * 360 / n + (g === 5 ? 180 : 0)); if (g === 4) f.fire(3, 0, 0, 7.4, 1.9, 'acc'); else if (g === 3) f.leaf(2.6, 0, 0, 7.4, 1.8, 'acc'); else f.poly([[2, -2], [9.4, 0], [2, 2]], g === 5 ? 'metal' : 'glow'); } } else { r.ring(0, 0, 5, .8, 'metal'); } jewel(r, g, 0, 0, g ? 3.2 : 2.6);
  }
  if (kind === 'spirit') {   // 나무와 네 정령의 구슬
    r.tube([[-9, 0], [-3, .6], [2, 0]], 1.5, 1, g === 0 ? 'wood' : 'metal'); for (const [u, v, a] of [[-2, .6, 50], [0, -.4, -52], [2, 0, 0], [1.4, .4, 32], [1.4, -.4, -32]]) r.leaf(u, v, a, g > 2 ? 9 : 7.6, 2.4, g === 0 ? 'soft' : g === 5 ? 'acc' : g === 6 ? 'glow' : Math.abs(a) > 40 ? 'soft' : 'glow'); r.tube([[-9.4, -4], [-8.4, 0], [-9.4, 4]], .8, .8, g === 0 ? 'wood' : 'metal');
    if (g) for (const [u, v, k] of [[10, -5.8, '#ff6a2a'], [10, 5.8, '#58b8ff'], [-10.4, -6, '#9af08a'], [-10.4, 6, '#e0a850']]) { r.ell(u, v, 2.2, 2.2, 'metal'); r.gem(u, v, 1.5, k); } jewel(r, g, .6, 0, g ? 2.2 : 1.6);
  }
  if (kind === 'pray') {   // 십자와 후광
    if (g > 1) for (let i = 0; i < 12; i++) r.sub(2, 0, i * 30).tube([[4.6, 0], [i % 2 ? 7.4 : 8.8, 0]], .9, .3, g === 5 ? 'metal' : 'glow'); if (g) r.ring(2, 0, 5, .9, g === 6 ? prism(.3) : 'metal');
    r.poly([[10.6, -1.5], [10.6, 1.5], [3.6, 1.5], [3.6, 7], [.6, 7], [.6, 1.5], [-10.6, 1.5], [-10.6, -1.5], [.6, -1.5], [.6, -7], [3.6, -7], [3.6, -1.5]], g === 0 ? 'metal' : 'metal', { as: 'flat', add: flow(.6, .12) }); jewel(r, g, 2.1, 0, g ? 2.4 : 1.5); F.tube([[-H + 1, 5], [-H - 5, 5.4]], 1.3, 1.1, g === 0 ? 'acc' : 'gem', { as: 'flat' });
  }
  if (kind === 'song') {   // 오선과 음표
    r.poly([[9.6, -6.6], [9.6, 6.6], [-9.6, 6.6], [-9.6, -6.6]], page, { as: 'flat' }); for (const u of [6, 3, 0, -3, -6]) r.tube([[u, -5.6], [u, 5.6]], .35, .35, '#8a7058', { line: 0, thin: 1, shine: 0 });
    const ink = g === 0 ? '#4a3428' : g === 6 ? 'gem' : g === 5 ? '#7a1030' : 'acc'; r.ell(-4.4, -2.9, 1.9, 2.3, ink); r.ell(-3, 3.4, 1.9, 2.3, ink); r.tube([[-4, -1], [6, -1]], .7, .7, ink); r.tube([[-2.6, 5.2], [7.4, 5.2]], .7, .7, ink); r.tube([[6, -1], [7.4, 5.2]], 1.2, 1.2, ink); if (g) jewel(F, g, -H + 2.2, 1.6, 2.2);
  }
};
/* ----- 원소 보주: 불, 얼음, 번개가 도는 구슬과 받침 ----- */
function orb(B, g) {
  const F = up(B, 24, 24), c = 4, R = 11;
  if (g > 1) F.both(f => { orn(f, g, -8, 6, [0, 0, 60, 62, 56, 60, 52][g], [0, 0, 15, 13, 13, 15, 15][g]); if (g > 2) orn(f, g, -11, 6, [0, 0, 0, 92, 86, 96, 82][g], 10); });
  F.poly(mirror([[-9, 0], [-10, 6.4], [-14, 4], [-17, 8.6], [-20, 9.4], [-20.6, 0]]), g === 0 ? 'wood' : 'metal', { as: 'round', b: 5, add: tex(g) });
  const el = (u, v) => { const r = Math.hypot(u - c, v), a = Math.atan2(v, u - c) + r * .2, k = ((a / (Math.PI * 2) * 3) % 3 + 3) % 3; return k < 1 ? '#ff5a24' : k < 2 ? '#38a4ff' : '#ffd834'; };
  F.ell(c, 0, R, R, el, { b: R * 1.2, shine: .7, add: (u, v) => { const a = Math.atan2(v, u - c) + Math.hypot(u - c, v) * .2, k = ((a / (Math.PI * 2) * 3) % 1 + 1) % 1; return k > .4 && k < .6 ? .24 : k < .12 || k > .9 ? -.12 : 0; } }); F.ell(c, 0, 3.4, 3.4, 'glow', { line: 0, lit: .7 });
  F.ell(c + 5.6, -5, 2.4, 1.5, '#ffffff', { line: 0, lit: .8 });
  F.both(f => f.tube([[-10, 3.6], [-7, 9], [0, 11.6], [5, 10.4]], 1.7, .5, g === 0 ? 'wood' : 'metal')); F.tube([[-10, 0], [-6.6, 0]], 2.2, 1.2, g === 0 ? 'wood' : 'metal');
  if (g === 6) F.ring(c, 0, 15.6, .7, prism(.3), { thin: 1 }); if (g === 1) F.both(f => f.dia(6.6, 10.6, 3, 1.8, 'metal')); jewel(F, g, -14.4, 0, g ? 2.9 : 2);
  if (g > 2) for (const [u, v, k] of [[18, -8, '#ff7a34'], [19, 6, '#7ad0ff'], [14, 13, '#ffe060']]) F.gem(u, v, 1.5, k);
}
/* ----- 성배 ----- */
function chalice(B, g) {
  const F = up(B), m = g === 0 ? 'metal' : g === 5 ? 'metal' : g === 6 ? 'acc' : g === 1 ? 'blade' : g === 2 ? 'metal' : 'metal';
  for (const [v, l] of [[-5, 7], [0, 10], [5, 7]]) if (g > 2) { const f = F.sub(13, v, v * 3); if (g === 5) f.fire(0, 0, 0, l, 2.4, 'gem', { lit: .4 }); else if (g === 4) f.fire(0, 0, 0, l, 2.6, 'acc', { lit: .35 }); else f.poly(sym([[l, 0], [l * .4, 1.8], [-2, 2]]), 'glow', { lit: .55, as: 'round' }); }
  if (g > 0) F.both(f => orn(f, g, 5, 9, [0, 80, 62, 60, 58, 62, 52][g], [0, 6, 11, 11, 11, 12, 13][g]));
  F.poly(mirror([[14, 0], [14, 10.6], [6, 10.4], [0, 7.4], [-4, 2.6], [-4, 0]]), m, { as: 'round', b: 8, add: tex(g) });
  F.ell(13.6, 0, 2.6, 10.6, g === 0 ? 'soft' : 'metal'); F.ell(13.6, 0, 1.6, 8.6, g === 0 ? '#5a2430' : g === 6 ? prism(.3) : g === 5 ? '#c01030' : 'gem', { line: 0, lit: g > 2 ? .5 : 0 });
  F.tube([[-4, 0], [-14, 0]], 1.7, 1.7, m, { add: flow(.8, .14) }); F.ell(-8.6, 0, 2.4, 3.8, g === 0 ? 'metal' : 'metal'); if (g) jewel(F, g, -8.6, 0, 1.7);
  F.poly(mirror([[-12, 0], [-13, 3], [-17, 9.6], [-20, 10.6], [-20.6, 0]]), m, { as: 'round', b: 4, add: tex(g) }); F.tube([[-19, -10], [-19, 10]], 1.2, 1.2, g === 0 ? 'metal' : 'metal');
  if (g === 0) { F.tube([[6, -9.8], [6, 9.8]], .8, .8, 'grip'); return; } line(F, [[9, -10], [8.4, 0], [9, 10]], .6, g); jewel(F, g, 4.4, 0, 3); F.both(f => f.dia(5.4, 6.6, 2, 1.3, g === 2 ? 'glow' : g === 5 ? 'acc' : 'gem'));
}
/* ----- 기운 염주 ----- */
function beads(B, g) {
  const F = up(B, 24, 19.4, 90, .92), n = 14, R = 13.4; if (g === 6) F.ring(0, 0, 8.4, .7, prism(.3), { thin: 1 }); if (g > 3) F.ell(0, 0, 4, 4, 'glow', { lit: .5 });
  const big = [0, 4, 7, 10];
  if (g > 1) for (const i of [2, 5, 9, 12]) { const a = i / n * 360; orn(F, g, Math.cos(a * D) * (R + 1), Math.sin(a * D) * (R + 1), a + (g === 2 || g === 5 ? 20 : 0), [0, 0, 8, 8, 8, 8.6, 9][g]); }
  for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, u = Math.cos(a) * R, v = Math.sin(a) * R, o = i % 2, r = i === 7 ? 4.4 : o ? 2.9 : 3.4; if (i === 7) continue; if (g === 1 && !o || g === 2 && !o) F.dia(u, v, 4, 3.4, 'gem'); else F.gem(u, v, r, g === 0 ? (o ? 'wood' : 'hide') : g === 6 ? PRISM[i % 5] : o ? (g === 5 ? 'metal' : 'metal') : 'gem', { shine: g ? .8 : .3 }); if (g > 2 && !o) F.ell(u, v, 1, 1, 'glow', { line: 0, lit: .7 }); }
  const T = F.sub(-R - 1, 0, 180); for (const v of [-2.4, 0, 2.4]) T.tube([[6, v * .5], [12, v]], 1.3, 1.5, g === 0 ? 'acc' : v ? 'acc' : 'gem', { add: (u) => Math.sin(u * 2) > .4 ? .12 : 0 }); T.tube([[3, 0], [6.4, 0]], 2.2, 2.6, 'metal'); jewel(T, g, 0, 0, g ? 3.5 : 4.4);
}
/* ----- 화공의 왼손: 팔레트, 물감 통, 벼루 ----- */
const PAINTS = ['#f04a48', '#f8b030', '#3cb878', '#3a94f0', '#9a5cf0'];
function palette(B, g) {
  const F = up(B, 24, 24, 78, .94), out = bend([[14, -4], [13, 8], [6, 15.6], [-5, 15.6], [-13, 9], [-15, -2], [-11, -12], [-3, -15], [2, -11], [1, -6.6], [5, -6], [9, -9], [14, -4]], 6);
  if (g > 1) for (const [u, v, a] of [[11, 9, 40], [1, 15, 84], [-11, 10, 126], [-12, -10, -128]]) orn(F, g, u, v, a, [0, 0, 9.6, 9, 9, 10, 10][g]);
  F.poly(out, g === 0 ? 'wood' : g === 3 ? 'metal' : 'metal', { as: 'round', b: 3 }); F.poly(grow(out, .84, -.2), g === 0 ? 'soft' : g === 5 ? 'blade' : g === 6 ? 'acc' : g === 4 ? 'metal' : g === 3 ? 'wood' : 'blade', { as: 'flat', add: tex(g) });
  F.ell(-8, -7.4, 2.8, 2.3, '#241622', { shine: 0 });
  for (const [i, [u, v]] of [[7.6, .6], [5.4, 7.8], [-1.4, 10.6], [-8, 7.4], [-10, .6]].entries()) { const c = g === 6 ? PRISM[i] : PAINTS[i]; F.ell(u, v, 2.9, 2.9, c, { b: 3.4, shine: .9 }); if (g > 2) F.ell(u + .8, v - .8, 1, 1, '#ffffff', { line: 0, lit: .8 }); else if (g === 0) F.ell(u - 1.8, v + 2, 1.1, 1.1, c, { line: 0 }); }
  if (g) jewel(F, g, -1.6, 1.6, 3.2); else F.ell(-1.6, 2, 2, 2.4, '#c87a6a', { line: 0 });
}
function pail(B, g) {
  const F = up(B, 24, 25), m = g === 0 ? 'wood' : g === 5 ? 'metal' : g === 6 ? 'acc' : g === 3 ? 'wood' : 'blade', C = g === 6 ? PRISM : PAINTS;
  F.put((x, y) => Math.max(Math.abs(Math.hypot((x - 8) * .85, y) - 12) - .9, 7 - x), g === 0 ? 'metal' : 'metal', { b: 1 });
  if (g > 1) F.both(f => { orn(f, g, 5, 11, [0, 0, 58, 56, 54, 56, 46][g], [0, 0, 10, 9, 9, 10, 11][g]); if (g > 2) orn(f, g, -6, 9.4, [0, 0, 0, 78, 74, 82, 74][g], 8); });
  F.poly(mirror([[9, 0], [9, 12.4], [-17, 9.4], [-18, 0]]), m, { as: 'round', b: 11, add: g === 0 || g === 3 ? (u, v) => Math.abs(((v + 50) % 5) - 2.5) < .5 ? -.28 : 0 : tex(g) });
  F.ell(9, 0, 3.6, 12.4, 'metal'); F.ell(9, 0, 2.6, 10.6, (u, v) => C[Math.max(0, Math.min(4, Math.floor((v + 10.6) / 4.24)))], { line: 0, as: 'flat', add: () => .16 });
  for (let i = 0; i < 5; i++) { const v = -9.2 + i * 4.6, l = [5, 10, 4, 12, 7][i]; F.tube([[8.4, v], [8 - l, v * .96]], 1.7, 2.1, C[i], { b: 2.4, shine: .8 }); }   // 흘러넘친 물감
  F.tube([[-13, -9.9], [-14, 0], [-13, 9.9]], 1.4, 1.4, 'metal'); if (g) jewel(F, g, -9.6, 0, 3); if (g > 0) for (const [i, [u, v]] of [[16, -4], [19, 2], [15, 6]].entries()) F.gem(u, v, 1.5, C[i * 2]);
}
function inkstone(B, g) {
  const F = up(B, 24, 25, 80), m = ['#5a5664', '#3c5488', '#4c3880', '#1e5c48', '#7a3420', '#3c1a30', '#a094d8'][g], ink = ['#1a1820', '#101c38', '#1c0e3c', '#08241c', '#2c0c08', '#240410', '#28204c'][g];
  if (g > 1) F.both(f => { orn(f, g, 11, 9, [0, 0, 42, 42, 40, 44, 34][g], [0, 0, 11, 10, 10, 11, 13][g]); orn(f, g, -9, 10, [0, 0, 112, 108, 96, 110, 84][g], [0, 0, 9, 9, 9, 9, 11][g]); });
  const P = g === 0 ? [[16, 0], [16, 11], [-16, 11.6], [-16.6, 0]] : g === 1 ? [[17, 0], [17, 9], [14, 12], [-14, 12], [-17, 9], [-17, 0]] : g === 2 || g === 5 ? [[19, 0], [14, 6], [16.6, 12], [0, 11], [-15, 13], [-17, 5], [-19, 0]] : [[18, 0], [16, 8], [8, 12.6], [-8, 12.6], [-16, 8.6], [-18, 0]], O = g < 3 || g === 5 ? mirror(P) : sym(P);
  F.poly(O, g ? 'metal' : m, { as: 'round', b: 3 }); F.poly(grow(O, .86), m, { as: 'flat', add: tex(g) });
  F.poly(sym([[11.4, 0], [10.4, 6.6], [3, 8.2], [-7, 7.8], [-11.6, 5], [-12.4, 0]]), m, { as: 'flat', add: () => -.16 }); F.poly(sym([[10.4, 0], [9.4, 5.6], [5, 7], [1, 5.6], [-.6, 0]]), ink, { as: 'round', b: 4, shine: 1 });   // 먹물이 고인 못
  F.tube([[7.8, -3.6], [8.4, .6]], .6, .4, g > 3 ? 'glow' : '#c8d0e8', { line: 0, lit: .7, thin: 1 }); if (g === 6 || g > 2) for (const [u, v] of [[5, 3], [3, -2], [8, 4]]) F.ell(u, v, .6, .6, 'glow', { line: 0, lit: .9, thin: 1 });
  const S = F.sub(-6, 1, 62); S.poly([[-7, -2.3], [8, -2.3], [8, 2.3], [-7, 2.3]], g === 0 ? ink : g === 6 ? '#4c4484' : ink, { as: 'flat', add: () => .12 }); S.poly([[2, -2.3], [5, -2.3], [5, 2.3], [2, 2.3]], g === 0 ? 'acc' : 'gem', { as: 'flat', line: 0 }); if (g) jewel(F, g, 14.6, 0, 2.3);
}
/* ----- 음유시인의 왼손: 나팔, 방울 ----- */
function horn(B, g) {
  const F = B.frame(22.6, 25, 0, .9), m = g === 0 ? 'soft' : g === 5 ? 'metal' : g === 6 ? 'acc' : g === 1 || g === 2 ? 'blade' : 'metal';   // u 오른쪽, v 아래
  const P = [[-20, -9], [-15, 3], [-5, 9.4], [6, 6], [12, -4]], q = bend(P, 7);
  if (g > 1) for (const [u, v, a] of [[-12, 6.6, 120], [-4, 9.8, 96], [5, 7.4, 62]]) orn(F, g, u, v, a, [0, 0, 9, 9, 9, 10, 11][g]);
  F.tube([[-17, -3], [-8, -11], [2, -10], [7, 2]], .8, .8, g === 0 ? 'hide' : 'acc');   // 어깨끈
  F.tube(P, 1.5, 6, m, { b: 5.4, add: (u, v) => tex(g)(u, v) }); const K = F.sub(12, -4, -66);   // K의 u가 나팔이 벌어지는 쪽
  K.poly(mirror([[-3, 0], [-3, 5.8], [3, 7.6], [7.6, 11], [9, 0]]), m, { as: 'round', b: 7, add: tex(g) }); K.ell(8, 0, 3.6, 11, 'metal'); K.ell(8.4, 0, 2.5, 9, g === 0 ? '#3c241c' : g === 6 ? prism(.3) : g > 3 ? 'gem' : '#241a34', { line: 0, shine: 0, ...(g > 3 ? { lit: .35 } : {}) });
  for (const [i, r] of [[5, 2.9], [13, 4.6], [20, 6]]) { const [u, v] = q[i], [x, y] = q[i + 1], l = Math.hypot(x - u, y - v), a = -(y - v) / l, b = (x - u) / l; F.tube([[u - a * r, v - b * r], [u + a * r, v + b * r]], 1.2, 1.2, g === 0 ? 'metal' : g === 5 ? 'acc' : g === 4 ? 'acc' : g === 1 || g === 2 ? 'metal' : 'gem'); }
  F.ell(-20.4, -10, 2.4, 2.4, 'metal'); if (g) { const [u, v] = q[16]; jewel(F, g, u, v, 2.7); } if (g === 1) F.tube([[-4, 15], [-4, 20]], 1.2, 1.8, 'acc');
}
function bell(B, g) {
  const F = up(B, 24, 24, 74), m = g === 0 ? 'metal' : g === 5 ? 'metal' : g === 6 ? 'acc' : g === 1 || g === 2 ? 'blade' : 'metal';
  F.tube([[20, 0], [7, 0]], 1.9, 1.7, g === 0 ? 'wood' : 'grip', { add: (u) => Math.sin(u * 1.9) > .3 ? .14 : -.06 }); jewel(F, g, 20, 0, g ? 2.4 : 2.4);
  if (g > 1) F.both(f => { orn(f, g, 5, 3.6, [0, 0, 70, 58, 56, 62, 50][g], [0, 0, 11, 11, 11, 12, 14][g]); if (g > 2) orn(f, g, -5, 8, [0, 0, 0, 84, 80, 86, 78][g], 8.6); });
  F.ell(-15.4, 0, 3.4, 3.2, g > 2 ? 'glow' : g ? 'gem' : 'metal', g > 2 ? { lit: .5 } : {});
  F.poly(mirror([...bend([[8, 0], [7, 4], [2, 6.6], [-6, 7.8], [-11, 11]], 5), [-14, 12.4], [-14.6, 0]]), m, { as: 'round', b: 9, add: tex(g) }); F.tube([[-12.6, -11.6], [-13.8, 0], [-12.6, 11.6]], 1.5, 1.5, g === 0 ? 'metal' : 'metal'); F.tube([[4, -5.8], [3.4, 0], [4, 5.8]], 1.1, 1.1, 'metal');
  if (g) { line(F, [[-7.4, -8], [-8.4, 0], [-7.4, 8]], .6, g); jewel(F, g, -2.2, 0, 2.9); } for (const s of [1, -1]) { F.tube([[9, 0], [9.6, s * 6]], .6, .6, g === 0 ? 'hide' : 'acc', { thin: 1 }); F.gem(8, s * 7.4, 2.3, g === 6 ? PRISM[s + 2] : g ? 'metal' : 'metal'); F.tube([[6.6, s * 7.4], [8, s * 7.4]], .4, .4, '#1c1420', { line: 0, thin: 1 }); }
}
/* ----- 투구 일곱: 철투구, 두건, 고깔모자, 성관, 머리띠, 화가 모자, 깃털 모자 ----- */
const DARK = '#1c1424', eyes = (F, g, u, v, mat) => F.both(f => f.poly([[u + 1.2, v - 1.4], [u - .2, v + 2.2], [u - 1.2, v - 1]], mat || (g === 0 ? 'soft' : g === 5 ? 'gem' : 'glow'), { line: 0, lit: .6, thin: 1 }));
function helm(B, g) {
  const F = up(B, 24, 25), m = g === 5 ? 'metal' : g === 0 ? 'blade' : 'blade';
  if (g > 1) F.both(f => { orn(f, g, 5, 10, [0, 0, 36, 40, 34, 38, 26][g], [0, 0, 15, 13, 13, 16, 17][g]); if (g > 2) orn(f, g, -1, 11, [0, 0, 0, 70, 62, 72, 56][g], [0, 0, 0, 9, 9, 9, 13][g]); });
  if (g === 0) F.tube([[17, 0], [12, 0]], 1.4, 1.4, 'metal'); if (g === 1) { F.plume(14, 0, 14, 9, 3, 'acc'); F.plume(14, 0, -24, 9, 3, 'gem'); F.plume(13, 0, 0, 9.4, 2.6, 'cloth'); }
  F.poly(sym([[16, 0], [14.6, 7], [8, 12], [-4, 12.6], [-14, 10.6], [-19, 5], [-20, 0]]), m, { as: 'round', b: 11, add: tex(g) });   // 통
  F.poly(mirror([[4, 0], [5.4, 4], [4.4, 10.4], [1, 10.8], [-.6, 4], [-2, 1.4], [-17, 1.4], [-17, 0]]), DARK, { as: 'flat', shine: 0 }); eyes(F, g, 2.8, 6);
  F.both(f => { for (const u of [-6, -9.4, -12.8]) f.tube([[u, 3.6], [u + .6, 8]], .6, .6, DARK, { line: 0, thin: 1, shine: 0 }); f.tube([[6.4, .6], [7.6, 5.4], [6.4, 11.6]], 1.3, 1.3, 'metal'); f.tube([[-16.6, 3], [-12.4, 10]], 1.2, 1.2, 'metal'); });
  F.poly(mirror([[17.4, 0], [14, 1.8], [6, 2], [-3, 1.3], [-5, 0]]), 'metal', { as: 'facet' }); if (g > 0) jewel(F, g, 8.6, 0, 3); else for (const v of [-10, 10]) F.ell(4.4, v, 1, 1, 'metal');
  if (g === 4) F.fire(15, 0, 0, 8, 2.8, 'acc'); if (g === 2) F.dia(17.6, 0, 4.4, 2); if (g === 6) { F.ring(20, 0, 2.6, .8, prism(.5)); } if (g === 5) F.tube([[14, 0], [18, .6], [22.6, 0]], 2, .2, 'metal'); if (g === 3) F.leaf(13, 0, 0, 9.4, 2.8, 'acc');
}
function hood(B, g) {
  const F = up(B, 24, 24), m = g === 0 ? 'hide' : g === 5 ? 'hide' : g === 1 ? 'cloth' : g === 6 ? 'soft' : 'cloth';
  if (g > 1) F.both(f => orn(f, g, 3, 11, [0, 0, 44, 46, 42, 46, 34][g], [0, 0, 12, 11, 11, 13, 15][g]));
  F.poly([...bend([[-14, -15], [-4, -13.6], [8, -11], [16, -4], [21, g === 0 ? 1 : 4], [15.4, 5], [7, 11.4], [-4, 13.6], [-14, 15]], 6), ...hem(g, -15, 15.6, 3)], m, { as: 'round', b: 11, add: (u, v) => fold(g, .8)(u, v) * .7 + tex(g, .6)(u, v) });
  F.poly(sym([[12, 0], [9.4, 5.4], [2, 8.6], [-7, 7.4], [-11, 3], [-12, 0]]), g === 0 ? 'metal' : g === 5 ? 'acc' : 'metal', { as: 'round', b: 1.4 }); F.poly(sym([[10.6, 0], [8, 4.4], [1.6, 7], [-7, 6], [-10.6, 0]]), DARK, { as: 'flat', shine: 0 });
  eyes(F, g, 2.6, 3.6); F.poly(mirror([[-.6, 0], [-1, 6.6], [-7, 6], [-11.4, 2.6], [-12.4, 0]]), g === 0 ? 'cloth' : g === 6 ? 'acc' : g === 5 ? 'metal' : g === 1 ? 'soft' : 'hide', { as: 'round', b: 6, add: fold(g, 1.4) });   // 복면
  F.both(f => f.tube([[-13, 4], [-12, 9], [-9, 13]], 1.3, 1.1, g === 0 ? 'hide' : 'metal')); jewel(F, g, -13.4, 0, g ? 3.1 : 2.6); if (g > 1) jewel(F, g, 13, 0, 2.2);
}
function witchHat(B, g) {
  const F = up(B, 24, 24), m = g === 0 ? 'cloth' : g === 6 ? 'acc' : g === 5 ? 'cloth' : 'cloth', bent = [5, 7, 9, 8, 6, 9, 6][g];
  const cone = [...bend([[-9, -9.6], [0, -7], [9, -4.4], [16, 0], [18.6, bent - 2]], 6), ...bend([[18.6, bent - 2], [15, bent - 2], [12, 4.4], [4, 6], [-9, 9.6]], 6)];
  F.poly(grow(sym([[-5, 0], [-7, 11], [-11.6, 20], [-14.6, 16], [-16.4, 7], [-17, 0]]), 1), g === 5 ? 'hide' : m, { as: 'round', b: 6, add: (u, v) => fold(g, .7)(u, v) }); if (g > 1 && g !== 6) F.tube(bend([[-11.4, -19.4], [-15, -13], [-16.6, 0], [-15, 13], [-11.4, 19.4]]), .8, .8, g === 5 ? 'acc' : 'metal'); if (g === 1) F.tube(bend([[-11.4, -19.4], [-15, -13], [-16.6, 0], [-15, 13], [-11.4, 19.4]]), .8, .8, 'metal');
  F.ell(-10.4, 0, 3, 10.6, DARK, { shine: 0 });
  F.poly([...cone, [-11.6, 7], [-12.6, 0], [-11.6, -7]], m, { as: 'round', b: 8, add: (u, v) => fold(g, .9)(u, v) * .8 + (g > 1 ? tex(g, .8)(u, v) : 0) });
  F.tube([[-8, -9.6], [-9.6, 0], [-8, 9.6]], 2.3, 2.3, g === 0 ? 'hide' : g === 5 ? 'acc' : 'metal');
  if (g > 1) { orn(F, g, -7, -5, [0, 0, -52, -36, -40, -46, -44][g], [0, 0, 11, 12, 12, 12, 15][g]); if (g > 2) orn(F, g, -7, -4, [0, 0, 0, -6, -12, -14, -14][g], [0, 0, 0, 9, 9, 9, 13][g]); } jewel(F, g, -8.6, 0, g ? 3.3 : 2.4);
  if (g === 1) { F.dia(18, bent, 3, 2); } else if (g > 1) F.gem(18.4, bent - .6, 2.1, g === 6 ? 'gem' : 'glow', { lit: .5 }); if (g > 0) for (const [u, v] of [[3, 2], [8.4, -1], [-1.4, -4]]) F.poly([[1.8, 0], [.4, .4], [0, 1.8], [-.4, .4], [-1.8, 0], [-.4, -.4], [0, -1.8], [.4, -.4]].map(([a, b]) => [u + a, v + b]), 'glow', { line: 0, lit: .7, thin: 1 });
}
function mitre(B, g) {   // 성관
  const F = up(B, 24, 24), m = g === 0 ? 'soft' : g === 5 ? 'cloth' : g === 6 ? 'acc' : g === 1 ? 'soft' : g === 4 ? 'cloth' : 'cloth';
  if (g === 6) F.ring(6, 0, 15.4, .8, prism(.3), { thin: 1 }); if (g > 1) F.both(f => { orn(f, g, -8, 10, [0, 0, 46, 48, 44, 44, 36][g], [0, 0, 14, 12, 12, 14, 16][g]); if (g > 2) orn(f, g, -11, 10, [0, 0, 0, 80, 74, 80, 66][g], [0, 0, 0, 9, 8, 9, 13][g]); });
  F.both(f => f.poly([[-10, 5], [-10, 9], ...hem(1, -20, 11), [-20, 7]].slice(0, 3).concat([[-20, 7]]), g === 0 ? 'hide' : 'acc', { as: 'flat', add: (u) => u < -18 ? .2 : 0 }));   // 드리운 띠
  const P = [[[13, 0], [9, 6], [2, 10], [-10, 11]], [[19, 0], [11, 7], [3, 11], [-10, 11]], [[21, 0], [12, 4.6], [14, 9.6], [2, 11.4], [-10, 11]], [[21, 0], [13, 7.4], [4, 11.6], [-10, 11]], [[20, 0], [11, 4], [15.6, 7.4], [8, 9], [9.6, 12.4], [-10, 11]], [[21.6, 0], [11, 4], [17, 8.4], [7, 9], [10, 13], [-10, 11]], [[21, 0], [14, 5.6], [4, 11.4], [-10, 11]]][g];
  F.poly(g === 3 || g === 6 || g === 1 ? sym([...P, [-13, 0]]) : mirror([...P, [-13, 0]]), m, { as: 'round', b: 9, add: tex(g) }); if (g) line(F, grow(P.slice(0, -1), .8, 1).concat([[-7, 8.6]]).map(([u, v]) => [u, v]), .55, g), line(F, grow(P.slice(0, -1), .8, 1).concat([[-7, 8.6]]).map(([u, v]) => [u, -v]), .55, g);
  F.tube([[-9, -11.4], [-11, 0], [-9, 11.4]], 2.9, 2.9, g === 0 ? 'metal' : 'metal', { add: flow(.5, .1) });
  F.poly([[12, -1.5], [12, 1.5], [7, 1.3], [7, 5.4], [4, 5.4], [4, 1.3], [-5, 1.3], [-5, -1.3], [4, -1.3], [4, -5.4], [7, -5.4], [7, -1.3]], g === 0 ? 'metal' : g === 6 ? 'metal' : 'metal', { as: 'flat' }); if (g) jewel(F, g, 5.5, 0, 2.4); jewel(F, g, -11, 0, g ? 3 : 2); if (g) F.both(f => f.gem(-9.8, 7.4, 1.7, g === 6 ? PRISM[1] : g === 2 ? 'gem' : 'gem'));
}
function headband(B, g) {
  const F = up(B, 22.4, 23.4, 90, .88), m = g === 0 ? 'acc' : g === 6 ? 'soft' : g === 1 ? 'cloth' : 'cloth';
  for (const [v, a, l] of [[13, 148, 20], [13, 124, 19]]) { const f = F.sub(-1, v - 1, a); f.poly([...bend([[0, -2], [7, -3.4], [l * .7, -1], [l, -3]], 5), ...(g === 5 || g === 0 ? [[l - 3, -.4]] : g === 2 ? [[l - 4, .4]] : []), ...bend([[l, 1.4], [l * .6, 3.4], [7, 1.6], [0, 2]], 5)], m, { as: 'round', b: 3.4, add: (u, v) => Math.sin(u * .8 + v) > .6 ? -.12 : 0 }); if (g > 1) f.dia(l - 4.6, 0, 1.6, 1.2, g === 5 ? 'gem' : 'glow', { line: 0 }); }
  F.put((x, y) => Math.max(Math.abs(Math.hypot((x - 5) * 2, y) - 13) - 2, -x + 4), g === 5 ? 'hide' : 'hide', { b: 3 });   // 머리 뒤쪽
  if (g > 1) F.both(f => { orn(f, g, 2, 9, [0, 0, 26, 30, 24, 26, 20][g], [0, 0, 14, 12, 13, 15, 17][g]); if (g > 2) orn(f, g, 0, 11, [0, 0, 0, 62, 54, 64, 48][g], [0, 0, 0, 10, 9, 10, 14][g]); });
  F.poly([...bend([[6, -14.6], [2.4, -9], [1, 0], [2.4, 9], [6, 14.6]]), ...bend([[-2.6, 14.4], [-7.4, 9], [-9, 0], [-7.4, -9], [-2.6, -14.4]])], m, { as: 'round', b: 5, add: (u, v) => Math.sin(v * .5 + u * 1.2) > .7 ? -.12 : 0 });
  F.ell(1.4, 14, 3, 2.6, m); if (g) { F.both(f => f.tube([[4.6, 12.6], [-2.4, 12.4]], 1, 1, 'metal')); }
  const P = [[[2, 0], [1.6, 6], [-7, 6], [-8, 0]], [[5, 0], [2.6, 8.6], [-7, 7.4], [-10, 0]], [[9, 0], [3, 3.4], [4, 9.6], [-7, 6], [-12, 0]], [[9, 0], [4, 7], [-5, 8], [-11.6, 0]], [[9, 0], [3.6, 3.6], [6, 7], [1, 9.6], [-7, 6.4], [-11, 0]], [[11, 0], [3, 3], [7, 8], [-1, 10.4], [-6, 5], [-13, 0]], [[8, 0], [5, 7], [-4, 9], [-11, 0]]][g];
  F.poly(g === 3 || g === 6 ? sym(P) : mirror(P), g === 5 ? 'metal' : g === 0 ? 'metal' : 'blade', { as: g === 0 ? 'flat' : 'facet', add: tex(g) }); jewel(F, g, -2.4, 0, g ? 3.5 : 2); if (g === 0) F.both(f => f.ell(-3, 4.4, .9, .9, 'blade')); else F.both(f => f.dia(-2, 6, 1.8, 1, g === 5 ? 'gem' : 'glow', { line: 0 }));
}
function beret(B, g) {
  const F = up(B, 23.4, 22.6, 90, .94), m = g === 0 ? 'cloth' : g === 6 ? 'acc' : g === 5 ? 'cloth' : 'cloth';
  if (g > 1) { for (const [a, l] of g === 6 ? [[30, 18], [50, 17], [72, 15]] : g === 2 || g === 5 ? [[26, 15], [58, 12]] : [[24, 15], [56, 12], [84, 9]]) orn(F, g, 1, 12, a, l); }
  F.poly(bend([[-7, -11], [-3, -18], [5, -19.4], [12, -13], [15, -3], [13.4, 7], [8, 14.6], [0, 16], [-7, 11], [-9, 0], [-7, -11]], 6), m, { as: 'round', b: 13, add: (u, v) => (Math.sin(Math.atan2(v + 1, u - 13) * 9) > .74 ? -.14 : 0) + (g > 1 ? tex(g, .7)(u, v) : 0) }); F.tube([[14, -2], [18, -3.6]], 1.3, 1.1, m === 'acc' ? 'metal' : 'hide');
  F.poly([...bend([[-4, -13], [-7.4, -6], [-8.4, 0], [-7.4, 6], [-4, 13]]), ...bend([[-9, 13], [-12.6, 6], [-13.8, 0], [-12.6, -6], [-9, -13]])], g === 0 ? 'hide' : g === 5 ? 'metal' : 'metal', { as: 'round', b: 3.4, add: (u, v) => g ? 0 : Math.sin(v * 1.6) > .5 ? -.14 : 0 });
  const C = g === 6 ? PRISM : PAINTS; for (const [i, [u, v, r]] of [[7, -11, 2.4], [10.4, -3, 1.8], [2.6, -5, 2.9], [5, 5, 2.2], [-1.4, 8.6, 1.7]].entries()) { F.ell(u, v, r, r * 1.2, C[i], { line: 0, b: r, shine: .6 }); if (i % 2 === 0) F.ell(u - r - 1, v + r, .9, .9, C[i], { line: 0, thin: 1 }); }   // 튄 물감
  const S = F.sub(-7, 10, 40); if (g < 2) { S.tube([[-9, 0], [9, 0]], 1, 1, 'wood'); S.poly(sym([[17, 0], [12, 2], [8.6, 1.4], [8.6, 0]]), g ? 'gem' : 'acc'); S.tube([[7.4, 0], [9.4, 0]], 1.5, 1.5, 'metal'); } jewel(F, g, -9.8, g < 2 ? 0 : 7, g ? 3 : 2); if (g > 1) F.both(f => f.dia(-10.4, 1.8, 1.6, 1, 'glow', { line: 0 }));
}
function featherHat(B, g) {
  const F = up(B, 23, 25.6, 84, .92), m = g === 0 ? 'hide' : g === 6 ? 'acc' : g === 5 ? 'cloth' : 'cloth';
  F.poly(bend([[-4, -18], [-2, -10], [-2, 8], [1, 19.6], [-5, 19], [-10, 10], [-12, 0], [-10.4, -11], [-4, -18]], 6), g === 5 ? 'hide' : g === 6 ? 'soft' : m, { as: 'round', b: 5, add: () => -.05 }); F.ell(-5.6, 0, 2.4, 10.6, DARK, { shine: 0 });
  for (const [i, [a, l, w]] of [[46, 25, 4], [24, 22, 3.6], [66, 20, 3.4]].entries()) { if (i && g < 1 || i > 1 && g < 2) continue; const c = g === 6 ? ['acc', prism(.2), 'soft'][i] : ['acc', 'soft', 'gem'][i]; if (g === 4) F.fire(-3, 3, a, l, w, c); else if (g === 3) F.leaf(-3, 3, a, l, w, c); else if (g === 5 && i) F.tube(bend([[-3, 4], [5, 9 + i * 5], [14 - i * 6, 11 + i * 4], [18 - i * 8, 8 + i * 9]]), 2, .2, 'metal'); else F.plume(-3, 3, a, l, w, c); }   // 깃
  F.poly([...bend([[-7, -9.6], [3, -10], [10.6, -7.4], [g === 2 || g === 5 ? 15 : 12, -1], [10, 6], [3, 9.6], [-7, 10]], 6), ...bend([[-7, 10], [-9, 5], [-9.6, 0], [-9, -5], [-7, -9.6]])], m, { as: 'round', b: 9, add: (u, v) => (Math.abs(v + 1 + u * .1) < 1 && u > 2 ? -.18 : 0) + (g > 1 ? tex(g, .7)(u, v) : 0) });
  F.tube([[-3.6, -10], [-5.8, 0], [-3.6, 10]], 2, 2, g === 0 ? 'cloth' : g === 5 ? 'acc' : 'metal'); F.tube(bend([[-4.4, -18], [-10.6, -11], [-12.4, 0], [-10.4, 10], [-5, 19]]), .9, .9, g === 0 ? 'wood' : g === 5 ? 'acc' : 'metal');
  if (g > 1 && g !== 6) orn(F, g, -3, -8, -40, 10); jewel(F, g, -4.4, 4.6, g ? 3.1 : 2.2);
}
/* ----- 갑옷 일곱 ----- */
function plate(B, g) {
  const F = up(B, 24, 25.4, 90, .95), m = g === 5 ? 'metal' : 'blade';
  if (g > 1) F.both(f => { orn(f, g, 11, 12, [0, 0, 38, 46, 38, 36, 30][g], [0, 0, 12, 10, 11, 13, 14][g]); orn(f, g, 7, 14, [0, 0, 82, 78, 72, 78, 62][g], [0, 0, 8, 8, 8, 8, 12][g]); });
  F.both(f => { f.poly([[5, 9], [6, 16], [-4, 17.4], [-5, 12]], g === 0 ? 'hide' : 'metal', { as: 'round', b: 4, add: (u) => Math.sin(u * 2.4) > .2 ? -.16 : 0 }); });   // 사슬 소매
  F.both(f => { for (let i = 2; i >= 0; i--) f.poly([[-9 - i * 2, .6], [-9 - i * 2, 9 + i * .6], [-15 - i * 2.4, 11 + i * .8], [-16.4 - i * 2.2, 5.6], [-14.6 - i * 2, .6]], i === 1 ? 'metal' : m, { as: 'round', b: 4 }); });   // 허리 아래 판
  F.poly(mirror([...bend([[14, 0], [14.6, 5], [13, 10], [6, 11.4], [-2, 9.4], [-8, 8]], 5), [-9, 0]]), m, { as: 'round', b: 10, add: (u, v) => tex(g)(u, v) + (Math.abs(u - 1 + Math.abs(v) * .36) < .6 ? -.2 : 0) });
  F.poly(mirror([[16, 0], [17.4, 5.4], [13.6, 6], [11, 0]]), 'metal', { as: 'round', b: 3 }); F.ell(15.6, 0, 1.7, 4, DARK, { shine: 0 });
  F.both(f => { f.poly(bend([[15, 6], [16, 12], [11, 18.6], [4, 18.4], [5.6, 11], [10, 7], [15, 6]], 5), m, { as: 'round', b: 6, add: tex(g) }); f.tube(bend([[4.6, 11.4], [3.8, 15], [4.6, 18.6]]), 1.1, 1.1, 'metal'); if (g) f.gem(10.6, 12.8, 1.9, g === 6 ? PRISM[2] : 'gem'); else f.ell(10, 13, 1.2, 1.2, 'metal'); });   // 어깨
  F.poly(mirror([[9.6, 0], [5, 2.6], [-6, 1.6], [-8, 0]]), 'metal', { as: 'facet' }); if (g > 1) F.both(f => line(f, bend([[10, 3.4], [6, 7.6], [-1, 7], [-6, 4]]), .6, g)); F.tube([[-8, -8.4], [-9, 0], [-8, 8.4]], 1.8, 1.8, g === 0 ? 'hide' : g === 5 ? 'acc' : 'metal'); jewel(F, g, 4.4, 0, g ? 3.5 : 2.4); jewel(F, g, -9, 0, g ? 2.3 : 2);
}
function leather(B, g) {
  const F = up(B, 24, 25.4, 90, .95), m = g === 0 ? 'hide' : g === 6 ? 'soft' : 'hide', c = g === 6 ? 'acc' : 'cloth';
  F.poly(mirror([[14, 0], [14, 8], [-19, 14.6], [-20, 0]]).slice(0, 4).concat(hem(g, -18, 14.6, 3).slice(1), [[14, -8]]), g === 0 ? 'cloth' : g === 5 ? 'cloth' : c, { as: 'round', b: 8, add: fold(g, .9) });   // 뒤로 늘어진 망토
  if (g > 1) F.both(f => { orn(f, g, 10, 11, [0, 0, 40, 46, 40, 40, 30][g], [0, 0, 11, 10, 10, 12, 13][g]); });
  F.both(f => f.poly(bend([[14, 6], [11, 12], [2, 16.6], [-3, 15.6], [-1, 10.6], [6, 7]], 5), c, { as: 'round', b: 5, add: fold(g, 1.1) }));
  F.poly([...bend([[14, 4], [12, 9], [4, 9.6], [-6, 8], [-14, 10]], 5), ...hem(g, -14.6, 10, 2.4), ...bend([[-14, -10], [-6, -8], [4, -9.6], [12, -9], [14, -4]], 5)], m, { as: 'round', b: 8, add: tex(g) });
  F.poly(mirror([[14.6, 0], [14.6, 4.4], [3, .4], [3, 0]]), g === 0 ? 'soft' : DARK, { as: 'flat', shine: 0 }); for (const u of [10, 7, 4]) F.tube([[u + .8, -u * .24], [u - .8, u * .24]], .5, .5, 'metal', { line: 0, thin: 1 });
  F.poly([[13, -9.6], [13, -6.4], [-7.4, 9], [-10, 8.4]], g === 0 ? 'grip' : g === 5 ? 'acc' : 'grip', { as: 'flat' }); for (const t of [.25, .5, .78]) { const u = 13 - 21 * t, v = -8 + 16.6 * t; if (g < 2) F.ell(u, v, 1, 1, 'metal'); else { const f = F.sub(u - 1, v + .6, 190); f.poly([[0, -1.1], [5.6, 0], [0, 1.1]], g === 5 ? 'glow' : 'blade'); f.tube([[0, -1.6], [0, 1.6]], .6, .6, 'metal'); } }   // 가슴에 비스듬히 두른 투척용 칼
  F.both(f => { f.poly(bend([[14.6, 6], [14, 12], [8, 16], [5.4, 11], [9, 7], [14.6, 6]], 5), g === 0 ? 'hide' : g === 5 ? 'metal' : 'blade', { as: 'round', b: 5, add: tex(g) }); if (g) f.gem(10.8, 11.4, 1.5); });
  F.tube([[-7, -8.4], [-8.4, 0], [-7, 8.4]], 1.7, 1.7, 'grip'); jewel(F, g, -8.4, 0, g ? 2.8 : 2.2); F.both(f => f.poly([[-9, 4.6], [-9, 8.6], [-13, 8.8], [-13.4, 5]], g === 0 ? 'wood' : 'metal', { as: 'round', b: 2 }));
}
// 길게 내려오는 옷: 로브, 제의, 물감 로브가 함께 쓴다
function gown(F, g, m, c, o = {}) {
  const w = o.w || 15, s = o.s || 18;
  F.both(f => { f.poly([...bend([[14, 5], [10, 11], [0, s], [-9, s + 1.4]], 5), ...hem(g, 0, 3.4, 2).slice(1, -1).map(([u, v]) => [-9.6 + u * .6, s - 2.4 + v]), [-8, s - 7], [2, 8]], m, { as: 'round', b: 5, add: fold(g, .9) }); f.tube([[-8.6, s + .8], [-7.6, s - 6.6]], 1.2, 1.2, c); });   // 소매
  F.poly([...bend([[14, 4.4], [11, 8.6], [0, 8], [-10, 12], [-18, w]], 5), ...hem(g, -18, w, 2.8), ...bend([[-18, -w], [-10, -12], [0, -8], [11, -8.6], [14, -4.4]], 5)], m, { as: 'round', b: 10, add: (u, v) => (u < 1 ? fold(g, .8)(u, v) : 0) + (g > 1 ? tex(g, .6)(u, v) : 0) });
}
function robe(B, g) {
  const F = up(B, 24, 25.4, 90, .95), m = g === 6 ? 'acc' : 'cloth', c = g === 0 ? 'hide' : g === 5 ? 'acc' : 'metal';
  if (g > 1) F.both(f => { orn(f, g, 11, 7, [0, 0, 36, 40, 34, 36, 28][g], [0, 0, 13, 11, 12, 14, 15][g]); if (g > 2) orn(f, g, 9, 9, [0, 0, 0, 74, 66, 72, 56][g], [0, 0, 0, 9, 9, 9, 13][g]); });
  gown(F, g, m, c); F.poly(mirror([[3, 0], [-2, 1.4], [-18.4, 5.6], [-18.6, 0]]), g === 0 ? 'soft' : g === 6 ? prism(.16) : g === 5 ? 'hide' : g === 2 ? 'soft' : g === 1 ? 'soft' : 'hide', { as: 'flat', add: (u, v) => fold(g, 1.2)(u, v) * .6 });   // 앞섶
  F.both(f => f.tube([[3, .6], [-2, 1.8], [-18, 6]], .9, .9, c)); F.poly(mirror([[16.4, 0], [17.6, 4.6], [13, 11.6], [8.6, 10], [6, 4], [4, 0]]), g === 0 ? 'hide' : g === 5 ? 'metal' : g === 6 ? 'soft' : 'soft', { as: 'round', b: 5, add: tex(g) }); F.ell(15, 0, 1.8, 3.6, DARK, { shine: 0 });
  F.tube([[-2, -8.6], [-3.4, 0], [-2, 8.6]], 1.6, 1.6, c); jewel(F, g, 7.4, 0, g ? 3.3 : 2); jewel(F, g, -3.2, 0, g ? 2.2 : 1.8); if (g > 0) F.both(f => { for (const [u, v] of [[-9, 8.4], [-14, 10.6]]) f.dia(u, v, 1.9, 1.3, 'glow', { line: 0, lit: .5 }); });
}
function vestment(B, g) {
  const F = up(B, 24, 25.4, 90, .95), m = g === 0 ? 'soft' : g === 5 ? 'hide' : g === 6 ? 'acc' : g === 1 ? 'soft' : '#f0e8dc', c = g === 5 ? 'acc' : 'metal';
  if (g === 6) F.ring(15, 0, 7.6, .8, prism(.4), { thin: 1 }); if (g > 1) F.both(f => { orn(f, g, 11, 8, [0, 0, 40, 42, 38, 40, 30][g], [0, 0, 12, 11, 11, 13, 15][g]); });
  gown(F, g, m, c, { w: 13.6 }); F.both(f => f.poly([[14, 2.6], [13, 6.4], [-14, 6.8], [-15.6, 4.6], [-14, 2.2], [3, 2]], g === 0 ? 'hide' : g === 6 ? 'soft' : g === 5 ? 'cloth' : 'cloth', { as: 'round', b: 3, add: tex(g) }));   // 어깨에 걸친 긴 띠
  F.both(f => { f.tube([[-11.6, 2.4], [-11.6, 6.6]], .8, .8, c, { line: 0 }); f.poly([[-4, 4], [-4, 5], [-6, 5], [-6, 6.2], [-7, 6.2], [-7, 5], [-9.6, 5], [-9.6, 4], [-7, 4], [-7, 2.8], [-6, 2.8], [-6, 4]], g > 3 ? 'glow' : c, { as: 'flat', line: 0, ...(g > 3 ? { lit: .7 } : {}) }); });
  F.poly(mirror([[16.6, 0], [17, 5], [11, 10.4], [6, 8], [3.4, 0]]), g === 0 ? 'wood' : g === 5 ? 'metal' : g === 6 ? 'metal' : 'blade', { as: 'round', b: 5, add: tex(g) }); F.ell(15, 0, 1.8, 3.6, DARK, { shine: 0 }); F.tube(bend([[10.6, -10], [5, -7.6], [3, 0], [5, 7.6], [10.6, 10]]), 1, 1, c);
  F.poly([[13, -1.2], [13, 1.2], [9.6, 1.2], [9.6, 4], [7.4, 4], [7.4, 1.2], [1, 1.2], [1, -1.2], [7.4, -1.2], [7.4, -4], [9.6, -4], [9.6, -1.2]], c, { as: 'flat' }); if (g) jewel(F, g, 8.5, 0, 2); F.tube([[-1.4, -8.4], [-2.6, 0], [-1.4, 8.4]], 1.4, 1.4, c); jewel(F, g, -2.6, 0, g ? 2.4 : 1.8);
}
function dobok(B, g) {
  const F = up(B, 24, 25.4, 90, .95), m = g === 0 ? 'soft' : g === 6 ? 'acc' : g === 5 ? 'hide' : g === 1 ? 'soft' : 'cloth', c = g === 0 ? 'acc' : g === 6 ? 'soft' : g === 5 ? 'acc' : g === 1 ? 'cloth' : 'metal';
  if (g > 1) F.both(f => { orn(f, g, 11, 9, [0, 0, 44, 48, 42, 42, 32][g], [0, 0, 11, 10, 10, 12, 13][g]); });
  F.both(f => { f.poly([...bend([[14, 5], [11, 12], [3, 18], [-4, 19.4]], 5), ...(g === 0 || g === 5 ? [[-2, 16], [-5, 15]] : g === 4 ? [[-6, 16], [-3, 15]] : []), [-5, 12.6], [4, 9]], m, { as: 'round', b: 5, add: fold(g, 1) }); f.tube([[-3.4, 18.8], [-4, 13]], 1.3, 1.3, c); });
  F.poly([...bend([[14, 4], [12, 9], [0, 8.6], [-8, 9], [-16, 12.4]], 5), ...hem(g, -16, 12.4, 3), ...bend([[-16, -12.4], [-8, -9], [0, -8.6], [12, -9], [14, -4]], 5)], m, { as: 'round', b: 9, add: (u, v) => (u < -5 ? fold(g, .8)(u, v) : 0) + (g > 1 ? tex(g, .8)(u, v) : 0) });
  F.poly(mirror([[15.4, 0], [15, 5], [4, .6], [3, 0]]), DARK, { as: 'flat', shine: 0 }); F.tube([[15, -5.6], [4.6, -.4], [-4, 7]], 1.5, 1.5, c); F.tube([[15, 5.6], [5, .4], [-4, -7]], 1.7, 1.7, c);   // 엇갈린 깃
  F.tube([[-5, -8.8], [-6, 0], [-5, 8.8]], 2, 2, g === 0 ? 'grip' : g === 5 ? 'metal' : g === 1 ? 'grip' : 'grip'); for (const [v, l] of [[1.6, 9], [-1.4, 11]]) { F.tube([[-6, 0], [-6 - l * .5, v * 1.4], [-6 - l, v * 2]], 1.5, 1.8, g === 1 ? 'grip' : 'grip'); if (g) F.tube([[-5 - l, v * 1.9 - 1.6], [-5 - l, v * 1.9 + 1.6]], .7, .7, 'metal', { line: 0 }); } jewel(F, g, -5.8, 0, g ? 2.5 : 2.2);
  if (g > 0) { F.both(f => { f.poly(bend([[14.6, 7], [13, 12], [7, 15], [6, 10], [10, 7], [14.6, 7]], 5), g === 5 ? 'metal' : 'blade', { as: 'round', b: 4, add: tex(g) }); if (g > 1) f.gem(10.2, 10.6, 1.6); }); } if (g > 1) { const f = F.sub(2.4, 5.6, 0); f.ring(0, 0, 2.2, .7, g > 3 ? 'glow' : 'metal', { line: 0, thin: 1 }); } else if (g === 0) F.poly([[-9, 5], [-9, 9], [-13, 9], [-13, 5]], 'wood', { as: 'flat' });
}
function smock(B, g) {
  const F = up(B, 24, 25.4, 90, .95), m = g === 0 ? 'soft' : g === 5 ? 'hide' : g === 6 ? 'acc' : g === 1 ? 'soft' : '#efe4d0', c = g === 0 ? 'hide' : g === 5 ? 'acc' : g === 6 ? 'soft' : 'cloth', C = g === 6 ? PRISM : PAINTS;
  if (g > 1) F.both(f => { orn(f, g, 11, 8, [0, 0, 40, 42, 38, 40, 30][g], [0, 0, 12, 11, 11, 13, 15][g]); });
  gown(F, g, m, c, { w: 14 }); F.poly([[6, -5.4], [6, 5.4], [-2, 7.4], ...hem(g, -14.6, 9.6, 2), [-2, -7.4]], c, { as: 'round', b: 4, add: (u, v) => tex(g, .8)(u, v) }); F.both(f => f.tube([[6, 5], [14, 4.4]], 1.2, 1.2, c));   // 앞치마
  for (const [i, [u, v, r]] of [[1, -3, 2.3], [-5.6, 3.6, 2.6], [-11, -4, 2.4], [-1, 13.4, 2], [-14.6, 10.6, 1.9], [-9, -11, 1.7], [3, 3.4, 1.4]].entries()) { F.ell(u, v, r, r * 1.15, C[i % 5], { line: 0, b: r, shine: .7 }); F.tube([[u - r * .5, v + .4], [u - r - 1.8, v + .4]], .9, .7, C[i % 5], { line: 0, thin: 1 }); }
  F.poly(mirror([[16.4, 0], [17, 4.8], [11.4, 8.6], [8, 5], [10, 0]]), g === 0 ? 'acc' : g === 5 ? 'metal' : 'blade', { as: 'round', b: 4 }); F.ell(15, 0, 1.8, 3.4, DARK, { shine: 0 }); jewel(F, g, 9.6, 0, g ? 3 : 2); F.tube([[-2.4, -8.6], [-3.6, 0], [-2.4, 8.6]], 1.3, 1.3, g === 0 ? 'grip' : 'metal');
  for (const [v, k] of [[5, 0], [7.4, 3]]) { const f = F.sub(-5, v, 6); f.tube([[0, 0], [6, 0]], .7, .7, 'wood'); f.poly(sym([[10.4, 0], [8, 1.4], [6, 1], [6, 0]]), C[k]); }   // 허리에 꽂은 붓
}
function coat(B, g) {
  const F = up(B, 24, 25.4, 90, .95), m = g === 6 ? 'acc' : g === 0 ? 'cloth' : 'cloth', c = g === 0 ? 'hide' : g === 5 ? 'acc' : 'metal', w = '#f4ecdc';
  F.both(f => f.poly([[-4, 1], [-4, 8.6], ...bend([[-4, 8.6], [-12, 12.4], [-20, 13.6]], 4), ...(g === 1 ? [] : g === 2 || g === 5 ? [[-16, 10.6], [-21.6, 8]] : g === 0 ? [[-18, 10]] : [[-17.6, 11], [-21, 9]]), [-17, 5.6], [-10, 2]], g === 5 ? 'hide' : g === 6 ? 'soft' : m, { as: 'round', b: 5, add: fold(g, 1) }));   // 뒷자락
  F.both(f => f.tube([[-20 + (g > 1 ? 2 : 0), 12.6], [-12, 12], [-5, 8.8]], .8, .8, c));
  if (g > 1) F.both(f => { orn(f, g, 11, 9, [0, 0, 44, 44, 38, 42, 32][g], [0, 0, 11, 11, 11, 12, 14][g]); });
  F.both(f => { f.poly([...bend([[14, 5], [11, 11.6], [2, 16.6], [-5, 18]], 5), [-6, 12.4], [4, 8]], m, { as: 'round', b: 5, add: fold(g, 1) }); f.poly([[-3, 12], [-2.4, 18.4], [-6.4, 19.2], [-7.4, 12]], c, { as: 'round', b: 2.4 }); f.poly([[-7, 12.4], [-6.4, 18.4], [-8.4, 17.4], [-8, 15.6], [-9.4, 14.6], [-8.4, 13.4]], g === 5 ? 'acc' : w, { as: 'flat' }); });   // 소매와 레이스
  F.poly(mirror([...bend([[14, 4], [12, 9], [2, 9], [-6, 7.6]], 5), [-9, 5], [-7, 0]]), m, { as: 'round', b: 8, add: tex(g) }); F.poly(mirror([[14, 0], [14, 3.4], [-6.6, 2.6], [-8, 0]]), g === 5 ? 'hide' : g === 0 ? 'soft' : w, { as: 'flat' });
  F.both(f => { f.poly([[16.4, 2.4], [15, 7], [7, 6.4], [2, 2.6], [11, 2.2]], g === 0 ? 'hide' : g === 5 ? 'metal' : g === 6 ? 'metal' : 'blade', { as: 'round', b: 2.6 }); for (const u of [.6, -2.6, -5.8]) f.tube([[u, 2.6], [u - .6, 6]], .6, .6, g > 3 ? 'glow' : 'metal', { line: 0, thin: 1 }); });   // 옷깃과 금줄
  F.ell(15, 0, 1.7, 3, DARK, { shine: 0 }); for (const [u, r] of [[7.6, 3.4], [4.6, 2.8]]) F.poly(mirror([[u + 2, 0], [u + 1, r], [u - 1.4, r + .4], [u - 2, r * .4], [u - 3, 0]]), g === 5 ? 'acc' : w, { as: 'round', b: 2.4 });   // 목 장식
  jewel(F, g, 10, 0, g ? 2.7 : 1.9); F.both(f => { f.poly(bend([[14.4, 7.4], [13, 13], [8, 15], [7, 10], [14.4, 7.4]], 5), g === 0 ? 'hide' : 'metal', { as: 'round', b: 3 }); for (const v of [9, 11.4, 13.8]) f.tube([[8, v], [4.4, v + .6]], .6, .6, g === 0 ? 'soft' : g > 3 ? 'glow' : 'metal', { thin: 1 }); });   // 어깨 술
}
/* ----- 장갑 일곱: 모두 손등이 보이는 한 손. 덮는 것이 다르다 ----- */
const FING = [[3, -5.7, -7, 11], [4, -1.9, -2, 13.4], [4, 1.9, 3, 12.6], [3, 5.6, 9, 9.6]];
function hand(F, mat, o = {}) {   // 손가락, 엄지, 손등
  const sk = '#e8b890'; F.tube([[-7, -5], [-1, -10.6], [5, -13.2]], 2.9, 2, o.bare ? sk : mat, { b: 3 }); if (o.bare) F.tube([[-7, -5], [-1, -10.4]], 3.1, 3, mat, { b: 3 });
  for (const [u, v, a, l] of FING) { const f = F.sub(u, v, a); f.tube([[-3, 0], [l, 0]], 2.1, 1.8, o.bare ? sk : mat, { b: 2.4, add: o.seg ? (x) => Math.abs(((x + 30) % 4.2) - 2.1) < .5 ? -.24 : 0 : (x) => Math.abs(x - l * .5) < .5 ? -.12 : 0 }); if (o.bare) f.tube([[-3, 0], [l * .36, 0]], 2.3, 2.3, mat, { b: 2.4 }); o.tip?.(f, l, v); }
  F.poly(bend([[6, -7.6], [6.6, 0], [5.4, 7.6], [-3, 8.4], [-10, 6.6], [-10, -6.6], [-3, -8.4], [6, -7.6]], 5), mat, { as: 'round', b: 7, add: o.add });
}
// 손목의 덮개: 등급마다 끝의 모양이 다르다
function cuff(F, g, mat, c, a = -9, b = -20, w = 9.4) { F.poly([[a, 6.6], [b + 2, w], ...hem(g, b + 1, w, 2).slice(1, -1), [b + 2, -w], [a, -6.6]], mat, { as: 'round', b: 6, add: (u, v) => fold(g, 1)(u, v) * .7 + tex(g, .6)(u, v) }); F.tube([[a, -7], [a - .6, 0], [a, 7]], 1.4, 1.4, c); }
const glove = (kind) => (B, g) => {
  const F = up(B, 24.6, 23.6, 80, .95), hide = g === 0 ? 'hide' : g === 6 ? 'soft' : 'hide', cl = g === 0 ? 'cloth' : g === 6 ? 'acc' : 'cloth', c = g === 5 ? 'acc' : 'metal';
  if (g > 1) F.both(f => { orn(f, g, -14, 7, [0, 0, 62, 62, 58, 60, 46][g], [0, 0, 12, 11, 11, 13, 14][g]); if (g > 2) orn(f, g, -17, 7, [0, 0, 0, 96, 90, 96, 76][g], [0, 0, 0, 8, 8, 8, 11][g]); });
  if (kind === 'plate') {
    const m = g === 5 ? 'metal' : 'blade'; cuff(F, g === 0 ? 1 : g, m, c); hand(F, m, { seg: 1, add: tex(g), tip: (f, l) => { f.ell(1, 0, 2, 2.5, 'metal'); if (g === 5) f.tube([[l - 1, 0], [l + 3.4, 0]], 1.8, .2, 'metal'); if (g === 4) f.fire(l - 1, 0, 0, 4.6, 1.6, 'acc'); if (g === 2) f.dia(l, 0, 2.4, 1.3, 'gem'); } });
    F.poly(mirror([[3, 0], [2, 5.4], [-5, 6], [-9, 2], [-10, 0]]), 'metal', { as: 'facet', add: tex(g) }); jewel(F, g, -2.4, 0, g ? 3.1 : 1.8); if (g === 0) for (const v of [-6, 0, 6]) F.ell(-16.6, v, 1, 1, 'metal');
  }
  if (kind === 'leather') {
    cuff(F, g, g === 0 ? 'grip' : cl, c, -9, -18, 8); hand(F, hide, { bare: 1, add: tex(g) }); for (const u of [1.6, -2, -5.6]) F.tube([[u + .6, -5], [u - .6, 5]], .6, .6, g === 0 ? 'soft' : g > 3 ? 'glow' : 'soft', { line: 0, thin: 1 });
    F.tube([[-12.6, -7.6], [-13.4, 0], [-12.6, 7.6]], 1.5, 1.5, 'grip'); const S = F.sub(-15, 4.4, 2); S.poly(mirror([[13, 0], [10, 1.7], [2, 1.7], [2, 0]]), g === 5 ? 'glow' : 'blade', { as: 'facet' }); S.tube([[2, -2.2], [2, 2.2]], .8, .8, 'metal'); S.tube([[1, 0], [-3, 0]], 1, 1, 'grip'); jewel(F, g, -12.8, -2, g ? 2.4 : 1.8);   // 손목에 숨긴 칼
  }
  if (kind === 'silk') {
    cuff(F, g, cl, c, -8, -21, 11.4); F.tube([[-15, -9.6], [-15.8, 0], [-15, 9.6]], .8, .8, c, { line: 0 }); hand(F, g === 0 ? 'soft' : g === 5 ? 'hide' : g === 6 ? 'soft' : g === 1 ? 'soft' : 'soft', { add: tex(g, .7), tip: (f, l, v) => { if (g > 1) f.ring(3.4, 0, 1.6, .6, 'metal', { thin: 1 }); if (g > 2) f.gem(l + .4, 0, 1.4, 'glow', { lit: .5 }); } });
    if (g > 0) { F.ring(-1.6, 0, 4.9, .6, g > 2 ? 'glow' : 'metal', { line: 0, thin: 1, ...(g > 2 ? { lit: .5 } : {}) }); for (let i = 0; i < 6; i++) F.sub(-1.6, 0, i * 60).poly([[3, -.8], [5.8, 0], [3, .8]], 'glow', { line: 0, lit: .6, thin: 1 }); } jewel(F, g, -1.6, 0, g ? 2.6 : 1.6);   // 손등의 마법진
  }
  if (kind === 'holy') {
    const w = g === 0 ? 'soft' : g === 5 ? 'hide' : g === 6 ? 'acc' : '#f0e8dc'; cuff(F, g, cl, c, -9, -20, 10); hand(F, w, { add: tex(g, .6), tip: (f) => { if (g > 0) f.tube([[1, -1.8], [1, 1.8]], .8, .8, c); } });
    F.poly([[5.4, -1.3], [5.4, 1.3], [.8, 1.3], [.8, 5], [-1.8, 5], [-1.8, 1.3], [-8, 1.3], [-8, -1.3], [-1.8, -1.3], [-1.8, -5], [.8, -5], [.8, -1.3]], c, { as: 'flat' }); jewel(F, g, -.5, 0, g ? 2.1 : 1.4); F.tube([[-14.4, -8.6], [-15.2, 0], [-14.4, 8.6]], 1, 1, c); if (g) F.both(f => f.gem(-14.8, 5, 1.5)); jewel(F, g, -15, 0, g ? 2.3 : 1.6);
  }
  if (kind === 'wrap') {   // 천을 감은 손과 손목 띠
    const w = g === 0 ? 'soft' : g === 5 ? 'hide' : g === 6 ? 'acc' : g === 1 ? 'soft' : 'soft', s = (u, v) => Math.abs(((u + v * .45 + 60) % 3.6) - 1.8) < .5 ? -.26 : .04;
    F.poly([[-7, -6.4], [-7, 6.4], [-20, 7.4], [-21, 0], [-20, -7.4]], w, { as: 'round', b: 7, add: s }); hand(F, w, { bare: 1, add: s }); F.poly([[-10, -7.8], [-9.6, 7.8], [-16.6, 8.6], [-17, -8.6]], g === 0 ? 'hide' : g === 5 ? 'metal' : 'blade', { as: 'round', b: 6, add: tex(g) }); F.tube([[-10, -8], [-10.4, 0], [-9.6, 8]], 1, 1, c); F.tube([[-16.6, -8.6], [-17.2, 0], [-16.4, 8.6]], 1, 1, c); jewel(F, g, -13.2, 0, g ? 3 : 2);
    for (const [v, l] of [[9, 9], [7.4, 12]]) F.tube([[-15, v - 1], [-17, v + 3], [-14 - l * .5, v + 4 - l * .2]], 1.4, 1, w); if (g > 0) F.tube([[3, -7.4], [3.8, 0], [2.6, 7.4]], 1.3, 1.3, c); if (g > 1) for (const v of [-5.4, -1.8, 1.8, 5.2]) g === 3 ? F.leaf(3, v, 0, 4.6, 1.4, 'acc') : g === 4 ? F.fire(3, v, 0, 5, 1.4, 'acc') : g === 6 ? F.plume(3, v, 0, 5, 1.5, 'metal') : F.tube([[3, v], [7, v]], 1.4, .2, 'metal');
  }
  if (kind === 'paint') {
    const C = g === 6 ? PRISM : PAINTS, w = g === 0 ? 'soft' : g === 5 ? 'hide' : g === 6 ? 'acc' : '#efe4d0'; cuff(F, g, cl, c, -9, -19, 9); let i = 0; hand(F, w, { add: tex(g, .6), tip: (f, l) => { const k = C[i++]; f.tube([[l * .62, 0], [l, 0]], 2.1, 1.9, k, { b: 2.2, shine: .8, line: 0 }); f.ell(l * .45, .6, 1.2, .8, k, { line: 0, thin: 1 }); } }); F.tube([[2, -12.2], [5, -13.2]], 2.3, 2, C[4], { b: 2.2, shine: .8 });   // 손끝마다 다른 물감
    for (const [u, v, r, k] of [[1.6, -3.6, 2, 3], [-3.4, 3.8, 2.5, 1], [-6.4, -2.6, 1.6, 0]]) F.ell(u, v, r, r, C[k], { line: 0, b: r, shine: .6 }); jewel(F, g, -9.4, 0, g ? 2.8 : 1.8); if (g > 0) for (const [u, v, k] of [[19, -12, 0], [20.6, 3, 2], [13, 14, 4]]) F.gem(u, v, 1.3, C[k]);
  }
  if (kind === 'finger') {   // 손가락장갑: 손끝이 나오고 줄과 음표가 수놓였다
    cuff(F, g, g === 5 ? 'acc' : '#f4ecdc', c, -11, -18, 9.4); F.poly([[-7, -6.8], [-7, 6.8], [-13.6, 8.2], [-13.6, -8.2]], cl, { as: 'round', b: 5, add: tex(g) }); hand(F, cl, { bare: 1, add: tex(g, .8), tip: (f, l) => { f.tube([[l * .36, -2], [l * .36, 2]], .8, .8, c); } });
    for (const v of [-3, 0, 3]) F.tube([[5, v], [-8, v * .9]], .35, .35, g > 2 ? 'glow' : 'soft', { line: 0, thin: 1, lit: .5 }); const k = g === 0 ? 'soft' : g > 2 ? 'glow' : 'metal'; F.ell(-5, -2, 2, 2.3, k); F.tube([[-4.6, 0], [4, 0]], .8, .8, k); F.tube([[4, 0], [1.6, 3.6]], 1.1, .6, k); jewel(F, g, -10.6, 0, g ? 2.5 : 1.8);
  }
};
/* ----- 각반 일곱: 다리 두 쪽을 나란히 ----- */
const legs = (kind) => (B, g) => {
  const F = up(B, 24, 24), c = g === 5 ? 'acc' : 'metal', cl = g === 0 ? 'cloth' : g === 6 ? 'acc' : 'cloth', hide = g === 0 ? 'hide' : g === 6 ? 'soft' : 'hide', steel = g === 5 ? 'metal' : 'blade', loose = kind === 'muslin' || kind === 'martial' || kind === 'silver';
  const base = { plate: 'hide', leather: hide, silk: cl, silver: g === 5 ? 'hide' : g === 6 ? 'acc' : g === 0 ? 'soft' : '#f0e8dc', martial: g === 0 ? 'soft' : g === 5 ? 'hide' : cl, muslin: g === 0 ? 'soft' : g === 5 ? 'hide' : g === 6 ? 'acc' : '#efe4d0', dance: cl }[kind];
  if (g > 1) F.both(f => { orn(f, g, -2, 10, [0, 0, 46, 50, 46, 44, 34][g], [0, 0, 12, 10, 10, 12, 14][g]); if (g > 2) orn(f, g, 11, 8.4, [0, 0, 0, 70, 64, 70, 54][g], [0, 0, 0, 9, 9, 9, 12][g]); });
  F.both(f => f.poly(loose ? [[15, 0], [15, 8.4], ...bend([[15, 8.4], [4, 12.4], [-8, 13.4], [-15, 9.6]], 5), [-15, 3], ...bend([[-15, 3], [-8, .8], [6, .4]], 4)] : [[15, 0], [15, 8.4], ...bend([[15, 8.4], [6, 11], [-3, 10], [-10, 10.6], [-19, 8.4]], 5), [-19, 2.6], ...bend([[-19, 2.6], [-8, 1.6], [6, .4]], 4)], base, { as: 'round', b: 6, add: (u, v) => fold(g, 1)(u, v) * (loose ? 1 : .5) + tex(g, .5)(u, v) }));
  if (kind === 'plate') F.both(f => { f.poly([[12, 2], [12, 9.6], [2, 10.8], [1, 2]], steel, { as: 'round', b: 5, add: tex(g) }); f.poly([[-4, 1.8], [-3, 10.4], [-12, 11], [-20, 8.6], [-20, 2.4]], steel, { as: 'round', b: 6, add: tex(g) }); f.tube([[-5, 6], [-18, 5.6]], 1, .7, 'metal'); f.poly(bend([[3.6, 6], [1, 11], [-3.6, 10], [-5.6, 6], [-3.6, 2], [1, 1.6], [3.6, 6]], 4), 'metal', { as: 'round', b: 4 }); g === 5 ? f.tube([[-1, 6], [3, 8], [6.6, 7]], 2, .2, 'metal') : g ? f.gem(-1, 6, 2, g === 6 ? PRISM[3] : 'gem') : f.ell(-1, 6, 1.2, 1.2, 'blade'); });
  if (kind === 'leather') F.both(f => { for (const u of [6, -8, -13]) { f.tube([[u, u > 0 ? .8 : 2], [u - .6, 10.6]], 1, 1, 'grip'); f.ell(u - .4, 7.6, 1.3, 1.3, 'metal'); } f.poly(bend([[2.6, 6], [0, 10.6], [-4.6, 6], [0, 1.6], [2.6, 6]], 4), g === 0 ? 'grip' : steel, { as: 'round', b: 4, add: tex(g) }); if (g) f.dia(-.8, 6, 2, 1.3, 'gem'); f.tube([[-18, 2], [-18.4, 8.8]], 1.3, 1.3, c); });
  if (kind === 'silk') F.both(f => { f.poly([[-2, 1.6], [-2, 10.2], [-18, 8.8], ...(g > 1 ? [[-20.6, 5.6]] : []), [-18, 2.4]], g === 0 ? 'soft' : g === 5 ? 'hide' : 'soft', { as: 'round', b: 6, add: (u, v) => Math.abs(((u + v * .5 + 60) % 4.4) - 2.2) < .5 ? -.2 : 0 }); f.tube([[-2, 1.4], [-2, 10.4]], 1.3, 1.3, c); f.dia(-9.6, 5.6, 3.4, 1.9, g === 0 ? 'hide' : g > 2 ? 'glow' : 'gem', g > 2 ? { lit: .4 } : {}); jewel(f, g, -2, 6, g ? 2 : 1.4); });
  if (kind === 'silver') F.both(f => { for (const v of [3.4, 6.6, 9.6]) f.tube(bend([[12, v * .8], [0, v], [-13, v * .94]]), .5, .5, g === 0 ? 'metal' : g === 6 ? prism(.2) : g > 2 ? 'glow' : 'metal', { line: 0, thin: 1, lit: g > 2 ? .5 : 0 }); f.poly([[-13, 2], [-13, 11], [-19, 9], [-19, 2.6]], g === 0 ? 'hide' : g === 6 ? 'metal' : cl, { as: 'round', b: 4 }); f.tube([[-13, 2], [-13.4, 10.8]], 1.1, 1.1, c); f.poly([[3, 5.4], [3, 6.8], [.4, 6.8], [.4, 8.8], [-1, 8.8], [-1, 6.8], [-6, 6.8], [-6, 5.4], [-1, 5.4], [-1, 3.4], [.4, 3.4], [.4, 5.4]], c, { as: 'flat' }); });
  if (kind === 'martial') F.both(f => { f.poly([[-11, 2.4], [-10.6, 11], [-19.6, 8.6], [-20, 2.8]], g === 0 ? 'hide' : g === 5 ? 'metal' : 'blade', { as: 'round', b: 5, add: (u, v) => Math.abs(((u + v * .4 + 60) % 3.2) - 1.6) < .5 ? -.24 : 0 }); f.tube([[-11, 2], [-11.4, 11]], 1.2, 1.2, c); if (g) jewel(f, g, -12.4, 6.6, 2); });
  if (kind === 'muslin') { const C = g === 6 ? PRISM : PAINTS; for (const [i, [u, v, r]] of [[7, -7, 2], [1, 6, 2.6], [-5, -5, 2.5], [-9, 9, 2.1], [-11, -9.4, 1.7], [9, 5, 1.6]].entries()) { F.ell(u, v, r, r * 1.1, C[i % 5], { line: 0, b: r, shine: .6 }); F.tube([[u - r * .5, v], [u - r - 2, v]], .8, .6, C[i % 5], { line: 0, thin: 1 }); } F.both(f => { f.poly([[-14, 2.4], [-14, 10.4], [-19, 9], [-19, 3]], g === 0 ? 'hide' : cl, { as: 'round', b: 3 }); f.tube([[-14, 2.2], [-14.4, 10.4]], 1, 1, c); if (g) f.gem(-14, 6.4, 1.7); }); }
  if (kind === 'dance') F.both(f => { f.tube(bend([[13, 8], [4, 10], [-4, 9.2], [-12, 9.8], [-18, 8]]), .8, .8, g === 0 ? 'soft' : g > 2 ? 'glow' : 'metal', { line: 0, lit: g > 2 ? .5 : 0 }); f.poly([[-7, 1.8], [-5, 6], [-7, 10.6], [-19, 8.6], [-19, 2.4]], g === 0 ? 'hide' : g === 5 ? 'metal' : 'blade', { as: 'round', b: 5, add: tex(g) }); f.tube([[-7.4, 2], [-5.6, 6], [-7.4, 10.4]], 1.1, 1.1, c); for (const u of [-11, -15]) f.tube([[u, 3], [u - .6, 9]], .7, .7, 'grip', { thin: 1, line: 0 }); g ? f.gem(-1, 6, 1.9) : f.ell(-1, 6, 1.3, 1.3, 'soft'); f.gem(-18, 9.8, 1.6, g === 5 ? 'gem' : 'metal'); });   // 발목의 방울
  F.tube([[15.6, -8.8], [14.6, 0], [15.6, 8.8]], 2.4, 2.4, kind === 'plate' || g > 1 && kind !== 'martial' ? (g === 5 ? 'hide' : 'metal') : 'grip', { add: flow(.6, .1) }); if (kind === 'martial') for (const s of [1, -1]) F.tube([[14, 0], [8, s * 2], [3, s * 2.6]], 1.5, 1.7, g === 0 ? 'acc' : g === 5 ? 'acc' : 'grip'); if (kind === 'plate' || kind === 'silver') F.poly(mirror([[13, 0], [13, 3.4], [5, 2.4], [2, 0]]), kind === 'plate' ? steel : g === 0 ? 'hide' : cl, { as: 'round', b: 3 }); if (kind === 'dance') F.poly([[14, 4], [13, 9.6], [4, 11.6], [1, 8], [7, 4]], g === 0 ? 'acc' : 'acc', { as: 'round', b: 4, add: fold(g, 1) });
  jewel(F, g, 14.8, 0, g ? 2.9 : 2.2);
};
/* ----- 신발 일곱: 옆에서 본 두 짝 ----- */
const boots = (kind) => (B, g) => {
  const H = { plate: -16, leather: -14, silk: -5, pilgrim: -9, martial: -7, shoe: -4, travel: -17 }[kind], c = g === 5 ? 'acc' : 'metal', cl = g === 0 ? 'cloth' : g === 6 ? 'acc' : 'cloth', hide = g === 0 ? 'hide' : g === 6 ? 'soft' : 'hide', steel = g === 5 ? 'metal' : 'blade', low = H > -8;
  const m = { plate: steel, leather: hide, silk: cl, pilgrim: g === 0 ? 'hide' : g === 5 ? 'hide' : g === 6 ? 'acc' : '#f0e8dc', martial: g === 0 ? 'cloth' : cl, shoe: hide, travel: hide }[kind], curl = kind === 'silk' ? [3, 4, 7, 6, 6, 7, 6][g] : kind === 'plate' && g > 1 ? 1.4 : 0;
  for (const back of [1, 0]) {   // u 앞쪽, v 아래
    B.dim(back ? .3 : 0); const F = B.frame(back ? (curl ? 27.6 : 30) : 18.6, back ? (low ? 19 : 22.4) : (low ? 25 : 28.4), 0, low ? (curl ? .86 : .9) : .86), T = (k) => k;
    const hang = (u, v, a, l) => orn(F, g, u, v, a, l); if (g > 1 && !back) { hang(-6.4, low ? 4 : 1, [0, 0, -138, -142, -140, -140, -128][g], [0, 0, 15, 12, 13, 15, 16][g]); if (g > 2) hang(-6.4, low ? 8 : 6, [0, 0, 0, -176, -172, -174, -164][g], [0, 0, 0, 10, 10, 10, 12][g]); }
    F.poly([[-7.4, 12], [16, 12], [17, 14.6], [-7.6, 15.4]], g === 0 ? 'wood' : g === 5 ? 'hide' : g === 6 ? 'metal' : 'grip', { as: 'flat' }); F.poly([[-7.6, 13], [-2, 13], [-2.6, 17.4], [-7.6, 17.4]], g === 0 ? 'wood' : 'grip', { as: 'flat' });   // 밑창과 굽
    const toe = curl ? bend([[5, 3.4], [12, 6.4], [17, 6.4 - curl * .4], [19 - (g === 2 ? 1 : 0), 5 - curl * 1.1]], 5) : bend([[5, 2.6], [11, 5.4], [16.4, 8], [17.4, 12]], 5);
    F.poly([[-6.6, H], [5, H], [4.4, -2], ...toe, ...(curl ? bend([[19.6, 8 - curl * .5], [18, 12], [14, 13]], 4) : [[17, 13]]), [-7.4, 13], ...bend([[-7.4, 12], [-7, 4], [-6, -4], [-6.6, H]], 4)], m, { as: 'round', b: 7, add: T((u, v) => tex(g, .8)(u, v) + (Math.abs(v - 1) < 4 && Math.sin(v * 1.6 + u * .3) > .76 ? -.14 : 0)) });
    const top = (d, w, mat, o = {}) => { const n = hem(g, 0, 6.8, 2).map(([a, b]) => [b - .8, H + d - a * (o.k || 1)]); F.poly([[-8, H - 1.4], [6.4, H - 1.4], ...n], mat, { as: 'round', b: 3, ...o }); };   // 접은 목
    if (kind === 'plate') { for (const v of [-10, -4]) F.tube([[-6.6, v], [-1, v + 1.4], [4.8, v]], .9, .9, 'metal'); F.poly([[1, H - 1], [6, H - 1], [6.6, -8], [5, 2], [1.6, -4]], 'metal', { as: 'facet' }); for (const [u, v] of [[6, 5], [10, 7], [13.6, 9]]) F.tube([[u, v - 1.4], [u - 2, v + 3], [u - 1.6, 12]], .9, .9, 'metal', { thin: 1 }); if (g === 5) F.tube([[15, 10], [19, 9], [22, 6.4]], 2.2, .2, 'metal'); F.ell(-1.6, 3, 2.6, 2.6, 'metal'); top(1.4, 7, 'metal'); if (g) F.gem(-1.6, 3, 1.7, 'gem'); if (g) jewel(F, g, 3.8, H + 3, 2); }
    if (kind === 'leather') { top(3.6, 7, g === 0 ? 'cloth' : cl); for (const v of [-5, 1, 6]) { F.tube([[-6.6, v], [0, v + 1.2], [4.8, v]], 1, 1, 'grip'); F.ell(1.4, v + .9, 1.4, 1.4, 'metal'); } const S = F.sub(-3, 2, -94); S.poly(mirror([[11, 0], [8, 1.5], [0, 1.5], [0, 0]]), g === 5 ? 'glow' : 'blade', { as: 'facet' }); S.tube([[0, -2], [0, 2]], .8, .8, 'metal'); S.tube([[-3, 0], [-1, 0]], 1, 1, 'grip'); if (g) F.gem(12, 9.4, 1.6); }
    if (kind === 'silk') { top(1.6, 6, g === 0 ? 'soft' : g === 5 ? 'hide' : 'soft'); F.tube([[-7, 10], [4, 9.6], [14, 10.6]], .8, .8, c, { line: 0 }); F.gem(g === 2 ? 18 : 19, 3.6 - curl * 1.1, 2.1, g === 0 ? 'soft' : g > 2 ? 'glow' : 'gem'); F.poly([[1.6, 0], [.4, .4], [0, 1.6], [-.4, .4], [-1.6, 0], [-.4, -.4], [0, -1.6], [.4, -.4]].map(([a, b]) => [a * 1.5 - 1, b * 1.5 + 4]), 'glow', { line: 0, lit: .6 }); jewel(F, g, 7, 6.2, g ? 2.4 : 1.5); }
    if (kind === 'pilgrim') { top(2, 6, g === 0 ? 'soft' : cl); for (const v of [-2, 4]) F.tube([[-7, v], [0, v + 1.6], [5.4, v]], 1.1, 1.1, g === 0 ? 'grip' : c); F.tube([[6, 4.4], [5, 8.6], [6, 12]], 1.1, 1.1, g === 0 ? 'grip' : c); F.tube([[11.4, 6.6], [10.4, 9.6], [11, 12]], 1, 1, g === 0 ? 'grip' : c); F.poly([[-.6, -5.4], [.8, -5.4], [.8, -3.6], [2.6, -3.6], [2.6, -2.2], [.8, -2.2], [.8, 2], [-.6, 2], [-.6, -2.2], [-2.4, -2.2], [-2.4, -3.6], [-.6, -3.6]], c, { as: 'flat' }); if (g) F.gem(.2, -2.8, 1.3); jewel(F, g, 5.4, 6.4, g ? 2 : 1.4); }
    if (kind === 'martial') { const w = g === 0 ? 'soft' : g === 5 ? 'hide' : 'soft'; F.poly([[-7.4, H - 4], [5.6, H - 4], [5, 3], [-7, 3]], w, { as: 'round', b: 6, add: (u, v) => Math.abs(((v + u * .35 + 60) % 3.2) - 1.6) < .5 ? -.26 : 0 }); F.tube([[-7, 3], [0, 4.6], [5.4, 3.4]], 1.3, 1.3, g === 0 ? 'acc' : c); F.tube([[7, 4.6], [6, 8], [8, 12]], 1, 1, g === 0 ? 'acc' : c, { line: 0 }); F.tube([[5.4, 3.6], [9.4, 1], [10.6, 3.6]], 1, .8, g === 0 ? 'acc' : 'acc'); F.tube([[5.4, 3.6], [10, 5.4], [12, 4.4]], 1, .8, 'acc'); jewel(F, g, 3.6, 4, g ? 2.1 : 1.4); if (g > 1) F.poly([[13, 6.4], [17.6, 8.6], [18, 12.4], [12, 12.6]], steel, { as: 'round', b: 3 }); }
    if (kind === 'shoe') { const C = g === 6 ? PRISM : PAINTS; top(1.4, 6, g === 0 ? 'soft' : cl); F.poly([[2, 0], [8, 2.6], [9, 6.4], [4, 8.4], [0, 4]], g === 0 ? 'grip' : cl, { as: 'round', b: 3 }); for (const [u, v] of [[3.4, 2.4], [6, 4.4]]) F.tube([[u - 1.6, v + 2], [u + 2, v - .6]], .6, .6, 'soft', { line: 0, thin: 1 }); for (const [i, [u, v, r]] of [[-3.6, 5, 2], [12.6, 8.4, 2], [-.6, 9.6, 1.6], [8, 10, 1.4]].entries()) { F.ell(u, v, r * 1.2, r, C[(i + back * 2) % 5], { line: 0, b: r, shine: .7 }); F.ell(u + r + 1, v + 1, .7, .7, C[(i + back * 2) % 5], { line: 0, thin: 1 }); } jewel(F, g, 5, 5.6, g ? 2.1 : 1.3); }
    if (kind === 'travel') { top(5, 7, g === 0 ? 'cloth' : cl); F.tube(bend([[5, -10], [4.4, -3], [7, 4], [13, 8]]), .8, .8, g === 0 ? 'soft' : g > 2 ? 'glow' : 'metal', { line: 0, lit: g > 2 ? .5 : 0 }); F.tube([[-7, 3], [0, 5], [6, 3.6]], 1.4, 1.4, 'grip'); F.tube([[-1, 5], [-1.6, 12]], 1.1, 1.1, 'grip'); jewel(F, g, -1, 4.6, g ? 2.1 : 1.6); const a = F.sub(-3, H + 2, -74); g === 4 ? a.fire(0, 0, 0, 10, 2.2, 'acc') : g === 3 ? a.leaf(0, 0, 0, 10, 2.4, 'acc') : a.plume(0, 0, 0, 10, 2.4, 'acc'); F.ell(-3, H + 1.6, 1.6, 1.6, 'metal'); }
  }
};
/* ----- 장신구 ----- */
function ringArt(B, g) {
  const F = up(B, 24, 28), R = 11.6, m = g === 6 ? 'metal' : g === 5 ? 'metal' : g === 0 ? 'blade' : 'metal', t = 11;
  if (g > 1) F.both(f => { orn(f, g, t - 1, 3.4, [0, 0, 50, 56, 46, 48, 36][g], [0, 0, 12, 11, 11, 13, 16][g]); if (g > 2) orn(f, g, t - 3, 5, [0, 0, 0, 92, 80, 92, 66][g], [0, 0, 0, 9, 9, 9, 13][g]); });
  F.put((x, y) => Math.abs(Math.hypot(x, y) - R) - 2.3 - Math.max(0, x) * .07, m, { b: 2.4, add: (u, v) => { const a = Math.atan2(v, u); return g === 0 ? (Math.sin(a * 11) > .9 ? -.22 : 0) : g === 1 ? 0 : Math.sin(a * [0, 0, 8, 14, 10, 12, 8][g] + (g === 3 ? Math.hypot(u, v) : 0)) > .6 ? -.14 : 0; } });
  if (g > 0) F.put((x, y) => Math.max(Math.abs(Math.hypot(x, y) - R) - .5, x - 5), ...(([a, o]) => [a, { b: .6, thin: 1, ...o }])(g === 1 ? ['gem', { line: 0 }] : g === 2 ? ['acc', { line: 0 }] : glowy(g)));
  if (g === 3) F.both(f => { for (const [a, k] of [[70, 'acc'], [110, 'soft'], [150, 'acc']]) f.leaf(Math.cos(a * D) * R, Math.sin(a * D) * R, a - 50, 6.4, 1.9, k); }); if (g === 5) F.both(f => { for (const a of [84, 124, 160]) f.tube([[Math.cos(a * D) * (R + 1), Math.sin(a * D) * (R + 1)], [Math.cos((a - 10) * D) * (R + 6), Math.sin((a - 10) * D) * (R + 6)]], 1.6, .2, 'metal'); });
  if (g > 0 && g !== 3 && g !== 5) F.both(f => { for (const a of [56, 84]) f.gem(Math.cos(a * D) * R, Math.sin(a * D) * R, 1.5, g === 6 ? PRISM[a > 60 ? 1 : 3] : 'gem'); });
  F.poly(mirror([[t + 1, 0], [t + 1, 6], [t - 4, 4.4], [t - 5, 0]]), m, { as: 'round', b: 4 });   // 보석 받침
  const top = t + 5; if (g === 0) { F.ell(top - 2.4, 0, 4.2, 4.6, 'metal'); F.gem(top - 2, 0, 3, 'acc', { shine: .5 }); } if (g === 1) { F.poly([[top + 4.6, -3.4], [top + 4.6, 3.4], [top, 6.6], [top - 5.4, 0], [top, -6.6]], 'gem', { as: 'facet', shine: .7 }); F.poly([[top + 3.4, -2.6], [top + 3.4, 2.6], [top + .6, 4], [top + .6, -4]], 'glow', { as: 'flat', line: 0 }); } if (g === 2) { F.dia(top + .4, 0, 7.6, 4.8); F.dia(top + 1.4, -.6, 3, 1.6, 'glow', { line: 0, lit: .5 }); }
  if (g === 3) { F.leaf(top - 3, 2, 42, 8, 2.4, 'acc'); F.leaf(top - 3, -2, -42, 8, 2.4, 'acc'); F.gem(top - .6, 0, 4.8); } if (g === 4) { F.fire(top - 1, 0, 0, 9, 3.4, 'acc'); F.gem(top - 1.6, 0, 4.6); F.fire(top - 4, 0, 0, 6.6, 1.5, 'glow', { line: 0, lit: .6 }); } if (g === 5) jewel(F, 5, top - 1.4, 0, 5); if (g === 6) { F.ring(top - .6, 0, 7.4, .7, prism(.5), { thin: 1 }); jewel(F, 6, top - .6, 0, 4.6); F.ell(top + .6, -1.2, 1.3, 1.3, 'glow', { line: 0, lit: .9 }); }
  if (g > 0 && g !== 5) F.both(f => f.tube([[t, 4.4], [top, 5.4]], 1, .8, 'metal'));
}
function earArt(B, g) {
  const F = up(B, 24, 24), m = 'metal', e = -4;
  F.put((x, y) => Math.max(Math.abs(Math.hypot(x - 15.4, y) - 4.6) - 1.1, Math.min(13.4 - x, 0) - 9), m, { b: 1.2 }); F.gem(20, 0, 1.7, g === 0 ? 'metal' : 'gem'); F.tube([[10.6, 0], [7, 0]], 1, 1, m);
  if (g === 6) F.ring(e, 0, 12.6, .7, prism(.3), { thin: 1 }); if (g > 1) F.both(f => { orn(f, g, 3, 3.4, [0, 0, 74, 70, 64, 72, 54][g], [0, 0, 12, 11, 11, 12, 15][g]); if (g > 2) orn(f, g, -2, 5, [0, 0, 0, 104, 96, 106, 84][g], [0, 0, 0, 10, 9, 10, 14][g]); });
  if (g === 0) { F.ell(5, 0, 2, 2.4, m); F.poly(sym([[4, 0], [-3, 4.6], [-9, 5], [-13, 0]]), 'acc', { as: 'round', b: 5 }); F.tube([[1, -3], [1, 3]], .7, .7, m); return; }
  for (const [v, l] of g === 1 ? [[0, 3]] : [[-5.4, 5], [5.4, 5], [0, 4]]) { const u0 = -12 + Math.abs(v) * .8; F.tube([[u0, v], [u0 - l + 1, v]], .6, .6, m, { thin: 1 }); g === 4 ? F.fire(u0 - l + 2, v, 180, 6, 1.8, 'acc') : g === 3 ? F.leaf(u0 - l + 1, v, 180, 6, 1.9, v ? 'soft' : 'acc') : g === 6 ? F.plume(u0 - l + 1, v, 180, 7, 1.9, v ? 'soft' : 'acc') : g === 5 ? F.tube([[u0 - l + 1, v], [u0 - l - 5, v]], 1.7, .2, v ? 'metal' : 'gem') : F.dia(u0 - l - 1.4, v, 3.2, 1.7, g === 2 && v ? 'glow' : 'gem'); }
  const P = { 1: [[6, 0], [0, 6], [-8, 5], [-13, 0]], 2: [[8, 0], [0, 4], [1, 8.4], [-8, 7], [-13, 0]], 3: [[7, 0], [0, 6.6], [-8, 6], [-13.6, 0]], 4: [[6, 0], [1, 7.4], [-8, 7], [-13, 0]], 5: [[7, 0], [2, 4], [3, 9.6], [-5, 6.6], [-9, 7.6], [-14, 0]], 6: [[7, 0], [1, 7.4], [-7, 7.6], [-13, 0]] }[g];
  F.poly(g === 2 || g === 5 || g === 1 ? mirror(P) : sym(P), m, { as: 'round', b: 4, add: tex(g) });
  if (g === 1) { F.poly(mirror([[3, 0], [-1, 4], [-7, 3.4], [-10.4, 0]]), 'gem', { as: 'facet', shine: .7 }); F.dia(5.4, 0, 2.4, 1.8, 'metal'); } else if (g === 2) { F.dia(e - .4, 0, 6.6, 3.8); F.dia(e + .6, -.6, 2.6, 1.3, 'glow', { line: 0, lit: .5 }); } else if (g === 4) { F.gem(e, 0, 4.9); F.fire(e - 3, 0, 0, 7, 1.7, 'glow', { line: 0, lit: .6 }); } else jewel(F, g, e, 0, g === 5 ? 5 : 4.7);
  F.ell(6.4, 0, 1.7, 2.2, 'metal');
}
export const WEAR = {
  'warrior-off-0': shield(0), 'warrior-off-1': shield(1), 'warrior-off-2': chainArm, 'thief-off-2': quiver,
  'mage-off-0': book('magic'), 'mage-off-1': orb, 'mage-off-2': book('spirit'), 'cleric-off-0': book('pray'), 'cleric-off-1': chalice, 'cleric-off-2': shield(2),
  'fighter-off-2': beads, 'painter-off-0': palette, 'painter-off-1': pail, 'painter-off-2': inkstone, 'bard-off-0': book('song'), 'bard-off-1': horn, 'bard-off-2': bell,
  'warrior-helm': helm, 'thief-helm': hood, 'mage-helm': witchHat, 'cleric-helm': mitre, 'fighter-helm': headband, 'painter-helm': beret, 'bard-helm': featherHat,
  'warrior-armor': plate, 'thief-armor': leather, 'mage-armor': robe, 'cleric-armor': vestment, 'fighter-armor': dobok, 'painter-armor': smock, 'bard-armor': coat,
  'warrior-glove': glove('plate'), 'thief-glove': glove('leather'), 'mage-glove': glove('silk'), 'cleric-glove': glove('holy'), 'fighter-glove': glove('wrap'), 'painter-glove': glove('paint'), 'bard-glove': glove('finger'),
  'warrior-legs': legs('plate'), 'thief-legs': legs('leather'), 'mage-legs': legs('silk'), 'cleric-legs': legs('silver'), 'fighter-legs': legs('martial'), 'painter-legs': legs('muslin'), 'bard-legs': legs('dance'),
  'warrior-boots': boots('plate'), 'thief-boots': boots('leather'), 'mage-boots': boots('silk'), 'cleric-boots': boots('pilgrim'), 'fighter-boots': boots('martial'), 'painter-boots': boots('shoe'), 'bard-boots': boots('travel'),
  ring: ringArt, ear: earArt,
};
