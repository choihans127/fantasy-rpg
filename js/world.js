// 쿼터뷰 맵: 타일 생성, 통행 판정, 길찾기, 미리 그리기
import { REGIONS } from './data.js';
import { tree, rock } from './sprites.js';
import { paintGround } from './ground.js';
import { onLost } from './lost.js';

export const N = 36, TW = 32, TH = 16;
export const iso = (x, y) => [(x - y) * TW / 2, (x + y) * TH / 2];
const GRASS = 0, GRASS2 = 1, DIRT = 2, STONE = 3, WATER = 4, VOID = 9;   // VOID: 바닥이 없는 허공(region.disc)

function rng(s) { const f = () => (s = (s * 16807) % 2147483647) / 2147483647; f.now = () => s; return f; }

/* ----- 다음 지역의 바닥을 미리 칠하기 -----
   바닥을 칠하는 데 수십 ms가 걸려서 지역이 바뀌는 순간 화면이 멈칫한다. 그래서 다음 지역의 바닥은 워커가 미리 칠해 두고, 지금 지역의 것도 남겨 던전에서 돌아올 때 쓴다.
   워커는 점의 값만 보낸다. ImageBitmap으로 보내면 휴대폰이 그래픽 메모리를 비웠을 때 못 쓰는 그림이 되고, 그것을 그리는 프레임은 통째로 사라진다.
   같은 지역과 seed는 늘 같은 그림이다. 한 장이 11MB라 두 장까지만 둔다. 아직 없거나 워커가 안 되면 그 자리에서 칠한다 */
const made = new Map(), nameOf = (region, seed) => region.name + seed;
const put = (k, img) => { made.delete(k); made.set(k, img); for (const o of made.keys()) { if (made.size <= 2) break; made.delete(o); } };
let painter = null, busy = '';
onLost(() => made.clear());
// 화면의 바닥을 잃었을 때 같은 그림을 다시 칠한다(js/lost.js)
export function repaint(w) { if (!w?.img) return; w.tree = tree(w.region.leaf); w.rock = rock(w.region.stone); w.img = paintGround(w, N, TW, TH, rng(w.dice)); if (w.name) put(w.name, w.img); }
export function paintAhead(region, seed) {
  const k = nameOf(region, seed); if (made.has(k) || busy || typeof OffscreenCanvas === 'undefined' || typeof Worker === 'undefined') return;
  try {
    if (!painter) {
      const url = new URL('./ground.js', import.meta.url).href;   // 게임이 불러온 것과 같은 파일
      const src = `import { paintGround } from ${JSON.stringify(url)}; onmessage = ({ data: [w, N, TW, TH, s] }) => { const c = paintGround(w, N, TW, TH, () => (s = (s * 16807) % 2147483647) / 2147483647), b = c.getContext('2d').getImageData(0, 0, c.width, c.height); postMessage(b, [b.data.buffer]); };`;
      painter = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })), { type: 'module' });
      painter.onmessage = ({ data: d }) => { if (busy) { const c = document.createElement('canvas'); c.width = d.width; c.height = d.height; c.getContext('2d').putImageData(d, 0, 0); put(busy, c); } busy = ''; }; painter.onerror = () => { painter = { postMessage() {} }; busy = ''; };
    }
    const w = makeWorld(region, seed, true); painter.postMessage([{ region, tiles: w.tiles, objs: w.objs }, N, TW, TH, w.dice]); busy = k;
  } catch { busy = ''; }
}

export function makeWorld(region, seed, blind, keep) {   // blind: 화면에 보이지 않는 곳이라 바닥을 칠하지 않는다. keep: 사냥터라 다시 올 곳이니 칠한 바닥을 남긴다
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
  if (region.disc) for (let k = 0; k < 8; k++) { const a = (k + 0.5) * Math.PI / 4, x = (mid + Math.cos(a) * (region.disc - 1.6)) | 0, y = (mid + Math.sin(a) * (region.disc - 1.6)) | 0; objs.push({ x: x + 0.5, y: y + 0.5, k: 'tree', v: 0 }); solid[y * N + x] = 1; }   // 둥글게 세운 기둥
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
  const w = { region, art: 'map:' + (region.art ?? REGIONS.indexOf(region)), tiles, solid, reach, free: q, objs, start: { x: mid + 0.5, y: mid + 0.5 } };
  w.dice = r.now(); if (blind) return w;
  w.tree = tree(region.leaf); w.rock = rock(region.stone);
  const k = nameOf(region, seed); w.img = (keep && made.get(k)) || paintGround(w, N, TW, TH, r); if (keep) put(w.name = k, w.img);
  return w;
}

export const blocked = (w, x, y) => x < 0.2 || y < 0.2 || x > N - 0.2 || y > N - 0.2 || w.solid[(y | 0) * N + (x | 0)] === 1;
export function clearLine(w, ax, ay, bx, by) {
  const d = Math.hypot(bx - ax, by - ay), n = Math.ceil(d / 0.3);
  for (let i = 1; i < n; i++) if (blocked(w, ax + (bx - ax) * i / n, ay + (by - ay) * i / n)) return false;
  return true;
}
// 너비 우선 탐색으로 다음에 갈 칸의 중심을 돌려준다 (막혀 있으면 null)
export function nextStep(w, ax, ay, bx, by) {
  const s = (ay | 0) * N + (ax | 0), e = (by | 0) * N + (bx | 0);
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
