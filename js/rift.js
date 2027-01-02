// 시공의 틈: 정해진 시각마다 사냥터에 열리는 던전. 이기면 각인석을 얻는다. 수치는 data.js의 RIFT·RIFTS, 전투 공간은 game.js의 enterRun
import { G, enterRun, reward, refill, emit, backRun, stopBack, gainRunes } from './game.js';
import { RIFT, RIFTS, REGIONS, monStat, expNeed, expUp, riftLv, riftPow } from './data.js';

const MIN = 6e4, DAY = 1440 * MIN;
const here = (t) => t - new Date(t).getTimezoneOffset() * MIN;   // 휴대폰 시각으로 센 시간
const dayNo = (t = Date.now()) => Math.floor(here(t) / DAY);
export const riftOf = (no) => RIFTS[no % RIFTS.length];
// 지금의 틈: no 번호, open 열려 있는지, left 닫히기까지(초), start 이 틈이 열린 시각, next 다음 틈이 열리는 시각
export function riftNow(t = Date.now()) {
  const every = RIFT.every * MIN, no = Math.floor(here(t) / every), into = here(t) - no * every;
  return { no, open: into < RIFT.open * MIN, left: Math.ceil((RIFT.open * MIN - into) / 1000), start: t - into, next: t - into + every };
}
export const riftOpen = () => G.lv >= RIFT.lv;   // 틈을 쓸 수 있는 레벨인지
export const riftDone = (no = riftNow().no) => G.rift.no === no;   // 이 틈을 이미 닫았는지
const roll = () => {   // 날이 바뀐 만큼 몫을 채운다. 휴대폰 시각을 되돌렸으면 채우지 않는다
  const S = G.rift, d = dayNo(); if (!S.day) S.day = d; else if (d > S.day) { S.have = Math.min(RIFT.max, S.have + RIFT.day * (d - S.day)); S.day = d; } return S;
};
export const riftHave = () => roll().have;
export const canForce = () => dayNo() > G.rift.use;   // 오늘 닫힌 틈을 열 수 있는지
// 지금 들어갈 수 있는 방법: 'open' 열린 틈, 'force' 닫힌 틈 열기, '' 없음
export function riftWay() { if (!riftOpen()) return ''; const N = riftNow(); return N.open && !riftDone(N.no) ? 'open' : canForce() ? 'force' : ''; }

/* ----- 깊이: 깨면 한 단계 깊어지고, 못 깨면 다음 틈이 열리거나 레벨이 오를 때까지 한 단계 얕은 곳으로 들어간다 ----- */
let cap = Infinity, at = '', quit = false;   // quit: 1단계도 못 깨서 그만두었는지
export function resetRift() { cap = Infinity; at = ''; quit = false; told = 0; nextAt = 2; }
const recap = () => { const k = riftNow().no + '/' + G.lv; if (k !== at) { at = k; cap = Infinity; quit = false; } };
export function riftStep() {
  recap(); const fit = Math.floor((Math.min(G.lv, G.best) - RIFT.lv) / RIFT.stepLv) + 1;   // 처음 와도 내 레벨에 맞는 깊이부터
  return Math.max(1, Math.min(cap, Math.max(fit, G.rift.best + 1)));
}
export const riftUse = () => Math.min(RIFT.use, riftHave());   // 이번에 깨면 쓸 몫
export function riftReward(step) {   // 골드와 경험치는 내 레벨까지만 쳐 준다. n: 꼭 나오는 각인석, luck: 하나 더 나올 확률
  const m = monStat(Math.min(riftLv(step), G.lv)); return { gold: Math.round(m.gold * RIFT.gold), exp: Math.round(Math.min(m.exp * RIFT.exp, expNeed(G.lv) * RIFT.expCap)) * expUp(G.lv), n: riftUse() * RIFT.per, luck: RIFT.luck(step) };
}
function spec(way, back) {
  const { no } = riftNow(), D = riftOf(no), step = riftStep(); if (!back) emit('riftStart', { D, step });
  return { id: 'rift', D, step, name: `${D.name} 깊이 ${step}`, lv: riftLv(step), hp: RIFT.hp * riftPow(step), atk: RIFT.atk * riftPow(step), region: { ...REGIONS[D.base], ...D.look, name: D.name, art: D.look.art ?? D.base, el: D.el }, key: 'rift-' + D.id, seed: 800 + RIFTS.indexOf(D),
    mons: D.mons, count: RIFT.count, boss: D.boss, late: true, limit: RIFT.limit, loot: false,
    clear: () => {
      const r = riftReward(step), S = roll(), n = r.n + (Math.random() < r.luck ? 1 : 0);
      S.have -= riftUse(); if (way === 'force') S.use = dayNo(); else S.no = no; S.best = Math.max(S.best, step);
      const runes = n ? gainRunes(n, true) : []; G.rune.frag += RIFT.frag;
      emit('riftClear', { D, step, gold: r.gold, exp: r.exp, runes }); reward({ gold: r.gold, exp: r.exp }); refill(1); return null;
    },
    fail: (why) => { cap = step - 1; if (step === 1) quit = true; emit('riftEnd', { D, step, why }); } };
}
export function startRift() {   // 직접 들어가기. 뒤에서 돌고 있었으면 멈추고 화면에서 새로 싸운다
  if (G.run || G.hero.dead) return false; const way = riftWay(); if (!way) return false;
  if (backRun()?.id === 'rift') stopBack(); refill(1); return enterRun(spec(way));
}
export const riftNext = () => { recap(); const way = !quit && riftWay(); return way ? spec(way, true) : null; };   // 뒤에서 돌 틈(js/auto.js)
export const riftReady = () => { recap(); return !quit && !!riftWay(); };
export const riftStuck = () => { recap(); return quit; };

/* ----- 매 초: 열리면 한 번 알린다 ----- */
let told = 0, nextAt = 2;
export function riftTick(dt, say) {   // say(글): 지금 알릴 수 있으면 알리고 true
  if ((nextAt -= dt) > 0 || G.party || !riftOpen()) return; nextAt = 1; roll();
  const N = riftNow(); if (!N.open || riftDone(N.no) || told === N.no || G.run?.id === 'rift') return;
  if (say(`시공의 틈이 열렸습니다\n${riftOf(N.no).name} · ${Math.ceil(N.left / 60)}분 뒤 닫힘`)) { told = N.no; emit('hud'); }
}
// 사냥터에 보이는 틈이 있는지. 닫혔거나 이미 닫은 틈은 보이지 않는다
export function riftSeen() { if (G.run || G.party || !riftOpen()) return null; const N = riftNow(); return N.open && !riftDone(N.no) ? { no: N.no, D: riftOf(N.no) } : null; }
