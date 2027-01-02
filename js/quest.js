// 일일 임무(캐릭터마다, G.day)와 업적(모든 캐릭터 공용, js/feats.js)의 규칙. 수치는 data.js의 DAILY·FEAT, 세는 곳은 game.js의 tally와 아래 questEvent
import { G, tally, relab, wearTitle, reward, emit, say as word, might } from './game.js';
import { CLASSES, DAILY, FEAT, TITLES, TITLE_ALL, RAID, SET_GRADE, CLASS_IDS, DIVINE, FITS, MYTHIC, SETS, featPrize, modText, monStat, newDay } from './data.js';
import { feats, total, record, featVal, featGot, saveFeats, titleCount, titleNeed, titleOwn } from './feats.js';
import { lab } from './guild.js';
import { ENTRIES, lvOf } from './codex.js';
import { book, bookCount, bookSeeded, enlist, enlistAll, pageMods, takeUps } from './book.js';
import { ownFit } from './fit.js';
import { rush } from './rush.js';
import { setCount } from './items.js';
import { powTop } from './pow.js';
import { today } from './dungeon.js';
import { give, addFrag, raid, raidKey } from './raid.js';
import { deepKeys } from './deep.js';
import { slots, slotNow, save } from './save.js';

/* ----- 일일 임무 ----- */
export const dayOpen = (Q) => G.lv >= (Q.lv || 1);
export const dayVal = (Q) => Math.min(Q.n, G.day.n[Q.id] || 0);
export const dayDone = (Q) => dayOpen(Q) && dayVal(Q) >= Q.n;
const dayReady = (Q) => dayDone(Q) && !G.day.got[Q.id];
export const allDone = () => DAILY.list.every(Q => !dayOpen(Q) || dayDone(Q));
export const allReady = () => allDone() && !G.day.got.all;
export const dayReadyCount = () => DAILY.list.filter(dayReady).length + (allReady() ? 1 : 0);
const ONCE = { frag: addFrag };   // 계정에 한 번만 주는 보상의 종류 → 주는 함수(값)
function once(r) { for (const k in ONCE) if (r[k]) ONCE[k](r[k]); }
function grant(r) {   // 지금 캐릭터에게
  G.bag.stone += r.stone || 0; G.bag.hp += r.hp || 0; G.bag.mp += r.mp || 0; once(r); if (r.gold) reward({ gold: monStat(G.lv).gold * r.gold });
}
function takeDay(id) {
  if (id === 'all') { if (!allReady()) return false; G.day.got.all = 1; total('daily'); titleCount(G, 'daily'); grant(DAILY.all); return true; }
  const Q = DAILY.list.find(q => q.id === id); if (!Q || !dayReady(Q)) return false;
  G.day.got[id] = 1; grant(Q.r); return true;
}
const takeDays = () => [...DAILY.list.map(q => q.id), 'all'].filter(takeDay).length;
export function claimDay(id) { roll(); const n = id ? +takeDay(id) : takeDays(); if (n) { news = []; dayTold = dones(); save(G); emit('hud'); } return n; }   // id가 없으면 받을 수 있는 것 모두
// 날짜가 바뀌었으면 새로 시작한다. 끝내고 못 받은 보상은 잃지 않게 넣어 준다. 돌려주는 값은 그 개수
function roll() {
  const d = today(); if (G.day.d === d) return 0;
  const n = G.day.d ? takeDays() : 0; G.day = { ...newDay(), d }; save(G); return n;
}

/* ----- 업적 ----- */
export const featAt = (F) => { const v = featVal(F.id); return F.at.filter(a => v >= a).length; };   // 이룬 단계 수
export const featReady = (F) => featAt(F) - featGot(F.id);
export const featReadyCount = () => FEAT.list.reduce((a, F) => a + featReady(F), 0);
export const readyCount = () => dayReadyCount() + featReadyCount();
export function claimFeat(id) {   // id가 없으면 모두. 쌓인 단계를 한꺼번에 받는다
  const sum = { gold: 0, stone: 0, frag: 0 }, got = []; let n = 0;
  for (const F of FEAT.list) if (!id || F.id === id) for (let i = featGot(F.id), z = featAt(F); i < z; i++) { const r = featPrize(F, i); got.push(r); for (const k of ['gold', 'stone', 'frag']) sum[k] += r[k] || 0; feats.got[F.id] = i + 1; n++; }
  if (!n) return null; saveFeats(); got.forEach(once);
  slots().forEach((s, i) => { const c = i === slotNow() ? G : s; if (c) give(i, { gold: monStat(c.lv).gold * sum.gold, stone: sum.stone }); });
  relab(); return { n, ...sum };
}
// 캐릭터에 남은 기록(업적의 id마다). s: G 또는 저장된 캐릭터
function facts(s) {
  const own = Object.values(s.fairy.own), sum = (o) => Object.values(o).reduce((a, b) => a + b, 0), eq = Object.values(s.eq).filter(Boolean), r = {}, put = (k, v) => { r[k] = v; };
  put('elem', sum(s.elem)); put('infuse', sum(s.inf.lv)); put('rune', Object.values(s.rune.own).reduce((a, r) => a + r[0], 0)); put('wing', s.wing.own.length); put('fairyLv', Math.max(0, ...own.map(f => f[1])));
  put('mythic', eq.filter(it => it.g >= MYTHIC).length); put('divine', eq.filter(it => it.g >= DIVINE).length); put('set', Math.max(...Object.keys(SETS).map(id => setCount(s.eq, id))));
  put('lv', s.lv); put('stage', s.best - 1); put('tier', s.tier); put('tower', s.tower);
  put('enh', sum(s.enh)); put('fairy', own.length ? Math.max(...own.map(f => f[0])) + 1 : 0); put('pow', powTop(s));
  put('rush', s.rush.best); return r;
}
const look = (s) => { enlistAll(s); const r = facts(s); for (const k in r) record(k, r[k]); };   // 업적에 옮긴다
/* ----- 칭호: 캐릭터마다 자기가 이룬 것만 얻는다. 모든 캐릭터가 함께 쌓는 목표(TITLE_ALL)만 업적의 값을 쓴다 ----- */
export const titleVal = (T, F = facts(G)) => TITLE_ALL.includes(T.feat) ? featVal(T.feat) : F[T.feat] ?? (G.tl.n[T.feat] || 0);
const titleSum = (l) => Object.values(l.flatMap(T => T.mods).reduce((o, [k, kind, v]) => { (o[k] ||= [k, kind, 0])[2] += v; return o; }, {}));
function earn() {   // 이룬 칭호를 얻는다. 낮은 등급부터. 머리 위가 비어 있으면 가장 높은 것을 달아 준다(직접 해제했으면 두고)
  const F = facts(G), l = TITLES.filter(T => !titleOwn(G, T.id) && titleVal(T, F) >= titleNeed(T)).sort((a, b) => a.g - b.g); for (const T of l) G.tl.own[T.id] = 1;
  if (l.length && !G.title && !G.tl.off) wearTitle(l.at(-1).id); return l;
}
// 업적이 생기기 전의 기록 중 확실한 만큼만 센다. 깬 단계마다 몬스터 8마리와 보스 하나, 깨 본 던전마다 한 번, 가진 장비, 레이드를 이긴 적이 있으면 한 번
function seed(all) {
  const floor = { kill: 0, boss: 0, dungeon: 0, legend: 0, raid: raid.week ? 1 : 0 };
  for (const s of all) {
    floor.kill += (s.best - 1) * 9; floor.boss += s.best - 1 + Math.floor(s.tower / 5); floor.dungeon += Object.keys(s.dg.best).length;
    floor.legend += [...Object.values(s.eq), ...s.inv].filter(it => it && it.g >= SET_GRADE).length;
  }
  for (const k in floor) if (floor[k]) total(k, floor[k]); feats.seed = true;
}

/* ----- 매 초 ----- */
export const bookName = (P) => `${CLASS_IDS.includes(P.part) && P.tab === 'gear' ? `${CLASSES[P.part].name} ${P.name} 장비` : P.name}`;
let rest = 0, arts = [], nextAt = 0, told = 0, dayTold = 0, news = [];   // rest: 쉬는 캐릭터 중 레이드에 나갈 수 있는 수, arts: 그 직업들, told: 이미 알린 업적 단계, dayTold: 이미 알린 임무, news: 차례를 기다리는 알림
const reached = () => FEAT.list.reduce((a, F) => a + featAt(F), 0), dones = () => DAILY.list.filter(dayDone).length;
function check() {
  look(G); record('might', might()); record('crew', rest + (G.lv >= RAID.lv ? 1 : 0)); record('jobs', new Set([...arts, ...(G.lv >= RAID.lv ? [G.cls] : [])]).size); record('rush', rush.best);
  const fits = Object.keys(FITS).filter(ownFit); fits.forEach(id => enlist('c:' + id)); record('fits', fits.length); record('gearBook', bookCount('gear')); record('itemBook', bookCount('item'));
  record('lab', Object.values(lab).reduce((a, b) => a + b, 0)); record('codex', ENTRIES.reduce((a, e) => a + lvOf(e), 0));
  const l = earn(); if (l.length) { relab(); save(G); emit('hud'); news.push(`${l.length > 1 ? `칭호 ${l.length}개를 얻었습니다: ${l.at(-1).name} 외` : `칭호를 얻었습니다: ${l[0].name}`}\n${word(modText(titleSum(l)))}`); }
}
export function resetQuest() {   // 캐릭터를 시작하거나 바꿀 때
  const all = slots().map((s, i) => i === slotNow() ? G : s), others = all.filter((s, i) => s && i !== slotNow());
  rest = others.filter(s => s.lv >= RAID.lv).length; arts = others.filter(s => s.lv >= RAID.lv).map(s => s.cls); news = []; nextAt = 6;   // 시작할 때의 다른 알림이 먼저 뜬다
  if (!feats.seed) { seed(all.filter(Boolean)); others.forEach(look); check(); if (reached()) news.push(`그동안의 기록으로 업적 ${reached()}개를 이뤘습니다\n메뉴의 임무 탭에서 보상을 받으세요`); }
  others.forEach(look); if (raid.last) record(raidKey(raid.last.lv), 1); if (all.some(s => s?.wing.own.length)) record('deep', 1); check();   // 세기 전에 이긴 것은 남은 기록으로 한 번만 친다
  if (takeUps().length) relab(); if (!book.seed) { bookSeeded(); const n = bookCount(); if (n) news.push(`그동안 모은 ${n}가지를 도감에 등록했습니다\n메뉴의 성장 탭에서 장비 도감과 수집 도감을 볼 수 있습니다`); } if (G.tl.note) { delete G.tl.note; news.push('칭호를 캐릭터마다 따로 얻게 바뀌었습니다\n그동안 얻은 칭호는 이 캐릭터에 그대로 남아 있습니다'); } told = reached(); const n = roll(); if (n) news.push(lateText(n)); dayTold = dones();
}
const lateText = (n) => `지난 임무의 받지 않은 보상 ${n}개를 넣었습니다\n오늘의 임무가 새로 시작됩니다`;
export function questTick(dt, say) {   // say(글): 지금 알릴 수 있으면 알리고 true
  if ((nextAt -= dt) > 0 || G.party) return; nextAt = 1;
  const n = roll(); if (n) news.push(lateText(n)); check();
  const up = takeUps(); if (up.length) { relab(); for (const { P, full } of up.slice(-2)) news.push(`도감 ${full ? '완성' : '절반'}! ${bookName(P)}\n${word(modText(pageMods(P)))}`); }
  const f = reached(), d = dones(); if (n || d < dayTold) dayTold = 0;
  if (f > told) news.push(`업적 달성! ${FEAT.list.filter(F => featReady(F) > 0).length > 1 ? '' : FEAT.list.find(F => featReady(F) > 0)?.name || ''}`.trim());
  if (d > dayTold) news.push(allDone() ? '오늘의 임무를 모두 끝냈습니다' : `일일 임무 완료 ${d}/${DAILY.list.filter(dayOpen).length}`);
  if (f !== told || d !== dayTold || n) emit('hud'); told = f; dayTold = d;
  if (news.length && say(news[0])) news.shift();
}
export function questEvent(e) {   // 화면이나 뒤에서 끝난 던전, 탑, 레이드
  if (e.type === 'dungeonClear') tally('dungeon');
  if (e.type === 'riftClear') tally('rift');
  if (e.type === 'towerClear' || e.type === 'towerEnd') tally('tower');
  if (e.type === 'raidWin') { tally('raid'); tally(raidKey(raid.last.lv)); }   // 함께 간 다른 캐릭터의 것은 raid.js와 deep.js가 센다
  if (e.type === 'deepWin') deepKeys(e.D, e.n, e.all).forEach(k => tally(k));
  if (e.type === 'dead' && !e.run) tally('fall');
  if (e.type === 'templeClear') { tally('temple'); if (e.g.id === 'S') tally('templeS'); }
}
