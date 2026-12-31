// 봉인된 신전 모의 전투: 직업마다 혼자 자동 전투로 몇 점, 어떤 등급이 나오는지 본다(자동은 바닥 공격을 피하지 않고 봉인 조각도 찾지 않는다)
// 쓰는 법: node tools/temple.mjs [레벨] [fairy=fire] [n=2] [gear=0,2,4] [hand] [hp=6 atk=1.35 …] (hand: 사람이 하듯 바닥 공격을 피하고 봉인 조각을 밟으러 간다. 레벨을 안 적으면 60, 80, 120). 출력: 점수+등급(봉인을 푼 초, 보스를 잡은 초), 지면 까닭(시 시간, 쓰 쓰러짐)과 남은 봉인
// 화면이 없는 node에서 돌리려고 저장과 캔버스를 흉내 낸다
const ctx = new Proxy({}, { get: (t, k) => k === 'createImageData' || k === 'getImageData' ? (...a) => { const [w, h] = a.slice(-2); return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; } : t[k] ?? (() => ({ addColorStop() {} })), set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => ctx, style: {} }) }; globalThis.Image = class {};
globalThis.localStorage = { d: {}, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = String(v); }, removeItem(k) { delete this.d[k]; } };
const D = await import('../js/data.js'), S = await import('../js/save.js'), { G, ...g } = await import('../js/game.js'), T = await import('../js/temple.js'), F = await import('../js/fairy.js'), L = await import('../js/guild.js'), C = await import('../js/codex.js'), { hero, GROW, fillCodex } = await import('./hero.mjs');
const opt = (k, v) => (process.argv.find(x => x.startsWith(k + '=')) || `=${v}`).split('=')[1], HAND = process.argv.includes('hand'), N = +opt('n', 2), EL = opt('fairy', 'fire');
for (const k of ['hp', 'atk', 'heal', 'limit', 'bossLimit']) if (opt(k, '')) D.TEMPLE[k] = +opt(k, '');   // 수치를 바꿔 가며 견줄 때
function steer() {   // 조이스틱을 사람처럼 민다. 피할 것도 주울 것도 없으면 놓고 자동에 맡긴다
  const h = G.hero, z = G.zones.find(z => Math.hypot(z.x - h.x, z.y - h.y) < z.r + 0.3), s = (G.run?.shards || []).toSorted((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0], J = G.joy;
  J.on = !!(z || s); if (!J.on) return; let dx = s ? s.x - h.x : 16 - h.x, dy = s ? s.y - h.y : 16 - h.y; if (z && !s && Math.hypot(dx, dy) < 2) { dx = h.x - z.x || 1; dy = h.y - z.y; }
  const d = Math.hypot(dx, dy) || 1; J.x = (dx - dy) / d / 2; J.y = (dx + dy) / d / 4;
}
function run(cls, lv, job, gr) {
  fillCodex(C, lv);
  for (const x of D.LAB.list) L.lab[x.id] = GROW(lv).lab;
  S.put(0, { ...hero(cls, lv, job, gr, 0.6, { EL }), best: lv + 1 }); g.start(S.load(0)); if (!T.startTemple()) return '못 들어감'; let seal = 0, out = '';
  for (let t = 0; !out && t < 400; t += 1 / 30) { if (HAND) steer(); g.update(1 / 30); F.fairyTick(1 / 30); for (const e of G.events) { if (e.type === 'templeSeal') seal = t; if (e.type === 'templeClear') out = `${e.s.sum}${e.g.id}(${Math.round(seal)},${Math.round(t - seal)})`; if (e.type === 'templeEnd') out = `${seal ? '보스' : ''}${e.why === 'time' ? '시' : '쓰'}${Math.round(t)}`; } G.events.length = 0; }
  return out || '안 끝남';
}
for (const lv of +process.argv[2] ? [+process.argv[2]] : [60, 80, 120]) for (const gr of opt('gear', '0,2,4').split(',').map(Number)) console.log(`Lv.${lv} ${D.GRADES[gr].name}`.padEnd(16), D.CLASS_IDS.flatMap(c => [0, 1].map(j => `${D.jobOf(c, j, D.TIER_LV.filter(x => lv >= x).length - 1).name} ${Array.from({ length: N }, () => run(c, lv, j, gr)).join(' ')}`)).join(' | '));
