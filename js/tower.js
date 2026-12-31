// 무한의 탑: 한 층씩 오르며 최고 기록에 도전한다. 수치는 data.js의 TOWER, 전투 공간은 game.js의 enterRun
import { G, enterRun, reward, refill, emit, might } from './game.js';
import { QUIT_REST, TOWER, towerLv, towerPow, towerBoss, towerZone, towerRegion, towerReward, giveMats, regionOf } from './data.js';
import { minLeft } from './dungeon.js';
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
export function startTower(auto = false) {
  if (!towerOpen() || G.run || G.hero.dead) return false;
  if (!auto) G.tw.skip = 0;
  refill(1); emit('towerStart', { f: G.tower + 1, auto }); return enterRun(towerSpec(G.tower + 1));
}
function cleared(f) {
  const r = towerReward(f, G.lv); const item = rollLoot(G.cls, towerLoot(f, G.lv), G.job); G.tower = Math.max(G.tower, f); G.tw.stuck = null;
  giveMats(G, r.mats); emit('towerClear', { f, gold: r.gold, exp: r.exp, mats: r.mats });
  reward({ ...r, item }); refill(TOWER.heal);
  return towerSpec(f + 1);
}
/* ----- 자동 도전: 사냥 중에 저절로 들어가 막힐 때까지 오른다. 막히면 더 강해질 때까지 사냥터에서 기다린다 ----- */
export function stopTower() { G.tw.skip = Date.now() + QUIT_REST * 6e4; }   // 직접 나갔으면 조금 쉬었다가 다시 저절로 들어간다
// 지금 저절로 들어가지 않는 이유. 들어갈 수 있으면 빈 문자열
export function towerWait() {
  if (!G.tw.auto) return '자동 도전이 꺼져 있습니다. 켜면 자동 사냥 중에 저절로 들어가 막힐 때까지 오릅니다.';
  if (!G.auto) return '전투 화면의 "자동"이 꺼져 있어 저절로 들어가지 않습니다.';
  if (G.hunt) return '보스 사냥 중에는 저절로 들어가지 않습니다. 보스 사냥을 끝내면 들어갑니다.';
  const w = towerRest(); if (!w) return '';
  return w.f ? `${w.f}층에서 막혔습니다. 레벨이 오르거나 전투력이 ${TOWER.retry * 100}% 늘면, 아니면 ${w.m}분 뒤에 저절로 다시 도전합니다.` : `직접 나와서 쉬는 중입니다. ${w.m}분 뒤에 저절로 다시 들어갑니다.`;
}
// 기다리는 중이면 { m 남은 분, f 막힌 층(직접 나왔으면 없음) }
function towerRest() {
  const S = G.tw.stuck, rest = minLeft(G.tw.skip, QUIT_REST); if (rest) return { m: rest };
  const m = S ? minLeft(S.t + TOWER.again * 6e4, TOWER.again) : 0;
  return m && G.lv <= S.lv && might() < S.p * (1 + TOWER.retry) ? { m, f: S.f } : null;
}
// 전투 화면에 작게 띄우는 말. 자동을 끈 것은 버튼에 보이니 기다리는 중일 때만
export function towerNext() {
  const w = towerOpen() && G.tw.auto && G.auto && !G.hunt && towerRest(); return w ? `탑 ${w.f ? `${w.f}층에서 막힘 · ` : ''}${w.m}분 뒤 다시 도전` : '';
}
let nextAt = 0;
export function towerTick() {   // 매 프레임 부르지만 1초에 한 번만 살핀다
  if (G.run) { nextAt = G.time + 3; return; }   // 던전에서 막 나왔을 때 곧바로 끌려 들어가지 않게 잠깐 둔다
  if (G.hero.dead || !towerOpen() || G.boss || G.joy.on || G.time < nextAt) return;
  nextAt = G.time + 1; if (!towerWait()) startTower(true);
}
