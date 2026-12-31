// 요일 던전과 속성 힘. 수치는 data.js의 DUNGEON·DUNGEONS·ELEM, 전투 공간은 game.js의 enterRun
import { G, enterRun, reward, refill, emit } from './game.js';
import { QUIT_REST, DUNGEON, DUNGEONS, ELEM, REGIONS, monStat, expNeed } from './data.js';

export const dungeonOpen = () => G.lv >= DUNGEON.lv;
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };   // 휴대폰 시각으로 자정에 바뀐다
const weekday = () => new Date().getDay();
export const openToday = (D, day = weekday()) => D.day === undefined || day === 0 || D.day === day;
export const triesOf = (D, day = weekday()) => D.day === undefined ? DUNGEON.tries.stone : day === 0 ? DUNGEON.tries.sun : DUNGEON.tries.day;
const usedToday = () => { const k = today(); if (G.dg.day !== k) { G.dg.day = k; G.dg.n = {}; cap = {}; quit.clear(); } return G.dg.n; };
export const triesLeft = (D) => openToday(D) ? Math.max(0, triesOf(D) - (usedToday()[D.id] || 0)) : 0;

/* ----- 단계: 깨면 다음 단계로 오르고, 못 깨면 한 단계 내려서 남은 횟수를 돈다 ----- */
let cap = {};             // 오늘 못 깬 단계의 바로 아래. 게임을 다시 켜거나 레벨이 오르면 다시 도전한다
const quit = new Set();   // 1단계도 못 깨서 그만둔 던전
let capLv = 0;
export const stepLv = (step) => DUNGEON.lv + (step - 1) * DUNGEON.stepLv;
export function stepOf(D) {
  if (capLv !== G.lv) { capLv = G.lv; cap = {}; quit.clear(); }
  const fit = Math.floor((Math.min(G.lv, G.best) - DUNGEON.lv) / DUNGEON.stepLv) + 1;   // 내 레벨에 맞는 단계. 처음 와도 1단계부터 오르지 않게
  return Math.max(1, Math.min(cap[D.id] ?? Infinity, Math.max(fit, (G.dg.best[D.id] || 0) + 1)));
}
export function dungeonReward(D, step) {   // 골드와 경험치는 내 레벨까지만 쳐 준다
  const lv = stepLv(step), m = monStat(Math.min(lv, G.lv)); return { gold: Math.round(m.gold * DUNGEON.gold), exp: Math.round(Math.min(m.exp * DUNGEON.exp, expNeed(G.lv) * DUNGEON.expCap)), n: D.id === 'stone' ? DUNGEON.stone(lv) : DUNGEON.gem(step), g: D.id === 'stone' ? 0 : DUNGEON.gemGrade(step) };   // g: 속성석 등급
}
function spec(D, quiet) {   // quiet: 돌파 알림이 바로 앞에 떠 있어 시작을 따로 알리지 않는다
  const step = stepOf(D), lv = stepLv(step); if (!quiet) emit('dungeonStart', { D, step });
  return { id: 'dungeon', name: `${D.name} ${step}단계`, lv, hp: DUNGEON.hp, atk: DUNGEON.atk, region: { ...REGIONS[D.base], ...D.look, name: D.name, art: D.base, el: D.id === 'stone' ? null : D.id }, key: 'dungeon-' + D.id, seed: 700 + DUNGEONS.indexOf(D),
    mons: D.mons, count: DUNGEON.count, boss: D.boss, late: true, limit: DUNGEON.limit, loot: false,
    clear: () => {
      const r = dungeonReward(D, step), n = usedToday(); n[D.id] = (n[D.id] || 0) + 1; G.dg.best[D.id] = Math.max(G.dg.best[D.id] || 0, step);
      if (D.id === 'stone') G.bag.stone = (G.bag.stone || 0) + r.n; else G.gem[D.id][r.g - 1] += r.n;
      emit('dungeonClear', { D, step, ...r }); reward({ gold: r.gold, exp: r.exp }); refill(1);
      const next = nextOf(); if (!next) finish(); return next && spec(next, true);
    },
    fail: (why) => { cap[D.id] = step - 1; if (step === 1) quit.add(D.id); emit('dungeonEnd', { D, step, why }); } };
}
/* ----- 자동으로 이어 돌기 ----- */
let queue = null;   // 도는 중인 던전 id. 'all'이면 오늘 열린 던전을 차례로 모두
const nextOf = () => queue ? DUNGEONS.find(D => (queue === 'all' || queue === D.id) && !quit.has(D.id) && triesLeft(D)) : null;
export function resetDungeon() { queue = null; cap = {}; quit.clear(); }   // 캐릭터를 바꾸면 앞 캐릭터가 돌던 던전을 잇지 않는다
const finish = () => { if (queue === 'all') emit('dungeonDone'); queue = null; };
export function startDungeon(id = 'all') {
  if (!dungeonOpen() || G.run || G.hero.dead) return false;
  if (id === 'all') quit.clear(); else quit.delete(id);
  queue = id; const D = nextOf(); if (!D) { queue = null; return false; }
  G.dg.skip = 0; refill(1); return enterRun(spec(D));
}
export function stopDungeon() { queue = null; G.dg.skip = Date.now() + QUIT_REST * 6e4; }   // 직접 나갔으면 조금 쉬었다가 다시 저절로 들어간다
export const minLeft = (end, min) => { const m = Math.ceil((end - Date.now()) / 6e4); return m > min ? 0 : Math.max(0, m); };   // 남은 분. 휴대폰 시각을 되돌렸으면 기다리지 않는다
// 지금 저절로 들어가지 않는 이유. 들어갈 수 있으면 빈 문자열
export function dungeonWait() {
  if (!G.dg.auto) return '자동 입장이 꺼져 있습니다. 켜면 자동 사냥 중에 저절로 들어갑니다.';
  if (!G.auto) return '전투 화면의 "자동"이 꺼져 있어 저절로 들어가지 않습니다.';
  if (G.hunt) return '보스 사냥 중에는 저절로 들어가지 않습니다. 보스 사냥을 끝내면 들어갑니다.';
  const rest = minLeft(G.dg.skip, QUIT_REST); return rest ? `직접 나와서 쉬는 중입니다. ${rest}분 뒤에 저절로 다시 들어갑니다.` : '';
}
export const dungeonNext = () => { const m = dungeonOpen() && G.dg.auto && G.auto && !G.hunt && DUNGEONS.some(triesLeft) && minLeft(G.dg.skip, QUIT_REST); return m ? `던전 ${m}분 뒤 다시 입장` : ''; };   // 전투 화면에 작게 띄우는 말
// 매 프레임: 쓰러진 뒤 이어 가기와, "자동 입장"이 켜져 있으면 사냥 중에 저절로 들어가기
export function dungeonTick() {
  if (G.run || G.hero.dead || !dungeonOpen()) return;
  if (!queue) { if (G.boss || G.joy.on || dungeonWait()) return; queue = 'all'; if (!nextOf()) { queue = null; return; } }
  const D = nextOf(); if (!D) return finish();
  refill(1); enterRun(spec(D));
}
/* ----- 속성 힘 ----- */
export const elemNeed = (id) => { const next = G.elem[id] + 1; return next > ELEM.max ? null : { g: ELEM.grade(next), n: ELEM.cost(next) }; };   // 다음 단계에 드는 속성석의 등급과 개수
export const gemHave = (id, g) => G.gem[id].reduce((a, n, i) => i < g - 1 ? a : a + n * ELEM.merge ** (i - g + 1), 0);   // g등급으로 쓸 수 있는 개수. 높은 등급은 쪼개서 쓴다
export function spendGems(id, g, n) {   // 모자라면 높은 등급을 쪼갠다. gemHave로 넉넉한지 먼저 확인하고 부른다
  const B = G.gem[id], split = (i) => { if (!B[i + 1]) split(i + 1); B[i + 1]--; B[i] += ELEM.merge; };
  while (B[g - 1] < n) split(g - 1);
  B[g - 1] -= n;
}
export function raiseElem(id) {
  const c = elemNeed(id); if (!c || gemHave(id, c.g) < c.n) return false;
  spendGems(id, c.g, c.n); G.elem[id]++; emit('hud'); return true;
}
// 다음 단계에 드는 등급보다 낮은 속성석을 합쳐 올린다. dry: 합칠 것이 있는지만 본다. to: 만들 등급
export function mergeGems(id, dry, to = elemNeed(id)?.g) {
  const B = G.gem[id]; let did = false; if (!to) return false;
  for (let i = 0; i < to - 1; i++) { const m = Math.floor(B[i] / ELEM.merge); if (!m) continue; if (dry) return true; B[i] -= m * ELEM.merge; B[i + 1] += m; did = true; }
  if (did) emit('hud'); return did;
}
