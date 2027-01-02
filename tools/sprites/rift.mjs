// 시공의 틈에서만 나오는 모형: 틈조각(떠다니는 깨진 거울 조각)과 시계 얼굴의 수호자
// kind: 0 일반, 1 보스, 2 수호자. 움직임은 beasts.mjs의 gait
import { add, mul, norm, ap, mm, rz, cone, ell, box } from './engine.mjs';
import { frame } from './beasts.mjs';
import { cloud, curve, rope, limb, horn, prism, tuft } from './hide.mjs';
const PI = Math.PI, S2 = [-1, 1];

/* ----- 틈조각: 갈라진 큰 결정 하나와 그 둘레를 도는 조각들. 갈라진 사이로 외눈이 내다본다 ----- */
export const shard = (kind) => (o) => {
  const [Y, at, h] = frame(o, 15 + Math.sin(o.ph) * 1.3), Z = rz(.1 + Math.sin(o.ph) * .05), T = mm(Y, Z), t = v => at(ap(Z, v)), gap = 1.7 + Math.max(0, h) * 2 - (h < 0 ? .9 : 0);
  for (const s of S2) for (const [x, y, z, up, dn, r] of [[2.6, 1, 1.4, 13.4 + s * 1.4, -11 + s, 3], [5.6, 0, -1, 8.4 - s * 1.6, -7.6, 2.7], [8, -.6, -2.6, 4.6 + s, -4.4, 1.9], [4.3, 1, -3, 11 - s, -9, 2.3], [6.9, 0, 1.2, 5.4, -5.6, 1.5]]) {   // 바깥으로 갈수록 짧은 결정 기둥
    const m = [s * (gap + x), y, z]; prism(t(m), t([m[0] * .86, up, z - 1]), r, 'ice', .03, .5); prism(t(m), t([m[0] * .8, dn, z - 1]), r, 'ice', -.05, .4);
  }
  ell(t([0, .4, -.4]), [2.6 + gap * .6, 8.6, 2.6], T, 'glow', q => ({ s: -.14 + (cloud(q[0] + 9, q[1] * .8 + 9 - o.ph, q[2] + 9) - .5) * .5 })); for (const [a, c] of [[6, 4], [1, -3], [-4, -7.6]]) { const w = gap + .8; for (let i = 0; i < 4; i++) cone(t([-w + i * w / 2, a + (i % 2 ? .8 : -.6), 2]), t([-w + (i + 1) * w / 2, a + (i % 2 ? -.6 : .8), 2]), .3, .3, 'white', () => ({ s: .3 })); }   // 벌어진 틈을 잇는 빛줄기
  if (!o.back) { ell(t([0, .8, 3.4]), [3.4, 3.7, 2.4], T, 'white', q => { const r = Math.hypot(q[0], q[1]), a = Math.atan2(q[0], q[1]); return r < 1.9 ? { mat: 'glow', s: Math.sin(a * 13) * .12 - (r > 1.6 ? .3 : 0) } : Math.sin(a * 9 + Math.sin(r * 2)) > .9 ? { mat: 'ruby', s: .1 } : { s: .1 - r * .02 }; }); ell(t([.1, .7, 5.3]), [.75, 2.1, .9], T, 'dark', () => ({ s: -.6 })); ell(t([-1, 2, 5.5]), [.6, .65, .5], T, 'white', () => ({ s: .5 })); }
  const n = kind ? 10 : 7, r = 13.4 + (h < 0 ? -3 : h * 3) + kind;
  for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + o.ph / n * 2 + (o.a || 0) * .3, p = at([Math.sin(a) * r, Math.sin(a * 2 + i) * 4, Math.cos(a) * r * .85]), d = ap(Y, norm([Math.sin(a) * .6, 1, .2])), l = 3 + (i % 3) + kind * .8, M = i % 3 ? 'ice' : 'glow'; prism(p, add(p, mul(d, l)), 1.5, M, .06, .35); prism(p, add(p, mul(d, -l * .7)), 1.5, M, -.08, .25); }
  if (kind === 2) for (let i = 0; i < 11; i++) { const a = (i / 10 - .5) * 3.6, p = k => t([Math.sin(a) * k, 2 + Math.cos(a) * k, -6]); prism(p(12), p(i % 2 ? 17 : 20.6), 1.15, 'gold'); ell(p(12), [1.5, 1.5, 1], T, 'glow', () => ({ s: .1 })); if (i < 10) { const b = ((i + 1) / 10 - .5) * 3.6; cone(p(12), t([Math.sin(b) * 12, 2 + Math.cos(b) * 12, -6]), 1, 1, 'gold'); } }   // 등 뒤의 별빛 고리
  return { Hd: Y, hv: at };
};

/* ----- 멈춘 시계의 수호자: 큰 시계판을 등에 지고 얼굴 자리에 시계가 박힌 갑옷 ----- */
export const dialHead = (X) => {
  const { hv, Hd, o } = X;
  ell(hv([0, .8, -1.6]), [8, 8, 5.4], Hd, 'steel'); const N = 24, rim = (k, r, z) => hv([Math.sin(k / N * PI * 2) * r, .8 + Math.cos(k / N * PI * 2) * r, z]); for (let i = 0; i < N; i++) { cone(rim(i, 8, 6), rim(i + 1, 8, 6), 1.25, 1.25, 'gold'); cone(rim(i, 6.9, 6.9), rim(i + 1, 6.9, 6.9), .4, .4, 'gold', () => ({ s: -.2 })); if (i % 2 === 0) ell(rim(i, 8.2, 7.1), [.5, .5, .5], Hd, i % 6 ? 'gold' : 'gem', () => ({ s: .16 })); }
  if (!o.back) {
    ell(hv([0, .8, 7]), [7.2, 7.2, 1.9], Hd, 'dial', q => { const a = Math.atan2(q[0], q[1]), d = Math.hypot(q[0], q[1]), k = Math.abs(((a / (PI / 6)) % 1 + 1.5) % 1 - .5), m = Math.abs(((a / (PI / 30)) % 1 + 1.5) % 1 - .5); if (d > 4.7 && d < 5.9 && k < .13) return { mat: 'dark', s: -.5 }; if (d > 6.2 && d < 6.6 && m < .25) return { mat: 'dark', s: -.3 }; if (Math.abs(d - 4.2) < .14) return { mat: 'gold', s: -.1 }; if (d < 1.3) return { mat: 'gold', s: d > 1 ? -.2 : .08 }; const c = Math.abs(cloud(q[0] * .6 + 9, q[1] * .6 + 9, 4) - .5); return { s: q[0] > 1 && c < .03 ? -.35 : .08 - (d > 6 ? .1 : 0) }; });
    const hand = (a, l, r) => { const e = hv([Math.sin(a) * l, .8 + Math.cos(a) * l, 9.3]); cone(hv([0, .8, 9]), e, r, r * .5, 'dark', () => ({ s: -.45 })); ell(hv([Math.sin(a) * l * .72, .8 + Math.cos(a) * l * .72, 9.3]), [r * 1.5, r * 1.5, .4], Hd, 'dark', () => ({ s: -.3 })); }; hand(-.9, 4.8, .7); hand(.9, 5.8, .6);   // 눈썹처럼 보이는 열 시 십 분
    for (const s of S2) ell(hv([s * 2.7, -1.6, 8.7]), [1.6, 1.4, .7], Hd, 'glow', q => ({ mat: Math.hypot(q[0], q[1]) < .6 ? 'white' : 'glow', s: .3 }));
  }
  for (const s of S2) { horn([[s * 7, 6, -1], [s * 9.8, 9.4, -2], [s * 11.6, 14.4, -2.4]].map(hv), 2.1, 'gold', 5); horn([[s * 8.4, 1, -1], [s * 11, 1, -2], [s * 13.4, 2.6, -3.2]].map(hv), 1.6, 'gold', 4); } horn([[0, 8, 0], [0, 12, -.4], [0, 17, -1]].map(hv), 1.9, 'gold', 5); ell(hv([0, 9, 3]), [2.1, 2.5, 1.1], Hd, 'gold'); ell(hv([0, 9, 3.6]), [1.5, 1.9, 1.1], Hd, 'gem', q => Math.hypot(q[0] + .4, q[1] - .6) < .45 ? { mat: 'white', s: .4 } : { s: .12 });
};
// 등 뒤의 깨진 시계판: 한쪽이 부서져 조각이 떠 있다
export const brokenDial = ({ at, T, o }) => {
  const f = (o.flut || 0) * .3, p = (a, r, z = -8) => at([Math.sin(a) * r, 8 + Math.cos(a) * r, z]), n = 36;
  for (let i = 0; i < n; i++) { if (i > 3 && i < 10) continue; const a = i / n * PI * 2, b = (i + 1) / n * PI * 2; cone(p(a, 16), p(b, 16), 1.45, 1.45, 'gold'); cone(p(a, 17.3), p(b, 17.3), .4, .4, 'gold', () => ({ s: .16 })); cone(p(a, 14.7), p(b, 14.7), .4, .4, 'gold', () => ({ s: -.2 })); cone(p(a, 12.6), p(b, 12.6), .65, .65, 'glow', () => ({ s: i % 2 ? .05 : -.12 })); if (i % 3 === 0) { cone(p(a, 11.4), p(a, 15.4, -7.4), .6, .9, 'gold', () => ({ s: .06 })); ell(p(a, 16, -6.8), [.7, .7, .6], T, i % 9 ? 'gold' : 'gem', () => ({ s: .16 })); } if (i % 9 === 0) horn([p(a, 16.6), p(a, 19), p(a, 21.4)], 1.6, 'gold', 4); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2 + (o.ph || 0) * .2, b = (i + .5) / 9 * PI * 2 + (o.ph || 0) * .2; cone(p(a, 7, -9), p(b, 7, -9), 1, 1, 'gold', () => ({ s: -.14 })); cone(p(b, 7, -9), p(a + PI * 2 / 9, 7, -9), 1, 1, 'gold', () => ({ s: -.14 })); cone(p(a, 7, -9), p(a, 9.2, -9), 1, .7, 'gold', () => ({ s: -.05 })); }   // 안쪽에서 도는 톱니
  for (const [a, r, s] of [[.95, 18.6, 1.9], [1.3, 21, 1.5], [1.62, 18.4, 1.7], [1.1, 15, .9], [1.45, 24, .8]]) { const c = p(a, r + f); box(c, [s, s * .8, .8], mm(T, rz(a * 2)), .4, 'gold', q => ({ s: Math.abs(q[1]) < .2 ? -.2 : q[1] > s * .6 ? .14 : 0 })); }
};
export const hourBlade = (X) => { const { sp, B } = X; limb(sp(-8), sp(5), 1, 1, 'dark', q => ({ s: ((q[1] * 9 + Math.atan2(q[0], q[2]) / PI * .5 + 9) % 1) < .28 ? -.15 : .1 })); ell(sp(-9), [2, 2, 2], B, 'gold'); ell(sp(-9), [1.3, 1.3, 2.3], B, 'gem'); for (const s of S2) horn([sp(5), add(sp(5), mul(B[0], s * 3.4)), add(sp(8), mul(B[0], s * 6))], 1.5, 'gold', 4); ell(sp(5.4), [2.4, 2.4, 1.5], B, 'gold', q => ({ s: Math.abs(Math.sin(Math.atan2(q[0], q[1]) * 6)) < .3 ? -.16 : .05 })); ell(sp(5.4), [1.4, 1.4, 1.8], B, 'glow', () => ({ s: .1 }));
  box(sp(17), [2.5, 11.4, .5], B, .3, 'blade', q => { const x = Math.abs(q[0]); return x < .38 ? { mat: 'glow', s: Math.sin(q[1] * 2) * .1 } : { y: q[1], s: x < .75 ? -.25 : x > 1.8 * (1 - q[1] / 26) ? .18 : q[0] > 0 ? .04 : -.14 }; }, .28); box(sp(30), [1.5, 2.2, .4], B, .3, 'blade', q => ({ y: q[1], s: q[0] > 0 ? .14 : -.1 }), .9); horn([add(sp(11), mul(B[0], 1.6)), add(sp(15), mul(B[0], 4)), add(sp(20), mul(B[0], 5.4))], 1.5, 'blade', 1); horn([add(sp(17), mul(B[0], -1.4)), add(sp(21), mul(B[0], -3.4)), add(sp(26), mul(B[0], -4.6))], 1.3, 'blade', 1); X.tip = sp(31); };
