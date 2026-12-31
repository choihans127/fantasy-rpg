// 시공의 틈에서만 나오는 모형: 틈조각(떠다니는 깨진 거울 조각)과 시계 얼굴의 수호자
// kind: 0 일반, 1 두목, 2 수호자. 움직임은 beasts.mjs의 gait
import { add, mul, norm, ap, mm, rz, cone, ell, box } from './engine.mjs';
import { frame } from './beasts.mjs';
const PI = Math.PI, S2 = [-1, 1];

/* ----- 틈조각: 갈라진 큰 결정 하나와 그 둘레를 도는 조각들. 갈라진 사이로 외눈이 내다본다 ----- */
export const shard = (kind) => (o) => {
  const [Y, at, h] = frame(o, 15 + Math.sin(o.ph) * 1.3), Z = rz(.1 + Math.sin(o.ph) * .05), T = mm(Y, Z), t = v => at(ap(Z, v)), gap = 1.7 + Math.max(0, h) * 2 - (h < 0 ? .9 : 0);
  const facet = q => ({ s: q[0] > .3 ? .16 : q[0] < -1.6 ? -.2 : -.02 });
  for (const s of S2) for (const [x, y, z, up, dn, r] of [[2.6, 1, 1.4, 13.4 + s * 1.4, -11 + s, 3.1], [5.6, 0, -1, 8.4 - s * 1.6, -7.6, 2.7], [8, -.6, -2.6, 4.6 + s, -4.4, 1.9]]) {   // 바깥으로 갈수록 짧은 결정 기둥
    const m = [s * (gap + x), y, z]; cone(t(m), t([m[0] * .86, up, z - 1]), r, .15, 'ice', facet); cone(t(m), t([m[0] * .8, dn, z - 1]), r, .15, 'ice', facet);
  }
  ell(t([0, .4, -.4]), [2.6 + gap * .6, 8.6, 2.6], T, 'glow', () => ({ s: -.1 }));
  if (!o.back) { ell(t([0, .8, 3.4]), [3.3, 3.6, 2.4], T, 'white', () => ({ s: .14 })); ell(t([.2, .6, 5.4]), [1.25, 2.7, .9], T, 'dark', () => ({ s: -.6 })); }
  const n = kind ? 8 : 5, r = 13.4 + (h < 0 ? -3 : h * 3) + kind;
  for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + o.ph / n * 2 + (o.a || 0) * .3, p = at([Math.sin(a) * r, Math.sin(a * 2 + i) * 4, Math.cos(a) * r * .85]), d = ap(Y, norm([Math.sin(a) * .6, 1, .2])), l = 3 + (i % 3) + kind * .8; cone(p, add(p, mul(d, l)), 1.6, .2, i % 3 ? 'ice' : 'glow', () => ({ s: .1 })); cone(p, add(p, mul(d, -l * .7)), 1.6, .2, i % 3 ? 'ice' : 'glow', () => ({ s: -.1 })); }
  if (kind === 2) for (let i = 0; i < 11; i++) { const a = (i / 10 - .5) * 3.6, p = k => t([Math.sin(a) * k, 2 + Math.cos(a) * k, -6]); cone(p(12), p(i % 2 ? 17 : 20.6), 1.3, .15, 'gold'); if (i < 10) { const b = ((i + 1) / 10 - .5) * 3.6; cone(p(12), t([Math.sin(b) * 12, 2 + Math.cos(b) * 12, -6]), 1, 1, 'gold'); } }   // 등 뒤의 별빛 고리
  return { Hd: Y, hv: at };
};

/* ----- 멈춘 시계의 수호자: 큰 시계판을 등에 지고 얼굴 자리에 시계가 박힌 갑옷 ----- */
export const dialHead = (X) => {
  const { hv, Hd, o } = X;
  ell(hv([0, .8, -1.6]), [8, 8, 5.4], Hd, 'steel'); for (let i = 0; i < 16; i++) { const p = k => hv([Math.sin(k / 16 * PI * 2) * 8, .8 + Math.cos(k / 16 * PI * 2) * 8, 6]); cone(p(i), p(i + 1), 1.3, 1.3, 'gold'); }
  if (!o.back) {
    ell(hv([0, .8, 7]), [7.4, 7.4, 1.9], Hd, 'dial', q => { const a = Math.atan2(q[0], q[1]), d = Math.hypot(q[0], q[1]), k = Math.abs(((a / (PI / 6)) % 1 + 1.5) % 1 - .5); return d > 5 && d < 6.6 && k < .16 ? { mat: 'dark', s: -.5 } : d < 1.2 ? { mat: 'gold' } : { s: .1 }; });
    const hand = (a, l, r) => cone(hv([0, .8, 9]), hv([Math.sin(a) * l, .8 + Math.cos(a) * l, 9.2]), r, r * .6, 'dark', () => ({ s: -.5 })); hand(-.9, 4.6, .8); hand(.9, 5.6, .65);   // 눈썹처럼 보이는 열 시 십 분
    for (const s of S2) ell(hv([s * 2.7, -1.6, 8.8]), [1.5, 1.3, .7], Hd, 'glow', () => ({ s: .3 }));
  }
  for (const s of S2) { cone(hv([s * 7, 6, -1]), hv([s * 11.4, 13.4, -2.6]), 2.2, .3, 'gold'); cone(hv([s * 8.4, 1, -1]), hv([s * 13, 2, -3]), 1.6, .2, 'gold'); } cone(hv([0, 8, 0]), hv([0, 16, -1]), 2, .3, 'gold'); ell(hv([0, 9, 3]), [1.7, 2, 1.2], Hd, 'gem', () => ({ s: .2 }));
};
// 등 뒤의 깨진 시계판: 한쪽이 부서져 조각이 떠 있다
export const brokenDial = ({ at, T, o }) => {
  const f = (o.flut || 0) * .3, p = (a, r, z = -8) => at([Math.sin(a) * r, 8 + Math.cos(a) * r, z]), n = 24;
  for (let i = 0; i < n; i++) { if (i > 2 && i < 7) continue; const a = i / n * PI * 2, b = (i + 1) / n * PI * 2; cone(p(a, 16), p(b, 16), 1.5, 1.5, 'gold'); cone(p(a, 12.6), p(b, 12.6), .8, .8, 'glow', () => ({ s: -.05 })); if (i % 2 === 0) cone(p(a, 13), p(a, 15.6), .9, .9, 'gold'); if (i % 6 === 0) cone(p(a, 16), p(a, 20.4), 1.7, .2, 'gold'); }
  for (const [a, r, s] of [[.95, 18.6, 1.9], [1.3, 21, 1.5], [1.62, 18.4, 1.7]]) { const c = p(a, r + f); box(c, [s, s * .8, .8], mm(T, rz(a * 2)), .4, 'gold'); }
};
export const hourBlade = (X) => { const { sp, B } = X; cone(sp(-8), sp(5), 1, 1, 'dark'); ell(sp(-9), [1.8, 1.8, 1.8], B, 'gem'); for (const s of S2) cone(sp(5), add(sp(7), mul(B[0], s * 5.4)), 1.5, .5, 'gold'); cone(sp(5), sp(31), 2.6, .3, 'blade', q => Math.abs(q[0]) < .4 ? { mat: 'glow' } : null); cone(sp(12), add(sp(19), mul(B[0], 5)), 1.9, .2, 'blade'); cone(sp(18), add(sp(25), mul(B[0], -4.4)), 1.6, .2, 'blade'); X.tip = sp(31); };
