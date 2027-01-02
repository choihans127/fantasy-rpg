// 장비 만들기: 등급 뽑기, 수치 계산, 이름. 화면이나 게임 상태를 건드리지 않아 node에서도 돌아간다.
// 장비 = { slot, name, lv, g(등급 번호), atk?, def?, hp?, mp?, opts: [[수치 이름, 값]], fx?: [[특수 효과 이름, 값]], wt?: [직업, 2차 갈래] }
// slot: 부위(data.js의 SLOT_NAME). 끼는 칸(PLACES)은 11개이고 반지와 귀걸이는 칸이 둘이다
import { RAID, FITS, fitJob, ARM_COL, infuseStep, GRADES, GEAR, GEAR_NAME, ACC_NAME, MYTH_NAME, OFFHAND, OFF_BASE, PLACES, ENH, JOB_WEAPON, OPTS, ACC_OPTS, DROP_SLOT, SPECIAL, EFFECTS, DROPS, rushGear, MYTHIC, DIVINE, DIVINE_LV, DIVINE_DROP, DIVINE_NAME, withDivine, growAt, SETS, setLabel, SET_AT, SET_GRADE, SET_UP, SHOP, raidForm, raidGearLv, deepPay, WING, WING_OPTS, wingLabel, wingBase, wingFx, bossOf, towerLv, towerGear, modText, swell } from './data.js';

export const GEAR_SLOTS = Object.keys(DROP_SLOT);   // 장비 부위 9종
export const isAcc = (slot) => slot === 'ring' || slot === 'ear';
export const placesOf = (slot) => PLACES.filter(p => p.slot === slot).map(p => p.id);
export const newEq = () => Object.fromEntries(PLACES.map(p => [p.id, null]));
export const newEnh = () => Object.fromEntries(PLACES.map(p => [p.id, 0]));
// 새 장비를 낄 칸: 빈 칸이 있으면 빈 칸, 없으면 더 약한 것을 낀 칸
export const placeFor = (eq, it) => placesOf(it.slot).reduce((a, b) => power(eq[b]) < power(eq[a]) ? b : a);
const offOf = (cls, job) => OFFHAND[cls].jobs[job] || OFFHAND[cls].base;
const mythName = (cls, slot, job) => slot === 'off' ? offOf(cls, job)[2] : GEAR_NAME[cls].myth[slot] || MYTH_NAME[slot];
// Mythic과 Divine의 고유 이름
const ownName = (cls, slot, job, g) => {
  const D = DIVINE_NAME, N = D[cls] || {}, myth = slot === 'weapon' && JOB_WEAPON[cls][job]?.myth || mythName(cls, slot, job);
  return g < DIVINE ? myth : (slot === 'weapon' ? N.arms?.[job] : slot === 'off' ? N.off?.[job] : N[slot] || D.all[slot]) || `${D.pre} ${myth}`;
};
const pick = (l) => l[Math.random() * l.length | 0];
// 부위의 기본 수치에 등급 배율까지 곱한 값
function baseStats(cls, slot, lv, g, job) {
  const base = slot === 'off' ? OFF_BASE[offOf(cls, job)[1]](lv) : GEAR[slot].base(lv), k = (GEAR[slot].k || {})[cls] || 1;
  return Object.fromEntries(Object.entries(base).map(([s, v]) => [s, Math.max(1, Math.round(v * k * GRADES[g].mul))]));
}
export function rollGrade(weights, r = Math.random()) {
  r *= weights.reduce((a, b) => a + b);
  for (let i = 0; i < weights.length; i++) { if (r < weights[i]) return i; r -= weights[i]; }
  return 0;
}
// 붙을 수 있는 옵션과 특수 효과 [[이름, 낮은 값, 높은 값]]
const optPool = (slot) => slot === 'wing' ? WING_OPTS.map(s => { const o = optOf(s); return [s, o[2], o[3]]; }) : (isAcc(slot) ? ACC_OPTS : OPTS).map(([s, , lo, hi]) => [s, lo * (GEAR[slot].opt || 1), hi * (GEAR[slot].opt || 1)]);
const fxPool = (g) => Object.entries(EFFECTS).map(([id, e]) => [id, e.lo * SPECIAL.k[g], e.hi * SPECIAL.k[g]]);
// pool에서 겹치지 않게 n개를 뽑는다. keep: 그 자리에 그대로 둘 것 { 자리: [이름, 값] }
function rollLines(pool, n, keep = {}) {
  const own = Object.values(keep).map(x => x[0]), left = pool.filter(x => !own.includes(x[0]));
  return Array.from({ length: n }, (_, i) => { if (keep[i]) return keep[i]; const [s, lo, hi] = left.splice(Math.random() * left.length | 0, 1)[0]; return [s, Math.round((lo + Math.random() * (hi - lo)) * 1000) / 1000]; });
}
export function makeItem(cls, slot, lv, g, stage = lv, job = -1) {
  const G = GRADES[g], name = isAcc(slot) ? pick(ACC_NAME[slot]) : slot === 'off' ? offOf(cls, job)[0] : GEAR_NAME[cls][slot];
  const it = { slot, lv, g, opts: [], name: g >= MYTHIC ? ownName(cls, slot, slot === 'weapon' ? -1 : job, g) : `${G.pre || bossOf(stage).tag} ${name}`, ...baseStats(cls, slot, lv, g, job) };
  if (slot === 'off' && job >= 0) it.wt = [cls, job];
  it.opts = rollLines(optPool(slot), slot === 'weapon' ? Math.min(G.opts, SPECIAL.basic) : G.opts);
  return addSpecial(toJobWeapon(it, cls, job));
}
// 무기를 2차 직업의 종류로 바꾼다. 등급, 레벨, 옵션은 그대로 두고 이름과 공격력 배율, 고유 성능만 바뀐다.
export function toJobWeapon(it, cls, job) {
  const W = JOB_WEAPON[cls][job]; if (!it || it.slot !== 'weapon' || !W || it.wt) return it;
  const old = GEAR_NAME[cls].weapon, G = GRADES[it.g];
  it.name = it.g >= MYTHIC ? ownName(cls, 'weapon', job, it.g) : it.name.endsWith(' ' + old) && !G.pre ? it.name.slice(0, -old.length) + W.name : `${G.pre || bossOf(it.lv).tag} ${W.name}`;
  it.atk = Math.max(1, Math.round(it.atk * W.k)); it.wt = [cls, job]; return it;
}
// 전직할 때 가진 장비를 새 직업에 맞춘다. 왼손은 드는 것이 달라지면 기본 수치도 그 종류의 것으로 바뀐다
export function toJob(it, cls, job) { const r = convert(it, cls, job); return r?.set ? setName(r, cls, job) : r; }
function convert(it, cls, job) {
  if (!it || it.slot !== 'off' || it.wt || job < 0) return toJobWeapon(it, cls, job);
  const old = OFFHAND[cls].base[0], name = offOf(cls, job)[0];
  it.name = it.g >= MYTHIC ? ownName(cls, 'off', job, it.g) : it.name.endsWith(' ' + old) ? it.name.slice(0, -old.length) + name : name;
  for (const s of ['atk', 'def', 'hp', 'mp']) delete it[s];
  Object.assign(it, baseStats(cls, 'off', it.lv, it.g, job)); it.wt = [cls, job]; return it;
}
/* ----- 세트 장비: 보통 장비에 set(SETS의 이름)이 하나 더 있다 ----- */
const setName = (it, cls, job) => { it.name = `${setLabel(it.set, it.lv)} ${isAcc(it.slot) ? ACC_NAME[it.slot][0] : it.slot === 'off' ? offOf(cls, job)[0] : it.slot === 'weapon' && JOB_WEAPON[cls][job]?.name || GEAR_NAME[cls][it.slot]}`; return it; };
// 실수로 팔리지 않게 잠근 채로 나온다. 무기는 오른손과 왼손을 한 묶음으로 준다
export const makeSet = (set, kind, cls, job, lv) => (kind === 'weapon' ? ['weapon', 'off'] : [kind]).map(slot => setName({ ...makeItem(cls, slot, lv, SET_GRADE, lv, job), set, lock: true }, cls, job));
export const reSet = (it, set, cls, job) => setName(Object.assign(it, { set }), cls, job);   // 다른 세트로 바꾼다. 등급, 수치, 옵션은 그대로
// 세트 장비를 올릴 수 있는 다음 등급: Legendary는 Mythic, DIVINE_LV부터의 Mythic은 Divine. 없으면 0
export const nextGrade = (it) => !it?.set ? 0 : it.g === SET_GRADE ? MYTHIC : it.g === MYTHIC && it.lv >= DIVINE_LV ? DIVINE : 0;
// 한 등급 올린다. 이름, 세트, 있던 옵션은 그대로 두고 기본 수치가 오르고 옵션이 하나 더 붙는다
export function raiseSet(it, cls, job) {
  const g = nextGrade(it); if (!g) return it;
  const top = makeItem(cls, it.slot, it.lv, g, it.lv, job), more = (a = [], b = []) => { const x = b.find(o => !a.some(y => y[0] === o[0])); return x ? [...a, x] : a; };
  for (const s of ['atk', 'def', 'hp', 'mp']) if (top[s]) it[s] = top[s];
  if (it.slot === 'weapon') it.fx = more(it.fx, top.fx); else it.opts = more(it.opts, top.opts);
  delete it.re; it.g = g; return it;   // re: 고르지 않고 둔 새 옵션(js/craft.js). 줄 수가 달라져 쓸 수 없다
}
export function setCount(eq, id, g = 0) {   // 오른손과 왼손은 둘 다 껴야 1개. g: 이 등급 이상만 센다
  const on = (k) => eq[k]?.set === id && eq[k].g >= g; return PLACES.filter(p => p.slot !== 'weapon' && p.slot !== 'off' && on(p.id)).length + (on('weapon') && on('off') ? 1 : 0);
}
// 세트의 i번째 단계 효과. g: 그 단계를 채운 등급, lv: 그 단계를 채운 장비의 레벨(적지 않으면 바탕 값)
export const setTier = (id, i, g = SET_GRADE, lv = 0) => SETS[id].fx[i].map(([s, k, v]) => [s, k, Math.round(v * SET_UP[g] * growAt(lv, s) * 1e4) / 1e4]);
/* 지금 낀 세트: { n 개수, at: 단계마다 { on, g 등급, lv 레벨 } }. 단계의 등급과 레벨은 좋은 것부터 세어 그 개수째 장비의 것이라, 좋은 장비로 바꿀수록 낮은 단계부터 세진다 */
export function setNow(eq, id) {
  const on = PLACES.filter(p => p.slot !== 'weapon' && p.slot !== 'off').map(p => eq[p.id]).filter(it => it?.set === id), { weapon: a, off: b } = eq;
  if (a?.set === id && b?.set === id) on.push({ g: Math.min(a.g, b.g), lv: Math.min(a.lv, b.lv) });
  const gs = on.map(x => x.g).sort((x, y) => y - x), ls = on.map(x => x.lv).sort((x, y) => y - x);
  return { n: on.length, at: SET_AT.map(k => ({ on: on.length >= k, g: gs[k - 1] ?? SET_GRADE, lv: ls[k - 1] ?? 0 })) };
}
// 캐릭터를 고르는 창에 적는 낀 레이드 세트: "강화 세트 Lv.170"(사용자가 정한 형식). more면 개수도 적는다. 레벨이 섞여 있으면 가장 많이 낀 레벨(같으면 높은 쪽). 세는 법은 세트 효과와 같다(양손은 둘 다 껴야 1개). 없으면 ''
export function setTag(eq, more) {
  const n = {}, add = (lv) => { n[lv] = (n[lv] || 0) + 1; }, { weapon: a, off: b } = eq;
  for (const p of PLACES) if (p.slot !== 'weapon' && p.slot !== 'off' && eq[p.id]?.set) add(eq[p.id].lv);
  if (a?.set && a.set === b?.set) add(Math.min(a.lv, b.lv));
  const lv = Object.keys(n).map(Number).sort((x, y) => n[y] - n[x] || y - x)[0], F = lv && raidForm(lv); if (!F) return '';
  return `<i class="setTag"${F.lap ? ` style="--c:${F.lap}"` : ''}>${F.tag} 세트 Lv.${lv}${more ? ` · ${n[lv]}개` : ''}</i>`;
}
export const setMods = (eq, src) => Object.keys(SETS).filter(id => Object.values(eq).some(it => it?.set === id)).flatMap(id => setNow(eq, id).at.flatMap((t, i) => t.on ? setTier(id, i, t.g, t.lv) : [])).map(([stat, kind, value]) => ({ src, stat, kind, value }));
/* ----- 날개: 장비와 같은 모양의 자료이지만 장비 칸이 아니라 캐릭터의 wing에 든다(js/wing.js). kind: 종류(WINGS) ----- */
export const makeWing = (kind, lv, g = SET_GRADE) => ({ slot: 'wing', kind, lv, g, name: wingLabel(kind, lv), opts: rollLines(optPool('wing'), WING.lines[g]) });
export const wingNext = (it) => !it ? 0 : it.g === SET_GRADE ? MYTHIC : it.g === MYTHIC && it.lv >= DIVINE_LV ? DIVINE : 0;   // 올릴 수 있는 다음 등급. 없으면 0
// 한 등급 올린다. 있던 옵션은 그대로 두고 하나 더 붙는다
export function raiseWingItem(it) { const g = wingNext(it); if (!g) return it; it.g = g; it.opts = rollLines(optPool('wing'), WING.lines[g], Object.fromEntries(it.opts.map((x, i) => [i, x]))); delete it.re; return it; }
// 단계로 키우던 옛 날개({ g 1~5, f, own, on, hide })를 장비로 옮긴다(js/save.js의 42 → 43). 얻은 모양마다 그 종류의 날개 하나, 4단계부터 키운 것은 Mythic. 키우는 데 쓴 깃털과 가진 깃털은 돌려준다
// 쉬는 캐릭터의 저장은 볼 때마다 옮겨서 읽으니, 옵션은 무작위가 아니라 정해진 것으로 준다
export function oldWing(w, heroLv) {
  const lv = raidGearLv(Math.max(RAID.lv, heroLv)), F = raidForm(lv).more, high = w.g >= 4, spent = [0, 20, 60, 140, 280][w.g - 1] || 0, lines = [['atk', 0.045], ['hp', 0.06], ['def', 0.065]];
  const l = w.own.map(k => ({ ...makeWing(k, lv, high && k === w.on ? MYTHIC : SET_GRADE), opts: lines.slice(0, high && k === w.on ? 3 : 2).map(x => [...x]) })), eq = l.find(it => it.kind === w.on) || null;
  return { eq, bag: l.filter(it => it !== eq), f: WING.k[F] * (w.f + (high ? Math.max(0, spent - WING.up[MYTHIC]) : spent)), own: w.own, on: w.on, hide: w.hide, form: l.length ? F : -1 };
}
export const wingItemMods = (it) => !it ? [] : [...wingBase(it.g, it.lv), ...wingFx(it.kind, it.g, it.lv), ...optsOf(it).map(([s, v]) => [s, optOf(s)[4], v])];
const traitMods = (it) => it.wt && it.slot === 'weapon' ? JOB_WEAPON[it.wt[0]][it.wt[1]].mods : [];
export const traitText = (it) => it.wt && it.slot === 'weapon' ? modText(traitMods(it)) : '';
// Epic 이상 무기에 특수 효과를 붙인다. 이미 있으면 그대로 둔다. 예전 무기는 둘째 기본 옵션부터 특수 효과로 바뀐다.
export function addSpecial(it) {
  if (!it || it.slot !== 'weapon' || it.fx || GRADES[it.g].opts <= SPECIAL.basic) return it;
  it.opts = it.opts.slice(0, SPECIAL.basic); it.fx = rollLines(fxPool(it.g), GRADES[it.g].opts - SPECIAL.basic); return it;
}
/* ----- 옵션 다시 뽑기(js/craft.js): 줄의 번호는 옵션, 특수 효과 차례로 이어서 센다 ----- */
// 새로 뽑은 { opts, fx }. 장비는 건드리지 않는다. lock: 그대로 둘 줄의 번호(Set)
export function reroll(it, lock = new Set()) {
  const n = it.opts.length, keep = (l, from) => Object.fromEntries(l.map((x, i) => [i, x]).filter(([i]) => lock.has(i + from)));
  return { opts: rollLines(optPool(it.slot), n, keep(it.opts, 0)), ...(it.fx ? { fx: rollLines(fxPool(it.g), it.fx.length, keep(it.fx, n)) } : {}) };
}
// 화면에 적을 옵션의 줄 [{ id, v 지금 값, top 나올 수 있는 가장 좋은 값, text, end: top의 글 }]. 값은 모두 장비 레벨까지 곱한 것
export function linesOf(it) {
  const line = (pool, word) => ([id, v]) => { const [, lo, hi] = pool.find(x => x[0] === id), k = growAt(it.lv, id), top = Math.round((Math.abs(lo) > Math.abs(hi) ? lo : hi) * 1000) / 1000 * k; return { id, v: v * k, top, text: word(id, v * k), end: pc(top).slice(1) }; };
  return [...it.opts.map(line(optPool(it.slot), (s, v) => `${optOf(s)[1]} ${pc(v)}`)), ...(it.fx || []).map(line(fxPool(it.g), (id, v) => `${EFFECTS[id].mod && optOf(id)?.[1] || EFFECTS[id].name} ${pc(v)}`))];
}
export const rollSlot = () => GEAR_SLOTS[rollGrade(GEAR_SLOTS.map(k => DROP_SLOT[k]))];
/* 떨어지는 장비 표: { chance 나올 확률, weights 등급 비율, lv 장비 레벨, stage 이름표를 빌려 올 단계 }.
   실제로 뽑을 때(rollLoot)와 "얻는 것" 창(lootui.js)이 같은 표를 써서, 확률을 바꾸면 화면도 함께 바뀐다 */
export const stageLoot = (stage, heroLv, big) => { const lv = Math.min(stage, heroLv), L = big ? DROPS.boss : DROPS.mini; return { ...L, weights: big ? withDivine(L.weights, lv, DIVINE_DROP.boss) : L.weights, lv, stage }; };
export const towerLoot = (f, heroLv) => { const w = towerGear(f), lv = Math.min(towerLv(f), heroLv); return w && { chance: 1, weights: w, lv, stage: lv }; };
export const deepLoot = (bossLv, heroLv, k, D) => { const lv = raidGearLv(Math.min(bossLv, heroLv)); return { chance: 1, weights: withDivine(deepPay(bossLv, k, D).gear, lv, DIVINE_DROP.boss), lv, stage: lv }; };   // 원정 던전: 참가한 캐릭터마다 받는 장비. k: 잡은 중간 보스의 몫
export const raidLoot = (bossLv, heroLv) => { const lv = raidGearLv(Math.min(bossLv, heroLv)); return { chance: 1, weights: withDivine(raidForm(bossLv).gear, lv, DIVINE_DROP.raid), lv, stage: lv }; };   // 참가한 캐릭터마다 받는 장비
export const rushLoot = (n, heroLv) => { const w = rushGear(n); return w && { chance: 1, weights: w, lv: heroLv, stage: heroLv }; };   // 보스 연속전에서 처음 n명까지 잡았을 때
export const rollLoot = (cls, L, job = -1) => !L || Math.random() >= L.chance ? null : makeItem(cls, rollSlot(), L.lv, rollGrade(L.weights), L.stage, job);
// 그 부위와 등급의 장비가 어떤 것인지: 이름과 기본 수치(it), 붙을 수 있는 옵션(opts)과 특수 효과(fx)의 개수와 범위
export function lootInfo(cls, job, slot, g, L) {
  const it = makeItem(cls, slot, L.lv, g, L.stage, job), n = GRADES[g].opts, weapon = slot === 'weapon', ok = GEAR[slot].opt || 1, n1 = (v) => +(Math.abs(v) * 100).toFixed(1);
  if (isAcc(slot) && g < MYTHIC) it.name = `${GRADES[g].pre || bossOf(L.stage).tag} ${ACC_NAME[slot][0]}`;
  const range = (a, b, sign) => `${sign}${Math.min(n1(a), n1(b))}~${Math.max(n1(a), n1(b))}%`;
  return { it: { ...it, opts: [], fx: null }, opts: { n: weapon ? Math.min(n, SPECIAL.basic) : n, list: (isAcc(slot) ? ACC_OPTS : OPTS).map(([s, name, lo, hi]) => `${name} ${range(lo * ok * growAt(L.lv, s), hi * ok * growAt(L.lv, s), lo < 0 ? '−' : '+')}`) },
    fx: { n: weapon ? Math.max(0, n - SPECIAL.basic) : 0, list: Object.entries(EFFECTS).map(([id, e]) => { const k = SPECIAL.k[g] * growAt(L.lv, id); return `${e.name}: ${e.text.replace('#', range(e.lo * k, e.hi * k, ''))}`; }) } };
}
export const shopList = (cls, slot, job = -1) => slot === 'armor' ? SHOP.armor : slot !== 'weapon' ? SHOP.parts : job >= 0 ? SHOP.jobWeapon[cls][job] : SHOP.weapon[cls];
export function shopItem(cls, slot, i, job = -1) {
  const s = shopList(cls, slot, job)[i]; if (!s) return null;
  if (slot !== 'weapon' && slot !== 'armor') return { slot, name: `${s[0]} ${isAcc(slot) ? ACC_NAME[slot][0] : slot === 'off' ? offOf(cls, job)[0] : GEAR_NAME[cls][slot]}`, lv: s[1], g: 0, opts: [], ...baseStats(cls, slot, s[1], 0, job), ...(slot === 'off' && job >= 0 ? { wt: [cls, job] } : {}) };
  return { slot, name: s[0], lv: s[1], g: 0, opts: [], ...(slot === 'weapon' ? { atk: s[2], ...(job >= 0 ? { wt: [cls, job] } : {}) } : { def: s[2], hp: s[3] }) };
}
// 장비 레벨만큼 세진 옵션과 특수 효과 [[이름, 값]]. 옵션의 값은 꼭 이것으로 읽는다(it.opts와 it.fx에는 바탕 값만 있다)
export const optsOf = (it) => it.opts.map(([s, v]) => [s, v * growAt(it.lv, s)]);
export const fxOf = (it) => (it?.fx || []).map(([s, v]) => [s, v * growAt(it.lv, s)]);
// 장비의 기본 수치(atk, def, hp, mp). 저장된 값에 장비 레벨의 배율(swell)을 곱한다. 화면과 계산이 모두 이것으로 읽는다(저장된 값을 옮겨 적는 곳은 빼고)
export const baseOf = (it, s) => it[s] ? Math.round(it[s] * swell(it.lv)) : 0;
// 더 좋은 장비인지 비교하는 점수. 같은 부위끼리만 비교한다.
export function power(it) {
  if (!it) return 0;
  const o = optsOf(it).reduce((a, [, v]) => a + Math.abs(v), 0) + fxOf(it).reduce((a, [id, v]) => a + v * EFFECTS[id].score, 0);
  if (isAcc(it.slot)) return (baseOf(it, 'hp') + baseOf(it, 'mp')) / 11 * (1 + 3 * o);   // 반지와 귀걸이는 옵션의 비중이 크다
  return (baseOf(it, 'atk') + baseOf(it, 'def') + (baseOf(it, 'hp') + baseOf(it, 'mp')) / 11) * (1 + o);
}
export const dustOf = (it) => GRADES[it.g].dust;   // 분해하면 나오는 강화석 가루
// 캐릭터가 손에 든 무기의 모습 '디자인:색:속성:빛의 단계:레이드 종류'. 낀 장비와는 상관없이(2027-01-02에 사용자가 정함) 전직 차수가 오를수록 화려해지고(tools/sprites/weapons.mjs의 DESIGNS), 색은 갈래의 옷이나 입은 의상을 따른다(ARM_COL, FITS의 arm). 무기에 속성을 입혔으면 그 속성의 색과 빛이 대신한다
export const lookOf = (c) => `${c.tier + 1}:${FITS[c.fit]?.who[fitJob(c)] && FITS[c.fit].arm || ARM_COL[c.cls]?.[c.job]?.[c.tier - 2] || ''}:${c.inf?.on || ''}:${c.inf?.on ? infuseStep(c.inf.lv[c.inf.on]) : 0}:${c.eq?.weapon?.set ? raidForm(c.eq.weapon.lv).more : 0}`;
const optOf = (s) => OPTS.find(o => o[0] === s) || ACC_OPTS.find(o => o[0] === s);
// enh: 끼운 칸의 강화 단계. 기본 수치에만 적용된다
export function itemMods(it, src, enh = 0) {
  const m = []; if (!it) return m;
  for (const s of ['atk', 'def', 'hp', 'mp']) if (it[s]) m.push({ src, stat: s, kind: 'flat', value: baseOf(it, s) * (1 + ENH.per * enh) });
  for (const [stat, kind, value] of traitMods(it)) m.push({ src, stat, kind, value });
  for (const [s, v] of optsOf(it)) m.push({ src, stat: s, kind: optOf(s)[4], value: v });
  for (const [id, v] of fxOf(it)) if (EFFECTS[id].mod) m.push({ src, stat: id, kind: 'flat', value: v });
  return m;
}
const pc = (v) => (v > 0 ? '+' : '−') + (Math.abs(v) * 100).toFixed(1).replace(/\.0$/, '') + '%';
export const mainText = (it) => [['atk', '공격력'], ['def', '방어력'], ['hp', '체력'], ['mp', '마나']].filter(([s]) => it[s]).map(([s, name]) => `${name} +${baseOf(it, s).toLocaleString()}`).join(', ');
export const optText = (it) => optsOf(it).map(([s, v]) => `${optOf(s)[1]} ${pc(v)}`).join(' · ');
export const fxText = (it) => fxOf(it).map(([id, v]) => `${EFFECTS[id].name}: ${EFFECTS[id].text.replace('#', +(v * 100).toFixed(1) + '%')}`);
