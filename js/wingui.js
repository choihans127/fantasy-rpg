// 날개 창: 장비 창의 날개 칸을 누르면 뜬다. 깃털로 키우고, 얻은 모양 중에서 골라 단다(규칙은 wing.js)
import { G, say } from './game.js';
import { WING, WINGS, wingMods, modText } from './data.js';
import { wingCost, canWing, raiseWing, wearWing, hideWing } from './wing.js';
import { wingShot, figure, lookKey } from './sprites.js';
import { lookOf } from './items.js';
import { save } from './save.js';

const el = (tag, cls = '', html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const btn = (text, fn, cls = '') => { const b = el('button', cls, text); b.disabled = !fn; b.onclick = fn; return b; };
const shot = (id, g, w, h, q, dim) => { const c = el('canvas'); c.width = w; c.height = h; wingShot(c, G, `wing:${id}:${g - 1}`, lookOf(G.eq.weapon), q, dim); return c; };
const TOP = WING.cost.length + 1;
export const wingKey = () => JSON.stringify([G.wing, lookKey(G), lookOf(G.eq.weapon)]);   // 날개 칸과 창에 보이는 것

export function wingTile(open) {
  const w = G.wing, b = el('button', 'slot wing'); b.style.gridArea = 'wing'; b.onclick = open;
  if (w.g) { const c = el('canvas'); c.width = c.height = 36; figure(c, `wing:${w.on}:${w.g - 1}`, ''); b.append(c); } else b.append(el('u'));
  b.insertAdjacentHTML('beforeend', `<div><span>날개${w.g ? `<i class="en">${w.g}단계</i>` : ''}</span>${w.g ? `<b class="gn">${WINGS[w.on].name}</b>` : '<b class="no">원정 던전 보상</b>'}</div>`); return b;
}
let drawn = '', look = '';   // 지금 그려져 있는 창. 바뀐 것이 없으면 다시 그리지 않는다. look: 얻지 않은 모양을 미리 볼 때
export function wingWin(box, close) {
  const key = wingKey() + look; if (key === drawn && box.querySelector('.wgs')) return; if (!box.querySelector('.wgs')) look = ''; drawn = wingKey() + look;
  const w = G.wing, again = () => wingWin(box, close), id = look || w.on || Object.keys(WINGS)[0], g = w.g || 1, full = w.g === TOP, cost = wingCost(), name = WINGS[id].name;
  const top = el('div', 'wgs'), view = el('div', 'wgView'), info = el('div', 'enh wgInfo'), list = el('div', 'wgList'), foot = el('div', 'gb');
  const fig = (n, t) => { const f = el('figure'); f.append(shot(id, n, 132, 104, 1), el('figcaption', '', t)); return f; };
  view.append(fig(g, w.g ? `지금 ${g}단계` : '1단계'), fig(full ? 1 : w.g ? g + 1 : TOP, full ? '1단계 때' : w.g ? `다음 ${g + 1}단계` : `${TOP}단계`));
  const now = wingMods(w.g), to = wingMods(Math.min(TOP, w.g + 1));
  info.innerHTML = `<div><b>${w.g ? `${w.g}단계` : '아직 날개가 없습니다'}</b><em>최고 ${TOP}단계</em></div>` + (w.g ? `<small>${say(modText(now))}</small>` : '<small>원정 던전의 마지막 보스를 잡으면 날개를, 중간 보스를 잡으면 깃털을 얻습니다.</small>')
    + (full ? '<small>끝까지 키웠습니다.</small>' : `<small>${w.g ? '다음' : '1단계'}: <i class="up">${say(modText(to))}</i></small>`) + `<small class="have">가진 깃털 <b>${w.f}개</b></small>`;
  if (w.g) info.append(btn(full ? '모두 키웠습니다' : `키우기 (깃털 ${cost}개)`, canWing() ? () => { if (raiseWing()) { save(G); again(); } } : null, 'main'));
  for (const k of Object.keys(WINGS)) {
    const own = w.own.includes(k), on = own && w.on === k && !look, b = btn('', () => { if (own) { look = ''; wearWing(k); save(G); } else look = k; again(); }, 'wgOne' + (own ? '' : ' no')); b.setAttribute('aria-pressed', k === id); b.setAttribute('aria-label', `${WINGS[k].name}, ${on ? '단 모양' : own ? '달기' : '아직 없음, 미리 보기'}`);
    const c = el('canvas'); c.width = 90; c.height = 64; figure(c, `wing:${k}:${g - 1}`, ''); b.append(c, el('b', '', WINGS[k].name.replace(' 날개', '')), el('small', '', on ? w.hide ? '숨김' : '단 모양' : own ? '달기' : '미리 보기')); list.append(b);
  }
  top.append(view, info, list); if (look) top.append(el('p', 'wgNote', `${name}는 아직 얻지 못했습니다. 던전마다 마지막 보스가 주는 모양이 다릅니다.`)); else top.append(el('p', 'wgNote', '모양을 바꿔도 단계와 능력치는 그대로입니다. 얻은 모양은 이 캐릭터만 답니다.'));
  foot.append(btn(w.hide ? '날개 보이기' : '날개 숨기기', w.g ? () => { hideWing(); save(G); again(); } : null), btn('닫기', close)); box.replaceChildren(top, foot);
}
