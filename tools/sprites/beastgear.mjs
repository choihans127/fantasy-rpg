// 짐승과 벌레의 꾸밈: 갑옷 띠, 가시 목걸이, 이끼, 결정, 불길. 모형을 다 그린 뒤 그 위에 덧입힌다(dress)
// 등급(kind 0 일반, 1 보스, 2 지역 보스)이 오를수록 더 많이 걸친다. 자리는 모두 모형의 좌표(x 옆, y 위, z 앞)다
import { add, sub, mul, norm, ap, mm, rx, ry, cone, ell, prims } from './engine.mjs';
import { horn, prism, rope, rnd, cloud } from './hide.mjs';
import { frame } from './beasts.mjs';
import { flames } from './brute.mjs';
const TAU = Math.PI * 2, A = Math.abs, S2 = [1, -1];
// 몸을 두르는 쇠띠: 등 쪽은 판, 배 쪽은 가죽끈. zs: 띠마다 [앞뒤 자리, 크기]
const bands = (X, [x, y, z], [w, h], zs, mat = 'steel', spike = 1) => { for (const [i, [dz, k]] of zs.entries()) { const c = [x, y, z + dz]; ell(X.at(c), [w * k * 1.07, h * k * 1.06, 1.9], mm(X.Y, rx(-.12)), mat, q => q[1] < -h * .12 ? { mat: 'leather', s: -.1 } : q[1] < h * .02 ? { mat: 'gold', s: 0 } : q[2] > 1 ? { mat: 'gold', s: .04 } : q[2] > .7 ? { s: -.3 } : { s: (cloud(q[0] * .8 + 9, q[1] * .8 + 9, 4) - .5) * .24 + (A(q[0]) < .3 ? .14 : 0) });
  if (spike) for (const a of [-.75, 0, .75]) { const p = [Math.sin(a) * w * k, Math.cos(a) * h * k], d = [Math.sin(a), Math.cos(a)]; horn([0, 1.6, 3.4].map((t, j) => X.at([x + p[0] + d[0] * t, y + p[1] + d[1] * t, z + dz - j * .7])), 1.05 * spike, 'bone', 2); } } };
// 가시 박힌 목걸이와 보석
const collar = (X, [x, y, z], [w, h], tilt = .5, mat = 'dark', gem = 'glow') => { const M = mm(X.Y, rx(tilt)), c = X.at([x, y, z]), p = (i, k = 1) => { const a = i / 16 * TAU; return add(c, ap(M, [Math.sin(a) * w * k, 0, Math.cos(a) * h * k])); }; for (let i = 0; i < 16; i++) { cone(p(i), p(i + 1), 1.15, 1.15, mat, () => ({ s: i % 2 ? .12 : 0 })); if (i % 2) cone(p(i, 1.04), p(i, 1.04 + 3 / w), .75, .1, 'bone'); } ell(p(0, 1.12), [1.8, 2, 1.3], X.Y, 'gold'); ell(add(p(0, 1.12), ap(X.Y, [0, 0, .9])), [1.15, 1.3, .9], X.Y, gem, () => ({ s: .15 })); };
// 등의 이끼: 자리 c, 반지름 r의 타원 위쪽에 뭉치로
const moss = (X, c, r, n, mat = 'leaf') => { for (let i = 0; i < n; i++) { const a = (i * .618 % 1 - .5) * 2, z = (rnd(i, 3) - .5) * 1.8, k = Math.sqrt(Math.max(0, 1 - z * z * .9)), t = a * 1.15, s = 1.1 + rnd(i) * 1.3; ell(X.at([c[0] + Math.sin(t) * r[0] * k, c[1] + Math.cos(t) * r[1] * k, c[2] + z * r[2]]), [s * 1.2, s * .8, s * 1.15], X.Y, mat, q => ({ s: (q[1] > 0 ? .1 : -.14) + (cloud(q[0] * 1.6 + 9, q[1] * 1.6 + i, q[2] * 1.6 + 9) - .5) * .5 })); if (i % 4 === 0) { const b = X.at([c[0] + Math.sin(t) * r[0] * k * 1.04, c[1] + Math.cos(t) * r[1] * k, c[2] + z * r[2]]); rope([b, add(b, [0, -2.4, 0]), add(b, [.3, -4.6 - rnd(i, 5) * 2, 0])], [.6, .2], mat); } } };
const gems = (X, L, mat = 'gem') => { for (const [i, [p, d, l, r]] of L.entries()) { const a = X.at(p), v = sub(X.at(add(p, mul(norm(d), l))), a); prism(a, add(a, v), r, mat, (i % 3) * .03); } };
const fire = (X, L, m) => flames(L, m)({ pt: X.at, o: X.o });
const both = (L) => L.flatMap(([p, d, l, r]) => S2.map(s => [[p[0] * s, p[1], p[2]], [d[0] * s, d[1], d[2]], l, r]));
const WEAR = {
  boar: (X, k) => { moss(X, k ? [0, 9.8, -5] : [0, 9.8, -2], [7.2, 7.4, k ? 5.6 : 8], 18); if (k) bands(X, [0, 10, 3], [7.8, 7.9], [[1.6, 1], [-1.8, 1.04]], 'steel', 1.2); },
  wolf: (X, k) => { gems(X, [[[0, 14, -2], [0, 1, -.5], 6, 1.4], [[1.6, 13.6, -5], [.3, 1, -.6], 5, 1.2], [[-1.6, 13.6, -5], [-.3, 1, -.6], 5, 1.2], [[0, 13.6, -8], [0, 1, -.8], 4.4, 1.1]], 'horn'); if (k) { bands(X, [0, 10.8, -4], [5.6, 5.6], [[1, 1], [-2.6, .98]], 'steel', .9); } if (k > 1) gems(X, both([[[3.4, 15, 3], [.7, 1, -.3], 8, 1.7], [[2.6, 14, 0], [.5, 1, -.5], 7, 1.5]]), 'horn'); },
  spider: (X, k) => { gems(X, [...both([[[3.4, 17, -8], [.5, 1, -.3], 5.5, 1.3]]), [[0, 18, -6], [0, 1, 0], 7, 1.6], [[0, 17, -11], [0, 1, -.6], 6, 1.4], ...(k ? both([[[5.6, 15, -10], [.9, .8, -.4], 6, 1.4], [[5.4, 15.4, -5], [.9, 1, .2], 5.4, 1.3]]) : [])], 'mark'); },
  scorpion: (X, k) => { fire(X, both([[[4, 9, 1], [.5, 1, -.3], 5 + k * 1.5, 1.2]])); if (k) fire(X, both([[[3.4, 9, -3], [.5, 1, -.5], 6, 1.2]])); },
  beetle: (X, k) => { moss(X, [0, 8.6, -4], [7.6, 6.4, 7], k ? 14 : 9); if (k) gems(X, both([[[3.6, 13.6, -3], [.5, 1, -.3], 7, 1.7], [[5, 12.6, -7], [.7, 1, -.6], 5.6, 1.4]]), 'mark'); },
  drake: (X, k) => { collar(X, [0, 16.4, 4.2], [4.9, 4.9], .45); if (k) bands(X, [0, 11.4, 1.6], [6.3, 6.4], [[.8, .96], [-2.8, 1.04]], 'steel', 1); if (k > 1) fire(X, both([[[3.6, 17.6, -1], [.5, 1, -.5], 9, 1.9]])); },
  serpent: (X, k) => { if (k) collar(X, [0, 18.4, -1.6], [4.6, 4.4], .1, 'gold', 'ruby'); },
  bird: (X, k) => { collar(X, [0, 17.6 , 4], [4.9, 4.9], .8, 'gold', 'ruby'); },
  golem: (X, k) => { moss(X, [0, 19, 1], [11.5, 9.4, 6.4], 22 + k * 6); },
};
WEAR.bird = null;   // 나는 동안 몸의 높이가 달라져 목걸이가 어긋난다
// 아래로 갈수록 그늘지게: 얼굴과 등의 꾸밈에 눈이 간다
const shade = (top, deep) => { for (const p of prims()) { const l = p.loc, d = p.dec; if (!l || p.mat === 'glow' || p.mat === 'white' || p.mat === 'jelly' || p.mat === 'eye') continue; p.loc = (x) => { const q = l(x); q.y0 = x[1]; return q; }; p.dec = (q) => { const g = d ? d(q) : null; return g?.bare || g?.mat === 'glow' || g?.mat === 'eye' || g?.mat === 'white' ? g : { ...g, s: (g?.s || 0) + .05 - deep * (1 - Math.min(1, Math.max(0, q.y0 / top))) }; }; } };
export const dress = (id, model, kind, top = 22) => (o) => { const M = model(o), [Y, at] = frame(o, A(Math.sin(o.ph || 0)) * .5); WEAR[id]?.({ o, Y, at, hv: M.hv, Hd: M.Hd }, kind); shade(top, .2); return M; };
