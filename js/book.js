// 장비 도감과 수집 도감: 한 번이라도 얻은 것을 모든 캐릭터가 함께 모은다. 캐릭터 저장(js/save.js)과 따로 저장해서 캐릭터를 지우거나 물건을 분해해도 남는다. 쪽과 효과는 data.js의 BOOK_PAGES
import { BOOK_PAGES, gearBookId } from './data.js';
import { onSave } from './save.js';
const KEY = 'fantasy-rpg-book';
const pageOf = Object.fromEntries(BOOK_PAGES.flatMap(P => P.list.map(e => [e.id, P])));
const own = {};   // 등록한 것의 이름 → 1
export const book = { seed: false };   // seed: 도감이 생기기 전에 모은 것을 옮겼는지
let dirty = false, mods = null, ups = [];
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) { book.seed = !!s.seed; for (const id in s.own) if (pageOf[id]) own[id] = 1; } } catch { /* 저장 불가 환경 */ }
export function saveBook() { if (!dirty) return; try { localStorage.setItem(KEY, JSON.stringify({ v: 1, seed: book.seed, own })); dirty = false; } catch { /* 저장 불가 환경 */ } }
onSave.push(saveBook);
export const inBook = (id) => !!own[id];
export const pageHas = (P) => P.list.reduce((a, e) => a + (own[e.id] || 0), 0);
export const pageRate = (P, n = pageHas(P)) => n >= P.list.length ? 1 : n * 2 >= P.list.length ? 0.5 : 0;   // 받는 효과의 몫
export const pageMods = (P, k = pageRate(P)) => k ? [[P.gain[0], P.gain[1], P.gain[2] * k]] : [];
export const bookCount = (tab) => BOOK_PAGES.reduce((a, P) => a + (!tab || P.tab === tab ? pageHas(P) : 0), 0);
// 등록한다. 새것이면 true. 쪽의 효과가 올랐으면 ups에 적어 둔다
export function enlist(id) {
  const P = pageOf[id]; if (!P || own[id]) return false;
  const was = pageRate(P); own[id] = 1; dirty = true; const now = pageRate(P); if (now > was) { mods = null; ups.push({ P, full: now === 1 }); } return true;
}
export function enlistGear(cls, it) { const a = enlist(gearBookId(cls, it)), b = it.set ? enlist(`s:${it.set}:${it.slot}`) : false; return a || b; }
export const takeUps = () => { const l = ups; ups = []; return l; };   // 그사이 효과가 오른 쪽
// 캐릭터가 지금 가진 것을 모두 등록한다. s: G나 저장된 캐릭터. 매초 부르니, 얻는 곳마다 따로 적지 않아도 된다(얻자마자 분해되는 장비만 game.js가 바로 등록한다)
export function enlistAll(s) {
  for (const k in s.eq) if (s.eq[k]) enlistGear(s.cls, s.eq[k]); for (const it of s.inv) enlistGear(s.cls, it);
  for (const el in s.fairy.own) for (let g = 0; g <= s.fairy.own[el][0]; g++) enlist(`f:${el}:${g}`);
  for (const id in s.rune.own) enlist('r:' + id); for (const id of s.wing.own) enlist('w:' + id);
  for (const p of s.pow.on) if (p) enlist(`p:${p[0]}:${p[1]}`); for (const id in s.pow.own) s.pow.own[id].forEach((n, g) => { if (n > 0) enlist(`p:${id}:${g}`); });
}
export function bookMods() {   // 지금까지 모은 쪽의 효과를 능력치마다 합친 것
  if (mods) return mods; const sum = {};
  for (const P of BOOK_PAGES) for (const [stat, kind, v] of pageMods(P)) (sum[stat] ||= { stat, kind, value: 0 }).value += v;
  return mods = Object.values(sum);
}
export function bookSeeded() { book.seed = dirty = true; }
