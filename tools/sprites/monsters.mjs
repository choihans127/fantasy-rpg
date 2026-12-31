// 슬라임, 박쥐와 몬스터 머리·무기
import { add, sub, mul, mix, norm, ap, mm, ry, rx, rz, basis, cone, ell, box, tri, blend } from './engine.mjs';
import { FRONT, BACK } from './human.mjs';
const PI = Math.PI, NV = [0, Math.sin(20 * PI / 180), Math.cos(20 * PI / 180)];
const crown = (at, m, r, n, mat, gem, h = 4) => { for (let i = 0; i < n; i++) { const a = i / n * PI * 2, b = (i + 1) / n * PI * 2, p = (t, y, k = 1) => at([Math.sin(t) * r * k, y, Math.cos(t) * r * k]); cone(p(a, 0), p(b, 0), .9, .9, mat); cone(p(a, 0), p(b, 1.5), .8, .8, mat); cone(p(a, 1), p(a, h, 1.16), 1.15, .3, mat); if (gem) ell(p((a + b) / 2, .4, 1.06), [.8, .8, .8], m, gem); } };

/* ----- 슬라임: s=세로 비율, y=떠 있는 높이, z=앞으로 쏠림 ----- */
export const slime = (kind) => (o) => {
  const Y = ry(o.yaw * .8), R = 9.4, w = 1 / Math.sqrt(o.s), rw = R * w, rh = R * .92 * o.s, c = [0, o.y + rh * .62, 0], at = v => add(c, ap(Y, [v[0] * w, v[1] * o.s, v[2] * w + (o.z || 0) * (v[1] + 5) / 12]));
  ell(at([0, 0, 0]), [rw, rh, rw * .95], Y, 'jelly'); ell(at([0, -2.8, 0]), [rw * 1.1, rh * .62, rw * 1.05], Y, 'jelly'); ell(at([0, 4.6, 0]), [rw * .55, rh * .55, rw * .55], Y, 'jelly'); blend(3, 2.6);
  if (!o.back) for (const s of [-1, 1]) {
    ell(at([s * 3.5, .6, 8.9]), [1.35, 2.2 * Math.min(1.1, o.s), 1], Y, 'dark', () => ({ s: -.6 })); ell(at([s * 3.5 - .5, 1.6, 9.8]), [.6, .7, .5], Y, 'white', () => ({ s: .5 }));
    if (kind === 'king') cone(at([s * 1.6, 3.2, 9.5]), at([s * 5.6, 5.2, 8.1]), .7, .6, 'dark', () => ({ s: -.5 }));

  }
  if (!o.back) { if (o.bite) ell(at([0, -2.4, 10]), [2.2, 1.7, .9], Y, 'ruby', () => ({ s: -.35 })); else cone(at([-1, -1.7, 10.3]), at([1, -1.7, 10.3]), .5, .5, 'dark', () => ({ s: -.5 })); }
  if (kind === 'sprout') { const a = at([0, 9, 0]), b = add(a, [0, 3.4, 0]); cone(a, b, .6, .5, 'leaf'); for (const s of [-1, 1]) ell(add(b, ap(Y, [s * 2.4, .9, .4])), [2.8, .8, 1.5], mm(Y, rz(s * .5)), 'leaf', q => Math.abs(q[2]) < .3 ? { s: -.2 } : null); }
  if (kind === 'king') {
    const m = mm(Y, rz(.1)); crown(v => add(at([0, 8.4, 0]), ap(m, v)), m, 4.4, 7, 'gold', 'ruby', 4.4);
    for (const [x, y, z, r] of [[-7.6, 4.6, 3.8, 2.8], [7.4, 4, -5, 3.2], [-4.6, 6.2, -7, 2.8]]) ell(at([x, y, z]), [r, .7, r], basis(norm([x, y * 1.3, z]), [0, 0, 1]).map(v => ap(Y, v)), 'leaf', q => Math.abs(q[0]) < .35 ? { s: -.2 } : null);
    for (const [x, y, z, k] of [[7.6, 2, 4.4, 1], [8.8, -.4, 1.6, .7]]) { const a = at([x, y, z]), b = add(a, ap(Y, [1.4 * k, 2.6 * k, .6])); cone(a, b, .8 * k, .7 * k, 'white'); ell(b, [2 * k, 1.3 * k, 2 * k], Y, 'cap', q => Math.hypot(q[0] - .5, q[2] - .6) < .55 * k ? { mat: 'white' } : null); }
    for (const [x, z] of [[-8, 5], [2, 9.4], [8.6, 3]]) ell(at([x, -6.4, z]), [1.9, 1.7, 1.7], Y, 'jelly');
  }
  return { Hd: Y, hv: at };
};
export const hop = () => { const W = [[1, 0], [.8, 0], [1.14, 2.4], [1.06, 1.2]], A = [[.74, 0, -1], [1.2, 3.4, 3], [.86, .6, 3.6], [.94, 0, 1]]; return [false, true].flatMap(back => { const yaw = back ? BACK : FRONT; return [W.map(([s, y]) => ({ s, y, yaw, back })), A.map(([s, y, z], i) => ({ s, y, z, bite: i === 1 || i === 2, yaw, back }))]; }); };

/* ----- 박쥐: f=날개 각도(+위) ----- */
export const bat = (kind) => (o) => {
  const Y = mm(ry(o.back ? PI - .5 : .52), rx(o.p || 0)), c = [0, 11 + o.y, 0], at = v => add(c, ap(Y, v)), em = kind === 'ember', S = em ? 1.12 : 1;
  ell(at([0, 0, 0]), [5.8, 5.6, 5.4], Y, 'fur', q => em && q[2] > 1 && q[1] < 0 && Math.abs(q[0]) < 3 ? { mat: 'wing', s: Math.sin(q[1] * 3) * .12 } : { s: Math.sin(q[0] * 2.2 + q[1] * 1.6) * .06 }); ell(at([0, -3.4, .4]), [3.8, 3.8, 3.6], Y, 'fur', () => ({ s: .08 }));
  for (const s of [-1, 1]) {
    cone(at([s * 3.4, 3.6, .4]), at([s * 5.6, 9.4, 0]), 2.3, .4, 'fur'); cone(at([s * 3.6, 4, 1.4]), at([s * 5.2, 7.8, 1]), 1.3, .3, 'ruby', () => ({ s: -.2 }));
    if (kind) { cone(at([s * 2, 4.6, 1.4]), at([s * 3, 8.4, 2]), 1.1, .9, 'bone'); cone(at([s * 3, 8.4, 2]), at([s * 1.8, 11.8, 3.4]), .9, .2, 'bone'); }
    // 날개: 어깨 → 손목 → 손가락 셋, 사이는 얇은 막
    const g = o.f, d = (l, a, z) => [s * Math.cos(a) * l * S, Math.sin(a) * l * S, z], sh = at([s * 4.4, 1.2, -1]), wr = at(add([s * 4.4, 1.2, -1], d(9, g + .45, -1))), tips = [d(21, g + .12, -2.4), d(18, g - .34, -2.8), d(12.4, g - .82, -2.6)].map(v => at(add([s * 4.4, 1.2, -1], v))), lo = at([s * 3.4, -3.4, -1.6]);
    cone(sh, wr, 1.15, .95, 'fur'); tips.forEach(t => cone(wr, t, .8, .3, 'fur')); cone(wr, add(wr, ap(Y, [s * .6, 2.6, .6])), .7, .2, 'bone');
    const mb = (a, b, e, k) => tri(a, b, mix(e, mix(a, b, .5), .0), .32, 'wing', () => ({ s: k })); const dip = (a, b) => mix(mix(a, b, .5), wr, .2);
    [[tips[0], tips[1], -.02], [tips[1], tips[2], -.12], [tips[2], lo, -.05]].forEach(([a, b, k]) => { const m = dip(a, b); mb(wr, a, m, k); mb(wr, m, b, k - .07); }); mb(wr, sh, lo, -.1);
    if (!o.back) { ell(at([s * 2.4, .9, 4.9]), [1.5, 1.6, .9], Y, em ? 'glow' : 'eye', q => Math.abs(q[0] + s * .3) < .55 && Math.abs(q[1]) < 1 && !em ? { mat: 'dark', s: -.6 } : { s: .2 }); cone(at([s * .9, 3, 5.4]), at([s * 4.2, 4, 4.4]), .55, .5, 'dark', () => ({ s: -.6 })); cone(at([s * 1.1, -1.9, 5.1]), at([s * 1.1, -3.7, 5.3]), .6, .15, 'white', () => ({ s: .4 })); }
    cone(at([s * 1.8, -6.2, 1]), at([s * 2, -8.4, 2]), .75, .3, 'bone');
  }
  const sparks = [];
  if (em) { // 불꽃 갈기와 꼬리
    for (const [x, y, z, k] of [[0, 6, -1, 1], [-1.6, 4.6, -3.4, .9], [1.6, 4.6, -3.4, .9]]) cone(at([x, y - 1, z]), at([x * 1.5, y + 5.4 * k + o.f * 1.2, z - 3.4]), 2 * k, .2, 'glow');
    const q = [[0, -3, -4], [0, -5, -8], [-1, -4.6 + o.f * 2, -12], [-1.6, -2 + o.f * 2, -15]].map(at); cone(q[0], q[1], 1.7, 1.2, 'fur'); cone(q[1], q[2], 1.2, .9, 'fur'); cone(q[2], q[3], 2.2, .2, 'glow');
    sparks.push([at([0, 2, -2]), ['#ffd070', '#ff9030', '#e0401a'], 14, 21, o.f * 5 + 9]);
  }
  return { Hd: Y, hv: at, sparks };
};
export const flap = () => [false, true].flatMap(back => { const yaw = back ? BACK : FRONT; return [[[.75, -.4], [.2, .6], [-.5, 1.2], [.1, 0]].map(([f, y]) => ({ f, y, yaw, back })), [[1, 1.5, -.3], [.5, 0, .25], [-.6, -2, .45], [0, -.5, .1]].map(([f, y, p]) => ({ f, y, p, yaw, back }))]; });

/* ----- 인간형 몬스터의 머리 ----- */
export const goblinHead = ({ hv, Hd, o }) => {
  ell(hv([0, 2, -1]), [8.8, 7.4, 8], Hd, 'skin'); const j = o.shout ? 1 : 0;
  for (const s of [-1, 1]) { cone(hv([s * 7, 1, -.4]), hv([s * 12, 2.6, -2]), 2.6, 2, 'skin'); cone(hv([s * 12, 2.6, -2]), hv([s * 17.4, 5, -3.4]), 2, .3, 'skin'); cone(hv([s * 8, 1, .9]), hv([s * 13.4, 3, -.7]), 1.2, .5, 'ruby', () => ({ s: -.2 }));
    ell(hv([s * 3.3, -.4, 7.2]), [2, 1.8, 1], Hd, 'eye', q => Math.abs(q[0] + s * .5) < .65 && Math.abs(q[1]) < 1.2 ? { mat: 'dark', s: -.6 } : { s: .22 }); cone(hv([s * 1.2, 1.4, 8]), hv([s * 6, 3, 6.2]), 1, .9, 'skin', () => ({ s: -.3 }));
    cone(hv([s * 2.2, -5.4, 6.7]), hv([s * 2.4, -3.3, 7.6]), .75, .2, 'white', () => ({ s: .3 })); }
  cone(hv([0, -.4, 7.6]), hv([-.3, -2.4, 11]), 1.4, 1.2, 'skin', () => ({ s: .08 })); ell(hv([0, -4.8 - j * .4, 6.4]), [3.8, .7 + j, 1.4], Hd, 'dark', () => ({ s: -.5 })); };
export const boneCap = ({ hv, Hd }) => { ell(hv([0, 5.2, -.6]), [9, 5.6, 8.6], Hd, 'bone', q => Math.abs(q[0]) < .5 ? { s: -.25 } : q[1] < -2 ? { s: -.15 } : null); };
export const warMask = ({ hv, Hd }) => { ell(hv([0, 5.6, -.6]), [9.6, 6.2, 9.2], Hd, 'bone', q => q[2] > 5 && Math.abs(Math.abs(q[0]) - 3) < 1 && Math.abs(q[1] - 1) < 1 ? { mat: 'glow' } : Math.abs(q[0]) < .4 ? { s: -.3 } : null); for (const s of [-1, 0, 1]) { cone(hv([s * 3, 10, 0]), hv([s * 5, 17 - Math.abs(s) * 2, -3]), 1.1, 1.7, s ? 'leaf' : 'ruby'); cone(hv([s * 5, 17 - Math.abs(s) * 2, -3]), hv([s * 6, 20 - Math.abs(s) * 2, -5.4]), 1.7, .2, s ? 'leaf' : 'ruby'); } };
export const skullHead = ({ hv, Hd, o }) => {
  ell(hv([0, 1.6, -.8]), [8.8, 8, 8.4], Hd, 'bone'); box(hv([0, -6 - (o.shout ? .8 : 0), 4.4]), [3, 1, 2], Hd, 1, 'bone', q => q[2] > 1.4 && Math.abs((q[0] + 9) % 1.6 - .8) < .3 ? { s: -.4 } : null);
  for (const s of [-1, 1]) { ell(hv([s * 3.3, -1.4, 6.7]), [2.3, 2.5, 1.4], Hd, 'dark', () => ({ s: -.6 })); ell(hv([s * 3.1, -1.5, 8]), [.95, 1.05, .6], Hd, 'eye', () => ({ s: .3 })); } ell(hv([0, -3.8, 7.6]), [.7, 1, .6], Hd, 'dark', () => ({ s: -.5 })); };
export const frostHead = (X) => { const { hv, Hd, at, lock, o } = X;
  for (const s of [-1, 1]) { ell(hv([s * 3.2, -1.4, 7]), [1.9, 1.1, .8], Hd, 'glow', () => ({ s: .3 })); cone(hv([s * 1, -.2, 7.8]), hv([s * 5.6, 1.6, 6.2]), .95, .8, 'hair'); }
  for (const [x, y, z, r] of [[-4.6, -9, 6, 2], [-2, -12, 7.4, 2.2], [1.2, -13, 7.6, 2.2], [4.4, -9.6, 6, 2]]) lock([x * .8, -4.4, 5.6], [x, y, z], r, x % 2 ? .05 : -.05);
  cone(hv([-3, -4, 7.4]), hv([3, -4, 7.4]), 1.1, 1.1, 'hair', () => ({ s: .1 })); if (o.shout) ell(hv([0, -5.6, 8.2]), [1.8, 1, .8], Hd, 'dark', () => ({ s: -.5 }));
  const m = Hd; for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2, b = (i + 1) / 9 * PI * 2, p = (t, y, k = 1) => hv([Math.sin(t) * 8.9 * k, 4.4 + y, Math.cos(t) * 8.9 * k - .6]); cone(p(a, 0), p(b, 0), 1.4, 1.4, 'steel'); cone(p(a, 0), p(a, i ? (i % 2 ? 6 : 9) : 11, 1.2), 1.7, .2, 'ice', () => ({ s: .12 })); } ell(hv([0, 4.6, 9]), [1.6, 1.8, 1], Hd, 'glow'); };

/* ----- 보스 무기 ----- */
export const totem = (X) => { const { sp, B, Hd } = X; cone(sp(-6), sp(13), 1.1, 1.5, 'wood', q => Math.abs(q[1] - .62) < .05 || Math.abs(q[1] - .8) < .05 ? { mat: 'fur' } : null); const c = sp(17); ell(c, [4.6, 4.8, 4.4], B, 'bone', q => q[2] > 1.4 && Math.abs(Math.abs(q[0]) - 1.8) < 1 && Math.abs(q[1] - .4) < 1.1 ? { mat: 'glow' } : null); for (const s of [-1, 1]) { cone(add(c, mul(B[0], s * 3.6)), add(c, add(mul(B[0], s * 8), mul(B[1], 3.6))), 1.6, .3, 'bone'); cone(sp(12.4), add(sp(10), mul(B[0], s * 4)), .9, 1.5, 'leaf'); } cone(sp(20.6), sp(25), 1.5, .2, 'bone'); X.tip = sp(24); };
export const iceBlade = (X) => { const { sp, B, I } = X; cone(sp(-5), sp(2), 1, 1, 'dark'); ell(sp(-5.8), [1.6, 1.6, 1.6], I, 'ice'); for (const s of [-1, 1]) cone(sp(2.4), add(sp(5), mul(B[0], s * 6)), 1.6, .4, 'steel'); ell(sp(2.8), [1.8, 1.8, 1.8], B, 'glow');
  box(sp(15), [2.7, 11, .5], B, .4, 'ice', q => ({ s: Math.abs(q[0]) < .6 ? .22 : q[0] > 0 ? .06 : -.14 }), .1); box(sp(28.4), [1.32, 2.8, .4], B, .4, 'ice', q => ({ s: q[0] > 0 ? .1 : -.1 }), .88); for (const [t, s] of [[9, 1], [14, -1], [19, 1], [23, -1]]) cone(add(sp(t), mul(B[0], s * 2)), add(sp(t + 3.6), mul(B[0], s * 5.6)), 1.4, .2, 'ice'); X.tip = sp(31); };

/* ----- 물약: 둥근 유리병, 금테, 코르크 ----- */
export const potion = () => { const I = ry(0);
  ell([0, 9.4, 0], [10.4, 9.6, 9], I, 'jelly', q => q[1] > 5.6 ? { mat: 'glass', s: -.12 } : q[1] > 4.3 ? { mat: 'foam', s: .12 } : null);
  cone([0, 17, 0], [0, 21.6, 0], 3.6, 3.4, 'glass'); cone([-2.6, 18.6, 1], [2.6, 18.6, 1], 2.5, 2.5, 'gold'); ell([0, 22.4, 0], [4.8, 1.3, 4.4], I, 'gold'); cone([0, 23, 0], [0, 26, 0], 3, 3.2, 'wood');
  for (const [x, y, r] of [[-5.4, 13, 1.5], [-6.7, 9.6, .9], [3.4, 6.2, .9], [5, 9, .6]]) ell([x, y, Math.sqrt(Math.max(1, 80 - x * x - (y - 9.4) ** 2)) - .2], [r, r * 1.3, .8], I, 'white', () => ({ s: .4 }));
  return { Hd: I, hv: v => v }; };
