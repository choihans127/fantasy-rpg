// 몬스터 도감: 모든 캐릭터가 함께 쌓는 처치 수와 그 효과. 캐릭터 저장(js/save.js)과 따로 저장해서 캐릭터를 지우거나 바꿔도 남는다. 수치는 data.js의 CODEX
import { CODEX, CODEX_PAGES, codexId } from './data.js';
import { slots } from './save.js';
const KEY = 'fantasy-rpg-codex';
export const ENTRIES = CODEX_PAGES.flatMap(P => P.list);
const byId = Object.fromEntries(ENTRIES.map(e => [e.id, e]));
const n = {};   // 도감 이름 → 처치 수
let dirty = false, mods = null;
export const seen = (id) => n[id] || 0;
const rank = (e, c) => CODEX.at[e.type].filter(v => c >= v).length;
export const lvOf = (e) => rank(e, seen(e.id));
export const nextOf = (e) => CODEX.at[e.type][lvOf(e)] ?? null;   // 다음 단계에 필요한 처치 수. 다 채웠으면 null
export const LV_MAX = 5;
// 처치 수를 더한다. 단계가 올랐으면 { e, lv }를 돌려준다
export function count(id, k = 1) {
  const e = byId[id]; if (!e || !(k > 0)) return null;
  const was = lvOf(e); n[id] = seen(id) + k; dirty = true; const lv = lvOf(e); if (lv === was) return null;
  mods = null; return { e, lv };
}
export const countKill = (m) => count(codexId(m));
// 지금까지 채운 단계의 효과를 능력치마다 합친 것
export function codexMods() {
  if (mods) return mods; const sum = {};
  for (const e of ENTRIES) { const lv = lvOf(e); if (!lv) continue; const [stat, kind, v] = e.gain; (sum[stat] ||= { stat, kind, value: 0 }).value += v * lv; }
  return mods = Object.values(sum);
}
export function saveCodex() { if (!dirty) return; try { localStorage.setItem(KEY, JSON.stringify({ v: 1, n })); dirty = false; } catch { /* 저장 불가 환경 */ } }
// 도감이 없던 때부터 키운 캐릭터: 이미 지나온 지역의 몬스터와 보스는 만난 것으로 친다. 도감 저장이 없을 때 한 번만 한다
function seed() {
  for (const s of slots()) if (s) for (const P of CODEX_PAGES) if (P.boss && s.best > P.boss) for (const e of P.list) if (e.type !== 'more') count(e.id, e.type === 'boss' ? 1 : CODEX.seed);
}
let old = null; try { old = JSON.parse(localStorage.getItem(KEY)); } catch { /* 저장 불가 환경이거나 깨진 저장 */ }
if (old?.n) { for (const id in old.n) if (Number.isFinite(old.n[id])) n[id] = old.n[id]; } else { seed(); saveCodex(); }
