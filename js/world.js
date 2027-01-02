// 쿼터뷰 맵: 타일 생성, 통행 판정, 길찾기, 미리 그리기
import { REGIONS } from './data.js';
import { tree, rock } from './sprites.js';
import { paintGround } from './ground.js';
import { onLost } from './lost.js';
import { wild } from './terrain.js';

export const N = 36, TW = 32, TH = 16;
export const iso = (x, y) => [(x - y) * TW / 2, (x + y) * TH / 2];
// map-arena 그림의 차례(tools/sprites/scenery.mjs의 ARENA). 이름은 바닥 가운데의 문양(region.mark)
const POSTS = ['star', 'snow', 'flame', 'sword', 'tree', 'eye', 'wave', 'seal'];
const GRASS = 0, GRASS2 = 1, DIRT = 2, STONE = 3, WATER = 4, LAWN = 6, VOID = 9;   // VOID: 바닥이 없는 허공(region.disc)

function rng(s) { const f = () => (s = (s * 16807) % 2147483647) / 2147483647; f.now = () => s; return f; }

/* ----- 바닥 칠하기 -----
   바닥 한 장을 칠하는 데 100ms가 넘게 걸려서, 바닥은 모두 워커가 칠한다. 다음 지역의 것은 미리 칠해 두고, 지금 지역의 것도 남겨 던전에서 돌아올 때 쓴다.
   아직 못 받은 동안(던전에 막 들어간 잠깐)에는 땅의 색만 칠한 대강의 그림(rough)을 깔고, 오면 바꿔 끼운다. 워커가 안 되면 그 자리에서 칠한다.
   워커는 점의 값만 보낸다. ImageBitmap으로 보내면 휴대폰이 그래픽 메모리를 비웠을 때 못 쓰는 그림이 되고, 그것을 그리는 프레임은 통째로 사라진다.
   같은 지역과 seed는 늘 같은 그림이다. 한 장이 11MB라 두 장까지만 둔다 */
const made = new Map(), nameOf = (region, seed) => region.name + seed;
const put = (k, img) => { made.delete(k); made.set(k, img); for (const o of made.keys()) { if (made.size <= 2) break; made.delete(o); } };
const here = (w) => paintGround(w, w.n, TW, TH, rng(w.dice));
let painter = null, broke = typeof Worker === 'undefined', now = null; const wait = [];   // now: 칠하는 중인 것 { w, k }, wait: 차례를 기다리는 것. k가 있으면 남겨 두고, w.img가 있으면 바꿔 끼운다
onLost(() => made.clear());
const done = (o, img) => { if (o.k) put(o.k, img); if (o.w.img) o.w.img = img; };
function next() {
  if (now || !wait.length) return; now = wait.shift(); const { w } = now;
  try {
    if (!painter) {
      const url = new URL('./ground.js', import.meta.url).href;   // 게임이 불러온 것과 같은 파일
      const src = `import { groundPixels } from ${JSON.stringify(url)}; onmessage = ({ data: [w, N, TW, TH, s] }) => { const { img } = groundPixels(w, N, TW, TH, () => (s = (s * 16807) % 2147483647) / 2147483647); postMessage(img, [img.data.buffer]); };`;
      painter = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })), { type: 'module' });
      painter.onmessage = ({ data: d }) => { const o = now; now = null; if (o) { const c = document.createElement('canvas'); c.width = d.width; c.height = d.height; c.getContext('2d').putImageData(d, 0, 0); done(o, c); } next(); };
      painter.onerror = fail;
    }
    painter.postMessage([{ region: w.region, tiles: w.tiles, objs: w.objs }, w.n, TW, TH, w.dice]);
  } catch { fail(); }
}
function fail() { broke = true; const all = [now, ...wait]; now = null; wait.length = 0; for (const o of all) if (o?.w.img) done(o, here(o.w)); }   // 보이는 것만 바로 칠한다
// 보이는 맵의 바닥을 마련한다. k: 남겨 둘 이름(사냥터만)
function lay(w, k) {
  w.tree = tree(w.region.leaf); w.rock = rock(w.region.stone); if (k) { w.name = k; if (made.has(k)) { put(k, w.img = made.get(k)); return; } }
  if (typeof ImageData === 'undefined') { w.img = {}; return; }   // tools/의 모의 전투에는 화면이 없다
  if (broke) { w.img = here(w); if (k) put(k, w.img); return; }
  w.img = rough(w); for (let i = wait.length; i--;) if (wait[i].w.img) wait.splice(i, 1); wait.unshift({ w, k }); next();   // 떠난 맵의 것은 그만두고 이것부터
}
function rough(w) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), R = w.region, n = w.n; c.width = n * 8; c.height = n * 4 + 4;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const t = w.tiles[y * n + x]; if (t === VOID) continue; g.fillStyle = t === DIRT ? R.dirt : t === WATER ? R.water : t === LAWN ? R.lawn : t === STONE && (R.disc || R.path) ? R.stone : R.g1; const X = (x - y) * 4 + n * 4, Y = (x + y) * 2; for (let j = 0; j < 4; j++) g.fillRect(X - [2, 4, 4, 2][j], Y + j, [4, 8, 8, 4][j], 1); }
  return c;
}
// 화면의 바닥을 잃었을 때 같은 그림을 다시 칠한다(js/lost.js)
export function repaint(w) { if (w?.img) lay(w, w.name); }
export function paintAhead(region, seed) { const k = nameOf(region, seed); if (made.has(k) || now?.k === k || wait.some(o => o.k === k) || broke) return; wait.push({ w: makeWorld(region, seed, true), k }); next(); }

// 길과 방으로 된 맵(원정 던전): region.path = { size 한 변의 칸 수, rooms: [{ id, x, y, r, rim 둘레에 기둥을 세울지, posts 안쪽의 기둥 [[x, y]] }], links: [[방, 방, 길 너비의 절반, 문 이름]] }. 나머지는 허공이고, 문(w.gates)은 둘째 방의 바로 앞 길을 막는다
// lands: 길과 방을 모두 품는 길게 이어진 땅 [{ a 시작, b 끝, half 너비의 절반 }]. open인 방은 땅에 그대로 이어져 있다가 싸울 때만 둘레가 막힌다(방 이름의 문)
function carve(region, seed) {
  const P = region.path, n = P.size, r = rng(seed * 7919 + 13), tiles = new Uint8Array(n * n).fill(VOID), solid = new Uint8Array(n * n).fill(1), post = new Uint8Array(n * n), objs = [], gates = {}, R = Object.fromEntries(P.rooms.map(o => [o.id, o])), way = new Float32Array(n * n).fill(9);
  const each = (fn) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) fn(x + 0.5, y + 0.5, y * n + x); };
  for (const L of P.lands || []) { const l = Math.hypot(L.b[0] - L.a[0], L.b[1] - L.a[1]), ux = (L.b[0] - L.a[0]) / l, uy = (L.b[1] - L.a[1]) / l; each((x, y, i) => {   // 가장자리가 들쭉날쭉하고 양 끝이 둥근 땅
    const t = (x - L.a[0]) * ux + (y - L.a[1]) * uy, off = (y - L.a[1]) * ux - (x - L.a[0]) * uy, out = Math.max(0, -t, t - l), edge = L.half + Math.sin(t * 0.33 + (off > 0 ? 0 : 2)) * 1.2 + Math.sin(t * 0.9 + off * 0.1) * 0.5; if (Math.hypot(out * 1.5, off) < edge) { tiles[i] = LAWN; solid[i] = 0; } }); }
  for (const [a, b, half, gate] of P.links) {
    const A = R[a], B = R[b], L = Math.hypot(B.x - A.x, B.y - A.y), ux = (B.x - A.x) / L, uy = (B.y - A.y) / L, cells = [];
    each((x, y, i) => {
      const t = (x - A.x) * ux + (y - A.y) * uy, off = Math.abs((y - A.y) * ux - (x - A.x) * uy - Math.sin(Math.min(1, Math.max(0, t / L)) * Math.PI * 2) * 0.7); if (t < 0 || t > L) return; way[i] = Math.min(way[i], off - half);
      if (off < half) { tiles[i] = off < half * 0.45 ? STONE : DIRT; solid[i] = 0; } else if (off < half + 0.8 && r() < 0.7 && tiles[i] === VOID) { tiles[i] = GRASS; solid[i] = 0; }
      if (gate && off < half + 1.6 && t > L - B.r - 1.5 && t < L - B.r + 0.1 && tiles[i] !== VOID) cells.push(i);
    });
    if (gate) gates[gate] = { id: gate, cells, shut: false, x: B.x - ux * (B.r + 0.7), y: B.y - uy * (B.r + 0.7), ux, uy, half: half + 0.5 };
  }
  for (const o of P.rooms) {
    if (!o.r) continue; if (o.open) { const cells = []; each((x, y, i) => { const d = Math.hypot(x - o.x, y - o.y); if (d > o.r && d < o.r + 1.1 && tiles[i] !== VOID) cells.push(i); }); gates[o.id] = { id: o.id, cells, shut: false, x: o.x, y: o.y, ring: o.r + 0.5 }; }
    each((x, y, i) => { const d = Math.hypot(x - o.x, y - o.y); if (d > o.r) return; tiles[i] = d > o.r - 0.9 ? DIRT : d > o.r * 0.5 && d < o.r * 0.5 + 0.9 || (o.rim && d < 1.2) ? GRASS2 : STONE; solid[i] = 0; });
    const put = (x, y, v, k = 'tree') => { const i = (y | 0) * n + (x | 0); if (tiles[i] === VOID) return; solid[i] = 1; post[i] = 1; objs.push({ x: (x | 0) + 0.5, y: (y | 0) + 0.5, k, v }); };
    if (o.rim) for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2 + 0.26, x = o.x + Math.cos(a) * (o.r - 0.6), y = o.y + Math.sin(a) * (o.r - 0.6); if (way[(y | 0) * n + (x | 0)] > 0.9) put(x, y, k % 3 ? 2 : 0); }
    for (const [x, y] of o.posts || []) put(o.x + x, o.y + y, 0);
  }
  for (let i = 0; i < n * n; i++) if (tiles[i] === LAWN) {   // 땅에 선 나무와 풀. 길과 방 둘레는 비워 둔다
    const x = i % n + 0.5, y = (i / n | 0) + 0.5, q = r(), clear = way[i] > 1.3 && P.rooms.every(o => Math.hypot(o.x - x, o.y - y) > o.r + 2); if (clear && q < 0.045 && !objs.some(o => o.k === 'tree' && Math.hypot(o.x - x, o.y - y) < 2.6)) { solid[i] = 1; post[i] = 1; objs.push({ x, y, k: 'tree', v: r() * 3 | 0, art: 'map:' + region.trees_ }); } else if (q > 0.84 && way[i] > 0.4) objs.push({ x: x - 0.3 + r() * 0.6, y: y - 0.3 + r() * 0.6, k: 'deco', v: 5 + (r() * 3 | 0), art: 'map:' + region.trees_ });
  }
  for (let i = 0; i < n * n; i++) if (tiles[i] < 3 && !solid[i] && r() < 0.06) objs.push({ x: i % n + 0.3 + r() * 0.4, y: (i / n | 0) + 0.3 + r() * 0.4, k: 'deco', v: 5 + (r() * 3 | 0) });
  const free = []; for (let i = 0; i < n * n; i++) if (!solid[i]) free.push(i);
  return { n, region, art: 'map:' + region.art, tiles, solid, post, reach: solid.map(v => 1 - v), free, objs, gates, rooms: R, start: { x: P.rooms[0].x, y: P.rooms[0].y }, dice: r.now() };
}
export function setGate(w, id, shut) { const g = w.gates?.[id]; if (!g || g.shut === shut) return; g.shut = shut; for (const c of g.cells) if (!w.post[c]) w.solid[c] = shut ? 1 : 0; }
export function makeWorld(region, seed, blind, keep) {   // blind: 화면에 보이지 않는 곳이라 바닥을 칠하지 않는다. keep: 사냥터라 다시 올 곳이니 칠한 바닥을 남긴다
  if (region.path) { const w = (region.path.wild ? wild : carve)(region, seed); if (!blind) lay(w); return w; }
  const r = rng(seed * 7919 + 13), G = 7, coarse = [];
  for (let i = 0; i <= G * G + G; i++) coarse.push(r());
  const noise = (x, y) => {
    const fx = x / N * (G - 1), fy = y / N * (G - 1), ix = fx | 0, iy = fy | 0, tx = fx - ix, ty = fy - iy;
    const a = coarse[iy * G + ix], b = coarse[iy * G + ix + 1], c = coarse[(iy + 1) * G + ix], d = coarse[(iy + 1) * G + ix + 1];
    return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty;
  };
  const tiles = new Uint8Array(N * N), solid = new Uint8Array(N * N), objs = [], mid = N / 2;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const n = noise(x, y), away = Math.hypot(x + 0.5 - mid, y + 0.5 - mid), near = Math.hypot(x - mid, y - mid) < 4, i = y * N + x;
    let t = (x + y) % 2 ? GRASS : GRASS2;
    if (n > 0.72) t = DIRT; else if (n < region.water_ && !near) t = WATER;
    if (region.disc) t = away < region.disc ? STONE : VOID; else if (t !== WATER && r() < 0.03) t = STONE;
    tiles[i] = t; if (t >= WATER) solid[i] = 1; if (t === VOID) continue;
    if (t !== WATER && !near) {
      const q = r();
      if (q < region.trees) { objs.push({ x: x + 0.5, y: y + 0.5, k: 'tree' }); solid[i] = 1; }
      else if (q < region.trees + region.rocks) { objs.push({ x: x + 0.5, y: y + 0.5, k: 'rock' }); solid[i] = 1; }
    }
  }
  if (region.disc) for (let k = 0; k < 8; k++) { const a = (k + 0.5) * Math.PI / 4, x = (mid + Math.cos(a) * (region.disc - 1.6)) | 0, y = (mid + Math.sin(a) * (region.disc - 1.6)) | 0; objs.push({ x: x + 0.5, y: y + 0.5, k: 'tree', v: region.art === 'arena' ? Math.max(0, POSTS.indexOf(region.mark)) : 0 }); solid[y * N + x] = 1; }   // 둥글게 세운 기둥. 가운데 문양과 짝이 맞는 것
  // 중앙에서 걸어서 닿는 칸만 몬스터가 나오게 한다
  const reach = new Uint8Array(N * N), q = [mid * N + mid]; reach[q[0]] = 1;
  for (let h = 0; h < q.length; h++) {
    const c = q[h], cx = c % N, cy = (c / N) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, ny = cy + dy, ni = ny * N + nx;
      if (nx < 0 || ny < 0 || nx >= N || ny >= N || solid[ni] || reach[ni]) continue;
      reach[ni] = 1; q.push(ni);
    }
  }
  // 나무와 바위의 생김새, 길을 막지 않는 작은 장식
  const dr = rng(seed * 31 + 7); for (const o of objs) if (o.v === undefined) o.v = o.k === 'tree' ? dr() * 3 | 0 : 3 + (dr() * 2 | 0);
  for (let i = 0; i < N * N; i++) if (tiles[i] < 2 && !solid[i] && dr() < 0.05) objs.push({ x: i % N + 0.2 + dr() * 0.6, y: (i / N | 0) + 0.2 + dr() * 0.6, k: 'deco', v: 5 + (dr() * 3 | 0) });
  const w = { n: N, region, art: 'map:' + (region.art ?? REGIONS.indexOf(region)), tiles, solid, reach, free: q, objs, start: { x: mid + 0.5, y: mid + 0.5 } };
  w.dice = r.now(); if (blind) return w;
  lay(w, keep ? nameOf(region, seed) : ''); return w;
}

export const blocked = (w, x, y) => x < 0.2 || y < 0.2 || x > w.n - 0.2 || y > w.n - 0.2 || w.solid[(y | 0) * w.n + (x | 0)] === 1;
export function clearLine(w, ax, ay, bx, by) {
  const d = Math.hypot(bx - ax, by - ay), n = Math.ceil(d / 0.3);
  for (let i = 1; i < n; i++) if (blocked(w, ax + (bx - ax) * i / n, ay + (by - ay) * i / n)) return false;
  return true;
}
// 너비 우선 탐색으로 다음에 갈 칸의 중심을 돌려준다 (막혀 있으면 null)
export function nextStep(w, ax, ay, bx, by) {
  const N = w.n, s = (ay | 0) * N + (ax | 0), e = (by | 0) * N + (bx | 0);
  if (s === e) return { x: bx, y: by };
  const prev = new Int32Array(N * N).fill(-1), q = [e]; prev[e] = e;
  for (let h = 0; h < q.length; h++) {
    const c = q[h]; if (c === s) break;
    const cx = c % N, cy = (c / N) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, ny = cy + dy, ni = ny * N + nx;
      if (nx < 0 || ny < 0 || nx >= N || ny >= N || prev[ni] >= 0 || (w.solid[ni] && ni !== s)) continue;
      prev[ni] = c; q.push(ni);
    }
  }
  if (prev[s] < 0) return null;
  const n = prev[s]; return { x: (n % N) + 0.5, y: ((n / N) | 0) + 0.5 };
}
