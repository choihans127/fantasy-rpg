// "도전" 탭의 요일 던전 화면(오늘 열린 던전, 요일표)과 "성장" 탭의 속성 화면
import { keepDrawn } from './lost.js';
import { G } from './game.js';
import { autoBtn } from './autoui.js';
import { DUNGEON, DUNGEONS, ELEMENTS, ELEM, REGION_EL, REGIONS, MONSTERS } from './data.js';
import { dungeonOpen, stepOf, stepLv, dungeonReward, openToday, triesOf, triesLeft, startDungeon, elemNeed, gemHave, raiseElem, mergeGems } from './dungeon.js';
import { lootBtn } from './lootui.js';
import { openCraft } from './craftui.js';
import { infusePane } from './infuseui.js';
import { draw, getArt } from './sprites.js';
import { toast, news, closeMenu } from './ui.js';
import { save } from './save.js';

const num = (n) => Math.round(n).toLocaleString(), DAY = ['일', '월', '화', '수', '목', '금', '토'];
const el = (id) => `<b style="--c:${ELEMENTS[id].col}">${ELEMENTS[id].name}</b>`;
const prizeName = (D, g) => D.id === 'stone' ? '강화석' : `${g}등급 ${ELEMENTS[D.id].name}의 속성석`;
export const dungeonLeft = () => dungeonOpen() ? DUNGEONS.reduce((a, D) => a + triesLeft(D), 0) : 0;   // 오늘 남은 횟수를 모두 더한 것
const h3 = (t) => { const e = document.createElement('h3'); e.innerHTML = t; return e; }, div = (c, h = '') => { const e = document.createElement('div'); e.className = c; e.innerHTML = h; return e; };
const btn = (t, can, fn) => { const b = document.createElement('button'); b.textContent = t; b.disabled = !can; b.onclick = fn; return b; };
let drawn = '', elemKey = '';
export function dungeonPane(box) {
  const day = new Date().getDay(), key = JSON.stringify([day, G.lv, G.dg, !!G.run, DUNGEONS.map(stepOf), DUNGEONS.map(triesLeft)]);
  if (key === drawn && box.firstChild) return; drawn = key;
  const open = dungeonOpen();
  const cards = div('dgs');
  for (const D of DUNGEONS.filter(D => openToday(D, day))) {
    const step = stepOf(D), r = dungeonReward(D, step), left = triesLeft(D), E = ELEMENTS[D.id], d = div('dg', `<canvas width="64" height="64"></canvas><div><b>${D.name}</b><small>${step}단계 · Lv.${stepLv(step)}${G.dg.best[D.id] ? ` · ${G.dg.best[D.id]}단계까지 깸` : ''}</small><small>${E ? `${el(D.id)} 속성 · 약점 ${el(E.weak)}` : '속성 없음'}</small><small>${prizeName(D, r.g)} <b>${r.n}개</b></small><small>${num(r.gold)} G · 경험치 ${num(r.exp)}</small></div>`);
    d.style.setProperty('--e', E ? E.col : '#a8c8ff'); face(d.querySelector('canvas'), D);
    const b = btn(!open ? `레벨 ${DUNGEON.lv}에 열림` : G.run ? '도전 중' : left ? `직접 입장 ${left}/${triesOf(D, day)}` : '오늘은 끝', open && left && !G.run, () => { if (startDungeon(D.id)) closeMenu(); });
    b.className = 'tGo'; d.append(lootBtn('Dungeon', D.id), b); cards.append(d);
  }
  const auto = div('dAuto', `<div><div class="chips">${DUNGEONS.filter(D => openToday(D, day)).map(D => `<span class="${triesLeft(D) ? '' : 'off'}">${ELEMENTS[D.id] ? el(D.id) : '<b>강화석</b>'} ${triesLeft(D)}/${triesOf(D, day)}</span>`).join('')}</div></div>`); auto.append(autoBtn('dungeon'));
  const week = div('week', [1, 2, 3, 4, 5, 6, 0].map(i => { const D = DUNGEONS.find(D => D.day === i); return `<div${i === day ? ' class="on"' : ''}><b>${DAY[i]}</b>${D ? el(D.id) : '<b>전부</b>'}</div>`; }).join(''));
  const note = document.createElement('p'); note.className = 'tNote'; note.textContent = `몬스터 ${DUNGEON.count}마리를 잡으면 나오는 보스를 ${DUNGEON.limit / 60}분 안에 잡으면 깹니다. 깨면 다음 단계로 오르고, 못 깨면 한 단계 내려갑니다. 깼을 때만 횟수가 줄고 자정에 다시 찹니다. 강화석 던전은 매일 열립니다. 자동으로 돌아도 보상은 같고 물약은 줄지 않습니다.`;
  box.replaceChildren(h3(`오늘의 던전<i>${DAY[day]}요일 · 남은 횟수</i>`), auto, cards, week, note);
}
// "성장" 탭의 속성: 요일 던전에서 얻은 속성석으로 속성 힘을 올린다
let arming = false;   // 성장 탭의 속성: 속성 힘과 무기 속성 중에 보고 있는 것
export function elemPane(box) {
  if (!box.firstChild) box.append(div('segs'), div('elBox'));
  const [tabs, body] = box.children, turn = (on) => { if (arming !== on) { arming = on; elemKey = ''; body.replaceChildren(); elemPane(box); } };
  if (!tabs.firstChild) tabs.append(btn('속성 힘', true, () => turn(false)), btn('무기 속성', true, () => turn(true)));
  [...tabs.children].forEach((b, i) => b.setAttribute('aria-pressed', !!i === arming));
  if (arming) infusePane(body); else powerPane(body);
}
function powerPane(box) {
  const key = JSON.stringify([G.gem, G.elem]); if (key === elemKey && box.firstChild) return; elemKey = key;
  const power = div('elems');
  for (const id in ELEMENTS) {
    const n = G.elem[id], max = n >= ELEM.max, foe = Object.keys(ELEMENTS).find(k => ELEMENTS[k].weak === id), at = REGIONS.filter(R => REGION_EL[R.name] === foe).map(R => R.name);
    const c = elemNeed(id), have = c && gemHave(id, c.g), own = G.gem[id].map((v, i) => v ? `<b>${i + 1}등급</b> ${v}` : '').filter(Boolean).join(' · ');
    const d = div('elem', `<span>${el(id)} ${n}단계<i>${n ? `+${Math.round(n * ELEM.up * 100)}%` : ''}</i></span><small>${own || '속성석 없음'}</small><small>${ELEMENTS[foe].name} 속성에게 강함: ${at.join(', ')}</small>`);
    const m = btn('', mergeGems(id, true), () => openCraft('GemUp', [id, c.g])), b = btn('', !max && have >= c.n, () => raiseElem(id)); b.innerHTML = max ? '최고 단계' : `올리기<br>${c.g}등급 ${have}/${c.n}`; b.className = 'up'; b.dataset.rep = 'elem-' + id; m.innerHTML = '합치러<br>가기'; d.append(m, b); power.append(d);
  }
  const gn = document.createElement('p'); gn.className = 'tNote'; gn.textContent = `약한 몬스터에게 주는 피해가 단계마다 ${Math.round(ELEM.up * 100)}%씩 늘어납니다. 속성석은 요일 던전에서 나오고, 높은 등급은 낮은 등급이 필요할 때 저절로 ${ELEM.merge}개로 나눠 씁니다.`;
  box.replaceChildren(power, gn);
}
function face(cv, D) { keepDrawn(cv, () => { cv.width = cv.width; face(cv, D); }); const g = cv.getContext('2d'), K = MONSTERS[D.mons[1]]; g.imageSmoothingEnabled = false; g.scale(2, 2); getArt('mon:' + K.art).then(() => draw(g, 'mon:' + K.art, { t: 0 }, 16, 29, false, 1, K.tint)); }
export function dungeonEvent(e) {
  if (e.type === 'dungeonStart') news(e.D.name, ELEMENTS[e.D.id] ? `약점 ${ELEMENTS[ELEMENTS[e.D.id].weak].name}` : '강화석이 나옵니다');
  if (e.back) return void (e.type === 'dungeonClear' && save(G));   // 뒤에서 돈 것은 끝난 뒤에 한 번에 알린다(js/trialui.js의 autoDone)
  if (e.type === 'dungeonClear') { toast(`${e.D.name} ${e.step}단계 돌파!\n${prizeName(e.D, e.g)} ${e.n}개 · ${num(e.gold)} G · 경험치 ${num(e.exp)}`, 3.2); save(G); }
  if (e.type === 'dungeonEnd') toast(`${e.D.name} ${e.step}단계 실패\n${e.why === 'time' ? '시간이 다 됐습니다' : '쓰러졌습니다'} · ${e.step > 1 ? '한 단계 내려서 이어 갑니다' : '횟수는 줄지 않았습니다'}`, 3);
}
