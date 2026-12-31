// 무한의 탑: 한 층씩 오르며 최고 기록에 도전한다. 수치는 data.js의 TOWER, 전투 공간은 game.js의 enterRun
import { G, enterRun, reward, refill, emit, preview } from './game.js';
import { TOWER, towerLv, towerPow, towerBoss, towerZone, towerRegion, towerReward, giveMats, regionOf } from './data.js';
import { towerLoot, rollLoot } from './items.js';
import { today } from './dungeon.js';

export const towerOpen = () => G.lv >= TOWER.lv;
export function towerSpec(f) {
  const lv = towerLv(f), boss = towerBoss(f);
  return {
    id: 'tower', f, name: `무한의 탑 ${f}층`, short: `${f}층`, lv, hp: TOWER.hp * towerPow(f), atk: TOWER.atk * towerPow(f), region: towerRegion(f), key: 'tower' + towerZone(f), seed: 900 + towerZone(f), mons: regionOf(lv).mons,
    count: boss ? TOWER.guards : TOWER.count, boss, limit: boss ? TOWER.bossLimit : TOWER.limit, loot: false, lap: true,
    clear: () => cleared(f), fail: (why) => { G.tw.stuck = { f, lv: G.lv, p: might() }; emit('towerEnd', { f, why }); },
  };
}
// 아직 못 깬 가장 낮은 층부터 도전한다. 쓰러져도 깬 층은 그대로 남는다
export function startTower(auto = false) {
  if (!towerOpen() || G.run || G.hero.dead) return false;
  if (!auto) G.tw.skip = '';
  refill(1); emit('towerStart', { f: G.tower + 1, auto }); return enterRun(towerSpec(G.tower + 1));
}
function cleared(f) {
  const r = towerReward(f, G.lv); const item = rollLoot(G.cls, towerLoot(f, G.lv), G.job); G.tower = Math.max(G.tower, f); G.tw.stuck = null;
  giveMats(G, r.mats); emit('towerClear', { f, gold: r.gold, exp: r.exp, mats: r.mats });
  reward({ ...r, item }); refill(TOWER.heal);
  return towerSpec(f + 1);
}
/* ----- 자동 도전: 사냥 중에 저절로 들어가 막힐 때까지 오른다. 막히면 더 강해질 때까지 사냥터에서 기다린다 ----- */
// 공격과 버티는 힘을 합친 전투력. 잠깐 걸린 강화 효과는 빼고, 배운 액티브의 레벨도 조금 쳐 준다
function might() {
  const s = preview(), K = 30 + G.lv * 2, skill = Object.entries(G.sk).reduce((a, [id, n]) => a + (id[1] === 'a' ? n : 0), 0);
  return Math.sqrt(s.atk * (1 + s.crit * (s.cdmg - 1)) / s.aspd * (1 + s.sdmg) * s.hp * (1 + s.def / K)) * (1 + 0.01 * skill);
}
export function stopTower() { G.tw.skip = today(); }   // 직접 나갔으면 오늘은 저절로 들어가지 않는다
let nextAt = 0;
export function towerTick() {   // 매 프레임 부르지만 1초에 한 번만 살핀다
  if (G.run || G.hero.dead || !towerOpen() || !G.tw.auto || !G.auto || G.boss || G.hunt || G.joy.on || G.time < nextAt) return;
  nextAt = G.time + 1; const S = G.tw.stuck;
  if (G.tw.skip === today() || (S && G.lv <= S.lv && might() < S.p * (1 + TOWER.retry))) return;
  startTower(true);
}
