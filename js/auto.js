// 자동 진행: 시공의 틈, 요일 던전, 봉인된 신전, 주간 레이드, 보스 연속전, 무한의 탑을 화면 뒤에서 돌린다. 화면의 캐릭터는 하던 사냥을 계속한다. 뒤에서 도는 전투 공간은 game.js의 enterBack
import { G, update, enterBack, backTick, backRun, stopBack, emit } from './game.js';
import { dungeonNext, dungeonBusy } from './dungeon.js';
import { towerNext } from './tower.js';
import { riftNext, riftReady } from './rift.js';
import { templeNext } from './temple.js';
import { rushNext, rushReady } from './rush.js';
import { raid, raidNext, raidReady } from './raid.js';
import { RAID, RIFT } from './data.js';
import { fairyTick } from './fairy.js';

let log = null, nextAt = 0, turn = 0, did = '';   // turn: 탑이 이어서 오른 시간, did: 마지막으로 돈 곳. 레이드, 보스 연속전, 탑이 번갈아 돌게 한다
// log: 이번에 이어서 돈 결과 { id, n 깬 횟수, f 마지막으로 깬 층(보스 연속전은 몇 번째 보스), up 새 기록, gold, exp, stone, gem: { 'fire2': 개수 }, pow: 얻은 권능석 [[종류, 등급]], g: 신전의 가장 높은 등급, items, runes 각인석 id들, rf 각인석 조각, pf 권능석 조각 }
export let last = {};   // 곳마다의 지난 결과(log와 같은 모양)
export function resetAuto() { log = null; last = {}; nextAt = 0; turn = 0; did = ''; stopBack(); }   // 캐릭터를 바꾸면 앞 캐릭터가 돌던 것을 잇지 않는다
const on = (id) => ({ rift: G.rift, dungeon: G.dg, temple: G.tp, rush: G.rush, tower: G.tw, raid: { auto: raid.auto.on } })[id].auto;
const rift = () => G.rift.auto && G.run?.id !== 'rift';
const tower = () => G.tw.auto && G.run?.id !== 'tower' && towerNext();
// 다음에 뒤에서 돌 곳. 곧 닫히는 틈이 먼저, 그다음이 던전, 신전의 차례이고, 레이드, 보스 연속전, 탑은 번갈아 돈다(마지막으로 돈 곳이 맨 뒤). 직접 싸우고 있는 곳은 뺀다
const TURNS = ['raid', 'rush', 'tower'], GO = { raid: raidNext, rush: rushNext, tower };
function turns() { const k = TURNS.indexOf(did) + 1; for (const id of [...TURNS.slice(k), ...TURNS.slice(0, k)]) { const s = GO[id](); if (s) return s; } return null; }
const next = () => (rift() && riftNext()) || (G.dg.auto && G.run?.id !== 'dungeon' && !dungeonBusy() && dungeonNext()) || (G.tp.auto && G.run?.id !== 'temple' && templeNext()) || turns();
export function autoTick(dt) {   // 매 프레임
  if (G.party) return;   // 레이드에는 이 캐릭터도 나가 있으니 끝날 때까지 멈춘다
  const R = backRun(); if (R && !on(R.id)) stopBack();
  if (R && R.id !== 'rift' && R.wait > 0 && R.next && rift() && riftReady()) R.next = null;   // 틈이 열리면 지금 층이나 단계까지만 돌고 틈부터 간다
  if (R?.id === 'tower' && (turn += dt) > RAID.turn && R.wait > 0 && R.next) { turn = 0; if (raidReady() || rushReady()) R.next = null; }   // 탑이 오래 오르면 레이드나 보스 연속전에 차례를 넘긴다
  if (!backRun()) {
    if ((nextAt -= dt) > 0) return; nextAt = 1;
    const spec = next(); if (log && spec?.id !== log.id) { last[log.id] = log; if (log.id !== 'rush' || log.gold || log.up) emit('autoDone', { log }); log = null; }
    if (!spec) return; did = spec.id; turn = 0; enterBack(spec);
  }
  backTick(() => { update(dt); fairyTick(dt); });
}
export function autoEvent(e) {   // 뒤에서 깬 것을 모아 두었다가 한 번에 알린다
  if (!e.back || !/^(rift|dungeon|temple|rush|tower)Clear$/.test(e.type)) return;
  const id = e.type.slice(0, -5); log ||= { id, n: 0, f: 0, gold: 0, exp: 0, stone: 0, gem: {}, pow: [], items: 0, runes: [], rf: 0, pf: 0 };
  const gem = (k, g, n) => { log.gem[k + g] = (log.gem[k + g] || 0) + n; };
  log.n++; log.gold += e.gold; log.exp += e.exp || 0;
  if (id === 'rift') { log.f = e.step; log.runes.push(...e.runes); log.rf += RIFT.frag; }
  else if (id === 'temple') { log.pow.push(e.pow); log.pf += e.g.frag; if (!log.g || e.g.at > log.g.at) log.g = e.g; }
  else if (id === 'rush') { log.f = e.n; log.up ||= e.first; log.stone += e.stone; if (e.item) log.items++; if (e.m) { log.rf += e.m.frag; log.pf += e.m.frag; for (const k in e.m.gem) gem(k, e.m.g, e.m.gem[k]); } }
  else if (id === 'tower') { log.f = e.f; if (e.item) log.items++; if (e.mats) { log.stone += e.mats.stone; log.rf += e.mats.frag; log.pf += e.mats.frag; for (const k in e.mats.gem) gem(k, e.mats.g, e.mats.gem[k]); } }
  else if (e.D.id === 'stone') log.stone += e.n; else gem(e.D.id, e.g, e.n);
}
