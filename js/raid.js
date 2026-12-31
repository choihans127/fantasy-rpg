// 주간 레이드: 저장된 캐릭터를 불러 모아 함께 싸운다. 수치는 data.js의 RAID, 함께 싸우는 규칙은 game.js의 파티
import { G, enterRun, leaveRun, reward, stow, refit, emit } from './game.js';
import { RAID, SET_GRADE, SET_KINDS, SETS, raidWeek, freeWeek, raidBoss, monStat, jobOf } from './data.js';
import { makeSet, raiseSet, raidLoot, rollLoot } from './items.js';
import { slots, slotNow, load, put, save, loadRaid, saveRaid } from './save.js';

// 네 캐릭터가 함께 쓰는 기록 { week 마지막으로 이긴 주, frag 조각, loot 아직 주인을 정하지 않은 세트 장비 [{ set, kind, lv }], last 지난 보상, meter 지난 전투에서 저마다 준 피해 }
export const raid = loadRaid();
export const crew = () => slots().map((s, i) => i === slotNow() ? G : s);   // 칸마다의 캐릭터. 빈칸은 null
export const ready = () => crew().filter(s => s && s.lv >= RAID.lv);
export const doneThisWeek = () => raid.week === raidWeek() && !freeWeek();
export const nameOf = (s) => `Lv.${s.lv} ${jobOf(s.cls, s.job, s.tier).name}`;
export function bestTier() { const l = ready(), a = l.reduce((x, s) => x + s.lv, 0) / (l.length || 1); return RAID.tiers.filter(t => t <= a).pop() || RAID.tiers[0]; }

export function raidSpec(lv, week = raidWeek()) {
  const B = raidBoss(week);
  return { id: 'raid', name: '주간 레이드', lv, hp: RAID.hp(lv) * (B.hp?.(lv) ?? 1), atk: RAID.atk(lv), region: B.floor, key: 'raid' + B.set, seed: 950, mons: B.mons, count: 0, boss: B, limit: RAID.limit, loot: false };
}
export function startRaid(lv) {
  if (doneThisWeek() || G.party || G.hero.dead || ready().length < RAID.min) return false;
  save(G); const week = raidWeek();   // 싸우는 동안 월요일이 되어도 들어온 주의 레이드로 친다
  const list = [], ids = []; crew().forEach((s, i) => { if (s && s.lv >= RAID.lv) { list.push(s); ids.push(i); } });
  if (!ids.includes(slotNow())) return false;   // 플레이 중인 캐릭터도 레벨이 되어야 한다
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
