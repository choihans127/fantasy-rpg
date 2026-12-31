// 자동 진행: 요일 던전, 봉인된 신전, 무한의 탑을 화면 뒤에서 돌린다. 화면의 캐릭터는 하던 사냥을 계속한다. 뒤에서 도는 전투 공간은 game.js의 enterBack
import { G, update, enterBack, backTick, backRun, stopBack, emit } from './game.js';
import { dungeonNext, dungeonBusy } from './dungeon.js';
import { towerNext } from './tower.js';
import { templeNext } from './temple.js';
import { fairyTick } from './fairy.js';

let log = null, nextAt = 0;   // log: 이번에 이어서 돈 결과 { id, n 깬 횟수, f 마지막으로 깬 층, gold, exp, stone, gem: { 'fire2': 개수 }, pow: 얻은 권능석 [[종류, 등급]], g: 신전의 가장 높은 등급, items }
export let last = {};   // 곳마다의 지난 결과(log와 같은 모양)
export function resetAuto() { log = null; last = {}; nextAt = 0; stopBack(); }   // 캐릭터를 바꾸면 앞 캐릭터가 돌던 것을 잇지 않는다
const on = (id) => ({ dungeon: G.dg, temple: G.tp, tower: G.tw })[id].auto;
// 다음에 뒤에서 돌 곳. 던전, 신전, 탑의 차례이고, 직접 싸우고 있는 곳은 뺀다
const next = () => (G.dg.auto && G.run?.id !== 'dungeon' && !dungeonBusy() && dungeonNext()) || (G.tp.auto && G.run?.id !== 'temple' && templeNext()) || (G.tw.auto && G.run?.id !== 'tower' && towerNext()) || null;
export function autoTick(dt) {   // 매 프레임
  if (G.party) return;   // 레이드에는 이 캐릭터도 나가 있으니 끝날 때까지 멈춘다
  const R = backRun(); if (R && !on(R.id)) stopBack();
  if (!backRun()) {
    if ((nextAt -= dt) > 0) return; nextAt = 1;
    const spec = next(); if (log && spec?.id !== log.id) { last[log.id] = log; emit('autoDone', { log }); log = null; }
    if (!spec) return; enterBack(spec);
  }
  backTick(() => { update(dt); fairyTick(dt); });
}
export function autoEvent(e) {   // 뒤에서 깬 것을 모아 두었다가 한 번에 알린다
  if (!e.back || !/^(dungeon|temple|tower)Clear$/.test(e.type)) return;
  const id = e.type.slice(0, -5); log ||= { id, n: 0, f: 0, gold: 0, exp: 0, stone: 0, gem: {}, pow: [], items: 0 };
  const gem = (k, g, n) => { log.gem[k + g] = (log.gem[k + g] || 0) + n; };
  log.n++; log.gold += e.gold; log.exp += e.exp;
  if (id === 'temple') { log.pow.push(e.pow); if (!log.g || e.g.at > log.g.at) log.g = e.g; }
  else if (id === 'tower') { log.f = e.f; if (e.item) log.items++; if (e.mats) { log.stone += e.mats.stone; for (const k in e.mats.gem) gem(k, e.mats.g, e.mats.gem[k]); } }
  else if (e.D.id === 'stone') log.stone += e.n; else gem(e.D.id, e.g, e.n);
}
