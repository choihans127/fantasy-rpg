// 게임 규칙: 캐릭터, 몬스터, 전투, 스킬, 스테이지 진행
import { dropGold } from './coin.js';
import { jolt, spot, fell } from './feel.js';
import { FRONT, grand, buffKind, INFUSE, INFUSES, infuseAt, infuseStep, newInfuse, newEntry, AILS, ailOf, PAIN, AID_COL, NEAR, CLASSES, atkWord, MONSTERS, SHOT_CD, AILMENT, CHARGE, monsOf, lapOf, lapName, lapPow, monStat, swell, brief, expNeed, expUp, recOf, LV_GAP, gapOf, stingOf, derive, traitOf, byDefOf, backDefOf, backWord, isBuff, poseOf, slotsFor, costAt, manaOf, regionOf, KILLS_PER_STAGE, HUNT, POINTS_PER_LV, SHOP, TIER_LV, FORK, LINK_T, CHAIN, CHAIN_T, SLOTS, jobOf, SP_PER_LV, SP_JOB, RESET_LV, SKILL_MAX, PLACES, ENH, DUST, allSkills, fxAt, passiveMods, GEAR, GRADES, MYTHIC, STAT_CAP, OVERCRIT, overCrit, critMean, BOSS_STAT, SPECIAL, EFFECTS, isBossStage, bossOf, TOWER, ELEMENTS, ELEM, elOf, newGems, MIGHT, FAIRY, fairyMul, fairyRate, blessOf, newFairy, PARTY_SHARE, BUFF_KEYS, SET_GRADE, newDay, newRift, CODEX, RUNE, runeOf, newRune, runeKey, PAINT, SPIRITS, paintOf, POW, POWERS, powAt, newPow, newTemple, AWAY, newHaul } from './data.js';
import { stageLoot, rollLoot, shopItem, shopList, toJob, newEq, newEnh, placeFor, placesOf, dustOf, itemMods, wingItemMods, fxOf, setMods } from './items.js';
import { lab, labMods, labCost, labLv, saveGuild } from './guild.js';
import { featMods, titleCount, titleMods, titleOwn, total } from './feats.js';
import { wornSkills, wornMods, rollRune, giveRune, swapRune, runeSlots, runeLv, runeChance, fragChance } from './rune.js';
import { codexMods, countKill, count } from './codex.js';
import { bookMods, enlistGear } from './book.js';
import { fxTime, fallOf, stands3d, castOf, stays, drawn } from './fx.js';
import { FIELDS } from './save.js';
import { makeWorld, blocked, clearLine, nextStep } from './world.js';

export const G = {
  cls: null, lv: 1, exp: 0, gold: 0, stage: 1, best: 1, push: true, auto: true, attr: { str: 0, con: 0, dex: 0, int: 0, wis: 0 }, pts: 0, eq: newEq(), enh: newEnh(), inv: [], hunt: false, bag: { hp: 3, mp: 1, atkS: 0, defS: 0, stone: 0, dust: 0 }, potT: 0,
  job: -1, tier: 0, sk: {}, sp: 0, bar: [], combo: null,   // 전직 갈래(-1 전직 전), 전직 차수(0~TIER_LV의 끝), 스킬별 레벨, 남은 스킬포인트, 화면에 올린 스킬 칸, 이어지는 중인 연계들(없으면 null)
  kills: 0, world: null, hero: null, mons: [], shots: [], zones: [], fx: [], cd: {}, timers: [], traps: [], pets: [], gcd: 0, time: 0, boss: null, shake: 0,
  rst: { used: 0, seen: 0, old: 0, attr: 0 },   // 스킬 초기화권, 능력치 초기화(0 아직, 1 알림, 2 씀)
  party: null, lead: null,   // 레이드에서 함께 싸우는 캐릭터들과 그중 지금 조작하는 캐릭터. 평소에는 null
  tw: { auto: true, stuck: null },   // 탑 자동 진행: 켰는지, 막혔을 때의 { f 층, lv 레벨, p 전투력, t 시각 }
  run: null, tower: 0,   // run: 사냥터 밖의 전투(탑, 던전). enterRun이 채우고 저장하지 않는다 / tower: 탑에서 깬 최고 층
  fairy: newFairy(),   // 페어리(js/fairy.js)
  gem: newGems(), elem: { fire: 0, water: 0, wind: 0, earth: 0, light: 0, dark: 0 }, dg: { day: '', n: {}, best: {}, auto: true },   // 속성석(속성마다 [1등급 개수, …, 5등급 개수]), 속성 힘의 단계, 던전 기록(js/dungeon.js): 날짜, 오늘 깬 횟수, 던전마다 깬 최고 단계, 자동 진행
  ent: newEntry(),   // 레이드와 원정 던전에 쓴 횟수(js/raid.js, js/deep.js)
  inf: newInfuse(),   // 무기에 입힌 속성(js/dungeon.js)
  rift: newRift(),   // 시공의 틈(js/rift.js)
  rune: newRune(),   // 각인석(js/rune.js)
  day: newDay(), title: '',   // 일일 임무(js/quest.js), 단 칭호(data.js의 TITLES)
  haul: newHaul(), pow: newPow(), tp: newTemple(),   // 권능석(js/pow.js), 봉인된 신전의 기록(js/temple.js)
  fit: '',   // 입은 의상(js/fit.js). ''이면 전직 차수의 옷
  joy: { on: false, x: 0, y: 0 }, events: [],   // events: 화면(UI)에 알릴 일
};
const rnd = (a, b) => a + Math.random() * (b - a);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const say = (text, job = G.job) => atkWord(G.cls, backWord(G.cls, job, text));   // 공격력이 들어갈 수 있는 글은 이것을 거쳐 화면에 낸다
export const emit = (type, data) => G.events.push({ type, ...data });
// 일일 임무와 업적이 세는 수. 레이드 중에는 G에 다른 캐릭터가 들어 있을 수 있어 세지 않는다
export const tally = (k, n = 1) => { if (G.party) return; total(k, n); titleCount(G, k, n); G.day.n[k] = (G.day.n[k] || 0) + n; };

/* ----- 파티(레이드) -----
   모든 규칙은 G에 든 캐릭터 한 명을 기준으로 돈다. 여럿이 싸울 때는 as()로 그 캐릭터의 상태를 G에 잠깐 갈아 끼우고 같은 규칙을 돌린다.
   나중에 터지는 것(예약, 투사체, 덫, 지속 피해)은 만든 캐릭터(who)를 적어 두었다가 그 캐릭터로 돌린다 */
const MINE = [...FIELDS, 'hero', 'cd', 'combo', 'gcd', 'potT', 'pets'];   // 캐릭터마다 따로 가지는 것
let cur = null;   // 지금 G에 들어 있는 파티원
function swap(p) { for (const k of MINE) cur[k] = G[k]; cur.map = skillMap; for (const k of MINE) G[k] = p[k]; skillMap = p.map; cur = p; }
function as(p, fn) { if (!p || !G.party || p === cur) return fn(); const was = cur; swap(p); try { return fn(); } finally { if (G.party) swap(was); } }
export const each = (fn) => { if (!G.party) return fn(); for (const p of G.party) if (!p.hero.dead) as(p, fn); };
const heroes = () => G.party ? G.party.map(p => p.hero).filter(h => !h.dead) : G.hero.dead ? [] : [G.hero];
export const team = () => G.party ? G.party.map(p => p === cur ? G : p) : [G];   // 그리기용. 파티원 모두를 G와 같은 모양으로
// 공격 동작(보이는 것만. 피해와 공격 간격에는 쓰지 않는다). 때릴 때마다 세 동작을 차례로 잇는다. move: 몇 번째 동작인지, swing: 남은 시간, long: 동작의 길이, gap: 공격 간격
// 스킬은 pose(js/data.js의 poseOf)로 뜻에 맞는 동작을 고른다. wait: 무기를 당긴 채 기다리는 시간(위에서 떨어지는 스킬은 땅에 닿을 때 내려찍는다). 스킬의 동작이 끝나기 전에는 기본 공격이 끊지 않는다
export const act = (o, gap, t = 0.34, pose = '', wait = 0) => {
  if (!pose && o.pose && o.swing > 0.04) return;
  if (!pose || pose === 'flurry') o.move = ((o.move ?? -1) + 1) % 3; o.pose = pose; o.wait = wait; o.gap = gap; o.swing = o.long = pose ? wait + t : Math.min(t, gap * 0.7);
};
// 스킬마다의 동작 길이: 여러 번 때리는 것은 때리는 동안 잇는다
function pose(s, f) {
  const n = f.n || 1, d = fallOf(s.name), w = !s.pose && d > 0.3 ? 'down' : poseOf(s); act(G.hero, stat('aspd') + 0.2, ...(w === 'flurry' ? [Math.min(1.1, n * 0.09 + 0.3), w] : w === 'whirl' ? [Math.min(1.6, n * (f.gap || 0.3) + 0.1), w] : w === 'raise' || w === 'shout' ? [0.5, w, 0.1] : [w === 'spin' ? 0.42 : 0.38, w, w === 'down' || w === 'stomp' ? d : 0]));
}
const freshHero = () => ({ x: 0, y: 0, flip: false, back: false, hp: 1, mp: 1, acd: 0, swing: 0, moving: false, dead: 0, mods: [], buffs: [], pathT: 0, step: null, shield: 0, shieldT: 0, soak: 0, soakT: 0, sip: 0, gift: 0, giftT: 0, giftAt: 0, aim: null, stealth: 0, prey: null, hits: 0, hitsT: 0, sure: 0, twin: 0, strike: 0, rock: 0, rockT: 0, reviveT: 0, tie: null, ward: 0, wardT: 0, powT: {}, infAt: 0, dmg: 0, help: 0 });   // ward, wardT: 권능석 가호가 막아 줄 피해와 남은 시간, powT: 권능석마다 다시 터질 수 있는 시각, reviveT: 불씨 각인이 다시 살아날 때까지 남은 시간, rock: 페어리의 바위 갑옷이 줄이는 피해, rockT: 남은 시간, hits: 쌓인 연타(격투가), hitsT: 사라지기까지 남은 시간, dmg: 레이드에서 준 피해의 합, help: 내 강화와 약점 덕분에 동료가 더 준 피해의 합
// list: 칸마다의 저장 내용(칸 번호 순서). home: 지금 플레이하는 캐릭터의 순서. 이 캐릭터만 G에서 그대로 가져온다
function gather(list, home) {
  G.party = list.map((s, i) => ({ ...s, i, home: i === home })); cur = G.lead = G.party[home];
  for (const k of MINE) cur[k] = G[k]; cur.bagWas = { ...G.bag }; cur.scrWas = { ...G.scr };
  for (const p of G.party) {
    Object.assign(p, { hero: freshHero(), cd: {}, combo: null, gcd: 0, potT: 0, pets: [], auto: true, bag: { ...p.bag }, scr: { ...p.scr }, map: skillMap }); p.hero.who = p; if (p === cur) for (const k of MINE) G[k] = p[k];
  }
  for (const p of G.party) as(p, () => { suit(); G.hero.hp = stat('hp'); G.hero.mp = stat('mp'); });
}
// 원래 캐릭터로 돌아온다. 레이드에서 쓴 물약과 주문서, 그동안 흐른 주문서 시간은 줄지 않는다
function disband() {
  if (!G.party) return; if (G.run) G.run.meter = meter(); const home = G.party.find(p => p.home); if (home !== cur) swap(home);
  G.party = G.lead = cur = null; G.bag = home.bagWas; G.scr = home.scrWas; G.pets = []; G.hero = freshHero(); suit(); refill(1);
}
// 조작할 캐릭터를 바꾼다. 놓아둔 캐릭터는 스스로 싸운다
export function takeLead(i) {
  const p = G.party?.[i]; if (!p || p.hero.dead || p === G.lead) return false;
  swap(p); G.lead = p; G.joy.on = false; emit('hud'); return true;
}
// 레이드에서 저마다 준 피해. 소환수, 페어리, 지속 피해는 부린 캐릭터의 몫이다. t는 첫 타격부터 흐른 시간(초)
export function meter() {
  const R = G.run, t = R?.first ? Math.max(1, R.first - R.left) : 1, l = team().map((p, i) => ({ i, cls: p.cls, job: p.job, tier: p.tier, lv: p.lv, dmg: Math.round(p.hero.dmg), help: Math.round(p.hero.help) })), sum = l.reduce((a, p) => a + p.dmg, 0) || 1;
  return { t: Math.round(t), rows: l.map(p => ({ ...p, dps: Math.round(p.dmg / t), aid: Math.round(p.help / t), part: p.dmg / sum })) };
}
const manual = () => !G.party || cur === G.lead;
// 소리(js/sound.js)에 넘기는 것. 화면에서 조작하는 캐릭터의 것만 담고, 읽은 쪽이 비운다. hit: 때렸으면 1, 치명타 2, 강화치명타 3. swing: 기본 공격 1 쏘는 순간, 2 맞는 순간. looks: 스킬 이름과 언제인지(0 맞는 순간, 1 되풀이해 맞을 때, 2 떨어지거나 날아가기 시작할 때)
export const heard = { hit: 0, swing: 0, looks: [], cries: [] };   // cries: 운 몬스터와 까닭(hit 공격, die 쓰러짐, come 보스의 등장, art 보스의 기술)
const yell = (m, why) => { if (!inBack && heard.cries.length < 8) heard.cries.push([m, why]); };
const hear = (look, when = 0) => { if (look && !inBack && manual() && heard.looks.length < 24) heard.looks.push([look, when]); };
export const shoot = (o) => { hear(o.look, 2); return G.shots.push({ who: cur, ...o }); };

/* ----- 능력치: 기본값 + 수정치 목록(출처별로 넣고 뺀다) ----- */
export function stat(name) {
  const h = G.hero, base = derive(G.cls, G.lv, G.attr, G.job, G.tier)[name] || 0;   // 연계를 이을 때의 힘(CHAIN)은 바탕이 0이라 derive에 없다
  let flat = 0, pct = 0, song = 0;
  for (const m of h.mods) if (m.stat === name) { if (m.song) { if (Math.abs(m.value) > Math.abs(song)) song = m.value; } else if (m.kind === 'flat') flat += m.value; else pct += m.value; }
  if (BUFF_KEYS[name] === 'flat') flat += song; else pct += song;   // 연주는 같은 능력치를 올리는 것이 여럿이어도 가장 센 하나만 듣는다
  if (name === 'aspd') pct = Math.max(STAT_CAP.aspd, pct);
  const v = (base + flat) * (1 + pct); return name === 'cdr' ? Math.min(STAT_CAP.cdr, v) : v;
}
function dropMods(src) { G.hero.mods = G.hero.mods.filter(m => m.src !== src); }
// 능력치나 장비 하나를 바꾸면 수치가 어떻게 되는지 미리 계산한다. 잠깐 걸린 강화 효과는 뺀다
export function preview({ attr = G.attr, gear, wing, place = gear && placeFor(G.eq, gear) } = {}) {   // wing: 이 날개를 달면
  const h = G.hero, was = [G.attr, h.mods];
  G.attr = attr; h.mods = h.mods.filter(m => m.src !== 'buff' && m.src !== 'scr' && !(gear && m.src === 'eq'));
  if (gear) { const eq = { ...G.eq, [place]: gear }; for (const p of PLACES) h.mods.push(...itemMods(eq[p.id], 'eq', G.enh[p.id])); h.mods.push(...setMods(eq, 'eq')); }
  if (wing !== undefined) h.mods = h.mods.filter(m => m.src !== 'wing').concat(wingList(wing));
  const r = {}; for (const k in derive(G.cls, G.lv, G.attr, G.job, G.tier)) r[k] = stat(k); for (const k in CHAIN) r[k] = stat(k);
  [G.attr, h.mods] = was; return r;
}
// 전투력: 능력치, 장비와 칸 강화, 세트, 스킬, 연구, 속성 힘, 페어리를 모두 합친다. o는 preview와 같다. 잠깐 걸린 강화 효과와 지금 있는 지역은 빼서 어디서나 값이 같다
// 속성과 페어리의 약점 보너스는 여섯 속성에 고르게 나눠 센다. 페어리의 속성마다 다른 도움(회복, 기절 등)은 넣지 않고, 기술은 어느 속성이든 같은 값(fairyRate)으로 센다. 축복은 능력치에 이미 들어 있다
export function might(o = {}) {
  const s = preview(o), F = G.fairy.own[G.fairy.on], n = Object.keys(ELEMENTS).length, more = (w) => Object.entries(w).reduce((a, [k, v]) => a + s[k] * v, 1), chain = Object.keys(CHAIN).reduce((a, k) => a + s[k] / CHAIN[k].at, 0) * MIGHT.chain;
  const proc = fxOf((o.gear && (o.place || placeFor(G.eq, o.gear)) === 'weapon' ? o.gear : G.eq.weapon)).reduce((a, [id, v]) => a + (EFFECTS[id].proc ? v * EFFECTS[id].score : 0), 0);
  const weak = (Object.values(G.elem).reduce((a, b) => a + b, 0) * ELEM.up + (F ? FAIRY.weak[F[0]] : 0)) / n, ranks = [...Object.entries(G.sk), ...wornSkills(G).map(s => [s.id, s.rank])], active = ranks.reduce((a, [id, lv]) => a + (id[1] === 'a' ? lv : skillMap[id]?.rune ? lv + MIGHT.rune : 0), 0);
  const pow = (guard) => G.eq.weapon || o.gear ? G.pow.on.reduce((a, p) => a + (p && !!POWERS[p[0]].guard === guard ? POW.worth[p[1]] : 0), 1) : 1;   // 권능석
  const I = G.inf.on && INFUSES[G.inf.on], [w0, w1] = INFUSE.worth, inf = (guard) => I && !!I.guard === guard ? 1 + w0 + (w1 - w0) * (G.inf.lv[G.inf.on] - 1) / (INFUSE.max - 1) : 1;   // 무기 속성
  const T = trait()?.worth || {}, D = byDefOf(G.cls, G.job);
  const out = (T.out || 1) * pow(false) * inf(false) * (D ? s.atk * (1 - MIGHT.byDef) + s.def * D * MIGHT.byDef : s.atk) * critMean(s.crit, s.cdmg) * ((1 + s.sdmg + proc) / s.aspd + (F ? fairyMul(...F) * fairyRate(F[0]) : 0) + (paintOf(G.cls, G.job)?.mul || 0) * (1 + s.paint) * MIGHT.paint) * (1 + weak) * (more(MIGHT.out) + chain) * (1 + s[s.range > NEAR ? 'far' : 'near'] * 0.8) * (s.mp * s.mpr) ** MIGHT.mana;
  const wall = ranks.reduce((a, [id, lv]) => { const f = skillMap[id]?.fx?.type === 'shield' ? fxAt(skillMap[id], lv) : null; return a + (f?.soak ? s.mp * f.soak * MIGHT.soak / MIGHT.shield : f ? (f.by ? s[f.by] : s.hp * s.heal) * f.pct : 0); }, 0) * MIGHT.shield;   // 배운 보호막이 막아 주는 만큼
  const live = (T.live || 1) * pow(true) * inf(true) * (s.hp + wall) * (1 + s.def / ((30 + G.lv * 2) * swell(G.lv))) / (1 - (trait()?.block || 0) * (trait()?.cut || 0)) / (1 - Math.min(0.9, s.dodge)) * more(MIGHT.live);
  return Math.round(Math.sqrt(out * live) * (1 + MIGHT.skill * active) * MIGHT.k);
}
// 캐릭터를 G에 넣었을 때 늘 붙는 능력치를 모두 계산한다. 새 출처를 더하면 여기에 넣는다. 그래야 레이드의 동료와 캐릭터 목록의 전투력에도 들어간다
function suit() { applyGear(); applySkills(); applyLab(); applyPal(); applyWing(); applyScr(); }
// 저장된 다른 캐릭터의 전투력. 잠깐 G에 넣고 같은 식으로 계산한다. 연구소처럼 함께 쓰는 것이 바뀌어도 어긋나지 않게 저장해 두지 않는다
export const mightOf = (s) => s === G ? might() : withChar(s, () => might());
function withChar(s, fn) {
  const was = { hero: G.hero }, map = skillMap; for (const k of FIELDS) { was[k] = G[k]; G[k] = s[k]; } G.hero = freshHero();
  try { suit(); return fn(); } finally { Object.assign(G, was); skillMap = map; }
}
// 지금 낀 것과 바꾸면 전투력이 오르는지. 가방의 ▲ 표시, 저절로 착용하기, 상점이 모두 이것을 쓴다
// 끼었을 때 전투력이 가장 높아지는 칸. 반지와 귀걸이는 두 칸을 모두 대 본다. at: 살펴볼 칸
export const bestPlace = (it, at = placesOf(it.slot)) => at.length < 2 ? at[0] : at.map(p => [p, might({ gear: it, place: p })]).reduce((a, b) => b[1] > a[1] ? b : a)[0];
// 끼면 전투력이 오르는가. place를 정하지 않으면 어느 칸에든 끼어서 오르면 된다
export const better = (it, place, now = might()) => (place ? [place] : placesOf(it.slot)).some(p => might({ gear: it, place: p }) > now);
// 포인트 찍기. 최대 체력·마나가 늘면 늘어난 만큼만 현재 값에 더한다.
export function allocate(k, n = 1) {
  n = Math.min(n, G.pts); if (n <= 0) return false;
  const hp = stat('hp'), mp = stat('mp'); G.attr[k] += n; G.pts -= n;
  G.hero.hp += stat('hp') - hp; G.hero.mp += stat('mp') - mp; emit('hud'); return true;
}
// 포인트 n개를 직업 추천 비율대로 나눈 결과. 찍지는 않는다
export function recommend(n) {
  const rec = recOf(G.cls, G.job, G.tier), order = Object.keys(rec).flatMap(k => Array(rec[k]).fill(k)), r = {};
  for (let i = 0; i < n; i++) { const k = order[i % order.length]; r[k] = (r[k] || 0) + 1; }
  return r;
}
/* 능력치 초기화: 2차에서 갈래를 고르면 캐릭터마다 한 번. 찍은 포인트를 모두 돌려받는다 */
export const spentPts = () => Object.values(G.attr).reduce((a, b) => a + b, 0);
export const canResetAttr = () => G.tier >= FORK && G.rst.attr < 2;
export function newAttrReset() { if (G.party || !canResetAttr() || G.rst.attr) return false; G.rst.attr = 1; return true; }   // 아직 알리지 않았으면 한 번만 true
export function resetAttr() {
  if (G.party || !canResetAttr() || spentPts() < 1) return false;
  G.rst.attr = 2; G.pts += spentPts(); for (const k in G.attr) G.attr[k] = 0;
  const h = G.hero; h.hp = Math.min(h.hp, stat('hp')); h.mp = Math.min(h.mp, stat('mp')); emit('hud'); return true;
}
/* ----- 스킬트리와 전직 ----- */
let skillMap = {};   // 지금 직업으로 볼 수 있는 스킬 (id → 스킬)
export const skillOf = (id) => skillMap[id];
export const rankOf = (id) => skillMap[id]?.rank || G.sk[id] || 0;   // 스킬 레벨. 각인 스킬은 각인석의 레벨
export const mpOf = (s) => costAt(s, G.cls, G.lv, G.job, G.tier);   // 지금 이 스킬에 드는 마나
const shieldOf = (f) => f.by ? stat(f.by) * f.pct : stat('hp') * f.pct * stat('heal');
export const jobInfo = () => jobOf(G.cls, G.job, G.tier);
export const canJob = () => G.lv >= TIER_LV[G.tier + 1];   // 다음 전직을 할 수 있는지. 더 없으면 false
function applySkills() {
  skillMap = Object.fromEntries([...allSkills(G.cls, G.job, G.tier), ...wornSkills(G)].map(s => [s.id, s]));
  dropMods('skill'); for (const m of [...passiveMods(G.cls, G.job, G.sk, G.tier), ...wornMods(G)]) G.hero.mods.push({ src: 'skill', ...m });
}
// 지금 못 배우는 이유. 배울 수 있으면 빈 문자열
export function learnBlock(s) {
  if ((G.sk[s.id] || 0) >= SKILL_MAX) return '최고 레벨';
  if (!G.sk[s.id] && G.lv < s.lv) return `레벨 ${s.lv}부터`;
  if (s.prev && (G.sk[s.prev] || 0) < s.need) return `${skillMap[s.prev].name} ${s.need}레벨 필요`;
  return G.sp > 0 ? '' : '스킬포인트 부족';
}
function keepPools(fn) { const hp = stat('hp'), mp = stat('mp'), h = G.hero; fn(); h.hp += Math.max(0, stat('hp') - hp); h.mp += Math.max(0, stat('mp') - mp); }
export function learn(id) {
  const s = skillMap[id]; if (!s || learnBlock(s)) return false;
  keepPools(() => { G.sp--; G.sk[id] = (G.sk[id] || 0) + 1; applySkills(); });
  if (s.kind === 'a' && G.sk[id] === 1 && !trails(s)) equip(id);   // 처음 배운 액티브는 빈칸이 있으면 바로 올린다. 저절로 이어지는 연계 스킬은 칸이 필요 없다
  emit('hud'); return true;
}
/* 스킬 초기화권: 받은 수는 레벨로 정해지고, G.rst에는 쓴 수(used), 받았다고 알린 수(seen), 예전에 100·150레벨에서 받은 수(old)를 둔다 */
const resetsGot = () => G.rst.old + RESET_LV.filter(v => G.lv >= v).length;
export const resetsLeft = () => resetsGot() - G.rst.used;
export function newResets() { if (G.party) return 0; const n = resetsGot() - G.rst.seen; if (n > 0) G.rst.seen += n; return Math.max(0, n); }   // 아직 알리지 않은 초기화권 수
const FREE = '0a0';   // 처음부터 배우고 있는 스킬. 포인트를 쓰지 않은 1레벨은 초기화해도 남는다
export const spentSp = () => Object.values(G.sk).reduce((a, b) => a + b, 0) - 1;   // 스킬에 찍은 포인트
export function resetSkills() {
  if (G.party || resetsLeft() < 1 || spentSp() < 1) return false;
  G.rst.used++; G.sp += spentSp(); G.sk = { [FREE]: 1 };
  G.bar = G.bar.map(id => id === FREE || skillMap[id]?.rune ? id : null); if (!G.bar.includes(FREE)) { const i = G.bar.indexOf(null); if (i < SLOTS && i >= 0) G.bar[i] = FREE; } G.mute = [];
  G.combo = null; G.pets = []; applySkills();
  const h = G.hero; h.hp = Math.min(h.hp, stat('hp')); h.mp = Math.min(h.mp, stat('mp'));
  emit('hud'); return true;
}
// 스킬 칸에 올리고 내린다. 칸이 가득 차 있으면 false
export function equip(id) {
  const at = G.bar.indexOf(id), [a, z] = slotsFor(skillMap[id]), free = G.bar.findIndex((v, i) => !v && i >= a && i < z);
  if (at >= 0) G.bar[at] = null; else if (free >= 0 && rankOf(id)) G.bar[free] = id; else return false;
  emit('hud'); return true;
}
// 고른 칸(i)에 올린다. 그 칸에 있던 스킬은 내려가고, 이미 다른 칸에 있던 스킬이면 두 칸을 맞바꾼다
export const toggleBuff = (id) => { G.mute = G.mute.includes(id) ? G.mute.filter(x => x !== id) : [...G.mute, id]; emit('hud'); return !G.mute.includes(id); };   // 이 버프를 저절로 쓸지. 켜졌으면 true
export function putSkill(id, i) {
  if (!rankOf(id) || skillMap[id]?.kind !== 'a' || !(i in G.bar)) return false; const [a, z] = slotsFor(skillMap[id]); if (i < a || i >= z) return false;
  const at = G.bar.indexOf(id); if (at >= 0) G.bar[at] = G.bar[i];
  G.bar[i] = id; emit('hud'); return true;
}
export function chooseJob(j) {   // j: 2차에서 고른 갈래. 다른 차수에서는 쓰지 않는다
  const fork = G.tier + 1 === FORK; if (!canJob() || (fork && !CLASSES[G.cls].jobs[j])) return false;
  keepPools(() => { if (fork) G.job = j; G.tier++; G.sp += SP_JOB; applySkills(); for (const it of [G.eq.weapon, G.eq.off, ...G.inv]) toJob(it, G.cls, G.job); applyGear(); });
  const h = G.hero; h.hp = stat('hp'); h.mp = stat('mp'); h.swing = h.long = 0.25;
  show('job', h, { r: 3, col: jobInfo().fx }); emit('job', { name: jobInfo().name }); return true;
}
/* ----- 각인석 -----
   각인 스킬은 낀 동안만 skillMap에 있고, 나머지는 배운 스킬과 똑같이 칸에 올려 쓴다 */
function reruned() {   // 낀 돌이나 레벨이 바뀐 뒤: 없어진 각인 스킬을 칸에서 내리고, 그 자리는 배우고도 못 올린 스킬로 채운다(높은 차수부터)
  keepPools(applySkills); const h = G.hero; h.hp = Math.min(h.hp, stat('hp')); h.mp = Math.min(h.mp, stat('mp'));
  G.bar.forEach((id, i) => {
    if (!id || skillMap[id]) return; G.bar[i] = null;
    const s = Object.values(skillMap).reverse().find(s => s.kind === 'a' && rankOf(s.id) && !G.bar.includes(s.id) && !trails(s) && slotsFor(s)[0] <= i && i < slotsFor(s)[1]); if (s) G.bar[i] = s.id;
  });
  emit('hud');
}
export const runeAct = (fn) => { const r = fn(); if (r) reruned(); return r; };   // 레벨이 바뀌는 일(js/rune.js의 raiseRune 등)은 이것으로 감싼다
// 각인석을 i번 칸에 끼운다. id가 null이면 뺀다. 이미 다른 칸에 있으면 두 칸을 바꾼다. 각인 스킬은 빈 스킬 칸이 있으면 바로 올라간다
export function wearRune(id, i) {
  if (G.party || !(i < runeSlots(G)) || (id && !runeLv(G, id))) return false; const on = G.rune.on, at = id ? on.indexOf(id) : -1; if (at === i) return false;
  if (at >= 0) on[at] = on[i]; on[i] = id;
  if (id && runeOf(id, G.job).skill && at < 0) { applySkills(); G.mute = G.mute.filter(x => x !== runeKey(id)); const gone = G.bar.findIndex((v, k) => v && !skillMap[v] && slotsFor(skillMap[runeKey(id)])[0] <= k && k < slotsFor(skillMap[runeKey(id)])[1]); if (gone >= 0) G.bar[gone] = runeKey(id); else equip(runeKey(id)); }   // 빠지는 각인 스킬이 있으면 그 자리를 물려받는다
  reruned(); return true;
}
// 예전 돌에서 바뀐 돌 a를 b와 맞바꾼다(돌마다 한 번). 끼고 있었으면 스킬 칸도 b가 물려받는다
export function tradePlace(a, b) {
  if (G.party || !swapRune(G, a, b)) return false; applySkills(); const at = G.bar.indexOf(runeKey(a)), k = runeKey(b);
  if (G.rune.on.includes(b) && runeOf(b, G.job).skill && !G.bar.includes(k)) { const [x, z] = slotsFor(skillMap[k]); if (at >= x && at < z && !skillMap[runeKey(a)]) G.bar[at] = k; else equip(k); }
  reruned(); return true;
}
export function runeMight(on) { const was = G.rune.on; G.rune.on = on; applySkills(); try { return might(); } finally { G.rune.on = was; applySkills(); } }   // 이렇게 끼면 전투력이 얼마인지
// 무작위 각인석 n개를 화면의 캐릭터가 받는다. 뽑은 id들을 돌려준다. quiet: 알림은 부르는 쪽이 띄운다
export function gainRunes(n = 1, quiet = false) {
  const ids = []; front(() => { for (let i = 0; i < n; i++) ids.push(rollRune(G)); for (const id of ids) giveRune(G, id); if (!quiet) emit('rune', { ids }); emit('hud'); }); return ids;
}
/* ----- 길드 연구 ----- */
function applyLab() { dropMods('lab'); for (const m of [...labMods(), ...codexMods(), ...featMods(), ...bookMods(), ...titleMods(G)]) G.hero.mods.push({ src: 'lab', ...m }); }
// 페어리의 축복. 데리고 다니는 페어리나 그 레벨, 등급이 바뀌면 js/fairy.js가 repal을 부른다
function applyPal() { dropMods('pal'); const id = G.fairy.on, f = id && G.fairy.own[id]; if (f) for (const m of blessOf(id, ...f)) G.hero.mods.push({ src: 'pal', ...m }); }
export function repal() { keepPools(applyPal); const h = G.hero; h.hp = Math.min(h.hp, stat('hp')); h.mp = Math.min(h.mp, stat('mp')); emit('hud'); }
// 날개. 바꿔 달거나 등급을 올리면 js/wing.js가 rewing을 부른다
const wingList = (it) => wingItemMods(it).map(([stat, kind, value]) => ({ src: 'wing', stat, kind, value }));
function applyWing() { dropMods('wing'); G.hero.mods.push(...wingList(G.wing?.eq)); }
export function rewing() { keepPools(applyWing); emit('hud'); }
export function relab() { keepPools(applyLab); emit('hud'); }   // 업적 효과가 바뀌었을 때
export function wearTitle(id) { if (id && !titleOwn(G, id)) return; G.title = id; if (id) delete G.tl.off; else G.tl.off = 1; emit('hud'); }   // 머리 위에 보일 칭호를 고른다. ''면 뗀다. 능력은 달지 않아도 받는다
export function research(id) {
  const c = labCost(id); if (c === null || G.gold < c) return false;
  keepPools(() => { G.gold -= c; lab[id] = labLv(id) + 1; applyLab(); }); saveGuild(); emit('hud'); return true;
}
// 도감: 화면, 뒤에서 도는 던전과 탑, 레이드에서 잡은 것을 모두 센다. 단계가 오르면 싸우고 있는 모든 캐릭터가 바로 받는다
function book(m) {
  const up = countKill(m); if (!up) return;
  if (G.party) for (const p of G.party) as(p, () => { if (p.hero.dead) applyLab(); else keepPools(applyLab); });
  if (!G.party || inBack) front(() => { if (G.hero.dead) applyLab(); else keepPools(applyLab); G.fx.push({ t: 'txt', x: G.hero.x, y: G.hero.y, z: 46, s: `도감 ${up.e.name} ${up.lv}단계`, col: '#f0d890', a: 0, d: 1.6 }); emit('hud'); });
}
/* ----- 상점과 소지품 ----- */
function applyGear() {
  dropMods('eq'); for (const p of PLACES) G.hero.mods.push(...itemMods(G.eq[p.id], 'eq', G.enh[p.id])); G.hero.mods.push(...setMods(G.eq, 'eq'));
}
// 착용. 가방에 있던 장비면 빼고, 벗은 장비는 가방으로 간다. 늘어난 최대 체력만큼은 바로 채운다.
export function wear(it, place = bestPlace(it)) {
  const i = G.inv.indexOf(it), old = G.eq[place], hp = stat('hp'); off = null; if (i >= 0) G.inv.splice(i, 1);
  G.eq[place] = it; applyGear(); if (old) stash(old);
  const h = G.hero; h.hp = Math.min(stat('hp'), h.hp + Math.max(0, stat('hp') - hp)); h.mp = Math.min(stat('mp'), h.mp); emit('hud');
}
// 전체 해제와 다시 착용. off는 한꺼번에 벗은 장비로, 다른 장비를 하나라도 끼면 잊는다. 벗었다 껴도 체력과 마나의 비율은 그대로라 회복에 쓸 수 없다
let off = null;   // { l: [[칸, 장비]], hold: 참인 동안은 얻은 장비를 저절로 끼지 않는다 }
function dress(fn) { const h = G.hero, hp = h.hp / stat('hp'), mp = h.mp / stat('mp'); fn(); applyGear(); h.hp = stat('hp') * hp; h.mp = stat('mp') * mp; emit('hud'); }
export const wornCount = () => PLACES.filter(p => G.eq[p.id]).length;
export const offItems = () => off ? off.l.filter(([p, it]) => G.inv.includes(it) && !G.eq[p]) : [];
export function stripAll(hold = () => false) {   // 가방이 넘쳐도 분해하지 않고 모두 담는다
  if (G.party || !wornCount()) return 0; const l = PLACES.filter(p => G.eq[p.id]).map(p => [p.id, G.eq[p.id]]);
  dress(() => { for (const [p, it] of l) { G.eq[p] = null; G.inv.push(it); } }); off = { l, hold }; return l.length;
}
export function wearBack() {
  const l = offItems(); if (G.party || !l.length) return 0;
  dress(() => { for (const [p, it] of l) { G.inv.splice(G.inv.indexOf(it), 1); G.eq[p] = it; } }); off = null; return l.length;
}
// 장비 칸 강화. 칸에 쌓이므로 장비를 바꿔도 남고, 한도는 캐릭터 레벨을 따라 오른다
export const enhCost = (place) => ENH.cost(G.enh[place] + 1);
export const canEnhance = (place) => G.enh[place] < ENH.cap(G.lv) && G.bag.stone >= enhCost(place);
export function enhance(place) {
  if (!canEnhance(place)) return false;
  keepPools(() => { G.bag.stone -= enhCost(place); G.enh[place]++; applyGear(); }); emit('hud'); return true;
}
// 저절로 분해하거나 한꺼번에 분해해도 되는 장비. 잠근 것, 세트, Mythic은 안 된다
export const loose = (it) => !it.lock && !it.set && it.g < MYTHIC;
// 가방에 넣기. 가득 차면 분해해도 되는 것 중 끼어도 전투력이 오르지 않는 것을, 등급이 낮고 약한 것부터 분해한다. 그런 것이 없으면 분해하지 않고 칸을 넘겨 담는다.
function stash(it) {
  enlistGear(G.cls, it);
  G.inv.push(it); if (G.inv.length <= GEAR.bagMax) return null;
  const free = weakItems(MYTHIC); if (!free.length) return null;
  const low = Math.min(...free.map(x => x.g)), worst = free.filter(x => x.g === low).map(x => [x, might({ gear: x, place: bestPlace(x) })]).reduce((a, b) => b[1] < a[1] ? b : a)[0]; breakItem(worst); return worst;
}
// keep 더 좋은 장비 분해 잠금: 켜져 있으면 Legendary 이하 중 끼면 전투력이 오르는 것은 하나씩도 한꺼번에도 분해할 수 없다
// auto 자동 분해: 사냥 중에 얻은 이 등급까지의 장비를 가방에 넣지 않고 바로 분해한다(-1은 끔). 두 값은 js/gearui.js가 기기에 기억한다
export const scrap = { keep: true, auto: -1 };
export const kept = (it, now) => scrap.keep && it.g < MYTHIC && better(it, undefined, now);
export function addDust(n) { tally('salvage'); const B = G.bag, d = (B.dust || 0) + n; B.dust = d % DUST.per; B.stone = (B.stone || 0) + Math.floor(d / DUST.per); }   // 가루가 모이면 저절로 강화석이 된다
export function breakItem(it) { const i = G.inv.indexOf(it); if (i < 0 || it.lock || it.set || kept(it)) return; G.inv.splice(i, 1); addDust(dustOf(it)); emit('hud'); }   // 세트 장비는 세트 관리에서 레이드 조각으로 분해한다(js/raid.js의 melt)
export const weakItems = (g) => { const now = might(); return G.inv.filter(it => loose(it) && it.g <= g && !better(it, undefined, now)); };   // 끼어도 전투력이 오르지 않는, 등급 g 이하의 장비
// 한꺼번에 분해할 수 있는, 등급 g 이하의 장비. 잠금을 끄면 더 좋은 것도 들어가지만 "전체 해제"로 벗어 둔 것은 늘 뺀다
export const bulkItems = (g) => { const o = offItems().map(x => x[1]); return (scrap.keep ? weakItems(g) : G.inv.filter(it => loose(it) && it.g <= g)).filter(it => !o.includes(it)); };
// 여러 개를 한꺼번에 분해한다. 그사이 착용했거나 잠근 것, 더 좋아진 것은 건너뛴다
export function breakAll(l) {
  const now = might(), go = new Set(l.filter(it => loose(it) && G.inv.includes(it) && !kept(it, now)));
  for (const it of go) addDust(dustOf(it)); G.inv = G.inv.filter(it => !go.has(it)); emit('hud'); return go.size;
}
export function toggleLock(it) { it.lock = !it.lock; emit('hud'); }
export function unlock(list) { for (const it of list) it.lock = false; emit('hud'); }   // 여러 개의 잠금을 한 번에 푼다
// 보스 드롭. 자동 사냥 중이고 더 강하면 바로 착용한다.
function gain(it) {
  const fresh = enlistGear(G.cls, it);   // 입거나 가방에 넣거나 분해하기 전에 도감에 먼저 등록한다
  if (it.g >= SET_GRADE) tally('legend');
  const h = G.hero, open = placesOf(it.slot).filter(p => !G.eq[p]?.set), at = G.auto && open.length && !off?.hold() ? bestPlace(it, open) : null, was = might(), up = !!at && better(it, at, was), old = up ? G.eq[at] : null; let full = null, dust = 0;   // 세트는 저절로 벗지 않는다
  if (up) wear(it, at); else if (it.g <= scrap.auto && loose(it) && !better(it, undefined, was)) addDust(dust = dustOf(it)); else full = stash(it);   // 자동 분해는 더 좋은 장비를 건드리지 않는다
  G.fx.push({ t: 'beam', x: h.x, y: h.y, col: GRADES[it.g].col, g: it.g, a: 0, d: it.g > MYTHIC ? 4.5 : it.g === MYTHIC ? 3.5 : 1.4 });
  if (it.g >= MYTHIC) G.shake = 1;
  emit('drop', { item: it, worn: up && { old, place: at, d: might() - was }, dust, fresh, note: dust ? `자동 분해 · 강화석 가루 ${dust}개` : full ? `가방이 가득 차 ${full.name} 분해` : '가방에 넣음' });
}
export function refit() { keepPools(applyGear); emit('hud'); }   // 낀 장비의 수치가 바뀌었을 때
export function stow(it) { if (it.g >= SET_GRADE) tally('legend'); stash(it); emit('hud'); }   // 바로 끼지 않고 가방에 넣는다
// 쉬는 캐릭터(저장 내용 s)의 가방에 넣는다. 가득 찼을 때 분해하는 규칙은 화면의 캐릭터와 같다
export function stowFor(s, items) { withChar(s, () => { items.forEach(stash); s.inv = G.inv; }); }
// 이미 잡은 지역 보스를 되풀이해서 잡는다. 단계는 올라가지 않는다.
export function hunt(stage) { if (G.hero.dead || !isBossStage(stage) || stage >= G.best) return; G.run = null; G.hunt = true; G.push = true; G.stage = stage; loadStage(); }
export function endHunt() { if (G.hero.dead) return; G.run = null; G.hunt = false; G.push = true; G.stage = G.best; loadStage(); }
// 상점 장비는 사는 즉시 착용한다. 지금 것보다 약하면 살 수 없다.
export function buyGear(slot, i) {
  const it = shopList(G.cls, slot, G.job)[i], price = it[it.length - 1];
  const item = shopItem(G.cls, slot, i, G.job);
  if (G.lv < it[1] || G.gold < price || !better(item)) return false;
  G.gold -= price; wear(item); return true;
}
export function buyItem(k, n = 1) { const it = SHOP.use[k]; if (G.gold < it.price * n) return false; G.gold -= it.price * n; G.bag[k] += n; emit('hud'); return true; }
export function useItem(k, n = 1) {   // n: 주문서를 한 번에 몇 장 쓸지
  const h = G.hero, it = SHOP.use[k]; if (h.dead || G.bag[k] < n || n < 1) return false;
  if (k === 'hp' || k === 'mp') {
    if (G.run?.dry) return false;
    if (G.potT > 0 || h[k] >= stat(k) - 1) return false;
    const amt = stat(k) * 0.4; h[k] = Math.min(stat(k), h[k] + amt); G.potT = 3;
    show(k === 'hp' ? 'potHp' : 'potMp', h, { follow: true });
    G.fx.push({ t: 'txt', x: h.x, y: h.y, z: 26, s: '+' + brief(amt), col: k === 'hp' ? '#7ccf5a' : '#7ab0ff', a: 0, d: 0.8 });
  } else {
    G.scr[k] += it.dur * n; applyScr(); tally('scroll', n);
    show('scroll', h, { follow: true });
  }
  G.bag[k] -= n; emit('hud'); return true;
}
// 물약을 지금 못 마시는 이유
export function potWhy(k) {
  const n = k === 'hp' ? '체력' : '마나';
  return G.hero.dead ? '' : G.run?.dry ? '보스 연속전에서는 물약을 쓸 수 없습니다' : !G.bag[k] ? `${n} 물약이 없습니다. 상점에서 살 수 있어요` : G.potT > 0 ? `물약은 ${Math.ceil(G.potT)}초 뒤에 마실 수 있습니다` : `${n}가 가득 찼습니다`.replace('체력가', '체력이');
}
export function addBuff(name, t, vals, by) {   // 같은 이름은 겹치지 않고 새로 고친다. by: 걸어 준 동료, vals.song: 연주
  const h = G.hero, was = vals.song && by && h.mods.filter(m => m.song && m.tag === name); if (was && was.some(m => Math.abs(m.value) > Math.abs(buffVal(m.stat, vals[m.stat] || 0)))) return;   // 동료가 약하게 부른 같은 노래가 센 노래를 덮지 않는다
  h.mods = h.mods.filter(m => !(m.src === 'buff' && m.tag === name)); h.buffs = h.buffs.filter(b => b.name !== name); h.buffs.push({ name, t, max: t, kind: buffKind(vals) }); buffMods('buff', name, vals, by);
}
const buffVal = (k, v) => k === 'aspd' ? 1 / (1 + v) - 1 : v;
function buffMods(src, name, vals, by) {
  for (const k in BUFF_KEYS) if (vals[k]) G.hero.mods.push({ src, tag: name, stat: k, kind: BUFF_KEYS[k], value: buffVal(k, vals[k]), song: vals.song, by });
}
// 주문서: 남은 시간(G.scr)이 쌓이고 저장된다. 스킬 강화와 달리 쓰러지거나 게임을 껐다 켜도 남는다
function applyScr() { dropMods('scr'); for (const k in G.scr) if (G.scr[k] > 0) buffMods('scr', SHOP.use[k].name, SHOP.use[k].buff); }
export const after = (sec, fn) => { const who = cur; G.timers.push({ t: sec, fn: () => as(who, fn) }); };   // 게임 시간으로 세는 예약. 단계가 바뀌면 사라진다
// even: 경험치 행사의 배수가 곱해진 경험치인지. 행사 레벨을 넘는 순간 남은 경험치는 배수를 뺀 만큼만 다음 레벨로 넘어간다
function levelUps(even = true) { let n = 0; const was = canJob(), low = G.lv < TOWER.lv; while (G.exp >= expNeed(G.lv)) { const k = expUp(G.lv); G.exp -= expNeed(G.lv); G.lv++; if (even && k > expUp(G.lv)) G.exp = Math.round(G.exp / k); G.pts += POINTS_PER_LV; G.sp += SP_PER_LV; n++; } if (low && G.lv >= TOWER.lv) emit('trialOpen'); if (!was && canJob()) emit('jobReady', { tier: G.tier + 1 }); return n; }
// 방어력 K만큼이면 피해가 절반. 방어를 아무리 쌓아도 0이 되지 않는다.
const hitK = () => (30 + foeLv() * 2) * swell(foeAt()) / lift();   // 몬스터에게 맞을 때의 K. 방어력이 커지는 만큼 함께 커진다
const reduce = (dmg, def, K) => Math.max(1, Math.round(dmg * K / (K + def)));

/* ----- 시작 / 스테이지 ----- */
export function start(save) {   // 캐릭터를 바꿀 때도 다시 부른다. 앞 캐릭터의 전투 상태가 남지 않게 비운다
  Object.assign(G, { cd: {}, pets: [], fx: [], events: [], combo: null, gcd: 0, potT: 0, shake: 0, run: null, party: null, lead: null }, save); procAt = {}; cur = null; back = null; off = null; G.hero = freshHero();
  suit(); loadStage(true);
  G.hero.hp = stat('hp'); G.hero.mp = stat('mp');
}
// 전투 계산이 이어서 실패할 때(js/guard.js). 날아가던 것과 예약, 효과를 비우고, 사냥터면 지금 단계를 새로 시작한다. 레벨, 장비, 진행은 그대로다
export function unstick() { G.timers = []; G.shots = []; G.zones = []; G.traps = []; G.fx = []; G.pets = []; G.combo = null; if (!G.run && !G.party) loadStage(true); }
let worldKey = '';
function loadStage(fresh) {
  const R = G.run, zone = Math.floor((G.stage - 1) / 5), key = R ? R.key : zone + '';
  if (key !== worldKey || fresh) { const moved = worldKey && !isNaN(worldKey) && key !== worldKey; worldKey = key; G.world = makeWorld(R ? R.region : regionOf(G.stage), R ? R.seed : zone + 1, inBack, !R); Object.assign(G.hero, G.world.start); if (moved && !G.hunt && !R) emit('region'); }
  G.hero.ven = 0; G.hero.chill = 0;
  G.mons = []; G.shots = []; G.zones = []; G.timers = []; G.traps = []; for (const p of G.pets) { p.x = G.hero.x; p.y = G.hero.y; } G.kills = 0; G.boss = null;
  if (R) for (let i = 0; i < R.count; i++) spawn(); else while (G.mons.length < HUNT.count) spawnPack();
  if (R && R.boss && !R.late) spawn(true);
  if (G.party) G.party.forEach((p, i) => { p.hero.x = G.world.start.x + (i % 2) * 1.2; p.hero.y = G.world.start.y + (i >> 1) * 1.2; });
  emit('stage');
}
/* ----- 사냥터 밖의 전투(탑, 던전) -----
   spec: { id, name 화면 제목, lv 몬스터 레벨, hp·atk 배율, region 지역, key 맵 구분, seed, mons 몬스터 종류, count 마릿수, boss 0 없음 / 1 보스 / 2 지역 보스 / BOSSES와 같은 모양의 객체, late 다 잡은 뒤에 보스가 나오는지,
           limit 제한 시간(초), dry 물약을 못 쓰는지, lap 121레벨부터의 이름·색·세기를 붙일지, loot 처치할 때 골드와 경험치를 줄지, tick(dt) 매 프레임 할 일, info() 위쪽 표시줄의 글(없으면 남은 적), shards 바닥에 놓인 봉인 조각 [{ x, y }], clear() 보상을 주고 이어질 spec이나 null을 돌려줌, fail(why) 'dead' 또는 'time',
           party: { list, home } 여럿이 함께 싸울 때만(gather). 이때 clear와 fail은 파티가 흩어지고 원래 캐릭터로 돌아온 뒤에 부르고, clear의 결과는 쓰지 않는다. 저마다 준 피해는 clear(R)와 fail(why, R)의 R.meter에 있다 }
   모두 잡으면(boss가 있으면 보스를 잡으면) clear, 쓰러지거나 시간이 다 되면 fail. G.stage는 그대로라 끝나면 원래 사냥터로 돌아간다 */
const REST = 1.8;   // 끝내고 다음으로 넘어가기까지 쉬는 시간(초)
export const foeLv = () => G.run ? G.run.lv : G.stage;   // 지금 싸우는 몬스터의 레벨
export function enterRun(spec) { if (G.hero.dead) return false; if (spec.party) gather(spec.party.list, spec.party.home); G.run = { ...spec, left: spec.limit, wait: 0 }; loadStage(); return true; }
export function leaveRun() { if (!G.run) return; if (inBack) { if (G.party) unparty(); G.run = null; G.mons = []; return; } disband(); if (G.hero.dead) return; G.run = null; loadStage(); }
export const refill = (k) => { const h = G.hero; for (const s of ['hp', 'mp']) h[s] = Math.min(stat(s), h[s] + stat(s) * k); };
function runCleared() { const R = G.run; R.wait = REST; G.zones = []; G.shots = []; G.mons.splice(0); G.hero.ven = 0; if (G.party) R.won = true; else R.next = R.clear(); }
function updateRun(dt) {   // 단계가 바뀌었으면 true
  const R = G.run; if (!R) return false;
  if (R.wait > 0) { R.wait -= dt; if (R.wait > 0) return false; if (G.party) { leaveRun(); front(() => R.won ? R.clear(R) : R.fail('dead', R)); return true; } if (!R.next || !enterRun(R.next)) leaveRun(); return true; }
  R.left -= dt; if (R.left > 0) { R.tick?.(dt); return false; }
  const P = G.party; leaveRun(); if (P) front(() => R.fail('time', R)); else R.fail('time', R); return true;
}
/* ----- 뒤에서 도는 전투(자동 던전과 탑, js/auto.js) -----
   같은 규칙을 한 벌의 전투 상태로 한 번 더 돌린다. 도는 동안만 그 상태를 G에 갈아 끼우고 곧바로 되돌리니, 화면의 전투와 체력, 재사용 시간, 몬스터가 섞이지 않는다.
   레벨, 장비, 스킬은 같은 것을 쓴다. 물약과 주문서는 들어갈 때 가진 만큼 쓰는 것으로 치고 실제로는 줄지 않는다. 전투 상태를 새로 더하면 SIDE에 넣는다
   레이드도 뒤에서 돈다. 그때는 파티(back.P)를 따로 두고, 화면의 캐릭터가 저장하는 것(FIELDS)과 스킬도 도는 동안만 치워 둔다. 파티는 들어갈 때의 장비와 스킬로 끝까지 싸운다 */
const SIDE = ['kills', 'world', 'hero', 'mons', 'shots', 'zones', 'fx', 'cd', 'timers', 'traps', 'pets', 'gcd', 'time', 'boss', 'shake', 'run', 'events', 'combo', 'potT', 'joy'];
let back = null, inBack = false, was = null;   // back: 뒤에서 도는 전투의 상태. was: 그동안 치워 둔 화면의 전투 상태
export const backRun = () => back?.run || null;
export const stopBack = () => { back = null; };
function goBack() {
  was = { mine: Object.fromEntries(FIELDS.map(k => [k, G[k]])), map: skillMap, worldKey, procAt, auto: G.auto, scr: G.scr, hp: G.bag.hp, mp: G.bag.mp }; for (const k of SIDE) { was[k] = G[k]; G[k] = back[k]; }
  ({ worldKey, procAt } = back); inBack = true;
  if (back.P) { ({ party: G.party, lead: G.lead, cur } = back.P); for (const k of FIELDS) G[k] = cur[k]; skillMap = cur.map; return; }
  G.auto = true; G.scr = { ...G.scr }; G.bag.hp = back.pot.hp; G.bag.mp = back.pot.mp;
  G.hero.mods = [...was.hero.mods.filter(m => m.src !== 'buff'), ...G.hero.mods.filter(m => m.src === 'buff')];   // 그사이 바뀐 장비와 스킬을 따른다
}
function goFront() {
  back.P = G.party && { party: G.party, lead: G.lead, cur }; if (G.party) { for (const k of MINE) cur[k] = G[k]; cur.map = skillMap; ownBack(); }
  for (const k of SIDE) { back[k] = G[k]; G[k] = was[k]; } Object.assign(back, { worldKey, procAt, pot: { hp: G.bag.hp, mp: G.bag.mp } });
  ({ worldKey, procAt } = was); G.auto = was.auto; G.scr = was.scr; G.bag.hp = was.hp; G.bag.mp = was.mp; inBack = false;
}
const ownBack = () => { Object.assign(G, was.mine, { party: null, lead: null }); skillMap = was.map; cur = null; };   // G를 화면의 캐릭터로 되돌린다
function unparty() { G.run.meter = meter(); ownBack(); G.hero = freshHero(); G.pets = []; }   // 뒤에서 돌던 레이드가 끝났을 때
const front = (fn) => { if (!inBack) return fn(); goFront(); try { return fn(); } finally { goBack(); } };   // 보상과 레벨업은 화면의 캐릭터가 받는다
export function enterBack(spec) {
  back = { kills: 0, world: null, hero: freshHero(), mons: [], shots: [], zones: [], fx: [], cd: {}, timers: [], traps: [], pets: [], gcd: 0, time: 0, boss: null, shake: 0, run: null, events: [], combo: null, potT: 0, joy: { on: false, x: 0, y: 0 }, worldKey: '', procAt: {}, pot: { ...G.bag } };
  backTick(() => { refill(1); enterRun(spec); }); emit('hud');
}
export function backTick(fn) {
  if (!back) return; goBack(); try { fn(); } finally { goFront(); }
  for (const e of back.events) if (/^(dungeon|tower|rift|temple|rush)/.test(e.type)) emit(e.type, { ...e, back: true });   // 전투 중의 알림은 버리고 결과만 넘긴다
  back.events.length = 0; if (!back.run) back = null;
}
// 몬스터의 수치가 커지는 정도(swell)를 정하는 레벨. 사냥터에서는 몬스터의 레벨 그대로라 지나온 곳의 몬스터는 정말 약하다
// 탑, 틈, 던전에서는 내 레벨까지만 커진다. 몬스터가 나보다 높아도 그 차이는 지금까지처럼 그곳의 배율만 정한다
// 레이드는 보스의 수치가 하나라서, 보스보다 레벨이 낮은 동료가 주고받는 피해를 lift로 메운다
const foeAt = () => G.run && !G.party ? Math.min(G.run.lv, G.lv) : foeLv();
const lift = () => G.party ? swell(foeLv()) / swell(Math.min(foeLv(), G.lv)) : 1;
const sting = () => G.run ? 1 : stingOf(G.stage) * (1 + lvGap() * LV_GAP.take);   // 사냥터에서 맞는 피해에 곱한다
const lvGap = () => G.run ? 0 : gapOf(G.lv, G.stage);   // 레벨 차이 불이익은 사냥터에만 있다. 탑과 던전은 자기 배율로 세기를 맞춘다
export const open = (x, y) => !blocked(G.world, x, y);
const pickMon = () => { const L = G.run ? G.run.mons : monsOf(G.stage); return L[Math.random() * L.length | 0]; };
function spawn(boss, near, at) {   // at: 정해진 자리에 세운다 { x, y, kind, B 보스의 자료 }. 보스는 깨울 때까지(wake) 잠들어 있다
  const w = G.world, h = G.hero; let x, y, n = 0;
  if (at) ({ x, y } = at); else do { const c = w.free[Math.random() * w.free.length | 0]; x = (c % w.n) + 0.5; y = ((c / w.n) | 0) + 0.5; n++; }
  while ((near ? Math.hypot(x - near.x, y - near.y) > 2.5 : Math.hypot(x - h.x, y - h.y) < 4 || Math.hypot(x - h.x, y - h.y) > (boss ? 7 : G.run ? 11 : HUNT.near)) && n < 200);
  const R = G.run, lv = foeLv(), lapAt = R && !R.lap ? 1 : lv, own = at?.B || (R && typeof R.boss === 'object' ? R.boss : null), b = boss ? (own ? 2 : R ? R.boss : isBossStage(lv) ? 2 : 1) : 0, B = b === 2 ? own || bossOf(lv) : null, S = b ? (B ? BOSS_STAT.boss : BOSS_STAT.mini) : { hp: 1, atk: 1, exp: 1, gold: 1, hit: 1.05, size: 1 };   // boss: 1 보스, 2 지역 보스 / at: 121레벨부터 붙는 이름, 색, 세기(LAPS)를 정하는 레벨. 던전처럼 고유한 몬스터가 나오는 곳에는 붙지 않는다
  const kind = B ? B.kind : at?.kind || pickMon(), K = MONSTERS[kind], s = monStat(lv, foeAt()), pay = !R || R.loot ? 1 : 0;
  const m = { kind, art: B?.art || K.art, tr: K, cdm: 1.2, chg: rnd(1, 3), dash: 0, name: B ? B.name : (own?.pre ? own.pre + ' ' : '') + lapName((b ? '보스 ' : '') + K.name, lapAt), lap: own?.lap || lapOf(lapAt)?.col || '', def2: B, hit: S.hit, size: S.size * (B?.size || 1), scd: 3, sk: 0, x, y, boss: b, lv, max: Math.round(s.hp * K.hp * S.hp * (R ? R.hp : 1) * (at ? B?.hpK || at.k || 1 : 1) * lapPow(lapAt)), atk: s.atk * K.atk * S.atk * (R ? R.atk : 1) * (at ? B?.atkK || 1 : 1) * lapPow(lapAt), def: s.def * (K.def || 1),
    exp: s.exp * S.exp * pay, gold: s.gold * S.gold * pay, spd: K.spd, fly: K.fly || 0, acd: rnd(0.3, 1), stun: 0, stunA: '', slow: 0, root: 0, vuln: 0, vulnV: 0, vulnA: '', vulnBy: null, weak: 0, weakV: 0, weakA: '', paint: 0, paintT: 0, paintAt: 0, mark: 0, el: '', elT: 0, dots: [], flash: 0, flip: false, back: false, ph: rnd(0, 6), wx: x, wy: y, wt: 0,
    tint: B ? B.tint : K.tint, hue: B?.hue || '' };
  m.hp = m.max; G.mons.push(m); if (at) { m.sleep = !!b; return m; } if (b) { G.boss = m; yell(m, 'come'); emit('boss', { name: m.name, big: b === 2 }); }
}
// 사냥터의 한 무리. 첫 마리 둘레에 나머지를 놓는다
function spawnPack() {
  const [a, b] = HUNT.pack, n = Math.min(HUNT.count - G.mons.filter(x => !x.boss).length, a + (Math.random() * (b - a + 1) | 0)); spawn(); const m = G.mons[G.mons.length - 1];
  for (let i = 1; i < n; i++) spawn(false, m);
}
export const wake = (m) => { m.sleep = false; G.boss = m; yell(m, 'come'); emit('boss', { name: m.name, big: true }); };
export const place = (at) => spawn(!!at.B, null, at);   // 원정 던전(js/deep.js)이 정해진 자리에 세운다
export const MOVES = {};   // 원정 던전 보스의 기술. 이름 → (m, 기술, 노리는 캐릭터, zone)
export const live = () => heroes();
export const raiseUp = (k) => { for (const p of G.party || []) as(p, () => { const h = G.hero; h.hp = h.dead ? stat('hp') * k : Math.min(stat('hp'), h.hp + stat('hp') * k); h.mp = Math.min(stat('mp'), h.mp + stat('mp') * k); h.dead = 0; }); };   // 쓰러진 동료를 일으키고 모두 k만큼 채운다
export const strike = (h, z) => as(h.who, () => heroHit(z));
export const clearRun = () => runCleared();
export const call = (p, s, col) => G.fx.push({ t: 'txt', x: p.x, y: p.y, z: 40, s, col, big: true, a: 0, d: 1.6 });   // 머리 위에 뜨는 짧은 말. 화면 가운데를 가리지 않는다
// 지역 보스의 기술. 바닥에 원을 먼저 보여 주고 wait초 뒤에 터진다.
function bossSkill(m) {
  const B = m.def2, L = m.moves || B.skills, s = L[m.sk++ % L.length], h = focus(m); if (!h) return; yell(m, 'art');
  const zone = (x, y, o = {}) => G.zones.push({ x, y, r: s.r, t: 0, d: s.wait, atk: m.atk * s.mul, pct: (G.run?.bite || 0) * s.mul, col: B.col, src: m, ...o });
  if (MOVES[s.t]) return MOVES[s.t](m, s, h, zone);
  if (s.t === 'summon') { for (let i = 0; i < s.n; i++) spawn(false, m); show('bossSummon', m, { r: 2.5, col: B.col }); return; }
  if (s.t === 'slam') { zone(m.x, m.y); m.root = s.wait; }
  if (s.t === 'leap') { zone(h.x, h.y, { leap: true }); m.root = s.wait; }
  if (s.t === 'share') { const l = heroes(), p = l[Math.random() * l.length | 0]; zone(p.x, p.y, { share: true, on: p }); call(p, '모이세요!', '#8aff9a'); }   // 원 안에 있는 사람 수만큼 피해를 나눈다
  if (s.t === 'spread') { for (const p of heroes()) { zone(p.x, p.y, { fall: true }); call(p, '흩어지세요!', '#ff9a7a'); } }   // 모두의 발밑에
  if (s.t === 'ring') { zone(m.x, m.y, { hole: s.hole }); m.root = s.wait; call(m, '보스 곁으로!', '#8aff9a'); }   // 보스 곁만 안전하다
  if (s.t === 'arms') {   // 보스에게서 뻗는 갈래. 첫 번은 노리는 캐릭터를 향하고, 터지면 그 사이로 한 번 더
    const ang = Math.atan2(h.y - m.y, h.x - m.x), A = { arms: s.n, w: s.w }; zone(m.x, m.y, { ...A, ang, next: { ...A, d: s.again, ang: ang + Math.PI / s.n } }); m.root = s.wait + s.again; call(m, '갈래 사이로!', '#ff9a7a');
  }
  if (s.t === 'rain') for (let i = 0; i < s.n; i++) { const a = rnd(0, 6.28), r = i ? rnd(1.2, 3) : 0; zone(h.x + Math.cos(a) * r, h.y + Math.sin(a) * r, { fall: true }); }
}
// 바닥 예고 z 안에 p가 있는지. m: 여유. 고리(hole)는 가운데가 비어 있고, 갈래(arms)는 ang에서 시작해 고르게 뻗는다
const armOff = (z, p) => { const a = Math.atan2(p.y - z.y, p.x - z.x) - z.ang, s = Math.PI * 2 / z.arms; return a - Math.round(a / s) * s; };   // 가장 가까운 갈래에서 벗어난 각도
const inZone = (z, p, m = 0) => { if (z.test) return z.test(p, m); const d = dist(z, p); return d <= z.r + m && (z.hole ? d > z.hole - m : !z.arms || d * Math.abs(Math.sin(armOff(z, p))) <= z.w + m && (z.arms > 1 || Math.abs(armOff(z, p)) < 1.57)); };
function updateZones(dt) {
  for (const z of G.zones) {
    z.t += dt; if (z.on && !z.on.dead && z.t < z.d * 0.4) { z.x = z.on.x; z.y = z.on.y; } if (z.t < z.d) continue;
    if (z.hold) {   // 터진 뒤에도 hold초 남아 every초마다 때린다. spin: 1초에 도는 각도, hole이 to까지 줄어든다
      z.live = true; z.ang += (z.spin || 0) * dt; if (z.to) z.hole = Math.max(z.to, z.hole - z.rate * dt);
      if ((z.beat = (z.beat || 0) - dt) <= 0) { z.beat = z.every; for (const h of heroes()) if (inZone(z, h)) as(h.who, () => heroHit(z)); if (!heroes().length) break; } continue;
    }
    if (z.leap && !blocked(G.world, z.x, z.y)) { z.src.x = z.x; z.src.y = z.y; }
    if (!z.test) show(z.hole ? 'bossRing' : z.arms ? 'bossArms' : 'bossHit', z, { r: z.r, col: z.col, ...(z.hole && { z: z.hole / z.r }), ...(z.arms && { n: z.arms, q: z.ang }) }); G.shake = Math.max(G.shake, 0.4);
    const l = heroes().filter(h => inZone(z, h)), a = z.share ? { ...z, atk: z.atk / Math.max(1, l.length), pct: (z.pct || 0) / Math.max(1, l.length) } : z;
    if (l.length) z.got?.(); z.done?.(); for (const h of l) as(h.who, () => heroHit(a));
    if (!heroes().length) break; if (z.next) G.zones.push({ ...z, t: 0, next: null, ...z.next });
  }
  G.zones = !heroes().length ? [] : G.zones.filter(z => z.t < z.d + (z.hold || 0));
}
export function challenge() { if (G.hunt) return endHunt(); G.push = true; emit('hud'); }

// 그림만 남기는 효과. 모양은 js/fx.js가 이름(look)으로 고른다. o: r 범위, col 색, n 몇 번째, follow 주인공을 따라다님
export const formOf = () => G.tier > 3 ? 2 : G.tier > 2 ? 1 : 0;   // 정령이 자란 단계: 정령, 상급 정령(3차), 정령왕(4차부터). 정령의 모습과 정령 스킬의 그림이 함께 따른다
// by: 누가 쓴 것인지(함께 싸울 때만 있다). 조작하지 않는 동료의 것은 그릴 때 비치게 한다(js/fx.js의 sides)
export const show = (look, p, o = {}) => { if (!o.cast) hear(look, o.drop ? 2 : o.n ? 1 : 0); return G.fx.push({ t: 'fx', look, form: formOf(), x: p.x, y: p.y, s: G.hero.flip ? -1 : 1, q: Math.random() * 100, a: 0, d: fxTime(look), by: look.startsWith('boss') ? null : cur, ...o, follow: o.follow ? G.hero : null }); };

/* ----- 피해 ----- */
// 지금 싸우는 곳의 약점 속성 id(없으면 undefined)와, 내 속성 힘과 페어리로 더 주는 피해
export const weakHere = () => ELEMENTS[elOf(G.world.region)]?.weak;
const elemUp = () => { const w = weakHere(); return w ? ELEM.up * (G.elem[w] || 0) + (G.fairy.on === w ? FAIRY.weak[G.fairy.own[w][0]] : 0) : 0; };
// 레이드의 "도움": 동료가 걸어 준 강화와 약점 덕분에 늘어난 피해를 걸어 준 캐릭터에게 센다. 준 피해(dmg)는 때린 캐릭터의 것 그대로다
function credit(m, d, o) {
  const h = G.hero, up = new Map(), add = (by, k) => { if (by && by !== h && k > 1) up.set(by, (up.get(by) || 0) + Math.log(k)); };
  if (m.vuln > 0) add(m.vulnBy, 1 + m.vulnV); if (m.rend > 0) { const K = defFit(); add(m.rendBy, (K + m.def) / (K + defOf(m))); }
  for (const k of ['atk', 'def', 'crit', 'aspd', 'sdmg', 'cdmg', 'cdr']) {
    if (k === 'def' ? !defK(o) : k === 'aspd' ? o.skill || o.tick || o.pet || o.proc : k === 'sdmg' || k === 'cdr' ? !o.skill : k !== 'atk' && o.tick) continue;   // 공격 속도는 기본 공격만, 스킬 피해와 재사용 시간은 스킬만 늘린다
    const l = h.mods.filter(x => x.by && x.stat === k), top = Math.max(...h.mods.filter(x => x.song && x.stat === k).map(x => Math.abs(x.value)), 0), used = l.filter(x => !x.song || Math.abs(x.value) === top); if (!used.length) continue;
    const worth = { atk: () => force(o), def: () => force(o), aspd: () => 1 / stat('aspd'), sdmg: () => 1 + stat('sdmg'), cdr: () => 1 / (1 - stat('cdr')) }[k] || (() => critMean(stat('crit') + (o.crit || 0), stat('cdmg'))), now = worth(), was = h.mods; for (const x of used) { h.mods = was.filter(y => y !== x); add(x.by, now / worth()); } h.mods = was;
  }
  let all = 0; for (const v of up.values()) all += v; if (all) for (const [by, v] of up) by.help += d * (1 - Math.exp(-all)) * v / all;
}
// 갈래의 특성(data.js의 trait). 캐릭터마다 하나이고 없을 수도 있다
export const trait = () => traitOf(G.cls, G.job);
export function fury() { const T = trait(), h = G.hero; return T?.rage ? 1 + T.rage * (1 + stat('trait')) * Math.max(0, 1 - h.hp / stat('hp')) : 1; }   // 광전사: 체력이 줄어든 만큼 피해가 커지는 배율
// 이 스킬에 지금 쓸 피. 자동 사냥이 꺼져 있으면 keep까지, 켜져 있으면 safe까지만 쓴다. 모자라면 0(피 없이 나간다)
function bloodFor(f) { const T = trait(), h = G.hero, mhp = stat('hp'); return f.blood && T && h.hp - mhp * f.blood >= mhp * (G.auto || !manual() ? T.safe : T.keep) ? mhp * f.blood : 0; }
// 흡혈. 광전사는 1초에 채울 수 있는 양(sip)이 정해져 있어 무리를 때려도 죽지 않는 캐릭터가 되지는 않는다
function drink(n) { const h = G.hero, T = trait(), mhp = stat('hp'); if (T?.sip) { n = Math.min(n, h.sip * mhp, mhp - h.hp); h.sip -= n / mhp; } h.hp = Math.min(mhp, h.hp + n); }
// 쌓이는 특성: h.gift 쌓인 양, h.giftT 사라지기까지 남은 시간, h.giftAt 다음에 쌓거나 터질 수 있는 시각, h.aim 노리는 적(사냥꾼)
function store(n, max) { const h = G.hero; h.gift = Math.min(max, h.gift + n); h.giftT = trait().t; }
// 특성이 지금 이 타격에 곱하는 피해
function gift(m, o, crit) {
  const T = trait(), h = G.hero, K = 1 + stat('trait'); if (!T) return 1;   // K: 각인 효과가 키운 특성
  if (T.mark) return crit && m.mark > 0 ? 1 + T.mark * K : 1;
  if (T.focus) return 1 + (T.far * Math.min(1, dist(m, h) / T.farAt) + (m === h.aim ? T.focus * h.gift : 0)) * K;
  if (T.bond) return 1 + T.bond * Math.min(T.max, G.pets.length);
  if (T.over) return h.ward > 0 ? 1 + T.glow * K : 1;
  return fury();
}
// 때린 뒤에 특성이 하는 일
function gifted(m, o) {
  const T = trait(), h = G.hero; if (!T) return;
  if (o.tick || o.pet || o.proc) return;
  if (T.mark && o.skill) m.mark = T.t;
  if (T.focus) { if (m !== h.aim) { if (m === target()) { h.aim = m; h.gift = 0; } } else if (G.time >= h.giftAt) { h.giftAt = G.time + 0.3; store(1, T.max); } }
  if (T.fuse && o.el) {
    const mix = m.elT > 0 && m.el !== o.el && G.time >= h.giftAt; m.el = o.el; m.elT = T.t; if (!mix) return;
    h.giftAt = G.time + T.gap; const p = { x: m.x, y: m.y }, up = (1 + stat('trait')) * (1 + (m.prime || 0)); m.prime = 0;
    after(0.1, () => { show('원소 융합', p, { r: T.r, col: '#e8a0ff' }); G.fx.push({ t: 'txt', by: cur, x: p.x, y: p.y, z: 34, s: '융합', col: '#f0c0ff', a: 0, d: 0.7 }); for (const q of around(p, T.r)) hurt(q, T.fuse * up, { proc: true }); });
  }
}
// 큰 스킬을 쓸 때 모아 둔 힘을 쓴다. 기사는 스킬이 세지고(cast에서 곱한다), 성기사는 심판의 빛이 떨어진다
const bigHit = (s) => { const T = trait(); return !!T?.big && s.cd >= T.big && !!s.fx.mul && !isBuff(s) && G.hero.gift > 0; };
function release(wait = 0, f = {}) {
  const T = trait(), h = G.hero, n = h.gift, K = 1 + stat('trait'); h.gift = 0;
  if (T.counter) return void G.fx.push({ t: 'txt', by: cur, x: h.x, y: h.y, z: 46, s: `반격 +${Math.round(n * T.counter * K * 100)}%`, col: '#ffd27a', a: 0, d: 0.9 });
  const fall = (k) => () => { show('심판의 빛', h, { r: T.r, col: '#fff2a8' }); for (const q of around(h, T.r)) hurt(q, T.judge * n / T.store * K * k, { proc: true, back: true }); };
  after(0.35 + wait, fall(1 + (f.judgeUp || 0))); if (f.twice) after(0.95 + wait, fall(f.twice));
}
// 전투 화면의 버프 줄에 보일 특성의 지금 상태
export function traitNow() {
  const T = trait(), h = G.hero, up = Math.round((fury() - 1) * 100); if (!T) return null;
  const n = T.mark ? G.mons.filter(m => m.mark > 0).length : T.bond ? G.pets.length : T.over ? brief(h.ward) : T.store ? Math.round(h.gift / T.store * 100) : h.gift;
  return T.rage ? { name: T.short, n: up + '%', on: up >= 5 } : { name: T.short, n: n + (T.store ? '%' : ''), on: n > 0 };
}
// 스킬 버튼 옆에 숫자와 눈금으로 보일 쌓인 힘(연타와 pip가 있는 특성). 없으면 null
export function piled() {
  const T = trait(), h = G.hero, H = CLASSES[G.cls].hits; if (H) return h.hits > 0 ? { name: '연타', n: h.hits, max: H.max, say: h.hits } : null; if (!T?.pip) return null;
  const v = T.bond ? Math.min(T.max, G.pets.length) : h.gift, n = T.store ? Math.ceil(v / T.store * T.max) : v; return v > 0 ? { name: T.short, n, max: T.max, say: T.store ? Math.round(v / T.store * 100) + '%' : n } : null;
}
/* ----- 각인 스킬과 특성: 각인 스킬은 갈래의 특성이 모아 둔 힘(반격, 광기, 표식, 집중, 정령, 은총, 심판, 연타, 색, 연주)을 세거나, 쓰거나, 채운다. fx의 말은 js/runes.js의 머리말에 있다 ----- */
const songsOn = () => new Set(G.hero.mods.filter(m => m.song && m.src === 'buff').map(m => m.tag)).size;
// 지금 모인 힘. 개수로 세고, 비율인 것(잃은 체력, 은총의 보호막, 심판의 빛)은 가득 찼을 때가 10이다
function mustered(t) {
  const T = trait(), h = G.hero; if (CLASSES[G.cls].hits) return h.hits; if (paintOf(G.cls, G.job)) return t?.paint || 0; if (!T) return songsOn();
  if (T.rage) return 10 * Math.max(0, 1 - h.hp / stat('hp'));
  if (T.mark) return G.mons.filter(m => m.mark > 0 && m.hp > 0 && dist(m, h) < 8).length;
  if (T.focus) return t && t === h.aim ? h.gift : 0;
  if (T.bond) return Math.min(T.max, G.pets.length);
  if (T.over) return Math.min(10, h.ward / (stat('hp') * T.over) * 10);
  return T.store ? h.gift / T.store * 10 : h.gift;
}
// 힘을 채운다. 심판의 빛은 가득 찬 것에 대한 비율이다
function muster(n, t) {
  const T = trait(), h = G.hero, H = CLASSES[G.cls].hits; if (H) { h.hits = Math.min(H.max, h.hits + n); h.hitsT = H.t; return; } if (!T) return;
  if (T.focus) { if (!t || t.hp <= 0) return; if (t !== h.aim) { h.aim = t; h.gift = 0; } store(n, T.max); } else if (T.store) store(n * T.store, T.store); else if (T.counter) store(n, T.max);
}
// 나와 있는 정령·소환수와 흐르는 연주를 sec초 더 머물게 한다. renew면 연주를 처음 길이로 되돌린다
function prolong(sec, renew) {
  const me = G.hero; for (const p of G.pets) p.t += sec; const on = () => { const h = G.hero; for (const b of h.buffs) if (h.mods.some(m => m.song && m.tag === b.name && (h === me || m.by === me))) b.t = renew ? Math.max(b.t, b.max || 0) : b.t + sec; }; on(); help(on);
}
// 특성의 힘을 세어 스킬을 바꾼다. n: 지금 모인 힘
function tune(f, n, t) {
  const h = G.hero; if (f.need && n >= f.need) f.n += f.more;
  if (f.per) for (const k of ['mul', 'pct', 'atk']) if (f[k]) f[k] *= 1 + f.per * n;
  if (f.perT) f.vulnT += f.perT * n;
  if (f.farUp && t) { const k = 1 + f.farUp * Math.min(1, dist(t, h) / trait().farAt); f.mul *= k; f.dot *= k; }
}
// 스킬이 나간 뒤 힘을 쓰고 채운다
function settle(f, n, t) {
  const T = trait(), h = G.hero;
  if (f.use) { if (T.mark) { for (const m of G.mons) if (m !== t) m.mark = 0; } else if (T.over) h.ward = 0; else h.gift = 0; }
  if (f.fill) muster(f.fill, t);
  if (f.stealth && f.mul) h.stealth = Math.max(h.stealth, f.stealth);
  if (f.stay || f.renew) prolong(f.stay || 0, f.renew);
  if (f.brim) { h.ward = Math.max(h.ward, stat('hp') * T.over); h.wardT = T.t; }
  if (f.gain || f.ring || f.ooze) h.tie = { t: f.dur, gain: f.gain, ring: f.ring, ooze: f.ooze, n: 0, at: 0 };
  if ((f.per || f.perT || f.use) && n >= 1 || f.need && n >= f.need || f.fill || f.fillFoe || f.lightFoe || f.stay || f.renew || f.brim || f.gain || f.ring || f.ooze || f.els || f.prime || f.pop || f.judgeUp || f.twice || f.stealth || f.marked || f.markDot || f.mix || f.farUp || f.hitPct || f.sipFoe || f.combo) {
    const at = t && (T?.mark || T?.fuse || paintOf(G.cls, G.job)) ? t : h; show(bondLook(), at, { r: BOND_R }); G.fx.at(-1).follow = at;
  }
}
export const BOND_R = 1.3, bondLook = () => `호응 ${G.cls}:${G.job === 1 ? 1 : 0}`;   // 특성과 맞물릴 때 몸(적에게 남는 힘이면 적)에 서는 그림(js/fine/stones5.js)
const MIX = ['fire', 'ice', 'bolt'];
// 피해의 바탕: 공격력. 기사와 성기사의 스킬(스킬이 남긴 지속 피해 sk 포함)은 공격력 대신 방어력 × byDef
const defK = (o) => o.skill || o.sk ? byDefOf(G.cls, G.job) : o.back ? backDefOf(G.cls, G.job) : 0;   // back: 반격과 심판의 빛
const force = (o) => { const k = defK(o); return k ? stat('def') * k : stat('atk'); };
// 스킬이 남기는 상태 이상의 이름(AILS)을 알린다: 그 이름이 아직 없던 적에게만, 한꺼번에 여럿이 맞으면 한 번만
function scar(m, o) {
  const was = { dot: m.dots.some(x => x.name === o.name), stun: m.stun > 0 && m.stunA, vuln: m.vuln > 0, weak: m.weak > 0 }, h = G.hero, k = o.ail.split(' ').reverse().find(a => o[AILS[a].k] && !was[AILS[a].k]);
  if (o.stun) m.stunA = ailOf(o.ail, 'stun');
  if (!k || o.pet || G.time - (h.ailAt ?? -9) < 0.5) return; h.ailAt = G.time; G.fx.push({ t: 'txt', by: cur, x: m.x, y: m.y, z: 44 + m.fly + (m.size - 1) * 14, s: AILS[k].name, col: AILS[k].col, big: true, a: 0, d: 1 });
}
const defFit = () => (40 + foeLv() * 2) * swell(foeAt()), defOf = (m) => m.def * (m.rend > 0 ? 1 - m.rendV : 1);   // rend: 땅 속성에 깎인 방어력
export function hurt(m, mul, o = {}) {
  if (m.hp <= 0 || !G.mons.includes(m)) return;   // 이미 쓰러졌거나 지난 단계의 몬스터
  if (m.sleep) return; if (m.guard) { if (!o.tick && Math.random() < 0.3) G.fx.push({ t: 'txt', x: m.x, y: m.y, z: 30, s: '막힘', col: '#9ad8ff', a: 0, d: 0.5 }); return; }
  const shut = m.face !== undefined && m.stun <= 0 && !o.tick && Math.cos(Math.atan2(G.hero.y - m.y, G.hero.x - m.x) - m.face) > FRONT.cos ? FRONT.cut : 1; if (shut < 1 && Math.random() < 0.25) G.fx.push({ t: 'txt', x: m.x, y: m.y, z: 34, s: '막힘', col: '#ffe08a', a: 0, d: 0.5 });
  const h = G.hero, odds = o.tick ? 0 : Math.max(o.sure ? 1 : 0, stat('crit') + (o.crit || 0)), crit = Math.random() < odds, over = crit && Math.random() < overCrit(odds);   // over: 강화치명타
  const d = reduce(force(o) * mul * rnd(0.9, 1.1) * (crit ? stat('cdmg') : 1) * (over ? OVERCRIT.up : 1) * (o.skill ? 1 + stat('sdmg') : 1) * (o.tick ? 1 + stat('dotUp') : 1) * (o.pet ? 1 + stat('pet') : 1) * (m.vuln > 0 ? 1 + m.vulnV : 1) * (1 + elemUp()) * (m.boss ? 1 + stat('giant') : 1) * (1 + stat(dist(m, h) <= NEAR ? 'near' : 'far')) * gift(m, o, crit) * (o.exec && m.hp < m.max / 2 ? 1 + o.exec : o.fresh && m.hp >= m.max / 2 ? 1 + o.fresh : 1) * (o.marked && m.mark > 0 ? 1 + o.marked : 1) * (o.mix && m.elT > 0 && m.el !== o.el ? 1 + o.mix : 1) * Math.max(LV_GAP.min, 1 - lvGap() * LV_GAP.give) * lift() * shut, defOf(m), defFit());
  if (G.party) { h.dmg += Math.min(d, m.hp); credit(m, Math.min(d, m.hp), o); G.run.first ||= G.run.left; }   // 남은 체력보다 넘치게 때린 만큼은 세지 않는다
  const H = CLASSES[G.cls].hits; if (H && !o.tick && !o.pet && !o.proc && !o.burst) { h.hits = Math.min(H.max, h.hits + 1 + (o.combo || 0)); h.hitsT = H.t; }   // 연타
  m.hp -= d; if (o.ail && !o.tick) scar(m, o);
  if (o.stun) m.stun = Math.max(m.stun, o.stun * (m.boss ? (G.party ? 0.2 : 0.5) : 1)); if (o.slow) m.slow = Math.max(m.slow, o.slow);   // 보스는 기절이 절반. 레이드에서는 넷이 번갈아 묶어 둘 수 없게 더 짧다
  if (o.taunt && G.party && !o.tick) { if (m.foc !== h) call(h, '도발', '#ffb45a'); m.foc = h; m.focT = m.tnt = G.time + o.taunt * (1 + stat('hold')); }   // 도발: 마지막에 쓴 캐릭터를 노린다. 레이드에서만 뜻이 있다
  if (o.vuln && (m.vuln <= 0 || o.vuln >= m.vulnV)) { m.vuln = o.vulnT; m.vulnV = o.vuln; m.vulnBy = h; m.vulnA = ailOf(o.ail, 'vuln'); }
  if (o.weak && (m.weak <= 0 || o.weak >= m.weakV)) { m.weak = o.weakT; m.weakV = o.weak; m.weakA = ailOf(o.ail, 'weak'); }   // 공격력이 약해진다. 여럿이 걸어도 가장 센 하나만 듣는다
  const aid = o.aid || !!o.spirit;   // 정령과 무기 속성이 준 피해는 숫자를 옥색으로 적는다(AID_COL)
  const thorn = o.dot && o.markDot && m.mark > 0 ? 1 + o.markDot : 1; gifted(m, o); if (o.prime) m.prime = Math.max(m.prime || 0, o.prime);
  if (o.dot) { m.dots = m.dots.filter(x => x.name !== o.name); m.dots.push({ who: cur, name: o.name, sk: o.skill, mul: o.dot * thorn, t: o.dotT, n: 1, aid, col: o.dotCol || AILS[ailOf(o.ail, 'dot')]?.col, ail: ailOf(o.ail, 'dot') }); }
  const steal = o.pet ? 0 : (o.ls || 0) + stat('ls'); if (steal > 0 && !h.dead) drink(d / lift() * steal);
  if (o.tick) { G.fx.push({ t: 'txt', x: m.x, y: m.y, z: 12 + m.fly, s: brief(d), col: aid ? AID_COL : o.col || '#c79aff', soft: 1, by: cur, a: 0, d: 0.6 }); if (m.hp <= 0) kill(m); return; }
  const mine = !inBack && !o.pet && !o.proc && manual(); if (mine) jolt(m, h, o, crit, dist(m, h) <= NEAR);   // 맞는 순간의 멈춤과 밀려남(보이는 것만)
  m.flash = 0.1; if (!inBack && !o.pet && !o.proc && !o.tick && manual()) { heard.hit = Math.max(heard.hit, over ? 3 : crit ? 2 : 1); if (o.basic) heard.swing |= 2; }
  G.fx.push({ t: 'txt', x: m.x, y: m.y, z: 14 + m.fly + (m.size - 1) * 14 + (aid ? 9 : 0), s: brief(d), col: aid ? AID_COL : over ? '#ff62d0' : crit ? '#ff9a36' : '#ffffff', big: over ? 2 : crit, soft: !o.skill, by: cur, a: 0, d: 0.7 });
  show('hit', m, { z: 7 + m.fly + (m.size - 1) * 7 });
  if (G.eq.weapon && G.eq.weapon.g >= MYTHIC) G.fx.push({ t: 'mythHit', by: cur, g: G.eq.weapon.g, x: m.x, y: m.y, z: 8 + m.fly, rot: rnd(0, 6.28), a: 0, d: 0.35 });
  if (!o.pet && !o.proc) { weaponProc(m); powProc(m); if (o.basic) infuseProc(m); }
  if (o.pop) m.paintAt = 0;   // 곧바로 터뜨리는 스킬
  if (o.paint && m.hp > 0) stain(m, o.pop ? PAINT.max : o.paint);
  if (o.skill && (crit || m.boss)) G.shake = Math.max(G.shake, o.heavy ? 0.45 : crit ? 0.25 : 0.12);   // 기본 공격, 정령, 권능석은 화면을 흔들지 않는다
  if (m.hp <= 0) kill(m);
}
// 색 쌓기: 다 쌓이면 번지며 터진다. 터지는 피해에는 색이 붙지 않아 꼬리를 물지 않는다
function stain(m, n) {
  const P = paintOf(G.cls, G.job); if (!P) return;
  m.paint = Math.min(PAINT.max, m.paint + n); m.paintT = PAINT.t; if (m.paint < PAINT.max || G.time < m.paintAt) return;
  const up = 1 + (m.prime || 0); m.paint = 0; m.prime = 0; m.paintAt = G.time + PAINT.gap;
  after(0.08, () => { show('색 터짐', m, { r: P.r || 1.1, col: jobInfo().fx }); for (const q of P.r ? around(m, P.r) : [m]) hurt(q, P.mul * (1 + stat('paint')) * up, { proc: true, stun: P.stun }); });
}
// 가까운 적을 p로 끌어모은다. 보스는 끌려오지 않는다
function pullIn(p, r) {
  const L = around(p, r).filter(m => !m.boss);
  for (let i = 0; i < 6; i++) after(i * 0.03, () => { for (const m of L) if (m.hp > 0 && dist(m, p) > 0.5) { const x = m.x + (p.x - m.x) * 0.3, y = m.y + (p.y - m.y) * 0.3; if (!blocked(G.world, x, y)) { m.x = x; m.y = y; } } });
}
// 소환수. o: 그림 pet, 남은 시간 t, 피해 mul, 느려짐 slow, 색 paint, 무는 거리 far, 떠 있는 높이 fly. 같은 스킬로 다시 부르면 새로 바뀐다
function bring(name, n, o) {
  const h = G.hero; G.pets = G.pets.filter(p => p.name !== name).concat(Array.from({ length: n }, (_, k) => ({ name, x: h.x, y: h.y, side: k ? 1 : -1, acd: 0.3 + k * 0.3, swing: 0, flip: false, back: false, moving: false, ...o })));
}
// 정령을 부른다. 차수가 오르면 모습이 자란다(3차 상급, 4차 정령왕). 정령이 있는 동안 오르는 능력치는 같은 이름의 강화로 붙어 동료에게도 간다
function spirit(name, f, t, mul, p = G.hero) {
  const S = SPIRITS[f.spirit], h = G.hero, own = f.type === 'summon', give = {};
  bring(name, 1, { el: f.spirit, pet: `spirit-${f.spirit}${['', '-1', '-2'][formOf()]}`, far: S.far || SPIRITS.far, fly: S.fly, x: p.x + (own ? S.at[0] : 0), y: p.y + (own ? S.at[1] : 0), t, mul, slow: own ? f.slow : 0, tend: f.tend, wall: f.wall, careT: 1, rest: 1 });
  for (const k in BUFF_KEYS) if (f[k] && (own || k !== 'crit' && k !== 'ls')) give[k] = f[k];   // 공격 스킬의 치명타와 흡혈은 그 한 번의 것
  if (Object.keys(give).length) { addBuff(name, t, give); const n = share(); for (const k in give) give[k] *= n; help(() => addBuff(name, t, give, h)); }
}
// 정령이 곁에서 하는 일: 물은 체력을 채우고 땅은 보호막을 두른다
function care(p, dt) {
  const h = G.hero; if (!(p.tend || p.wall) || h.dead || (p.careT -= dt) > 0) return; p.careT = p.tend ? SPIRITS.tend : SPIRITS.wall;
  if (p.tend && (G.party || h.hp < stat('hp'))) { mend(p.tend); act(p, 1, 0.36); }
  if (p.wall) { const v = stat('hp') * p.wall; if (h.ward < v) h.ward = v; h.wardT = SPIRITS.wall + 1; }
}
// 무기 특수 효과 발동. 피해 계산이 끝난 뒤에 터지도록 조금 늦춰 예약한다(단계가 바뀌면 사라진다).
let procAt = {};
function weaponProc(m) {
  for (const [id, v] of fxOf(G.eq.weapon)) {
    const e = EFFECTS[id]; if (!e.proc || G.time < (procAt[id] || 0) || Math.random() >= v) continue;
    procAt[id] = G.time + SPECIAL.gap;
    if (id === 'bolt') after(0.05, () => {
      let p = { x: m.x, y: m.y };
      show('zap', p);
      for (const q of around(p, e.r).sort((a, b) => dist(a, m) - dist(b, m)).slice(0, e.hits)) { G.fx.push({ t: 'line', by: cur, x: p.x, y: p.y, x2: q.x, y2: q.y, col: e.col, a: 0, d: 0.3 }); p = { x: q.x, y: q.y }; hurt(q, e.mul, { proc: true }); }
    });
    if (id === 'burn') { m.dots = m.dots.filter(x => x.name !== e.name); m.dots.push({ who: cur, name: e.name, mul: e.mul, t: e.dur, n: 1, col: e.col, ail: 'burn' }); }
    if (id === 'frost') m.slow = Math.max(m.slow, e.dur);
    if (id !== 'bolt') show(id, m);
  }
}
// 권능석: 무기 칸에 끼운 돌마다 따로 터진다. 레이드에서는 캐릭터마다 따로 센다(hero.powT). v: 그 등급의 값(powAt), m: 맞은 몬스터
const POWER = {
  thunder: (v, m) => { const t = m.hp > 0 ? m : around(m, 3)[0]; if (!t) return; show(v.name, t, { col: v.col }); hurt(t, v.mul, { proc: true, stun: v.stun }); },
  ice: (v, m) => { const p = { x: m.x, y: m.y }; if (m.hp > 0) { m.stun = Math.max(m.stun, v.stun * (m.boss ? (G.party ? 0.2 : 0.5) : 1)); m.stunA = 'freeze'; } show(v.name, m, { r: 1, col: v.col, drop: true, d: 0.45 }); after(0.45, () => { show(v.name, p, { r: v.r, col: v.col }); for (const q of around(p, v.r)) hurt(q, v.mul, { proc: true }); }); },
  rift: (v, m) => { const p = { x: m.x, y: m.y }; show(v.name, p, { r: v.r, col: v.col, d: v.n + 0.3 }); for (let i = 1; i <= v.n; i++) after(i, () => { for (const q of around(p, v.r)) hurt(q, v.mul, { proc: true }); }); },
  blades: (v, m) => { const h = G.hero; for (let i = 0; i < v.n; i++) after(i * 0.08, () => { const l = around(m, 3), t = l[i % (l.length || 1)]; if (t) shoot({ x: h.x + rnd(-0.6, 0.6), y: h.y + rnd(-0.6, 0.6), t, col: v.col, look: v.name, spd: 13, hit: () => { show(v.name, t, { col: v.col, n: i }); hurt(t, v.mul, { proc: true, crit: v.crit }); } }); }); },
  awe: (v) => { const h = G.hero; show(v.name, h, { r: v.r, col: v.col }); for (const q of around(h, v.r)) { q.awe = v.dur; q.aweV = v.cut * (q.boss ? 0.5 : 1); } },
  ward: (v) => { const h = G.hero; h.ward = Math.max(h.ward, stat('hp') * v.pct); h.wardT = v.dur; show(v.name, h, { r: 1.3, col: v.col, follow: true }); },
};
function powProc(m) {
  const h = G.hero; if (!G.eq.weapon || h.dead) return;
  for (const p of G.pow.on) {
    if (!p || G.time < (h.powT[p[0]] || 0) || Math.random() >= POW.chance) continue;
    h.powT[p[0]] = G.time + POW.gap; const v = powAt(...p);
    if (!G.party) G.fx.push({ t: 'txt', x: h.x, y: h.y, z: 34, s: v.name, col: v.col, a: 0, d: 0.8 });
    after(0.05, () => POWER[p[0]](v, m));
  }
}
// 무기에 입힌 속성: 기본 공격이 맞을 때마다 붙는다. v: 지금 단계의 값(infuseAt), m: 맞은 몬스터
const INFUSE_HIT = {
  fire: (v, m) => { const was = m.dots.find(x => x.name === '불 속성' && x.who === cur), k = Math.min(v.n, (was?.k || 0) + 1); m.dots = m.dots.filter(x => x !== was); m.dots.push({ who: cur, name: '불 속성', aid: true, k, mul: v.dot * k, t: v.t, n: was ? was.n : 1, col: AILS.burn.col, ail: 'burn' }); },   // 다시 걸려도 다음 피해까지 남은 시간(n)은 이어 간다
  water: (v, m) => { const cut = v.cut * (m.boss ? 0.5 : 1); m.slow = Math.max(m.slow, v.t); if (!(m.cold > 0) || cut >= m.coldV) { m.cold = v.t; m.coldV = cut; } },
  wind: (v, m) => { const p = { x: m.x, y: m.y }; after(0.06, () => { for (const q of around(p, v.r)) hurt(q, v.mul, { proc: true, aid: true }); }); },
  earth: (v, m) => { if (!(m.rend > 0) || v.cut >= m.rendV) { m.rend = v.t; m.rendV = v.cut; m.rendBy = G.hero; } },
  light: (v) => { const h = G.hero; if (G.time < h.infAt || h.dead) return; h.infAt = G.time + v.t; h.hp = Math.min(stat('hp'), h.hp + stat('hp') * v.hp); h.mp = Math.min(stat('mp'), h.mp + stat('mp') * v.mp); },
  dark: (v, m) => { const k = v.mul * (1 - m.hp / m.max); if (k > 0.01) after(0.06, () => hurt(m, k, { proc: true, aid: true })); },
};
function infuseProc(m) {
  const id = G.inf.on; if (!id || G.hero.dead) return; const lv = G.inf.lv[id];
  show('속성 ' + id, m, { z: 8 + m.fly, n: infuseStep(lv) }); if (m.hp > 0 || id === 'wind' || id === 'light') INFUSE_HIT[id](infuseAt(id, lv), m);
}
function leveled() {
  const h = G.hero; h.hp = stat('hp'); h.mp = stat('mp');
  G.fx.push({ t: 'txt', x: h.x, y: h.y, z: 34, s: 'LEVEL UP', col: '#7ccf5a', big: true, a: 0, d: 1.2 });
  show('level', h, { follow: true }); emit('levelup');
}
// 처치 말고 다른 곳에서 받는 보상
export function reward({ gold = 0, exp = 0, item = null }) {
  const up = front(() => { G.gold += gold; G.exp += exp; const n = levelUps(); if (n) leveled(); if (item) gain(item); emit('hud'); return n; }); if (up && inBack) refill(1);
}
function kill(m) {
  yell(m, 'die'); tally('kill'); if (m.boss) tally('boss');
  { const T = trait(), h = G.hero; if (T?.mark && m.mark > 0 && G.time >= h.giftAt && !h.dead) { h.giftAt = G.time + T.gap; h.stealth = Math.max(h.stealth, T.hide); } }
  const gold = Math.round(m.gold * (1 + stat('gold'))), exp = Math.round(m.exp * (1 + stat('exp')));
  book(m); G.mons.splice(G.mons.indexOf(m), 1); G.gold += gold; G.exp += exp * expUp(G.lv); if (earning()) { G.haul.gold += gold; G.haul.exp += exp; }
  if (!G.hero.dead) for (const k of ['hp', 'mp']) G.hero[k] = Math.min(stat(k), G.hero[k] + stat(k) * stat(k === 'hp' ? 'killHp' : 'killMp'));
  if (gold) dropGold(G.fx, m, gold);
  show('die', m); if (!inBack) fell(m); const pop = stat('blast'), at = { x: m.x, y: m.y }; if (pop > 0) after(0.08, () => { show('연쇄 폭발', at, { r: 1.8, col: '#ff9a4a' }); for (const q of around(at, 1.8)) hurt(q, pop, { proc: true }); });   // 각인 효과: 터진 것이 또 쓰러뜨리면 이어서 터진다
  if (levelUps()) leveled();
  if (G.run?.slain) { if (m === G.boss) G.boss = null; G.run.slain(m); emit('hud'); return; }
  if (G.run) { if (m.boss) G.boss = null; if (m.boss || (!G.mons.length && !G.run.boss)) runCleared(); else if (!G.mons.length && !G.boss) spawn(true); emit('hud'); return; }
  if (m.boss) {
    const it = rollLoot(G.cls, stageLoot(G.stage, G.lv, m.boss === 2), G.job); G.boss = null;
    if (!G.hunt) { G.stage++; G.best = Math.max(G.best, G.stage); }
    const st = m.lv; emit('clear', { hunt: G.hunt }); loadStage(); if (it) gain(it); if (m.boss === 2 && Math.random() < runeChance(st, G.lv)) gainRunes(1);
    const F = m.boss === 2 && fragChance(st, G.lv); if (F) for (const k in F) if (Math.random() < F[k]) { G[k].frag++; emit('shard', { k }); }
    return;
  }
  G.kills++;
  if (G.push && G.kills >= KILLS_PER_STAGE && !G.boss) spawn(true);
  after(HUNT.back, () => { if (HUNT.count - G.mons.filter(x => !x.boss).length >= HUNT.pack[0]) spawnPack(); });
  emit('hud');
}
// 몬스터의 공격에 붙는 이상 상태. 보호막이나 회피로 막은 공격에는 걸리지 않는다
function ail(m, note) {
  const h = G.hero, A = AILMENT;
  if (m.tr.venom) { if (!(h.ven > 0)) note('중독', '#a0e04a'); h.ven = A.venomT; h.venA = m.atk / lift() * A.venom * sting(); h.venN = h.venN > 0 ? h.venN : 1; }
  if (m.tr.chill) { if (!(h.chill > 0)) note('둔화', '#9ae4ff'); h.chill = A.chillT; }
}
function updateAil(dt) {
  const h = G.hero; h.chill = Math.max(0, h.chill - dt); if (!(h.ven > 0)) return;
  h.ven -= dt; h.venN -= dt; if (h.venN > 0) return; h.venN = 1;
  const d = Math.min(Math.ceil(h.hp) - 1, reduce(h.venA, stat('def'), hitK())); if (d <= 0) return;
  h.hp -= d; G.fx.push({ t: 'txt', x: h.x, y: h.y, z: 22, s: '-' + brief(d), col: '#a0e04a', a: 0, d: 0.6 });
}
const pace = () => stat('spd') * (G.hero.chill > 0 ? 1 - AILMENT.chill : 1);
function heroHit(m) {
  const h = G.hero; if (h.dead || G.run?.wait > 0) return;
  const note = (s, col) => G.fx.push({ t: 'txt', x: h.x, y: h.y, z: 22, s, col, a: 0, d: 0.6 });
  if (Math.random() < stat('dodge')) { note('회피', '#b6f27a'); return; }
  const by = m.src || m, awe = 1 - Math.max(by.awe > 0 ? by.aweV : 0, by.weak > 0 ? by.weakV : 0);   // 권능석 위압이나 연주에 꺾인 몬스터(더 센 하나만)
  let d = reduce(m.atk / lift() * awe * rnd(0.85, 1.15) * sting() * (h.rockT > 0 ? 1 - h.rock : 1), stat('def'), hitK()); if (m.pct) d = Math.max(d, Math.round(stat('hp') * m.pct));   // 원정 던전의 기술은 아무리 단단해도 최대 체력의 이만큼은 아프다
  { const T = trait(); if (T?.counter) store(1, T.max); if (T?.store) store(d / stat('hp') * (1 + (h.tie?.gain || 0)), T.store); if (h.tie?.gain && !T?.store) { if (paintOf(G.cls, G.job)) stain(by, h.tie.gain); else muster(h.tie.gain); } }   // 보호막으로 막은 것도 센다
  const T = trait(), held = T?.block && Math.random() < T.block; if (held) { d = Math.max(1, Math.round(d * (1 - T.cut))); show('block', h, { follow: true }); }   // 탱커의 막기: 모으는 힘(반격, 심판)은 막기 전의 피해로 센다
  if (h.ward > 0) { const b = Math.min(h.ward, d); h.ward -= b; d = Math.round(d - b); if (d <= 0) note('막음', POWERS.ward.col); }
  if (h.shield > 0 && d > 0) { const b = Math.min(h.shield, d); h.shield -= b; d = Math.round(d - b); if (d <= 0) note('막음', '#9ac4ff'); }
  if (h.soak > 0 && h.mp > 0 && d > 0) { const b = Math.min(h.mp * h.soak, d); h.mp = Math.max(0, h.mp - b / h.soak); d = Math.round(d - b); note('-' + brief(b), '#6ab0ff'); }   // 마나쉴드: 체력 대신 마나가 준다
  h.hp -= d; if (m.tr && d > 0) ail(m, note);
  if (d > 0) {
    const k = d / stat('hp'), big = k >= PAIN.large ? true : k < PAIN.small ? -1 : false;
    G.fx.push({ t: 'txt', x: h.x, y: h.y, z: held ? 38 : 22, s: (held ? '막음 -' : '-') + brief(d), col: held ? '#b8d4f4' : big === -1 ? '#d89a90' : '#ff6a5a', big, a: 0, d: 0.6 }); if (big !== -1) G.shake = Math.max(G.shake, big ? 0.18 : 0.12);
  }
  if (h.hp <= 0 && !(h.reviveT > 0) && stat('revive') > 0) {   // 각인 효과: 쓰러지지 않고 버틴다
    h.hp = stat('hp') * stat('revive'); h.reviveT = RUNE.revive; h.ven = 0; show('꺼지지 않는 불씨', h, { r: 1.6, follow: true }); call(h, '되살아남', '#ffb45a'); return;
  }
  if (h.hp <= 0) {
    h.hp = 0; h.dead = 2.5; h.ven = 0; h.chill = 0; h.buffs = []; h.shield = 0; h.soak = 0; h.ward = 0; h.rockT = 0; h.stealth = 0; h.gift = 0; h.aim = null; h.tie = null; G.pets = []; G.combo = null; dropMods('buff');
    if (G.party) { h.dead = 1; call(h, '쓰러짐', '#ff6a5a'); if (!heroes().length) { if (G.run.fall?.()) return; G.run.wait = 2; G.zones = []; } return; }
    if (G.run) { const R = G.run; G.run = null; if (inBack) G.mons = []; emit('dead', { run: true }); R.fail('dead'); return; }   // 사냥터의 단계는 그대로 둔다
    const at = G.stage;
    if (G.hunt) { G.hunt = false; G.stage = Math.max(1, G.best - 1); } else G.stage = Math.max(1, G.stage - (G.boss ? 0 : 1 + Math.floor(gapOf(G.lv, at) / 3)));   // 레벨보다 많이 앞서 있으면 더 내려간다
    const gap = gapOf(G.lv, at) > 0; G.push = false; emit('dead', { gap });
  } else if (stat('thorns') > 0) hurt(m.src || m, stat('thorns'), { proc: true, back: true });
}

/* ----- 스킬 ----- */
// 노리는 적: 가장 가까운 적. 사냥터에 보스가 나와 있으면 싸우던 몬스터(h.prey)까지만 잡고 다음은 보스를 노린다. 직접 움직일 때는 보스가 공격이 닿는 거리에 있을 때만
export const target = () => {
  const h = G.hero, B = !G.run && !G.party && G.boss;
  if (B) { const p = h.prey, far = stat('range'); if (p && p !== B && p.hp > 0 && dist(p, h) <= far + 1 && G.mons.includes(p)) return p; if ((G.auto && !G.joy.on) || dist(B, h) <= far) return B; }
  if (G.run?.pick) return G.run.pick(h);
  let b = null, bd = 1e9; for (const m of G.mons) { const d = dist(m, h); if (d < bd) { bd = d; b = m; } } return b;
};
export const around = (p, r) => G.mons.filter(m => dist(m, p) <= r);
function face(t) { const h = G.hero, dx = t.x - h.x, dy = t.y - h.y; if (Math.abs(dx - dy) > 0.05) h.flip = dx - dy < 0; h.back = dx + dy < -0.05; }
// 치유, 보호막, 강화는 함께 싸우는 동료에게도 PARTY_SHARE만큼 간다. 쓴 캐릭터의 aid만큼 더 간다
const share = () => PARTY_SHARE * (1 + stat('aid'));
export const help = (fn) => { if (G.party) for (const p of G.party) if (p !== cur && !p.hero.dead) as(p, fn); };
function mend(pct, own = true, look = '치유', T = trait()) {   // look: 효과 이름. T: 치유한 캐릭터의 특성. 사제는 넘친 만큼이 보호막이 된다
  if (own) { const k = share(); help(() => mend(pct * k, false, look, T)); }
  const h = G.hero, amt = stat('hp') * pct * stat('heal'), more = h.hp + amt - stat('hp'), cap = stat('hp') * (T?.over || 0); if (more > 0 && h.ward < cap) { h.ward = Math.min(cap, h.ward + more); h.wardT = T.t; } h.hp = Math.min(stat('hp'), h.hp + amt);
  if (look) show(look, h, { follow: true }); G.fx.push({ t: 'txt', x: h.x, y: h.y, z: 26, s: '+' + brief(amt), col: '#7ccf5a', a: 0, d: 0.8 });
}
// 범위 타격. f.n이 있으면 gap초 간격으로 여러 번 터진다(p가 주인공이면 따라다닌다)
function burst(p, f, col) { const at = stays(f.name) ? { x: p.x, y: p.y } : p; blast(p, f, col, 0, at); for (let n = 1; n < (f.n || 1); n++) after(n * f.gap, () => G.hero.dead || blast(p, f, col, n, at)); }   // at: 그림의 자리. 쓴 자리에 남는 것은 움직여도 처음 자리에 이어 그린다
// 떨어지거나 모이는 그림을 먼저 보이고, 땅에 닿는 순간 피해를 준다. m이 있으면 떨어지는 동안 그 적을 따라가 빗나가지 않는다
function plunge(name, p, f, col, m) {
  const d = fallOf(name), at = d > 0.3 && m || p; if (d) { show(name, at, { r: f.r, col, drop: true, d, of: f.n || 1 }); G.fx.at(-1).follow = at; }
  after(d || 0.3, () => burst({ x: at.x, y: at.y }, f, col));
}
function blast(p, f, col, n = 0, at = p) {
  show(f.name, at, { r: f.r, col, n, of: f.n || 1, follow: p === G.hero && !stays(f.name) }); G.shake = Math.max(G.shake, f.heavy ? 0.45 : 0.2);
  const L = around(p, f.r), o = f.els ? { ...f, el: MIX[n % 3] } : f; for (const m of L) hurt(m, f.mul, o); if (!L.length) return;
  if (f.fillFoe) muster(f.fillFoe * L.length); if (f.lightFoe) muster(f.lightFoe * L.length); if (f.sipFoe) drink(stat('hp') * f.sipFoe * L.length); if (f.hitPct) mend(f.hitPct, true, '');
}
/* ----- 연계: 앞 스킬을 쓰고 LINK_T초 안에 다음 스킬을 쓰면 link 효과가 붙는다. 사이에 다른 스킬을 써도 끊기지 않는다 -----
   앞 스킬만 칸에 있으면 배운 다음 스킬은 칸에 없어도 저절로 이어 나간다(자동 사냥이 꺼져 있어도). G.combo는 이어지는 중인 연계들 [{ id 방금 쓴 스킬, t 남은 시간, n 몇 번째 }]이고, 서로 다른 연계를 잇달아 눌러도 모두 이어진다.
   무엇이 무엇에 이어지는지는 js/links.js에 있고, 스킬의 from이 앞 스킬의 id다(prev는 스킬트리에서 먼저 배울 것) */
const nextLink = (id) => Object.values(skillMap).find(s => s.from === id);
const comboOf = (s) => s?.from && G.combo?.find(c => c.id === s.from);
export const linked = (s) => !!comboOf(s);
export const trails = (s) => !!s?.from && rankOf(s.id) > 0 && rankOf(s.from) > 0 && (G.bar.includes(s.from) || trails(skillMap[s.from]));   // 앞 스킬을 따라 저절로 나가는 연계 스킬인지. 칸에 없어도 된다
export const used = () => Object.values(skillMap).filter(s => s.kind === 'a' && (G.bar.includes(s.id) || trails(s)));   // 지금 쓰고 있는 액티브: 칸에 있는 것과 저절로 이어지는 연계
export const leads = (s) => { const n = s && nextLink(s.id); return !!n && !G.bar.includes(n.id) && trails(n) && (linked(n) || leads(n)); };   // 칸에 없는 다음 스킬이 지금 이어지는 중인지(칸을 빛나게 한다)
export const opens = (s) => { const n = s && nextLink(s.id); return !!n && rankOf(n.id) > 0; };   // 쓰면 배운 연계 스킬이 이어지는 스킬인지
// 자동 사냥에서 지금 쓸 액티브 순서. 연계 스킬은 순서가 맞을 때까지 아껴 두고, 연계에 쓸 마나를 남긴다
const ordOf = (s) => s.rune ? 9 : s.tier;
function autoOrder() {
  const h = G.hero, cd = (s) => G.cd[s.id] || 0, list = [...Object.values(skillMap).filter(s => !G.bar.includes(s.id) && trails(s)), ...G.bar.map(skillOf)].filter(s => s && !G.mute?.includes(s.id)).reverse().sort((a, b) => (b.fx.type === 'heal') - (a.fx.type === 'heal') || isBuff(b) - isBuff(a) || (isBuff(a) ? 0 : ordOf(b) - ordOf(a))), on = (s) => s && list.includes(s) ? s : null;   // 회복, 버프, 공격 순서. 공격은 높은 차수에서 시작하는 것부터 쓴다: 연계가 길어 다 쓰기 전에 센 것이 다시 차면 센 것이 먼저다
  const waits = (G.combo || []).map(c => { const s = on(nextLink(c.id)); return s && cd(s) < c.t ? s : null; }).filter(Boolean), need = waits.reduce((a, s) => a + mpOf(s), 0), wait = waits.length > 0;   // 지금 이어 쓸 것
  const ok = list.filter(s => {
    if (waits.includes(s) || (s.from && on(skillMap[s.from]))) return false;   // 연계 스킬은 앞 스킬부터 쓴다
    if (wait && s.fx.type !== 'heal' && h.mp - mpOf(s) < need) return false;
    const b = on(nextLink(s.id)); if (!b) return true; if (waits.some(x => cd(x) < 0.7)) return false;   // 곧 이어 쓸 것이 있으면 그것부터. 한참 뒤에 차는 것이면 그사이 다른 연계를 시작한다
    if (cd(b) > s.cd * (1 - stat('cdr'))) return true;   // 다음 것이 한참 남았으면 그동안 한 번 더 쓴다(처음 스킬은 금방 다시 찬다)
    for (let c = on(nextLink(b.id)); c; c = on(nextLink(c.id))) if (cd(c) >= LINK_T) return cd(c) > s.cd * (1 - stat('cdr'));
    return cd(b) < LINK_T - 1 && h.mp >= mpOf(s) + mpOf(b);   // 끝까지 이어 쓸 수 있을 때 시작한다
  });
  return [...waits, ...ok];
}
// 켜져 있는 버프의 남은 시간(초). 꺼져 있으면 0
export function buffLeft(s) {
  const h = G.hero, t = s.fx.type; return t === 'buff' ? h.buffs.find(b => b.name === s.name)?.t || 0 : t === 'shield' ? s.fx.soak ? h.soak > 0 ? h.soakT : 0 : h.shield > 0 ? h.shieldT : 0 : t === 'summon' || s.fx.spirit ? G.pets.find(p => p.name === s.name)?.t || 0 : 0;
}
// 강화와 연주를 걸고 동료에게도 나눈다
function cheer(name, t, f) {
  const n = share(), v = { ...f }, h = G.hero; if (f.song) for (const k in BUFF_KEYS) if (v[k]) v[k] *= 1 + stat('song');
  addBuff(name, t, v); help(() => addBuff(name, t, { song: f.song, ...Object.fromEntries(Object.keys(BUFF_KEYS).map(k => [k, (v[k] || 0) * n])) }, h));
}
/* 세 번째 패시브(js/data.js의 CHAIN): 연계를 이을 때 벌어지는 일 */
// 이어 쓴 스킬을 쓰기 전에 바꾼다. last: 뒤에 이어질 배운 스킬이 없는지
function forge(f, last) {
  f.mul *= (1 + stat('link')) * (last ? 1 + stat('cFin') : 1); const c = stat('cCrit'); if (c) f.crit = (f.crit || 0) + c;
  f.wide = 1 + stat('cWide'); if (f.r) f.r *= f.wide; f.exec = stat('cExec'); f.fresh = stat('cFull');
}
// 이어 쓴 뒤에 일어나는 일
function chained(f, t) {
  const h = G.hero, v = (k) => stat(k); let x;
  for (const k in CHAIN) if (CHAIN[k].buff && (x = v(k))) addBuff(CHAIN[k].buff[1], CHAIN_T, { [CHAIN[k].buff[0]]: x });
  if (x = v('cSure')) h.sure = Math.round(x); if (x = v('cTwin')) h.twin = Math.round(x); if (x = v('cStrike')) h.strike = x;
  const rush = (s) => { for (const k in G.cd) G.cd[k] = Math.max(0, G.cd[k] - s); };
  if (x = v('cHaste')) rush(x); if (x = v('cCrew')) { rush(x); help(() => rush(x)); }
  if (x = v('cCrewMp')) { const fill = () => { G.hero.mp = Math.min(stat('mp'), G.hero.mp + stat('mp') * x); }; fill(); help(fill); }
  if (x = v('cHits')) { const H = CLASSES[G.cls].hits; if (H) after(fallOf(f.name) + 0.35, () => { h.hits = Math.min(H.max, h.hits + Math.round(x)); h.hitsT = H.t; }); }
  if (x = v('cStay')) for (const p of G.pets) p.t += x;
  if (x = v('cPet')) for (const p of G.pets) { const q = t && t.hp > 0 ? t : G.mons.find(m => dist(m, p) < 6); if (q) petHit(p, q, x); }
  if (x = v('cHeal')) { const T = trait(), p = G.party && G.party.filter(p => !p.hero.dead).sort((a, b) => a.hero.hp / a.hero.max - b.hero.hp / b.hero.max)[0], go = () => mend(x, false, '치유', T); if (p && p !== cur) as(p, go); else go(); }
  const at = f.at === 'self' || !t ? h : t, late = fallOf(f.name) + 0.7;
  if (x = v('cStain')) after(0.35, () => { for (const m of around(at, CHAIN.cStain.r)) if (Math.random() < x) stain(m, 1); });
  if (x = v('cAfter')) after(late, () => { const p = { x: at.x, y: at.y }; show('연계 여파', p, { r: CHAIN.cAfter.r, col: f.col || jobInfo().fx }); for (const m of around(p, CHAIN.cAfter.r)) hurt(m, x, { proc: true, sk: true }); });
}
export function cast(id) {
  const s = skillMap[id], h = G.hero; if (!s || !rankOf(id) || h.dead || G.cd[id] > 0 || h.mp < mpOf(s)) return false;
  const was = comboOf(s), link = !!was, f = { ...fxAt(s, rankOf(id), link), skill: true, name: s.name, heavy: grand(s) }, t = target(), nth = link ? was.n + 1 : 1; if (link) forge(f, !opens(s));
  const hits = f.burst ? h.hits : 0; if (hits) for (const k of ['mul', 'pct']) if (f[k]) f[k] *= 1 + f.burst * hits;   // 모은 연타를 터뜨린다
  const big = bigHit(s); if (big && trait().counter) f.mul *= 1 + trait().counter * (1 + stat('trait')) * h.gift;
  const power = s.rune ? mustered(t) : 0; if (s.rune) tune(f, power, t);
  const blood = bloodFor(f); if (blood) f[f.mul ? 'mul' : 'atk'] *= 1 + f.bloodUp;
  const col = f.col || jobInfo().fx, reach = Math.max(stat('range') * 1.25, 1.6);
  if (f.type === 'heal') { mend(f.pct, true, !s.rune && drawn(s.name) ? s.name : undefined); if (s.rune) show(s.name, h, { r: 1.4, follow: true }); }
  else if (f.type === 'buff') { cheer(s.name, f.dur, f); if (f.stealth) h.stealth = f.stealth; show(s.name, h, { r: 1.5, col, follow: true }); }
  else if (f.type === 'aoe' && f.at === 'self') { if (!around(h, f.r).length) return false; if (f.pct) mend(f.pct); if (fallOf(s.name)) plunge(s.name, { x: h.x, y: h.y }, f, col); else burst(h, f, col); }
  else if (f.type === 'shield') { const own = shieldOf(f), n = share(), give = f.by && own / swell(G.lv) * n; if (f.soak) { h.soak = f.soak; h.soakT = f.dur; } else { h.shield = own; h.shieldT = f.dur; } help(() => { const q = G.hero; q.shield = Math.max(q.shield, give ? give * swell(G.lv) : stat('hp') * f.pct * n); q.shieldT = f.dur; }); show(s.name, h, { r: 1.4, col, follow: true }); }
  else if (f.type === 'summon') { if (f.spirit) spirit(s.name, f, f.dur, f.mul); else bring(s.name, f.n, { pet: f.pet, t: f.dur, mul: f.mul, slow: f.slow, paint: f.paint, dot: f.dot, dotT: f.dotT, ail: f.ail }); show(s.name, h, { r: 1.8, col }); }
  else {
    if (!t) return false; const d = dist(t, h);
    if (f.type === 'dash') { if (d > 6 || !clearLine(G.world, h.x, h.y, t.x, t.y)) return false; const k = Math.max(0, d - 0.8) / (d || 1); G.fx.push({ t: 'line', by: cur, x: h.x, y: h.y, x2: t.x, y2: t.y, col, look: 'dash', a: 0, d: 0.3 }); face(t); show(s.name, t, { col }); h.x += (t.x - h.x) * k; h.y += (t.y - h.y) * k; hurt(t, f.mul, f); }
    else if (d > reach) return false;
    else if (f.type === 'hit') { const d = fallOf(s.name); if (d) { show(s.name, t, { col, drop: true, d, of: f.n || 1 }); G.fx.at(-1).follow = t; } for (let n = 0; n < (f.n || 1); n++) after(d + n * 0.09, () => { if (t.hp > 0) show(s.name, t, { col, n, of: f.n || 1 }); hurt(t, f.mul, f); }); }
    else if (f.type === 'trap') hear(s.name, 2), G.traps.push({ who: cur, x: h.x + (t.x - h.x) * 0.6, y: h.y + (t.y - h.y) * 0.6, t: 12, arm: 0.4, f, col });
    else if (f.type === 'proj') shoot({ x: h.x, y: h.y, t, col, look: s.name, spd: 14, hit: () => { show(s.name, t, { col }); hurt(t, f.mul, f); } });
    else if (f.type === 'chain') { let p = h; for (const m of [t, ...around(t, 4 * (f.wide || 1)).filter(m => m !== t)].slice(0, f.n)) { G.fx.push({ t: 'line', by: cur, x: p.x, y: p.y, x2: m.x, y2: m.y, col, look: s.name, q: Math.random() * 99, a: 0, d: 0.35 }); if (stands3d(s.name)) show(s.name, m, { col }); else if (m === t) hear(s.name); hurt(m, f.mul, f); p = { x: m.x, y: m.y }; } }
    else if (f.type === 'aoe') { if (f.pct) mend(f.pct); const p = { x: t.x, y: t.y }; if (f.proj) shoot({ x: h.x, y: h.y, t: p, col, look: s.name, spd: 12, hit: () => burst(p, f, col) }); else { if (f.pull) pullIn(p, f.pull); plunge(s.name, p, f, col, f.pull ? null : t); } if (f.petT && !f.spirit) after(0.4, () => { const n = s.id[0] - 2; bring(s.name, 1, { pet: f.pet, side: n > 2 ? n - 1.5 : -n, far: 0.8 + 0.8 * n, fly: 13, x: (h.x + p.x) / 2, y: (h.y + p.y) / 2, t: f.petT, mul: f.mul * f.petK, paint: 1 }); }); }
    if (f.spirit) { const p = { x: (h.x + t.x) / 2, y: (h.y + t.y) / 2 }; after(0.4, () => G.hero.dead || spirit(s.name, f, f.petT, f.mul * f.petK, p)); }
    face(t);
  }
  if (hits) { h.hits = Math.floor(hits * stat('keep')); G.fx.push({ t: 'txt', by: cur, x: h.x, y: h.y, z: 46, s: `${hits}연타!`, col: '#ffb060', big: true, a: 0, d: 0.9 }); }
  if (big) release(fallOf(s.name), f);
  if (s.rune) settle(f, power, t);
  if (blood) { h.hp -= blood; G.fx.push({ t: 'txt', x: h.x, y: h.y, z: 30, s: '-' + brief(blood), col: '#ff5a5a', a: 0, d: 0.7 }); }
  if (f.guard) addBuff(isBuff(s) ? '방어 · ' + s.name : s.name, f.guardT, { def: f.guard });   // 버프류는 이름을 따로 둔다: 같은 이름이면 방금 건 강화를 지우고, 버프 줄에도 보이지 않는다
  if (f.songT) cheer(s.name, f.songT, { song: 1, ...Object.fromEntries(Object.keys(BUFF_KEYS).map(k => [k, f[k]])) });
  const n = nth; if (link) chained(f, t);
  if (link) { show('link', h, { r: 1.2 + n * 0.4, follow: true }); G.fx.push({ t: 'txt', by: cur, x: h.x, y: h.y, z: 38, s: `연계 ${n}`, col: '#ffd36a', big: true, a: 0, d: 1 }); }
  const rest = (G.combo || []).filter(c => c !== was && c.id !== id), nx = nextLink(id); if (nx) { rest.push({ id, t: LINK_T, n }); G.gcd = Math.max(G.gcd, 0.6); }   // 다음 것이 바로 겹쳐 나가지 않게 조금 띄운다
  G.combo = rest.length ? rest : null;
  const echo = !isBuff(s) && Math.random() < stat('echo'); if (echo) { show('메아리', h, { r: 1.3, follow: true }); G.fx.push({ t: 'txt', by: cur, x: h.x, y: h.y, z: 46, s: '메아리', col: '#9ae4ff', a: 0, d: 0.8 }); }
  if (f.heavy && !inBack && manual()) spot(fallOf(s.name) + ((f.n || 1) - 1) * (f.gap || 0.09) + 0.3);
  G.cd[id] = echo ? 0 : s.cd * (1 - stat('cdr')); h.mp -= mpOf(s); pose(s, f); if (castOf(s.name)) show(s.name, h, { col, cast: true, d: castOf(s.name), follow: true }); tally('skill'); emit('cast', { name: s.name }); return true;
}

// 방금 cast가 실패한 이유
export function castWhy(id) {
  const s = skillMap[id], h = G.hero, t = target(); if (!s || h.dead) return '';
  if (G.cd[id] > 0) return `${s.name}: ${Math.ceil(G.cd[id])}초 뒤에 쓸 수 있습니다`;
  if (h.mp < mpOf(s)) return `마나가 부족합니다 (${Math.floor(h.mp)}/${mpOf(s)})`;
  if (s.fx.type === 'dash' && t && dist(t, h) <= 6) return '적에게 가는 길이 막혀 있습니다';
  return s.fx.at === 'self' ? '가까이에 적이 없습니다' : '적이 너무 멉니다';
}

/* ----- 매 프레임 ----- */
function move(e, dx, dy, sp, dt) {
  const l = Math.hypot(dx, dy); if (l < 0.001) return false;
  const vx = dx / l * sp * dt, vy = dy / l * sp * dt, w = G.world; let ok = false;
  if (!blocked(w, e.x + vx, e.y)) { e.x += vx; ok = true; }
  if (!blocked(w, e.x, e.y + vy)) { e.y += vy; ok = true; }
  if (Math.abs(dx - dy) > 0.05 * l) e.flip = dx - dy < 0; e.back = dx + dy < -0.05 * l;
  return ok;
}
// 정령이 주인공 곁을 스스로 돌아다니는 것. 주인공이 걸어도 제자리 일을 하다가, 멀어지면 달려와 따라잡고 다시 제멋대로 다닌다
function roam(p, S, dt) {
  const h = G.hero, gap = dist(p, h), foe = G.mons.some(m => dist(m, h) < SPIRITS.far + 0.5), lost = foe && !G.mons.some(m => dist(m, p) < SPIRITS.far);   // lost: 싸움이 벌어졌는데 너무 멀리 있다
  if (gap > S.leash || lost) p.late = true; else if (p.late && gap < SPIRITS.near) { p.late = false; p.spot = null; p.rest = 0; }
  if (p.late) return move(p, h.x + S.at[0] * 0.5 - p.x, h.y + S.at[1] * 0.5 - p.y, Math.max(3.6, pace() * 1.1) + Math.max(0, gap - S.leash) * 1.5, dt);
  if (p.swing > 0) return false;   // 공격하는 동안에는 미끄러지지 않는다
  if (!p.spot) {
    if ((p.rest -= dt) > 0) return false; let best = -1;
    for (let i = 0; i < 4; i++) {   // 몇 곳을 골라 다른 정령과 가장 덜 겹치는 곳으로 간다
      const a = Math.atan2(S.at[1], S.at[0]) + rnd(-1.9, 1.9), r = rnd(1, SPIRITS.wide) * (foe ? 0.7 : 1), x = h.x + Math.cos(a) * r, y = h.y + Math.sin(a) * r, room = Math.min(9, ...G.pets.filter(q => q !== p).map(q => dist(q.spot || q, { x, y })));
      if (room > best) { best = room; p.spot = { x, y }; }
    }
    p.spot.t = dist(p, p.spot) / S.go + 0.2;
  }   // t: 벽에 막혀도 이 시간이 지나면 그만둔다
  if (dist(p, p.spot) > 0.12 && (p.spot.t -= dt) > 0 && move(p, p.spot.x - p.x, p.spot.y - p.y, S.go, dt)) return true;
  p.spot = null; p.rest = rnd(...S.rest); return false;
}
// 불러낸 것(정령, 짐승): 가까운 적에게 가서 싸우고, 적이 없으면 주인공 곁을 따른다
function updatePet(p, dt) {
  const h = G.hero, S = SPIRITS[p.el]; p.t -= dt; p.acd -= dt; care(p, dt); p.swing = Math.max(0, p.swing - dt);
  let t = null, bd = 6; for (const m of G.mons) { const d = dist(m, p); if (d < bd && dist(m, h) < 8) { bd = d; t = m; } }
  if (dist(p, h) > 9) { p.x = h.x; p.y = h.y; }
  const near = t && !(S && p.far > 1), to = near ? t : { x: h.x + p.side * 0.8, y: h.y - p.side * 0.8 }; p.moving = S && !near ? roam(p, S, dt) : dist(p, to) > (near ? p.far || 1 : 0.4) && move(p, to.x - p.x, to.y - p.y, 3.6, dt);
  if (t && bd <= (p.far || 1) + 0.1 && p.acd <= 0) {
    p.acd = S?.cd || 1; petHit(p, t);
  }
}
// 불러낸 것의 공격 한 번. k: 원래 피해에 곱하는 값
function petHit(p, t, k = 1) {
  const S = SPIRITS[p.el]; act(p, S?.cd || 1, 0.36); p.flip = t.x - p.x < t.y - p.y; p.back = t.x - p.x + t.y - p.y < 0; const o = { pet: true, aid: !!S, slow: p.slow, paint: p.paint, ...(p.dot && { dot: p.dot, dotT: p.dotT, ail: p.ail, name: p.name }) };
  if (S && p.far > 1) shoot({ x: p.x, y: p.y, t, col: ELEMENTS[p.el].col, look: 'spirit:' + p.el, spd: 11, hit: () => { for (const m of S.r ? around(t, S.r) : [t]) hurt(m, p.mul * k, o); } }); else hurt(t, p.mul * k, o);
}
// 캐릭터 한 명의 한 프레임. 파티에서는 파티원마다 한 번씩 돈다
function heroTick(dt) {
  const h = G.hero, lead = manual(), auto = G.auto || !lead; if (G.party) h.max = stat('hp');
  for (const k in G.cd) G.cd[k] = Math.max(0, G.cd[k] - dt);
  h.hp = Math.min(stat('hp'), h.hp + stat('hp') * stat('regen') * dt); h.mp = Math.min(stat('mp'), h.mp + stat('mp') * manaOf(G.cls).rate * stat('mpr') * dt);
  for (const b of h.buffs) { b.t -= dt; if (b.t <= 0) h.mods = h.mods.filter(m => !(m.src === 'buff' && m.tag === b.name)); }
  h.buffs = h.buffs.filter(b => b.t > 0);
  for (const k in G.scr) if (G.scr[k] > 0 && (G.scr[k] = Math.max(0, G.scr[k] - dt)) === 0) applyScr();
  if (h.tie) { const K = h.tie; if (K.gain && h.hits) h.hitsT = CLASSES[G.cls].hits.t; if (K.ooze && (K.at -= dt) <= 0) { K.at = 1; for (const m of around(h, 2.4)) stain(m, K.ooze); } if ((K.t -= dt) <= 0) h.tie = null; }   // 각인 버프가 도는 동안: 연타가 식지 않고, 먹이 배어든다
  if (h.hits && (h.hitsT -= dt) <= 0) h.hits = 0;
  h.shieldT -= dt; if (h.shieldT <= 0) h.shield = 0; h.soakT -= dt; if (h.soakT <= 0) h.soak = 0; h.wardT -= dt; if (h.wardT <= 0) h.ward = 0; h.rockT = Math.max(0, h.rockT - dt); h.reviveT = Math.max(0, h.reviveT - dt);
  h.stealth = Math.max(0, h.stealth - dt); G.potT = Math.max(0, G.potT - dt);
  if (auto) { if (h.hp < stat('hp') * 0.35) useItem('hp'); if (h.mp < stat('mp') * 0.15) useItem('mp'); }   // 자동일 때는 물약도 알아서 마신다
  if (G.combo) { for (const c of G.combo) c.t -= dt; if (G.combo.some(c => c.t <= 0)) { G.combo = G.combo.filter(c => c.t > 0); if (!G.combo.length) G.combo = null; } }
  const T = trait(); if (T?.sip) h.sip = Math.min(T.sip, h.sip + T.sip * dt);
  if (h.gift && (h.giftT -= dt) <= 0) { h.gift = 0; h.aim = null; }
  h.acd -= dt; h.swing = Math.max(0, h.swing - dt); G.gcd -= dt; if (h.caged) { h.moving = false; h.ready = false; return; }   // 수정에 갇혀 움직이지 못한다(js/deep.js의 cage)

  const t = target(), range = stat('range'); let go, d = t ? dist(t, h) : 99; h.moving = false; h.ready = false;
  if (lead && G.joy.on) { const j = G.joy; h.moving = move(h, j.x + 2 * j.y, 2 * j.y - j.x, pace(), dt); }   // 화면 방향 → 맵 방향
  else if (auto && G.party && sidestep(dt)) h.moving = true;
  else if (auto && G.run?.go && (go = G.run.go(h, lead))) { if (dist(go, h) > (go.near || 0.25)) h.moving = walk(h, go, dt); }   // 원정 던전: 발판, 다음 방, 앞서가는 동료를 따라간다
  else if (auto && t && d > range * 0.9) {
    h.pathT -= dt; h.turn = Math.max(0, (h.turn || 0) - dt);
    if (!h.turn && clearLine(G.world, h.x, h.y, t.x, t.y)) h.step = t;
    else if (h.pathT <= 0 || !h.step) { h.pathT = 0.25; h.step = nextStep(G.world, h.x, h.y, t.x, t.y); }
    if (h.step) h.moving = move(h, h.step.x - h.x, h.step.y - h.y, pace(), dt);
    if (!h.moving && h.step === t) { h.turn = rnd(0.6, 2); h.pathT = 0; }   // 곧장 가는 길이 모서리에 걸려 멈췄으면 잠깐 칸을 따라 돌아간다. 같은 모서리를 되풀이하지 않게 시간을 바꿔 가며
  }
  if (t && d <= range && !h.moving) {
    face(t); h.ready = true; h.prey = t;   // ready: 곧 때릴 수 있어 무기를 당긴다(js/render.js)
    if (h.acd <= 0) { h.acd = stat('aspd'); act(h, h.acd); const v = stat('venom'), k = 1 + h.strike, twin = h.twin > 0, o = { basic: 1, ...(h.sure > 0 && { sure: 1 }), ...(v && { dot: v, dotT: 3, name: '독', ail: 'poison' }), ...(paintOf(G.cls, G.job) && { paint: 1 }), ...(h.tie?.ring && { el: MIX[h.tie.n++ % 3] }) }; h.strike = 0; h.sure = Math.max(0, h.sure - 1); h.twin = Math.max(0, h.twin - 1); const loose = (k) => shoot({ x: h.x, y: h.y, t, col: jobInfo().fx, look: jobInfo().shot || '', el: G.inf.on, spd: 16, hit: () => hurt(t, k, o) }); if (range > 2) { if (!inBack && manual()) heard.swing |= 1; loose(k); if (twin) after(0.1, () => loose(1)); } else hurt(t, k, o); }
  }
  if (t && G.gcd <= 0) {   // 버프와 이어지는 연계 스킬은 자동 사냥이 꺼져 있어도 저절로 쓴다
    const order = autoOrder(), saved = (s) => order.some(o => o !== s && o.fx.taunt && !o.link && (G.cd[o.id] || 0) < t.tnt - G.time);   // 도발이 끊기기 전에 쓸 수 있는 다른 도발이 있는지
    for (const s of order) {
      const f = s.fx; if (!auto && !isBuff(s) && !linked(s)) continue;
      if (f.taunt && G.party && !linked(s) && t.foc === h && t.tnt > G.time + 1 && !saved(s)) continue;   // 이미 나를 노리고 있으면 도발이 끊길 때까지 하나는 아껴 둔다
      if (f.burst && f.mul && !linked(s) && h.hits < CLASSES[G.cls].hits.max * 0.8) continue;   // 연타가 쌓일 때까지 아껴 둔다
      if (f.wait && mustered(t) < f.wait) continue;   // 힘이 모일 때까지 아껴 둔다
      if (f.type === 'heal' && h.hp > stat('hp') * 0.6 && !(T?.over && d < 5 && h.ward <= 0 && h.mp > stat('mp') * 0.6) && !(G.party && G.party.some(p => !p.hero.dead && p.hero.hp < p.hero.max * 0.6))) continue;
      if (f.type === 'buff' && (d > 5 || buffLeft(s) > 1)) continue;   // 끊기기 직전에 다시 쓴다
      if (f.type === 'shield' && (f.by === 'mp' ? d > 6 : d > 3 || h.shield > 0)) continue;   // 마나로 만드는 보호막은 남아 있어도 새로 채운다
      if (f.type === 'summon' && (d > 8 || buffLeft(s) > 0)) continue;
      if (f.spirit && buffLeft(s) > 1) continue;   // 나타나며 때리는 정령은 떠나기 직전에 다시 부른다
      if (f.type === 'trap' && G.traps.length > 1) continue;
      if (f.type === 'dash' && range > 2) continue;   // 원거리 직업은 일부러 붙지 않는다
      if (cast(s.id)) { G.gcd = 0.6; break; }
    }
  }
}
function walk(h, p, dt) {   // p까지 길을 찾아 걷는다
  if (clearLine(G.world, h.x, h.y, p.x, p.y)) h.step = p; else if ((h.pathT -= dt) <= 0 || !h.step) { h.pathT = 0.2; h.step = nextStep(G.world, h.x, h.y, p.x, p.y); }
  return !!h.step && move(h, h.step.x - h.x, h.step.y - h.y, pace(), dt);
}
// 파티의 자동 전투: 바닥 예고를 보고 조금 뒤에(REACT) 움직인다. 나눠 맞는 원과 고리의 가운데에는 들어가고, 나머지에서는 가장 가까운 바깥으로 나온다
const REACT = 0.35;
function sidestep(dt) {
  const h = G.hero, go = G.zones.find(z => z.share && z.t > REACT);
  if (go) return dist(go, h) > go.r * 0.6 && move(h, go.x - h.x, go.y - h.y, pace(), dt);
  const z = G.zones.find(z => !z.share && z.t > REACT && inZone(z, h, 0.2)); if (!z) return false;
  if (z.flee) { const q = z.flee(h); return dist(q, h) > 0.2 && walk(h, q, dt); }   // 모양이 따로 있는 예고는 갈 곳도 스스로 정한다
  let a = Math.atan2(h.y - z.y, h.x - z.x) + (dist(z, h) < 0.3 ? h.who.i * 1.6 : 0); const f = h.flip, b = h.back;
  if (z.hole && !(z.band && z.r - dist(z, h) < dist(z, h) - z.hole && z.r < z.band)) a += Math.PI;   // 고리는 안쪽으로. 바깥도 안전한 고리(band: 방의 반지름)면 가까운 쪽으로
  if (z.arms) { const o = armOff(z, h), c = Math.atan2(h.y - z.y, h.x - z.x) - o + (o < 0 ? -1 : 1) * Math.PI / z.arms, r = Math.max(dist(z, h), (z.w + 0.25) / Math.sin(Math.PI / z.arms)); a = Math.atan2(z.y + Math.sin(c) * r - h.y, z.x + Math.cos(c) * r - h.x); }   // 가까운 두 갈래의 한가운데로
  if (z.arms === 1) a = z.ang + (armOff(z, h) < 0 ? -1 : 1) * Math.PI / 2;   // 한 줄이면 옆으로 비킨다
  for (const k of [0, 0.7, -0.7, 1.4, -1.4]) if (move(h, Math.cos(a + k), Math.sin(a + k), pace(), dt)) { h.flip = f; h.back = b; return true; }
  return false;
}
// 몬스터가 노리는 상대. 파티에서는 2.5초마다 가까운 쪽으로 고르고, 도발(스킬의 taunt)에 맞으면 그동안은 쓴 캐릭터만 노린다
function focus(m) {
  if (!G.party) return G.hero; if (m.foc && !m.foc.dead && m.foc.stealth <= 0 && m.focT > G.time) return m.foc;
  let b = null, bd = 1e9; for (const h of heroes()) { const d = dist(m, h) + (h.stealth > 0 ? 50 : 0); if (d < bd) { bd = d; b = h; } }
  m.foc = b; m.focT = G.time + 2.5; return b;
}
function apart(L) {   // 서로 겹치지 않게
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 0.01;
    if (l < 0.7) { const p = (0.7 - l) / 2 * 0.5, w = G.world; if (!blocked(w, a.x - dx / l * p, a.y - dy / l * p)) { a.x -= dx / l * p; a.y -= dy / l * p; } if (!blocked(w, b.x + dx / l * p, b.y + dy / l * p)) { b.x += dx / l * p; b.y += dy / l * p; } }
  }
}
export function update(dt) {
  if (earning()) earn(dt);
  G.time += dt; const h = G.hero;
  G.shake = Math.max(0, G.shake - dt * 2.5);
  const due = G.timers.filter(x => (x.t -= dt) <= 0); G.timers = G.timers.filter(x => x.t > 0);
  { const w = G.mons; for (const x of due) if (G.mons === w) x.fn(); }   // 단계가 바뀌면 mons가 새 배열이 된다
  for (const f of G.fx) f.a += dt; G.fx = G.fx.filter(f => f.a < f.d || f.drop && (f.late = (f.late || 0) + dt) <= 0.02 && (f.a = f.d - 1e-4, true));   // 떨어지던 것은 맞는 그림이 나올 때까지 한 프레임 더 둬야 깜박이지 않는다
  if (h.dead && !G.party) { h.dead -= dt; if (h.dead <= 0) { h.dead = 0; h.hp = stat('hp'); h.mp = stat('mp'); Object.assign(h, G.world.start); loadStage(true); } return; }
  if (updateRun(dt)) return;
  each(() => heroTick(dt));
  for (const s of G.shots) {
    const dx = s.t.x - s.x, dy = s.t.y - s.y, l = Math.hypot(dx, dy), v = s.spd * dt;
    if (l <= v || (s.t.hp !== undefined && s.t.hp <= 0)) { s.done = true; if (!(s.t.hp <= 0)) as(s.who, s.hit); } else { s.x += dx / l * v; s.y += dy / l * v; }
  }
  G.shots = G.shots.filter(s => !s.done);

  for (const p of G.traps) { p.t -= dt; p.arm -= dt; if (p.arm <= 0 && around(p, 0.9).length) { p.t = 0; as(p.who, () => blast(p, p.f, p.col)); } }
  G.traps = G.traps.filter(p => p.t > 0);
  each(() => { for (const p of G.pets) updatePet(p, dt); G.pets = G.pets.filter(p => p.t > 0); });

  updateZones(dt); each(() => updateAil(dt)); if (h.dead && !G.party) return;
  const chase = HUNT.chase[Math.min(2, Math.floor(G.stage / 15))], far = G.run || G.mons.length <= chase ? null : new Set(G.mons.filter(m => !m.boss).map(m => [dist(m, G.hero), m]).sort((a, b) => a[0] - b[0]).slice(chase).map(x => x[1]));   // 사냥터에서 덤비지 않고 기다리는 몬스터
  for (const m of [...G.mons]) {   // 반격이나 지속 피해로 도중에 쓰러질 수 있어 복사본을 돈다
    for (const x of m.dots) { x.t -= dt; x.n -= dt; if (x.n <= 0) { x.n += 1; as(x.who, () => hurt(m, x.mul, { tick: true, sk: x.sk, col: x.col, aid: x.aid })); if (m.hp <= 0) break; } }
    if (m.hp <= 0 || !G.mons.includes(m)) continue;
    m.dots = m.dots.filter(x => x.t > 0); m.vuln = Math.max(0, m.vuln - dt); m.weak = Math.max(0, m.weak - dt); m.mark = Math.max(0, m.mark - dt); m.elT = Math.max(0, m.elT - dt); if (m.paint && (m.paintT -= dt) <= 0) m.paint = 0;
    m.rend = Math.max(0, (m.rend || 0) - dt); m.cold = Math.max(0, (m.cold || 0) - dt); m.flash -= dt; m.acd -= m.cold > 0 ? dt * (1 - m.coldV) : dt; m.awe = Math.max(0, (m.awe || 0) - dt); m.slow = Math.max(0, m.slow - dt);
    if (m.sleep || m.guard) continue;
    if (m.stun > 0) { m.stun -= dt; if (m.stun <= 0) m.stunA = ''; continue; }
    const h = focus(m); if (!h) break;
    const dm = dist(m, h), sp = m.spd * (m.slow > 0 ? 0.4 : 1), hit = m.hit;
    if (m.root > 0) { m.root -= dt; continue; }   // 기술을 준비하는 동안 멈춘다
    if (m.def2 && h.stealth <= 0 && dm < 7 && (m.scd -= dt) <= 0) { m.scd = m.def2.cd; bossSkill(m); continue; }
    if (h.stealth <= 0 && dm < (m.boss ? 30 : 5.5) && !far?.has(m)) {
      const T = m.tr, shot = !m.def2 && T.shot, reach = shot && dm <= shot.r && clearLine(G.world, m.x, m.y, h.x, h.y) ? shot.r : hit;
      m.chg -= dt; m.dash = Math.max(0, m.dash - dt);
      if (T.charge && !m.def2 && m.chg <= 0 && dm > CHARGE.min && dm < CHARGE.max && clearLine(G.world, m.x, m.y, h.x, h.y)) { m.chg = CHARGE.cd; m.root = CHARGE.wait; m.dash = CHARGE.t; m.acd = 0; continue; }   // 웅크리기 → 돌진
      if (dm > reach * 0.85) move(m, h.x - m.x, h.y - m.y, m.dash > 0 ? CHARGE.spd * (m.slow > 0 ? 0.4 : 1) : sp, dt);
      if (dm <= reach && m.acd <= 0) {
        m.acd = m.cdm = reach > hit ? SHOT_CD : 1.2; m.flip = (h.x - m.x) - (h.y - m.y) < 0; m.back = (h.x - m.x) + (h.y - m.y) < -0.05;
        yell(m, 'hit');
        if (reach > hit) shoot({ x: m.x, y: m.y, t: h, col: shot.col, look: '', spd: 7, who: h.who, foe: 1, hit: () => heroHit(m) });
        else if (m.dash > 0) { m.dash = 0; as(h.who, () => heroHit({ ...m, atk: m.atk * CHARGE.mul, src: m })); } else as(h.who, () => heroHit(m));
      }
    } else {
      m.wt -= dt; if (m.wt <= 0) { m.wt = rnd(1.5, 4); m.wx = m.x + rnd(-2, 2); m.wy = m.y + rnd(-2, 2); }
      if (Math.hypot(m.wx - m.x, m.wy - m.y) > 0.2) move(m, m.wx - m.x, m.wy - m.y, sp * 0.4, dt);
    }
  }
  apart(G.mons); if (G.party) { apart(heroes()); if (h.dead) { const i = G.party.findIndex(p => !p.hero.dead); if (i >= 0) takeLead(i); } }   // 조작하던 캐릭터가 쓰러지면 다음 캐릭터로
}

/* ----- 꺼 둔 동안의 보상 ----- */
// 사냥터에서 자동 사냥으로 버는 속도를 잰다. 오래된 것은 절반씩 잊어서 지금의 세기를 따라간다
const earning = () => G.auto && !G.run && !G.party && !inBack;
function earn(dt) { const H = G.haul; if ((H.t += dt) >= AWAY.span) for (const k in H) H[k] /= 2; }
function earnRate() {   // 1초에 버는 경험치와 골드
  const H = G.haul; if (H.t >= AWAY.trust) return { exp: H.exp / H.t, gold: H.gold / H.t };
  const s = monStat(Math.max(1, G.stage)), g = AWAY.guess(Math.max(1, G.stage)); return { exp: s.exp * g.exp * (1 + stat('exp')), gold: s.gold * g.gold * (1 + stat('gold')) };
}
export function offlineReward(sec) {
  sec = Math.min(sec, AWAY.max); if (!(sec >= AWAY.min)) return null;
  const r = earnRate(), gold = Math.round(sec * r.gold * AWAY.share), exp = Math.round(sec * r.exp * AWAY.share), kills = sec / 6;   // kills: 도감과 업적에만 쓴다
  const l = monsOf(Math.max(1, G.stage)); if (l.map(k => count(k, Math.floor(kills * CODEX.away / l.length))).some(Boolean)) keepPools(applyLab);
  G.gold += gold; G.exp += exp; if (levelUps(false) && !G.hero.dead) leveled(); total('kill', Math.round(kills * 0.5));   // 업적에만 센다. 일일 임무는 켜 두고 한다
  return { sec, gold, exp };
}

