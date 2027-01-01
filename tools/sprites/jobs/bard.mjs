// 음유시인의 모습과 무기. (도구) => ({ specs, kinds, hold, atk }). tools/sprites/cast.mjs의 JOB_ART 참고
// 깃털 모자와 짧은 망토. 전투 악사는 붉은 군악대 차림에 전투 류트, 치유 악사는 달빛 로브에 하프를 든다
import { R, add, mul, mix, norm, ap, mm, rx, ry, rz, basis, cone, ell, box } from '../engine.mjs';
import * as H from '../human.mjs';
import * as C from '../costume.mjs';
import { glint } from '../weapons.mjs';
const PI = Math.PI, S2 = [-1, 1];
/* ----- 차림새 ----- */
// 음유시인의 차림새: 깃털 꽂은 베레모, 어깨띠, 군악대 모자와 가슴 장식, 잎사귀 관, 초승달 관, 몸 둘레의 음표
const beret = ({ hv, Hd, o }) => { const f = (o.flut || 0) * .4; ell(hv([-1.6, 7, -1.4]), [11, 4.2, 10.4], mm(Hd, mm(rz(.22), rx(-.06))), 'cloth', q => q[1] < -1.8 ? { mat: 'gold' } : { s: Math.sin(Math.atan2(q[0], q[2]) * 5) > .7 ? -.1 : .03 }); ell(hv([-1.8, 11, -1.8]), [1.3, 1, 1.3], Hd, 'gold'); ell(hv([4.6, 6.4, 7]), [1.7, 1.7, 1], Hd, 'gold'); cone(hv([5.6, 7, 6]), hv([9.6, 12.4, 1]), .8, 1.8, 'white'); cone(hv([9.6, 12.4, 1]), hv([12.4, 14.4 + f, -5.4]), 1.8, .3, 'white', () => ({ s: .06 })); };
const sash = (mat = 'cloth2') => ({ at, T, bk, hip, w }) => { for (let i = 0; i < 6; i++) { const t = i / 5; ell(at([(4 - 7.6 * t) * bk, 8.2 - 6.6 * t, (2.4 + Math.sin(t * PI) * 1.5) * bk]), [1.4, 1.4, .8], T, mat, () => ({ s: i % 2 ? .05 : -.04 })); } cone(add(w(hip), w([-3.4 * bk, 1, 1.6])), add(w(hip), w([-5.4 * bk, -4.4, 1.8])), 1.3, .9, mat, q => q[1] > .8 ? { mat: 'gold' } : null); };
const shako = (lv = 0) => ({ hv, Hd, o }) => { const f = (o.flut || 0) * .4, h = 12.6 + lv * .8; cone(hv([0, 5.4, -.8]), hv([0, h, -2]), 8.9, 7.2 + lv * .5, 'cloth', q => q[1] < .16 ? { mat: 'gold' } : q[1] > .5 && q[1] < .68 ? { mat: 'gold' } : { s: q[1] > .7 ? .04 : 0 }); ell(hv([0, 5, 6.6]), [6.8, .9, 4], mm(Hd, rx(.2)), 'dark'); ell(hv([0, 9.4, 7.2]), [2, 2.2, 1], Hd, lv ? 'gem' : 'gold', () => ({ s: .15 })); cone(hv([0, h - 2, 5.4]), hv([-.6, h + 5.4 + lv, 3.6]), 1.2, 2.2 + lv * .3, 'white'); cone(hv([-.6, h + 5.4 + lv, 3.6]), hv([-3.4 - lv, h + 7 + lv + f, -2.4]), 2.2 + lv * .3, .4, 'white', () => ({ s: .06 })); if (lv) for (const s of S2) for (let i = 0; i < lv; i++) cone(hv([s * 8.6, 7 + i, 1 - i * 2]), hv([s * (12.4 + i), 12 + i * 2, -1.4 - i * 2]), 1.3, .2, 'gold'); };
const frogging = ({ at, bk }) => { for (let i = 0; i < 3; i++) { const y = 7.2 - i * 1.9; cone(at([-2.8 * bk, y + .5, 3 * bk]), at([2.8 * bk, y + .5, 3 * bk]), .55, .55, 'gold', () => ({ s: .1 })); for (const s of S2) ell(at([s * 2.9 * bk, y + .5, 2.9 * bk]), [.85, .85, .7], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], 'gold'); } };
const laurel = (lv = 0) => ({ hv, Hd }) => { for (const s of S2) for (let i = 0; i < 5; i++) { const a = .35 + i * .5, x = Math.sin(a) * 9.6, z = Math.cos(a) * 9.8 - .8; cone(hv([s * x, 4 + i * .3, z]), hv([s * (x + 2.4 + lv * .3), 7 + i * .45 + lv * .7, z - 1.8]), 1.35, .25, 'leaf', () => ({ s: i % 2 ? .08 : -.05 })); } ell(hv([0, 4.6, 9]), [1.5, 1.7, 1], Hd, 'gem', () => ({ s: .2 })); if (lv) for (const s of S2) cone(hv([s * 8.6, -1, 4]), hv([s * 9.2, -6, 3.6]), .8, 1.2, 'gem'); };
const moonCrown = (r = 11) => ({ hv }) => { const p = a => hv([Math.sin(a) * r, 5 + Math.cos(a) * r, -7.6]); for (let i = 0; i < 16; i++) { const t = i / 16, u = (i + 1) / 16, a = -2.1 + t * 4.2, b = -2.1 + u * 4.2, k = v => .4 + 1.9 * Math.sin(v * PI); cone(p(a), p(b), k(t), k(u), 'gold', () => ({ s: .18 })); } };
const notes = (mats, r = 15, y = 8) => ({ hip, w, o }) => mats.forEach((m, i) => { const a = (o.ph || 0) * (o.ph > 2.2 ? 1 : .5) + i / mats.length * PI * 2 + .5, c = add(w(hip), [Math.sin(a) * r, y + Math.sin(a * 2 + i) * 2, Math.cos(a) * r * .8]), I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; ell(c, [1.9, 1.5, 1.5], I, m, () => ({ s: .2 })); cone(add(c, [1.5, .4, 0]), add(c, [1.5, 6.4, 0]), .55, .5, m, () => ({ s: .2 })); cone(add(c, [1.5, 6.4, 0]), add(c, [4.4, 4.4, 0]), .9, .4, m, () => ({ s: .2 })); });
/* ----- 악기 ----- */
// 류트: 오른손 아래의 배 모양 울림통에서 왼손으로 목이 뻗는다. war: 도끼날 같은 뿔이 달린 전투 류트
const lute = (war) => (X, n, dz) => {
  const { hl, T, dir, o } = X, u = dir, f = norm(add(ap(T, [0, .12, 1]), mul(u, -.1))), B = basis(u, f), g = o.cast || 0, K = war ? 1.22 : 1.14, c = add(add(hl, mul(u, -14.2)), mul(f, -.8)), P = (x, y, z) => add(c, ap(B, [x, y, z]));   // y: 목 쪽, z: 앞판 쪽
  const hole = (q, y0, r) => Math.hypot(q[0], q[1] - y0) < r, face = (y0) => q => q[2] > .5 ? hole(q, y0, 1.5) ? { mat: n > 4 ? 'glow' : 'dark', s: n > 4 ? .2 : -.3 } : hole(q, y0, 2.15) || (n > 1 && Math.hypot(q[0] / (5.1 * K), q[1] / (5.6 * K)) > .84) ? { mat: 'gold' } : { s: .32 + Math.sin(q[0] * 3) * .03 } : { s: n === 0 && Math.sin(q[1] * 2.4) > .6 ? -.25 : -.1 };
  ell(P(0, -.6, 0), [5.1 * K, 5.6 * K, 2.3], B, n > 3 && war ? 'steel' : 'wood', face(1)); ell(P(0, 3.4 * K, 0), [3.4 * K, 4, 1.9], B, n > 3 && war ? 'steel' : 'wood', () => ({ s: .08 }));
  cone(P(0, 4, .6), P(0, 16.4, .4), 1.25, 1.05, n > 2 ? 'steel' : 'leather', q => Math.sin(q[1] * 32) > .86 ? { mat: 'gold' } : { s: -.06 });
  cone(P(0, 16, .4), P(0, 19.6, -2), 1.35, 1.1, n > 2 ? 'gold' : 'wood'); for (const s of [-1, 1]) for (const y of [16.6, 18.6]) ell(P(s * 2, y, -.4 - (y - 16) * .4), [.95, .75, .75], B, n > 1 ? 'gold' : 'leather');
  box(P(0, -3.4, 2.4), [2.2, .5, .5], B, .3, n > 1 ? 'gold' : 'leather'); cone(P(0, -3.4, 2.8), P(0, 5, 2.2), .3, .3, n > 4 ? 'glow' : 'white'); cone(P(.5, 6, 1.7), P(.5, 15.6, 1.4), .2, .2, n > 4 ? 'glow' : 'bone');
  if (war) for (const s of [-1, 1]) { const k = 1 + n * .07; cone(P(s * 3.6, 2.4, 0), P(s * (6 + k), 5.6 * k, 0), 1.9, 1.3, n ? 'blade' : 'wood'); cone(P(s * (6 + k), 5.6 * k, 0), P(s * (5.2 + k), 9.6 * k, 0), 1.4, .2, n ? 'blade' : 'wood'); cone(P(s * 4, -3, 0), P(s * (6.6 + k), -5.4 * k, 0), 1.6, .2, n ? 'blade' : 'wood'); }
  if (n >= 2) ell(P(0, -5.6 * K, .8), [1.3, 1.3, 1.2], B, 'ruby');
  if (n >= 3 && !war) for (const s of [-1, 1]) cone(P(s * 4, 2.4, 0), P(s * (6.4 + n * .2), 5.4 + n * .3, 0), 1.2, .2, 'gold');
  if (n >= 4) for (const s of [-1, 1]) cone(P(s * 1, 17.4, -.6), P(s * 4.6, 20.4, -1.4), 1, .2, 'gold');
  if (n >= 6) for (const s of [-1, 1]) { cone(P(s * 3, -4.4, 0), P(s * 7.6, -7.6, 0), 1.3, .2, 'gold'); cone(P(s * 1.2, 18.8, -1.2), P(s * 2.4, 23.6, -2), 1, .2, n > 6 ? 'glow' : 'gold'); }
  const top = P(0, 0, 3.4); X.tip = top; if (g) X.sparks.push([top, dz.spark, 10 + g * 8, 7 + g * 3, g * 3]); else glint(X, P(0, 10, 1), n, dz, 8);
};
// 하프: 왼팔에 안고 오른손으로 뜯는다. 앞 기둥, 물결치는 어깨, 비스듬한 울림통
const harp = (X, n, dz) => {
  const { hl, T, o } = X, g = o.cast || 0, B = mm(T, ry(o.back ? .95 : -.62)), c = add(hl, ap(T, [.6, 1, 1.8])), P = (x, y, z = 0) => add(c, ap(B, [x, y, z])), H = n > 3 ? 1.1 : 1, m = n > 1 ? 'gold' : 'wood', body = n > 2 ? 'steel' : 'wood';
  cone(P(-4.6, -7 * H), P(5, 5.6 * H), 1.9, 1.25, body, q => q[1] > .1 && q[1] < .16 || q[1] > .86 ? { mat: 'gold' } : null);   // 울림통
  const N = 7, nk = (t) => P(5 - 10.4 * t, 5.6 * H + Math.sin(t * PI * 1.25) * 3.4 + t * 3.2); for (let i = 0; i < N; i++) cone(nk(i / N), nk((i + 1) / N), 1.3, 1.3, m, () => ({ s: i % 2 ? .05 : -.04 }));
  cone(nk(1), P(-6.2, 0), 1.25, 1.2, m); cone(P(-6.2, 0), P(-4.6, -7 * H), 1.2, 1.5, m); ell(P(-4.6, -7.6 * H), [2.3, 1.3, 2], B, m);
  for (let i = 1; i < 6; i++) { const t = i / 6; cone(mix(P(-4.6, -7 * H), P(5, 5.6 * H), t), nk(1 - t * .92), .3, .3, n > 4 ? 'glow' : 'white', () => ({ s: .1 })); }
  const top = nk(1); ell(top, [1.9, 1.9, 1.9], B, n > 1 ? 'ruby' : m); if (n >= 3) { cone(top, add(top, ap(B, [-2.6, 3.6, 0])), 1.4, .2, 'gold'); }
  if (n >= 4) for (const [k, l] of [[0, 1], [1.8, .8], [3.6, .6]]) cone(P(-5.8 + k * .1, 5 - k), P(-9.6 * l - 2, 8.4 - k * 1.5), 1.4, .25, n > 5 ? 'white' : 'blade');   // 기둥의 날개
  if (n >= 5) ell(P(-6.4, 0), [1.6, 1.8, 1.6], B, 'glow'); if (n >= 6) for (const x of [2, -1.6]) cone(nk((5 - x) / 10.4), add(nk((5 - x) / 10.4), ap(B, [0, 4.4, 0])), 1.1, .2, 'gold'); if (n >= 7) cone(P(5, 5.6 * H), P(9.4, 9.6), 1.4, .2, 'glow');
  X.tip = P(0, 2); if (g) X.sparks.push([X.tip, dz.spark, 10 + g * 8, 7 + g * 3, g * 3]); else glint(X, top, n, dz, 7);
};

export default ({ hero, all, AMBER, BLUE, GREEN }) => ({
  kinds: { '류트': lute(0), '전투 류트': lute(1), '하프': harp },
  hold: {   // play: 서거나 걸을 때도 줄을 튕긴다(human.mjs)
    lute: { hr: [-3.8, 1, 6.4], hl: [10, 4, 4.8], blade: [.9, .3, -.12], bk: { hl: [10.4, 4.6, 2.6], hr: [-4.4, 1.4, 5] }, fixL: 1, play: 1 },
    harp: { hr: [-2.6, 4.6, 6.4], hl: [7.4, 2.2, 5], blade: [0, 1, 0], bk: { hl: [9, 3, 3] }, fixL: 1, play: 1 },
  },
  atk: {
    // 악기 연주: 손을 들었다가 줄을 크게 훑어 내린다. 류트는 목을 치켜들고, 하프는 품에 세운다
    strum: { f: [{ hr: [-4.6, 5, 6], hl: [9.6, 4.6, 5], blade: [.88, .36, -.1] }, { hr: [-6, 8.6, 5.4], hl: [9.4, 6, 5.2], blade: [.84, .46, -.1], cast: .6 }, { hr: [-2.4, -.6, 7.8], hl: [9.8, 5.4, 5.6], blade: [.86, .42, 0], cast: 2 }, { hr: [-1.8, -1.2, 7.4], hl: [9.8, 4.8, 5.4], blade: [.88, .36, 0], cast: 1.4 }, { hr: [-3.4, .4, 6.6], hl: [10, 4.2, 5], blade: [.9, .32, -.1], cast: .4 }],
      b: [{}, {}, { hy: .1 }, { hy: .1 }, { hy: .1 }] },
    pluck: { f: [{ hr: [-3.4, 7, 6], hl: [7.2, 2.6, 5.2] }, { hr: [-5, 10, 5], hl: [7, 3.2, 5.4], cast: .6 }, { hr: [-1.4, 6.4, 8], hl: [7, 3.8, 6], cast: 2 }, { hr: [-3.6, 3.2, 8], hl: [7, 3.4, 5.8], cast: 1.4 }, { hr: [-3, 4.4, 6.8], hl: [7.2, 2.6, 5.2], cast: .4 }].map(p => ({ ...p, blade: [0, 1, 0] })),
      b: [{ hl: [8.6, 3.6, 3.4] }, { hl: [8.4, 4.2, 3.6] }, { hl: [8.4, 4.8, 4], hy: .1 }, { hl: [8.4, 4.4, 4], hy: .1 }, { hl: [8.8, 3.6, 3.4], hy: .1 }] },
  },
  specs: () => {
    const minst = { body: 'leather', skirt: { h: 6, r: 5.8 }, legMat: 'dark', chest: 'cloth', sleeve: 'white', scarf: 'cloth2', cape: 'cloth2', capeLen: 9.5, capeTrim: 'cloth2', hair: H.bob, chestDec: q => q[2] > 1 && Math.abs(q[0]) < .9 ? { mat: 'white' } : null };   // 음유시인의 평상복
    return {
      'bard': hero('bard', '류트', { ...minst, head: beret, gear: sash('cloth2') }, ['lute', 'strum', 0], { cloth: R('#2f8a8a'), cloth2: R('#e0a040'), hair: R('#b8683c'), white: R('#f4ead4') }, GREEN, { soft: 1 }),
      'bard-t1': hero('bard:t1', '류트', { ...minst, capeLen: 13, capeTrim: 'gold', head: C.plumeHat, gear: all(sash('cloth'), C.chestGem) }, ['lute', 'strum', 0], { cloth: R('#6a4ab0'), cloth2: R('#2f8a8a'), hair: R('#b8683c'), white: R('#f4ead4'), gem: R('#ffd060') }, GREEN, { soft: 1 }),
      'bard-0': hero('bard:0', '전투 류트', { ...minst, body: 'plate', chest: 'cloth', boot: 'dark', legMat: 'white', skirt: { h: 6, r: 5.8 }, capeLen: 13, cape: 'cloth2', capeTrim: 'gold', pauldron: .95, pauldronMat: 'gold', hair: H.spiky, head: shako(0), gear: all(frogging, sash('white')) }, ['lute', 'strum', 0], { cloth: R('#b83248'), cloth2: R('#34406e'), hair: R('#c8783c'), steel: R('#a8b0c4') }, AMBER, { soft: 1 }),
      'bard-1': hero('bard:1', '하프', { body: 'robe', front: 'cloth2', scarf: 'cloth2', cape: 'cloth2', capeLen: 12, hair: H.long, head: laurel(), gear: sash('cloth2') }, ['harp', 'pluck', 0], { cloth: R('#e4f0ee'), cloth2: R('#58a8b8'), hair: R('#9ac8d8'), leaf: R('#6ac08a'), gem: R('#8af0e0') }, BLUE, { soft: 1 }),
      'bard-0-1': hero('bard:0:1', '전투 류트', { ...minst, body: 'plate', chest: 'cloth', boot: 'dark', legMat: 'white', skirt: { h: 7, r: 6.4 }, cape: 'cloth2', capeLen: 17, capeTrim: 'gold', pauldron: 1.2, pauldronMat: 'gold', hair: H.spiky, head: shako(1), gear: all(frogging, C.shoulderSpikes('gold', .8, 1), C.tabard('cloth2'), C.chestGem, C.tails('white', 1)) }, ['lute', 'strum', 0], { cloth: R('#d02a3e'), cloth2: R('#26305e'), hair: R('#e08a3a'), gem: R('#ffb03a'), steel: R('#c0c8d8') }, AMBER, { soft: 1 }),
      'bard-1-1': hero('bard:1:1', '하프', { body: 'robe', skirt: { r: 7.6 }, front: 'cloth2', scarf: 'white', cape: 'cloth2', capeLen: 16, hair: H.long, head: all(laurel(1), moonCrown(11)), gear: all(C.chestGem, C.mantle('white', .9), C.tails('gem', 1.05)) }, ['harp', 'pluck', 0], { cloth: R('#dfe6fa'), cloth2: R('#4a68b8'), hair: R('#c4d8f4'), leaf: R('#c8d4ea'), gem: R('#8ad8ff') }, BLUE, { soft: 1 }),
      'bard-0-2': hero('bard:0:2', '전투 류트', { ...minst, body: 'plate', chest: 'cloth', boot: 'gold', legMat: 'white', skirt: { h: 7.4, r: 6.6 }, cape: 'cloth', capeLen: 19, capeTrim: 'gem', pauldron: 1.42, pauldronMat: 'gold', hair: H.spiky, head: all(shako(2), C.sunCrown(11, 12, 5)), gear: all(frogging, C.shoulderSpikes('gem', 1.15, 2), C.tabard('cloth', 'gem'), C.chestGem, C.tails('gem', 1.25), notes(['gem', 'gold', 'gem'], 16, 7)) }, ['lute', 'strum', 0], { cloth: R('#7a1430'), cloth2: R('#e8e0d0'), hair: R('#ffb050'), gem: R('#ff6a3a'), steel: R('#e8dcc0') }, AMBER, { soft: 1 }),
      'bard-0-3': hero('bard:0:3', '전투 류트', { ...minst, body: 'plate', chest: 'cloth', boot: 'gold', legMat: 'white', skirt: { h: 7.8, r: 6.9 }, cape: 'cloth2', capeLen: 20, capeTrim: 'gold', pauldron: 1.5, pauldronMat: 'gold', hair: H.spiky, head: shako(2), gear: all(C.pipes(9, 1.55), frogging, C.shoulderSpikes('gold', 1.3, 3), C.mantle('white', 1), C.tabard('cloth2', 'gem'), C.chestGem, C.tails('white', 1.4), notes(['gold', 'gem', 'gold', 'gem'], 17, 7)) }, ['lute', 'strum', 0], { cloth: R('#2a3f9a'), cloth2: R('#c02440'), hair: R('#ffc060'), gem: R('#ff5a5a'), steel: R('#f0e8d4'), dark: R('#3a2430') }, AMBER, { soft: 1 }),
      'bard-1-2': hero('bard:1:2', '하프', { body: 'robe', skirt: { r: 8.2 }, front: 'gem', scarf: 'gold', cape: 'cloth', capeLen: 18.4, capeTrim: 'gem', hair: H.long, head: all(laurel(2), moonCrown(13), C.sunCrown(9, 0, 0)), gear: all(C.wings('gem', 1.15, 4), C.chestGem, C.mantle('white', 1), C.tabard('cloth2', 'gem'), notes(['gem', 'white', 'gem'], 16, 7)) }, ['harp', 'pluck', 0], { cloth: R('#2c3478'), cloth2: R('#7a6ad8'), hair: R('#f0ecff'), leaf: R('#ffe08a'), gem: R('#a8e0ff') }, BLUE, { soft: 1 }),
      'bard-1-3': hero('bard:1:3', '하프', { body: 'robe', skirt: { r: 8.5 }, front: 'gem', scarf: 'gem', cape: 'cloth2', capeLen: 19, capeTrim: 'glow', hair: H.long, head: all(laurel(2), moonCrown(14), C.circlet(4)), gear: all(C.aurora(['gem', 'zap', 'glow'], 1.1), C.chestGem, C.mantle('white', 1.1), C.tabard('cloth2', 'gem'), C.tails('glow', 1.3), notes(['gem', 'zap', 'glow'], 17, 7)) }, ['harp', 'pluck', 0], { cloth: R('#10203c'), cloth2: R('#1c5a78'), hair: R('#d8fff4'), leaf: R('#c8f8ff'), gem: R('#5affb0'), zap: R('#5ac8ff'), glow: R('#c07aff') }, GREEN, { soft: 1 }),
    };
  },
});
