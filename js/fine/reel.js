// 무거운 그림을 필름처럼 미리 그려 두는 곳. 입체 파도는 한 장에 몇 ms씩 걸려서 매번 그리면 휴대폰에서 끊긴다.
// 워커가 1초에 30장씩 모두 그려 색 번호로 보내 주면, 전투 화면은 때에 맞는 장을 옮기기만 한다. 아직 못 받았거나 워커가 안 되면 그 자리에서 그린다
// reel(scene, B, parts)의 scene은 js/fine/의 파일 이름(sea), 한 파일에 여럿이면 '파일/이름'(spirits/fire). 같은 그림이 되풀이되는 것만 쓸 수 있다(난수 e.q에 기대지 않는 것)
export const FPS = 30, KEEP = 3;   // 스킬마다 범위나 타격 수가 다른 것은 세 벌까지 둔다(한 벌에 몇 MB)
const SRC = (u) => `import { film } from ${JSON.stringify(u)}; onmessage = async ({ data: [id, scene, rx, of] }) => { for await (const [name, part, bufs] of film(scene, rx, of)) postMessage([id, name, part], bufs); };`;
// 워커 안에서 돈다: 그림마다 한 장씩 그려 찍히는 것을 받아 둔다
export async function* film(scene, rx, of) {
  const [file, sub] = scene.split('/'), [{ ramp }, { default: kit }, { default: bulk }, { default: make }] = await Promise.all([import('../ramp.js'), import('./kit.js'), import('./bulk.js'), import(`./${file}.js`)]), nop = () => {}; let got = null;
  const B = { g: { stamp(x, y, w, h, d) { got = { x, y, w, h, d: d.slice(0, w * h) }; } }, TAU: Math.PI * 2, INK: '#160f1e', WHITE: [], tone: (c) => ramp(c).map(v => `rgb(${v.join()})`), H: (v) => Math.round(v * 2) / 2, rnd: (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }, ease: (k) => 1 - (1 - k) ** 3, al: nop, dot: nop, disc: nop, hoop: nop, line: nop, star: nop }, K = kit(B), made = make(B, K, bulk(B, K)), { parts } = sub ? made[sub] : made;
  for (const name in parts) { const P = parts[name], e = { x: 0, y: 0, rx, of, m: {}, tick: 0 }, i0 = Math.floor(P.from(e) * FPS), i1 = Math.ceil(P.to(e) * FPS), list = []; for (let i = i0; i < i1; i++) { got = null; e.tick = i; P.draw(e, i / FPS); list.push(got); } yield [name, { i0, list }, list.filter(Boolean).map(f => f.d.buffer)]; }
}
const sets = []; let worker = null, dead = typeof Worker === 'undefined' || typeof document === 'undefined', ids = 0;
function setOf(scene, rx, of) {
  let s = sets.find(s => s.scene === scene && s.rx === rx && s.of === of); if (s || dead) return s;
  try {
    if (!worker) { worker = new Worker(URL.createObjectURL(new Blob([SRC(import.meta.url)], { type: 'text/javascript' })), { type: 'module' }); worker.onmessage = ({ data: [id, name, part] }) => { const s = sets.find(s => s.id === id); if (s) s.parts[name] = part; }; worker.onerror = () => { dead = true; }; }
    s = { scene, rx, of, id: ++ids, parts: {} }; sets.push(s); if (sets.filter(o => o.scene === scene).length > KEEP) sets.splice(sets.findIndex(o => o.scene === scene), 1); worker.postMessage([s.id, scene, rx, of]);
  } catch { dead = true; } return s;
}
const near = (rx) => Math.round(rx * 4) / 4;
export const warm = (scene, rx, of) => { setOf(scene, near(rx), of); };   // 쓰기 전에 미리 그려 두게 한다
// B의 도화지에 name 그림의 t초 장을 (e.x, e.y)에 찍는다
export const reel = (scene, B, parts) => (e, name, t) => {
  const P = parts[name]; if (t < P.from(e) || t >= P.to(e)) return; const r = setOf(scene, near(e.rx), e.of)?.parts[name]; if (!r) { P.draw(e, t); return; }
  const f = r.list[Math.min(r.list.length - 1, Math.max(0, Math.floor(t * FPS) - r.i0))]; if (f && f.w > 0) { B.al(P.o ?? 1); B.g.stamp(B.H(e.x) + f.x, B.H(e.y) + f.y, f.w, f.h, f.d, P.c); B.al(1); }
};
