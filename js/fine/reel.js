// 무거운 그림을 필름처럼 미리 그려 두는 곳. 입체 파도는 한 장에 몇 ms씩 걸려서 매번 그리면 휴대폰에서 끊긴다.
// 워커가 1초에 30장씩 모두 그려 색 번호로 보내 주면, 전투 화면은 때에 맞는 장을 옮기기만 한다. 아직 못 받았거나 워커가 안 되면 그 자리에서 그린다
// 한 장은 가로로 이어진 같은 색을 [길이, 색 번호]로 줄여 둔다(pack). 크기가 다섯에 하나로 줄고, 찍을 때도 점마다 하지 않고 줄째로 칠해 빠르다(js/dots.js의 roll)
// reel(scene, B, parts)의 scene은 js/fine/의 파일 이름(sea), 한 파일에 여럿이면 '파일/이름'(spirits/fire). 같은 그림이 되풀이되는 것만 쓸 수 있다(난수 e.q에 기대지 않는 것)
export const FPS = 30, KEEP = 3, ROOM = 120e6;   // 스킬마다 범위나 타격 수가 다른 것은 세 벌까지 둔다(한 벌에 1~2MB, 레이드의 네 명이면 마흔 벌쯤). 모두 합쳐 ROOM바이트를 넘으면 오래 안 쓴 것부터 비운다
export const pack = ({ x, y, w, h, d }) => { let n = 0, out = new Uint8Array(w * h * 2); for (let j = 0, o = 0; j < h; j++) for (const e = o + w; o < e;) { const v = d[o]; let m = o + 1; while (m < e && d[m] === v && m - o < 255) m++; out[n++] = m - o; out[n++] = v; o = m; } return { x, y, w, h, r: out.slice(0, n) }; };
export const unpack = (f) => { const d = new Uint8Array(f.w * f.h); for (let i = 0, o = 0; i < f.r.length; i += 2) { d.fill(f.r[i + 1], o, o + f.r[i]); o += f.r[i]; } return d; };   // 도구가 쓴다
const SRC = (u) => `import { film } from ${JSON.stringify(u)}; onmessage = async ({ data: [id, scene, rx, of] }) => { try { for await (const [name, part, bufs] of film(scene, rx, of)) postMessage([id, name, part], bufs); } finally { postMessage([id]); } };`;
// 워커 안에서 돈다: 그림마다 한 장씩 그려 찍히는 것을 받아 둔다
export async function* film(scene, rx, of) {
  const [file, sub] = scene.split('/'), [{ ramp }, { default: kit }, { default: bulk }, { default: make }] = await Promise.all([import('../ramp.js'), import('./kit.js'), import('./bulk.js'), import(`./${file}.js`)]), nop = () => {}, kept = new WeakMap(); let got = [];
  const B = { g: { stamp(x, y, w, h, d) { let f = d.still && kept.get(d); if (!f) { f = pack({ x, y, w, h, d }); if (d.still) kept.set(d, f); } got.push(f); } }, TAU: Math.PI * 2, INK: '#160f1e', WHITE: [], tone: (c) => ramp(c).map(v => `rgb(${v.join()})`), H: (v) => Math.round(v * 2) / 2, rnd: (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }, ease: (k) => 1 - (1 - k) ** 3, al: nop, dot: nop, disc: nop, hoop: nop, line: nop, star: nop }, K = kit(B), made = make(B, K, bulk(B, K)), { parts, load } = sub ? made[sub] : made; await load?.();
  for (const name in parts) { const P = parts[name], e = { x: 0, y: 0, rx, of, m: {}, tick: 0 }, i0 = Math.floor(P.from(e) * FPS), i1 = Math.ceil(P.to(e) * FPS), list = []; for (let i = i0; i < i1; i++) { got = []; e.tick = i; P.draw(e, i / FPS); list.push(got.length > 1 ? got : got[0] || null); } yield [name, { i0, list }, [...new Set(list.flat().filter(Boolean).map(f => f.r.buffer))]]; }
}
const sets = [], crew = []; let dead = typeof Worker === 'undefined' || typeof document === 'undefined', ids = 0;
const trim = (now) => { let sum = sets.reduce((n, s) => n + s.size, 0); while (sum > ROOM) { const old = sets.filter(s => s !== now && s.size).sort((a, b) => a.used - b.used)[0]; if (!old) return; sum -= old.size; sets.splice(sets.indexOf(old), 1); } };
// 워커마다 한 벌씩 맡긴다. 지금 화면에 나오는데 아직 없는 것(hot)을 먼저 그려, 그 자리에서 그리는 시간을 줄인다
const next = (w) => { if (w.job) return; const s = sets.filter(s => !s.sent).sort((a, b) => (b.hot || 0) - (a.hot || 0) || a.id - b.id)[0]; if (s) { s.sent = true; w.job = s.id; w.postMessage([s.id, s.scene, s.rx, s.of]); } };
function setOf(scene, rx, of) {
  let s = sets.find(s => s.scene === scene && s.rx === rx && s.of === of); if (s) s.used = performance.now(); if (s || dead) return s;
  try {
    if (crew.length < 2) { const worker = new Worker(URL.createObjectURL(new Blob([SRC(import.meta.url)], { type: 'text/javascript' })), { type: 'module' }); worker.onmessage = ({ data: [id, name, part] }) => { if (!name) { worker.job = 0; next(worker); return; } const s = sets.find(s => s.id === id); if (!s) return; s.parts[name] = part; for (const f of new Set(part.list.flat())) s.size += f ? f.r.length : 0; trim(s); }; worker.onerror = () => { dead = true; }; crew.push(worker); }   // 둘이 나눠 그린다
    s = { scene, rx, of, id: ++ids, size: 0, used: performance.now(), parts: {} }; sets.push(s); if (sets.filter(o => o.scene === scene).length > KEEP) sets.splice(sets.findIndex(o => o.scene === scene), 1); crew.forEach(next);
  } catch { dead = true; } return s;
}
const near = (rx) => Math.round(rx * 4) / 4;
export const warm = (scene, rx, of) => { setOf(scene, near(rx), of); };   // 쓰기 전에 미리 그려 두게 한다
export const ready = (scene, rx, of) => { const s = setOf(scene, near(rx), of), ok = !!Object.keys(s?.parts || {}).length; if (s && !ok && !s.hot) s.hot = performance.now(); return ok; };
// B의 도화지에 name 그림의 t초 장을 (e.x, e.y)에 찍는다. turn이 있는 그림은 왼쪽을 보고 쓰면(e.s < 0) 좌우를 뒤집는다
export const reel = (scene, B, parts, fix) => Object.assign((e, name, t) => {
  const P = parts[name]; if (t < P.from(e) || t >= P.to(e)) return; const S = fix ? setOf(scene, 1, 1) : setOf(scene, near(e.rx), e.of), r = S?.parts[name]; if (!r) { if (S && !S.hot) S.hot = performance.now(); P.draw(e, t); return; }
  const fs = r.list[Math.min(r.list.length - 1, Math.max(0, Math.floor(t * FPS) - r.i0))]; if (!fs) return; const m = P.turn && e.s < 0; B.al(P.o ?? 1); for (const f of Array.isArray(fs) ? fs : [fs]) if (f.w > 0) B.g.roll(B.H(e.x) + (m ? -f.x - f.w / 2 : f.x), B.H(e.y) + f.y, f.w, f.h, f.r, P.c, m); B.al(1);   // 한 장이 여러 겹일 수 있다(바뀌지 않는 겹은 여러 장이 함께 쓴다)
}, { at: (name, t) => { const r = sets.find(s => s.scene === scene)?.parts[name], fs = r?.list[Math.floor(t * FPS) - r.i0]; return Array.isArray(fs) ? fs[fs.length - 1] : null; } });   // at: 여러 겹인 장의 맨 위 겹. 지난번과 같으면 다시 찍지 않는다(js/fx.js의 drawMid)
// 스킬 하나의 look에 펼쳐 넣을 것(warm, mid). made는 file이 만든 장면 모음, 부품은 하나뿐이다. 첫 타격의 그림이 끝까지 잇고, 떨어지는 동안(drop)의 시간은 음수다
// fix가 있는 장면은 범위와 타격 수가 달라도 한 벌만 쓴다. mate는 바닥 그림(dn)처럼 함께 그려 둘 장면이고, 옮길 때는 films(…).roll('이름')을 쓴다
export const films = (file, B, made) => Object.assign((id, mate) => { const scene = `${file}/${id}`, { parts, fix } = made[id], part = Object.keys(parts)[0], roll = reel(scene, B, parts, fix), on = (rx, of) => fix ? [1, 1] : [rx, of]; return { last: 1, once: 1, dive: parts[part].dive, warm: (rx, of) => { warm(scene, ...on(rx, of)); if (mate) warm(`${file}/${mate}`, ...on(rx, of)); }, same: fix ? (t) => roll.at(part, t) : null, filmed: (rx, of) => ready(scene, ...on(rx, of)), coming: () => !dead, mid: e => { if (!e.n) roll(e, part, e.drop ? e.a - e.d : e.a); } }; }, { roll: (id) => reel(`${file}/${id}`, B, made[id].parts, made[id].fix) });
