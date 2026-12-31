// 의상: 능력치 없이 겉모습만 바꾸는 옷. 2차 갈래 8개 직업 x 콘셉트 5가지. 이름은 fit-콘셉트-직업-갈래, key는 fit:콘셉트:직업:갈래
// 손에 든 무기는 다른 직업 그림과 같이 착용한 장비를 따라간다(weapons.mjs).
import { R, RAMPS, add, mul, mix, ap, mm, rx, ry, rz, cone, ell, box, tri, skirt, carve } from './engine.mjs';
import * as H from './human.mjs';
import * as C from './costume.mjs';
const PI = Math.PI, S2 = [-1, 1], all = (...f) => (X) => f.forEach(g => g?.(X)), lit = (s) => () => ({ s });

/* ----- 부품 ----- */
// 하트: 가운데 c, 방향 F, 크기 s
const heart = (c, F, s, mat, l = .1) => { const p = v => add(c, ap(F, mul(v, s))); for (const k of S2) { ell(p([k * .5, .38, 0]), [.68 * s, .62 * s, .5 * s], F, mat, lit(l)); cone(p([k * .46, .2, 0]), p([0, -.95, 0]), .56 * s, .12 * s, mat, lit(l)); } };
// 리본: 고리 둘, 매듭, 늘어진 끈
const ribbon = (P, F, s, mat, tail = 1) => { for (const k of S2) { cone(P([k * .3 * s, 0, 0]), P([k * 2.1 * s, .9 * s, -.2 * s]), .5 * s, 1.15 * s, mat, q => ({ s: q[1] < .35 ? -.16 : .04 })); if (tail) cone(P([k * .3 * s, -.3 * s, 0]), P([k * 1.3 * s, -2.6 * s * tail, .2]), .45 * s, .7 * s, mat, lit(-.05)); } ell(P([0, 0, .3 * s]), [.75 * s, .75 * s, .7 * s], F, mat, lit(.16)); };
const headBow = (mat, s = 2.6, v = [0, 10.4, -1]) => ({ hv, Hd }) => ribbon(q => hv(add(v, q)), Hd, s, mat);
const backBow = (mat, s = 3) => ({ at, T }) => ribbon(q => at(add([0, 2.4, -4.6], q)), T, s, mat, 1.5);
const chestHeart = (mat = 'gem', s = 2.1) => ({ at, T }) => heart(at([0, 5.8, 3.5]), T, s, mat, .2);
const cherub = (mat, L = 1) => ({ at, o }) => { const f = (o.flut || 0) * .4; for (const s of S2) for (let i = 0; i < 4; i++) { const a = .75 - i * .45, l = (8.6 - i * 1.3) * L; cone(at([s * 2, 6, -4]), at([s * (2 + Math.cos(a) * l), 6.4 + Math.sin(a) * l + f, -5.8]), 1.3, 1.9 - i * .2, mat, lit(i % 2 ? .18 : .3)); } };
const batWings = (mat, bone = 'dark', L = 1) => ({ at, o }) => { const f = (o.flut || 0) * .6; for (const s of S2) { const r = at([s * 2, 6.6, -4]), k = at([s * 9 * L, 13 * L + f, -6.4]), t = [[16, 9 + f], [14.4, 2.4 + f], [8.8, -1.2]].map(([x, y]) => at([s * x * L, y * L, -8])); cone(r, k, 1, .8, bone); for (const e of t) cone(k, e, .7, .25, bone); tri(k, t[0], t[1], .3, mat, lit(.04)); tri(k, t[1], t[2], .3, mat, lit(-.06)); tri(k, t[2], r, .3, mat, lit(.02)); } };
const heartTail = (mat) => (X) => { const { at, T, o } = X, f = o.flut || 0; cone(at([0, 0, -3]), at([5, -3 + f * .5, -7]), .8, .7, mat); cone(at([5, -3 + f * .5, -7]), at([10, 1.6 + f, -8]), .7, .6, mat); heart(at([11, 3.6 + f, -8]), T, 2, mat); };
const epaulet = (mat = 'gold') => ({ at, T, bk }) => { for (const s of S2) { ell(at([s * 5.4 * bk, 8.4, 0]), [2.7, .9, 2.6], mm(T, rz(s * -.25)), mat); for (let i = 0; i < 4; i++) { const a = -.9 + i * .6; cone(at([s * (6 + Math.cos(a) * 1.4) * bk, 7.8, Math.sin(a) * 2.2]), at([s * (6.5 + Math.cos(a) * 1.5) * bk, 5.8, Math.sin(a) * 2.4]), .7, .5, mat, lit(i % 2 ? -.15 : .05)); } } };
const orbitHearts = (mats, r = 14, y = 7) => ({ hip, w, o, T }) => mats.forEach((m, i) => { const a = (o.ph || 0) * (o.ph > 2.2 ? 1 : .5) + i / mats.length * PI * 2 + .5; heart(add(w(hip), [Math.sin(a) * r, y + Math.sin(a * 2 + i) * 1.6, Math.cos(a) * r * .8]), [[1, 0, 0], [0, 1, 0], [0, 0, 1]], 2, m); });
const wreath = (mats, n = 11, r = 1.7) => ({ hv, Hd }) => { for (let i = 0; i < n; i++) { const a = i / n * PI * 2; ell(hv([Math.sin(a) * 9.6, 5 + Math.cos(a) * .6, Math.cos(a) * 9.4 - 1]), [r, r, r], Hd, mats[i % mats.length], lit(i % 2 ? .1 : 0)); } };
const furCollar = (mat, r = 1) => C.mantle(mat, r);
const highCollar = (mat, trim) => ({ at, T }) => { for (const s of S2) box(at([s * 4.6, 10.6, -1.8]), [1.9, 3.6, .3], mm(T, mm(ry(s * 1), rz(s * -.35))), .4, mat, q => trim && q[1] > 2.6 ? { mat: trim } : null, -.35); };
const cape = (mat, l, trim = 'gold') => ({ cape: mat, capeLen: l, capeTrim: trim });

/* ----- 정장 ----- */
const tie = (mat = 'tie', w = 1) => ({ at }) => { cone(at([0, 8.2, 4.1]), at([0, 7.2, 4.4]), 1.1, .8, mat, lit(.12)); cone(at([0, 7.2, 4.4]), at([0, 3.4, 4.5]), .6 * w, .9 * w, mat); };
const bowTie = (mat = 'tie', k = 1) => ({ at }) => { for (const s of S2) cone(at([s * .3, 7.8, 4.5]), at([s * 1.8 * k, 8, 4.3]), .5, 1.05 * k, mat, lit(.1)); };
const cravat = (mat = 'shirt') => ({ at, T }) => { for (const [y, r] of [[7.9, 1.7], [6.4, 2], [4.9, 1.6]]) ell(at([0, y, 4.2]), [r, 1.05, .9], T, mat, lit(.05)); ell(at([0, 7.8, 5.2]), [.8, .9, .6], T, 'gem', lit(.2)); };
// 재킷 자락: 앞이 열려 바지가 보인다
const flap = (h, r, mat = 'cloth', open = 1.5) => ({ h, r, mat, dec: q => q[2] > 1 && Math.abs(q[0]) < open - q[1] * .3 ? { mat: 'pants' } : null });
const suit = { body: 'leather', neck: 1.4, chest: 'cloth', sleeve: 'cloth', fore: 'cloth', legMat: 'pants', shin: 'pants', boot: 'shoe', bootTrim: false, belt: 'cloth', hand: 'skin', skirt: flap(4.6, 5) };
const topHat = (h = 9, tilt = 0, k = 1) => ({ hv, Hd }) => { const F = mm(Hd, mm(rz(tilt), rx(-.08))), p = v => add(hv([-tilt * 14, 6.4, -1]), ap(F, mul(v, k))); ell(p([0, 0, 0]), [12.4 * k, 1, 12.4 * k], F, 'hat'); skirt(p([0, h / 2 + .3, 0]), F, h * k, 8.2 * k, 7.1 * k, 1, 'hat', q => q[1] < -h * k * .22 ? { mat: 'tie' } : null); };
const fedora = ({ hv, Hd }) => { const F = mm(Hd, mm(rz(.13), rx(.06))); ell(hv([0, 5.4, 0]), [14, 1, 13.6], F, 'hat'); ell(hv([0, 8, -.8]), [8.8, 6, 8.6], F, 'hat', q => q[1] < 0 ? { mat: 'tie' } : q[1] > 4 && Math.abs(q[0]) < 1.6 ? { s: -.22 } : null); };
const flatCap = ({ hv, Hd }) => { const F = mm(Hd, mm(rz(.1), rx(.12))); ell(hv([0, 7.2, -1]), [11.4, 4.2, 11.2], F, 'hat', q => Math.abs((q[0] + 20) % 4 - 2) < .5 || Math.abs((q[2] + 20) % 4 - 2) < .5 ? { s: -.14 } : null); ell(hv([0, 5, 8.6]), [6.6, .9, 4.4], mm(Hd, rx(.25)), 'hat', lit(-.12)); ell(hv([0, 11.4, -1]), [1.2, .8, 1.2], F, 'hat', lit(.1)); };
const beret = (mat = 'hat') => ({ hv, Hd }) => { const F = mm(Hd, mm(rz(.28), rx(-.1))); ell(hv([-1.6, 8.2, -1.4]), [11, 3.7, 10.6], F, mat); cone(hv([-2.2, 11.4, -1.6]), hv([-2.6, 13.4, -1.8]), .8, .6, mat); };
const shades = ({ hv, Hd }) => { for (const s of S2) ell(hv([s * 3.4, -2.4, 6.9]), [2.9, 2, 1.3], mm(Hd, ry(s * .35)), 'dark', q => ({ s: q[0] < -1.2 && q[1] > .8 ? .3 : -.3 })); cone(hv([-7.6, -1.6, 3.4]), hv([7.6, -1.6, 3.4]), .5, .5, 'dark'); };

/* ----- 한복 ----- */
const goreum = (mat = 'git', L = 1) => ({ at, o }) => { const f = (o.sway || 0) * .4; cone(at([1.4, 5.4, 3.7]), at([3.4, 6, 3.8]), .6, .95, mat, lit(.08)); for (const [x, l] of [[.6, 7.5], [2.2, 6]]) cone(at([1.4, 5.4, 3.9]), at([x + f, 5.4 - l * L, 5.6]), .65, .95, mat, lit(x > 1 ? .06 : -.06)); };
const sash = (mat = 'sash', L = 1) => ({ at, T, o, bk }) => { const f = (o.sway || 0) * .5; ell(at([0, 2.4, 0]), [4.2 * bk, 1.1, 3.5 * bk], T, mat); for (const [x, l] of [[-1.4, 7], [-2.8, 5.6]]) cone(at([-1.6, 2.2, 3.7]), at([x + f, 2.2 - l * L, 5]), .7, 1, mat, q => q[1] > .8 ? { mat: 'gold' } : null); };
const gat = (r = 15.5, h = 7.6) => ({ hv, Hd }) => { ell(hv([0, 6, -.8]), [r, .85, r], Hd, 'hat', q => Math.hypot(q[0], q[2]) > r * .9 ? { s: .2 } : null); skirt(hv([0, 6.4 + h / 2, -.8]), Hd, h, 5.6, 6.6, 1, 'hat', q => q[1] < -h * .3 ? { mat: 'band' } : { s: .08 }); };
const beads = (mats = ['gem', 'gold']) => ({ hv, Hd }) => { for (const s of S2) for (let i = 0; i < 5; i++) { const t = i / 4; ell(hv([s * (8.6 - t * 7.2), 1.6 - t * 10 - Math.sin(t * PI) * 1.6, 5 + t * 1.4]), [.95, .95, .95], Hd, mats[i % mats.length], lit(.15)); } };
const jeonrip = ({ hv, Hd, o }) => { const f = (o.flut || 0) * .5; ell(hv([0, 5.8, -.8]), [14.2, 1, 14.2], mm(Hd, rx(-.04)), 'hat', q => Math.hypot(q[0], q[2]) > 12.8 ? { mat: 'gold' } : null); ell(hv([0, 7.4, -.8]), [7.6, 6.6, 7.6], Hd, 'hat', q => q[1] < .5 ? { mat: 'gold' } : null); ell(hv([0, 14.2, -.8]), [1.3, 1.3, 1.3], Hd, 'gold'); for (const [x, z, l] of [[-7, -3, 0], [-5.4, 1.6, 1], [-3.4, -6, 1]]) cone(hv([0, 14, -.8]), hv([x, 9.6 - l + f * .5, z - .8]), .8, 1.7, 'plume', lit(l ? .05 : -.05)); for (const e of [0, 2]) { cone(hv([4, 9, -3]), hv([8 + e, 16 - e, -5]), .5, 1.2, 'feather'); cone(hv([8 + e, 16 - e, -5]), hv([13 + e, 17.6 - e * 1.6 + f, -7]), 1.2, .2, 'feather'); } };
const satgat = ({ hv, Hd }) => { skirt(hv([0, 9.4, -.6]), mm(Hd, rx(-.05)), 9.6, 1, 17, 1, 'straw', q => { const a = Math.atan2(q[0], q[2]); return { s: (Math.sin(a * 14) > .3 ? .07 : -.07) - (Math.abs((q[1] + 9) % 3 - 1.5) < .35 ? .14 : 0) }; }); };
const topknot = (band = 'git') => ({ hv, Hd, o }) => { const f = o.flut || 0; cone(hv([0, 9, -2]), hv([0, 13, -2.4]), 2.2, 1.9, 'hair'); ell(hv([0, 14.6, -2.4]), [2.9, 2.5, 2.9], Hd, 'hair', lit(.06)); ell(hv([0, 11.4, -2.2]), [2.7, .9, 2.7], Hd, 'gold'); ell(hv([0, 4.2, -.6]), [10, 1.3, 10.4], Hd, band); cone(hv([-7.4, 3.6, -6]), hv([-11.6, .6 + f, -9]), .9, 1.2, band); cone(hv([-7.4, 3.6, -6]), hv([-9.8, -2.8 + f, -9]), .9, 1.2, band, lit(-.1)); };
const hogeon = ({ hv, Hd }) => { ell(hv([0, 3.2, -1.3]), [10.4, 8.8, 9.9], Hd, 'hat', q => Math.abs(q[0]) < 1 && q[1] > 0 ? { mat: 'stripe' } : q[1] > 2.4 && Math.abs(Math.abs(q[0]) - 4 - q[2] * .2) < .8 ? { mat: 'stripe' } : q[2] > 3 && q[1] < 1.6 ? { mat: 'gold' } : null); carve(hv([0, -4, 11]), [9, 8, 11.5], Hd); for (const s of S2) { cone(hv([s * 6.6, 9, -1]), hv([s * 9.4, 13.6, -1.4]), 2.6, 1.4, 'hat'); ell(hv([s * 8, 11.4, .8]), [1.3, 1.7, .8], Hd, 'plume'); ell(hv([s * 3, 8.2, 7.4]), [1.2, 1.2, .8], Hd, 'white', lit(.15)); } for (const x of [-4, 0, 4]) cone(hv([x, 0, -8.6]), hv([x * 1.2, -11, -9]), 2.8, 2.4, 'hat', q => q[1] > .93 ? { mat: 'gold' } : { s: x ? -.05 : .04 }); };
const jokduri = ({ hv, Hd }) => { skirt(hv([0, 11.6, 0]), Hd, 5, 5, 4, 1, 'hat', q => q[1] > 1.6 ? { mat: 'plume' } : Math.abs(((Math.atan2(q[0], q[2]) + 7) % 1.05) - .5) < .16 ? { mat: 'gold' } : null); ell(hv([0, 14.8, 0]), [1.4, 1.4, 1.4], Hd, 'gem', lit(.2)); ell(hv([0, 11.4, 4.8]), [1.3, 1.5, .8], Hd, 'ruby', lit(.15)); for (const s of S2) for (let i = 0; i < 3; i++) ell(hv([s * (8.6 + i * .3), 4 - i * 2.6, 5 - i * .4]), [.9, .9, .9], Hd, i === 2 ? 'ruby' : 'gold'); };
const daenggi = (mat = 'git') => ({ hv, Hd, at, o }) => { const f = o.flut || 0; ell(hv([0, 9, 4.4]), [2, 1.2, 1.7], mm(Hd, rx(.7)), 'gem', lit(.15)); cone(hv([-8, 6.6, 1]), hv([8, 6.6, 1]), .6, .6, mat); for (const s of S2) ell(hv([s * 9, 3.6, 3]), [1.7, 1.7, 1.4], Hd, mat, lit(.1)); const a = at([0, 2, -7.6]); ribbon(v => add(a, v), Hd, 2.2, mat, 0); cone(a, at([0, -7 + f, -9]), 1.4, 2, mat, q => q[1] > .75 ? { mat: 'gold' } : null); };
const ikseon = ({ hv, Hd }) => { ell(hv([0, 4.6, -1.2]), [9.8, 6.4, 9.6], Hd, 'hat', q => q[1] < -1.4 && q[2] > 0 ? { mat: 'gold' } : null); carve(hv([0, -4.6, 10.6]), [9, 7.8, 11.4], Hd); ell(hv([0, 10.4, -3.4]), [7, 4.6, 5], Hd, 'hat', lit(.08)); for (const s of S2) { cone(hv([s * 2.4, 10, -7]), hv([s * 3.2, 15, -8]), 1.7, 2, 'hat', () => ({ s: .14 })); } ell(hv([0, 7, 7.8]), [1.7, 1.7, 1], Hd, 'gold', lit(.2)); };
const bobu = ({ at, T }) => { ell(at([0, 5.4, 3.3]), [2.6, 2.5, .8], T, 'gold', q => Math.hypot(q[0], q[1]) < 1.2 ? { mat: 'ruby' } : { s: .1 }); };   // 가슴의 둥근 수
const pad = q => ({ s: Math.sin(Math.atan2(q[0], q[2]) * 9) > .4 ? .1 : -.08 });   // 치마 주름
const chima = (r = 7.8, trim = 'gold', w = 1.4) => ({ h: 11.6, r, mat: 'chima', dec: (q, h) => q[1] < -h / 2 + w + .7 && q[1] > -h / 2 + .7 ? { mat: trim } : pad(q) });
const hanbok = { body: 'robe', neck: .8, wide: 3, sleeveDec: t => cuff()(t), legMat: 'baji', boot: 'hwa', bootTrim: false, belt: 'cloth' };

/* ----- 작은 크기에서도 옷이 읽히게 앞으로 도드라지게 붙이는 것 ----- */
// 저고리 깃과 흰 동정: 가슴 앞에서 엇갈린다
const git = (mat = 'git') => ({ at }) => { cone(at([3, 9, 2.4]), at([-2, 3.4, 4]), 1.15, 1.15, mat, lit(.06)); cone(at([-3, 9, 2.4]), at([1.2, 5, 4]), 1.15, 1.15, mat, lit(.06)); cone(at([2.5, 9.4, 2.9]), at([-.4, 6, 4.5]), .75, .75, 'white', lit(.2)); cone(at([-2.5, 9.4, 2.9]), at([.2, 6.4, 4.5]), .75, .75, 'white', lit(.2)); };
// 앞이 벌어져 속옷이 보이고 단에 색을 두른 긴 자락
const dopo = (r, hem, side = hem) => ({ h: 11, r, mat: 'cloth', dec: (q, h) => { const w = (1.6 - q[1]) * .26, a = Math.abs(q[0]); return q[2] > 1 && a < w ? { mat: 'inner' } : q[2] > 1 && a < w + 1.1 ? { mat: side } : q[1] < -h / 2 + 1.3 ? { mat: hem } : pad(q); } });
const SAEK = { ruby: '#f03a4a', sun: '#ffd02a', leaf: '#3ac060', sky: '#3a90f0', pink: '#ff7ab8' };
const cuff = (mat) => t => t > .84 && t < .95 ? { mat: 'white', s: .12 } : mat && t > .72 && t < .95 ? { mat } : null;   // 끝동
const saek = t => cuff()(t) || { mat: ['ruby', 'sun', 'leaf', 'sky', 'pink'][Math.floor(t * 8) % 5], s: .06 };
const sam = ({ at, bk }) => { cone(at([4.4 * bk, 8.6, 1]), at([-3.4, 2.4, 3.6]), 1, 1, 'ruby', lit(.08)); cone(at([-4.4 * bk, 8.6, 1]), at([3.4, 2.4, 3.6]), 1, 1, 'sun', lit(.08)); cone(at([4.4 * bk, 8.6, -1]), at([-3.4, 2.4, -3.6]), 1, 1, 'sky', lit(.08)); cone(at([-4.4 * bk, 8.6, -1]), at([3.4, 2.4, -3.6]), 1, 1, 'sun', lit(.08)); };
const dangui = ({ w, hip, sw, I }) => { for (const z of [1, -1]) box(add(w(hip), w([0, -2.6, z * 5.4 - (z > 0 ? sw * .2 : 0)])), [4.6, 4, .3], mm(I, rx(z * -.32)), .5, 'cloth', q => q[1] < -3 ? { mat: 'gold' } : null, -.3); };
const belt = ({ at, T, bk }) => ell(at([0, 2.2, 0]), [4.6 * bk, 1.2, 4], T, 'sash', q => Math.abs((Math.atan2(q[0], q[2]) + 7) % .8 - .4) < .16 ? { mat: 'gold' } : null);
// 재킷 앞: 흰 셔츠(또는 셔츠와 조끼)와 벌어진 깃
const front = (vest) => ({ at, T, bk }) => { box(at([0, 6.2, 3]), [2.5, 3, .5], mm(T, rz(PI)), .5, 'shirt', () => ({ s: .16 }), .75); if (vest) box(at([0, 3.6, 3.2]), [1.9, 1.5, .5], T, .5, vest); ell(at([0, 9, .5]), [3.3, 1.3, 3.2], T, 'shirt', lit(.16)); for (const s of S2) cone(at([s * 3.2 * bk, 8.8, 2]), at([s * .8, 3, 4]), 1.15, .5, 'lapel', lit(.08)); };
const pocket = (mat) => ({ at, bk }) => cone(at([3.4 * bk, 5.6, 2.9]), at([3.6 * bk, 7.2, 2.8]), .8, .8, mat, lit(.2));

/* ----- 동물·결정 머리 장식 ----- */
const wolfHood = (X) => { const { hv, Hd } = X; H.hood('fur', { trim: 'fur2', point: false })(X); for (const s of S2) { cone(hv([s * 5.6, 9.4, -1]), hv([s * 8.4, 16.4, -2]), 3, .5, 'fur'); cone(hv([s * 5.9, 9.8, .6]), hv([s * 7.8, 14, .2]), 1.7, .3, 'fur2'); ell(hv([s * 3.4, 9.8, 6.4]), [1.1, .8, .9], Hd, 'gem', lit(.25)); cone(hv([s * 2, 6, 10.4]), hv([s * 2.2, 3.4, 11]), .8, .2, 'white', lit(.2)); } ell(hv([0, 8.4, 7.4]), [3.4, 2.6, 4.6], Hd, 'fur', lit(.08)); ell(hv([0, 9, 11.6]), [1.2, 1, .8], Hd, 'dark'); };
const crystals = (mat = 'ice', k = 1) => ({ hv, Hd }) => { ell(hv([0, 5.4, -.8]), [10, 1.1, 10.2], Hd, 'gold'); for (const [x, h, r] of [[0, 10, 1.9], [-4, 7.4, 1.6], [4, 7.4, 1.6], [-7.4, 5, 1.4], [7.4, 5, 1.4]]) cone(hv([x, 5.6, 8 - Math.abs(x) * .75]), hv([x * 1.3, 6 + h * k, 6.4 - Math.abs(x) * .9]), r, .2, mat, lit(.1)); };
const catHood = (X) => { const { hv, Hd } = X; H.hood('cloth', { trim: 'cloth2' })(X); for (const s of S2) heart(hv([s * 7.4, 12.4, -1]), mm(Hd, rz(s * -.35)), 3.3, 'gem', .08); };
const heartHorns = (mat, tip) => ({ hv, Hd }) => { for (const s of S2) { cone(hv([s * 7, 6, 0]), hv([s * 11, 9.6, -.4]), 2.2, 1.4, mat); cone(hv([s * 11, 9.6, -.4]), hv([s * 11.6, 13, 0]), 1.4, .9, mat); heart(hv([s * 11.8, 15.4, .2]), Hd, 2.8, tip, .1); } };
const crowHat = (X) => { const { hv, Hd, o } = X, f = (o.flut || 0) * .4; ell(hv([0, 5.8, -.8]), [12.6, 1.1, 12.8], mm(Hd, rx(-.06)), 'hat'); ell(hv([0, 8.4, -1.4]), [8.8, 5.6, 8.8], Hd, 'hat', q => q[1] < 0 ? { mat: 'cloth2' } : null); cone(hv([0, 8.6, 6.4]), hv([0, 6.2, 14.4]), 2.6, .3, 'gold'); for (const s of S2) ell(hv([s * 3.6, 9.8, 6]), [1.1, 1.1, .8], Hd, 'gem', lit(.3)); for (const [x, y, z] of [[-3, 18, -7], [0, 19.4, -8], [3, 17.4, -7]]) cone(hv([x * .4, 12, -4]), hv([x * 1.6, y + f, z]), 1.6, .2, 'feather', lit(x ? -.03 : .08)); };
const featherCloak = (mat) => ({ at, bk }) => { for (let j = 0; j < 3; j++) for (let i = 0; i < 11; i++) { const a = (i + j * .5) / 11 * PI * 2, x = Math.sin(a), z = Math.cos(a), r = 1 + j * .15; if (z > .6 && j) continue; cone(at([x * 4.8 * bk * r, 8.6 - j * 2, z * 4 * r - .4]), at([x * 7.4 * bk * r, 4.6 - j * 2.2, z * 6 * r - .6]), 1.9, .3, mat, lit((i + j) % 2 ? .07 : -.07)); } };
const cakeHat = (X) => { const { hv, Hd } = X; H.witchHat(X); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; ell(hv([Math.sin(a) * 13.6, 5.8, Math.cos(a) * 13 - .6]), [2.1, 1.5, 2.1], Hd, 'white', lit(i % 2 ? .12 : .04)); } cone(hv([6, 8.6, 5]), hv([6.4, 12.6, 5.4]), 2.5, 1, 'ruby', q => ({ s: Math.sin(q[1] * 20) > .7 ? .25 : 0 })); ell(hv([6, 7.4, 5]), [3, 1.3, 3], Hd, 'white', lit(.1)); heart(hv([-10, 19.6, -5]), Hd, 2.6, 'gem', .1); };

// 모자나 두건 밑에서 삐죽 나오지 않는 머리
const flat = (X) => { H.bangs(X); H.sides(X); H.nape(X); };

/* ----- 직업마다 정해진 것: 무기, 자세, 머리 모양과 색, 눈 ----- */
const AMBER = ['#462218', '#ce7026', '#ffc458'], BLUE = ['#1c2c5c', '#3a78c8', '#9adcff'], GREEN = ['#1a3c2a', '#3a9a58', '#b0f08a'], VIOLET = ['#34184e', '#8a4ac8', '#dca8ff'], RED = ['#4a1018', '#c8303a', '#ff9a8a'];
const JOB = {
  'warrior-0': ['검과 방패', ['guard', 'slash', 0], H.spiky, '#b0622a', BLUE], 'warrior-1': ['양손대검', ['sword', 'slash', 1], H.spiky, '#c8402c', RED],
  'thief-0': ['쌍단검', ['daggers', 'stab', 0], H.fringe, '#cfc6e0', VIOLET], 'thief-1': ['활', ['bow', 'shoot', 0], H.bob, '#c07038', GREEN, 1],
  'mage-0': ['원소 지팡이', ['staff', 'cast', 0], H.long, '#f0b850', RED, 1, '지팡이'], 'mage-1': ['해골 지팡이', ['staff', 'cast', 0], H.fringe, '#e4e0f0', VIOLET],
  'cleric-0': ['홀', ['staff', 'cast', 0], H.long, '#e4d8b0', BLUE, 1, '철퇴'], 'cleric-1': ['망치와 방패', ['guard', 'slash', 0], H.bob, '#f0c858', AMBER],
};
const plate = { body: 'plate', legMat: 'dark', boot: 'steel', hand: 'leather', scarf: 'cloth', cape: 'cloth', pauldron: true };
const rogue = { body: 'leather', legMat: 'dark', boot: 'dark', fore: 'dark' };
// 콘셉트마다 직업별 [모양, 색]
const FITS = {
  white: {
    'warrior-0': [{ ...plate, pauldron: 1.3, ...cape('cloth', 18, 'gem'), scarf: 'white', hand: 'white', head: C.wingHelm({ crest: 1 }), gear: all(C.chestGem, C.tabard('white', 'gem'), C.shoulderSpikes('gem', 1, 2)) }, { cloth: '#e4ecf8', steel: '#eef4ff', dark: '#8a9cc0', gold: '#b8cce8', gem: '#5ac8ff' }],
    'warrior-1': [{ ...plate, chest: 'fur', pauldron: null, scarf: 'fur', legMat: 'fur2', boot: 'fur', vambrace: 'leather', sleeve: 'skin', ...cape('fur', 16, 'fur2'), hair: flat, head: wolfHood, gear: all(furCollar('fur', 1.12), C.tabard('fur2', 'fur')) }, { fur: '#eef0f6', fur2: '#a8b4cc', cloth: '#dfe6f2', steel: '#c4cede', gold: '#c0ccdc', leather: '#8a90a4', gem: '#5ad0ff' }],
    'thief-0': [{ ...rogue, skirt: { h: 7, r: 6 }, scarf: 'cloth2', ...cape('cloth', 17, 'cloth2'), head: all(H.hood('cloth', { trim: 'gem' }), C.mask), gear: all(C.tails('cloth2', 1.2), C.chestGem) }, { cloth: '#eceef6', cloth2: '#b4bcd8', dark: '#9aa4c0', gold: '#c8d0e4', gem: '#a08aff' }],
    'thief-1': [{ ...rogue, skirt: { h: 7, r: 6.4 }, legMat: 'white', boot: 'cloth2', fore: 'cloth2', scarf: 'white', head: C.plumeHat, gear: all(H.quiver, featherCloak('white'), C.wings('white', .8, 4), C.chestGem) }, { cloth: '#f0f2ec', cloth2: '#c8d8d4', gold: '#c8d8c8', gem: '#6ae0b0', ruby: '#8ae0c0', leather: '#a89c90' }],
    'mage-0': [{ body: 'robe', boot: 'white', skirt: { r: 8 }, front: 'ice', scarf: 'white', ...cape('ice', 17, 'white'), head: crystals('ice', 1), gear: all(furCollar('white', 1), C.chestGem, C.orbit(['ice', 'white', 'ice'], 15, 5)) }, { cloth: '#e8f2fa', ice: '#8ad4f8', gold: '#a8dcf4', gem: '#4ab8ff' }],
    'mage-1': [{ body: 'robe', boot: 'white', skirt: { r: 7.8 }, front: 'gem', scarf: 'bone', ...cape('cloth', 18, 'gem'), head: all(H.hood('cloth', { trim: 'gem' }), C.spikedCrown('bone', 9, 7)), gear: all(C.skullPads, C.chestGem, C.orbit(['gem', 'gem', 'gem'], 14, 4, 1)) }, { cloth: '#ecebf2', gold: '#c0b8dc', bone: '#dcd4c8', gem: '#b48cff' }],
    'cleric-0': [{ body: 'robe', boot: 'white', skirt: { r: 8 }, front: 'white', scarf: 'gold', head: all(C.circlet(1), H.halo), gear: all(C.wings('white', 1.45, 6), C.chestGem) }, { cloth: '#f6f4f0', gold: '#f0d078', gem: '#8ad8ff', glow: '#fff0a0' }],
    'cleric-1': [{ ...plate, pauldron: 1.4, pauldronMat: 'white', ...cape('white', 18), scarf: 'white', hand: 'white', head: all(C.circlet(3), C.sunCrown(11, 14, 5)), gear: all(C.tabard('white'), C.chestGem, C.shoulderSpikes('gold', 1.1, 2)) }, { cloth: '#f0ece0', steel: '#f4f0ea', dark: '#b8a888', gold: '#f0c860', gem: '#ffd86a' }],
  },
  // 블랙: 머리카락까지 모두 새까맣고, 빛나는 색은 직업마다 하나만 작게
  black: {
    'warrior-0': [{ ...plate, hair: flat, pauldron: 1.4, ...cape('cloth', 19, 'cloth'), head: all(C.wingHelm({ crest: 1 })), gear: all(C.shoulderSpikes('dark', 1.3, 2), C.chestGem, C.tabard('cloth', 'cloth')) }, { gem: '#ff3a4a' }],
    'warrior-1': [{ ...plate, hair: flat, pauldron: 1.35, scarf: 'fur', ...cape('fur', 18, 'fur'), head: all(H.hood('cloth', { trim: 'cloth', point: false }), H.horns('dark', 1.3)), gear: all(C.shoulderSpikes('dark', 1.4, 3), furCollar('fur', 1.12), C.chestGem) }, { gem: '#ff7a2a' }],
    'thief-0': [{ ...rogue, skirt: { h: 7, r: 6 }, scarf: 'cloth', ...cape('cloth', 15, 'cloth'), head: all(H.hood('cloth', { trim: 'cloth2' }), C.mask), gear: all(C.tails('cloth', 1.6), C.chestGem) }, { gem: '#b45aff' }],
    'thief-1': [{ ...rogue, skirt: { h: 7.4, r: 6.6 }, scarf: 'feather', head: crowHat, gear: all(H.quiver, featherCloak('feather'), C.wings('feather', .9, 4), C.chestGem) }, { gem: '#ffc83a' }],
    'mage-0': [{ body: 'robe', boot: 'dark', skirt: { r: 8.2 }, front: 'cloth2', scarf: 'cloth2', ...cape('cloth', 17, 'cloth'), head: C.sageHat, gear: all(C.chestGem, C.orbit(['gem', 'gem'], 15, 5, 1)) }, { gem: '#4aa8ff' }],
    'mage-1': [{ body: 'robe', boot: 'dark', skirt: { r: 7.8 }, front: 'cloth2', scarf: 'cloth', head: all(H.hood('cloth', { trim: 'cloth2' }), C.spikedCrown('dark', 9, 8)), gear: all(batWings('cloth2', 'dark', 1.2), C.chestGem) }, { gem: '#ff2a4a' }],
    'cleric-0': [{ body: 'robe', boot: 'dark', skirt: { r: 8.2 }, front: 'cloth2', scarf: 'cloth2', head: H.veil, gear: all(C.wings('feather', 1.45, 6), C.chestGem) }, { gem: '#e88aff' }],
    'cleric-1': [{ ...plate, hair: flat, pauldron: 1.45, pauldronMat: 'dark', ...cape('cloth', 18, 'cloth'), scarf: 'dark', head: all(C.wingHelm(), C.sunCrown(11, 12, 5)), gear: all(C.shoulderSpikes('dark', 1.2, 2), C.chestGem, C.tabard('cloth', 'cloth')) }, { gem: '#ffb02a' }],
  },
  hanbok: {
    // 구군복과 전립 / 삼색 띠를 두른 농악 장사 / 자객의 도포와 삿갓 / 색동 소매에 전복과 호건 / 노랑 저고리와 다홍치마 / 옥색 도포를 입은 선비 / 초록 당의와 남색 스란치마 / 곤룡포와 익선관
    'warrior-0': [{ ...hanbok, wide: 3.6, sleeveDec: t => t > .5 ? cuff()(t) || { mat: 'plume' } : null, skirt: dopo(8.6, 'plume'), head: all(jeonrip, beads(['gem', 'ruby'])), gear: all(git(), sash('sash', 1.3), bobu), hair: flat }, { cloth: '#2f62d8', git: '#e8b83a', inner: '#fff6e4', sash: '#ffd23a', plume: '#e8303c', hat: '#2c2c3a', feather: '#4ad0b8', baji: '#fffaf0', hwa: '#33303c', gem: '#ffb84a' }],
    'warrior-1': [{ ...hanbok, bulk: 1.12, wide: 3.4, sleeve: 'inner', leg: 1.75, shin: 'inner', legMat: 'inner', skirt: { h: 5.4, r: 6, mat: 'cloth', dec: q => q[1] < -1.9 ? { mat: 'inner' } : pad(q) }, head: topknot('ruby'), gear: all(git(), sam, sash('ruby', 1.2)) }, { cloth: '#2a4aa8', git: '#fff8ea', inner: '#fbf4e6', hwa: '#fbf4e6', ruby: '#e8303a', sun: '#ffd02a', sky: '#3aa8f0' }],
    'thief-0': [{ ...hanbok, wide: 3.8, skirt: dopo(8.4, 'git'), head: all(C.mask, satgat), gear: all(git(), sash('git', 1.4)) }, { cloth: '#6a48b8', cloth2: '#4a3088', git: '#ffb0e0', inner: '#efe6ff', straw: '#d8b470', baji: '#efe6ff', hwa: '#2c2838' }],
    'thief-1': [{ ...hanbok, wide: 3.4, sleeve: 'white', sleeveDec: saek, skirt: dopo(8.4, 'gold', 'git'), head: hogeon, gear: all(git(), H.quiver, sash('git', 1.2)) }, { cloth: '#2c4a9a', git: '#ff5a8a', inner: '#fff0c8', plume: '#e8607a', hat: '#f0a83c', stripe: '#4a2c20', baji: '#fff0c8', hwa: '#8a4a34', ...SAEK }],
    'mage-0': [{ ...hanbok, wide: 3.9, sleeve: 'white', sleeveDec: saek, skirt: chima(11), head: daenggi('git'), gear: all(git(), goreum('git', 1.25)) }, { cloth: '#ffd84a', chima: '#e8303c', git: '#d02058', inner: '#fff6e0', gem: '#5ad0ff', baji: '#ffffff', hwa: '#e87a9a', ...SAEK }],
    'mage-1': [{ ...hanbok, wide: 4.4, skirt: dopo(9.6, 'hem', 'hem'), head: all(gat(16, 8), beads(['hat', 'gem'])), gear: all(git('hem'), sash('sash', 1.5)) }, { cloth: '#a8e4dc', git: '#fafffc', hem: '#34343f', inner: '#ffffff', sash: '#5a3ab8', hat: '#262630', band: '#4a4a5c', gem: '#e8a83c', baji: '#ffffff', hwa: '#262630' }],
    'cleric-0': [{ ...hanbok, wide: 4, skirt: chima(11, 'gold', 2.6), sleeveDec: cuff('gold'), head: jokduri, gear: all(git(), dangui, goreum('git', 1.3)) }, { cloth: '#6ac83a', chima: '#2c50c0', git: '#e02848', inner: '#fffaf0', plume: '#e8303c', hat: '#30303c', gem: '#ff8aa0', baji: '#ffffff', hwa: '#e8607a' }],
    'cleric-1': [{ ...hanbok, wide: 4.2, sleeveDec: cuff('gold'), bulk: 1.05, skirt: dopo(9.4, 'gold', 'cloth'), hair: flat, head: ikseon, gear: all(git('cloth'), bobu, belt, ({ at, T, bk }) => { for (const s of S2) ell(at([s * 5.2 * bk, 7.4, .6]), [2.6, 2.4, 2.6], T, 'gold', q => Math.hypot(q[0], q[2]) < 1.1 ? { mat: 'ruby' } : { s: .1 }); }) }, { cloth: '#e02430', git: '#e02430', inner: '#fff4e0', sash: '#3ac0a8', hat: '#2e2c38', gold: '#ffc83a', baji: '#fff4e0', hwa: '#2e2c38' }],
  },
  suit: {
    // 예복 / 선글라스를 낀 보스 / 요원의 중절모 / 체크 신사와 빵모자 / 마술사의 실크해트 / 밤의 귀족 / 단정한 투피스와 베레모 / 하얀 턱시도
    'warrior-0': [{ ...suit, hand: 'shirt', skirt: flap(8.4, 6.4, 'cloth', 2), gear: all(front(), tie('tie', 1.5), epaulet()) }, { cloth: '#2450b8', lapel: '#ffd05a', shirt: '#ffffff', pants: '#f4f4f8', shoe: '#2c2c38', tie: '#e0283a' }],
    'warrior-1': [{ ...suit, bulk: 1.16, head: shades, gear: all(front(), tie('tie', 1.7), pocket('tie')) }, { cloth: '#3a3a4a', lapel: '#6a6a80', shirt: '#ffffff', pants: '#3a3a4a', shoe: '#8a3a24', tie: '#f02a34', dark: '#14141c' }],
    'thief-0': [{ ...suit, hand: 'dark', head: fedora, gear: all(front(), tie('tie', 1.5), pocket('tie')) }, { cloth: '#4a4a66', lapel: '#7a7a9c', shirt: '#ffffff', pants: '#4a4a66', shoe: '#23222c', tie: '#b43aff', hat: '#4a4a66' }],
    'thief-1': [{ ...suit, head: flatCap, gear: all(front('vest'), bowTie('tie', 1.4), H.quiver) }, { cloth: '#b8864a', vest: '#6a4428', lapel: '#7a5028', shirt: '#ffffff', pants: '#b8864a', shoe: '#5a3826', tie: '#18b060', hat: '#b8864a' }],
    'mage-0': [{ ...suit, hand: 'shirt', skirt: flap(8.8, 6.8, 'cloth', 2), head: topHat(9), gear: all(front('vest'), bowTie('tie', 1.5), pocket('shirt')) }, { cloth: '#b82440', lapel: '#2c2834', vest: '#2c2834', shirt: '#ffffff', pants: '#2c2834', shoe: '#23222c', tie: '#ffc83a', hat: '#33303c' }],
    'mage-1': [{ ...suit, hand: 'shirt', skirt: flap(8.8, 6.6, 'cloth', 2), head: topHat(6.4, .3, .66), gear: all(front('vest'), cravat('shirt'), pocket('gem')) }, { cloth: '#6a34b0', lapel: '#2c2440', vest: '#2c2440', shirt: '#ffffff', pants: '#2c2440', shoe: '#23222c', tie: '#c06aff', hat: '#2c2440', gem: '#ff4ab0' }],
    'cleric-0': [{ ...suit, skirt: { h: 7.4, r: 6.6, mat: 'pants', dec: (q) => pad(q) }, legMat: 'shirt', shin: 'shirt', head: beret('hat'), gear: all(front(), bowTie('tie', 1.8)) }, { cloth: '#3a6ad0', lapel: '#8ab4ff', shirt: '#ffffff', pants: '#f0f2fa', shoe: '#2a3a78', tie: '#ff4a6a', hat: '#3a6ad0' }],
    'cleric-1': [{ ...suit, bulk: 1.08, hand: 'shirt', skirt: flap(5.6, 5.4, 'cloth', 1.8), gear: all(front(), bowTie('tie', 1.7), pocket('ruby')) }, { cloth: '#f8f6f0', lapel: '#2c2a34', shirt: '#ffffff', pants: '#2c2a34', shoe: '#23222c', tie: '#23222c' }],
  },
  love: {
    // 초콜릿 기사 / 딸기 광전사 / 하트 두건 / 큐피드 / 딸기 케이크 모자 / 초콜릿 꼬마 악마 / 리본 드레스 / 장미 기사
    'warrior-0': [{ ...plate, pauldron: 1.3, ...cape('cloth', 17, 'white'), scarf: 'white', head: (X) => { C.wingHelm()(X); heart(X.hv([0, 14.6, -1]), X.Hd, 4, 'gem', .1); }, gear: all(chestHeart('gem', 2.4), C.tabard('cloth', 'white')) }, { cloth: '#f07a9c', steel: '#8a5640', dark: '#5a3628', gold: '#f8b8c8', white: '#fff0ee', gem: '#f0486a' }],
    'warrior-1': [{ ...plate, chest: 'cloth', pauldron: 1.2, pauldronMat: 'gem', scarf: 'white', ...cape('cloth', 16, 'white'), head: heartHorns('dark', 'gem'), gear: all(furCollar('white', 1.1), chestHeart('white', 1.9)) }, { cloth: '#d0304a', steel: '#6e4434', dark: '#5a3628', gold: '#ffb0b8', white: '#fff4ee', gem: '#ff5a78' }],
    'thief-0': [{ ...rogue, skirt: { h: 6, r: 5.8 }, scarf: 'cloth2', ...cape('cloth', 14, 'cloth2'), head: catHood, gear: all(C.tails('gem', 1.1), chestHeart('gem', 1.8)) }, { cloth: '#6a4034', cloth2: '#ffc8d4', dark: '#54342c', gold: '#ffc8d4', gem: '#f0587e' }],
    'thief-1': [{ ...rogue, skirt: { h: 7.4, r: 6.6 }, legMat: 'white', boot: 'gold', sleeve: 'skin', fore: 'gold', head: wreath(['ruby', 'leaf', 'pink', 'leaf'], 12), gear: all(H.quiver, cherub('white', 1.15), chestHeart('ruby', 1.8), sash('pink', 1)) }, { cloth: '#fff2f0', pink: '#ff9ab8', leaf: '#6ab05a', gold: '#f0c060', ruby: '#e83a5a' }],
    'mage-0': [{ body: 'robe', skirt: { r: 8.2 }, front: 'white', scarf: 'white', head: cakeHat, gear: all(chestHeart('ruby', 1.9), orbitHearts(['gem', 'ruby', 'gem'], 15, 5)) }, { cloth: '#f48aac', cloth2: '#8a5038', gold: '#fff0e8', white: '#fff6ee', gem: '#ff6a92', ruby: '#e02e48' }],
    'mage-1': [{ body: 'robe', skirt: { r: 7.6 }, front: 'gem', scarf: 'gem', head: heartHorns('dark', 'gem'), gear: all(batWings('gem', 'dark', .95), heartTail('gem'), chestHeart('gem', 1.9), orbitHearts(['gem'], 14, 6)) }, { cloth: '#5e382c', dark: '#442820', gold: '#ff9ab4', gem: '#e8406a' }],
    'cleric-0': [{ body: 'robe', skirt: { h: 9.4, r: 8.6, dec: (q, h) => q[1] < -h / 2 + 1.4 || Math.abs(q[1] - .4) < .7 ? { mat: 'white', s: .05 } : pad(q) }, scarf: 'white', wide: 2.9, head: headBow('gem', 3.3), gear: all(backBow('gem', 3), chestHeart('ruby', 1.7), orbitHearts(['gem', 'white'], 14, 8)) }, { cloth: '#ffb4c8', white: '#fff6f4', gold: '#fff0f0', gem: '#f05a88', ruby: '#e83a5a' }],
    'cleric-1': [{ ...plate, pauldron: 1.35, pauldronMat: 'cloth', ...cape('white', 17, 'gem'), scarf: 'white', hand: 'white', head: wreath(['ruby', 'gem', 'leaf'], 12, 1.9), gear: all(chestHeart('ruby', 2.2), C.tabard('white', 'gem')) }, { cloth: '#f088a4', steel: '#ffc4cc', dark: '#b06074', gold: '#f8d890', white: '#fff4f4', gem: '#f0547c', leaf: '#5aa850', ruby: '#d8284a' }],
  },
};
// 새까만 색 단계. 그늘은 거의 검정이고 빛을 받는 가장자리만 밝다
const INK = ['#06060b', '#0d0d15', '#171722', '#242434', '#3c3c54', '#74749a'].map(v => [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16))), JET = Object.fromEntries(['cloth', 'steel', 'dark', 'white', 'fur', 'feather', 'hat', 'leather', 'hair', 'gold', 'cloth2', 'ruby'].map(k => [k, INK]));
JET.cloth2 = JET.gold = R('#3a3a50');
const HERO = { w: 128, h: 108, ax: 60, ay: 86 };
export const FIT_SPECS = Object.fromEntries(Object.entries(FITS).flatMap(([id, jobs]) => Object.entries(jobs).map(([job, [c, col]]) => {
  const [wk, [hold, atk, two], hair, hc, eyes, soft, wk0] = JOB[job];
  return [`fit-${id}-${job}`, { key: `fit:${id}:${job.replace('-', ':')}`, wk, wk0, ...HERO, model: H.human({ hair, ...c }), rows: H.poses(hold, atk, two), eyes, soft, edge: id === 'black' ? '#50506e' : undefined, ramp: { hair: R(hc), gem: R('#5ad0ff'), ...(id === 'black' && JET), ...Object.fromEntries(Object.entries(col).map(([k, v]) => [k, R(v)])) }, info: { face: [43, 39, 30, 30], full: [34, 28, 50, 64] } }];
})));
