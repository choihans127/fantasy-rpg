// "성장" 탭 도감의 장비 도감과 수집 도감. 한 줄이 한 쪽이다: 왼쪽에 이름과 효과, 오른쪽에 등록할 것들. 규칙은 js/book.js, 쪽은 data.js의 BOOK_PAGES
import { G, say } from './game.js';
import { BOOK_PAGES, CLASSES, CLASS_IDS, FITS, POWERS, modText, runeOf } from './data.js';
import { inBook, pageHas, pageRate, pageMods, bookMods } from './book.js';
import { figure, portraitOf } from './sprites.js';
import { iconUrl, powIcon } from './icons.js';
import { pic, BG } from './gearui.js';

const node = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
export const PARTS_OF = { gear: [...CLASS_IDS.map(c => [c, CLASSES[c].name]), ['acc', '장신구'], ['set', '세트']], item: [['fairy', '페어리'], ['rune', '각인석'], ['pow', '권능석'], ['look', '의상 · 날개']] };
const part = { gear: '', item: 'fairy' };
export const resetBook = () => { part.gear = ''; };   // 캐릭터를 바꾸면 그 캐릭터의 직업부터 보인다
export const bookKey = (tab) => [tab, part[tab] ||= G.cls, G.cls, G.job, BOOK_PAGES.filter(P => P.tab === tab).map(pageHas), BOOK_PAGES.filter(P => P.part === part[tab]).map(P => P.list.map(e => +inBook(e.id)).join(''))].join();
const jobOfGear = (cls) => cls === G.cls && G.job > 0 ? G.job : 0;   // 무기와 왼손은 갈래마다 생김새가 다르다. 지금 직업이면 그 갈래의 것을 보인다
function face(e) {
  if (e.slot) return pic({ slot: e.slot, g: e.g, ...(e.slot === 'weapon' || e.slot === 'off' ? { wt: [e.cls || G.cls, jobOfGear(e.cls || G.cls)] } : {}) }, '', e.cls);
  if (e.rune) { const c = e.id.slice(2).split('-')[0]; return `<img alt="" src="${iconUrl(runeOf(e.rune, c === G.cls ? G.job : 0).name)}">`; }
  return e.pow ? `<img alt="" src="${powIcon(e.pow, POWERS[e.pow].col, BG[e.g])}">` : '<canvas width="48" height="48"></canvas>';
}
function cell(e) {
  const on = inBook(e.id), c = e.rune && e.rune.split('-')[0], name = e.rune ? runeOf(e.rune, c === G.cls ? G.job : 0).name : e.name, d = node('div', 'bkCell' + (on ? '' : ' no'), `${face(e)}<span>${name}</span>`), cv = d.querySelector('canvas');
  d.setAttribute('aria-label', `${name}, ${on ? '등록함' : '아직 없음'}`);
  if (e.art) figure(cv, e.art, '', !on);
  if (e.fit) { const who = Object.keys(FITS[e.fit].who), k = who.includes(`${G.cls}:${Math.max(0, G.job)}`) ? `${G.cls}:${Math.max(0, G.job)}` : who[0], [cls, job] = k.split(':'); portraitOf(cv, { cls, job: +job, tier: 2, fit: e.fit }, 'full'); }
  return d;
}
const NOTE = {
  gear: '사냥, 레이드, 던전, 상점, 합성 어디서 얻든 처음 얻는 순간 저절로 등록됩니다. 자동 분해로 바로 사라지는 장비도 먼저 등록되고, 등록해도 장비는 그대로 남습니다. 한 줄의 절반을 모으면 효과의 절반, 모두 모으면 전부를 모든 캐릭터가 받습니다.',
  item: '한 번이라도 얻으면 저절로 등록되고, 그 뒤에 합치거나 써도 지워지지 않습니다. 한 줄의 절반을 모으면 효과의 절반, 모두 모으면 전부를 모든 캐릭터가 받습니다.',
};
export function bookRows(tab, redraw) {
  const now = part[tab] ||= G.cls, segs = node('div', 'segs cxTabs');
  for (const [id, label] of PARTS_OF[tab]) { const b = node('button', '', label); b.setAttribute('aria-pressed', id === now); b.onclick = () => { part[tab] = id; redraw(); }; segs.append(b); }
  const rows = BOOK_PAGES.filter(P => P.tab === tab && P.part === now).map(P => {
    const n = pageHas(P), k = pageRate(P), d = node('section', 'bkRow' + (k === 1 ? ' full' : '')), line = node('div', 'bkList');
    d.append(node('div', 'bkHead', `<b${P.col ? ` style="--c:${P.col}"` : ''}>${P.name}</b><small>${say(modText(pageMods(P, 1)))}</small><i>${n}/${P.list.length}${k ? ` <em>${k === 1 ? '완성' : '절반 적용'}</em>` : ''}</i>`)); line.append(...P.list.map(cell)); d.append(line); return d;
  });
  const all = bookMods().map(m => [m.stat, m.kind, m.value]);
  return [node('p', 'bkSum', all.length ? `장비와 수집 도감에서 받는 능력: <em>${say(modText(all))}</em>` : '아직 받는 능력이 없습니다. 한 줄의 절반을 모으면 능력이 오릅니다.'), segs, ...rows, node('p', 'tNote', NOTE[tab])];
}
