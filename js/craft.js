// 장비 합성: 같은 등급의 남는 장비 FUSE.n개를 한 등급 높은 장비 하나로 만든다. 수치는 data.js의 FUSE, 화면은 js/craftui.js
// 세트 장비, 권능석, 각인석을 만드는 규칙은 raid.js, pow.js, rune.js에 있다
import { G, emit, loose, offItems, tally, weakItems } from './game.js';
import { FUSE, SET_GRADE, monStat } from './data.js';
import { GEAR_SLOTS, makeItem, power } from './items.js';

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
  G.gold -= cost; G.inv = [...G.inv.filter(x => !l.includes(x)), it]; if (it.g >= SET_GRADE) tally('legend'); emit('hud'); return it;
}
// 약한 장비만으로 몇 번 합성할 수 있는지. 골드가 모자라면 되는 만큼만 [[재료 …], …]
export function fusePlan(g) {
  const l = fuseWeak(g), out = []; let gold = G.gold;
  for (let i = 0; i + FUSE.n <= l.length; i += FUSE.n) { const m = l.slice(i, i + FUSE.n); gold -= fuseGold(g, fuseLv(m)); if (gold < 0) break; out.push(m); }
  return out;
}
