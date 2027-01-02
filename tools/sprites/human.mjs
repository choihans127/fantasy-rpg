// 사람 모양 캐릭터(직업, 고블린, 해골, 인간형 보스)의 공통 모형과 자세
import { add, sub, mul, mix, norm, len, ap, mm, ry, rx, rz, basis, ik, cone, ell, box, tri, skirt, carve, count, tagFrom } from './engine.mjs';
const PI = Math.PI, NV = [0, Math.sin(20 * PI / 180), Math.cos(20 * PI / 180)];
const trimIf = (f) => q => f(q) ? { mat: 'gold' } : null;
// 잔 장식: 가죽띠(원뿔의 a~b 자리), 밑창과 앞코, 손가락, 옷단의 두 줄
const wrap = (a, b, mat = 'leather') => q => q[1] > a && q[1] < b ? { mat, s: -.12 } : Math.abs(q[1] - a + .03) < .03 || Math.abs(q[1] - b - .03) < .03 ? { s: -.2 } : null;
const either = (...L) => q => { for (const f of L) { const v = f && f(q); if (v) return v; } return null; };
const sole = (L) => q => q[1] < -.75 ? { s: -.34 } : q[1] < -.45 ? { s: .14 } : Math.abs(q[2] - 1.15 * L) < .17 ? { s: -.26 } : q[2] > 1.3 * L ? { s: .08 } : null;
const fingers = q => q[1] < .35 && Math.abs(Math.abs(q[0]) - .42) < .13 ? { s: -.24 } : q[1] < .5 && q[1] > .25 ? { s: .12 } : null;

// 망토 등의 문장: 마름모 안의 마름모와 위아래의 창끝
const crest = (x, y, on = true) => { if (on === false) return false; const d = Math.abs(x) * 1.15 + Math.abs(y); return d > 2.1 && d < 3 || d < 1.05 || Math.abs(x) < .32 && Math.abs(y) < 4.6 && d > 2.9 || Math.abs(y) < .3 && Math.abs(x) < 3.6 && d > 2.9; };
// 치맛단: 금빛 테, 그 위의 가는 줄과 마름모 자수, 앞폭의 테두리
const hem = (h, front) => q => { const a = Math.atan2(q[0], q[2]), y = q[1] + h / 2, f = front && q[2] > 1.5 ? Math.abs(q[0]) - 1.5 : 9;
  if (y < 1.15) return { mat: 'gold', s: y > .8 ? .12 : Math.abs(Math.sin(a * 9)) < .25 ? -.24 : 0 };
  if (h > 7 && y > 1.55 && y < 1.95) return { mat: 'gold', s: -.06 };
  if (f < -.2) return { mat: front, s: Math.abs(q[0]) < .2 ? -.14 : 0 }; if (f < .2) return { mat: 'gold', s: -.04 };
  const d = h < 7 ? 9 : Math.abs((((a * 1.6 + .5) % 1) + 1) % 1 - .5) * 3.4 + Math.abs(y - 3.1) * .85; if (d < .9) return { mat: 'gold', s: d < .4 ? .16 : -.06 };
  const k = Math.sin(a * 7); return { s: k > .5 ? .1 : k < -.6 ? -.14 : 0 }; };
/* ----- 몸통 (몸 좌표: +x 왼손 쪽, +y 위, +z 앞) ----- */
export const human = (c) => (o) => {
  const Y = ry(o.yaw), w = v => ap(Y, v), I = Y, hip = [o.hip[0], o.hip[1] + 1.5, o.hip[2]], T = mm(Y, mm(ry(o.twist), rx(o.lean))), at = v => add(w(hip), ap(T, v)), bk = (c.bulk || 1) * .84;
  const Hd = mm(Y, mm(ry(o.hy || 0), rx((o.hp || 0) - .16))), hc = add(at([0, 9.2, 0]), ap(Hd, [0, 8.6 + (c.neck || 0), .4])), hv = v => add(hc, ap(Hd, v)), sw = o.sway || 0;
  const X = { o, c, Y, w, I, hip, T, at, Hd, hv, sw, bk, stamps: [], sparks: [] }, plate = c.body === 'plate', robe = c.body === 'robe';
  // 다리
  for (const s of [1, -1]) {
    const f = s > 0 ? o.fl : o.fr, hj = add(w(hip), w([s * 2 * bk, -.6, 0])), [k, a] = ik(hj, add(w(f), w([0, 1.8, 0])), 7.15, 7.15, w([s * .3, 0, 1])), L = (c.leg || 1) * .8;
    const under = robe || (c.skirt?.h || 0) >= 8;   // 긴 치마 속의 다리는 무릎 아래만 보인다
    if (!under) cone(hj, k, 2.2 * L, 1.8 * L, c.legMat || 'dark'); cone(mix(k, a, under ? .42 : .05), a, 2.1 * L * .86, 1.7 * L * .86, c.shin || c.boot || 'leather', under ? q => q[1] > .5 && q[1] < .72 ? { mat: c.belt || 'leather', s: -.1 } : null : c.bootTrim === false ? null : either(trimIf(q => q[1] < .2), q => q[1] < .27 ? { s: -.24 } : null, plate ? q => Math.abs(q[1] - .6) < .05 ? { s: -.22 } : null : wrap(.56, .7, c.belt)));
    const ft = mm(Y, mm(ry(s * .2), rx(f[3] || 0))); box(add(a, ap(ft, [0, -.9, .9 * L])), [.72 * L, .35, 1.4 * L], ft, .85, c.boot || 'leather', sole(L));
    // 무릎받이, 발목띠의 버클, 허벅지의 띠
    const fw = ap(Y, norm([s * .3, 0, 1])), kc = add(k, mul(fw, .75 * L)), KM = basis(norm(sub(k, hj)), fw);
    if (plate) { ell(kc, [1.75 * L, 1.95 * L, 1.35], KM, c.boot === 'gold' ? 'steel' : c.boot || 'steel', q => Math.hypot(q[0] / 1.75, q[1] / 1.95) / L > .74 ? { mat: 'gold' } : Math.abs(q[0]) < .3 ? { s: .2 } : null); cone(add(kc, mul(fw, .9)), add(kc, mul(fw, 1.9)), .6, .15, 'gold'); }
    else if (!under && c.bootTrim !== false) { ell(kc, [1.45 * L, 1.6 * L, 1.1], KM, c.boot || 'leather', q => Math.hypot(q[0] / 1.45, q[1] / 1.6) / L > .72 ? { s: -.22 } : { s: .1 }); cone(mix(hj, k, .46), mix(hj, k, .6), 2.15 * L, 2.08 * L, c.belt || 'leather', () => ({ s: -.06 })); }
    if (c.bootTrim !== false && !plate) box(add(mix(k, a, .63), mul(fw, 1.95 * L)), [.55, .5, .15], mm(Y, ry(s * .3)), .2, 'gold', q => Math.abs(q[0]) < .3 && Math.abs(q[1]) < .25 ? { mat: c.boot || 'leather', s: -.3 } : null);
  }
  ell(add(w(hip), w([0, .2, 0])), [3.4 * bk, 2.2, 2.7 * bk], I, c.legMat || 'dark');
  // 윗몸
  const chest = c.chest || (plate ? 'steel' : 'cloth');
  ell(at([0, 3, 0]), [3.2 * bk, 3, 2.5 * bk], T, plate ? 'dark' : chest);
  ell(at([0, 1.6, 0]), [3.7 * bk, 1.15, 3 * bk], T, c.belt || 'leather', q => Math.abs(Math.abs(q[1]) - .62) < .13 ? { s: .2 } : Math.abs(q[1]) < .22 && Math.abs(Math.sin(q[0] * 2.6)) < .3 ? { s: -.3 } : null);
  box(at([0, 1.6, 3 * bk]), [1.05, .85, .25], T, .3, 'gold', q => Math.abs(q[0]) < .5 && Math.abs(q[1]) < .38 ? { mat: c.belt || 'leather', s: -.3 } : { s: q[1] > .5 ? .14 : 0 });
  if (c.pouch ?? (!robe && !(c.skirt?.h >= 8) && (c.belt || 'leather') === 'leather')) { const P = mm(T, ry(.9)), pc = at([3.3 * bk, .3, 1.9 * bk]); box(pc, [1.05, 1.05, .55], P, .45, c.belt || 'leather', q => q[1] > -.1 ? { s: .1 } : q[1] > -.35 ? { s: -.3 } : null); ell(add(pc, ap(P, [0, -.35, 1.05])), [.42, .42, .3], P, 'gold'); }
  ell(at([0, 5.8, .3]), [4.2 * bk, 3.5, 3.3 * bk], T, chest, c.chestDec || (plate ? q => { if (q[2] < .5) return null; const v = q[1] + 1.9 - Math.abs(q[0]) * .4, e = q[1] - .9 - Math.abs(q[0]) * .22; return Math.abs(v) < .55 ? { mat: 'gold' } : Math.abs(v - .8) < .2 || Math.abs(e) < .16 ? { s: -.26 } : Math.abs(e - .34) < .18 ? { s: .14 } : Math.abs(q[0]) < .18 ? { s: .2 } : Math.abs(q[0]) < .5 ? { s: -.12 } : v > 1.1 && v < 1.6 && Math.abs(Math.sin(q[0] * 2.4)) > .92 ? { mat: 'gold', s: .1 } : null; }
    : robe || c.chest === 'skin' ? null : q => q[2] > 1 && Math.abs(q[0]) < .17 ? { s: -.28 } : q[2] > 1 && Math.abs(q[0]) < .75 && Math.abs(Math.sin(q[1] * 2.5)) < .3 ? { mat: 'gold', s: -.08 } : Math.abs(Math.abs(q[0]) - 2.5) < .15 ? { s: -.2 } : null));
  if (c.scarf) ell(at([0, 8.6, .4]), [4.6 * bk, 1.7, 4.2 * bk], T, c.scarf);
  if (plate) {
    for (const s of [1, -1]) box(add(w(hip), w([s * 3.4 * bk, -1.7, .2])), [.7, 2.1, 1.9], mm(I, rz(s * .42)), .6, 'steel', trimIf(q => q[1] < -1.5));
    box(add(w(hip), w([0, -3, 2.9 - sw * .3])), [1.6, 3.4, .2], mm(I, rx(-.16 + sw * .16)), .4, 'cloth', q => q[1] < -2.9 || Math.abs(q[0]) > 1.5 - q[1] * .1 ? { mat: 'gold' } : q[1] < -2.55 ? { s: -.25 } : Math.abs(Math.abs(q[0]) * 1.25 + Math.abs(q[1] + .2) - 1) < .3 ? { mat: 'gold' } : Math.abs(q[0]) * 1.25 + Math.abs(q[1] + .2) < .7 ? { s: -.2 } : null, -.25);
  }
  if (robe || c.skirt) {
    const h = c.skirt?.h || 9, r1 = c.skirt?.r || 6.8, m2 = c.skirt?.mat || 'cloth';
    skirt(add(w(hip), w([0, 1.6 - h / 2, -.1])), I, h, 3.2 * bk, r1 * bk, .86, m2, c.skirt?.dec ? q => c.skirt.dec(q, h) : hem(h, c.front), [-.4, -Math.abs(sw) * 1.1 - (o.lean > .1 ? 1.2 : 0)]);
  }
  // 망토
  if (c.cape) {
    const cp = o.cape || [0, 0, 0], n = 8, l = c.capeLen || 14.8, c0 = at([0, 8.2, -2.6 * bk]), end = add(c0, w([cp[0] * .7 - .5, -l + cp[1] * .7, -5.2 + cp[2] * .8]));
    const tilt = Math.atan2(5.2 - cp[2] * .8, l - cp[1] * .7);
    for (let i = 0; i < n; i++) { const t = i / (n - 1), p = add(mix(c0, end, t), w([Math.sin(t * 4 + (o.ph || 0)) * .5 * t, 0, -Math.sin(t * PI) * (o.bow ?? 1)])), wd = (4 + 3.6 * t) * bk;
      box(p, [wd, l / 9, .3], mm(Y, mm(ry(o.twist * (1 - t)), rx(tilt))), .5, c.cape, q => i === n - 1 && q[1] < -.5 || wd + .5 - Math.abs(q[0]) < .78 ? { mat: c.capeTrim || 'gold' } : crest(q[0], (i - 4.1) * l / 8.2 - q[1], c.crest) ? { mat: c.capeTrim || 'gold' } : { s: Math.sin(q[0] * 1.5 + .6) > .55 ? .14 : Math.sin(q[0] * 1.5 + .6) < -.6 ? -.17 : 0 }); }
  }
  if (c.cape && !robe) for (const s of [1, -1]) { ell(at([s * 3.4 * bk, 8, 2.9]), [.85, .85, .5], T, 'gold', q => Math.hypot(q[0], q[1]) < .4 ? { s: -.3 } : null); }
  // 팔과 무기
  const hr = at(o.hr), dir = ap(T, norm(o.blade)), hl = o.two ? add(hr, mul(dir, -2.6)) : at(o.hl), bn = norm(add(NV, [.35, .1, 0])), B = basis(dir, bn), sp = d => add(hr, mul(dir, d));
  for (const s of [1, -1]) {
    const S = at([s * 4.5 * bk, 7.2, 0]), la = 4.7 * (c.arm || 1), [e, h] = ik(S, s > 0 ? hl : hr, la, la, ap(T, o.two ? [s * .8, -.5, -.3] : [s * .6, -.2, -.8])), A = (c.armR || 1) * .82;
    if (robe) { const m = c.sleeve || 'cloth', w2 = (c.wide || 2.5) * .84; cone(S, e, 1.5, 1.6, m, c.sleeveDec ? q => c.sleeveDec(q[1] * .5) : q => Math.abs(q[1] - .62) < .05 ? { mat: 'gold', s: -.05 } : Math.abs(q[1] - .5) < .04 ? { s: -.2 } : null); cone(e, mix(e, h, .66), 1.6, w2, m, c.sleeveDec ? q => c.sleeveDec(.5 + q[1] * .5) : either(q => q[1] > 1.06 ? { s: -.3 } : null, trimIf(q => q[1] > .84), q => q[1] > .76 ? { s: -.24 } : q[1] > .6 && q[1] < .68 ? { mat: 'gold', s: -.06 } : null)); }
    else { cone(S, e, 1.6 * A, 1.4 * A, c.sleeve || 'cloth', c.sleeve === 'skin' ? null : q => q[1] > .5 && q[1] < .62 ? { s: -.18 } : null); cone(e, mix(e, h, .8), 1.75 * A, 1.5 * A, plate ? c.vambrace || 'steel' : c.fore || 'leather', either(c.bootTrim === false ? null : trimIf(q => q[1] < .2), q => q[1] < .3 && q[1] > .2 ? { s: -.24 } : Math.abs(q[1] - .56) < .05 || Math.abs(q[1] - .74) < .05 ? { s: -.22 } : Math.abs(q[1] - .65) < .04 ? { s: .12 } : null));
      if (plate) { ell(e, [1.9 * A, 1.7 * A, 1.9 * A], I, c.vambrace || 'steel', q => Math.hypot(q[0], q[1]) > 1.45 * A ? { s: -.16 } : null); cone(mix(e, h, .74), mix(e, h, .86), 1.85 * A, 2.05 * A, c.vambrace || 'steel', q => q[1] > .6 ? { mat: 'gold' } : null); } }
    ell(h, [1.5 * A, 1.5 * A, 1.5 * A], I, c.hand || 'skin', fingers);
    if (c.pauldron) ell(at([s * 5 * bk, 7.6, 0]), [2.9, 2.5, 3].map(v => v * (c.pauldron === true ? 1 : c.pauldron) * .86), mm(T, rz(s * -.42)), c.pauldronMat || 'steel', q => q[1] < -.95 ? { mat: 'gold' } : q[1] < -.65 ? { s: -.26 } : Math.abs(q[1] - .55) < .16 ? { s: -.22 } : Math.abs(q[1] - .88) < .17 ? { s: .16 } : null);
    if (c.pauldron) { const pk = c.pauldron === true ? 1 : c.pauldron, PM = mm(T, rz(s * -.62)); ell(at([s * 5.9 * bk, 6.2, 0]), [2.2 * pk, 1.7, 2.45 * pk], PM, c.pauldronMat || 'steel', q => q[1] < -.6 ? { mat: 'gold' } : q[1] < -.35 ? { s: -.22 } : null); ell(at([s * 5.2 * bk, 8 + .2 * pk, 2.75 * pk]), [.55, .55, .4], T, 'gold'); }
    if (s > 0) X.hl = h; else X.hr = h;
  }
  Object.assign(X, { dir, B, sp, tip: sp(20), hrT: hr });
  c.weapon?.(X); c.gear?.(X);
  if (o.wp) { const n = count(); o.wp.make(X); tagFrom(n); }   // 캐릭터가 착용한 무기(weapons.mjs)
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
// 앞머리: 정수리에서 이마로 내려오는 납작하고 끝이 뾰족한 가닥. [뿌리 x, 끝 x, 끝 y, 굵기, 밝기]
const fall = ({ lock, o }, L) => { if (o.back) return; for (const [x0, x, y, r, e] of L) { const z = Math.sqrt(Math.max(4, 74 - x * x * .95)); lock([x0, 7.6, 4.6], [x, y + .3, z + .5], r, e + .07); } };
export const bangs = (X) => fall(X, [[-3.4, -7, -1.6, 2, .02], [-2.2, -4.7, .2, 2.2, .07], [-.8, -2.1, -1.4, 2.1, -.03], [.6, .7, .6, 2, .06], [1.6, 3, -.6, 2.1, -.02], [2.8, 5.2, .5, 2, .05], [3.8, 7.2, -1.8, 1.9, -.05]]);
export const fringe = (X) => fall(X, [[-3.2, -6.4, -.6, 2, .04], [-1.6, -3.4, .6, 2.1, -.03], [0, -.4, 0, 2, .06], [1.5, 2.4, .8, 2, -.02], [3.2, 5.6, -.4, 2, .04]]);
export const sides = ({ lock }, y = -5) => { for (const s of [-1, 1]) { lock([s * 6, 5.6, 2], [s * 8.4, y + .5, 4.6], 2.1); lock([s * 7, 4, -1], [s * 9.8, y, .6], 2.5, -.05); lock([s * 5.6, 3, -5], [s * 8.4, y - 2, -5], 2.7, .05); } };
export const nape = ({ lock, o }, y = -7.5) => { lock([-2.6, 2, -7], [-3.6, y - .5, -7.6], 2.8); lock([2.6, 2, -7], [3.4, y - .5, -7.6], 2.8, .06); lock([0, 3, -7.6], [0, y + .5, -9.4], 2.6, -.06);
  if (o.back) for (const [x, e] of [[-6, .05], [-3, -.05], [0, .06], [3, -.04], [6, .04]]) lock([x * .3, 8.4, -2], [x * 1.25, -.5 - Math.abs(x) * .1, -9.4 + Math.abs(x) * .3], 2.5, e); };
export const spiky = (X) => { const { o, spike } = X; bangs(X); sides(X, -4.4); nape(X, -6.4);
  // 정수리를 둘러 바깥으로 뻗는 덤불 같은 가닥
  for (const [a, b, d, r, e] of [[[-5, 5.6, 0], [-9.2, 8, -1.5], [-12.8, 6.6, -3], 3.3, 0], [[-3.6, 7.2, -1], [-7, 11.2, -2.6], [-11, 12, -5], 3.3, .05], [[0, 7.6, 0], [-2, 12, -1.6], [-5.8, 14.2, -3.8], 3.3, -.02], [[3, 7.4, -.4], [3.4, 11.4, -2], [1.2, 14.4, -4], 3.1, .06], [[5.6, 5.6, 0], [8.8, 8.6, -1.6], [9.4, 11.8, -3.4], 2.9, .02], [[7, 2.6, -1], [10.6, 4, -2.2], [13, 5.8, -4], 2.7, -.04], [[-7, 2.5, -1], [-10.6, 2.4, -2.2], [-13.6, .2, -3.4], 2.8, .03], [[7.2, -.6, -1.6], [10.4, -1.2, -2.4], [12.8, -3.2, -3.6], 2.5, .02], o.back ? [[-.6, 3, -7], [-1.6, -.6, -10.2], [-3, -5, -10.6], 3, .04] : [[0, 5, -5], [-1, 8.4, -9], [-4, 9, -12.6], 3.2, -.03]]) spike(a, b, d, r, e); };
export const bob = (X) => { bangs(X); sides(X, -6.5); nape(X, -7); X.spike([0, 8, -1], [-2, 11, -2], [-5.4, 11.6, -3], 1.5, .05); };
export const long = (X) => { const { o, lock, hv, at } = X, f = o.flut ?? 0; bangs(X); sides(X, -7); nape(X, -9);
  for (const [x, e] of [[-6, .05], [-3, -.06], [0, .04], [3, -.05], [6, .05]]) { const a = hv([x * .9, 1.5, -7.4]), b = add(at([x * 1.05, 0 + f * .6, -5.6 - f * .8]), [0, 0, 0]); cone(a, mix(a, b, .6), 2.7, 2.4, 'hair', () => ({ s: e })); cone(mix(a, b, .6), b, 2.4, .5, 'hair', () => ({ s: e - .05 })); } };

/* ----- 머리 장식 ----- */
export const headband = (X) => { const { o, hv, Hd } = X, fl = o.flut ?? 0; ell(hv([0, 3.9, -.6]), [9.7, 1.3, o.back ? 11 : 10], Hd, 'cloth', trimIf(q => q[2] > 9.6 && Math.abs(q[0]) < 2));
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
export const quiver = ({ at, T }) => { cone(at([3.5, 1, -4]), at([-3.6, 9, -4.6]), 2, 2.3, 'leather'); for (const [x, z] of [[-4.6, -4.2], [-3.4, -5.4], [-5, -5.4]]) cone(at([x + .4, 9, z]), at([x - 1, 13, z]), .5, 1, 'ruby'); };
export const club = (X) => { const { sp, B } = X; cone(sp(-2.5), sp(6), .9, 1.5, 'wood'); cone(sp(6), sp(14), 1.7, 3, 'wood', q => Math.abs(q[1] - .35) < .1 ? { mat: 'dark' } : null); for (const [t, s] of [[9, 1], [12, -1], [13.5, 1]]) cone(add(sp(t), mul(B[0], s * 2)), add(sp(t + .6), mul(B[0], s * 4.6)), 1, .2, 'bone'); X.tip = sp(17); };
export const rusty = (X) => { const { sp, B } = X; cone(sp(-3), sp(1.6), .75, .75, 'leather'); box(sp(2), [2.8, .5, .4], B, .4, 'dark'); box(sp(10), [1.6, 7.6, .2], B, .3, 'blade', q => ({ s: (q[0] > 0 ? .05 : -.2) - (Math.sin(q[1] * 2.1) > .7 ? .2 : 0) }), .2); X.tip = sp(18); };

/* ----- 자세 ----- */
export const FRONT = .74, BACK = PI - .74;
export const HOLD = {   // 무기별로 손의 위치와 방향: i=서기, w=걷기에서 덧붙는 값
  sword: { hr: [-7.4, 1.4, 3], hl: [6.6, 1.2, 1.8], blade: [-.8, -.2, .35], bk: { blade: [-.8, -.12, .25] } },
  guard: { hr: [-7.4, 1.4, 3], hl: [5.4, 3.4, 4.4], blade: [-.8, -.2, .35], bk: { blade: [-.8, -.12, .25] }, fixL: 1 },
  daggers: { hr: [-7.6, 2.4, 2.6], hl: [6.8, 2.2, 3.4], blade: [-.75, -.45, .3], bk: { blade: [-.85, .1, .3], blade2: [.8, -.2, .2] } },
  staff: { hr: [-10.6, 3, 2.6], hl: [6.2, 1.8, 2.2], blade: [-.72, 1, -.1], bk: { blade: [-.5, 1, 0] } },
  bow: { hr: [-6.6, 1.6, 2], hl: [11.4, 3.6, 3.6], blade: [0, 1, 0], bk: { hl: [9.4, 3.4, 2] }, fixL: 1 },
  club: { hr: [-7.8, 3.4, 3], hl: [6.8, 2.4, 2.6], blade: [-.55, .8, -.1], bk: { blade: [-.75, .7, 0] } },
};
const idle = (i, h) => { const b = [0, -.3, -.7, -.3][i]; return { hip: [0, 13 + b * .5, 0], twist: -.1, lean: .02, hy: -.48, hp: .02, fl: [2.7, 0, 1.6], fr: [-2.9, 0, -1.4], hr: add(h.hr, [0, b * .6 + (h.play ? [0, -.9, -1.6, -.7][i] : 0), 0]), hl: add(h.hl, [0, b * .6, 0]), blade: h.blade, blade2: h.blade2, cape: [0, b, -.3 * i], ph: i * .7, sway: .1 * i, flut: [0, .5, 1, .5][i] }; };
const walk = (i, h) => { const a = i / 8 * PI * 2, s = Math.sin(a), c = Math.cos(a), st = p => { const S = Math.sin(p), C = Math.cos(p); return [0, Math.max(0, C) * 2.8, S * 4.6, C > 0 ? .5 * C - .1 : 0]; }, L = st(a), R = st(a + PI); L[0] = 1.9; R[0] = -1.9;
  return { hip: [0, 12.7 + Math.abs(c) - .3, 0], twist: -s * .2, lean: .14, hy: -.42, hp: .02, fl: L, fr: R, hr: add(h.hr, h.play ? [0, .4 + s * .9, 0] : [.2, .6 + Math.abs(s) * .4, -1.2 + s * 1.5]), hl: h.fixL ? add(h.hl, [0, .4, 0]) : [6.2, 2.6, 1.2 - s * 3.6], blade: h.play ? h.blade : add(h.blade, [0, .06, -.4 + s * .08]), blade2: h.blade2, cape: [s * .8, 4 + c * .8, -5 - Math.abs(c)], bow: .1, ph: a, sway: s * 1.4, flut: 2 + c * 1.4 }; };
export const LEG = [{ hip: [0, 12.4, -.8], twist: -.5, lean: -.04, hy: 0, fl: [2.4, 0, 2.8], fr: [-3, 0, -2.8], cape: [1, .5, -1], sway: -.5, flut: 0 }, { hip: [0, 13, 0], twist: -.35, lean: -.12, hy: -.1, fl: [2.4, 0, 3.4], fr: [-2.8, 0, -3], cape: [0, .5, -3], sway: -.8, flut: -.5, shout: 1 }, { hip: [0, 11.7, 2.4], twist: .2, lean: .22, hy: -.5, hp: -.08, fl: [2.6, 0, 5.4], fr: [-2.8, 0, -3.6], cape: [0, 6, -7], bow: -.5, sway: 1, flut: 4, shout: 1 }, { hip: [0, 11.4, 2.6], twist: .35, lean: .26, hy: -.6, hp: -.08, fl: [2.6, 0, 5.4], fr: [-2.8, 0, -3.8], cape: [0, 5, -6], bow: 0, sway: .8, flut: 3, shout: 1 }, { hip: [0, 12.3, 1.2], twist: .1, lean: .12, hy: -.48, fl: [2.6, 0, 4], fr: [-2.8, 0, -2.6], cape: [0, 2, -3], sway: .3, flut: 1.5 }];
export const HL = [[6, 3, 4], [6.4, 4, 4], [5.4, 3.4, 3], [6, 3, 2], [6.4, 2, 2]];
export const ATK = {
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
