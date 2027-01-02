// 스킬의 3·5레벨 추가 효과가 전투에서 정말 걸리는지: 모든 직업의 액티브와 각인 스킬을 5레벨로 한 번씩 쓰고, 그 효과만 뺀 것과 견준다
// 쓰는 법: node tools/ups.mjs [스킬 이름] (몇 초). 효과가 달라지지 않거나 설명에 나오지 않는 것이 있으면 적고 1로 끝난다
const ctx = new Proxy({}, { get: (t, k) => k === 'createImageData' || k === 'getImageData' ? (...a) => { const [w, h] = a.slice(-2); return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; } : t[k] ?? (() => ({ addColorStop() {} })), set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => ctx, style: {} }) }; globalThis.Image = class {};
globalThis.localStorage = { d: {}, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = String(v); }, removeItem(k) { delete this.d[k]; } };
const D = await import('../js/data.js'), S = await import('../js/save.js'), { G, ...g } = await import('../js/game.js'), { hero } = await import('./hero.mjs');
const only = process.argv[2], DT = 1 / 30, LV = 260, FULL = 1e12, CRIT = 0.1;
let odds = 0.5; Math.random = () => odds;   // 피해의 흔들림과 치명타를 고정한다
// 능력치를 v로 맞춘다. 한도에 걸려 효과가 가려지지 않게 치명타 확률과 회복량을 낮춰 둔다
function fix(stat, v) { const a = g.stat(stat), m = { src: 'test', stat, kind: 'flat', value: 1 }; G.hero.mods.push(m); m.value = (v - a) / (g.stat(stat) - a); }
// 스킬 하나를 쓰고 T초 동안 본 것. off: 뺄 추가 효과의 번호, far: 둘째 적을 이 거리에 둔다
function look(cls, job, s, { off = -1, far = 0.9, roll = 0.5 } = {}) {
  odds = 0.5; const save = hero(cls, LV, job, 2, 0.6, { bare: true }); if (s.rune) { save.rune.own[s.rune] = [5, 0]; save.rune.on[0] = s.rune; } save.sk[s.id] = 5; S.put(0, save); g.start(S.load(0)); G.auto = false; G.mute = D.allSkills(cls, job, 7).map(x => x.id).concat(s.id); G.eq.weapon && (G.eq.weapon.fx = []);
  const k = g.skillOf(s.id), h = G.hero; if (off >= 0) k.up = s.up.map((u, i) => i === off ? {} : u);
  const proto = G.mons[0], at = (d) => Object.assign(structuredClone({ ...proto, def2: undefined }), { x: h.x + d, y: h.y, hp: FULL, max: FULL, spd: 0, atk: 0, def: proto.def * 1000, dots: [], boss: false, acd: 1e9, chg: 1e9, tr: {} });
  const A = at(0.8), B = at(0.8 + far), many = Array.from({ length: 30 }, () => at(0.9)); G.mons = s.fx.type === 'chain' ? [A, ...many] : [A, B]; h.hp = 1; fix('crit', CRIT); fix('heal', 0.5); fix('ls', 0); B.boss = !!s.fx.pull; if (D.CLASSES[cls].hits) h.hits = 10; h.acd = 1e9; h.mp = 1e9; h.sip = 1;
  const o = { ok: 0, big: 0, vuln: 0, stun: 0, slow: 0, weak: 0, dot: 0, dotT: 0, mods: {}, buffT: 0, shield: 0, shieldT: 0, petT: 0, stealth: 0, hp: 0, paint: 0 };
  const seen = new Set(), maxi = (k, v) => o[k] = Math.max(o[k], v || 0), step = () => {
    for (const f of G.fx) if (f.t === 'txt' && !seen.has(f)) { seen.add(f); if (f.col === '#ff9a36' || f.col === '#ff62d0' || f.col === D.AID_COL && f.big) o.big++; }
    for (const m of G.mons) { maxi('stun', m.stun); maxi('slow', m.slow); maxi('paint', m.paint); if (m.vuln > 0) maxi('vuln', m.vulnV * m.vuln); if (m.weak > 0) maxi('weak', m.weakV * m.weak); for (const x of m.dots) { if (x.name !== s.name) continue; maxi('dot', x.mul); maxi('dotT', x.t); } }
    for (const m of h.mods) if (m.src === 'buff' && m.tag.endsWith(s.name)) o.mods[m.stat] = Math.max(o.mods[m.stat] || 0, Math.abs(m.value)); for (const b of h.buffs) if (b.name === s.name) maxi('buffT', b.t);
    maxi('shield', h.shield); maxi('shieldT', Math.max(h.shieldT || 0, h.soakT || 0)); maxi('stealth', h.stealth); for (const p of G.pets) if (p.name === s.name) maxi('petT', p.t);
  };
  odds = roll; o.ok = g.cast(s.id); o.hp = h.hp - 1; step();
  for (let t = 0; t < 6; t += DT) { h.acd = 1e9; h.hp = 1; const b = h.hp; g.update(DT); o.hp += Math.max(0, h.hp - b); G.events.length = 0; step(); }
  o.dmg = G.mons.reduce((a, m) => a + FULL - m.hp, 0); o.far = FULL - G.mons[1].hp; o.reach = G.mons.filter(m => m.hp < FULL).length; odds = 0.5; return o;
}
const more = (a, b) => a > b * 1.0005 + 1e-9;
// 추가 효과 낱말마다 무엇이 달라져야 하는지
function works(c, j, s, i) {
  const u = s.up[i], T = s.fx.type, a = look(c, j, s), b = look(c, j, s, { off: i }); if (!a.ok) return '쓰지 못함';
  if (u.guard) return more(a.mods.def || 0, b.mods.def || 0);
  for (const k of ['stun', 'slow', 'vuln', 'weak', 'dot', 'dotT', 'stealth', 'petT', 'paint']) if (u[k] && more(a[k], b[k])) return true;
  if (u.r) { const r = D.fxAt(s, 5).r, near = r - u.r / 2 - (T === 'trap' ? 0.32 : s.fx.at === 'target' ? 0 : 0.8), x = look(c, j, s, { far: near }), y = look(c, j, s, { off: i, far: near }); return more(x.far, y.far); }
  if (u.crit && !['buff', 'summon'].includes(T)) { const roll = CRIT + D.fxAt(s, 5).crit - u.crit / 2; return more(look(c, j, s, { roll }).big, look(c, j, s, { off: i, roll }).big); }   // 오른 만큼의 사이에 주사위를 두면 추가 효과가 있을 때만 치명타가 난다
  for (const k in D.BUFF_KEYS) if (u[k] && more(a.mods[k] || 0, b.mods[k] || 0)) return true;
  if (u.n) return more(a.dmg, b.dmg) || more(a.reach, b.reach); if (u.mul || u.burst) return more(a.dmg, b.dmg);
  if (u.dur) return more(Math.max(a.buffT, a.shieldT, a.petT), Math.max(b.buffT, b.shieldT, b.petT));
  if (u.pct) return T === 'shield' ? more(a.shield, b.shield) : more(a.hp, b.hp); if (u.ls) return more(a.hp, b.hp);
  return false;
}
let n = 0, bad = 0; const done = new Set(), list = [];
for (const c of D.CLASS_IDS) for (const j of [0, 1]) { for (const s of D.allSkills(c, j, D.TIER_LV.length - 1)) if (s.kind === 'a') list.push([c, j, s]); for (const id of D.runesOf(c)) if (D.runeOf(id, j).skill) list.push([c, j, D.runeSkill(id, j, 5)]); }
for (const [c, j, s] of list) {
  if (done.has(s.name) || only && s.name !== only) continue; done.add(s.name); if (!s.up) { bad++; console.log(`추가 효과 없음: ${c}:${j} ${s.name}`); continue; }
  s.up.forEach((u, i) => { n++; const r = works(c, j, s, i), less = { ...s, up: s.up.map((x, k) => k === i ? {} : x) }, full = (x) => D.tell(x, 5).replace(/<[^>]+>/g, ''); if (!D.upText(s, i) || full(s) === full(less)) { bad++; console.log(`설명에 없음: ${c}:${j} ${s.name} ${D.UP_AT[i]}레벨 ${JSON.stringify(u)}`); } if (r !== true) { bad++; console.log(`걸리지 않음: ${c}:${j} ${s.name} ${D.UP_AT[i]}레벨 "${D.upText(s, i)}"${r ? ' ' + r : ''} (${s.fx.type} ${JSON.stringify(u)})`); } });
}
console.log(`스킬 ${done.size}개의 추가 효과 ${n}개 중 ${bad}개가 어긋남`); process.exit(bad ? 1 : 0);
