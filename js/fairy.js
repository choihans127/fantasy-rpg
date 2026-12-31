// 페어리: 부르기, 키우기, 따라다니며 돕기. 수치는 data.js의 FAIRY·FAIRIES
import { G, stat, hurt, show, shoot, each, emit, weakHere } from './game.js';
import { FAIRY, FAIRIES, ELEMENTS, MYTHIC, fairyMul } from './data.js';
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
  if (h.dead || pal.acd > 0) return;
  const near = G.mons.map(m => [dist(m, h), m]).filter(([d]) => d <= FAIRY.range).sort((a, b) => a[0] - b[0]).map(x => x[1]); if (!near.length) return;
  pal.acd = FAIRY.cd; pal.swing = 0.4; const t = near[0], dx = (t.x - pal.x) - (t.y - pal.y); if (Math.abs(dx) > 0.05) pal.flip = dx < 0; pal.back = false;
  const [g, lv] = f, v = FAIRIES[id].v[g], col = ELEMENTS[id].col, mul = fairyMul(g, lv) * (weakHere() === id ? FAIRY.weakHit : 1);
  const o = { pet: true, name: '페어리', ...(id === 'fire' ? { dot: v, dotT: 3, dotCol: col } : id === 'earth' ? { stun: v } : id === 'dark' ? { vuln: v, vulnT: 4 } : {}) };
  for (const m of near.slice(0, id === 'wind' ? v : 1)) shoot({ x: pal.x, y: pal.y, t: m, col, look: '', spd: 11, hit: () => { show('페어리', m, { col }); hurt(m, mul, o); } });
  if (id === 'water') { h.hp = Math.min(stat('hp'), h.hp + stat('hp') * v); show('페어리', h, { col, follow: true }); }
  if (id === 'light') { h.mp = Math.min(stat('mp'), h.mp + stat('mp') * v); show('페어리', h, { col, follow: true }); }
}
