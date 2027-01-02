// 121레벨부터 섞여 나오는 몬스터 모형: 물소, 들개, 사슴, 코뿔소, 곰, 그리핀, 불새, 나비, 사마귀, 수정 거북, 괴물 잔, 복어
// 작게 보아도 알아보게 머리를 크게 두고, 지역마다 바뀌는 색(TINT)은 불꽃, 뿔, 결정처럼 눈에 띄는 곳에 쓴다
// kind 0 일반, 1 보스: 같은 몸이지만 뿔, 불꽃, 장식이 더 많고 크다
import { add, sub, mul, mix, norm, ap, mm, ry, rx, rz, cone, ell, last, blend } from './engine.mjs';
import { rnd, cloud, pelt, scales, plumes, plates, wear, along, hide, limb, rope, curve, rock, prism, eyes, tuft, claw, horn, paw, teeth, studs, diadem } from './hide.mjs';
import { frame } from './beasts.mjs';
const PI = Math.PI, S2 = [-1, 1], FINE = [1, .68];
const lump = (k = .8, a = .2) => q => ({ s: (cloud(q[0] * k + 9, q[1] * k + 9, q[2] * k + 9) - .5) * a });
// 살갗이 갈라져 속의 불빛이 비친다
const crack = (mat = 'fire', w = .035) => q => { const e = Math.abs(cloud(q[0] * .34 + 9, q[1] * .34 + 9, q[2] * .34 + 9) - .5); return e < w && cloud(q[0] * .2 + 3, q[1] * .2 + 5, q[2] * .2 + 7) > .4 ? { mat: e < w * .4 ? 'glow' : mat, s: .1, bare: 1 } : e < w * 2 ? { s: -.12 } : null; };
// 불꽃 한 갈래: 바깥은 불빛, 뿌리는 더 밝다. ph로 흔들린다
export const blaze = (p, d, l, r, ph = 0, mat = 'fire') => { const x = norm([d[2] - .3, .1, -d[0] - .6]), w = (.16 + Math.sin(ph) * .1) * l, P = [p, add(add(p, mul(d, l * .36)), mul(x, w)), add(add(p, mul(d, l * .7)), mul(x, -w * .8)), add(add(p, mul(d, l)), add(mul(x, w * .7), [0, l * .16, 0]))]; rope(P, t => r * [1, 1.15, .68, .06][Math.round(t * 3)], mat, (q, t) => t < .42 - Math.abs(q[0]) / r * .2 ? { mat: 'glow', s: .04 - t * .3 } : { s: .1 - t * .05 }); };
// 네 다리: S { H 몸 높이, x 벌림, zf·zb 앞뒤, r 굵기 [위, 아래], mat, low 아랫다리, foot hoof|paw|pad|talon, tex, l, nail }
export const legs = (o, Y, at, h, bob, S) => { const F = S.F || 1, H = S.H;
  for (const [x, z, p] of [[-1, S.zf, 0], [1, S.zf, PI], [-1, -S.zb, PI], [1, -S.zb, 0]]) {
    const fr = z > 0, s = Math.sin(o.ph + p), u = Math.max(0, Math.cos(o.ph + p)), f = o.a ? [x * S.x * 1.06, 0, z + (fr ? h * 3.4 : -h * 2)] : [x * S.x, u * 2 - bob * .5, z + s * (S.step || 3.4)], y = Math.max(0, f[1]), [ra, rb] = S.r, k = [x * S.x, H * .47 + y * .6, (z + f[2]) / 2 + (fr ? -.5 : 1.3)], foot = S.foot === 'talon' && !fr ? 'paw' : S.foot, low = S.foot === 'talon' && fr ? 'gold' : S.low || S.mat;
    hide(at([x * (S.x - .5), H - 1.6, z]), [ra * 1.15, ra * 1.7, ra * 1.45], Y, S.mat, S.tex, 9 / F, S.l, .28, along.down, S.dec); limb(at([x * (S.x - .1), H - 3.4, z]), at(k), ra, rb * 1.15, S.mat, S.dec, S.tex, 7 / F, S.l, .18);
    limb(at(k), at([f[0], 1.8 + y, f[2]]), rb * 1.1, rb * .95, low, q => q[1] > .6 && S.sock ? { mat: S.sock } : low === 'gold' ? { s: Math.sin(q[1] * 22) > .3 ? -.14 : .05 } : null);
    if (foot === 'hoof') { for (const t of S2) limb(at([f[0] + t * rb * .48, 1.9 + y, f[2] + .3]), at([f[0] + t * rb * .62, .5 + y, f[2] + 1.2]), rb * .68, rb * .66, S.nail || 'dark', q => ({ s: q[1] > .7 ? .14 : -.04 })); if (S.tuft) for (const t of [-1, 0, 1]) S.tuft(at([f[0] + t * rb * .6, 2.6 + y, f[2] - .4]), ap(Y, norm([t * .6, -.2, -.8]))); }
    else if (foot === 'paw') paw(at, Y, [f[0], 1.1 + y, f[2] + .6], rb * 1.05, S.sock || S.mat, S.nail || 'dark', 1.3);
    else if (foot === 'pad') { ell(at([f[0], 1.4 + y, f[2] + .4]), [rb * 1.25, 1.7, rb * 1.3], Y, low, lump()); for (const t of [-1, 0, 1]) ell(at([f[0] + t * rb * .7, .9 + y, f[2] + .4 + rb * (1.15 - Math.abs(t) * .2)]), [rb * .36, .8, rb * .34], Y, S.nail || 'bone', () => ({ s: .05 })); }
    else for (const t of [-1, 0, 1]) { const e = at([f[0] + t * 1.5, .8 + y, f[2] + 2.3]); cone(at([f[0], 1.5 + y, f[2]]), e, .95, .7, 'gold'); claw(e, add(e, ap(Y, [t * .4, -.6, 1.6])), .5, 'dark'); }
  } };
export const start = (o, up = .5) => { const bob = Math.abs(Math.sin(o.ph)) * 1.1, [Y, at, h] = frame(o, bob * up); return { bob, Y, at, h, dy: h < 0 ? -1.6 : 0 }; };
export const headAt = (at, Y, hc, tilt) => { const M = mm(Y, rx(tilt)); return [M, v => add(at(hc), ap(M, v))]; };
// 새의 날개 한 쌍. c 어깨의 자리, a 펼친 각도, L 길이, back 뒤로 누운 정도
const pinions = (at, Y, c, a, L, mats, F, { back = 3, n = 9, tip } = {}) => { const pl = plumes(.3), vane = (i) => q => { const t = Math.atan2(q[0], q[2]); return { s: (Math.abs(Math.sin(t)) < .2 ? .14 : 0) + Math.sin(q[1] * 26 + Math.abs(Math.sin(t)) * 4) * .05 - i }; };
  for (const s of S2) { const d = (l, g, z) => at([s * (c[0] + Math.cos(g) * l * L), c[1] + Math.sin(g) * l * L, c[2] + z]), sh = d(0, 0, 0), wr = d(.42, a + .34, .6); limb(sh, wr, 2.7, 2.1, mats[0], null, pl, 10 / F, 1.7 * F, .3); ell(wr, [2.2, 2.2, 2.2], Y, mats[0]);
    for (let i = 0; i < n; i++) { const t = i / (n - 1), b = mix(wr, sh, t * .9), e = d(1 - t * .5, a - t * .95, -back - t * 4), k = mix(b, e, .62); limb(b, k, 1.3, 1.6, i % 2 ? mats[0] : mats[1], vane(t * .08)); limb(k, e, 1.6, .25, tip || mats[0], q => ({ s: vane(.02 + t * .06)(q).s - (!tip && q[1] > .55 ? .14 : 0) })); }
    for (let i = 0; i < 6; i++) { const t = i / 5, b = add(mix(wr, sh, t * .9), ap(Y, [0, .4, .9])), e = mix(b, d(.86 - t * .44, a - t * .95, -back * .6 - t * 3), .48); limb(b, e, 1.3, .5, mats[2] || mats[0], q => ({ s: .07 + vane(0)(q).s })); } } };
// 부리 달린 머리
const beak = (hv, M, h, k = 1) => { const m = Math.max(0, h); rope(curve([[0, .2, 3.6 * k], [0, -.1, 6.6 * k], [0, -1.3, 8.9 * k], [0, -4.2, 9.4 * k]], 3).map(hv), t => 2.5 * k * (1 - t) ** .55 + .15, 'gold', (q, t) => ({ s: (q[2] > .9 ? .1 : 0) - (Math.abs(t - .2) < .05 ? .2 : 0) })); for (const s of S2) ell(hv([s * 1.2, .9, 6 * k]), [.42, .36, .5], M, 'dark', () => ({ s: -.5 })); cone(hv([0, -1.7 - m * .6, 3.4 * k]), hv([0, -2.7 - m * 2, 7 * k]), 1.5 * k, .3, 'gold', () => ({ s: -.1 })); if (m) ell(hv([0, -1.7 - m * .8, 5.6 * k]), [.9, .6, 1.8], M, 'ruby'); };

/* ----- 물소: 넓은 뿔과 불타는 갈기 ----- */
export const buffalo = (kind) => (o) => {
  const { bob, Y, at, h, dy } = start(o), H = 9.4, F = FINE[kind], fur = pelt(.28), L = 2.5 * F, cr = crack();
  legs(o, Y, at, h, bob, { H, x: 4.5, zf: 5.6, zb: 6.4, r: [2.9, 1.85], mat: 'hide', foot: 'hoof', tex: fur, l: L, F, nail: 'bone', dec: cr, tuft: (p, d) => blaze(p, d, 1.9, .55, o.ph) });
  ell(at([0, H + .6, -3]), [6.1, 6, 8.4], Y, 'hide', cr); ell(at([0, H + 3, 4]), [7.2, 7.8, 6.4], Y, 'hide', cr); blend(2, 4); wear(fur, 20 / F, L, .4, along.back);
  const [M, hv] = headAt(at, Y, [0, H + 2.6 + dy - Math.max(0, h) * 1.5, 11 + h * 2], .16);
  hide(hv([0, 0, 0]), [6.5, 6.2, 5.6], M, 'hide', fur, 17 / F, L, .26, along.back, null, q => q[2] > 4.4); limb(hv([0, -1.6, 3]), hv([0, -3, 7]), 4.3, 3.7, 'hide', q => q[1] > .62 ? { mat: 'snout' } : lump()(q));
  ell(hv([0, -2.6, 9.4]), [3.5, 2.5, 1.7], M, 'snout', q => q[2] > .3 && Math.hypot((Math.abs(q[0]) - 1.7) / .8, (q[1] - .1) / .75) < 1 ? { mat: 'dark', s: -.55 } : q[1] > 1 ? { s: .12 } : null); ell(hv([0, -5.6, 7.6]), [2.6, .7 + Math.max(0, h), 1.9], M, 'dark', () => ({ s: -.5 }));
  rope(curve([[-1.5, -3.8, 10.4], [-1.3, -5.8, 11], [1.3, -5.8, 11], [1.5, -3.8, 10.4]], 3).map(hv), [.5, .5], 'gold');
  // 이마를 덮는 뿔받침과 넓게 휜 뿔
  ell(hv([0, 4.6, 1.6]), [5.4, 2.3, 3], M, 'bone', q => ({ s: Math.abs(q[0]) < .35 ? -.3 : Math.sin(q[0] * 3) * .07 }));
  for (const s of S2) { const g = 1 + kind * .16; horn([[s * 3.6, 4.8, 1.4], [s * 9 * g, 3.6, 1], [s * 13 * g, 6.6, 1.8], [s * 12 * g, 12.4 + kind * 2, 3.4]].map(hv), 2.5, 'bone', 7); limb(hv([s * 5.4, 1.2, -.4]), hv([s * 9.6, -.6, -.8]), 1.7, .4, 'hide', null, fur, 5 / F, L, .15); cone(hv([s * 6, .9, .5]), hv([s * 8.8, -.4, .1]), .9, .15, 'snout', () => ({ s: -.1 })); limb(hv([s * 1.2, 1.7, 5]), hv([s * 4.9, 2.9, 3.4]), .8, .9, 'hide', () => ({ s: -.08 })); }
  eyes(hv, M, 3.3, .5, 4.4, 1.55, { mat: 'glow', lid: .2, tilt: .6, slit: .3 });
  for (let i = 0; i < 9 + kind * 2; i++) for (const s of i % 2 ? [0] : S2) blaze(at([s * 1.7, H + 10.4 - Math.abs(i - 2) * .55 - (i > 5 ? .5 : 0), 7 - i * 1.7]), ap(Y, norm([s * .5, 1, -.45])), 4.6 + rnd(i, s) * 2 - i * .2 + kind, 1.5, o.ph + i * 1.3);
  for (let i = 0; i < 5; i++) blaze(hv([(i - 2) * 1.5, -5.4 - (i % 2) * .4, 3.4]), ap(M, norm([(i - 2) * .12, -1, -.1])), 2.6, .8, o.ph + i);
  const w = Math.sin(o.ph) * 2, tl = curve([[0, H + 4, -10.6], [w * .4, H + 3.4, -13.4], [w, H - .6, -15]], 3).map(at); rope(tl, [1, .7], 'hide'); for (let i = 0; i < 5; i++) blaze(tl.at(-1), ap(Y, norm([(i - 2) * .3, .7, -.6 - (i % 2) * .3])), 4.4, 1.1, o.ph + i);
  if (kind) for (const s of S2) { for (const [x, y, z] of [[5.6, 8, 5], [6.6, 4.4, 6], [6, 5.6, -.4]]) horn([[s * x, H + y - 1, z], [s * (x + 2.2), H + y + 1.6, z - .4], [s * (x + 3.2), H + y + 5, z - 1.6]].map(at), 1.5, 'bone', 4); rope(curve([[s * 1, 0, 6.4], [s * 2.2, 3, 5]], 2).map(hv), [.4, .3], 'fire'); }
  return { Hd: M, hv };
};

/* ----- 들개: 숯 같은 몸, 등줄기와 꼬리가 불탄다 ----- */
export const hound = (kind) => (o) => {
  const { bob, Y, at, h, dy } = start(o), H = 10.2, F = FINE[kind], cr = crack('fire', .04), sk = (u, v, n) => ({ h: 0, s: (cloud(u + 9, v + 9, 2) - .5) * .2 }), L = 2.6 * F;
  legs(o, Y, at, h, bob, { H, x: 3.6, zf: 6, zb: 6, r: [2.3, 1.35], mat: 'hide', foot: 'paw', tex: sk, l: L, F, nail: 'bone', dec: cr, step: 3.8 });
  ell(at([0, H + .6, -4]), [3.7, 4, 6.8], Y, 'hide', cr); ell(at([0, H + .8, 3.6]), [5, 5.7, 5.8], Y, 'hide', cr); blend(2, 4); wear(sk, 14 / F, L, .1, along.back);
  for (const s of S2) for (let i = 0; i < 4; i++) rope(curve([[s * 1.6, H + 4.4, 2 - i * 2], [s * (4.9 - i * .3), H + 1.4, 1.4 - i * 2], [s * 3, H - 3, 2.4 - i * 2]], 3).map(at), [.45, .3], 'bone', q => ({ s: -.05 }));
  limb(at([0, H + 2.6, 6]), at([0, H + 5.6 + dy, 8.6 + h * 1.5]), 4, 3.8, 'hide', cr);
  const [M, hv] = headAt(at, Y, [0, H + 7 + dy, 9.8 + h * 2], h > 0 ? -.05 : .12), j = h > 0 ? 3 : .9;
  ell(hv([0, 0, 0]), [5.8, 5.2, 5.2], M, 'hide', q => cr(q) || lump()(q)); limb(hv([0, -.6, 3]), hv([0, -1.5, 9.6]), 3.3, 2, 'hide', lump()); ell(hv([0, -.5, 11.1]), [1.5, 1.1, 1], M, 'dark', q => q[1] > .4 ? { s: .5 } : { s: -.2 });
  ell(hv([0, -3 - j * .3, 6.6]), [2, .6 + j * .45, 3.6], M, 'fire', q => Math.abs(q[0]) < 1 ? { mat: 'glow', s: .1 } : { s: -.1 }); limb(hv([0, -3.4, 2.6]), hv([0, -3.5 - j, 8.8]), 2.1, 1.3, 'hide', () => ({ s: -.1 }));
  for (const s of S2) { for (const [z, l] of [[9.4, 2.9], [7.6, 1.7], [6, 1.5], [4.6, 1.2]]) { cone(hv([s * (1.5 + (9.4 - z) * .16), -2.4, z]), hv([s * (1.6 + (9.4 - z) * .18), -2.4 - l, z + .1]), .58, .08, 'white', () => ({ s: .25 })); if (z < 9) cone(hv([s * (1.2 + (9 - z) * .16), -3.1 - j, z]), hv([s * (1.3 + (9 - z) * .16), -1.6 - j, z]), .5, .08, 'white', () => ({ s: .15 })); }
    limb(hv([s * 3.2, 3, -.6]), hv([s * 6.4, 11.4, -3.4]), 2.5, .2, 'hide'); cone(hv([s * 3.5, 3.9, .7]), hv([s * 6, 9.8, -2.2]), 1.5, .15, 'fire', q => ({ s: -.1 - q[1] * .1 })); limb(hv([s * 1.1, 2.1, 4.9]), hv([s * 4.6, 3.6, 2.8]), .85, .9, 'hide', () => ({ s: .04 })); horn([[s * 3.6, -1.4, 1.6], [s * 6.4, -2, -.4], [s * 8, .2, -2.6]].map(hv), .95, 'bone', 4); }
  eyes(hv, M, 2.7, .9, 4.3, 1.6, { mat: 'glow', lid: .3, tilt: .6, pup: kind ? null : 'dark', slit: .25 });
  for (let i = 0; i < 12; i++) for (const s of i % 2 ? [0] : S2) blaze(i < 4 ? hv([s * 1.3, 4.6 - i * .5, 1 - i * 1.6]) : at([s * 1.2, H + 6.8 - (i - 4) * .36, 5.4 - (i - 4) * 2]), ap(Y, norm([s * .35, .9, -.9])), 5 + rnd(i, 3) * 1.6 - i * .12 + kind, 1.4, o.ph + i * 1.7);
  const w = Math.sin(o.ph) * 2, tl = curve([[0, H + 1.6, -10], [w * .5, H + 3, -13], [w, H + 7, -15.4]], 3).map(at); rope(tl, [1.3, .8], 'hide', cr); for (let i = 0; i < 8; i++) blaze(tl[Math.min(tl.length - 1, 2 + i)], ap(Y, norm([Math.sin(i * 2.4) * .5, .9, -.5])), 4.4 + (i % 3), 1.35, o.ph + i);
  if (kind) { for (let i = 0; i < 5; i++) { const z = 5 - i * 3.2; horn([[0, H + 5 - i * .3, z], [0, H + 8.6 - i * .4, z - 1], [0, H + 11.4 - i * .5, z - 3.6]].map(at), 1.5, 'bone', 4); } rope(Array.from({ length: 13 }, (_, i) => { const t = i / 12 * PI * 2; return at([Math.sin(t) * 4.7, H + 4.4 + dy + Math.cos(t) * 4.2, 7.4 + h - Math.cos(t) * 1.6]); }), [.9, .9], 'gold'); for (let i = 0; i < 8; i++) { const t = i / 8 * PI * 2 + .2; cone(at([Math.sin(t) * 5, H + 4.4 + dy + Math.cos(t) * 4.6, 7.4 + h - Math.cos(t) * 1.6]), at([Math.sin(t) * 7.8, H + 4.4 + dy + Math.cos(t) * 7, 7.8 + h - Math.cos(t) * 1.6]), .8, .1, 'gold', () => ({ s: .1 })); } }
  return { Hd: M, hv };
};

/* ----- 사슴: 뿔이 나뭇가지이고 꽃이 피었다 ----- */
export const stag = (kind) => (o) => {
  const { bob, Y, at, h, dy } = start(o), H = 12.6, F = FINE[kind], fur = pelt(.22), L = 2.5 * F, spot = q => q[1] > .6 && rnd(Math.floor(q[0] * .62 + 30), Math.floor(q[2] * .5 + 30)) > .6 && Math.hypot((q[0] * .62 + 30) % 1 - .5, (q[2] * .5 + 30) % 1 - .5) < .3 ? { mat: 'white' } : q[1] < -2.2 ? { mat: 'white', s: -.04 } : null;
  legs(o, Y, at, h, bob, { H, x: 3.3, zf: 5.6, zb: 5.8, r: [2.2, 1.15], mat: 'hide', sock: 'white', foot: 'hoof', tex: fur, l: L, F, nail: 'gold', step: 3.8 });
  ell(at([0, H + .4, -3.4]), [4.5, 4.6, 6.8], Y, 'hide', spot); ell(at([0, H + 1, 3.6]), [4.6, 5, 5], Y, 'hide', spot); blend(2, 3); wear(fur, 15 / F, L, .3, along.back);
  const dn = h > 0 ? 3.4 : 0, hc = [0, H + 11 + dy - dn, 9 + h * 2.4], [M, hv] = headAt(at, Y, hc, h > 0 ? .4 : .08);
  limb(at([0, H + 2, 5]), hv([0, -2, -1]), 3.9, 3.2, 'hide', null, fur, 12 / F, L, .24);
  for (let r = 0; r < 3; r++) for (let i = -2; i < 3; i++) tuft(mix(at([i * 1.4, H + 1.6, 8]), hv([i * 1.1, -3.6, 1.6]), r * .33), ap(Y, norm([i * .25, -1, .5])), 3.6, 1.25, 'white', (i + r) % 2 ? -.05 : .05, [0, -.1, -.15]);
  hide(hv([0, 0, 0]), [5.1, 4.9, 5], M, 'hide', fur, 14 / F, L * .9, .18, along.back, null, q => q[2] > 3.6); limb(hv([0, -1, 2.6]), hv([0, -2, 7.4]), 3, 2, 'hide', q => q[2] < -.2 || q[1] > .75 ? { mat: 'white' } : null); ell(hv([0, -1.2, 9]), [1.35, .95, .8], M, 'dark', q => q[1] > .3 ? { s: .5 } : null);
  for (const s of S2) { limb(hv([s * 3.6, 2.4, -1]), hv([s * 10, 3.6, -2.4]), 1.9, .25, 'hide', () => ({ s: .02 })); last().own = 1; cone(hv([s * 4.6, 2.5, -.2]), hv([s * 8.8, 3.3, -1.3]), 1.15, .15, 'white', () => ({ s: -.06 })); tuft(hv([s * 3.6, -1.6, .4]), ap(M, norm([s * .6, -.7, -.5])), 2.6, 1.1, 'white'); }
  eyes(hv, M, 2.9, .5, 3.7, 1.5, { lid: .05, tilt: .3, pup: 'dark', mat: 'eye' });
  if (kind) ell(hv([0, 2.6, 4.4]), [.9, 1.3, .6], M, 'petal', () => ({ s: .2 }));
  // 나뭇가지 뿔: 굵은 줄기에서 갈라지고 끝마다 꽃
  const G = 1 + kind * .2, bloom = (p, r) => { for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + p[0]; ell(add(p, ap(M, [Math.sin(a) * r * .8, Math.cos(a) * r * .8, .5])), [r * .68, r * .68, r * .5], M, 'petal', q => ({ s: .08 + q[1] * .08 })); } ell(add(p, ap(M, [0, 0, r * .75])), [r * .42, r * .42, r * .4], M, 'glow', () => ({ s: .15 })); };
  for (const s of S2) { const A = curve([[s * 1.9, 4, -.6], [s * 4.6, 8.4 * G, -2], [s * 9.2 * G, 12 * G, -2], [s * 10.6 * G, 17.6 * G, -.6]], 4).map(hv); rope(A, t => 1.25 * (1 - t) ** .6 + .3, 'wood', (q, t) => ({ s: Math.sin(Math.atan2(q[0], q[2]) * 3 + t * 20) * .1 }));
    const ends = [A.at(-1)]; for (const [i, d, l] of [[3, [s * .1, .8, 1], 5], [5, [-s * .35, 1, .1], 6.6], [7, [s * 1, .25, .4], 5.4], [9, [-s * .5, 1, .2], 5.6], ...(kind ? [[4, [s, -.1, .3], 5], [11, [s * 1, .6, 0], 5]] : [])]) { const e = add(A[i], ap(M, mul(norm(d), l * G))); limb(A[i], e, .8, .3, 'wood'); ends.push(e); }
    ends.forEach((e, i) => bloom(e, (i % 2 ? 1.5 : 1.95) * (1 + kind * .1))); for (const i of [2, 6, 10]) for (const k of S2) tuft(A[i], ap(M, norm([k, .5, .6])), 2, .7, 'leaf', k * .06, [0, 0, 0]); }
  for (let i = 0; i < 4; i++) tuft(at([(i - 1.5) * .7, H + 2.6, -10]), ap(Y, norm([(i - 1.5) * .3, .9, -.6])), 3, 1, i % 2 ? 'white' : 'hide');
  if (kind) for (let i = 0; i < 13; i++) { const t = (i / 12 - .5) * 4.4; bloom(at([Math.sin(t) * 5, H + 4.6 - Math.cos(t) * 2.6, 4 + Math.cos(t) * 4.4]), i % 2 ? 1.1 : 1.4); }
  return { Hd: M, hv };
};

/* ----- 코뿔소: 이끼 덮인 갑옷 살갗 ----- */
export const rhino = (kind) => (o) => {
  const { bob, Y, at, h, dy } = start(o), H = 8.8, F = FINE[kind], sk = lump(1.1, .26), fold = (v, m = .5) => q => ({ s: sk(q).s + (Math.abs(q[2] - v) < m ? -.24 : 0) }), L = 2.4;
  legs(o, Y, at, h, bob, { H, x: 4.7, zf: 5.8, zb: 6.6, r: [3.2, 2.3], mat: 'hide', foot: 'pad', tex: (u, v) => ({ h: 0, s: (cloud(u * 1.2 + 9, v * 1.2 + 9, 3) - .5) * .22 - ((v % 1 + 1) % 1 < .12 ? .14 : 0) }), l: L, F });
  ell(at([0, H + 1.8, -4.4]), [7.2, 7.2, 7.6], Y, 'hide', fold(4.4)); ell(at([0, H + 1.2, .6]), [6.6, 6.5, 5.6], Y, 'hide', q => ({ s: sk(q).s + (Math.abs((q[2] * .5 + 9) % 1 - .5) < .1 ? -.18 : 0) })); ell(at([0, H + 2.4, 5]), [7.3, 7.6, 5.2], Y, 'hide', fold(-2.6));
  for (const s of S2) studs([[4.6, 4.6, -6], [6, 2, -4], [5.6, 4, -2.6], [6.6, -.4, -6], [5.4, 5.2, 5], [6.8, 2.2, 5.6], [6.9, -.6, 4.4]].map(([x, y, z]) => at([s * x, H + 1.8 + y, z])), .85, Y, 'hide', .14);
  const [M, hv] = headAt(at, Y, [0, H + 2 + dy - Math.max(0, h) * 2, 11.4 + h * 2], h > 0 ? .3 : .1);
  ell(hv([0, 0, 0]), [6.1, 6, 5.8], M, 'hide', sk); limb(hv([0, -1, 3]), hv([0, -2.4, 9]), 4.5, 3.5, 'hide', q => ({ s: sk(q).s + (Math.sin(q[1] * 20) > .7 ? -.14 : 0) })); ell(hv([0, -4.2, 8]), [3.3, .8 + Math.max(0, h) * .7, 3.4], M, 'dark', () => ({ s: -.45 })); ell(hv([0, -5.3 - Math.max(0, h), 7]), [3, 1.4, 3.8], M, 'hide', () => ({ s: -.08 })); for (const s of S2) { ell(hv([s * 1.9, -1.6, 12]), [.75, .9, .5], M, 'dark', () => ({ s: -.5 })); limb(hv([s * 3.6, 4.4, -2]), hv([s * 6.2, 9.6, -2.6]), 1.9, .5, 'hide'); cone(hv([s * 3.9, 5.2, -1]), hv([s * 6, 8.8, -1.8]), 1.15, .25, 'snout', () => ({ s: -.1 })); limb(hv([s * 1.6, 2.5, 5]), hv([s * 5, 3.4, 3]), .9, 1, 'hide', () => ({ s: .05 })); }
  horn([[0, .6, 9.4], [0, 5.6, 11.6], [0, 11 + kind * 3, 11], [0, 14.6 + kind * 4, 9.6]].map(hv), 2.5, 'bone', 5); horn([[0, 2.4, 6], [0, 6, 6.8], [0, 8.4 + kind, 6]].map(hv), 1.7, 'bone', 3);
  eyes(hv, M, 3.9, .9, 3.9, 1.5, { lid: .25, tilt: .5, pup: 'dark', mat: 'eye' });
  // 등의 이끼 이불과 그 위에 자란 것
  for (const [x, y, z, rx0, rz0] of [[0, 8.4, -5, 5.4, 5], [0, 7.4, .4, 5, 3.6], [0, 9.2, 5, 5.2, 3.6]]) { ell(at([x, H + y - .7, z]), [rx0, 1.9, rz0], Y, 'moss', q => ({ s: (cloud(q[0] * 1.5 + 9, 3, q[2] * 1.5 + 9) - .5) * .44 })); for (let i = 0; i < 13; i++) { const a = i / 13 * PI * 2, p = at([x + Math.sin(a) * rx0 * .95, H + y - 1, z + Math.cos(a) * rz0 * .9]); tuft(p, ap(Y, norm([Math.sin(a), -.75, Math.cos(a) * .6])), 2.4 + rnd(i, z) * 2.4, .85, 'moss', i % 2 ? .08 : -.06, [0, -.3, 0]); } }
  for (const [x, y, z, r] of [[-2.4, 10, -5.4, 1.5], [1.6, 10.2, -3, 1.1], [2.6, 10.6, 5, 1.3], ...(kind ? [[-3, 10.8, 4, 2], [0, 10.6, -7, 1.9], [3.4, 9.4, -6.4, 1.5]] : [])]) { const a = at([x, H + y - 1, z]), b = at([x, H + y + 1.4 * r, z]); cone(a, b, .6 * r, .5 * r, 'bone'); ell(b, [1.5 * r, 1.05 * r, 1.5 * r], Y, 'cap', q => q[1] < -.1 ? { mat: 'bone', s: -.1 } : Math.hypot(q[0] + .3 * r, q[2] - .7 * r) < .35 * r ? { mat: 'white' } : null); }
  for (let i = 0; i < 12; i++) tuft(at([(rnd(i, 1) - .5) * 9, H + 8.4, 7.4 - i * 1.5]), ap(Y, norm([(rnd(i, 2) - .5) * .7, 1, -.1])), 2.4 + kind, .55, 'moss', .12);
  const w = Math.sin(o.ph) * 1.4; rope(curve([[0, H + 4, -11.4], [w, H + 1, -13.4], [w, H - 2, -13.4]], 3).map(at), [.9, .5], 'hide'); tuft(at([w, H - 2, -13.4]), [0, -1, 0], 2.6, .9, 'moss');
  if (kind) for (const s of S2) for (const [x, y, z] of [[6.6, 6, 6], [7, 4.4, -2], [6, 7, -7]]) prism(at([s * (x - 1), H + y - 1, z]), at([s * (x + 2.6), H + y + 5, z - 1]), 1.5, 'moss', .1);
  return { Hd: M, hv };
};

/* ----- 곰: 어깨와 등에 얼음이 돋았다 ----- */
export const bear = (kind) => (o) => {
  const { bob, Y, at, h, dy } = start(o), H = 9.2, F = FINE[kind], fur = pelt(.3), L = 2.9 * F;
  legs(o, Y, at, h, bob, { H, x: 4.5, zf: 5.6, zb: 6.2, r: [3.3, 2.5], mat: 'fur', foot: 'paw', tex: fur, l: L, F, nail: 'ice' });
  ell(at([0, H + 2, -3.4]), [7, 7, 8.2], Y, 'fur'); ell(at([0, H + 2.8, 4]), [7.2, 7.4, 6], Y, 'fur'); blend(2, 4); wear(fur, 20 / F, L, .5, along.back);
  const [M, hv] = headAt(at, Y, [0, H + 5 + dy, 11 + h * 2], h > 0 ? -.1 : .08), j = h > 0 ? 2.8 : .3;
  hide(hv([0, 0, 0]), [6.8, 6.3, 6], M, 'fur', fur, 17 / F, L * .9, .28, along.back, null, q => q[2] > 4.6); limb(hv([0, -1.4, 3.6]), hv([0, -2, 7.8]), 3.4, 2.4, 'white', lump()); ell(hv([0, -.8, 9.6]), [1.8, 1.25, 1], M, 'dark', q => q[1] > .5 ? { s: .5 } : { s: -.1 }); ell(hv([0, -3.8 - j * .3, 6.4]), [2.2, .5 + j * .45, 2.6], M, j > 1 ? 'ruby' : 'dark', () => ({ s: -.4 })); limb(hv([0, -4.2, 3]), hv([0, -4 - j, 7]), 2.3, 1.5, 'white', () => ({ s: -.08 }));
  for (const s of S2) { ell(hv([s * 4.7, 5, -1]), [2.3, 2.4, 1.5], M, 'fur', q => q[2] > .5 && Math.hypot(q[0], q[1]) < 1.4 ? { mat: 'snout', s: -.1 } : null); cone(hv([s * 1.6, -3.2, 7.4]), hv([s * 1.7, -5.2 - kind * .6, 7.6]), .6, .08, 'white', () => ({ s: .3 })); if (j > 1) cone(hv([s * 1.2, -3.8 - j, 7]), hv([s * 1.3, -2.2 - j, 7.2]), .5, .08, 'white', () => ({ s: .3 })); for (const [y, z, l] of [[.4, -.4, 3.4], [-1.8, .4, 4], [-3.8, 1, 3.4]]) tuft(hv([s * 5.2, y, z]), ap(M, norm([s * .8, -.5, -.6])), l, 1.5, 'fur', .05); limb(hv([s * 1.3, 2.2, 5.2]), hv([s * 4.6, 3.3, 3.6]), .8, .8, 'fur', () => ({ s: .06 })); }
  eyes(hv, M, 2.9, .8, 4.9, 1.4, { lid: .25, tilt: .5, pup: 'dark', mat: 'glow' });
  for (const [x, y, z, l, r, a] of [[-3.4, 9, 4, 7, 1.9, -.35], [3.4, 9, 4, 7.6, 1.9, .35], [0, 9.6, 2, 9.4, 2.2, 0], [-5.4, 7, 2.4, 5, 1.5, -.7], [5.4, 7, 2.4, 5, 1.5, .7], [-2, 8.6, -2, 6, 1.7, -.2], [2.2, 8.4, -4, 6.4, 1.7, .25], [0, 8, -7, 5, 1.5, 0], ...(kind ? [[-6.6, 6.6, 5, 7.6, 1.9, -1], [6.6, 6.6, 5, 7.6, 1.9, 1], [-5, 7, -5, 6, 1.6, -.6], [5, 7, -6, 6, 1.6, .6]] : [])]) prism(at([x, H + y - 2, z]), at([x + a * l, H + y + l, z - l * .35]), r, 'ice', x < 0 ? .05 : -.03);
  for (const s of S2) for (let i = 0; i < 3; i++) prism(hv([s * (2 + i), 5.6 - i, -2 - i * .8]), hv([s * (2.6 + i * 1.7), 9.4 - i * 1.3 + kind * 2, -4 - i]), 1, 'ice');
  for (let i = 0; i < 6; i++) tuft(at([(i - 2.5) * .7, H + 4, -11]), ap(Y, norm([(i - 2.5) * .2, .2, -1])), 2.4, 1.1, 'fur');
  if (kind) for (let i = -3; i < 4; i++) prism(hv([i * 1.4, -5 + Math.abs(i) * .4, 2.6]), hv([i * 1.7, -9 + Math.abs(i) * 1, 3]), .85, 'ice', .05);   // 수염처럼 얼어붙은 턱
  return { Hd: M, hv };
};

/* ----- 그리핀: 독수리의 머리와 날개, 사자의 몸 ----- */
export const griffin = (kind) => (o) => {
  const { bob, Y, at, h, dy } = start(o), H = 10.4, F = FINE[kind], fur = pelt(.24), pl = plumes(.32), L = 2.5 * F;
  legs(o, Y, at, h, bob, { H, x: 3.9, zf: 5.8, zb: 6, r: [2.7, 1.6], mat: 'fur', foot: 'talon', tex: fur, l: L, F });
  ell(at([0, H + .4, -3.6]), [4.8, 4.9, 7.4], Y, 'fur'); ell(at([0, H + 1.2, 3.4]), [5.4, 5.8, 5.4], Y, 'fur'); blend(2, 3); wear(fur, 17 / F, L, .32, along.back);
  const [M, hv] = headAt(at, Y, [0, H + 9.6 + dy, 7.6 + h * 2.4], h > 0 ? .2 : .04);
  limb(at([0, H + 1.6, 5]), hv([0, -1, -.6]), 5.6, 4.6, 'white', null, pl, 18 / F, 2 * F, .4); for (let i = 0; i < 11; i++) { const a = (i / 10 - .5) * 3.6, x = Math.sin(a), z = Math.cos(a); tuft(at([x * 5, H + 3.4, 4.6 + z * 4.4]), ap(Y, norm([x * .5, -1, z * .4])), 4, 1.4, i % 2 ? 'white' : 'feather', .04, [0, .05, 0]); }
  hide(hv([0, .4, 0]), [5.6, 5.3, 5.5], M, 'white', pl, 18 / F, 1.7 * F, .22, along.back, null, q => q[2] > 3.6); beak(hv, M, h, 1.05);
  for (const s of S2) { limb(hv([s * 2.8, 3.6, -1.2]), hv([s * 5.6, 10 + kind, -3.6]), 1.7, .2, 'feather'); cone(hv([s * 3, 4.2, -.2]), hv([s * 5.2, 8.6, -2.6]), .9, .1, 'dark'); limb(hv([s * 1, 2.6, 5.2]), hv([s * 5, 4.1, 3.2]), .85, .9, 'feather', () => ({ s: .02 })); }
  eyes(hv, M, 2.9, 1.2, 4.5, 1.65, { lid: .32, tilt: .6, mat: 'eye', pup: 'dark' });
  for (let i = 0; i < 5; i++) tuft(hv([0, 5.4 - i * .9, .4 - i * 1.4]), ap(M, norm([0, 1, -.9])), 4.4 + kind * 1.4, 1.1, 'feather', i % 2 ? .08 : -.05);
  pinions(at, Y, [3.6, H + 4.4, .6], .86 + Math.sin(o.ph) * .1 + h * .22, 24 + kind * 2, ['feather', 'mark', 'white'], F, { back: 5 });
  const w = Math.sin(o.ph) * 2, tl = curve([[0, H + 1.4, -10.4], [w * .4, H - .6, -14], [w, H + 2, -17], [w * 1.2, H + 6.6, -17]], 3).map(at); rope(tl, [1.1, .7], 'fur'); for (let i = 0; i < 6; i++) tuft(tl.at(-1), ap(Y, norm([Math.sin(i * 1.1) * .6, 1, Math.cos(i * 1.1) * .6])), 3.6, 1, 'feather', i % 2 ? .06 : -.06, [0, .1, 0]);
  if (kind) { diadem(hv, 3.8, 5, 7, 'gold', 4.6); for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2.8, x = Math.sin(a), z = Math.cos(a); ell(at([x * 6.2, H + 2.4 + Math.abs(a) * 1.3, 5 + z * 5.4]), [1.3, 1.7, .8], Y, 'gold', q => Math.hypot(q[0], q[1]) < .7 ? { mat: 'ruby', s: .1 } : null); } }
  return { Hd: M, hv };
};

/* ----- 불새: 깃 끝이 모두 불꽃이고 긴 꼬리가 셋 ----- */
export const firebird = (kind) => (o) => {
  const f = o.a ? [0, 1, .45, -.3, .2][o.a] : Math.sin(o.ph) * .55 + .35, [Y0, at0, h] = frame(o, 15 - Math.sin(o.ph) * 1.4 - (o.a > 1 && o.a < 4 ? 3 : 0)), P = rx(h > 0 ? .2 : -.24), Y = mm(Y0, P), at = v => at0(ap(P, v)), F = FINE[kind], pl = plumes(.3);
  hide(at([0, 0, -.6]), [4.9, 5.6, 6.6], Y, 'feather', pl, 16 / F, 1.9 * F, .36, along.back, q => q[1] < -.6 && q[2] > -2 ? { mat: 'glow', s: -.1 } : null);
  const [M, hv] = headAt(at, Y, [0, 8, 4.6], .14); limb(hv([0, -.4, -.4]), at([0, 2, 2.2]), 3.9, 4.4, 'feather', q => q[2] < -.6 ? { mat: 'glow', s: -.1 } : null, pl, 14 / F, 1.7 * F, .32); hide(hv([0, .6, 0]), [5.2, 5, 5.1], M, 'feather', pl, 17 / F, 1.6 * F, .2, along.back, null, q => q[2] > 3.3); beak(hv, M, h, .92);
  for (const s of S2) { limb(hv([s * 1, 2.5, 4.9]), hv([s * 4.8, 4, 3]), .8, .85, 'glow', () => ({ s: .1 })); const lg = at([s * 2.2, -4.6, .6]), ft = at([s * 2.4, -9, 1.6 + Math.max(0, h) * 4]); limb(lg, ft, 1.1, .8, 'gold', q => ({ s: Math.sin(q[1] * 24) > .3 ? -.14 : .06 })); for (const k of [-1, 0, 1]) { const t = add(ft, ap(Y, [k * 1.3, -.7, 1.7])); cone(ft, t, .7, .55, 'gold'); claw(t, add(t, ap(Y, [k * .5, -1.5, 1])), .42, 'dark'); } }
  eyes(hv, M, 2.7, 1.1, 4.2, 1.6, { lid: .3, tilt: .6, mat: 'white', pup: 'dark' });
  for (let i = 0; i < 5 + kind * 2; i++) { const k = i - (4 + kind * 2) / 2, c = curve([[k * .5, 4.4, -.6], [k * 1.1, 8.4, -2.4], [k * 1.9 + Math.sin(o.ph + i) * .6, 12.6 + kind * 2 - Math.abs(k), -4.6]], 3).map(hv); rope(c, t => .8 - t * .4, 'feather'); ell(c.at(-1), [1.35, 1.9, 1], M, 'feather', q => Math.hypot(q[0], q[1]) < .8 ? { mat: 'glow', s: .1 } : null); }
  pinions(at, Y, [3.2, 2, .6], f, 25 + kind * 2, ['feather', 'feather', 'glow'], F, { tip: 'feather' });
  for (const s of S2) for (let i = 0; i < 7; i++) { const t = i / 6, l = (25 + kind * 2) * (1 - t * .5), a = f - t * .95; blaze(at([s * (3.2 + Math.cos(a) * l * .9), 2 + Math.sin(a) * l * .9, -2 - t * 4]), ap(Y, norm([s * Math.cos(a), Math.sin(a) + .2, -.3])), 6.4 + (i % 2) * 2, 1.7, o.ph + i, 'feather'); }
  for (const s of [-1, 0, 1]) { const w = Math.sin(o.ph + s) * 1.6, c = curve([[s * 1.2, -1, -6.4], [s * 3.6 + w * .4, -3.6, -11], [s * 6.4 + w, -7.4 + Math.abs(s) * 1, -15], [s * 8 + w * 1.4, -7.6 + Math.abs(s) * 3, -19]], 4).map(at); rope(c, t => 1.5 - t * .7, 'feather', (q, t) => Math.abs(q[0]) < .3 ? { mat: 'glow' } : null); for (let i = 2; i < c.length; i++) for (const k of S2) blaze(c[i], norm(add(norm(sub(c[i], c[i - 1])), ap(Y, [k * .7, .3, 0]))), 4.2, 1.2, o.ph + i, 'feather'); ell(c.at(-1), [2.4, 2.6, 1.6], Y, 'feather', q => { const r = Math.hypot(q[0], q[1]); return r < .9 ? { mat: 'dark', s: -.1 } : r < 1.7 ? { mat: 'glow', s: .1 } : null; }); }
  if (kind) for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 3, x = Math.sin(a), z = Math.cos(a); ell(at([x * 4.9, 3.6 + Math.abs(a) * .6, 1.6 + z * 4.2]), [1, 1.4, .8], Y, 'gold', q => Math.hypot(q[0], q[1]) < .6 ? { mat: 'ruby', s: .1 } : null); }
  return { Hd: M, hv };
};

/* ----- 나비: 커다란 날개의 눈알 무늬 ----- */
export const moth = (kind) => (o) => {
  const f = o.a ? [0, .75, -.1, .1, .4][o.a] : .3 + Math.sin(o.ph) * .38, [Y, at, h] = frame({ ...o, yaw: Math.atan2(Math.sin(o.yaw) * .5, Math.cos(o.yaw)) }, 15 - Math.sin(o.ph) * 1.2), F = FINE[kind], fur = pelt(.3), G = 1.12 + kind * .12;
  // 날개: 얇은 판에 맥, 눈알 무늬, 짙은 테두리
  const lobe = (s, c, r, ang, spot, sh) => { const m = mm(mm(Y, ry(s * f)), rz(s * ang)); ell(at([s * Math.cos(f) * c[0] * G, c[1] * G, -1.4 - Math.sin(f) * c[0] * G]), [r[0] * G, r[1] * G, .75], m, 'wing', q => { const x = s * q[0] / r[0] / G, y = q[1] / r[1] / G, d = Math.hypot(x, y), g = Math.atan2(y, x + 1.15), e = Math.hypot(q[0] * s - spot[0] * G, q[1] - spot[1] * G) / spot[2] / G; if (e < 1) return e < .34 ? { mat: 'dark', s: -.3, bare: 1 } : e < .5 ? { mat: 'white', s: .2, bare: 1 } : e < .8 ? { mat: 'glow', s: .05, bare: 1 } : { mat: 'dark', s: -.1, bare: 1 }; if (d > .88) return Math.sin(Math.atan2(y, x) * 17) > .45 && d < .96 ? { mat: 'glow', s: .15 } : { mat: 'dark', s: d > .96 ? .1 : -.02 }; return Math.abs(Math.sin(g * 9)) < .17 ? { s: sh - .2 } : { s: sh + .3 - d * .26 + Math.sin(d * 24) * .03 }; }); last().own = 1; };
  for (const s of S2) { lobe(s, [10.4, 7.4], [10.6, 7.4], .5, [3.2, .6, 3.1], .05); lobe(s, [8, -5], [7.4, 6.2], -.45, [1.6, -.8, 2.3], -.06); const a = -.2; for (const [x, y, l] of [[12.5, -9, 6.5], ...(kind ? [[9, -11, 6]] : [])]) { const b = [s * Math.cos(f) * x * G, y * G, -1.6 - Math.sin(f) * x * G]; rope(curve([b, add(b, [s * 1.4, -l * .6 * Math.sign(-y || 1) * (y > 0 ? -1 : 1), -.6]), add(b, [s * (2 + Math.sin(o.ph)), (y > 0 ? 1 : -1) * l, -1.6])], 3).map(at), t => 1.5 - t * .9, 'wing', () => ({ s: -.08 })); } }
  hide(at([0, -5.6, -1.4]), [3, 6, 3], mm(Y, rx(.3)), 'fur', plates(.3, 0), 10, 1.7, .25, along.up, q => Math.abs(Math.sin(q[1] * 1.6)) < .3 ? { mat: 'mark' } : null); hide(at([0, 1.2, 0]), [4.1, 4.5, 3.9], Y, 'mark', fur, 13 / F, 2.1 * F, .4, along.down);
  for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; tuft(at([Math.sin(a) * 2.6, 4.4, Math.cos(a) * 2.4]), ap(Y, norm([Math.sin(a), -.2, Math.cos(a)])), 3.6, 1.35, 'mark', i % 2 ? .1 : -.04, [0, -.3, 0]); }
  const [M, hv] = headAt(at, Y, [0, 8.4, 1.6 + Math.max(0, h) * 1.5], 0); hide(hv([0, 0, 0]), [5.6, 5, 4.8], M, 'mark', fur, 14 / F, 2 * F, .22, along.back, null, q => q[2] > 2.4);
  if (!o.back) for (const s of S2) ell(hv([s * 2.9, .2, 3.2]), [2.5, 2.9, 1.7], mm(M, ry(s * .45)), 'dark', q => q[2] < .2 ? { s: -.3 } : Math.hypot(q[0] + .6, q[1] - 1) < .7 ? { mat: 'white', s: .5, bare: 1 } : Math.hypot(q[0] - .5, q[1] + 1.1) < .55 ? { mat: 'glow', s: .1, bare: 1 } : { s: (Math.sin(q[0] * 6) * Math.sin(q[1] * 6) > .5 ? .18 : -.12), bare: 1 }); rope(curve([[0, -2, 4], [0, -3.2, 5.4], [.8, -4.4, 4.8], [.4, -3.6, 4.3]], 3).map(hv), [.45, .3], 'dark');
  for (const s of S2) { const A = curve([[s * 1.5, 3.8, 1], [s * 3.4, 8, 2], [s * 7, 11 + Math.sin(o.ph + s) * .5, 1.6]], 4).map(hv); rope(A, [.5, .3], 'dark', () => ({ s: .2 })); for (let i = 2; i < A.length; i++) for (const k of S2) cone(A[i], add(A[i], ap(M, [s * 1.1 * (k > 0 ? 1 : .1), k * 1.5, .3])), .38, .1, 'mark', () => ({ s: .1 })); for (let i = 0; i < 2; i++) rope(curve([[s * 2, 0 - i * 2, 3], [s * 4, -2 - i * 2, 5 + Math.max(0, h) * 3], [s * 3, -5 - i * 2, 5.4 + Math.max(0, h) * 4]], 2).map(at), [.6, .35], 'dark', () => ({ s: .15 })); }
  if (kind) { for (const s of S2) for (const [x, y] of [[2.2, 4], [3.6, 3]]) prism(hv([s * x, y, -.6]), hv([s * (x + 1.4), y + 5.4, -2.4]), .95, 'glow'); prism(hv([0, 3.6, 2.4]), hv([0, 8, 2]), 1.1, 'glow'); }
  return { Hd: M, hv };
};

/* ----- 사마귀: 커다란 낫 두 자루 ----- */
export const mantis = (kind) => (o) => {
  const { Y, at, h } = start(o, .4), F = FINE[kind], sh = lump(.7, .16), sway = Math.sin(o.ph) * .5, G = 1 + kind * .15;
  for (const s of S2) for (let i = 0; i < 2; i++) { const p = Math.sin(o.ph + i * PI + (s > 0 ? PI : 0)), l = Math.max(0, p) * 2.2, z = 2 - i * 5, a = at([s * 2, 9, z]), k = at([s * 9.4, 13, z * 1.3 - 1]), m = at([s * 12, 5 + l * .6, z * 1.9 - 1 + p]), e = at([s * 13.6, .5 + l, z * 2.2 - 1 + p * 1.6]); limb(a, k, 1.15, .85, 'shell', () => ({ s: .02 })); ell(k, [1.15, 1.15, 1.15], Y, 'mark'); limb(k, m, .85, .6, 'shell'); cone(m, e, .6, .25, 'mark'); for (const t of [.3, .6]) cone(mix(k, m, t), add(mix(k, m, t), ap(Y, [s * 1.3, .5, 0])), .35, .06, 'mark'); }
  hide(at([0, 8.8, -6.6]), [3.9, 3.6, 8.6], mm(Y, rx(.12)), 'belly', plates(.28, 0), 10, 2.1, .3, along.back);
  for (const s of S2) { const m = mm(mm(Y, rx(.16)), rz(s * -.5)); ell(at([s * 1.9, 11.6, -7.6]), [3, .8, 9.6], m, 'shell', q => ({ s: Math.abs(q[0] - s * .3) < .2 ? .22 : Math.abs(((q[0] * 1.2 + q[2] * .5) % 1 + 1) % 1 - .5) < .09 ? -.16 : .03 })); last().own = 1; }   // 잎사귀 같은 겉날개
  limb(at([0, 9.6, -1]), at([0, 18 + sway, 4.4 + h]), 2.3, 2.1, 'shell', q => ({ s: Math.abs(q[0]) < .35 ? .18 : sh(q).s }));
  const [M, hv0] = headAt(at, Y, [0, 22 + sway, 7 + h * 2], .18), hv = v => hv0(mul(v, 1.32));
  ell(hv([0, 0, 0]), [7.2, 4.9, 4.7], M, 'shell', q => ({ s: sh(q).s + (Math.abs(q[0]) < .3 && q[1] > 0 ? -.2 : 0) })); limb(hv([0, -1, 1]), hv([0, -5.2, 3]), 3.9, 1.5, 'shell', sh);
  for (const s of S2) { ell(hv([s * 4.6, 1.4, 1]), [3.5, 4.1, 3.3], mm(M, rz(-s * .35)), 'eye', q => o.back ? { s: 0 } : Math.hypot(q[0] + 1, q[1] - 1.7) < .9 ? { mat: 'white', s: .5, bare: 1 } : Math.hypot(q[0] + s * .6, q[1] + .1) < 1.15 && q[2] > 0 ? { mat: 'dark', s: -.6, bare: 1 } : { s: .2 - q[1] * .07 + (Math.sin(q[0] * 7) * Math.sin(q[1] * 7) > .6 ? -.1 : 0), bare: 1 }); rope(curve([[s * 1.3, 3.2, 1], [s * 3.4, 7, 2], [s * 7, 8 + Math.sin(o.ph + s) * .6, 1]], 4).map(hv), [.45, .2], 'mark'); horn([[s * .8, -4.8, 3], [s * 1.9, -6.4, 4], [s * .5, -7.6, 4.2]].map(hv), .7, 'bone', 2); }
  // 낫: 위팔, 가시 돋은 아래팔, 휘어진 날
  for (const s of S2) { const r = h < 0 ? -1 : h, a = at([s * 2.2, 16.4 + sway, 4]), e = at([s * 8.4, 13 + (h < 0 ? 4 : 0), 9 + r * 2]), w = at([s * (10 - Math.max(0, r) * 2), 22 * G - Math.max(0, r) * 7, 9 + r * 7]); limb(a, e, 1.7, 1.5, 'shell', sh); ell(e, [1.7, 1.7, 1.7], Y, 'mark'); limb(e, w, 1.5, 2, 'shell', sh); for (let i = 1; i < 6; i++) { const q = mix(e, w, i / 6); cone(q, add(q, ap(Y, [-s * 1.1, -.6, 2.6])), .55, .08, 'bone', () => ({ s: .15 })); }
    const R = Math.max(0, r), B = curve([w, add(w, ap(Y, [-s * .6, 3.4 * G - R * 2, 3 + R])), add(w, ap(Y, [-s * 2, 1.6 - R * 5, 7.4 * G])), add(w, ap(Y, [-s * 3, -5.4 * G - R * 4, 8.4 * G]))], 4); rope(B, t => 1.9 * G * (1 - t) ** .6 + .15, 'shell', (q, t) => t > .12 && q[2] < .25 ? { mat: 'bone', s: .06 } : { s: -.06 }); for (let i = 3; i < 10; i += 2) cone(B[i], add(B[i], ap(Y, [0, -2, -1.4])), .5, .08, 'bone'); }
  if (kind) for (const s of S2) { horn([[s * 2.4, 3, -.6], [s * 4.4, 7, -2.4], [s * 3.6, 11, -3.6]].map(hv), 1.3, 'bone', 4); for (let i = 0; i < 3; i++) horn([[s * 1.4, 12 + i * 2.4, -1 + i * 1.6], [s * 3.4, 14 + i * 2.6, -3.4 + i * 1.4], [s * 4, 17 + i * 2.6, -5.4 + i]].map(at), 1, 'bone', 3); }
  return { Hd: M, hv };
};

/* ----- 거북: 등에 결정 산이 솟았다 ----- */
export const tortoise = (kind) => (o) => {
  const { bob, Y, at, h, dy } = start(o, .4), F = FINE[kind], sc = scales(.3);
  legs(o, Y, at, h, bob, { H: 6.8, x: 7, zf: 6, zb: 6.6, r: [2.9, 2.5], mat: 'skin', foot: 'pad', tex: sc, l: 1.7 * F, F, step: 2.6 });
  ell(at([0, 6.6, -1]), [8.8, 3.4, 9.6], Y, 'bone', q => ({ s: (q[2] * .4 + 20) % 1 < .12 ? -.2 : -.04 })); ell(at([0, 8.6, -1]), [10.4, 7.6, 11], Y, 'stone', null); rock(3.6, .5, 'ice', .62);
  for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2, x = Math.sin(a), z = Math.cos(a); ell(at([x * 10.2, 7 - (i % 2) * .3, z * 10.8 - 1]), [2.1, 1.5, 2.1], Y, 'stone', q => ({ s: i % 2 ? .1 : -.04 })); }
  const peaks = [[0, 0, 11, 3, 0, 0], [-4, 2, 8, 2.3, -.3, .1], [4.2, 1.4, 8.6, 2.3, .32, 0], [-2.4, -5, 8, 2.2, -.2, -.3], [3, -5.4, 7, 2, .25, -.35], [0, 5.4, 6.4, 1.9, 0, .35], [-7, -1.4, 5, 1.7, -.7, 0], [7.2, -2, 5, 1.7, .7, 0], [-5.4, 5.4, 4, 1.4, -.5, .4], [5.6, 5, 4, 1.4, .5, .4]];
  for (const [x, z, l, r, a, b] of peaks) { const y = 8.6 + 7.4 * Math.sqrt(Math.max(0, 1 - (x / 10.4) ** 2 - (z / 11) ** 2)), g = l * (1 + kind * .3); prism(at([x, y - 2, z - 1]), at([x + a * g, y + g, z - 1 + b * g]), r, 'ice', x < 0 ? .06 : -.04); for (const s of S2) prism(at([x + s * r * .8, y - 1.4, z - .6]), at([x + s * (r * 1.3 + a), y + g * .42, z + .2 + b * g * .4]), r * .55, 'ice', s * .05); }
  const out = h < 0 ? -2.4 : h * 2.6, [M, hv] = headAt(at, Y, [0, 9.4 + dy * .4 + Math.sin(o.ph) * .3, 14 + out], .04), j = h > 0 ? 2.2 : 0;
  limb(at([0, 7.6, 6]), hv([0, -1, -1.6]), 3.7, 3.4, 'skin', null, sc, 12 / F, 1.8 * F, .2); hide(hv([0, 0, 0]), [5.3, 4.9, 5.4], M, 'skin', sc, 15 / F, 1.8 * F, .18, along.back, null, q => q[2] > 2.6);
  limb(hv([0, .2, 2.6]), hv([0, -.8, 6.4]), 3.7, 2.4, 'skin', q => q[1] > .7 ? { mat: 'bone' } : lump()(q)); cone(hv([0, -.4, 7]), hv([0, -3.2, 8.6]), 1.5, .2, 'bone', () => ({ s: .06 })); ell(hv([0, -2.5 - j * .3, 4]), [3.2, .45 + j * .4, 3.6], M, j ? 'ruby' : 'dark', () => ({ s: -.45 })); ell(hv([0, -3.6 - j, 3]), [3.3, 1.5, 4], M, 'bone', () => ({ s: -.06 })); for (const s of S2) { ell(hv([s * .9, .9, 7.8]), [.4, .45, .5], M, 'dark', () => ({ s: -.5 })); limb(hv([s * 1.5, 2.8, 4.2]), hv([s * 4.6, 3.3, 2]), .95, 1, 'skin', () => ({ s: .06 })); }
  eyes(hv, M, 3.1, 1, 3.9, 1.55, { lid: .25, tilt: .35, pup: 'dark', mat: 'eye' }); for (const s of S2) prism(hv([s * 2.4, 3.6, -1]), hv([s * 3.8, 7 + kind * 2.4, -3]), 1.05, 'ice'); if (kind) prism(hv([0, 3.8, 1]), hv([0, 9, -.6]), 1.3, 'ice', .05);
  const w = Math.sin(o.ph) * 1.4; rope(curve([[0, 6, -10.6], [w, 4.4, -13.6], [w * 1.6, 4.4, -16]], 3).map(at), t => 2 - t * 1.5, 'skin', null, sc, 9, 1.7, .15); if (kind) for (const s of S2) for (let i = 0; i < 3; i++) prism(at([s * 9.4, 6.4, 5 - i * 5]), at([s * 14.6, 8.8, 5.6 - i * 5.6]), 1.5, 'ice');
  return { Hd: M, hv };
};

/* ----- 괴물 잔: 이빨 난 황금 잔 ----- */
export const chalice = (kind) => (o) => {
  const hop = Math.abs(Math.sin(o.ph)) * 3.2, [Y, at0, h] = frame(o, hop), lean = rx(h * .28 + Math.sin(o.ph) * .05), T = mm(Y, lean), at = v => at0(ap(lean, v)), rr = (q, n = 8) => Math.sin(Math.atan2(q[0], q[2]) * n), j = h > 0 ? 1.5 : h < 0 ? .5 : .9;
  ell(at([0, 1.3, 0]), [7.2, 1.4, 6.9], T, 'gold', q => ({ s: rr(q, 12) * .1 })); ell(at([0, 2.6, 0]), [5.4, 1.5, 5.2], T, 'gold', q => ({ s: q[1] > .7 ? .12 : 0 })); rope([[0, 2.6, 0], [0, 4.6, 0], [0, 6.6, 0], [0, 9, 0]].map(at), t => 2.6 - Math.sin(t * PI) * 1, 'gold', q => ({ s: rr(q, 5) * .14 })); ell(at([0, 5.8, 0]), [2.7, 1.5, 2.7], T, 'gold', q => Math.abs(q[1]) < .7 && rr(q, 4) > .5 ? { mat: 'ruby', s: .1 } : { s: .1 }); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; ell(at([Math.sin(a) * 6, 2.3, Math.cos(a) * 5.8]), [.75, .6, .75], T, i % 2 ? 'ruby' : 'wine', () => ({ s: .12 })); }
  // 잔의 배: 세로 골과 새긴 띠
  ell(at([0, 15.4, 0]), [8.7, 8.8, 8.4], T, 'gold', q => { const k = rr(q, 9); return { s: Math.abs(q[1] - 4.6) < .3 || Math.abs(q[1] + 4.6) < .28 ? -.24 : q[1] < -4.6 ? k * .16 : (Math.abs(k) < .12 ? -.06 : 0) + (q[1] > 4.6 ? .1 : 0) }; });
  ell(at([0, 22.4, 0]), [8.8, 1.5, 8.5], T, 'gold', q => ({ s: .1 + rr(q, 16) * .06 })); ell(at([0, 22.9, 0]), [7.5, 1.5, 7.2], T, 'wine', q => ({ s: Math.sin(Math.hypot(q[0], q[2]) * 2 - o.ph) * .1 + .04 }));
  for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; ell(at([Math.sin(a) * 8.6, 22.2, Math.cos(a) * 8.3]), [1.05, 1.05, 1.05], T, 'gold', () => ({ s: .14 })); }
  // 넘쳐흐르는 것과 거품
  for (const [a, l] of [[1, 7], [-.95, 5], [2.3, 8], [-2.4, 7], [3.1, 5.4]]) { const x = Math.sin(a), z = Math.cos(a); rope(curve([[x * 7, 23.2, z * 6.8], [x * 9.2, 22.8, z * 8.9], [x * 9.6, 22 - l * .5, z * 9.3], [x * 9, 22 - l, z * 8.7]], 3).map(at), t => 1.3 - t * .2, 'wine', () => ({ s: .08 })); ell(at([x * 9, 22 - l, z * 8.7]), [1.5, 1.8, 1.5], T, 'wine', q => q[0] < -.3 && q[1] > .3 ? { s: .4 } : null); }
  for (let i = 0; i < 7 + kind * 3; i++) { const t = (i * .37 + o.ph * .16) % 1, a = i * 2.4; ell(at([Math.sin(a) * 4.6, 23.6 + t * 5, Math.cos(a) * 4.4]), [1.5 - t * .8, 1.5 - t * .8, 1.5 - t * .8], T, 'wine', q => q[0] < 0 && q[1] > .2 ? { mat: 'white', s: .3 } : { s: .12 }); }
  if (!o.back) { // 얼굴: 성난 눈과 이빨 난 큰 입, 긴 혀
    for (const s of S2) { ell(at([s * 3.3, 18.3, 6.9]), [2.8, 2.6, 1.6], T, 'gold', () => ({ s: -.12 })); limb(at([s * .9, 19.7, 8.9]), at([s * 6, 21.4, 6.6]), .95, 1, 'gold', () => ({ s: .1 })); } eyes(at, T, 3.3, 18.2, 7.8, 1.95, { mat: 'eye', slit: .3, lid: .2, tilt: .5 });
    ell(at([0, 12.6, 7.2]), [6, 1.4 + j * 1.5, 2], T, 'dark', () => ({ s: -.6 })); for (const s of S2) rope(curve([[0, s > 0 ? 14.6 + j : 10.6 - j, 9], [3.8, s > 0 ? 14.4 + j * .7 : 11 - j * .8, 8.2], [6.4, 12.9, 6.2]], 3).flatMap((p) => [p]).map(at), [.8, .6], 'gold', () => ({ s: .12 })), rope(curve([[0, s > 0 ? 14.6 + j : 10.6 - j, 9], [-3.8, s > 0 ? 14.4 + j * .7 : 11 - j * .8, 8.2], [-6.4, 12.9, 6.2]], 3).map(at), [.8, .6], 'gold', () => ({ s: .12 }));
    for (let i = -3; i <= 3; i++) { const x = i * 1.5, z = 9 - i * i * .22; cone(at([x, 14.3 + j * (1 - Math.abs(i) * .12), z]), at([x, 12.2 + j * .5 + Math.abs(i) * .16 - (Math.abs(i) === 2 ? 1 : 0), z + .4]), .85, .1, 'white', () => ({ s: .25 })); cone(at([x + .7, 10.9 - j * (1 - Math.abs(i) * .12), z]), at([x + .7, 12.6 - j * .5, z + .3]), .7, .1, 'white', () => ({ s: .15 })); }
    const w = Math.sin(o.ph) * 1.4; rope(curve([[0, 11.6, 7], [w * .4, 11, 11 + Math.max(0, h) * 4], [w, 7.8 + Math.max(0, h) * 3, 12.6 + Math.max(0, h) * 7], [w * 1.5, 6.4 + Math.max(0, h) * 4, 11 + Math.max(0, h) * 11]], 4).map(at), t => 1.9 - t * .9, 'ruby', q => ({ s: Math.abs(q[0]) < .25 ? -.2 : .08 })); }
  for (const s of S2) { const w = Math.sin(o.ph + s) * .8, H = curve([[s * 8, 19.6, 0], [s * 13, 21 + w, 1], [s * 14.4, 16 + w, 2 + h * 2], [s * 11.4, 12 + w, 2 + h * 3], [s * 8, 12.4, 0]], 4).map(at); rope(H, [1.35, 1.2], 'gold', (q, t) => ({ s: Math.sin(t * 40) > .6 ? -.16 : .06 })); ell(H[5], [1.5, 1.5, 1.5], T, 'ruby', () => ({ s: .12 })); }   // 팔처럼 생긴 손잡이
  studs([[-7.6, 15, 3.6], [7.6, 15, 3.6], [-7.7, 15, -3.4], [7.7, 15, -3.4], [0, 15, -8.2], [-4.4, 15, -7], [4.4, 15, -7]].map(at), 1.05, T, 'wine');
  if (kind) { for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2, x = Math.sin(a), z = Math.cos(a); horn([[x * 8.4, 22.6, z * 8.2], [x * 10.6, 25.4, z * 10.2], [x * 10, 29.4, z * 9.6]].map(at), 1.4, 'gold', 2); ell(at([x * 9.2, 23.6, z * 9]), [.95, .95, .95], T, i % 2 ? 'ruby' : 'wine', () => ({ s: .15 })); } for (const s of S2) horn([[s * 7.6, 20, 2], [s * 12, 24.6, 2.4], [s * 12.4, 30, 4]].map(at), 2, 'bone', 5); }
  return { Hd: T, hv: at };
};

/* ----- 복어: 부풀면 가시가 선다 ----- */
export const puffer = (kind) => (o) => {
  const g = o.a ? [0, .9, 1.2, 1.16, 1.05][o.a] : 1 + Math.sin(o.ph) * .03, [Y, at, h] = frame(o, 13 + Math.sin(o.ph) * 1.2), F = FINE[kind], R = 8.6 * g, sp = o.a > 1 ? 1.35 : 1;
  ell(at([0, 0, 0]), [R * 1.04, R * .96, R], Y, 'skin', q => { const c = cloud(q[0] * .42 + 9, q[1] * .42 + 9, q[2] * .42 + 9), b = q[1] + Math.sin(q[0] * .9) * .5; if (b < -1.4) return { mat: 'white', s: b > -2 ? -.1 : (cloud(q[0] + 9, q[1] + 9, q[2] + 9) - .5) * .12 }; return c > .64 && b > -.4 ? { mat: 'mark', s: c < .67 ? -.1 : .03 } : { s: (cloud(q[0] * 1.3 + 9, q[1] * 1.3 + 9, q[2] * 1.3 + 9) - .5) * .18 + (b > 5 ? .05 : 0) }; });
  for (let i = 0; i < 74; i++) { const y = 1 - (i + .5) / 74 * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996, d = [Math.sin(a) * r, y, Math.cos(a) * r]; if (d[2] > .62 && Math.abs(d[1] - .05) < .62) continue; const b = at([d[0] * R * 1.02, y * R * .94, d[2] * R * .98]), e = ap(Y, d), l = (2.5 + (kind && i % 3 === 0 ? 2.6 : 0)) * sp; cone(b, add(b, mul(e, l)), kind && i % 3 === 0 ? 1 : .8, .1, y < -.2 ? 'bone' : kind && i % 3 === 0 ? 'glow' : 'bone', q => ({ s: q[1] < .2 ? -.14 : .1 })); ell(b, [1, 1, 1], Y, y < -.16 ? 'white' : 'skin', () => ({ s: -.04 })); }
  const fin = (b, dirs, l, mat = 'fin') => dirs.forEach((d, i) => { const e = add(b, ap(Y, mul(norm(d), l - Math.abs(i - (dirs.length - 1) / 2) * .5))); limb(b, e, .7, 1.1, mat, q => ({ s: (i % 2 ? .1 : -.06) + (q[1] > .8 ? .14 : 0) })); });
  const w = Math.sin(o.ph * 2); for (const s of S2) fin(at([s * R * .96, -1, 1]), [-1.1, -.55, 0, .55, 1].map(k => [s, k + w * .25, -.5]), 6.4); fin(at([0, R * .9, -2]), [-.2, -.7, -1.2, -1.8].map(k => [0, 1, k]), 6.6); fin(at([0, 0, -R]), [-1.1, -.65, -.2, .2, .65, 1.1].map(k => [w * .3, k, -1]), 8.4);
  const m = h > 0 ? 1.5 : .6, z = R * .97; ell(at([0, -2.2, z - .4]), [2.5, 1.3 + m, 1.5], Y, 'snout', () => ({ s: .05 })); ell(at([0, -2.2, z + .5]), [1.6, .5 + m * .8, 1], Y, 'dark', () => ({ s: -.6 })); for (const k of S2) { cone(at([k * .55, -1.7 + m * .4, z + 1]), at([k * .5, -2.5 + m * .2, z + 1.2]), .6, .45, 'white', () => ({ s: .3 })); }
  if (!o.back) { eyes(at, Y, 4.5, 1.6, R * .82, 2.5, { lid: .16, tilt: .45, mat: 'eye', pup: 'dark', cx: .1 }); for (const s of S2) { limb(at([s * 1.6, 3.8, R * .98]), at([s * 7, 5.4, R * .64]), .95, 1, 'skin', () => ({ s: -.1 })); ell(at([s * 6, -1.8, R * .7]), [1.3, .9, .7], Y, 'snout', () => ({ s: .12 })); } }
  if (kind) { diadem(at, 4, R * .92, 8, 'gold', 5.2); for (const s of S2) rope(curve([[s * 2.6, -3.4, z - 1], [s * 5, -6 + w * .5, z + 1], [s * 4.6, -10, z + .4]], 3).map(at), [.7, .3], 'snout'); }
  return { Hd: Y, hv: at };
};
