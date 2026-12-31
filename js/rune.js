// 각인석의 규칙. s는 G나 저장된 캐릭터(rune 필드가 있는 것). 화면과 전투를 건드리지 않아 node에서도 돈다.
// 끼운 결과를 전투에 넣는 것은 game.js의 applySkills, 끼고 빼는 것은 game.js의 wearRune이 한다. 수치는 data.js의 RUNE·RUNES
import { RUNE, RUNES, runeSkill, runeMods } from './data.js';

export const runeSlots = (s) => RUNE.at.filter(v => s.lv >= v).length;   // 열린 칸 수
export const runeLv = (s, id) => s.rune.own[id]?.[0] || 0;
export const runeLeft = (s, id) => s.rune.own[id]?.[1] || 0;   // 강화에 쓸 수 있는 남는 돌
const worn = (s) => s.rune.on.slice(0, runeSlots(s)).filter(id => RUNES[id] && runeLv(s, id));
export const wornSkills = (s) => worn(s).map(id => runeSkill(id, runeLv(s, id))).filter(Boolean);
export const wornMods = (s) => worn(s).flatMap(id => runeMods(id, runeLv(s, id)));

export function rollRune() { const l = Object.keys(RUNES); return l[Math.random() * l.length | 0]; }
// 하나를 준다. 처음이면 1레벨로 갖고, 있으면 남는 돌이 된다. 끝까지 키운 돌은 조각이 된다
export function giveRune(s, id) {
  const o = s.rune.own[id]; if (!o) s.rune.own[id] = [1, 0]; else if (o[0] >= RUNE.max) s.rune.dust++; else o[1]++;
}
export const runeCost = (s, id) => { const v = runeLv(s, id); return v && v < RUNE.max ? RUNE.need(v) : null; };   // 다음 레벨에 드는 돌. 더 없으면 null
export function raiseRune(s, id) {   // 다 키우고 남은 돌은 조각으로 바뀐다
  const c = runeCost(s, id), o = s.rune.own[id]; if (c === null || o[1] < c) return false;
  o[1] -= c; o[0]++; if (o[0] >= RUNE.max) grindRune(s, id); return true;
}
export function grindRune(s, id) { const n = runeLeft(s, id); if (n) { s.rune.dust += n; s.rune.own[id][1] = 0; } return n; }   // 남는 돌을 모두 조각으로
export function tradeRune(s, id) { if (s.rune.dust < RUNE.trade || runeLv(s, id) >= RUNE.max) return false; s.rune.dust -= RUNE.trade; giveRune(s, id); return true; }
export function newRuneSlots(s) { const n = runeSlots(s) - s.rune.seen; if (n <= 0) return 0; s.rune.seen += n; s.rune.dust += n * RUNE.trade; return n; }   // 새로 열린 칸마다 원하는 돌 하나 몫의 조각을 준다
export const runeChance = (stage, lv) => stage >= RUNE.boss.stage && lv - stage <= RUNE.boss.gap ? RUNE.boss.chance : 0;   // 지역 보스에서 나올 확률
