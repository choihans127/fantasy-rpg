// 사냥터에서 얼마나 잘 버티는지 재기: 직업마다 혼자 자동 사냥을 하며 쓰러진 횟수, 1분에 잡은 수, 체력과 마나의 평균과 가장 낮은 값을 본다
// 쓰는 법: node tools/live.mjs [레벨] [over=0] [min=10] [gear=3] [only=mage:0,mage:1] [soak=2.5] [pots=0] (over: 내 레벨보다 몇 레벨 높은 사냥터인지, soak: 마나쉴드에서 마나 1이 막는 피해(스킬 1레벨). 0이면 예전처럼 최대 마나의 비율인 보호막)
const ctx = new Proxy({}, { get: (t, k) => k === 'createImageData' || k === 'getImageData' ? (...a) => { const [w, h] = a.slice(-2); return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; } : t[k] ?? (() => ({ addColorStop() {} })), set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => ctx, style: {} }) }; globalThis.Image = class {};
globalThis.localStorage = { d: {}, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = String(v); }, removeItem(k) { delete this.d[k]; } };
const D = await import('../js/data.js'), S = await import('../js/save.js'), { G, ...g } = await import('../js/game.js'), F = await import('../js/fairy.js'), L = await import('../js/guild.js'), C = await import('../js/codex.js'), { hero, GROW, fillCodex } = await import('./hero.mjs');
const opt = (k, v) => (process.argv.find(x => x.startsWith(k + '=')) || `=${v}`).split('=')[1];
const fx = D.CLASSES.mage.first.skills[2].fx; if (opt('soak', '')) { if (+opt('soak', '')) fx.soak = +opt('soak', ''); else delete fx.soak; }
function run(cls, job, lv, gr) {
  fillCodex(C, lv); for (const x of D.LAB.list) L.lab[x.id] = GROW(lv).lab;
  const st = lv + +opt('over', 0), pots = +opt('pots', 0); S.put(0, { ...hero(cls, lv, job, gr), stage: st, best: st, push: false, hunt: true }); g.start(S.load(0));
  const T = +opt('min', 10) * 60, o = { dead: 0, kill: 0, hp: 0, mp: 0, low: 1, dry: 0 }; let n = 0, seen = new Set();
  for (let t = 0; t < T; t += 1 / 30) {
    G.bag.hp = G.bag.mp = pots; G.stage = st; G.hunt = true; const was = [...G.mons]; g.update(1 / 30); F.fairyTick(1 / 30); G.exp = 0;
    for (const m of was) if (m.hp <= 0 && !seen.has(m)) { seen.add(m); o.kill++; }
    for (const e of G.events) if (e.type === 'dead') o.dead++; G.events.length = 0;
    if (!G.hero.dead) { const h = G.hero.hp / g.stat('hp'), m = G.hero.mp / g.stat('mp'); n++; o.hp += h; o.mp += m; o.low = Math.min(o.low, h); if (m < 0.1) o.dry++; }
  }
  const pc = (v) => Math.round(v * 100) + '%';
  return `쓰러짐 ${o.dead} · 1분에 ${(o.kill / T * 60).toFixed(0)}마리 · 체력 ${pc(o.hp / n)}(가장 낮을 때 ${pc(o.low)}) · 마나 ${pc(o.mp / n)}(바닥 ${pc(o.dry / n)}) · 전투력 ${g.might()} · 체력 ${Math.round(g.stat('hp'))} 마나 ${Math.round(g.stat('mp'))}`;
}
for (const lv of +process.argv[2] ? [+process.argv[2]] : [50, 80, 120]) for (const gr of opt('gear', '3').split(',').map(Number)) for (const c of D.CLASS_IDS) for (const j of [0, 1]) if (!opt('only', '') || opt('only', '').split(',').includes(`${c}:${j}`)) console.log(`Lv.${lv}+${opt('over', 0)} ${D.GRADES[gr].name} ${D.CLASSES[c].jobs[j].name}`.padEnd(26), run(c, j, lv, gr));
