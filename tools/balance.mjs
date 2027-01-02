// 밸런스 점검표: node tools/balance.mjs
// 2차 갈래마다 한 표. 스킬포인트는 절반을 패시브에 앞에서부터 찍었다고 보고, 장비는 넣지 않는다.
// 포인트를 직업 추천 비율대로 찍었다고 보고, 같은 레벨 몬스터를 몇 대에 잡고 몇 대를 버티는지 본다.
import { CLASSES, lapPow, swell, monStat, expNeed, derive, POINTS_PER_LV, TIER_LV, FORK, SP_JOB, SP_PER_LV, SKILL_MAX, tierSkills, passiveMods, stingOf } from '../js/data.js';
const red = (d, def, K) => Math.max(1, d * K / (K + def));
const tierAt = (L) => TIER_LV.filter(v => L >= v).length - 1;   // 그 레벨에서 할 수 있는 전직을 모두 했다고 본다
function passives(id, job, L) {
  const top = tierAt(L); let left = Math.floor(((L - 1) * SP_PER_LV + top * SP_JOB) / 2); const sk = {};
  for (let tier = top; tier >= 0; tier--) for (const s of tierSkills(id, job, tier)) if (s.kind === 'p' && L >= s.lv) { const n = Math.min(left, SKILL_MAX); sk[s.id] = n; left -= n; }
  return passiveMods(id, job, sk, top);
}
for (const [id, c] of Object.entries(CLASSES)) for (const branch of [0, 1]) {
  console.log(`\n${c.name} → ${c.jobs[branch].name}  (레벨 = 스테이지, 추천 분배)`);
  console.log('    Lv  체력  공격  잡는타수 버티는타수 레벨업(마리)');
  for (const L of [1, 5, 10, 20, 30, 40, 50, 60, 80, 100, 120, 121, 180, 240]) {
    const a = { str: 0, con: 0, dex: 0, int: 0, wis: 0 }, sum = Object.values(c.rec).reduce((x, y) => x + y);
    for (const k in c.rec) a[k] = Math.floor((L - 1) * POINTS_PER_LV * c.rec[k] / sum);
    const s = derive(id, L, a, branch, tierAt(L)), mods = passives(id, tierAt(L) >= FORK ? branch : -1, L), m = monStat(L);
    m.hp *= lapPow(L); m.atk *= lapPow(L);
    for (const k in s) { let flat = 0, pct = 0; for (const x of mods) if (x.stat === k) { if (x.kind === 'flat') flat += x.value; else pct += x.value; } s[k] = (s[k] + flat) * (1 + pct); }
    const kill = Math.ceil(m.hp / red(s.atk * (1 + s.crit * (s.cdmg - 1)), m.def, (40 + L * 2) * swell(L))), live = Math.ceil(s.hp / red(m.atk * stingOf(L), s.def, (30 + L * 2) * swell(L)) / (1 - s.dodge));
    console.log([L, Math.round(s.hp), Math.round(s.atk), kill, live, Math.ceil(expNeed(L) / m.exp)].map(v => String(v).padStart(8)).join(''));
  }
}

// 장비 등급별 영향: 같은 레벨 무기를 들었을 때 일반 몬스터를 잡는 타수 (추가 옵션 제외, 패시브 제외)
import { GRADES, DROPS } from '../js/data.js';
import { makeItem, baseOf, optsOf, fxOf } from '../js/items.js';
console.log('\n무기 등급별 잡는타수 (맨손 → ' + GRADES.map(g => g.name).join(' → ') + ')');
for (const [id, c] of Object.entries(CLASSES)) for (const L of [10, 30]) {
  const a = { str: 0, con: 0, dex: 0, int: 0, wis: 0 }, sum = Object.values(c.rec).reduce((x, y) => x + y);
  for (const k in c.rec) a[k] = Math.floor((L - 1) * POINTS_PER_LV * c.rec[k] / sum);
  const s = derive(id, L, a), m = monStat(L), hits = (w) => (m.hp / red((s.atk + w) * (1 + s.crit * (s.cdmg - 1)), m.def, (40 + L * 2) * swell(L))).toFixed(1);
  console.log(`${c.name} Lv.${L}`.padEnd(12), [0, ...GRADES.map((_, g) => baseOf(makeItem(id, 'weapon', L, g), 'atk'))].map(w => hits(w).padStart(5)).join(''));
}
console.log('\n한 마리당 나올 확률(%)');
for (const [k, d] of Object.entries(DROPS)) { const t = d.weights.reduce((x, y) => x + y); console.log(k === 'mini' ? '보스      ' : '지역 보스 ', d.weights.map((w, i) => `${GRADES[i].name} ${(w / t * d.chance * 100).toFixed(2)}`).join('  ')); }

// 무기 등급별 종합 공격 성능 (같은 레벨 Normal 무기 = 100). 추가 옵션과 특수 효과의 평균까지 넣는다.
// 피해의 절반이 스킬에서 나오고, 번개는 평균 1.5명에게 맞는다고 본다. 흡혈과 서리는 공격 성능이 아니라 빠진다.
import { EFFECTS, SPECIAL } from '../js/data.js';
console.log('\n무기 등급별 종합 공격 성능 (Normal = 100, Lv.30)');
for (const [id, c] of Object.entries(CLASSES)) {
  const L = 30, a = { str: 0, con: 0, dex: 0, int: 0, wis: 0 }, sum = Object.values(c.rec).reduce((x, y) => x + y), n = 4000;
  for (const k in c.rec) a[k] = Math.floor((L - 1) * POINTS_PER_LV * c.rec[k] / sum);
  const s = derive(id, L, a), dps = (it) => {
    const o = Object.fromEntries(optsOf(it)), f = Object.fromEntries(fxOf(it)), as = s.aspd * (1 + (o.aspd || 0)), rate = (v) => v / (as + v * Math.max(0, SPECIAL.gap - as));   // 초당 발동 횟수
    const hit = (s.atk + baseOf(it, 'atk')) * (1 + (o.atk || 0)) * (1 + (s.crit + (o.crit || 0)) * (s.cdmg + (f.cdmg || 0) - 1));
    const main = hit * (0.5 / as + 0.5 / s.aspd * (1 + (f.sdmg || 0)) / (1 - (f.cdr || 0)));
    return main + hit * ((f.bolt ? rate(f.bolt) * EFFECTS.bolt.mul * 1.5 : 0) + (f.burn ? Math.min(1, rate(f.burn) * EFFECTS.burn.dur) * EFFECTS.burn.mul : 0));
  };
  const avg = GRADES.map((_, g) => { let t = 0; for (let i = 0; i < n; i++) t += dps(makeItem(id, 'weapon', L, g)); return t / n; });
  console.log(c.name.padEnd(5), avg.map((v, g) => `${GRADES[g].name} ${Math.round(v / avg[0] * 100)}`).join('  '));
}

// 스킬 추가 효과의 영향: 5레벨 스킬 한 번의 피해가 추가 효과(up) 덕분에 몇 % 느는지. 지속 피해는 끝까지, 받는 피해 증가는 기본 공격 기준으로 본다.
import { fxAt } from '../js/data.js';
console.log('\n5레벨 스킬 한 번의 피해: 추가 효과 없이 → 있을 때 (공격력 배수, 치명타 포함. 범위와 대상 수는 한 명 기준)');
for (const c of Object.values(CLASSES)) for (const [who, src] of [[c.name, c], [c.first.name, c.first], ...c.jobs.flatMap(j => [j, ...j.next]).map(j => [j.name, j])]) {
  const dmg = (f) => { const cr = 1 + Math.min(1, c.base.crit + (f.crit || 0)) * 0.8; return (f.mul * (1 + (f.burst || 0) * (c.hits?.max || 0)) * (f.type === 'chain' ? 1 : f.n || 1) + (f.vuln ? f.vuln * f.vulnT / c.base.aspd : 0)) * cr + (f.dot || 0) * (f.dotT || 0); };
  console.log(who.padEnd(6), src.skills.filter(s => s.fx.mul && s.fx.type !== 'summon').map(s => { const a = dmg(fxAt({ ...s, up: null }, 5)), b = dmg(fxAt(s, 5)); return `${s.name} ${a.toFixed(1)} → ${b.toFixed(1)} (+${Math.round((b / a - 1) * 100)}%)`; }).join('  '));
}

// 2차 직업 무기의 고유 성능: 같은 등급 기본 무기를 들었을 때를 100으로 본 공격 성능과 버티는 힘 (Lv.30 Rare)
import { JOB_WEAPON } from '../js/data.js';
console.log('\n직업 무기 고유 성능 (기본 무기 = 100, Lv.30, 피해 절반은 스킬)');
for (const [id, c] of Object.entries(CLASSES)) c.jobs.forEach((j, n) => {
  const L = 30, a = { str: 0, con: 0, dex: 0, int: 0, wis: 0 }, sum = Object.values(c.rec).reduce((x, y) => x + y), W = JOB_WEAPON[id][n];
  for (const k in c.rec) a[k] = Math.floor((L - 1) * POINTS_PER_LV * c.rec[k] / sum);
  const s = derive(id, L, a), w = (3 + 1.4 * L) * 1.15 * swell(L), t = Object.fromEntries(W.mods.map(([k, , v]) => [k, v]));
  const dmg = (k, m) => (s.atk + w * k) * (1 + s.crit * (s.cdmg + (m.cdmg || 0) - 1)) * (0.5 / (1 + (m.aspd || 0)) + 0.5 * (1 + (m.sdmg || 0)));
  const ehp = (m) => 1 + s.def * (1 + (m.def || 0)) / ((30 + L * 2) * swell(L));
  console.log(j.name.padEnd(6), W.name.padEnd(8), `공격 ${Math.round(dmg(W.k, t) / dmg(1, {}) * 100)}  버티기 ${Math.round(ehp(t) / ehp({}) * 100)}`);
});

// 연계의 영향: 5레벨 3차와 4차 스킬을 따로 쓸 때와 순서대로 이어 쓸 때의 한 번 피해 (대상 한 명, 연계 패시브 제외)
console.log('\n3차와 4차 연계: 따로 쓸 때 → 이어 쓸 때');
for (const c of Object.values(CLASSES)) for (const j of c.jobs) for (const n of j.next) {
  const dmg = (f) => { const cr = 1 + Math.min(1, c.base.crit + (f.crit || 0)) * 0.8; return f.mul * (1 + (f.burst || 0) * (c.hits?.max || 0)) * (f.type === 'chain' ? 1 : f.n || 1) * cr + (f.dot || 0) * (f.dotT || 0); };
  console.log(n.name.padEnd(6), n.skills.map(s => { const a = dmg(fxAt(s, 5)), b = dmg(fxAt(s, 5, true)); return `${s.name} ${a.toFixed(1)}${s.link ? ` → ${b.toFixed(1)} (+${Math.round((b / a - 1) * 100)}%)` : ''}`; }).join('  '));
}

// 몬스터마다: 같은 레벨 전사(추천 분배, 맨손)가 잡는 타수, 초당 받는 피해(체력의 %), 특징
import { MONSTERS, REGIONS, SHOT_CD, AILMENT } from '../js/data.js';
console.log('\n몬스터별 (지역 가운데 단계, 전사 기준): 잡는타수 / 한 마리가 초당 깎는 체력 % / 특징');
REGIONS.forEach((R, i) => {
  const L = i * 5 + 3, c = CLASSES.warrior, a = { str: 0, con: 0, dex: 0, int: 0, wis: 0 }, sum = Object.values(c.rec).reduce((x, y) => x + y);
  for (const k in c.rec) a[k] = Math.floor((L - 1) * POINTS_PER_LV * c.rec[k] / sum);
  const s = derive('warrior', L, a), m = monStat(L);
  console.log(`${R.name} (Lv.${i * 5 + 1}~${i * 5 + 5})  ` + R.mons.map(k => { const K = MONSTERS[k], hits = m.hp * K.hp / red(s.atk * (1 + s.crit * (s.cdmg - 1)), m.def * (K.def || 1), (40 + L * 2) * swell(L)), hit = red(m.atk * K.atk, s.def, (30 + L * 2) * swell(L)) / (K.shot ? SHOT_CD : 1.2) + (K.venom ? red(m.atk * K.atk * AILMENT.venom, s.def, (30 + L * 2) * swell(L)) : 0);
    return `${K.name} ${hits.toFixed(1)}/${(hit / s.hp * 100).toFixed(1)}%${['shot', 'venom', 'chill', 'charge'].filter(t => K[t]).map(t => ({ shot: ' 원거리', venom: ' 독', chill: ' 둔화', charge: ' 돌진' })[t]).join('')}`; }).join('  |  '));
});

// 요일 던전: 단계마다 보상과, 속성 힘을 끝까지 올리는 데 걸리는 주
import { DUNGEON, ELEM, REGION_EL } from '../js/data.js';
console.log('\n요일 던전 (한 번 깼을 때): 단계(몬스터 레벨) 속성석/강화석');
for (const s of [1, 4, 5, 9, 13, 17, 21]) { const lv = DUNGEON.lv + (s - 1) * DUNGEON.stepLv; console.log(`${s}단계(Lv.${lv})  ${DUNGEON.gemGrade(s)}등급 ${DUNGEON.gem(s)}개 / ${DUNGEON.stone(lv)}개`); }
{ const week = DUNGEON.tries.day + DUNGEON.tries.sun; console.log(`속성 하나를 끝까지, 주 ${week}번: ` + [1, 5, 9, 13, 17].map(s => { let c = 0; for (let n = 1; n <= ELEM.max; n++) c += ELEM.cost(n) * ELEM.merge ** (ELEM.grade(n) - DUNGEON.gemGrade(s)); return `${s}단계만 돌면 ${(c / DUNGEON.gem(s) / week).toFixed(1)}주`; }).join(', ')); }
{ const no = REGIONS.filter(R => !REGION_EL[R.name]).map(R => R.name); if (no.length) console.log('속성이 없는 지역(data.js의 REGION_EL에 적는다):', no.join(', ')); }
// 무한의 탑: 층마다 몬스터 레벨, 사냥터 몬스터에 곱하는 배율, 처음 깰 때 보상 (내 레벨 = 몬스터 레벨일 때 레벨업 필요량의 %)
import { TOWER, towerLv, towerPow, towerBoss, towerReward } from '../js/data.js';
console.log('\n무한의 탑: 층 / 몬스터 레벨 / 체력 배율 / 공격 배율 / 골드 / 경험치(레벨업의 %)');
for (const f of [1, 5, 10, 20, 30, 50, 75, 100]) { const lv = towerLv(f), r = towerReward(f, lv); console.log(`${String(f).padStart(4)}층  Lv.${lv}  ×${(TOWER.hp * towerPow(f)).toFixed(2)}  ×${(TOWER.atk * towerPow(f)).toFixed(2)}  ${r.gold} G  ${r.exp} (${(r.exp / expNeed(lv) * 100).toFixed(1)}%)${['', '  보스', '  지역 보스'][towerBoss(f)]}${r.mats ? `  강화석 ${r.mats.stone} · ${r.mats.g}등급 속성석 ${Object.values(r.mats.gem).reduce((a, b) => a + b)}` : ''}`); }
// 보스 연속전: 한 주에 받는 양과 처음 달성할 때의 보상. 몇 명까지 잡는지는 node tools/rush.mjs
import { RUSH, rushPow, rushWeekly, rushFirst } from '../js/data.js';
console.log('\n보스 연속전: 내 레벨 / 매주 15명까지 잡았을 때 골드·강화석 / 처음 15명일 때 강화석');
for (const lv of [30, 50, 80, 120]) { const w = rushWeekly(lv); console.log(`Lv.${lv}  ${w.gold * 15} G · ${w.stone * 15}개  ${rushFirst(15, lv).stone}개  (15번째 보스 체력 ×${(RUSH.hp * rushPow(15)).toFixed(1)})`); }
// 장비 11칸: 모두 같은 레벨, 같은 등급으로 끼고 칸을 한도까지 강화했을 때의 잡는 타수와 버티는 타수 (추천 분배, 패시브 제외, 옵션은 평균)
// 첫 칸은 무기와 갑옷만 끼고 강화하지 않은 것으로, 칸이 늘어 얼마나 세졌는지 비교하는 기준이다
import { PLACES, ENH } from '../js/data.js';
import { itemMods } from '../js/items.js';
console.log('\n장비 11칸: 잡는타수/버티는타수 (무기·갑옷만 Normal | 11칸 Normal | 11칸 Normal + 강화 한도 | 11칸 Epic + 강화 | 11칸 Mythic + 강화)');
for (const [id, c] of Object.entries(CLASSES)) for (const L of [10, 30, 60]) {
  const a = { str: 0, con: 0, dex: 0, int: 0, wis: 0 }, sum = Object.values(c.rec).reduce((x, y) => x + y), m = monStat(L), N = 200;
  for (const k in c.rec) a[k] = Math.floor((L - 1) * POINTS_PER_LV * c.rec[k] / sum);
  const set = (places, g, enh) => { let kill = 0, live = 0; for (let i = 0; i < N; i++) {
    const s = derive(id, L, a), mods = places.flatMap(p => itemMods(makeItem(id, p.slot, L, g), 'eq', enh));
    for (const k in s) { let flat = 0, pct = 0; for (const x of mods) if (x.stat === k) { if (x.kind === 'flat') flat += x.value; else pct += x.value; } s[k] = (s[k] + flat) * (1 + pct); }
    kill += m.hp / red(s.atk * (1 + s.crit * (s.cdmg - 1)), m.def, (40 + L * 2) * swell(L)); live += s.hp / red(m.atk, s.def, (30 + L * 2) * swell(L)); } return `${(kill / N).toFixed(1)}/${(live / N).toFixed(0)}`.padStart(9); };
  const two = PLACES.filter(p => p.id === 'weapon' || p.id === 'armor'), cap = ENH.cap(L);
  console.log(`${c.name} Lv.${L}`.padEnd(12), set(two, 0, 0), set(PLACES, 0, 0), set(PLACES, 0, cap), set(PLACES, 2, cap), set(PLACES, 5, cap));
}
console.log('\n칸 강화: 레벨별 한도와 11칸을 모두 한도까지 올리는 데 드는 강화석');
console.log([20, 40, 60, 80, 100, 120].map(L => { let n = 0; for (let i = 1; i <= ENH.cap(L); i++) n += ENH.cost(i); return `Lv.${L} +${ENH.cap(L)} ${n * PLACES.length}개`; }).join('  '));
// 길드 연구소와 페어리: 끝까지 올리는 데 드는 골드. 자동 사냥으로 버는 골드는 처음부터 더해 대략 30레벨 2만, 50레벨 7만, 80레벨 59만, 100레벨 280만, 120레벨 1,000만(node tools/pace.cjs의 G)
import { LAB, FAIRY, fairyMul } from '../js/data.js';
{ const sum = (f, n) => Array.from({ length: n }, (_, i) => f(i + 1)).reduce((a, b) => a + b, 0), man = (v) => Math.round(v / 1000) / 10 + '만';
  console.log('\n연구 하나의 누적 골드: ' + [5, 10, 15, 20, 25, 30].map(n => `${n}단계 ${man(sum(LAB.cost, n))}`).join('  '));
  console.log('페어리 하나의 누적 골드(등급 포함) / 한 번 공격의 배율: ' + FAIRY.hit.map((_, g) => { const L = (g + 1) * FAIRY.perG; return `Lv.${L} ${man(sum(n => n < 2 ? 0 : FAIRY.cost(n), L) + FAIRY.up.gold.slice(0, g).reduce((a, b) => a + b, 0))} ×${fairyMul(g, L).toFixed(2)}`; }).join('  ')); }

// 버프의 두 글자 이름이 빠지거나 겹치지 않는지
import { RUNES, runeSkill, CLASS_IDS as IDS, allSkills as skillsOf, isBuff, BUFF_SHORT, SHOP as STORE } from '../js/data.js';
{
  const need = new Set(Object.values(STORE.use).filter(u => u.buff).map(u => u.name));
  for (const c of IDS) for (const j of [0, 1]) for (const s of skillsOf(c, j, TIER_LV.length - 1)) if (s.kind === 'a' && (isBuff(s) || s.fx.guard || (s.up || []).some(u => u.guard))) need.add(s.name);
  for (const id in RUNES) for (const j of [0, 1]) { const s = runeSkill(id, j); if (s && (isBuff(s) || s.up.some(u => u.guard))) need.add(s.name); }
  // 각인석: 한 자리의 두 갈래 돌은 종류가 같아야 저장된 스킬 칸이 어긋나지 않는다. 이름은 모두 다르다. 어둠의 정령만 예외다: 정령은 모두 버프 칸에 두고, 저장은 js/save.js의 29가 옮긴다
  const kind = (id, j) => { const s = runeSkill(id, j); return s ? isBuff(s) ? '버프' : '공격' : '효과'; }, odd = Object.keys(RUNES).filter(id => kind(id, 0) !== kind(id, 1) && !(runeSkill(id, 0) && runeSkill(id, 1)?.fx.spirit)), all = [...Object.values(RUNES).flatMap(R => R.of.map(r => r.name)), ...new Set(IDS.flatMap(c => [0, 1].flatMap(j => skillsOf(c, j, TIER_LV.length - 1).map(s => s.name))))], twice = all.filter((n, i) => all.indexOf(n) !== i);
  console.log(odd.length || twice.length ? `!! 각인석: 갈래끼리 종류가 다른 자리 ${odd.join(', ') || '없음'} / 겹치는 이름 ${twice.join(', ') || '없음'}` : `각인석 ${Object.keys(RUNES).length}자리, 갈래마다 다른 돌 확인`);
  const names = [...need].map(n => BUFF_SHORT[n]), miss = [...need].filter(n => BUFF_SHORT[n]?.length !== 2), same = names.filter((n, i) => n && names.indexOf(n) !== i);
  if (miss.length || same.length) console.log(`!! 버프 두 글자 이름(BUFF_SHORT) 빠짐: ${miss.join(', ') || '없음'} / 겹침: ${same.join(', ') || '없음'}`); else console.log(`버프 두 글자 이름 ${need.size}개 확인`);
}
// 몬스터 도감: 모두 채웠을 때의 효과와, 이름이 겹치거나 처치가 세어지지 않는 몬스터가 없는지
import { CODEX, CODEX_PAGES, codexId, DUNGEONS as DGN, RAID_BOSSES, DEEPS, bossOf } from '../js/data.js';
{
  const L = CODEX_PAGES.flatMap(P => P.list), ids = L.map(e => e.id), sum = {}; for (const e of L) sum[e.gain[3]] = (sum[e.gain[3]] || 0) + e.gain[2] * CODEX.at[e.type].length;
  console.log(`\n몬스터 도감 ${L.length}종, 모두 채우면: ` + Object.entries(sum).map(([k, v]) => `${k} +${(v * 100).toFixed(1)}%`).join('  '));
  const boss = [...REGIONS.flatMap((_, i) => [bossOf(i * 5 + 5), bossOf(i * 5 + 125)]), ...DGN.map(D => D.boss), ...RAID_BOSSES], miss = [...Object.keys(MONSTERS).filter(k => !ids.includes(k) && !DEEPS.some(D => D.bosses.some(B => B.kind === k))), ...boss.filter(B => !ids.includes(codexId({ def2: B }))).map(B => B.name)];
  if (new Set(ids).size !== ids.length || miss.length) console.log('!! 도감에 겹치거나 빠진 것:', miss.join(', ') || '이름 겹침'); else console.log('도감에 빠진 몬스터 없음');
}
// 업적, 칭호, 장비·수집 도감: 모두 채웠을 때의 합과, 겹치거나 없는 것을 가리키는 것이 없는지
{
  const D = await import('../js/data.js'), add = (l) => { const s = {}; for (const [k, kind, v] of l) (s[k] ||= [k, kind, 0])[2] += v; return D.modText(Object.values(s)); }, E = D.BOOK_PAGES.flatMap(P => P.list), same = (l) => l.filter((x, i) => l.indexOf(x) !== i), n = D.FEAT.list.reduce((a, F) => a + F.at.length, 0), steps = Math.floor(n / D.FEAT.every);
  console.log(`\n업적 ${D.FEAT.list.length}가지 ${n}단계, 모두 받으면 ${add(D.FEAT.up.map(([k, v]) => [k, 'pct', v * (Math.min(steps, D.FEAT.full) + Math.max(0, steps - D.FEAT.full) * D.FEAT.late)]))}\n칭호 ${D.TITLES.length}개, 모두 얻으면 ${add(D.TITLES.flatMap(T => T.mods))}\n장비·수집 도감 ${E.length}가지, 모두 모으면 ${add(D.BOOK_PAGES.map(P => P.gain))}`);
  const bad = [...same(E.map(e => e.id)), ...same(D.FEAT.list.map(F => F.id)), ...same(D.TITLES.flatMap(T => [T.id, 'name ' + T.name])), ...same(D.TITLES.map(T => `${T.feat} ${T.at}`)), ...D.TITLES.filter(T => !(D.FEAT.list.find(F => F.id === T.feat)?.at.length >= T.at)).map(T => T.id), ...D.FEAT.list.filter(F => !D.FEAT.tabs[F.tab] || F.at.length > D.FEAT[F.r].length || F.at.some((v, i) => i && v <= F.at[i - 1])).map(F => F.id)];
  const top = { codex: CODEX_PAGES.flatMap(P => P.list).length * 5, gearBook: D.BOOK_PAGES.filter(P => P.tab === 'gear').flatMap(P => P.list).length, itemBook: D.BOOK_PAGES.filter(P => P.tab === 'item').flatMap(P => P.list).length, fits: Object.keys(D.FITS).length }; for (const k in top) if (D.FEAT.list.find(F => F.id === k).at.at(-1) > top[k]) bad.push(`${k}(이룰 수 없음)`);
  console.log(bad.length ? `!! 업적·칭호·도감에 겹치거나 어긋난 것: ${bad.join(', ')}` : '업적, 칭호, 도감의 이름과 단계 확인');
}
{ const D = await import('../js/data.js'), no = D.CLASS_IDS.flatMap(c => D.CLASSES[c].jobs.filter((_, j) => !D.PARTS[D.partOf(c, j)]).map(J => J.name)); console.log(no.length ? `!! 역할이 없는 갈래(data.js의 PART_OF에 적는다): ${no.join(', ')}` : '역할이 없는 갈래 없음'); }

// 연계(js/links.js): 적힌 이름이 모두 있는지, 차수와 레벨의 차례가 맞는지, 한 스킬이 두 줄에 없는지, 버프가 끼지 않았는지
import { LINKS } from '../js/links.js';
import { allSkills as every, chainOf } from '../js/data.js';
const broken = [], lone = [];
for (const c of IDS) for (const j of [0, 1]) {
  const A = every(c, j, TIER_LV.length - 1).filter(s => s.kind === 'a'), by = Object.fromEntries(A.map(s => [s.name, s])), after = new Set();
  for (const l of [...LINKS[c].both, ...LINKS[c].jobs[j]].map(l => l.split(' > '))) l.forEach((n, i) => {
    const s = by[n], p = by[l[i - 1]]; if (!s) return broken.push(`${n} 없음`); if (isBuff(s)) broken.push(`${n}은 버프`); if (!i) return;
    if (after.has(n)) broken.push(`${n}이 두 번`); after.add(n); if (p && (p.tier > s.tier || p.tier === s.tier && p.lv >= s.lv)) broken.push(`${p.name} > ${n}의 차례`);
  });
  for (const s of A) { const n = chainOf(c, j, s).length; if (n > 4) broken.push(`${s.name}의 연계가 ${n}단계`); if (!n && !isBuff(s) && s.tier > 2) lone.push(s.name); }
}
console.log(broken.length ? `연계 오류: ${[...new Set(broken)].join(', ')}` : `연계 차례 확인${lone.length ? `. 3차부터 혼자인 스킬: ${lone.join(', ')}` : ''}`); if (broken.length) process.exitCode = 1;

// 소리(js/skillsound.js): 모든 스킬과 각인 스킬에 저마다의 소리가 있는지, 적은 글이 맞는지, 범위를 여러 번 때리는 스킬에 되풀이할 소리가 있는지
import { SKILL_SOUND, WEAPON_SOUND } from '../js/skillsound.js';
import { words } from '../js/voices.js';
import { cryOf } from '../js/cries.js';
import { runesOf as runesFor } from '../js/data.js';
{
  const S = new Map(), bad = [], same = {}; for (const c of IDS) for (const j of [0, 1]) for (const s of [...every(c, j, TIER_LV.length - 1), ...runesFor(c).map(id => runeSkill(id, j, 5))]) if (s?.fx) S.set(s.name, s);
  for (const [n, s] of S) { const q = SKILL_SOUND[n]; if (!q?.[0]) { bad.push(`${n} 없음`); continue; } if (s.fx.type === 'aoe' && s.fx.n > 1 && !q[1]) bad.push(`${n}의 되풀이 소리 없음`); (same[q[0]] ||= []).push(n); }
  for (const n in SKILL_SOUND) if (!S.has(n)) bad.push(`${n}은 없는 스킬`); for (const l of Object.values(same)) if (l.length > 1) bad.push(`같은 소리 ${l.join('·')}`);
  for (const [n, l] of [...Object.entries(SKILL_SOUND), ...Object.entries(WEAPON_SOUND).map(([k, w]) => [k, [w.go, w.hit]])]) for (const x of l) if (x && words(x).includes(null)) bad.push(`${n}의 글이 틀림`);
  for (const c of IDS) if (!WEAPON_SOUND[c]) bad.push(`${c}의 무기 소리 없음`);
  for (const k in MONSTERS) { const x = cryOf({ kind: k, art: MONSTERS[k].art, boss: 0 }); if (!x || words(x).includes(null)) bad.push(`${MONSTERS[k].name}의 울음 없음(js/cries.js)`); }
  console.log(bad.length ? `!! 소리: ${bad.join(', ')}` : `스킬 소리 ${S.size}개, 모두 저마다 다름`); if (bad.length) process.exitCode = 1;
}

// 그림: 목록(js/sheets.js)에 적힌 칸이 PNG의 실제 크기와 맞는지. 모형의 칸(cast.mjs)만 고치고 그림을 다시 만들지 않으면 어긋나서 게임에서 몸이 잘려 보인다
import { readFileSync } from 'node:fs';
import { SHEETS } from '../js/sheets.js';
{
  const bad = []; for (const s of Object.values(SHEETS)) for (const a of [s, s.m && { ...s, ...s.m }, s.s && { ...s, ...s.s }]) {
    if (!a) continue; const f = a.src.split('?')[0], b = readFileSync(new URL('../' + f, import.meta.url)).subarray(0, 24); if (b.readUInt32BE(16) !== a.w * Math.max(...a.n) || b.readUInt32BE(20) !== a.h * a.n.length) bad.push(f);
  }
  console.log(bad.length ? `!! 칸이 어긋난 그림(make.mjs 이름으로 다시 만든다): ${bad.join(', ')}` : `그림 ${Object.keys(SHEETS).length}개의 칸 확인`); if (bad.length) process.exitCode = 1;
}
// 몬스터의 이름(MONSTERS의 열쇠)이 겹치면 나중 것이 먼저 것을 조용히 덮는다
{
  const src = readFileSync(new URL('../js/data.js', import.meta.url), 'utf8'), keys = [...src.matchAll(/(?:^|[{,] |, )\s*(\w+): \{ name: '[^']+', art:/gm)].map(m => m[1]), twice = keys.filter((k, i) => keys.indexOf(k) !== i);
  console.log(twice.length ? `!! 겹치는 몬스터 이름: ${twice.join(', ')}` : `몬스터 이름 ${keys.length}개 확인`); if (twice.length) process.exitCode = 1;
}
