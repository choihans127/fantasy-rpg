// 사람 모양 캐릭터(직업, 고블린, 해골, 인간형 보스)의 공통 모형과 자세
import { add, sub, mul, mix, norm, len, ap, mm, ry, rx, rz, basis, ik, cone, ell, box, tri, skirt, carve } from './engine.mjs';
const PI = Math.PI, NV = [0, Math.sin(20 * PI / 180), Math.cos(20 * PI / 180)];
const trimIf = (f) => q => f(q) ? { mat: 'gold' } : null;

/* ----- 몸통 (몸 좌표: +x 왼손 쪽, +y 위, +z 앞) ----- */
export const human = (c) => (o) => {
  const Y = ry(o.yaw), w = v => ap(Y, v), I = Y, hip = o.hip, T = mm(Y, mm(ry(o.twist), rx(o.lean))), at = v => add(w(hip), ap(T, v)), bk = c.bulk || 1;
  const Hd = mm(Y, mm(ry(o.hy || 0), rx((o.hp || 0) - .16))), hc = add(at([0, 9.2, 0]), ap(Hd, [0, 8.6 + (c.neck || 0), .4])), hv = v => add(hc, ap(Hd, v)), sw = o.sway || 0;
  const X = { o, c, Y, w, I, hip, T, at, Hd, hv, sw, bk, stamps: [], sparks: [] }, plate = c.body === 'plate', robe = c.body === 'robe';
  // 다리
  for (const s of [1, -1]) {
    const f = s > 0 ? o.fl : o.fr, hj = add(w(hip), w([s * 2 * bk, -.6, 0])), [k, a] = ik(hj, add(w(f), w([0, 1.8, 0])), 6.4, 6.4, w([s * .3, 0, 1])), L = c.leg || 1;
    cone(hj, k, 2.2 * L, 1.8 * L, c.legMat || 'dark'); cone(mix(k, a, .05), a, 2.1 * L, 1.7 * L, c.boot || 'leather', c.bootTrim === false ? null : trimIf(q => q[1] < .2));
    const ft = mm(Y, mm(ry(s * .2), rx(f[3] || 0))); box(add(a, ap(ft, [0, -.9, .9 * L])), [.9 * L, .4, 1.7 * L], ft, .9, c.boot || 'leather');
  }
  ell(add(w(hip), w([0, .2, 0])), [3.4 * bk, 2.2, 2.7 * bk], I, c.legMat || 'dark');
  // 윗몸
  const chest = c.chest || (plate ? 'steel' : 'cloth');
  ell(at([0, 3, 0]), [3.2 * bk, 3, 2.5 * bk], T, plate ? 'dark' : chest);
  ell(at([0, 1.6, 0]), [3.7 * bk, 1.15, 3 * bk], T, c.belt || 'leather', trimIf(q => q[2] > 2 && Math.abs(q[0]) < 1.1));
  ell(at([0, 5.8, .3]), [4.2 * bk, 3.5, 3.3 * bk], T, chest, c.chestDec || (plate ? trimIf(q => q[2] > .5 && Math.abs(q[1] + 1.9 - Math.abs(q[0]) * .4) < .55) : null));
  if (c.scarf) ell(at([0, 8.6, .4]), [4.6 * bk, 1.7, 4.2 * bk], T, c.scarf);
  if (plate) {
    for (const s of [1, -1]) box(add(w(hip), w([s * 3.4 * bk, -1.7, .2])), [.7, 2.1, 1.9], mm(I, rz(s * .42)), .6, 'steel', trimIf(q => q[1] < -1.5));
    box(add(w(hip), w([0, -3, 2.9 - sw * .3])), [1.6, 3.4, .2], mm(I, rx(-.16 + sw * .16)), .4, 'cloth', trimIf(q => q[1] < -2.7), -.25);
  }
  if (robe || c.skirt) {
    const h = c.skirt?.h || 9, r1 = c.skirt?.r || 6.8, m2 = c.skirt?.mat || 'cloth';
    skirt(add(w(hip), w([0, 1.6 - h / 2, -.1])), I, h, 3.2 * bk, r1 * bk, .86, m2, q => q[1] < -h / 2 + 1.3 ? { mat: 'gold' } : c.front && q[2] > 2 && Math.abs(q[0]) < 1.5 ? { mat: c.front } : { s: Math.sin(Math.atan2(q[0], q[2]) * 7) > .5 ? .1 : Math.sin(Math.atan2(q[0], q[2]) * 7) < -.6 ? -.14 : 0 }, [-.4, -Math.abs(sw) * 1.1 - (o.lean > .1 ? 1.2 : 0)]);
  }
  // 망토
  if (c.cape) {
    const cp = o.cape || [0, 0, 0], n = 8, l = c.capeLen || 14.8, c0 = at([0, 8.2, -2.6 * bk]), end = add(c0, w([cp[0] * .7 - .5, -l + cp[1] * .7, -5.2 + cp[2] * .8]));
    const tilt = Math.atan2(5.2 - cp[2] * .8, l - cp[1] * .7);
    for (let i = 0; i < n; i++) { const t = i / (n - 1), p = add(mix(c0, end, t), w([Math.sin(t * 4 + (o.ph || 0)) * .5 * t, 0, -Math.sin(t * PI) * (o.bow ?? 1)])), wd = (4 + 3.6 * t) * bk;
      box(p, [wd, l / 9, .3], mm(Y, mm(ry(o.twist * (1 - t)), rx(tilt))), .5, c.cape, q => i === n - 1 && q[1] < -.5 ? { mat: c.capeTrim || 'gold' } : { s: Math.sin(q[0] * 1.5 + .6) > .55 ? .14 : Math.sin(q[0] * 1.5 + .6) < -.6 ? -.17 : 0 }); }
  }
  // 팔과 무기
  const hr = at(o.hr), dir = ap(T, norm(o.blade)), hl = o.two ? add(hr, mul(dir, -2.6)) : at(o.hl), bn = norm(add(NV, [.35, .1, 0])), B = basis(dir, bn), sp = d => add(hr, mul(dir, d));
  for (const s of [1, -1]) {
    const S = at([s * 4.5 * bk, 7.2, 0]), la = 4.7 * (c.arm || 1), [e, h] = ik(S, s > 0 ? hl : hr, la, la, ap(T, o.two ? [s * .8, -.5, -.3] : [s * .6, -.2, -.8])), A = c.armR || 1;
    if (robe) { cone(S, e, 1.7, 1.9, 'cloth'); cone(e, mix(e, h, .85), 1.9, 2.5, 'cloth', trimIf(q => q[1] > .95)); }
    else { cone(S, e, 1.6 * A, 1.4 * A, c.sleeve || 'cloth'); cone(e, mix(e, h, .8), 1.75 * A, 1.5 * A, plate ? 'steel' : c.fore || 'leather', c.bootTrim === false ? null : trimIf(q => q[1] < .22)); }
    ell(h, [1.55 * A, 1.55 * A, 1.55 * A], I, c.hand || 'skin');
    if (c.pauldron) ell(at([s * 5 * bk, 7.6, 0]), [2.9, 2.5, 3].map(v => v * (c.pauldron === true ? 1 : c.pauldron)), mm(T, rz(s * -.42)), c.pauldronMat || 'steel', trimIf(q => q[1] < -.7));
    if (s > 0) X.hl = h; else X.hr = h;
  }
  Object.assign(X, { dir, B, sp, tip: sp(20), hrT: hr });
  c.weapon?.(X); c.off?.(X);
  // 머리
  const H = c.headMat || 'skin';
  cone(at([0, 8, 0]), hc, 1.6 * bk, 1.6 * bk, H);
  X.lock = (a, b, r, s = 0, mat = 'hair') => { const m = mix(a, b, .5), o2 = mul(norm([m[0], 0, m[2]]), 1.1), p = add(m, o2); cone(hv(a), hv(p), r, r * .9, mat, () => ({ s })); cone(hv(p), hv(b), r * .9, .3, mat, q => ({ s: s - q[1] * .07 })); };
  X.spike = (a, b, d, r, s = 0, mat = 'hair') => { cone(hv(a), hv(b), r, r * .72, mat, () => ({ s })); cone(hv(b), hv(d), r * .72, .15, mat, () => ({ s: s + .03 })); };
  if (c.face !== false) ell(hv([0, -.6, .3]), [7.7, 7.6, 7.7], Hd, H, c.hair ? q => q[2] < -1 ? { mat: 'hair' } : null : null);
  if (c.hair) { ell(hv([0, 1.6, -1.3]), [9, 8.2, 8.3], Hd, 'hair', () => ({ s: .02 })); c.hair(X); }
  c.head?.(X);
  return X;
};

/* ----- 머리 모양 ----- */
export const bangs = ({ lock }) => { lock([-1.4, 8, 4], [-4.9, 1.1, 7.6], 2.3, .05); lock([.4, 8.3, 4.2], [-1.3, .9, 9.1], 2.1, -.05); lock([1.6, 8.2, 4], [2.4, 1.3, 8.9], 2.1, .06); lock([3, 7.6, 3.2], [5.6, 1, 7], 2.1, -.04); };
export const fringe = ({ lock }) => { lock([-2, 4.4, 5], [-5.2, .4, 6.8], 2, .05); lock([0, 4.8, 5.6], [-1.6, .4, 8.2], 1.9, -.05); lock([1.6, 4.8, 5.6], [2.4, .6, 8], 1.9, .06); lock([3, 4.4, 5], [5.6, .2, 6.4], 1.9, -.04); };
export const sides = ({ lock }, y = -5) => { for (const s of [-1, 1]) { lock([s * 6, 5.6, 2], [s * 8.4, y + .5, 4.6], 2.1); lock([s * 7, 4, -1], [s * 9.8, y, .6], 2.5, -.05); lock([s * 5.6, 3, -5], [s * 8.4, y - 2, -5], 2.7, .05); } };
export const nape = ({ lock, o }, y = -7.5) => { lock([-2.6, 2, -7], [-3.6, y - .5, -7.6], 2.8); lock([2.6, 2, -7], [3.4, y - .5, -7.6], 2.8, .06); lock([0, 3, -7.6], [0, y + .5, -9.4], 2.6, -.06);
  if (o.back) for (const [x, e] of [[-6, .05], [-3, -.05], [0, .06], [3, -.04], [6, .04]]) lock([x * .3, 8.4, -2], [x * 1.25, -.5 - Math.abs(x) * .1, -9.4 + Math.abs(x) * .3], 2.5, e); };
export const spiky = (X) => { const { o, spike } = X; bangs(X); sides(X); nape(X);
  if (o.back) { spike([3, 6, -1], [7.4, 9.6, -1.6], [11.6, 10.4, -2], 2.8, .04); spike([-3, 6, -1], [-6.8, 9.6, -1.6], [-10.6, 11.4, -2], 2.8); spike([0, 6.6, 0], [1.6, 11.2, -.6], [5, 14.4, -1], 2.8, .03); spike([6, 2, -2], [9.6, 3.6, -3], [13, 2.4, -3.4], 2.5, -.03); }
  else { spike([-4, 5, -2], [-8.4, 7.4, -3], [-12.6, 6.4, -4.4], 3); spike([-3, 6, -3], [-6.4, 10.6, -4.4], [-10.6, 12.4, -7], 3.1, .04); spike([1, 6.4, -3], [.4, 11.4, -4.6], [-3.4, 15.2, -6.4], 3, -.02); spike([4, 5.6, -2.6], [6.6, 9.4, -4], [6.2, 13.4, -6.6], 2.7, .05); spike([0, 3, -6], [-1.4, 6.6, -10.4], [-5, 8, -14.6], 3.2, -.03); spike([5.6, 3, -4], [9.4, 5, -5.6], [12.4, 4.4, -8.4], 2.6); } };
export const bob = (X) => { bangs(X); sides(X, -6.5); nape(X, -7); X.spike([0, 8, -1], [-2, 11, -2], [-5.4, 11.6, -3], 1.5, .05); };
export const long = (X) => { const { o, lock, hv, at } = X, f = o.flut ?? 0; bangs(X); sides(X, -7); nape(X, -9);
  for (const [x, e] of [[-6, .05], [-3, -.06], [0, .04], [3, -.05], [6, .05]]) { const a = hv([x * .9, 1.5, -7.4]), b = add(at([x * 1.05, 0 + f * .6, -5.6 - f * .8]), [0, 0, 0]); cone(a, mix(a, b, .6), 2.7, 2.4, 'hair', () => ({ s: e })); cone(mix(a, b, .6), b, 2.4, .5, 'hair', () => ({ s: e - .05 })); } };

/* ----- 머리 장식 ----- */
export const headband = (X) => { const { o, hv, Hd } = X, fl = o.flut ?? 0; ell(hv([0, 4.2, -.4]), [10.2, 1.5, o.back ? 12 : 11], Hd, 'cloth', trimIf(q => q[2] > 9.6 && Math.abs(q[0]) < 2));
  const kn = o.back ? [1, 3.6, -11.6] : [-8.2, 3.4, -5], tl = (a, b, r) => cone(hv(add(kn, a)), hv(add(kn, b)), .9, r, 'cloth', () => ({ s: r > 1.32 ? 0 : -.12 })); ell(hv(kn), [1.5, 1.7, 1.5], Hd, 'cloth');
  if (o.back) { tl([.4, -.6, -.4], [4.6, -6 + fl, -1.6], 1.35); tl([-.2, -.6, -.4], [1, -7.6 + fl, -1.2], 1.3); } else { tl([-.4, -.2, -1], [-5.2, -3 + fl, -3.4], 1.35); tl([-.4, -.4, -1], [-3.4, -6.6 + fl, -3.6], 1.3); } };
export const hood = (mat = 'cloth', o2 = {}) => (X) => { const { hv, Hd, o } = X, open = [0, -2.2, 9.5];
  ell(hv([0, 1.2, -1.2]), [11, 10.6, 10.6], Hd, mat, q => { const a = Math.hypot(q[0] / 8.4, (q[1] + 3.4) / 7.4); return q[2] > 2 && a < 1.14 ? { mat: o2.trim || 'gold' } : { s: Math.abs(q[0]) < .5 && q[2] < 4 ? -.16 : 0 }; }); carve(hv(open), [7.8, 6.9, 11], Hd);
  if (o2.point !== false) { cone(hv([0, 4, -8]), hv([-.6, -3 + (o.flut || 0) * .5, -14.6]), 4.6, 1, mat); }
  for (const s of [-1, 1]) cone(hv([s * 6.5, -7, 1]), hv([s * 3, -9.6, 4]), 2.6, 2, mat); };
export const witchHat = (X) => { const { hv, Hd } = X, m = mm(Hd, rx(-.12));
  ell(hv([0, 5.6, -.6]), [15, 1.3, 14.4], m, 'cloth', q => Math.hypot(q[0] / 15, q[2] / 14.4) > .9 ? { mat: 'gold' } : null); cone(hv([0, 6.4, -.8]), hv([-.6, 11.5, -2]), 8.6, 5.6, 'cloth', q => q[1] < .45 ? { mat: 'cloth2' } : null);
  cone(hv([-.6, 11.5, -2]), hv([-3.4, 17, -4]), 5.4, 3, 'cloth'); cone(hv([-3.4, 17, -4]), hv([-9.4, 18.6, -5]), 3, .8, 'cloth'); ell(hv([-9.6, 18.2, -5]), [1.4, 1.4, 1.4], Hd, 'gold'); ell(hv([2.4, 9.4, 7.4]), [1.8, 1.8, 1.2], Hd, 'ruby'); };
export const veil = (X) => { const { hv, Hd, at, o } = X, f = o.flut ?? 0;
  ell(hv([0, 2.6, -1.9]), [10.6, 9.4, 9.8], Hd, 'white', q => q[2] > 3.4 ? { mat: 'gold' } : { s: Math.sin(q[0] * 1.1) > .7 ? .1 : 0 }); carve(hv([0, -3, 12]), [11, 11.6, 11.5], Hd);
  for (const x of [-7, -3.5, 0, 3.5, 7]) { const a = hv([x * 1.1, 0, -6]), b = at([x * 1.1, 1 + f * .5, -6.4 - f * .7]); cone(a, b, 3, 2.5, 'white', q => q[1] > .97 ? { mat: 'gold' } : { s: x % 7 ? -.1 : .05 }); } };
export const feathered = (X) => { const { hv, Hd } = X; ell(hv([0, 6, -.6]), [11.6, 1.2, 12.6], mm(Hd, mm(rz(.14), rx(.05))), 'cloth2'); ell(hv([0, 8, -1.4]), [8.6, 5, 8.6], Hd, 'cloth2', q => q[1] < .4 ? { mat: 'gold' } : null); for (const [e, r] of [[0, 1.5], [1.6, 1.2]]) { cone(hv([-7, 8, 1]), hv([-10.5 - e, 13 - e, -4]), .7, r, 'ruby'); cone(hv([-10.5 - e, 13 - e, -4]), hv([-15 - e, 13.4 - 2 * e, -9]), r, .3, 'ruby'); } };
export const halo = (X) => { const { hv, Hd, sparks } = X; for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2, b = (i + 1) / 14 * PI * 2; cone(hv([Math.cos(a) * 6.6, 14.4, Math.sin(a) * 6.6 - 1.5]), hv([Math.cos(b) * 6.6, 14.4, Math.sin(b) * 6.6 - 1.5]), .75, .75, 'gold', () => ({ s: .3 })); } };
export const horns = (mat = 'bone', L = 1) => ({ hv }) => { for (const s of [-1, 1]) { cone(hv([s * 7.4, 5.4, 0]), hv([s * 12 * L, 8, -.6]), 2.3 * L, 1.8 * L, mat); cone(hv([s * 12 * L, 8, -.6]), hv([s * 13.6 * L, 14 * L, .6]), 1.8 * L, .3, mat); } };

/* ----- 무기 ----- */
const flat = (q, a) => ({ y: q[1], s: Math.abs(q[0]) < .75 && q[1] < a ? -.27 : q[0] > 0 ? .12 : -.08 });
export const greatsword = (BL = 25, wd = 2.7) => (X) => { const { sp, B, I } = X; cone(sp(-4), sp(2), .8, .8, 'leather'); ell(sp(-4.8), [1.35, 1.35, 1.35], I, 'gold'); box(sp(2.6), [wd * 1.55, .6, .5], B, .5, 'gold'); ell(sp(2.6), [1.5, 1.5, 1.4], B, 'ruby');
  box(sp(3.5 + BL / 2), [wd, BL / 2, .25], B, .3, 'blade', q => flat(q, BL / 2 - 4), .08); box(sp(3.5 + BL + 2.3), [wd * .49, 2.6, .2], B, .3, 'blade', q => flat(q, -9), .88); X.tip = sp(BL + 6.6); };
export const shield = (r = 1) => (X) => { const { hl, T, o } = X, F = mm(T, ry(o.back ? .5 : .12)), c = add(hl, ap(F, [.8, -.4, 2])); ell(c, [5.6 * r, 7 * r, 1.5], F, 'steel', q => { const a = Math.hypot(q[0] / 5.6 / r, q[1] / 7 / r); return a > .8 ? { mat: 'gold' } : Math.abs(q[0]) < .9 || Math.abs(q[1] - 1) < .9 ? { mat: 'steel', s: .12 } : { mat: 'cloth' }; }); ell(add(c, ap(F, [0, 1, 1.3])), [1.6, 1.6, 1.1], F, 'gold'); };
const dagger = (X, h, d, tip) => { const B = basis(d, norm(add(NV, [.35, .1, 0]))), q0 = t => add(h, mul(d, t)); cone(q0(-2.2), q0(1.4), .7, .7, 'leather'); box(q0(1.9), [2.2, .4, .4], B, .4, 'gold'); box(q0(6.6), [1.35, 4.4, .2], B, .3, 'blade', q => ({ s: q[0] > 0 ? .1 : -.16 }), .25); box(q0(12), [.55, 1.6, .15], B, .3, 'blade', null, .85); if (tip) X.tip = q0(14); };
export const daggers = (X) => { dagger(X, X.hr, X.dir, true); dagger(X, X.hl, ap(X.T, norm(X.o.blade2 || [.55, -.25, .6]))); };
export const staff = (kind) => (X) => { const { sp, I, B, o, sparks } = X, g = o.cast || 0; cone(sp(-10), sp(13), .8, .9, kind === 'dark' ? 'dark' : 'wood'); ell(sp(-10), [1.1, 1.1, 1.1], I, 'gold'); ell(sp(11.5), [1.5, 1.2, 1.5], B, 'gold');
  const top = sp(16.4), r = 2.5 + g * .8;
  if (kind === 'dark') { ell(top, [3.4, 3.2, 3.2], X.Hd, 'bone', q => q[2] > 1 && Math.abs(Math.abs(q[0]) - 1.3) < .8 && Math.abs(q[1] - .1) < .9 ? { mat: 'glow' } : null); box(add(top, [0, -3, .6]), [1.4, .8, 1.2], X.Hd, .5, 'bone'); for (const s of [-1, 1]) cone(add(top, ap(X.Hd, [s * 2.6, 1.6, 0])), add(top, ap(X.Hd, [s * 5.4, 5.6, 0])), 1, .3, 'bone'); }
  else if (kind === 'sun') { ell(top, [r, r, r], B, 'glow'); for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2, b = (i + 1) / 16 * PI * 2, p = t => add(top, ap(B, [Math.cos(t) * 4.8, Math.sin(t) * 4.8, 0])); cone(p(a), p(b), .8, .8, 'gold'); if (i % 4 === 0) cone(p(a), add(top, ap(B, [Math.cos(a) * 7.6, Math.sin(a) * 7.6, 0])), 1.1, .2, 'gold'); } }
  else { ell(top, [r, r * 1.15, r], B, 'glow'); for (const s of [-1, 1]) { cone(sp(12), add(sp(15), mul(B[0], s * 3.7)), .9, .9, 'gold'); cone(add(sp(15), mul(B[0], s * 3.7)), add(sp(19.4), mul(B[0], s * 2.8)), .9, .3, 'gold'); } if (kind === 'fire') { cone(top, add(top, [-1.2, 6.4, 0]), 2.3, .3, 'glow'); cone(add(top, [1, 0, 0]), add(top, [1.8, 4.6, 0]), 1.6, .3, 'glow'); } }
  if (g) sparks.push([top, X.c.spark || ['#ffffff', '#bfeaff', '#62b8ff'], 12 + g * 9, 7 + g * 2.4, g * 3]); X.tip = top; };
export const bow = (X) => { const { hr: hl, hl: hr, T, o, at } = X, f = ap(T, [0, 0, 1]), u = ap(T, norm(o.back ? [-.2, 1, 0] : [.2, 1, 0])), P0 = (a) => add(hr, add(mul(u, Math.sin(a) * 12.5), mul(f, (Math.cos(a) - 1) * 6.4))), N = 8, A = 1.25;
  for (let i = 0; i < N; i++) { const a = -A + i / N * 2 * A, b = -A + (i + 1) / N * 2 * A; cone(P0(a), P0(b), 1.2, 1.2, i === 3 || i === 4 ? 'leather' : 'wood'); } for (const s of [-1, 1]) ell(P0(s * A), [1.3, 1.3, 1.3], T, 'gold');
  const nock = o.draw ? hl : mix(P0(-A), P0(A), .5); cone(P0(-A), nock, .32, .32, 'white'); cone(nock, P0(A), .32, .32, 'white'); if (o.draw) { const d = norm(sub(hr, nock)), e = add(hr, mul(d, 4.5)); cone(nock, e, .5, .5, 'wood'); cone(e, add(e, mul(d, 3)), 1.2, .2, 'steel'); cone(nock, add(nock, mul(d, 2)), 1.1, .9, 'ruby'); } X.tip = hr; };
export const quiver = ({ at, T }) => { cone(at([3.5, 1, -4]), at([-3.6, 9, -4.6]), 2, 2.3, 'leather'); for (const [x, z] of [[-4.6, -4.2], [-3.4, -5.4], [-5, -5.4]]) cone(at([x + .4, 9, z]), at([x - 1, 13, z]), .5, 1, 'ruby'); };
export const hammer = (X) => { const { sp, B, I } = X; cone(sp(-4), sp(14), .85, .85, 'wood'); ell(sp(-4.6), [1.3, 1.3, 1.3], I, 'gold'); box(sp(15.5), [5.4, 2.6, 2.4], B, .7, 'steel', q => Math.abs(q[0]) > 4.2 ? { mat: 'gold' } : Math.abs(q[0]) < 1.2 ? { mat: 'gold' } : null); ell(add(sp(15.5), mul(B[2], 3)), [1.4, 1.4, .8], B, 'glow'); X.tip = sp(20); };
export const club = (X) => { const { sp, B } = X; cone(sp(-2.5), sp(6), .9, 1.5, 'wood'); cone(sp(6), sp(14), 1.7, 3, 'wood', q => Math.abs(q[1] - .35) < .1 ? { mat: 'dark' } : null); for (const [t, s] of [[9, 1], [12, -1], [13.5, 1]]) cone(add(sp(t), mul(B[0], s * 2)), add(sp(t + .6), mul(B[0], s * 4.6)), 1, .2, 'bone'); X.tip = sp(17); };
export const rusty = (X) => { const { sp, B } = X; cone(sp(-3), sp(1.6), .75, .75, 'leather'); box(sp(2), [2.8, .5, .4], B, .4, 'dark'); box(sp(10), [1.6, 7.6, .2], B, .3, 'blade', q => ({ s: (q[0] > 0 ? .05 : -.2) - (Math.sin(q[1] * 2.1) > .7 ? .2 : 0) }), .2); X.tip = sp(18); };

/* ----- 자세 ----- */
export const FRONT = .74, BACK = PI - .74;
const HOLD = {   // 무기별로 손의 위치와 방향: i=서기, w=걷기에서 덧붙는 값
  sword: { hr: [-7.4, 1.4, 3], hl: [6.6, 1.2, 1.8], blade: [-.8, -.2, .35], bk: { blade: [-.8, -.12, .25] } },
  guard: { hr: [-7.4, 1.4, 3], hl: [5.4, 3.4, 4.4], blade: [-.8, -.2, .35], bk: { blade: [-.8, -.12, .25] }, fixL: 1 },
  daggers: { hr: [-7.6, 2.4, 2.6], hl: [6.8, 2.2, 3.4], blade: [-.75, -.45, .3], bk: { blade: [-.85, .1, .3], blade2: [.8, -.2, .2] } },
  staff: { hr: [-9.8, 3, 3.4], hl: [6.2, 1.8, 2.2], blade: [-.42, 1, .02], bk: { blade: [-.28, 1, 0] } },
  bow: { hr: [-6.6, 1.6, 2], hl: [10, 3.6, 4], blade: [0, 1, 0], bk: { hl: [8.6, 3.4, 2] }, fixL: 1 },
  club: { hr: [-7.8, 3.4, 3], hl: [6.8, 2.4, 2.6], blade: [-.55, .8, -.1], bk: { blade: [-.75, .7, 0] } },
};
const idle = (i, h) => { const b = [0, -.3, -.7, -.3][i]; return { hip: [0, 13 + b * .5, 0], twist: -.1, lean: .02, hy: -.48, hp: .02, fl: [2.7, 0, 1.6], fr: [-2.9, 0, -1.4], hr: add(h.hr, [0, b * .6, 0]), hl: add(h.hl, [0, b * .6, 0]), blade: h.blade, blade2: h.blade2, cape: [0, b, -.3 * i], ph: i * .7, sway: .1 * i, flut: [0, .5, 1, .5][i] }; };
const walk = (i, h) => { const a = i / 8 * PI * 2, s = Math.sin(a), c = Math.cos(a), st = p => { const S = Math.sin(p), C = Math.cos(p); return [0, Math.max(0, C) * 2.8, S * 4.6, C > 0 ? .5 * C - .1 : 0]; }, L = st(a), R = st(a + PI); L[0] = 1.9; R[0] = -1.9;
  return { hip: [0, 12.7 + Math.abs(c) - .3, 0], twist: -s * .2, lean: .14, hy: -.42, hp: .02, fl: L, fr: R, hr: add(h.hr, [.2, .6 + Math.abs(s) * .4, -1.2 + s * 1.5]), hl: h.fixL ? add(h.hl, [0, .4, 0]) : [6.2, 2.6, 1.2 - s * 3.6], blade: add(h.blade, [0, .06, -.4 + s * .08]), blade2: h.blade2, cape: [s * .8, 4 + c * .8, -5 - Math.abs(c)], bow: .1, ph: a, sway: s * 1.4, flut: 2 + c * 1.4 }; };
const LEG = [{ hip: [0, 12.4, -.8], twist: -.5, lean: -.04, hy: 0, fl: [2.4, 0, 2.8], fr: [-3, 0, -2.8], cape: [1, .5, -1], sway: -.5, flut: 0 }, { hip: [0, 13, 0], twist: -.35, lean: -.12, hy: -.1, fl: [2.4, 0, 3.4], fr: [-2.8, 0, -3], cape: [0, .5, -3], sway: -.8, flut: -.5, shout: 1 }, { hip: [0, 11.7, 2.4], twist: .2, lean: .22, hy: -.5, hp: -.08, fl: [2.6, 0, 5.4], fr: [-2.8, 0, -3.6], cape: [0, 6, -7], bow: -.5, sway: 1, flut: 4, shout: 1 }, { hip: [0, 11.4, 2.6], twist: .35, lean: .26, hy: -.6, hp: -.08, fl: [2.6, 0, 5.4], fr: [-2.8, 0, -3.8], cape: [0, 5, -6], bow: 0, sway: .8, flut: 3, shout: 1 }, { hip: [0, 12.3, 1.2], twist: .1, lean: .12, hy: -.48, fl: [2.6, 0, 4], fr: [-2.8, 0, -2.6], cape: [0, 2, -3], sway: .3, flut: 1.5 }];
const HL = [[6, 3, 4], [6.4, 4, 4], [5.4, 3.4, 3], [6, 3, 2], [6.4, 2, 2]];
const ATK = {
  slash: { f: [{ hr: [-7.6, 9.2, 3], blade: [-.6, .8, -.35] }, { hr: [-8.4, 13, 2.6], blade: [-.25, .95, -.5] }, { hr: [-1.6, 4.4, 7.6], blade: [.25, 0, 1] }, { hr: [-.4, 2.6, 7.2], blade: [.55, -.35, .8] }, { hr: [-3.4, 2.8, 6.6], blade: [.1, -.15, .95] }],
    b: [{ blade: [.3, .85, -.35] }, { blade: [.35, .95, -.2] }, { hr: [-6.4, 5.4, 5.6], hy: .1, blade: [-.75, .1, .6] }, { hr: [-6.4, 3.4, 5.2], hy: .1, blade: [-.85, -.3, .45] }, { hr: [-6.4, 3, 5], hy: .1, blade: [-.8, .3, .4] }], trail: 1 },
  stab: { f: [{ hr: [-8, 7, -1], blade: [-.7, .5, -.4] }, { hr: [-8.4, 9, 1], blade: [-.5, .9, .2] }, { hr: [-1, 5.4, 8.4], blade: [.45, -.1, .9], blade2: [.7, -.3, -.4] }, { hr: [0, 3.4, 8], blade: [.7, -.4, .6], blade2: [.5, .7, .4] }, { hr: [-4, 3, 6], blade: [-.1, -.3, .9] }],
    b: [{ blade: [-.7, .6, -.3] }, { blade: [-.4, .95, 0] }, { hr: [-6.8, 5.6, 6], hy: .1, blade: [-.7, .1, .7] }, { hr: [-6.8, 3.6, 5.4], hy: .1, blade: [-.85, -.4, .4] }, { hr: [-7, 3, 4], hy: .1, blade: [-.85, 0, .3] }], trail: 1 },
  cast: { f: [{ hr: [-8.6, 5, 3], blade: [-.3, 1, -.1], hl: [6, 5, 4] }, { hr: [-8.8, 8, 3.4], blade: [-.34, 1, -.15], hl: [6.4, 7, 5], cast: 1 }, { hr: [-7, 7, 6.4], blade: [.1, .72, .72], hl: [5, 7.4, 6.4], cast: 2 }, { hr: [-7, 6.4, 6], blade: [.05, .8, .6], hl: [5.4, 6.4, 6], cast: 1.4 }, { hr: [-8.2, 4.4, 4.6], blade: [-.15, 1, .2], hl: [6, 3.6, 4], cast: .4 }],
    b: [{}, {}, { hr: [-8, 7, 5], blade: [-.55, .8, .4], hy: .1 }, { hr: [-8, 6.4, 5], blade: [-.5, .85, .3], hy: .1 }, { hy: .1 }] },
  shoot: { f: [{ hl: [4, 4, 8], hr: [0, 4.4, 6.4], draw: 1 }, { hl: [4.4, 4.8, 9], hr: [-4, 5.4, 2], draw: 1 }, { hl: [4.4, 4.8, 9], hr: [-5.6, 6, .6] }, { hl: [4.6, 4.6, 8.8], hr: [-6.4, 6, 0] }, { hl: [6.4, 4, 6], hr: [-6.4, 3, 2] }].map(p => ({ ...p, blade: [0, 1, 0], lean: 0, twist: -.1, hip: [0, 12.6, 0] })),
    b: [{ hl: [-3, 5, 8.4] }, { hl: [-3.4, 5.4, 8.8], hr: [-7, 5.6, 1] }, { hl: [-3.4, 5.4, 8.8], hr: [-8, 6, 0] }, { hl: [-3, 5, 8.4], hr: [-8, 6, 0] }, {}].map(p => ({ ...p, hy: .1 })) },
};
// hold: 드는 법, atk: 공격 동작, two: 두 손으로 휘두르는지
export function poses(hold, atk, two, size = 'hero') {
  const out = [], h = HOLD[hold], A = ATK[atk];
  for (const back of [false, true]) {
    const yaw = back ? BACK : FRONT, hh = back ? { ...h, ...h.bk } : h, x = { yaw, back, ...(back && { hy: .1 }) };
    const at = A.f.map((p, i) => ({ ...LEG[i], hl: HL[i], two: two ? 1 : 0, ...p, ...(back && A.b[i]), yaw, back }));
    if (A.trail) { at[2].trail = [at[1], .12]; at[2].via = back ? [-.6, 1, .5] : [-.05, 1, .8]; at[3].trail = [at[1], .6]; at[3].via = back ? [-.9, .7, .6] : [0, .9, 1]; }
    const W = [...Array(8).keys()].map(i => ({ ...walk(i, hh), ...x })), Id = [0, 1, 2, 3].map(i => ({ ...idle(i, hh), ...x }));
    if (size === 'hero') out.push(Id, W, at); else out.push([1, 3, 5, 7].map(i => W[i]), at.slice(1, 5));
  }
  return out;
}
