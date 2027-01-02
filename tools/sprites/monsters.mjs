// 슬라임, 박쥐와 몬스터 머리·무기
import { add, sub, mul, mix, norm, ap, mm, ry, rx, rz, basis, cone, ell, box, tri, blend, last } from './engine.mjs';
import { rnd, cloud, pelt, wear, along, hide, limb, rope, curve, eyes, embers, tuft, claw, horn, teeth, diadem, prism, wing } from './hide.mjs';
import { FRONT, BACK } from './human.mjs';
const PI = Math.PI;
const S2 = [-1, 1];

/* ----- 슬라임: s=세로 비율, y=떠 있는 높이, z=앞으로 쏠림 ----- */
export const slime = (kind) => (o) => {
  const Y = ry(o.yaw * .8), R = 9.4, w = 1 / Math.sqrt(o.s), rw = R * w, rh = R * .92 * o.s, c = [0, o.y + rh * .62, 0], at = v => add(c, ap(Y, [v[0] * w, v[1] * o.s, v[2] * w + (o.z || 0) * (v[1] + 5) / 12]));
  // 속이 비치는 몸: 아래가 어둡고 가장자리가 밝으며 거품이 떠 있다
  const BUB = [[-5, -2, 1.5], [4.6, 3.8, 1.1], [6, -3.4, 1.3], [-2.4, 5.2, .9], [1.4, -5, 1.1], [-6.4, 2.2, .8], [2.6, 6, .7]];
  ell(at([0, 0, 0]), [rw, rh, rw * .95], Y, 'jelly', q => { const x = q[0] / w, y = q[1] / o.s, f = q[2] > 0 ? 1 : -1; if (Math.hypot(x + 4.2, (y - 4.6) * 1.5) < 1.5 && f > 0) return { mat: 'white', s: .4 }; if (Math.hypot(x + 2.2, y - 6.6) < .6 && f > 0) return { mat: 'white', s: .3 }; for (const [a, b, r] of BUB) { const d = Math.hypot(x - a * f, y - b); if (d < r) return d > r * .7 ? { s: .2 } : Math.hypot(x - a * f + r * .3, y - b - r * .3) < r * .3 ? { s: .34 } : { s: -.06 }; } const e = Math.hypot(x / 9.4, y / 8.6); return { s: -.1 - Math.max(0, -y) * .012 + (e > .84 ? .12 : 0) + (cloud(x * .3 + 5, y * .3 + 5, 2) - .5) * .12 }; });
  ell(at([0, -2.8, 0]), [rw * 1.1, rh * .62, rw * 1.05], Y, 'jelly'); ell(at([0, 4.6, 0]), [rw * .55, rh * .55, rw * .55], Y, 'jelly'); blend(3, 2.6);
  for (let i = 0; i < 11; i++) { const a = i / 11 * PI * 2 + .2, k = 9 + rnd(i) * .9; ell(at([Math.sin(a) * k, -6.1, Math.cos(a) * k * .96]), [1.7 + rnd(i, 1) * .8, 1.3, 1.7], Y, 'jelly', q => ({ s: q[1] > .5 ? .16 : -.06 })); }   // 바닥으로 흘러내린 자락
  if (!o.back) for (const s of S2) {
    ell(at([s * 3.5, .7, 8.8]), [1.75, 2.45 * Math.min(1.1, o.s), 1.1], Y, 'dark', q => Math.hypot(q[0] + .5, q[1] - .9) < .62 || Math.hypot(q[0] - .6, q[1] + 1) < .34 ? { mat: 'white', s: .5 } : { s: q[1] < -1 ? -.2 : -.6 });
    if (kind !== 'king') ell(at([s * 6, -1.5, 8]), [1.1, .6, .6], Y, 'ruby', () => ({ s: .12 })); else limb(at([s * 1.4, 3.2, 9.3]), at([s * 5.8, 5.6, 7.9]), .6, .75, 'dark', () => ({ s: -.45 }));
  }
  if (!o.back) { if (o.bite) { ell(at([0, -2.4, 9.8]), [2.5, 1.9, .9], Y, 'dark', () => ({ s: -.5 })); ell(at([0, -3.2, 10.2]), [1.5, .9, .7], Y, 'ruby', () => ({ s: .05 })); for (const s of S2) cone(at([s * 1.1, -1, 10.5]), at([s * 1.1, -2.2, 10.7]), .45, .1, 'white', () => ({ s: .3 })); } else for (const s of S2) cone(at([0, -2, 10.3]), at([s * 1.3, -1.4, 10.2]), .36, .32, 'dark', () => ({ s: -.5 })); }
  const leaf = (p, d, l, r, t = 0) => { const Z = norm(d), X = norm([Z[2], 0, -Z[0]]), e = add(p, mul(Z, l)); ell(mix(p, e, .55), [r, .5, l * .55], [X, [0, 1, 0], Z].map((v, i) => i === 1 ? norm([Z[1] * -Z[0], 1, Z[1] * -Z[2]]) : v), 'leaf', q => ({ s: t + (Math.abs(q[0]) < .2 ? .2 : (Math.abs(q[0]) - q[2] + 20) % 1.3 < .28 ? -.16 : .02) })); };
  if (kind === 'sprout') { const a = at([0, 9, 0]), b = add(a, [0, 3.6, 0]); rope(curve([a, add(mix(a, b, .5), [.5, 0, 0]), b], 3), [.75, .55], 'leaf', () => ({ s: -.05 })); leaf(b, ap(Y, [1, .35, .2]), 5.6, 1.9); leaf(b, ap(Y, [-1, .5, .1]), 5, 1.7, .05); leaf(b, ap(Y, [.1, .9, -.6]), 3.6, 1.2, -.05); ell(b, [1, 1, 1], Y, 'gold'); }
  if (kind === 'king') {
    const m = mm(Y, rz(.1)); diadem(v => add(at([0, 8.4, 0]), ap(m, v)), 4.4, 0, 7, 'gold', 5, 'ruby');
    for (const [x, y, z, r] of [[-7.6, 4.6, 3.8, 2.8], [7.4, 4, -5, 3.2], [-4.6, 6.2, -7, 2.8]]) ell(at([x, y, z]), [r, .7, r], basis(norm([x, y * 1.3, z]), [0, 0, 1]).map(v => ap(Y, v)), 'leaf', q => ({ s: Math.abs(q[0]) < .25 ? .2 : (Math.abs(q[0]) - q[2] + 20) % 1.4 < .3 ? -.18 : 0 }));
    for (const [x, y, z, k] of [[7.6, 2, 4.4, 1], [8.8, -.4, 1.6, .7], [-8, .6, 5, .6]]) { const a = at([x, y, z]), b = add(a, ap(Y, [Math.sign(x) * 1.4 * k, 2.6 * k, .6])); limb(a, b, .8 * k, .65 * k, 'white', q => ({ s: Math.sin(Math.atan2(q[0], q[2]) * 6) * .1 })); ell(add(b, [0, -.4 * k, 0]), [1.8 * k, .5 * k, 1.8 * k], Y, 'white', () => ({ s: -.25 })); ell(b, [2.2 * k, 1.5 * k, 2.2 * k], Y, 'cap', q => Math.hypot(q[0] - .5 * k, q[2] - .9 * k) < .55 * k || Math.hypot(q[0] + 1.1 * k, q[2] - 1 * k) < .35 * k || Math.hypot(q[0] - 1.5 * k, q[2] - .2) < .35 * k ? { mat: 'white' } : q[1] < -.3 ? { s: -.12 } : null); }
    for (const [x, y, l] of [[-3, -8.4, .5], [5, -8, 1.1]]) for (let i = 0; i < 3; i++) ell(at([x + i * 1.2, y + 2, 9.4 - i]), [.5, 1 * l + .3, .5], Y, 'jelly', () => ({ s: .2 }));
  }
  return { Hd: Y, hv: at };
};
export const hop = () => { const W = [[1, 0], [.8, 0], [1.14, 2.4], [1.06, 1.2]], A = [[.74, 0, -1], [1.2, 3.4, 3], [.86, .6, 3.6], [.94, 0, 1]]; return [false, true].flatMap(back => { const yaw = back ? BACK : FRONT; return [W.map(([s, y]) => ({ s, y, yaw, back })), A.map(([s, y, z], i) => ({ s, y, z, bite: i === 1 || i === 2, yaw, back }))]; }); };

/* ----- 박쥐: f=날개 각도(+위) ----- */
export const bat = (kind) => (o) => {
  const Y = mm(ry(o.back ? PI - .5 : .52), rx(o.p || 0)), c = [0, 11 + o.y, 0], at = v => add(c, ap(Y, v)), em = kind === 'ember', S = em ? 1.12 : 1, F = em ? .55 : kind ? .68 : 1, fu = pelt(.3);
  hide(at([0, 0, 0]), [5.8, 5.6, 5.4], Y, 'fur', fu, 15 / F, 2 * F, .4, along.down, q => em && q[2] > 1 && q[1] < 0 && Math.abs(q[0]) < 3 ? { mat: 'wing' } : null, q => q[2] > 3.8 && q[1] > -1.5); hide(at([0, -3.4, .4]), [3.8, 3.8, 3.6], Y, 'fur', fu, 12 / F, 1.8 * F, .34, along.down, () => ({ s: .07 }));
  for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 3.4; tuft(at([Math.sin(a) * 3.9, -1.9 - Math.cos(a) * .5, Math.cos(a) * 4.2]), ap(Y, norm([Math.sin(a) * .5, -1, .35])), 2.5, .85, 'fur', i % 2 ? .12 : .02, [0, 0, 0]); } for (const x of [-1, 0, 1]) tuft(at([x, 4.8, 1.6]), ap(Y, norm([x * .4, 1, .1])), 2.3, .7, 'fur', .05);
  for (const s of S2) {
    limb(at([s * 3.2, 3.4, .4]), at([s * 5.8, 9.9, -.2]), 2.3, .2, 'fur', q => ({ s: q[1] > .8 ? -.1 : 0 }), fu, 8 / F, 1.7 * F, .2); ell(at([s * 4.4, 6, 1.4]), [1.05, 2.5, .9], mm(Y, rz(-s * .36)), 'ruby', q => ({ s: Math.abs(q[1] % 1.2) < .22 ? -.3 : -.12 }));
    if (kind) horn([[s * 2, 4.6, 1.4], [s * 3.2, 8, 2], [s * 1.9, 12.2, 3.5]].map(at), 1.15, 'bone', 7);
    const g = o.f, o0 = [s * 4.4, 1.2, -1], d = (l, a, z) => at(add(o0, [s * Math.cos(a) * l * S, Math.sin(a) * l * S, z])); wing(at(o0), d(9, g + .45, -1), [d(21, g + .12, -2.4), d(18, g - .34, -2.8), d(12.4, g - .82, -2.6)], at([s * 3.4, -3.4, -1.6]), ap(Y, norm([s * .2, 1, .2])), 'fur', 'wing', 'bone', .95);
    for (const k of [-1, 0, 1]) { const f = at([s * 1.9 + k * .6, -7.2, 1.3]); cone(at([s * 1.8, -5.8, .9]), f, .6, .42, 'bone', () => ({ s: -.06 })); claw(f, at([s * 1.9 + k * .8, -8.6, 2.3]), .34, 'dark'); }
  }
  if (!o.back) { if (em) embers(at, Y, 2.4, .9, 5, 1.45); else eyes(at, Y, 2.4, .9, 4.5, 1.65, { slit: .3, lid: .26, tilt: .5 }); ell(at([0, -.5, 5.3]), [1.1, .8, .8], Y, 'fur', () => ({ s: .1 })); for (const s of S2) { ell(at([s * .45, -.5, 6]), [.28, .25, .3], Y, 'dark', () => ({ s: -.5 })); cone(at([s * 1, -1.9, 5.1]), at([s * 1, -4, 5.5]), .5, .08, 'white', () => ({ s: .4 })); } ell(at([0, -1.9, 5]), [2, .5 + (o.p > 0 ? .7 : 0), .6], Y, 'dark', () => ({ s: -.5 })); }
  const sparks = [];
  if (em) { // 불꽃 갈기와 꼬리
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i % 3; tuft(at([Math.sin(a) * 2.4, 4.6 - r, -1.6 - r * 1]), ap(Y, norm([Math.sin(a) * .5, 1, -.55])), 6 - r * .6 + Math.sin(o.f * 4 + i), 1.45, 'glow', i % 2 ? .02 : -.12, [Math.sin(a + o.f * 3) * .3, .1, -.2]); }
    const q = curve([[0, -3, -4], [0, -5, -8], [-1, -4.6 + o.f * 2, -12], [-1.6, -2 + o.f * 2, -15]], 3).map(at); rope(q, [1.7, .8], 'fur', null, fu, 8, 1, .2); for (const [x, y] of [[0, 0], [.5, .4], [-.5, .4], [0, .8]]) tuft(q.at(-1), ap(Y, norm([x, .7 + y * .4, -.7])), 4.6, 1.3, 'glow', -y * .15, [x * .3, .2, 0]);
    sparks.push([at([0, 2, -2]), ['#ffd070', '#ff9030', '#e0401a'], 14, 21, o.f * 5 + 9]);
  }
  return { Hd: Y, hv: at, sparks };
};
export const flap = () => [false, true].flatMap(back => { const yaw = back ? BACK : FRONT; return [[[.75, -.4], [.2, .6], [-.5, 1.2], [.1, 0]].map(([f, y]) => ({ f, y, yaw, back })), [[1, 1.5, -.3], [.5, 0, .25], [-.6, -2, .45], [0, -.5, .1]].map(([f, y, p]) => ({ f, y, p, yaw, back }))]; });

/* ----- 인간형 몬스터의 머리 ----- */
const rough = (amp = .2, k = .9) => q => ({ s: (cloud(q[0] * k + 9, q[1] * k + 9, q[2] * k + 9) - .5) * amp });
const ear = (hv, s, pts, r) => { const P = curve(pts, 3).map(hv); rope(P, t => r * (1 - t) ** .7 + .2, 'skin', q => ({ s: Math.sin(q[1] * 5) * .03 })); const Q = curve(pts.map(([x, y, z], i) => [x, y - .1, z + r * (.72 - i * .2)]), 3).map(hv); rope(Q.slice(0, -2), t => r * .5 * (1 - t) + .15, 'ruby', (q, t) => ({ s: -.2 - Math.abs(Math.sin(t * 9)) * .1 })); };
export const goblinHead = ({ hv, Hd, o }) => { const j = o.shout ? 1 : 0;
  ell(hv([0, 2, -1]), [8.8, 7.4, 8], Hd, 'skin', q => ({ s: rough(.22)(q).s + (q[2] > 2 && q[1] > 2 && Math.abs((q[1] * 1.1 + Math.abs(q[0]) * .15 + 20) % 1.6 - .8) < .15 ? -.16 : 0) })); ell(hv([0, -3.2, 2.2]), [6.6, 4, 5.4], Hd, 'skin', rough()); studs3(hv, [[-5, 5.4, 4.6, .8], [3, 7.8, 4, .7], [5.9, -2, 5, .65], [-4, -4.4, 5.8, .5]], Hd);
  for (const s of S2) { ear(hv, s, [[s * 7, 1, -.4], [s * 12, 2.6, -2], [s * 18, 5.4, -3.6]], 2.6); for (const k of [.5, .8]) ell(hv([s * (7 + k * 10), -.1 + k * 3, -.6 - k * 3]), [.7, .9, .35], Hd, 'gold');
    limb(hv([s * .9, 1, 7.7]), hv([s * 6.3, 3.3, 5.8]), 1.05, .9, 'skin', () => ({ s: -.12 })); ell(hv([s * 5, -2.6, 6]), [1.9, 1.4, 1.2], Hd, 'skin', () => ({ s: .07 })); cone(hv([s * 3.7, -5.2, 6.4]), hv([s * 4.3, -3.1, 7.2]), .7, .1, 'white', () => ({ s: .3 })); }
  if (!o.back) eyes(hv, Hd, 3.5, -.3, 6.5, 2.35, { slit: .28, lid: .2, tilt: .5 });
  rope(curve([[0, .4, 7.2], [-.1, -1.2, 9.6], [-.3, -2.9, 11.4]], 3).map(hv), t => 1.2 + t * .5, 'skin', () => ({ s: .07 })); for (const s of S2) ell(hv([s * 1.1 - .3, -3, 10.6]), [.8, .7, .9], Hd, 'skin', () => ({ s: 0 }));
  ell(hv([0, -4.9 - j * .4, 6.8]), [3.9, .6 + j, 1.3], Hd, 'dark', () => ({ s: -.5 })); for (let i = -2; i <= 2; i++) cone(hv([i * 1.3, -4.3 + j * .6, 7.9]), hv([i * 1.3, -5.1 + j * .4, 8]), .38, .1, 'white', () => ({ s: .2 })); if (j) ell(hv([0, -5.8, 7.4]), [1.8, .7, .9], Hd, 'ruby'); };
const studs3 = (hv, L, m, mat = 'skin') => { for (const [x, y, z, r] of L) ell(hv([x, y, z]), [r, r, r], m, mat, q => ({ s: q[1] > 0 ? .14 : -.1 })); };
const crack = q => { const v = Math.abs(cloud(q[0] * .45 + 9, q[1] * .45 + 9, q[2] * .45 + 9) - .5); return v < .022 ? -.3 : (cloud(q[0] + 9, q[1] + 9, q[2] + 9) - .5) * .14; };
export const boneCap = ({ hv, Hd }) => { ell(hv([0, 5.2, -.6]), [9, 5.6, 8.6], Hd, 'bone', q => q[2] > 4.5 && Math.hypot(Math.abs(q[0]) - 3.2, q[1] + .4) < 1.3 ? { mat: 'dark', s: -.5 } : { s: crack(q) + (Math.abs(q[0]) < .3 ? -.22 : q[1] < -1.6 ? -.14 : 0) }); for (let i = -3; i <= 3; i++) cone(hv([i * 1.7, 3, 7.9 - Math.abs(i) * .6]), hv([i * 1.75, 1.2, 8.3 - Math.abs(i) * .6]), .65, .2, 'bone', () => ({ s: .1 })); };
export const warMask = ({ hv, Hd }) => { ell(hv([0, 5.6, -.6]), [9.6, 6.2, 9.2], Hd, 'bone', q => { const d = Math.hypot(Math.abs(q[0]) - 3, q[1] - 1); return q[2] > 5 && d < 1.7 ? d < .85 ? { mat: 'glow', s: .15 } : { mat: 'dark', s: -.5 } : q[2] > 5 && Math.abs(q[1] - 3.6 - Math.abs(q[0]) * .2) < .4 ? { mat: 'ruby', s: -.05 } : { s: crack(q) + (Math.abs(q[0]) < .3 ? -.25 : 0) }; }); for (let i = -4; i <= 4; i++) cone(hv([i * 1.6, 2.6, 8.4 - Math.abs(i) * .6]), hv([i * 1.65, .2 - (i % 2 ? 0 : .7), 8.8 - Math.abs(i) * .6]), .7, .1, 'bone', () => ({ s: .1 }));
  for (let i = -3; i <= 3; i++) { const t = Math.abs(i), P = curve([[i * 1.7, 10.2 - t * .2, 0], [i * 2.3, 15.6 - t, -2.4], [i * 2.9, 21 - t * 1.6, -6]], 4).map(hv); rope(P, k => 1.5 * Math.sin((k * .8 + .15) * PI) + .2, i % 2 ? 'leaf' : 'ruby', q => ({ s: (Math.abs(q[0]) < .28 ? .2 : 0) + Math.sin(q[1] * 12 + Math.abs(q[0]) * 3) * .07 })); } };
export const skullHead = ({ hv, Hd, o }) => { const j = o.shout ? .9 : 0;
  ell(hv([0, 1.6, -.8]), [8.8, 8, 8.4], Hd, 'bone', q => ({ s: crack(q) - (Math.abs(Math.abs(q[0]) - 6.6) < 1 && Math.abs(q[1] + 1) < 2 && q[2] > 0 ? .12 : 0) })); box(hv([0, -4, 5.4]), [2.9, 1.2, 1.8], Hd, .9, 'bone', q => ({ s: crack(q) })); box(hv([0, -6.8 - j, 4.3]), [3, .7, 2], Hd, .9, 'bone', q => ({ s: crack(q) - .05 }));
  for (let i = -3; i <= 3; i++) { ell(hv([i * .95, -5 , 7.9 - Math.abs(i) * .22]), [.42, .75, .5], Hd, 'white', () => ({ s: .1 })); ell(hv([i * .9, -6.1 - j, 7 - Math.abs(i) * .22]), [.4, .6, .5], Hd, 'white', () => ({ s: 0 })); } ell(hv([0, -5.6 - j * .5, 6.4]), [2.9, .3 + j * .5, 1], Hd, 'dark', () => ({ s: -.6 }));
  for (const s of S2) { ell(hv([s * 3.3, -1.2, 6.4]), [2.45, 2.5, 1.7], Hd, 'dark', () => ({ s: -.65 })); limb(hv([s * 1.1, 1.2, 7.6]), hv([s * 5.9, 1.3, 5.3]), .85, 1, 'bone', () => ({ s: .06 })); ell(hv([s * 5.3, -3.5, 5.2]), [1.7, .95, 1.5], Hd, 'bone', () => ({ s: .07 })); if (!o.back) ell(hv([s * 3.1, -1.2, 7.9]), [1, 1.1, .6], Hd, 'eye', q => ({ mat: Math.hypot(q[0], q[1]) < .45 ? 'white' : 'eye', s: .3 })); cone(hv([s * .2, -2.4, 7.9]), hv([s * .75, -3.7, 8]), .32, .5, 'dark', () => ({ s: -.55 })); } };
export const frostHead = (X) => { const { hv, Hd, at, lock, o } = X;
  for (const s of S2) { ell(hv([s * 3.2, -1.4, 6.8]), [2.2, 1.5, .8], Hd, 'dark', () => ({ s: -.5 })); ell(hv([s * 3.2, -1.4, 7.3]), [1.5, .95, .7], Hd, 'glow', q => ({ mat: Math.hypot(q[0], q[1]) < .5 ? 'white' : 'glow', s: .3 })); for (let i = 0; i < 3; i++) tuft(hv([s * (1 + i * 1.5), 0 + i * .55, 7.7 - i * .5]), ap(Hd, norm([s, .35, .1])), 2.6, .7, 'hair', i % 2 ? .08 : -.04, [0, .1, 0]); }
  for (let r = 0; r < 2; r++) for (let i = -3; i <= 3; i++) { const t = Math.abs(i); rope(curve([[i * 1.3, -4.2, 6.4 - t * .5 - r], [i * 1.6, -8 + t * .7, 7.6 - t * .6 - r], [i * 1.1 + (r ? .5 : 0), -13.4 + t * 1.5 - r * 1.2, 7.4 - t * .5 - r]], 3).map(hv), k => 1.25 * (1 - k) ** .7 + .12, 'hair', q => ({ s: (i + r) % 2 ? .07 : -.07 })); }
  for (const s of S2) rope(curve([[0, -3.9, 8], [s * 2.6, -3.7, 7.7], [s * 5, -5.6, 7]], 3).map(hv), t => 1 * (1 - t) + .15, 'hair', () => ({ s: .12 })); if (o.shout) ell(hv([0, -5.4, 8.3]), [1.7, 1, .8], Hd, 'dark', () => ({ s: -.5 })); ell(hv([0, -2.6, 8]), [1.1, 1, .9], Hd, 'skin', () => ({ s: .1 }));
  const p = (t, y, k = 1) => hv([Math.sin(t) * 8.9 * k, 4.4 + y, Math.cos(t) * 8.9 * k - .6]), n = 18; for (let i = 0; i < n; i++) { const a = i / n * PI * 2, b = (i + 1) / n * PI * 2; cone(p(a, 0), p(b, 0), 1.35, 1.35, 'steel'); cone(p(a, 1.1), p(b, 1.1), .45, .45, 'gold'); cone(p(a, -1.1), p(b, -1.1), .45, .45, 'gold'); if (i % 2 === 0) { const k = i / 2; prism(p(a, .6), p(a, k ? (k % 2 ? 6.8 : 9.6) : 11.6, 1.2), 1.55, 'ice', .06); } else prism(p(a, .6), p(a, 4.2, 1.14), .9, 'ice', .02); } ell(hv([0, 4.6, 9]), [1.9, 2.2, .9], Hd, 'gold'); ell(hv([0, 4.6, 9.6]), [1.3, 1.6, .8], Hd, 'glow', q => Math.hypot(q[0] + .4, q[1] - .5) < .4 ? { mat: 'white', s: .4 } : null); };

/* ----- 보스 무기 ----- */
export const totem = (X) => { const { sp, B } = X; limb(sp(-6), sp(13), 1.1, 1.5, 'wood', q => Math.abs(q[1] - .62) < .05 || Math.abs(q[1] - .8) < .05 || Math.abs(q[1] - .2) < .12 ? { mat: 'fur', s: Math.sin(q[1] * 200) * .15 } : { s: Math.sin(Math.atan2(q[0], q[2]) * 5 + q[1] * 6) * .12 }); const c = sp(17); ell(c, [4.6, 4.8, 4.4], B, 'bone', q => { const d = Math.hypot(Math.abs(q[0]) - 1.8, q[1] - .4); return q[2] > 1.4 && d < 1.4 ? d < .75 ? { mat: 'glow', s: .15 } : { mat: 'dark', s: -.5 } : q[2] > 1.4 && Math.abs(q[1] + 2.6) < .7 ? Math.abs((q[0] + 9) % 1 - .5) < .17 ? { mat: 'dark', s: -.4 } : { mat: 'white' } : { s: crack(q) }; });
  const V = (x, y, z = 0) => add(c, add(mul(B[0], x), add(mul(B[1], y), mul(B[2], z)))); for (const s of S2) { horn([V(s * 3.4, 1), V(s * 6.4, 1.6), V(s * 8.4, 5)], 1.6, 'bone', 6); for (const k of [0, 1]) { const a = V(s * (1 + k), -4.6), e = V(s * (4 + k * 1.6), -8 + k * 1.4); limb(a, e, 1, .2, k ? 'ruby' : 'leaf', q => ({ s: Math.abs(q[0]) < .25 ? .2 : Math.sin(q[1] * 18) * .08 })); } } horn([sp(20.6), sp(23), sp(25.4)], 1.4, 'bone', 3); X.tip = sp(24); };
export const iceBlade = (X) => { const { sp, B, I } = X; limb(sp(-5), sp(2), 1, 1, 'dark', q => ({ s: (q[1] * 6 + Math.atan2(q[0], q[2]) / PI * .5 + 9) % 1 < .25 ? -.2 : .08 })); prism(sp(-5), sp(-8), 1.7, 'ice'); for (const s of S2) { rope(curve([sp(2.4), add(sp(3), mul(B[0], s * 3.4)), add(sp(6), mul(B[0], s * 6.4))], 3), t => 1.6 * (1 - t) + .2, 'steel', (q, t) => ({ s: Math.sin(t * 20) > .6 ? -.16 : .06 })); prism(add(sp(3.4), mul(B[0], s * 3.4)), add(sp(7), mul(B[0], s * 4.2)), .8, 'ice'); } ell(sp(2.8), [2.1, 2.1, 1.7], B, 'gold'); ell(sp(2.8), [1.4, 1.4, 2], B, 'glow');
  box(sp(15), [2.7, 11, .5], B, .4, 'ice', q => ({ s: Math.abs(q[0]) < .35 ? .3 : Math.abs(q[0]) > 2.3 ? .2 : (Math.abs(q[0]) * 1.2 + q[1] * .5 + 20) % 2.3 < .25 ? .22 : q[0] > 0 ? .05 : -.16 }), .1); box(sp(28.4), [1.32, 2.8, .4], B, .4, 'ice', q => ({ s: q[0] > 0 ? .14 : -.1 }), .88); for (const [t, s, k] of [[9, 1, 1], [14, -1, 1], [19, 1, 1], [23, -1, .9], [11.5, -1, .7], [16.5, 1, .7]]) prism(add(sp(t), mul(B[0], s * 2)), add(sp(t + 4 * k), mul(B[0], s * (2 + 4 * k))), 1.3 * k, 'ice', .05); X.tip = sp(31); };

/* ----- 물약: 둥근 유리병, 금테, 코르크 ----- */
export const potion = () => { const I = ry(0);
  ell([0, 9.4, 0], [10.4, 9.6, 9], I, 'jelly', q => q[1] > 5.6 ? { mat: 'glass', s: -.12 } : q[1] > 4.3 ? { mat: 'foam', s: .12 } : null);
  cone([0, 17, 0], [0, 21.6, 0], 3.6, 3.4, 'glass'); cone([-2.6, 18.6, 1], [2.6, 18.6, 1], 2.5, 2.5, 'gold'); ell([0, 22.4, 0], [4.8, 1.3, 4.4], I, 'gold'); cone([0, 23, 0], [0, 26, 0], 3, 3.2, 'wood');
  for (const [x, y, r] of [[-5.4, 13, 1.5], [-6.7, 9.6, .9], [3.4, 6.2, .9], [5, 9, .6]]) ell([x, y, Math.sqrt(Math.max(1, 80 - x * x - (y - 9.4) ** 2)) - .2], [r, r * 1.3, .8], I, 'white', () => ({ s: .4 }));
  return { Hd: I, hv: v => v }; };
