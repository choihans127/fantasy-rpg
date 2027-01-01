// 입체 그림에 함께 쓰는 모양: 둥근 덩어리, 꽃잎, 먼지와 파편, 짐승의 몸. bulk.js가 자기 부품에 합쳐 내보낸다. 좌표와 S는 bulk.js와 같다
export default (K, { limb }) => {
  const { sin, cos, min, max, floor, TAU, rnd, ease, nz } = K, PI = Math.PI;
  const pick = (c, k) => c[max(0, min(c.length - 1, floor(k * c.length)))];   // 어두운 것부터 적은 색 번호 목록에서 밝기 k(0~1)의 것
  const round = (u, n, lift = 0) => 0.52 - u * 0.42 - u * u * 0.18 + (n - 0.5) * 0.5 + lift;   // limb의 밝기: 왼쪽에서 빛을 받는다. n은 얼룩
  // 공이나 반구. [rx, ry, rz] 반지름, v0 아래쪽을 자르는 자리(0 온전한 공, 0.5 반구). skin(u, v, l): u 둘레 0~1, v 아래에서 위로 0~1, l 밝기 0~1
  const orb = (S, x, y, z, [rx, ry, rz], skin, v0 = 0, NA = 20, NB = 10) => { const at = (i, j) => { const a = i / NA * TAU, v = v0 + (1 - v0) * j / NB, b = (v - 0.5) * PI; return [x + cos(a) * cos(b) * rx, y + sin(a) * cos(b) * ry, z + sin(b) * rz, i / NA, v]; }, f = (u, v) => { const a = u * TAU, b = (v - 0.5) * PI, c = cos(b); return skin(u, v, 0.46 - cos(a) * c * 0.34 + sin(a) * c * 0.1 + sin(b) * 0.38); };
    for (let j = 0; j < NB; j++) for (let i = 0; i < NA; i++) { const p = at(i, j), q = at(i + 1, j), r = at(i, j + 1), s = at(i + 1, j + 1); S.tri(p, q, r, f); S.tri(q, r, s, f); } };
  // 가운데에서 a쪽으로 뻗는 꽃잎이나 잎. P(v) => [나간 거리, 높이], W(v) 반너비, cup 가장자리가 들린 높이. skin(u, v): u 가로 -1~1, v 길이 0~1
  const petal3 = (S, x, y, a, P, W, skin, cup = 0, n = 10) => { const C = cos(a), N = sin(a), R = []; for (let i = 0; i <= n; i++) { const v = i / n, [r, z] = P(v), w = W(v); R.push([-1, 0, 1].map(u => [x + C * r - N * w * u, y + N * r + C * w * u, z + cup * u * u, u, v])); } for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const p = R[i][j], q = R[i][j + 1], r = R[i + 1][j], s = R[i + 1][j + 1]; S.tri(p, q, r, skin); S.tri(q, r, s, skin); } };
  // 바닥에서 둥글게 퍼지는 먼지. r0에서 r1까지, c는 [밝은 색, 그늘]
  const puff = (S, t, t0, n, r0, r1, hi, size, c, q, life = 0.5) => { for (let i = 0; i < n; i++) { const k = (t - t0 - rnd(i + q) * 0.08) / (life * (0.7 + 0.5 * rnd(i * 3 + q))); if (k <= 0 || k >= 1) continue; const a = (i + rnd(i * 5 + q)) / n * TAU, r = r0 + (r1 - r0) * ease(k) * (0.7 + 0.4 * rnd(i * 7 + q)); S.ball(cos(a) * r, sin(a) * r, 2 + hi * k * rnd(i * 9 + q), size * (0.5 + 0.7 * rnd(i * 11 + q)) * sin(PI * min(1, 0.25 + k * 0.75)), c[0], c[1]); } };
  // 튀어 올랐다 떨어지는 파편. v 퍼지는 빠르기, U 솟는 빠르기, c 색 번호들
  const shards = (S, t, t0, n, v, U, size, c, q, z0 = 4) => { for (let i = 0; i < n; i++) { const a = rnd(i * 5 + q) * TAU, V = v * (0.4 + 0.8 * rnd(i * 3 + q)), T = t - t0, z = z0 + U * (0.4 + 0.7 * rnd(i * 7 + q)) * T - 210 * T * T; if (T <= 0 || z < 0) continue; S.ball(cos(a) * V * T, sin(a) * V * T, z, size * (0.5 + 0.8 * rnd(i * 11 + q)), c[i % c.length], c[(i + 1) % c.length]); } };
  // 짐승의 몸을 [앞뒤 f, 옆 s, 높이 h]로 적는다. m은 보는 쪽(1 오른쪽, -1 왼쪽), tilt는 앞이 들린 각도
  const body = (S, x, y, z, m, tilt = 0) => { const C = cos(tilt), N = sin(tilt), at = (f, s, h) => [x + m * (f * C - h * N), y + s, z + f * N + h * C], tri = (a, b, c, k) => S.tri([...at(...a), 0, 0], [...at(...b), 0, 0], [...at(...c), 0, 0], () => k);
    return { at, tri, tube: (pts, w, c, lift = 0, q = 0, eat = 0) => limb(S, 10, v => { const f = v * (pts.length - 1), i = min(pts.length - 2, floor(f)), k = f - i, s = k * k * (3 - 2 * k); return at(...pts[i].map((p, j) => p + (pts[i + 1][j] - p) * s)); }, v => { const f = v * (w.length - 1), i = min(w.length - 2, floor(f)); return w[i] + (w[i + 1] - w[i]) * (f - i); }, (u, v) => { const n = nz(u * 8 + q, v * 30 + q * 3); if (eat && nz(u * 14 + q, v * 40) < eat) return 0; return pick(c, 0.5 - u * m * 0.36 - u * 0.02 + (n - 0.5) * 0.45 + lift); }) }; };
  return { pick, round, orb, petal3, puff, shards, body };
};
