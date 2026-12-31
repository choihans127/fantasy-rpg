// 게임 규칙: 캐릭터, 몬스터, 전투, 스킬, 스테이지 진행
import { CLASSES, MONSTERS, monStat, expNeed, derive, regionOf, KILLS_PER_STAGE, POINTS_PER_LV, SHOP, GEAR, GRADES, MYTHIC, BOSS_STAT, isBossStage, bossOf } from './data.js';
import { rollDrop, shopItem, power, sellPrice, itemMods } from './items.js';
import { makeWorld, blocked, clearLine, nextStep, N } from './world.js';

export const G = {
  cls: null, lv: 1, exp: 0, gold: 0, stage: 1, best: 1, push: true, auto: true, attr: { str: 0, con: 0, dex: 0, int: 0, wis: 0 }, pts: 0, eq: { weapon: null, armor: null }, inv: [], hunt: false, bag: { hp: 3, mp: 1, atkS: 0, defS: 0 }, potT: 0,
  kills: 0, world: null, hero: null, mons: [], shots: [], zones: [], fx: [], cd: [0, 0, 0, 0], gcd: 0, time: 0, boss: null, shake: 0,
  joy: { on: false, x: 0, y: 0 }, events: [],   // events: 화면(UI)에 알릴 일
};
const rnd = (a, b) => a + Math.random() * (b - a);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const emit = (type, data) => G.events.push({ type, ...data });

/* ----- 능력치: 기본값 + 수정치 목록(출처별로 넣고 뺀다) ----- */
export function stat(name) {
  const h = G.hero, base = derive(G.cls, G.lv, G.attr)[name];
  let flat = 0, pct = 0;
  for (const m of h.mods) if (m.stat === name) { if (m.kind === 'flat') flat += m.value; else pct += m.value; }
  return (base + flat) * (1 + pct);
}
function dropMods(src) { G.hero.mods = G.hero.mods.filter(m => m.src !== src); }
// 포인트 찍기. 최대 체력·마나가 늘면 늘어난 만큼만 현재 값에 더한다.
export function allocate(k, n = 1) {
  n = Math.min(n, G.pts); if (n <= 0) return false;
  const hp = stat('hp'), mp = stat('mp'); G.attr[k] += n; G.pts -= n;
  G.hero.hp += stat('hp') - hp; G.hero.mp += stat('mp') - mp; emit('hud'); return true;
}
export function allocateRec() {   // 직업 추천 비율대로 남은 포인트를 모두 찍는다
  const rec = CLASSES[G.cls].rec, keys = Object.keys(rec); let i = 0, guard = 0;
  const order = keys.flatMap(k => Array(rec[k]).fill(k));
  while (G.pts > 0 && guard++ < 9999) allocate(order[i++ % order.length]);
}
/* ----- 상점과 소지품 ----- */
function applyGear() {
  dropMods('eq'); G.hero.mods.push(...itemMods(G.eq.weapon, 'eq'), ...itemMods(G.eq.armor, 'eq'));
}
// 착용. 가방에 있던 장비면 빼고, 벗은 장비는 가방으로 간다. 늘어난 최대 체력만큼은 바로 채운다.
export function equip(it) {
  const i = G.inv.indexOf(it), old = G.eq[it.slot], hp = stat('hp'); if (i >= 0) G.inv.splice(i, 1);
  G.eq[it.slot] = it; applyGear(); if (old) stash(old);
  const h = G.hero; h.hp = Math.min(stat('hp'), h.hp + Math.max(0, stat('hp') - hp)); h.mp = Math.min(stat('mp'), h.mp); emit('hud');
}
// 가방에 넣기. 가득 차면 가장 낮은 등급의 약한 장비부터 판다.
function stash(it) {
  G.inv.push(it); if (G.inv.length <= GEAR.bagMax) return null;
  const worst = G.inv.reduce((a, b) => (b.g - a.g || power(b) - power(a)) < 0 ? b : a); sellItem(worst); return worst;
}
export function sellItem(it) { const i = G.inv.indexOf(it); if (i < 0) return; G.inv.splice(i, 1); G.gold += sellPrice(it); emit('hud'); }
export function sellWeak() { for (const it of [...G.inv]) if (it.g <= 2 && power(it) <= power(G.eq[it.slot])) sellItem(it); }   // 지금 것보다 약한 Epic 이하만
// 보스 드롭. 자동 사냥 중이고 더 강하면 바로 착용한다.
function gain(it) {
  const h = G.hero, up = G.auto && power(it) > power(G.eq[it.slot]); let sold = null;
  if (up) equip(it); else sold = stash(it);
  G.fx.push({ t: 'beam', x: h.x, y: h.y, col: GRADES[it.g].col, myth: it.g === MYTHIC, a: 0, d: it.g === MYTHIC ? 3.5 : 1.4 });
  if (it.g === MYTHIC) G.shake = 1;
  emit('drop', { item: it, note: up ? '바로 착용했습니다' : sold ? `가방이 가득 차 ${sold.name} 판매` : '가방에 넣었습니다' });
}
// 이미 잡은 지역 보스를 되풀이해서 잡는다. 단계는 올라가지 않는다.
export function hunt(stage) { if (G.hero.dead || !isBossStage(stage) || stage >= G.best) return; G.hunt = true; G.push = true; G.stage = stage; loadStage(); }
export function endHunt() { if (G.hero.dead) return; G.hunt = false; G.push = true; G.stage = G.best; loadStage(); }
// 상점 장비는 사는 즉시 착용한다. 지금 것보다 약하면 살 수 없다.
export function buyGear(slot, i) {
  const it = slot === 'weapon' ? SHOP.weapon[G.cls][i] : SHOP.armor[i], price = it[it.length - 1];
  const item = shopItem(G.cls, slot, i);
  if (G.lv < it[1] || G.gold < price || power(item) <= power(G.eq[slot])) return false;
  G.gold -= price; equip(item); return true;
}
export function buyItem(k) { const it = SHOP.use[k]; if (G.gold < it.price) return false; G.gold -= it.price; G.bag[k]++; emit('hud'); return true; }
export function useItem(k) {
  const h = G.hero, it = SHOP.use[k]; if (h.dead || !G.bag[k]) return false;
  if (k === 'hp' || k === 'mp') {
    if (G.potT > 0 || h[k] >= stat(k) - 1) return false;
    const amt = stat(k) * 0.4; h[k] = Math.min(stat(k), h[k] + amt); G.potT = 3;
    G.fx.push({ t: 'txt', x: h.x, y: h.y, z: 26, s: '+' + Math.round(amt), col: k === 'hp' ? '#7ccf5a' : '#7ab0ff', a: 0, d: 0.8 });
  } else {
    h.mods = h.mods.filter(m => !(m.src === 'buff' && m.tag === it.name)); h.buffs = h.buffs.filter(b => b.name !== it.name);
    h.buffs.push({ name: it.name, t: 60 }); for (const s in it.buff) h.mods.push({ src: 'buff', tag: it.name, stat: s, kind: 'pct', value: it.buff[s] });
    G.fx.push({ t: 'ring', x: h.x, y: h.y, r: 1.5, col: '#f0c24b', fill: true, a: 0, d: 0.6 });
  }
  G.bag[k]--; emit('hud'); return true;
}
function levelUps() { let n = 0; while (G.exp >= expNeed(G.lv)) { G.exp -= expNeed(G.lv); G.lv++; G.pts += POINTS_PER_LV; n++; } return n; }
// 방어력 K만큼이면 피해가 절반. 방어를 아무리 쌓아도 0이 되지 않는다.
const reduce = (dmg, def, K) => Math.max(1, Math.round(dmg * K / (K + def)));

/* ----- 시작 / 스테이지 ----- */
export function start(save) {
  Object.assign(G, save);
  G.hero = { x: 0, y: 0, flip: false, back: false, hp: 1, mp: 1, acd: 0, swing: 0, moving: false, dead: 0, mods: [], buffs: [], pathT: 0, step: null };
  applyGear(); loadStage(true);
  G.hero.hp = stat('hp'); G.hero.mp = stat('mp');
}
let worldKey = '';
function loadStage(fresh) {
  const key = Math.floor((G.stage - 1) / 5) + '';
  if (key !== worldKey || fresh) { worldKey = key; G.world = makeWorld(regionOf(G.stage), +key + 1); Object.assign(G.hero, G.world.start); }
  G.mons = []; G.shots = []; G.zones = []; G.kills = 0; G.boss = null;
  for (let i = 0; i < 7; i++) spawn();
  emit('stage');
}
function spawn(boss, near) {
  const w = G.world, R = w.region, h = G.hero; let x, y, n = 0;
  do { const c = w.free[Math.random() * w.free.length | 0]; x = (c % N) + 0.5; y = ((c / N) | 0) + 0.5; n++; }
  while ((near ? Math.hypot(x - near.x, y - near.y) > 2.5 : Math.hypot(x - h.x, y - h.y) < 4 || Math.hypot(x - h.x, y - h.y) > (boss ? 7 : 11)) && n < 200);
  const b = boss ? (isBossStage(G.stage) ? 2 : 1) : 0, B = b === 2 ? bossOf(G.stage) : null, S = b ? (B ? BOSS_STAT.boss : BOSS_STAT.mini) : { hp: 1, atk: 1, exp: 1, gold: 1, hit: 1.05, size: 1 };   // boss: 1 두목, 2 지역 보스
  const kind = B ? B.kind : R.mons[Math.random() * R.mons.length | 0], K = MONSTERS[kind], s = monStat(G.stage);
  const m = { kind, name: B ? B.name : (b ? '두목 ' : '') + K.name, def2: B, hit: S.hit, size: S.size, scd: 3, sk: 0, x, y, boss: b, lv: G.stage, max: Math.round(s.hp * K.hp * S.hp), atk: s.atk * K.atk * S.atk, def: s.def,
    exp: s.exp * S.exp, gold: s.gold * S.gold, spd: K.spd, fly: K.fly || 0, acd: rnd(0.3, 1), stun: 0, slow: 0, flash: 0, flip: false, back: false, ph: rnd(0, 6), wx: x, wy: y, wt: 0,
    tint: B ? B.tint : R.tint[Math.random() * R.tint.length | 0] };
  m.hp = m.max; G.mons.push(m); if (b) { G.boss = m; emit('boss', { name: m.name, big: b === 2 }); }
}
// 지역 보스의 기술. 바닥에 원을 먼저 보여 주고 wait초 뒤에 터진다.
function bossSkill(m) {
  const B = m.def2, s = B.skills[m.sk++ % B.skills.length], h = G.hero;
  const zone = (x, y, o = {}) => G.zones.push({ x, y, r: s.r, t: 0, d: s.wait, atk: m.atk * s.mul, col: B.col, src: m, ...o });
  if (s.t === 'summon') { for (let i = 0; i < s.n; i++) spawn(false, m); G.fx.push({ t: 'ring', x: m.x, y: m.y, r: 2.5, col: B.col, fill: true, a: 0, d: 0.6 }); return; }
  if (s.t === 'slam') { zone(m.x, m.y); m.root = s.wait; }
  if (s.t === 'leap') { zone(h.x, h.y, { leap: true }); m.root = s.wait; }
  if (s.t === 'rain') for (let i = 0; i < s.n; i++) { const a = rnd(0, 6.28), r = i ? rnd(1.2, 3) : 0; zone(h.x + Math.cos(a) * r, h.y + Math.sin(a) * r, { fall: true }); }
}
function updateZones(dt) {
  const h = G.hero;
  for (const z of G.zones) {
    z.t += dt; if (z.t < z.d) continue;
    if (z.leap && !blocked(G.world, z.x, z.y)) { z.src.x = z.x; z.src.y = z.y; }
    G.fx.push({ t: 'ring', x: z.x, y: z.y, r: z.r, col: z.col, fill: true, a: 0, d: 0.4 }); G.shake = Math.max(G.shake, 0.4);
    if (dist(z, h) <= z.r) heroHit(z);
    if (h.dead) break;
  }
  G.zones = h.dead ? [] : G.zones.filter(z => z.t < z.d);
}
export function challenge() { if (G.hunt) return endHunt(); G.push = true; emit('hud'); }

/* ----- 피해 ----- */
function hurt(m, mul, o = {}) {
  if (m.hp <= 0) return;
  const crit = Math.random() < stat('crit') + (o.crit || 0);
  const d = reduce(stat('atk') * mul * rnd(0.9, 1.1) * (crit ? 1.8 : 1), m.def, 40 + G.stage * 2);
  m.hp -= d; m.flash = 0.1; if (o.stun) m.stun = o.stun; if (o.slow) m.slow = o.slow;
  G.fx.push({ t: 'txt', x: m.x, y: m.y, z: 14 + m.fly + (m.size - 1) * 14, s: String(d), col: crit ? '#ffd040' : '#ffffff', big: crit, a: 0, d: 0.7 });
  G.fx.push({ t: 'spark', x: m.x, y: m.y, z: 6 + m.fly, a: 0, d: 0.15 });
  if (G.eq.weapon && G.eq.weapon.g === MYTHIC) G.fx.push({ t: 'mythHit', x: m.x, y: m.y, z: 8 + m.fly, rot: rnd(0, 6.28), a: 0, d: 0.35 });
  if (crit || m.boss) G.shake = Math.max(G.shake, crit ? 0.35 : 0.15);
  if (m.hp <= 0) kill(m);
}
function kill(m) {
  G.mons.splice(G.mons.indexOf(m), 1); G.gold += m.gold; G.exp += m.exp;
  G.fx.push({ t: 'txt', x: m.x, y: m.y, z: 24, s: '+' + m.gold + 'G', col: '#f0c24b', a: 0, d: 0.9 });
  G.fx.push({ t: 'ring', x: m.x, y: m.y, r: 0.7, col: '#ffffff', a: 0, d: 0.25 });
  if (levelUps()) {
    const h = G.hero; h.hp = stat('hp'); h.mp = stat('mp');
    G.fx.push({ t: 'txt', x: h.x, y: h.y, z: 34, s: 'LEVEL UP', col: '#7ccf5a', big: true, a: 0, d: 1.2 });
    G.fx.push({ t: 'ring', x: h.x, y: h.y, r: 2.2, col: '#7ccf5a', a: 0, d: 0.6 }); emit('levelup');
  }
  if (m.boss) {
    const it = rollDrop(G.cls, G.stage, G.lv, m.boss === 2); G.boss = null;
    if (!G.hunt) { G.stage++; G.best = Math.max(G.best, G.stage); }
    emit('clear', { hunt: G.hunt }); loadStage(); if (it) gain(it); return;
  }
  G.kills++;
  if (G.push && G.kills >= KILLS_PER_STAGE && !G.boss) spawn(true);
  setTimeout(() => { if (G.mons.length < 7 + (G.boss ? 1 : 0)) spawn(); }, 600);
  emit('hud');
}
function heroHit(m) {
  const h = G.hero; if (h.dead) return;
  const d = reduce(m.atk * rnd(0.85, 1.15), stat('def'), 30 + G.stage * 2); h.hp -= d;
  G.fx.push({ t: 'txt', x: h.x, y: h.y, z: 22, s: '-' + d, col: '#ff6a5a', a: 0, d: 0.6 }); G.shake = Math.max(G.shake, 0.12);
  if (h.hp <= 0) {
    h.hp = 0; h.dead = 2.5; h.buffs = []; dropMods('buff');
    if (G.hunt) { G.hunt = false; G.stage = Math.max(1, G.best - 1); } else G.stage = Math.max(1, G.stage - (G.boss ? 0 : 1));
    G.push = false; emit('dead');
  }
}

/* ----- 스킬 ----- */
export const target = () => { let b = null, bd = 1e9; for (const m of G.mons) { const d = dist(m, G.hero) - (m.boss && G.boss ? 0 : 0); if (d < bd) { bd = d; b = m; } } return b; };
const around = (p, r) => G.mons.filter(m => dist(m, p) <= r);
function face(t) { const h = G.hero, dx = t.x - h.x, dy = t.y - h.y; if (Math.abs(dx - dy) > 0.05) h.flip = dx - dy < 0; h.back = dx + dy < -0.05; }
function blast(p, f, col) {
  G.fx.push({ t: 'ring', x: p.x, y: p.y, r: f.r, col, fill: true, a: 0, d: 0.45 }); G.shake = Math.max(G.shake, 0.3);
  for (const m of around(p, f.r)) hurt(m, f.mul);
}
export function cast(i) {
  const c = CLASSES[G.cls], s = c.skills[i], h = G.hero, f = s.fx, t = target();
  if (h.dead || G.lv < s.lv || G.cd[i] > 0 || h.mp < s.mp) return false;
  const col = f.col || c.fx, reach = Math.max(stat('range') * 1.25, 1.6);
  if (f.type === 'heal') { const amt = stat('hp') * f.pct * stat('heal'); h.hp = Math.min(stat('hp'), h.hp + amt); G.fx.push({ t: 'ring', x: h.x, y: h.y, r: 1.2, col: '#7ccf5a', fill: true, a: 0, d: 0.6 }, { t: 'txt', x: h.x, y: h.y, z: 26, s: '+' + Math.round(amt), col: '#7ccf5a', a: 0, d: 0.8 }); }
  else if (f.type === 'buff') { h.buffs = h.buffs.filter(b => b.name !== s.name); h.buffs.push({ name: s.name, t: f.dur }); for (const k of ['atk', 'def', 'crit']) if (f[k]) h.mods.push({ src: 'buff', tag: s.name, stat: k, kind: k === 'crit' ? 'flat' : 'pct', value: f[k] }); G.fx.push({ t: 'ring', x: h.x, y: h.y, r: 1.5, col, fill: true, a: 0, d: 0.6 }); }
  else if (f.type === 'aoe' && f.at === 'self') { if (!around(h, f.r).length) return false; blast(h, f, col); }
  else {
    if (!t) return false; const d = dist(t, h);
    if (f.type === 'dash') { if (d > 6 || !clearLine(G.world, h.x, h.y, t.x, t.y)) return false; const k = Math.max(0, d - 0.8) / (d || 1); G.fx.push({ t: 'line', x: h.x, y: h.y, x2: t.x, y2: t.y, col, a: 0, d: 0.2 }); h.x += (t.x - h.x) * k; h.y += (t.y - h.y) * k; hurt(t, f.mul, f); }
    else if (d > reach) return false;
    else if (f.type === 'hit') { for (let n = 0; n < (f.n || 1); n++) setTimeout(() => t.hp > 0 && hurt(t, f.mul, f), n * 90); }
    else if (f.type === 'proj') G.shots.push({ x: h.x, y: h.y, t, col, spd: 14, hit: () => hurt(t, f.mul, f) });
    else if (f.type === 'chain') { let p = h; for (const m of [t, ...around(t, 4).filter(m => m !== t)].slice(0, f.n)) { G.fx.push({ t: 'line', x: p.x, y: p.y, x2: m.x, y2: m.y, col, a: 0, d: 0.25 }); hurt(m, f.mul); p = { x: m.x, y: m.y }; } }
    else if (f.type === 'aoe') { const p = { x: t.x, y: t.y }; if (f.proj) G.shots.push({ x: h.x, y: h.y, t: p, col, spd: 12, hit: () => blast(p, f, col) }); else { G.fx.push({ t: 'fall', x: p.x, y: p.y, col, a: 0, d: 0.3 }); setTimeout(() => blast(p, f, col), 300); } }
    face(t);
  }
  G.cd[i] = s.cd; h.mp -= s.mp; h.swing = 0.25; emit('cast', { name: s.name }); return true;
}

/* ----- 매 프레임 ----- */
function move(e, dx, dy, sp, dt) {
  const l = Math.hypot(dx, dy); if (l < 0.001) return false;
  const vx = dx / l * sp * dt, vy = dy / l * sp * dt, w = G.world; let ok = false;
  if (!blocked(w, e.x + vx, e.y)) { e.x += vx; ok = true; }
  if (!blocked(w, e.x, e.y + vy)) { e.y += vy; ok = true; }
  if (Math.abs(dx - dy) > 0.05 * l) e.flip = dx - dy < 0; e.back = dx + dy < -0.05 * l;
  return ok;
}
export function update(dt) {
  G.time += dt; const h = G.hero, c = CLASSES[G.cls];
  G.shake = Math.max(0, G.shake - dt * 2.5);
  for (let i = 0; i < 4; i++) G.cd[i] = Math.max(0, G.cd[i] - dt);
  for (const f of G.fx) f.a += dt; G.fx = G.fx.filter(f => f.a < f.d);
  if (h.dead) { h.dead -= dt; if (h.dead <= 0) { h.dead = 0; h.hp = stat('hp'); h.mp = stat('mp'); Object.assign(h, G.world.start); loadStage(true); } return; }
  h.hp = Math.min(stat('hp'), h.hp + stat('hp') * 0.012 * dt); h.mp = Math.min(stat('mp'), h.mp + stat('mp') * 0.05 * stat('mpr') * dt);
  for (const b of h.buffs) { b.t -= dt; if (b.t <= 0) h.mods = h.mods.filter(m => !(m.src === 'buff' && m.tag === b.name)); }
  h.buffs = h.buffs.filter(b => b.t > 0);
  G.potT = Math.max(0, G.potT - dt);
  if (G.auto) { if (h.hp < stat('hp') * 0.35) useItem('hp'); if (h.mp < stat('mp') * 0.15) useItem('mp'); }   // 자동일 때는 물약도 알아서 마신다
  h.acd -= dt; h.swing = Math.max(0, h.swing - dt); G.gcd -= dt;

  const t = target(), range = stat('range'); let d = t ? dist(t, h) : 99; h.moving = false;
  if (G.joy.on) { const j = G.joy; h.moving = move(h, j.x + 2 * j.y, 2 * j.y - j.x, stat('spd'), dt); }   // 화면 방향 → 맵 방향
  else if (G.auto && t && d > range * 0.9) {
    h.pathT -= dt;
    if (clearLine(G.world, h.x, h.y, t.x, t.y)) h.step = t;
    else if (h.pathT <= 0 || !h.step) { h.pathT = 0.25; h.step = nextStep(G.world, h.x, h.y, t.x, t.y); }
    if (h.step) h.moving = move(h, h.step.x - h.x, h.step.y - h.y, stat('spd'), dt);
  }
  if (t && d <= range && !h.moving) {
    face(t);
    if (h.acd <= 0) { h.acd = stat('aspd'); h.swing = 0.18; if (range > 2) G.shots.push({ x: h.x, y: h.y, t, col: c.fx, spd: 16, hit: () => hurt(t, 1) }); else hurt(t, 1); }
  }
  if (G.auto && t && G.gcd <= 0) {
    for (let i = 3; i >= 0; i--) {
      const f = c.skills[i].fx;
      if (f.type === 'heal' && h.hp > stat('hp') * 0.6) continue;
      if (f.type === 'buff' && d > 5) continue;
      if (cast(i)) { G.gcd = 0.6; break; }
    }
  }
  for (const s of G.shots) {
    const dx = s.t.x - s.x, dy = s.t.y - s.y, l = Math.hypot(dx, dy), v = s.spd * dt;
    if (l <= v || (s.t.hp !== undefined && s.t.hp <= 0)) { s.done = true; if (!(s.t.hp <= 0)) s.hit(); } else { s.x += dx / l * v; s.y += dy / l * v; }
  }
  G.shots = G.shots.filter(s => !s.done);

  updateZones(dt); if (h.dead) return;
  for (const m of [...G.mons]) {
    m.flash -= dt; m.acd -= dt; m.slow = Math.max(0, m.slow - dt);
    if (m.stun > 0) { m.stun -= dt; continue; }
    const dm = dist(m, h), sp = m.spd * (m.slow > 0 ? 0.4 : 1), hit = m.hit;
    if (m.root > 0) { m.root -= dt; continue; }   // 기술을 준비하는 동안 멈춘다
    if (m.def2 && dm < 7 && (m.scd -= dt) <= 0) { m.scd = m.def2.cd; bossSkill(m); continue; }
    if (dm < (m.boss ? 30 : 5.5)) {
      if (dm > hit * 0.85) move(m, h.x - m.x, h.y - m.y, sp, dt);
      if (dm <= hit && m.acd <= 0) { m.acd = 1.2; heroHit(m); }
    } else {
      m.wt -= dt; if (m.wt <= 0) { m.wt = rnd(1.5, 4); m.wx = m.x + rnd(-2, 2); m.wy = m.y + rnd(-2, 2); }
      if (Math.hypot(m.wx - m.x, m.wy - m.y) > 0.2) move(m, m.wx - m.x, m.wy - m.y, sp * 0.4, dt);
    }
  }
  for (let i = 0; i < G.mons.length; i++) for (let j = i + 1; j < G.mons.length; j++) {   // 서로 겹치지 않게
    const a = G.mons[i], b = G.mons[j], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 0.01;
    if (l < 0.7) { const p = (0.7 - l) / 2 * 0.5, w = G.world; if (!blocked(w, a.x - dx / l * p, a.y - dy / l * p)) { a.x -= dx / l * p; a.y -= dy / l * p; } if (!blocked(w, b.x + dx / l * p, b.y + dy / l * p)) { b.x += dx / l * p; b.y += dy / l * p; } }
  }
}

/* ----- 꺼 둔 동안의 보상 ----- */
export function offlineReward(sec) {
  sec = Math.min(sec, 8 * 3600); if (sec < 60) return null;
  const s = monStat(Math.max(1, G.stage)), kills = sec / 6, gold = Math.round(kills * s.gold * 0.5), exp = Math.round(kills * s.exp * 0.5);
  G.gold += gold; G.exp += exp; levelUps();
  return { sec, gold, exp };
}
