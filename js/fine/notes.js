// 흩날리는 작은 음표. 현악사(strings.js)와 군악사(band.js)가 함께 쓴다
export default ({ sin, cos, floor, round, rnd, ease }) => {
  // 작은 음표가 날린다. at(i, T)는 움직임, cols는 색
  const SHAPE = [[2, 0], [2, 1], [3, 1], [2, 2], [3, 2], [4, 2], [2, 3], [4, 3], [2, 4], [4, 4], [2, 5], [2, 6], [0, 7], [1, 7], [2, 7], [0, 8], [1, 8], [2, 8], [0, 9], [1, 9]], PAIR = [[2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [7, 1], [2, 2], [7, 2], [2, 3], [7, 3], [2, 4], [7, 4], [2, 5], [7, 5], [0, 6], [1, 6], [2, 6], [5, 6], [6, 6], [7, 6], [0, 7], [1, 7], [2, 7], [5, 7], [6, 7], [7, 7]];
  const tune = (S, [W, H, PX, PY], t, n, born, life, at, cols) => S.raw(D => { for (let i = 0; i < n; i++) { const T = t - born(i), L = life * (0.8 + 0.5 * rnd(i * 3 + 1)); if (T <= 0 || T >= L || T > L * 0.75 && floor(t * 30 + i) % 2) continue; const [x, y] = at(i, T, T / L), c = cols[i % cols.length]; for (const [u, v] of i % 3 ? SHAPE : PAIR) { const X = round(PX + x + u - 3), Y = round(PY + y + v - 5); if (X >= 0 && X < W && Y >= 0 && Y < H) D[Y * W + X] = c; } } });
  // 가운데에서 바깥으로 퍼지며 떠오르는 음표
  const out = (S, box, t, t0, n, R, h, cols, q = 0, life = 0.8) => tune(S, box, t, n, i => t0 + 0.2 * rnd(i + q), life, (i, T, k) => { const a = i * 2.4 + q, r = R * (0.35 + 0.65 * ease(k)) * (0.6 + 0.5 * rnd(i * 5 + q)); return [cos(a) * r + 4 * sin(T * 8 + i), -h - sin(a) * r * 0.55 - 26 * k]; }, cols);
  return { tune, out };
};
