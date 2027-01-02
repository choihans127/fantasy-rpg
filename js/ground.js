// 바닥 그림: 타일 정보를 받아 지역마다의 땅, 길, 돌판, 물, 가장자리 절벽을 도트로 칠한다. 지역마다 무엇을 까는지는 js/floors.js에 있다.
// 게임 좌표 1칸을 도트 2개로 그린다. 캐릭터와 몬스터보다 굵은 도트라 뒤로 물러나 보인다.
// 워커에서도 도니(js/world.js의 paintAhead) document에 기대지 않는다. 같은 지역과 seed는 늘 같은 그림이어야 하니 난수는 r만 쓴다.
import { ramp } from './ramp.js';
import { FLOORS, DOTS } from './floors.js';
export const Q = 2, CLIFF = 34;
const DIRT = 2, STONE = 3, WATER = 4, OUT = 9, S = 512, M = S - 1, PI = Math.PI, TAU = PI * 2;
const pack = ([r, g, b]) => (255 << 24 | b << 16 | g << 8 | r) >>> 0;
const tones = (hex) => ramp(hex).map(pack);
// t는 0~1. 색마다 따로 섞지 않고 두 번에 나눠 한꺼번에 섞는다
const lerp = (a, b, t) => { const k = t * 256 | 0, l = 256 - k; return (255 << 24 | ((a & 0xff00ff) * l + (b & 0xff00ff) * k >>> 8) & 0xff00ff | ((a & 0xff00) * l + (b & 0xff00) * k >>> 8) & 0xff00) >>> 0; };
// 여섯 단계 사이를 메운 잔잔한 일곱 단계. 가운데(3)가 제 색이다
const soft = (T, k = 1) => [lerp(T[3], T[1], 0.62 * k), lerp(T[3], T[2], 0.75 * k), lerp(T[3], T[2], 0.36 * k), T[3], lerp(T[3], T[4], 0.36 * k), lerp(T[3], T[4], 0.75 * k), lerp(T[4], T[5], 0.35 * k)];
const hash = (a, b) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const WHITE = pack([255, 255, 255]), INK = pack([22, 15, 30]);

// 이어 붙여도 티 나지 않는 부드러운 얼룩
function blotch(r, cell) {
  const n = S / cell, g = Float32Array.from({ length: n * n }, r), o = new Float32Array(S * S), w = new Float32Array(cell); for (let i = 0; i < cell; i++) { const t = i / cell; w[i] = t * t * (3 - 2 * t); }
  for (let y = 0; y < S; y++) { const j = y / cell | 0, l = (j + 1) % n, b = w[y % cell]; for (let i = 0; i < n; i++) { const k = (i + 1) % n, p = g[j * n + i] * (1 - b) + g[l * n + i] * b, q = g[j * n + k] * (1 - b) + g[l * n + k] * b; for (let x = 0; x < cell; x++) o[y * S + i * cell + x] = p + (q - p) * w[x]; } }
  return o;
}
// 깨진 판 무늬. e: 이웃 조각과의 경계까지 거리, id: 조각마다의 값 0~255, lit: 빛을 받는 쪽이면 +, 그늘이면 - (-127~127)
const broken = {};   // 한 번 만들어 모든 지역이 함께 쓴다
function shards(cell) {
  let sd = cell * 7919; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const n = S / cell | 0, c = S / n, N = n * n, cx = new Float32Array(N), cy = new Float32Array(N), v = new Uint8Array(N), e = new Uint8Array(S * S), id = new Uint8Array(S * S), lit = new Int8Array(S * S);
  for (let i = 0; i < N; i++) { cx[i] = (i % n + 0.12 + r() * 0.76) * c; cy[i] = ((i / n | 0) + 0.12 + r() * 0.76) * c; v[i] = r() * 256; }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const X = x / c | 0, Y = y / c | 0; let a = 1e9, b = 1e9, at = 0, ax = 0, ay = 0, bx = 0, by = 0;
    for (let j = Y - 1; j <= Y + 1; j++) for (let i = X - 1; i <= X + 1; i++) { const k = (j + n) % n * n + (i + n) % n, dx = cx[k] + (i < 0 ? -S : i >= n ? S : 0) - x, dy = cy[k] + (j < 0 ? -S : j >= n ? S : 0) - y, d = dx * dx + dy * dy; if (d < a) { b = a; bx = ax; by = ay; a = d; at = k; ax = dx; ay = dy; } else if (d < b) { b = d; bx = dx; by = dy; } }
    const o = y * S + x, L = Math.hypot(bx - ax, by - ay) || 1, q = (b - a) / (2 * L); e[o] = Math.min(255, q * 8); id[o] = v[at]; lit[o] = Math.max(-127, Math.min(127, -(-0.6 * (bx - ax) - 0.8 * (by - ay)) / L * -127));
  }
  return { e, id, lit };
}

// 칠한 점들을 캔버스에 담아 돌려준다
export function paintGround(w, N, TW, TH, r) { const { W, H, img } = groundPixels(w, N, TW, TH, r), c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(img, 0, 0); return c; }
export function groundPixels(w, N, TW, TH, r) {
  const R = w.region, F = FLOORS[R.floor] || FLOORS.meadow, W = N * TW * Q, GH = N * TH * Q, H = GH + CLIFF;
  const img = new ImageData(W, H), px = new Uint32Array(img.data.buffer), type = new Uint8Array(W * H).fill(OUT);
  const big = blotch(r, 64), mid = blotch(r, 16), fine = blotch(r, 4), at = (n, x, y) => n[(y & M) * S + (x & M)];
  const hw = TW * Q / 2, hh = TH * Q / 2, X0 = W / 2, T = w.tiles, arena = R.disc || R.path && !R.path.wild, half = N / 2;
  const LAWN = 6, lands = R.path?.lands, rooms = R.path ? R.path.rooms.filter(o => o.r).map(o => ({ x: o.x, y: o.y, r: o.r + 0.3, rim: o.rim, mark: o.mark })) : R.disc ? [{ x: half, y: half, r: R.disc + 0.3, rim: 1 }] : [];
  const tile = (x, y) => T[Math.max(0, Math.min(N - 1, y | 0)) * N + Math.max(0, Math.min(N - 1, x | 0))];

  // 1) 칸마다 땅 종류: 경계를 얼룩으로 흔들어 자연스럽게 만든다. 돌판 자리는 모서리가 닳은 조각으로 남긴다
  for (let y = 0; y < GH; y++) {
    const b = (y + 0.5) / hh, span = Math.min(y, GH - y) * TW / TH;
    for (let x = Math.max(0, Math.ceil(X0 - span)), e = Math.min(W, X0 + span); x < e; x++) {
      const a = (x + 0.5 - X0) / hw, u = (a + b) / 2, v = (b - a) / 2, i = y * W + x;
      if (arena) { let t = tile(u, v); if (rooms.length === 1) t = Math.hypot(u - half, v - half) < rooms[0].r ? STONE : OUT; else { for (const o of rooms) { const d = Math.hypot(u - o.x, v - o.y); if (d < o.r) { t = STONE; break; } } if (t === DIRT || t < 2) t = t === DIRT ? STONE : 0; else if (lands && t !== STONE || lands && !rooms.some(o => Math.hypot(u - o.x, v - o.y) < o.r)) { t = tile(u + (at(big, x * 2, y * 4) - 0.5) * 1.3 + (at(fine, x, y * 2) - 0.5) * 0.2, v + (at(mid, x + 97, y * 2 + 51) - 0.5) * 1.1); if (t === DIRT) t = STONE; else if (t < 2) t = LAWN; } } type[i] = t; continue; }
      const wob = at(big, x * 2, y * 4) - 0.5, f = at(fine, x, y * 2) - 0.5; let t = tile(u, v);
      if (t === STONE) { const p = Math.abs(u - (u | 0) - 0.5), q = Math.abs(v - (v | 0) - 0.5); if (F.base !== 'grass' || Math.max(p, q) > 0.5 - Math.max(0, f) * 0.3) t = 0; }
      else { t = tile(u + wob * 0.9 + f * 0.1, v + (at(mid, x + 97, y * 2 + 51) - 0.5) * 0.7 + f * 0.1); if (t === STONE) t = 0; }
      type[i] = t < 2 ? 0 : t;
    }
  }
  // 물가까지의 거리(점). 물은 깊이, 땅은 물에서 얼마나 떨어졌는지
  let dep = null;
  if (!arena && T.includes(WATER)) {
    dep = new Uint8Array(W * GH).fill(60); const wet = (i) => type[i] === WATER;
    for (let y = 1; y < GH; y++) for (let x = 1, i = y * W + 1; x < W - 1; x++, i++) { if (type[i] === OUT) continue; const k = wet(i); let d = dep[i]; d = Math.min(d, wet(i - 1) !== k ? 1 : dep[i - 1] + 1, wet(i - W) !== k ? 1 : dep[i - W] + 2, wet(i + 1) !== k ? 1 : 60); dep[i] = d; }
    for (let y = GH - 2; y >= 0; y--) for (let x = W - 2, i = y * W + x; x > 0; x--, i--) { if (type[i] === OUT) continue; const k = wet(i), d = dep[i]; if (d > 1) dep[i] = Math.min(d, wet(i + 1) !== k ? 1 : dep[i + 1] + 1, wet(i + W) !== k ? 1 : dep[i + W] + 2); }
  }

  // 2) 색과 재료. 재료는 (x, y, u, v, i) → 색
  const tg = tones(R.g1), ts = tones(R.sp), td = tones(R.dirt), tk = tones(R.stone), ta = tones(R.water), te = tones(R.edge), G = soft(tg), D = soft(td), K = soft(tk);
  const hot = F.water === 'lava', fl = R.flowers.map(h => tones(h)), deep = lerp(ts[3], ts[2], 0.25), glowT = tones(F.water === 'void' ? R.water : R.flowers[0]);
  const vor = (n) => broken[n] ||= shards(n);
  const noise = (x, y) => at(big, x, y * 2) * 0.5 + at(mid, x, y * 2) * 0.32 + at(fine, x, y * 2) * 0.18;
  const ripple = (A, x, y, sz) => {   // 바람이 쓸고 간 물결: 눈과 모래
    const n = noise(x, y), k = at(big, x + 211, y * 2 + 90), p = (x * 0.35 + y * 2) / sz + at(big, x, y * 2) * 3.2 + at(mid, x, y * 2) * 0.8, q = p - Math.floor(p); let c = n < 0.36 ? 2 : n > 0.64 ? 4 : 3;
    if (k > 0.52) { if (q < 0.16) c++; else if (q > 0.84) c--; else if (q > 0.72 && k > 0.6) c--; } return A[c < 0 ? 0 : c];
  };
  const rocky = (A, V, x, y, o) => {   // 모난 조각이 맞물린 땅. o.gap: 틈의 너비, o.bare: 이보다 얼룩이 짙으면 흙에 덮인다
    const j = (y * 2 & M) * S + (x & M), e = V.e[j], n = noise(x, y); if (n > (o.bare ?? 2)) return A[n > (o.bare ?? 2) + 0.07 ? 4 : 3];
    if (e < o.gap) return A[0]; const l = V.lit[j], s = V.id[j] / 256; if (e < o.gap + 9) return l > 30 ? A[5] : l < -30 ? A[1] : A[3];
    return A[Math.max(1, Math.min(5, 3 + (s > 0.72 ? 1 : s < 0.3 ? -1 : 0) + (o.flat ? 0 : (l > 90 && e < 40 ? 1 : 0)) - (n < 0.36 ? 1 : 0)))];
  };
  // 크기가 섞인 판석. z: 한 칸에 몇 번 들어가는지. 줄눈, 빛을 받는 위 모서리, 그늘진 아래 모서리, 깨진 귀퉁이까지 칠한다
  const slab = (A, u, v, x, y, z = 1, o = {}) => {
    const U = u * z + 100, V = v * z + 100, iu = U | 0, iv = V | 0, h = hash(iu, iv), m = h < 0.34 ? 0 : h < 0.56 ? 1 : h < 0.78 ? 2 : 3, sx = m & 1 ? 0.5 : 1, sy = m & 2 ? 0.5 : 1; let fu = U - iu, fv = V - iv; const a = fu >= sx ? 1 : 0, b = fv >= sy ? 1 : 0; fu -= a * sx; fv -= b * sy;
    const id = hash(iu * 2 + a, iv * 2 + b + 7000), k = 0.036 * z, f = at(fine, x, y * 2), n = noise(x, y), e0 = Math.min(fu, fv), e1 = Math.min(sx - fu, sy - fv);
    if (e0 < k || e1 < k * 0.4) return o.seam && n > 0.5 ? o.seam[f > 0.5 ? 3 : 2] : A[0];
    const chip = (sx - fu) + (sy - fv); if (id > 0.7 && chip < 0.3 + f * 0.24) return chip > 0.2 + f * 0.24 ? A[1] : o.seam ? o.seam[2] : A[0];
    if (id < 0.16 && Math.abs(fu - fv * (0.5 + id * 4) - 0.12 + (at(mid, x, y * 2) - 0.5) * 0.3) < 0.02 * z) return A[1];   // 금
    let c = 3 + (id > 0.8 ? 1 : id < 0.28 ? -1 : 0); if (e0 < k * 2) c += 2; else if (e1 < k * 1.9) c -= 1; else if (f > 0.7 && n > 0.52) c += 1; else if (f < 0.27 && n < 0.5) c -= 1; return A[Math.max(1, Math.min(6, c))];
  };
  const GR = [deep, lerp(deep, G[2], 0.55), G[2], lerp(G[3], tones(R.g2)[3], 0.5), tones(R.g2)[3], G[4]], grass = (x, y) => { const n = noise(x, y); return GR[n < 0.34 ? 0 : n < 0.42 ? 1 : n < 0.5 ? 2 : n < 0.58 ? 3 : n < 0.68 ? 4 : 5]; };
  const WOOD = soft(tones(F.base === 'wood' ? R.dirt : '#8a6240')), MET = soft(tones(R.g1)), RUST = soft(td), ICE = soft(tg, 0.8);
  const MAT = {
    grass, grassy: (x, y) => { const n = noise(x + 77, y); return n > 0.6 ? D[3] : n > 0.55 ? D[2] : n < 0.4 ? deep : lerp(deep, G[3], 0.4); },
    sand: (x, y) => ripple(G, x, y, 15), snow: (x, y) => ripple(F.base === 'snow' ? G : soft(tones('#dfeaf4'), 0.7), x, y, 21), wet: (x, y) => { const n = noise(x, y), f = at(fine, x, y * 2); return D[n < 0.38 ? 1 : n < 0.5 ? 2 : n < 0.64 ? 3 : 4 - (f > 0.7 ? 1 : 0)]; },
    soil: (x, y) => { const n = noise(x, y), rut = Math.abs(at(big, x * 2, y * 2 + 130) - 0.5); return D[Math.max(1, (n < 0.37 ? 2 : n < 0.53 ? 3 : n < 0.67 ? 4 : 5) - (rut < 0.022 ? 1 : 0))]; },
    mud: (x, y) => { const n = noise(x, y); return n < 0.4 ? lerp(D[1], ta[3], 0.35) : n < 0.42 ? D[1] : n < 0.55 ? D[2] : n < 0.66 ? D[3] : D[4]; },
    gravel: (x, y) => { const V = vor(12), j = (y * 2 & M) * S + (x & M), n = noise(x, y); if (n < 0.5) return D[n < 0.36 ? 2 : 3]; return V.e[j] < 7 ? D[1] : V.lit[j] > 50 && V.e[j] < 22 ? D[5] : D[2 + (V.id[j] >> 6)]; },
    cobble: (x, y) => { const V = vor(12), j = (y * 2 & M) * S + (x & M), e = V.e[j], l = V.lit[j], n = noise(x, y); if (e < 7) return n > 0.6 ? lerp(D[0], GR[1], 0.6) : D[0]; return D[Math.max(1, Math.min(6, 2 + (V.id[j] >> 7) + (e < 20 ? l > 40 ? 2 : l < -40 ? -1 : 0 : 1)))]; },
    crack: (x, y) => rocky(F.base === 'crack' ? G : D, vor(32), x, y, { gap: 7, bare: 0.57 }), rock: (x, y) => rocky(G, vor(32), x, y, { gap: 4, bare: 0.66 }),
    ice: (x, y) => { const A = F.base === 'ice' ? ICE : soft(td, 0.8), V = vor(32), j = (y * 2 & M) * S + (x & M), e = V.e[j], n = noise(x, y), p = (x + y * 1.2 + at(big, x, y * 2) * 60) % 58; if (e < 6 && n > 0.4) return A[6]; if (e < 12 && n > 0.4) return A[1]; return A[(n < 0.4 ? 2 : n < 0.55 ? 3 : 4) + (p < 7 || p > 11 && p < 13 ? 1 : 0)]; },
    pave: (x, y, u, v) => slab(F.base === 'pave' ? G : D, u, v, x, y, 1, { seam: F.bush ? GR : null }),
    metal: (x, y, u, v) => {
      const A = F.base === 'metal' ? MET : D, U = u / 1.5 + 50, V = v / 1.5 + 50, iu = U | 0, iv = V | 0, fu = (U - iu) * 1.5, fv = (V - iv) * 1.5, id = hash(iu, iv), e0 = Math.min(fu, fv), e1 = Math.min(1.5 - fu, 1.5 - fv), n = noise(x, y); if (e0 < 0.035) return A[0]; if (e0 < 0.075) return A[5]; if (e1 < 0.045) return A[1];
      const a = Math.min(fu, 1.5 - fu) - 0.18, b = Math.min(fv, 1.5 - fv) - 0.18, d = a * a + b * b; if (d < 0.0035) return a + b < 0 ? A[6] : A[1]; if (d < 0.008) return A[1];   // 못
      if (n > 0.66) return RUST[n > 0.7 ? 2 : 1]; if (id > 0.62 && e0 > 0.3 && e1 > 0.3) { const s = (fu * 10 | 0) + (fv * 10 | 0) & 1, k = fu * 10 % 1 + fv * 10 % 1; return s ? k < 0.9 ? A[5] : A[3] : A[2]; } return A[id < 0.3 ? 2 : n < 0.4 ? 2 : 3];
    },
    wood: (x, y, u, v) => {
      const A = WOOD, V = v * 2.6 + 50, iv = V | 0, fv = V - iv, U = u / 2.6 + 50 + hash(iv, 3), iu = U | 0, fu = (U - iu) * 2.6, id = hash(iu, iv); if (fv < 0.09 || fu < 0.04) return A[0]; if (fv < 0.19) return A[5]; if (fv > 0.9) return A[1];
      if ((Math.abs(fu - 0.14) < 0.035 || Math.abs(fu - 2.46) < 0.035) && Math.abs(fv - 0.5) < 0.13) return A[0];
      const grain = (fv * 5 + at(big, u * 40 | 0, iv * 37) * 5 + at(mid, u * 24 | 0, iv * 60 + (fv * 8 | 0)) * 0.8) % 1, k = 3 + (id > 0.7 ? 1 : id < 0.35 ? -1 : 0); return A[grain < 0.17 ? k - 1 : grain > 0.86 ? k + 1 : k];
    },
  };
  // 투기장: 가운데에서 둥글게 깐 판석, 테두리의 띠, 한가운데의 문양
  const EM = { star: (q, a) => { const k = ((a / TAU * 8 % 1) + 1) % 1, n = ((Math.round(a / TAU * 8) % 2) + 2) % 2, t = Math.min(k, 1 - k) * PI / 4, A = n ? 0.68 : 0.95, B = 0.4, W8 = PI / 8; return q < A * B * Math.sin(W8) / (A * Math.sin(t) + B * Math.sin(W8 - t)) && !(q > 0.17 && q < 0.22); }, snow: (q, a) => { const b = Math.abs((a / TAU * 6 % 1 + 1) % 1 - 0.5) / 6 * TAU, x = q * Math.cos(b), y = q * Math.sin(b); return q < 0.96 && (y < 0.055 || Math.abs(x - 0.52 - y) < 0.045 && y < 0.24 || Math.abs(x - 0.74 - y) < 0.04 && y < 0.16); }, flame: (q, a) => { const k = ((a + q * 2.6) / TAU * 5 % 1 + 1) % 1; return q < 0.95 && q > 0.16 && k < 0.5 * (1 - q * 0.7) + 0.06; },
    sword: (q, a) => { const x = Math.abs(q * Math.sin(a + PI / 4)), y = q * Math.cos(a + PI / 4); return y > -0.5 && y < 0.95 && x < Math.min(0.11, (0.95 - y) * 0.4) || Math.abs(y + 0.5) < 0.06 && x < 0.34 || y < -0.5 && y > -0.86 && x < 0.05 || Math.hypot(x, y + 0.88) < 0.09; }, tree: (q, a) => { const k = Math.abs(Math.sin(a * 2.5 + Math.sin(q * 7 + a) * 0.45)); return q < 0.95 && k < 0.34 * (1.06 - q) + 0.05 || q < 0.2; }, eye: (q, a) => { const x = Math.abs(q * Math.cos(a + PI / 4)), y = Math.abs(q * Math.sin(a + PI / 4)), l = 0.5 * (1 - x * x); return q < 0.2 || q > 0.3 && Math.abs(y - l) < 0.05 && x < 1 || q > 0.84 && q < 0.95 && Math.abs(Math.sin(a * 8)) > 0.5; }, wave: (q, a) => { const k = ((a + q * 5) / TAU * 3 % 1 + 1) % 1; return q < 0.95 && k < 0.36; }, seal: (q, a) => { const k = (b) => { const t = ((b % (PI / 2)) + PI / 2) % (PI / 2) - PI / 4; return q * Math.cos(t); }; return Math.abs(k(a) - 0.62) < 0.035 || Math.abs(k(a + PI / 4) - 0.62) < 0.035 || Math.abs(q - 0.4) < 0.03 || q < 0.3 && Math.abs(Math.sin(a * 2)) * q < 0.05 || q < 0.1; } };
  const TR = soft(tones(R.trim || R.dirt)), DK = soft(tones(R.g1));
  const ring = (x, y, u, v) => {
    let o = null, d = 0; for (const p of rooms) { d = Math.hypot(u - p.x, v - p.y); if (d < p.r) { o = p; break; } } const f = at(fine, x, y * 2), n = noise(x, y); if (!o) return slab(K, u, v, x, y, 1, { seam: DK });
    const a = Math.atan2(v - o.y, u - o.x), E = Math.min(4.2, o.r * 0.42), out = o.r - d, band = (T, k, w) => k < 0.05 ? T[0] : k < 0.1 ? T[6] : k > w - 0.06 ? T[1] : null;
    if (out < 0.75) { const s = (a + PI) / TAU * Math.round(o.r * 4.4), k = s - Math.floor(s), q = k < 0.06 || out > 0.7 ? K[0] : out < 0.1 ? K[1] : k < 0.14 || out > 0.6 ? K[6] : K[3 + (hash(s | 0, 5) > 0.6 ? 1 : 0) - (f < 0.3 ? 1 : 0)]; return q; }
    if (out < 1.05) { const t = band(TR, 1.05 - out, 0.3); return t || TR[(Math.floor((a + PI) / TAU * o.r * 12) & 1) ? 3 : 2]; }
    if (o.rim && d < E + 0.34) { const emb = EM[o.mark || R.mark] || EM.star;
      if (d > E) { const t = band(TR, d - E, 0.34); return t || TR[3]; } const q = d / E; if (q > 0.97) return DK[0];
      const on = emb(q, a), edge = on !== emb((d + 0.045) / E, a) || on !== emb(q, a + 0.045 / Math.max(0.3, d)); if (edge) return on ? DK[0] : TR[5]; if (on) return TR[f > 0.66 ? 4 : n < 0.42 ? 2 : 3]; const s = slab(DK, u, v, x, y, 2); return lerp(s, K[2], 0.34);
    }
    const s0 = (d - (o.rim ? E + 0.34 : 0)) / 0.92, j = Math.floor(s0), k = s0 - j, seg = Math.max(5, Math.round((j + 0.5 + E) * 4.4)), s = (a + PI) / TAU * seg + (j & 1) * 0.5, l = s - Math.floor(s), id = hash(s | 0, j + 31), m = 0.036, wd = (d * TAU) / seg * 0.92;
    if (k < m * 1.1 || l * wd < m) return n > 0.62 ? DK[1] : K[0]; if (id > 0.82 && (1 - k) + (1 - l) < 0.34 + f * 0.3) return K[1]; if (id < 0.13 && Math.abs(k - l * 0.8 - 0.1 + (at(mid, x, y * 2) - 0.5) * 0.5) < 0.03) return K[1];
    const up = -(Math.cos(a) + Math.sin(a)); let c0 = 3 + (id > 0.76 ? 1 : id < 0.3 ? -1 : 0); if (k > 1 - m * 2.4) c0 += up > 0 ? 1 : -1; else if (k < m * 3) c0 += up > 0 ? -1 : 1; else if (f > 0.72 && n > 0.5) c0++; else if (f < 0.26) c0--; return K[Math.max(1, Math.min(6, c0))];
  };
  // 물: 얕은 곳에서 깊은 곳으로 짙어지고, 얕은 곳에는 빛 그물이 어린다
  const wa = [lerp(ta[3], ta[1], 0.5), lerp(ta[3], ta[2], 0.55), lerp(ta[3], ta[2], 0.18), lerp(ta[3], ta[4], 0.3), lerp(ta[4], te[4], 0.3)], foam = lerp(ta[5], WHITE, 0.5), crust = soft(tones(F.water === 'void' ? '#3a1a3e' : '#4a2420')), LV = F.water === 'void' ? [lerp(ta[2], ta[1], 0.4), ta[3], ta[4], ta[5]] : [pack([150, 42, 24]), pack([222, 84, 32]), pack([248, 150, 48]), pack([255, 218, 112])], molten = hot || F.water === 'void';
  const pool = (x, y, i) => {
    const d = dep[i] + (at(mid, x, y * 2) - 0.5) * 9, V = vor(32), dx = at(mid, x + 60, y * 2) * 9 | 0, j = (y * 2 + dx & M) * S + (x + dx & M), e = V.e[j], n = noise(x, y);
    if (molten) { if (e > 26 + n * 26 && d > 7) return crust[V.lit[j] > 40 && e < 60 ? 4 : V.id[j] > 150 ? 3 : 2]; return e > 18 + n * 24 && d > 7 ? LV[0] : LV[e < 7 || d < 3 ? 3 : e < 15 || d < 6 ? 2 : 1]; }
    if (F.water === 'cloud') { const k = n * 1.5 - 0.2 - Math.min(0.2, d * 0.008) + (at(mid, x, y * 2 + 9) - at(mid, x, y * 2 + 1)) * 0.5; return k > 0.7 ? WHITE : k > 0.58 ? foam : k > 0.48 ? ta[5] : k > 0.38 ? ta[4] : ta[3]; }
    let k = d < 4 ? 4 : d < 10 ? 3 : d < 19 ? 2 : d < 32 ? 1 : 0; const A = F.water === 'algae' && at(mid, x + 31, y * 2 + 17) * 0.6 + at(big, x, y * 2) * 0.4 > 0.58; if (A) return at(fine, x, y * 2) > 0.55 ? GR[4] : GR[2];
    if (k < 2) { const p = at(mid, x * 0.6 | 0, y * 4) + at(big, x, y * 2) * 1.4, q = (p * 5 + y * 0.12) % 1; if (q < 0.1 && n > 0.44) return wa[k + 1]; if (q > 0.9 && n > 0.5) return k ? wa[0] : lerp(wa[0], ta[1], 0.35); }
    if (e < (d < 19 ? 9 : 5) && n > (d < 19 ? 0.4 : 0.55)) return k > 2 ? lerp(wa[3], foam, 0.5) : wa[k + 1]; return wa[k];
  };
  const LA = lands && soft(tones(R.lawn)), LB = lands && tones(R.lawn), lawn = (x, y, i) => {   // 하늘에 뜬 땅의 풀밭. 길과 만나는 곳은 어둡게 눌린다
    const n = noise(x, y), f = at(fine, x, y * 2), q = at(mid, x * 2, y * 5); if (type[i + W] === STONE || type[i - W] === STONE || type[i - 1] === STONE || type[i + 1] === STONE) return LB[1]; if (q > 0.74 && f > 0.5) return LA[5]; if (q < 0.24 && f < 0.5) return LA[1]; return LA[n < 0.36 ? 1 : n < 0.46 ? 2 : n < 0.58 ? 3 : n < 0.68 ? 4 : 5];
  };
  const main = MAT[F.base], road = MAT[F.dirt], rough = F.base === 'grass' || F.bush > 0.3, lip = R.edge;

  for (let y = 0; y < GH; y++) {
    const b = (y + 0.5) / hh, span = Math.min(y, GH - y) * TW / TH;
    for (let x = Math.max(0, Math.ceil(X0 - span)), e = Math.min(W, X0 + span); x < e; x++) {
      const i = y * W + x, t = type[i]; if (t === OUT) continue; const a = (x + 0.5 - X0) / hw, u = (a + b) / 2, v = (b - a) / 2;
      if (arena) { px[i] = t === LAWN ? lawn(x, y, i) : t === STONE ? ring(x, y, u, v) : slab(K, u, v, x, y, 2, { seam: DK }); continue; }
      if (t === 0) { px[i] = main(x, y, u, v); if (type[i + W] === DIRT && rough) px[i] = deep; }
      else if (t === DIRT) { let q = road(x, y, u, v); let k = 1; while (k < 5 && type[i - W * k] === DIRT) k++; if (k < 5 && y > 5 && type[i - W * k] === 0) q = lerp(q, td[1], k < 3 ? 0.42 : 0.2); px[i] = q; }
      else if (t === STONE) { px[i] = slab(K, u, v, x, y, 1, { seam: F.bush ? GR : G }); }
      else {
        let k = 1; while (k < 17 && y >= k && (type[i - W * k] === WATER || type[i - W * k] === OUT)) k++;
        if (k < 12 && F.water !== 'cloud') {   // 물가의 벽: 겹겹이 쌓인 흙과 돌
          const V = vor(12), j = (k * 3 + x * 0 + (y - k) * 2 & M) * S + (x & M), q = V.e[j], f = at(fine, x, k * 4); px[i] = k < 2 ? te[1] : k > 9 ? lerp(te[1], te[2], f) : q < 7 ? te[1] : V.lit[j] > 30 && q < 24 ? te[4] : te[2 + (V.id[j] > 120 ? 1 : 0)];
          if (molten && k > 7) px[i] = lerp(px[i], LV[1], (k - 7) * 0.12);
        } else if (k < 14 && !molten && F.water !== 'cloud') px[i] = k < 13 ? foam : wa[4];
        else { px[i] = pool(x, y, i); if (!molten && (type[i + W] < WATER || type[i + 1] < WATER || type[i - 1] < WATER)) px[i] = foam; }
        continue;
      }
      if (dep && dep[i] < 12) { const d = dep[i] + at(fine, x, y * 2) * 3; if (molten) { if (d < 11) px[i] = lerp(px[i], LV[1], d < 4 ? 0.5 : d < 7 ? 0.3 : 0.14); } else if (d < 6) px[i] = lerp(px[i], lerp(ta[1], td[2], 0.5), d < 3.4 ? 0.5 : 0.24); }   // 젖은 물가, 용암의 빛
    }
  }

  // 3) 큰 무늬. 빈 땅을 골라 놓고, 점마다 (du, dv) → 색을 묻는다. 0이면 그대로 둔다
  const put = (i, c) => { if (type[i] < WATER) px[i] = c; }, uv = (u, v) => [(u - v) * hw + X0, (u + v) * hh];
  const area = (u0, v0, R1, fn) => { const [cx, cy] = uv(u0, v0), rx = R1 * hw * 1.42, ry = R1 * hh * 1.42; for (let y = Math.max(2, cy - ry | 0), ye = Math.min(GH - 2, cy + ry); y < ye; y++) for (let x = Math.max(2, cx - rx | 0), xe = Math.min(W - 2, cx + rx); x < xe; x++) { const i = y * W + x; if (type[i] >= STONE) continue; const a = (x + 0.5 - cx) / hw, b = (y + 0.5 - cy) / hh, q = fn((a + b) / 2, (b - a) / 2, x, y, i); if (q) px[i] = q; } };
  const line = (x0, y0, x1, y1, fn) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1; for (let k = 0; k <= n; k++) fn(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), k / n); };
  const items = [], drop = (y, fn) => items.push([y, fn]);   // 위에서부터 차례로 찍을 것들
  const dot = (x, y, c, top = WATER) => { if (x > 0 && y > 0 && x < W && y < GH) { const i = y * W + x; if (type[i] < top) px[i] = c; } };
  const stamp = (rows, x, y, pal, ink) => rows.forEach((s, j) => { for (let i = 0; i < s.length; i++) { const k = s[i]; if (k === '.') continue; dot(x + i - (s.length >> 1), y + j - rows.length + 1, k === 'x' ? ink : pal[k]); } });
  // 잎이 부채처럼 벌어진 풀포기. T: 어두운 뿌리에서 밝은 끝까지 네 가지 색
  const clump = (x, y, h, n, T, top) => { for (let j = -1; j < 1; j++) for (let i = -n + 1; i < n - 1; i++) dot(x + i, y + j, T[0], top); for (let k = 0; k < n; k++) { const q = n > 1 ? k / (n - 1) * 2 - 1 : 0, l = h * (1 - Math.abs(q) * 0.45) * (0.75 + r() * 0.4), lean = q * (2 + h * 0.34) + (r() - 0.5) * 2, s = x + q * n * 0.55; for (let j = 0; j <= l; j++) { const t = j / l; dot(Math.round(s + lean * t * t), Math.round(y - j), T[t < 0.3 ? 1 : t < 0.78 ? 2 : 3], top); } } };
  const pebble = (x, y, a, T, top) => { const b = Math.max(1, a * 0.66), sk = r() * 0.5 - 0.25; for (let j = -Math.ceil(b); j <= b + 1; j++) for (let i = -Math.ceil(a) - 1; i <= a + 1; i++) { const p = (i + j * sk) / a, q = j / b, d = p * p + q * q; if (d > 1) { if (j > 0 && (p * p + (q - 0.8 / b) ** 2 < 1.1)) dot(x + i, y + j, INK === 0 ? 0 : lerp(px[(y + j) * W + x + i] || INK, INK, 0.5), top); continue; } const l = -p * 0.5 - q * 0.8 + (d > 0.72 ? -0.1 : 0); dot(x + i, y + j, T[l > 0.42 ? 5 : l > 0.1 ? 4 : l > -0.32 ? 3 : l > -0.66 ? 2 : 1], top); } };
  const LF = tones(R.leaf[2]), TF = F.base === 'grass' ? [lerp(deep, ts[1], 0.3), lerp(deep, G[2], 0.3), lerp(G[3], G[4], 0.5), lerp(G[5], tg[5], 0.25)] : [lerp(G[1], LF[2], 0.4), LF[2], LF[3], LF[4]], TD = F.base === 'grass' ? [deep, GR[2], GR[4], G[5]] : TF, lit = (T) => [T[1], T[2], T[3], T[4], T[5], lerp(T[5], WHITE, 0.3)];
  // 갈라진 금. glow가 있으면 속이 빛난다
  const fissure = (u, v, len, glow) => { const go = (x, y, a, l, wd) => { let X = x, Y = y; for (let k = 0; k < l; k += 7) { a += (r() - 0.5) * 1.1; const nx = X + Math.cos(a) * 7, ny = Y + Math.sin(a) * 3.5, z = wd * (1 - k / l); line(X, Y, nx, ny, (p, q) => { const t = Math.round(z); if (glow) for (let j = -t - 2; j <= t + 2; j++) { const i = (q + j) * W + p; if (i > 0 && type[i] < WATER) px[i] = lerp(px[i], glow[2], Math.abs(j) > t + 1 ? 0.18 : 0.34); } for (let j = -t; j <= t; j++) dot(p, q + j, glow ? j ? glow[3] : glow[4] : lerp(G[0], INK, 0.3)); if (!glow) dot(p, q + t + 1, G[5]); }); X = nx; Y = ny; if (l > 30 && r() < 0.26) go(X, Y, a + (r() < 0.5 ? 1 : -1), l * 0.45, wd * 0.6); } }; const [x, y] = uv(u, v), a = r() * TAU; go(x, y, a, len, 1.7); go(x, y, a + PI, len * 0.8, 1.6); };
  const blob = (du, dv, x, y, R1) => Math.hypot(du, dv) / R1 + (at(mid, x, y * 2) - 0.5) * 0.7 + (at(fine, x, y * 2) - 0.5) * 0.2;   // 1보다 작으면 얼룩 안
  const BIG = {
    bed: (u, v) => { const R1 = 0.9 + r() * 0.9, n = Math.round(R1 * R1 * 46), f = fl[r() * fl.length | 0], k = fl[r() * fl.length | 0]; for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()) * R1, [x, y] = uv(u + Math.cos(a) * d, v + Math.sin(a) * d), X = x | 0, Y = y | 0, z = r(), c = r() < 0.75 ? f : k, h = 3 + r() * 4 | 0; drop(Y, () => { if (type[Y * W + X] !== 0) return; clump(X, Y, h + 1, 4, TD); if (z < 0.62) stamp(DOTS.bloom[z * 5 | 0], X, Y - h, { f: z < 0.3 ? c[4] : c[3], y: pack([255, 226, 120]), s: TF[0] }); }); } },
    moss: (u, v) => { const R1 = 1 + r() * 1.2; if (F.base === 'grass') { for (let i = R1 * R1 * 60 | 0; i; i--) { const a = r() * TAU, d = Math.sqrt(r()) * R1, [x, y] = uv(u + Math.cos(a) * d, v + Math.sin(a) * d), h = (1.3 - d / R1) * 9 + 2; drop(y | 0, () => type[(y | 0) * W + (x | 0)] === 0 && clump(x | 0, y | 0, h, 5, r() < 0.7 ? TF : TD)); } return; }
       area(u, v, R1 * 1.5, (a, b, x, y, i) => { const d = blob(a, b, x, y, R1); if (d > 1) return 0; const f = at(mid, x * 2, y * 4) * 0.7 + at(fine, x, y * 2) * 0.3, q = d > 0.86 ? TF[0] : f > 0.66 ? TF[3] : f > 0.44 ? TF[2] : TF[1]; return F.base === 'pave' ? lerp(px[i], q, d > 0.7 ? 0.5 : 0.78) : q; }); },
    litter: (u, v) => { for (let i = 0; i < 60; i++) { const a = r() * TAU, d = r() * 1.5, [x, y] = uv(u + Math.cos(a) * d, v + Math.sin(a) * d), T = tones(['#b8743a', '#c89a44', '#8a5a34', '#7a7a3a'][r() * 4 | 0]), s = DOTS.leaf[r() * 3 | 0]; stamp(s, x | 0, y | 0, T, T[0]); } },
    ruin: (u, v) => { const R1 = 1.7 + r() * 0.7, h0 = r() * 99 | 0, L = DK; area(u, v, R1 + 0.3, (a, b, x, y) => { const d = Math.hypot(a, b), n = at(mid, x, y * 2) * 0.55 + at(big, x + 40, y * 2) * 0.45, f = at(fine, x, y * 2); if (d > R1) return 0; const j = d < R1 * 0.3 ? 0 : 1 + Math.floor((d - R1 * 0.3) / (R1 * 0.235)), t0 = Math.atan2(b, a) + PI, seg = j ? j * 5 + 3 : 1, s = t0 / TAU * seg + j * 0.37, l = s - Math.floor(s), id = hash((s | 0) + h0, j); if (id < 0.2 && j || n > 0.72) return 0;
      const k = j ? ((d - R1 * 0.3) / (R1 * 0.235)) % 1 * R1 * 0.235 : R1 * 0.3 - d, arc = d * TAU / seg, e = Math.min(k, j ? R1 * 0.235 - k : 1, j ? Math.min(l, 1 - l) * arc : 1); if (e < 0.03 + f * 0.05) return F.bush ? GR[f > 0.5 ? 1 : 0] : K[0]; if (!j && Math.abs(Math.sin(t0 * 2)) * d < 0.06) return K[1]; return K[e < 0.1 ? (a + b < 0 ? 5 : 2) : 3 + (id > 0.75 ? 1 : id < 0.4 ? -1 : 0) + (f > 0.72 ? 1 : f < 0.25 ? -1 : 0)]; }); },
    puddle: (u, v) => { const R1 = 0.7 + r() * 0.6; area(u, v, R1 * 1.5, (a, b, x, y) => { const d = blob(a, b, x, y, R1); if (d > 1) return 0; if (d > 0.9) return lerp(D[1], td[1], 0.4); const up = blob(a - 0.05, b - 0.05, x, y - 3, R1); if (up > 0.94) return wa[1]; const c = lerp(d > 0.62 ? wa[2] : wa[1], D[2], 0.3); const z = Math.hypot(a + 0.16, b + 0.16) / R1; return z > 0.34 && z < 0.4 && a + b < -0.3 && Math.abs(a - b) < 0.4 ? lerp(c, foam, 0.4) : c; }); },
    dune: (u, v) => { const R1 = 1.1 + r() * 1.1, A = F.base === 'ice' || F.base === 'snow' ? soft(tones('#eef4fa'), 0.9) : F.base === 'sand' ? G : D; area(u, v, R1 * 1.5, (a, b, x, y, i) => { const d = blob(a * 0.8 + b * 0.2, b * 1.5, x, y, R1); if (d > 1) return d < 1.1 && a + b > 0 ? lerp(px[i], G[0], 0.4) : 0; const l = -(a + b) / R1 + (at(mid, x, y * 2) - 0.5) * 0.8; return A[d > 0.9 && a + b > 0 ? 1 : l > 0.5 ? 5 : l > 0.1 ? 4 : l > -0.4 ? 3 : 2]; }); },
    tracks: (u, v) => { let a = r() * TAU, U = u, V = v; const T = [lerp(G[1], G[0], 0.3), G[5]]; for (let i = 0; i < 16; i++) { a += (r() - 0.5) * 0.4; U += Math.cos(a) * 0.26; V += Math.sin(a) * 0.26; const s = i % 2 ? 0.09 : -0.09, [x, y] = uv(U - Math.sin(a) * s, V + Math.cos(a) * s), X = x | 0, Y = y | 0; for (const [p, q, k] of [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [0, 2, 1], [1, 2, 1], [2, 2, 1]]) dot(X + p, Y + q, T[k]); } },
    frost: (u, v) => { const R1 = 1.1 + r() * 0.8, h = r() * TAU; area(u, v, R1, (a, b, x, y, i) => { const d = Math.hypot(a, b), t = Math.atan2(b, a) + h, k = Math.abs((t / TAU * 6 % 1 + 1) % 1 - 0.5) / 6 * TAU, p = d * Math.cos(k), q = d * Math.sin(k), z = (p * 4.4 % 1); return d < R1 && (q < 0.035 || Math.abs(z - q * 4) < 0.16 && q < (R1 - p) * 0.4) ? lerp(px[i], WHITE, d < R1 * 0.7 ? 0.7 : 0.4) : 0; }); },
    split: (u, v) => fissure(u, v, 50 + r() * 50, null), glow: (u, v) => fissure(u, v, 50 + r() * 60, glowT),
    claw: (u, v) => { const a = r() * 0.8 + 0.3; for (let k = 0; k < 4; k++) { const [x, y] = uv(u + k * 0.34, v - k * 0.3); line(x, y, x + Math.cos(a) * 62, y + Math.sin(a) * 44, (p, q, t) => { const z = Math.round(Math.sin(t * PI) * 2); for (let j = -z; j <= z; j++) dot(p, q + j, lerp(G[0], INK, 0.3)); dot(p, q + z + 1, G[5]); }); } },
    bones: (u, v) => { const B = tones('#cfc4a8'), [x, y] = uv(u, v), s = r() < 0.5 ? 1 : -1, X = x | 0, Y = y | 0; drop(Y, () => { line(X - 24 * s, Y + 5, X + 20 * s, Y - 5, (p, q, t) => { const k = t * 44 % 5 < 3 ? 4 : 2; dot(p, q, B[k]); dot(p, q + 1, B[k - 1]); dot(p, q - 1, B[k === 4 ? 5 : 3]); dot(p, q + 2, INK); }); for (let i = 0; i < 6; i++) for (const k of [-1, 1]) { const bx = X + (-15 + i * 6) * s, by = Y + 3 - i * 1.3, l = 12 - Math.abs(i - 2.5) * 2; line(0, 0, l, 0, (p) => { const t = p / l, yy = Math.round(by + k * Math.sin(t * 2.6) * l * 0.8), xx = Math.round(bx + t * 6 * s); dot(xx, yy, B[t > 0.8 ? 3 : 4]); dot(xx, yy + 1, B[2]); }); } pebble(X + 27 * s, Y - 7, 6, B); dot(X + 25 * s, Y - 7, INK); dot(X + 25 * s, Y - 6, INK); dot(X + 29 * s, Y - 7, INK); dot(X + 29 * s, Y - 6, INK); }); },
    plot: (u, v) => { area(u, v, 1.3, (a, b, x, y) => { const e = 0.5 - Math.abs(b) + (at(fine, x, y * 2) - 0.5) * 0.14, f = 0.95 - Math.abs(a) + (at(fine, x + 9, y * 2) - 0.5) * 0.14, d = Math.min(e, f); if (d < 0) return 0; const n = noise(x, y); return d < 0.07 ? deep : D[a + b < -0.7 ? 5 : n > 0.6 ? 4 : n < 0.42 ? 2 : 3]; }); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, [x, y] = uv(u + Math.cos(a) * 1, v + Math.sin(a) * 0.56); drop(y | 0, () => pebble(x | 0, y | 0, 2.5 + r() * 1.4, tk)); } },
    rug: (u, v) => { const f = tones(R.flowers[0]), A = soft(f.map((c, i) => lerp(c, tg[i], 0.5)), 0.9), B = soft(tones(R.flowers[1] || R.flowers[0]), 0.8), L = 1.5 + r() * 1.1, wd = 0.85, turn = r() < 0.5; area(u, v, L + 0.3, (a0, b0, x, y, i) => { const [a, b] = turn ? [b0, a0] : [a0, b0], p = L - Math.abs(a), q = wd - Math.abs(b), fr = at(fine, x, y * 2), n = at(mid, x, y * 2); if (q < 0 || p < -0.12 || n > 0.8) return 0; if (p < 0) return (b * 14 | 0) & 1 ? B[2] : 0; const e = Math.min(p, q), t = hash(x >> 1, y) * 0.5; if (e < 0.05) return A[0]; if (e > 0.12 && e < 0.19) return lerp(B[2], A[2], 0.3); const m = Math.abs((a * 1.6 % 1 + 1) % 1 - 0.5) + Math.abs(b) * 0.9; return m < 0.2 ? lerp(B[2], A[2], 0.35) : m < 0.27 ? A[0] : A[fr + t > 0.95 ? 3 : n < 0.34 ? 1 : 2]; }); },
    inlay: (u, v) => { const C = Math.floor(u), E = Math.floor(v), A = soft(tones(R.flowers[1] || R.flowers[0]), 0.8); area(C + 1, E + 1, 1.05, (a, b, x, y) => { const d = Math.max(Math.abs(a), Math.abs(b)), m = Math.hypot(a, b), f = at(fine, x, y * 2); if (d > 1 || at(mid, x, y * 2) > 0.78) return 0; if (d > 0.955) return G[0]; if (d > 0.86) return K[a + b < 0 ? 4 : 2]; if (d > 0.82) return G[0]; if (m < 0.78 && m > 0.7) return K[1]; if (m < 0.7) { const t = Math.atan2(b, a), q = m < 0.55 && Math.hypot(a, b) < 0.5 * (0.35 + 0.65 * Math.abs(Math.cos(t * 2)) ** 2); return q ? lerp(A[f > 0.6 ? 3 : 2], G[2], 0.4) : K[f > 0.65 ? 4 : 3]; } return G[(a * b > 0 ? 2 : 4) + (f > 0.7 ? 1 : 0)]; }); },
    gear: (u, v) => { const R1 = 0.9 + r() * 0.9, n = Math.round(R1 * 9), A = soft(r() < 0.5 ? td : tones('#8a8478')), h = r(); area(u, v, R1 + 0.3, (a, b, x, y) => { const d = Math.hypot(a, b), t = Math.atan2(b, a) / TAU + h, k = Math.abs((t * n % 1 + 1) % 1 - 0.5), o = R1 * (k < 0.25 ? 1 : 0.86); if (d > o + 0.05) return 0; if (d > o) return G[0]; const sp = Math.abs((t * 5 % 1 + 1) % 1 - 0.5) / 5 * TAU * d, hole = d > R1 * 0.3 && d < R1 * 0.62 && sp > 0.09, l = a + b < 0; if (hole) return sp < 0.14 ? A[0] : G[1]; if (d < R1 * 0.12) return A[0]; const e = Math.min(o - d, Math.abs(d - R1 * 0.62), Math.abs(d - R1 * 0.3)); return e < 0.06 ? A[l ? 5 : 1] : A[at(mid, x, y * 2) > 0.6 ? 2 : 3]; }); },
    grate: (u, v) => { const C = Math.floor(u), E = Math.floor(v); area(C + 0.75, E + 0.75, 0.8, (a, b) => { const d = Math.max(Math.abs(a), Math.abs(b)); if (d > 0.74) return 0; if (d > 0.62) return MET[a + b < 0 ? 5 : 2]; const k = (a * 7 % 1 + 1) % 1; return k < 0.45 ? INK : k < 0.6 ? MET[5] : MET[2]; }); },
    rail: (u, v) => { const turn = r() < 0.5, L = 3.6 + r() * 2, A = soft(tones('#7a5636')), B = soft(tones('#8a8c9a')); area(u, v, L, (a0, b0, x, y, i) => { const [a, b] = turn ? [b0, a0] : [a0, b0], p = Math.abs(b), e = L - Math.abs(a), s = (a * 2.2 % 1 + 1) % 1, f = at(fine, x, y * 2); if (e < 0 || at(mid, x, y * 2) > 0.8) return 0; const k = b > 0 ? b : -b; if (Math.abs(k - 0.34) < 0.05) return B[Math.abs(b - (b > 0 ? 0.31 : -0.37)) < 0.02 ? 6 : 3]; if (Math.abs(k - 0.34) < 0.085) return B[0]; if (p < 0.56 && s < 0.34) return s < 0.06 ? A[5] : s > 0.27 ? A[0] : A[f > 0.6 ? 4 : 3]; return p < 0.62 ? lerp(px[i], D[1], 0.4) : 0; }); },
    vein: (u, v) => { const T = fl[r() * fl.length | 0]; for (let k = 0; k < 9; k++) { const a = r() * TAU, d = r() * 1, [x, y] = uv(u + Math.cos(a) * d, v + Math.sin(a) * d * 0.5), h = 5 + r() * 9 | 0, s = (r() - 0.5) * 0.7; drop(y | 0, () => { for (let j = 0; j <= h; j++) { const z = j > h - 3 ? h - j : Math.min(3, 1.5 + j * 0.3); for (let i = -z - 1; i <= z + 1; i++) { const X = Math.round(x + j * s + i), Y = Math.round(y - j); dot(X, Y, Math.abs(i) > z ? INK : i < -z * 0.3 ? T[4] : i < z * 0.35 ? T[3] : T[2]); } } dot(Math.round(x + h * s * 0.6 - 1), Math.round(y - h * 0.6), T[5]); for (let i = -4; i < 6; i++) dot((x | 0) + i, (y | 0) + 1, G[0]); }); } },
    ash: (u, v) => { const R1 = 1 + r(), A = soft(tones('#6e6468')); area(u, v, R1 * 1.5, (a, b, x, y, i) => { const d = blob(a, b, x, y, R1); return d > 1 ? 0 : lerp(px[i], A[at(fine, x, y * 2) > 0.6 ? 4 : 2], d > 0.75 ? 0.4 : 0.7); }); },
    rune: (u, v) => { const R1 = 1.7, A = soft(tones(R.flowers[0])); area(u, v, R1 + 0.1, (a, b, x, y, i) => { const d = Math.hypot(a, b) / R1, t = Math.atan2(b, a), n = at(mid, x, y * 2); if (d > 1 || n > 0.74) return 0; const on = Math.abs(d - 0.95) < 0.022 || Math.abs(d - 0.74) < 0.018 || d > 0.78 && d < 0.91 && hash((t + PI) / TAU * 48 | 0, (d * 20 | 0)) > 0.52 || d < 0.72 && EM.seal(d / 0.74 * 0.92, t); return on ? lerp(px[i], A[3], 0.42) : d < 0.97 ? lerp(px[i], K[2], 0.4) : 0; }); },
    constel: (u, v) => { let p = null; for (let k = 0; k < 6; k++) { const a = r() * TAU, d = 0.5 + r() * 1.3, [x, y] = uv(u + Math.cos(a) * d, v + Math.sin(a) * d), X = x | 0, Y = y | 0, T = fl[0]; if (p) line(p[0], p[1], X, Y, (q, z, t) => { if ((t * 40 | 0) % 3) { const i = z * W + q; if (i > 0 && type[i] < WATER) px[i] = lerp(px[i], T[4], 0.34); } }); p = [X, Y]; drop(Y, () => stamp(DOTS[k % 2 ? 'star' : 'dew'][0], X, Y + 2, T, INK)); } },
    star: (u, v) => { const [x, y] = uv(u, v), f = fl[r() * 2 % fl.length | 0], h = r() * TAU; area(u, v, 0.34, (a, b) => { const d = Math.hypot(a, b) / 0.3, t = Math.abs((((Math.atan2(b, a) + h) / TAU * 5) % 1 + 1) % 1 - 0.5) * 2, o = 0.36 + 0.64 * t ** 1.7; return d > o + 0.14 ? 0 : d > o ? G[0] : t > 0.82 && d > 0.1 ? f[5] : f[a + b < 0 ? 4 : 3]; }); },
    glyph: (u, v) => { const C = Math.floor(u), E = Math.floor(v), A = soft(tones(R.flowers[1])), h = r() * 999 | 0; area(C + 1, E + 1, 1, (a, b, x, y) => { const d = Math.max(Math.abs(a), Math.abs(b)), f = at(fine, x, y * 2); if (d > 0.96 - f * 0.06) return 0; if (d > 0.9) return K[a + b < 0 ? 6 : 0]; if (d > 0.76) return Math.abs(d - 0.77) < 0.02 ? K[1] : ((a + b) * 9 | 0) % 3 ? K[3] : K[2]; const p = (a + 0.76) * 3.3, q = (b + 0.76) * 3.3, i = p | 0, j = q | 0, X = (p - i) * 5 | 0, Y = (q - j) * 5 | 0, z = X > 2 ? 4 - X : X, on = Y < 5 && z > 0 && hash(i * 31 + z + h, j * 17 + Y) > 0.5; return on ? lerp(A[2], K[1], f > 0.6 ? 0.5 : 0.25) : K[f > 0.66 ? 4 : 3]; }); },
    outcrop: (u, v) => { for (let i = 0; i < 12; i++) { const a = r() * TAU, d = r() * 0.9, [x, y] = uv(u + Math.cos(a) * d, v + Math.sin(a) * d * 0.6), s = 3 + r() * 7 * (1 - d); drop(y | 0, () => { pebble(x | 0, y | 0, s, tk); if (r() < 0.5) clump((x | 0) + s, y | 0, 5, 3, TF); }); } },
    ink: (u, v) => { const R1 = 0.5 + r() * 0.5, A = soft(tones('#2e2648')); area(u, v, R1 * 1.6, (a, b, x, y) => { const d = blob(a, b, x, y, R1); return d > 1 ? 0 : A[d > 0.86 ? 2 : (x + y * 2) % 41 < 5 ? 5 : 1]; }); for (let i = 0; i < 9; i++) { const a = r() * TAU, [x, y] = uv(u + Math.cos(a) * R1 * 1.3, v + Math.sin(a) * R1 * 1.3); dot(x | 0, y | 0, A[1]); dot((x | 0) + 1, y | 0, A[1]); dot(x | 0, (y | 0) - 1, A[2]); } },
    pages: (u, v) => { const P = tones('#d8c8a4'); for (let i = 0; i < 26; i++) { const a = r() * TAU, d = r() * 1.2, [x, y] = uv(u + Math.cos(a) * d, v + Math.sin(a) * d); drop(y | 0, () => stamp(DOTS.page[i % 3], x | 0, y | 0, P, P[1])); } },
    roots: (u, v) => { const A = soft(tones('#7a5434')), go = (x, y, a, l, wd) => { let X = x, Y = y; for (let k = 0; k < l; k += 8) { a += (r() - 0.5) * 0.8; const nx = X + Math.cos(a) * 8, ny = Y + Math.sin(a) * 4, z = Math.max(0, Math.round(wd * (1 - k / l))); line(X, Y, nx, ny, (p, q) => { for (let j = -z; j <= z; j++) dot(p, q + j, A[j < 0 || !z ? 5 : j ? 1 : 3]); dot(p, q + z + 1, INK); dot(p, q + z + 2, G[0]); }); X = nx; Y = ny; if (l > 36 && r() < 0.3) go(X, Y, a + (r() < 0.5 ? 0.9 : -0.9), l * 0.5, wd * 0.6); } }; const [x, y] = uv(u, v); go(x, y, r() * TAU, 70 + r() * 70, 3); },
  };
  if (!arena) {
    const used = [], open = (u, v) => { for (const [a, b] of [[0, 0], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]]) { const t = tile(u + a, v + b); if (t >= WATER || u + a < 1 || v + b < 1 || u + a > N - 1 || v + b > N - 1) return false; } return used.every(([a, b]) => Math.hypot(a - u, b - v) > 2.6); };
    for (const [name, n] of F.big) for (let k = 0, tries = 0; k < n && tries < 60; tries++) { const u = 1 + r() * (N - 2), v = 1 + r() * (N - 2); if (!open(u, v)) continue; used.push([u, v]); BIG[name](u, v); k++; }

    // 4) 풀포기, 자갈, 흩어진 작은 것. 위에서부터 차례로 찍어 앞의 것이 뒤의 것을 가린다
    const spot = () => { const u = r() * N, v = r() * N, [x, y] = uv(u, v); return [x | 0, y | 0]; }, ok = (x, y) => x > 8 && x < W - 8 && y > 10 && y < GH - 3;
    if (F.bush) for (let k = N * N * 9 * F.bush | 0; k; k--) { const [x, y] = spot(); if (!ok(x, y) || type[y * W + x]) continue; const n = noise(x + 300, y); if (n < 0.47 && r() < 0.8) continue; const lush = n > 0.6, h = lush ? 6 + r() * 5 : 3 + r() * 3, m = lush ? 5 + r() * 3 | 0 : 3 + r() * 2 | 0, T = r() < 0.5 ? TF : TD; drop(y, () => clump(x, y, h, m, T)); }
    if (F.dirt !== 'pave' && F.dirt !== 'wood' && F.dirt !== 'metal') for (let k = N * N * 2.4 | 0; k; k--) { const [x, y] = spot(); if (!ok(x, y) || type[y * W + x] !== DIRT) continue; const z = r(); if (z < 0.5) drop(y, () => pebble(x, y, 1 + r() * r() * 4, z < 0.3 ? td : tk)); else if (F.bush > 0.4 && noise(x + 90, y) > 0.52) drop(y, () => clump(x, y, 3 + r() * 4, 4, TF)); }
    // 길가: 풀이 길 위로 늘어지고, 풀이 없는 곳에는 부스러기가 쌓인다
    for (let y = 8; y < GH - 8; y += 1) for (let x = 8 + (y * 7 % 5); x < W - 8; x += 5) { const i = y * W + x; if (type[i] !== 0) continue; const dn = type[i + W * 2], up = type[i - W * 2], sd = type[i + 3] === DIRT || type[i - 3] === DIRT; if (!(dn === DIRT || dn === WATER || up === DIRT || sd)) continue; if (rough) { if (r() < 0.5) drop(y + 1, () => clump(x, y + 1, 3 + r() * 4, 3 + (r() * 3 | 0), TF, WATER)); } else if (r() < 0.06) drop(y, () => pebble(x, y, 1.5 + r() * 2.5, td)); }
    // 물가의 돌과 갈대
    if (dep && F.water !== 'cloud') for (let y = 12; y < GH - 8; y += 3) for (let x = 12 + y % 7; x < W - 12; x += 7) { const i = y * W + x; if (type[i] !== WATER || dep[i] > 3) continue; const top = type[i - W * 4] < WATER, z = r(); if (top && type[i + W * 12] === WATER) { if (z < 0.1) drop(y + 12, () => pebble(x, y + 12, 3 + r() * 4, molten ? soft(tones('#4a3438')) : tk, OUT)); continue; } if (z < 0.34) drop(y, () => pebble(x, y, 2.5 + r() * 4.5, molten ? soft(tones('#4a3438')) : tk, OUT)); else if (z < 0.5 && F.bush > 0.5) drop(y, () => { clump(x, y, 9 + r() * 7, 5, TF, OUT); }); }
    const PAL = { leaf: () => tones(r() < 0.5 ? R.leaf[3] : ['#b8743a', '#c89a44', '#a85a34'][r() * 3 | 0]), clover: () => TF.concat(tg[5], tg[5]), cap: () => { const f = fl[r() * fl.length | 0]; return [f[0], f[1], f[2], f[3], f[4], tones('#e8dcc0')[4]]; }, twig: () => tones('#7a5a40'), bone: () => tones('#c8bca0'), flake: () => lit(tg), gem: () => fl[r() * fl.length | 0], ember: () => glowT, dew: () => fl[r() * fl.length | 0], shell: () => tones(r() < 0.5 ? '#e8b8a0' : '#d8d0c8'), coin: () => tones('#c89a3a'), bolt: () => tones('#9a8a78'), page: () => tones('#d8c8a4') };
    for (const [name, n] of F.bits) for (let k = 0; k < n * 1.5; k++) { const [x, y] = spot(), i = y * W + x; if (!ok(x, y) || type[i] >= STONE) continue; const q = r() * 9 | 0;
      if (name === 'stone') { const a = 1.5 + r() * r() * 5; drop(y, () => pebble(x, y, a, type[i] === DIRT ? td : tk)); }
      else if (name === 'bloom') { if (type[i]) continue; const f = fl[q % fl.length], m = 1 + r() * 4 | 0; for (let j = 0; j < m; j++) { const X = x + (r() - 0.5) * 22 | 0, Y = y + (r() - 0.5) * 10 | 0; drop(Y, () => { clump(X, Y, 4, 3, TD); stamp(DOTS.bloom[(q + j) % 5], X, Y - 3, { f: f[4], y: pack([255, 226, 120]), s: TF[0] }); }); } }
      else { const P = PAL[name](), s = DOTS[name][q % DOTS[name].length]; drop(y, () => stamp(s, x, y, P, lerp(P[0], INK, 0.5))); } }
    // 나무와 바위의 밑동: 그늘을 먼저 깔고 둘레에 풀이나 부스러기를 두른다
    for (const o of w.objs) { const [x, y] = uv(o.x, o.y), X = Math.round(x), Y = Math.round(y), a = o.k === 'tree' ? 22 : o.k === 'rock' ? 17 : 8; shade(X, Y, a); if (o.k !== 'deco') for (let i = 0; i < 7; i++) { const t = r() * TAU, p = X + Math.cos(t) * (a * 0.55) | 0, q = Y + 2 + Math.sin(t) * (a * 0.26) | 0; drop(q, () => rough ? clump(p, q, 4 + r() * 4, 4, TF) : pebble(p, q, 1.5 + r() * 2, td)); } }
    items.sort((a, b) => a[0] - b[0]); for (const [, fn] of items) fn();
  } else for (const o of w.objs) { const [x, y] = uv(o.x, o.y); shade(Math.round(x), Math.round(y), o.k === 'tree' ? 19 : 8); }
  function shade(x, y, a) { x += 2; const b = Math.round(a * 0.46), ink = pack([16, 10, 34]); for (let j = -b; j <= b; j++) { const k = Math.round(a * Math.sqrt(1 - (j / (b + 0.5)) ** 2)); for (let i = -k; i <= k; i++) { const q = (y + j) * W + x + i; if (q < 0 || q >= W * GH || type[q] === OUT) continue; const d = (i / a) ** 2 + (j / b) ** 2; px[q] = lerp(px[q], ink, d < 0.45 ? 0.42 : 0.26); } } }

  // 5) 가장자리 절벽: 맵의 끝은 겹겹의 지층, 허공에 뜬 바닥은 벽돌 아래로 부서진 바위
  const V = vor(32), E = soft(te);
  for (let x = 0; x < W; x++) {
    const from = arena ? 0 : Math.max(0, Math.ceil(GH - Math.abs(x + 0.5 - X0) * TH / TW) - 2), side = x < X0 ? 1 : 0;
    for (let y = from, k = CLIFF; y < H; y++) {
      const i = y * W + x; if (type[i] !== OUT) { k = 0; continue; } if (k >= CLIFF) continue;
      const m = at(mid, x, k * 5) + at(fine, x, k * 2) * 0.4, d = at(big, x * 3, 77) * 0.5 + at(mid, x * 2, 31) * 0.5; if (k > CLIFF * (arena ? 0.42 + d * 0.62 : 0.7 + d * 0.4)) { k = CLIFF; continue; }
      const j = (k * 2 + 64 & M) * S + (x & M), e = V.e[j], c = 2 + side - (k > 12 ? 1 : 0) - (k > 24 ? 1 : 0);
      if (arena && k < 13) { const row = k / 6 | 0, q = (x + row * 9) % 18; px[i] = k < 1 ? K[0] : k % 6 === 0 || q === 0 ? E[0] : k % 6 === 1 ? K[2 + side] : K[Math.max(0, side + (hash(x + row * 9 - q, row) > 0.5 ? 1 : 0))]; }
      else px[i] = k < 2 ? E[0] : e < 5 ? E[0] : E[Math.max(0, Math.min(6, c + (e < 16 ? V.lit[j] > 40 ? 2 : -1 : V.id[j] > 170 ? 1 : 0) + (!arena && Math.abs(k - 9 - d * 6) < 1.2 ? 2 : 0) - (m < 0.4 ? 1 : 0)))];
      k++;
    }
  }
  // 허공에 떠다니는 부스러기
  if (arena) for (let q = 0; q < 90; q++) { const x = 20 + r() * (W - 40) | 0, y = 20 + r() * (H - 60) | 0, a = 1 + r() * r() * 9; let far = true; for (let j = -24; j < 24 && far; j += 8) for (let i = -24; i < 24; i += 8) if (type[(y + j < 0 ? 0 : y + j) * W + x + i] !== OUT) { far = false; break; } if (!far) continue; for (let j = -Math.ceil(a * 0.4); j <= a * 0.9; j++) { const k = Math.round(a * (1 - Math.max(0, j) / a) ** 0.7 * (0.8 + at(fine, x + j * 3, q) * 0.4)); for (let i = -k; i <= k; i++) { const o = (y + j) * W + x + i; if (o > 0 && o < px.length) px[o] = j < -a * 0.1 ? K[1] : E[i < 0 ? 2 : 0]; } } }
  return { W, H, img, type };
}
