// 업적의 저장과 효과. 모든 캐릭터가 함께 쌓고, 캐릭터 저장(js/save.js)과 따로 저장해서 캐릭터를 지우거나 바꿔도 남는다. 목표와 보상은 data.js의 FEAT, 규칙은 js/quest.js
import { FEAT } from './data.js';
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
export const titleOwn = (id) => { const F = FEAT.list.find(f => f.id === id); return !!F?.title && featGot(id) >= F.title[1]; };   // 칭호의 id는 업적의 id와 같다
export const titleOf = (s) => titleOwn(s.title) ? FEAT.list.find(f => f.id === s.title).title[0] : '';   // s: G나 저장된 캐릭터
export const titleMods = (id) => titleOwn(id) ? FEAT.list.find(f => f.id === id).title[2].map(([stat, kind, value]) => ({ stat, kind, value })) : [];
export const featMods = () => { const k = Math.floor(featSum() / FEAT.every); return k ? FEAT.up.map(([stat, v]) => ({ stat, kind: 'pct', value: v * k })) : []; };
