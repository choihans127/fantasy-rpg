// 의상: 얻은 것의 저장과 얻는 규칙. 모든 캐릭터가 함께 쓰고 캐릭터 저장(js/save.js)과 따로 저장한다. 목록은 data.js의 FITS
import { G, emit } from './game.js';
import { FITS } from './data.js';
import { raid } from './raid.js';
const KEY = 'fantasy-rpg-fits';
const own = {};   // 의상 id → 1
try { Object.assign(own, JSON.parse(localStorage.getItem(KEY))?.own); } catch { /* 저장 불가 환경 */ }
export const ownFit = (id) => !!own[id];
export function giveFit(id) { if (own[id]) return false; own[id] = 1; try { localStorage.setItem(KEY, JSON.stringify({ v: 1, own })); } catch { /* 저장 불가 환경 */ } return true; }
export function wearFit(id) { if (id && !own[id]) return; G.fit = id; emit('hud'); }   // ''이면 벗는다
export function buyFit(id) { const c = FITS[id].price; if (!c || own[id] || G.gold < c) return false; G.gold -= c; giveFit(id); emit('hud'); return true; }
// 저절로 얻는 의상: [적는 글, 목표, 지금까지 한 수]. 목표를 채우면 바로 얻는다. 얻는 곳을 더하면 여기에 적는다
export const GOAL = {
  black: ['주간 레이드에서 이기기', 1, () => raid.week > 0 ? 1 : 0],
};
let wait = 0;
// tell: 알림을 띄우고, 다른 알림이 떠 있어 못 띄웠으면 거짓을 돌려준다
export function fitTick(dt, tell) {
  if (G.party || (wait -= dt) > 0) return; wait = 1;
  for (const id in GOAL) if (!own[id] && GOAL[id][2]() >= GOAL[id][1] && tell(`의상을 얻었습니다: ${FITS[id].name}\n성장의 장비 창에서 입을 수 있습니다`)) { giveFit(id); emit('hud'); return; }
}
