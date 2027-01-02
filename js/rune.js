// 각인석의 규칙. s는 G나 저장된 캐릭터(rune 필드가 있는 것). 화면과 전투를 건드리지 않아 node에서도 돈다.
// 끼운 결과를 전투에 넣는 것은 game.js의 applySkills, 끼고 빼는 것은 game.js의 wearRune이 한다. 수치는 data.js의 RUNE, 돌은 runes.js
import { RUNE, SHARD, RUNES, runesOf, runeOf, runeSkill, runeMods } from './data.js';

export const runeSlots = (s) => RUNE.at.filter(v => s.lv >= v).length;   // 열린 칸 수
export const runeLv = (s, id) => s.rune.own[id]?.[0] || 0;
export const runeLeft = (s, id) => s.rune.own[id]?.[1] || 0;   // 강화에 쓸 수 있는 남는 돌
const worn = (s) => s.rune.on.slice(0, runeSlots(s)).filter(id => RUNES[id]?.cls === s.cls && runeLv(s, id));
export const wornSkills = (s) => worn(s).map(id => runeSkill(id, s.job, runeLv(s, id))).filter(Boolean);
export const wornMods = (s) => worn(s).flatMap(id => runeMods(id, s.job, runeLv(s, id)));

export function rollRune(s) { const l = runesOf(s.cls); return l[Math.random() * l.length | 0]; }
// 하나를 준다. 처음이면 1레벨로 갖고, 있으면 남는 돌이 된다. 끝까지 키운 돌은 가루가 된다
export function giveRune(s, id) {
  const o = s.rune.own[id]; if (!o) s.rune.own[id] = [1, 0]; else if (o[0] >= RUNE.max) s.rune.dust++; else o[1]++;
}
export const runeCost = (s, id) => { const v = runeLv(s, id); return v && v < RUNE.max ? RUNE.need(v) : null; };   // 다음 레벨에 드는 돌. 더 없으면 null
export function raiseRune(s, id) {   // 다 키우고 남은 돌은 가루로 바뀐다
  const c = runeCost(s, id), o = s.rune.own[id]; if (c === null || o[1] < c) return false;
  o[1] -= c; o[0]++; if (o[0] >= RUNE.max) grindRune(s, id); return true;
}
export function grindRune(s, id) { const n = runeLeft(s, id); if (n) { s.rune.dust += n; s.rune.own[id][1] = 0; } return n; }   // 남는 돌을 모두 가루로
export function tradeRune(s, id) { if (s.rune.dust < RUNE.trade || runeLv(s, id) >= RUNE.max) return false; s.rune.dust -= RUNE.trade; giveRune(s, id); return true; }
export function newRuneSlots(s) { const n = runeSlots(s) - s.rune.seen; if (n <= 0) return 0; s.rune.seen += n; s.rune.dust += n * RUNE.trade; return n; }   // 새로 열린 칸마다 원하는 돌 하나 몫의 가루를 준다
export const runeChance = (stage, lv) => stage >= RUNE.boss.stage && lv - stage <= RUNE.boss.gap ? RUNE.boss.chance : 0;   // 지역 보스에서 나올 확률
export const fragChance = (stage, lv) => runeChance(stage, lv) ? SHARD.boss : null;   // 지역 보스에서 조각이 나올 확률 { rune 각인석 조각, pow 권능석 조각 }. 안 나오는 곳이면 null
// 조각으로 무작위 각인석을 n개 뽑는다. 나온 id들. 조각이 모자라면 빈 배열
export function drawRunes(s, n = 1) { if (n < 1 || s.rune.frag < n * SHARD.need) return []; s.rune.frag -= n * SHARD.need; return Array.from({ length: n }, () => { const id = rollRune(s); giveRune(s, id); return id; }); }

/* ----- 직업마다 다른 돌로 바꾸기 ----- */
const copies = ([lv, n]) => Array.from({ length: lv - 1 }, (_, i) => RUNE.need(i + 1)).reduce((a, b) => a + b, 1 + n);   // 지금까지 모은 같은 돌의 수
// 모든 직업이 같은 14종을 쓰던 때의 돌을 계열의 돌로 바꾼다(save.js의 23 → 24). 바뀐 표 { 예전 id: 새 id }를 돌려준다
// 낀 돌부터, 그다음 레벨이 높은 돌부터 자기 자리(was)로 간다. 자리가 찼으면 같은 종류의 빈 돌, 그다음 아무 빈 돌. 돌이 모자라면 모은 수만큼 남는 돌이 된다
export function convert(s) {
  const { own, on } = s.rune, ids = runesOf(s.cls), map = {}, next = {}, skill = ['starfall', 'abyss', 'stasis', 'vines', 'stone', 'brand', 'spring'];
  const old = Object.keys(own).filter(id => !RUNES[id]).sort((a, b) => on.includes(b) - on.includes(a) || own[b][0] - own[a][0] || own[b][1] - own[a][1]);
  const home = (id) => ids.find(k => RUNES[k].was.includes(id)) || ids.find(k => !!runeOf(k).skill === skill.includes(id));
  for (const list of [old.filter(id => on.includes(id)), old]) for (const pass of [0, 1]) for (const id of list) {   // 낀 돌을 먼저 모두 놓고 나머지를 놓는다. 그때마다 자기 자리로 갈 수 있는 것부터 보내고, 자리가 겹친 것은 빈자리에 놓는다
    if (map[id]) continue; const h = home(id), to = !next[h] ? h : pass ? ids.find(k => !next[k] && !!runeOf(k).skill === skill.includes(id)) || ids.find(k => !next[k]) : null;
    if (to) { map[id] = to; next[to] = [...own[id]]; }
  }
  const r = { ...s.rune, own: next, on: on.map(id => map[id] || null), swap: Object.values(map) };
  for (const id of old) if (!map[id]) { const h = map[id] = home(id); if (next[h][0] >= RUNE.max) r.dust += copies(own[id]); else next[h][1] += copies(own[id]); }
  s.rune = r; return map;
}
// 바뀐 돌 하나의 레벨과 남는 돌을 다른 돌의 것과 맞바꾼다. 돌마다 한 번. 끼고 있던 칸도 따라간다
export function swapRune(s, a, b) {
  const R = s.rune, own = { ...R.own }; if (a === b || !R.swap.includes(a) || !own[a] || RUNES[b]?.cls !== s.cls) return false;
  const [x, y] = [own[a], own[b]]; own[b] = x; if (y) own[a] = y; else delete own[a];
  R.own = own; if (!R.on.includes(b)) R.on = R.on.map(id => id === a ? b : id);
  R.swap = R.swap.filter(id => id !== a).map(id => id === b ? a : id);   // b도 바뀐 돌이었으면 그 몫은 a에 남는다
  return true;
}
