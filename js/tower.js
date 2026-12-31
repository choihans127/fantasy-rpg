// 무한의 탑: 한 층씩 오르며 최고 기록에 도전한다. 수치는 data.js의 TOWER, 전투 공간은 game.js의 enterRun
import { G, enterRun, reward, refill, emit, preview } from './game.js';
import { TOWER, towerLv, towerPow, towerBoss, towerZone, towerRegion, towerReward, giveMats, regionOf } from './data.js';
import { towerLoot, rollLoot } from './items.js';

export const towerOpen = () => G.lv >= TOWER.lv;
export function towerSpec(f) {
  const lv = towerLv(f), boss = towerBoss(f);
  return {
    id: 'tower', f, name: `무한의 탑 ${f}층`, short: `${f}층`, lv, hp: TOWER.hp * towerPow(f), atk: TOWER.atk * towerPow(f), region: towerRegion(f), key: 'tower' + towerZone(f), seed: 900 + towerZone(f), mons: regionOf(lv).mons,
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
// 공격과 버티는 힘을 합친 전투력. 잠깐 걸린 강화 효과는 빼고, 배운 액티브의 레벨도 조금 쳐 준다
function might() {
  const s = preview(), K = 30 + G.lv * 2, skill = Object.entries(G.sk).reduce((a, [id, n]) => a + (id[1] === 'a' ? n : 0), 0);
  return Math.sqrt(s.atk * (1 + s.crit * (s.cdmg - 1)) / s.aspd * (1 + s.sdmg) * s.hp * (1 + s.def / K)) * (1 + 0.01 * skill);
}
export function stopTower() { G.tw.skip = Date.now() + TOWER.rest * 6e4; }   // 직접 나갔으면 조금 쉬었다가 다시 저절로 들어간다
// 지금 저절로 들어가지 않는 이유. 들어갈 수 있으면 빈 문자열
export function towerWait() {
  const S = G.tw.stuck, left = (end, min) => { const m = Math.ceil((end - Date.now()) / 6e4); return m > min ? 0 : m; };   // 남은 분. 휴대폰 시각을 되돌렸으면 기다리지 않는다
  if (!G.tw.auto) return '자동 도전이 꺼져 있습니다. 켜면 자동 사냥 중에 저절로 들어가 막힐 때까지 오릅니다.';
  if (!G.auto) return '전투 화면의 "자동"이 꺼져 있어 저절로 들어가지 않습니다.';
  if (G.hunt) return '보스 사냥 중에는 저절로 들어가지 않습니다. 보스 사냥을 끝내면 들어갑니다.';
  const rest = left(G.tw.skip, TOWER.rest); if (rest > 0) return `직접 나와서 쉬는 중입니다. ${rest}분 뒤에 저절로 다시 들어갑니다.`;
  const wait = S ? left(S.t + TOWER.again * 6e4, TOWER.again) : 0;
  if (wait > 0 && G.lv <= S.lv && might() < S.p * (1 + TOWER.retry)) return `${S.f}층에서 막혔습니다. 레벨이 오르거나 전투력이 ${TOWER.retry * 100}% 늘면, 아니면 ${wait}분 뒤에 저절로 다시 도전합니다.`;
  return '';
}
let nextAt = 0;
export function towerTick() {   // 매 프레임 부르지만 1초에 한 번만 살핀다
  if (G.run || G.hero.dead || !towerOpen() || G.boss || G.joy.on || G.time < nextAt) return;
  nextAt = G.time + 1; if (!towerWait()) startTower(true);
}
