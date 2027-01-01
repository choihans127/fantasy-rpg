// "도전" 탭의 시공의 틈 화면, 전투 화면의 틈 단추, 결과 알림. 규칙은 js/rift.js
import { G, backRun } from './game.js';
import { RIFT, RUNES, ELEMENTS, MONSTERS, riftLv } from './data.js';
import { riftNow, riftOf, riftOpen, riftDone, riftWay, riftStep, riftReward, riftHave, riftUse, riftStuck, canForce, startRift } from './rift.js';
import { last } from './auto.js';
import { gotText } from './trialui.js';
import { lootBtn } from './lootui.js';
import { hitRift } from './render.js';
import { figure } from './sprites.js';
import { toast, closeMenu, openTab, held } from './ui.js';
import { save } from './save.js';
import { morph } from './morph.js';

const $ = (id) => document.getElementById(id), num = (n) => Math.round(n).toLocaleString(), pc = (v) => Math.round(v * 100);
const node = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const two = (n) => String(n).padStart(2, '0'), clock = (t) => { const d = new Date(t); return `${two(d.getHours())}:${two(d.getMinutes())}`; }, mmss = (s) => `${s / 60 | 0}:${two(s % 60)}`;
// 뽑힌 각인석을 이름마다 묶는다
export const runeNames = (l) => { const n = {}; for (const id of l) n[id] = (n[id] || 0) + 1; return Object.entries(n).map(([id, k]) => RUNES[id].name + (k > 1 ? ` ${k}개` : '')).join(', '); };
export const riftPrize = (r) => `각인석 ${r.n ? `<b>${r.n}개</b> · ${pc(r.luck)}% 확률로 1개 더` : `${pc(r.luck)}% 확률로 1개`}`;

export function initRift() { const go = () => openTab('Trial', 'Rift'); $('riftBtn').onclick = go; $('cv').onclick = (e) => { const r = $('cv').getBoundingClientRect(); if (hitRift(e.clientX - r.left, e.clientY - r.top)) go(); }; }   // 사냥터에 보이는 틈을 눌러도 열린다
let btnAt = 0, was = '';
export function riftFrame() {   // 전투 화면의 단추: 열려 있으면 남은 시간, 아니면 다음에 열리는 시각
  if (performance.now() < btnAt) return; btnAt = performance.now() + 250;
  const b = $('riftBtn'), N = riftNow(), on = N.open && !riftDone(N.no), t = !riftOpen() || G.run || G.party ? '' : on ? `<b>틈 열림</b>${mmss(N.left)}` : `<b>다음 틈</b>${clock(N.next)}`;
  if (!$('menu').hidden && !$('paneTrial').hidden && !$('tRift').hidden && !held) riftPane($('tRift'));   // 남은 시간이 흐르게
  if (t === was) return; was = t; b.hidden = !t; b.innerHTML = t; b.classList.toggle('on', on); b.setAttribute('aria-label', on ? '시공의 틈이 열려 있습니다' : '다음 시공의 틈');
}
let drawn = '';
export function riftPane(box) {
  const N = riftNow(), D = riftOf(N.no), open = riftOpen(), done = riftDone(N.no), way = riftWay(), step = riftStep(), r = riftReward(step), have = riftHave(), R = backRun()?.id === 'rift';
  const left = box.querySelector('.rfT'), say = N.open && !done ? `${mmss(N.left)} 뒤 닫힘` : `${clock(N.next)}에 열림`;
  const key = JSON.stringify([N.no, N.open, G.lv, G.best, G.rift, step, have, way, !!G.run, R, last.rift, riftStuck()]); if (key === drawn && box.firstChild) { if (left.textContent !== say) left.textContent = say; return; } drawn = key;
  const next = N.open && !done ? D : way === 'force' ? D : riftOf(N.no + 1), E = ELEMENTS[next.el];
  const top = node('div', 'tTop rfTop', `<canvas width="96" height="80"></canvas><div class="tNext"><b>${next.name}</b> <span>깊이 ${step} · 몬스터 Lv.${riftLv(step)}</span><small><b class="rfT">${say}</b>${done && N.open ? ' · 이번 틈은 닫았습니다' : ''}${G.rift.best ? ` · 최고 깊이 ${G.rift.best}` : ''}</small><small>${next.mons.map(k => MONSTERS[k].name).join(', ')} ${RIFT.count}마리와 수호자 ${next.boss.name}</small><small>약점 <b style="color:${ELEMENTS[E.weak].col}">${ELEMENTS[E.weak].name}</b> · 제한 시간 ${RIFT.limit / 60}분</small><small>${riftPrize(r)} · ${num(r.gold)} G · 경험치 ${num(r.exp)}</small></div>`);
  top.style.setProperty('--e', next.col); figure(top.firstChild, `mon:${next.boss.art}:boss`, next.boss.hue || ''); top.firstChild.dataset.k = next.id;
  const go = node('button', 'tGo', !open ? `레벨 ${RIFT.lv}에 열립니다` : G.run ? '도전 중' : way === 'open' ? '직접 들어가기' : way === 'force' ? '닫힌 틈 열기' : `${clock(N.next)}에 열림`), btns = node('div', 'tBtns');
  go.disabled = !way || !!G.run; go.onclick = () => { if (startRift()) closeMenu(); }; btns.append(go, lootBtn('Rift', step)); top.append(btns);
  const auto = node('div', 'dAuto tAuto', `<small>${!open ? '' : !G.rift.auto ? '한 번 누르면 틈이 열릴 때마다 뒤에서 알아서 들어갑니다. 끌 때까지 이어집니다.' : R ? `뒤에서 도는 중: ${backRun().name}` : riftStuck() ? '깊이 1도 깨지 못했습니다. 레벨이 오르거나 다음 틈이 열리면 다시 들어갑니다.' : way ? '곧 뒤에서 들어갑니다.' : `${clock(N.next)}에 열리면 뒤에서 저절로 들어갑니다.`}${last.rift ? `<br>지난 결과: ${gotText(last.rift).replaceAll('\n', ' · ')}` : ''}</small>`), sw = node('button', G.rift.auto ? '' : 'tGo', G.rift.auto ? '자동 들어가기 멈추기' : '자동으로 들어가기');
  sw.disabled = !open; sw.setAttribute('aria-pressed', G.rift.auto); sw.onclick = () => { G.rift.auto = !G.rift.auto; save(G); riftPane(box); }; auto.append(sw);
  const bag = node('div', 'rfHave', `<div><b>각인석 몫 ${have}번</b><span>${Array.from({ length: RIFT.max }, (_, i) => `<i class="${i < have ? 'on' : ''}"></i>`).join('')}</span></div><small>${have ? `한 번 깰 때 ${riftUse()}번을 써서 각인석을 몫마다 ${RIFT.per}개 받습니다` : '오늘 몫을 다 썼습니다. 지금부터는 확률로만 나옵니다'} · 닫힌 틈 열기 ${canForce() ? '오늘 1번 남음' : '오늘은 씀'}</small>`);
  const first = N.no + (N.open ? 0 : 1), list = node('div', 'rfList', Array.from({ length: 6 }, (_, i) => { const no = first + i, d = riftOf(no), t = N.start + (no - N.no) * RIFT.every * 6e4; return `<div class="${no === N.no && !done ? 'on' : ''}" style="--e:${d.col}"><b>${clock(t)}</b><span>${d.name}</span><small>${no === N.no ? done ? '닫음' : '열림' : ELEMENTS[d.el].name + ' 속성'}</small></div>`; }).join(''));
  morph(box, [top, auto, bag, node('h3', '', `열리는 시각<i>짝수 시마다 ${RIFT.open}분 동안</i>`), list,
    node('p', 'tNote', `각인석 몫은 하루 ${RIFT.day}번씩, ${RIFT.max}번까지 쌓입니다. 그래서 하루에 두 번만 깨도 그날 몫을 모두 받고, 며칠 쉬어도 밀리지 않습니다. 틈마다 한 번 깰 수 있고, 닫혀 있을 때도 하루 한 번은 열 수 있습니다. 깨면 한 단계 깊어지고, 못 깨면 한 단계 얕은 곳으로 다시 들어갑니다. 쓰러져도 잃는 것은 없습니다. 자동으로 들어가도 직접 싸울 때와 같은 보상을 받으며, 물약은 줄지 않습니다.`)]);
}
export function riftEvent(e) {
  if (e.type === 'riftStart') toast(`${e.D.name} 깊이 ${e.step}\n약점 속성: ${ELEMENTS[ELEMENTS[e.D.el].weak].name}`, 2);
  if (e.back) return void (e.type === 'riftClear' && save(G));   // 뒤에서 돈 것은 끝난 뒤에 알린다(js/trialui.js의 autoDone)
  if (e.type === 'riftClear') { toast(`틈을 닫았습니다!\n${e.runes.length ? `각인석: ${runeNames(e.runes)}\n` : ''}${num(e.gold)} G · 경험치 ${num(e.exp)}`, 3.4); save(G); }
  if (e.type === 'riftEnd') toast(`${e.D.name} 깊이 ${e.step} 실패\n${e.why === 'time' ? '시간이 다 됐습니다' : '쓰러졌습니다'} · ${e.step > 1 ? '한 단계 얕은 곳으로 다시 들어갈 수 있습니다' : '몫은 줄지 않았습니다'}`, 3);
}
