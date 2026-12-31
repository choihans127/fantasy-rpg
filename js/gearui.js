// 장비 탭과 드롭 알림
import { G, wear, sellItem, weakItems, toggleLock, preview, hunt, endHunt } from './game.js';
import { GRADES, MYTHIC, GEAR, DROPS, BOSS_EVERY, bossOf, stageLabel } from './data.js';
import { power, GEAR_SLOTS, sellPrice, mainText, traitText, optText, fxText } from './items.js';
import { ask } from './ask.js';

const $ = (id) => document.getElementById(id);
const num = (n) => Math.round(n).toLocaleString();
const SLOT = { weapon: '무기', armor: '방어구', acc: '장신구' };
export const gradeName = (it) => `<b class="gn ${it.g === MYTHIC ? 'myth' : ''}" style="--g:${GRADES[it.g].col}">${it.name}</b>`;

const fxHtml = (it) => fxText(it).map(t => `<small class="sp">◆ ${t}</small>`).join('');
const traitHtml = (it) => it.wt ? `<small class="tr">${traitText(it)}</small>` : '';
// 착용하면 달라지는 수치. [이름, 수치, 퍼센트로 적을지, 낮을수록 좋은지]
const DIFF = [['공격력', 'atk'], ['방어력', 'def'], ['체력', 'hp'], ['마나', 'mp'], ['치명타', 'crit', 1], ['공격 간격', 'aspd', 2, 1], ['치명타 피해', 'cdmg', 1], ['스킬 피해', 'sdmg', 1], ['재사용 감소', 'cdr', 1], ['흡혈', 'ls', 1], ['마나 회복', 'mpr', 1], ['사거리', 'range', 3], ['골드', 'gold', 1], ['경험치', 'exp', 1]];
function diffHtml(it, now) {
  const to = preview({ gear: it });
  const l = DIFF.map(([n, k, u, low]) => {
    const d = to[k] - now[k], v = u === 1 ? +(d * 100).toFixed(1) : u ? +d.toFixed(2) : Math.round(d); if (!v) return '';
    return `<i class="${(d > 0) !== !!low ? 'up' : 'down'}">${n} ${v > 0 ? '+' : '−'}${num2(Math.abs(v))}${u === 1 ? '%' : u === 2 ? '초' : u === 3 ? '칸' : ''}</i>`;
  }).join('');
  return `<small class="cmp"><span>착용하면</span>${l || '수치 변화 없음'}</small>`;
}
const num2 = (n) => n.toLocaleString();
function lockBtn(it) {
  const b = document.createElement('button'); b.className = 'lock'; b.setAttribute('aria-pressed', !!it.lock); b.setAttribute('aria-label', it.lock ? '잠금 풀기' : '잠그기'); b.onclick = () => toggleLock(it); return b;
}
const SURE = 2;   // 이 등급(Epic)부터는 팔기 전에 묻는다
function sell(it) {
  if (it.g < SURE) return sellItem(it);
  ask('장비를 팔까요?', `${GRADES[it.g].name} ${it.name}\n${num(sellPrice(it))} G를 받습니다. 되돌릴 수 없습니다.`, '팔기', () => sellItem(it), true);
}
let view = 'Bag', only = '';   // 장비 탭 안의 화면(가방 / 보스 사냥)과 부위 골라 보기
function card(it, btns, diff, cmp = '') {
  const d = document.createElement('div'); d.className = 'gear' + (it.g === MYTHIC ? ' mythCard' : ''); d.style.setProperty('--g', GRADES[it.g].col);
  d.innerHTML = `<div class="gt">${gradeName(it)}<em>${GRADES[it.g].name} · Lv.${it.lv} ${SLOT[it.slot]}</em></div><small>${mainText(it)}${diff || ''}</small>${traitHtml(it)}${it.opts.length ? `<small class="op">${optText(it)}</small>` : ''}${fxHtml(it)}${cmp}`;
  if (btns.length) { const b = document.createElement('div'); b.className = 'gb'; for (const [t, fn] of btns) { const x = document.createElement('button'); x.textContent = t; x.onclick = fn; x.disabled = !fn; b.append(x); } b.append(lockBtn(it)); d.append(b); }
  return d;
}
const none = (t) => { const d = document.createElement('div'); d.className = 'off'; d.textContent = t; return d; };

export function initGear() {
  $('sellWeak').onclick = () => { const l = weakItems(); ask(`약한 장비 ${l.length}개를 팔까요?`, `착용한 것보다 약한 Epic 이하 장비를 모두 팔아 ${num(l.reduce((a, it) => a + sellPrice(it), 0))} G를 받습니다.\n잠근 장비는 팔지 않습니다.`, '모두 팔기', () => l.forEach(sellItem), true); };
  for (const b of $('gSeg').children) b.onclick = () => { view = b.dataset.v; gearPane(); $('paneGear').scrollTop = 0; };
  for (const b of $('gOnly').children) b.onclick = () => { only = b.dataset.s; gearPane(); };
}
export function gearPane() {
  for (const b of $('gSeg').children) { const on = b.dataset.v === view; b.setAttribute('aria-pressed', on); $('g' + b.dataset.v).hidden = !on; }
  for (const b of $('gOnly').children) b.setAttribute('aria-pressed', b.dataset.s === only);
  $('worn').replaceChildren(...GEAR_SLOTS.map(s => G.eq[s] ? card(G.eq[s], []) : none(`${SLOT[s]} 없음`)));
  $('invLabel').textContent = `가방 ${G.inv.length}/${GEAR.bagMax}`;
  const stats = preview(), list = G.inv.filter(it => !only || it.slot === only).sort((a, b) => b.g - a.g || power(b) - power(a));
  $('inv').replaceChildren(...(list.length ? list.map(it => {
    const now = power(G.eq[it.slot]), up = power(it) > now;
    return card(it, [['착용', () => wear(it)], it.lock ? ['잠김', null] : [`판매 ${num(sellPrice(it))} G`, () => sell(it)]], up ? ' <i class="up">▲ 더 강함</i>' : '', diffHtml(it, stats));
  }) : [none(only && G.inv.length ? `가방에 ${SLOT[only]}가 없습니다` : '두목과 보스를 잡으면 장비가 나옵니다')]));
  $('sellWeak').disabled = !weakItems().length;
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
