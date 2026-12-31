// 쿼터뷰 맵: 타일 생성, 통행 판정, 길찾기, 미리 그리기
import { tree, rock } from './sprites.js';

export const N = 36, TW = 32, TH = 16;
export const iso = (x, y) => [(x - y) * TW / 2, (x + y) * TH / 2];
const GRASS = 0, GRASS2 = 1, DIRT = 2, STONE = 3, WATER = 4;

function rng(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }

export function makeWorld(region, seed) {
  const r = rng(seed * 7919 + 13), G = 7, coarse = [];
  for (let i = 0; i <= G * G + G; i++) coarse.push(r());
  const noise = (x, y) => {
    const fx = x / N * (G - 1), fy = y / N * (G - 1), ix = fx | 0, iy = fy | 0, tx = fx - ix, ty = fy - iy;
    const a = coarse[iy * G + ix], b = coarse[iy * G + ix + 1], c = coarse[(iy + 1) * G + ix], d = coarse[(iy + 1) * G + ix + 1];
    return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty;
  };
  const tiles = new Uint8Array(N * N), solid = new Uint8Array(N * N), objs = [], mid = N / 2;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const n = noise(x, y), near = Math.hypot(x - mid, y - mid) < 4, i = y * N + x;
    let t = (x + y) % 2 ? GRASS : GRASS2;
    if (n > 0.72) t = DIRT; else if (n < region.water_ && !near) t = WATER;
    if (t !== WATER && r() < 0.03) t = STONE;
    tiles[i] = t; if (t === WATER) solid[i] = 1;
    if (t !== WATER && !near) {
      const q = r();
      if (q < region.trees) { objs.push({ x: x + 0.5, y: y + 0.5, k: 'tree' }); solid[i] = 1; }
      else if (q < region.trees + region.rocks) { objs.push({ x: x + 0.5, y: y + 0.5, k: 'rock' }); solid[i] = 1; }
    }
  }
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
  const w = { region, tiles, solid, reach, free: q, objs, start: { x: mid + 0.5, y: mid + 0.5 } };
  w.tree = tree(region.leaf); w.rock = rock(region.stone);
  w.img = paint(w, r);
  return w;
}

function paint(w, r) {
  const R = w.region, c = document.createElement('canvas'); c.width = N * TW; c.height = N * TH + 8;
  const g = c.getContext('2d'), col = [R.g1, R.g2, R.dirt, R.stone, R.water];
  const dia = (cx, ty, color, dy = 0) => { g.fillStyle = color; for (let i = 0; i < TH; i++) { const hw = i < TH / 2 ? (i + 1) * 2 : (TH - i) * 2; g.fillRect(cx - hw, ty + i + dy, hw * 2, 1); } };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const cx = (x - y) * TW / 2 + N * TW / 2, ty = (x + y) * TH / 2, t = w.tiles[y * N + x];
    if (x === N - 1 || y === N - 1) dia(cx, ty, R.edge, 7);
    dia(cx, ty, col[t]);
    for (let k = 0; k < 5; k++) {
      const i = 2 + (r() * (TH - 4) | 0), hw = (i < TH / 2 ? (i + 1) * 2 : (TH - i) * 2) - 3, px = cx + ((r() * 2 - 1) * hw | 0);
      g.fillStyle = t === WATER ? '#ffffff55' : t === STONE ? '#ffffff33' : t === DIRT ? '#00000022' : R.sp;
      g.fillRect(px, ty + i, t === WATER ? 3 : 2, 1);
    }
    if (t < 2 && r() < 0.06) { g.fillStyle = r() < 0.5 ? '#f4e36a' : '#f6f6f6'; g.fillRect(cx + (r() * 10 - 5 | 0), ty + 6 + (r() * 4 | 0), 1, 1); }
  }
  return c;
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
