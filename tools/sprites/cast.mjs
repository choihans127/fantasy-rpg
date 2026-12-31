// 등장인물 목록: 모양과 색
import { R, RAMPS } from './engine.mjs';
import * as H from './human.mjs';
import * as C from './costume.mjs';
import { weapon } from './weapons.mjs';
import * as M from './monsters.mjs';
import { scenery } from './scenery.mjs';
const { human, poses } = H, both = (...f) => (X) => f.forEach(g => g(X)), all = both;
const HERO = { w: 128, h: 108, ax: 60, ay: 86 };
// wk: 드는 무기 종류(weapons.mjs의 KIND). 몸 그림에는 무기가 없고, 무기 그림은 디자인마다 따로 만들어 겹친다
const hero = (key, wk, c, [hold, atk, two], ramp, eyes, extra = {}) => ({ key: 'hero:' + key, wk, ...HERO, model: human(c), rows: poses(hold, atk, two), ramp: { gem: R('#5ad0ff'), ...ramp }, eyes, info: { face: [43, 39, 30, 30], full: [34, 28, 50, 64] }, ...extra });

const plate = { body: 'plate', legMat: 'dark', boot: 'steel', hand: 'leather', scarf: 'cloth', cape: 'cloth', pauldron: true, hair: H.spiky };
const AMBER = ['#462218', '#ce7026', '#ffc458'], BLUE = ['#1c2c5c', '#3a78c8', '#9adcff'], GREEN = ['#1a3c2a', '#3a9a58', '#b0f08a'], VIOLET = ['#34184e', '#8a4ac8', '#dca8ff'], RED = ['#4a1018', '#c8303a', '#ff9a8a'];
// 몬스터: TINT 색 단계는 게임이 지역 색으로 바꿔 끼운다(js/sprites.js의 TINT와 같은 값)
const TINT = R('#c800c8'), MON = { bootTrim: false, scarf: null };
const mon = (key, { k = 1, top, ...c }, [hold, atk, two], ramp, trail) => ({ key, w: Math.round(100 * k), h: Math.round(92 * k), ax: Math.round(48 * k), ay: Math.round(76 * k), k, model: human(c), rows: poses(hold, atk, two, 'mon'), ramp: { cloth: R('#8a5a3a'), fur: R('#7a6250'), eye: R('#ffd040'), ...ramp }, trail, info: { top, tint: ramp.skin === TINT } });
const beast = (key, model, { top, ...size }, rows, ramp) => ({ key, ...size, model, rows: rows(), ramp: { eye: R('#ffd040'), wing: ramp.fur, ...ramp }, info: { top, tint: Object.values(ramp).includes(TINT) } });
const gob = { body: 'leather', skirt: { h: 5.4, r: 5.4, mat: 'cloth' }, headMat: 'skin', hand: 'skin', legMat: 'skin', boot: 'leather', sleeve: 'skin', fore: 'leather', chest: 'leather', belt: 'fur', head: M.goblinHead, weapon: H.club };
const bony = { body: 'leather', headMat: 'bone', hand: 'bone', legMat: 'bone', boot: 'bone', sleeve: 'bone', fore: 'bone', chest: 'dark', belt: 'bone', leg: .8, armR: .8, chestDec: q => Math.abs(q[0]) < .6 || Math.abs((q[1] + 9) % 2.1 - 1) < .55 ? { mat: 'bone' } : null, head: M.skullHead, weapon: H.rusty };

export const SPECS = {
  'warrior': hero('warrior', '대검', { ...plate, head: H.headband }, ['sword', 'slash', 1], { cloth: RAMPS.red }, AMBER),
  'warrior-0': hero('warrior:0', '검과 방패', { ...plate, pauldron: 1.12, head: C.circlet(1) }, ['guard', 'slash', 0], { cloth: R('#3f6cc0'), steel: R('#b8c6d8') }, BLUE),
  'warrior-1': hero('warrior:1', '양손대검', { ...plate, hair: (X) => { H.spiky(X); }, head: H.horns('bone', .9), scarf: 'fur', pauldronMat: 'dark', chest: 'leather' }, ['sword', 'slash', 1], { cloth: R('#8a2a26'), hair: R('#b8402c'), fur: R('#9a7a62'), steel: R('#6e6470'), blade: R('#a8949c'), gold: R('#b08048') }, RED, { trail: ['#8a1a2a', '#e0402a', '#ff9a5a', '#fff0d0'] }),

  'thief': hero('thief', '단검', { body: 'leather', skirt: { h: 5, r: 5.2 }, legMat: 'dark', scarf: 'cloth2', cape: 'cloth2', capeLen: 9, capeTrim: 'cloth2', hair: H.bob, chestDec: q => q[2] > 1 && Math.abs(q[0] + q[1] * .8) < .8 ? { mat: 'leather' } : null }, ['daggers', 'stab', 0], { cloth: R('#4c566e'), cloth2: R('#3c8a62'), hair: R('#b8bccc') }, GREEN, { soft: 1, trail: ['#2a7a5a', '#6ad08a', '#d0ffc0', '#ffffff'] }),
  'thief-0': hero('thief:0', '쌍단검', { body: 'leather', skirt: { h: 5, r: 5 }, legMat: 'dark', scarf: 'cloth2', cape: 'cloth', capeLen: 13, capeTrim: 'cloth2', hair: H.fringe, head: H.hood('cloth', { trim: 'cloth2' }) }, ['daggers', 'stab', 0], { cloth: R('#46385e'), cloth2: R('#a03a78'), hair: R('#cfc6e0'), blade: R('#b0a0e0') }, VIOLET, { trail: ['#5a2a8a', '#a860e0', '#e8b8ff', '#ffffff'] }),
  'thief-1': hero('thief:1', '활', { body: 'leather', skirt: { h: 6, r: 5.6 }, legMat: 'leather', scarf: 'cloth2', cape: 'cloth2', capeLen: 11, capeTrim: 'gold', hair: H.bob, head: H.feathered, gear: H.quiver }, ['bow', 'shoot', 0], { cloth: R('#a08a58'), cloth2: R('#4a8a42'), hair: R('#c07038'), wood: R('#e0b060') }, GREEN, { soft: 1 }),

  'mage': hero('mage', '지팡이', { body: 'robe', front: 'cloth2', scarf: 'cloth2', hair: H.long, head: H.witchHat }, ['staff', 'cast', 0], { cloth: R('#5a48b8'), cloth2: R('#e0d8f0'), hair: R('#d8a8d8'), glow: R('#5ac0ff') }, BLUE, { soft: 1 }),
  'mage-0': hero('mage:0', '원소 지팡이', { body: 'robe', front: 'cloth2', scarf: 'cloth2', cape: 'cloth', capeLen: 13, hair: H.long, head: H.witchHat, spark: ['#fff6c0', '#ffb040', '#ff5a2a'] }, ['staff', 'cast', 0], { cloth: R('#c0502c'), cloth2: R('#f0c878'), hair: R('#f0b850'), glow: R('#ff8a2a') }, RED, { soft: 1 }),
  'mage-1': hero('mage:1', '해골 지팡이', { body: 'robe', front: 'cloth2', scarf: 'cloth2', cape: 'cloth', capeLen: 14, capeTrim: 'cloth2', hair: H.fringe, head: H.hood('cloth', { trim: 'cloth2' }), spark: ['#f0d0ff', '#b060ff', '#6a2ac0'] }, ['staff', 'cast', 0], { cloth: R('#4a3a6e'), cloth2: R('#8a3ac0'), hair: R('#e4e0f0'), glow: R('#c060ff') }, VIOLET),

  'cleric': hero('cleric', '철퇴', { body: 'robe', front: 'cloth2', scarf: 'cloth2', hair: H.long, head: H.veil, spark: ['#ffffff', '#fff0a0', '#ffd050'] }, ['staff', 'cast', 0], { cloth: R('#e4dfd0'), cloth2: R('#e0b040'), hair: R('#f0cc60'), glow: R('#ffd85a') }, BLUE, { soft: 1 }),
  'cleric-0': hero('cleric:0', '홀', { body: 'robe', front: 'cloth2', scarf: 'cloth2', cape: 'cloth2', capeLen: 13, hair: H.long, head: both(H.veil, H.halo), spark: ['#ffffff', '#d0e8ff', '#8ab8ff'] }, ['staff', 'cast', 0], { cloth: R('#e6eaf8'), cloth2: R('#6a88d8'), hair: R('#c8d4f0'), glow: R('#8ac8ff') }, BLUE, { soft: 1 }),
  'cleric-1': hero('cleric:1', '망치와 방패', { ...plate, pauldron: 1.12, hair: H.bob, head: C.circlet(1) }, ['guard', 'slash', 0], { cloth: R('#e8e4d8'), steel: R('#d8c48a'), hair: R('#f0c858'), glow: R('#ffe880') }, AMBER, { trail: ['#c08a2a', '#ffd050', '#fff2b0', '#ffffff'] }),

  // 3차 전직(js/data.js의 jobs[].next[0])
  'warrior-0-1': hero('warrior:0:1', '검과 방패', { ...plate, pauldron: 1.3, capeLen: 17, scarf: 'white', head: C.wingHelm({ crest: 1 }), gear: all(C.shoulderSpikes('gold', .8, 1), C.chestGem, C.tabard(), C.mantle('white', .9)) }, ['guard', 'slash', 0], { cloth: R('#2f5cd0'), steel: R('#cfdcf0'), gem: R('#5ad0ff') }, BLUE),
  'warrior-1-1': hero('warrior:1:1', '양손대검', { ...plate, hair: H.spiky, head: H.horns('dark', 1.18), scarf: 'fur', pauldronMat: 'dark', pauldron: 1.35, chest: 'dark', capeLen: 17, gear: all(C.mantle('fur', 1.05), C.shoulderSpikes('gem', 1.15, 2), C.chestGem, C.tabard('cloth', 'dark'), C.legSpikes) }, ['sword', 'slash', 1], { cloth: R('#a01a28'), hair: R('#d8302c'), fur: R('#4a3a44'), steel: R('#7a6074'), dark: R('#54404e'), gold: R('#c87a3a'), gem: R('#ff3a3a') }, RED, { trail: ['#8a1a2a', '#e0402a', '#ff9a5a', '#fff0d0'] }),
  'thief-0-1': hero('thief:0:1', '쌍단검', { body: 'leather', skirt: { h: 7, r: 6.2 }, legMat: 'dark', boot: 'dark', scarf: 'cloth2', cape: 'cloth', capeLen: 17, capeTrim: 'gem', pauldron: .85, pauldronMat: 'dark', hair: H.fringe, head: all(H.hood('cloth', { trim: 'gold' }), C.mask, H.horns('dark', .86)), gear: all(C.tails('cloth2', 1.15), C.chestGem, C.shoulderSpikes('gem', .8, 1)) }, ['daggers', 'stab', 0], { cloth: R('#33284e'), cloth2: R('#7a2ac0'), hair: R('#e4dcf8'), gold: R('#b8a8e0'), dark: R('#4a3e6c'), gem: R('#d060ff') }, VIOLET, { trail: ['#5a2a8a', '#a860e0', '#e8b8ff', '#ffffff'] }),
  'thief-1-1': hero('thief:1:1', '활', { body: 'leather', skirt: { h: 7.4, r: 6.4 }, legMat: 'white', boot: 'cloth2', scarf: 'cloth2', cape: 'cloth2', capeLen: 16, hair: H.long, head: C.plumeHat, gear: all(H.quiver, C.leafCloak, C.chestGem) }, ['bow', 'shoot', 0], { cloth: R('#e0dcc0'), cloth2: R('#2a9a6a'), hair: R('#e09848'), gem: R('#7affc0') }, GREEN, { soft: 1 }),
  'mage-0-1': hero('mage:0:1', '원소 지팡이', { body: 'robe', skirt: { r: 7.8 }, front: 'cloth2', scarf: 'gold', cape: 'cloth', capeLen: 16.4, hair: H.long, head: C.sageHat, gear: all(C.mantle('white', .95), C.chestGem, C.shoulderSpikes('gold', .7, 1), C.orbit(['ember', 'icy', 'zap'], 15, 5)) }, ['staff', 'cast', 0], { cloth: R('#a8283c'), cloth2: R('#fff0c0'), hair: R('#f8d070'), gem: R('#ffb03a'), ember: R('#ff6a2a'), icy: R('#7ad0ff'), zap: R('#ffe04a') }, RED, { soft: 1 }),
  'mage-1-1': hero('mage:1:1', '해골 지팡이', { body: 'robe', skirt: { r: 7.6 }, front: 'gem', scarf: 'cloth2', cape: 'cloth', capeLen: 17, capeTrim: 'gem', hair: H.fringe, head: all(H.hood('cloth', { trim: 'gem' }), C.spikedCrown('bone', 8, 6.4)), gear: all(C.skullPads, C.chestGem, C.orbit(['gem', 'gem'], 14, 4, 1)) }, ['staff', 'cast', 0], { cloth: R('#33284a'), cloth2: R('#6a2aa8'), hair: R('#f0ecff'), gem: R('#b05aff') }, VIOLET),
  'cleric-0-1': hero('cleric:0:1', '홀', { body: 'robe', skirt: { r: 7.6 }, front: 'cloth2', scarf: 'gold', cape: 'cloth2', capeLen: 15, hair: H.long, head: all(H.veil, C.circlet(2), C.sunCrown(11, 14, 5.4)), gear: all(C.wings('white', 1.3, 5), C.chestGem) }, ['staff', 'cast', 0], { cloth: R('#f4f2f0'), cloth2: R('#f0b858'), hair: R('#f8e4a8'), gem: R('#ff9a6a') }, BLUE, { soft: 1 }),
  'cleric-1-1': hero('cleric:1:1', '망치와 방패', { ...plate, pauldron: 1.36, capeLen: 17, hair: H.bob, head: all(C.circlet(3), C.sunCrown(10, 12, 5)), scarf: 'white', gear: all(C.shoulderSpikes('gold', 1, 2), C.chestGem, C.tabard('white')) }, ['guard', 'slash', 0], { cloth: R('#d8d0c8'), steel: R('#f0cc6a'), hair: R('#f8d468'), gem: R('#ff8a3a') }, AMBER, { trail: ['#c08a2a', '#ffd050', '#fff2b0', '#ffffff'] }),

  // 지역마다 나무 셋, 바위 둘, 장식 셋 (js/data.js의 REGIONS와 같은 순서)
  ...Object.fromEntries([
    ['leafy', { leaf: R('#4fa648'), leaf2: R('#78b83e'), stone: R('#9a9aa6'), bloom: R('#f0c840'), bloom2: R('#e87aa0') }],
    ['deep', { leaf: R('#2f7a4a'), leaf2: R('#3f8f56'), stone: R('#74847a'), bloom: R('#c0503c'), bloom2: R('#a878e0') }],
    ['dry', { leaf: R('#a8903a'), leaf2: R('#c08a34'), stone: R('#a8705a'), bloom: R('#e0c8a0'), bloom2: R('#e0703a'), wood: R('#8a6248') }],
    ['snow', { leaf: R('#3a7a78'), leaf2: R('#4a8a88'), stone: R('#8c9cb8'), bloom: R('#8ad8f8'), bloom2: R('#c04858'), snow: RAMPS.white }],
  ].map(([kind, ramp], i) => ['map-' + i, { key: 'map:' + i, w: 88, h: 108, ax: 44, ay: 94, model: scenery(kind), rows: [[0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ i }))], ramp }])),
  // 물약
  'potion-hp': { key: 'item:hp', w: 30, h: 34, ax: 15, ay: 30, model: M.potion, rows: [[{}]], ramp: { jelly: R('#e0303c'), glass: R('#9ab4cc'), foam: R('#ff8a80') }, info: { full: [0, 0, 30, 34] } },
  'potion-mp': { key: 'item:mp', w: 30, h: 34, ax: 15, ay: 30, model: M.potion, rows: [[{}]], ramp: { jelly: R('#2f78e0'), glass: R('#9ab4cc'), foam: R('#8ad0ff') }, info: { full: [0, 0, 30, 34] } },
  // 소환 해골
  'skeleton': mon('pet:skeleton', { ...MON, ...bony, top: 26 }, ['club', 'slash', 0], { eye: R('#a860ff') }),
  // 일반 몬스터(색은 게임에서 지역 색으로 바꾼다)와 두목
  'goblin': mon('mon:goblin', { ...MON, ...gob, k: .92, top: 23 }, ['club', 'slash', 0], { skin: TINT }),
  'goblin-mini': mon('mon:goblin:mini', { ...MON, ...gob, bulk: 1.25, armR: 1.3, k: 1.7, head: both(M.goblinHead, H.horns('bone', .9), M.boneCap), pauldron: 1.1, pauldronMat: 'bone', cape: 'fur', capeTrim: 'fur', capeLen: 11, top: 45 }, ['club', 'slash', 0], { skin: TINT }),
  'slime': beast('mon:slime', M.slime(), { w: 44, h: 42, ax: 22, ay: 34, k: 1, top: 12 }, M.hop, { jelly: TINT }),
  'slime-mini': beast('mon:slime:mini', M.slime('sprout'), { w: 80, h: 84, ax: 40, ay: 68, k: 1.9, top: 26 }, M.hop, { jelly: TINT, leaf: R('#4aa04a') }),
  'bat': beast('mon:bat', M.bat(), { w: 76, h: 56, ax: 38, ay: 44, k: 1, top: 16 }, M.flap, { fur: TINT }),
  'bat-mini': beast('mon:bat:mini', M.bat('horn'), { w: 136, h: 104, ax: 68, ay: 82, k: 1.8, top: 30 }, M.flap, { fur: TINT }),
  // 지역 보스
  'boss-slime': beast('mon:slime:boss', M.slime('king'), { w: 116, h: 116, ax: 58, ay: 94, k: 2.8, top: 46 }, M.hop, { jelly: R('#3fbf8a'), leaf: R('#5a9a3a'), cap: R('#c0484a') }),
  'boss-goblin': mon('mon:goblin:boss', { ...MON, ...gob, bulk: 1.5, arm: 1.15, armR: 1.55, leg: 1.35, k: 2.15, head: both(M.goblinHead, H.horns('bone', 1.15), M.warMask), pauldron: 1.35, pauldronMat: 'bone', cape: 'fur', capeTrim: 'leaf', capeLen: 14, weapon: M.totem, top: 62 }, ['club', 'slash', 0], { skin: R('#8a52c4'), cloth: R('#4a7a3a'), leaf: R('#5a9a3a'), fur: R('#5a4a52'), glow: R('#b8ff6a') }, ['#4a2a8a', '#a060e0', '#e0b0ff', '#ffffff']),
  'boss-bat': beast('mon:bat:boss', M.bat('ember'), { w: 220, h: 176, ax: 110, ay: 140, k: 2.5, top: 50 }, M.flap, { fur: R('#b03a2a'), wing: R('#e0702a'), glow: R('#ffa030') }),
  'boss-frost': mon('mon:frost:boss', { ...MON, body: 'plate', legMat: 'dark', boot: 'steel', hand: 'steel', scarf: 'white', bulk: 1.45, arm: 1.15, armR: 1.45, leg: 1.4, k: 2.2, cape: 'cloth', capeTrim: 'white', capeLen: 15.4, pauldron: 1.4, hair: X => { H.sides(X, -7); H.nape(X, -9); }, head: M.frostHead, weapon: M.iceBlade, top: 66 }, ['sword', 'slash', 0], { skin: R('#a8d4ec'), steel: R('#7aa0cc'), dark: R('#33426e'), cloth: R('#3a5aa8'), hair: R('#dcecf8'), ice: R('#8adcf8'), glow: R('#7af0ff'), gold: R('#c8d8f0') }, ['#3a70c0', '#7ac0f0', '#d0f4ff', '#ffffff']),
};
export { weapon };
