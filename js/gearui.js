// 장비 탭과 드롭 알림
import { G, wear, sellItem, sellWeak, hunt, endHunt } from './game.js';
import { GRADES, MYTHIC, GEAR, DROPS, BOSS_EVERY, bossOf, stageLabel } from './data.js';
import { power, GEAR_SLOTS, sellPrice, mainText, traitText, optText, fxText } from './items.js';

const $ = (id) => document.getElementById(id);
const num = (n) => Math.round(n).toLocaleString();
const SLOT = { weapon: '무기', armor: '방어구', acc: '장신구' };
export const gradeName = (it) => `<b class="gn ${it.g === MYTHIC ? 'myth' : ''}" style="--g:${GRADES[it.g].col}">${it.name}</b>`;

const fxHtml = (it) => fxText(it).map(t => `<small class="sp">◆ ${t}</small>`).join('');
const traitHtml = (it) => it.wt ? `<small class="tr">${traitText(it)}</small>` : '';
function card(it, btns, diff) {
  const d = document.createElement('div'); d.className = 'gear' + (it.g === MYTHIC ? ' mythCard' : ''); d.style.setProperty('--g', GRADES[it.g].col);
  d.innerHTML = `<div class="gt">${gradeName(it)}<em>${GRADES[it.g].name} · Lv.${it.lv} ${SLOT[it.slot]}</em></div><small>${mainText(it)}${diff || ''}</small>${traitHtml(it)}${it.opts.length ? `<small class="op">${optText(it)}</small>` : ''}${fxHtml(it)}`;
  if (btns.length) { const b = document.createElement('div'); b.className = 'gb'; for (const [t, fn] of btns) { const x = document.createElement('button'); x.textContent = t; x.onclick = fn; b.append(x); } d.append(b); }
  return d;
}
const none = (t) => { const d = document.createElement('div'); d.className = 'off'; d.textContent = t; return d; };

export function initGear() {
  $('sellWeak').onclick = () => sellWeak();
}
export function gearPane() {
  $('worn').replaceChildren(...GEAR_SLOTS.map(s => G.eq[s] ? card(G.eq[s], []) : none(`${SLOT[s]} 없음`)));
  $('invLabel').textContent = `가방 ${G.inv.length}/${GEAR.bagMax}`;
  const list = [...G.inv].sort((a, b) => b.g - a.g || power(b) - power(a));
  $('inv').replaceChildren(...(list.length ? list.map(it => {
    const now = power(G.eq[it.slot]), up = power(it) > now;
    return card(it, [['착용', () => wear(it)], [`판매 ${num(sellPrice(it))} G`, () => sellItem(it)]], up ? ' <i class="up">▲ 더 강함</i>' : '');
  }) : [none('두목과 보스를 잡으면 장비가 나옵니다')]));
  $('sellWeak').disabled = !G.inv.some(it => it.g <= 2 && power(it) <= power(G.eq[it.slot]));
  const rows = [];
  for (let s = BOSS_EVERY; s < G.best; s += BOSS_EVERY) {
    const d = document.createElement('div'), b = document.createElement('button'), on = G.hunt && G.stage === s; d.className = 'shop';
    d.innerHTML = `<span>Lv.${s} ${bossOf(s).name}</span><small>${stageLabel(s)}</small>`;
    b.textContent = on ? '그만하기' : '사냥하기'; b.onclick = () => { on ? endHunt() : hunt(s); $('menu').hidden = true; }; d.append(b); rows.unshift(d);
  }
  $('huntList').replaceChildren(...(rows.length ? rows : [none(`${stageLabel(BOSS_EVERY)}의 보스를 잡으면 열립니다`)]));
  const line = (n, d) => { const sum = d.weights.reduce((a, b) => a + b); return `<div><span>${n}</span><small>${d.weights.map((w, i) => w ? `<b style="color:${GRADES[i].col}">${GRADES[i].name} ${+(w / sum * d.chance * 100).toFixed(2)}%</b>` : '').filter(Boolean).join(' ')}</small></div>`; };
  $('rates').innerHTML = line('두목', DROPS.mini) + line('지역 보스', DROPS.boss);
}
let dropT = 0;
export function showDrop(it, note) {
  const el = $('drop'), my = it.g === MYTHIC; el.className = 'drop' + (my ? ' mythDrop' : ''); el.style.setProperty('--g', GRADES[it.g].col);
  el.innerHTML = `<em>${GRADES[it.g].name}</em>${gradeName(it)}<small>${mainText(it)}</small>${it.slot === 'acc' && it.opts.length ? `<small>${optText(it)}</small>` : ''}${fxHtml(it)}${note ? `<small>${note}</small>` : ''}`;
  el.hidden = false; clearTimeout(dropT); dropT = setTimeout(() => { el.hidden = true; }, my ? 6000 : 3200);
  if (my) { const f = $('flash'); f.hidden = false; f.style.animation = 'none'; void f.offsetWidth; f.style.animation = ''; setTimeout(() => { f.hidden = true; }, 1200); }
}
