// "도전" 탭과 사냥터 밖 전투의 위쪽 표시줄. 새 도전을 더할 때는 index.html의 tSeg에 버튼, VIEWS에 그리는 함수를 넣는다
import { G, leaveRun } from './game.js';
import { QUIT_REST, TOWER, GRADES, MONSTERS, regionOf, lapName, bossOf, towerLv, towerBoss, towerReward, ELEMENTS } from './data.js';
import { startTower, stopTower, towerOpen, towerWait, towerNext } from './tower.js';
import { dungeonPane, dungeonEvent, dungeonLeft } from './dungeonui.js';
import { stopDungeon, dungeonNext } from './dungeon.js';
import { huntPane } from './huntui.js';
import { raidPane, raidEvent } from './raidui.js';
import { lootBtn } from './lootui.js';
import { toast, closeMenu } from './ui.js';
import { save } from './save.js';

const $ = (id) => document.getElementById(id);
const num = (n) => Math.round(n).toLocaleString();
const VIEWS = { Tower: towerPane, Dungeon: dungeonPane, Hunt: huntPane, Raid: raidPane };
let view = 'Dungeon';

export function initTrial() {
  $('runOut').onclick = () => {   // 나온 곳만 잠깐 쉰다. 레이드는 저절로 들어가는 곳이 아니다
    const id = G.run?.id, dg = id === 'dungeon'; if (dg) stopDungeon(); if (id === 'tower') stopTower();
    if (dg ? G.dg.auto : id === 'tower' && G.tw.auto) toast(`${dg ? '던전' : '탑'}에서 나왔습니다\n${QUIT_REST}분 뒤에 저절로 다시 들어갑니다`, 2.6); leaveRun();
  };
  for (const b of $('tSeg').children) b.onclick = () => { view = b.dataset.v; trialPane(); $('paneTrial').scrollTop = 0; };
}
export function trialPane(v) {
  if (v) view = v;
  for (const b of $('tSeg').children) { const on = b.dataset.v === view; b.setAttribute('aria-pressed', on); $('t' + b.dataset.v).hidden = !on; }
  const n = dungeonLeft(); $('tSeg').querySelector('[data-v=Dungeon]').textContent = n ? `요일 던전 · ${n}번` : '요일 던전'; $('tSeg').querySelector('[data-v=Tower]').textContent = G.tower ? `무한의 탑 · ${G.tower}층` : '무한의 탑';
  VIEWS[view]($('t' + view));
}
// 매 프레임: 자동으로 도는 중인지, 남은 적과 남은 시간. 사냥터에서는 다음에 저절로 들어갈 때까지 남은 시간
let nextAt = 0;
export function trialFrame() {
  const R = G.run; $('run').hidden = !R;
  if (R || G.boss) { $('runNext').hidden = true; nextAt = 0; }   // 보스 체력바와 같은 자리
  else if (performance.now() >= nextAt) { nextAt = performance.now() + 500; const t = [dungeonNext(), towerNext()].filter(Boolean).join('  |  '); if ($('runNext').textContent !== t) $('runNext').textContent = t; $('runNext').hidden = !t; }
  if (!R) return;
  const put = (id, t) => { if ($(id).textContent !== t) $(id).textContent = t; }, s = Math.max(0, Math.ceil(R.left));
  put('runName', R.name); $('runAuto').hidden = !G.auto || R.id === 'raid'; put('runLeft', R.wait > 0 ? '돌파!' : G.boss || (R.boss && !R.late) ? '보스를 잡으세요' : `남은 적 ${G.mons.length}`); put('runT', `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`);
  $('runT').classList.toggle('low', s <= 10 && !(R.wait > 0));
}
export function trialEvent(e) {
  dungeonEvent(e);
  raidEvent(e);
  if (e.type === 'trialOpen') toast('무한의 탑이 열렸습니다\n' + (G.tw.auto ? '자동 사냥 중에 저절로 오릅니다' : '메뉴의 도전 탭에서 들어가세요'), 4);
  if (e.type === 'towerStart') toast(e.auto ? `무한의 탑${e.f === 1 && !G.tw.stuck ? '이 열렸습니다' : ''}\n${e.f}층에 도전합니다` : `${e.f}층`, e.auto ? 1.6 : 1);
  if (e.type === 'towerClear') { toast(`${e.f}층 돌파!\n${num(e.gold)} G · 경험치 ${num(e.exp)}${e.mats ? `\n${matText(e.mats)}` : ''}`, e.mats ? 2.6 : 1.7); save(G); }
  if (e.type === 'towerEnd') { toast(`${e.f}층 도전 실패\n${e.why === 'time' ? '시간이 다 됐습니다' : '쓰러졌습니다'} · 최고 기록 ${G.tower}층`, 3); save(G); }
}

/* ----- 무한의 탑 ----- */
const foes = (f) => { const b = towerBoss(f); return b === 2 ? `지역 보스 ${bossOf(towerLv(f)).name}` : b ? `두목과 부하 ${TOWER.guards}마리` : `몬스터 ${TOWER.count}마리`; };
const least = (w) => GRADES[w.findIndex(v => v > 0)];
export const matText = (m, html) => { const E = Object.keys(m.gem), one = E.length === 1 && ELEMENTS[E[0]]; return `강화석 ${m.stone}개 · ${m.g}등급 ${one ? `${html ? `<i style="color:${one.col};font-style:normal;font-weight:600">${one.name}</i>` : one.name}의 속성석 ${m.gem[E[0]]}개` : `속성석 ${E.length}종 ${m.gem[E[0]]}개씩`}`; };
const prize = (f) => { const r = towerReward(f, G.lv); return `${num(r.gold)} G · 경험치 ${num(r.exp)}${r.gear ? ` · <b style="color:${least(r.gear).col}">${least(r.gear).name} 이상 장비</b>` : ''}${r.mats ? `<br>${matText(r.mats, true)}` : ''}`; };
let drawn = '';
function towerPane(box) {
  const why = towerOpen() ? towerWait() : '';
  const key = [G.lv, G.tower, G.run?.name, JSON.stringify(G.tw), why].join(); if (key === drawn && box.firstChild) return; drawn = key;
  const f = G.tower + 1, open = towerOpen(), b = document.createElement('button');
  box.innerHTML = `<div class="tTop"><div><small>최고 기록</small><b>${G.tower ? G.tower + '층' : '없음'}</b></div>
    <div class="tNext"><b>${f}층</b> <span>몬스터 Lv.${towerLv(f)}</span><small>${foes(f)} · 제한 시간 ${towerBoss(f) ? TOWER.bossLimit : TOWER.limit}초</small><small>${regionOf(towerLv(f)).mons.map(k => lapName(MONSTERS[k].name, towerLv(f))).join(', ')}</small><small>보상 ${prize(f)}</small></div></div>
    <h3>다음 층 보상</h3><div class="list tList">${Array.from({ length: 10 }, (_, i) => f + 1 + i).map(n => `<div class="${towerBoss(n) ? 'big' : ''}"><span>${n}층 <i>Lv.${towerLv(n)}</i></span><small>${foes(n)}</small><small>${prize(n)}</small></div>`).join('')}</div>
    <p class="tNote">깨면 바로 다음 층으로 올라갑니다. 보상은 층마다 한 번 받습니다. 쓰러지거나 시간이 다 되어도 잃는 것은 없고, 원래 사냥터로 돌아갑니다. 도전 횟수는 제한이 없습니다. 도중에 직접 나가면 ${QUIT_REST}분 동안 저절로 들어가지 않습니다.</p>`;
  b.className = 'tGo'; b.disabled = !open || !!G.run; b.textContent = !open ? `레벨 ${TOWER.lv}에 열립니다` : G.run ? '도전 중' : `${f}층 도전`;
  b.onclick = () => { if (startTower()) closeMenu(); }; const two = document.createElement('div'); two.className = 'tBtns'; two.append(b, lootBtn('Tower', f)); box.querySelector('.tTop').append(two);
  const row = document.createElement('div'), sw = document.createElement('button'); row.className = 'dAuto tAuto';
  row.innerHTML = `<small>${why || '자동 사냥 중에 저절로 들어가 막힐 때까지 오릅니다. 요일 던전이 남아 있으면 던전을 먼저 돕니다.'}</small>`;
  sw.textContent = `자동 도전 ${G.tw.auto ? 'ON' : 'OFF'}`; sw.setAttribute('aria-pressed', G.tw.auto); sw.onclick = () => { G.tw.auto = !G.tw.auto; G.tw.skip = 0; save(G); towerPane(box); }; row.append(sw); box.querySelector('.tTop').after(row);
}
