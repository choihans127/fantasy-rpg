// 등장인물 목록: 모양과 색
import { R, RAMPS } from './engine.mjs';
import * as H from './human.mjs';
import * as M from './monsters.mjs';
import { scenery } from './scenery.mjs';
const { human, poses } = H, both = (...f) => (X) => f.forEach(g => g(X));
const HERO = { w: 100, h: 88, ax: 46, ay: 72 };
const hero = (key, c, [hold, atk, two], ramp, eyes, extra = {}) => ({ key: 'hero:' + key, ...HERO, model: human(c), rows: poses(hold, atk, two), ramp, eyes, info: { face: [29, 25, 30, 30], full: [20, 18, 44, 60] }, ...extra });

const plate = { body: 'plate', legMat: 'dark', boot: 'steel', hand: 'leather', scarf: 'cloth', cape: 'cloth', pauldron: true, hair: H.spiky };
const AMBER = ['#462218', '#ce7026', '#ffc458'], BLUE = ['#1c2c5c', '#3a78c8', '#9adcff'], GREEN = ['#1a3c2a', '#3a9a58', '#b0f08a'], VIOLET = ['#34184e', '#8a4ac8', '#dca8ff'], RED = ['#4a1018', '#c8303a', '#ff9a8a'];
// 몬스터: TINT 색 단계는 게임이 지역 색으로 바꿔 끼운다(js/sprites.js의 TINT와 같은 값)
const TINT = R('#c800c8'), MON = { bootTrim: false, scarf: null };
const mon = (key, { k = 1, top, ...c }, [hold, atk, two], ramp, trail) => ({ key, w: Math.round(100 * k), h: Math.round(92 * k), ax: Math.round(48 * k), ay: Math.round(76 * k), k, model: human(c), rows: poses(hold, atk, two, 'mon'), ramp: { cloth: R('#8a5a3a'), fur: R('#7a6250'), eye: R('#ffd040'), ...ramp }, trail, info: { top, tint: ramp.skin === TINT } });
const beast = (key, model, { top, ...size }, rows, ramp) => ({ key, ...size, model, rows: rows(), ramp: { eye: R('#ffd040'), wing: ramp.fur, ...ramp }, info: { top, tint: Object.values(ramp).includes(TINT) } });
const gob = { body: 'leather', skirt: { h: 5.4, r: 5.4, mat: 'cloth' }, headMat: 'skin', hand: 'skin', legMat: 'skin', boot: 'leather', sleeve: 'skin', fore: 'leather', chest: 'leather', belt: 'fur', head: M.goblinHead, weapon: H.club };
const bony = { body: 'leather', headMat: 'bone', hand: 'bone', legMat: 'bone', boot: 'bone', sleeve: 'bone', fore: 'bone', chest: 'dark', belt: 'bone', leg: .8, armR: .8, chestDec: q => Math.abs(q[0]) < .6 || Math.abs((q[1] + 9) % 2.1 - 1) < .55 ? { mat: 'bone' } : null, head: M.skullHead, weapon: H.rusty };

export const SPECS = {
  'warrior': hero('warrior', { ...plate, head: H.headband, weapon: H.greatsword() }, ['sword', 'slash', 1], { cloth: RAMPS.red }, AMBER),
  'warrior-0': hero('warrior:0', { ...plate, head: H.headband, weapon: H.greatsword(20, 2.2), off: H.shield() }, ['guard', 'slash', 0], { cloth: R('#3f6cc0'), steel: R('#b8c6d8') }, BLUE),
  'warrior-1': hero('warrior:1', { ...plate, hair: (X) => { H.spiky(X); }, head: H.horns('bone', .9), scarf: 'fur', pauldronMat: 'dark', chest: 'leather', weapon: H.greatsword(26, 3.3) }, ['sword', 'slash', 1], { cloth: R('#8a2a26'), hair: R('#b8402c'), fur: R('#9a7a62'), steel: R('#6e6470'), blade: R('#a8949c'), gold: R('#b08048') }, RED, { trail: ['#8a1a2a', '#e0402a', '#ff9a5a', '#fff0d0'] }),

  'thief': hero('thief', { body: 'leather', skirt: { h: 5, r: 5.2 }, legMat: 'dark', scarf: 'cloth2', cape: 'cloth2', capeLen: 9, capeTrim: 'cloth2', hair: H.bob, weapon: H.daggers, chestDec: q => q[2] > 1 && Math.abs(q[0] + q[1] * .8) < .8 ? { mat: 'leather' } : null }, ['daggers', 'stab', 0], { cloth: R('#4c566e'), cloth2: R('#3c8a62'), hair: R('#b8bccc') }, GREEN, { soft: 1, trail: ['#2a7a5a', '#6ad08a', '#d0ffc0', '#ffffff'] }),
  'thief-0': hero('thief:0', { body: 'leather', skirt: { h: 5, r: 5 }, legMat: 'dark', scarf: 'cloth2', cape: 'cloth', capeLen: 13, capeTrim: 'cloth2', hair: H.fringe, head: H.hood('cloth', { trim: 'cloth2' }), weapon: H.daggers }, ['daggers', 'stab', 0], { cloth: R('#46385e'), cloth2: R('#a03a78'), hair: R('#cfc6e0'), blade: R('#b0a0e0') }, VIOLET, { trail: ['#5a2a8a', '#a860e0', '#e8b8ff', '#ffffff'] }),
  'thief-1': hero('thief:1', { body: 'leather', skirt: { h: 6, r: 5.6 }, legMat: 'leather', scarf: 'cloth2', cape: 'cloth2', capeLen: 11, capeTrim: 'gold', hair: H.bob, head: H.feathered, weapon: H.bow, off: H.quiver }, ['bow', 'shoot', 0], { cloth: R('#a08a58'), cloth2: R('#4a8a42'), hair: R('#c07038'), wood: R('#e0b060') }, GREEN, { soft: 1 }),

  'mage': hero('mage', { body: 'robe', front: 'cloth2', scarf: 'cloth2', hair: H.long, head: H.witchHat, weapon: H.staff('orb') }, ['staff', 'cast', 0], { cloth: R('#5a48b8'), cloth2: R('#e0d8f0'), hair: R('#d8a8d8'), glow: R('#5ac0ff') }, BLUE, { soft: 1 }),
  'mage-0': hero('mage:0', { body: 'robe', front: 'cloth2', scarf: 'cloth2', cape: 'cloth', capeLen: 13, hair: H.long, head: H.witchHat, weapon: H.staff('fire'), spark: ['#fff6c0', '#ffb040', '#ff5a2a'] }, ['staff', 'cast', 0], { cloth: R('#c0502c'), cloth2: R('#f0c878'), hair: R('#f0b850'), glow: R('#ff8a2a') }, RED, { soft: 1 }),
  'mage-1': hero('mage:1', { body: 'robe', front: 'cloth2', scarf: 'cloth2', cape: 'cloth', capeLen: 14, capeTrim: 'cloth2', hair: H.fringe, head: H.hood('cloth', { trim: 'cloth2' }), weapon: H.staff('dark'), spark: ['#f0d0ff', '#b060ff', '#6a2ac0'] }, ['staff', 'cast', 0], { cloth: R('#4a3a6e'), cloth2: R('#8a3ac0'), hair: R('#e4e0f0'), glow: R('#c060ff') }, VIOLET),

  'cleric': hero('cleric', { body: 'robe', front: 'cloth2', scarf: 'cloth2', hair: H.long, head: H.veil, weapon: H.staff('sun'), spark: ['#ffffff', '#fff0a0', '#ffd050'] }, ['staff', 'cast', 0], { cloth: R('#e4dfd0'), cloth2: R('#e0b040'), hair: R('#f0cc60'), glow: R('#ffd85a') }, BLUE, { soft: 1 }),
  'cleric-0': hero('cleric:0', { body: 'robe', front: 'cloth2', scarf: 'cloth2', cape: 'cloth2', capeLen: 13, hair: H.long, head: both(H.veil, H.halo), weapon: H.staff('sun'), spark: ['#ffffff', '#d0e8ff', '#8ab8ff'] }, ['staff', 'cast', 0], { cloth: R('#e6eaf8'), cloth2: R('#6a88d8'), hair: R('#c8d4f0'), glow: R('#8ac8ff') }, BLUE, { soft: 1 }),
  'cleric-1': hero('cleric:1', { ...plate, hair: H.bob, weapon: H.hammer, off: H.shield(1.1) }, ['guard', 'slash', 0], { cloth: R('#e8e4d8'), steel: R('#d8c48a'), hair: R('#f0c858'), glow: R('#ffe880') }, AMBER, { trail: ['#c08a2a', '#ffd050', '#fff2b0', '#ffffff'] }),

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
