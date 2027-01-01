// 권능석 화면: 장비 탭에서 오른손 칸을 누르면 나오는 상자와, 권능석을 고르고 합치는 창. 규칙은 js/pow.js
import { G, say, might } from './game.js';
import { POW, POWERS, GRADES, STONES, powText, powName } from './data.js';
import { powOpen, powHas, setPow, offPow, mergeCost, mergePow } from './pow.js';
import { powIcon } from './icons.js';
import { ask } from './ask.js';
import { save } from './save.js';

const num = (n) => Math.round(n).toLocaleString();
const BG = ['#3a3833', '#1f3a5c', '#402a5e', '#17503f', '#5c3f14', '#5e1c32'];   // 등급마다 그림 바탕색(gearui.js와 같다)
const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const btn = (text, fn, cls = '') => { const b = el('button', cls, text); b.disabled = !fn; b.onclick = fn; return b; };
const pic = (id, g) => `<img class="powIc" style="--g:${GRADES[g].col}" src="${powIcon(id, POWERS[id].col, BG[g])}" alt="">`;
export const powHtml = ([id, g]) => `<b style="--c:${GRADES[g].col}">${GRADES[g].name} ${powName(id)}</b>`;
export const powsText = (l) => { const c = {}; for (const [id, g] of l) c[`${GRADES[g].name} ${powName(id)}`] = (c[`${GRADES[g].name} ${powName(id)}`] || 0) + 1; return Object.entries(c).map(([t, n]) => n > 1 ? `${t} ${n}개` : t).join(', '); };
export const powTag = () => G.pow.on.map(p => p ? `<i class="powDot" style="background:${POWERS[p[0]].col}"></i>` : '').join('');   // 장비 칸 이름 옆의 점
// 오른손 칸의 상자
export function powBox(open) {
  const e = el('div', 'enh powBox', `<div><b>권능석</b><em>무기를 바꿔도 남습니다</em></div>` + POW.at.map((lv, i) => { const p = G.pow.on[i]; return `<small>${p ? `${powHtml(p)}` : powOpen(i) ? '빈자리' : `레벨 ${lv}에 열림`}</small>`; }).join(''));
  e.append(btn(powHas() ? '권능석 고르기' : '권능석 보기', open)); return e;
}
/* ----- 고르는 창: 왼쪽은 종류와 등급마다 가진 수, 오른쪽은 고른 돌 ----- */
let sel = null;   // [종류, 등급]
export function powWin(box, back, close) {
  const K = Object.keys(POWERS), on = G.pow.on, count = (id, g) => G.pow.own[id][g] + (on.some(p => p && p[0] === id && p[1] === g) ? 1 : 0);
  sel ||= on.find(Boolean) || [K[0], 0];
  const draw = () => powWin(box, back, close), wrap = el('div', 'powWrap'), grid = el('div', 'powGrid'), card = el('div', 'powCard');
  for (const id of K) for (let g = 0; g < STONES.length; g++) {
    const n = count(id, g), worn = on.findIndex(p => p && p[0] === id && p[1] === g), b = btn(`${pic(id, g)}${n ? `<span>${n}</span>` : ''}${worn >= 0 ? '<i>E</i>' : ''}`, () => { sel = [id, g]; draw(); }, n ? '' : 'no');
    b.setAttribute('aria-pressed', sel[0] === id && sel[1] === g); b.setAttribute('aria-label', `${GRADES[g].name} ${powName(id)} ${n}개${worn >= 0 ? ', 끼움' : ''}`); b.style.setProperty('--g', GRADES[g].col); grid.append(b);
  }
  const [id, g] = sel, free = G.pow.own[id][g], cost = mergeCost(id, g), row = el('div', 'gb');
  card.innerHTML = `<div class="powHead">${pic(id, g)}<div>${powHtml(sel)}<small>${free}개 있음${on.some(p => p && p[0] === id && p[1] === g) ? ' · 1개 끼움' : ''}</small></div></div><small>${say(powText(id, g))}</small>`;
  POW.at.forEach((lv, i) => {
    const p = on[i], me = p && p[0] === id && p[1] === g;
    row.append(!powOpen(i) ? btn(`${i + 1}번 · Lv.${lv}`) : me ? btn(`${i + 1}번에서 빼기`, () => { offPow(i); save(G); draw(); }) : btn(`${i + 1}번에 끼우기`, free ? () => { const was = might(); setPow(i, id, g); save(G); const d = might() - was; note = d ? `전투력 ${d > 0 ? '▲' : '▼'} ${num(Math.abs(d))}` : ''; draw(); } : null, 'main'));
  });
  card.append(row, el('div', 'powOn', on.map((p, i) => `<small>${i + 1}번 ${p ? powHtml(p) : powOpen(i) ? '빈자리' : `레벨 ${POW.at[i]}에 열림`}</small>`).join('')));
  if (g > 0) {
    const other = cost && Object.keys(cost).some(k => k !== id), low = GRADES[g - 1].name;
    const go = () => { const r = mergePow(id, g); save(G); note = r ? `만들었습니다${r.on ? ' · 바로 끼웠습니다' : ''}` : ''; draw(); };
    card.append(btn(`합쳐서 만들기 (${low} ${POW.merge}개)`, cost ? () => (other ? ask('다른 종류도 써서 만들까요?', `${GRADES[g].name} ${powName(id)}을 만듭니다.\n${Object.entries(cost).map(([k, n]) => `${low} ${powName(k)} ${n}개`).join(', ')}를 씁니다. 되돌릴 수 없습니다.`, '만들기', go, true) : go()) : null));
  }
  card.append(el('small', 'powNote', note || `공격이 맞을 때 ${POW.chance * 100}% 확률로 터집니다(${POW.gap}초에 한 번까지). 같은 종류는 하나만 끼웁니다.`)); note = '';
  const foot = el('div', 'gb'); foot.append(btn('오른손 칸 보기', back), btn('닫기', close));
  wrap.append(grid, card); box.replaceChildren(wrap, foot);
}
let note = '';
