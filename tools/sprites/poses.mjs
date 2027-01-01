// 스킬의 뜻에 맞춰 고르는 동작. 기본 공격의 세 동작(human.mjs의 ATK, moves.mjs)에 없는 자세만 여기에 더한다.
// 게임은 스킬의 pose(js/data.js의 poseOf)를 낱말로 넘기고, WORDS가 드는 법마다 어느 동작인지 알려 준다: 0 첫 동작, 1과 2 moves.mjs, 3부터 EXTRA의 차례
//   down 내려찍기, spin 한 바퀴 돌기, up 올려 치기, point 찌르거나 내밀기, raise 높이 들기, shout 외치거나 연주하기, stomp 발로 내리밟기(격투가의 권갑만)
// 형식은 moves.mjs와 같다. 낱말을 더하면 드는 법마다 WORDS에도 적는다(없는 낱말은 첫 동작)
import { rows } from './moves.mjs';
const T = Math.PI * 2;
const CROUCH = { hip: [0, 10.6, -1], fl: [2.8, 0, 2.8], fr: [-3, 0, -2.6], sway: -.3 }, AIR = { fl: [2.4, 2.6, 3.6, .2], fr: [-2.6, 4.4, -2.8, .7], cape: [0, 7, -4], flut: 4, shout: 1 }, WIDE = { hip: [0, 10.4, 2.2], fl: [3, 0, 6], fr: [-3.2, 0, -4.4], cape: [0, 5, -6], flut: 3, sway: .8, shout: 1 };
const LUNGE = { hip: [0, 9.8, 4], fl: [2.8, 0, 8], fr: [-3, 0, -5.4], cape: [0, 6, -8], flut: 4, sway: 1, shout: 1 }, STAND = { fl: [2.8, 0, 1.8], fr: [-3, 0, -1.6], lean: -.06, hy: .05, hp: .12 };
// 높이 들기: 웅크렸다가 몸을 펴며 든다. a 드는 중, b 다 든 손, 나머지는 드는 법마다의 값
const raise = (s, a, b, back) => ({ f: [{ ...CROUCH, twist: 0, lean: .12, ...s }, { ...STAND, hip: [0, 12.4, 0], twist: 0, cape: [0, 2, -2], flut: 1.5, ...a }, { ...STAND, hip: [0, 13.6, .4], twist: -.06, cape: [0, 6, -4], flut: 4, shout: 1, ...b }, { ...STAND, hip: [0, 13.8, .4], twist: -.06, cape: [0, 7, -4], flut: 4.6, shout: 1, ...b, hr: [b.hr[0], b.hr[1] + .6, b.hr[2]] }, { ...STAND, hip: [0, 12.8, 0], twist: -.06, lean: 0, cape: [0, 3, -2], flut: 2, ...a }], ...(back && { b: back }) });
const spin = (k, left) => ({ f: [{ ...CROUCH, twist: -.6, hr: [-8, 4, 0], blade: [-.9, .1, -.4], ...k[0] }, { spin: -1.9, lift: 2, twist: -.5, hr: [-9, 5, 2], blade: [-1, .05, .1], ...k[1] }, { spin: -T * .78, lift: 3, twist: -.3, hr: [-8.6, 5, 4.4], blade: [-1, 0, .3], shout: 1, cape: [0, 7, -5], ...k[2] }, { ...WIDE, twist: .45, lean: .2, hr: [-3, 4, 8.6], blade: [.25, -.1, 1], ...k[3] }, { twist: .3, hr: [-3.6, 3, 7], blade: [.2, -.1, 1], ...k[4] }], b: [{}, {}, {}, { blade: [-.6, -.1, .75], hr: [-5.4, 4, 7.4] }, { blade: [-.7, .05, .6], hr: [-6, 3, 6] }], ring: 1, ...(left && { left }) });
const thrust = (hl) => ({ f: [{ twist: -.5, hr: [-7.6, 5, -1], blade: [-.1, .1, 1], ...hl[0] }, { ...CROUCH, twist: -.75, hr: [-7.8, 5.4, -3], blade: [-.05, .05, 1], ...hl[1] }, { ...LUNGE, twist: .55, lean: .26, hr: [-3, 6, 10], blade: [.05, .05, 1], ...hl[2] }, { ...LUNGE, twist: .65, lean: .3, hr: [-3, 6, 10.6], blade: [.05, .05, 1], ...hl[3] }, { twist: .2, lean: .1, hr: [-5, 4, 6], blade: [-.05, 0, 1], ...hl[4] }], b: [{}, {}, { hr: [-5.4, 6, 9], blade: [-.25, .1, 1] }, { hr: [-5.4, 6, 9.6], blade: [-.25, .1, 1] }, {}] });
const smash = (hl = []) => ({ f: [{ ...CROUCH, twist: -.3, lean: .1, hr: [-5, 9, 4], blade: [-.4, .9, -.2], ...hl[0] }, { ...AIR, lift: 7, twist: -.15, lean: -.2, hr: [-2, 14, 2], blade: [-.1, .7, -.8], ...hl[1] }, { ...AIR, lift: 3, twist: .1, lean: .3, hr: [-2, 7, 8], blade: [.1, .25, 1], ...hl[2] }, { ...WIDE, twist: .2, lean: .42, hr: [-1.4, 3, 8.4], blade: [.1, -.35, 1], ...hl[3] }, { hip: [0, 11.6, 1.6], twist: .1, lean: .22, hr: [-2.6, 2.6, 7.2], blade: [0, -.25, 1], ...hl[4] }], b: [{}, {}, { blade: [-.35, .3, 1] }, { blade: [-.55, -.35, .8] }, { blade: [-.55, -.25, .8] }], via: [[0, 1, .6], [0, .6, 1], [-.2, 1, .5], [-.5, .5, .8]] });
const up = { blade: [0, 1, .05] }, FREE = [{}, {}, { hl: [7, 4, -2] }, { hl: [7.2, 4, -2.6] }, {}], SHOVE = [{ hl: [4, 4.6, 5] }, { hl: [3.4, 5, 4] }, { lean: .36, twist: -.5, hl: [3.4, 6, 13], hr: [-8.4, 4, -3], blade: [-.8, .2, -.3] }, { lean: .4, twist: -.6, hl: [3.4, 6, 14], hr: [-8.6, 4, -4], blade: [-.8, .2, -.35] }, { hl: [4.4, 4.6, 7], hr: [-7.4, 3, 2], blade: [-.8, -.1, .3] }];
export const EXTRA = {
  // 한 바퀴 베기, 찌르며 내딛기, 칼을 하늘로 들기
  sword: [spin([]), thrust([]), raise({ hr: [-3, 3, 6.6], blade: [.2, .5, .8] }, { hr: [-3, 9, 6], ...up }, { hr: [-2, 15, 2.4], ...up })],
  // 내려찍기, 방패로 밀치기, 무기와 방패를 들기
  guard: [smash(Array(5).fill({ hl: [6.6, 4, 2] })), { f: thrust(SHOVE).f, b: [{}, {}, { hl: [5, 6, 9.4] }, { hl: [5, 6, 10] }, {}] }, raise({ hr: [-6, 3, 5], blade: [-.2, .5, .8], hl: [4, 3, 6] }, { hr: [-6.6, 9, 4], ...up, hl: [4.6, 5, 7] }, { hr: [-6, 15, 1.6], blade: [-.15, 1, 0], hl: [5, 7.6, 7] })],
  // 두 칼을 펴고 돌기, 두 칼을 엇갈려 들기
  daggers: [spin([{ hl: [8, 4, 0], blade2: [.9, .1, -.4] }, { hl: [9, 5, 2], blade2: [1, .05, .1] }, { hl: [8.6, 5, 3], blade2: [1, 0, .2] }, { hl: [7.6, 4, 1], blade2: [.9, 0, .2] }, { hl: [7, 3, 3], blade2: [.8, 0, .4] }], 2), raise({ hr: [-4, 3, 6], hl: [4, 3, 6], blade: [-.3, -.3, .9], blade2: [.3, -.3, .9] }, { hr: [-9, 7, 4], hl: [9, 7, 4], blade: [-.3, .9, .2], blade2: [.3, .9, .2] }, { hr: [-11, 12, 2.4], hl: [11, 12, 2.4], blade: [-.5, 1, .1], blade2: [.5, 1, .1] })],
  // 지팡이를 하늘로 들기
  staff: [raise({ hr: [-8, 3, 4.6], blade: [-.1, 1, .1], hl: [6, 2, 4] }, { hr: [-7.4, 8, 4], ...up, hl: [7, 6, 4], cast: 1 }, { hr: [-6, 15, 2], ...up, hl: [8.6, 12.4, 1.6], cast: 2.8 })],
  // 오색 붓과 먹붓: 붓끝으로 찌르기, 붓을 하늘로 들기
  brush: [thrust(FREE), raise({ hr: [-5, 3, 6], blade: [.1, .6, .7], hl: [6, 2, 4] }, { hr: [-9, 8, 4], blade: [-.25, 1, .1], hl: [7, 4, 4] }, { hr: [-10, 13.6, 2.2], blade: [-.3, 1, .05], hl: [8.6, 5, 2] })],
  // 하늘로 쏘아 올리기, 활을 높이 들기
  bow: [{ f: [{ hl: [5, 5, 7], hr: [0, 4.4, 6], draw: 1, blade: [0, .9, -.3] }, { hl: [10, 11, 7], hr: [-3.4, 5, 3], draw: 1, lean: -.24, hp: .3, blade: [0, 1, 0], tilt: .5 }, { hl: [11, 12.4, 6], hr: [-4.4, 4.4, 1], lean: -.3, hp: .34, shout: 1, blade: [0, 1, 0], tilt: .6 }, { hl: [11, 12, 6], hr: [-7, 4, -1], lean: -.3, hp: .34, shout: 1, blade: [0, 1, 0], tilt: .6 }, { hl: [7, 5, 6], hr: [-6.4, 3, 2], lean: -.06, blade: [0, 1, -.2] }].map((p, i) => ({ hip: [0, i < 1 ? 12 : 11.4, 1], fl: [2.8, 0, 4.4], fr: [-3, 0, -3.6], twist: -.1, hy: 0, ...p })), b: [{ hl: [-2, 6, 7] }, { hl: [-2.4, 10.4, 6.6] }, { hl: [-2.4, 11.4, 6.2] }, { hl: [-2.4, 11.2, 6.2] }, {}] },
    raise({ hl: [7, 3, 6], hr: [-6, 3, 4], blade: [0, 1, 0] }, { hl: [10.4, 7, 5], hr: [-6.6, 3, 2], blade: [0, 1, 0] }, { hl: [11.6, 11.6, 4], hr: [-7.4, 5, 0], blade: [0, 1, 0] })],
  // 두 주먹을 모아 내려치기, 두 주먹을 쥐고 기운 끌어올리기, 뛰어올라 발로 내리밟기
  fists: [{ f: smash([{ hr: [-4, 9, 5], hl: [3, 9, 5] }, { hr: [-2, 15, 1], hl: [2, 15, 1] }, { hr: [-1.8, 7, 9], hl: [1.8, 7, 9] }, { hr: [-1.8, 1.6, 8.8], hl: [1.8, 1.6, 8.8] }, { hr: [-4, 3, 6.6], hl: [4, 3.4, 6.6] }]).f.map((p, i) => ({ ...p, blade: i < 2 ? [0, 1, -.2] : [0, -.2, 1], blade2: i < 2 ? [0, 1, -.2] : [0, -.2, 1] })) },
    raise({ hr: [-5, 2, 5], hl: [5, 2, 5], blade: [.3, .2, 1], blade2: [-.3, .2, 1] }, { ...WIDE, hr: [-9, 3, 5], hl: [9, 3, 5], blade: [.1, 1, .3], blade2: [-.1, 1, .3] }, { ...WIDE, hip: [0, 11, 1], lean: -.1, hr: [-10.4, 5, 3.6], hl: [10.4, 5, 3.6], blade: [.15, 1, .2], blade2: [-.15, 1, .2] }),
    { f: [{ ...CROUCH, twist: -.2, lean: .14, hr: [-5, 3, 5], hl: [5, 3, 5] }, { lift: 4, hip: [0, 13.4, 0], fl: [3, 9.6, 6.4, -.5], fr: [-2.8, 1.4, -2.4, .6], twist: -.1, lean: -.2, hr: [-9, 7, 1], hl: [9, 7, 1], cape: [0, 4, -4], flut: 3 }, { lift: 2, hip: [0, 12, 1], fl: [3.2, 4, 8, -.2], fr: [-3, 1, -3, .4], lean: .1, hr: [-9, 6, 2], hl: [9, 6, 2], cape: [0, 8, -4], flut: 4.6, shout: 1 }, { ...WIDE, hip: [0, 8.8, 2.4], fl: [3.4, 0, 8.4], twist: .1, lean: .3, hr: [-8.6, 1.6, 4], hl: [8.6, 1.6, 4] }, { ...WIDE, hip: [0, 10.2, 1.8], fl: [3.2, 0, 7], twist: .05, lean: .18, hr: [-7, 2, 4.6], hl: [7, 2, 4.6], flut: 1.5 }].map((p, i) => ({ ...p, blade: [0, i % 4 ? -.3 : .3, 1], blade2: [0, i % 4 ? -.3 : .3, 1] })) }],
  // 두 팔을 벌려 머리 위로 기운 모으기
  palms: [raise({ hr: [-4, 2, 6], hl: [4, 2, 6], blade: [0, .4, .9], cast: .6 }, { hr: [-9, 7, 3], hl: [9, 7, 3], blade: [0, .8, .5], cast: 1.2 }, { hr: [-5, 15, 2], hl: [5, 15, 2], blade: [0, 1, 0], cast: 2.4 })],
  // 악기를 치켜들기. 하프는 품에 두고 손을 하늘로 든다
  lute: [raise({ hr: [-3.8, 1, 6.6], hl: [9.8, 3.6, 5], blade: [.9, .2, 0] }, { hr: [-4.6, 5, 6], hl: [7.6, 9, 4.6], blade: [.66, .75, -.1], cast: 1 }, { hr: [-3.6, 9.6, 5], hl: [5.6, 15, 3], blade: [.5, .86, -.1], cast: 2.4 })],
  harp: [raise({ hr: [-3, 3, 7], hl: [7.2, 2.4, 5], ...up }, { hr: [-6, 9, 5], hl: [7, 3, 5.4], blade: [0, 1, 0], cast: 1 }, { hr: [-6, 15, 1.6], hl: [7, 3.6, 5.6], blade: [0, 1, 0], cast: 2.6 }, Array(5).fill({ hl: [8.6, 4, 3.8] }))],
};
export const WORDS = {
  sword: { down: 2, spin: 3, up: 1, point: 4, raise: 5, shout: 5 }, guard: { down: 3, spin: 2, up: 1, point: 4, raise: 5, shout: 5 }, daggers: { down: 2, spin: 3, up: 1, point: 0, raise: 4, shout: 4 },
  staff: { down: 2, spin: 1, up: 1, point: 0, raise: 3, shout: 3 }, brush: { down: 0, spin: 2, up: 1, point: 3, raise: 4, shout: 4 }, bow: { down: 2, spin: 2, up: 3, point: 0, raise: 4, shout: 4 },
  fists: { down: 3, spin: 2, up: 1, point: 0, raise: 4, shout: 4, stomp: 5 }, palms: { down: 2, spin: 1, up: 3, point: 1, raise: 3, shout: 3 }, lute: { down: 2, spin: 1, up: 1, point: 0, raise: 3, shout: 2 }, harp: { down: 1, spin: 1, up: 1, point: 0, raise: 3, shout: 2 },
};
const kind = (hold, atk) => hold === 'staff' && atk === 'slash' ? 'brush' : hold;
// 더한 동작의 그림 줄: 앞모습 모두, 그다음 뒷모습 모두. words: 낱말마다의 동작 번호
export const skillMoves = (hold, atk, two) => rows(EXTRA[kind(hold, atk)], two), words = (hold, atk) => WORDS[kind(hold, atk)];
