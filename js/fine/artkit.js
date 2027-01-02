// 그림을 줄여 만든 자료(js/fine/art/)를 받고 찍는 도구. drawn.js와 quads.js가 함께 쓴다
export const ART = {};
const wait = {};
const FILE = { castle: () => import('./art/castle.js'), march: () => import('./art/march.js'), organ: () => import('./art/organ.js'), world: () => import('./art/world.js'), seasons: () => import('./art/seasons.js'), fire: () => import('./art/fire.js'), water: () => import('./art/water.js'), wind: () => import('./art/wind.js'), earth: () => import('./art/earth.js'),
  ...Object.fromEntries(['meteor', 'roots', 'eye', 'stag', 'tortoise', 'crown', 'royals', 'chorus', 'fireflies', 'seed', 'hand', 'mushroom', 'shower', 'shade', 'lightdeer', 'parade', 'spooks', 'fireball', 'iceball', 'manabolt', 'zap', 'breath', 'icicle', 'dome', 'starfall', 'lightgrave', 'supernova', 'volcano', 'darkstar', 'timestop', 'comets', 'lavapillar', 'iceage', 'snow', 'blizzard', 'cage', 'spears', 'godspear', 'trinity', 'lavaburst', 'bluefrost', 'firstfire', 'frostbind', 'flamebreath', 'boltchain', 'skybolt'].map(n => [n, () => import(`./art/${n}.js`)])) };   // 네 장면의 그림(fromquad.py)
export const load = (name) => wait[name] ||= FILE[name]().then(async ({ default: a }) => {
  const d = new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(a.data), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()), out = { ...a.more }; let o = 0;
  for (const k in a.sheets) { const [x, y, w, h] = a.sheets[k]; out[k] = { x, y, w, h, d: d.subarray(o, o += w * h) }; } return ART[name] = out;
}).catch(() => { wait[name] = null; });
export const drawing = (B, K) => {
  const { sin, cos, hypot, floor, round, abs, min, max, TAU, rnd } = K, H2 = B.H, hash = (x, y) => rnd(x * 7.3 + y * 131.7);
  // 바뀌지 않는 장은 한 벌만 두고 함께 쓴다(reel.js가 한 번만 담는다)
  const memo = {}, still = (key, make) => memo[key] ||= (() => { const m = {}; make({ x: 0, y: 0, m, tick: 0 }); const r = m.a, d = r.d.slice(0, r.w * r.h); d.still = 1; return { ...r, d }; })(), put = (e, r, c) => { if (r.w > 0) B.g.stamp(H2(e.x) + r.x, H2(e.y) + r.y, r.w, r.h, r.d, c); };
  // 그림 s를 (PX, PY)에 세우되 밑동을 축으로 늘리고 흔든다. 도착하는 점에서 거꾸로 찾으니 구멍이 나지 않는다. f는 점마다 색을 고르거나 지운다
  const stand = (S, [W, H, PX, PY], s, sx, sy, sway, z, f) => S.raw((D, Z) => { const top = max(0, floor(PY + s.y * sy)), bot = min(H - 1, Math.ceil(PY + (s.y + s.h) * sy)), side = Math.ceil(max(-s.x, s.x + s.w) * sx) + 4; for (let Y = top; Y <= bot; Y++) { const v = round((Y - PY) / sy) - s.y; if (v < 0 || v >= s.h) continue; const h = -(v + s.y); for (let X = max(0, PX - side); X <= min(W - 1, PX + side); X++) { const u = round((X - PX - (sway ? sway(h, X - PX) : 0)) / sx) - s.x; if (u < 0 || u >= s.w) continue; let c = s.d[v * s.w + u]; if (!c) continue; const o = Y * W + X; if (z < Z[o]) continue; if (f && !(c = f(c, X - PX, Y - PY))) continue; D[o] = c; Z[o] = z; } } });
  // 잎 한 장. 도는 각도 a에 따라 넓거나 좁게 보인다
  const blade = (D, [W, H, PX, PY], x, y, a, n, c1, c2) => { const C = cos(a), N = sin(a) * 0.8, w = 0.6 + n * 0.32; for (let i = -n; i <= n; i++) { const q = w * (1 - (i / n) ** 2) + 0.3; for (let j = -q; j <= q; j++) { const X = round(PX + x + i * C - j * N), Y = round(PY + y + i * N + j * C); if (X >= 0 && X < W && Y >= 0 && Y < H) D[Y * W + X] = j < 0 ? c1 : c2; } } };
  // 잎이 날린다. from(i) 떠나는 자리, go(i, T) 그때부터의 움직임
  const flit = (S, box, t, n, born, life, at, cols, size = 2.4) => S.raw((D) => { for (let i = 0; i < n; i++) { const T = t - born(i), L = life * (0.7 + 0.6 * rnd(i * 3 + 1)); if (T <= 0 || T >= L) continue; const [x, y] = at(i, T, T / L), c = cols[i % cols.length], s = size * (0.75 + 0.5 * rnd(i * 7)) * min(1, (1 - T / L) * 3); if (s > 0.5) blade(D, box, x, y, T * (5 + 6 * rnd(i * 5)) + i, s, c[0], c[1]); } });
  // 나무 뒤로 뻗는 빛살
  const fan = (S, [W, H], cx, cy, R, o, turn, c1, c2, squash = 1.1) => S.raw((D) => { for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const u = X - cx, v = (Y - cy) * squash, r = hypot(u, v); if (r > R * (0.5 + 0.5 * o)) continue; const a = Math.atan2(v, u) / TAU * 17 + 20 + turn, i = floor(a), w = (0.16 + 0.3 * rnd(i * 3)) * o, d = abs(a - i - 0.5), k = r / (R * (0.6 + 0.4 * rnd(i * 7))); if (k < 1 && d < w * (1 - k * k)) D[Y * W + X] = d < w * 0.4 * (1 - k) ? c1 : c2; } });
  return { hash, still, put, stand, blade, flit, fan };
};
