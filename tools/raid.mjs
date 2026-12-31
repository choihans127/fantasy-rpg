// 레이드 모의 전투: 전사, 도적, 마법사, 성직자가 같은 레벨, 같은 등급의 장비로 자동 전투를 한다
// 쓰는 법: node tools/raid.mjs [레벨] [bare] [jobs=0000] [team=warrior,thief,mage,cleric] [fairy=fire] [codex=full] [rune=giant,abyss] [runelv=3] (레벨을 안 적으면 50, 80, 120). 페어리, 길드 연구, 몬스터 도감은 그 레벨쯤 키웠을 만큼(GROW) 넣고, bare를 적으면 하나도 없이 싸운다. fairy=속성(fire, water, wind, earth, light, dark)으로 네 명이 데리고 갈 페어리를 고른다. codex=full이면 도감을 끝까지 채우고, codex=none이면 도감만 뺀다. rune은 네 명이 앞에서부터 열린 칸만큼 끼울 각인석(js/data.js의 RUNES)이고 runelv가 그 레벨이다. 적지 않으면 각인석 없이 싸운다. team은 싸울 네 명의 직업, jobs는 그 네 명의 2차 갈래(0 또는 1). "어그로"는 보스가 도발 스킬을 가진 캐릭터를 노린 시간의 비율이다. 화면이 없는 node에서 돌리려고 저장과 캔버스를 흉내 낸다
const ctx = new Proxy({}, { get: (t, k) => k === 'createImageData' || k === 'getImageData' ? (...a) => { const [w, h] = a.slice(-2); return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; } : t[k] ?? (() => ({ addColorStop() {} })), set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => ctx, style: {} }) }; globalThis.Image = class {};
globalThis.localStorage = { d: {}, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = String(v); }, removeItem(k) { delete this.d[k]; } };
const R = '../js/';
const D = await import(R + 'data.js'), I = await import(R + 'items.js'), S = await import(R + 'save.js'), g = await import(R + 'game.js'), A = await import(R + 'raid.js'), F = await import(R + 'fairy.js'), L = await import(R + 'guild.js'), C = await import(R + 'codex.js');
const bare = process.argv.includes('bare'), GROW = (lv) => ({ fairy: [lv < 65 ? 1 : lv < 100 ? 2 : 3, Math.round(lv * 0.5)], lab: Math.round(lv / 8) });
const { G } = g, J = (process.argv.find(x => x.startsWith('jobs=')) || 'jobs=0000').slice(5), EL = (process.argv.find(x => x.startsWith('fairy=')) || 'fairy=fire').slice(6);
const RN = (process.argv.find(x => x.startsWith('rune=')) || '').slice(5).split(',').filter(Boolean), RL = +(process.argv.find(x => x.startsWith('runelv=')) || 'runelv=3').slice(7);
function rune(s) { const on = D.RUNE.at.map((v, i) => s.lv >= v && RN[i] || null); s.rune = { own: Object.fromEntries(on.filter(Boolean).map(id => [id, [RL, 0]])), on, dust: 0, seen: 4 }; for (const id of on) if (id && D.RUNES[id].skill) { const [a, z] = D.slotsFor(D.runeSkill(id)), i = s.bar.findIndex((v, k) => !v && k >= a && k < z); s.bar[i < 0 ? z - 1 : i] = D.runeKey(id); } return s; }   // 칸이 가득하면 맨 뒤의 것을 내린다
function hero(cls, lv, job, gr, enh = 0.6) {
  const c = D.CLASSES[cls], a = { str: 0, con: 0, dex: 0, int: 0, wis: 0 }, sum = Object.values(c.rec).reduce((x, y) => x + y); for (const k in c.rec) a[k] = Math.floor((lv - 1) * D.POINTS_PER_LV * c.rec[k] / sum);
  const tier = D.TIER_LV.filter(l => lv >= l).length - 1, sk = {}; let sp = lv + D.SP_JOB * tier;   // 처음부터 배운 스킬 하나까지 센 포인트
  const all = D.allSkills(cls, job, tier).reverse(); for (const s of all) sk[s.id] = 1; sp -= all.length; for (const s of all) while (sp > 0 && sk[s.id] < 5) { sk[s.id]++; sp--; }
  const eq = I.newEq(); for (const p of D.PLACES) eq[p.id] = I.makeItem(cls, p.slot, lv, gr, lv, job); const e = I.newEnh(); for (const k in e) e[k] = Math.floor(D.ENH.cap(lv) * enh);
  const act = all.filter(s => s.kind === 'a'), fill = (l, n) => Array.from({ length: n }, (_, i) => l[i]?.id || null), bar = [...fill(act.filter(s => !D.isBuff(s)), D.SLOTS), ...fill(act.filter(D.isBuff), D.BUFFS)];
  return rune({ v: 99, t: Date.now(), cls, lv, exp: 0, gold: 0, stage: 5, best: 5, push: true, auto: true, attr: a, pts: 0, eq, enh: e, inv: [], hunt: false, bag: { hp: 5, mp: 5, atkS: 0, defS: 0, stone: 0 }, job, tier, sk, sp, bar, tower: 0, gem: D.newGems(), elem: Object.fromEntries(Object.keys(D.ELEMENTS).map(k => [k, 0])), dg: { day: '', n: {}, best: {}, auto: false, skip: '' }, fairy: bare ? D.newFairy() : { on: EL, own: { [EL]: GROW(lv).fairy } } });
}
// 도감: 그 레벨까지 지나온 지역마다 몬스터 3단계, 보스 2단계까지 채웠다고 본다
const CX = (process.argv.find(x => x.startsWith('codex=')) || '').slice(6); let cx = 0;
function fill(lv) { if (bare || CX === 'none' || cx >= lv) return; for (const P of D.CODEX_PAGES) for (const e of P.list) if (CX === 'full') C.count(e.id, cx ? 0 : 1e4); else if (P.boss > cx && P.boss <= lv) C.count(e.id, D.CODEX.at[e.type][e.type === 'boss' ? 1 : 2]); cx = lv; }
function run(team, lv, week) {
  fill(lv);
  for (const x of D.LAB.list) L.lab[x.id] = bare ? 0 : GROW(lv).lab;
  team.forEach((s, i) => S.put(i, s)); for (let i = team.length; i < 4; i++) S.wipe(i); g.start(S.load(0)); A.raid.week = 0; let res = null;
  const spec = A.raidSpec(lv, week);
  g.enterRun({ ...spec, party: { list: team, home: 0 }, clear: () => { res = 'win'; }, fail: (w) => { res = w; } });
  let t = 0, left = 1, aim = 0, all = 0; const tank = (h) => h.who.bar.some(id => D.allSkills(h.who.cls, h.who.job, h.who.tier).find(s => s.id === id)?.fx?.taunt); while (!res && t < 200) { if (G.boss) left = G.boss.hp / G.boss.max; g.update(1 / 30); if (G.boss?.foc && G.party) { all++; if (tank(G.boss.foc)) aim++; } F.fairyTick(1 / 30); t += 1 / 30; G.events.length = 0; }
  return { res, t: Math.round(t), left: Math.round(left * 100), aim: Math.round(aim / (all || 1) * 100) };
}
const TEAM = (process.argv.find(x => x.startsWith('team=')) || 'team=warrior,thief,mage,cleric').slice(5).split(',');
const party = (lv, gr) => TEAM.map((c, i) => hero(c, lv, +J[i], gr));
for (const lv of +process.argv[2] ? [+process.argv[2]] : [50, 80, 120]) for (const gr of [0, 2, 3]) console.log(`Lv.${lv} ${D.GRADES[gr].name}`.padEnd(14), D.RAID_BOSSES.map((B, w) => { const r = run(party(lv, gr), lv, w); return `${B.name} ${r.res === 'win' ? '승리' : r.res === 'time' ? '시간 초과' : '전멸'} ${r.t}초${r.res === 'win' ? '' : ` (남은 체력 ${r.left}%)`} 어그로 ${r.aim}%`; }).join(' | '));
