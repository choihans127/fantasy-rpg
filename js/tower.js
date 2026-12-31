// 무한의 탑: 한 층씩 오르며 최고 기록에 도전한다. 수치는 data.js의 TOWER, 전투 공간은 game.js의 enterRun
import { G, enterRun, reward, refill, emit } from './game.js';
import { TOWER, towerLv, towerPow, towerBoss, towerZone, towerRegion, towerReward, regionOf, DROP_SLOT } from './data.js';
import { GEAR_SLOTS, makeItem, rollGrade } from './items.js';

export const towerOpen = () => G.lv >= TOWER.lv;
export function towerSpec(f) {
  const lv = towerLv(f), boss = towerBoss(f);
  return {
    id: 'tower', f, name: `무한의 탑 ${f}층`, short: `${f}층`, lv, hp: TOWER.hp * towerPow(f), atk: TOWER.atk * towerPow(f), region: towerRegion(f), key: 'tower' + towerZone(f), seed: 900 + towerZone(f), mons: regionOf(lv).mons,
    count: boss ? TOWER.guards : TOWER.count, boss, limit: boss ? TOWER.bossLimit : TOWER.limit, loot: false, lap: true,
    clear: () => cleared(f), fail: (why) => emit('towerEnd', { f, why }),
  };
}
// 아직 못 깬 가장 낮은 층부터 도전한다. 쓰러져도 깬 층은 그대로 남는다
export function startTower() {
  if (!towerOpen() || G.run || G.hero.dead) return false;
  refill(1); emit('towerStart', { f: G.tower + 1 }); return enterRun(towerSpec(G.tower + 1));
}
function cleared(f) {
  const r = towerReward(f, G.lv); let item = null; G.tower = Math.max(G.tower, f);
  if (r.gear) { const lv = Math.min(towerLv(f), G.lv); item = makeItem(G.cls, GEAR_SLOTS[rollGrade(GEAR_SLOTS.map(k => DROP_SLOT[k]))], lv, rollGrade(r.gear), lv, G.job); }
  emit('towerClear', { f, gold: r.gold, exp: r.exp });
  reward({ ...r, item }); refill(TOWER.heal);
  return towerSpec(f + 1);
}
