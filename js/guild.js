// 길드 연구: 모든 캐릭터가 함께 쓰는 단계. 캐릭터 저장(js/save.js)과 따로 저장해서 캐릭터를 지우거나 바꿔도 남는다
import { LAB } from './data.js';
const KEY = 'fantasy-rpg-guild';
export const lab = {};   // 연구 id → 단계
try { Object.assign(lab, JSON.parse(localStorage.getItem(KEY))?.lab); } catch { /* 저장 불가 환경 */ }
export function saveGuild() { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, lab })); } catch { /* 저장 불가 환경 */ } }
export const labLv = (id) => Math.min(LAB.max, lab[id] || 0);
export const labCost = (id) => labLv(id) >= LAB.max ? null : LAB.cost(labLv(id) + 1);
export const labMods = () => LAB.list.filter(r => labLv(r.id)).map(r => ({ stat: r.stat, kind: r.kind, value: r.up * labLv(r.id) }));
