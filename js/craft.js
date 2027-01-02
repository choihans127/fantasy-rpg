// 장비 합성: 같은 등급의 남는 장비 FUSE.n개를 한 등급 높은 장비 하나로 만든다. 수치는 data.js의 FUSE, 화면은 js/craftui.js
// 옵션 다시 뽑기: 골드와 강화석으로 옵션을 새로 뽑고, 새것과 원래 것 중에 고른다. 수치는 data.js의 REROLL
// 세트 장비, 권능석, 각인석을 만드는 규칙은 raid.js, pow.js, rune.js에 있다
import { G, emit, refit, might, bestPlace, loose, offItems, tally, weakItems, rewing } from './game.js';
import { FUSE, REROLL, PLACES, SET_GRADE, monStat } from './data.js';
import { GEAR_SLOTS, makeItem, power, reroll } from './items.js';

// 재료가 될 수 있는 장비: 가방에 있고, 잠그지 않았고, 세트가 아니고, "전체 해제"로 잠깐 벗어 둔 것이 아닌 것
export function fuseList(g) { const off = offItems().map(x => x[1]); return G.inv.filter(it => loose(it) && it.g === g && g < FUSE.top && !off.includes(it)); }
// 저절로 골라도 되는 것: 끼어도 전투력이 오르지 않는 것만, 레벨이 낮고 약한 것부터
export function fuseWeak(g) { const ok = new Set(fuseList(g)); return weakItems(g).filter(it => ok.has(it)).sort((a, b) => a.lv - b.lv || power(a) - power(b)); }
export const fuseLv = (l) => Math.max(1, Math.min(G.lv, Math.floor(l.reduce((a, it) => a + it.lv, 0) / l.length)));   // 만들어질 레벨: 재료의 평균. 낮은 것을 섞으면 낮아진다
export const fuseGold = (g, lv) => FUSE.gold[g] * monStat(lv).gold;
// 만든 장비를 돌려준다. 재료나 골드가 모자라면 null. 가방은 늘 줄어드니 넘치지 않는다
export function fuse(list, slot) {
  const l = [...new Set(list)], g = l[0]?.g, own = l.length === FUSE.n ? fuseList(g) : []; if (G.party || !GEAR_SLOTS.includes(slot) || !own.length || !l.every(it => own.includes(it))) return null;
  const lv = fuseLv(l), cost = fuseGold(g, lv); if (G.gold < cost) return null;
  const it = makeItem(G.cls, slot, lv, g + 1, lv, G.job);
  G.gold -= cost; tally('fuse'); G.inv = [...G.inv.filter(x => !l.includes(x)), it]; if (it.g >= SET_GRADE) tally('legend'); emit('hud'); return it;
}
// 약한 장비만으로 몇 번 합성할 수 있는지. 골드가 모자라면 되는 만큼만 [[재료 …], …]
export function fusePlan(g) {
  const l = fuseWeak(g), out = []; let gold = G.gold;
  for (let i = 0; i + FUSE.n <= l.length; i += FUSE.n) { const m = l.slice(i, i + FUSE.n); gold -= fuseGold(g, fuseLv(m)); if (gold < 0) break; out.push(m); }
  return out;
}

/* ----- 옵션 다시 뽑기 ----- */
// 뽑은 옵션은 고를 때까지 장비의 re에 { opts, fx }로 남는다(저장에도 남아서 껐다 켜도 고를 수 있다)
export const lineCount = (it) => it.opts.length + (it.fx?.length || 0);
export const rollable = () => [...PLACES.map(p => G.eq[p.id]), G.wing.eq, ...G.wing.bag, ...[...G.inv].sort((a, b) => b.g - a.g || b.lv - a.lv)].filter(it => it && lineCount(it));   // 낀 것부터
export const rollCost = (it, locks = 0) => { const k = REROLL.lock[locks]; return { gold: Math.round(REROLL.gold[it.g] * monStat(it.lv).gold * k), stone: Math.ceil(REROLL.stone[it.g] * k) }; };
const mine = (it) => !G.party && (it === G.wing.eq || G.wing.bag.includes(it) || Object.values(G.eq).includes(it) || G.inv.includes(it));
// lock: 그대로 둘 줄의 번호(Set). 하나는 남아야 한다
export function rollOpts(it, lock = new Set()) {
  if (!mine(it) || lock.size >= lineCount(it)) return false; const c = rollCost(it, lock.size); if (G.gold < c.gold || G.bag.stone < c.stone) return false;
  G.gold -= c.gold; G.bag.stone -= c.stone; it.re = reroll(it, lock); tally('roll'); emit('hud'); return true;
}
// take가 참이면 새 옵션으로 바꾸고, 거짓이면 새 옵션을 버린다
export function pickOpts(it, take) { if (!mine(it) || !it.re) return false; if (take) Object.assign(it, it.re); delete it.re; it.slot === 'wing' ? rewing() : refit(); return true; }
// 새 옵션으로 바꾸면 전투력이 얼마나 달라지는지. 가방의 것은 가장 잘 맞는 칸에 꼈을 때로 견준다
export function rollGain(it) { if (it.slot === 'wing') return it.re ? might({ wing: { ...it, ...it.re } }) - might({ wing: it }) : 0; const place = PLACES.find(p => G.eq[p.id] === it)?.id || bestPlace(it); return it.re ? might({ gear: { ...it, ...it.re }, place }) - might({ gear: it, place }) : 0; }
