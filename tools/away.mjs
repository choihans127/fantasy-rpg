// 꺼 둔 동안의 보상이 켜 놓은 것의 몇 %인지 본다. 직업마다 그 레벨의 사냥터에서 5분 자동 사냥한 뒤, 같은 시간을 꺼 두었을 때와 견준다
// 쓰는 법: node tools/away.mjs [레벨,레벨,...] (안 적으면 20,50,80,110,150,200). 출력: 경험치%/골드% (어림%: 잰 것이 없을 때의 경험치/골드), 8시간 꺼 두면 받는 골드(만)
// 화면이 없는 node에서 돌리려고 저장과 캔버스를 흉내 낸다
const ctx = new Proxy({}, { get: (t, k) => k === 'createImageData' || k === 'getImageData' ? (...a) => { const [w, h] = a.slice(-2); return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; } : t[k] ?? (() => ({ addColorStop() {} })), set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => ctx, style: {} }) }; globalThis.Image = class {};
globalThis.localStorage = { d: {}, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = String(v); }, removeItem(k) { delete this.d[k]; } };
const D = await import('../js/data.js'), S = await import('../js/save.js'), { G, ...g } = await import('../js/game.js'), F = await import('../js/fairy.js'), L = await import('../js/guild.js'), { hero, GROW } = await import('./hero.mjs');
const T = 300, pc = (v) => String(Math.round(v * 100)).padStart(3);
for (const lv of (process.argv[2] || '20,50,80,110,150,200').split(',').map(Number)) {
  for (const x of D.LAB.list) L.lab[x.id] = GROW(lv).lab;
  console.log(`Lv.${lv}`.padEnd(7), D.CLASS_IDS.map(c => {
    S.put(0, { ...hero(c, lv, lv < D.TIER_LV[D.FORK] ? -1 : 0, lv < 50 ? 1 : 2), stage: lv, best: lv }); g.start(S.load(0)); let exp = 0, gold = 0;
    for (let t = 0; t < T; t += 1 / 20) { G.exp = G.gold = 0; g.update(1 / 20); F.fairyTick(1 / 20); exp += G.exp; gold += G.gold; G.events.length = 0; }
    const away = (s) => { G.exp = 0; return g.offlineReward(s); }, a = away(T), day = away(D.AWAY.max).gold; G.haul = D.newHaul(); const b = away(T);
    return `${D.CLASSES[c].name}${pc(a.exp / exp)}/${pc(a.gold / gold)} (${pc(b.exp / exp)}/${pc(b.gold / gold)}) ${Math.round(day / 1e4)}만`;
  }).join(' | '));
}
