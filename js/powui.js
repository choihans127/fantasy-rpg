// 권능석 화면: 장비 탭에서 오른손 칸을 누르면 나오는 상자와, 권능석을 고르는 창(합치는 것은 제작 탭). 규칙은 js/pow.js
import { G, say, might } from './game.js';
import { POW, POWERS, GRADES, STONES, powText, powName } from './data.js';
import { powOpen, powHas, setPow, offPow, mergeCost } from './pow.js';
import { powIcon } from './icons.js';
import { openCraft } from './craftui.js';
import { save } from './save.js';
import { morph } from './morph.js';

const num = (n) => Math.round(n).toLocaleString();
const BG = ['#3a3833', '#1f3a5c', '#402a5e', '#17503f', '#5c3f14', '#5e1c32'];   // 등급마다 그림 바탕색(gearui.js와 같다)
const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const btn = (text, fn, cls = '') => { const b = el('button', cls, text); b.disabled = !fn; b.onclick = fn; return b; };
export const powPic = (id, g) => `<img class="powIc" style="--g:${GRADES[g].col}" src="${powIcon(id, POWERS[id].col, BG[g])}" alt="">`;
export const powHtml = ([id, g]) => `<b style="--c:${GRADES[g].col}">${GRADES[g].name} ${powName(id)}</b>`;
export const powsText = (l) => { const c = {}; for (const [id, g] of l) c[`${GRADES[g].name} ${powName(id)}`] = (c[`${GRADES[g].name} ${powName(id)}`] || 0) + 1; return Object.entries(c).map(([t, n]) => n > 1 ? `${t} ${n}개` : t).join(', '); };
export const powTag = () => G.pow.on.map(p => p ? `<i class="powDot" style="background:${POWERS[p[0]].col}"></i>` : '').join('');   // 장비 칸 이름 옆의 점
// 오른손 칸의 상자
export function powBox(open) {
  const e = el('div', 'enh powBox', `<div><b>권능석</b><em>무기를 바꿔도 남습니다</em></div>` + POW.at.map((lv, i) => { const p = G.pow.on[i]; return `<small>${p ? `${powHtml(p)}` : powOpen(i) ? '빈자리' : `레벨 ${lv}에 열림`}</small>`; }).join(''));
  e.append(btn(powHas() ? '권능석 고르기' : '권능석 보기', open)); return e;
}
/* ----- 장비 창과 제작 탭이 함께 쓰는 여섯 줄의 칸과 고른 돌의 머리: 수는 끼운 것까지 세고, 끼운 돌에는 E, 없는 돌은 골라도 흐리다 ----- */
export const powWorn = (id, g) => G.pow.on.some(p => p && p[0] === id && p[1] === g);
export function powGrid([sid, sg], pick) {
  const grid = el('div', 'powGrid');
  for (const id in POWERS) for (let g = 0; g < STONES.length; g++) {
    const worn = powWorn(id, g), n = G.pow.own[id][g] + worn, b = btn(`${powPic(id, g)}${n ? `<span>${n}</span>` : ''}${worn ? '<i>E</i>' : ''}`, () => pick(id, g), n ? '' : 'no');
    b.setAttribute('aria-pressed', sid === id && sg === g); b.setAttribute('aria-label', `${GRADES[g].name} ${powName(id)} ${n}개${worn ? ', 끼움' : ''}`); b.style.setProperty('--g', GRADES[g].col); grid.append(b);
  }
  return grid;
}
export const powHead = (id, g) => { const worn = powWorn(id, g), n = G.pow.own[id][g] + worn; return `<div class="powHead">${powPic(id, g)}<div>${powHtml([id, g])}<small>${n ? `${n}개 있음${worn ? n > 1 ? ' · 그중 1개 끼움' : ' · 끼움' : ''}` : '없음'}</small></div></div>`; };
/* ----- 고르는 창: 왼쪽은 종류와 등급마다 가진 수, 오른쪽은 고른 돌 ----- */
let sel = null;   // [종류, 등급]
export function powWin(box, back, close) {
  const on = G.pow.on;
  sel ||= on.find(Boolean) || [Object.keys(POWERS)[0], 0];
  const draw = () => powWin(box, back, close), wrap = el('div', 'powWrap'), grid = powGrid(sel, (id, g) => { sel = [id, g]; draw(); }), card = el('div', 'powCard');
  const [id, g] = sel, free = G.pow.own[id][g], row = el('div', 'gb');
  card.innerHTML = `${powHead(id, g)}<small>${say(powText(id, g))}</small>`;
  POW.at.forEach((lv, i) => {
    const p = on[i], me = p && p[0] === id && p[1] === g;
    row.append(!powOpen(i) ? btn(`${i + 1}번 · Lv.${lv}`) : me ? btn(`${i + 1}번에서 빼기`, () => { offPow(i); save(G); draw(); }) : btn(`${i + 1}번에 끼우기`, free ? () => { const was = might(); setPow(i, id, g); save(G); const d = might() - was; note = d ? `전투력 ${d > 0 ? '▲' : '▼'} ${num(Math.abs(d))}` : ''; noteT = Date.now() + 3000; draw(); } : null, 'main'));
  });
  card.append(row, el('div', 'powOn', on.map((p, i) => `<small>${i + 1}번 ${p ? powHtml(p) : powOpen(i) ? '빈자리' : `레벨 ${POW.at[i]}에 열림`}</small>`).join('')));
  if (g > 0) {
    card.append(btn(`합쳐서 만들기${mergeCost(id, g) ? ' (재료 있음)' : ''}`, () => openCraft('PowUp', [id, g])));
  }
  card.append(el('small', 'powNote', Date.now() < noteT && note || `공격이 맞을 때 ${POW.chance * 100}% 확률로 터집니다(${POW.gap}초에 한 번까지). 같은 종류는 하나만 끼웁니다.`));
  const foot = el('div', 'gb'); foot.append(btn('오른손 칸 보기', back), btn('닫기', close));
  wrap.append(grid, card); morph(box, [wrap, foot]);   // 사냥 중에 몬스터를 잡을 때마다 불린다
}
let note = '', noteT = 0;   // 끼운 뒤 3초 동안 안내 글 자리에 보이는 전투력 변화
