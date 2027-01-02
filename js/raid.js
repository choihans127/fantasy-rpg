// 주간 레이드: 저장된 캐릭터를 불러 모아 함께 싸운다. 수치는 data.js의 RAID, 함께 싸우는 규칙은 game.js의 파티
import { G, enterRun, leaveRun, reward, stow, stowFor, refit, emit, mightOf, backRun, stopBack } from './game.js';
import { RAID, SET_GRADE, SET_KINDS, SETS, MYTHIC, DIVINE, raidWeek, freeWeek, raidBoss, raidForm, raidGearLv, monStat, jobOf } from './data.js';
import { makeSet, raiseSet, nextGrade, reSet, raidLoot, rollLoot } from './items.js';
import { lab } from './guild.js';
import { codexMods } from './codex.js';
import { featMods, titleCount } from './feats.js';
import { bookMods } from './book.js';
import { SLOT_MAX, keyOf, slotNow, load, put, save, loadRaid, saveRaid } from './save.js';

// 모든 캐릭터가 함께 쓰는 기록 { week 어느 캐릭터든 마지막으로 이긴 주(횟수는 캐릭터의 ent에 따로 센다), frag·frag1·frag2 레이드마다의 조각(RAID_FORMS의 key), loot 아직 주인을 정하지 않은 세트 장비 [{ set, kind, lv, free 세트를 한 번 바꿀 수 있으면 1 }], last 지난 보상, meter 지난 전투에서 저마다 준 피해, pick 데려가기로 고른 칸 번호(고른 적이 없으면 null),
// auto 자동 반복 { on, lv 보스 레벨, 켠 뒤로 n 이긴 횟수, sets 나온 세트 장비, frag 받은 조각, lost 이어서 진 { n 횟수, p 그때 파티 전투력, t 시각 } } }
export const raid = loadRaid();
// 칸마다의 캐릭터. 빈칸은 null. 도전 탭이 자주 다시 그려져서, 저장이 그대로면 읽어 둔 것을 다시 쓴다(보기만 하고 고치지 않는다)
const kept = [];
const peek = (i) => { let raw = null; try { raw = localStorage.getItem(keyOf(i)); } catch { /* 저장 불가 환경 */ } if (kept[i]?.raw !== raw) kept[i] = { raw, s: load(i) }; return kept[i]; };
export const crew = () => Array.from({ length: SLOT_MAX }, (_, i) => i === slotNow() ? G : peek(i).s);
export function powerOf(i) {
  if (i === slotNow()) return mightOf(G); const k = peek(i), l = JSON.stringify([lab, codexMods(), featMods(), bookMods()]);   // 모든 캐릭터가 함께 받는 것이 바뀌면 다시 계산한다
  if (k.lab !== l) Object.assign(k, { lab: l, p: mightOf(k.s) }); return k.p;
}
/* 데려갈 캐릭터: 플레이 중인 캐릭터는 늘 들어가고, 나머지는 고른 순서대로 RAID.max명까지. 고른 적이 없으면 레벨이 높은 순서로 채운다.
   이번 주 횟수를 쓴 캐릭터는 빠지고, 고른 캐릭터가 빠진 자리는 아직 남은 캐릭터가 대신한다 */
export function picked(C = crew()) {
  const me = slotNow(), p = raid.pick; return seats(C, (i) => canRaid(C[i]) && !raidDone(C[i]), (a, b) => C[b].lv - C[a].lv, p, p ? Math.min(RAID.max, p.length + !p.includes(me)) : RAID.max);
}
// 자리 채우기(원정 던전도 쓴다): 플레이 중인 캐릭터, 고른 순서, 나머지(by 순서)로 n명까지. ok(i): 레벨과 횟수가 되는지. 플레이 중인 캐릭터가 안 되면 비어 있다
export function seats(C, ok, by, pick, n) {
  const me = slotNow(), rest = C.map((_, i) => i).filter(i => i !== me && ok(i)), a = (pick || []).filter(i => rest.includes(i));
  return ok(me) ? [me, ...a, ...rest.filter(i => !a.includes(i)).sort(by)].slice(0, n) : [];
}
export function togglePick(i) {   // 자리가 없으면 false
  const l = picked(), on = l.includes(i); if (i === slotNow() || (!on && l.length >= RAID.max)) return false;
  raid.pick = on ? l.filter(x => x !== i) : [...l, i]; saveRaid(raid); return true;
}
export const canRaid = (s) => s?.lv >= RAID.lv;
export const raidDone = (s = G) => s.ent.raid === raidWeek() && !freeWeek();   // 이 캐릭터가 이번 주 횟수를 썼는지
export const nameOf = (s) => `Lv.${s.lv} ${jobOf(s.cls, s.job, s.tier).name}`;
export function bestTier() { const C = crew(), l = picked(C).map(i => C[i]), a = l.length ? l.reduce((x, s) => x + s.lv, 0) / l.length : G.lv; return RAID.tiers.filter(t => t <= a).pop() || RAID.tiers[0]; }

export function raidSpec(lv, week = raidWeek()) {
  const B = raidBoss(week, lv);
  return { id: 'raid', name: B.pre ? raidForm(lv).name : '주간 레이드', lv, hp: RAID.hp(lv) * (B.hp?.(lv) ?? 1), atk: RAID.atk(lv) * raidForm(lv).atk, region: B.floor, key: 'raid' + B.set, seed: 950, mons: B.mons, count: 0, boss: B, limit: RAID.limit, loot: false };
}
export function startRaid(lv) {
  const ids = picked().sort((a, b) => a - b);   // 플레이 중인 캐릭터의 레벨이 모자라거나 횟수를 썼으면 비어 있다
  if (G.party || G.hero.dead || ids.length < RAID.min) return false;
  save(G); if (backRun()?.id === 'raid') stopBack();   // 뒤에서 돌던 판은 멈추고 화면에서 싸운다
  if (G.run) leaveRun();   // 탑이나 요일 던전에 있으면 나온다. 뒤에서 돌던 자동 진행은 멈췄다가 레이드가 끝난 뒤 이어진다
  return enterRun(partySpec(lv, ids));
}
function partySpec(lv, ids, back = false) {   // back: 화면 뒤에서 도는 판
  const week = raidWeek(), list = ids.map(i => i === slotNow() ? G : load(i));   // 싸우는 동안 월요일이 되어도 들어온 주의 레이드로 친다
  return { ...raidSpec(lv, week), party: { list, home: ids.indexOf(slotNow()) },
    clear: (R) => { note(R, true); won(lv, ids, week, back); }, fail: (why, R) => { note(R, false); if (back) lose(ids); emit('raidEnd', { why, back }); } };
}
/* ----- 자동 반복(js/auto.js): 고른 캐릭터와 보스 레벨로 끌 때까지 되풀이한다. 플레이 중인 캐릭터가 이번 주 횟수를 쓰면 다음 월요일이나 다른 캐릭터로 바꿀 때까지 기다린다 ----- */
const partyPow = (ids) => ids.reduce((a, i) => a + powerOf(i), 0);
function lose(ids) { const A = raid.auto; A.lost = { n: (A.lost?.n || 0) + 1, p: partyPow(ids), t: Date.now() }; saveRaid(raid); }
export function raidRest() {   // 이어서 져서 쉬는 중이면 남은 분. 아니면 0
  const L = raid.auto.lost; if (!L || L.n < RAID.tries || partyPow(picked()) >= L.p * (1 + RAID.retry)) return 0;
  const m = Math.ceil((L.t - Date.now()) / 6e4 + RAID.again); return m > RAID.again ? 0 : Math.max(0, m);
}
export const raidAuto = () => raid.auto.on && picked().length >= RAID.min;   // 켜져 있고 갈 수 있는지
export const raidReady = () => raidAuto() && !raidRest();
export const raidNext = () => raidReady() ? partySpec(raid.auto.lv, picked().sort((a, b) => a - b), true) : null;
export function setAuto(on, lv) {   // 켜고 끄거나 보스 레벨을 바꾼다. 켤 때마다 센 것을 새로 시작한다
  const A = raid.auto; if (on && !A.on) Object.assign(A, { n: 0, sets: 0, frag: 0 }); if (A.lv !== lv && backRun()?.id === 'raid') stopBack();
  Object.assign(A, { on, lv, lost: null }); saveRaid(raid);
}
const note = (R, win) => { raid.meter = { win, lv: R.lv, name: R.boss.name, ...R.meter }; saveRaid(raid); };
export const raidKey = (lv) => ({ frag: 'raid0', frag1: 'raid1', frag2: 'raid2' })[raidForm(lv).key];   // 레이드의 모습마다 이긴 수를 세는 이름
// 칸 i의 캐릭터에게 준다. 쉬는 캐릭터는 저장에 바로 넣는다. week: 레이드 횟수를 쓴 주, lv: 이긴 레이드의 레벨. 이긴 수는 쉬는 캐릭터의 것만 여기서 세고, 플레이 중인 캐릭터의 것은 js/quest.js의 questEvent가 센다
export function give(i, { gold = 0, stone = 0, items = [], week = 0, lv = 0 }) {
  if (i === slotNow()) { if (week) G.ent.raid = week; G.bag.stone += stone; reward({ gold }); items.forEach(stow); save(G); return; }
  const s = load(i); if (!s) return; if (week) { s.ent.raid = week; titleCount(s, 'raid'); titleCount(s, raidKey(lv)); } s.gold += gold; s.bag.stone += stone; stowFor(s, items); put(i, s);
}
function won(lv, ids, week, back) {
  const gold = monStat(lv).gold * RAID.gold, stone = RAID.stone(lv), rows = [];
  for (const i of ids) {
    const s = i === slotNow() ? G : load(i); if (!s) continue; const item = rollLoot(s.cls, raidLoot(lv, s.lv), s.job);
    give(i, { gold, stone, items: [item], week, lv }); rows.push({ who: nameOf(s), item });
  }
  const set = raidBoss(week).set, hit = Math.random() < RAID.chance(lv), frag = hit ? 0 : RAID.frag(lv);
  if (hit) raid.loot.push({ set, kind: SET_KINDS[Math.random() * SET_KINDS.length | 0], lv });
  raid.week = week; raid[raidForm(lv).key] += frag; raid.last = { rows, gold, stone, hit, frag, lv };
  if (back) { const A = raid.auto; A.n++; A.sets += hit ? 1 : 0; A.frag += frag; A.lost = null; }
  saveRaid(raid); emit('raidWin', { back });
}
export const fragOf = (lv) => raid[raidForm(lv).key];   // 그 레벨의 세트 장비에 쓰는 조각의 수
export function addFrag(n, lv = 0) { raid[raidForm(lv).key] += n; saveRaid(raid); }   // lv를 적지 않으면 레이드 조각(Lv.120까지)
const giveSet = (i, { set, kind, lv, free }) => { const s = crew()[i]; give(i, { items: makeSet(set, kind, s.cls, s.job, raidGearLv(Math.min(lv, s.lv))).map(it => free ? { ...it, free } : it) }); };
// 나온 세트 장비의 주인을 정한다
export function assign(n, i) { const it = raid.loot[n]; if (!it || !crew()[i]) return; raid.loot.splice(n, 1); saveRaid(raid); giveSet(i, it); }
// 조각을 원하는 세트 장비로 바꾼다. lv: 만들 장비의 레벨(RAID.tiers). 받는 캐릭터의 레벨보다 높은 것은 만들 수 없다
export function trade(set, kind, i, lv) { const s = crew()[i]; if (fragOf(lv) < RAID.swap || !SETS[set] || !RAID.tiers.includes(lv) || !(s?.lv >= lv)) return false; addFrag(-RAID.swap, lv); giveSet(i, { set, kind, lv }); return true; }
/* 분해: 세트 장비를 조각으로 되돌린다. 가방에 있고 잠그지 않은 것만 되고, 주인 없는 것은 주인을 정하기 전에 바로 할 수 있다 */
export const meltOf = (it) => Math.round(RAID.melt * (RAID.swap * (it.slot === 'weapon' || it.slot === 'off' ? 0.5 : 1) + (it.g >= MYTHIC ? RAID.up(it.slot) : 0) + (it.g >= DIVINE ? RAID.divine(it.slot) : 0)));   // 가방의 장비 하나
export const LOOT_MELT = Math.round(RAID.melt * RAID.swap);   // 주인 없는 것 하나(무기는 양손 한 묶음)
export function melt(it) { const i = G.inv.indexOf(it); if (i < 0 || !it.set || it.lock || G.party) return 0; const n = meltOf(it); G.inv.splice(i, 1); addFrag(n, it.lv); save(G); emit('hud'); return n; }
export function meltLoot(list) { const l = raid.loot.filter(x => list.includes(x)); raid.loot = raid.loot.filter(x => !l.includes(x)); for (const x of l) addFrag(LOOT_MELT, x.lv); saveRaid(raid); return l.length * LOOT_MELT; }
// 역할이 생기기 전에 모은 세트 장비(free)는 한 번씩 다른 세트로 바꿀 수 있다. swapsOf: 지금 캐릭터가 가진 같은 세트의 것 모두
export const swapsOf = (set) => [...Object.values(G.eq), ...G.inv].filter(it => it?.free && it.set === set);
export function swapSet(list, set) {
  if (!SETS[set] || G.party) return 0; const l = list.filter(it => it.free && it.set !== set); if (!l.length) return 0;
  for (const it of l) { reSet(it, set, G.cls, G.job); delete it.free; } refit(); save(G); return l.length;
}
// 지금 캐릭터의 세트 장비를 그 레벨의 조각으로 한 등급 올린다(Mythic, 200레벨부터는 Divine까지). 올려도 같은 세트로 센다
export const raiseCost = (it) => (nextGrade(it) === DIVINE ? RAID.divine : RAID.up)(it.slot);
export const canRaise = (it) => !!nextGrade(it) && fragOf(it.lv) >= raiseCost(it);
export function raise(list) {   // 여러 개를 한 번에 올린다. 그사이 조각이 모자라진 것은 건너뛰고 올린 것을 돌려준다
  const l = list.filter(it => canRaise(it) && (addFrag(-raiseCost(it), it.lv), raiseSet(it, G.cls, G.job)));
  if (l.length) { refit(); save(G); } return l;
}
// 가진 조각으로 올릴 수 있는 만큼만 앞에서부터 고른다. 조각은 종류마다 따로 센다
export const affordable = (list) => { const left = {}; return list.filter(it => { const k = raidForm(it.lv).key, c = nextGrade(it) && raiseCost(it); left[k] ??= raid[k]; if (!c || left[k] < c) return false; left[k] -= c; return true; }); };
