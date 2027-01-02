// 모의 전투용 캐릭터: 추천 능력치, 고르게 배운 스킬, 11칸 모두 같은 등급의 장비. raid.mjs와 rush.mjs가 함께 쓴다
import * as D from '../js/data.js';
import * as I from '../js/items.js';
// 그 레벨쯤 키웠을 페어리와 길드 연구
const fg = (lv) => lv < 65 ? 1 : lv < 100 ? 2 : lv < 180 ? 3 : lv < 260 ? 4 : 5;
export const GROW = (lv) => ({ fairy: [fg(lv), Math.min(D.FAIRY.perG * (fg(lv) + 1), Math.round(lv * 0.5))], lab: Math.min(D.LAB.max, Math.round(lv / 8)), pow: lv < 60 ? -1 : lv < 80 ? 1 : lv < 110 ? 2 : lv < 180 ? 3 : lv < 260 ? 4 : 5 });   // pow: 권능석 등급. 없으면 -1
// 낄 각인석: 부를 때 rune=1,5 runelv=레벨을 적으면(번호는 그 계열의 몇째 돌인지. js/runes.js에 적힌 순서이고 1~4가 스킬, 5~8이 효과) 열린 칸만큼 앞에서부터 낀다. 적지 않으면 없이 싸운다
const RN = (process.argv.find(x => x.startsWith('rune=')) || '').slice(5).split(',').filter(Boolean), RL = +(process.argv.find(x => x.startsWith('runelv=')) || 'runelv=3').slice(7);
function rune(s) { const on = D.RUNE.at.map((v, i) => s.lv >= v && D.runesOf(s.cls)[RN[i] - 1] || null); s.rune = { own: Object.fromEntries(on.filter(Boolean).map(id => [id, [RL, 0]])), on, dust: 0, frag: 0, seen: 4, swap: [] }; for (const id of on) if (id && D.runeOf(id, s.job).skill) { const [a, z] = D.slotsFor(D.runeSkill(id, s.job)), i = s.bar.findIndex((v, k) => !v && k >= a && k < z); s.bar[i < 0 ? z - 1 : i] = D.runeKey(id); } return s; }   // 칸이 가득하면 맨 뒤의 것을 내린다
// 세트 장비: 부를 때 set=fit을 적으면 저마다 역할에 맞는 세트를, set=세트 이름이면 모두 그 세트를 11칸에 낀다(등급은 gear와 상관없이 Legendary. setg=5면 Mythic, 6이면 Divine)
const SET = (process.argv.find(x => x.startsWith('set=')) || '').slice(4), SETG = +(process.argv.find(x => x.startsWith('setg=')) || 'setg=4').slice(5);
// 옵션: 부를 때 opt=top을 적으면 옵션 다시 뽑기로 좋은 옵션만, 모두 가장 높은 값으로 맞춘 장비를 낀다(끝까지 키운 것)
const TOP = process.argv.includes('opt=top'), LIKE = ['atk', 'sdmg', 'cdmg', 'crit', 'aspd', 'cdr', 'hp', 'def', 'mpr', 'mp', 'bolt', 'burn', 'ls', 'frost', 'gold', 'exp'];
function best(it) { const far = (lo, hi) => Math.abs(lo) > Math.abs(hi) ? lo : hi, put = (l, all) => all.sort((a, b) => LIKE.indexOf(a[0]) - LIKE.indexOf(b[0])).slice(0, l.length); it.opts = put(it.opts, (I.isAcc(it.slot) ? D.ACC_OPTS : D.OPTS).map(([s, , lo, hi]) => [s, far(lo, hi) * (D.GEAR[it.slot].opt || 1)])); if (it.fx) it.fx = put(it.fx, Object.entries(D.EFFECTS).map(([id, e]) => [id, e.hi * D.SPECIAL.k[it.g]])); }
// 날개: 부를 때 wing=종류:등급(flame:5. 등급은 4 Legendary, 5 Mythic, 6 Divine, 적지 않으면 Legendary)을 적으면 모두 그 날개를 단다
const WG = (process.argv.find(x => x.startsWith('wing=')) || '').slice(5).split(':'), WEAR = (lv) => WG[0] ? { eq: I.makeWing(WG[0], D.raidGearLv(Math.max(50, lv)), +WG[1] || D.SET_GRADE), own: [WG[0]], on: WG[0] } : {};
// 무기 속성: 부를 때 inf=fire:20(속성:단계)을 적으면 모두 그 속성을 입힌다
const IN = (process.argv.find(x => x.startsWith('inf=')) || '').slice(4).split(':'), INF = () => { const s = D.newInfuse(); if (IN[0]) { s.on = IN[0]; s.lv[IN[0]] = +IN[1] || D.INFUSE.max; } return s; };
export function hero(cls, lv, job, gr, enh = 0.6, { bare = false, EL = 'fire' } = {}) {
  const c = D.CLASSES[cls], a = { str: 0, con: 0, dex: 0, int: 0, wis: 0 }, tier = D.TIER_LV.filter(l => lv >= l).length - 1, rec = D.recOf(cls, job, tier), sum = Object.values(rec).reduce((x, y) => x + y); for (const k in rec) a[k] = Math.floor((lv - 1) * D.POINTS_PER_LV * rec[k] / sum);
  const sk = {}; let sp = lv + D.SP_JOB * tier;   // 처음부터 배운 스킬 하나까지 센 포인트
  const all = D.allSkills(cls, job, tier).filter(s => s.lv <= lv).reverse(); for (const s of all) sk[s.id] = 1; sp -= all.length; for (const s of all) while (sp > 0 && sk[s.id] < 5) { sk[s.id]++; sp--; }
  const eq = I.newEq(), set = SET === 'fit' ? D.fitSet(cls, job) : D.SETS[SET] ? SET : ''; for (const p of D.PLACES) { eq[p.id] = I.makeItem(cls, p.slot, lv, set ? SETG : gr, lv, job); if (set) eq[p.id].set = set; if (TOP) best(eq[p.id]); } const e = I.newEnh(); for (const k in e) e[k] = Math.floor(D.ENH.cap(lv) * enh);
  // 이어지는 연계 스킬은 칸에 없어도 나가니 올리지 않는다
  const act = all.filter(s => s.kind === 'a'), fill = (l, n) => Array.from({ length: n }, (_, i) => l[i]?.id || null), bar = [...fill(D.bestBar(cls, job, tier, sk).map(id => ({ id })), D.SLOTS), ...fill(act.filter(D.isBuff), D.BUFFS)];
  const pow = D.newPow(), pg = bare ? -1 : GROW(lv).pow; if (pg >= 0) { pow.on[0] = ['thunder', pg]; if (lv >= D.POW.at[1]) pow.on[1] = ['ward', pg]; }
  return rune({ rush: D.newRush(), ent: D.newEntry(), tl: D.newTitles(), inf: INF(), haul: D.newHaul(), wing: { ...D.newWing(), ...WEAR(lv) }, pow, tp: D.newTemple(), day: D.newDay(), title: '', fit: '', v: 99, t: Date.now(), cls, lv, exp: 0, gold: 0, stage: 5, best: 5, push: true, auto: true, attr: a, pts: 0, eq, enh: e, inv: [], hunt: false, bag: { hp: 5, mp: 5, atkS: 0, defS: 0, stone: 0 }, job, tier, sk, sp, bar, tower: 0, gem: D.newGems(), elem: Object.fromEntries(Object.keys(D.ELEMENTS).map(k => [k, 0])), dg: { day: '', n: {}, best: {}, auto: false, skip: '' }, fairy: bare ? D.newFairy() : { on: EL, own: { [EL]: GROW(lv).fairy } } });
}
// 업적, 칭호, 장비·수집 도감: 그 레벨쯤 키웠을 만큼 채운다. 칭호는 team의 캐릭터가 얻는다. F: js/feats.js, B: js/book.js. how: none(없음) 또는 full(모두 끝까지)
// 레벨로 정해지는 것은 그 레벨까지, 나머지는 40레벨마다 한 단계. 장비 도감은 두 직업의 그 레벨 등급까지 모았다고 본다
export function fillFeats(F, B, lv, how = '', team = []) {
  if (how === 'none') return; const g = lv < 50 ? 1 : lv < 90 ? 2 : lv < 130 ? 3 : lv < 200 ? 4 : lv < 260 ? 5 : 6;
  for (const f of D.FEAT.list) F.feats.got[f.id] = how === 'full' ? f.at.length : f.id === 'lv' || f.id === 'stage' ? f.at.filter(v => lv >= v).length : f.id === 'tier' ? D.TIER_LV.filter(v => lv >= v).length - 1 : Math.min(f.at.length, Math.floor(lv / 40));
  for (const s of team) s.tl.own = Object.fromEntries(D.TITLES.filter(T => F.feats.got[T.feat] >= T.at).map(T => [T.id, 1]));   // 칭호는 캐릭터마다
  for (const P of D.BOOK_PAGES) P.list.forEach((e, i) => { if (how === 'full' || (P.tab === 'gear' ? ['warrior', 'mage', 'acc'].includes(P.part) && e.g < g : i < lv / 40)) B.enlist(e.id); });
}
// 도감: 그 레벨까지 지나온 지역마다 몬스터 3단계, 보스 2단계까지 채웠다고 본다. C: js/codex.js, CX: none(없음) 또는 full(모두 끝까지)
let cx = 0;
export function fillCodex(C, lv, { bare = false, CX = '' } = {}) { if (bare || CX === 'none' || cx >= lv) return; for (const P of D.CODEX_PAGES) for (const e of P.list) if (CX === 'full') C.count(e.id, cx ? 0 : 1e4); else if (P.boss > cx && P.boss <= lv && e.type !== 'more') C.count(e.id, D.CODEX.at[e.type][e.type === 'boss' ? 1 : 2]); cx = lv; }
