// 업적의 저장과 효과. 모든 캐릭터가 함께 쌓고, 캐릭터 저장(js/save.js)과 따로 저장해서 캐릭터를 지우거나 바꿔도 남는다. 목표와 보상은 data.js의 FEAT, 규칙은 js/quest.js
import { FEAT, TITLES } from './data.js';
import { onSave } from './save.js';
const KEY = 'fantasy-rpg-feats';
export const feats = { v: 1, n: {}, hi: {}, got: {}, seed: false };   // n: 센 수, hi: 가장 높았던 기록, got: 업적마다 보상을 받은 단계 수, seed: 업적이 생기기 전의 기록을 옮겼는지
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) Object.assign(feats, s); } catch { /* 저장 불가 환경 */ }
export function saveFeats() { try { localStorage.setItem(KEY, JSON.stringify(feats)); } catch { /* 저장 불가 환경 */ } }
onSave.push(saveFeats);   // 캐릭터와 늘 함께 저장한다. 한쪽만 저장되면 보상을 두 번 받거나 잃는다
export const total = (k, n = 1) => { feats.n[k] = (feats.n[k] || 0) + n; };
export const record = (k, v) => { if (v > (feats.hi[k] || 0)) feats.hi[k] = v; };
export const featVal = (id) => Math.max(feats.n[id] || 0, feats.hi[id] || 0);
export const featGot = (id) => feats.got[id] || 0;
export const featSum = () => FEAT.list.reduce((a, F) => a + featGot(F.id), 0);   // 보상을 받은 단계의 합
export const titleOwn = (id) => { const T = TITLES.find(t => t.id === id); return !!T && featGot(T.feat) >= T.at; };
export const titleOf = (s) => s.title && titleOwn(s.title) ? TITLES.find(t => t.id === s.title) : null;   // s: G나 저장된 캐릭터
export const titlesOwn = () => TITLES.filter(t => featGot(t.feat) >= t.at);
// 얻은 칭호의 능력은 달지 않아도 모두 더해서 받는다. 능력치마다 합친 것
export function titleMods(l = titlesOwn()) {
  const sum = {}; for (const T of l) for (const [stat, kind, value] of T.mods) (sum[stat] ||= { stat, kind, value: 0 }).value += value; return Object.values(sum);
}
export const featPart = (n) => { const k = Math.floor(n / FEAT.every); return Math.min(k, FEAT.full) + Math.max(0, k - FEAT.full) * FEAT.late; };   // 단계 n개를 받았을 때 FEAT.up의 몇 배인지
export const featMods = () => { const k = featPart(featSum()); return k ? FEAT.up.map(([stat, v]) => ({ stat, kind: 'pct', value: v * k })) : []; };
