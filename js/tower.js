// 무한의 탑: 한 층씩 오르며 최고 기록에 도전한다. 수치는 data.js의 TOWER, 전투 공간은 game.js의 enterRun
import { G, enterRun, reward, refill, emit, might, backRun, stopBack } from './game.js';
import { TOWER, towerLv, towerPow, towerBoss, towerZone, towerRegion, towerReward, giveMats, regionOf } from './data.js';
import { towerLoot, rollLoot } from './items.js';

export const towerOpen = () => G.lv >= TOWER.lv;
export function towerSpec(f) {
  const lv = towerLv(f), boss = towerBoss(f);
  return {
    id: 'tower', f, name: `무한의 탑 ${f}층`, lv, hp: TOWER.hp * towerPow(f), atk: TOWER.atk * towerPow(f), region: towerRegion(f), key: 'tower' + towerZone(f), seed: 900 + towerZone(f), mons: regionOf(lv).mons,
    count: boss ? TOWER.guards : TOWER.count, boss, limit: boss ? TOWER.bossLimit : TOWER.limit, loot: false, lap: true,
    clear: () => cleared(f), fail: (why) => { G.tw.stuck = { f, lv: G.lv, p: might(), t: Date.now() }; emit('towerEnd', { f, why }); },
  };
}
// 아직 못 깬 가장 낮은 층부터 도전한다. 쓰러져도 깬 층은 그대로 남는다
export function startTower() {   // 직접 도전하기. 뒤에서 오르고 있었으면 멈추고 화면에서 그 층부터 싸운다
  if (!towerOpen() || G.run || G.hero.dead) return false;
  if (backRun()?.id === 'tower') stopBack();
  refill(1); emit('towerStart', { f: G.tower + 1 }); return enterRun(towerSpec(G.tower + 1));
}
function cleared(f) {
  const r = towerReward(f, G.lv); const item = rollLoot(G.cls, towerLoot(f, G.lv), G.job); G.tower = Math.max(G.tower, f); G.tw.stuck = null;
  giveMats(G, r.mats); emit('towerClear', { f, gold: r.gold, exp: r.exp, mats: r.mats, item });
  reward({ ...r, item }); refill(TOWER.heal);
  return towerSpec(f + 1);
}
/* ----- 자동 진행(js/auto.js): 화면 뒤에서 막힐 때까지 오른다. 막히면 더 강해질 때까지 기다린다 ----- */
const minLeft = (end, min) => { const m = Math.ceil((end - Date.now()) / 6e4); return m > min ? 0 : Math.max(0, m); };   // 남은 분. 휴대폰 시각을 되돌렸으면 기다리지 않는다
// 막혀서 기다리는 중이면 { m 남은 분, f 막힌 층 }
export function towerRest() {
  const S = G.tw.stuck, m = S ? minLeft(S.t + TOWER.again * 6e4, TOWER.again) : 0;
  return m && G.lv <= S.lv && might() < S.p * (1 + TOWER.retry) ? { m, f: S.f } : null;
}
export const towerNext = () => towerOpen() && !towerRest() ? towerSpec(G.tower + 1) : null;
