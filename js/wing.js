// 날개: 얻기, 키우기, 고르기. 수치와 모양은 data.js의 WING·WINGS, 능력치는 game.js의 applyWing, 화면은 wingui.js
// s: 받을 캐릭터. G이거나 저장에서 읽은 캐릭터(그때는 부른 쪽이 저장한다)
import { G, rewing } from './game.js';
import { WING, WINGS } from './data.js';

const fresh = (s) => { if (s === G) rewing(); };
export const wingCost = (w = G.wing) => w.g ? WING.cost[w.g - 1] ?? 0 : 0;   // 다음 단계로 키우는 깃털. 다 키웠거나 날개가 없으면 0
export const canWing = (w = G.wing) => wingCost(w) > 0 && w.f >= wingCost(w);
export const wingOf = (s) => s.wing?.g && !s.wing.hide ? `wing:${s.wing.on}:${s.wing.g - 1}` : '';   // 지금 보이는 날개의 그림 이름. 없거나 숨겼으면 ''
// 마지막 보스의 보상. id: 그 던전의 모양. 처음에는 꼭 그 모양이 나오고, 이미 있으면 낮은 확률로 다른 모양, 아니면 깃털. 돌려주는 것: { wing: 새로 얻은 모양 또는 '', feather: 받은 깃털 }
export function giveWing(s = G, id = Object.keys(WINGS)[0]) {
  const w = s.wing, left = Object.keys(WINGS).filter(k => !w.own.includes(k)); let got = '';
  if (left.includes(id)) got = id; else if (left.length && Math.random() < WING.other) got = left[Math.floor(Math.random() * left.length)];
  if (!got) return gainFeather(WING.last, s);
  w.own.push(got); w.on ||= got; w.g ||= 1; fresh(s); return { wing: got, feather: 0 };
}
export function gainFeather(n = WING.mid, s = G) { s.wing.f += n; return { wing: '', feather: n }; }   // 날개가 없어도 모아 둔다
export function raiseWing() { if (!canWing()) return false; G.wing.f -= wingCost(); G.wing.g++; rewing(); return true; }
export function wearWing(id) { if (!G.wing.own.includes(id)) return false; G.wing.on = id; G.wing.hide = false; return true; }
export function hideWing() { G.wing.hide = !G.wing.hide; return G.wing.hide; }
