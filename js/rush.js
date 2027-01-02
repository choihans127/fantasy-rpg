// 보스 연속전: 이미 잡은 지역 보스를 쉬지 않고 이어서 잡으며 기록에 도전한다. 수치는 data.js의 RUSH, 전투 공간은 game.js의 enterRun
import { G, enterRun, leaveRun, reward, refill, emit } from './game.js';
import { RUSH, BOSSES, rushPow, rushList, rushFloor, rushWeekly, rushFirst, giveMats, monsOf, BOSS_EVERY, raidWeek, jobOf } from './data.js';
import { rushLoot, rollLoot } from './items.js';
import { loadRush, saveRush } from './save.js';

// 모든 캐릭터가 함께 쓰는 기록 { best 이어서 잡은 가장 많은 수, time 그때까지 걸린 시간(초), who 그 캐릭터, week 마지막으로 싸운 주, wk 그 주에 잡은 가장 많은 수, paid 첫 기록의 조각을 준 가장 많은 수 }
// 다른 곳(의상, 업적)에서는 rush.best를 읽는다. 캐릭터를 지워도 남고, 줄어들지 않는다
export const rush = loadRush();
export const rushOpen = () => rushList(G.best).length >= RUSH.need;
export const weekBest = () => rush.week === raidWeek() ? rush.wk : 0;   // 이번 주에 보상을 받은 수
export const bossNo = (n, L = rushList(G.best)) => L[(n - 1) % L.length];   // n번째로 나오는 보스의 번호

// n: 몇 번째 보스, left: 남은 시간, L: 들어올 때 정해진 보스들, got: 이번에 얻은 것
export function rushSpec(n = 1, left = RUSH.limit, L = rushList(G.best), got = { gold: 0, stone: 0, gem: 0, items: 0, up: false }) {
  const i = bossNo(n, L), region = rushFloor(i);
  return { id: 'rush', n, name: `보스 연속전 ${n}번째`, lv: G.lv, hp: RUSH.hp * rushPow(n), atk: RUSH.atk * rushPow(n), region, key: 'rush-' + region.el, seed: 980, mons: monsOf((i + 1) * BOSS_EVERY), count: 0, boss: BOSSES[i], limit: left, dry: true, loot: false,
    soon: { ...BOSSES[bossNo(n + 1, L)] },   // 다음 보스. 그림을 미리 받는 데 쓴다
    clear() { won(n, RUSH.limit - this.left, got); refill(RUSH.heal); return rushSpec(n + 1, this.left, L, got); },
    fail(why) { emit('rushEnd', { n: this.wait > 0 ? n : n - 1, why, got }); } };
}
export function startRush() {
  if (!rushOpen() || G.run || G.party || G.hero.dead) return false;
  refill(1); return enterRun(rushSpec());
}
// 그만두기. 그때까지 잡은 기록과 보상은 이미 받았다
export function quitRush() { const R = G.run; if (R?.id !== 'rush') return; leaveRun(); R.fail('quit'); }
// 조각이 생기기 전에 세운 기록의 몫을 지금 캐릭터에게 한 번만 준다(js/main.js의 begin). 준 것이 없으면 null
export function rushFrags() {
  const n = (Math.floor(rush.best / RUSH.mile) - Math.floor((rush.paid || 0) / RUSH.mile)) * RUSH.frag; if (n <= 0) return null;
  rush.paid = rush.best; G.rune.frag += n; G.pow.frag += n; saveRush(rush); return { f: rush.best, n };
}
function won(n, time, got) {
  const week = raidWeek(), first = n > rush.best, fresh = n > weekBest();
  if (first || (n === rush.best && time < rush.time)) { Object.assign(rush, { best: n, time, who: `Lv.${G.lv} ${jobOf(G.cls, G.job, G.tier).name}` }); got.up = true; }
  const w = fresh ? rushWeekly(G.lv) : null, m = first ? rushFirst(n, G.lv) : null, item = first ? rollLoot(G.cls, rushLoot(n, G.lv), G.job) : null;
  if (fresh) { rush.week = week; rush.wk = n; G.bag.stone += w.stone; }
  saveRush(rush); giveMats(G, m);
  if (first) { rush.paid = n; saveRush(rush); }
  const r = { gold: w?.gold || 0, stone: (w?.stone || 0) + (m?.stone || 0), gem: m ? Object.values(m.gem).reduce((a, b) => a + b, 0) : 0 };
  for (const k in r) got[k] += r[k]; if (item) got.items++;
  emit('rushClear', { n, first, m, ...r }); reward({ gold: r.gold, item });
}
