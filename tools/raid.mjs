// 레이드 모의 전투: 전사, 도적, 마법사, 성직자가 같은 레벨, 같은 등급의 장비로 자동 전투를 한다
// 쓰는 법: node tools/raid.mjs [레벨] [bare] [jobs=0000] [team=warrior,thief,mage,cleric] [fairy=fire] [codex=full] [feat=none] [rune=2,5] [runelv=3] [gear=0,2,3] [set=fit] [hp=1.5 atk=2] [dps] (레벨을 안 적으면 50, 80, 120). 페어리, 길드 연구, 몬스터 도감은 그 레벨쯤 키웠을 만큼(GROW) 넣고, bare를 적으면 하나도 없이 싸운다. fairy=속성(fire, water, wind, earth, light, dark)으로 네 명이 데리고 갈 페어리를 고른다. codex=full이면 도감을 끝까지 채우고, codex=none이면 도감만 뺀다. rune은 네 명이 앞에서부터 열린 칸만큼 끼울 각인석의 번호(js/runes.js에 적힌 계열마다의 순서)이고 runelv가 그 레벨이다. 적지 않으면 각인석 없이 싸운다. team은 싸울 네 명의 직업, jobs는 그 네 명의 2차 갈래(0 또는 1). "어그로"는 보스가 도발 스킬을 가진 캐릭터를 노린 시간의 비율이다. gear는 견줄 장비 등급, dps를 적으면 네 명이 저마다 준 피해(1초에)와 도움도 보인다. 화면이 없는 node에서 돌리려고 저장과 캔버스를 흉내 낸다
const ctx = new Proxy({}, { get: (t, k) => k === 'createImageData' || k === 'getImageData' ? (...a) => { const [w, h] = a.slice(-2); return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; } : t[k] ?? (() => ({ addColorStop() {} })), set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => ctx, style: {} }) }; globalThis.Image = class {};
globalThis.localStorage = { d: {}, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = String(v); }, removeItem(k) { delete this.d[k]; } };
const R = '../js/';
const D = await import(R + 'data.js'), S = await import(R + 'save.js'), g = await import(R + 'game.js'), A = await import(R + 'raid.js'), F = await import(R + 'fairy.js'), L = await import(R + 'guild.js'), C = await import(R + 'codex.js'), FT = await import(R + 'feats.js'), BK = await import(R + 'book.js'), { hero, GROW, fillCodex, fillFeats } = await import('./hero.mjs');
const bare = process.argv.includes('bare');
const { G } = g, J = (process.argv.find(x => x.startsWith('jobs=')) || 'jobs=0000').slice(5), EL = (process.argv.find(x => x.startsWith('fairy=')) || 'fairy=fire').slice(6);
const FE = (process.argv.find(x => x.startsWith('feat=')) || '').slice(5);   // 업적, 칭호, 장비·수집 도감: none 또는 full
const CX = (process.argv.find(x => x.startsWith('codex=')) || '').slice(6);
function run(team, lv, week) {
  fillCodex(C, lv, { bare, CX }); fillFeats(FT, BK, lv, bare ? 'none' : FE, team);
  for (const x of D.LAB.list) L.lab[x.id] = bare ? 0 : GROW(lv).lab;
  team.forEach((s, i) => S.put(i, s)); for (let i = team.length; i < 4; i++) S.wipe(i); g.start(S.load(0)); A.raid.week = 0; let res = null, met = null;
  const spec = A.raidSpec(lv, week);
  g.enterRun({ ...spec, party: { list: team, home: 0 }, clear: (R) => { res = 'win'; met = R?.meter; }, fail: (w, R) => { res = w; met = R?.meter; } });
  let t = 0, left = 1, aim = 0, all = 0; const tank = (h) => D.allSkills(h.who.cls, h.who.job, h.who.tier).some(s => s.fx?.taunt && h.who.sk[s.id]); while (!res && t < 200) { if (G.boss) left = G.boss.hp / G.boss.max; g.update(1 / 30); if (G.boss?.foc && G.party) { all++; if (tank(G.boss.foc)) aim++; } F.fairyTick(1 / 30); t += 1 / 30; G.events.length = 0; }
  return { met, res, t: Math.round(t), left: Math.round(left * 100), aim: Math.round(aim / (all || 1) * 100) };
}
const HP = +(process.argv.find(x => x.startsWith('hp=')) || 'hp=1').slice(3); if (HP !== 1) { const f = D.RAID.hp; D.RAID.hp = (lv) => f(lv) * HP; }   // 보스 체력을 바꿔 가며 견줄 때
const ATK = +(process.argv.find(x => x.startsWith('atk=')) || 'atk=1').slice(4); if (ATK !== 1) { const f = D.RAID.atk; D.RAID.atk = (lv) => f(lv) * ATK; }   // 보스 공격력도
const TEAM = (process.argv.find(x => x.startsWith('team=')) || 'team=warrior,thief,mage,cleric').slice(5).split(',');
const party = (lv, gr) => TEAM.map((c, i) => hero(c, lv, +J[i], gr, 0.6, { bare, EL }));
for (const lv of +process.argv[2] ? [+process.argv[2]] : [50, 80, 120]) for (const gr of (process.argv.find(x => x.startsWith('gear=')) || 'gear=0,2,3').slice(5).split(',').map(Number)) console.log(`Lv.${lv} ${D.GRADES[gr].name}`.padEnd(14), D.RAID_BOSSES.map((B, w) => { const r = run(party(lv, gr), lv, w); return `${B.name} ${r.res === 'win' ? '승리' : r.res === 'time' ? '시간 초과' : '전멸'} ${r.t}초${r.res === 'win' ? '' : ` (남은 체력 ${r.left}%)`} 어그로 ${r.aim}%${process.argv.includes('dps') ? ` [${r.met.rows.map(x => `${D.CLASSES[x.cls].jobs[x.job].name} ${(x.dps / 1000).toFixed(1)}+${(x.aid / 1000).toFixed(1)}천`).join(', ')}]` : ''}`; }).join(' | '));
