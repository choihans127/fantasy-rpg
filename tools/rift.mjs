// 시공의 틈 모의 전투: 직업마다 혼자 자동 전투로 어느 깊이까지 깨는지 본다
// 쓰는 법: node tools/rift.mjs [레벨] [fairy=fire] [n=2] [gear=0,2,4] [hp=3.5 atk=2.2 grow=0.1 …] (레벨을 안 적으면 50, 80, 120. n: 틈마다 되풀이할 횟수). 출력: 레벨에 맞는 깊이부터 차례로 이긴 비율과 이기는 데 걸린 시간
// 화면이 없는 node에서 돌리려고 저장과 캔버스를 흉내 낸다
const ctx = new Proxy({}, { get: (t, k) => k === 'createImageData' || k === 'getImageData' ? (...a) => { const [w, h] = a.slice(-2); return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; } : t[k] ?? (() => ({ addColorStop() {} })), set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => ctx, style: {} }) }; globalThis.Image = class {};
globalThis.localStorage = { d: {}, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = String(v); }, removeItem(k) { delete this.d[k]; } };
const D = await import('../js/data.js'), S = await import('../js/save.js'), { G, ...g } = await import('../js/game.js'), A = await import('../js/rift.js'), F = await import('../js/fairy.js'), L = await import('../js/guild.js'), C = await import('../js/codex.js'), { hero, GROW, fillCodex } = await import('./hero.mjs');
const opt = (k, v) => (process.argv.find(x => x.startsWith(k + '=')) || `=${v}`).split('=')[1], N = +opt('n', 2), EL = opt('fairy', 'fire'), real = Date.now;
for (const k of ['hp', 'atk', 'grow', 'count', 'limit']) if (opt(k, '')) D.RIFT[k] = +opt(k, '');   // 수치를 바꿔 가며 견줄 때
function run(cls, lv, job, gr, step, no) {   // no: 0~2 어느 틈인지
  fillCodex(C, lv); for (const x of D.LAB.list) L.lab[x.id] = GROW(lv).lab;
  const s = { ...hero(cls, lv, job, gr, 0.6, { EL }), stage: lv, best: lv, rift: { ...D.newRift(), best: step - 1 } };
  S.put(0, s); g.start(S.load(0)); A.resetRift(); Date.now = () => (3000000 + no) * D.RIFT.every * 6e4 + new Date().getTimezoneOffset() * 6e4; G.best = D.riftLv(step) - 5;
  if (!A.startRift()) throw new Error('들어가지 못함'); let end = null, t = 0;
  for (; !end && t < 200; t += 1 / 20) { g.update(1 / 20); F.fairyTick(1 / 20); for (const e of G.events) if (e.type === 'riftClear') end = 'win'; else if (e.type === 'riftEnd') end = e.why; G.events.length = 0; }
  Date.now = real; return { end, t };
}
const one = +process.argv[2];
for (const lv of one ? [one] : [50, 80, 120]) for (const gr of opt('gear', '0,2,4').split(',').map(Number)) {
  const fit = Math.floor((lv - D.RIFT.lv) / D.RIFT.stepLv) + 1;
  console.log(`Lv.${lv} ${D.GRADES[gr].name}`.padEnd(16), D.CLASS_IDS.slice(0, 4).map(c => `${D.CLASSES[c].name} ` + [0, 2, 4].map(d => { const r = [0, 1, 2].flatMap(no => Array.from({ length: N }, () => run(c, lv, 0, gr, fit + d, no))), w = r.filter(x => x.end === 'win'); return `${fit + d}:${Math.round(w.length / r.length * 100)}%${w.length ? `(${Math.round(w.reduce((a, x) => a + x.t, 0) / w.length)}초)` : ''}`; }).join(' ')).join(' | '));
}
