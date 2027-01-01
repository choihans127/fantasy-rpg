// 등장인물 목록: 모양과 색
import { R, RAMPS } from './engine.mjs';
import * as H from './human.mjs';
import * as C from './costume.mjs';
import { weapon, KIND } from './weapons.mjs';
import * as M from './monsters.mjs';
import * as B from './beasts.mjs';
import * as D from './beasts2.mjs';
import * as T from './rift.mjs';
import { moves } from './moves.mjs';
import { scenery } from './scenery.mjs';
import { FAIRY_SPECS } from './fairies.mjs';
import { SPIRITS } from './spirits.mjs';
import { fitSpecs } from './outfits.mjs';
import fighter from './jobs/fighter.mjs';
import painter from './jobs/painter.mjs';
import bard from './jobs/bard.mjs';
const { human, poses } = H, both = (...f) => (X) => f.forEach(g => g(X)), all = both;
const HERO = { w: 128, h: 108, ax: 60, ay: 86 };
// wk: 드는 무기 종류(weapons.mjs의 KIND). 몸 그림에는 무기가 없고, 무기 그림은 디자인마다 따로 만들어 겹친다
const hero = (key, wk, c, [hold, atk, two], ramp, eyes, extra = {}) => ({ key: 'hero:' + key, wk, ...HERO, model: human(c), rows: poses(hold, atk, two), moves: moves(hold, atk, two), pad: 12, ramp: { gem: R('#5ad0ff'), ...ramp }, eyes, info: { face: [43, 39, 30, 30], full: [34, 28, 50, 64] }, ...extra });

const plate = { body: 'plate', legMat: 'dark', boot: 'steel', hand: 'leather', scarf: 'cloth', cape: 'cloth', pauldron: true, hair: H.spiky };
const AMBER = ['#462218', '#ce7026', '#ffc458'], BLUE = ['#1c2c5c', '#3a78c8', '#9adcff'], GREEN = ['#1a3c2a', '#3a9a58', '#b0f08a'], VIOLET = ['#34184e', '#8a4ac8', '#dca8ff'], RED = ['#4a1018', '#c8303a', '#ff9a8a'];
// 몬스터: TINT 색 단계는 게임이 지역 색으로 바꿔 끼운다(js/sprites.js의 TINT와 같은 값)
const TINT = R('#c800c8'), MON = { bootTrim: false, scarf: null };
const mon = (key, { k = 1, top, ...c }, [hold, atk, two], ramp, trail) => ({ key, w: Math.round(100 * k), h: Math.round(92 * k), ax: Math.round(48 * k), ay: Math.round(76 * k), k, model: human(c), rows: poses(hold, atk, two, 'mon'), ramp: { cloth: R('#8a5a3a'), fur: R('#7a6250'), eye: R('#ffd040'), ...ramp }, trail, info: { top, tint: Object.values(ramp).includes(TINT) } });
const beast = (key, model, { top, ...size }, rows, ramp) => ({ key, ...size, model, rows: rows(), ramp: { eye: R('#ffd040'), wing: ramp.fur, ...ramp }, info: { top, tint: Object.values(ramp).includes(TINT) } });
const gob = { body: 'leather', skirt: { h: 5.4, r: 5.4, mat: 'cloth' }, headMat: 'skin', hand: 'skin', legMat: 'skin', boot: 'leather', sleeve: 'skin', fore: 'leather', chest: 'leather', belt: 'fur', head: M.goblinHead, weapon: H.club };
const bony = { body: 'leather', headMat: 'bone', hand: 'bone', legMat: 'bone', boot: 'bone', sleeve: 'bone', fore: 'bone', chest: 'dark', belt: 'bone', leg: .8, armR: .8, chestDec: q => Math.abs(q[0]) < .6 || Math.abs((q[1] + 9) % 2.1 - 1) < .55 ? { mat: 'bone' } : null, head: M.skullHead, weapon: H.rusty };
const FIRE = ['#8a1a1a', '#e0502a', '#ffb050', '#fff0c0'];
const liz = { body: 'leather', skirt: { h: 5.4, r: 5.4, mat: 'cloth' }, headMat: 'skin', hand: 'skin', legMat: 'skin', boot: 'skin', sleeve: 'skin', fore: 'leather', chest: 'leather', belt: 'fur', head: B.lizardHead, weapon: B.spear };
const imp = { body: 'leather', skirt: { h: 4.4, r: 4.8, mat: 'dark' }, headMat: 'skin', hand: 'skin', legMat: 'skin', boot: 'dark', sleeve: 'skin', fore: 'skin', chest: 'skin', belt: 'dark', head: B.impHead, weapon: B.fork };
const kni = { body: 'plate', legMat: 'dark', boot: 'steel', hand: 'steel', headMat: 'dark', pauldron: true, head: B.helm(0), weapon: B.greatsword(19, 2.2), gear: B.shield() };
// 네발짐승·벌레·정령처럼 사람 모양이 아닌 것: 일반, 두목, (색을 주면) 지역 보스. size: 한 칸 [w, h, ax, ay], m: 일반 크기 배율, bk: 보스 크기
const trio = (id, model, rows, [w, h, ax, ay], top, ramp, boss, m = 1, bk = 2.5) => Object.fromEntries([['', m, ''], ['-mini', 1.7 * m, ':mini'], ...(boss ? [['boss', bk, ':boss']] : [])].map(([suf, k, key], i) => { const z = v => Math.round(v * k * (i ? 1.12 : 1)); return [suf === 'boss' ? 'boss-' + id : id + suf, beast('mon:' + id + key, model(i), { w: z(w), h: z(h), ax: z(ax), ay: z(ay), k, top: Math.round(top * k * .5 * (i ? 1.1 : 1)) }, rows, { ...ramp, ...(i === 2 && boss) })]; }));

// 인간형 몬스터 한 벌: 일반, 두목, (색을 주면) 지역 보스. head는 kind(0~2)를 받는 함수
const folk = (id, c, move, k, top, ramp, boss, bc = {}, trail) => (ramp = { stone: R('#8a8698'), glow: R('#ffd060'), gem: R('#8ae4ff'), cloth: R('#8a5a3a'), ...ramp }, { [id]: mon('mon:' + id, { ...MON, ...c, head: c.head(0), k, top }, move, ramp, trail), [id + '-mini']: mon(`mon:${id}:mini`, { ...MON, bulk: 1.18 * (c.bulk || 1), armR: 1.2 * (c.armR || 1), ...c, head: c.head(1), k: k * 1.75, top: Math.round(top * 1.85) }, move, ramp, trail),
  ...(boss && { ['boss-' + id]: mon(`mon:${id}:boss`, { ...MON, pauldron: 1.3, cape: 'cloth', capeLen: 15, ...c, bulk: 1.45, arm: 1.15, armR: 1.45, leg: 1.35, head: c.head(2), k: 2.15, top: 65, ...bc }, move, { ...ramp, ...boss }, trail) }) });

// 나중에 더한 직업(tools/sprites/jobs/). 파일마다 (도구) => ({ specs, kinds, hold, atk })를 내보낸다.
//   specs: () => 아래 SPECS와 같은 모양(이름은 id, id-t1, id-0, id-0-1 …) / kinds: 새 무기 종류(weapons.mjs의 KIND) / hold, atk: 새로 드는 법과 공격 동작(human.mjs의 HOLD, ATK)
//   모형은 engine, human, costume, weapons에서 바로 불러 쓴다
const JOB_ART = [fighter, painter, bard].filter(Boolean).map(make => { const J = make({ hero, all, plate, AMBER, BLUE, GREEN, VIOLET, RED }); Object.assign(KIND, J.kinds); Object.assign(H.HOLD, J.hold); Object.assign(H.ATK, J.atk); return J.specs(); });
export const SPECS = {
  'warrior': hero('warrior', '대검', { ...plate, head: H.headband }, ['sword', 'slash', 1], { cloth: RAMPS.red }, AMBER),
  'warrior-0': hero('warrior:0', '검과 방패', { ...plate, pauldron: 1.12, head: C.circlet(1) }, ['guard', 'slash', 0], { cloth: R('#3f6cc0'), steel: R('#b8c6d8') }, BLUE),
  'warrior-1': hero('warrior:1', '양손대검', { ...plate, hair: (X) => { H.spiky(X); }, head: H.horns('bone', .9), scarf: 'fur', pauldronMat: 'dark', chest: 'leather' }, ['sword', 'slash', 1], { cloth: R('#8a2a26'), hair: R('#b8402c'), fur: R('#9a7a62'), steel: R('#6e6470'), blade: R('#a8949c'), gold: R('#b08048') }, RED, { trail: ['#8a1a2a', '#e0402a', '#ff9a5a', '#fff0d0'] }),

  'thief': hero('thief', '단검', { body: 'leather', skirt: { h: 5, r: 5.2 }, legMat: 'dark', scarf: 'cloth2', cape: 'cloth2', capeLen: 9, capeTrim: 'cloth2', hair: H.bob, chestDec: q => q[2] > 1 && Math.abs(q[0] + q[1] * .8) < .8 ? { mat: 'leather' } : null }, ['daggers', 'stab', 0], { cloth: R('#4c566e'), cloth2: R('#3c8a62'), hair: R('#b8bccc') }, GREEN, { soft: 1, trail: ['#2a7a5a', '#6ad08a', '#d0ffc0', '#ffffff'] }),
  'thief-0': hero('thief:0', '쌍단검', { body: 'leather', skirt: { h: 5, r: 5 }, legMat: 'dark', scarf: 'cloth2', cape: 'cloth', capeLen: 13, capeTrim: 'cloth2', hair: H.fringe, head: H.hood('cloth', { trim: 'cloth2' }) }, ['daggers', 'stab', 0], { cloth: R('#46385e'), cloth2: R('#a03a78'), hair: R('#cfc6e0'), blade: R('#b0a0e0') }, VIOLET, { trail: ['#5a2a8a', '#a860e0', '#e8b8ff', '#ffffff'] }),
  'thief-1': hero('thief:1', '활', { body: 'leather', skirt: { h: 6, r: 5.6 }, legMat: 'leather', scarf: 'cloth2', cape: 'cloth2', capeLen: 11, capeTrim: 'gold', hair: H.bob, head: H.feathered, gear: H.quiver }, ['bow', 'shoot', 0], { cloth: R('#a08a58'), cloth2: R('#4a8a42'), hair: R('#c07038'), wood: R('#e0b060') }, GREEN, { soft: 1 }),

  'mage': hero('mage', '지팡이', { body: 'robe', front: 'cloth2', scarf: 'cloth2', hair: H.long, head: H.witchHat }, ['staff', 'cast', 0], { cloth: R('#5a48b8'), cloth2: R('#e0d8f0'), hair: R('#d8a8d8'), glow: R('#5ac0ff') }, BLUE, { soft: 1 }),
  'mage-0': hero('mage:0', '원소 지팡이', { body: 'robe', front: 'cloth2', scarf: 'cloth2', cape: 'cloth', capeLen: 13, hair: H.long, head: H.witchHat, spark: ['#fff6c0', '#ffb040', '#ff5a2a'] }, ['staff', 'cast', 0], { cloth: R('#c0502c'), cloth2: R('#f0c878'), hair: R('#f0b850'), glow: R('#ff8a2a') }, RED, { soft: 1 }),
  'mage-1': hero('mage:1', '정령 지팡이', { body: 'robe', front: 'cloth2', scarf: 'leaf', cape: 'cloth', capeLen: 13, capeTrim: 'cloth2', hair: H.long, head: all(C.longEars, C.leafWreath('leaf', 12), C.antlers('wood', .8)), gear: C.orbit(['ember', 'icy'], 14, 5), spark: ['#f0fff8', '#8affd8', '#2aa890'] }, ['staff', 'cast', 0], { cloth: R('#1f8a7c'), cloth2: R('#f0ecd8'), hair: R('#d8e8d0'), gem: R('#6affd8'), wood: R('#a87848'), ember: R('#ff6a2a'), icy: R('#4aa8ff'), leaf: R('#6ac04a'), breeze: R('#b8ffe0') }, ['#0c4440', '#1aa890', '#a0ffe0'], { soft: 1 }),

  'cleric': hero('cleric', '철퇴', { body: 'robe', front: 'cloth2', scarf: 'cloth2', hair: H.long, head: H.veil, spark: ['#ffffff', '#fff0a0', '#ffd050'] }, ['staff', 'cast', 0], { cloth: R('#e4dfd0'), cloth2: R('#e0b040'), hair: R('#f0cc60'), glow: R('#ffd85a') }, BLUE, { soft: 1 }),
  'cleric-0': hero('cleric:0', '홀', { body: 'robe', front: 'cloth2', scarf: 'cloth2', cape: 'cloth2', capeLen: 13, hair: H.long, head: both(H.veil, H.halo), spark: ['#ffffff', '#d0e8ff', '#8ab8ff'] }, ['staff', 'cast', 0], { cloth: R('#e6eaf8'), cloth2: R('#6a88d8'), hair: R('#c8d4f0'), glow: R('#8ac8ff') }, BLUE, { soft: 1 }),
  'cleric-1': hero('cleric:1', '망치와 방패', { ...plate, pauldron: 1.12, hair: H.bob, head: C.circlet(1) }, ['guard', 'slash', 0], { cloth: R('#e8e4d8'), steel: R('#d8c48a'), hair: R('#f0c858'), glow: R('#ffe880') }, AMBER, { trail: ['#c08a2a', '#ffd050', '#fff2b0', '#ffffff'] }),

  // 3차 전직(js/data.js의 jobs[].next[0])
  'warrior-0-1': hero('warrior:0:1', '검과 방패', { ...plate, pauldron: 1.3, capeLen: 17, scarf: 'white', head: C.wingHelm({ crest: 1 }), gear: all(C.shoulderSpikes('gold', .8, 1), C.chestGem, C.tabard(), C.mantle('white', .9)) }, ['guard', 'slash', 0], { cloth: R('#2f5cd0'), steel: R('#cfdcf0'), gem: R('#5ad0ff') }, BLUE),
  'warrior-1-1': hero('warrior:1:1', '양손대검', { ...plate, hair: H.spiky, head: H.horns('dark', 1.18), scarf: 'fur', pauldronMat: 'dark', pauldron: 1.35, chest: 'dark', capeLen: 17, gear: all(C.mantle('fur', 1.05), C.shoulderSpikes('gem', 1.15, 2), C.chestGem, C.tabard('cloth', 'dark'), C.legSpikes) }, ['sword', 'slash', 1], { cloth: R('#a01a28'), hair: R('#d8302c'), fur: R('#4a3a44'), steel: R('#7a6074'), dark: R('#54404e'), gold: R('#c87a3a'), gem: R('#ff3a3a') }, RED, { trail: ['#8a1a2a', '#e0402a', '#ff9a5a', '#fff0d0'] }),
  'thief-0-1': hero('thief:0:1', '쌍단검', { body: 'leather', skirt: { h: 7, r: 6.2 }, legMat: 'dark', boot: 'dark', scarf: 'cloth2', cape: 'cloth', capeLen: 17, capeTrim: 'gem', pauldron: .85, pauldronMat: 'dark', hair: H.fringe, head: all(H.hood('cloth', { trim: 'gold' }), C.mask, H.horns('dark', .86)), gear: all(C.tails('cloth2', 1.15), C.chestGem, C.shoulderSpikes('gem', .8, 1)) }, ['daggers', 'stab', 0], { cloth: R('#33284e'), cloth2: R('#7a2ac0'), hair: R('#e4dcf8'), gold: R('#b8a8e0'), dark: R('#4a3e6c'), gem: R('#d060ff') }, VIOLET, { trail: ['#5a2a8a', '#a860e0', '#e8b8ff', '#ffffff'] }),
  'thief-1-1': hero('thief:1:1', '활', { body: 'leather', skirt: { h: 7.4, r: 6.4 }, legMat: 'white', boot: 'cloth2', scarf: 'cloth2', cape: 'cloth2', capeLen: 16, hair: H.long, head: C.plumeHat, gear: all(H.quiver, C.leafCloak, C.chestGem) }, ['bow', 'shoot', 0], { cloth: R('#e0dcc0'), cloth2: R('#2a9a6a'), hair: R('#e09848'), gem: R('#7affc0') }, GREEN, { soft: 1 }),
  'mage-0-1': hero('mage:0:1', '원소 지팡이', { body: 'robe', skirt: { r: 7.8 }, front: 'cloth2', scarf: 'gold', cape: 'cloth', capeLen: 16.4, hair: H.long, head: C.sageHat, gear: all(C.mantle('white', .95), C.chestGem, C.shoulderSpikes('gold', .7, 1), C.orbit(['ember', 'icy', 'zap'], 15, 5)) }, ['staff', 'cast', 0], { cloth: R('#a8283c'), cloth2: R('#fff0c0'), hair: R('#f8d070'), gem: R('#ffb03a'), ember: R('#ff6a2a'), icy: R('#7ad0ff'), zap: R('#ffe04a') }, RED, { soft: 1 }),
  'mage-1-1': hero('mage:1:1', '정령 지팡이', { body: 'robe', skirt: { r: 7.7 }, front: 'gem', scarf: 'gold', cape: 'cloth', capeLen: 16.4, capeTrim: 'gold', hair: H.long, head: all(C.longEars, C.leafWreath('leaf', 14), C.antlers('wood', 1, 'gem')), gear: all(C.leafCloak, C.chestGem, C.orbit(['ember', 'icy', 'leaf'], 15, 5)) }, ['staff', 'cast', 0], { cloth: R('#176a72'), cloth2: R('#4ab878'), hair: R('#e8f4e0'), gem: R('#6affd8'), wood: R('#c89858'), ember: R('#ff6a2a'), icy: R('#4aa8ff'), leaf: R('#6ac04a'), breeze: R('#b8ffe0') }, ['#0c4440', '#1aa890', '#a0ffe0'], { soft: 1 }),
  'cleric-0-1': hero('cleric:0:1', '홀', { body: 'robe', skirt: { r: 7.6 }, front: 'cloth2', scarf: 'gold', cape: 'cloth2', capeLen: 15, hair: H.long, head: all(H.veil, C.circlet(2), C.sunCrown(11, 14, 5.4)), gear: all(C.wings('white', 1.3, 5), C.chestGem) }, ['staff', 'cast', 0], { cloth: R('#f4f2f0'), cloth2: R('#f0b858'), hair: R('#f8e4a8'), gem: R('#ff9a6a') }, BLUE, { soft: 1 }),
  'cleric-1-1': hero('cleric:1:1', '망치와 방패', { ...plate, pauldron: 1.36, capeLen: 17, hair: H.bob, head: all(C.circlet(3), C.sunCrown(10, 12, 5)), scarf: 'white', gear: all(C.shoulderSpikes('gold', 1, 2), C.chestGem, C.tabard('white')) }, ['guard', 'slash', 0], { cloth: R('#d8d0c8'), steel: R('#f0cc6a'), hair: R('#f8d468'), gem: R('#ff8a3a') }, AMBER, { trail: ['#c08a2a', '#ffd050', '#fff2b0', '#ffffff'] }),

  // 1차 전직(js/data.js의 first)
  'warrior-t1': hero('warrior:t1', '대검', { ...plate, pauldron: 1.12, capeLen: 14, head: H.headband, gear: all(C.tabard(), C.chestGem) }, ['sword', 'slash', 1], { cloth: R('#c8562a'), steel: R('#b4bccc'), gem: R('#ffb04a') }, AMBER),
  'thief-t1': hero('thief:t1', '단검', { body: 'leather', skirt: { h: 6, r: 5.6 }, legMat: 'dark', scarf: 'cloth2', cape: 'cloth2', capeLen: 12, capeTrim: 'gold', hair: H.bob, head: C.mask, gear: C.tails('cloth2', .9) }, ['daggers', 'stab', 0], { cloth: R('#3e5a58'), cloth2: R('#4aa860'), hair: R('#b8bccc'), gem: R('#b0ff8a') }, GREEN, { soft: 1, trail: ['#2a7a5a', '#6ad08a', '#d0ffc0', '#ffffff'] }),
  'mage-t1': hero('mage:t1', '지팡이', { body: 'robe', front: 'cloth2', scarf: 'gold', cape: 'cloth', capeLen: 13, hair: H.long, head: H.witchHat, gear: C.chestGem }, ['staff', 'cast', 0], { cloth: R('#3e5ac8'), cloth2: R('#e8e4ff'), hair: R('#d8a8d8'), glow: R('#7ab4ff'), gem: R('#7ad0ff') }, BLUE, { soft: 1 }),
  'cleric-t1': hero('cleric:t1', '철퇴', { body: 'robe', front: 'cloth2', scarf: 'gold', cape: 'cloth2', capeLen: 12, hair: H.long, head: all(H.veil, C.circlet(1)), gear: C.chestGem, spark: ['#ffffff', '#fff0a0', '#ffd050'] }, ['staff', 'cast', 0], { cloth: R('#f0e8d4'), cloth2: R('#d0843c'), hair: R('#f0cc60'), glow: R('#ffd85a'), gem: R('#ffb04a') }, BLUE, { soft: 1 }),
  // 4차 전직(js/data.js의 jobs[].next[1])
  'warrior-0-2': hero('warrior:0:2', '검과 방패', { ...plate, pauldron: 1.45, pauldronMat: 'gold', capeLen: 19, capeTrim: 'gem', scarf: 'white', head: all(C.wingHelm({ crest: 1 }), C.sunCrown(11, 12, 4)), gear: all(C.shoulderSpikes('gold', 1.2, 2), C.chestGem, C.tabard('white'), C.mantle('white', 1), C.legSpikes) }, ['guard', 'slash', 0], { cloth: R('#1c3aa0'), steel: R('#eef4ff'), gem: R('#7ae8ff') }, BLUE),
  'warrior-1-2': hero('warrior:1:2', '양손대검', { ...plate, hair: H.spiky, head: all(H.horns('gem', 1.3), C.spikedCrown('dark', 7, 5)), scarf: 'fur', pauldronMat: 'gem', pauldron: 1.45, chest: 'dark', capeLen: 19, capeTrim: 'gem', gear: all(C.mantle('fur', 1.12), C.shoulderSpikes('gem', 1.4, 3), C.chestGem, C.tabard('cloth', 'gem'), C.legSpikes, C.orbit(['gem', 'gem', 'gem'], 15, 5, 1)) }, ['sword', 'slash', 1], { cloth: R('#7a0c1c'), hair: R('#ff4a3a'), fur: R('#2c2430'), steel: R('#5a4a5c'), dark: R('#3a2c3c'), gold: R('#d8943a'), gem: R('#ff2a3a') }, RED, { trail: ['#8a1a2a', '#e0402a', '#ff9a5a', '#fff0d0'] }),
  'thief-0-2': hero('thief:0:2', '쌍단검', { body: 'leather', skirt: { h: 7.4, r: 6.4 }, legMat: 'dark', boot: 'dark', scarf: 'gem', cape: 'cloth', capeLen: 19, capeTrim: 'gold', pauldron: 1, pauldronMat: 'gold', hair: H.fringe, head: all(H.hood('cloth', { trim: 'gold' }), C.mask, H.horns('gold', .95), C.sunCrown(11, 0, 0)), gear: all(C.tails('gem', 1.35), C.chestGem, C.shoulderSpikes('gold', 1.1, 2), C.orbit(['gem', 'gold'], 14, 6, 1)) }, ['daggers', 'stab', 0], { cloth: R('#1e1838'), cloth2: R('#5a20b0'), hair: R('#f0e8ff'), gold: R('#e8d080'), dark: R('#362c58'), gem: R('#a04aff') }, VIOLET, { trail: ['#5a2a8a', '#a860e0', '#e8b8ff', '#ffffff'] }),
  'thief-1-2': hero('thief:1:2', '활', { body: 'leather', skirt: { h: 7.8, r: 6.6 }, legMat: 'white', boot: 'cloth2', scarf: 'gem', cape: 'cloth2', capeLen: 18, capeTrim: 'gold', pauldron: .9, pauldronMat: 'gold', hair: H.long, head: C.plumeHat, gear: all(H.quiver, C.leafCloak, C.chestGem, C.wings('gem', .95, 3), C.orbit(['zap', 'gem'], 15, 6)) }, ['bow', 'shoot', 0], { cloth: R('#e8f0f0'), cloth2: R('#1c6a9a'), hair: R('#f0c068'), gem: R('#7af0f0'), zap: R('#ffe04a') }, GREEN, { soft: 1 }),
  'mage-0-2': hero('mage:0:2', '원소 지팡이', { body: 'robe', skirt: { r: 8.2 }, front: 'gem', scarf: 'gold', cape: 'cloth2', capeLen: 18, capeTrim: 'gold', hair: H.long, head: all(C.sageHat, C.sunCrown(12, 14, 5)), gear: all(C.mantle('white', 1.05), C.chestGem, C.shoulderSpikes('gold', 1, 2), C.orbit(['ember', 'icy', 'zap', 'gem'], 16, 6, 1)) }, ['staff', 'cast', 0], { cloth: R('#2c2a78'), cloth2: R('#a03a8a'), hair: R('#fff0b0'), gem: R('#ffe07a'), ember: R('#ff6a2a'), icy: R('#7ad0ff'), zap: R('#ffe04a') }, RED, { soft: 1 }),
  'mage-1-2': hero('mage:1:2', '정령 지팡이', { body: 'robe', skirt: { r: 8.3 }, front: 'gem', scarf: 'gold', cape: 'cloth2', capeLen: 19, capeTrim: 'gold', hair: H.long, head: all(C.longEars, C.leafWreath('gold', 14), C.antlers('gold', 1.16, 'gem'), C.sunCrown(11.6, 0, 0)), gear: all(C.leafCloak, C.chestGem, C.tabard('cloth2', 'gold'), C.orbit(['ember', 'icy', 'leaf', 'breeze'], 16, 6, 1)) }, ['staff', 'cast', 0], { cloth: R('#f0f4e8'), cloth2: R('#148a88'), hair: R('#f4fff0'), gem: R('#6affe0'), ember: R('#ff6a2a'), icy: R('#4aa8ff'), leaf: R('#6ac04a'), breeze: R('#b8ffe0') }, ['#0c4440', '#1aa890', '#a0ffe0'], { soft: 1 }),
  'cleric-0-2': hero('cleric:0:2', '홀', { body: 'robe', skirt: { r: 8 }, front: 'gold', scarf: 'gold', cape: 'white', capeLen: 18, capeTrim: 'gold', hair: H.long, head: all(H.veil, C.mitre, C.sunCrown(12, 16, 6)), gear: all(C.wings('white', 1.5, 6), C.chestGem, C.mantle('white', 1), C.tabard('cloth2')) }, ['staff', 'cast', 0], { cloth: R('#fbf8f0'), cloth2: R('#e08a4a'), hair: R('#fff0c0'), gem: R('#7ad8ff') }, BLUE, { soft: 1 }),
  'cleric-1-2': hero('cleric:1:2', '망치와 방패', { ...plate, pauldron: 1.48, pauldronMat: 'gold', capeLen: 19, capeTrim: 'gold', hair: H.bob, head: all(C.wingHelm(), C.sunCrown(12, 16, 6)), scarf: 'white', gear: all(C.shoulderSpikes('gem', 1.2, 3), C.chestGem, C.tabard('white'), C.mantle('white', .95), C.legSpikes, C.orbit(['gem', 'gem'], 16, 6, 1)) }, ['guard', 'slash', 0], { cloth: R('#d85a1c'), steel: R('#ffdc7a'), hair: R('#ffe488'), gem: R('#ff7a2a') }, AMBER, { trail: ['#c08a2a', '#ffd050', '#fff2b0', '#ffffff'] }),

  ...Object.assign({}, ...JOB_ART),

  // 지역마다 나무 셋, 바위 둘, 장식 셋 (js/data.js의 REGIONS와 같은 순서)
  ...Object.fromEntries([
    ['leafy', { leaf: R('#4fa648'), leaf2: R('#78b83e'), stone: R('#9a9aa6'), bloom: R('#f0c840'), bloom2: R('#e87aa0') }],
    ['deep', { leaf: R('#2f7a4a'), leaf2: R('#3f8f56'), stone: R('#74847a'), bloom: R('#c0503c'), bloom2: R('#a878e0') }],
    ['dry', { leaf: R('#a8903a'), leaf2: R('#c08a34'), stone: R('#a8705a'), bloom: R('#e0c8a0'), bloom2: R('#e0703a'), wood: R('#8a6248') }],
    ['snow', { leaf: R('#3a7a78'), leaf2: R('#4a8a88'), stone: R('#8c9cb8'), bloom: R('#8ad8f8'), bloom2: R('#c04858'), snow: RAMPS.white }],
    ['grave', { leaf: R('#5a7a62'), leaf2: R('#6e8a68'), stone: R('#8a8aa2'), bloom: R('#e8e4f0'), bloom2: R('#a07ae0'), wood: R('#5e4c58') }],
    ['marsh', { leaf: R('#5a7a34'), leaf2: R('#7a8a3a'), stone: R('#6a7458'), bloom: R('#a04ac0'), bloom2: R('#c8e060'), wood: R('#6a5a44') }],
    ['mine', { leaf: R('#6a8a7a'), leaf2: R('#7a9a86'), stone: R('#7a7290'), bloom: R('#c070f0'), bloom2: R('#60d0f0'), wood: R('#8a6a48') }],
    ['volcano', { leaf: R('#7a4a34'), leaf2: R('#8e5a38'), stone: R('#5e4a54'), bloom: R('#ff8a3a'), bloom2: R('#ffc050'), wood: R('#4a3a42') }],
    ['moon', { leaf: R('#3a5ab0'), leaf2: R('#5a7ad0'), stone: R('#7480a8'), bloom: R('#8af0f8'), bloom2: R('#d8a8ff'), wood: R('#6a5a72') }],
    ['castle', { leaf: R('#4a5a5a'), leaf2: R('#5a6a64'), stone: R('#767284'), bloom: R('#c03a5a'), bloom2: R('#e0c070'), wood: R('#5a4a4e') }],
    ['glacier', { leaf: R('#4a8aa8'), leaf2: R('#5a9ab8'), stone: R('#7aa0cc'), bloom: R('#8ae4ff'), bloom2: R('#c0b0ff'), snow: RAMPS.white }],
    ['nest', { leaf: R('#8a3a4a'), leaf2: R('#a04a50'), stone: R('#5a4668'), bloom: R('#ff5a6a'), bloom2: R('#ffb060'), wood: R('#4e3a48') }],
    ['coast', { leaf: R('#3a9a5a'), leaf2: R('#5ab05a'), stone: R('#c0a090'), bloom: R('#ff7a6a'), bloom2: R('#7ad8e0'), wood: R('#a07a50') }],
    ['tomb', { leaf: R('#5a8a3e'), leaf2: R('#7a9a42'), stone: R('#c8a468'), bloom: R('#2aa8a0'), bloom2: R('#c05a3a'), wood: R('#9a7048') }],
    ['sky', { leaf: R('#4a9a78'), leaf2: R('#78b86a'), stone: R('#98a0b4'), bloom: R('#ffe070'), bloom2: R('#8ab8ff'), wood: R('#7a5a44') }],
    ['garden', { leaf: R('#3f8a3e'), leaf2: R('#5aa044'), stone: R('#7a8068'), bloom: R('#e8407a'), bloom2: R('#b060e0'), wood: R('#7a5a44') }],
    ['maze', { leaf: R('#5e7a3a'), leaf2: R('#7a8e42'), stone: R('#a89a78'), bloom: R('#c0d060'), bloom2: R('#e8e0c0'), wood: R('#7a5a44') }],
    ['works', { leaf: R('#7a6a4a'), leaf2: R('#8a7a50'), stone: R('#84746a'), bloom: R('#d87a3a'), bloom2: R('#7af0e0'), wood: R('#7a5638') }],
    ['blood', { leaf: R('#7a2a34'), leaf2: R('#8e3a3a'), stone: R('#80606a'), bloom: R('#c01a30'), bloom2: R('#ffb060'), wood: R('#4a2a30') }],
    ['ruin', { leaf: R('#7aa060'), leaf2: R('#98b468'), stone: R('#d4cec0'), bloom: R('#ffd860'), bloom2: R('#a0c0ff'), wood: R('#7a5a44') }],
    ['deepsea', { leaf: R('#2a8a80'), leaf2: R('#38a08a'), stone: R('#5a86a4'), bloom: R('#e86a9a'), bloom2: R('#8a6af0'), wood: R('#7a5a44') }],
    ['library', { leaf: R('#5a4a8a'), leaf2: R('#6a58a0'), stone: R('#6c5e78'), bloom: R('#7a4ad0'), bloom2: R('#c08a3a'), wood: R('#7a5038') }],
    ['stars', { leaf: R('#4a4c9a'), leaf2: R('#5e60b4'), stone: R('#64648e'), bloom: R('#ffe070'), bloom2: R('#a08aff'), wood: R('#7a5a44') }],
    ['end', { leaf: R('#4a2a56'), leaf2: R('#5e3868'), stone: R('#50405e'), bloom: R('#ff4a94'), bloom2: R('#b080ff'), wood: R('#3a2840') }],
  ].map(([kind, ramp], i) => ['map-' + i, { key: 'map:' + i, w: 88, h: 108, ax: 44, ay: 94, model: scenery(kind), rows: [[0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ i }))], ramp }])),
  // 물약
  'potion-hp': { key: 'item:hp', w: 30, h: 34, ax: 15, ay: 30, model: M.potion, rows: [[{}]], ramp: { jelly: R('#e0303c'), glass: R('#9ab4cc'), foam: R('#ff8a80') }, info: { full: [0, 0, 30, 34] } },
  'potion-mp': { key: 'item:mp', w: 30, h: 34, ax: 15, ay: 30, model: M.potion, rows: [[{}]], ramp: { jelly: R('#2f78e0'), glass: R('#9ab4cc'), foam: R('#8ad0ff') }, info: { full: [0, 0, 30, 34] } },
  // 정령술사의 정령. 해골은 그림이 없는 소환수의 기본 모습
  ...SPIRITS,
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

  // 레벨 구간별 몬스터: 일반, 두목(-mini), 지역 보스(boss-). 이름은 js/data.js MONSTERS의 art와 같다
  ...trio('mush', B.mush, M.hop, [60, 58, 30, 46], 22, { cap: TINT }),
  ...trio('boar', k => B.quad('boar', k), B.gait, [76, 62, 38, 46], 22, { fur: TINT, mane: R('#4a3440'), snout: R('#d8908a') }, null, 1.15),
  ...trio('wolf', k => B.quad('wolf', k), B.gait, [84, 72, 42, 52], 28, { fur: TINT, mane: R('#d4d8e4'), horn: R('#9ad8f0'), glow: R('#7af0ff') }, { fur: R('#6a86b8'), mane: RAMPS.white, horn: R('#8adcf8') }, 1.2, 2.7),
  ...trio('spider', B.spider, B.gait, [84, 68, 42, 48], 20, { fur: TINT, mark: R('#e8c050') }, { fur: R('#5a4a7a'), mark: R('#9ae05a') }),
  ...trio('scorpion', B.scorpion, B.gait, [88, 76, 44, 54], 24, { shell: TINT, mark: R('#f0b040') }),
  ...trio('ghost', B.ghost, B.gait, [64, 72, 32, 58], 32, { cloth: TINT, glow: R('#8affd8') }, null, 1.1),
  ...trio('wisp', B.wisp, B.gait, [64, 74, 32, 58], 30, { ice: TINT, glow: R('#8ab4e8') }, null, 1.1),
  ...trio('golem', B.golem, B.gait, [84, 84, 42, 64], 30, { stone: TINT, glow: R('#ffc850'), gem: R('#e8a848') }, { stone: R('#6a6a88'), glow: R('#ff9af0'), gem: R('#d070f0') }, 1.4, 3),
  ...trio('treant', B.treant, B.gait, [84, 92, 42, 74], 36, { leaf: TINT, glow: R('#ffe070'), wood: R('#8a6248') }, { leaf: R('#4a6ac0'), glow: R('#a0f0ff'), wood: R('#7a6a78') }, 1.4, 2.9),
  ...trio('drake', B.drake, B.gait, [112, 96, 56, 70], 36, { scale: TINT, wing: R('#e0a050'), glow: R('#ffd060') }, { scale: R('#4a3a5e'), wing: R('#b0304a'), glow: R('#ff6a4a') }, 1.2, 2.6),
  'lizard': mon('mon:lizard', { ...MON, ...liz, k: .95, top: 25 }, ['club', 'slash', 0], { skin: TINT, frill: R('#d8603a') }),
  'lizard-mini': mon('mon:lizard:mini', { ...MON, ...liz, bulk: 1.2, armR: 1.2, k: 1.7, pauldron: 1.1, pauldronMat: 'bone', cape: 'fur', capeTrim: 'fur', capeLen: 11, top: 45 }, ['club', 'slash', 0], { skin: TINT, frill: R('#d8603a') }),
  'imp': mon('mon:imp', { ...MON, ...imp, k: .86, top: 24 }, ['club', 'slash', 0], { skin: TINT, wing: R('#8a3048'), glow: R('#ffb040') }, FIRE),
  'imp-mini': mon('mon:imp:mini', { ...MON, ...imp, bulk: 1.15, k: 1.6, pauldron: 1, pauldronMat: 'dark', top: 44 }, ['club', 'slash', 0], { skin: TINT, wing: R('#8a3048'), glow: R('#ffb040') }, FIRE),
  'boss-imp': mon('mon:imp:boss', { ...MON, ...imp, bulk: 1.5, arm: 1.15, armR: 1.5, leg: 1.35, k: 2.15, head: both(B.impHead, B.boneCrown), pauldron: 1.35, pauldronMat: 'dark', cape: 'cloth', capeLen: 14, top: 64 }, ['club', 'slash', 0], { skin: R('#b03a34'), wing: R('#5a2440'), cloth: R('#3a2438'), glow: R('#ffa030') }, FIRE),
  'knight': mon('mon:knight', { ...MON, ...kni, k: .98, top: 27 }, ['guard', 'slash', 0], { steel: TINT, cloth: R('#8a2a3a'), glow: R('#ff5a4a') }),
  'knight-mini': mon('mon:knight:mini', { ...MON, ...kni, head: B.helm(1), bulk: 1.2, k: 1.7, cape: 'cloth', capeLen: 13, top: 47 }, ['guard', 'slash', 0], { steel: TINT, cloth: R('#8a2a3a'), glow: R('#ff5a4a') }),
  'boss-knight': mon('mon:knight:boss', { ...MON, ...kni, head: B.helm(1), bulk: 1.45, arm: 1.15, armR: 1.45, leg: 1.4, k: 2.15, pauldron: 1.4, cape: 'cloth', capeLen: 15, gear: null, weapon: B.greatsword(28, 3.6), top: 66 }, ['sword', 'slash', 1], { steel: R('#4c4a68'), blade: R('#a07ad8'), cloth: R('#6a1a3a'), glow: R('#d070ff') }, ['#3a1a5a', '#8a4ac8', '#d8a0ff', '#ffffff']),
  'skel': mon('mon:skel', { ...MON, ...bony, head: both(M.skullHead, B.kettle), gear: B.shield(.9), k: .95, top: 25 }, ['club', 'slash', 0], { cap: TINT, steel: TINT, eye: R('#ff6a4a') }),
  'skel-mini': mon('mon:skel:mini', { ...MON, ...bony, head: both(M.skullHead, B.kettle, H.horns('bone', .9)), gear: B.shield(1), bulk: 1.15, k: 1.7, cape: 'cloth', capeLen: 12, top: 46 }, ['club', 'slash', 0], { cap: TINT, steel: TINT, cloth: R('#5a3a5a'), eye: R('#ff6a4a') }),
  'boss-skel': mon('mon:skel:boss', { ...MON, ...bony, head: both(M.skullHead, B.boneCrown), bulk: 1.45, arm: 1.15, armR: 1.2, leg: 1.1, k: 2.15, pauldron: 1.3, pauldronMat: 'steel', scarf: 'fur', cape: 'cloth', capeLen: 15, weapon: B.greatsword(26, 3.2), top: 64 }, ['sword', 'slash', 1], { cloth: R('#4a2a6a'), steel: R('#6a6488'), fur: R('#8a7aa0'), blade: R('#8ae0b0'), eye: R('#6affb0') }, ['#1a5a4a', '#3ac08a', '#a0ffd0', '#ffffff']),

  // 61레벨부터 나오는 몬스터 (beasts2.mjs)
  ...trio('crab', D.crab, B.gait, [92, 72, 46, 52], 24, { shell: TINT, mark: R('#f0a0a0') }, { shell: R('#c8503a'), mark: R('#ff9ab0') }, 1.05, 2.8),
  ...trio('jelly', D.jelly, B.gait, [64, 72, 32, 56], 30, { jelly: TINT, glow: R('#a0d8f0') }, null, 1.15),
  ...trio('serpent', D.serpent, B.gait, [80, 78, 38, 58], 33, { scale: TINT, mark: R('#e8c858'), frill: R('#b8584a') }, { scale: R('#2a6a9a'), mark: R('#6af0e0'), frill: R('#7a4ac0') }, 1.15, 2.7),
  ...trio('beetle', D.beetle, B.gait, [80, 70, 40, 50], 22, { shell: TINT, mark: R('#e8c060') }, null, 1.15),
  ...trio('bird', D.bird, B.gait, [96, 88, 48, 64], 34, { feather: TINT, mark: R('#4a4460') }, { feather: R('#4a6ac8'), mark: R('#ffd860'), glow: R('#ffe870') }, 1.1, 2.5),
  ...trio('plant', D.plant, B.gait, [84, 84, 42, 60], 36, { cap: TINT, petal: TINT, leaf: R('#4f9a48'), mark: R('#f0d060') }, { cap: R('#8a2a6a'), petal: R('#f06a9a'), leaf: R('#3f8a58'), mark: R('#ffe070') }, 1.15, 2.7),
  ...trio('eyeball', D.eyeball, B.gait, [72, 80, 36, 60], 34, { skin: TINT, glow: R('#f0b040') }, { skin: R('#4a3a6a'), glow: R('#ff5a7a') }, 1.1, 2.7),
  ...folk('mummy', { body: 'leather', chest: 'cloth', chestDec: D.wrapped, sleeve: 'cloth', fore: 'cloth', legMat: 'cloth', boot: 'cloth', hand: 'cloth', headMat: 'cloth', belt: 'gold', head: D.mummyHead, weapon: H.rusty }, ['club', 'slash', 0], .97, 25, { cloth: TINT, glow: R('#70f0c0'), mark: R('#3a5aa8'), gold: R('#d8a848') }, { cloth: R('#c8b488'), blade: R('#f0d070') }, { weapon: B.greatsword(25, 2.8), pauldronMat: 'gold' }),
  ...folk('minotaur', { body: 'leather', chest: 'skin', sleeve: 'skin', fore: 'leather', hand: 'skin', legMat: 'fur', boot: 'fur', belt: 'gold', headMat: 'skin', bulk: 1.2, armR: 1.25, skirt: { h: 6, r: 5.8, mat: 'cloth' }, head: D.bullHead, weapon: D.axe }, ['sword', 'slash', 1], 1.08, 28, { skin: TINT, fur: R('#4e3a34'), snout: R('#d8a090'), cloth: R('#7a2a2a') }, { skin: R('#7a4238'), fur: R('#3a2430'), cloth: R('#a83a2a'), blade: R('#f0a860') }, { pauldronMat: 'gold' }),
  ...folk('gargoyle', { body: 'leather', chest: 'stone', sleeve: 'stone', fore: 'stone', hand: 'stone', legMat: 'stone', boot: 'stone', belt: 'dark', headMat: 'stone', head: D.gargHead, weapon: B.spear }, ['club', 'slash', 0], 1, 27, { stone: TINT, glow: R('#ffb040'), frill: R('#6a5a78') }, { stone: R('#3c4676'), glow: R('#8af0ff'), blade: R('#a0e8ff') }, { cape: null, pauldronMat: 'stone' }),
  ...folk('clockwork', { body: 'plate', chest: 'brass', legMat: 'dark', boot: 'brass', hand: 'steel', fore: 'brass', sleeve: 'dark', headMat: 'steel', pauldron: 1, pauldronMat: 'brass', head: D.gearHead, weapon: D.wrench }, ['club', 'slash', 0], 1, 27, { brass: TINT, cloth: R('#5a4a4a'), glow: R('#7af0e0') }, { brass: R('#b8763a'), glow: R('#ff8a4a'), cloth: R('#6a3a2a') }, { cape: null, pauldronMat: 'gold' }),
  ...folk('lich', { body: 'robe', front: 'cloth2', scarf: 'cloth2', headMat: 'bone', hand: 'bone', head: D.lichHead, weapon: D.darkStaff }, ['staff', 'cast', 0], 1, 27, { cloth: TINT, cloth2: R('#3a2c3c'), glow: R('#ff6a7a') }, { cloth: R('#8a1f3a'), cloth2: R('#e0b050'), glow: R('#ff7a8a') }, { pauldronMat: 'gold' }),
  ...folk('ogre', { body: 'leather', chest: 'skin', sleeve: 'skin', fore: 'leather', hand: 'skin', legMat: 'skin', boot: 'leather', belt: 'fur', headMat: 'skin', bulk: 1.42, armR: 1.4, arm: 1.08, leg: 1.2, skirt: { h: 6, r: 5.4, mat: 'fur' }, head: D.ogreHead, weapon: D.maul }, ['club', 'slash', 0], 1.1, 28, { skin: TINT, fur: R('#6a5040'), hair: R('#3a2430') }),
  ...folk('seraph', { body: 'plate', legMat: 'white', boot: 'steel', hand: 'steel', headMat: 'steel', pauldron: true, head: D.seraphHelm, weapon: B.greatsword(20, 2), gear: C.wings('white', .9, 4) }, ['sword', 'slash', 0], 1, 28, { steel: TINT, cloth: R('#e8e0f0'), glow: R('#7ae8ff') }, { steel: R('#e8d8a0'), cloth: R('#5a7ad8'), blade: R('#fff0a0') }, { gear: all(C.wings('white', 1.35, 6), C.sunCrown(11, 14, 6), C.chestGem, C.tabard('white')), weapon: B.greatsword(28, 3) }),
  'boss-end': mon('mon:end:boss', { ...MON, body: 'plate', legMat: 'dark', boot: 'steel', hand: 'steel', headMat: 'dark', bulk: 1.5, arm: 1.15, armR: 1.5, leg: 1.4, k: 2.3, pauldron: 1.45, cape: 'cloth', capeTrim: 'gem', capeLen: 17, head: all(B.helm(1), C.spikedCrown('gem', 9, 8), C.sunCrown(12, 16, 7)), gear: all(C.wings('dark', 1.35, 6), C.shoulderSpikes('gem', 1.3, 2), C.chestGem, C.tabard('cloth', 'gem')), weapon: B.greatsword(30, 3.8), top: 72 }, ['sword', 'slash', 1], { steel: R('#3a3458'), dark: R('#2e2848'), cloth: R('#4a1648'), gem: R('#ff5a9a'), glow: R('#ff8ac0'), blade: R('#ff8ab8'), gold: R('#c8508a') }, ['#4a0a4a', '#c02a7a', '#ff8ac0', '#ffffff']),
  // 시공의 틈 (rift.mjs)
  ...trio('shard', T.shard, B.gait, [72, 78, 36, 60], 32, { ice: TINT, glow: R('#ff8ad8') }, { ice: R('#5a4ac8'), glow: R('#7af0ff'), gold: R('#d8c8ff') }, 1.4, 2.7),
  'boss-dial': mon('mon:dial:boss', { ...MON, body: 'plate', legMat: 'dark', boot: 'steel', hand: 'steel', headMat: 'steel', bulk: 1.45, arm: 1.15, armR: 1.45, leg: 1.4, k: 2.25, pauldron: 1.4, pauldronMat: 'gold', cape: 'cloth', capeTrim: 'gold', capeLen: 13, head: T.dialHead, gear: all(T.brokenDial, C.chestGem, C.tabard('cloth', 'gold')), weapon: T.hourBlade, top: 70 }, ['sword', 'slash', 1], { steel: R('#4a5a80'), dark: R('#2a2c48'), cloth: R('#3a2a6a'), gold: R('#d8a848'), dial: R('#f0e6c8'), gem: R('#7af0ff'), glow: R('#7af0ff'), blade: R('#a8b8e8') }, ['#2a3a8a', '#5a8ae0', '#a0f0ff', '#ffffff']),
  // 페어리: fairy-속성-등급(0 Normal ~ 5 Mythic)
  ...FAIRY_SPECS,
  // 의상: fit-콘셉트-직업-갈래
  ...fitSpecs(),
};
export { weapon };
