// 성장 탭 > 속성 > 무기 속성: 속성석으로 무기에 속성을 입힌다. 수치와 글은 data.js의 INFUSE·INFUSES, 올리고 바꾸는 규칙은 dungeon.js
import { G, say } from './game.js';
import { ELEMENTS, INFUSE, INFUSES, infuseAt, infuseText } from './data.js';
import { gemHave, infuseNeed, mergeGems, raiseInfuse, wearInfuse } from './dungeon.js';
import { lookKey, wingShot } from './sprites.js';
import { lookOf } from './items.js';
import { wingOf } from './wing.js';
import { openCraft } from './craftui.js';
import { morph } from './morph.js';
import { save } from './save.js';

const el = (tag, cls = '', html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const btn = (text, fn, cls = '') => { const b = el('button', cls, text); b.disabled = !fn; b.onclick = fn; return b; };
const name = (id) => `<b style="--c:${ELEMENTS[id].col}">${ELEMENTS[id].name}</b>`, pc = (v) => +(v * 100).toFixed(1) + '%';
let pick = '', drawn = '';
export const resetInfuse = () => { pick = drawn = ''; };

// 그 단계의 속성을 입힌 모습
function shot(id, n) {
  const c = el('canvas'), arm = lookOf({ ...G, inf: { on: id, lv: { [id]: n } } }), wing = wingOf(G); c.width = 264; c.height = 212; c.dataset.k = [lookKey(G), wing, arm];
  wingShot(c, G, wing, arm, wing ? 2 : 3, false, wing ? 5 : 13); return c;
}
export function infusePane(box) {
  const I = G.inf, ids = Object.keys(INFUSES); pick ||= I.on || ids[0];
  const key = JSON.stringify([pick, I, G.gem, lookKey(G), lookOf(G), wingOf(G)]); if (key === drawn && box.querySelector('.inf')) return; drawn = key;
  const again = () => infusePane(box), list = el('div', 'infList'), D = el('div', 'detail'), id = pick, n = I.lv[id], on = I.on === id, c = infuseNeed(id), have = c && gemHave(id, c.g);
  for (const k of ids) {
    const lv = I.lv[k], q = infuseNeed(k), b = btn(`<span>${name(k)}<i>${lv ? lv + '단계' : '아직 없음'}</i></span><small>${INFUSES[k].role}</small><em>${I.on === k ? '무기에 입힘' : q && gemHave(k, q.g) >= q.n ? '올릴 수 있음' : ''}</em>`, () => { pick = k; again(); }, I.on === k ? 'on' : '');
    b.setAttribute('aria-pressed', k === id); list.append(b);
  }
  const fig = (lv, t) => { const f = el('figure'); f.append(shot(id, lv), el('figcaption', '', t)); return f; }, view = el('div', 'infView'), top = INFUSE.max;
  view.append(fig(n || 1, n ? `지금 ${n}단계` : '1단계'), fig(n === top ? 1 : top, n === top ? '1단계 때' : `${top}단계`));
  const a = infuseAt(id, n || 1), z = c && n && infuseAt(id, n + 1), up = z ? Object.keys(a).filter(k => a[k] !== z[k] && typeof a[k] === 'number').map(k => `${pc(a[k])} → <b>${pc(z[k])}</b>`).join(', ') : '';
  D.append(el('div', '', `${name(id)} 속성 무기 <b>${n}</b>/${top}단계`), view, el('p', '', say(`기본 공격이 맞으면 ${infuseText(id, n || 1)}.`)), el('small', 'up', up ? `다음 단계: ${up}` : n ? '끝까지 올렸습니다.' : '올리면 바로 쓸 수 있습니다.'));
  const acts = el('div', 'infActs'), raise = btn(c ? `올리기<small>${c.g}등급 ${have}/${c.n}개</small>` : '최고 단계', c && have >= c.n ? () => { if (raiseInfuse(id)) { save(G); again(); } } : null, 'main'); raise.dataset.rep = 'inf-' + id;
  acts.append(btn(on ? '벗기기' : '입히기', n ? () => { wearInfuse(on ? '' : id); save(G); again(); } : null), btn('합치러 가기', c && c.g > 1 && mergeGems(id, true, c.g) ? () => openCraft('GemUp', [id, c.g]) : null), raise);
  D.append(acts);
  const L = el('div', 'treeCol'), wrap = el('div', 'treeWrap inf'); wrap.append(L, D);
  L.append(list, el('p', 'tNote', `한 번에 한 속성만 입히고, 언제든 그냥 바꿉니다. 단계는 속성마다 남고 무기를 바꿔도 그대로입니다. ${INFUSE.per}단계마다 빛이 진해집니다.`));
  morph(box, [wrap]);
}
