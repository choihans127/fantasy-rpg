// 장비 그림이 함께 쓰는 등급의 색과 장식. 무기(gearart.mjs)와 나머지 장비(gearwear.mjs)가 같은 주제로 보이게 한다.
import { PRISM } from './gearkit.mjs';
export const MATS = [
  { blade: '#a4a8ac', metal: '#84786c', grip: '#7a5033', wood: '#94643c', gem: '#9a7258', glow: '#d0c0a4', acc: '#a8503c', soft: '#b89c78', cloth: '#a08a68', hide: '#84583a' },
  { blade: '#8cc4f4', metal: '#c2cee2', grip: '#34508a', wood: '#56689c', gem: '#2a7af0', glow: '#8ae4ff', acc: '#3a78d8', soft: '#a8c4e4', cloth: '#3c68c0', hide: '#42598c' },
  { blade: '#a884f4', metal: '#d8c8f4', grip: '#4a3484', wood: '#5c4496', gem: '#f050d8', glow: '#f4a4ff', acc: '#7c50d4', soft: '#8a68d8', cloth: '#7248c4', hide: '#54428c' },
  { blade: '#74ecb8', metal: '#e4c458', grip: '#2c6a4c', wood: '#7a7a3a', gem: '#10c48c', glow: '#b4ffdc', acc: '#3cb85c', soft: '#8ad05a', cloth: '#2f9460', hide: '#52703a' },
  { blade: '#ffd668', metal: '#f2a030', grip: '#8a2c20', wood: '#a8482a', gem: '#ff4020', glow: '#fff09c', acc: '#ff6a20', soft: '#ffae3c', cloth: '#c83c24', hide: '#96401f' },
  { blade: '#6c2446', metal: '#54304c', grip: '#341a2e', wood: '#4c1e36', gem: '#ff2050', glow: '#ff6a92', acc: '#d42048', soft: '#8a2a4c', cloth: '#6e2242', hide: '#48243a' },
  { blade: '#dcd4f4', metal: '#f4d890', grip: '#9c8cd4', wood: '#dcd8f0', gem: '#58b4ff', glow: '#fbf4ff', acc: '#f4f4ff', soft: '#c4b4f0', cloth: '#ece6ff', hide: '#b8a8e8' },
];
export const HALO = [0, 0, 0, 0, '#ffb040', '#ff3a68', '#c8b0ff'];
export const prism = (k = .16, off = 0) => (u, v) => PRISM[((Math.floor((u + v * .3) * k + off) % 5) + 5) % 5];
export const flow = (k = .5, a = .13) => (u, v) => Math.sin(u * k + v * .5) > .55 ? a : 0;   // 결을 따라 흐르는 빛
/* ----- 등급마다의 장식 하나: F의 (u, v)에서 각도 a로 길이 l. 날밑, 지팡이 머리, 활 끝이 모두 이것을 쓴다 ----- */
export function orn(F, g, u, v, a, l) {
  if (F.form) return [shards, claws][F.form - 1](F, g, u, v, a, l);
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
export function jewel(F, g, u, v, r) {
  if (g === 0) return F.ell(u, v, r * .8, r * .8, 'metal');
  if (g === 2) return F.dia(u, v, r * 1.35, r);
  if (g === 5) { F.ell(u, v, r * 1.25, r, 'acc', { b: r }); F.ell(u, v, r * .9, r * .68, 'glow', { line: 0, lit: .5 }); return F.ell(u, v, r * .85, r * .26, '#1c0a18', { line: 0, shine: 0, thin: 1 }); }
  F.ell(u, v, r + .9, r + .9, 'metal'); F.gem(u, v, r); if (g === 6) F.gem(u, v, r, (x, y) => PRISM[Math.floor((Math.atan2(y - v, x - u) / Math.PI / 2 + .5) * 4.999)], { line: 0 });
}
/* ----- 레이드 세트의 종류: 강화된 것은 푸른 결정과 덧댄 쇠, 타락한 것은 박쥐 날개와 몸에 번진 보랏빛 금. 몸의 색과 보석은 등급의 것을 그대로 둔다 ----- */
const ICE = '#4a9cff', PALE = '#c8ecff', BONE = '#b8a4c8', CURSE = '#a848f0', SKIN = '#4e2284';
function shards(F, g, u, v, a, l) {
  const f = F.sub(u, v, a), w = Math.max(1.7, l * .2), one = (b, k, m) => f.sub(0, 0, b).poly([[-1, -w * .7], [l * k * .62, -w], [l * k, 0], [l * k * .62, w], [-1, w * .7]], m, { shine: .8 });
  one(34, .78, ICE); one(-30, .7, ICE); one(0, 1.16, ICE); f.tube([[l * .3, -w * .3], [l * .8, -w * .2]], .5, .3, PALE, { line: 0, lit: .8, thin: 1 }); f.poly([[-1.4, -w * 1.3], [l * .26, -w * 1.1], [l * .36, 0], [l * .26, w * 1.1], [-1.4, w * 1.3]], 'metal', { as: 'flat' });
}
function claws(F, g, u, v, a, l) {   // 뼈 발톱 셋
  const f = F.sub(u, v, a), w = Math.max(1.5, l * .17); for (const [b, k] of [[44, .84], [-40, .8], [0, 1.1]]) { const h = f.sub(0, 0, b), L = l * k, s = b < 0 ? -1 : 1; h.tube([[-1, 0], [L * .5, L * .13 * s], [L, -L * .2 * s]], w, .3, BONE); }
  f.ell(0, 0, w * 1.15, w * 1.15, SKIN); f.ell(0, 0, w * .5, w * .5, CURSE, { line: 0, lit: .6 });
}
// 물건의 뒤에 서는 큰 모양: 작은 칸에서도 종류가 바로 보이게 한다
export function behind(B, form) {
  const F = B.frame(24, 24, 90);
  if (form === 1) for (const [a, r, l] of [[22, 12, 11], [-22, 12, 11], [68, 11, 11], [-68, 11, 11], [112, 11, 11], [-112, 11, 11], [158, 12, 11], [-158, 12, 11]]) { const f = F.sub(0, 0, a); f.poly([[r - 3, 0], [r + l * .34, -2.9], [r + l, 0], [r + l * .34, 2.9]], ICE, { shine: .8 }); }
  if (form === 2) F.both(f => { f.poly([[-3, 1], [9, 7], [20, 11], [22.6, 18], [13, 22.6], [9, 19.4], [1, 22.6], [-1, 17], [-10, 20], [-9, 13], [-17, 13], [-12, 6], [-14, 1]], SKIN, { as: 'flat', add: (x, y) => Math.sin(x * .5 - y * .4) > .6 ? -.1 : 0 }); for (const q of [[13, 22], [1, 22], [-10, 19.4], [-16.4, 12.6]]) f.tube([[-3, 2], [20, 11], q].slice(q[0] === 13 ? 1 : 1), 1, .4, CURSE, { line: 0 }); f.tube([[-3, 1], [9, 7.4], [20, 11.4], [23, 18]], 1.6, .4, CURSE); });
}
export function vein(x, y) {   // 갈라진 금
  const n = Math.sin(x * .33 + Math.sin(y * .27) * 2.1) + Math.sin(y * .37 - Math.sin(x * .21) * 2.3) * .9, m = Math.sin(x * .13 + y * .17 + 1), d = Math.abs(n); return m < .1 ? 0 : d < .2 ? 2 : d < .5 ? 1 : 0;
}
