// 저장: 버전 번호를 붙여 두고, 형식이 바뀌면 MIGRATE에 변환 함수를 추가한다.
import { CLASSES, newInfuse, newEntry, newGems, newFairy, towerMats, towerFrags, giveMats, allSkills, isBuff, SLOTS, BUFFS, newDay, newRune, newRift, newPow, newTemple, newHaul, newRush, newTitles, bestBar, runeOf, runeKey, slotsFor, raidForm } from './data.js';
import { convert } from './rune.js';
import { shopItem, addSpecial, toJobWeapon, oldWing, newEq, newEnh } from './items.js';
const KEY = 'fantasy-rpg-save';
export const VERSION = 44;
// 11에서 바뀐 이름. 장신구는 반지나 귀걸이가 되고, 두 손에 나눠 들던 무기는 오른손 것만 남는다
const RENAME = { acc: [['목걸이', '귀걸이'], ['팔찌', '반지']], weapon: [['검과 방패', '기사검'], ['쌍단검', '암살검'], ['망치와 방패', '전투 망치']] };
function splitGear(it) {
  for (const [a, b] of RENAME[it.slot] || []) if (it.name.endsWith(a)) it.name = it.name.slice(0, -a.length) + b;
  if (it.slot === 'acc') it.slot = it.name.endsWith('귀걸이') ? 'ear' : 'ring';
}
const MIGRATE = {
  // 1 → 2: 골드 강화를 없애고 레벨업 포인트로 바꿈. 지금 레벨만큼 포인트를 돌려준다.
  1: (s) => { const { up, ...r } = s; return { ...r, v: 2, attr: { str: 0, con: 0, dex: 0, int: 0, wis: 0 }, pts: (s.lv - 1) * 5 }; },
  // 2 → 3: 장비와 소지품 추가
  2: (s) => ({ ...s, v: 3, eq: { weapon: -1, armor: -1 }, bag: { hp: 3, mp: 1, atkS: 0, defS: 0 } }),
  // 3 → 4: 스킬트리와 전직. 이미 열려 있던 스킬은 1레벨로 배운 상태가 되고, 나머지 스킬포인트를 돌려준다.
  3: (s) => {
    const own = [1, 3, 6, 10].map((lv, i) => [lv, '1a' + i]).filter(([lv]) => s.lv >= lv).map(([, id]) => id);
    return { ...s, v: 4, job: -1, sk: Object.fromEntries(own.map(id => [id, 1])), sp: Math.max(0, s.lv - own.length), bar: Array.from({ length: 6 }, (_, i) => own[i] || null) };
  },
  // 4 → 5: 장비를 상점 번호가 아니라 등급이 있는 장비로 저장, 장비 가방 추가
  4: (s) => ({ ...s, v: 5, eq: { weapon: shopItem(s.cls, 'weapon', s.eq.weapon), armor: shopItem(s.cls, 'armor', s.eq.armor) }, inv: [], hunt: false }),
  // 5 → 6: 이미 가진 Epic 이상 무기의 둘째 옵션부터를 특수 효과로 바꾼다
  5: (s) => { for (const it of [s.eq.weapon, ...s.inv]) addSpecial(it); return { ...s, v: 6 }; },
  // 6 → 7: 장신구 칸 추가. 이미 2차 전직을 했으면 가진 무기를 직업 무기로 바꾼다
  6: (s) => { for (const it of [s.eq.weapon, ...s.inv]) toJobWeapon(it, s.cls, s.job); return { ...s, v: 7, eq: { ...s.eq, acc: null } }; },
  // 7 → 8: 3차 전직(2차 뒤로 전직한 횟수) 추가
  7: (s) => ({ ...s, v: 8, adv: 0 }),
  // 8 → 9: 무한의 탑에서 깬 최고 층 추가
  8: (s) => ({ ...s, v: 9, tower: 0 }),
  // 9 → 10: 요일 던전. 속성석, 속성 힘, 던전 기록 추가
  9: (s) => ({ ...s, v: 10, gem: newGems(), elem: { fire: 0, water: 0, wind: 0, earth: 0, light: 0, dark: 0 }, dg: { day: '', n: {}, best: {}, auto: true, skip: '' } }),
  // 10 → 11: 장비 칸을 11개로 늘리고 칸 강화와 강화석을 추가. 가진 장비의 등급, 수치, 옵션, 잠금은 그대로 둔다
  10: (s) => {
    const { acc, ...eq } = s.eq;
    for (const it of [eq.weapon, acc, ...s.inv]) if (it) splitGear(it);
    return { ...s, v: 11, eq: { ...newEq(), ...eq, ...(acc ? { [acc.slot + 1]: acc } : {}) }, enh: newEnh(), bag: { ...s.bag, stone: s.bag.stone || 0 } };
  },
  // 11 → 12: 전직을 20·50·80·120레벨의 1~4차로 바꿈. 처음 직업의 스킬 id는 1x에서 0x로 옮긴다.
  // 이미 갈래를 고른 캐릭터는 레벨이 모자라도 갈래와 차수, 배운 스킬을 그대로 두고, 건너뛴 1차의 스킬포인트 3을 준다.
  11: ({ adv, ...s }) => {
    const id = (k) => k && k.replace(/^1/, '0'), own = s.job >= 0;
    return { ...s, v: 12, tier: own ? 2 + adv : 0, sk: Object.fromEntries(Object.entries(s.sk).map(([k, n]) => [id(k), n])), bar: s.bar.map(id), sp: s.sp + (own ? 3 : 0) };
  },
  // 12 → 13: 페어리 추가
  12: (s) => ({ ...s, v: 13, fairy: newFairy() }),
  // 13 → 14: 무한의 탑 자동 도전
  13: (s) => ({ ...s, v: 14, tw: { auto: true, skip: '', stuck: null } }),
  // 14 → 15: 탑의 5층마다 강화석과 속성석 추가. 이미 깬 층의 몫을 한 번에 준다. 탑과 던전에서 직접 나간 뒤 쉬는 것은 날짜가 아니라 시각으로 바꾼다. gift: 시작할 때 알리고 저장하지 않는다
  14: (s) => {
    const r = { ...s, v: 15, bag: { ...s.bag }, gem: structuredClone(s.gem), tw: { ...s.tw, skip: 0, stuck: null }, dg: { ...s.dg, skip: 0 } }, gift = { f: s.tower, stone: 0, gem: 0 };
    for (let f = 1; f <= s.tower; f++) { const m = towerMats(f); if (!m) continue; giveMats(r, m); gift.stone += m.stone; for (const e in m.gem) gift.gem += m.gem[e]; }
    return gift.stone ? { ...r, gift } : r;
  },
  // 15 → 16: 주문서의 남은 시간(초)을 저장
  15: (s) => ({ ...s, v: 16, scr: { atkS: 0, defS: 0 } }),
  // 16 → 17: 스킬 초기화권. 이미 100, 150레벨을 넘은 캐릭터도 받는다
  16: (s) => ({ ...s, v: 17, rst: { used: 0, seen: 0 } }),
  // 17 → 18: 버프 칸을 따로 둔다. 배운 버프는 모두 버프 칸으로 가고, 공격 칸에 버프가 있던 자리는 올리지 못했던 공격 스킬로 채운다(높은 차수부터)
  17: (s) => {
    const own = allSkills(s.cls, s.job, s.tier).filter(k => k.kind === 'a' && s.sk[k.id]), buffs = own.filter(isBuff).map(k => k.id), bar = s.bar.slice(0, SLOTS);
    const rest = own.filter(k => !isBuff(k) && !bar.includes(k.id)).map(k => k.id);
    return { ...s, v: 18, mute: [], bar: [...bar.map(id => buffs.includes(id) ? rest.pop() || null : id), ...Array.from({ length: BUFFS }, (_, i) => buffs[i] || null)] };
  },
  // 18 → 19: 일일 임무와 칭호
  18: (s) => ({ ...s, v: 19, day: newDay(), title: '' }),
  // 19 → 20: 각인석. 이미 50레벨을 넘었으면 열린 칸만큼 가루를 받는다(rune.js의 newRuneSlots)
  19: (s) => ({ ...s, v: 20, rune: newRune() }),
  // 20 → 21: 입은 의상
  20: (s) => ({ ...s, v: 21, fit: '' }),
  // 21 → 22: 권능석과 봉인된 신전
  21: (s) => ({ ...s, v: 22, pow: newPow(), tp: newTemple() }),
  // 22 → 23: 시공의 틈. 이미 키운 캐릭터도 첫날 몫부터 받는다
  22: (s) => ({ ...s, v: 23, rift: newRift() }),
  // 23 → 24: 각인석을 직업 계열마다 따로 둔다. 모은 돌의 레벨과 수를 그대로 계열의 돌로 바꾸고 끼운 칸과 스킬 칸도 채워 둔다(rune.js의 convert). 바뀐 돌은 한 번씩 다른 돌과 맞바꿀 수 있다. runeNew: 시작할 때 알리고 저장하지 않는다
  23: (s) => {
    const r = { ...s, v: 24, rune: structuredClone(s.rune) }, map = convert(r), key = (id) => id?.startsWith('x:') ? map[id.slice(2)] && runeOf(map[id.slice(2)]).skill ? runeKey(map[id.slice(2)]) : null : id;
    const fits = (k, i) => { const [a, z] = slotsFor(k); return i >= a && i < z; }, own = allSkills(s.cls, s.job, s.tier).filter(k => k.kind === 'a' && s.sk[k.id]).reverse(), was = s.bar.map((id, i) => id?.startsWith('x:') ? i : -1);
    r.bar = s.bar.map((id, i) => { const k = key(id); return k && k !== id && !fits(runeOf(k.slice(2)).skill, i) ? null : k; });
    const worn = () => r.rune.on.find(id => id && runeOf(id).skill && !r.bar.includes(runeKey(id)));
    for (const i of was) if (i >= 0 && !r.bar[i]) { const id = r.rune.on.find(id => id && runeOf(id).skill && !r.bar.includes(runeKey(id)) && fits(runeOf(id).skill, i)); r.bar[i] = id ? runeKey(id) : own.find(k => fits(k, i) && !r.bar.includes(k.id))?.id || null; }
    for (let id; (id = worn());) { const i = r.bar.findIndex((v, i) => !v && fits(runeOf(id).skill, i)); if (i < 0) break; r.bar[i] = runeKey(id); }
    r.mute = (s.mute || []).map(key).filter(Boolean); if (r.rune.swap.length) r.runeNew = true; return r;
  },
  // 24 → 25: 연계는 앞 스킬만 칸에 있으면 저절로 이어진다. 칸에 있던 뒤쪽 연계 스킬의 자리를, 배우고도 못 올린 공격 스킬로 바꿔 준다(높은 차수부터. 더 없으면 그대로 둔다)
  24: (s) => {
    const own = allSkills(s.cls, s.job, s.tier).filter(k => k.kind === 'a' && s.sk[k.id]), by = Object.fromEntries(own.map(k => [k.id, k])), trails = (k) => !!k?.link && (s.bar.includes(k.from) || trails(by[k.from]));
    const spare = own.filter(k => !isBuff(k) && !s.bar.includes(k.id) && !trails(k)).reverse();
    return { ...s, v: 25, bar: s.bar.map(id => trails(by[id]) && spare.length ? spare.shift().id : id) };
  },
  // 25 → 26: 세트 장비가 역할마다 나뉨. 이미 가진 것은 그대로 두고, 하나마다 한 번 다른 세트로 바꿀 수 있게 표시한다(free). setNew: 시작할 때 알리고 저장하지 않는다
  25: (s) => { const l = [...Object.values(s.eq), ...s.inv].filter(it => it?.set); for (const it of l) it.free = 1; return { ...s, v: 26, ...(l.length ? { setNew: true } : {}) }; },
  // 26 → 27: 버프 칸을 6개로 늘리고, 군악사의 3차와 4차 첫 스킬이 공격에서 연주로 바뀌었다. 공격 칸에 있던 것은 버프 칸으로 옮기고 그 자리에는 같은 차수의 다음 공격을 올린다. 찍은 스킬 레벨은 그대로다
  26: (s) => {
    const own = allSkills(s.cls, s.job, s.tier).filter(k => k.kind === 'a' && s.sk[k.id]), by = Object.fromEntries(own.map(k => [k.id, k])), bar = Array.from({ length: SLOTS + BUFFS }, (_, i) => s.bar[i] || null);
    for (let i = 0; i < SLOTS; i++) {
      const k = by[bar[i]]; if (!k || !isBuff(k)) continue;
      const to = bar.findIndex((v, j) => j >= SLOTS && !v), nx = own.find(n => n.prev === k.id && !isBuff(n) && !bar.includes(n.id)) || own.findLast(n => !isBuff(n) && !n.link && !bar.includes(n.id)); if (to >= 0) bar[to] = k.id; bar[i] = nx?.id || null;
    }
    for (const k of own) if (isBuff(k) && !bar.includes(k.id)) { const to = bar.findIndex((v, j) => j >= SLOTS && !v); if (to >= 0) bar[to] = k.id; }
    return { ...s, v: 27, bar };
  },
  // 27 → 28: 흑마법사가 정령술사로 바뀌었다. 레벨, 장비, 능력치, 각인석은 그대로 두고 찍은 스킬포인트를 모두 돌려준다. 칸에는 첫 스킬과 각인 스킬만 남는다. 전용 무기와 왼손 장비는 이름만 바뀐다. spiritNew: 시작할 때 알리고 저장하지 않는다
  27: (s) => {
    const names = [['해골 지팡이', '정령 지팡이'], ['마지막 왕의 두개골', '네 왕이 맺은 약속'], ['금지된 마도서', '정령의 서'], ['이름을 지운 책', '네 이름이 적힌 책']];
    for (const it of [...Object.values(s.eq), ...s.inv]) if (it?.name) for (const [a, b] of names) it.name = it.name.replace(a, b);
    if (s.cls !== 'mage' || s.job !== 1) return { ...s, v: 28 };
    // 빛의 정령과 어둠의 정령은 예전 돌(마력 폭주, 공허의 창)과 같은 칸을 쓰니 자리가 그대로다
    const bar = s.bar.map(id => id === '0a0' || id?.startsWith('x:') ? id : null); if (!bar.includes('0a0')) { const i = bar.indexOf(null); if (i >= 0 && i < SLOTS) bar[i] = '0a0'; }
    return { ...s, v: 28, sp: s.sp + Object.values(s.sk).reduce((a, b) => a + b, 0) - 1, sk: { '0a0': 1 }, bar, mute: (s.mute || []).filter(id => id.startsWith('x:')), spiritNew: true };
  },
  // 28 → 29: 꺼 둔 동안의 보상을 정하는 최근 사냥의 벌이
  28: (s) => ({ ...s, v: 29, haul: newHaul() }),
  // 29 → 30: 정령을 부르는 스킬(각인석의 어둠의 정령도)이 공격 칸에서 버프 칸으로 갔고, 버프 칸이 7개가 됐다. 비는 공격 칸에는 배우고도 못 올린 공격 스킬을 올린다(높은 차수부터. 저절로 이어지는 연계는 칸이 필요 없다)
  29: (s) => {
    const own = allSkills(s.cls, s.job, s.tier).filter(k => k.kind === 'a' && s.sk[k.id]), by = Object.fromEntries(own.map(k => [k.id, k])), bar = Array.from({ length: SLOTS + BUFFS }, (_, i) => s.bar[i] || null), of = (id) => id?.startsWith('x:') ? runeOf(id.slice(2), s.job)?.skill : by[id];
    const move = (id) => { const to = bar.findIndex((v, j) => j >= SLOTS && !v); if (to >= 0) bar[to] = id; };
    for (let i = 0; i < SLOTS; i++) { const id = bar[i], k = of(id); if (!k || !isBuff(k)) continue; bar[i] = own.findLast(n => !isBuff(n) && !n.link && !bar.includes(n.id))?.id || null; move(id); }
    for (const k of own) if (isBuff(k) && !bar.includes(k.id)) move(k.id);
    return { ...s, v: 30, bar };
  },
  // 30 → 31: 2차 뒤 한 번 쓰는 능력치 초기화. 이미 2차를 넘은 캐릭터도 받는다
  30: (s) => ({ ...s, v: 31, rst: { ...s.rst, attr: 0 } }),
  // 31 → 32: 기사의 스킬이 방어력으로 계산되어 힘이 덜 중요해졌다. 그 전에 능력치 초기화를 쓴 기사에게만 한 번 더 준다
  31: (s) => ({ ...s, v: 32, rst: s.cls === 'warrior' && s.job === 0 && s.tier >= 2 && s.rst.attr === 2 ? { ...s.rst, attr: 0 } : s.rst }),
  // 32 → 33: 날개
  32: (s) => ({ ...s, v: 33, wing: { g: 0, f: 0, own: [], on: '', hide: false } }),
  // 33 → 34: 연계가 한 차수 안이 아니라 전직마다 이어진다(js/links.js). 찍은 스킬은 그대로 두고, 공격 칸에는 이어지는 연계의 첫 스킬을 센 것부터 올린다. 그대로 둘 수 있는 것은 제자리에 둔다. linkNew: 시작할 때 알리고 저장하지 않는다
  33: (s) => {
    const stay = (id, i) => i >= SLOTS || id?.startsWith('x:'), free = s.bar.slice(0, SLOTS).filter((id, i) => !stay(id, i)).length, best = bestBar(s.cls, s.job, s.tier, s.sk, free);
    const bar = s.bar.map((id, i) => stay(id, i) || best.includes(id) ? id : null), rest = best.filter(id => !bar.includes(id));
    for (let i = 0; i < SLOTS && rest.length; i++) if (!bar[i]) bar[i] = rest.shift();
    return { ...s, v: 34, bar, ...(s.tier > 0 ? { linkNew: true } : {}) };
  },
  // 34 → 35: 스킬 초기화권을 140레벨에만 준다. 100, 150레벨에서 이미 받은 것은 남는다
  34: (s) => ({ ...s, v: 35, rst: { ...s.rst, old: [100, 150].filter(v => s.lv >= v).length } }),
  // 35 → 36: 130레벨부터의 세트 장비 이름 앞에 조각과 같은 말(강화된, 타락한)이 붙는다
  35: (s) => { for (const it of [...Object.values(s.eq), ...s.inv]) if (it?.set) it.name = `${raidForm(it.lv).pre} ${it.name}`.trim(); return { ...s, v: 36 }; },
  // 36 → 37: 각인석 조각과 권능석 조각. 전부터 있던 각인석의 dust는 이름만 가루가 됐다
  36: (s) => ({ ...s, v: 37, rune: { ...s.rune, frag: 0 }, pow: { ...s.pow, frag: 0 } }),
  // 37 → 38: 조각이 생기기 전에 깬 탑의 층만큼 조각을 준다. 37에서 오른 층의 몫은 이미 받았으니(탑은 두 조각을 똑같이 준다) 둘 다 가진 만큼을 뺀다. fragNew: 시작할 때 알리고 저장하지 않는다
  37: (s) => {
    const n = Math.max(0, towerFrags(s.tower) - Math.min(s.rune.frag, s.pow.frag)); if (!n) return { ...s, v: 38 };
    return { ...s, v: 38, rune: { ...s.rune, frag: s.rune.frag + n }, pow: { ...s.pow, frag: s.pow.frag + n }, fragNew: { f: s.tower, n } };
  },
  // 38 → 39: 속성석으로 무기에 입히는 속성
  38: (s) => ({ ...s, v: 39, inf: newInfuse() }),
  // 39 → 40: 보스 연속전 기록을 캐릭터마다 둔다. 함께 쓰던 기록은 js/rush.js의 splitRush가 한 캐릭터에게 옮긴다
  39: (s) => ({ ...s, v: 40, rush: newRush() }),
  // 40 → 41: 레이드와 원정 던전의 입장 횟수를 캐릭터마다 센다. 함께 세던 횟수는 누가 썼는지 몰라 모두 새로 시작한다
  40: (s) => ({ ...s, v: 41, ent: newEntry() }),
  // 41 → 42: 보스 연속전 자동 진행
  41: (s) => ({ ...s, v: 42, rush: { ...newRush(), ...s.rush } }),
  // 42 → 43: 날개가 단계 대신 레벨, 등급, 옵션이 있는 장비가 됐다. wingNew: 시작할 때 알리고 저장하지 않는다
  42: (s) => ({ ...s, v: 43, wing: oldWing(s.wing, s.lv), ...(s.wing.own.length ? { wingNew: true } : {}) }),
  // 43 → 44: 칭호를 캐릭터마다 따로 얻는다. 함께 얻은 칭호와 센 수는 js/feats.js의 splitTitles가 캐릭터마다 옮긴다
  43: (s) => ({ ...s, v: 44, tl: { ...newTitles(), old: 1 } }),
};
export const FIELDS = ['cls', 'lv', 'exp', 'gold', 'stage', 'best', 'push', 'auto', 'attr', 'pts', 'eq', 'enh', 'inv', 'hunt', 'bag', 'job', 'tier', 'sk', 'sp', 'bar', 'tower', 'tw', 'gem', 'elem', 'dg', 'fairy', 'scr', 'rst', 'mute', 'day', 'title', 'rune', 'fit', 'rift', 'pow', 'tp', 'haul', 'wing', 'inf', 'rush', 'ent', 'tl'];

/* ----- 캐릭터 칸 -----
   칸마다 저장 이름만 다르고 안의 형식은 같다. 첫 칸은 칸이 생기기 전부터 쓰던 이름 그대로라 옛 저장이 첫 칸에 남는다 */
export const SLOT_MAX = 20;
const NOW = 'fantasy-rpg-slot';
export const keyOf = (i) => i ? `${KEY}-${i + 1}` : KEY;
let slot = 0; try { slot = Math.min(SLOT_MAX - 1, Math.max(0, +localStorage.getItem(NOW) || 0)); } catch { /* 저장 불가 환경 */ }
export const slotNow = () => slot;   // 지금 플레이하는 칸
export function useSlotNo(i) { slot = i; try { localStorage.setItem(NOW, i); } catch { /* 저장 불가 환경 */ } }
export const slots = () => Array.from({ length: SLOT_MAX }, (_, i) => load(i));   // 칸마다 저장된 캐릭터. 빈칸은 null

export function upgrade(s) { for (let v = s.v || 1; v < VERSION; v++) s = MIGRATE[v](s); return s; }   // 옛 형식을 지금 형식으로
export function load(i = slot) {
  try {
    const s = JSON.parse(localStorage.getItem(keyOf(i)));
    return s && CLASSES[s.cls] ? upgrade(s) : null;
  } catch { return null; }
}
// 이 버전에 없는 직업이나 더 새로운 형식의 캐릭터가 든 칸. 비어 보이지만 덮어쓰면 안 된다(업데이트가 덜 된 채로 켰을 때)
export function newer(i) { try { const s = JSON.parse(localStorage.getItem(keyOf(i))); return !!s?.cls && !CLASSES[s.cls]; } catch { return false; } }
export const onSave = [];   // 캐릭터와 함께 저장할 공용 기록의 저장 함수
export function save(G) {
  if (G.party) return;   // 레이드 중에는 G에 다른 캐릭터가 들어 있을 수 있다
  try { const s = { v: VERSION, t: Date.now() }; for (const k of FIELDS) s[k] = G[k]; localStorage.setItem(keyOf(slot), JSON.stringify(s)); } catch { /* 저장 불가 환경 */ }
  for (const f of onSave) f();
}
export function put(i, s) { try { localStorage.setItem(keyOf(i), JSON.stringify(s)); } catch { /* 저장 불가 환경 */ } }   // 쉬는 캐릭터의 저장을 고친다. 자리를 비운 시각(t)은 그대로 둔다
const RAID_KEY = 'fantasy-rpg-raid';   // 모든 캐릭터가 함께 쓰는 레이드 기록
export function loadRaid() { const r = readRaid(); if (!r.parts) { r.parts = 1; for (const it of r.loot) it.free = 1; } return r; }   // parts: 세트가 역할마다 나뉜 뒤의 기록. 그전에 모인 세트 장비는 한 번 바꿀 수 있다
function readRaid() { const d = { week: 0, frag: 0, frag1: 0, frag2: 0, loot: [], last: null, meter: null, pick: null, auto: { on: false, lv: 0, n: 0, sets: 0, frag: 0, lost: null } }; try { return { ...d, ...JSON.parse(localStorage.getItem(RAID_KEY)) }; } catch { return d; } }
export function saveRaid(r) { try { localStorage.setItem(RAID_KEY, JSON.stringify(r)); } catch { /* 저장 불가 환경 */ } }
const RUSH_KEY = 'fantasy-rpg-rush';   // 모든 캐릭터를 통틀어 보스 연속전에서 가장 많이 잡은 수. 캐릭터마다의 기록은 G.rush
const DEEP_KEY = 'fantasy-rpg-deep';
export function loadRush() { const d = { best: 0 }; try { return { ...d, ...JSON.parse(localStorage.getItem(RUSH_KEY)) }; } catch { return d; } }
export function loadDeep() { const d = { at: '', set: {}, best: {}, last: null }; try { const r = { ...d, ...JSON.parse(localStorage.getItem(DEEP_KEY)) }; if ('pick' in r) { r.set.well = { pick: r.pick, lv: r.lv, skip: r.skip }; delete r.pick; delete r.lv; delete r.skip; } return r; } catch { return d; } }   // 원정 던전 { at 보고 있는 던전, set 던전 id마다 고른 것(던전이 하나뿐일 때의 기록은 well로 옮긴다):  pick 함께 갈 칸 번호, lv 고른 보스 레벨(0이면 알아서), skip 자동일 때 중간 보스를 건너뛸지, best { 던전: { lv, n, t } }, last 지난 보상 }
export function saveDeep(r) { try { localStorage.setItem(DEEP_KEY, JSON.stringify(r)); } catch { /* 저장 불가 환경 */ } }
export function saveRush(r) { try { localStorage.setItem(RUSH_KEY, JSON.stringify(r)); } catch { /* 저장 불가 환경 */ } }
export function wipe(i = slot) { try { localStorage.removeItem(keyOf(i)); } catch { /* 무시 */ } }
