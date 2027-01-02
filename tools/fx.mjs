// 스킬 효과 점검: 모든 효과(모양, 날아가는 것, 잇는 것)를 처음부터 끝까지 한 번씩 그려 보고 오류가 나는 것을 알려 준다.
// 효과 파일은 그 효과가 나오는 순간에만 도니, 부품 이름을 빠뜨려도 게임을 켜서는 모른다. js/fine/을 고치면 돌린다: node tools/fx.mjs
const ctx = () => { let c = '#000000'; return { set fillStyle(v) { if (typeof v === 'string') c = v; }, get fillStyle() { return c; }, createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData() {}, drawImage() {}, scale() {}, save() {}, restore() {}, translate() {} }; };
globalThis.document = { createElement: () => ({ getContext: ctx }) };
const faults = []; console.error = (at, e) => faults.push(`${at}: ${e.message}`);   // js/guard.js가 잡은 오류
const fx = await import('../js/fx.js'), { dots } = await import('../js/dots.js'), { default: fine } = await import('../js/fx-fine.js');
await import('../js/fine/artkit.js').then(m => Promise.all(['castle', 'fire', 'water', 'wind', 'earth', 'march', 'organ', 'world', 'seasons', 'meteor', 'roots', 'eye', 'stag', 'tortoise', 'crown', 'royals', 'chorus', 'fireflies', 'seed', 'hand', 'mushroom', 'shower', 'shade', 'lightdeer', 'parade', 'spooks', 'fireball', 'iceball', 'manabolt', 'zap', 'breath', 'icicle', 'dome', 'starfall', 'lightgrave', 'supernova', 'volcano', 'darkstar', 'timestop', 'comets', 'lavapillar', 'iceage', 'snow', 'blizzard', 'cage', 'spears', 'godspear', 'trinity', 'lavaburst', 'bluefrost', 'firstfire', 'frostbind', 'flamebreath', 'boltchain', 'skybolt', 'fanfare', 'anthem', 'metronome', 'gramophone', 'storm', 'gong', 'bigdrum', 'cymbals', 'armillary', 'laurel', 'stormstrings', 'tuningfork', 'wardrums', 'dreadsong', 'goblet', 'torches', 'noterain', 'thundernotes', 'bigecho', 'discord', 'lionharp', 'galemarch', 'chargeflags', 'shieldhorns', 'plucknote', 'backecho', 'restmark'].map(m.load))).then(l => l.every(Boolean) || faults.push('그림 자료(js/fine/art)를 읽지 못함'));   // 그림으로 만든 효과는 자료를 받은 뒤에만 그린다
const nop = () => {}, all = fine(new Proxy({ tone: fx.tone, rnd: () => 0.5, ease: k => k, WHITE: fx.tone('#dfe8f6'), INK: '#160f1e', TAU: Math.PI * 2 }, { get: (t, k) => t[k] ?? nop }));   // 이름 목록만 쓴다
const d = dots(true); d.resize(240, 130, 2); const X = 120, Y = 80, col = '#aa66ff', N = 10;
for (const look in all.link) for (let i = 0; i <= N; i++) for (const q of [0, 3.7]) fx.drawLink(d, { look, col, q, d: 0.6, a: i / N * 0.599 }, X, Y, X + (q ? -70 : 80), Y - 30);
for (const look in all.shot) for (let i = 0; i <= N; i++) { fx.drawShot(d, { look, col }, X, Y, X + 80 - i * 16, Y - 20, i * 0.13); fx.drawFall(d, X, Y, col, i % 2, i * 0.13); }
for (const look in all.look) for (const form of all.look[look].warm ? [0, 1, 2] : [0]) for (const n of [0, 5]) for (const how of [{}, { mate: true }, { cast: 1 }, { drop: true }]) {
  const f = { look, form, n, s: n ? 1 : -1, r: 1.7, q: n * 7.3, col, ...how, d: how.drop ? fx.fallOf(look) || 0.45 : how.cast ? fx.castOf(look) || 0.3 : fx.fxTime(look) };
  for (let i = 0; i <= N; i++) { f.a = f.d * i / N * 0.999; fx.drawFx(d, f, 'dn', X, Y, 20); fx.drawFx(d, f, 'up', X, Y, 20); if (fx.midOf(f)) fx.drawMid(ctx(), f, X, Y, 20); }
}
const count = Object.values(all).reduce((n, o) => n + Object.keys(o).length, 0);
console.log(faults.length ? `오류 ${faults.length}개\n${faults.join('\n')}` : `효과 ${count}개 모두 이상 없음`); process.exitCode = faults.length ? 1 : 0;
