// 날개: 원정 던전에서 얻고, 달고, 깃털로 만들고 올리고 분해한다. 수치와 종류는 data.js의 WING·WINGS, 능력치는 items.js의 wingItemMods와 game.js의 applyWing, 화면은 wingui.js(달기)와 craftui.js의 wingPane(만들기)
// 능력은 단 날개(eq)에서, 보이는 모양은 얻은 모양(own) 가운데 고른 것(on)에서 나온다. s: 받을 캐릭터. G이거나 저장에서 읽은 캐릭터(그때는 부른 쪽이 저장한다)
import { G, rewing, might, mightOf } from './game.js';
import { WING, WINGS, RAID, SET_GRADE, MYTHIC, DIVINE, raidForm, raidGearLv, wingK } from './data.js';
import { makeWing, raiseWingItem, wingNext } from './items.js';

const KINDS = Object.keys(WINGS), fresh = (s) => { if (s === G) rewing(); };
export const wingsOf = (s = G) => [s.wing.eq, ...s.wing.bag].filter(Boolean);   // 가진 날개. 단 것이 맨 앞
/* ----- 모습 ----- */
// 날개의 크기와 화려함(0~4): 등급이 높고 강화된, 타락한 것일수록 크다
export const wingStep = (it) => Math.min(4, 1 + it.g - SET_GRADE + raidForm(it.lv).more);
export const wingArt = (id, it) => { const f = raidForm(it.lv).more; return `wing:${id}:${wingStep(it)}${f ? '#' + f : ''}`; };   // 모양 id를 날개 it으로 달았을 때의 그림 이름
export const wingOf = (s) => s.wing?.eq && !s.wing.hide ? wingArt(s.wing.on, s.wing.eq) : '';   // 지금 보이는 날개. 없거나 숨겼으면 ''
export function wearLook(id) { if (!G.wing.own.includes(id)) return false; G.wing.on = id; G.wing.hide = false; return true; }
export function hideWing() { G.wing.hide = !G.wing.hide; return G.wing.hide; }
/* ----- 얻기 ----- */
// 가방에 넣고, 달면 전투력이 오르면 바로 단다(장비의 자동 착용과 같다). 단 모양은 사용자가 고른 것이라 바꾸지 않는다. 바로 달았으면 true
function stow(s, it) {
  const w = s.wing, old = w.eq; if (!w.own.includes(it.kind)) w.own.push(it.kind); w.on ||= it.kind; w.form = Math.max(w.form, raidForm(it.lv).more); w.bag.push(it);
  if (old && !(s === G ? might({ wing: it }) > might() : gain(s, it) > 0)) return false; put(s, it); return true;
}
function gain(s, it) { const old = s.wing.eq, was = mightOf(s); s.wing.eq = it; try { return mightOf(s) - was; } finally { s.wing.eq = old; } }
function put(s, it) { const w = s.wing; w.bag = w.bag.filter(x => x !== it); if (w.eq) w.bag.push(w.eq); w.eq = it; fresh(s); }
// 마지막 보스의 보상. id: 그 던전의 종류, lv: 보스 레벨. 그 종류가 처음이거나 강화된, 타락한 날개가 처음이면 꼭 나오고, 그 뒤로는 확률로 나오거나 깃털을 준다
// 돌려주는 것: { wing: 얻은 날개 또는 null, on: 바로 달았는지, feather: 받은 깃털 }
export function giveWing(s = G, id = KINDS[0], lv = RAID.lv) {
  const w = s.wing, at = raidGearLv(Math.min(lv, s.lv)), sure = !w.own.includes(id) || raidForm(at).more > w.form;
  if (!sure && Math.random() >= WING.chance) return gainFeather(WING.last * wingK(lv), s);
  const rest = KINDS.filter(k => k !== id), it = makeWing(sure || Math.random() < WING.main ? id : rest[Math.random() * rest.length | 0], at); return { wing: it, on: stow(s, it), feather: 0 };
}
export const midFeather = (lv) => WING.mid * wingK(lv);   // 중간 보스 하나의 깃털
export function gainFeather(n = WING.mid, s = G) { s.wing.f += n; return { wing: null, on: false, feather: n }; }   // 날개가 없어도 모아 둔다
/* ----- 달기, 만들기, 올리기, 분해 ----- */
export function wearWing(it) { if (G.party || !G.wing.bag.includes(it)) return false; put(G, it); return true; }
export const makeCost = (lv) => WING.make * wingK(lv), raiseCost = (it) => (WING.up[wingNext(it)] || 0) * wingK(it.lv);
export const meltOf = (it) => Math.round(WING.melt * wingK(it.lv) * (WING.make + (it.g >= MYTHIC ? WING.up[MYTHIC] : 0) + (it.g >= DIVINE ? WING.up[DIVINE] : 0)));   // 분해하면 받는 깃털
export const wingTiers = () => RAID.tiers.filter(t => t <= G.lv);   // 만들 수 있는 날개의 레벨
export function craftWing(kind, lv) {
  if (G.party || !WINGS[kind] || !wingTiers().includes(lv) || G.wing.f < makeCost(lv)) return null;
  G.wing.f -= makeCost(lv); const it = makeWing(kind, lv); return { it, on: stow(G, it) };
}
export const canRaiseWing = (it) => !!wingNext(it) && G.wing.f >= raiseCost(it);
export function raiseWing(it) { if (G.party || !wingsOf().includes(it) || !canRaiseWing(it)) return false; G.wing.f -= raiseCost(it); raiseWingItem(it); rewing(); return true; }
export function meltWing(it) { const w = G.wing; if (G.party || !w.bag.includes(it)) return 0; const n = meltOf(it); w.bag = w.bag.filter(x => x !== it); w.f += n; return n; }   // 단 날개는 분해하지 않는다. 모양은 남는다
