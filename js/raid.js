// 주간 레이드: 저장된 캐릭터를 불러 모아 함께 싸운다. 수치는 data.js의 RAID, 함께 싸우는 규칙은 game.js의 파티
import { G, enterRun, leaveRun, reward, stow, refit, emit, mightOf } from './game.js';
import { RAID, SET_GRADE, SET_KINDS, SETS, raidWeek, freeWeek, raidBoss, monStat, jobOf } from './data.js';
import { makeSet, raiseSet, raidLoot, rollLoot } from './items.js';
import { lab } from './guild.js';
import { codexMods } from './codex.js';
import { featMods } from './feats.js';
import { SLOT_MAX, keyOf, slotNow, load, put, save, loadRaid, saveRaid } from './save.js';

// 모든 캐릭터가 함께 쓰는 기록 { week 마지막으로 이긴 주, frag 조각, loot 아직 주인을 정하지 않은 세트 장비 [{ set, kind, lv }], last 지난 보상, meter 지난 전투에서 저마다 준 피해, pick 데려가기로 고른 칸 번호(고른 적이 없으면 null) }
export const raid = loadRaid();
// 칸마다의 캐릭터. 빈칸은 null. 도전 탭이 자주 다시 그려져서, 저장이 그대로면 읽어 둔 것을 다시 쓴다(보기만 하고 고치지 않는다)
const kept = [];
const peek = (i) => { let raw = null; try { raw = localStorage.getItem(keyOf(i)); } catch { /* 저장 불가 환경 */ } if (kept[i]?.raw !== raw) kept[i] = { raw, s: load(i) }; return kept[i]; };
export const crew = () => Array.from({ length: SLOT_MAX }, (_, i) => i === slotNow() ? G : peek(i).s);
export function powerOf(i) {
  if (i === slotNow()) return mightOf(G); const k = peek(i), l = JSON.stringify([lab, codexMods(), featMods()]);   // 모든 캐릭터가 함께 받는 것이 바뀌면 다시 계산한다
  if (k.lab !== l) Object.assign(k, { lab: l, p: mightOf(k.s) }); return k.p;
}
/* 데려갈 캐릭터: 플레이 중인 캐릭터는 늘 들어가고, 나머지는 고른 순서대로 RAID.max명까지. 고른 적이 없으면 레벨이 높은 순서로 채운다 */
export function picked(C = crew()) {
  const ok = (i) => C[i]?.lv >= RAID.lv, me = slotNow(), l = raid.pick || C.map((_, i) => i).filter(ok).sort((a, b) => C[b].lv - C[a].lv);
  return ok(me) ? [me, ...l.filter(i => i !== me && ok(i))].slice(0, RAID.max) : [];
}
export function togglePick(i) {   // 자리가 없으면 false
  const l = picked(), on = l.includes(i); if (i === slotNow() || (!on && l.length >= RAID.max)) return false;
  raid.pick = on ? l.filter(x => x !== i) : [...l, i]; saveRaid(raid); return true;
}
export const doneThisWeek = () => raid.week === raidWeek() && !freeWeek();
export const nameOf = (s) => `Lv.${s.lv} ${jobOf(s.cls, s.job, s.tier).name}`;
export function bestTier() { const C = crew(), l = picked(C).map(i => C[i]), a = l.reduce((x, s) => x + s.lv, 0) / (l.length || 1); return RAID.tiers.filter(t => t <= a).pop() || RAID.tiers[0]; }

export function raidSpec(lv, week = raidWeek()) {
  const B = raidBoss(week);
  return { id: 'raid', name: '주간 레이드', lv, hp: RAID.hp(lv) * (B.hp?.(lv) ?? 1), atk: RAID.atk(lv), region: B.floor, key: 'raid' + B.set, seed: 950, mons: B.mons, count: 0, boss: B, limit: RAID.limit, loot: false };
}
export function startRaid(lv) {
  const ids = picked().sort((a, b) => a - b);   // 플레이 중인 캐릭터의 레벨이 모자라면 비어 있다
  if (doneThisWeek() || G.party || G.hero.dead || ids.length < RAID.min) return false;
  save(G); const week = raidWeek();   // 싸우는 동안 월요일이 되어도 들어온 주의 레이드로 친다
  const list = ids.map(i => i === slotNow() ? G : load(i));
  if (G.run) leaveRun();   // 탑이나 요일 던전에 있으면 나온다. 뒤에서 돌던 자동 진행은 멈췄다가 레이드가 끝난 뒤 이어진다
  return enterRun({ ...raidSpec(lv, week), party: { list, home: ids.indexOf(slotNow()) }, clear: (R) => { note(R, true); won(lv, ids, week); }, fail: (why, R) => { note(R, false); emit('raidEnd', { why }); } });
}
const note = (R, win) => { raid.meter = { win, lv: R.lv, name: R.boss.name, ...R.meter }; saveRaid(raid); };
// 칸 i의 캐릭터에게 준다. 쉬는 캐릭터는 저장에 바로 넣는다
export function give(i, { gold = 0, stone = 0, items = [] }) {
  if (i === slotNow()) { G.bag.stone += stone; reward({ gold }); items.forEach(stow); save(G); return; }
  const s = load(i); if (!s) return; s.gold += gold; s.bag.stone += stone; s.inv.push(...items); put(i, s);
}
function won(lv, ids, week) {
  const gold = monStat(lv).gold * RAID.gold, stone = RAID.stone(lv), rows = [];
  for (const i of ids) {
    const s = i === slotNow() ? G : load(i), item = rollLoot(s.cls, raidLoot(lv, s.lv), s.job);
    give(i, { gold, stone, items: [item] }); rows.push({ who: nameOf(s), item });
  }
  const set = raidBoss(week).set, hit = Math.random() < RAID.chance(lv), frag = hit ? 0 : RAID.frag(lv);
  if (hit) raid.loot.push({ set, kind: SET_KINDS[Math.random() * SET_KINDS.length | 0], lv });
  raid.week = week; raid.frag += frag; raid.last = { rows, gold, stone, hit, frag }; saveRaid(raid);
  emit('raidWin', {});
}
export function addFrag(n) { raid.frag += n; saveRaid(raid); }
const giveSet = (i, { set, kind, lv }) => { const s = crew()[i]; give(i, { items: makeSet(set, kind, s.cls, s.job, Math.min(lv, s.lv)) }); };
// 나온 세트 장비의 주인을 정한다
export function assign(n, i) { const it = raid.loot[n]; if (!it || !crew()[i]) return; raid.loot.splice(n, 1); saveRaid(raid); giveSet(i, it); }
// 조각을 원하는 세트 장비로 바꾼다. 받는 캐릭터의 레벨에 맞춰 나온다
export function trade(set, kind, i) { const s = crew()[i]; if (raid.frag < RAID.swap || !SETS[set] || !s) return false; raid.frag -= RAID.swap; saveRaid(raid); giveSet(i, { set, kind, lv: s.lv }); return true; }
// 지금 캐릭터의 세트 장비를 조각으로 Mythic까지 올린다. 올려도 같은 세트로 센다
export const canRaise = (it) => !!it?.set && it.g === SET_GRADE && raid.frag >= RAID.up(it.slot);
export function raise(it) { if (!canRaise(it)) return false; raid.frag -= RAID.up(it.slot); saveRaid(raid); raiseSet(it, G.cls, G.job); refit(); save(G); return true; }
