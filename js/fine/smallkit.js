// 작은 스킬의 입체 그림(small-*.js)이 함께 쓰는 부품. 재료와 먼지, 고리는 stonekit.js의 것을 쓴다. 각인 스킬의 꾸밈(rite)은 여기서 쓰지 않는다: 작은 스킬은 가볍고 짧게
import stonekit from './stonekit.js';
export default (B, K, P) => {
  const { limb, orb, lathe, pick, flash, starlet, block } = P, { sin, cos, abs, min, max, TAU, rnd, ease, seg, nz } = K, PI = Math.PI, kit = stonekit(B, K, P), { at3, ROCK, GOLD, STEEL, BONE } = kit;
  // 바닥과 나란한 베기. a0에서 a1까지 쓸고, k 나아간 정도, g 걷힌 정도, tilt 기운 정도
  const sweepcut = (S, x, y, z, r, a0, a1, w, k, g, c, tilt = 0) => { if (k > 0.02 && g < 1) limb(S, 30, v => { const a = a0 + (a1 - a0) * k * (g + (1 - g) * v); return [x + cos(a) * r, y + sin(a) * r, max(0, z + sin(a + 1) * tilt)]; }, v => w * sin(v * PI * 0.92 + 0.08) ** 0.7 * (1 - g * 0.6), (u, v) => abs(u) < 0.26 ? c[5] : u < 0 ? c[4] : v > 0.45 ? c[3] : c[2]); };
  // 화면을 보는 베기. 가운데 (x, z)에서 a쪽으로 길이 L인 휜 칼자국
  const cut = (S, x, y, z, a, L, w, k, g, c, bend = 0.22) => { if (k > 0.02 && g < 1) limb(S, 20, v => { const q = (g + (1 - g) * v) * k, f = (q - 0.5) * L, s = bend * L * sin(q * PI); return [x + cos(a) * f - sin(a) * s, y, max(0, z + sin(a) * f + cos(a) * s)]; }, v => w * sin(v * PI * 0.94 + 0.06) ** 0.8 * (1 - g * 0.5), u => abs(u) < 0.3 ? c[5] : u < 0 ? c[4] : c[2]); };
  // 튀는 불똥과 조각
  const spray = (S, t, n, x, y, z, V, U, s, c, q = 0) => { if (t > 0) for (let i = 0; i < n; i++) { const a = i * 2.4 + q, v = V * (0.5 + 0.6 * rnd(i + q)), Z = z + U * (0.4 + 0.7 * rnd(i * 3 + q)) * t - 380 * t * t; if (Z > 0) S.ball(x + cos(a) * v * t, y + sin(a) * v * t, Z, s * max(0, 1 - t / 0.7), c[i % c.length], c[(i + 1) % c.length]); } };
  // 둘레 (x, y)에 솟은 바위. r 거리, h 높이, k 솟은 정도
  const crags = (S, x, y, n, r, h, k, c = ROCK, w = 6, lean = 0.45) => { const M = [0, 1, ...c.slice(0, 5)]; for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.3, H = (sin(a) > 0 ? 0.6 : 1) * h * (0.65 + 0.7 * rnd(i)) * k; if (H > 1.5) block(S, x + cos(a) * r, y + sin(a) * r, 0, H, w, w * 0.5, cos(a) * lean, sin(a) * lean, i * 1.7, [0, 0, 0], 0, 0, M); } };
  const ringat = (S, x, y, t, r0, r1, c, life = 0.35, w = 4) => { const k = t / life; if (k > 0 && k < 1) limb(S, 30, v => [x + cos(v * TAU) * (r0 + (r1 - r0) * ease(k)), y + sin(v * TAU) * (r0 + (r1 - r0) * ease(k)), 2], () => w * (1 - k), u => u < 0 ? c[5] : c[3]); };
  const dustat = (S, t, x, y, n, r, s, c = ROCK, life = 0.45) => { const k = t / life; if (k > 0 && k < 1) for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(i), R = r * ease(k) * (0.6 + 0.5 * rnd(i * 3)); S.ball(x + cos(a) * R, y + sin(a) * R, 2 + 10 * k * rnd(i * 5), s * (1 - k) * (0.6 + 0.7 * rnd(i * 7)), c[4], c[2]); } };
  // 자루가 달린 양날 도끼. (x, y, z)는 날의 가운데, a는 자루가 뻗는 쪽
  const axe = (S, x, y, z, a, s, c, o = 1) => { const X = cos(a), Z = sin(a), p = (f, w, d = 0) => at3(x + (X * f - Z * w) * s, y + d, z + (Z * f + X * w) * s), t = (A, b, d, k) => S.tri(A, b, d, () => k); limb(S, 4, v => p(-9 + 66 * v, 0).slice(0, 3), () => 2.5 * s * o, (u, v) => (v * 12) % 1 < 0.2 ? GOLD[2] : u < 0 ? ROCK[3] : ROCK[1]); for (const m of [-1, 1]) { const P = [[-5, 4], [-15, 22], [-7, 27], [0, 28.5], [7, 27], [15, 22], [5, 4]]; for (let i = 1; i < 5; i++) { t(p(0, 3 * m, 3), p(P[i][0], P[i][1] * m), p(P[i + 1][0], P[i + 1][1] * m), m < 0 ? c[3] : c[2]); t(p(P[i][0] * 0.8, P[i][1] * m * 0.86, 2), p(P[i][0], P[i][1] * m, 1), p(P[i + 1][0], P[i + 1][1] * m, 1), c[5]); } t(p(-5, 3 * m, 1), p(5, 3 * m, 1), p(-12, 20 * m, 1), c[1]); t(p(-5, 3 * m, 1), p(5, 3 * m, 1), p(12, 20 * m, 1), c[1]); } S.ball(...p(0, 0, 5).slice(0, 3), 5 * s * o, GOLD[4], GOLD[2]); };
  // 한쪽에서 밀려오는 장면. 왼쪽을 보고 쓰면 뒤집힌다(미리 그린 것은 reel.js가 뒤집고, 아직 없을 때는 여기서)
  const scene = (key, draw) => kit.scene(key, (S, e, t) => draw(e.s < 0 ? { tri: (a, b, c, f) => S.tri(...[a, b, c].map(p => [-p[0], p[1], p[2], p[3], p[4]]), f), ball: (x, ...r) => S.ball(-x, ...r) } : S, e, t)), turned = (made) => { made.parts.a.turn = 1; return made; };
  return { ...kit, scene, turned, sweepcut, cut, spray, crags, ringat, dustat, axe };
};
