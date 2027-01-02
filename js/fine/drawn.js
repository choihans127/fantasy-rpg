// 사용자가 보내 준 그림으로 만든 입체 그림: 천년 요새(fort)와 그 땅(land), 불의 정령(blaze0~2). 자료는 js/fine/art/에 있고 tools/sprites/fromfx.py가 만든다
// 형식은 spirits.js와 같고 reel('drawn/이름')으로 미리 그려 둔 것을 옮긴다. 그림의 점이 효과의 점과 꼭 같으니 늘리거나 줄이지 않고, 범위가 달라져도 크기는 그대로다(fix)
// 자료는 처음 쓸 때 받는다(load). 아직 못 받았으면 그리지 않는다
const ART = {}, wait = {};
const FILE = { castle: () => import('./art/castle.js'), blaze: () => import('./art/blaze.js') };
export const load = (name) => wait[name] ||= FILE[name]().then(async ({ default: a }) => {
  const d = new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(a.data), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()), out = { ...a.more }; let o = 0;
  for (const k in a.sheets) { const [x, y, w, h] = a.sheets[k]; out[k] = { x, y, w, h, d: d.subarray(o, o += w * h) }; } return ART[name] = out;
}).catch(() => { wait[name] = null; });
// 자료의 색. 번호 차례가 그림과 같아야 한다(fromfx.py를 다시 돌리면 이 줄도 바꾼다)
const STONE = ['#b78444', '#c5944e', '#b89462', '#d7a757', '#cca972', '#ecbd62', '#e4c180', '#fad77d', '#fdee99', '#0d162e', '#152343', '#1f2f52', '#283a5f', '#2c426e', '#394e74', '#365387', '#476087', '#4a699b', '#5a7caa', '#698fbe', '#86acd7', '#110c08', '#1b1815', '#2d1e11', '#252221', '#2e2b26', '#3e2b19', '#3c3428', '#343432', '#4d3828', '#3e3c36', '#434340', '#514135', '#494d30', '#6d4725', '#4b4a44', '#5e4b3b', '#51504b', '#5d6239', '#5f5649', '#575754', '#6e553f', '#605f58', '#6e5f4c', '#8a5f32', '#7e644a', '#686760', '#746d5c', '#8a6f53', '#848349', '#9f7541', '#787468', '#957a5d', '#837e6f', '#8d8878', '#a48864', '#989381', '#b39977', '#a39d8b', '#b3a990', '#bbb49f', '#cbc4b0', '#e6e0c7'], FLAME = ['#3a0a0e', '#6e1010', '#ac1c10', '#e04414', '#f6821e', '#ffbe38', '#fff096', '#1c1618', '#2e2628', '#443a3a'];
const DUST = STONE.length + 1, CAST = [...STONE, '#4a3e32', '#6e5e4a', '#94826a', '#bcaa8c', '#3a2c26', '#5e4a3c', '#866c54', '#b0967a', '#fffbe0'];

export default (B, K, { solid, puff, shards }) => {
  const { sin, cos, abs, hypot, floor, round, min, max, TAU, rnd, ease, cl, seg, nz } = K, H2 = B.H;
  // 바뀌지 않는 장은 한 벌만 두고 함께 쓴다(still: reel.js가 한 번만 담는다)
  const memo = {}, still = (key, make) => memo[key] ||= (() => { const m = {}; make({ x: 0, y: 0, m, tick: 0 }); const r = m.a, d = r.d.slice(0, r.w * r.h); d.still = 1; return { ...r, d }; })(), put = (e, r, c) => { if (r.w > 0) B.g.stamp(H2(e.x) + r.x, H2(e.y) + r.y, r.w, r.h, r.d, c); };

  /* ----- 천년 요새 -----  칸은 576×432점, 캐릭터의 자리는 (288, 300). 시간: 0.34초에 다 솟고, 1.25초부터 무너져 1.8초에 폐허가 되고, 2초부터 흩어진다 */
  const W = 576, V = 432, OX = 288, OY = 300, UP = 0.34, FALL = 1.25, GONE = 1.98, hash = (x, y) => rnd(x * 7.3 + y * 131.7);
  const canvas = (e, draw) => solid(e, 'a', -OX / 2, -OY / 2, OX / 2, (V - OY) / 2, CAST, draw, 0);
  const lay = (S, s, f, z = -500) => S.raw((D, Z) => { for (let y = 0, i = 0; y < s.h; y++) for (let x = 0; x < s.w; x++, i++) { const k = s.d[i]; if (!k) continue; const X = s.x + x, Y = s.y + y, c = f ? f(k, X, Y) : k; if (c) { const o = Y * W + X; D[o] = c; Z[o] = z; } } });
  const gone = (t) => { const k = seg(t, GONE, GONE + 0.27); return k ? (X, Y) => hash(X >> 1, Y >> 1) * 0.7 + hypot(X - OX, (Y - OY) * 2) / 900 < k : null; };
  const COOL = [22, 23, 24, 26, 28, 30, 32, 34, 36];   // 식은 금빛: 바위의 색
  // 땅: 갈라져 솟은 바위와 마당. 캐릭터와 몬스터의 발밑이라 바닥 판에 그린다
  const land = (S, t) => { const A = ART.castle, open = seg(t, -0.03, 0.15), cool = seg(t, FALL - 0.1, FALL + 0.35), off = gone(t), f = (k, X, Y) => open < 1 && hypot(X - OX, (Y - OY) * 2) / 250 + hash(X >> 3, Y >> 3) * 0.25 > open * 1.3 ? 0 : off?.(X, Y) ? 0 : cool && k <= A.hot && hash(X >> 1, Y >> 1) < cool ? COOL[k - 1] : k;
    lay(S, A.bed, f); lay(S, A.ring, f); if (t > 0.05 && t < FALL + 0.3) lay(S, A.yard, f); if (t > FALL + 0.12) { const k = seg(t, FALL + 0.12, FALL + 0.34); lay(S, A.ruin, (c, X, Y) => hash(X >> 3, Y >> 3) < k && inside(X, Y) && !off?.(X, Y) ? c : 0); } };
  const RUBBLE = [DUST + 4, DUST + 5, DUST + 6, DUST + 7], up = (t, d) => { const k = seg(t, d, d + UP - 0.06); return k < 0.6 ? k * 1.35 : 0.81 + 0.19 * (1 - (1 - (k - 0.6) / 0.4) ** 2); };   // 땅을 뚫고 단숨에 올라와 자리를 잡는다
  const LATE = [0.06, 0.06, 0.04, 0.045, 0, 0.012, 0.02, 0.03, 0.034, 0.02, 0.01, 0.016, 0.005, 0.024], LEAN = [0.1, -0.1, -0.5, 0.5, 0.06, -0.62, 0.66, -0.2, 0.2, 0, -0.55, 0.5, -0.3, 0.36];   // 조각마다 솟는 때와 무너질 때 기우는 쪽. 차례는 fromfx.py의 PARTS
  // 땅 위에 선 건물. 조각마다 땅에 닿는 줄 아래는 보이지 않는다
  const walls = (S, t) => { const A = ART.castle, { part, fort, base, ring } = A, T = t - FALL, lit = seg(t, UP - 0.04, UP + 0.06) * (1 - seg(t, UP + 0.1, UP + 0.45)), dx0 = t < UP ? round(sin(t * 110) * 1.4) : T > -0.12 && T < 0.1 ? round(sin(t * 120)) : 0, rise = LATE.map(d => round((1 - up(t, d)) * 285));
    S.raw((D, Z) => { for (let y = 0, i = 0; y < fort.h; y++) for (let x = 0; x < fort.w; x++, i++) { const p = part.d[i]; if (!p) continue; let c = fort.d[i], X = fort.x + x, Y = fort.y + y; const b = base[p - 1], g = b[1] + (b[3] - b[1]) * cl((X - b[0]) / (b[2] - b[0])); let ny = Y + rise[p - 1], nx = X + dx0;
      if (T > 0) { const cx = X >> 3, cy = (Y + (cx & 1) * 4) >> 3, q = hash(cx, cy), h = max(0, g - Y), late = 0.05 * rnd(p * 3) + 0.05, F = T - late; if (F > 0) { ny += 640 * F * F + 40 * F; nx += LEAN[p - 1] * h * ease(min(1, F * 2.2)) * 0.55; const loose = F - 0.06 - q * 0.3; if (loose > 0) { nx += (hash(cy, cx) - 0.5) * 420 * loose; ny += 900 * loose * loose - 120 * loose * hash(cx + 9, cy); } if (F > 0.42 + q * 0.12) continue; } }
      nx = round(nx); ny = round(ny); if (ny > g + 1 || nx < 0 || nx >= W || ny < 0 || ny >= V) continue; if (rise[p - 1] || T > 0) { const rx = nx - ring.x, ry = ny - ring.y; if (p > 7 && ry >= 0 && rx >= 0 && rx < ring.w && ry < ring.h && ring.d[ry * ring.w + rx]) continue; }
      if (c <= A.hot) { if (lit && hash(nx >> 1, ny >> 1) < lit) c = min(A.hot, c + 2); } const o = ny * W + nx, d = (g - OY) + (g - ny) * 0.3; if (d > Z[o]) { D[o] = c; Z[o] = d; } } }); };
  // 깃발은 늘 나부낀다. 깃대에서 멀수록 크게 물결친다
  const flags = (S, t) => S.raw((D, Z) => { for (const k of ['flagL', 'flagR']) { const s = ART.castle[k]; for (let y = 0, i = 0; y < s.h; y++) for (let x = 0; x < s.w; x++, i++) { const c = s.d[i]; if (!c) continue; const Y = s.y + y + round(sin(x * 0.2 - t * 12) * 2.2 * min(1, x / 16)), o = Y * W + s.x + x, q = max(1, min(9, c + (cos(x * 0.2 - t * 12) > 0.55 ? 1 : 0))); D[o] = q; Z[o] = 400; } } });
  // 폐허에서 마당의 잔해는 바닥(land)에만 두어 몬스터를 가리지 않는다
  const YARD = [[63, 300], [110, 317], [147, 293], [187, 293], [197, 325], [233, 327], [260, 300], [263, 320], [207, 347], [157, 353], [147, 337], [83, 330]].map(([x, y]) => [x + 119, y - 14]), inside = (X, Y) => { let r = false; for (let i = 0, j = YARD.length - 1; i < YARD.length; j = i++) { const [a, b] = YARD[i], [c, d] = YARD[j]; if (b > Y !== d > Y && X < (c - a) * (Y - b) / (d - b) + a) r = !r; } return r; };
  const fort = (e, t) => { if (!ART.castle) { load('castle'); return; }
    if (t > UP + 0.46 && t < FALL - 0.12) { put(e, still('fort', f => canvas(f, S => walls(S, 1))), CAST); put(e, flagsAt(floor(t * 10) / 10), CAST); return; }
    const c = { x: e.x, y: e.y, m: e.m, tick: e.tick }; canvas(c, S => { const T = t - FALL, off = gone(t);
      if (T > 0.1) { const k = seg(T, 0.1, 0.34); lay(S, ART.castle.ruin, (c, X, Y) => hash(X >> 3, Y >> 3) < k && !inside(X, Y) && !off?.(X, Y) ? c : 0, -60); } if (T < 0.62) { walls(S, t); if (t > UP && T < 0) flags(S, t); }
      const D = [DUST + 3, DUST + 2], D2 = [DUST + 2, DUST + 1];
      if (t < 1) { puff(S, t, 0, 30, 70, 106, 16, 6.5, D, 2, 0.5); shards(S, t, 0, 26, 110, 250, 3.4, RUBBLE, 3); } if (T > -0.05) { puff(S, t, FALL + 0.04, 30, 40, 100, 20, 7.5, D, 5, 0.5); puff(S, t, FALL + 0.16, 16, 20, 62, 34, 7.5, D2, 11, 0.5); shards(S, t, FALL + 0.05, 30, 90, 170, 3.2, RUBBLE, 9, 20); } if (off) puff(S, t, GONE, 18, 40, 84, 12, 5, D, 8, 0.32); }); };
  const waves = {}, flagsAt = (t) => { const k = round(t * 10) % 5; return waves[k] ||= still('flag' + k, f => canvas(f, S => flags(S, k / 5 * TAU / 12))); };
  const ground = (e, t) => { if (!ART.castle) { load('castle'); return; } const a = t < 0.15 ? floor(t * 30) : t < FALL - 0.1 ? 9 : floor(t * 20) + 99; put(e, still('land' + a, f => canvas(f, S => land(S, a === 9 ? 0.5 : t))), CAST); };

  /* ----- 불의 정령 -----  시간: -0.3초부터 불길이 소용돌이로 모이고, 0초에 기둥이 솟고, 0.42초에 둘레로 터지고, 0.8초부터 불씨로 흩어진다 */
  // s 크기, pop 둘레로 터지는 불의 크기, kids 둘레에서 따라 솟는 작은 불기둥
  const GROW = [{ s: 0.6, pop: 0, kids: 0 }, { s: 0.8, pop: 0.85, kids: 0 }, { s: 1, pop: 1.12, kids: 7 }], BW = 250, BH = 320, BX = 125, BY = 262;
  const fire = (form) => (e, t) => { const A = ART.blaze, G = GROW[form]; if (!A) { load('blaze'); return; } solid(e, 'a', -BX / 2, -BY / 2, BX / 2, (BH - BY) / 2, FLAME, S => { const wave = (x, y, q) => nz(x * 0.13 + q * 17, y * 0.11 + q * 5) - 0.5;
    const at = (s, x, y) => { x = round(x); y = round(y); return x < 0 || y < 0 || x >= s.w || y >= s.h ? 0 : s.d[y * s.w + x]; };
    const spray = (x0, y0, x1, y1, z, f) => S.raw((D, Z) => { for (let Y = max(0, floor(y0)); Y <= min(BH - 1, y1); Y++) for (let X = max(0, floor(x0)); X <= min(BW - 1, x1); X++) { const c = f(X, Y); if (c > 0) { const o = Y * BW + X; if (z >= Z[o]) { D[o] = c > 8 ? c : min(7, c); Z[o] = z; } } } });
    // 모이는 소용돌이: 바닥에 누운 채 돈다
    const sw = seg(t, -0.3, -0.12), so = seg(t, 0.05, 0.3); if (sw > 0 && so < 1) { const r0 = 92 * G.s * (1.25 - 0.25 * ease(sw)), turn = (t + 0.3) * -9, C = cos(turn), N = sin(turn); spray(BX - r0, BY - r0 / 2, BX + r0, BY + r0 / 2, -200, (X, Y) => { const u = (X - BX) / r0, v = (Y - BY) * 2.15 / r0, r = hypot(u, v); if (r > 1) return 0; const c = at(A.swirl, 92 + (u * C - v * N) * 92, 128 + (u * N + v * C) * 92 / 2.15); return c && hash(X >> 1, Y >> 1) > so && r > 1.05 - sw * 1.15 ? c + (r < 0.4 && sw > 0.7 ? 1 : 0) : 0; }); }
    // 불기둥. 밑에서 위로 일렁임이 타고 오른다. heat 아래인 어두운 곳부터 꺼진다
    const pillar = (gx, gy, s, T, q, live) => { if (T <= 0 || T >= live + 0.34) return; const g = T < 0.12 ? ease(T / 0.12) * 1.06 : 1.06 - 0.06 * seg(T, 0.12, 0.2), die = seg(T, live, live + 0.34), h = 232 * s * g, w = 104 * s * (0.7 + 0.3 * g), X0 = BX + gx * 2, Y0 = BY + gy; spray(X0 - w, Y0 - h - 6, X0 + w, Y0 + 24 * s, gy * 2, (X, Y) => { const v = (Y0 - Y) / (s * g), u = (X - X0) / (s * (0.7 + 0.3 * g)), k = cl(v / 215), n = wave(u, v * 0.9 - T * 560, q), m = wave(u * 2 + 40, v * 1.8 - T * 900, q + 3); const c = at(A.pillar, 100 + u + n * 30 * k + sin(v * 0.035 - T * 15 + q) * 9 * k, 226 - v - m * 16 * k - die * 26 * k); if (!c) return 0; const cut = die * 8.4 * (0.72 + 0.28 * k) + n * 2.4 * die; return c < cut ? 0 : max(1, c + (m > 0.22 ? 1 : m < -0.3 ? -1 : 0)); }); };
    const main = form ? 0.42 : 0.5; for (let i = 0; i < G.kids; i++) { const a = i / G.kids * TAU + 0.45, r = 46; pillar(cos(a) * r, sin(a) * r, 0.3 + 0.05 * (i % 3), t - 0.3 - i * 0.025, i + 2, 0.24); } pillar(0, 6, G.s, t + 0.03, 1, main);
    // 둘레로 터지는 불. 가운데는 비어 몬스터가 보인다
    const bt = t - 0.4; if (G.pop && bt > 0 && bt < 0.52) { const q = G.pop * (0.42 + 0.58 * ease(seg(bt, 0, 0.2))) * (1 + 0.1 * bt), die = seg(bt, 0.16, 0.52); spray(0, BY - 112 * q, BW, BY + 50, 60, (X, Y) => { const u = (X - BX) / q, v = (Y - BY + 24 * q) / q, r = hypot(u, v), a = Math.atan2(v, u), n = wave(a * 40, r * 1.1 - bt * 420, 7), s = 1 + n * 0.16; const edge = 84 + n * 26 + 6 * sin(v * 0.16 + 1); let c = at(A.burst, 98 + u * s, 112 + v * s); if (!c) return 0; const far = hypot(u / 92, v > 0 ? v / 74 : v / 96) * 84, tip = 74 + 13 * sin(a * 11 + n * 5) + n * 20; c -= max(0, abs(u) - edge) * 0.4 + max(0, far - tip) * 0.3; return c < 0.5 + die * 8 + n * 2.5 * die ? 0 : max(1, round(c)); }); }
    // 남은 불씨와 연기
    const et = t - (form ? 0.66 : 0.55); if (et > 0) { const die = seg(et, 0.16, 0.54); spray(0, BY - 130, BW, BY + 50, -100, (X, Y) => { const u = (X - BX) / G.s, v = (Y - BY + et * 26) / G.s, c = at(A.ember, 91 + u + wave(u, v - et * 200, 4) * 6, 74 + v); return c > die * 7.5 ? c : 0; }); const q = seg(et, 0.02, 0.5); spray(BX - 96 * G.s, BY - 96 * G.s, BX + 96 * G.s, BY + 30 * G.s, -150, (X, Y) => { const u = (X - BX) / G.s, v = (Y - BY) / G.s + q * 44, r = hypot(u, v * 1.9) / 78, n = wave(u * 1.5 + sin(v * 0.12) * 6, v * 0.6 + et * 60, 9) + 0.5; return n > 0.66 + 0.34 * q + abs(r - 0.72) * 0.5 ? n > 0.84 ? 10 : 9 : 0; }); }   // 옅은 연기 가닥
    for (let i = 0; i < 18 + form * 22; i++) { const a = rnd(i * 5 + 2) * TAU, k = (t + 0.05 - rnd(i) * 0.55) / (0.4 + rnd(i * 3) * 0.45); if (k <= 0 || k >= 1) continue; const r = 52 * G.s * (0.2 + 0.9 * k * rnd(i * 7)); S.ball(cos(a + k) * r, sin(a + k) * r, 8 + (30 + 74 * rnd(i * 11)) * G.s * ease(k), (0.6 + 0.9 * rnd(i * 13)) * (1 - k * 0.6), k < 0.4 ? 7 : k < 0.7 ? 6 : 5); }   // 튀어 오르는 불티
  }, 0); };
  const one = (art, c, from, to, draw) => ({ fix: 1, load: () => load(art), parts: { a: { c, from: () => from, to: () => to, draw } } });
  return { fort: one('castle', CAST, 0, 2.27, fort), land: one('castle', CAST, -0.03, 2.27, ground), ...Object.fromEntries([0, 1, 2].map(f => ['blaze' + f, one('blaze', FLAME, -0.3, 1.2, fire(f))])) };
};
