// "도전" 탭과 사냥터 밖 전투의 위쪽 표시줄. 새 도전을 더할 때는 index.html의 tSeg에 버튼, VIEWS에 그리는 함수를 넣는다
import { G, leaveRun, backRun } from './game.js';
import { TOWER, GRADES, MONSTERS, regionOf, lapName, bossOf, towerLv, towerBoss, towerReward, ELEMENTS } from './data.js';
import { startTower, towerOpen, towerRest } from './tower.js';
import { quitRush } from './rush.js';
import { dungeonPane, dungeonEvent } from './dungeonui.js';
import { autoPane } from './autoui.js';
import { stopDungeon } from './dungeon.js';
import { autoEvent, last } from './auto.js';
import { riftPane, riftEvent, riftFrame, initRift, runeNames } from './riftui.js';
import { riftWay } from './rift.js';
import { huntPane } from './huntui.js';
import { rushPane, rushEvent } from './rushui.js';
import { templePane, templeEvent } from './templeui.js';
import { raidPane, raidEvent } from './raidui.js';
import { powsText } from './powui.js';
import { lootBtn } from './lootui.js';
import { toast, closeMenu, held } from './ui.js';
import { gainText } from './gains.js';
import { save } from './save.js';

const $ = (id) => document.getElementById(id);
const num = (n) => Math.round(n).toLocaleString();
const VIEWS = { Auto: (box) => autoPane(box, (v) => { trialPane(v); $('paneTrial').scrollTop = 0; }), Tower: towerPane, Dungeon: dungeonPane, Rift: riftPane, Temple: templePane, Hunt: huntPane, Rush: rushPane, Raid: raidPane };
let view = 'Auto';

export function initTrial() {
  initRift();
  $('runOut').onclick = () => {
    if (G.run?.id === 'rush') return quitRush();
    const id = G.run?.id, dg = id === 'dungeon'; if (dg) stopDungeon();
    const B = { rift: ['틈', G.rift], dungeon: ['던전', G.dg], temple: ['신전', G.tp], tower: ['탑', G.tw] }[id]; if (B?.[1].auto) toast(`${B[0]}에서 나왔습니다\n남은 것은 뒤에서 이어서 돕니다`, 2.6); leaveRun();
  };
  for (const b of $('tSeg').children) b.onclick = () => { view = b.dataset.v; trialPane(); $('paneTrial').scrollTop = 0; };
}
export function trialPane(v) {
  if (v) view = v;
  for (const b of $('tSeg').children) { const on = b.dataset.v === view; b.setAttribute('aria-pressed', on); $('t' + b.dataset.v).hidden = !on; }
  $('tSeg').querySelector('[data-v=Rift]').classList.toggle('open', riftWay() === 'open');   // 틈이 열려 있으면 금빛
  VIEWS[view]($('t' + view));
}
const mmss = (s) => `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`;
// 뒤에서 도는 자동 진행. 버프 줄에 남은 시간만 짧게 보인다(자세한 것은 도전 탭의 한눈에). 쉬는 중에는 보이지 않는다
const SHORT = { rift: '틈', dungeon: '던전', temple: '신전', tower: '탑', raid: '레이드' };
export function backChip() {
  const R = G.party ? null : backRun(); if (!R) return '';
  return `<span class="bk">${SHORT[R.id] || '자동'} ${R.wait > 0 ? (R.party && !R.won ? '전멸' : '돌파') : mmss(Math.max(0, Math.ceil(R.left)))}</span>`;
}
// 매 프레임: 직접 들어간 곳의 남은 적과 남은 시간, 뒤에서 도는 자동 진행
let nextAt = 0;
export function trialFrame() {
  riftFrame(); const R = G.run; if (view === 'Auto' && performance.now() >= nextAt && !held && !$('menu').hidden && !$('paneTrial').hidden) { nextAt = performance.now() + 250; trialPane(); } $('run').hidden = !R && !G.boss; $('runT').hidden = $('runOut').hidden = !R; $('bossPct').hidden = !!R || !G.boss;
  const put = (id, t) => { if ($(id).textContent !== t) $(id).textContent = t; }, B = G.boss, who = B && `Lv.${B.lv} ${B.name.replace(/^두목 /, '')}`;
  if (B) put('bossPct', `${Math.max(0, Math.ceil(B.hp / B.max * 100))}%`);
  if (!R) { if (B) { put('runName', B.boss === 2 ? '지역 보스' : '두목'); put('runLeft', who); } return; }
  const s = Math.max(0, Math.ceil(R.left));
  put('runName', R.name); put('runLeft', R.wait > 0 ? '돌파!' : who || (R.info ? R.info() : R.boss && !R.late ? '보스를 잡으세요' : `남은 적 ${G.mons.length}`)); put('runT', mmss(s));
  $('runT').classList.toggle('low', s <= 10 && !(R.wait > 0));
}
// 뒤에서 돌아 얻은 것. L은 js/auto.js의 log
export function gotText(L) {
  const G5 = Object.entries(L.gem), sum = G5.reduce((a, [, n]) => a + n, 0);
  const mats = [L.stone && `강화석 ${L.stone}개`, sum && (G5.length < 3 ? G5.map(([k, n]) => `${k.slice(-1)}등급 ${ELEMENTS[k.slice(0, -1)].name}의 속성석 ${n}개`).join(' · ') : `속성석 ${sum}개`), L.items && `장비 ${L.items}개`, L.runes.length && `각인석: ${runeNames(L.runes)}`, L.pow.length && powsText(L.pow)].filter(Boolean);
  return `${L.id === 'rift' ? `시공의 틈 깊이 ${L.f} 닫음` : L.id === 'temple' ? `봉인된 신전 ${L.n}번 완료 · 가장 높은 등급 ${L.g.id}` : L.id === 'tower' ? `무한의 탑 ${L.n}개 층을 올라 ${L.f}층 돌파` : `요일 던전 ${L.n}번 완료`}\n${num(L.gold)} G · 경험치 ${num(L.exp)}${mats.length ? '\n' + mats.join(' · ') : ''}`;
}
export function trialEvent(e) {
  autoEvent(e); if (e.type === 'autoDone') { const [t, ...l] = gotText(e.log).split('\n'); gainText(t, l.join(' · '), 6); };
  dungeonEvent(e);
  raidEvent(e);
  rushEvent(e);
  riftEvent(e);
  templeEvent(e);
  if (e.type === 'trialOpen') toast('무한의 탑이 열렸습니다\n' + (G.tw.auto ? '사냥하는 동안 뒤에서 저절로 오릅니다' : '메뉴의 도전 탭에서 들어가세요'), 4);
  if (e.back && /^tower/.test(e.type)) return save(G);
  if (e.type === 'towerClear') { toast(`${e.f}층 돌파!\n${num(e.gold)} G · 경험치 ${num(e.exp)}${e.mats ? `\n${matText(e.mats)}` : ''}`, e.mats ? 2.6 : 1.7); save(G); }
  if (e.type === 'towerEnd') { toast(`${e.f}층 도전 실패\n${e.why === 'time' ? '시간이 다 됐습니다' : '쓰러졌습니다'} · 최고 기록 ${G.tower}층`, 3); save(G); }
}

/* ----- 무한의 탑 ----- */
const foes = (f) => { const b = towerBoss(f); return b === 2 ? `지역 보스 ${bossOf(towerLv(f)).name}` : b ? `두목과 부하 ${TOWER.guards}마리` : `몬스터 ${TOWER.count}마리`; };
const least = (w) => GRADES[w.findIndex(v => v > 0)];
export const matText = (m, html) => { const E = Object.keys(m.gem), one = E.length === 1 && ELEMENTS[E[0]]; return `강화석 ${m.stone}개 · ${m.g}등급 ${one ? `${html ? `<i style="--c:${one.col};font-style:normal;font-weight:600">${one.name}</i>` : one.name}의 속성석 ${m.gem[E[0]]}개` : `속성석 ${E.length}종 ${m.gem[E[0]]}개씩`}`; };
const prize = (f) => { const r = towerReward(f, G.lv); return `${num(r.gold)} G · 경험치 ${num(r.exp)}${r.gear ? ` · <b style="--c:${least(r.gear).col}">${least(r.gear).name} 이상 장비</b>` : ''}${r.mats ? `<br>${matText(r.mats, true)}` : ''}`; };
let drawn = '';
function towerPane(box) {
  const w = towerOpen() && towerRest(), R = backRun()?.id === 'tower' ? backRun().name : '';
  const key = [G.lv, G.tower, G.run?.name, JSON.stringify(G.tw), w?.m, R, last.tower?.f].join(); if (key === drawn && box.firstChild) return; drawn = key;
  const f = G.tower + 1, open = towerOpen(), b = document.createElement('button');
  box.innerHTML = `<div class="tTop"><div><small>최고 기록</small><b>${G.tower ? G.tower + '층' : '없음'}</b></div>
    <div class="tNext"><b>${f}층</b> <span>몬스터 Lv.${towerLv(f)}</span><small>${foes(f)} · 제한 시간 ${towerBoss(f) ? TOWER.bossLimit : TOWER.limit}초</small><small>${regionOf(towerLv(f)).mons.map(k => lapName(MONSTERS[k].name, towerLv(f))).join(', ')}</small><small>보상 ${prize(f)}</small></div></div>
    <h3>다음 층 보상</h3><div class="list tList">${Array.from({ length: 10 }, (_, i) => f + 1 + i).map(n => `<div class="${towerBoss(n) ? 'big' : ''}"><span>${n}층 <i>Lv.${towerLv(n)}</i></span><small>${foes(n)}</small><small>${prize(n)}</small></div>`).join('')}</div>
    <p class="tNote">깨면 바로 다음 층으로 올라갑니다. 보상은 층마다 한 번 받습니다. 쓰러지거나 시간이 다 되어도 잃는 것은 없고, 원래 사냥터로 돌아갑니다. 도전 횟수는 제한이 없습니다. 자동으로 올라도 직접 싸울 때와 같은 능력치로 싸우고 같은 보상을 받으며, 물약은 줄지 않습니다.</p>`;
  b.className = 'tGo'; b.disabled = !open || !!G.run; b.textContent = !open ? `레벨 ${TOWER.lv}에 열립니다` : G.run ? '도전 중' : `${f}층 직접 도전`;
  b.onclick = () => { if (startTower()) closeMenu(); }; const two = document.createElement('div'); two.className = 'tBtns'; two.append(b, lootBtn('Tower', f)); box.querySelector('.tTop').append(two);
  const row = document.createElement('div'), sw = document.createElement('button'); row.className = 'dAuto tAuto';
  const say = !open ? '' : !G.tw.auto ? '한 번 누르면 사냥하는 동안 뒤에서 막힐 때까지 알아서 오릅니다. 끌 때까지 이어집니다.' : R ? `뒤에서 오르는 중: ${R}` : w ? `${w.f}층에서 막혔습니다. 레벨이 오르거나 전투력이 ${TOWER.retry * 100}% 늘면, 아니면 ${w.m}분 뒤에 다시 도전합니다.` : '곧 뒤에서 이어 오릅니다. 요일 던전이 남아 있으면 던전을 먼저 돕니다.';
  row.innerHTML = `<small>${say}${last.tower ? `<br>지난 결과: ${gotText(last.tower).replaceAll('\n', ' · ')}` : ''}</small>`;
  sw.textContent = G.tw.auto ? '자동 오르기 멈추기' : '자동으로 오르기'; sw.disabled = !open; if (!G.tw.auto) sw.className = 'tGo'; sw.setAttribute('aria-pressed', G.tw.auto); sw.onclick = () => { G.tw.auto = !G.tw.auto; save(G); towerPane(box); }; row.append(sw); box.querySelector('.tTop').after(row);
}
