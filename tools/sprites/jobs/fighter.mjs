// 격투가의 모습과 무기. (도구) => ({ specs, kinds, hold, atk }). tools/sprites/cast.mjs의 JOB_ART 참고
import { R, add, mul, mix, norm, ap, mm, rx, ry, rz, cone, ell, box } from '../engine.mjs';
import * as H from '../human.mjs';
import * as C from '../costume.mjs';
import { face, glint } from '../weapons.mjs';
const PI = Math.PI, S2 = [-1, 1];

/* ----- 머리와 옷 ----- */
// 높이 묶은 머리. L: 묶은 머리의 길이
const topknot = (L = 1) => (X) => { const { hv, o } = X, f = o.flut ?? 0; H.fringe(X); H.sides(X, -2.5); H.nape(X, -4.5);
  ell(hv([-2.4, 8.4, -5]), [2.6, 1.8, 2.6], X.Hd, 'cloth'); X.spike([-2.6, 8.8, -5.6], [-7, 12.4, -7.6], [-12.4 * L, 9.6 - f * .5, -10], 2.9, .05); X.spike([-2.6, 8.4, -6], [-8.4, 9.6, -8], [-13 * L, 2.4 - L * 2 + f, -10.6], 2.8, -.04); X.spike([-2.2, 9, -5.4], [-3.4, 13, -7.6], [-7.6 * L, 14.6, -10], 2.2, .02); };
// 이마의 가는 띠
const band = (mat = 'cloth') => ({ hv, Hd, o }) => { const f = o.flut ?? 0; ell(hv([0, 3.9, -.5]), [9.9, 1.15, 10.6], Hd, mat); for (const s of S2) cone(hv([s * .8, 3.6, -10.6]), hv([s * 3 - 1, -4 + f + s, -14]), .9, 1.2, mat, () => ({ s: s * .06 })); };
// 허리에 묶어 늘어뜨린 띠
const sash = (mat = 'cloth', L = 1) => ({ hip, w, sw, o }) => { const c = w([2.6, 1.4, 3.2]); ell(add(w(hip), c), [1.5, 1.4, 1.2], X0, mat); for (const [x, l, s] of [[1.8, 7, .05], [3.9, 6, -.08]]) cone(add(w(hip), w([x, .8, 3.3])), add(w(hip), w([x + 1 - sw, -l * L + (o.flut || 0) * .5, 4.2])), .9, 1.35, mat, () => ({ s })); };
const X0 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
// 깃이 겹친 앞섶
const lapel = (mat) => q => q[2] > .6 && Math.abs(q[0] * .8 + q[1] - .5) < .75 && q[1] > -3 || q[2] > .6 && q[1] > .4 && Math.abs(q[0] * .8 - q[1] + 1.4) < .7 ? { mat } : null;
const skin = { body: 'leather', chest: 'cloth2', sleeve: 'skin', fore: 'white', hand: 'skin', legMat: 'cloth2', boot: 'leather', belt: 'cloth', scarf: null, bootTrim: false };
const full = { ...skin, sleeve: 'cloth2', boot: 'dark' };

/* ----- 무기 ----- */
// 권갑. big: 쇄권(크고 뾰족하다). 두 손에 하나씩
const knuckles = (big) => (X, n, dz) => {
  const { hrT, hl, dir, T, o } = X, d2 = ap(T, norm(o.blade2 || [.25, .35, .9])), r = (big ? 3 : 2.5) + (n > 3 ? .25 : 0);
  for (const [h, d, k] of [[hrT, dir, 1], [hl, d2, -1]]) {
    const B = face(d), F = v => add(h, ap(B, v)), m = n === 0 ? 'wood' : big ? 'dark' : 'steel';
    cone(F([0, -3.6, 0]), F([0, -.8, 0]), r * .8, r * .95, m, q => q[1] < .2 || (n > 1 && q[1] > .72) ? { mat: 'gold' } : null);
    box(F([0, .9, 0]), [r * .82, r * .5, r * .66], B, 1.1, n === 0 ? 'leather' : 'steel', q => n >= 6 && Math.abs(q[0]) < .7 ? { mat: 'glow', s: .15 } : Math.abs(Math.abs(q[0]) - .75) < .28 && q[1] > -.4 ? { s: -.5 } : q[1] > 1.5 ? { mat: n ? 'blade' : 'wood', s: -.14 } : q[1] < -.75 && n ? { mat: 'gold' } : { s: -.2 });
    for (const x of [-1.5, 0, 1.5]) ell(F([x * r * .38, r * .5 + 1, r * .5]), [.8, .85, .9], B, n > 1 ? 'gold' : m);
    if (n >= 2) ell(F([0, .4, r * .85]), [1.2, 1.2, .8], B, n > 4 ? 'glow' : 'ruby');
    if (big && n) for (const x of [-1, 0, 1]) cone(F([x * r * .5, r * .8, .2]), F([x * r * .62, r * .8 + 2 + n * .22, .2]), 1, .15, n > 5 ? 'glow' : 'blade');
    if (n >= 3) for (const s of S2) cone(F([s * r * .8, -2, 0]), F([s * (r + (big ? 2.6 : 1.7) + (n > 5 ? .8 : 0)), n > 5 ? 1.4 : -.4, -.5]), 1.1, .2, n > 5 ? 'gold' : 'blade');
    if (n >= 6) cone(F([0, -3, -r * .7]), F([0, -6.4, -r * 1.3]), 1.2, .2, 'gold');
    if (n >= 7) for (const s of S2) cone(F([s * r * .7, -3, 0]), F([s * (r + 1.8), -5.6, 0]), 1, .2, 'glow');
    glint(X, F([0, 2, 0]), n, dz, 4.5); if (k > 0) X.tip = F([0, r + 2, 0]);
  }
};
// 기공환: 손목의 고리와 손에 모인 기운
const ringlets = (X, n, dz) => {
  const { hrT, hl, o, sparks } = X, g = o.cast || 0, B = face([0, 1, 0]), a0 = (o.ph || 0) * .7, r = (n > 3 ? 4.7 : 4) + g * .5;
  for (const h of [hrT, hl]) {
    const c = add(h, [0, -.4, 0]), F = v => add(c, ap(mm(B, rx(.5)), v)), N = 14;
    for (let i = 0; i < N; i++) { const a = i / N * PI * 2, b = (i + 1) / N * PI * 2; if (n === 0 && i % 5 === 4) continue; cone(F([Math.sin(a) * r, 0, Math.cos(a) * r]), F([Math.sin(b) * r, 0, Math.cos(b) * r]), .8, .8, n === 0 ? 'wood' : i % 7 === 0 && n > 1 ? 'ruby' : n > 1 ? 'gold' : 'steel'); }
    const k = n < 1 ? 0 : n < 3 ? 2 : n < 6 ? 3 : 4; for (let i = 0; i < k; i++) { const a = a0 + i / k * PI * 2, p = F([Math.sin(a) * r, .4, Math.cos(a) * r]); n > 3 ? cone(p, F([Math.sin(a) * (r + 2.6), 1.4, Math.cos(a) * (r + 2.6)]), 1.25, .2, 'blade') : ell(p, [1.2, 1.2, 1.2], X0, 'glow'); }
    if (n >= 6) for (let i = 0; i < N; i++) { const a = i / N * PI * 2, b = (i + 1) / N * PI * 2, q = v => add(c, ap(mm(rz(.6), rx(1.2)), v)); cone(q([Math.sin(a) * (r + 1), 0, Math.cos(a) * (r + 1)]), q([Math.sin(b) * (r + 1), 0, Math.cos(b) * (r + 1)]), .5, .5, 'glow'); }
    ell(add(h, [0, 2.6 + g, 0]), [1.3 + n * .08 + g * .7, 1.3 + n * .08 + g * .7, 1.3 + g * .7], X0, 'glow', () => ({ s: .2 }));
    if (g) sparks.push([add(h, [0, 2, 0]), dz.spark, 8 + g * 7, 5 + g * 2, g * 2]); else glint(X, h, n, dz, 6);
  }
  X.tip = hrT;
};

export default ({ hero, all, AMBER, RED, GREEN, BLUE }) => ({
  kinds: { '권갑': knuckles(0), '쇄권': knuckles(1), '기공환': ringlets },
  hold: {
    fists: { hr: [-7.2, 3.6, 5], hl: [5.4, 5.6, 6], blade: [.2, .75, .7], blade2: [.1, .8, .7], bk: { hr: [-6.6, 4.6, 4], hl: [6.4, 5.2, 5], blade: [-.2, .8, .5], blade2: [.2, .8, .5] }, fixL: 1 },
    palms: { hr: [-7, 2.8, 4.6], hl: [6, 4.4, 5.4], blade: [0, .4, .9], bk: { hr: [-7.6, 2.8, 4], hl: [7.2, 4.4, 4] }, fixL: 1 },
  },
  atk: {
    // 왼손 잽 자세로 당겼다가 오른 주먹을 내지른다
    punch: { f: [{ hr: [-7.4, 4.4, -1], hl: [3, 5.4, 8], blade: [0, .3, 1], blade2: [0, 0, 1] }, { hr: [-7.8, 4.4, -2.6], hl: [2.4, 5.6, 8.6], blade: [0, .2, 1], blade2: [0, 0, 1] }, { twist: .85, lean: .16, hy: -.5, hr: [-4.4, 7, 9.3], hl: [6.6, 4, -1], blade: [.1, 0, 1], blade2: [0, .5, .8] }, { twist: .95, lean: .18, hy: -.55, hr: [-4.4, 6.8, 9.3], hl: [6.8, 3.6, -1.6], blade: [.1, 0, 1], blade2: [0, .5, .8] }, { hr: [-4.4, 4.6, 6.4], hl: [5.4, 4.8, 4], blade: [0, .5, .9], blade2: [0, .7, .7] }],
      b: [{}, {}, { twist: .5, hr: [-6.4, 6.6, 8.8], hy: .1 }, { twist: .55, hr: [-6.4, 6.4, 8.8], hy: .1 }, { hy: .1 }] },
    // 두 손을 모았다가 앞으로 민다
    push: { f: [{ hr: [-6, 1.6, 2], hl: [1, 2.6, 5], blade: [0, .4, .9], cast: .6 }, { hr: [-6.4, 2, 0], hl: [-1.4, 3.6, 4.4], blade: [0, .4, .9], cast: 1.2 }, { hr: [-3.4, 5.4, 8.6], hl: [3.4, 5.6, 8.8], blade: [0, .5, .9], cast: 2 }, { hr: [-3.4, 5.4, 8.8], hl: [3.4, 5.6, 9], blade: [0, .5, .9], cast: 1.4 }, { hr: [-5.4, 4, 6], hl: [5, 4.6, 6.4], blade: [0, .4, .9], cast: .5 }],
      b: [{}, {}, { hr: [-6.4, 5.6, 7.4], hl: [6.4, 5.6, 7.4], hy: .1 }, { hr: [-6.4, 5.6, 7.4], hl: [6.4, 5.6, 7.4], hy: .1 }, { hy: .1 }] },
  },
  specs: () => {
    const P = ['fists', 'punch', 0], Q = ['palms', 'push', 0], SP = { spark: ['#ffffff', '#b0fff0', '#4ad8c0'] };
    return {
      'fighter': hero('fighter', '권갑', { ...skin, chestDec: lapel('cloth'), skirt: { h: 5, r: 5.2, mat: 'cloth' }, hair: topknot(.85), head: band(), gear: sash() }, P, { cloth: R('#e0702c'), cloth2: R('#efe2c8'), hair: R('#3c3a58') }, AMBER),
      'fighter-t1': hero('fighter:t1', '권갑', { ...skin, chest: 'cloth', chestDec: lapel('gold'), sleeve: 'cloth', fore: 'white', skirt: { h: 6, r: 5.7, mat: 'cloth' }, belt: 'cloth2', hair: topknot(1), head: band('cloth2'), gear: all(sash('cloth2'), C.tails('cloth2', .8)) }, P, { cloth: R('#3a5c9c'), cloth2: R('#f09a34'), hair: R('#3c3a58') }, AMBER),
      // 권사: 붉은 옷, 드러난 팔, 사슬 어깨
      'fighter-0': hero('fighter:0', '쇄권', { ...skin, bulk: 1.08, armR: 1.12, chest: 'skin', chestDec: q => Math.abs(q[0]) > 2.6 || q[2] < 0 ? { mat: 'cloth' } : Math.abs(q[0]) < .4 ? { s: -.14 } : null, legMat: 'dark', fore: 'cloth2', skirt: { h: 6, r: 5.8, mat: 'cloth' }, pauldron: .8, pauldronMat: 'dark', hair: H.spiky, head: band('cloth2'), gear: sash('cloth2', 1.1) }, P, { cloth: R('#b83028'), cloth2: R('#f0b040'), hair: R('#54343c') }, RED, { trail: null }),
      'fighter-0-1': hero('fighter:0:1', '쇄권', { ...skin, bulk: 1.12, armR: 1.18, chest: 'skin', chestDec: q => Math.abs(q[0]) > 2.8 || q[2] < 0 ? { mat: 'cloth' } : Math.abs(q[0]) < .4 ? { s: -.14 } : null, legMat: 'dark', boot: 'steel', fore: 'gold', skirt: { h: 7, r: 6.3, mat: 'cloth' }, pauldron: 1.22, pauldronMat: 'gold', cape: 'cloth', capeLen: 11, capeTrim: 'gem', hair: H.spiky, head: all(band('gem'), H.horns('gold', .98)), gear: all(sash('gem', 1.2), C.mantle('fur', .95), C.shoulderSpikes('gold', .9, 1), C.tabard('cloth')) }, P, { cloth: R('#8e1c34'), gem: R('#ff8a2a'), fur: R('#e0d0b8'), steel: R('#a08a90'), hair: R('#c8402c') }, RED),
      'fighter-0-2': hero('fighter:0:2', '쇄권', { ...skin, bulk: 1.15, armR: 1.22, chest: 'cloth2', chestDec: lapel('gold'), legMat: 'dark', boot: 'gold', fore: 'gold', skirt: { h: 7.6, r: 6.6, mat: 'cloth2' }, pauldron: 1.3, pauldronMat: 'gold', cape: 'cloth', capeLen: 18, capeTrim: 'gem', hair: H.spiky, head: all(C.spikedCrown('gold', 9, 5), C.sunCrown(11.5, 14, 5)), gear: all(sash('gem', 1.3), C.mantle('fur', 1.08), C.shoulderSpikes('gem', 1.2, 2), C.chestGem, C.tabard('cloth', 'gem'), C.orbit(['gem', 'gem'], 15, 5, 1)) }, P, { cloth: R('#c02a20'), cloth2: R('#2a2434'), gem: R('#ffb02a'), fur: R('#fff0d0'), hair: R('#e8a040') }, AMBER),
      'fighter-0-3': hero('fighter:0:3', '쇄권', { ...skin, bulk: 1.18, armR: 1.28, chest: 'skin', chestDec: q => Math.abs(q[0]) > 3 || q[2] < 0 ? { mat: 'cloth2' } : Math.abs(q[0]) < .5 || Math.abs(q[1] - q[0] * .6) < .35 ? { mat: 'gem' } : null, legMat: 'dark', boot: 'gold', fore: 'dark', skirt: { h: 8, r: 6.9, mat: 'cloth' }, pauldron: 1.45, pauldronMat: 'dark', cape: 'cloth', capeLen: 19, capeTrim: 'ember', hair: H.spiky, head: all(C.flameMane(['gem', 'ember']), C.circlet(3)), gear: all(sash('ember', 1.4), C.shoulderSpikes('ember', 1.5, 3), C.mantle('dark', 1.05), C.tabard('cloth2', 'gold'), C.legSpikes, C.shards(['dark', 'ember'], 17, 8)) }, P, { cloth: R('#5a1a30'), cloth2: R('#e8d0a0'), gem: R('#ffd84a'), ember: R('#ff6a24'), dark: R('#3a3040'), hair: R('#ffb040') }, AMBER),
      'fighter-0-4': hero('fighter:0:4', '쇄권', { ...skin, bulk: 1.2, armR: 1.3, chest: 'skin', chestDec: q => Math.abs(q[0]) > 3 || q[2] < 0 ? { mat: 'cloth' } : Math.abs(Math.sin(q[1] * 1.3 + q[0])) < .2 ? { mat: 'scale' } : null, legMat: 'cloth2', boot: 'gold', fore: 'scale', skirt: { h: 8, r: 6.9, mat: 'cloth' }, pauldron: 1.3, pauldronMat: 'gold', cape: 'cloth2', capeLen: 19, capeTrim: 'gold', hair: H.spiky, head: all(C.circlet(4), C.sunCrown(13, 12, 4)), gear: all(C.coilDragon('scale', 'gold'), sash('ember', 1.4), C.shoulderSpikes('gold', 1.3, 3), C.tabard('cloth', 'gold'), C.legSpikes) }, P, { cloth: R('#f4f0e0'), cloth2: R('#1c4a52'), gem: R('#ffe05a'), ember: R('#ff7a3a'), scale: R('#2aa890'), gold: R('#ffc84a'), dark: R('#24303c'), hair: R('#f4f4ff') }, GREEN),
      'fighter-0-5': hero('fighter:0:5', '쇄권', { ...skin, bulk: 1.24, armR: 1.32, chest: 'skin', chestDec: q => Math.abs(q[0]) > 3 || q[2] < 0 ? { mat: 'cloth' } : Math.abs(Math.sin(q[1] * 1.2 + Math.abs(q[0]) * .5)) < .2 ? { mat: 'dark' } : null, legMat: 'cloth', boot: 'fur', fore: 'fur', skirt: { h: 8, r: 7, mat: 'cloth2' }, pauldron: 1.35, pauldronMat: 'fur', cape: 'cloth2', capeLen: 19, capeTrim: 'gold', hair: H.spiky, head: C.tigerHood('fur', 'dark'), gear: all(C.fistSpirits('aura', 1), sash('ember', 1.4), C.mantle('fur', 1.15), C.bushTail('fur'), C.shoulderSpikes('gold', 1.2, 2), C.tabard('cloth', 'gold'), C.legSpikes) }, P, { cloth: R('#2c2028'), cloth2: R('#b8401c'), gem: R('#ffe04a'), ember: R('#ff6a2a'), aura: R('#ff9a4a'), fur: R('#f09a34'), nose: R('#e87a8a'), gold: R('#ffcc5a'), dark: R('#2c1c20'), hair: R('#fff4e0') }, GREEN),
      // 기공사: 소매 긴 옥빛 도포, 긴 머리
      'fighter-1': hero('fighter:1', '기공환', { ...full, body: 'robe', front: 'cloth2', sleeve: 'cloth', belt: 'gold', hair: topknot(1.2), head: band('cloth2'), gear: C.tails('cloth2', .9), ...SP }, Q, { cloth: R('#2f8c86'), cloth2: R('#eef4e8'), hair: R('#dfe8ee'), glow: R('#6af0d8') }, GREEN, { soft: 1 }),
      'fighter-1-1': hero('fighter:1:1', '기공환', { ...full, body: 'robe', skirt: { r: 7.5 }, front: 'cloth2', belt: 'gold', cape: 'cloth2', capeLen: 14, hair: H.long, head: C.circlet(2), gear: all(C.mantle('white', 1), C.tails('gem', 1.2), C.chestGem, C.orbit(['gem', 'gem'], 14, 6)), spark: ['#ffffff', '#c0ecff', '#5ab8ff'] }, Q, { cloth: R('#3f78c8'), cloth2: R('#e4f0ff'), hair: R('#e8f0f8'), gem: R('#7ae0ff'), glow: R('#7ad8ff') }, BLUE, { soft: 1 }),
      'fighter-1-2': hero('fighter:1:2', '기공환', { ...full, body: 'robe', skirt: { r: 8.1 }, front: 'gem', belt: 'gold', cape: 'cloth', capeLen: 18, capeTrim: 'gold', hair: H.long, head: all(C.circlet(3), H.halo, C.sunCrown(12, 16, 5)), gear: all(C.wings('gem', 1.1, 4), C.mantle('white', 1.08), C.tails('gem', 1.5), C.chestGem, C.tabard('cloth2'), C.orbit(['gem', 'zap', 'gem'], 16, 6, 1)), spark: ['#ffffff', '#fff0b0', '#8ae8ff'] }, Q, { cloth: R('#f2f6ff'), cloth2: R('#4a5cc0'), hair: R('#c8dcf8'), gem: R('#8af0ff'), zap: R('#ffe07a'), glow: R('#a0f4ff') }, BLUE, { soft: 1 }),
      'fighter-1-3': hero('fighter:1:3', '기공환', { ...full, body: 'robe', skirt: { r: 8.5 }, front: 'ink', belt: 'gold', scarf: 'ink', cape: 'ink', capeLen: 19, capeTrim: 'white', hair: H.long, head: all(C.circlet(4)), gear: all(C.taiji(20), C.mantle('white', 1.1), C.tails('ink', 1.6), C.chestGem, C.tabard('ink', 'white'), C.clouds('white', 12, -8, 8)), spark: ['#ffffff', '#c8fff0', '#5ad8c0'] }, Q, { cloth: R('#fbfbff'), cloth2: R('#2c2e44'), ink: R('#2a2c40'), hair: R('#fbfdff'), gem: R('#5ae8c8'), glow: R('#a0ffe8') }, GREEN, { soft: 1 }),
      'fighter-1-4': hero('fighter:1:4', '기공환', { ...full, body: 'robe', skirt: { r: 8.6 }, front: 'gem', belt: 'gold', scarf: 'glow', cape: 'cloth2', capeLen: 18, capeTrim: 'gold', hair: H.long, head: all(C.circlet(4), H.halo), gear: all(C.petalAura(['gem', 'glow'], 11, 1), C.lotusSeat(['gem', 'glow']), C.mantle('white', 1.05), C.tails('gem', 1.5), C.chestGem, C.tabard('cloth2', 'gold')), spark: ['#ffffff', '#ffe0ee', '#ff8ab8'] }, Q, { cloth: R('#fffafc'), cloth2: R('#3a8a74'), hair: R('#3c2c4c'), gold: R('#ffd070'), gem: R('#ff7aaa'), glow: R('#ffc8dc') }, GREEN, { soft: 1 }),
      'fighter-1-5': hero('fighter:1:5', '기공환', { ...full, body: 'robe', skirt: { r: 8.8 }, front: 'gold', belt: 'gold', scarf: 'gold', cape: 'cloth2', capeLen: 18, capeTrim: 'gold', hair: H.long, head: all(C.topknot('hair'), C.sunCrown(12.4, 0, 0)), gear: all(C.handFan('skinG', 'glow', 9), C.beads('bead', 'gem'), C.mantle('white', 1), C.tails('cloth2', 1.6), C.tabard('cloth2', 'gold'), C.clouds('glow', 13, -8)), spark: ['#ffffff', '#fff0c0', '#ffc84a'] }, Q, { cloth: R('#fff8e4'), cloth2: R('#c8402c'), hair: R('#2c2436'), gold: R('#ffc23c'), skinG: R('#e8a83a'), glow: R('#ffe08a'), gem: R('#4ae0c0'), bead: R('#9a4a24') }, GREEN, { soft: 1 }),
    };
  },
});
