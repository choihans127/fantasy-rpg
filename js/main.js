import { G, start, update, offlineReward } from './game.js';
import { initRender, resize, render } from './render.js';
import { MONSTERS, regionOf, lapName, artOf } from './data.js';
import { startScreen, initHud, hud, frame, toast } from './ui.js';
import { showDrop } from './gearui.js';
import { load, save, wipe } from './save.js';
import { loadSheets, useArt } from './sprites.js';

const app = document.getElementById('app');
initRender(document.getElementById('cv'), document.getElementById('tv'));
const fit = () => { const r = app.getBoundingClientRect(); if (r.width && r.height) resize(Math.round(r.width), Math.round(r.height)); };
new ResizeObserver(fit).observe(app); fit();

// 지금 지역과 다음 지역의 그림을 받아 둔다
let artAt = -1;
const art = (stage) => { const r = Math.floor((stage - 1) / 5); if (r === artAt) return; artAt = r; return useArt(artOf(stage), artOf(stage + 5)); };
let running = false, last = 0, saveT = 0;
function begin(data, away) {
  start(data);
  if (away) { const r = offlineReward(away); if (r) setTimeout(() => toast(`자리를 비운 ${Math.floor(r.sec / 60)}분 동안\n${r.gold.toLocaleString()} G · 경험치 ${r.exp.toLocaleString()} 획득`, 4), 300); }
  initHud({ onReset: () => { running = false; wipe(); location.reload(); } });
  running = true; requestAnimationFrame(loop);
}
function loop(t) {
  if (!running) return;
  const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
  update(dt); render(); frame();
  if (G.events.length) {
    if (G.events.some(e => e.type === 'stage')) art(G.stage);
    for (const e of G.events) {
      if (e.type === 'region' && !G.events.some(x => x.type === 'dead')) toast(`${regionOf(G.stage).name}\n${regionOf(G.stage).mons.map(k => lapName(MONSTERS[k].name, G.stage)).join(' · ')}`, 2.2);
      if (e.type === 'dead') toast(e.gap ? '쓰러졌습니다\n몬스터의 레벨이 너무 높습니다. 레벨을 올려 다시 도전하세요' : '쓰러졌습니다\n한 단계 아래에서 다시 힘을 기릅니다', 2.6);
      if (e.type === 'clear' && !G.events.some(x => x.type === 'drop')) toast(e.hunt ? '보스 처치!' : '단계 돌파!', 1.2);
      if (e.type === 'drop') { showDrop(e.item, e.note); save(G); }
      if (e.type === 'boss') toast(e.big ? `지역 보스\n${e.name}` : '두목 등장', e.big ? 2 : 1.2);
      if (e.type === 'jobReady') toast(`${e.tier}차 전직을 할 수 있습니다\n메뉴의 스킬 탭에서 ${e.tier === 2 ? '길을 고르세요' : '전직하세요'}`, 4);
      if (e.type === 'job') toast(`${e.name}로 전직했습니다`, 3);
    }
    G.events.length = 0; hud();
  }
  saveT += dt; if (saveT > 5) { saveT = 0; save(G); }
  requestAnimationFrame(loop);
}
document.addEventListener('visibilitychange', () => { if (running && document.hidden) save(G); });
addEventListener('pagehide', () => { if (running) save(G); });

const s = load();
await Promise.all([loadSheets(), art(s?.stage || 1)]);
if (s) begin(s, (Date.now() - (s.t || Date.now())) / 1000);
else startScreen((cls) => begin({ cls, lv: 1, exp: 0, gold: 0, stage: 1, best: 1, push: true, auto: true, attr: { str: 0, con: 0, dex: 0, int: 0, wis: 0 }, pts: 0, eq: { weapon: null, armor: null, acc: null }, inv: [], hunt: false, bag: { hp: 3, mp: 1, atkS: 0, defS: 0 },
  job: -1, adv: 0, sk: { '1a0': 1 }, sp: 0, bar: ['1a0', null, null, null, null, null] }, 0));
