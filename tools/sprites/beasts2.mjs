// 61레벨부터 나오는 몬스터 모형: 게, 해파리, 뱀, 풍뎅이, 맹금, 식충꽃, 눈알과 인간형 머리·장비
// kind: 0 일반, 1 보스(장식 추가), 2 지역 보스. 움직임은 beasts.mjs의 gait
import { add, sub, mul, mix, norm, ap, mm, ry, rx, rz, basis, cone, ell, box, tri, skirt } from './engine.mjs';
import { frame, eye, crown, chain } from './beasts.mjs';
const PI = Math.PI, S2 = [-1, 1];

/* ----- 게 ----- */
export const crab = (kind) => (o) => {
  const [Y, at, h] = frame(o, Math.abs(Math.sin(o.ph)) * .6);
  for (const s of S2) for (let i = 0; i < 3; i++) { const p = Math.sin(o.ph + i * 2.1 + (s > 0 ? PI : 0)), l = Math.max(0, p) * 2, z = 2 - i * 3.6, k = at([s * 11.4, 9, z * 1.2]); cone(at([s * 6, 6.4, z]), k, 1.7, 1.5, 'shell'); cone(k, at([s * 14.6, .8 + l, z * 1.7 + p]), 1.5, .4, 'shell'); }
  ell(at([0, 7.6, 0]), [9.8, 5.4, 7.4], Y, 'shell', q => q[1] > 1.4 && Math.hypot(Math.abs(q[0]) - 4, q[2] + 1) < 1.5 ? { mat: 'mark' } : q[1] < -1.6 ? { mat: 'bone' } : { s: Math.sin(q[0] * 1.8) * Math.sin(q[2] * 1.8) * .06 }); ell(at([0, 5.4, 1.6]), [8, 3, 6.4], Y, 'bone', () => ({ s: -.08 }));
  for (const s of S2) { const big = s < 0 ? 1.3 : 1, r = h * 3, el = at([s * 11.6, 9.4, 6.4]), c = at([s * 9.4, 13 + (h < 0 ? 3 : 0) - r * .8, 10.4 + r]); cone(at([s * 7, 7.4, 4]), el, 2, 2, 'shell'); cone(el, c, 2, 2.2, 'shell'); ell(c, [4 * big, 4.4 * big, 3.6 * big], Y, 'shell'); const g = h < 0 ? 1.9 : 1; for (const [d, l] of [[-1.7 * g, 7], [1.7 * g, 6]]) cone(add(c, ap(Y, [d * big, 2.4 * big, 1])), add(c, ap(Y, [d * .7 * big, l * 1.35 * big, 3])), 1.9 * big, .35, 'shell'); }
  for (const s of S2) { cone(at([s * 2.8, 11, 5]), at([s * 3.2, 15, 6]), .9, .8, 'shell'); if (!o.back) ell(at([s * 3.2, 16, 6.2]), [2, 2.1, 1.9], Y, 'eye', q => q[2] > .6 && Math.abs(q[0]) < .75 && Math.abs(q[1]) < 1.2 ? { mat: 'dark', s: -.6 } : { s: .2 }); else ell(at([s * 3.2, 16, 6.2]), [2, 2.1, 1.9], Y, 'shell'); }
  if (!o.back) ell(at([0, 6, 7.4]), [2.4, .8 + Math.max(0, h), .9], Y, 'dark', () => ({ s: -.5 }));
  if (kind) for (const [x, z, l, a] of [[-5, -2, 6, -.4], [4.6, -3, 7, .3], [0, -4, 8.4, 0], [-2.6, -5, 5, -.2], [6.6, 0, 4, .6]]) { const b = at([x, 11.4, z]), t = at([x + a * l, 11.4 + l, z - 1]); cone(b, t, 1.6, .9, 'mark'); for (const s of S2) cone(mix(b, t, .5), add(mix(b, t, .5), ap(Y, [s * 2.6, 2.8, 0])), 1, .5, 'mark'); }
  if (kind === 2) crown(at, 4.4, 13, 7, 'gold', 5.4);
  return { Hd: Y, hv: at };
};

/* ----- 해파리 ----- */
export const jelly = (kind) => (o) => {
  const pul = Math.sin(o.ph), [Y, at, h] = frame(o, 14 + pul * 1.2), w = 1 + pul * .07 - h * .08;
  ell(at([0, 3, 0]), [9.6 * w, 8 / w, 9.2 * w], Y, 'jelly', q => ({ s: Math.abs(Math.sin(Math.atan2(q[0], q[2]) * 4)) < .2 && q[1] > -1 ? .14 : 0 })); ell(at([0, -1.4, 0]), [9.9 * w, 2.2, 9.5 * w], Y, 'jelly', q => ({ s: Math.sin(Math.atan2(q[0], q[2]) * 9) * .14 - .06 })); ell(at([0, 7.6, 3]), [2.4, 2, 2.2], Y, 'glow');
  for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2, x = Math.sin(a) * 7, z = Math.cos(a) * 6.4, s = Math.sin(o.ph + i * 1.7) * 1.8; chain([[x, -2, z], [x * .95 + s, -6.4, z - 1], [x * .85 - s * .7, -10.4, z - 2 + h * 3], [x * .9 + s * .6, -13.6 - (i % 2), z - 3 + h * 6]].map(at), i % 3 ? 1.1 : 1.8, .35, i % 3 ? 'jelly' : 'glow', () => ({ s: -.1 })); }
  if (!o.back) { eye(at, Y, 3, 1.8, 8.7, 1.8, 'dark'); for (const s of S2) ell(at([s * 3 - .5, 2.8, 9.9]), [.7, .8, .4], Y, 'white', () => ({ s: .5 })); ell(at([0, -.8, 9.6]), [1.2, .5 + Math.max(0, h), .6], Y, 'dark', () => ({ s: -.5 })); }
  if (kind) crown(at, 5, 9, 7, 'glow', 4.4);
  return { Hd: Y, hv: at };
};

/* ----- 거미알 (원정 던전): 바닥에 거미줄로 붙은 알 ----- */
export const egg = () => (o) => {
  const w = 1 + Math.sin(o.ph) * .05 + (o.a ? .06 : 0), [Y, at] = frame(o, 9);
  ell(at([0, 1, 0]), [6.6 * w, 9 / w, 6.4 * w], Y, 'skin', q => { const r = Math.sin(q[0] * 1.1 + 1) * Math.sin(q[1] * .9) * Math.cos(q[2] * .8); return r > .42 ? { mat: 'glow' } : { s: Math.sin(q[1] * 2.2 + q[0]) * .06 }; }); if (!o.back) ell(at([-2, 4.6, 5]), [1.3, 1.9, .6], Y, 'white', () => ({ s: .4 }));
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; chain([[Math.sin(a) * 5, -3, Math.cos(a) * 5], [Math.sin(a) * 8, -7, Math.cos(a) * 8], [Math.sin(a) * (11 + i % 3), -8.6, Math.cos(a) * 10]].map(at), 1.1, .4, 'white', () => ({ s: -.1 })); }
  return { Hd: Y, hv: at };
};

/* ----- 뱀 ----- */
export const serpent = (kind) => (o) => {
  const [Y, at, h] = frame(o, 0), w = Math.sin(o.ph) * 1.2, sc = q => ({ s: Math.sin(q[0] * 2.6 + q[1] * 9) * .07 });
  const coil = (r, y, t, n = 14) => { for (let i = 0; i < n; i++) { const p = k => { const a = k / n * PI * 2 + o.ph * .12; return at([Math.sin(a) * r, y + k / n * 1.4, Math.cos(a) * r * .86 - 1.4]); }; cone(p(i), p(i + 1), t, t, 'scale', i % 3 === 0 ? () => ({ mat: 'mark' }) : sc); } }; coil(8.4, 3, 3.1); coil(5.2, 7, 2.9, 11);
  const tl = [[7, 3, -4], [11, 2.4, -7 + w], [14, 3.6, -8 - w], [16, 6, -8]].map(at); chain(tl, 2.6, .4, 'scale', sc);
  const N = [[0, 8, -1], [w * .5, 13, -3 - h], [w, 18, -2 + h * 2], [w * .5, 21.6 - Math.max(0, h) * 4, 2.6 + h * 5]]; chain(N.map(at), 3.6, 3, 'scale', sc);
  for (let i = 0; i < 4; i++) ell(at([w * (.4 + i * .1), 11.4 + i * 2.6 - Math.max(0, h) * i * .6, 1.4 + h * i * .8 - (i === 3 ? 0 : .6)]), [2.5, 1.3, 1.6], Y, 'bone', () => ({ s: i % 2 ? -.12 : 0 }));
  const hc = [w * .5, 23 - Math.max(0, h) * 4.6, 4.8 + h * 5.4], M = mm(Y, rx(h > 0 ? .08 : -.04)), hv = v => add(at(hc), ap(M, v));
  ell(hv([0, -2.6, -3.4]), [8.6 + kind * .6, 7.4, 1.7], M, 'scale', q => q[2] > 0 ? Math.hypot(Math.abs(q[0]) - 4.6, q[1]) < 1.6 ? { mat: 'mark' } : { mat: 'frill' } : Math.hypot(Math.abs(q[0]) - 4, q[1]) < 2 ? { mat: 'mark' } : null);
  ell(hv([0, 0, 0]), [5.4, 4.4, 5.4], M, 'scale'); cone(hv([0, -.4, 3]), hv([0, -1, 8]), 3.7, 2.5, 'scale'); const j = Math.max(0, h) * 3.4; cone(hv([0, -2.6, 2.4]), hv([0, -2.8 - j, 7]), 2.6, 1.6, 'bone'); if (j) ell(hv([0, -2 - j * .4, 6.6]), [1.9, 1 + j * .36, 2.2], M, 'ruby', () => ({ s: -.2 }));
  for (const s of S2) { cone(hv([s * 1.7, -2, 8]), hv([s * 1.7, -4.8, 8.2]), .75, .15, 'white', () => ({ s: .3 })); ell(hv([s * 1.1, .4, 9.8]), [.5, .5, .5], M, 'dark', () => ({ s: -.5 })); if (kind) cone(hv([s * 3.4, 3, -1]), hv([s * 6.4, 8.4 + kind, -4]), 1.6, .2, 'bone'); }
  cone(hv([0, -2.4, 8]), hv([0, -3.4, 12.6]), .5, .3, 'ruby'); if (!o.back) eye(hv, M, 3.2, 1.2, 3.9, 1.6);
  if (kind === 2) crown(hv, 3.8, 3.8, 7, 'gold', 5.4);
  return { Hd: M, hv };
};

/* ----- 풍뎅이 ----- */
export const beetle = (kind) => (o) => {
  const [Y, at, h] = frame(o, Math.abs(Math.sin(o.ph)) * .5);
  for (const s of S2) for (let i = 0; i < 3; i++) { const p = Math.sin(o.ph + i * 2.1 + (s > 0 ? PI : 0)), l = Math.max(0, p) * 2, z = 5 - i * 5, k = at([s * 9.6, 7.6, z * 1.1]); cone(at([s * 4.6, 5, z]), k, 1.5, 1.3, 'dark'); cone(k, at([s * 12.6, .8 + l, z * 1.5 + p]), 1.3, .4, 'dark'); }
  ell(at([0, 6.4, -2]), [7.6, 4.4, 9], Y, 'dark'); ell(at([0, 8.4, -3]), [8.2, 6.8, 9.4], Y, 'shell', q => Math.abs(q[0]) < .5 && q[1] > 0 ? { mat: 'dark' } : Math.abs(Math.abs(q[0]) - 3.6) < .5 && q[1] > 2 ? { mat: 'mark' } : null); ell(at([0, 8, 5]), [6.6, 5, 4.6], Y, 'shell', q => q[2] < -1.8 ? { mat: 'mark' } : null);
  const d = h < 0 ? -1.6 : h * 1.4, hc = at([0, 6.6 - Math.max(0, d) * .4, 9.4]); ell(hc, [4.2, 3.6, 3.6], Y, 'dark'); const H = (v) => at([v[0], 6.6 + v[1] + d * (v[2] > 4 ? -.6 : 0), 9.4 + v[2]]);
  chain([[0, 2, 1], [0, 5.6, 5.4], [0, 11 + kind, 7.4]].map(H), 2, 1, 'shell'); for (const s of S2) { cone(H([0, 10.4 + kind, 7.2]), H([s * 3.4, 13.4 + kind, 8]), 1.1, .3, 'shell'); cone(H([s * 2, -1.4, 2.4]), H([s * 2.6, -1.6, 6.4]), 1.1, .3, 'bone'); if (kind) cone(at([s * 4, 12, 4]), at([s * 6.4, 18, 7]), 1.7, .2, 'shell'); }
  if (!o.back) eye(H, Y, 3, .8, 2.3, 1.4);
  return { Hd: Y, hv: at };
};

/* ----- 맹금 ----- */
export const bird = (kind) => (o) => {
  const f = o.a ? [0, 1, .5, -.3, .2][o.a] : Math.sin(o.ph) * .7 + .15, [Y0, at0, h] = frame(o, 13 - Math.sin(o.ph) * 1.4 - (o.a > 1 && o.a < 4 ? 3 : 0)), P = rx(h > 0 ? .3 : -.12), Y = mm(Y0, P), at = v => at0(ap(P, v)), S = kind === 2 ? 1.2 : 1;
  ell(at([0, 0, -1]), [5.4, 5.6, 7.4], Y, 'feather', q => q[1] < -1 && q[2] > -3 ? { mat: 'white', s: Math.sin(q[1] * 3 + Math.abs(q[0])) * .12 } : { s: Math.sin(q[0] * 2 + q[2] * 2) * .06 }); const hv = v => at([v[0], v[1] + 6.4, v[2] + 5.4]); cone(at([0, 2, 3]), hv([0, 0, 0]), 4, 4, 'white'); ell(hv([0, .6, 0]), [5.2, 5, 5.2], Y, 'white');
  cone(hv([0, -.4, 4]), hv([0, -.8, 8]), 2.3, 1.5, 'gold'); cone(hv([0, -.8, 8]), hv([0, -3.4, 9]), 1.5, .2, 'gold'); if (h > 0) cone(hv([0, -2.6, 3.4]), hv([0, -4.6, 6.8]), 1.5, .3, 'gold');
  for (let i = 0; i < 4 + kind; i++) cone(hv([0, 4.4 - i, .4 - i * 1.8]), hv([0, 9.4 - i * 1.6 + kind, -4.4 - i * 2]), 1.7, .2, i % 2 ? 'mark' : 'feather'); if (!o.back) { eye(hv, Y, 2.7, 1.2, 4.4, 1.5); for (const s of S2) cone(hv([s * 1.1, 2.8, 5]), hv([s * 4.6, 3.8, 3.6]), .9, .7, 'feather', () => ({ s: -.1 })); }
  for (const s of S2) { const d = (l, a, z) => at([s * (3.6 + Math.cos(a) * l * S), 2 + Math.sin(a) * l * S, z]), sh = d(0, 0, 1), wr = d(9.6, f + .3, 2); cone(sh, wr, 2.6, 2, 'feather'); for (let i = 0; i < 7; i++) { const t = i / 6, b = mix(wr, sh, t * .85), e = d(23 - t * 11, f - t * .9, -3 - t * 5); cone(b, mix(b, e, .6), 1.9, 1.9, i % 2 ? 'feather' : 'mark', () => ({ s: -t * .1 })); cone(mix(b, e, .6), e, 1.9, .4, 'feather', () => ({ s: -.08 - t * .1 })); }
    const lg = at([s * 2.4, -5, 1 + h * 3]), ft = at([s * 2.6, -9 - Math.max(0, h) * 1.4, 2.4 + Math.max(0, h) * 5]); cone(lg, ft, 1.6, .9, 'gold'); for (const k of [-1, 0, 1]) cone(ft, add(ft, ap(Y, [k * 1.8, -1.8, 2.6])), .8, .2, 'dark'); }
  for (let i = -2; i <= 2; i++) cone(at([i * .8, 0, -7]), at([i * 2.8, -1.4 - Math.abs(i) * .4, -16 + Math.abs(i)]), 1.6, 1, i % 2 ? 'mark' : 'feather');
  if (kind === 2) crown(hv, 3.6, 5, 7, 'gold', 5);
  return { Hd: Y, hv };
};

/* ----- 식충꽃 ----- */
export const plant = (kind) => (o) => {
  const [Y, at, h] = frame(o, 0), w = Math.sin(o.ph) * 1.2, j = h > 0 ? .75 : h < 0 ? 1 : .4 + Math.sin(o.ph) * .12;
  for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2 + .3, r = 9 + (i % 2) * 2, l = Math.max(0, Math.sin(o.ph + i * 2)) * 1.4, m = at([Math.sin(a) * r * .55, 3.6 + l, Math.cos(a) * r * .5]); cone(at([0, 2.4, 0]), m, 2.2, 2.4, 'leaf'); cone(m, at([Math.sin(a) * r * 1.2, .8 + l, Math.cos(a) * r]), 2.4, .3, 'leaf', () => ({ s: .06 })); }
  const N = [[0, 2, 0], [-w, 7, -2.6 - h], [w * .6, 12.4, -2 + h], [w, 16.4 - Math.max(0, h) * 2, 1 + h * 3]].map(at); chain(N, 2.7, 2.3, 'leaf', q => ({ s: Math.sin(q[1] * 12) * .06 })); for (const [i, s] of [[1, 1], [2, -1]]) cone(N[i], add(N[i], ap(Y, [s * 3.6, 2, 0])), 1, .15, 'leaf');
  const c = [w, 19 - Math.max(0, h) * 3, 3 + h * 4.6], M = mm(Y, rx(-.12)), hv = v => add(at(c), ap(M, v)), up = mm(M, rx(-j * .7)), lo = mm(M, rx(j * .8));
  for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2, x = Math.sin(a), y = Math.cos(a); ell(hv([x * 7.6, y * 7.2, -3.4]), [3.4, 3.8, 1.3], mm(M, rz(-a)), 'petal', q => Math.abs(q[0]) < .5 ? { s: -.16 } : { s: i % 2 ? .05 : -.04 }); }
  const U = v => add(hv([0, 0, -2]), ap(up, v)), L = v => add(hv([0, 0, -2]), ap(lo, v)); ell(U([0, 2.4, 4]), [6.8, 3.9, 7.2], up, 'cap', q => q[1] < -1.6 ? { mat: 'ruby', s: -.1 } : Math.hypot(Math.abs(q[0]) - 3, q[2] - 1) < 1.3 || Math.hypot(q[0], q[2] + 2) < 1.2 ? { mat: 'mark' } : null); ell(L([0, -2, 4]), [6.4, 3.3, 6.8], lo, 'cap', q => q[1] > 1 ? { mat: 'ruby', s: -.1 } : null);
  for (let i = -3; i <= 3; i++) { const x = i * 1.7, z = 10.4 - i * i * .42; cone(U([x, .6, z]), U([x, -2.4, z + .4]), .9, .15, 'white', () => ({ s: .3 })); cone(L([x + .6, -.4, z - .4]), L([x + .6, 2.2, z]), .8, .15, 'white', () => ({ s: .3 })); }
  if (!o.back) eye(U, up, 3, 4.8, 7.8, 1.5);
  for (const s of S2) { const p = [[s * 3, 9, -1], [s * 10, 13 + w, 1], [s * 12.4, 8 - h * 2, 5 + h * 4], [s * 9.4, 4, 9 + h * 6]].map(at); chain(p, 1.5, .6, 'leaf'); if (kind) for (const q of p.slice(1, 3)) cone(q, add(q, ap(Y, [s * 2.4, 2.6, 0])), 1, .15, 'bone'); }
  if (kind) for (const [x, y, z] of [[-7, 6, -2], [7, 6, -2], [0, 9.4, -2]]) { cone(hv([x * .6, y * .6, z]), hv([x, y, z]), 1, .8, 'leaf'); ell(hv([x * 1.1, y * 1.12, z]), [2.4, 2.4, 2.2], M, 'mark'); }
  if (kind === 2) crown(v => hv(v), 4.4, 6.4, 8, 'gold', 5.4);
  return { Hd: M, hv };
};

/* ----- 떠 있는 눈 ----- */
export const eyeball = (kind) => (o) => {
  const [Y, at, h] = frame(o, 15 + Math.sin(o.ph) * 1.2), lid = h < 0 ? 3.4 : h > 0 ? 7.6 : 5.4 + Math.sin(o.ph) * .5, g = o.back ? 0 : 1;
  ell(at([0, 0, 0]), [9.4, 9.2, 9], Y, 'skin', q => { if (q[2] > 2.4 && Math.abs(q[1]) < lid * Math.sqrt(Math.max(0, 1 - (q[0] / 8.4) ** 2))) { const r = Math.hypot(q[0], q[1]); return r < 1.9 ? { mat: 'dark', s: -.6 } : r < 4.2 ? { mat: 'glow', s: Math.sin(Math.atan2(q[0], q[1]) * 9) * .1 - .1 } : { mat: 'white', s: -.02 }; } return { s: Math.sin(q[0] * 1.6) * Math.sin(q[1] * 1.6 + q[2]) * .07 }; });
  if (g) { ell(at([-1.8, 2, 8.8]), [1, 1.1, .5], Y, 'white', () => ({ s: .5 })); for (const s of S2) cone(at([s * 1, 6.6, 7]), at([s * 7.4, 5 + (h < 0 ? -1 : 1), 5.4]), 1.3, .9, 'skin', () => ({ s: -.1 })); }
  const n = kind ? 7 : 5; for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 2.4, s = Math.sin(o.ph + i * 1.3) * 1.2, b = [Math.sin(a) * 7.4, Math.cos(a) * 7.4, -2], e = [Math.sin(a) * 13 + s, Math.cos(a) * 13.4 + 1, -2 + h * 2]; chain([b, [Math.sin(a) * 10 - s, Math.cos(a) * 10.6, -3.4], e].map(at), 1.5, 1, 'skin'); ell(at(e), [2, 2, 2], Y, 'white', q => q[2] > .9 && g ? { mat: 'dark', s: -.6 } : q[2] > .3 && g ? { mat: 'glow' } : null); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, s = Math.sin(o.ph + i * 1.7) * 1.6, x = Math.sin(a) * 5, z = Math.cos(a) * 4.6; chain([[x, -7, z], [x * 1.1 + s, -11, z - 1], [x * .8 - s, -14.4, z - 2 + h * 4]].map(at), 1.9, .4, 'skin', () => ({ s: -.06 })); }
  if (kind) for (const s of S2) cone(at([s * 8, 3, -1]), at([s * 15, 7, -3]), 2.1, .2, 'bone'); if (kind === 2) for (const s of S2) cone(at([s * 8, -2, -1]), at([s * 14, -4, -3]), 1.8, .2, 'bone');
  return { Hd: Y, hv: at };
};

/* ----- 인간형 머리와 장비 ----- */
const orb2 = (hv, Hd, x, y, z, r, mat = 'glow') => { for (const s of S2) ell(hv([s * x, y, z]), [r, r * .9, r * .6], Hd, mat, () => ({ s: .2 })); };
export const mummyHead = (kind) => (X) => { const { hv, Hd, o, at } = X, f = o.flut ?? 0;
  ell(hv([0, 1, -.6]), [8.6, 8.8, 8.4], Hd, 'cloth', q => q[2] > 3 && Math.abs(q[1] + .6) < 1.7 ? { mat: 'dark', s: -.5 } : Math.abs((q[1] + q[0] * .3 + 20) % 2.8 - 1.4) < .32 ? { s: -.26 } : null); if (!o.back) orb2(hv, Hd, 3, .2, 7.2, 1.5);
  chain([hv([-6, 3, -6]), hv([-9, 1 + f, -10]), hv([-13, 2 + f * 2, -13])], 1.4, .5, 'cloth');
  if (kind) { ell(hv([0, 5.8, -.8]), [10, 5.4, 9.6], Hd, 'gold', q => Math.abs((q[0] + 20) % 3 - 1.5) < .7 ? { mat: 'mark' } : null); for (const s of S2) { box(hv([s * 9, -2.6, -1.6]), [1.8, 6.4, 3], Hd, .7, 'gold', q => Math.abs((q[1] + 20) % 3 - 1.5) < .7 ? { mat: 'mark' } : null); } chain([hv([0, 7, 8]), hv([0, 11, 10]), hv([0, 13.6, 8])], 1.5, .9, 'gold'); ell(hv([0, 14, 8.6]), [1.9, 1.6, 1.8], Hd, 'ruby'); } };
export const wrapped = q => Math.abs((q[1] + q[0] * .3 + 20) % 2.4 - 1.2) < .3 ? { s: -.24 } : null;
export const bullHead = (kind) => (X) => { const { hv, Hd, o } = X, L = 1 + kind * .16;
  ell(hv([0, 1.6, -.8]), [8.4, 7.6, 8], Hd, 'skin'); cone(hv([0, -1.4, 4]), hv([0, -3.2, 9.4]), 5, 3.9, 'skin'); ell(hv([0, -3.2, 11.4]), [3.9, 3, 1.8], Hd, 'snout', q => Math.hypot(Math.abs(q[0]) - 1.7, q[1] - .4) < .8 ? { mat: 'dark', s: -.5 } : null); ell(hv([0, -5.6, 12.4]), [1.7, 1.6, .6], Hd, 'gold'); if (o.shout) ell(hv([0, -6.4, 8.8]), [2.8, 1.3, 2], Hd, 'dark', () => ({ s: -.5 }));
  for (const s of S2) { cone(hv([s * 6.6, 4.4, -.4]), hv([s * 13 * L, 6, 1]), 2.7, 2.1, 'bone'); cone(hv([s * 13 * L, 6, 1]), hv([s * 15.4 * L, 13 * L, 4]), 2.1, .3, 'bone'); cone(hv([s * 7, 1, -1]), hv([s * 12.4, -.6, -2]), 2.1, .4, 'skin'); cone(hv([s * 1.6, 3.4, 6.4]), hv([s * 5.8, 4.4, 5]), 1.1, .9, 'fur'); }
  if (!o.back) eye(hv, Hd, 3.6, 1.7, 5.9, 1.6); for (let i = 0; i < 6; i++) cone(hv([0, 8.4 - i * 1.2, 3 - i * 2.2]), hv([(i % 2 - .5) * 2, 11.4 - i * 1.6, 1 - i * 2.8]), 2.6, .4, 'fur'); };
export const axe = (X) => { const { sp, B } = X; cone(sp(-6), sp(17), .95, .95, 'wood'); ell(sp(17.4), [1.4, 1.4, 1.4], B, 'gold'); for (const s of S2) { const m = add(sp(12.4), mul(B[0], s * 4)); ell(m, [4.2, 5.6, .8], B, 'blade', q => ({ s: q[0] * s > 2 ? .16 : -.14 })); cone(sp(15.4), add(sp(18), mul(B[0], s * 6.4)), 1.2, .2, 'blade'); cone(sp(9.4), add(sp(7), mul(B[0], s * 6.4)), 1.2, .2, 'blade'); } X.tip = sp(19); };
export const gargHead = (kind) => (X) => { const { hv, Hd, o, at } = X, f = o.flut ?? 0, rk = q => ({ s: Math.sin(q[0] * 1.7 + q[1]) * Math.sin(q[1] * 1.9 + q[2]) * .1 });
  ell(hv([0, 1, -.6]), [8.4, 7.6, 7.8], Hd, 'stone', rk); cone(hv([0, -2, 4]), hv([0, -3, 8]), 4.4, 3.2, 'stone', rk); for (const s of S2) { cone(hv([s * 4.4, 6, 0]), hv([s * 9, 11, -3]), 2.2, 1.6, 'stone'); cone(hv([s * 9, 11, -3]), hv([s * (9.6 + kind), 16 + kind * 2, 1]), 1.6, .2, 'stone'); cone(hv([s * 7, 0, -1]), hv([s * 12.4, 3.4, -4]), 2, .3, 'stone'); cone(hv([s * 1.2, 2.6, 7]), hv([s * 6, 4, 5]), 1.2, 1, 'stone', () => ({ s: -.15 })); cone(hv([s * 2, -4.4, 9]), hv([s * 2.2, -1.4, 9.6]), .8, .15, 'white'); } ell(hv([0, -4.8, 8.6]), [3, .7 + (o.shout ? 1.2 : 0), 1.6], Hd, 'dark', () => ({ s: -.5 })); if (!o.back) orb2(hv, Hd, 3.3, .7, 6.8, 1.5);
  const K = 1 + kind * .12; for (const s of S2) { const a = at([s * 2.4, 7, -2.8]), w = at([s * 10 * K, 16 * K + f * .5, -6]), t = [[20, 14 + f, -8], [17.4, 5 + f, -8], [9.4, -.4, -6]].map(v => at([s * v[0] * K, v[1] * K, v[2]])); cone(a, w, 1.6, 1.3, 'stone'); t.forEach(q => cone(w, q, 1.1, .35, 'stone')); [[t[0], t[1], 0], [t[1], t[2], -.1], [t[2], a, -.06]].forEach(([p, q, d]) => tri(w, p, q, .5, 'stone', () => ({ s: d - .1 }))); }
  if (kind === 2) { crown(hv, 5, 8, 7, 'glow', 5); ell(at([0, 6, 3.4]), [2.4, 2.6, 1.2], X.T, 'glow'); } };
export const gearHead = (kind) => (X) => { const { hv, Hd, o, at, T } = X, a0 = (o.ph || 0) + (o.shout ? .5 : 0);
  box(hv([0, 1.4, -.4]), [6.6, 5.8, 6], Hd, 1.6, 'brass', q => q[2] > 5.4 && Math.abs(q[1] - .4) < 2 && Math.abs(q[0]) < 6 ? { mat: 'dark', s: -.5 } : q[2] > 5.4 && q[1] < -3 && Math.abs((q[0] + 20) % 2 - 1) < .5 ? { mat: 'dark', s: -.3 } : Math.abs(q[1] - 4.4) < .5 ? { mat: 'gold' } : null); if (!o.back) orb2(hv, Hd, 3, 1.8, 7.6, 1.6); for (const s of S2) ell(hv([s * 8.8, 1.4, 0]), [1.6, 2.8, 2.8], Hd, 'gold');
  cone(hv([0, 7, 0]), hv([0, 12, 0]), 1, .8, 'steel'); ell(hv([0, 13, 0]), [1.9, 1.9, 1.9], Hd, 'glow'); if (kind) for (const s of S2) { cone(hv([s * 4.4, 7, -2]), hv([s * 4.6, 13.4, -3]), 1.8, 2, 'brass', q => q[1] > .8 ? { mat: 'dark' } : null); }
  const c = at([0, 5, -6.4]), gear = (r, n, z) => { const p = (a, k) => add(c, ap(T, [Math.sin(a) * k, Math.cos(a) * k, z])); for (let i = 0; i < n; i++) { const a = a0 + i / n * PI * 2, b = a0 + (i + 1) / n * PI * 2; cone(p(a, r), p(b, r), 1.3, 1.3, 'gold'); cone(p(a, r), p(a, r + 2.4), 1.3, 1, 'gold'); if (i % 2) cone(p(a, 0), p(a, r), .8, .8, 'gold'); } }; cone(at([0, 5, -2]), c, 1.4, 1.4, 'steel'); gear(kind ? 6.4 : 4.6, kind ? 10 : 8, 0); };
export const wrench = (X) => { const { sp, B } = X; cone(sp(-4), sp(13), 1.1, 1.2, 'steel'); for (const s of S2) { cone(sp(13), add(sp(15), mul(B[0], s * 3.4)), 1.7, 1.7, 'steel'); cone(add(sp(15), mul(B[0], s * 3.4)), add(sp(19.4), mul(B[0], s * 2.4)), 1.7, .9, 'steel'); } X.tip = sp(19); };
export const lichHead = (kind) => (X) => { const { hv, Hd, o } = X; ell(hv([0, .6, .2]), [7.6, 7.4, 7.4], Hd, 'bone'); box(hv([0, -6 - (o.shout ? 1 : 0), 4]), [2.7, 1, 2], Hd, 1, 'bone', q => q[2] > 1.4 && Math.abs((q[0] + 9) % 1.6 - .8) < .3 ? { s: -.4 } : null); for (const s of S2) { ell(hv([s * 3, -.8, 6.4]), [2.3, 2.4, 1.5], Hd, 'dark', () => ({ s: -.6 })); if (!o.back) ell(hv([s * 2.9, -.8, 7.8]), [1.1, 1.2, .6], Hd, 'glow', () => ({ s: .3 })); } ell(hv([0, -3.4, 7.2]), [.7, 1, .6], Hd, 'dark', () => ({ s: -.5 }));
  ell(hv([0, 2.6, -2.2]), [9.4, 9, 9], Hd, 'cloth', q => q[2] > 3.4 && q[1] > 4 ? { mat: 'gold' } : null); cone(hv([0, 9, -4]), hv([0, 11, -11]), 4.4, .5, 'cloth');
  if (kind) { crown(hv, 7.4, 8.4, 8, 'gold', 5 + kind); } };
export const darkStaff = (X) => { const { sp, I, B, o, sparks } = X, g = o.cast || 0; cone(sp(-10), sp(13), .85, .95, 'dark'); for (const s of S2) { cone(sp(13), add(sp(16), mul(B[0], s * 4)), 1.2, 1, 'bone'); cone(add(sp(16), mul(B[0], s * 4)), add(sp(21), mul(B[0], s * 2.2)), 1, .2, 'bone'); } ell(sp(17), [2.7 + g * .5, 2.7 + g * .5, 2.7 + g * .5], I, 'glow'); if (g) sparks.push([sp(17), ['#ffffff', '#ffb0c0', '#d04a7a'], 8 + g * 6, 4 + g * 3, g * 3]); X.tip = sp(20); };
export const ogreHead = (kind) => (X) => { const { hv, Hd, o } = X; ell(hv([0, .6, -.6]), [8.4, 7.4, 7.8], Hd, 'skin'); ell(hv([0, -4, 2.4]), [7.4, 4.4, 6.4], Hd, 'skin'); ell(hv([0, -4.6 - (o.shout ? .6 : 0), 7.6]), [4.8, .8 + (o.shout ? 1.4 : 0), 1.6], Hd, 'dark', () => ({ s: -.5 })); for (const s of S2) { cone(hv([s * 3.4, -5.4, 8.2]), hv([s * 4, -.6 + kind * .6, 9.6]), 1.4, .2, 'bone'); cone(hv([s * .8, 2, 7.2]), hv([s * 6, 3, 5.6]), 1.5, 1.3, 'skin', () => ({ s: -.16 })); cone(hv([s * 7.6, 0, -1]), hv([s * 11.6, 2, -2.4]), 1.9, .5, 'skin'); } ell(hv([0, -1.6, 7.9]), [2, 1.5, 1.4], Hd, 'skin', () => ({ s: .08 })); if (!o.back) eye(hv, Hd, 3, .6, 6.8, 1.3); cone(hv([0, 7, -1]), hv([0, 12, -3]), 1.7, 1.5, 'hair'); for (const x of [-1, 0, 1]) cone(hv([0, 12, -3]), hv([x * 3, 14 - Math.abs(x) * 2, -8]), 1.5, .3, 'hair'); };
export const maul = (X) => { const { sp, B } = X; cone(sp(-4), sp(12), 1.1, 1.3, 'wood'); cone(sp(9), sp(18), 3, 4.4, 'stone', q => Math.abs(q[1] - .5) < .1 ? { mat: 'dark' } : null); for (const t of [12, 16]) for (const [a, b] of [[1, 0], [-1, 0], [0, 1]]) cone(sp(t), add(sp(t + .6), add(mul(B[0], a * 7), mul(B[2], b * 7))), 1.5, .2, 'bone'); X.tip = sp(20); };
export const seraphHelm = (kind) => ({ hv, Hd, o }) => { ell(hv([0, 1, -.4]), [8.7, 8.8, 8.6], Hd, 'steel', q => q[2] > 4 && Math.abs(q[0]) < .7 ? { mat: 'gold' } : q[2] > 3 && Math.abs(q[1] + .2 - Math.abs(q[0]) * .3) < 1 && Math.abs(q[0]) > 1 && Math.abs(q[0]) < 6 ? { mat: 'glow', s: .2 } : q[2] > 2 && q[1] < -5 ? { mat: 'gold' } : null); for (const s of S2) for (const [y, z, l] of [[0, 0, 1], [3, -1.4, .8]]) cone(hv([s * 8.4, 2 + y * .5, -1]), hv([s * (9 + 5.4 * l), 7 + y + 5.4 * l, -5 + z]), 2, .3, 'white', () => ({ s: -y * .03 })); cone(hv([0, 8, 5]), hv([0, 14 + kind * 2, 3]), 1.5, .2, 'gold'); };
