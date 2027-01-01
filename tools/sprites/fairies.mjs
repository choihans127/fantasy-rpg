// 페어리 모형: 6속성 × 6등급. 속성은 머리 모양과 색, 등급은 날개 수와 장식을 바꾼다
import { R, RAMPS, add, mix, ap, mm, ry, rx, rz, cone, ell, skirt } from './engine.mjs';
import { gait, tricks } from './beasts.mjs';
const PI = Math.PI, SIDE = [-1, 1];
const dk = (s) => () => ({ s });
// 속성마다 옷, 머리, 날개, 무늬 색
const LOOKS = {
  fire: { cloth: R('#e0502c'), hair: R('#ff9a30'), wing: R('#ffb868'), mark: R('#ffe070') },
  water: { cloth: R('#2f78d8'), hair: R('#6ac0f4'), wing: R('#a8dcff'), mark: R('#e0f6ff') },
  wind: { cloth: R('#2fa878'), hair: R('#a0ecb4'), wing: R('#c4f8d8'), mark: R('#f4fff0') },
  earth: { cloth: R('#9a6a34'), hair: R('#6a9a3a'), wing: R('#d8b878'), mark: R('#a8d860') },
  light: { cloth: R('#e8d8a8'), hair: R('#ffdc5a'), wing: RAMPS.white, mark: R('#fff4b0') },
  dark: { cloth: R('#5a3a94'), hair: R('#3e3460'), wing: R('#8a5ac8'), mark: R('#d8a0ff') },
};
// 속성별 머리 모양. t: 살랑거림
const HAIR = {
  fire: (h, t) => { for (const [x, z, k] of [[0, -1, 1.2], [-3, -.5, .9], [3, -.5, .9], [-4.8, -2, .6], [4.8, -2, .6], [0, -4, .9]]) { const b = h([x * 1.3 + Math.sin(t + x) * .9, 6 + 5 * k, z - 1.4]); cone(h([x, 4, z]), b, 2.5 * k, .2, 'hair'); } },
  water: (h, t) => { for (const s of SIDE) { const a = h([s * 5.6, 1, -1.5]), b = h([s * 8.2 + Math.sin(t) * .6, -5, -2.4]), c = h([s * 7 + Math.sin(t + 1), -11, -3]); cone(a, b, 2.3, 2, 'hair'); cone(b, c, 2, .3, 'hair'); } ell(h([0, 6.6, .5]), [1.5, 1.8, 1.5], ry(0), 'mark'); },
  wind: (h, t) => { for (const [y, k] of [[4, 1.2], [1, 1], [-2.4, .8]]) { const w = Math.sin(t + y) * .8; cone(h([-2, y, -4]), h([-8 * k, y + 1.4 + w, -6]), 2.6 * k, 1.5 * k, 'hair'); cone(h([-8 * k, y + 1.4 + w, -6]), h([-11.4 * k, y + 4 + w, -5]), 1.5 * k, .2, 'hair'); } },
  earth: (h, t) => { for (const s of SIDE) { ell(h([s * 5.4, 4, -1.4]), [2.9, 2.9, 2.9], ry(0), 'hair'); } const a = h([0, 6, 0]), b = h([0, 9.4, -.3]); cone(a, b, .7, .6, 'hair', dk(-.2)); for (const s of SIDE) cone(b, h([s * 4.4, 11.4 + Math.sin(t) * .4, 0]), 1.5, .3, 'mark'); },
  light: (h, t) => { for (const s of SIDE) { cone(h([s * 5, 3.4, -2]), h([s * 9.4, .6 + Math.sin(t) * .5, -3]), 2.4, 1.9, 'hair'); cone(h([s * 9.4, .6 + Math.sin(t) * .5, -3]), h([s * 9.8, -5.6, -3]), 1.9, .3, 'hair'); ell(h([s * 5.6, 3.6, -1]), [1.2, 1.2, 1.2], ry(0), 'mark'); } },
  dark: (h, t) => { for (const s of SIDE) { cone(h([s * 3.4, 4.6, 0]), h([s * 5.4, 8.6, -.6]), 1.5, .9, 'mark', dk(-.12)); cone(h([s * 5.4, 8.6, -.6]), h([s * 4, 11, 0]), .9, .2, 'mark', dk(-.12)); cone(h([s * 4.8, 0, -3]), h([s * 6 + Math.sin(t) * .5, -9, -3.4]), 2.6, .4, 'hair'); } },
};
// 날개 한 장: 뿌리 p에서 a 방향(위로 도는 각도)으로 뻗은 얇은 타원. 어둠은 뾰족한 막, 빛은 깃털
function wing(at, Y, s, el, a, l, w, open) {
  const M = mm(Y, mm(ry(s * open), rz(s * a))), p = at([s * 1.4, 14, -2.6]), v = (x, y, z = 0) => add(p, ap(M, [s * x, y, z]));
  if (el === 'light') { for (let i = 0; i < 4; i++) { const k = 1 - i * .17; cone(v(l * .16 * i, -i * .5), v(l * k, 1.2 - i * w * .62), 1.5, .7, 'wing', dk(-i * .05)); } return; }
  if (el === 'dark') { const e = v(l, w * .5), n = v(l * .84, -w * .9), m = v(l * .45, -w * .7); cone(v(0, 0), e, 1.1, .3, 'cloth'); for (const [q, r] of [[n, l * .5], [m, l * .3]]) cone(v(r, w * .22), q, w * .3, .3, 'wing', dk(-.08)); ell(v(l * .45, -.2), [l * .42, w * .42, .5], M, 'wing'); return; }
  ell(v(l * .54, 0), [l * .54, w * .62, .55], M, 'wing', q => { const r = Math.hypot(q[0] / (l * .54), q[1] / (w * .62)); return r > .8 ? { mat: 'mark' } : Math.abs(q[1]) < .4 ? { s: -.2 } : { s: .06 }; });
  if (el === 'fire') cone(v(l * .9, 0), v(l * 1.22, w * .3), w * .3, .2, 'wing');
}
const WINGS = [[[.45, 8, 6]], [[.5, 10.5, 7.4]], [[.62, 12, 7.6], [-.45, 8.4, 5.6]], [[.66, 14, 8.6], [-.4, 10, 6.4]], [[.85, 15.5, 8.4], [.15, 13, 6.8], [-.55, 9.6, 5.8]], [[.9, 18, 9.2], [.2, 15.6, 7.6], [-.5, 12, 6.8]]];   // 등급마다 [각도, 길이, 너비]
const fairy = (el, g) => (o) => {
  const Y0 = o.back ? PI - .35 : .2, Y = ry(Y0 + (o.spin || 0)), bob = Math.sin(o.ph) * 1.1, hit = [0, -1, .8, 1, .3][o.a] || 0, c = ap(ry(Y0), [0, bob + (o.up || 0) * .7, hit * 1.6 + (o.go || 0)]), both = o.k === 3, arm = s => s > 0 || both, at = v => add(c, ap(Y, v)), flap = .35 + Math.sin(o.ph * 2 + o.a * 2) * .3;
  for (const s of SIDE) for (const [a, l, w] of WINGS[g]) wing(at, Y, s, el, a, l, w, flap);
  // 다리와 옷
  for (const s of SIDE) { const k = at([s * 1.7, 7.6, .4]), f = at([s * 1.5, 3 + (s > 0 ? .8 : 0), -1.6]); cone(k, f, 1.25, .95, 'skin'); ell(f, [1.25, 1.2, 1.6], Y, g > 1 ? 'gold' : 'cloth'); }
  const long = g > 2 ? 1.6 : 0; skirt(at([0, 9.4 - long / 2, 0]), Y, 6 + long, 2.4, 4.6 + g * .28, .9, 'cloth', q => q[1] < -2.1 - long / 2 ? { mat: g > 1 ? 'gold' : 'mark' } : { s: Math.sin(Math.atan2(q[0], q[2]) * 7) * .12 });
  cone(at([0, 11.4, 0]), at([0, 14, 0]), 2.5, 2.3, 'cloth'); if (g > 0) ell(at([0, 14.2, 2]), [1.1, 1.1, .9], Y, g > 3 ? 'ruby' : 'gold');
  // 팔. 공격할 때 앞으로 내민다
  for (const s of SIDE) { const S = at([s * 2.6, 13.6, .2]), H = hit && arm(s) ? at([s * (both ? 2 : 3), 13.4 + (both && hit < 0 ? 5 : hit * 1.6), 3 + hit * 3.4]) : at([s * 5.2, 10.6 - bob * .4, 1.4]); cone(S, H, 1.15, .95, 'skin'); ell(H, [1.25, 1.25, 1.25], Y, 'skin'); if (hit > 0 && arm(s) && !(both && s < 0)) { const r = both ? 3.4 : o.k === 2 ? 2.7 : 2.2; ell(add(H, ap(Y, [both ? -2 : 0, .6, r + .2])), [r, r, r], Y, 'mark'); } }
  // 머리
  const T = mm(Y, rx(hit * .1 - (o.bust ? .14 : 0))), hd = at([0, 20, .6]), h = v => add(hd, ap(T, v));
  ell(hd, [6, 5.7, 5.6], T, 'skin'); for (const s of SIDE) cone(h([s * 5.4, -.4, -.4]), h([s * 8.6, 1.6, -1.8]), 1.3, .3, 'skin');
  ell(h([0, 1.7, -1.5]), [6.6, 5.7, 5.7], T, 'hair', q => ({ s: Math.sin(q[0] * 1.9) * .07 })); if (!o.back) for (const [x, l] of [[-4, .2], [-1.4, 1.3], [1.4, 1.2], [4, .2]]) cone(h([x * .8, 4.6, 3.4]), h([x, 4.4 - l, 5]), 1.7, .6, 'hair');
  HAIR[el](h, o.ph);
  if (!o.back && !o.bust) cone(h([-.7, -3.7, 4.6]), h([.3, -3.7, 4.6]), .4, .4, 'ruby', dk(-.2));
  // 얼굴 그림(faces.mjs)에서는 눈과 입을 따로 찍고 앞머리를 더 촘촘히 내린다
  if (o.bust) for (const [x, y, l, r] of [[-4.6, 3.4, 3.4, 1.5], [-2.5, 4, 2.9, 1.5], [-.4, 4.2, 2.3, 1.4], [1.7, 4.2, 2.7, 1.5], [3.7, 3.6, 3.2, 1.4], [5.3, 2.4, 4, 1.2], [-5.8, 2, 4.4, 1.3]]) { const z = v => Math.sqrt(Math.max(.5, 33 - v * v * .86)); cone(h([x * .75, y, z(x) - .9]), h([x * 1.04, y - l, z(x) + .1]), r, .25, 'hair'); }
  if (!o.back && !o.bust) for (const s of SIDE) { ell(h([s * 2.7 - .3, -.6, 5.2]), [1.25, 1.8, .9], T, 'dark', dk(-.6)); ell(h([s * 2.7 - .8, .2, 6]), [.6, .7, .4], T, 'white', dk(.5)); }
  // 등급 장식: Elite 머리띠, Legendary 왕관, Mythic 후광. 둘레를 도는 결정은 Legendary부터
  const ring = (r, y, n, w, mat, z = 0) => { for (let i = 0; i < n; i++) { const p = k => h([Math.sin(k / n * PI * 2) * r, y, Math.cos(k / n * PI * 2) * r + z]); cone(p(i), p(i + 1), w, w, mat); } };
  if (g >= 3) ring(o.bust ? 6.3 : 5.7, 3.7, 12, .65, 'gold', -.6);
  if (g >= 4) for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, p = (r, y) => h([Math.sin(a) * r, y, Math.cos(a) * r - .6]); cone(p(5.7, 4), p(6.4, i % 2 ? 6.4 : 8.2), .9, .25, 'gold'); if (!(i % 2)) ell(p(6, 4.4), [.9, .9, .9], T, 'ruby'); }
  if (g === 5) ring(6.6, 11.4, 16, .7, 'glow', -1);
  if (g >= 4) for (let i = 0, n = g === 5 ? 5 : 3; i < n; i++) { const a = i / n * PI * 2 + o.ph / n, p = at([Math.sin(a) * 13, 9 + Math.sin(a * 2 + o.ph) * 1.6, Math.cos(a) * 11]); cone(p, add(p, [0, 2.6, 0]), 1.5, .2, 'mark'); cone(p, add(p, [0, -2.2, 0]), 1.5, .2, 'mark', dk(-.12)); }
  return { Hd: T, hv: h };
};
// 크기는 등급마다 조금씩 커진다
export const FAIRY_SPECS = Object.fromEntries(Object.keys(LOOKS).flatMap(el => [0, 1, 2, 3, 4, 5].map(g => {
  const k = .92 + g * .035, z = v => Math.round(v * k);
  return [`fairy-${el}-${g}`, { key: `fairy:${el}:${g}`, w: z(58), h: z(46), ax: z(29), ay: z(40), k, model: fairy(el, g), rows: gait(), moves: tricks(), pad: 10, ramp: { ...LOOKS[el], glow: R('#ffe890') }, info: { top: Math.round(14 * k) } }];
})));
