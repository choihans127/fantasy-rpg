// 밸런스 점검표: node tools/balance.mjs
// 포인트를 직업 추천 비율대로 찍었다고 보고, 같은 레벨 몬스터를 몇 대에 잡고 몇 대를 버티는지 본다.
import { CLASSES, monStat, expNeed, derive, POINTS_PER_LV } from '../js/data.js';
const red = (d, def, K) => Math.max(1, d * K / (K + def));
for (const [id, c] of Object.entries(CLASSES)) {
  console.log(`\n${c.name}  (레벨 = 스테이지, 추천 분배)`);
  console.log('    Lv  체력  공격  잡는타수 버티는타수 레벨업(마리)');
  for (const L of [1, 5, 10, 20, 30, 50]) {
    const a = { str: 0, con: 0, dex: 0, int: 0, wis: 0 }, sum = Object.values(c.rec).reduce((x, y) => x + y);
    for (const k in c.rec) a[k] = Math.floor((L - 1) * POINTS_PER_LV * c.rec[k] / sum);
    const s = derive(id, L, a), m = monStat(L);
    const kill = Math.ceil(m.hp / red(s.atk * (1 + s.crit * 0.8), m.def, 40 + L * 2)), live = Math.ceil(s.hp / red(m.atk, s.def, 30 + L * 2));
    console.log([L, Math.round(s.hp), Math.round(s.atk), kill, live, Math.ceil(expNeed(L) / m.exp)].map(v => String(v).padStart(6)).join(''));
  }
}
