// 정령술사의 정령: 6속성 × 3단계(0 처음, 1 상급, 2 정령왕). 날개 달린 아이 모습인 페어리와 헷갈리지 않게 모두 짐승 모습이다
// 불 여우, 물 고래, 바람 제비, 땅 거북, 빛 사슴, 어둠 고양이. 이름은 spirit-속성, spirit-속성-1, spirit-속성-2
import { R, RAMPS, add, mix, ap, mm, ry, rx, rz, cone, ell, box, blend } from './engine.mjs';
import { gait, tricks, frame, eye, crown, chain } from './beasts.mjs';
import { bird } from './beasts2.mjs';
const PI = Math.PI, S2 = [-1, 1], I = ry(0);
// 빛나는 구슬: 왼쪽 위가 밝고 아래로 갈수록 제 색이 짙다
const orb = (k) => q => ({ s: Math.max(-.5, Math.min(.2, (q[1] - q[0]) / k * .24 - .2)) });
// 짐승의 눈: 짙은 테, 아래가 밝은 눈동자, 반짝임 둘
const gaze = (at, m, x, y, z, r, tilt = 0) => { for (const s of S2) ell(at([s * x, y, z]), [r, r * 1.18, r * .7], mm(m, rz(s * tilt)), 'dark', q => { const a = q[0] / r, b = q[1] / r / 1.18, d = Math.hypot(a, b); return Math.hypot(a + .3, b - .38) < .34 ? { mat: 'white', s: .6 } : Math.hypot(a - .36, b + .42) < .2 ? { mat: 'white', s: .3 } : d > .8 ? { s: -.7 } : b < .12 ? { mat: 'iris', s: b < -.35 ? .24 : .02 } : { s: -.55 }; }); };
// 발가락의 골
const toes = q => q[2] > .2 && Math.abs(Math.abs(q[0]) - .5) < .17 ? { s: -.3 } : null;
const flame = (at, p, h, r, t, mat = 'glow') => { const s = Math.sin(t) * .9; cone(at(p), at([p[0] + s * .5, p[1] + h * .55, p[2] - h * .25]), r, r * .8, mat); cone(at([p[0] + s * .5, p[1] + h * .55, p[2] - h * .25]), at([p[0] + s, p[1] + h, p[2] - h * .5]), r * .8, .2, mat, () => ({ s: .12 })); };
// 몸 둘레를 도는 작은 조각
const motes = (at, n, r, y, mat, ph, k = 1.3) => { for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + ph * .5; ell(at([Math.sin(a) * r, y + Math.sin(a * 2 + ph) * 2, Math.cos(a) * r * .8]), [k, k * 1.25, k], I, mat, orb(k)); } };
// 네 다리. H 몸 높이, w 너비, r 굵기
const legs = (at, o, h, H, w, L, r, mat, foot) => { for (const [x, z, p] of [[-1, 1, 0], [1, 1, PI], [-1, -1, PI], [1, -1, 0]]) { const s = Math.sin(o.ph + p), u = Math.max(0, Math.cos(o.ph + p)), a = at([x * w, H - 1, z * L]), f = o.a ? [x * (w + .6), z > 0 && h > 0 ? 3 * h : 0, z * L + (z > 0 ? h * 4 : -h * 2)] : [x * w, u * 2, z * L + s * 3.2]; cone(a, at([f[0], f[1] + 1.4, f[2]]), r * 1.35, r * .8, mat); ell(at([f[0], f[1] + 1.1, f[2] + .6]), [r, r * .8, r * 1.35], I, foot, toes); } };

const fox = (g) => (o) => {
  const [Y, at, h] = frame(o, Math.abs(Math.sin(o.ph)) * .6), H = 8.6;
  legs(at, o, h, H, 2.9, 5, 1.7, 'fur', 'dark');
  ell(at([0, H, -2.4]), [4, 4, 6.4], Y, 'fur'); ell(at([0, H + .8, 3]), [4.5, 4.7, 4.8], Y, 'fur', q => q[1] < 0 && q[2] > 1 ? { mat: 'white' } : null); blend(2, 3);
  const M = mm(Y, rx(h > 0 ? -.05 : .08)), hc = at([0, H + 7 + (h < 0 ? -1.4 : 0), 7 + h * 1.6]), hv = v => add(hc, ap(M, v));
  ell(hv([0, 0, 0]), [6.6, 5.7, 5.6], M, 'fur', q => q[1] < -1 && Math.abs(q[0]) > 1.6 ? { mat: 'white' } : Math.abs(q[0]) < 1 && q[1] > 1.6 ? { mat: 'glow' } : null); cone(hv([0, -1.6, 3.6]), hv([0, -2.3, 8]), 2.9, 1.2, 'white'); ell(hv([0, -1.5, 8.4]), [1, .9, .8], M, 'dark');
  for (const s of S2) { cone(hv([s * 3.8, 3, -.6]), hv([s * 6.2, 11.6, -1.6]), 2.8, .3, 'fur'); cone(hv([s * 4, 4, .8]), hv([s * 5.8, 9.4, -.2]), 1.5, .2, 'glow'); flame(hv, [s * 5.4, -1.5, -1.5], 5, 1.7, o.ph + s, 'fur'); }
  for (const s of S2) { cone(hv([s * .1, -2.6, 8.2]), hv([s * 1.8, -3.5, 6.6]), .28, .2, 'dark'); for (const k of [0, 1]) cone(hv([s * 3.4, -2.2 - k, 5]), hv([s * 8.6, -1.6 - k * 1.8, 4]), .26, .12, 'white'); cone(hv([s * 2.2, 3.4, 5]), hv([s * 4.4, 4.2, 4]), .5, .2, 'dark'); }
  for (const [x, y, z] of [[-3, 3.2, 6], [3, 3.2, 6], [0, 2.4, 7.6], [-1.7, 4.4, 7.2], [1.7, 4.4, 7.2]]) cone(at([x, H + y - 1, z]), at([x * 1.2, H + y - 5, z + 1.4]), 1.7, .2, 'white');
  if (!o.back) gaze(hv, M, 3, .9, 5, 1.9, -.2);
  const n = [1, 3, 5][g]; for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * .52, w = Math.sin(o.ph + i) * 1.2, P = [[0, H + 1, -7.6], [Math.sin(a) * 6 + w * .4, H + 4.4, -13], [Math.sin(a) * 11 + w, H + 11 + Math.cos(a) * 2, -15.4], [Math.sin(a) * 12.4 + w, H + 17 + Math.cos(a) * 3, -14]].map(at); cone(P[0], P[1], 1.5, 2.8, 'fur'); cone(P[1], P[2], 2.8, 2.9, 'fur'); cone(P[2], P[3], 2.9, .3, 'glow'); }
  for (let i = 0; i < 2 + g; i++) flame(at, [0, H + 3.6, 2 - i * 3], 4.4 + g, 1.6, o.ph + i);
  if (g) for (const s of S2) ell(hv([s * 5.9, -2.6, 1.6]), [1.3, 1.5, 1.3], M, 'gold'); if (g > 1) { crown(hv, 3.8, 5, 6, 'gold', 5); motes(at, 4, 15, 12, 'glow', o.ph); }
  return { Hd: M, hv };
};
const whale = (g) => (o) => {
  const [Y, at0, h] = frame(o, 11 + Math.sin(o.ph) * 1), T = rx(h > 0 ? .2 : Math.sin(o.ph) * .05), M = mm(Y, T), at = v => at0(ap(T, v)), w = Math.sin(o.ph) * 1.6;
  ell(at([0, 0, 0]), [8, 7.2, 9.6], M, 'fur', q => q[1] < -1.4 - q[2] * .1 ? { mat: 'white', s: Math.abs(q[0] % 2.2) < .5 ? -.2 : 0 } : Math.hypot(q[0], q[2] + 3) < 1.3 && q[1] > 0 ? { mat: 'dark' } : Math.sin(q[0] * 1.7 + 1) * Math.sin(q[2] * 1.5) > .82 ? { mat: 'glow' } : null);
  cone(at([0, 1, -6]), at([w * .4, 3.4, -13]), 5, 2.2, 'fur'); cone(at([w * .4, 3.4, -13]), at([w, 6, -16.4]), 2.2, 1.2, 'fur'); blend(2, 3);
  for (const s of S2) { cone(at([w, 6, -16.4]), at([w + s * 7.6, 9 + w * .3, -19]), 1.7, 1.9, 'fur'); cone(at([w + s * 7.6, 9 + w * .3, -19]), at([w + s * 9.6, 11, -21]), 1.9, .3, 'glow'); const f = Math.sin(o.ph + .6) * 2.2; cone(at([s * 7, -2, 2.6]), at([s * 12.6, -5 + f, -1 - h * 2]), 2.4, 1.7, 'fur'); cone(at([s * 12.6, -5 + f, -1 - h * 2]), at([s * 15.4, -7 + f * 1.3, -4]), 1.7, .3, 'glow'); }
  if (!o.back) { gaze(at, M, 5.1, 2, 7, 2.2); for (const s of S2) { cone(at([s * 1.6, -2.2, 9.3]), at([s * 4.2, -1.3, 8.4]), .3, .25, 'dark'); for (const [x, y, z] of [[3.4, 5.2, 4.4], [4.6, 4.8, 2.6]]) ell(at([s * x, y, z]), [.8, .7, .8], M, 'white', () => ({ s: -.1 })); ell(at([s * 6.2, -1.8, 6.4]), [1.3, .7, .7], M, 'ruby'); } }
  const j = 5 + g * 1.6 + Math.sin(o.ph * 2) * .8; cone(at([0, 6.6, 1]), at([0, 7 + j, .6]), 1, 1.1, 'glow'); for (const s of S2) { cone(at([0, 7 + j, .6]), at([s * 3.6, 8.6 + j, .4]), 1.1, 1, 'glow'); cone(at([s * 3.6, 8.6 + j, .4]), at([s * 5.2, 5.4 + j, .4]), 1, .4, 'glow'); }
  if (g) { motes(at, 3 + g * 2, 14.5, 0, 'glow', o.ph, 1.4); for (const s of S2) cone(at([s * 4, 5, 4.4]), at([s * 5.6, 9.6 + g, 2]), 1.3, .2, 'gold'); } if (g > 1) { crown(at, 4.4, 6, 7, 'gold', 4.8); for (const s of S2) chain([[s * 5, -4, -5], [s * 9, -5 + w, -12], [s * 8, -3 - w, -19]].map(at), 1.6, .3, 'glow'); }
  return { Hd: M, hv: at };
};
const swallow = (g) => (o) => {
  const X = bird(g > 1 ? 2 : 0)(o), at = v => X.hv([v[0], v[1] - 6.4, v[2] - 5.4]), t = Math.sin(o.ph);
  for (const s of S2) for (let i = 0; i <= g; i++) chain([[s * (1.6 + i), 0, -11], [s * (4 + i * 3) + t, 1.6 + i * 2, -18], [s * (6.4 + i * 3.4) - t, -.6 + i * 3, -24], [s * (5 + i * 4) + t, 3 + i * 3, -29]].map(at), 1.4, .3, i % 2 ? 'mark' : 'glow');
  for (let i = 0; i < 2 + g; i++) { const a0 = o.ph + i * 2.4, r = 13 + i * 2.4, p = k => at([Math.sin(a0 + k) * r, -6 + i * 4, Math.cos(a0 + k) * r]); for (let k = 0; k < 5; k++) cone(p(k * .22), p(k * .22 + .22), .5 + k * .1, .6 + k * .1, 'glow', () => ({ s: .1 })); }
  return X;
};
const turtle = (g) => (o) => {
  const [Y, at, h] = frame(o, Math.abs(Math.sin(o.ph)) * .5), rock = q => ({ s: Math.sin(q[0] * 1.3 + q[2] * 1.9) * .06 });
  for (const [x, z, p] of [[-1, 1, 0], [1, 1, PI], [-1, -1, PI], [1, -1, 0]]) { const s = o.a ? 0 : Math.sin(o.ph + p), u = o.a ? (z > 0 ? Math.max(0, h) * 3 : 0) : Math.max(0, Math.cos(o.ph + p)) * 1.5; cone(at([x * 6.4, 5, z * 5.4]), at([x * 8.2, 1.9 + u, z * 7 + s * 2]), 3, 2.7, 'fur', rock); ell(at([x * 8.3, 1.5 + u, z * 7 + s * 2 + .8]), [2.8, 1.5, 3], Y, 'dark'); }
  ell(at([0, 5.4, 0]), [9.6, 3, 10.4], Y, 'white', rock);
  ell(at([0, 7.4, -.4]), [10.6, 8.4, 11.2], Y, 'stone', q => { if (q[1] < -1.4) return { mat: 'fur', s: -.15 }; const a = Math.atan2(q[0], q[2]), r = Math.hypot(q[0] / 10.6, q[2] / 11.2); return Math.abs(r - .52) < .05 || (r > .52 && Math.abs(Math.sin(a * 3.5)) < .13) ? { mat: 'glow', s: -.2 } : Math.sin(q[0] * .8 + 2) * Math.sin(q[2] * .7 + 1) > .45 ? { mat: 'leaf' } : rock(q); });
  const M = mm(Y, rx(h > 0 ? .1 : 0)), hc = at([0, 9.4 - Math.max(0, h) * 1.5, 13.4 + h * 2.4]), hv = v => add(hc, ap(M, v)); cone(at([0, 6.4, 8]), hv([0, -1, -1]), 3.6, 3.6, 'fur', rock); ell(hv([0, 0, 0]), [5, 4.6, 5], M, 'fur', rock); cone(hv([0, -1.4, 2.6]), hv([0, -1.8, 5.2]), 3, 2.2, 'fur'); if (!o.back) gaze(hv, M, 2.7, 1.1, 4, 1.7); for (const s of S2) cone(hv([0, -2.6, 7]), hv([s * 2.6, -2.2, 5]), .3, .2, 'dark'); for (const s of S2) cone(hv([s * 1, 3, 3.4]), hv([s * 4.6, 3.6, 2.4]), .9, .7, 'stone');
  cone(at([0, 5, -10]), at([Math.sin(o.ph) * 1.4, 3.6, -15]), 2, .4, 'fur');
  const sp = (x, y, z, k) => { const a = at([x, y, z]), b = at([x, y + 4.6 * k, z - .4]); cone(a, b, .9 * k, .7 * k, 'wood'); for (const s of S2) cone(b, at([x + s * 4.6 * k, y + 6.6 * k + Math.sin(o.ph + s) * .4, z]), 1.9 * k, .3, 'leaf', () => ({ s: .1 })); };
  if (g < 2) sp(0, 15, -1, 1 + g * .25); else { cone(at([0, 14, -1]), at([.6, 23, -2]), 2.6, 1.7, 'wood'); for (const s of S2) cone(at([.4, 20, -2]), at([s * 6, 24.4, -2]), 1.4, .8, 'wood'); for (const [x, y, z, r] of [[0, 28, -2, 6.4], [-6, 25.4, -1, 4.6], [6, 25.4, -2, 4.8], [0, 25, 3, 4.4], [0, 25, -7, 4.4]]) ell(at([x, y, z]), [r, r * .82, r], Y, 'leaf', q => ({ s: Math.sin(q[0] * 1.9 + q[1]) * Math.sin(q[1] * 2 - q[2]) * .15 })); for (const [x, y, z] of [[-4, 28, 3], [4, 26, 3.4], [7, 27, 1]]) ell(at([x, y, z]), [1.3, 1.4, 1.3], Y, 'glow', orb(1.3)); crown(hv, 3, 3.4, 6, 'gold', 4); }
  if (g) for (const [x, y, z, l] of [[-7, 12, -3, 6], [7, 12, -3, 6], [-5, 12.4, 5, 4.4], [5, 12.4, 5, 4.4]]) { const a = at([x, y, z]), b = at([x * 1.35, y + l, z - .8]); cone(a, mix(a, b, .6), 1.8, 1.6, 'gem'); cone(mix(a, b, .6), b, 1.6, .2, 'gem', () => ({ s: .15 })); }
  return { Hd: M, hv };
};
const stag = (g) => (o) => {
  const [Y, at, h] = frame(o, Math.abs(Math.sin(o.ph)) * .7), H = 12.4;
  legs(at, o, h, H, 2.7, 5.2, 1.35, 'fur', 'gold');
  ell(at([0, H, -2.4]), [3.9, 4, 6.4], Y, 'fur', q => Math.sin(q[2] * 2.1) * Math.sin(q[1] * 2 + q[0]) > .6 && q[1] > 0 ? { mat: 'glow' } : null); ell(at([0, H + .8, 3.4]), [4.1, 4.5, 4.4], Y, 'fur'); blend(2, 3); ell(at([0, H + 1, 6]), [3.1, 4, 2.4], Y, 'white');
  const M = mm(Y, rx(h > 0 ? .25 : .05)), hc = at([0, H + 11 - Math.max(0, h) * 3, 7.6 + h * 2.4]), hv = v => add(hc, ap(M, v)); cone(at([0, H + 2, 4.4]), hv([0, -2, -1.6]), 3.5, 2.8, 'fur');
  ell(hv([0, 0, 0]), [5, 4.7, 4.8], M, 'fur'); cone(hv([0, -1.4, 3]), hv([0, -2.4, 7]), 2.9, 1.7, 'white'); ell(hv([0, -1.8, 8]), [1, .8, .7], M, 'dark'); ell(hv([0, 2.6, 4]), [1, 1.5, .8], M, 'glow', orb(1.3)); if (!o.back) gaze(hv, M, 2.8, .5, 3.8, 1.6); for (const s of S2) cone(hv([0, -3.1, 8]), hv([s * 1.3, -3.6, 6.8]), .26, .2, 'dark'); for (const [x, y] of [[-2.2, 2], [2.2, 2], [0, .6], [-1.2, -1.6], [1.2, -1.6]]) cone(at([x, H + y + 1.4, 6.6]), at([x * 1.2, H + y - 2.6, 8.4]), 1.5, .2, 'white');
  const L = 1 + g * .25; for (const s of S2) { cone(hv([s * 3.8, 1.6, -1.4]), hv([s * 8.6, 2.6, -2.4]), 1.7, .4, 'fur'); const A = [[s * 1.8, 4, -.8], [s * 4.8 * L, 8.4 * L, -2.4], [s * 8.4 * L, 11 * L, -2], [s * 8.6 * L, 16 * L, -.8]].map(hv); cone(A[0], A[1], 1.2, 1.05, 'gold'); cone(A[1], A[2], 1.05, .9, 'gold'); cone(A[2], A[3], .9, .2, 'gold'); cone(A[1], hv([s * 4 * L, 13.4 * L, -1]), .95, .2, 'gold'); cone(A[2], hv([s * 12.4 * L, 12.6 * L, -1]), .9, .2, 'gold'); if (g) { ell(A[3], [1.4, 1.5, 1.4], I, 'glow', orb(1.4)); ell(hv([s * 12.4 * L, 12.6 * L, -1]), [1.2, 1.3, 1.2], I, 'glow', orb(1.2)); } }
  cone(at([0, H + 2, -8]), at([0, H + 4.4, -11.4]), 1.9, .5, 'white');
  if (g) for (let i = 0; i < 4; i++) cone(at([0, H + 8 - i * 1.6, 4 - i * 2]), at([Math.sin(o.ph + i), H + 9.4 - i * 1.4, -i * 2.6]), 1.8, .3, 'glow');
  if (g > 1) { for (let i = 0; i < 14; i++) { const p = k => { const a = k / 14 * PI * 2; return hv([Math.sin(a) * 9.6, 6 + Math.cos(a) * 9.6, -5]); }; cone(p(i), p(i + 1), .8, .8, 'glow', () => ({ s: .2 })); } motes(at, 5, 15, 11, 'glow', o.ph, 1.2); }
  return { Hd: M, hv };
};
// 몸 아래가 그림자로 흩어지는 고양이
const cat = (g) => (o) => {
  const [Y, at, h] = frame(o, 9 + Math.sin(o.ph) * .9), t = o.ph;
  for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2, x = Math.sin(a), z = Math.cos(a), w = Math.sin(t + i * 1.7) * 1.3; cone(at([x * 3.4, 0, z * 4.6 - 2]), at([x * 5 + w, -5, z * 6.6 - 3]), 3, 2, 'fur'); cone(at([x * 5 + w, -5, z * 6.6 - 3]), at([x * 5.6 - w, -8.6 - (i % 2) * 1.4, z * 7 - 5]), 2, .3, 'mark'); }
  ell(at([0, 2.4, -2]), [5, 5, 7.2], Y, 'fur'); for (const s of S2) { const f = at([s * (h > 0 ? 2.4 : 3.2), h ? 1 + h * 3 : -3, 7 + h * 4]); cone(at([s * 3.4, 3, 2.4]), f, 2.1, 1.7, 'fur'); ell(f, [2.1, 1.7, 2.2], Y, 'fur', toes); for (const k of [-1, 0, 1]) cone(add(f, ap(Y, [k, -.4, 1])), add(f, ap(Y, [k * 1.3, -1.6, 3.6])), .6, .15, 'white'); }
  const M = mm(Y, rx(h > 0 ? .06 : .02)), hc = at([0, 9.4, 5.2 + h * 1.6]), hv = v => add(hc, ap(M, v)); ell(hv([0, 0, 0]), [7.4, 6.2, 6], M, 'fur'); cone(hv([0, -2, 4]), hv([0, -2.2, 5.9]), 2.5, 1.8, 'mark'); ell(hv([0, -1.4, 7.4]), [.9, .7, .6], M, 'ruby');
  for (const s of S2) { cone(hv([s * 4.4, 3.4, -.6]), hv([s * 6.6, 10.6, -1]), 2.9, .3, 'fur'); cone(hv([s * 4.5, 4.4, .9]), hv([s * 6.2, 9, .3]), 1.5, .2, 'mark'); for (const y of [-1.4, -3]) cone(hv([s * 2.6, y, 5.4]), hv([s * 9.6, y - .6, 4]), .35, .2, 'glow'); }
  if (!o.back) for (const s of S2) ell(hv([s * 3.1, .9, 5.1]), [2, 2.1, 1.3], mm(M, rz(s * .2)), 'glow', q => { const d = Math.hypot(q[0] / 2, q[1] / 2.1); return Math.hypot(q[0] + .7, q[1] - .9) < .5 ? { mat: 'white', s: .6 } : d > .8 || Math.abs(q[0]) < .42 && Math.abs(q[1]) < 1.5 ? { mat: 'dark', s: -.5 } : { s: q[1] < -.2 ? .1 : -.25 }; });
  for (let i = -3; i <= 3; i++) { const a = i / 3 * 1.5; ell(hv([Math.sin(a) * 2.1, 4.2 - Math.cos(a) * 1.5, 4.9]), [.6, .6, .5], M, 'glow', () => ({ s: .2 })); }
  for (let i = 0; i <= g; i++) { const s = i === 1 ? -1 : 1, w = Math.sin(t + i) * 1.6, x = i === 2 ? 0 : s * 6; chain([[0, 3, -8], [x * .5 + w * .4, 6, -13], [x + w, 12, -15], [x * 1.1 - w, 18 + (i === 2 ? 3 : 0), -13]].map(at), 2.2, 1.2, 'fur'); flame(at, [x * 1.1 - w, 17 + (i === 2 ? 3 : 0), -13], 6, 2, t + i); }
  if (g) motes(at, 2 + g * 2, 13.6, 3, 'glow', t, 1.5); if (g > 1) { crown(hv, 4.2, 5.2, 6, 'gold', 5); for (const s of S2) chain([[s * 4, 6, -4], [s * 11, 11, -8], [s * 15, 6 + Math.sin(t) * 1.4, -11]].map(at), 2.4, .3, 'mark'); }
  return { Hd: M, hv };
};
const base = { white: R('#fff4e4'), gold: R('#f0b838'), dark: R('#2a2030'), ruby: R('#ff5a6a'), wood: R('#8a5a34'), eye: R('#ffd040'), iris: R('#ffb030') };
// 속성: [모형, 색, 한 칸 [w, h, ax, ay]]
const LIST = {
  fire: [fox, { iris: R('#ffb030'), fur: R('#f0682a'), glow: R('#ffd24a'), dark: R('#5a2020') }, [72, 62, 36, 46]],
  water: [whale, { iris: R('#58c0ff'), fur: R('#3a8ae8'), glow: R('#9ae4ff'), white: R('#e8f8ff'), dark: R('#16244a') }, [76, 66, 38, 50]],
  wind: [swallow, { iris: R('#50e0a0'), feather: R('#3ab890'), mark: R('#8aecc0'), glow: R('#d0fff0'), white: R('#f4fff8') }, [92, 78, 46, 58]],
  earth: [turtle, { iris: R('#a0c84a'), fur: R('#b88a54'), stone: R('#8a7868'), leaf: R('#5aa83a'), glow: R('#ffcf6a'), gem: R('#f0a83a'), white: R('#e8d4a8') }, [70, 64, 35, 48]],
  light: [stag, { iris: R('#e8a030'), fur: R('#ffe9b0'), glow: R('#fff6c8'), white: R('#ffffff'), gold: R('#f8b830'), dark: R('#6a4a2a') }, [72, 78, 36, 60]],
  dark: [cat, { iris: R('#c070ff'), fur: R('#3c2c64'), mark: R('#6a48b0'), glow: R('#a050f8'), white: R('#d8c8ff'), dark: R('#140c20') }, [72, 68, 36, 48]],
};
const K = [.95, 1.12, 1.3];
export const SPIRITS = Object.fromEntries(Object.entries(LIST).flatMap(([el, [make, ramp, size]]) => K.map((k, g) => { const n = `spirit-${el}${g ? '-' + g : ''}`, z = size.map(v => Math.round(v * k * (1 + g * .1))); return [n, { key: 'pet:' + n, w: z[0], h: z[1], ax: z[2], ay: z[3], k, model: make(g), rows: gait(), moves: tricks(), pad: 12, ramp: { ...base, ...ramp }, info: { top: 26 } }]; })));
