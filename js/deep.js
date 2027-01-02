// 원정 던전: 캐릭터 몇 명이 길을 따라가며 문지기, 중간 보스, 마지막 보스를 잡는다. 자료와 수치는 data.js의 DEEPS, 맵은 world.js의 carve, 전투 공간은 game.js의 enterRun
// 문지기를 잡으면 갈림길이 열린다. 중간 보스는 건너뛸 수 있고, 잡은 수가 보상을 정한다(won)
import { G, MOVES, place, wake, live, raiseUp, strike, clearRun, call, show, enterRun, leaveRun, emit, backRun, stopBack } from './game.js';
import { DEEPS, DEEP, deepPay, giveMats } from './data.js';
import { rollLoot, deepLoot } from './items.js';
import { today } from './dungeon.js';
import { giveWing, gainFeather, midFeather } from './wing.js';
import { setGate, blocked, nextStep, clearLine } from './world.js';
import { crew, powerOf, nameOf, give, seats } from './raid.js';
import { slotNow, load, put, save, loadDeep, saveDeep } from './save.js';

const D2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), TAU = Math.PI * 2;
const SEE = 7.5, WAKE = 0.3;   // 앞장선 캐릭터에게서 이만큼 안의 몬스터만 노린다(칸) / 보스는 방 안으로 이만큼 들어오면 깨어난다
const SEAL = { need: 1.6, t: 15, mul: 4.5, stun: 4, vuln: 0.3 };   // 발판: 모두 밟고 버텨야 하는 시간, 그 안에 못 하면 맞는 큰 피해, 깨졌을 때의 기절과 약점
const CRASH = { stun: 3.5, vuln: 0.3 };   // 돌진하다 기둥에 부딪쳤을 때

/* ----- 보스의 기술 ----- */
Object.assign(MOVES, {
  charge(m, s, h, zone) {   // 일직선으로 돌진한다. 기둥에 막히면 기절하고, 방의 끝에서는 멈출 뿐이다
    const w = G.world, a = Math.atan2(h.y - m.y, h.x - m.x), ux = Math.cos(a), uy = Math.sin(a); let d = 0.4;
    while (d < 12 && !blocked(w, m.x + ux * (d + 0.5), m.y + uy * (d + 0.5))) d += 0.2;
    const px = m.x + ux * (d + 0.5), py = m.y + uy * (d + 0.5), hit = w.post[(py | 0) * w.n + (px | 0)] === 1; m.root = s.wait + 0.3; m.flip = ux - uy < 0; m.back = ux + uy < 0;
    zone(m.x, m.y, { arms: 1, w: s.w, ang: a, r: d + 0.6, done: () => { m.rush = { x: m.x + ux * d, y: m.y + uy * d, hit, more: s.more ? { ...s, more: s.more - 1, wait: s.wait * 0.8 } : null }; } });
  },
  eggs(m, s) {
    for (let i = 0; i < s.n; i++) { const a = i / s.n * TAU + Math.random(), r = 2.2 + Math.random() * 1.6, x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r; if (blocked(G.world, x, y)) continue; const e = place({ x, y, kind: 'wEgg', k: DEEP.mob }); e.hatch = s.hatch; e.size = 1.6; }
    call(m, '알을 부수세요!', '#c8f07a');
  },
  pool(m, s, h, zone) { const l = live(); for (let i = 0; i < s.n; i++) { const p = l[i % l.length], k = i < l.length ? 0 : 1.6; zone(p.x + (Math.random() - 0.5) * k, p.y + (Math.random() - 0.5) * k, { hold: s.hold, every: s.every, pool: 1 }); } },
  dark(m, s) {
    const L = G.run.lamps.filter(l => l.room === m.def2.at), on = L[Math.random() * L.length | 0]; for (const l of L) l.on = l === on; m.root = s.wait; call(on, '등불 곁으로!', '#ffe08a');
    G.zones.push({ x: on.x, y: on.y, r: s.r, t: 0, d: s.wait, atk: m.atk * s.mul, pct: DEEP.bite * s.mul, col: '#5a4a9a', src: m, hole: s.from, to: s.to, rate: (s.from - s.to) / (s.hold * 0.55), hold: s.hold, every: s.every, dark: 1 });
  },
  sweep(m, s, h, zone) { m.root = s.wait + s.hold; zone(m.x, m.y, { arms: s.n, w: s.w, ang: Math.atan2(h.y - m.y, h.x - m.x) + Math.PI / s.n, hold: s.hold, every: s.every, spin: s.spin }); call(m, '빛줄기를 따라 도세요!', '#9ad8ff'); },
});

/* ----- 던전 한 판 ----- */
export function deepSpec(D, lv, { all = true } = {}) {   // all: 자동일 때 중간 보스까지 모두 잡을지
  const boss = Object.fromEntries(D.bosses.map(B => [B.at, B])), last = D.bosses.at(-1).at, gate = D.bosses[0].at;
  const R = { id: 'deep', D, name: D.name, lv, hp: DEEP.hp(lv), atk: DEEP.atk(lv), bite: DEEP.bite, region: D.region, key: 'deep-' + D.id + '-' + Math.random(), seed: D.seed, mons: D.mons, bosses: D.bosses, count: 0, boss: 0, limit: D.limit, loot: false, all,
    beat: {}, lives: D.lives, lamps: [], pads: null, down: 0, now: null, safe: 'start' };
  const lead = () => G.lead.hero.dead ? G.party.find(p => !p.hero.dead) || G.lead : G.lead, room = (id) => G.world.rooms[id], foe = (id) => G.mons.find(m => m.def2 === boss[id]);
  const setUp = (B) => { const r = room(B.at); return place({ x: r.x, y: r.y, B }); };
  function begin() {
    for (const [x, y, n, by] of D.packs) for (let i = 0; i < n; i++) { const a = i / n * TAU, p = { x: x + Math.cos(a) * 0.9, y: y + Math.sin(a) * 0.9 }; if (!blocked(G.world, p.x, p.y)) place({ ...p, k: DEEP.mob, kind: D.mons[i % D.mons.length] }).by = by; }
    for (const B of D.bosses) { setUp(B); for (const [x, y] of B.lamps || []) R.lamps.push({ t: 'lamp', room: B.at, x: room(B.at).x + x, y: room(B.at).y + y, on: true }); }
    setGate(G.world, 'out', true);
  }
  const shutIn = (id, on) => setGate(G.world, id, on);
  const aim = () => !R.beat[gate] ? gate : (R.all && D.bosses.find(B => !R.beat[B.at] && B.at !== last)?.at) || last;   // 자동일 때 다음에 갈 방
  R.goal = aim;
  function seal(m) {   // 방패: 살아 있는 사람 수만큼 발판이 생기고, 모두 하나씩 밟아야 깨진다
    const r = room(m.def2.at), n = live().length; m.guard = true; G.zones = []; R.pads = Array.from({ length: n }, (_, i) => { const a = i / n * TAU + 0.78; return { t: 'pad', x: r.x + Math.cos(a) * 4.3, y: r.y + Math.sin(a) * 4.3, on: false }; }); R.hold = 0; R.fuse = SEAL.t; call(m, '발판을 하나씩 밟으세요!', '#9ad8ff');
  }
  function unseal(m, ok) {
    m.guard = false; R.pads = null; m.scd = 1.5;
    if (ok) { m.stun = SEAL.stun; m.vuln = SEAL.stun + 2; m.vulnV = SEAL.vuln; call(m, '방패가 깨졌다!', '#ffe08a'); show('bossHit', m, { r: 3, col: '#9ad8ff' }); G.shake = 0.6; }
    else for (const h of live()) { show('bossHit', h, { r: 1.5, col: m.def2.col }); strike(h, { atk: m.atk * SEAL.mul, pct: DEEP.bite * SEAL.mul, src: m }); }
  }
  R.tick = (dt) => {
    if (!R.on) { R.on = true; begin(); }
    if (R.down > 0) { if ((R.down -= dt) <= 0) again(); return; }
    const l = live(); for (const B of D.bosses) { const m = foe(B.at), r = room(B.at); if (m?.sleep && !R.now && (!G.auto || B.at === aim()) && l.some(h => D2(h, r) < r.r - WAKE)) { start(m, B, r); break; } }
    for (const m of [...G.mons]) {
      if (m.hatch > 0 && (m.hatch -= dt) <= 0) { const p = { x: m.x, y: m.y }; G.mons.splice(G.mons.indexOf(m), 1); show('bossSummon', p, { r: 1.4, col: '#a8e04a' }); for (let i = 0; i < 2; i++) place({ x: p.x + i * 0.4, y: p.y, kind: 'wBrood', k: DEEP.mob }); }
      if (m.rush) { const q = m.rush, d = D2(m, q), v = 20 * dt; if (d > v) { m.x += (q.x - m.x) / d * v; m.y += (q.y - m.y) / d * v; m.root = Math.max(m.root, 0.1); } else { m.x = q.x; m.y = q.y; m.rush = null; G.shake = 0.5; if (q.hit) { m.stun = CRASH.stun; m.vuln = CRASH.stun; m.vulnV = CRASH.vuln; m.root = 0; call(m, '기둥에 부딪쳤다!', '#ffe08a'); show('bossHit', m, { r: 1.6, col: '#ffe08a' }); } else if (q.more && l.length) MOVES.charge(m, q.more, l[Math.random() * l.length | 0], (x, y, o) => G.zones.push({ x, y, t: 0, d: q.more.wait, atk: m.atk * q.more.mul, pct: DEEP.bite * q.more.mul, col: m.def2.col, src: m, ...o })); } }
    }
    if (!R.now) { const a = lead().hero; for (const h of l) if (D2(h, a) > 13) { h.x = a.x; h.y = a.y; } }   // 너무 뒤처진 동료는 곁으로 온다
    const b = R.now && foe(R.now); if (!b) return;
    if (!G.zones.some(z => z.dark)) for (const q of R.lamps) q.on = true;
    const L = b.def2.low?.[b.phase || 0]; if (L && b.hp < b.max * L.at && !b.rush) { b.phase = (b.phase || 0) + 1; b.moves = L.skills; b.sk = 0; b.scd = 1; b.root = 0; if (L.say) call(b, L.say, '#ff9a7a'); if (L.seal) seal(b); }
    if (b.guard) {
      for (const p of R.pads) p.on = l.some(h => D2(h, p) < 0.95); const n = R.pads.filter(p => p.on).length;
      R.hold = n >= Math.min(R.pads.length, l.length) ? R.hold + dt : Math.max(0, R.hold - dt); R.fuse -= dt; if (R.hold >= SEAL.need) unseal(b, true); else if (R.fuse <= 0) unseal(b, false);
    }
  };
  function start(m, B, r) {   // 보스전 시작: 뒤의 문이 닫히고 떨어져 있던 동료도 방으로 모인다
    R.now = B.at; wake(m); shutIn(B.at, true); const a = lead().hero; for (const h of live()) if (D2(h, r) > r.r - 0.2) { const k = (r.r - 1.4) / D2(a, r), x = r.x + (a.x - r.x) * k, y = r.y + (a.y - r.y) * k; h.x = blocked(G.world, x, y) ? a.x : x; h.y = blocked(G.world, x, y) ? a.y : y; show('link', h, { r: 1 }); } emit('deepBoss', { B });
  }
  R.slain = (m) => {
    if (!m.def2) return; const at = m.def2.at; R.beat[at] = true; R.now = null; R.pads = null; G.zones = []; shutIn(at, false); R.safe = at;
    for (const x of [...G.mons]) if (x.hatch || x.kind === 'wBrood') G.mons.splice(G.mons.indexOf(x), 1);
    if (at === gate) setGate(G.world, 'out', false);
    if (at === last) { R.won = true; return clearRun(); }
    raiseUp(0.5); emit('deepBeat', { B: m.def2, first: at === gate });
  };
  R.fall = () => { if (R.lives <= 0) return false; R.lives--; R.down = 2; G.zones = []; return true; };
  function again() {   // 모두 쓰러지면 마지막으로 이긴 자리에서 다시 일어난다. 싸우던 보스는 처음으로 돌아간다
    const p = room(R.safe); if (R.now) { const B = boss[R.now]; G.mons = G.mons.filter(m => m.def2 !== B && !m.hatch && m.kind !== 'wBrood'); G.boss = null; shutIn(R.now, false); setUp(B); R.now = null; R.pads = null; }
    G.party.forEach((q, i) => { q.hero.x = p.x + i * 0.9; q.hero.y = p.y; }); raiseUp(1); emit('deepAgain', { left: R.lives });
  }
  // 노리는 적: 앞장선 캐릭터 가까이의 깨어 있는 것만. 알이 있으면 알부터
  R.pick = (h) => { const a = lead()?.hero || h, by = a.dead ? h : a; let b = null, bd = 1e9; for (const m of G.mons) { if (m.sleep || (m.by && !R.beat[gate] && m.by !== gate) || (m.by && G.auto && m.by !== aim() && m.by !== 'hub' && D2(m, by) > 3.5) || D2(m, by) > (R.now ? 15 : SEE) || (R.now && D2(m, room(R.now)) > room(R.now).r + 1)) continue; const d = D2(m, h) - (m.hatch ? 20 : 0) + (m.guard ? 30 : 0); if (d < bd) { bd = d; b = m; } } return b; };
  // 가야 할 곳. 발판이 있으면 발판, 싸울 적이 없으면 앞장선 캐릭터는 다음 방, 동료는 앞장선 캐릭터
  R.go = (h) => {
    const isLead = h === lead().hero;
    if (R.pads) { const a = lead().hero, free = [...R.pads]; if (a !== h && !a.dead) { free.sort((p, q) => D2(p, a) - D2(q, a)); free.shift(); } for (const o of live()) if (o !== h && o !== a) { const k = free.findIndex(p => D2(p, o) < 0.9); if (k >= 0 && free.length > 1) free.splice(k, 1); } return free.sort((p, q) => D2(p, h) - D2(q, h))[0]; }
    if (R.pick(h)) return null;
    if (isLead) return { ...room(aim()), near: 0.5 };
    const a = lead().hero; return D2(a, h) > 1.8 ? { x: a.x, y: a.y, near: 1.5 } : null;
  };
  R.props = () => {
    const w = G.world, l = [...R.lamps]; if (R.pads) l.push(...R.pads.map(p => ({ ...p, back: -2 })));
    for (const g of Object.values(w.gates)) if (g.shut) { const n = Math.ceil(g.half * 2); for (let i = 0; i <= n; i++) { const k = (i / n - 0.5) * 2 * g.half; l.push({ t: 'bar', i, x: g.x - g.uy * k, y: g.y + g.ux * k, col: g.id === 'out' ? '#e0a040' : '#5ab8d0' }); } }
    const b = R.now && foe(R.now); if (b?.guard) l.push({ t: 'seal', x: b.x, y: b.y, back: 0.02 });
    const h = G.hero; if (!R.now && !h.dead && R.on && !R.pick(h)) { const r = room(aim()), q = clearLine(w, h.x, h.y, r.x, r.y) ? r : nextStep(w, h.x, h.y, r.x, r.y); if (q) { const dx = q.x - h.x, dy = q.y - h.y; l.push({ t: 'way', x: h.x, y: h.y, a: Math.atan2(dx + dy, dx - dy), back: -1 }); } }
    return l;
  };
  R.info = () => R.pads ? `발판 ${R.pads.filter(p => p.on).length}/${R.pads.length} · ${Math.ceil(R.fuse)}초` : `${boss[aim()].role}에게 가는 길 · 보스 ${Object.keys(R.beat).length}/${D.bosses.length}`;
  return R;
}

/* ----- 들어가기, 기록, 보상 ----- */
export const deep = loadDeep();   // 모든 캐릭터가 함께 쓰는 기록(js/save.js의 loadDeep)
export const deepLeft = (s = G) => DEEP.day - (s.ent.deep.day === today() ? s.ent.deep.n : 0);   // 이 캐릭터가 오늘 더 받을 수 있는 보상
const use = (s) => { s.ent.deep = { day: today(), n: DEEP.day - deepLeft(s) + 1 }; };
// 데려갈 캐릭터의 칸: 플레이 중인 캐릭터는 꼭 들어가고, 나머지는 고른 순서대로. 고른 적이 없으면 전투력이 높은 순서로 채운다. 오늘 횟수를 다 쓴 캐릭터는 빠지고 남은 캐릭터가 대신한다
export function deepCrew(D = DEEPS[0], C = crew()) {
  return seats(C, (i) => C[i]?.lv >= DEEP.lv && deepLeft(C[i]) > 0, (a, b) => powerOf(b) - powerOf(a), deep.pick, deep.pick ? Math.min(D.need, deep.pick.length + 1) : D.need);   // pick에는 고를 때 플레이 중이던 캐릭터가 없다
}
export function deepPick(i, D = DEEPS[0]) {   // 누르면 넣거나 뺀다. 자리가 없으면 가장 나중에 고른 캐릭터와 바꾼다
  const l = deepCrew(D), me = slotNow(); if (i === me) return false;
  deep.pick = l.includes(i) ? l.filter(x => x !== i && x !== me) : [...l.filter(x => x !== me).slice(0, D.need - 2), i]; saveDeep(deep); return true;
}
export function deepLv(D = DEEPS[0]) {   // 고른 보스 레벨. 고르지 않았으면 함께 가는 캐릭터들의 평균에 맞춘다
  if (deep.lv) return deep.lv; const C = crew(), l = deepCrew(D), a = l.length ? l.reduce((x, i) => x + C[i].lv, 0) / l.length : G.lv; return DEEP.tiers.filter(t => t <= a).pop() || DEEP.tiers[0];
}
export function setDeepLv(lv) { deep.lv = lv; saveDeep(deep); }
export function setDeepSkip(v) { deep.skip = v; saveDeep(deep); }   // 자동일 때 중간 보스를 건너뛸지
export function startDeep(D = DEEPS[0], lv = deepLv(D), o = { all: !deep.skip }) {
  const ids = deepCrew(D); if (G.party || G.hero.dead || ids.length < D.need) return false;
  save(G); if (backRun()?.id === 'raid') stopBack(); if (G.run) leaveRun();
  const list = ids.map(i => i === slotNow() ? G : load(i)), S = deepSpec(D, lv, o), sides = () => Object.keys(S.beat).filter(k => k !== D.bosses[0].at && k !== D.bosses.at(-1).at).length;
  return enterRun(Object.assign(S, { party: { list, home: 0 }, clear: (R) => won(D, lv, ids, sides(), Math.round(D.limit - R.left)), fail: (why) => emit('deepEnd', { why, D }) }));
}
// 막보를 잡았다. 함께 간 캐릭터마다 똑같이 받고, 장비는 저마다 자기 직업 것 하나. 날개는 막보가, 깃털은 잡은 중간 보스마다(wing.js)
function won(D, lv, ids, n, t) {
  const all = D.bosses.length - 2, k = n / all, P = deepPay(lv, k), rows = [];
  for (const i of ids) {
    const s = i === slotNow() ? G : load(i); if (!s) continue; use(s); const item = rollLoot(s.cls, deepLoot(lv, s.lv, k), s.job), W = giveWing(s, D.wing, lv); rows.push({ who: nameOf(s), item, wing: W.wing, on: W.on, feather: W.feather + (n && gainFeather(n * midFeather(lv), s).feather) });
    if (s === G) { giveMats(G, P.mats); give(i, { gold: P.gold, items: [item] }); } else { giveMats(s, P.mats); put(i, s); give(i, { gold: P.gold, items: [item] }); }
  }
  const B = deep.best[D.id]; if (!B || lv > B.lv || (lv === B.lv && (n > B.n || (n === B.n && t < B.t)))) deep.best[D.id] = { lv, n, t };
  deep.last = { id: D.id, lv, n, all, t, gold: P.gold, mats: P.mats, rows }; saveDeep(deep); emit('deepWin', { D, n, all, rows });
}
