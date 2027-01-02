// "성장" 탭의 도감: 몬스터, 장비, 수집(장비와 수집은 js/bookui.js). 몬스터마다 처치 수와 단계, 지금까지 받은 효과. 규칙은 js/codex.js, 수치는 data.js의 CODEX
import { G, hunt, endHunt } from './game.js';
import { CODEX_PAGES, bothWord, regionOf } from './data.js';
import { ENTRIES, LV_MAX, seen, lvOf, nextOf } from './codex.js';
import { BOOK_PAGES } from './data.js';
import { bookCount } from './book.js';
import { bookRows, bookKey, resetBook } from './bookui.js';
import { figure } from './sprites.js';
import { closeMenu } from './ui.js';

const num = (n) => Math.round(n).toLocaleString(), pc = (v) => +(v * 100).toFixed(1);
const node = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const TABS = [...new Set(CODEX_PAGES.map(P => P.tab))].map(t => { const l = CODEX_PAGES.filter(P => P.tab === t); return [t, l[0].boss ? `${l[0].lv}~${l[l.length - 1].boss}` : { Raid: '레이드', Rift: '시공의 틈' }[t] || '던전']; });
const SUMS = Object.values(Object.fromEntries(ENTRIES.map(e => [e.gain[0], e.gain])));   // 효과 종류. 화면에 늘 같은 순서로 보인다
const tabNow = () => CODEX_PAGES.find(P => P.boss && P.name === regionOf(G.stage).name).tab;
const meter = (e) => { const c = seen(e.id), nx = nextOf(e); return [nx ? `${num(c)} / ${num(nx)}` : `${num(c)} 완성`, nx ? c / nx * 100 : 100]; };

let tab = '', key = '', kind = 'mon';   // kind: 보고 있는 도감
const KINDS = [['mon', '몬스터'], ['gear', '장비'], ['item', '수집']], SIZE = (t) => BOOK_PAGES.reduce((a, P) => a + (P.tab === t ? P.list.length : 0), 0);
function head(box, text) {   // 어느 도감인지 고르는 줄. 오른쪽에 모은 수를 적는다
  const h = node('div', 'bkTop'), segs = node('div', 'segs'); for (const [k, label] of KINDS) { const b = node('button', '', `${label} 도감`); b.setAttribute('aria-pressed', k === kind); b.onclick = () => { kind = k; key = ''; codexPane(box); }; segs.append(b); }
  h.append(segs, node('small', '', text)); return h;
}
export function codexPane(box) {
  if (kind !== 'mon') { const k = bookKey(kind); if (k === key && box.firstChild) return; key = k; return box.replaceChildren(head(box, `등록 ${bookCount(kind)}/${SIZE(kind)}`), ...bookRows(kind, () => codexPane(box))); }
  tab ||= tabNow(); const pages = CODEX_PAGES.filter(P => P.tab === tab), list = pages.flatMap(P => P.list);
  // 잡을 때마다 다시 그리면 누르던 버튼이 사라진다. 단계나 사냥터가 바뀔 때만 다시 그리고, 처치 수는 그 자리에서 고친다
  const now = [tab, G.stage, G.hunt, G.best, !!G.run, ENTRIES.map(lvOf).join(''), list.map(e => +!!seen(e.id)).join('')].join();
  if (now === key && box.firstChild) { for (const e of list) { const d = box.querySelector(`[data-e="${e.id}"]`), [t, w] = meter(e), b = d.querySelector('i'); if (seen(e.id) && b.textContent !== t) { b.textContent = t; d.querySelector('s').style.width = w + '%'; } } return; }
  key = now;
  const got = {}; for (const e of ENTRIES) got[e.gain[0]] = (got[e.gain[0]] || 0) + e.gain[2] * lvOf(e);
  const done = ENTRIES.reduce((a, e) => a + lvOf(e), 0), met = ENTRIES.filter(e => seen(e.id)).length;
  const sum = node('div', 'cxSum', SUMS.map(([k, , , t]) => `<div><small>${bothWord(t)}</small><b>+${pc(got[k])}%</b></div>`).join(''));
  const segs = node('div', 'segs cxTabs'); for (const [t, label] of TABS) { const b = node('button', '', label); b.setAttribute('aria-pressed', t === tab); b.onclick = () => { tab = t; codexPane(box); }; segs.append(b); }
  const rows = pages.map(P => { const s = node('section', 'cxPage'), h = node('div', 'cxHead', `<b>${P.name}</b><small>${P.boss ? `Lv.${P.lv}~${P.boss}` : ''}</small>`), g = node('div', P.boss ? 'cxRow cxFive' : 'cxRow'); if (P.boss) h.append(...go(P)); g.append(...P.list.map(card)); s.append(h, g); return s; });
  box.replaceChildren(head(box, `만난 몬스터 ${met}/${ENTRIES.length} · 채운 단계 ${done}/${ENTRIES.length * LV_MAX}`), sum, segs, ...rows,
    node('p', 'tNote', '몬스터를 많이 잡을수록 단계가 오르고 능력이 영구히 오릅니다. 모든 캐릭터가 함께 쌓고 함께 받습니다. 보스와 121레벨부터의 몬스터는 같은 종류로 세고, 무한의 탑, 던전, 시공의 틈, 레이드에서 잡은 것과 뒤에서 자동으로 잡은 것도 셉니다. 자리를 비운 동안에는 절반만 셉니다.'));
}
// 그 지역에서 사냥하는 버튼. 이미 보스를 잡은 지역만 갈 수 있다(game.js의 hunt)
function go(P) {
  const on = G.hunt && G.stage === P.boss, here = !G.hunt && !G.run && regionOf(G.stage).name === P.name; if (P.boss >= G.best && !here) return [];
  const b = node('button', '', G.run ? '도전 중' : on ? '그만하기' : here ? '사냥 중' : '여기서 사냥'); b.disabled = !!G.run || here; b.onclick = () => { on ? endHunt() : hunt(P.boss); closeMenu(); }; return [b];
}
function card(e) {
  const lv = lvOf(e), met = seen(e.id) > 0, [t, w] = meter(e), [, , v, what] = e.gain, boss = /boss|raid/.test(e.type);
  const d = node('div', `cxCard${boss ? ' cxBoss' : ''}${lv === LV_MAX ? ' full' : ''}`, `<canvas width="96" height="72"></canvas><b>${met ? e.name : '???'}</b><span class="cxStar" aria-label="${lv}단계">${'<u class="on"></u>'.repeat(lv)}${'<u></u>'.repeat(LV_MAX - lv)}</span><small>${bothWord(what)} ${lv ? `<em>+${pc(v * lv)}%</em>` : `단계마다 +${pc(v)}%`}</small><p><s style="width:${w}%"></s></p><i>${met ? t : '아직 못 만남'}</i>`);
  d.dataset.e = e.id; figure(d.firstChild, e.art, e.tint, !met); return d;
}
export function resetCodex() { tab = ''; key = ''; resetBook(); }   // 캐릭터를 바꾸면 그 캐릭터가 있는 지역부터 보인다
