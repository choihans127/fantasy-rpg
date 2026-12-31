// 장비 탭과 드롭 알림
import { G, wear, sellItem, weakItems, toggleLock, preview, enhance, enhCost, canEnhance, hunt, endHunt } from './game.js';
import { GRADES, MYTHIC, GEAR, DROPS, PLACES, SLOT_NAME as SLOT, ENH, BOSS_EVERY, bossOf, stageLabel } from './data.js';
import { power, placeFor, isAcc, sellPrice, mainText, traitText, optText, fxText } from './items.js';
import { ask } from './ask.js';

const $ = (id) => document.getElementById(id);
const num = (n) => Math.round(n).toLocaleString();
export const gradeName = (it) => `<b class="gn ${it.g === MYTHIC ? 'myth' : ''}" style="--g:${GRADES[it.g].col}">${it.name}</b>`;

const fxHtml = (it) => fxText(it).map(t => `<small class="sp">◆ ${t}</small>`).join('');
const traitHtml = (it) => traitText(it) ? `<small class="tr">${traitText(it)}</small>` : '';
// 착용하면 달라지는 수치. [이름, 수치, 퍼센트로 적을지, 낮을수록 좋은지]
const DIFF = [['공격력', 'atk'], ['방어력', 'def'], ['체력', 'hp'], ['마나', 'mp'], ['치명타', 'crit', 1], ['공격 간격', 'aspd', 2, 1], ['치명타 피해', 'cdmg', 1], ['스킬 피해', 'sdmg', 1], ['재사용 감소', 'cdr', 1], ['흡혈', 'ls', 1], ['마나 회복', 'mpr', 1], ['사거리', 'range', 3], ['골드', 'gold', 1], ['경험치', 'exp', 1]];
function diffHtml(it, now, place) {
  const to = preview({ gear: it, place });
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
let view = 'Bag', sel = 'weapon', all = true;   // 장비 탭 안의 화면(가방 / 보스 사냥), 고른 장비 칸, 가방을 모두 볼지 고른 칸의 부위만 볼지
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
  for (const b of $('gOnly').children) b.onclick = () => { all = !b.dataset.s; gearPane(); };
}
const placeName = (id) => PLACES.find(p => p.id === id).name;
const enhTag = (id) => G.enh[id] ? `<i class="en">+${G.enh[id]}</i>` : '';
function tile({ id, name }) {
  const it = G.eq[id], b = document.createElement('button'); b.className = 'slot' + (it && it.g === MYTHIC ? ' mythCard' : ''); b.setAttribute('aria-pressed', id === sel);
  if (it) b.style.setProperty('--g', GRADES[it.g].col);
  b.innerHTML = `<span>${name}${enhTag(id)}</span>${it ? gradeName(it) : '<b class="no">없음</b>'}`;
  b.onclick = () => { sel = id; all = false; gearPane(); }; return b;
}
// 고른 칸: 낀 장비의 자세한 내용과 칸 강화
function slotDetail() {
  const it = G.eq[sel], n = G.enh[sel], cap = ENH.cap(G.lv), d = document.createElement('div'), b = document.createElement('button'), full = n >= cap, pc = (v) => Math.round(v * ENH.per * 100) + '%';
  d.className = 'slotIn'; d.append(it ? card(it, []) : none(`${placeName(sel)} 칸이 비어 있습니다`));
  const e = document.createElement('div'); e.className = 'enh';
  e.innerHTML = `<div><b>${placeName(sel)} 칸 강화 +${n}</b><em>한도 +${cap}</em></div><small>낀 장비의 기본 수치 +${pc(n)}${full ? '' : ` → <i class="up">+${pc(n + 1)}</i>`}. 장비를 바꿔도 남습니다.</small>`;
  b.className = 'main'; b.disabled = !canEnhance(sel); b.textContent = full ? `Lv.${(cap + 1) * ENH.every}에 +${cap + 1} 열림` : `강화 (강화석 ${enhCost(sel)}개)`; b.onclick = () => enhance(sel);
  e.append(b); d.append(e); return d;
}
export function gearPane() {
  for (const b of $('gSeg').children) { const on = b.dataset.v === view; b.setAttribute('aria-pressed', on); $('g' + b.dataset.v).hidden = !on; }
  for (const b of $('gOnly').children) b.setAttribute('aria-pressed', !b.dataset.s === all);
  const slot = PLACES.find(p => p.id === sel).slot, only = all ? '' : slot, st = document.createElement('div'); st.className = 'stone'; st.innerHTML = `<span>강화석</span><b>${num(G.bag.stone)}개</b>`;
  $('worn').replaceChildren(...PLACES.map(tile), st); $('slotInfo').replaceChildren(slotDetail());
  $('gOnly').children[1].textContent = `${SLOT[slot]}만`;
  $('invLabel').textContent = `가방 ${G.inv.length}/${GEAR.bagMax}`;
  const stats = preview(), list = G.inv.filter(it => !only || it.slot === only).sort((a, b) => b.g - a.g || power(b) - power(a));
  $('inv').replaceChildren(...(list.length ? list.map(it => {
    const place = !all && it.slot === slot ? sel : placeFor(G.eq, it), up = power(it) > power(G.eq[place]);
    return card(it, [['착용', () => wear(it, place)], it.lock ? ['잠김', null] : [`판매 ${num(sellPrice(it))} G`, () => sell(it)]], up ? ' <i class="up">▲ 더 강함</i>' : '', diffHtml(it, stats, place));
  }) : [none(only && G.inv.length ? `가방에 ${SLOT[only]} 장비가 없습니다` : '두목과 보스를 잡으면 장비가 나옵니다')]));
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
  el.innerHTML = `<em>${GRADES[it.g].name}</em>${gradeName(it)}<small>${mainText(it)}</small>${isAcc(it.slot) && it.opts.length ? `<small>${optText(it)}</small>` : ''}${fxHtml(it)}${note ? `<small>${note}</small>` : ''}`;
  el.hidden = false; clearTimeout(dropT); dropT = setTimeout(() => { el.hidden = true; }, my ? 6000 : 3200);
  if (my) { const f = $('flash'); f.hidden = false; f.style.animation = 'none'; void f.offsetWidth; f.style.animation = ''; setTimeout(() => { f.hidden = true; }, 1200); }
}
