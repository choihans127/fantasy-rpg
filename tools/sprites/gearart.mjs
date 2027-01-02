// 장비 창에 나오는 무기 그림(img/g/직업-번호.png, 한 줄에 일곱 등급). 손에 든 무기(weapons.mjs)와는 상관없다.
// 번호는 0 처음, 1과 2는 2차 갈래의 무기(js/data.js의 JOB_WEAPON). 등급은 색만이 아니라 모양도 저마다의 주제를 따른다:
//   0 Normal 낡고 수수한 쇠와 가죽, 1 Rare 은장식과 푸른 보석, 2 Epic 초승달과 자수정, 3 Elite 잎과 덩굴, 4 Legendary 해와 불꽃, 5 Mythic 가시와 붉은 눈, 6 Divine 깃과 무지갯빛
import { board, bend, mirror, PRISM, N } from './gearkit.mjs';
const GRADES_N = 7;
const MATS = [
  { blade: '#a4a8ac', metal: '#84786c', grip: '#7a5033', wood: '#94643c', gem: '#9a7258', glow: '#d0c0a4', acc: '#a8503c', soft: '#b89c78' },
  { blade: '#8cc4f4', metal: '#c2cee2', grip: '#34508a', wood: '#56689c', gem: '#2a7af0', glow: '#8ae4ff', acc: '#3a78d8', soft: '#a8c4e4' },
  { blade: '#a884f4', metal: '#d8c8f4', grip: '#4a3484', wood: '#5c4496', gem: '#f050d8', glow: '#f4a4ff', acc: '#7c50d4', soft: '#8a68d8' },
  { blade: '#74ecb8', metal: '#e4c458', grip: '#2c6a4c', wood: '#7a7a3a', gem: '#10c48c', glow: '#b4ffdc', acc: '#3cb85c', soft: '#8ad05a' },
  { blade: '#ffd668', metal: '#f2a030', grip: '#8a2c20', wood: '#a8482a', gem: '#ff4020', glow: '#fff09c', acc: '#ff6a20', soft: '#ffae3c' },
  { blade: '#6c2446', metal: '#54304c', grip: '#341a2e', wood: '#4c1e36', gem: '#ff2050', glow: '#ff6a92', acc: '#d42048', soft: '#8a2a4c' },
  { blade: '#dcd4f4', metal: '#f4d890', grip: '#9c8cd4', wood: '#dcd8f0', gem: '#58b4ff', glow: '#fbf4ff', acc: '#f4f4ff', soft: '#c4b4f0' },
];
const HALO = [0, 0, 0, 0, '#ffb040', '#ff3a68', '#c8b0ff'];
const prism = (k = .16, off = 0) => (u, v) => PRISM[((Math.floor((u + v * .3) * k + off) % 5) + 5) % 5];
const flow = (k = .5, a = .13) => (u, v) => Math.sin(u * k + v * .5) > .55 ? a : 0;   // 결을 따라 흐르는 빛
/* ----- 등급마다의 장식 하나: F의 (u, v)에서 각도 a로 길이 l. 날밑, 지팡이 머리, 활 끝이 모두 이것을 쓴다 ----- */
function orn(F, g, u, v, a, l) {
  const f = F.sub(u, v, a), w = l * .24;
  if (g === 0) { f.tube([[-1, 0], [l * .8, 0]], w * .8, w * .8, 'metal'); }
  if (g === 1) { f.tube([[-1, 0], [l * .7, 0]], w * .7, w * .95, 'metal'); f.dia(l * .84, 0, l * .26, w * 1.25, 'metal'); }
  if (g === 2) { f.tube([[-1, 0], [l * .42, l * .12], [l * .8, -l * .06], [l, -l * .42]], w * 1.15, .25, 'metal'); }
  if (g === 3) { f.leaf(l * .1, 0, 34, l * .72, w * 1.05, 'soft'); f.leaf(-1, 0, 0, l * 1.06, w * 1.35, 'acc'); }
  if (g === 4) { f.fire(0, 0, 30, l * .72, w * .95, 'acc'); f.fire(0, 0, -24, l * .7, w * .95, 'acc'); f.fire(-1, 0, 0, l * 1.1, w * 1.15, 'metal'); f.fire(0, 0, 0, l * .62, w * .5, 'glow', { line: 0, lit: .6 }); }
  if (g === 5) { f.tube([[l * .42, l * .05], [l * .62, l * .42]], w * .7, .2, 'metal'); f.tube([[-1, 0], [l * .45, l * .12], [l * .85, -l * .08], [l * 1.05, -l * .5]], w * 1.2, .2, 'metal'); f.tube([[l * .1, 0], [l * .48, l * .1], [l * .78, -l * .04]], .6, .4, 'gem', { line: 0, lit: .5, thin: 1 }); }
  if (g === 6) { for (const [i, [b, k]] of [[40, .72], [21, .98], [2, 1.26]].entries()) f.plume(i * l * .05 - 1, 0, b, l * k, Math.max(1.8, w * .9), i === 1 ? 'soft' : 'acc', { add: (x, y) => Math.abs(y + w * .1) < .4 ? -.08 : .14 }); f.ell(0, 0, w * .8, w * .8, 'metal'); }
}
// 등급마다의 보석
function jewel(F, g, u, v, r) {
  if (g === 0) return F.ell(u, v, r * .8, r * .8, 'metal');
  if (g === 2) return F.dia(u, v, r * 1.35, r);
  if (g === 5) { F.ell(u, v, r * 1.25, r, 'acc', { b: r }); F.ell(u, v, r * .9, r * .68, 'glow', { line: 0, lit: .5 }); return F.ell(u, v, r * .85, r * .26, '#1c0a18', { line: 0, shine: 0, thin: 1 }); }
  F.ell(u, v, r + .9, r + .9, 'metal'); F.gem(u, v, r); if (g === 6) F.gem(u, v, r, (x, y) => PRISM[Math.floor((Math.atan2(y - v, x - u) / Math.PI / 2 + .5) * 4.999)], { line: 0 });
}
// 손잡이: u0에서 u1까지 감은 가죽
const grip = (F, g, u0, u1, r = 1.7, mat = 'grip') => F.tube([[u0, 0], [u1, 0]], r, r, mat, { add: (u, v) => Math.sin(u * 1.9 + v * .9) > .35 ? .14 : -.1 });
const shaft = (F, g, u0, u1, r = 1.5) => {   // 긴 자루
  F.tube([[u0, 0], [u1, 0]], r, r, g === 5 ? 'metal' : 'wood', { add: (u, v) => (Math.sin(u * .8 + v) > .86 ? -.16 : 0) + (g > 3 && Math.sin(u * .55 - v * .8) > .8 ? .16 : 0) });
  if (g) for (const t of [.3, .62]) F.tube([[u0 + (u1 - u0) * t - .6, 0], [u0 + (u1 - u0) * t + .6, 0]], r + .7, r + .7, g === 5 ? 'acc' : 'metal', { b: 2 });
  if (g === 3) for (const [t, s] of [[.16, 1], [.44, -1], [.8, 1]]) F.leaf(u0 + (u1 - u0) * t, s * r * .6, s * 48, 5, 1.7, 'acc');
  if (g === 5) for (const [t, s] of [[.14, -1], [.46, 1], [.78, -1]]) F.tube([[u0 + (u1 - u0) * t, s * r * .5], [u0 + (u1 - u0) * t + 2.4, s * (r + 2.6)]], 1.1, .2, 'metal');
  if (g === 2) F.dia(u0, 0, 3.2, 2.2); else if (g === 6) { F.ell(u0 + .6, 0, 2.6, 2.6, 'metal'); F.gem(u0 + .6, 0, 1.7); } else if (g === 4) { F.fire(u0 + 1, 0, 180, 4.6, 1.9, 'acc'); F.ell(u0 + 1, 0, 2, 2, 'metal'); } else F.ell(u0, 0, r + .8, r + .8, g ? 'metal' : 'metal');
};
/* ----- 칼날: u0에서 u1까지, 반너비 w ----- */
function blade(F, g, u0, u1, w, o = {}) {
  const L = u1 - u0, at = (t) => u0 + L * t, half = (p) => mirror(p.map(([t, k]) => [at(t), w * k])), groove = (a, b, r, mat, x = {}) => F.tube([[at(a), 0], [at(b), 0]], r, r * .5, mat, { line: 0, thin: 1, ...x });
  if (g === 0) { F.poly(half([[0, .86], [.3, .84], [.33, .62], [.36, .84], [.62, .8], [.65, .6], [.69, .78], [.86, .7], [1, 0]]), 'blade', { add: (u, v) => Math.sin(u * 2.1 + v * 3) > .88 ? -.2 : 0 }); groove(.04, .6, .55, 'metal'); }
  if (g === 1) { F.poly(half([[0, .9], [.1, 1], [.84, .86], [1, 0]]), 'blade', { add: flow(.34) }); groove(.03, .7, .75, 'acc'); F.dia(at(.1), 0, 2, 1.3); }
  if (g === 2) { F.poly(half([[0, .7], [.1, .75], [.2, 1.5], [.26, .9], [.58, .82], [.74, 1.22], [1, 0]]), 'blade', { add: (u, v) => (Math.sin(u * .8 - Math.abs(v) * 1.5) > .5 ? .1 : -.05) }); F.poly(half([[.3, 0], [.4, .32], [.62, .32], [.8, 0]]), 'glow', { line: 0, lit: .45, b: 1.4 }); F.dia(at(.14), 0, 2.2, 1.5); }
  if (g === 3) { F.poly(mirror(bend([[0, .5], [.12, .62], [.42, 1.22], [.72, .92], [1, 0]].map(([t, k]) => [at(t), w * k]))), 'blade', { add: (u, v) => Math.sin(u * .9 - Math.abs(v) * 1.1) > .72 ? -.14 : 0 }); groove(.02, .8, .7, 'metal'); for (const s of [1, -1]) F.leaf(at(.02), s * w * .3, s * 22, L * .3, w * .42, 'acc'); }
  if (g === 4) { const p = []; for (let i = 0; i <= 26; i++) { const t = i / 26; p.push([at(t * .9), w * (1.05 - t * .3) * (1 + Math.sin(t * 17 + 1) * .2)]); } F.poly(mirror([...p, [at(1), 0]]), 'blade', { add: flow(.5) }); const q = []; for (let i = 0; i <= 12; i++) q.push([at(.02 + i * .06), Math.sin(i * 1.5) * w * .16]); F.tube(q, 1.15, .4, 'acc', { line: 0, lit: .5 }); F.tube(q.slice(0, 9), .5, .3, 'glow', { line: 0, lit: .7, thin: 1 }); }
  if (g === 5) { F.poly(half([[0, .7], [.08, .8], [.16, 1.55], [.22, .9], [.36, .88], [.45, 1.5], [.51, .84], [.64, .78], [.73, 1.25], [.79, .66], [1, 0]]), 'blade', { add: (u, v) => Math.abs(v) > w * .62 ? .14 : -.04 }); const q = []; for (let i = 0; i <= 10; i++) q.push([at(.03 + i * .08), (i % 2 ? 1 : -1) * w * .2]); F.put((u, v) => { let d = 9; for (let i = 0; i < 10; i++) { const a = q[i], b = q[i + 1], t = Math.max(0, Math.min(1, (u - a[0]) / (b[0] - a[0]))); d = Math.min(d, Math.hypot(u - a[0] - (b[0] - a[0]) * t, v - a[1] - (b[1] - a[1]) * t)); } return d - .85; }, 'gem', { line: 0, lit: .5, b: .9 }); }
  if (g === 6) { F.poly(mirror(bend([[0, .7], [.14, 1.12], [.34, .84], [.66, .92], [.84, .74], [1, 0]].map(([t, k]) => [at(t), w * k]))), 'blade', { add: flow(.4, .16) }); F.poly(half([[.06, 0], [.14, .46], [.7, .4], [.88, 0]]), prism(.19), { line: 0, b: 2.4, as: 'round', lit: .6 }); groove(.16, .74, .45, 'glow', { lit: .9 }); }
}
// 날밑: 양쪽 장식과 가운데 보석
function guard(F, g, u, l, r = 2.2, one) { const A = [90, 88, 72, 66, 70, 74, 50][g]; if (one) orn(F, g, u, .8, A, l); else F.both(f => orn(f, g, u, .8, A, l)); if (g === 0) F.tube([[u, -l * .5], [u, l * .5]], 1.5, 1.5, 'metal'); jewel(F, g, u, 0, r); }
function pommel(F, g, u, r = 2) { if (g === 2) F.dia(u - .6, 0, r * 1.5, r); else if (g === 3) { F.leaf(u + 1, .5, 138, 4.4, 1.5, 'acc'); F.leaf(u + 1, -.5, -138, 4.4, 1.5, 'acc'); F.gem(u, 0, r * .9); } else if (g === 4) { F.fire(u + 1, 0, 180, r * 2, r, 'acc'); F.ell(u + .6, 0, r, r, 'metal'); } else if (g === 5) { F.both(f => f.tube([[u + 1, .6], [u - 1.6, 2], [u - 3, .8]], 1.1, .2, 'metal')); F.gem(u, 0, r * .8); } else { F.ell(u, 0, r, r, 'metal'); if (g) F.gem(u, 0, r * .58, 'gem', { line: 0 }); } }
/* ----- 무기 ----- */
const sword = (w, l, h) => (B, g) => { const F = B.frame(24, 24); grip(F, g, -28, -14, 1.8); pommel(F, g, -28.4); blade(F, g, -14 + h, 31.5, w); guard(F, g, -14, l[g]); };
// 한쪽만 날이 선 넓은 칼
function cleaver(B, g) {
  const F = B.frame(24, 24); grip(F, g, -29, -13, 1.9); pommel(F, g, -29, 2.1);
  const back = -4.4, P = [
    [[-12, back + 1], [20, back], [23, -1], [25, 5], [19, 6], [17.4, 4.4], [15, 6.4], [-2, 6], [-4, 4.4], [-7, 5.8], [-12, 4]],
    [[-12, back], [22, back], [27.6, 2], [22, 7], [-8, 6.6], [-12, 4]],
    [[-12, -3], [-7, -3.4], [-4, -8], [0, -4], [17, -4.4], [21, -8], [29.4, 0], [21, 8.6], [2, 6.4], [-2, 8.6], [-7, 4], [-12, 3]],
    [...bend([[-12, -2.6], [0, -5], [14, -5.4], [24, -4.6], [30, .6]]), ...bend([[30, .6], [22, 7.6], [8, 8.6], [-4, 6.4], [-12, 3]])],
    [...bend([[-12, -3.4], [-4, -5.6], [4, -4], [12, -6], [20, -4.4], [29.6, -1]]), ...bend([[29.6, -1], [25, 3], [22, 8.4], [14, 6.6], [7, 9], [0, 6.4], [-6, 7.6], [-12, 3.6]])],
    [[-12, -3], [-6, -3.6], [-5, -8], [0, -4.4], [6, -4.4], [8, -9], [12, -4.8], [18, -5], [21, -9], [25, -4], [29.4, 1.6], [21, 8.4], [18, 6.6], [14, 9.6], [10, 7], [4, 7.4], [0, 9.6], [-4, 6.4], [-12, 4]],
    [...bend([[-12, -3], [-3, -6.4], [8, -4.6], [20, -6], [30, 0]]), ...bend([[30, 0], [23, 6.4], [12, 7.4], [0, 8], [-8, 6], [-12, 3]])],
  ][g];
  F.poly(P, 'blade', { as: 'flat', add: (u, v) => (v > 2.6 ? .2 : v < -2.8 ? -.14 : 0) + (g ? flow(.36, .1)(u, v) : Math.sin(u * 2 + v * 3) > .9 ? -.2 : 0) });
  const mid = (a, b, r, mat, o = {}) => F.tube([[a, .2], [b, .2]], r, r * .6, mat, { line: 0, thin: 1, ...o });
  if (g === 0) { for (const u of [-6, 2, 10]) F.ell(u, -1, 1, 1, 'metal'); } if (g === 1) { mid(-10, 17, 1.1, 'acc'); F.gem(19.6, .8, 1.7); } if (g === 2) { for (const u of [-3, 5, 13]) F.dia(u, .2, 3, 1.7, u === 5 ? 'gem' : 'glow'); }
  if (g === 3) { mid(-10, 24, .9, 'metal'); for (const [u, s] of [[-6, 1], [0, -1], [6, 1], [12, -1], [18, 1]]) F.leaf(u, .2, s * 36, 5.4, 1.5, 'acc', { line: 0 }); } if (g === 4) { F.fire(-11, .6, 0, 34, 3.2, 'acc', { line: 0, lit: .5 }); F.fire(-11, .6, 0, 20, 1.7, 'glow', { line: 0, lit: .6 }); }
  if (g === 5) { F.tube([[-11, 1], [-5, -1], [1, 2], [8, -1], [15, 2], [23, 0]], 1.3, .4, 'gem', { line: 0, lit: .5 }); jewel(F, g, 8, .6, 2.9); } if (g === 6) { F.poly([[-10, .4], [-6, 2.4], [18, 2.2], [24, .2], [18, -1.8], [-6, -1.6]], prism(.17), { line: 0, as: 'round', b: 2.4, lit: .6 }); mid(-5, 18, .5, 'glow', { lit: .9 }); }
  guard(F, g, -13, [6.4, 7, 10, 10, 11, 11.5, 12][g], 2.5);
}
function dagger(F, g, k = 1) { grip(F, g, -25, -13, 1.9); pommel(F, g, -25.6, 2.2); blade(F, g, -12, 22 * k, 4); guard(F, g, -12, [6.4, 7, 9.5, 9.5, 11, 11, 12][g], 2.1); }
function twins(B, g) {   // 엇갈린 두 자루의 휜 칼
  for (const [x, s] of [[24, -1], [24, 1]]) {
    const F0 = B.frame(x + s * .5, 25, 90 - s * 41), F = s > 0 ? F0.flip() : F0, c = [0, .4, 2, 2.6, 1.2, 0, 1.6][g];   // 등급마다 휜 정도
    grip(F, g, -24, -14, 1.6); pommel(F, g, -24.4, 1.8);
    const W = [2.5, 2.5, 2.9, 3.1, 3, 2.9, 2.9][g], spine = (t) => [-12 + 38 * t, -Math.sin(t * Math.PI) * c * 1.3 + c * t * 1.2], e = (t, k) => { const p = spine(t); return [p[0], p[1] + k * W * (1 - t * .45)]; };
    const T = [0, .15, .3, .45, .6, .75, .88], wob = (t) => g === 4 ? 1 + Math.sin(t * 20) * .26 : 1, tip = spine(1);
    const A = T.map(t => e(t, wob(t))), Z = T.map(t => e(t, -wob(t))).reverse();
    if (g === 2) { A.splice(2, 0, [-4, W * 2.1]); } if (g === 5) { A.splice(2, 0, [-4, W * 2]); A.splice(5, 0, [6, W * 1.9]); } if (g === 0) A.splice(3, 0, [3.4, W * .3]);
    F.poly([...A, tip, ...Z], 'blade', { add: flow(.45, .1) });
    const L = [.04, .2, .4, .6, .8].map(t => spine(t)); if (g) F.tube(L, .8, .35, g === 6 ? prism(.2) : ['', 'acc', 'glow', 'metal', 'acc', 'gem'][g], { line: 0, thin: 1, ...(g === 2 || g > 3 ? { lit: .5 } : {}) });
    guard(F, g, -13, [5, 5.4, 7, 8, 9, 9, 10][g], 1.7, g > 1);
  }
}
function bow(B, g) {
  const F = B.frame(25, 25, 45), D = [9, 10, 12, 11, 11, 12, 12][g], E = 26.5, y = (u) => -D * (1 - (u / E) ** 2) + 2;   // 시위는 v = 3 쪽
  const s0 = [E - 1, 3], A = B.frame(25, 25, 135);
  F.tube([[-s0[0], s0[1]], [s0[0], s0[1]]], .5, .5, g > 3 ? 'glow' : '#d8d4c8', { thin: 1, shine: 0, ...(g > 3 ? { lit: .7 } : {}) });
  // 화살
  A.tube([[-13, 0], [17, 0]], .7, .7, g > 3 ? 'glow' : 'soft', { thin: 1 }); for (const s of [1, -1]) A.plume(-9, 0, s * 152, 6, 1.5, g === 0 ? 'acc' : 'gem'); if (g === 4) A.fire(13, 0, 0, 9, 2.6, 'acc'); else A.poly([[22, 0], [15, 3], [16.4, 0], [15, -3]], g === 6 ? 'glow' : 'blade');
  const R = (t) => [1.5, 1.7, 1.9, 1.9, 1.9, 2, 1.9][g] * (1 - Math.abs(t - .5) * .9) + .5;
  for (const d of [1, -1]) { const H = B.frame(25, 25, d > 0 ? 45 : 225), f = d > 0 ? H : H.flip(), Y = (u) => y(u), c = [E, 3.4];
    if (g === 3) { f.leaf(13, Y(13), -34, 8, 2, 'acc'); f.leaf(20, Y(20), -20, 7, 1.8, 'soft'); } if (g === 4) { f.fire(8, Y(8), -38, 9, 2.4, 'acc'); f.fire(15, Y(15), -30, 9, 2.2, 'acc'); } if (g === 5) for (const u of [9, 15, 21]) f.tube([[u, Y(u)], [u + 2.6, Y(u) - 5.4]], 1.5, .2, 'metal'); if (g === 6) for (const [u, a, l] of [[18, -24, 8], [13, -34, 8.6], [8, -46, 8.6]]) f.plume(u, Y(u), a, l, 2.1, u === 13 ? 'soft' : 'acc');
    f.tube([[0, y(0)], [9, y(9)], [18, y(18)], [E - 2, y(E - 2)], ...(g ? [[c[0] + 1, c[1] - 3.4]] : [c])], (t) => R(.5 + t * .5), 0, g === 1 || g === 5 ? 'blade' : g === 6 ? prism(.18) : g === 4 ? 'metal' : g === 2 ? 'blade' : 'wood', { b: 2, add: flow(.5, .12) });
    if (g === 2) f.tube([[E - 3, y(E - 3)], [E, -2], [E - 1, -6.4]], 1.5, .25, 'metal'); if (g === 1) f.dia(E, 1, 2.8, 1.7, 'metal');
    if (g > 0) f.tube([[7, y(7)], [8.6, y(8.6)]], 2.5, 2.5, g === 5 ? 'acc' : 'metal', { b: 2.5 });
  }
  F.tube([[-5, y(5)], [0, y(0)], [5, y(5)]], 2, 2, 'grip', { add: (u) => Math.sin(u * 2.2) > .2 ? .12 : -.1 }); if (g) jewel(F, g, 0, y(0) - .4, 1.9);
}
// 지팡이 셋과 철퇴, 홀: 머리의 가운데는 u = 16
function staff(B, g) {
  const F = B.frame(24, 24), c = 16; shaft(F, g, -29, 9, 1.55);
  const R = [4.2, 4.6, 5, 5, 5.2, 5.2, 5.4][g];
  if (g === 6) F.ring(c, 0, 10.2, .7, prism(.3), { thin: 1 });
  if (g >= 2) F.both(f => orn(f, g, c - 6, 2.4, g === 2 ? 48 : 52, [0, 0, 13, 11, 11, 13, 12][g]));
  F.both(f => f.tube([[7, 0], [10, 4.4], [15, R + 1.6], [20, R]], 1.7, g ? .7 : 1, g === 0 ? 'wood' : 'metal'));
  if (g === 2) F.poly([[c + 9.5, 0], [c + 2, R], [c - 6.5, 0], [c + 2, -R]], 'gem', { shine: .5 }); else if (g === 5) jewel(F, 5, c, 0, 5); else F.gem(c, 0, R, g === 0 ? 'glow' : g === 6 ? (u, v) => PRISM[Math.floor((Math.atan2(v, u - c) / Math.PI / 2 + .5) * 4.999)] : 'gem', { b: R * 1.15 });
  if (g === 4) { F.fire(c - 2, 0, 0, 9, 2.8, 'metal', { line: 0 }); F.fire(c - 2, 0, 0, 5.4, 1.5, 'glow', { line: 0, lit: .7 }); } if (g === 6) F.ell(c, 0, 2, 2, 'glow', { line: 0, lit: .8 });
  F.tube([[7, 0], [9.4, 0]], 2.6, 2.9, g ? 'metal' : 'grip');
}
function trio(B, g) {   // 불, 얼음, 번개 세 구슬을 세 갈래에 얹는다
  const F = B.frame(24, 24), c = 13; shaft(F, g, -29, 8, 1.55);
  const el = [['#ff5a24', 0, 11], ['#58b8ff', 108, 10.4], ['#ffd834', -108, 10.4]].map(([m, a, r]) => [m, c + Math.cos(a * Math.PI / 180) * r, Math.sin(a * Math.PI / 180) * r]), R = 3 + Math.min(g, 4) * .15;
  if (g >= 2) F.both(f => orn(f, g, c - 5, 2, [0, 0, 104, 112, 112, 108, 112][g], [0, 0, 11, 10, 11, 12, 12][g]));
  F.ring(c, 0, 7.2, g ? 1.2 : 1, g === 0 ? 'wood' : g === 6 ? prism(.3) : 'metal');
  for (const [m, u, v] of el) { F.ell(u, v, R + 1, R + 1, g ? 'metal' : 'wood'); F.gem(u, v, R, m, { shine: 1 }); }
  const [fi, ic, bo] = el; if (g >= 3) { F.fire(fi[1] - 1, fi[2], 0, 6.6, 1.5, '#ffb040', { line: 0, lit: .5 }); F.dia(ic[1], ic[2], 2.3, 1.1, '#d8f4ff', { line: 0 }); F.tube([[bo[1] + 2, bo[2] - .8], [bo[1], bo[2] + .6], [bo[1] - 2, bo[2] - .6]], .7, .5, '#fffad0', { line: 0, lit: .7, thin: 1 }); }
  jewel(F, g, c, 0, g > 2 ? 2.7 : 2.2); F.tube([[6, 0], [8.4, 0]], 2.5, 2.8, g ? 'metal' : 'grip');
}
function spirit(B, g) {   // 살아 있는 가지가 초승달처럼 휘어 정령의 빛을 감싼다
  const F = B.frame(24, 24), c = 15.5, m = g === 5 ? 'metal' : g === 6 ? 'acc' : g === 2 ? 'blade' : g === 4 ? 'metal' : 'wood', G = [4, 2.2, 3.4, 4, 4.4, 4, 4.6][g] || 4;
  F.tube([[-29, 1], [-20, -1.2], [-10, 1], [0, -.8], [7, 0]], 1.5, 1.9, m, { add: (u, v) => Math.sin(u * .9 + v * 1.4) > .7 ? -.15 : 0 });
  if (g === 6) for (const [a, l] of [[112, 11], [86, 14], [60, 16]]) F.both(f => f.plume(c - 9, 1.6, a, l, 2.5, a === 86 ? 'soft' : 'acc', { add: () => .1 }));
  const arc = (a0, a1, r) => [0, .25, .5, .75, 1].map(t => { const a = (a0 + (a1 - a0) * t) * Math.PI / 180; return [c + Math.cos(a) * r, Math.sin(a) * r]; });
  F.tube([[5, 0], ...arc(165, 20, 8.2)], 2.1, .5, m, { add: (u, v) => Math.sin(u * 1.1 + v) > .7 ? -.14 : 0 }); F.tube([[5, 0], ...arc(195, 305, 8.2)], 2, .5, m);
  const leaf = (a, l, mat = 'acc', r = 8.6) => F.leaf(c + Math.cos(a * Math.PI / 180) * r, Math.sin(a * Math.PI / 180) * r, a + 24 * Math.sign(a), l, l * .33, mat), L = g === 0 ? [[140, 4.4]] : g === 1 ? [[140, 5], [-120, 5]] : g === 3 ? [[150, 6], [105, 6.6], [60, 6], [-150, 6], [-105, 6]] : []; for (const [a, l] of L) leaf(a, l, g === 3 && a === 105 ? 'soft' : g === 1 ? 'gem' : 'acc');
  if (g === 2) { F.sub(c + 2, -8, -60).dia(1, 0, 4.4, 1.8); F.sub(c - 2, 8.6, 70).dia(1, 0, 4.4, 1.8); } if (g === 4) for (const [a, l] of [[150, 7], [100, 8], [50, 7], [-150, 7], [-100, 7]]) { const t = a * Math.PI / 180; F.fire(c + Math.cos(t) * 8, Math.sin(t) * 8, a, l * .8, 1.9, 'acc'); } if (g === 5) for (const a of [140, 90, 40, -140, -90]) { const t = a * Math.PI / 180; F.tube([[c + Math.cos(t) * 8.6, Math.sin(t) * 8.6], [c + Math.cos(t) * 13 + 1, Math.sin(t) * 13]], 1.4, .2, 'metal'); }
  F.gem(c + .6, 0, G, g === 0 ? 'soft' : g === 1 ? 'glow' : g === 6 ? prism(.45) : g === 3 ? 'glow' : 'gem', { b: G * 1.2, shine: .8 }); F.ell(c + .6, 0, G * .42, G * .42, 'glow', { line: 0, lit: .75 });
  if (g >= 3) for (const [u, v, k] of [[c + 9.4, -5, '#8ae4ff'], [c - 7, -11.4, '#ffd060'], [c - 9, 11, '#9af08a']]) F.gem(u, v, 1.35, k);   // 곁을 도는 작은 정령
}
function mace(B, g) {
  const F = B.frame(24, 24), c = 12.5; grip(F, g, -29, -14, 1.9); F.tube([[-14, 0], [7, 0]], 1.6, 1.6, g ? 'metal' : 'wood', { add: flow(.9, .12) }); F.tube([[-14.6, 0], [-13, 0]], 3, 3, 'metal'); pommel(F, g, -29, 2.2);
  if (g === 6) F.ring(c, 0, 12.4, .7, prism(.3), { thin: 1 });
  const W = [7, 8.4, 8, 8, 8, 8.4, 8.4][g], flange = [
    [[-5, 0], [-4, 5.6], [4, 5.6], [5, 0]], [[-6, 0], [-5, 5], [0, W], [5, 5], [6, 0]], [[-6, 0], [-7, 7], [-1, 5], [3, 9.4], [6, 3], [7, 0]], [[-6, 0], [-4, 6], [1, W], [6, 5], [7, 0]], [[-6, 0], [-5, 6], [0, W], [5, 6], [7, 0]], [[-6, 0], [-8, 7.4], [-2, 5.4], [0, 10.4], [3, 5.4], [7.4, 7.4], [7, 0]], [[-6, 0], [-4, 6.4], [2, W], [7, 5], [8, 0]]][g];
  if (g >= 3 && g !== 5) F.both(f => orn(f, g, c - 6, 3, g === 6 ? 104 : 100, g === 6 ? 12 : 11));
  const big = g ? 1.24 : 1.1; F.both(f => f.poly(flange.map(([u, v]) => [u * big + c, v * (big + .06)]), g === 5 ? 'metal' : g === 0 ? 'metal' : 'blade'));
  F.poly([[c - 7, -1.6], [c - 5, -3.2], [c + 5, -3.2], [c + 8, -1.6], [c + 8, 1.6], [c + 5, 3.2], [c - 5, 3.2], [c - 7, 1.6]], g === 0 ? 'blade' : g === 5 ? 'blade' : 'metal', { as: 'round', b: 3 });
  if (g === 0) for (const [u, v] of [[-3, 5], [3, 5], [-3, -5], [3, -5]]) F.ell(c + u, v, 1.2, 1.2, 'blade'); else { const t = c + 9; if (g === 4) F.fire(t - 1, 0, 0, 7.5, 2.4, 'acc'); else if (g === 3) F.leaf(t - 1, 0, 0, 7, 2.2, 'acc'); else if (g === 6) F.plume(t - 1, 0, 0, 7, 2, 'acc'); else F.dia(t + .6, 0, 4.2, 1.9, g === 2 ? 'gem' : 'metal'); jewel(F, g, c, 0, 3.1); }
}
function sceptre(B, g) {   // 해 모양 머리의 홀
  const F = B.frame(24, 24), c = 15.5, n = [6, 8, 8, 8, 12, 9, 12][g], r = g > 3 ? 6.4 : 6; grip(F, g, -29, -16, 1.8); F.tube([[-16, 0], [6, 0]], 1.4, 1.7, g === 0 ? 'wood' : 'metal', { add: flow(.9, .14) }); F.tube([[-17, 0], [-15.2, 0]], 2.8, 2.8, 'metal'); F.tube([[2, 0], [3.6, 0]], 2.8, 2.8, g ? 'gem' : 'metal'); pommel(F, g, -29, 2.1);
  if (g === 6) F.both(f => orn(f, 6, 7.4, 2.4, 66, 13)); if (g === 3) F.both(f => orn(f, 3, 7, 1.6, 74, 9));
  for (let i = 0; i < n; i++) { const a = i / n * 360, f = F.sub(c, 0, a), o = i % 2; if (Math.abs(a - 180) < 20) continue; const l = o ? 3.4 : 5;
    if (g === 0) f.tube([[r, 0], [r + 2.6, 0]], .9, .7, 'metal'); else if (g === 2) f.dia(r + l * .55, 0, l * .75, 1.5, o ? 'gem' : 'blade'); else if (g === 3) f.leaf(r - .6, 0, 0, l + 1, 1.5, o ? 'soft' : 'acc'); else if (g === 4) f.fire(r - .5, 0, 0, l + 1.2, 1.6, o ? 'metal' : 'acc'); else if (g === 5) f.tube([[r, 0], [r + 3, .8], [r + 5, -1.4]], 1.4, .2, 'metal'); else f.poly([[r - .6, -1.5], [r + l, 0], [r - .6, 1.5]], g === 6 ? 'metal' : o ? 'metal' : 'blade'); }
  F.ring(c, 0, r - .6, 1.5, g === 6 ? prism(.3) : g === 2 ? 'metal' : 'metal'); if (g === 5) jewel(F, 5, c, 0, 3.9); else { F.gem(c, 0, 4, g === 0 ? 'soft' : g === 6 ? 'glow' : 'gem', { b: 4.6 }); if (g > 0) { F.tube([[c - 2.6, 0], [c + 2.6, 0]], .6, .6, 'glow', { line: 0, lit: .8, thin: 1 }); F.tube([[c + .5, -2], [c + .5, 2]], .6, .6, 'glow', { line: 0, lit: .8, thin: 1 }); } }
}
function hammer(B, g) {
  const F = B.frame(23, 25), c = 12.5; grip(F, g, -29, -13, 1.9); F.tube([[-13, 0], [7, 0]], 1.6, 1.8, g === 0 ? 'wood' : 'metal'); F.tube([[-14, 0], [-12.2, 0]], 2.9, 2.9, 'metal'); pommel(F, g, -27.4, 2.2);
  if (g >= 2) F.both(f => orn(f, g, c - 3, 4.6, [0, 0, 112, 126, 128, 116, 128][g], [0, 0, 12, 11, 12, 12, 13][g])); if (g === 5) F.both(f => { for (const v of [4.4, 9]) f.tube([[c + 4, v], [c + 9.4 - v * .24, v + 1]], 1.6, .2, 'metal'); });
  const H = [[[-5.4, 0], [-5.4, 11], [5.4, 11], [5.4, 0]], [[-4.6, 0], [-4.6, 7], [-6.2, 8.4], [-6.2, 12], [6.2, 12], [6.2, 8.4], [4.6, 7], [4.6, 0]], [[-5, 0], [-3.6, 6], [-7, 10.4], [0, 13.6], [7, 10.4], [3.6, 6], [5, 0]], [[-5, 0], [-4.4, 6], [-6, 9], [-4.6, 12.4], [4.6, 12.4], [6, 9], [4.4, 6], [5, 0]], [[-5, 0], [-4.4, 6], [-6.8, 9], [-5.6, 12.6], [5.6, 12.6], [6.8, 9], [4.4, 6], [5, 0]], [[-5, 0], [-4, 5], [-7.6, 7.4], [-5, 9.4], [-7, 13], [6, 12.4], [5, 9.4], [6, 6], [5, 0]], [[-5, 0], [-4, 6], [-6.4, 9], [-5, 12.6], [5, 12.6], [6.4, 9], [4, 6], [5, 0]]][g];
  F.poly(mirror(H.map(([u, v]) => [c + u, -v]).reverse()), g === 0 ? 'metal' : 'blade', { as: 'flat', add: (u, v) => (u > c + 2.6 ? .12 : u < c - 2.6 ? -.16 : 0) + (g === 0 && Math.sin(u * 2 + v * 1.7) > .88 ? -.2 : 0) });
  F.both(f => { if (g === 0) f.tube([[c - 5, 7.6], [c + 5, 7.6]], .8, .8, 'grip'); else f.tube([[c - 4.2, 6.4], [c + 4.2, 6.4]], 1, 1, g === 5 ? 'gem' : g === 6 ? prism(.4) : 'metal', g === 5 ? { lit: .5 } : {}); if (g >= 1 && g !== 5) f.dia(c, 9.8, 2.4, 1.6, g === 6 ? 'glow' : 'gem'); });
  F.poly([[c - 6.4, -3.2], [c + 6.4, -3.2], [c + 6.4, 3.2], [c - 6.4, 3.2]], g === 0 ? 'wood' : g === 5 ? 'metal' : 'metal', { as: 'flat' }); jewel(F, g, c, 0, 2.5); if (g === 1 || g === 2) F.dia(c + 9, 0, 3.4, 2, g === 2 ? 'gem' : 'metal');
}
/* ----- 격투가: 정면에서 본 주먹 ----- */
function fist(B, g, chained) {
  const F = B.frame(24, 24.5, 70, .96), m = g === 0 ? (chained ? 'metal' : 'grip') : chained && g !== 5 ? 'blade' : 'metal', p = chained ? 'acc' : g === 0 ? 'metal' : 'blade';   // u 위쪽, v 오른쪽
  // 손목 토시
  if (g >= 2) { const A = [0, 0, 128, 130, 126, 128, 118][g]; F.both(f => orn(f, g, -9, 8, A - 90 + 12, [0, 0, 14, 13, 13, 15, 15][g])); }
  F.poly([[-20, -8], [-8, -10], [-8, 10], [-20, 8]], m, { as: 'round', b: 7, add: (u) => Math.sin(u * 1.5) > .5 ? -.12 : 0 }); F.tube([[-20, -8], [-20, 8]], 1.5, 1.5, g ? 'metal' : 'metal'); F.tube([[-8.6, -10], [-8.6, 10]], 1.5, 1.5, p);
  // 주먹
  F.poly(bend([[-8, -11], [4, -13], [12, -12], [14, 0], [12, 12], [4, 13], [-8, 11]]), m, { as: 'round', b: 8 });
  F.tube([[-6, -11], [0, -14.6], [5.4, -13]], 2.8, 2.3, m, { b: 3 });   // 엄지
  for (let i = 0; i < 4; i++) { const v = -9.3 + i * 6.2; F.ell(8, v, 5.6, 3.2, m, { b: 3.6 }); const k = [
    () => chained ? F.ell(10.4, v, 1.7, 1.7, 'blade') : F.ell(11, v, 1.3, 1.6, 'metal'), () => F.dia(12, v, chained ? 5 : 3.4, 2.3, p), () => F.poly([[10, v - 2.3], [19, v], [10, v + 2.3]], 'gem', { shine: .5 }), () => F.leaf(8.4, v, 0, 11, 2.3, 'acc'), () => F.fire(9, v, (i - 1.5) * 8, 11, 2.3, 'acc'), () => F.tube([[9, v], [14, v + (i - 1.5) * .6], [20.5, v + (i - 1.5) * 1.8]], 2.3, .2, 'metal'), () => F.plume(8.6, v, (i - 1.5) * 9, 12, 2.3, i % 2 ? 'soft' : 'acc')][g]; k(); if (g > 1) F.gem(7.2, v, 1.5, g === 6 ? PRISM[i] : g === 2 ? 'metal' : 'gem'); }
  // 손등 판과 보석, 엄지
  F.poly([[-7, -7], [1, -8], [2.6, 0], [1, 8], [-7, 7], [-9, 0]], p, { as: 'flat', add: flow(.5, .1) }); jewel(F, g, -2.6, 0, g === 0 ? 2 : 3.2);
  if (chained) for (let i = 0; i < 6; i++) { const v = -12.5 + i * 5, u = -14.4 + Math.sin(i * 1.2) * 1.2, e = g === 4 || g === 6 ? 'glow' : g === 5 ? 'gem' : 'metal'; if (i % 2) F.tube([[u, v - 2], [u, v + 2]], 1, 1, e); else F.put((x, y) => Math.abs(Math.hypot((x - u) / 1.25, y - v) - 2.3) - .9, e, { b: 1 }); }
}
function hoops(B, g) {   // 기운이 도는 고리 한 쌍
  const pair = [[30.5, 17.5], [17.5, 30.5]];
  for (const [n, [x, y]] of pair.entries()) {
    const F = B.frame(x, y, 45 + n * 180), R = [10.4, 9.8, 9, 8.8, 8.6, 8.6, 8.6][g];
    const K = [0, 4, 3, 8, 8, 6, 8][g]; for (let i = 0; i < K; i++) { const f = F.sub(0, 0, i / K * 360 + (g === 2 ? 0 : 22)); if (g === 1) f.dia(R + 1.8, 0, 3.6, 2.4, 'metal'); if (g === 2) f.tube([[R, -2.4], [R + 4.4, 1], [R + 3.4, 7.4]], 2.5, .2, 'metal'); if (g === 3) f.leaf(R - .6, 0, 40, 9, 2.5, i % 2 ? 'soft' : 'acc'); if (g === 4) f.fire(R - .6, 0, 30, 8.6, 2.5, i % 2 ? 'metal' : 'acc'); if (g === 5) f.tube([[R, -1], [R + 4.6, .6], [R + 5.6, 5]], 2.3, .2, 'metal'); if (g === 6) f.plume(R - .6, 0, 42, 9.4, 2.4, i % 2 ? 'soft' : 'acc'); }
    F.ring(0, 0, R, [1.5, 1.9, 2, 1.9, 2, 2.2, 2][g], g === 0 ? 'metal' : g === 6 ? prism(.24) : 'blade', { add: g ? (u, v) => Math.sin(Math.atan2(v, u) * 6) > .6 ? .12 : 0 : (u, v) => Math.sin(Math.atan2(v, u) * 9) > .8 ? -.16 : 0 });
    if (g >= 1) F.ring(0, 0, R - 3.2, .5, g > 3 ? 'glow' : 'metal', { thin: 1, ...(g > 3 ? { lit: .6 } : {}) });
    F.tube([[-R, -4], [-R - .4, 0], [-R, 4]], 2.3, 2.3, 'grip', { add: (u, v) => Math.sin(v * 2.2) > .2 ? .12 : -.1 }); if (g) jewel(F, g, R, 0, 2);
    if (g >= 2) { F.gem(0, 0, 2.6, 'glow', { lit: .55 }); }
  }
}
/* ----- 화공: 붓 ----- */
const brush = (kind) => (B, g) => {
  const F = B.frame(24, 24), ink = kind === 'ink', hue = kind === 'hue', w = ink ? 4.6 : 5.6, u0 = ink ? 8 : 6, end = 30.5;
  if (ink) { F.tube([[-28, 0], [5, 0]], 1.9, 2.1, g === 0 ? 'soft' : g === 5 ? 'metal' : g === 6 ? 'acc' : g === 4 ? 'acc' : 'wood', { add: (u, v) => Math.abs(((u + 40) % 8) - 4) < .7 ? -.24 : Math.abs(((u + 40) % 8) - 5.4) < .6 ? .16 : 0 }); F.ring(-29.4, 0, 1.6, .6, g ? 'metal' : 'acc', { thin: 1 }); const T = F.sub(-12.6, 1.6, 135, .86); T.tube([[0, 0], [3, 1.4], [6, 0]], .7, .7, 'acc'); T.tube([[6, 0], [11.4, 0]], 1, 2, 'acc', { add: (u, v) => Math.sin(v * 3) > .3 ? .14 : -.08 }); T.ell(5.6, 0, 1.5, 1.5, 'gem'); F.tube([[-13.4, 0], [-11.8, 0]], 2.7, 2.7, 'acc'); }   // 대나무 자루와 매듭
  else { F.tube([[-30, 0], [-16, 0], [2, 0]], (t) => 1 + Math.sin(t * 2.6) * 1.2, 0, g === 5 ? 'metal' : 'wood', { b: 2, add: (u, v) => Math.sin(u * .5 + v) > .88 ? -.14 : 0 }); if (g) { F.tube([[-18, 0], [-17, 0]], 2.8, 2.8, 'metal'); pommel(F, g, -28.2, 1.7); } }
  if (g >= 2) F.both(f => orn(f, g, u0 - 3, 1.6, [0, 0, 70, 62, 58, 66, 62][g], [0, 0, 10, 10, 10, 11, 12][g]));
  const P = bend([[u0, 2.8], [u0 + 6, w], [u0 + 13, w * .82], [u0 + 19, w * .3], [end, 0]]), wet = (u, v) => (Math.sin(v * 2.6 + Math.sin(u * .3) * 1.4) > .45 ? .13 : Math.sin(v * 2.6 + Math.sin(u * .3) * 1.4) < -.6 ? -.13 : 0), dry = ink ? '#e8dcc8' : '#d8b080', tone = g === 0 ? 'acc' : g === 1 ? 'gem' : g === 6 ? null : 'gem';
  const line = (v) => u0 + 7.4 + Math.sin(v * 1.5) * 1.7, hues = g === 6 ? PRISM : ['#f05048', '#f8b838', '#3cb878', '#3a94f0', '#9a5cf0'], dark = ['#3c3844', '#2c3a5c', '#3a2a5c', '#1e4840', '#4a2418', '#3a1228', '#4c4484'][g];
  F.poly(mirror(P), (u, v) => u < line(v) ? dry : ink ? (g === 6 && u > u0 + 15 ? prism(.4)(u, v) : dark) : hue ? hues[Math.max(0, Math.min(4, Math.floor((v + (u - u0 - 12) * .12) / w * 2.7 + 2.5)))] : tone || prism(.25)(u, v), { as: 'round', b: w, add: wet });
  if (ink && g) F.tube([[u0 + 9, -1.4], [u0 + 14, -1.8], [u0 + 19, -.8]], .6, .3, 'glow', { line: 0, lit: .6, thin: 1 });
  F.poly([[u0 - 5.4, -2.3], [u0 + 1.6, -3.2], [u0 + 1.6, 3.2], [u0 - 5.4, 2.3]], g === 0 && ink ? 'acc' : 'metal', { as: 'round', b: 3, add: (u) => Math.abs(u - u0 + .2) < .6 || Math.abs(u - u0 + 3.6) < .6 ? -.2 : 0 }); if (g) jewel(F, g, u0 - 2, 0, 1.7);
  if (g) for (const [i, [u, v, r]] of [[18, 10.6, 1.7], [12, 13.6, 1.2], [17, -11.4, 1.4]].entries()) F.gem(u, v, r * (ink ? .9 : 1), ink ? dark : hue ? hues[i * 2] : tone || PRISM[i + 1]);   // 튄 물감
};
/* ----- 음유시인 ----- */
const lute = (war) => (B, g) => {
  const F = B.frame(24, 24), c = war ? -10 : -11, soft = g === 5 ? 'metal' : g === 6 ? 'acc' : g === 2 ? 'soft' : g === 1 ? 'soft' : g === 3 ? 'wood' : g === 4 ? 'metal' : 'wood';
  if (g >= 2) F.both(f => orn(f, g, c + 7, 6.4, [0, 62, 54, 52, 50, 56, 48][g], war ? 12.5 : 11));
  if (war) F.both(f => { const k = 1 + (g > 1 ? .06 : 0); f.poly([[c - 8, 4], [c - 9.6 * k, 10.6 * k], [c - 3, 14.4 * k], [c + 5 * k, 14 * k], [c + 2, 8]], g === 0 ? 'metal' : 'blade'); });   // 몸통 둘레의 날
  const body = war ? [[c - 15, 0], [c - 14, 6], [c - 7, 11.4], [c - 1, 8.4], [c + 5, 8.4], [c + 11, 2.4]] : g === 2 ? [[c - 16, 0], [c - 14, 7], [c - 6, 12], [c + 3, 9], [c + 8, 9.6], [c + 12, 2]] : g === 5 ? [[c - 17, 0], [c - 12, 7], [c - 8, 12.6], [c, 9.4], [c + 6, 10.4], [c + 12, 2]] : [[c - 15, 0], [c - 13.6, 6.6], [c - 6, 12], [c + 3, 10], [c + 11, 4], [c + 14, 1.6]];
  F.poly(mirror(bend(body, 6)), g === 5 ? 'blade' : war ? 'acc' : 'wood', { as: 'round', b: 5 }); F.poly(mirror(bend(body.map(([u, v]) => [c + (u - c) * .8 - .6, v * .78]), 6)), g === 0 ? 'soft' : soft === 'wood' ? 'soft' : soft, { as: 'flat', line: 1, add: (u, v) => Math.sin(v * 1.7) > .7 ? -.09 : 0 });
  F.tube([[c + 9, 0], [22, 0]], 2.1, 1.7, 'grip', { b: 3, add: (u) => Math.abs(((u + 50) % 4) - 2) < .5 ? .2 : 0 });   // 목
  F.poly([[20.6, -2.6], [29, -3.4], [30, 0], [29, 3.4], [20.6, 2.6]], g === 0 ? 'wood' : 'metal', { as: 'flat' }); for (const s of [1, -1]) for (const u of [23, 27]) F.tube([[u, s * 3], [u, s * 4.8]], .9, 1.1, g ? 'gem' : 'grip');
  if (g >= 3) F.fire && (g === 4 ? F.fire(28, 0, 0, 5, 1.8, 'acc') : null);
  F.ell(c + 1, 0, 3.8, 3.8, g ? 'metal' : 'grip'); F.ell(c + 1, 0, 2.7, 2.7, g === 5 ? 'gem' : '#241622', { shine: 0, ...(g === 5 ? { lit: .4 } : {}) }); F.tube([[c - 9, -3.6], [c - 9, 3.6]], .9, .9, g ? 'metal' : 'grip');
  for (const v of [-1.1, 1.1]) F.tube([[c - 9, v], [21, v * .8]], .42, .42, g > 3 ? 'glow' : '#f0e8d4', { line: 0, lit: .75, thin: 1 });
  if (g) jewel(F, g, c - 12, 0, 1.7); if (g === 6 && !war) F.both(f => f.tube([[c - 12, 3.4], [c - 6, 7.6], [c + 2, 6.4]], .8, .5, prism(.35), { line: 0, thin: 1 }));
};
function harp(B, g) {   // 세워 놓은 하프: 오른쪽이 기둥
  const F = B.frame([24, 24, 22, 21.5, 21.5, 21, 18.6][g], 24.5, 0), m = g === 0 ? 'wood' : g === 5 || g === 2 ? 'blade' : g === 6 ? 'acc' : 'metal';   // u 오른쪽, v 아래
  const top = (u) => -13 - Math.sin((u + 14) / 28 * Math.PI * 1.5 + .2) * 3.4, bot = (u) => 16 - (13 - u) * .96 - 1, str = g > 3 ? 'glow' : g === 2 ? 'glow' : '#f0e8d4';
  for (let i = 0; i < 6; i++) { const u = -9 + i * 3.7; F.tube([[u, top(u)], [u, 2 + i * 2.3]], .42, .42, g === 6 ? PRISM[i % 5] : str, { thin: 1, lit: .7 }); }
  if (g === 2) F.tube([[13, -14], [18, -17], [19.6, -21]], 2, .3, 'metal'); if (g === 3) for (const [u, v, a, l] of [[14, -12, -50, 9], [15, -4, -24, 7], [15, 6, -30, 7], [-4, -17, -120, 7]]) F.leaf(u, v, a, l, l * .3, u < 0 ? 'soft' : 'acc'); if (g === 4) for (const [u, v, a, l] of [[13, -14, -60, 10], [15, -7, -30, 8], [15, 1, -24, 7], [-6, -16, -110, 8]]) F.fire(u, v, a, l, 2.2, 'acc'); if (g === 5) for (const [u, v, x, y] of [[13, -14, 17, -22], [15, -6, 21, -10], [15.6, 3, 21.4, 1], [15, 11, 20, 12], [-5, -16, -7, -22]]) F.tube([[u, v], [x, y]], 2, .2, 'metal'); if (g === 6) for (const [a, l, k] of [[24, 10, 1], [2, 13, 0], [-20, 15, 1], [-42, 17, 0]]) F.plume(13, -7, a, l, 2.7, k ? 'soft' : 'acc');
  F.poly([[-15, -7], [-11, -9], [15, 15], [15, 20], [10, 20]], g === 0 ? 'wood' : g === 3 ? 'wood' : g === 5 ? 'metal' : 'soft', { as: 'round', b: 3.4, add: (u, v) => Math.sin((u + v) * .8) > .8 ? -.14 : 0 });   // 울림통
  F.tube([[13.4, 18], [15.4, 8], [15, -4], [12.6, -14]], 2.1, 2.3, m, { add: flow(.8, .12) });   // 기둥
  F.tube([[13, -14.6], [7, -12], [0, -14.6], [-7, -17], [-13, -14], [-14, -8]], 2.5, 1.9, m, { b: 2.6, add: flow(.5, .12) });
  F.ell(13, 19, 3.2, 2.2, g ? 'metal' : 'wood'); if (g === 1) F.dia(13, -18, 2.4, 4, 'metal'); jewel(F, g, 12.8, -14.4, g ? 2.6 : 2.2); if (g) jewel(F, g, -13.6, -9.6, 1.8); if (g >= 2) for (const v of [-3, 5]) F.gem(15.2, v, 1.2, g === 6 ? PRISM[v > 0 ? 3 : 0] : 'gem');
}
export const GEAR_ART = {
  'warrior-0': sword(4.6, [8, 9, 11, 11, 12, 12.5, 13], 1), 'warrior-1': sword(3.1, [10, 11, 12.5, 11.5, 12.5, 13, 13.5], 1), 'warrior-2': cleaver,
  'thief-0': (B, g) => dagger(B.frame(25, 23), g, 1.15), 'thief-1': twins, 'thief-2': bow,
  'mage-0': staff, 'mage-1': trio, 'mage-2': spirit, 'cleric-0': mace, 'cleric-1': sceptre, 'cleric-2': hammer,
  'fighter-0': (B, g) => fist(B, g, 0), 'fighter-1': (B, g) => fist(B, g, 1), 'fighter-2': hoops,
  'painter-0': brush('big'), 'painter-1': brush('hue'), 'painter-2': brush('ink'), 'bard-0': lute(0), 'bard-1': lute(1), 'bard-2': harp,
};
const TWINKLE = [[], [], [], [[38, 30, 1]], [[9, 12, 1], [40, 33, 1]], [[8, 14, 1], [37, 39, 1]], [[9, 11, 2], [39, 36, 2], [5, 27, 1]]];
// 한 종류의 일곱 등급을 가로로 이은 그림. [너비, 높이, 점]
export function gearStrip(id) {
  const o = Buffer.alloc(N * GRADES_N * N * 4);
  for (let g = 0; g < GRADES_N; g++) { const B = board(MATS[g]); GEAR_ART[id](B, g); const F = B.frame(0, 0, 0); for (const [x, y, r] of TWINKLE[g]) F.star(x, y, r + 1, g === 6 ? PRISM[(x + y) % 5] : 'glow'); const a = B.paint(HALO[g]); for (let y = 0; y < N; y++) a.copy(o, (y * N * GRADES_N + g * N) * 4, y * N * 4, (y + 1) * N * 4); }
  return [N * GRADES_N, N, o];
}
