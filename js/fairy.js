// 페어리: 부르기, 키우기, 따라다니며 돕기. 수치는 data.js의 FAIRY·FAIRIES
import { G, stat, hurt, show, shoot, each, after, help, around, open, weakHere, act, addBuff, repal } from './game.js';
import { brief, FAIRY, FAIRIES, ELEMENTS, MYTHIC, PARTY_SHARE, fairyMul, artAt } from './data.js';
import { fallOf } from './fx.js';
import { gemHave, spendGems } from './dungeon.js';

export const fairyOpen = () => G.lv >= FAIRY.lv;
export const fairyOf = (id) => G.fairy.own[id];   // [등급, 레벨]. 아직 부르지 않았으면 undefined
export const maxLv = (g) => (g + 1) * FAIRY.perG;
export function callFairy(id) {
  if (!fairyOpen() || fairyOf(id) || G.gold < FAIRY.call) return false;
  G.gold -= FAIRY.call; G.fairy.own[id] = [0, 1]; if (!G.fairy.on) G.fairy.on = id; repal(); return true;
}
export function takeFairy(id) { if (!fairyOf(id)) return; G.fairy.on = G.fairy.on === id ? '' : id; G.hero.pal = null; repal(); }   // 데리고 다니거나 쉬게 한다
// n레벨까지 올리는 데 드는 골드. 한도까지만 센다
export function lvCost(id, n) { const [g, lv] = fairyOf(id), to = Math.min(maxLv(g), lv + n); let c = 0; for (let i = lv + 1; i <= to; i++) c += FAIRY.cost(i); return { n: to - lv, gold: c }; }
export function raiseLv(id, n) { const c = lvCost(id, n); if (!c.n || G.gold < c.gold) return false; G.gold -= c.gold; fairyOf(id)[1] += c.n; repal(); return true; }
export const gradeNeed = (g) => g >= MYTHIC ? null : { g: g + 1, n: FAIRY.up.gem[g], gold: FAIRY.up.gold[g] };   // g: 속성석 등급
export function raiseGrade(id) {
  const f = fairyOf(id), c = gradeNeed(f[0]); if (!c || G.gold < c.gold || gemHave(id, c.g) < c.n) return false;
  spendGems(id, c.g, c.n); G.gold -= c.gold; f[0]++; repal(); return true;
}

/* ----- 따라다니기와 공격 ----- */
// 떠 있는 페어리는 데리고 다니는 캐릭터의 hero.pal에 둔다 { id, x, y, acd, swing, flip, back }. 캐릭터를 바꾸면 hero와 함께 비워진다
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const fairyTick = (dt) => each(() => tick(dt));   // 레이드에서는 네 캐릭터의 페어리가 모두 돕는다
function tick(dt) {
  let pal = G.hero.pal;
  const id = G.fairy.on, h = G.hero, f = id && fairyOf(id); if (!f) { G.hero.pal = null; return; }
  const side = h.flip ? 1 : -1, to = { x: h.x + side * 0.55, y: h.y - side * 0.55 };   // 주인공의 등 뒤쪽. 화면에서는 옆이 된다
  if (!pal || pal.id !== id || dist(pal, h) > 6) pal = h.pal = { id, ...to, acd: 1, swing: 0, flip: h.flip, back: false };
  const k = 1 - Math.exp(-dt * 5); pal.x += (to.x - pal.x) * k; pal.y += (to.y - pal.y) * k;
  pal.acd -= dt; pal.swing = Math.max(0, pal.swing - dt); if (!pal.swing) { pal.flip = h.flip; pal.back = h.back; }
  h.bigT = (h.bigT ?? FAIRY.big.first) - dt;   // 큰 기술까지 남은 시간. 페어리를 바꾸거나 단계가 바뀌어도 이어진다
  h.twoT = (h.twoT ?? FAIRY.two.first) - dt; if (h.ultT > 0) h.ultT = Math.max(0.001, h.ultT - dt);   // 둘째 기술과 필살기까지 남은 시간. ultT가 0이면 필살기를 기다리지 않는다
  if (h.dead) return; if (h.bigT <= 0) castBig(id, f, pal); if (h.ultT === 0.001) castUlt(id, f, pal); else if (h.twoT <= 0 && f[0] >= FAIRY.at.two) castTwo(id, f, pal); if (pal.acd > 0) return;
  const near = G.mons.map(m => [dist(m, h), m]).filter(([d]) => d <= FAIRY.range).sort((a, b) => a[0] - b[0]).map(x => x[1]); if (!near.length) return;
  pal.acd = FAIRY.cd; act(pal, pal.acd, 0.45); const t = near[0], dx = (t.x - pal.x) - (t.y - pal.y); if (Math.abs(dx) > 0.05) pal.flip = dx < 0; pal.back = false;
  const [g, lv] = f, v = FAIRIES[id].v[g], col = ELEMENTS[id].col, mul = fairyMul(g, lv) * (weakHere() === id ? FAIRY.weakHit : 1);
  const o = { pet: true, name: '페어리', ...(id === 'fire' ? { dot: v, dotT: 3, dotCol: col, ail: 'burn' } : id === 'earth' ? { stun: v } : id === 'dark' ? { vuln: v, vulnT: 4 } : {}) };
  for (const m of near.slice(0, id === 'wind' ? v : 1)) shoot({ x: pal.x, y: pal.y, t: m, col, look: '', spd: 11, hit: () => { show('페어리', m, { col }); hurt(m, mul, o); } });
  if (id === 'water') { h.hp = Math.min(stat('hp'), h.hp + stat('hp') * v); show('페어리', h, { col, follow: true }); }
  if (id === 'light') { h.mp = Math.min(stat('mp'), h.mp + stat('mp') * v); show('페어리', h, { col, follow: true }); }
}

/* ----- 기술: 모두 저절로 쓴다 -----
   큰 기술 BIG(FAIRY.big.cd초마다), 둘째 기술 TWO(Epic부터, FAIRY.two.cd초마다), 필살기 ULT(Mythic, 큰 기술을 every번 쓸 때마다 이어서)
   속성마다 { ready 지금 쓰기 좋은지, cast }. 큰 기술은 쓰기 좋은 때를 late초까지만 기다린다. 전투 중이 아니면 쓰지 않는다
   b: 이 등급의 값, near: 가까운 순서의 적, k: 평소 공격 한 번의 배율, g: 등급, o: hurt에 넘길 값. up(g)이면 각성해서 b의 w로 시작하는 값까지 쓴다 */
const pack = (near) => near.length > 1 || !!near[0]?.boss;   // 여럿이 있거나 보스와 싸울 때
const hurtAlly = (k) => G.party ? G.party.some(p => !p.hero.dead && p.hero.hp < p.hero.max * k) : G.hero.hp < stat('hp') * k;
const crowd = (near, r) => near.map(m => [around(m, r).length + (m.boss ? 3 : 0), m]).sort((a, b) => b[0] - a[0])[0][1];   // 가장 많이 맞힐 수 있는 곳
const up = (g) => g >= FAIRY.at.wake, formOf = (g) => g >= MYTHIC ? 3 : up(g) ? 2 : 1;   // 큰 기술의 그림은 각성과 Mythic에서 한 단계씩 커진다. 그림에는 of로 넘긴다(js/fine/fairies.js)
const strong = (near) => near.find(m => m.boss) || [...near].sort((a, b) => b.hp - a.hp)[0];
const quake = (v) => { G.shake = Math.max(G.shake, v); }, put = (m) => ({ x: m.x, y: m.y });
// 떨어지는 그림을 먼저 보이고 땅에 닿을 때 fn(닿은 자리)을 부른다. m이 있으면 떨어지는 동안 따라간다
function fall(name, p, o, fn, m) { const d = fallOf(name), at = m || p; if (d) { show(name, at, { ...o, drop: true, d }); G.fx.at(-1).follow = at; } after(d, () => { const q = put(at); show(name, q, o); fn(q); }); }
const heal = (v) => { const h = G.hero, n = stat('hp') * v; if (h.dead) return; h.hp = Math.min(stat('hp'), h.hp + n); G.fx.push({ t: 'txt', x: h.x, y: h.y, z: 26, s: '+' + brief(n), col: '#7ccf5a', a: 0, d: 0.8 }); };
const less = (m, fin) => 1 + (fin - 1) * (1 - Math.max(0, m.hp) / m.max);   // 체력이 적은 적일수록 크게. 최대 fin배
const BIG = {
  fire: { ready: pack, cast(b, near, k, g, o) {
    const burn = { ...o, dot: b.dot, dotT: b.dotT, dotCol: ELEMENTS.fire.col, ail: 'burn' };
    fall(b.name, put(crowd(near, b.r)), { r: b.r, of: formOf(g) }, p => { quake(0.45); for (const m of around(p, b.r)) hurt(m, k * b.mul, burn); });
    if (up(g)) for (let i = 1; i <= b.wn; i++) after(i * 0.35, () => { const l = G.mons.filter(m => dist(m, G.hero) <= FAIRY.range); if (l.length) fall('작은 유성', put(l[Math.floor(Math.random() * l.length)]), { r: b.wr }, p => { quake(0.25); for (const m of around(p, b.wr)) hurt(m, k * b.wmul, burn); }); });
  } },
  water: { ready: (near, b) => hurtAlly(b.below) || G.hero.ven > 0 && G.hero.chill > 0, cast(b, near, k, g) {
    const less = G.party ? b.raid : 1;   // 레이드에서는 네 페어리가 번갈아 회복해 쓰러지지 않게 되니 줄인다
    const rain = (s) => { const h = G.hero; heal(b.heal * less * s); h.ven = 0; h.chill = 0; show(b.name, h, { r: 1.6, of: formOf(g), follow: true }); if (up(g)) for (let i = 1; i <= b.wn; i++) after(1 + i, () => heal(b.wheal * less * s)); };
    rain(1); help(() => rain(PARTY_SHARE));
  } },
  wind: { ready: pack, cast(b, near, k, g, o) {
    const p = put(crowd(near, b.r)), n = b.n + (up(g) ? b.wn : 0), step = 0.05, len = n * 0.4; show(b.name, p, { r: b.r, of: formOf(g) });
    for (let i = 1; i * step <= len; i++) after(i * step, () => { for (const m of around(p, b.r)) { const d = dist(m, p), v = Math.min(d - 0.3, b.pull * step); if (m.boss || v <= 0) continue; const x = m.x + (p.x - m.x) / d * v, y = m.y + (p.y - m.y) / d * v; if (open(x, m.y)) m.x = x; if (open(m.x, y)) m.y = y; } });
    for (let i = 1; i <= n; i++) after(len * i / n, () => { for (const m of around(p, b.r)) hurt(m, k * b.mul, o); });
  } },
  earth: { ready: (near, b) => near.some(m => dist(m, G.hero) <= b.r), cast(b, near, k, g, o) {
    const h = G.hero, wear = (v) => { G.hero.rock = v; G.hero.rockT = b.dur; }; wear(b.cut); help(() => { if (!(G.hero.rockT > 0)) wear(b.cut * PARTY_SHARE); });
    show(b.name, h, { r: b.r, of: formOf(g) }); quake(0.35); for (const m of around(h, b.r)) hurt(m, k * b.mul, { ...o, stun: b.stun });
    if (up(g)) after(b.dur, () => { if (h.dead || h !== G.hero) return; show('터지는 바위', h, { r: b.r }); quake(0.35); for (const m of around(h, b.r)) hurt(m, k * b.wmul, o); });
  } },
  light: { ready: () => G.hero.mp < stat('mp') * 0.7 && Object.values(G.cd).some(t => t > 2), cast(b, near, k, g) {
    const bless = (s) => { const h = G.hero; h.mp = Math.min(stat('mp'), h.mp + stat('mp') * b.mp * s); for (const id in G.cd) G.cd[id] *= 1 - b.cool * s; if (up(g)) addBuff(b.name, b.wt, { sdmg: b.wup * s }, s < 1 ? me : undefined); show(b.name, h, { r: 1.5, of: formOf(g), follow: true }); }, me = G.hero;
    bless(1); help(() => bless(PARTY_SHARE));
  } },
  dark: { ready: (near) => near[0]?.boss || near.some(m => m.hp < m.max * 0.6), cast(b, near, k, g, o) {
    const t = near.find(m => m.boss) || [...near].sort((x, y) => x.hp / x.max - y.hp / y.max)[0];
    fall(b.name, put(t), { r: b.r, of: formOf(g) }, p => {
      const h = G.hero, was = Math.max(0, t.hp); if (up(g)) for (const m of around(p, b.wr)) if (m !== t) hurt(m, k * b.mul * b.wpart * less(m, b.fin), o);
      if (was <= 0 || !G.mons.includes(t)) return; hurt(t, k * b.mul * less(t, b.fin), o);
      const n = Math.min(was - Math.max(0, t.hp), stat('hp') * b.cap); if (h.dead || n <= 0) return;
      heal(n / stat('hp')); G.fx.push({ t: 'line', by: h.who, x: h.x, y: h.y, x2: p.x, y2: p.y, col: ELEMENTS.dark.col, look: '영혼 착취', a: 0, d: 0.6 });
    }, t);
  } },
};
const some = (near) => near.length > 0;
const TWO = {
  fire: { ready: some, cast(b, near, k, g, o, pal) {   // 적이 불보다 적으면 한 적에게 여럿이 날아간다
    for (let i = 0; i < b.n; i++) after(i * 0.12, () => { const l = near.filter(m => m.hp > 0); if (l.length) shoot({ x: pal.x, y: pal.y, t: l[i % l.length], col: '#6ac8ff', look: b.name, spd: 8, hit: () => { const m = l[i % l.length]; show(b.name, m, { r: b.r }); hurt(m, k * b.mul, o); } }); });
  } },
  water: { ready: (near) => G.hero.hp < stat('hp') * 0.9 || near.length > 2 || !!near[0]?.boss, cast(b) {
    const wrap = (s) => { const h = G.hero; h.ward = Math.max(h.ward, stat('hp') * b.pct * s); h.wardT = Math.max(h.wardT, b.t); show(b.name, h, { r: 1.4, follow: true }); };
    wrap(1); help(() => wrap(PARTY_SHARE));
  } },
  wind: { ready: (near, b) => around(G.hero, b.r).length > 0, cast(b, near, k, g, o) {
    show(b.name, G.hero, { r: b.r, of: b.n, follow: true }); for (let i = 0; i < b.n; i++) after(0.08 + i * b.gap, () => { for (const m of around(G.hero, b.r)) hurt(m, k * b.mul, o); });
  } },
  earth: { ready: some, cast(b, near, k, g, o) { const p = put(crowd(near, b.r)); show(b.name, p, { r: b.r }); quake(0.2); for (const m of around(p, b.r)) hurt(m, k * b.mul, { ...o, stun: b.stun }); } },
  light: { ready: some, cast(b, near, k, g, o) { const t = strong(near); fall(b.name, put(t), { r: b.r }, () => { quake(0.2); hurt(t, k * b.mul, o); }, t); } },
  dark: { ready: some, cast(b, near, k, g, o) { for (const m of near.slice(0, b.n)) { show(b.name, m, { r: b.r }); hurt(m, k * b.mul, { ...o, weak: b.weak, weakT: b.weakT }); } } },
};
// 여러 번 맞는 필살기: 첫 타격의 그림 하나가 끝까지 잇는다
const pelt = (b, p, k, o) => { show(b.name, p, { r: b.r, of: b.n }); for (let i = 0; i < b.n; i++) after(i * b.gap + 0.12, () => { quake(0.2); for (const m of around(p, b.r)) hurt(m, k * b.mul, o); }); };
const ULT = {
  fire: (b, p, k, o) => pelt(b, p, k, o),
  water: (b, p, k, o) => { show(b.name, p, { r: b.r }); after(b.lag, () => { quake(0.45); for (const m of around(p, b.r)) hurt(m, k * b.mul, { ...o, weak: b.weak, weakT: b.weakT }); }); },
  wind: (b, p, k, o) => pelt(b, p, k, o),
  earth: (b, p, k, o) => fall(b.name, p, { r: b.r }, q => { quake(0.6); for (const m of around(q, b.r)) hurt(m, k * b.mul, { ...o, stun: b.stun }); }),
  light: (b, p, k, o) => { const h = G.hero; h.mp = Math.min(stat('mp'), h.mp + stat('mp') * b.mp); pelt(b, p, k, o); },
  dark: (b, p, k, o) => { show(b.name, p, { r: b.r }); after(b.lag, () => { quake(0.45); for (const m of around(p, b.r)) hurt(m, k * b.mul * less(m, b.fin), o); }); },
};
const foes = () => G.mons.filter(m => dist(m, G.hero) <= FAIRY.range).sort((a, b) => dist(a, G.hero) - dist(b, G.hero));
const power = (id, [g, lv]) => fairyMul(g, lv) * (weakHere() === id ? FAIRY.weakHit : 1);
const pose = (pal, name, id, big) => { pal.acd = Math.max(pal.acd, 0.8); pal.move = 1; act(pal, pal.acd, 0.5); G.fx.push({ t: 'txt', by: G.hero.who, x: pal.x, y: pal.y, z: 34, s: name, col: ELEMENTS[id].col, big, a: 0, d: big ? 1.2 : 0.9 }); };   // 기술은 늘 셋째 동작
function castBig(id, f, pal) {
  const h = G.hero, near = foes(), g = f[0]; if (!near.length) return;
  const b = artAt(id, 'big', g), S = BIG[id]; if (!S.ready(near, b) && h.bigT > -FAIRY.big.late) return;
  h.bigT = FAIRY.big.cd; h.twoT = Math.max(h.twoT, 2.5); pose(pal, b.name, id, true); S.cast(b, near, power(id, f), g, { pet: true, name: b.name });
  h.bigN = (h.bigN || 0) + 1; if (g >= FAIRY.at.ult && h.bigN % FAIRY.ult.every === 0) h.ultT = FAIRY.ult.wait;
}
function castTwo(id, f, pal) {
  const b = artAt(id, 'two', f[0]), near = foes(); if (!near.length || !TWO[id].ready(near, b)) return;
  G.hero.twoT = FAIRY.two.cd; pose(pal, b.name, id, false); TWO[id].cast(b, near, power(id, f), f[0], { pet: true, name: b.name }, pal);
}
function castUlt(id, f, pal) {
  const b = artAt(id, 'ult', f[0]), near = foes(); if (!near.length) return;
  G.hero.ultT = 0; pose(pal, b.name, id, true); ULT[id](b, put(crowd(near, b.r)), power(id, f), { pet: true, name: b.name });
}
// 미리 그려 둘 그림(js/render.js): [이름, 범위(칸), of]
export function fairyLooks() {
  const id = G.fairy.on, f = id && fairyOf(id); if (!f) return []; const g = f[0], B = artAt(id, 'big', g), T = artAt(id, 'two', g), U = artAt(id, 'ult', g), L = [[B.name, B.r || (id === 'water' ? 1.6 : 1.5), formOf(g)]];
  if (g >= FAIRY.at.two) L.push([T.name, T.r || 1.4, id === 'wind' ? T.n : 1]); if (up(g) && id === 'fire') L.push(['작은 유성', B.wr, 1]); if (up(g) && id === 'earth') L.push(['터지는 바위', B.r, 1]); if (g >= FAIRY.at.ult) L.push([U.name, U.r, U.gap ? U.n : 1]); return L;
}
