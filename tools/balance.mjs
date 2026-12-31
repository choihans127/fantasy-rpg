// 밸런스 점검표: node tools/balance.mjs
// 2차 갈래마다 한 표. 스킬포인트는 절반을 패시브에 앞에서부터 찍었다고 보고, 장비는 넣지 않는다.
// 포인트를 직업 추천 비율대로 찍었다고 보고, 같은 레벨 몬스터를 몇 대에 잡고 몇 대를 버티는지 본다.
import { CLASSES, monStat, expNeed, derive, POINTS_PER_LV, JOB_LV, SP_JOB, SP_PER_LV, SKILL_MAX, tierSkills, passiveMods } from '../js/data.js';
const red = (d, def, K) => Math.max(1, d * K / (K + def));
function passives(id, job, L) {
  let left = Math.floor(((L - 1) * SP_PER_LV + (job >= 0 ? SP_JOB : 0)) / 2); const sk = {};
  for (const tier of [2, 1]) for (const s of tierSkills(id, job, tier)) if (s.kind === 'p' && L >= s.lv) { const n = Math.min(left, SKILL_MAX); sk[s.id] = n; left -= n; }
  return passiveMods(id, job, sk);
}
for (const [id, c] of Object.entries(CLASSES)) for (const branch of [0, 1]) {
  console.log(`\n${c.name} → ${c.jobs[branch].name}  (레벨 = 스테이지, 추천 분배)`);
  console.log('    Lv  체력  공격  잡는타수 버티는타수 레벨업(마리)');
  for (const L of [1, 5, 10, 20, 30, 50]) {
    const a = { str: 0, con: 0, dex: 0, int: 0, wis: 0 }, sum = Object.values(c.rec).reduce((x, y) => x + y);
    for (const k in c.rec) a[k] = Math.floor((L - 1) * POINTS_PER_LV * c.rec[k] / sum);
    const s = derive(id, L, a), mods = passives(id, L >= JOB_LV ? branch : -1, L), m = monStat(L);
    for (const k in s) { let flat = 0, pct = 0; for (const x of mods) if (x.stat === k) { if (x.kind === 'flat') flat += x.value; else pct += x.value; } s[k] = (s[k] + flat) * (1 + pct); }
    const kill = Math.ceil(m.hp / red(s.atk * (1 + s.crit * (s.cdmg - 1)), m.def, 40 + L * 2)), live = Math.ceil(s.hp / red(m.atk, s.def, 30 + L * 2) / (1 - s.dodge));
    console.log([L, Math.round(s.hp), Math.round(s.atk), kill, live, Math.ceil(expNeed(L) / m.exp)].map(v => String(v).padStart(6)).join(''));
  }
}

// 장비 등급별 영향: 같은 레벨 무기를 들었을 때 일반 몬스터를 잡는 타수 (추가 옵션 제외, 패시브 제외)
import { GRADES, DROPS } from '../js/data.js';
import { makeItem } from '../js/items.js';
console.log('\n무기 등급별 잡는타수 (맨손 → ' + GRADES.map(g => g.name).join(' → ') + ')');
for (const [id, c] of Object.entries(CLASSES)) for (const L of [10, 30]) {
  const a = { str: 0, con: 0, dex: 0, int: 0, wis: 0 }, sum = Object.values(c.rec).reduce((x, y) => x + y);
  for (const k in c.rec) a[k] = Math.floor((L - 1) * POINTS_PER_LV * c.rec[k] / sum);
  const s = derive(id, L, a), m = monStat(L), hits = (w) => (m.hp / red((s.atk + w) * (1 + s.crit * (s.cdmg - 1)), m.def, 40 + L * 2)).toFixed(1);
  console.log(`${c.name} Lv.${L}`.padEnd(12), [0, ...GRADES.map((_, g) => makeItem(id, 'weapon', L, g).atk)].map(w => hits(w).padStart(5)).join(''));
}
console.log('\n한 마리당 나올 확률(%)');
for (const [k, d] of Object.entries(DROPS)) { const t = d.weights.reduce((x, y) => x + y); console.log(k === 'mini' ? '두목  ' : '보스  ', d.weights.map((w, i) => `${GRADES[i].name} ${(w / t * d.chance * 100).toFixed(2)}`).join('  ')); }
