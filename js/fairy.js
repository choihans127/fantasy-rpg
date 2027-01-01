// 페어리: 부르기, 키우기, 따라다니며 돕기. 수치는 data.js의 FAIRY·FAIRIES
import { G, stat, hurt, show, shoot, each, after, help, around, open, emit, weakHere, act } from './game.js';
import { FAIRY, FAIRIES, ELEMENTS, MYTHIC, PARTY_SHARE, fairyMul, bigAt } from './data.js';
import { gemHave, spendGems } from './dungeon.js';

export const fairyOpen = () => G.lv >= FAIRY.lv;
export const fairyOf = (id) => G.fairy.own[id];   // [등급, 레벨]. 아직 부르지 않았으면 undefined
export const maxLv = (g) => (g + 1) * FAIRY.perG;
export function callFairy(id) {
  if (!fairyOpen() || fairyOf(id) || G.gold < FAIRY.call) return false;
  G.gold -= FAIRY.call; G.fairy.own[id] = [0, 1]; if (!G.fairy.on) G.fairy.on = id; emit('hud'); return true;
}
export function takeFairy(id) { if (!fairyOf(id)) return; G.fairy.on = G.fairy.on === id ? '' : id; G.hero.pal = null; emit('hud'); }   // 데리고 다니거나 쉬게 한다
// n레벨까지 올리는 데 드는 골드. 한도까지만 센다
export function lvCost(id, n) { const [g, lv] = fairyOf(id), to = Math.min(maxLv(g), lv + n); let c = 0; for (let i = lv + 1; i <= to; i++) c += FAIRY.cost(i); return { n: to - lv, gold: c }; }
export function raiseLv(id, n) { const c = lvCost(id, n); if (!c.n || G.gold < c.gold) return false; G.gold -= c.gold; fairyOf(id)[1] += c.n; emit('hud'); return true; }
export const gradeNeed = (g) => g >= MYTHIC ? null : { g: g + 1, n: FAIRY.up.gem[g], gold: FAIRY.up.gold[g] };   // g: 속성석 등급
export function raiseGrade(id) {
  const f = fairyOf(id), c = gradeNeed(f[0]); if (!c || G.gold < c.gold || gemHave(id, c.g) < c.n) return false;
  spendGems(id, c.g, c.n); G.gold -= c.gold; f[0]++; emit('hud'); return true;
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
  if (h.dead) return; if (h.bigT <= 0) castBig(id, f, pal); if (pal.acd > 0) return;
  const near = G.mons.map(m => [dist(m, h), m]).filter(([d]) => d <= FAIRY.range).sort((a, b) => a[0] - b[0]).map(x => x[1]); if (!near.length) return;
  pal.acd = FAIRY.cd; act(pal, pal.acd, 0.45); const t = near[0], dx = (t.x - pal.x) - (t.y - pal.y); if (Math.abs(dx) > 0.05) pal.flip = dx < 0; pal.back = false;
  const [g, lv] = f, v = FAIRIES[id].v[g], col = ELEMENTS[id].col, mul = fairyMul(g, lv) * (weakHere() === id ? FAIRY.weakHit : 1);
  const o = { pet: true, name: '페어리', ...(id === 'fire' ? { dot: v, dotT: 3, dotCol: col } : id === 'earth' ? { stun: v } : id === 'dark' ? { vuln: v, vulnT: 4 } : {}) };
  for (const m of near.slice(0, id === 'wind' ? v : 1)) shoot({ x: pal.x, y: pal.y, t: m, col, look: '', spd: 11, hit: () => { show('페어리', m, { col }); hurt(m, mul, o); } });
  if (id === 'water') { h.hp = Math.min(stat('hp'), h.hp + stat('hp') * v); show('페어리', h, { col, follow: true }); }
  if (id === 'light') { h.mp = Math.min(stat('mp'), h.mp + stat('mp') * v); show('페어리', h, { col, follow: true }); }
}

/* ----- 큰 기술: FAIRY.big.cd초마다 저절로 쓴다 -----
   속성마다 { ready 지금 쓰기 좋은지, cast }. 쓰기 좋은 때를 late초까지만 기다린다. 전투 중이 아니면 쓰지 않는다
   b: 이 등급의 값, near: 가까운 순서의 적, k: 평소 공격 한 번의 배율, g: 등급(그림이 화려해지는 정도), o: hurt에 넘길 값 */
const pack = (near) => near.length > 1 || !!near[0]?.boss;   // 여럿이 있거나 두목과 싸울 때
const hurtAlly = (k) => G.party ? G.party.some(p => !p.hero.dead && p.hero.hp < p.hero.max * k) : G.hero.hp < stat('hp') * k;
const crowd = (near, r) => near.map(m => [around(m, r).length + (m.boss ? 3 : 0), m]).sort((a, b) => b[0] - a[0])[0][1];   // 가장 많이 맞힐 수 있는 곳
const BIG = {
  fire: { ready: pack, cast(b, near, k, g, o) {
    const t = crowd(near, b.r), p = { x: t.x, y: t.y }; show(b.name, p, { r: b.r, n: g, drop: true, d: 0.45 });
    after(0.45, () => { show(b.name, p, { r: b.r, n: g }); G.shake = Math.max(G.shake, 0.45); for (const m of around(p, b.r)) hurt(m, k * b.mul, { ...o, dot: b.dot, dotT: b.dotT, dotCol: ELEMENTS.fire.col }); });
  } },
  water: { ready: (near, b) => hurtAlly(b.below) || G.hero.ven > 0 && G.hero.chill > 0, cast(b, near, k, g) {
    const rain = (v) => { const h = G.hero, n = stat('hp') * v; h.hp = Math.min(stat('hp'), h.hp + n); h.ven = 0; h.chill = 0; show(b.name, h, { r: 1.6, n: g, follow: true }); G.fx.push({ t: 'txt', x: h.x, y: h.y, z: 26, s: '+' + Math.round(n), col: '#7ccf5a', a: 0, d: 0.8 }); };
    const v = b.heal * (G.party ? b.raid : 1); rain(v); help(() => rain(v * PARTY_SHARE));   // 레이드에서는 네 페어리가 번갈아 회복해 쓰러지지 않게 되니 줄인다
  } },
  wind: { ready: pack, cast(b, near, k, g, o) {
    const t = crowd(near, b.r), p = { x: t.x, y: t.y }, step = 0.05, len = 1.2; show(b.name, p, { r: b.r, n: g });
    for (let i = 1; i * step <= len; i++) after(i * step, () => { for (const m of around(p, b.r)) { const d = dist(m, p), v = Math.min(d - 0.3, b.pull * step); if (m.boss || v <= 0) continue; const x = m.x + (p.x - m.x) / d * v, y = m.y + (p.y - m.y) / d * v; if (open(x, m.y)) m.x = x; if (open(m.x, y)) m.y = y; } });
    for (let i = 1; i <= b.n; i++) after(len * i / b.n, () => { for (const m of around(p, b.r)) hurt(m, k * b.mul, o); });
  } },
  earth: { ready: (near, b) => near.some(m => dist(m, G.hero) <= b.r), cast(b, near, k, g, o) {
    const h = G.hero, wear = (v) => { G.hero.rock = v; G.hero.rockT = b.dur; }; wear(b.cut); help(() => { if (!(G.hero.rockT > 0)) wear(b.cut * PARTY_SHARE); });
    show(b.name, h, { r: b.r, n: g }); G.shake = Math.max(G.shake, 0.35); for (const m of around(h, b.r)) hurt(m, k * b.mul, { ...o, stun: b.stun });
  } },
  light: { ready: () => G.hero.mp < stat('mp') * 0.7 && Object.values(G.cd).some(t => t > 2), cast(b, near, k, g) {
    const bless = (s) => { const h = G.hero; h.mp = Math.min(stat('mp'), h.mp + stat('mp') * b.mp * s); for (const id in G.cd) G.cd[id] *= 1 - b.cool * s; show(b.name, h, { r: 1.5, n: g, follow: true }); };
    bless(1); help(() => bless(PARTY_SHARE));
  } },
  dark: { ready: (near) => near[0]?.boss || near.some(m => m.hp < m.max * 0.6), cast(b, near, k, g, o) {
    const t = near.find(m => m.boss) || [...near].sort((x, y) => x.hp / x.max - y.hp / y.max)[0]; show(b.name, t, { r: 1.7, n: g, drop: true, d: 0.4 });
    after(0.4, () => {
      const h = G.hero, was = t.hp; if (was <= 0 || !G.mons.includes(t)) return; show(b.name, t, { r: 1.7, n: g });
      hurt(t, k * b.mul * (1 + (b.fin - 1) * (1 - was / t.max)), o);
      const n = Math.min(was - Math.max(0, t.hp), stat('hp') * b.cap); if (h.dead || n <= 0) return;
      h.hp = Math.min(stat('hp'), h.hp + n); G.fx.push({ t: 'line', x: h.x, y: h.y, x2: t.x, y2: t.y, col: ELEMENTS.dark.col, look: '영혼 착취', a: 0, d: 0.6 }, { t: 'txt', x: h.x, y: h.y, z: 26, s: '+' + Math.round(n), col: '#7ccf5a', a: 0, d: 0.8 });
    });
  } },
};
function castBig(id, [g, lv], pal) {
  const h = G.hero, near = G.mons.filter(m => dist(m, h) <= FAIRY.range).sort((a, b) => dist(a, h) - dist(b, h)); if (!near.length) return;
  const b = bigAt(id, g), S = BIG[id]; if (!S.ready(near, b) && h.bigT > -FAIRY.big.late) return;
  h.bigT = FAIRY.big.cd; pal.acd = Math.max(pal.acd, 0.8); pal.move = 1; act(pal, pal.acd, 0.5);   // 큰 기술은 늘 셋째 동작
  G.fx.push({ t: 'txt', x: pal.x, y: pal.y, z: 34, s: b.name, col: ELEMENTS[id].col, big: true, a: 0, d: 1.2 });
  S.cast(b, near, fairyMul(g, lv) * (weakHere() === id ? FAIRY.weakHit : 1), g, { pet: true, name: b.name });
}
