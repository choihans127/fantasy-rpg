// 타격감: 맞는 순간의 멈춤과 밀려남, 큰 스킬 때 어두워지는 땅, 보스를 쓰러뜨린 순간의 느린 장면.
// 모두 보이는 것일 뿐이다. 위치, 피해, 공격 간격, 시간은 건드리지 않으니 사냥 속도와 승패가 그대로다. 몬스터의 자리(m.x, m.y)를 옮기지 말고 그릴 때만 민다
// 자주 나는 것일수록 얌전하게 둔다: 기본 공격은 살짝만 밀고 화면을 흔들지 않아야 큰 스킬이 돋보인다
import { G } from './game.js';
import { iso } from './world.js';

const PUSH = { grand: 7, skill: 3.5, crit: 1.5, basic: 1.6 };   // 밀려나는 거리(게임의 점). 큰 스킬, 스킬, 치명타일 때 곱하는 값, 기본 공격
const STOP = { grand: 0.09, skill: 0.06, basic: 0.045 }, BACK = 0.24, TOUGH = [1, 0.45, 0.25];   // 멈추는 시간(초), 밀렸다가 돌아오는 시간, 보스와 지역 보스는 덜 밀린다
const SPOT = { k: 0.42, gap: 5, rise: 0.12, fall: 0.35 };   // 땅이 어두워지는 정도, 다음에 또 어두워지기까지의 시간, 어두워지고 밝아지는 시간
const LAST = { rate: 0.3, d: [0, 0.5, 0.9], gap: 8, k: 0.4 }, CATCH = 0.2;   // 마지막 일격: 느려지는 정도, 길이(보스, 지역 보스), 다음 장면까지의 시간, 어두워지는 정도. 멈춰 둔 만큼은 그 뒤에 전투를 CATCH만큼 빨리 돌려 갚는다

/* ----- 멈춤과 밀려남 ----- */
// 조작하는 캐릭터의 공격이 m에 맞았다. o: hurt가 받은 것. close: 가까이에서 때렸는지
export function jolt(m, h, o, crit, close) {
  const kind = o.heavy ? 'grand' : o.basic ? 'basic' : 'skill', t = G.time, j = m.jolt, k = PUSH[kind] * (crit ? PUSH.crit : 1) * (TOUGH[m.boss] ?? TOUGH[2]) / Math.max(1, m.size) ** 0.5 / (o.n > 1 ? 1.5 : 1);
  if (close && h.swing > 0 && !(t < h.holdEnd)) { h.hold = t; h.holdEnd = t + STOP[kind]; h.holdP = null; }
  if (j && t >= j.t && t < j.t + j.stop + BACK && k < j.k * 1.3) return;   // 밀리는 중에는 더 센 것만 새로 민다. 잇달아 맞아도 떨지 않는다
  let [x, y] = iso(m.x - h.x, m.y - h.y); const l = Math.hypot(x, y); if (l < 0.01) { x = h.flip ? -1 : 1; y = 0; } else { x /= l; y /= l; }
  m.jolt = { t, k, x, y, stop: STOP[kind] };
}
// 지금 밀린 만큼 [가로, 세로]. 멈춘 동안에는 still이 그 시각이라 몸의 움직임도 멈춘다
const REST = { x: 0, y: 0, still: 0, k: 0 };
export function joltOf(m) {
  const j = m.jolt, a = j ? G.time - j.t : -1; if (a < 0 || a > j.stop + BACK) return REST;
  if (a < j.stop) { const s = j.k * 0.4 + (Math.floor(a * 60) % 2 ? 0.5 : -0.5) * Math.min(1, j.k / 3); return { x: j.x * s, y: j.y * s, still: j.t, k: j.k }; }
  const k = (a - j.stop) / BACK, s = j.k * (k < 0.3 ? 0.4 + 0.6 * Math.sin(k / 0.3 * 1.571) : 1 - ((k - 0.3) / 0.7) ** 2); return { x: j.x * s, y: j.y * s, still: 0, k: j.k };
}
// 공격 동작의 진행 p(0.4~0.99)를 때린 순간에 잠깐 붙잡았다가, 늦은 만큼 빨리 따라잡는다. 동작의 길이는 그대로다. left: 동작이 끝날 때까지 남은 시간
export function held(h, p, left) {
  const a = G.time - (h.hold ?? -9); if (!(h.hold <= G.time) || a > 0.5 || p < 0.4) return p; h.holdP ??= Math.max(0.5, Math.min(0.75, p));
  if (G.time < h.holdEnd) return h.holdP; const past = G.time - h.holdEnd; return Math.max(h.holdP, Math.min(p, h.holdP + (0.99 - h.holdP) * past / Math.max(0.01, past + left) + 0.05));
}

/* ----- 큰 스킬: 땅과 나무만 어두워진다. 바닥 예고, 캐릭터, 몬스터, 이펙트는 그대로 밝다 ----- */
let lit = null;
export function spot(sec) { const t = G.time; if (lit && t >= lit.t && t < lit.t + SPOT.gap) return; lit = { t, d: sec + SPOT.fall }; }
export function dim() {
  if (shown) return LAST.k * Math.min(1, (last.d - last.a) / 0.25);
  const a = lit ? G.time - lit.t : -1; return a < 0 || a > lit.d ? 0 : SPOT.k * Math.min(1, a / SPOT.rise, (lit.d - a) / SPOT.fall);
}

/* ----- 쓰러지는 순간 ----- */
// 쓰러진 몬스터는 곧바로 사라지지 않고 맞은 쪽으로 날아가며 흐려진다. 보스면 그 장면을 느리게 보여 준다
// 보스를 잡으면 전투는 그 자리에서 다음 단계로 넘어가므로, 장면에 필요한 것을 담아 두었다가 그것만 그린다. 그동안 화면의 전투는 멈춰 있다
let last = null, owed = 0, lastAt = -1e9, shown = false;
export function fell(m) {
  G.fx.push({ t: 'gone', m, w: G.world, j: m.jolt && G.time - m.jolt.t < 0.1 ? m.jolt : null, x: m.x, y: m.y, a: 0, d: m.boss ? 0.45 : 0.2 });
  const now = performance.now(); if (!m.boss || G.hero.dead || last || now - lastAt < LAST.gap * 1000) return; lastAt = now;
  last = { a: 0, d: LAST.d[m.boss] || LAST.d[2], to: null, keep: { world: G.world, mons: [...G.mons], hero: G.party ? G.hero : { ...G.hero }, pets: G.pets.map(p => ({ ...p })), traps: [...G.traps], fx: [...G.fx], run: G.run, zones: [], shots: [], boss: null, shake: 0.5, time: G.time } };
}
export const slow = () => !!last;
// 한 프레임. 화면의 전투를 얼마나 돌릴지 돌려준다: 느린 장면 동안은 0, 끝난 뒤에는 밀린 만큼 조금 더
export function pass(dt) {
  if (!last) { const k = Math.min(owed, dt * CATCH); owed -= k; return dt + k; }
  const S = last.keep; last.a += dt; if (last.a >= last.d || G.world !== last.to) { end(); return dt; }   // 장면 도중에 다른 곳으로 가거나 캐릭터를 바꾸면 그만둔다
  const k = last.a / last.d, d = dt * (k < 0.6 ? LAST.rate : LAST.rate + (1 - LAST.rate) * (k - 0.6) / 0.4); owed += dt;
  S.time += d; S.shake = Math.max(0, S.shake - dt * 1.5); for (const f of S.fx) f.a += d; S.fx = S.fx.filter(f => f.a < f.d); return 0;
}
function end() { const S = last.keep; for (const m of S.mons) m.jolt = null; if (G.world !== S.world) G.fx = G.fx.filter(f => !S.fx.includes(f)); last = null; }
// 느린 장면이면 담아 둔 것을 G에 잠깐 끼우고 그린다
export function stage(draw) {
  if (!last) return draw(); last.to ??= G.world; const S = last.keep, was = {}; for (const k in S) { was[k] = G[k]; G[k] = S[k]; } shown = true;
  try { draw(); } finally { shown = false; Object.assign(G, was); }
}
