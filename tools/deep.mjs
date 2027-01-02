// 원정 던전 모의 전투: 여럿이 자동으로 길을 따라가며 싸운다
// 쓰는 법: node tools/deep.mjs [레벨] [at=well|river|crater|sky 던전] [team=warrior,mage] [jobs=00] [gear=0,2,3] [skip] (skip: 문지기 다음 바로 막보) [log] (보스마다 걸린 시간)
const ctx = new Proxy({}, { get: (t, k) => k === 'createImageData' || k === 'getImageData' ? (...a) => { const [w, h] = a.slice(-2); return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; } : t[k] ?? (() => ({ addColorStop() {} })), set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => ctx, style: {} }) }; globalThis.Image = class {};
globalThis.localStorage = { d: {}, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = String(v); }, removeItem(k) { delete this.d[k]; } };
const R = '../js/';
const D = await import(R + 'data.js'), S = await import(R + 'save.js'), g = await import(R + 'game.js'), L = await import(R + 'guild.js'), C = await import(R + 'codex.js'), P = await import(R + 'deep.js'), { hero, GROW, fillCodex } = await import('./hero.mjs');
const { G } = g, arg = (k, d) => (process.argv.find(x => x.startsWith(k + '=')) || `${k}=${d}`).slice(k.length + 1), has = (k) => process.argv.includes(k);
const DUN = D.DEEPS.find(x => x.id === arg('at', 'well')), TEAM = arg('team', DUN.need > 2 ? 'warrior,cleric,mage,thief,fighter' : 'warrior,mage').split(',').slice(0, DUN.need), J = arg('jobs', '00000'), HP = +arg('hp', 1), ATK = +arg('atk', 1);
function run(team, lv) {
  fillCodex(C, lv); for (const x of D.LAB.list) L.lab[x.id] = GROW(lv).lab;
  team.forEach((s, i) => S.put(i, s)); g.start(S.load(0)); let res = null, lost = 0; const dead = new Set(); let t = 0, was = 0, falls = 0; const log = [], DD = DUN, spec = P.deepSpec(DD, lv, { all: !has('skip') }), fall = spec.fall; spec.hp *= HP; spec.atk *= ATK; spec.bite *= +arg('bite', 1); spec.fall = () => { const r = fall(); falls++; log.push(`${spec.now || '길'}에서 쓰러짐(${Math.round(t)})`); return r; };
  g.enterRun({ ...Object.assign(spec, { party: { list: team, home: 0 }, clear: () => { res = '이김'; }, fail: (w) => { res = w === 'time' ? '시간' : '쓰러짐'; } }) });
  while (!res && t < DD.limit + 5) { const now = spec.now; g.update(1 / 30); G.events.length = 0; for (const p of G.party || []) if (!!p.hero.dead !== dead.has(p.i)) { if (p.hero.dead) { lost++; dead.add(p.i); log.push(`${p.cls}↓${spec.now}`); } else dead.delete(p.i); } t += 1 / 30; if (spec.now !== now) { if (!spec.now) log.push(`${now} ${Math.round(t - was)}초`); was = t; } if (has('pos') && Math.round(t * 30) % 300 === 0) console.log(Math.round(t), G.run?.goal?.(), spec.now, G.party?.map(p => [p.hero.x.toFixed(1), p.hero.y.toFixed(1), Math.round(p.hero.hp)].join(',')).join(' | '), G.mons.length, spec.now && G.boss && Math.round(G.boss.hp / G.boss.max * 100)); }
  return `${res} ${Math.round(t)}초 모두 쓰러짐${falls} 한 명씩${lost}` + (has('log') ? ' [' + log.join(', ') + ']' : '');
}
for (const lv of +process.argv[2] ? [+process.argv[2]] : [50, 80, 120]) for (const gr of arg('gear', '0,2,3').split(',').map(Number)) console.log(`Lv.${lv} ${D.GRADES[gr].name}`.padEnd(14), run(TEAM.map((c, i) => hero(c, lv, +J[i], gr, 0.6)), lv));
