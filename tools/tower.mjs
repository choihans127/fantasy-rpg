// 무한의 탑 모의 전투: 직업마다 혼자 자동 전투로 1층부터 몇 층까지 오르는지 본다
// 쓰는 법: node tools/tower.mjs [레벨] [fairy=fire] [n=1] [only=mage:1] [gear=0,2,4] [set=fit] [rune=1,5,2,6] [runelv=3] [from=0] [feat=none|full] [hp=1.3 atk=1.15 grow=0.25] (레벨을 안 적으면 50, 80, 120. n: 되풀이해서 평균 낼 횟수, from: 이미 깬 층). 출력: 깬 층(끝난 까닭: 시 시간, 쓰 쓰러짐)
// 오르는 동안 레벨은 그대로 둔다. 화면이 없는 node에서 돌리려고 저장과 캔버스를 흉내 낸다
const ctx = new Proxy({}, { get: (t, k) => k === 'createImageData' || k === 'getImageData' ? (...a) => { const [w, h] = a.slice(-2); return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; } : t[k] ?? (() => ({ addColorStop() {} })), set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => ctx, style: {} }) }; globalThis.Image = class {};
globalThis.localStorage = { d: {}, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = String(v); }, removeItem(k) { delete this.d[k]; } };
const D = await import('../js/data.js'), S = await import('../js/save.js'), { G, ...g } = await import('../js/game.js'), T = await import('../js/tower.js'), F = await import('../js/fairy.js'), L = await import('../js/guild.js'), C = await import('../js/codex.js'), FT = await import('../js/feats.js'), BK = await import('../js/book.js'), { hero, GROW, fillCodex, fillFeats } = await import('./hero.mjs');
const opt = (k, v) => (process.argv.find(x => x.startsWith(k + '=')) || `=${v}`).split('=')[1], N = +opt('n', 1), EL = opt('fairy', 'fire');
for (const k of ['hp', 'atk', 'grow', 'limit', 'bossLimit', 'late']) if (opt(k, '')) D.TOWER[k] = +opt(k, '');   // 수치를 바꿔 가며 견줄 때
function run(cls, lv, job, gr) {
  const who = hero(cls, lv, job, gr, 0.6, { EL }); fillCodex(C, lv); fillFeats(FT, BK, lv, opt('feat', ''), [who]);
  for (const x of D.LAB.list) L.lab[x.id] = GROW(lv).lab;
  S.put(0, { ...who, best: lv + 1, tower: +opt('from', 0) }); g.start(S.load(0)); if (!T.startTower()) return null; let end = null;
  for (let t = 0; !end && t < 9000; t += 1 / 30) { g.update(1 / 30); F.fairyTick(1 / 30); G.exp = 0; for (const e of G.events) if (e.type === 'towerEnd') end = e; G.events.length = 0; }
  return { n: G.tower, why: end?.why, lv: G.lv };
}
for (const lv of +process.argv[2] ? [+process.argv[2]] : [50, 80, 120]) for (const gr of opt('gear', '0,2,4').split(',').map(Number)) console.log(`Lv.${lv} ${D.GRADES[gr].name}`.padEnd(16), D.CLASS_IDS.flatMap(c => [0, 1].filter(j => (opt('only', '') || `${c}:${j}`) === `${c}:${j}`).map(j => {
  const l = Array.from({ length: N }, () => run(c, lv, j, gr)); return `${D.CLASSES[c].jobs[j].name} ${(l.reduce((a, r) => a + r.n, 0) / N).toFixed(N > 1 ? 1 : 0)}(${l.map(r => r.why === 'time' ? '시' : r.why ? '쓰' : '?').join('')})`; })).join(' | '));
