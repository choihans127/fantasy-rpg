// 권능석: 가진 돌을 무기 칸에 끼우고, 빼고, 합친다. 수치는 data.js의 POW·POWERS, 터지는 규칙은 game.js의 POWER
import { G, emit } from './game.js';
import { POW, POWERS, STONES, SHARD } from './data.js';
import { rollGrade } from './items.js';

export const powOpen = (i) => G.lv >= POW.at[i];
export const powTop = (s) => Math.max(0, ...s.pow.on.map(p => p ? p[1] + 1 : 0), ...Object.values(s.pow.own).map(l => l.findLastIndex(n => n > 0) + 1));   // 가진 것 중 가장 높은 등급 번호 + 1. 없으면 0
export const powHas = () => powTop(G) > 0;
const put = (i, p) => { const old = G.pow.on[i]; if (old) G.pow.own[old[0]][old[1]]++; if (p) G.pow.own[p[0]][p[1]]--; G.pow.on[i] = p; };
// i번 자리에 끼운다. 같은 종류가 다른 자리에 있으면 그 자리의 것을 빼고 끼운다
export function setPow(i, id, g) {
  if (!powOpen(i) || !(G.pow.own[id][g] > 0)) return false;
  G.pow.on.forEach((p, k) => { if (k !== i && p?.[0] === id) put(k, null); });
  put(i, [id, g]); emit('hud'); return true;
}
export function offPow(i) { if (!G.pow.on[i]) return; put(i, null); emit('hud'); }
// 얻기. 빈자리가 있으면 바로 끼우고, 끼운 것과 같은 종류인데 등급이 더 높으면 바꿔 끼운다. 끼웠으면 true
export function gainPow(id, g) {
  G.pow.own[id][g]++; const same = G.pow.on.findIndex(p => p?.[0] === id), i = same >= 0 ? (g > G.pow.on[same][1] ? same : -1) : G.pow.on.findIndex((p, k) => !p && powOpen(k));
  if (i >= 0) put(i, [id, g]); emit('hud'); return i >= 0;
}
// 조각으로 무작위 권능석을 n개 뽑는다. 나온 [종류, 등급]들. 조각이 모자라면 빈 배열
export const anyPow = (w) => { const K = Object.keys(POWERS); return [K[Math.random() * K.length | 0], rollGrade(w)]; };
export function drawPows(n = 1) { if (n < 1 || G.pow.frag < n * SHARD.need) return []; G.pow.frag -= n * SHARD.need; return Array.from({ length: n }, () => { const p = anyPow(SHARD.grade); gainPow(...p); return p; }); }
/* 합치기: 한 등급 아래의 끼우지 않은 돌 POW.merge개로 고른 종류의 돌 하나를 만든다. 같은 종류부터 쓰고, 모자라면 많이 가진 종류를 쓴다 */
export function mergeCost(id, g) {   // 쓸 돌 { 종류: 개수 }. 모자라면 null
  if (g < 1 || g >= STONES.length) return null;
  let left = POW.merge; const use = {}, own = (k) => G.pow.own[k][g - 1];
  for (const k of [id, ...Object.keys(POWERS).filter(k => k !== id).sort((a, b) => own(b) - own(a))]) { const n = Math.min(left, own(k)); if (n) { use[k] = n; left -= n; } }
  return left ? null : use;
}
export function mergePow(id, g) {   // 만들었으면 { on: 바로 끼웠는지 }
  const use = mergeCost(id, g); if (!use) return null;
  for (const k in use) G.pow.own[k][g - 1] -= use[k];
  return { on: gainPow(id, g) };
}
