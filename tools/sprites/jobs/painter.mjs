// 화공의 모습과 무기: 차수별 모습, 붓, 먹으로 그린 짐승. (도구) => ({ specs, kinds }). tools/sprites/cast.mjs의 JOB_ART 참고
import { R, add, mix, ap, mm, rx, rz, cone, ell, blend } from '../engine.mjs';
import * as H from '../human.mjs';
import * as C from '../costume.mjs';
import { frame, gait, tricks, eye, chain } from '../beasts.mjs';
const PI = Math.PI, S2 = [-1, 1];

/* ----- 붓: 긴 자루, 금속 고리, 물감을 머금은 큰 털. kind: big 큰 붓, hue 세 가지 물감, ink 먹 ----- */
const brush = (kind) => (X, n, dz) => {
  const { sp, B, I, o } = X, k = 1 + n * .035 + (kind === 'ink' ? .08 : 0), g = o.cast || 0, F = (t, v) => add(sp(t), ap(B, v)), tip = 28 + n * .35, wet = kind === 'ink' ? 'ink' : kind === 'hue' ? 'pa' : n > 2 ? 'glow' : 'pc';
  cone(sp(-9), sp(11), .85, 1.15, kind === 'ink' && n > 3 ? 'ink' : 'wood', q => n > 1 && (Math.abs(q[1] - .2) < .03 || Math.abs(q[1] - .72) < .03) ? { mat: 'gold' } : null); ell(sp(-9.4), [1.3, 1.5, 1.3], B, n > 2 ? 'ruby' : 'gold');
  // 자루 끝의 술
  const sw = (o.flut || 0) * .3; if (n >= 2) { const a = sp(-9.8), b = add(a, [sw * .4 - .4, -3.4, 0]); cone(a, b, .5, 1.3, 'ruby'); cone(b, add(b, [sw * .5, -2, 0]), 1.3, .7, 'ruby', () => ({ s: -.1 })); }
  cone(sp(10.4), sp(13.4), 1.5 * k, 2.1 * k, 'gold', q => Math.abs(q[1] - .5) < .12 ? { s: -.3 } : null);
  // 털: 볼록하게 부풀었다가 뾰족해진다. 아래는 흰 털, 위는 물감
  const mid = 18.6, dip = q => ({ mat: wet, s: Math.sin(q[0] * 9) * .06 + (n >= 6 ? .1 : 0) });
  cone(sp(13), sp(mid), 2.2 * k, 3.9 * k, 'white', q => q[1] > .72 + Math.sin(q[0] * 6) * .14 ? dip(q) : { s: Math.sin(q[0] * 7) * .1 - (n ? 0 : .15) });
  cone(sp(mid), sp(mid + 4.4), 3.9 * k, 2.4 * k, wet, dip); cone(sp(mid + 4.4), F(tip, [.8, 0, 0]), 2.4 * k, .25, kind === 'hue' ? 'pb' : wet, dip);
  if (kind === 'hue') { for (const [x, m] of [[-2.3, 'pc'], [2.3, 'pb']]) cone(F(mid - .6, [x * k, 0, .9]), F(mid + 5.4, [x * .5, 0, .9]), 1.7 * k, .4, m); }
  if (kind === 'ink' && n) cone(F(mid - 1, [1.4, 0, 2]), F(mid + 4.5, [.5, 0, 1.4]), .7, .2, n > 2 ? 'glow' : 'white', () => ({ s: -.05 }));
  // 좋은 붓일수록 고리에 깃과 보석이 붙는다
  if (n >= 3) for (const s of S2) cone(F(12.4, [s * 1.6, 0, 0]), F(n >= 6 ? 17.4 : 15.4, [s * (n >= 6 ? 6.8 : 4.8), 0, 0]), 1.1, .2, 'gold');
  if (n >= 4) ell(F(12, [0, 0, 2]), [1.4, 1.5, 1], B, 'ruby');
  if (n >= 5) for (const s of S2) cone(F(11.4, [s * 1.6, 0, 0]), F(9, [s * 4.8, 0, 0]), 1, .2, 'gold');
  if (n >= 6) for (let i = 0; i < 3; i++) { const a = (o.ph || 0) * .5 + i / 3 * PI * 2; ell(F(20 + Math.sin(a * 2), [Math.sin(a) * 7, 0, Math.cos(a) * 5]), [1.3, 1.6, 1.3], I, kind === 'hue' ? ['pa', 'pb', 'pc'][i] : 'glow', () => ({ s: .15 })); }
  X.tip = sp(tip); if (g) X.sparks.push([sp(20), dz.spark, 10 + g * 8, 7 + g * 2, g * 3]); else if (n >= 5) X.sparks.push([sp(19), dz.spark, n - 3, 7, (o.ph || 0) + 1]);
};
const kinds = { '큰 붓': brush('big'), '오색 붓': brush('hue'), '먹붓': brush('ink') };

/* ----- 머리와 몸 장식 ----- */
// 화가 모자: 옆으로 처진 둥근 모자
const beret = (big = 1, badge = 'gold') => ({ hv, Hd }) => { const m = mm(Hd, rz(.2)); ell(hv([0, 4.6, -.8]), [10, 1.6, 10.2], m, 'gold'); ell(hv([-1.8, 7.6, -1.4]), [11.4 * big, 4.6 * big, 11 * big], m, 'cloth2', q => ({ s: q[0] < -4 ? -.1 : .04 })); cone(hv([-1.4, 11.2 * big, -1.4]), hv([-.6, 14.2 * big, -1.6]), .9, .7, 'cloth2'); ell(hv([4.6, 7.2, 7.4]), [1.7, 1.7, 1], Hd, badge, () => ({ s: .2 })); };
// 넓은 챙이 비치는 갓
const gat = (r = 15, o2 = {}) => (X) => { const { hv, Hd, o } = X, m = mm(Hd, rx(-.1)), f = (o.flut || 0) * .4; ell(hv([0, 6, -.6]), [r, 1, r * .96], m, 'ink', q => { const a = Math.hypot(q[0] / r, q[2] / r / .96); return a > .9 ? { mat: o2.trim || 'ink', s: .1 } : a > .62 && Math.abs(Math.sin(a * 40)) > .75 ? { s: .16 } : null; }); cone(hv([0, 6.4, -.8]), hv([0, 14 + (o2.tall || 0), -1.6]), 7.4, 6, 'ink', q => q[1] < .22 ? { mat: o2.band || 'cloth2' } : { s: Math.sin(q[0] * 8) > .7 ? .12 : 0 });
  for (const s of S2) { cone(hv([s * 8.4, 5, 2.4]), hv([s * 7.4, -4, 4]), .55, .55, 'gem', q => Math.sin(q[1] * 24) > .2 ? { mat: 'gem', s: .15 } : { mat: 'ink' }); cone(hv([s * 7.4, -4, 4]), hv([s * 4 + f * .3, -9.4, 6]), .7, .5, 'gem', q => Math.sin(q[1] * 18) > .2 ? { s: .15 } : { mat: 'ink' }); }
  if (o2.plume) { cone(hv([-5, 12, -2]), hv([-9, 18 + f, -6]), .8, 2, 'white'); cone(hv([-9, 18 + f, -6]), hv([-15.5, 17.4 + f * 1.4, -11]), 2, .3, 'white', q => q[1] > .55 ? { mat: 'ink' } : null); } };
// 머리에 꽂은 꽃
const flower = (p, m = 'pb', r = 2.1) => ({ hv, Hd }) => { for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; ell(hv([p[0], p[1] + Math.cos(a) * r, p[2] + Math.sin(a) * r]), [r * .7, r * .8, r * .8], Hd, m, () => ({ s: i % 2 ? .08 : -.02 })); } ell(hv([p[0] + Math.sign(p[0]) * .9, p[1], p[2] + .3]), [1.1, 1, 1], Hd, 'gold'); };
// 옷에 튄 물감
const splash = (mats) => ({ w, hip, at, T, I }) => { [[-2.6, -5, 5.2], [2.8, -3, 4.8], [-.4, -6.4, 5.7], [3.6, -6, 4.4]].forEach((p, i) => ell(add(w(hip), w(p)), [1.5 - i * .15, 1.3, .8], I, mats[i % mats.length], () => ({ s: .1 }))); ell(at([2.4, 5, 3]), [1.2, 1.4, .8], T, mats[0]); };
// 허리의 물감 통과 두루마리
const pots = (mats) => ({ w, hip, I }) => { mats.forEach((m, i) => { const p = [-4.6 - i * .5, -1.6 - i * .3, 2.6 - i * 2.6]; ell(add(w(hip), w(p)), [1.5, 1.8, 1.5], I, 'leather'); ell(add(w(hip), w([p[0], p[1] + 1.6, p[2]])), [1.3, .6, 1.3], I, m, () => ({ s: .2 })); }); };
const scroll = (L = 7) => ({ at }) => { cone(at([-L * .8, 1.6, -4.6]), at([L * .8, 7.6, -4.6]), 1.9, 1.9, 'white', q => q[1] < .12 || q[1] > .88 ? { mat: 'wood' } : Math.abs(q[1] - .5) < .07 ? { mat: 'ruby' } : null); for (const [x, y] of [[-L * .9, 1.2], [L * .9, 8]]) ell(at([x, y, -4.6]), [1.1, 1.1, 1.1], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], 'gold'); };
// 등 뒤로 휘도는 물감이나 먹의 띠
const swirl = (mats, L = 1, y = 7) => ({ at, o }) => { const f = o.flut || 0; mats.forEach((m, i) => { const s = i % 2 ? 1 : -1, k = L * (1 - Math.floor(i / 2) * .22), P = [[s * 2, y, -4], [s * 8 * k, y + 4 * k + f * .3, -7], [s * 13 * k, y + 1 + f * .8, -8], [s * 14.5 * k, y - 5 * k + f, -8.5], [s * 11 * k, y - 8 * k + f, -9]]; for (let j = 0; j < 4; j++) cone(at(P[j]), at(P[j + 1]), [1, 1.9, 2.1, 1.5][j], [1.9, 2.1, 1.5, .3][j], m, () => ({ s: .08 })); }); };
const sash = (m = 'cloth2') => ({ w, hip, o, I }) => { const f = (o.sway || 0) * .5; ell(add(w(hip), w([0, 1.8, 0])), [4.3, 1.6, 3.7], I, m); for (const x of [2.2, 3.6]) cone(add(w(hip), w([x, 1.4, 3.4])), add(w(hip), w([x + .8 + f, -6 - x * .4, 5.6])), .9, 1.2, m, q => q[1] > .88 ? { mat: 'gold' } : null); };

/* ----- 먹으로 그린 짐승(묵객의 소환). 흰 종이 빛 몸에 먹 줄무늬 ----- */
// 먹호랑이
const tiger = (o) => {
  const [Y, at, h] = frame(o, Math.abs(Math.sin(o.ph)) * .5), H = 10, dy = h < 0 ? -1.8 : 0, stripe = q => Math.sin(q[2] * 2.1 + Math.abs(q[0]) * .5) > .55 && q[1] > -2.4 ? { mat: 'ink' } : null;
  for (const [x, z, p] of [[-1, 6.4, 0], [1, 6.4, PI], [-1, -6.4, PI], [1, -6.4, 0]]) { const s = Math.sin(o.ph + p), u = Math.max(0, Math.cos(o.ph + p)), a = at([x * 3.6, H - 2, z]), f = o.a ? [x * 4.6, z > 0 && h > 0 ? 5 * h * (x < 0 ? 1.3 : .4) : 0, z + (z > 0 ? h * 4 : -h * 2)] : [x * 4, u * 2, z + s * 3.8], b = at([f[0], Math.max(1.5, f[1] + 1.3), f[2]]);
    cone(a, b, 3.1, 2, 'fur', q => Math.abs(q[1] - .45) < .09 || Math.abs(q[1] - .72) < .07 ? { mat: 'ink' } : null); ell(at([f[0], Math.max(1.3, f[1] + 1.1), f[2] + 1]), [2.3, 1.5, 2.7], Y, 'ink'); }
  ell(at([0, H, -3.4]), [4.7, 4.7, 7.4], Y, 'fur', stripe); ell(at([0, H + 1, 4]), [5.6, 5.6, 5.6], Y, 'fur', stripe); blend(2, 3);
  const hc = [0, H + 5.6 + dy, 9.6 + h * 1.6], M = mm(Y, rx(h > 0 ? -.05 : .1)), hv = v => add(at(hc), ap(M, v));
  ell(hv([0, 0, 0]), [7, 6.2, 5.8], M, 'fur', q => (q[1] > 2.4 && Math.abs(q[0]) < .8) || (q[1] > 1.4 && Math.abs(Math.abs(q[0]) - 3 - (q[1] - 2) * .3) < .7) || (q[1] < 1 && Math.abs(q[0]) > 5 && Math.sin(q[1] * 2.6) > .3) ? { mat: 'ink' } : null);
  ell(hv([0, -2, 4.6]), [3.4, 2.5, 2.8], M, 'white'); ell(hv([0, -.6, 7]), [1.1, .8, .8], M, 'glow'); if (h > 0) ell(hv([0, -4, 5.6]), [2, 1.5, 1.6], M, 'glow');
  for (const s of S2) { ell(hv([s * 5, 5.6, -1]), [2.3, 2.5, 1.3], M, 'fur', q => q[2] > .3 && Math.hypot(q[0], q[1]) < 1.3 ? { mat: 'ink' } : null); cone(hv([s * 5.8, -1.6, .6]), hv([s * 9.4, -3.6, -2]), 2.4, .2, 'white'); }
  if (!o.back) eye(hv, M, 2.7, .9, 5, 1.35);
  const w = Math.sin(o.ph) * 2; chain([[0, H + 1, -10], [w * .4, H + 1.4, -14], [w, H + 5, -17], [w * 1.3, H + 10, -17]].map(at), 1.7, 1.2, 'fur', q => Math.sin(q[1] * 9) > .2 ? { mat: 'ink' } : null); ell(at([w * 1.3, H + 11.4, -16.6]), [1.8, 2.4, 1.8], Y, 'ink');
  return { Hd: M, hv };
};
// 먹룡: 몸을 물결치며 떠다니는 용
const dragon = (o) => {
  const [Y, at, h] = frame(o, 0), N = 11, f = (t) => [Math.sin(t * 7 + o.ph) * 5.2 * (.4 + t), 17 + Math.sin(t * 6.4 + 1 + o.ph) * 4.4 - t * 4, 9 - t * 31], body = q => q[0] ** 2 + q[2] ** 2 > 0 && Math.sin(q[1] * 6.3) > .72 ? { s: .16 } : null;
  for (let i = 0; i < N; i++) { const a = f(i / N), b = f((i + 1) / N), r = t => 4 * Math.sin((1 - t) * 1.9 + .12) * .9 + .2; cone(at(a), at(b), r(i / N), r((i + 1) / N), 'ink', body); const m = mix(a, b, .5), k = 1 - i / N * .5; cone(at([m[0], m[1] + 2.6 * k, m[2]]), at([m[0], m[1] + 7 * k, m[2] - 2.6]), 1.5 * k, .2, 'glow', () => ({ s: i % 2 ? .05 : -.08 })); }
  for (const t of [.22, .62]) for (const s of S2) { const p = f(t), g = [p[0] + s * 5.4, p[1] - 5.4 + Math.sin(o.ph + s) * .8, p[2] + 2 + h * 2]; cone(at([p[0] + s * 2, p[1] - 1, p[2]]), at(g), 1.5, 1, 'ink'); for (const x of [-1, 0, 1]) cone(at(g), at([g[0] + x * 1.6, g[1] - 1.8, g[2] + 2.2]), .7, .15, 'white'); }
  const c0 = f(0), hc = [c0[0] * .6, c0[1] + 2.6, c0[2] + 3 + h * 2], M = mm(Y, rx(h > 0 ? .12 : 0)), hv = v => add(at(hc), ap(M, v)), j = h > 0 ? 2.8 : .8;
  ell(hv([0, .4, 0]), [5.2, 4.6, 5], M, 'ink'); cone(hv([0, -.2, 3]), hv([0, -.8, 9]), 3.6, 2.4, 'ink'); cone(hv([0, -2.6, 2]), hv([0, -2.6 - j, 7.6]), 2.4, 1.4, 'fur'); for (const s of S2) { cone(hv([s * 1.7, -1.8, 8.4]), hv([s * 1.8, -4.4, 8.8]), .6, .15, 'white'); ell(hv([s * 1.5, .9, 10]), [1, .9, .9], M, 'glow');
    cone(hv([s * 2.4, 4, -1]), hv([s * 4.4, 9, -4]), 1.2, .9, 'horn'); cone(hv([s * 4.4, 9, -4]), hv([s * 4, 13.4, -7.4]), .9, .2, 'horn'); cone(hv([s * 4, 8, -3.4]), hv([s * 7.4, 10.4, -3]), .8, .2, 'horn');
    const wv = Math.sin(o.ph + s) * 1.2; cone(hv([s * 2.4, -.4, 8.6]), hv([s * 6.8, 1.4 + wv, 8]), .55, .45, 'horn'); cone(hv([s * 6.8, 1.4 + wv, 8]), hv([s * 10.4, -1 + wv * 1.6, 5]), .45, .15, 'horn'); for (const [y, z, l] of [[1, -1.4, 6], [-1.8, -1, 5]]) cone(hv([s * 4, y, z]), hv([s * (5 + l * .6), y - 1, z - l]), 2.1, .2, 'white'); }
  if (!o.back) eye(hv, M, 2.8, 1.8, 4, 1.3, 'glow');
  return { Hd: M, hv };
};
// 먹과 불로 그린 봉황: 날개를 치며 떠 있고 긴 꽁지깃을 끈다
const phoenix = (o) => {
  const [Y, at, h] = frame(o, 0), b = Math.sin(o.ph) * 1.2, H = 19 + b, flap = Math.cos(o.ph) * .55 + (h > 0 ? .3 : 0), F = [0, H, 0];
  ell(at(F), [4.4, 4.8, 7], Y, 'fire', q => q[1] < -1.4 ? { mat: 'flame' } : null); cone(at([0, H + 2, 4]), at([0, H + 8, 7.4 + h * 2]), 3.1, 2.3, 'fire');
  const M = mm(Y, rx(h > 0 ? .12 : 0)), hc = at([0, H + 9.6, 8.6 + h * 2.4]), hv = v => add(hc, ap(M, v)); ell(hc, [4, 3.8, 4.2], M, 'fire'); cone(hv([0, -.4, 3.4]), hv([0, -1.8, 8.4]), 1.7, .2, 'horn');
  for (const [x, y, z] of [[0, 9, -3], [2, 7.4, -5], [-2, 7.4, -5]]) { cone(hv([0, 3, -1]), hv([x, y, z]), .8, .5, 'flame'); ell(hv([x, y, z]), [1.3, 1.5, 1.3], M, 'glow'); }
  for (const s of S2) for (let i = 0; i < 7; i++) { const a = flap + .55 - i * .24, l = 20 - i * 1.7, r0 = [s * 3, H + 2 - i * .3, 2 - i], e = [s * (3 + Math.cos(a) * l), H + 2 + Math.sin(a) * l, -1 - i * 2.2], m = mix(r0, e, .6); cone(at(r0), at(m), 1.5, 2.1, i % 2 ? 'fire' : 'flame'); cone(at(m), at(e), 2.1, .3, i < 5 ? 'ink' : 'flame'); }
  for (let i = -2; i < 3; i++) { const w = Math.sin(o.ph + i) * 1.6, P = [[i * .8, H - 1, -6], [i * 2.4 + w * .4, H - 3, -12], [i * 4 + w, H - 6 + Math.abs(i), -19 + Math.abs(i) * 1.6]].map(at); cone(P[0], P[1], 1.2, 1.5, 'fire'); cone(P[1], P[2], 1.5, 1.1, i % 2 ? 'ink' : 'flame'); ell(P[2], [2.1, 2.5, 2.1], Y, 'glow'); ell(P[2], [1.1, 1.4, 2.5], Y, 'ink'); }
  for (const s of S2) cone(at([s * 1.8, H - 4, 1]), at([s * 2.2, H - 8.4, -1 + h * 3]), .8, .5, 'horn');
  if (!o.back) eye(hv, M, 2, .6, 3, 1.1);
  return { Hd: M, hv };
};
// 먹 거북과 등을 감은 뱀
const turtle = (o) => {
  const [Y, at, h] = frame(o, 0), b = Math.abs(Math.sin(o.ph)) * .7, H = 12 + b;
  for (const s of S2) for (const [z, p] of [[7, 0], [-7, PI]]) { const l = Math.sin(o.ph + p + (s > 0 ? PI : 0)) * 2.2; cone(at([s * 8.4, H - 2, z]), at([s * 11.6, 2, z + l + h * 2]), 3.5, 3.1, 'hide'); ell(at([s * 11.8, 1.6, z + l + 1.4]), [3.5, 1.9, 4], Y, 'hide'); for (const x of [-1.6, 0, 1.6]) cone(at([s * 11.8 + x, 1.3, z + l + 4]), at([s * 11.8 + x, .6, z + l + 6]), .8, .15, 'fur'); }
  ell(at([0, H - 1, 0]), [13, 4, 14.4], Y, 'fur', q => Math.sin(q[2] * 1.2) > .6 ? { mat: 'hide' } : null);
  ell(at([0, H + 2, 0]), [14, 11, 15.4], Y, 'ink', q => { const x = q[0] / 6.4, y = q[2] / 6.8, u = x + Math.round(y) * .5, a = Math.abs(u - Math.round(u)), c = Math.abs(y - Math.round(y)); return q[1] < .4 ? { mat: 'glow' } : a > .41 || c > .41 ? { mat: 'glow' } : a < .2 && c < .2 ? { mat: 'hide' } : null; });
  for (let i = -1; i < 2; i++) cone(at([0, H + 11 - Math.abs(i) * 1.6, i * 7]), at([0, H + 16.6 - Math.abs(i) * 2, i * 7 - 2.4]), 2.4, .2, 'glow'); cone(at([0, H - 1, -13]), at([Math.sin(o.ph) * 2, H - 4, -19]), 2, .3, 'hide');
  const P = u => { const a = 3.6 - u * 6.6, r = 15 - u * 5.4; return at([Math.sin(a) * r, H + 3 + u * 9 + Math.max(0, u - .8) * 44, Math.cos(a) * r * 1.02 - Math.max(0, u - .8) * 8]); }; for (let i = 0; i < 26; i++) cone(P(i / 26), P((i + 1) / 26), .5 + Math.min(1, i / 7) * 1.6, .5 + Math.min(1, (i + 1) / 7) * 1.6, 'ink', q => Math.sin(i * 2) > .3 ? { mat: 'glow' } : null); const sn = add(P(1), [0, 1.4, 2.4]); ell(sn, [2.8, 2.3, 3.5], Y, 'ink'); for (const s of S2) ell(add(sn, [s * 1.5, .9, 2.2]), [.8, .8, .8], Y, 'eye', () => ({ s: .3 })); cone(add(sn, [0, -.5, 3]), add(sn, [0, -1.8, 6.4]), .5, .2, 'horn');
  const M = mm(Y, rx(h > 0 ? .1 : 0)), hc = at([0, H + 2.4, 18 + h * 3]), hv = v => add(hc, ap(M, v)); cone(at([0, H, 11]), hc, 4, 4, 'hide'); ell(hc, [5, 4.6, 5.6], M, 'hide'); cone(hv([0, -.6, 3]), hv([0, -1, 7.6]), 3.4, 2, 'hide'); for (const s of S2) { cone(hv([s * 2.4, 3.4, -1]), hv([s * 4.4, 7.6, -4.4]), 1.1, .2, 'horn'); cone(hv([s * 1.4, -2, 7]), hv([s * 4, -5, 6]), .6, .15, 'fur'); }
  if (!o.back) eye(hv, M, 2.7, 1.2, 4.2, 1.2);
  return { Hd: M, hv };
};
// 먹 기린: 비늘 덮인 몸, 금빛 갈기, 한 쌍의 뿔, 발밑의 구름
const kirin = (o) => {
  const [Y, at, h] = frame(o, 0), b = Math.abs(Math.sin(o.ph)) * 1.4, H = 21 + b, sc = q => Math.sin(q[2] * 1.5 + (Math.round(q[1] * .7) % 2) * 1.5) * Math.sin(q[1] * 2.1) > .5 ? { mat: 'glow' } : q[1] < -4 ? { mat: 'fur' } : null;
  for (const s of S2) for (const [z, p] of [[9, 0], [-9, PI]]) { const l = Math.sin(o.ph + p + (s > 0 ? 1.1 : 0)) * 5, k = at([s * 5.4, H - 11, z + l * .5 + (z > 0 ? 2 + h * 4 : -1)]), e = at([s * 5.4, 4.4, z + l + h * 3]); cone(at([s * 4.8, H - 2, z]), k, 4, 2.5, 'ink', q => q[1] > .6 ? { mat: 'glow' } : null); cone(k, e, 2.3, 1.7, 'ink'); ell(add(e, [0, -1.4, 0]), [2.5, 2, 2.9], Y, 'horn'); cone(k, add(k, ap(Y, [s * 1.4, 2, -5])), 1.7, .2, 'flame'); for (const [x, c, r] of [[-2.6, -1.6, 2.5], [2.4, .8, 2.8], [0, 3, 2]]) ell(add(e, ap(Y, [x, -3, c])), [r, r * .7, r], Y, 'fur', () => ({ s: .1 })); }
  ell(at([0, H, 1]), [7.4, 7.2, 14.6], Y, 'ink', sc); ell(at([0, H + 1, 9.6]), [7, 7.6, 6.6], Y, 'ink', sc); ell(at([0, H - 1, 12]), [5, 6, 5.4], Y, 'fur');
  for (let i = 0; i < 6; i++) cone(at([0, H + 5.6, 7 - i * 3.6]), at([Math.sin(o.ph + i) * .8, H + 10.6, 3.6 - i * 3.9]), 2.3, .3, i % 2 ? 'fire' : 'flame');
  for (let i = -2; i < 3; i++) { const w = Math.sin(o.ph + i) * 1.4, P = [[i * .6, H + 2, -12], [i * 2.2 + w * .5, H + 7, -18], [i * 3.4 + w, H + 14 - Math.abs(i) * 2.4, -21]].map(at); cone(P[0], P[1], 2, 2.3, i % 2 ? 'fire' : 'flame'); cone(P[1], P[2], 2.3, .3, i % 2 ? 'flame' : 'glow'); }
  const M = mm(Y, rx(h > 0 ? .25 : .05)), hc = at([0, H + 15, 17 + h * 4]), hv = v => add(hc, ap(M, v)); cone(at([0, H + 3, 11]), hc, 6, 4.2, 'ink', q => Math.sin(q[1] * 22) > .4 ? { mat: 'glow' } : null);
  ell(hc, [5.2, 5, 6], M, 'ink'); cone(hv([0, -.8, 4]), hv([0, -1.8, 10]), 3.7, 2.7, 'ink', q => q[1] > .8 ? { mat: 'fur' } : null);
  for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 3.4; cone(hv([Math.sin(a) * 4, 2 + Math.cos(a) * 3, -2]), hv([Math.sin(a) * 8.6, 2.4 + Math.cos(a) * 6.6, -7.6]), 2.4, .3, i % 2 ? 'fire' : 'flame'); cone(at([0, H + 14 - i * 1.8, 11.6 - i * .5]), at([Math.sin(o.ph + i) * 1.4, H + 15 - i * 2, 5.6 - i * .6]), 2.5, .4, i % 2 ? 'flame' : 'fire'); }
  for (const s of S2) { const P = [[s * 2.4, 4, 0], [s * 4.6, 9, -1.6], [s * 4.2, 14.4, -3.4]].map(hv); cone(P[0], P[1], 1.4, 1, 'horn'); cone(P[1], P[2], 1, .2, 'horn', () => ({ s: .2 })); cone(P[1], hv([s * 8, 11.6, -1.6]), .9, .2, 'horn'); cone(hv([s * 4.4, 2.4, -1]), hv([s * 8.6, 3.4, -3]), 1.5, .3, 'ink'); cone(hv([s * 2, -2, 9.6]), hv([s * 6, -5.6, 8]), .7, .2, 'flame'); }
  if (!o.back) eye(hv, M, 2.9, 1, 4.6, 1.3);
  return { Hd: M, hv };
};
const pet = (key, model, [w, h, ax, ay], k, top, ramp) => ({ key: 'pet:' + key, w, h, ax, ay, k, model, rows: gait(), moves: tricks(), pad: 12, ramp: { fur: R('#e8e6e0'), ink: R('#33364a'), horn: R('#d8c08a'), glow: R('#e0503a'), eye: R('#ffd040'), ...ramp }, info: { top } });
const PETS = { 'inktiger': pet('inktiger', tiger, [84, 72, 42, 52], 1.25, 26, {}), 'inkdragon': pet('inkdragon', dragon, [108, 96, 54, 70], 1.35, 34, { glow: R('#5ad8d0') }), 'inkphoenix': pet('inkphoenix', phoenix, [112, 104, 56, 76], 1.35, 42, { fire: R('#e8482a'), flame: R('#ffb03a'), glow: R('#ffe880'), horn: R('#f0c860') }), 'inkturtle': pet('inkturtle', turtle, [100, 92, 50, 66], 1.3, 36, { hide: R('#3c6a5e'), glow: R('#7ad8b0') }), 'inkkirin': pet('inkkirin', kirin, [112, 112, 56, 86], 1.35, 48, { ink: R('#3a4666'), glow: R('#e8c25a'), fire: R('#ff8a3a'), flame: R('#ffd05a'), horn: R('#f8dc88') }) };

/* ----- 차수별 모습 ----- */
const PINK = ['#5c1c3c', '#d8508a', '#ffb8d0'], TEAL = ['#123c44', '#2aa0a8', '#a0f0e8'], INK = ['#14141c', '#3c4456', '#b8c8e0'];
const P3 = { pa: R('#ff5a7a'), pb: R('#ffc83a'), pc: R('#3ab8e8'), ink: R('#2c2e3c') }, MOVE = ['staff', 'slash', 0];
const robe = (c) => ({ body: 'robe', front: 'cloth2', scarf: 'cloth2', ...c });
export default ({ hero, all }) => ({ kinds, specs: () => ({
  ...PETS,
  'painter': hero('painter', '큰 붓', robe({ hair: H.bob, head: beret(), gear: all(pots(['pa', 'pc']), splash(['pa', 'pc', 'pb'])) }), MOVE, { ...P3, cloth: R('#e6dcc4'), cloth2: R('#3a8f96'), hair: R('#8a4a34') }, TEAL, { soft: 1 }),
  'painter-t1': hero('painter:t1', '큰 붓', robe({ cape: 'cloth2', capeLen: 11, hair: H.bob, head: beret(1.08, 'gem'), gear: all(pots(['pa', 'pc', 'pb']), splash(['pa', 'pb', 'pc']), scroll(6.4), C.chestGem) }), MOVE, { ...P3, cloth: R('#f0e6d0'), cloth2: R('#d0584a'), hair: R('#8a4a34'), gem: R('#ffd05a') }, TEAL, { soft: 1 }),
  // 채색사: 꽃과 오색 물감
  'painter-0': hero('painter:0', '오색 붓', robe({ cape: 'pa', capeLen: 13, capeTrim: 'pb', hair: H.long, head: all(beret(1.1, 'pb'), flower([8.8, 3.4, 3.4], 'pa', 2.2)), gear: all(pots(['pa', 'pb', 'pc']), splash(['pa', 'pb', 'pc']), sash('pc')) }), MOVE, { ...P3, cloth: R('#fbeede'), cloth2: R('#e8588a'), hair: R('#f0a858') }, PINK, { soft: 1 }),
  'painter-0-1': hero('painter:0:1', '오색 붓', robe({ skirt: { r: 7.8 }, scarf: 'pb', cape: 'pc', capeLen: 16, capeTrim: 'pb', hair: H.long, head: all(C.circlet(2), flower([8.8, 4.4, 3], 'pa', 2.7), flower([-8.8, 4.4, 3], 'pc', 2.4), flower([5.6, 8.6, 5], 'white', 1.9)), gear: all(splash(['pa', 'pb', 'pc']), sash('pa'), C.chestGem, C.mantle('white', .9), swirl(['pa', 'pb'], .95)) }), MOVE, { ...P3, cloth: R('#fff2ea'), cloth2: R('#e04a92'), hair: R('#ffb878'), gem: R('#5ad8f0') }, PINK, { soft: 1 }),
  'painter-0-2': hero('painter:0:2', '오색 붓', robe({ skirt: { r: 8.3 }, scarf: 'gold', cape: 'pa', capeLen: 19, capeTrim: 'pb', hair: H.long, head: all(C.circlet(3), C.sunCrown(11, 14, 5), flower([9, 4.4, 3], 'pa', 3), flower([-9, 4.4, 3], 'pc', 3), flower([0, 9.6, 6], 'pb', 2.4)), gear: all(splash(['pa', 'pb', 'pc']), sash('pc'), C.chestGem, C.mantle('white', 1), C.shoulderSpikes('gold', .9, 2), swirl(['pa', 'pc', 'pb', 'pd'], 1.15), C.orbit(['pa', 'pb', 'pc'], 16, 6)) }), MOVE, { ...P3, pd: R('#8ae05a'), cloth: R('#ffffff'), cloth2: R('#c83aa8'), hair: R('#ffd0a8'), gem: R('#7af0ff') }, PINK, { soft: 1 }),
  'painter-0-3': hero('painter:0:3', '오색 붓', robe({ skirt: { r: 8.5 }, front: 'pc', scarf: 'pb', cape: 'pd', capeLen: 15, capeTrim: 'pa', hair: H.long, head: all(C.circlet(4), flower([9, 5, 3], 'pb', 3.2), flower([-9, 5, 3], 'pa', 3.2), flower([4.6, 10, 5.4], 'pc', 2.7), flower([-4.6, 10, 5.4], 'pd', 2.7)), gear: all(C.butterfly('pa', 'pb', 'pc', 1.12), splash(['pa', 'pb', 'pc']), sash('pb'), C.chestGem, C.mantle('white', 1.05), C.tabard('pd', 'pb'), C.orbit(['pa', 'pb', 'pc', 'pd'], 17, 5)) }), MOVE, { ...P3, pd: R('#8a6af0'), cloth: R('#fff8ff'), cloth2: R('#7a4ad0'), hair: R('#ffb8e0'), gem: R('#ffe06a') }, PINK, { soft: 1 }),
  'painter-0-4': hero('painter:0:4', '오색 붓', robe({ skirt: { r: 8.6 }, front: 'pb', scarf: 'pa', cape: 'pc', capeLen: 17, capeTrim: 'pb', hair: H.long, head: C.sunflowers, gear: all(C.rainbow(['pa', 'pe', 'pb', 'pf', 'pc', 'pd'], 21), splash(['pa', 'pb', 'pc']), sash('pa'), C.chestGem, C.mantle('white', 1.1), C.tabard('pc', 'pb'), C.tails('pd', 1.3)) }), MOVE, { ...P3, pd: R('#9a6af0'), pe: R('#ff943a'), pf: R('#5ad06a'), leaf: R('#4a9a3a'), seed: R('#6a3c18'), cloth: R('#ffffff'), cloth2: R('#3aa0e8'), hair: R('#ffc890'), gem: R('#ff8ac8') }, PINK, { soft: 1 }),
  'painter-0-5': hero('painter:0:5', '오색 붓', robe({ skirt: { r: 8.8 }, front: 'pb', scarf: 'pc', cape: 'pa', capeLen: 17, capeTrim: 'gold', hair: H.long, head: C.toyCrown('page', 'pa', 'pb'), gear: all(C.openBook(['pa', 'pe', 'pb', 'pf', 'pc', 'pd'], 1.14), splash(['pd', 'pf', 'pa']), sash('pd'), C.chestGem, C.mantle('white', 1.1), C.tabard('pc', 'gold'), C.tails('pf', 1.3), C.orbit(['pa', 'pb', 'pf', 'pc', 'pd'], 18, 3, 1)) }), MOVE, { ...P3, pd: R('#a070f4'), pe: R('#ff9a3a'), pf: R('#5ad880'), page: R('#fff8e8'), cover: R('#8a3a5a'), ink: R('#5a4a5c'), cloth: R('#fff4fa'), cloth2: R('#ff8ab8'), hair: R('#b890ff'), gold: R('#ffd05a'), gem: R('#5ad0ff') }, PINK, { soft: 1 }),
  // 묵객: 갓과 먹
  'painter-1': hero('painter:1', '먹붓', robe({ front: 'ink', scarf: 'ink', cape: 'ink', capeLen: 13, capeTrim: 'white', hair: H.bob, head: gat(14.6), gear: all(sash('cloth2'), scroll(6.6)) }), MOVE, { ...P3, cloth: R('#dfe2e6'), cloth2: R('#4a5a78'), hair: R('#3a3440'), gem: R('#c83a3a') }, INK),
  'painter-1-1': hero('painter:1:1', '먹붓', robe({ skirt: { r: 7.8 }, front: 'white', scarf: 'white', cape: 'cloth', capeLen: 17, capeTrim: 'white', hair: H.long, head: gat(16, { trim: 'gold', band: 'gem', plume: 1 }), gear: all(sash('gem'), C.chestGem, C.mantle('white', .95), swirl(['ink', 'ink'], .95)) }), MOVE, { ...P3, cloth: R('#3a4258'), cloth2: R('#8a98b8'), hair: R('#e4e6ee'), gem: R('#e0483a') }, INK),
  'painter-1-2': hero('painter:1:2', '먹붓', robe({ skirt: { r: 8.3 }, front: 'gem', scarf: 'gold', cape: 'ink', capeLen: 19, capeTrim: 'gold', hair: H.long, head: all(gat(17, { trim: 'gold', band: 'gold', plume: 1, tall: 1.4 })), gear: all(sash('gem'), C.chestGem, C.mantle('white', 1.05), C.shoulderSpikes('gold', 1.05, 2), swirl(['ink', 'ink', 'gem', 'ink'], 1.15), C.orbit(['ink', 'gem', 'ink'], 16, 6, 1)) }), MOVE, { ...P3, cloth: R('#23263a'), cloth2: R('#c8d0e8'), hair: R('#f6f8ff'), gem: R('#ff4a3a') }, INK),
  'painter-1-3': hero('painter:1:3', '먹붓', robe({ skirt: { r: 8.5 }, front: 'gem', scarf: 'white', cape: 'cloth2', capeLen: 20, capeTrim: 'gold', hair: H.long, head: gat(17.4, { trim: 'gem', band: 'gem', plume: 1, tall: 1.5 }), gear: all(C.phoenixFan('ink', 'gem', 7, 1.55), sash('gem'), C.chestGem, C.mantle('ink', 1.1), C.shoulderSpikes('gem', 1.2, 2), C.tabard('cloth2', 'gold'), swirl(['ink', 'gem', 'ink', 'gem'], 1.2)) }), MOVE, { ...P3, cloth: R('#f4f2ee'), cloth2: R('#a82030'), hair: R('#ffffff'), gem: R('#ff6a3a') }, INK),
  'painter-1-4': hero('painter:1:4', '먹붓', robe({ skirt: { r: 8.6 }, front: 'shell', scarf: 'gold', cape: 'ink', capeLen: 20, capeTrim: 'gem', hair: H.long, head: gat(18, { trim: 'gold', band: 'gem', plume: 1, tall: 1.5 }), gear: all(C.turtleBack('shell', 1), sash('gold'), C.chestGem, C.mantle('white', 1.05), C.shoulderSpikes('gold', 1.2, 2), C.tabard('shell', 'gold'), C.clouds('glow', 12, -8, 8)) }), MOVE, { ...P3, cloth: R('#16201f'), cloth2: R('#2c5a54'), shell: R('#3c8272'), glow: R('#9adcc8'), hair: R('#eefaf4'), gold: R('#e8c860'), gem: R('#6affc0') }, INK),
  'painter-1-5': hero('painter:1:5', '먹붓', robe({ skirt: { r: 8.8 }, front: 'gold', scarf: 'white', cape: 'ink', capeLen: 20, capeTrim: 'gold', hair: H.long, head: C.kirinMane('gold', ['gold', 'fire']), gear: all(C.plumBack('ink', ['bloom', 'white']), sash('bloom'), C.chestGem, C.mantle('white', 1.1), C.shoulderSpikes('gold', 1.2, 2), C.tabard('ink', 'gold'), C.clouds('glow', 12, -8, 8)) }), MOVE, { ...P3, cloth: R('#fbf8f0'), cloth2: R('#2a2c38'), ink: R('#2c2a34'), glow: R('#d8dce8'), hair: R('#3a3c4c'), gold: R('#f0c04a'), fire: R('#ff8a3a'), bloom: R('#f0486a'), gem: R('#7ae0ff') }, INK),
}) });
