// "스킬 · 전직" 탭의 각인석 창. 왼쪽은 끼운 칸과 돌 목록, 오른쪽은 고른 돌의 설명. 규칙은 js/rune.js와 game.js의 wearRune, 수치는 data.js의 RUNE, 돌은 runes.js
import { G, say, mpOf, skillOf, putSkill, wearRune, tradePlace, runeAct, runeMight, might } from './game.js';
import { RUNE, runesOf, runeOf as faceOf, SLOTS, BUFFS, UP_AT, isBuff, runeKey, runeSkill, runeText, upText } from './data.js';
import { runeSlots, runeLv, runeLeft, runeCost, raiseRune } from './rune.js';
import { iconUrl } from './icons.js';
import { ask } from './ask.js';
import { openCraft } from './craftui.js';
import { save } from './save.js';

const num = (n) => Math.round(n).toLocaleString();
const el = (tag, cls = '', html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const img = (id) => `<img alt="" src="${iconUrl(runeOf(id).name)}">`;
const runeOf = (id) => faceOf(id, G.job);   // 지금 캐릭터의 갈래에게 이 돌이 무엇인지
let pick = '', mode = '', msg = '', key = '';   // pick: 고른 돌. mode: 'slot' 바꿔 낄 각인석 칸을 고르는 중, 'bar' 각인 스킬을 올릴 스킬 칸을 고르는 중, 'swap' 맞바꿀 돌을 고르는 중. msg: 방금 한 일
export const resetRune = () => { pick = mode = msg = key = ''; };
// 다음 레벨에 달라지는 숫자만 "피해 2604% → 2856%"처럼. 각인 효과와, 글의 모양까지 달라질 때는 글 전체
const NUM = /\d[\d.,]*(%|초)?/g;
export const nextOf = (a, b) => { const A = [...a.matchAll(NUM)], Z = [...b.matchAll(NUM)]; if (a.replace(NUM, '#') !== b.replace(NUM, '#')) return b;
  return A.flatMap((m, i) => m[0] === Z[i][0] ? [] : `${m[1] === '초' ? '시간' : (/초당\s*$/.test(a.slice(0, m.index)) ? '초당 ' : '') + (/^\s*(피해|회복|출혈|독|화상)/.exec(a.slice(m.index + m[0].length))?.[1] || '') || /받는 피해\s*$/.exec(a.slice(0, m.index))?.[0].trim() || a.slice(0, m.index).trim().split(' ').pop().replace(/의$/, '')} ${m[0]} → ${Z[i][0]}`).join(', ') || b; };
const barOf = (id) => isBuff(runeOf(id).skill) ? Array.from({ length: BUFFS }, (_, i) => SLOTS + i) : [5, 2, 3, 4, 1, 0];   // 공격 칸은 전투 화면과 같은 자리
const lost = (id) => !!runeOf(id).skill && G.rune.on.includes(id) && !G.bar.includes(runeKey(id));   // 끼웠지만 스킬 칸에 없는 각인 스킬

export function runePane(box) {
  const IDS = runesOf(G.cls); if (!IDS.includes(pick)) pick = IDS[0];
  const now = JSON.stringify([G.rune, G.lv, G.cls, G.job, G.tier, G.bar, pick, mode, msg]); if (now === key && box.firstChild) return; key = now;
  const redo = () => runePane(box), act = (fn, note = '') => { mode = ''; if (fn() === false) return redo(); msg = note; save(G); redo(); };
  const open = runeSlots(G), on = G.rune.on, L = el('div', 'treeCol'), D = el('div', 'detail'), wear = (i) => act(() => { const r = wearRune(pick, i); if (r && lost(pick)) mode = 'bar'; return r; }, '끼웠습니다.');
  const swap = (to) => ask('이 각인석으로 바꿀까요?', `${runeOf(pick).name} ${runeLv(G, pick)}레벨이 ${runeOf(to).name} ${runeLv(G, pick)}레벨이 됩니다.${runeLv(G, to) ? `\n가지고 있던 ${runeOf(to).name} ${runeLv(G, to)}레벨은 ${runeOf(pick).name} ${runeLv(G, to)}레벨이 됩니다.` : ''}\n이 돌은 다시 바꿀 수 없습니다.`, '바꾸기', () => act(() => { const r = tradePlace(pick, to); if (r) pick = to; return r; }, '바꿨습니다.'));
  // 끼운 칸
  const row = el('div', 'rnSlots' + (mode === 'slot' ? ' arm' : ''));
  RUNE.at.forEach((lv, i) => {
    const id = i < open ? on[i] : null, b = el('button', id ? 'own' : '', `<i>${id ? img(id) : ''}</i><span>${id ? `<b>${runeOf(id).name}</b><small>${lost(id) ? '칸에 없음' : `${runeLv(G, id)}레벨`}</small>` : i < open ? '<b>빈칸</b>' : `<small>레벨 ${lv}에 열림</small>`}</span>`);
    b.disabled = i >= open; b.setAttribute('aria-pressed', !!id && id === pick); b.onclick = () => { if (mode === 'slot') return wear(i); if (id) { pick = id; mode = msg = ''; redo(); } else if (runeLv(G, pick) && !on.includes(pick)) wear(i); }; row.append(b);
  });
  L.append(el('div', 'spLeft', `<span>각인석 조각 <b>${G.rune.dust}</b></span><small>제작 탭에서 조각 ${RUNE.trade}개로 원하는 각인석 1개</small>`), row);
  for (const [name, note, list] of [['각인 스킬', `시공의 틈과 지역 보스(${RUNE.boss.stage}단계부터)에서 나옵니다`, IDS.filter(id => runeOf(id).skill)], ['각인 효과', G.job >= 0 ? '같은 돌을 모아 강화하고, 언제든 바꿔 끼웁니다' : '2차 전직을 하면 그 직업의 각인석으로 바뀝니다', IDS.filter(id => !runeOf(id).skill)]]) {
    const grid = el('div', 'rnGrid');
    for (const id of list) {
      const v = runeLv(G, id), c = runeCost(G, id), b = el('button', `${v ? 'own' : ''}${on.includes(id) ? ' in' : ''}`, `<i>${img(id)}</i><span>${runeOf(id).name}</span><small>${!v ? '없음' : `${v}레벨${c === null ? '' : ` · ${runeLeft(G, id)}/${c}`}`}</small>`);
      if (c !== null && runeLeft(G, id) >= c) b.classList.add('can'); if (mode === 'swap' && id !== pick) b.classList.add('arm'); b.setAttribute('aria-pressed', id === pick); b.onclick = () => { if (mode === 'swap' && id !== pick) return swap(id); pick = id; mode = msg = ''; redo(); }; grid.append(b);
    }
    L.append(el('div', 'tHead', `<h3>${name}</h3><small>${note}</small>`), grid);
  }
  // 고른 돌
  const id = pick, R = runeOf(id), v = runeLv(G, id), at = on.indexOf(id), s = runeSkill(id, G.job, Math.max(1, v)), c = runeCost(G, id), btn = (t, can, fn, cls = '') => { const b = el('button', cls, t); b.disabled = !can; b.onclick = fn; return b; };
  const acts = el('div', 'rnActs');   // 버튼은 맨 아래에 두 칸씩. 설명이 가장 긴 돌도 넘기지 않고 다 보이게
  D.append(el('div', 'dHead rnHead', `<i>${img(id)}</i><span><b>${R.name}</b><small>${s ? `${isBuff(s) ? '버프' : '공격'} · 마나 ${num(mpOf(s))} · ${s.cd}초` : '효과 · 항상 적용'} · ${v}/${RUNE.max}</small></span>`));
  if (mode === 'bar') {
    const pad = el('div', 'pad'); D.append(el('p', '', '이 스킬을 올릴 칸을 누르세요. 그 칸의 스킬과 바뀝니다.'), pad);
    for (const i of barOf(id)) { const o = skillOf(G.bar[i]), b = el('button', 'slot' + (o?.rune === id ? ' me' : ''), `<i class="ic">${o ? `<img alt="" src="${iconUrl(o.name)}">` : ''}</i><span>${o ? o.name : '빈칸'}</span>`); b.onclick = () => act(() => o?.rune !== id && putSkill(runeKey(id), i), '스킬 칸에 올렸습니다.'); pad.append(b); }
    D.append(btn('나중에', true, () => { mode = ''; redo(); }, 'main')); box.replaceChildren(wrap(L, D)); return;
  }
  if (mode === 'swap') { D.append(el('p', '', `왼쪽에서 바꿀 돌을 누르세요. ${v}레벨과 남는 돌이 그대로 옮겨 갑니다. 이미 가진 돌이면 서로 맞바꿉니다.`), btn('취소', true, () => { mode = ''; redo(); }, 'main')); box.replaceChildren(wrap(L, D)); return; }
  D.append(el('p', '', (v ? '' : '1레벨: ') + say(runeText(id, G.job, Math.max(1, v)))));
  if (v && v < RUNE.max) D.append(el('p', 'next', `다음 레벨: ${R.skill ? nextOf(say(runeText(id, G.job, v)), say(runeText(id, G.job, v + 1))) : say(runeText(id, G.job, v + 1))}`));
  if (s) D.append(el('ul', 'rankUps', s.up.map((_, i) => `<li${v >= UP_AT[i] ? ' class="on"' : ''}><b>${UP_AT[i]}레벨</b>${say(upText(s, i))}</li>`).join('')));
  if (v) {   // 이 돌이 전투력을 얼마나 바꾸는지. 빈칸이 없으면 칸마다 바꿨을 때를 끼운 칸 고르기에서 본다
    const free = on.findIndex((x, i) => !x && i < open), base = might(), d = at >= 0 ? base - runeMight(on.map(x => x === id ? null : x)) : free >= 0 ? runeMight(on.map((x, i) => i === free ? id : x)) - base : null;
    if (d !== null) D.append(el('small', 'rnMt', `${at >= 0 ? '끼운 효과' : '끼우면'} 전투력 <b class="${d < 0 ? 'down' : ''}">${d < 0 ? '−' : '+'}${num(Math.abs(d))}</b>`));
    if (mode === 'slot') D.append(el('p', 'rnMsg', '왼쪽 위에서 바꿔 낄 칸을 누르세요.')); else if (msg) D.append(el('p', 'rnMsg', msg)); else if (lost(id)) D.append(el('p', 'rnMsg', '스킬 칸에 없어서 쓰지 않습니다.'));
    acts.append(at >= 0 ? btn('빼기', true, () => act(() => wearRune(null, at), '뺐습니다.'), 'main') : btn(!open ? `레벨 ${RUNE.at[0]}부터` : mode === 'slot' ? '취소' : free >= 0 ? '끼우기' : '바꿔 끼우기', open, () => { if (free >= 0) return wear(free); mode = mode ? '' : 'slot'; msg = ''; redo(); }, 'main'));
    if (at >= 0 && s) acts.append(btn(lost(id) ? '칸에 올리기' : '칸 옮기기', true, () => { mode = 'bar'; msg = ''; redo(); }));
    if (c !== null) acts.append(btn(`강화 (${runeLeft(G, id)}/${c})`, runeLeft(G, id) >= c, () => act(() => runeAct(() => raiseRune(G, id)), `${v + 1}레벨이 되었습니다.`), 'rnUp'));
  } else D.append(el('p', 'rnMsg', msg || '아직 얻지 못했습니다.'));
  if (G.rune.swap.includes(id)) acts.append(btn('다른 돌로<br>바꾸기(1회)', true, () => { mode = 'swap'; msg = ''; redo(); }));
  if (v < RUNE.max || runeLeft(G, id)) acts.append(btn(v < RUNE.max && G.rune.dust >= RUNE.trade && acts.childElementCount < 4 ? '조각으로<br>만들기 (가능)' : '조각으로<br>만들기', true, () => openCraft('RuneUp', id)));
  D.append(acts);
  box.replaceChildren(wrap(L, D));
}
const wrap = (...x) => { const w = el('div', 'treeWrap'); w.append(...x); return w; };
