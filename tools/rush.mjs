// 보스 연속전 모의 전투: 직업마다 혼자 자동 전투로 몇 명까지 이어서 잡는지 본다
// 쓰는 법: node tools/rush.mjs [레벨] [fairy=fire] [n=3] [again=1] [gear=0,2,4,5] [hp=3 atk=1.5 grow=0.1 …] (레벨을 안 적으면 30, 50, 80, 120. n: 되풀이해서 평균 낼 횟수, again: 지난 기록 가까이에서 이어서 다시 도전하는 횟수). 출력: 잡은 수(끝난 까닭: 시 시간, 쓰 쓰러짐)
// 화면이 없는 node에서 돌리려고 저장과 캔버스를 흉내 낸다
const ctx = new Proxy({}, { get: (t, k) => k === 'createImageData' || k === 'getImageData' ? (...a) => { const [w, h] = a.slice(-2); return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; } : t[k] ?? (() => ({ addColorStop() {} })), set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => ctx, style: {} }) }; globalThis.Image = class {};
globalThis.localStorage = { d: {}, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = String(v); }, removeItem(k) { delete this.d[k]; } };
const D = await import('../js/data.js'), S = await import('../js/save.js'), { G, ...g } = await import('../js/game.js'), A = await import('../js/rush.js'), F = await import('../js/fairy.js'), L = await import('../js/guild.js'), C = await import('../js/codex.js'), { hero, GROW, fillCodex } = await import('./hero.mjs');
const opt = (k, v) => (process.argv.find(x => x.startsWith(k + '=')) || `=${v}`).split('=')[1], N = +opt('n', 3), EL = opt('fairy', 'fire');
for (const k of ['hp', 'atk', 'grow', 'heal', 'limit']) if (opt(k, '')) D.RUSH[k] = +opt(k, '');   // 수치를 바꿔 가며 견줄 때
function run(cls, lv, job, gr) { let r, at = 0; for (let i = 0; i < +opt('again', 1); i++) { r = once(cls, lv, job, gr, at); at = Math.max(at, r.n); } return { ...r, n: at }; }
function once(cls, lv, job, gr, at) {
  fillCodex(C, lv);
  for (const x of D.LAB.list) L.lab[x.id] = GROW(lv).lab;
  S.put(0, { ...hero(cls, lv, job, gr, 0.6, { EL }), best: lv + 1, rush: { ...D.newRush(), best: at } }); g.start(S.load(0)); if (!A.startRush()) return null; let n = 0, end = null;
  for (let t = 0; !end && t < 900; t += 1 / 30) { g.update(1 / 30); F.fairyTick(1 / 30); for (const e of G.events) { if (e.type === 'rushClear') n = e.n; if (e.type === 'rushEnd') end = e; } G.events.length = 0; }
  return { n, why: end?.why };
}
for (const lv of +process.argv[2] ? [+process.argv[2]] : [30, 50, 80, 120]) for (const gr of opt('gear', '0,2,4,5').split(',').map(Number)) console.log(`Lv.${lv} ${D.GRADES[gr].name}`.padEnd(16), D.CLASS_IDS.flatMap(c => (lv < 50 ? [-1] : [0, 1]).map(j => {
  const l = Array.from({ length: N }, () => run(c, lv, j, gr)); return `${D.jobOf(c, j, D.TIER_LV.filter(x => lv >= x).length - 1).name} ${(l.reduce((a, r) => a + r.n, 0) / N).toFixed(1)}(${l.map(r => r.why === 'time' ? '시' : '쓰').join('')})`; })).join(' | '));
