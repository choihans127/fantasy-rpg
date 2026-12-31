// 밸런스 점검표: node tools/balance.mjs
// 같은 레벨 몬스터 기준으로 몇 대에 잡고 몇 대를 버티는지, 레벨업에 몇 마리가 필요한지 본다.
import { CLASSES, monStat, expNeed } from '../js/data.js';
const red = (d, def, K) => Math.max(1, d * K / (K + def));
for (const [id, c] of Object.entries(CLASSES)) {
  console.log(`\n${c.name}  (레벨 = 스테이지, 강화 없음)`);
  console.log('Lv   체력  공격  잡는타수  버티는타수  레벨업까지(마리)');
  for (const L of [1, 5, 10, 20, 30, 50]) {
    const hp = c.base.hp + c.grow.hp * (L - 1), atk = c.base.atk + c.grow.atk * (L - 1), def = c.base.def + c.grow.def * (L - 1), m = monStat(L);
    const kill = Math.ceil(m.hp / red(atk * (1 + c.base.crit * 0.8), m.def, 40 + L * 2)), live = Math.ceil(hp / red(m.atk, def, 30 + L * 2));
    console.log([L, Math.round(hp), Math.round(atk), kill, live, Math.ceil(expNeed(L) / m.exp)].map(v => String(v).padStart(6)).join(''));
  }
}
