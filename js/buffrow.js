// 전투 화면의 버프 줄. 걸린 버프를 하나씩 늘어놓지 않고 종류마다 한 칸에 개수만 보이고, 칸을 누르면 그 종류의 이름과 남은 시간이 뜬다.
// 종류는 버프가 올리는 능력치로 저절로 정해진다(js/data.js의 BUFF_KINDS). 버프 칸(스킬 버튼 옆)에 있는 내 버프는 거기에 남은 시간이 보이니 세지 않는다
import { G, skillOf } from './game.js';
import { SHOP, SLOTS, BUFF_KINDS, buffKind } from './data.js';
import { morph } from './morph.js';
const $ = (id) => document.getElementById(id), put = (id, html) => { const d = document.createElement('div'); d.innerHTML = html; morph($(id), [...d.childNodes]); };
const SOON = 3;   // 이만큼(초) 남으면 붉게
const long = (t) => { const s = Math.ceil(t), m = Math.ceil(s / 60); return s < 60 ? `${s}초` : m < 60 ? `${m}분` : `${m / 60 | 0}시간${m % 60 ? ` ${m % 60}분` : ''}`; };
// 종류마다의 [이름, 남은 시간]. 다시 걸릴 때마다 자리가 바뀌지 않게 이름 순서로 둔다
function kinds() {
  const mine = new Set(G.bar.slice(SLOTS).map(id => skillOf(id)?.name)), all = {}, add = (k, name, t) => (all[k] ??= []).push([name, t]);
  for (const k in G.scr) if (G.scr[k] > 0) add(buffKind(SHOP.use[k].buff), SHOP.use[k].name, G.scr[k]);
  for (const b of G.hero.buffs) if (!mine.has(b.name)) add(b.kind, b.name, b.t);
  for (const k in all) all[k].sort((a, b) => a[0] < b[0] ? -1 : 1);
  return all;
}
let open = '', row = '', pop = '';
export const closeBuffs = () => { open = ''; $('bufPop').hidden = true; };
// 매 프레임. rest: 버프가 아닌 것(경험치 행사, 자동 진행, 특성, 연계)의 칸
export function drawBuffs(rest) {
  const all = kinds(); if (open && !all[open]) closeBuffs();
  const r = Object.keys(BUFF_KINDS).filter(k => all[k]).map(k => `<button data-k="${k}" aria-expanded="${k === open}" aria-label="${k} 버프 ${all[k].length}개">${k}<b>${all[k].length}</b></button>`).join('') + rest;
  if (r !== row) put('bufRow', row = r);
  if (!open) return;
  const p = all[open].map(([n, t]) => `<div${t <= SOON ? ' class="soon"' : ''}><span>${n}</span><em>${long(t)}</em></div>`).join('');
  if (p !== pop) { pop = p; put('bufPop', p); $('bufPop').classList.toggle('two', all[open].length > 6); } $('bufPop').hidden = false;
}
export function initBuffs() {
  // 칸은 줄어들거나 늘며 자리가 바뀌니 떼는 순간이 아니라 누르는 순간에 정한다. 다른 곳을 누르면 닫힌다
  addEventListener('pointerdown', (e) => { const b = e.target.closest?.('#bufRow button'); if (b && b.dataset.k !== open) open = b.dataset.k; else if (!e.target.closest?.('#bufPop')) closeBuffs(); });
}
