// 봉인된 신전: 봉인 셋을 풀며 점수를 쌓고, 점수로 정해진 등급의 옛 신을 잡으면 권능석이 나온다. 수치는 data.js의 TEMPLE, 전투 공간은 game.js의 enterRun
import { G, enterRun, reward, refill, emit, might, show, backRun, stopBack } from './game.js';
import { TEMPLE, TEMPLE_BOSSES, TEMPLE_FLOORS, POWERS, templeGrade, templePay, monStat } from './data.js';
import { rollGrade } from './items.js';
import { gainPow } from './pow.js';
import { today } from './dungeon.js';
import { N } from './world.js';

const S = TEMPLE.score, F = TEMPLE.fall;
export const templeOpen = () => G.lv >= TEMPLE.lv;
const roll = () => { const d = today(); if (G.tp.day !== d) { G.tp.day = d; G.tp.n = 0; } };
export const templeLeft = () => { if (!templeOpen()) return 0; roll(); return Math.max(0, TEMPLE.tries - G.tp.n); };
// 지금까지의 점수. left: 봉인을 푸는 데 남은 시간(초), st: 이번 판의 기록 { shard 밟은 봉인 조각, hit 바닥 공격에 맞은 수 }
export function scoreOf(st, left) {
  const time = Math.round(S.time * Math.max(0, Math.min(1, left / (TEMPLE.limit - S.fast)))), shard = st.shard * S.shard, dodge = Math.max(0, S.trap - st.hit * S.hit);
  return { time, shard, dodge, sum: time + shard + dodge };
}
// 봉인 조각을 놓을 자리: 주인공에게서 떨어져 있고 서로도 떨어진 곳
function scatter() {
  const h = G.hero, l = [], all = G.world.free.map(c => ({ x: c % N + 0.5, y: Math.floor(c / N) + 0.5 }));
  for (let i = 0; i < 400 && l.length < S.shards; i++) { const p = all[Math.random() * all.length | 0], d = Math.hypot(p.x - h.x, p.y - h.y); if (d > 4 && d < 9 && l.every(q => Math.hypot(p.x - q.x, p.y - q.y) > 4)) l.push(p); }
  return l;
}
function room(i, left, st) {
  const lv = G.lv, last = i === TEMPLE.rooms.length - 1; let next = 2;
  return { id: 'temple', name: `봉인된 신전 · ${TEMPLE.rooms[i]}`, lv, hp: TEMPLE.hp, atk: TEMPLE.atk, region: TEMPLE_FLOORS[i], key: 'temple' + i, seed: 970 + i, mons: [['sGarg', 'sPriest'], ['sPriest', 'sGuard'], ['sGarg', 'sPriest', 'sGuard']][i], count: TEMPLE.count, boss: 0, limit: left, loot: false, soon: TEMPLE_BOSSES[0],
    get now() { return templeGrade(scoreOf(st, this.left ?? left).sum); },
    info() { const R = G.run; return `남은 적 ${G.mons.length} · 조각 ${st.shard}/${S.shards * TEMPLE.rooms.length} · 지금 ${templeGrade(scoreOf(st, R.left).sum).id}`; },
    tick(dt) {
      const h = G.hero, R = G.run; R.shards ||= scatter();
      R.shards = R.shards.filter(p => { if (Math.hypot(p.x - h.x, p.y - h.y) > 0.9) return true; st.shard++; show('봉인 조각', p); G.fx.push({ t: 'txt', x: p.x, y: p.y, z: 26, s: `봉인 조각 +${S.shard}점`, col: '#ffd36a', big: true, a: 0, d: 1.2 }); return false; });
      if ((next -= dt) > 0) return; next = F.every;
      G.zones.push({ x: h.x, y: h.y, r: F.r, t: 0, d: F.wait, atk: monStat(lv).atk * TEMPLE.atk * F.mul, col: '#ffd36a', fall: true, src: {}, got: () => { st.hit++; } });
    },
    clear() { refill(TEMPLE.heal); return last ? seal(st, this.left) : room(i + 1, this.left, st); },
    fail };
}
// 셋째 봉인을 푼 순간의 점수로 등급이 정해지고, 그 등급의 옛 신이 깨어난다
function seal(st, left) {
  const s = scoreOf(st, left), g = templeGrade(s.sum), B = TEMPLE_BOSSES[g.boss]; emit('templeSeal', { g, s });
  return { id: 'temple', name: `봉인된 신전 · ${g.id}등급`, lv: G.lv, hp: B.hp, atk: B.atk, region: TEMPLE_FLOORS[2], key: 'temple9', seed: 979, mons: ['sPriest', 'sGuard'], count: 0, boss: B, limit: TEMPLE.bossLimit, loot: false, now: g,
    clear() {
      const pow = [Object.keys(POWERS)[Math.random() * Object.keys(POWERS).length | 0], rollGrade(g.w)], r = templePay(g, G.lv);
      roll(); G.tp.n++; G.tp.best = Math.max(G.tp.best ?? 0, s.sum); G.tp.stuck = null;
      const on = gainPow(...pow); emit('templeClear', { g, s, pow, on, ...r }); reward(r); return null;
    },
    fail };
}
const fail = (why) => { G.tp.stuck = { lv: G.lv, p: might(), t: Date.now() }; emit('templeEnd', { why }); };
const begin = () => room(0, TEMPLE.limit, { shard: 0, hit: 0 });
export function startTemple() {   // 직접 들어가기. 뒤에서 돌고 있었으면 멈추고 화면에서 처음부터 싸운다
  if (!templeLeft() || G.run || G.party || G.hero.dead) return false;
  if (backRun()?.id === 'temple') stopBack();
  refill(1); emit('templeStart', {}); return enterRun(begin());
}
/* ----- 자동 진행(js/auto.js) ----- */
export function templeRest() {   // 져서 기다리는 중이면 남은 분. 아니면 0
  const Z = G.tp.stuck; if (!Z || G.lv > Z.lv || might() >= Z.p * (1 + TEMPLE.retry)) return 0;
  const m = Math.ceil((Z.t - Date.now()) / 6e4 + TEMPLE.again); return m > TEMPLE.again ? 0 : Math.max(0, m);
}
export const templeNext = () => templeLeft() && !templeRest() ? begin() : null;
