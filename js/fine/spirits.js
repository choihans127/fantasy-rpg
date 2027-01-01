// 정령 스킬의 입체 그림: 불의 정령(아홉 꼬리 불길), 바람의 정령(회오리와 제비), 땅의 정령(솟았다 무너지는 바위). 형식은 sea.js와 같고, reel('spirits/이름')으로 미리 그려 둔 것을 옮긴다
// 좌표는 bulk.js와 같다: 바닥 (gx, gy)와 높이 z. 캐릭터 사이에 서는 그림(mid)이라 적을 가리지 않는다
export default (B, K, { solid, mound }) => {
  const { sin, cos, abs, sqrt, hypot, floor, min, max, TAU, rnd, ease, cl, seg, nz } = K;
  const mix = (a, b, k) => a + (b - a) * k;
  // 길을 따라 휘는 통통한 줄기. P(v) => [gx, gy, z], W(v) 반너비. 색은 skin(u 가로 -1~1, v 길이 0~1)
  const limb = (S, n, P, W, skin) => { const R = []; for (let i = 0; i <= n; i++) { const v = i / n, a = P(max(0, v - 0.02)), b = P(min(1, v + 0.02)), p = P(v), dx = b[0] - a[0], dy = (b[1] - a[1]) / 2 - (b[2] - a[2]), L = hypot(dx, dy) || 1, w = W(v), row = []; for (const u of [-1, -0.5, 0, 0.5, 1]) row.push([p[0] - dy / L * w * u, p[1] + sqrt(1 - u * u) * w, p[2] - dx / L * w * u + sqrt(1 - u * u) * w * 0.5, u, v]); R.push(row); }
    for (let i = n - 1; i >= 0; i--) for (let j = 0; j < 4; j++) { const a = R[i][j], b = R[i][j + 1], c = R[i + 1][j], d = R[i + 1][j + 1]; S.tri(a, b, c, skin); S.tri(b, c, d, skin); } };

  /* ----- 불: 여우의 아홉 꼬리 -----  색 번호: 1 외곽선, 2 검붉은, 3 붉은, 4 주황, 5 밝은 주황, 6 노랑, 7 흰 불, 8 연기 그늘, 9 연기 */
  const BLAZE = ['#3a0a12', '#7a1614', '#c22e16', '#f05a1a', '#ff8e28', '#ffc84a', '#fff2b8', '#2c2028', '#4a3840'];
  const tails = (e, t) => solid(e, 'tails', -116, -131, 116, 50, BLAZE, S => {
    const R = e.rx / 48; for (let i = 0; i < 9; i++) { const s = (i - 4) / 4, d = abs(s) * 0.07, up = ease(seg(t, d - 0.06, d + 0.2)), die = seg(t, 0.52 + d, 1.02 + d * 0.6); if (up <= 0 || die >= 1) continue;
      const H = (88 - 34 * abs(s) ** 1.3 - (i % 2) * 15) * up, X = s * 54 * R, sway = sin(t * 7 + i * 1.3) * 5, back = (i % 2 ? 9 : -5) * (1 - abs(s)), q = i * 17;
      limb(S, 18, v => [X * sin(min(1, v * 1.15) * 1.5708) ** 1.5 * (1 - 0.3 * max(0, v - 0.55) ** 1.2 * 2) + sway * v * v + sin(v * 6.5 - t * 12 + i * 2) * 4.5 * v, back + 7 * (1 - v) * (1 - abs(s)), H * v], v => (0.3 + 12 * sin(3.1416 * min(1, v ** 0.8 * 0.84 + 0.16)) ** 0.9) * (1 - die * 0.5) * (0.5 + 0.5 * up), (u, v) => {
        const n = nz(u * 9 + q, v * 46 - t * 120), m = nz(u * 20 + q * 3, v * 90 - t * 170), a = abs(u + (n - 0.5) * (0.5 + v * 0.7)); if (a > 1.02 - v * 0.16 || m < die * 1.25 - (1 - v) * 0.25) return 0; if (die > 0 && m < die * 1.25 - (1 - v) * 0.25 + 0.07) return 3;
        const hot = 1 - a + (n - 0.5) * 0.75 + (v > 0.82 ? (v - 0.82) * 1.6 : 0) + (v < 0.2 ? (0.2 - v) * 2 : 0) - die * 0.3; return hot > 1.06 ? 7 : hot > 0.78 ? 6 : hot > 0.54 ? 5 : hot > 0.3 ? 4 : hot > 0.04 ? 3 : 2; }); }
    // 꼬리가 모이는 밑동의 불덩이들. 식으면서 연기가 되어 오른다
    for (let i = 0; i < 44; i++) { const a = rnd(i * 3) * TAU, r = e.rx * 0.62 * sqrt(rnd(i * 5)) * ease(seg(t, -0.04, 0.2)), k = seg(t, rnd(i * 7) * 0.25, 0.55 + rnd(i * 9) * 0.5), s = (2.5 + 5.5 * rnd(i * 11)) * sin(3.1416 * min(1, 0.25 + k * 0.75)); if (s < 0.5 || t < -0.02) continue; const hot = 1 - k - r / e.rx * 0.5 + rnd(i) * 0.2, z = 3 + 22 * k * k * (0.5 + rnd(i * 13)); S.ball(cos(a) * r, sin(a) * r + 4, z, s, hot > 0.75 ? 7 : hot > 0.5 ? 6 : hot > 0.25 ? 5 : hot > 0.05 ? 4 : 9, hot > 0.75 ? 6 : hot > 0.5 ? 5 : hot > 0.25 ? 4 : hot > 0.05 ? 3 : 8); }
    for (let i = 0; i < 46; i++) { const a = rnd(i * 5 + 2) * TAU, k = (t - rnd(i) * 0.3) / (0.5 + rnd(i * 3) * 0.5); if (k <= 0 || k >= 1) continue; const r = e.rx * (0.2 + 0.9 * k * rnd(i * 7)), z = (40 + 62 * rnd(i * 11)) * ease(k); S.ball(cos(a + k) * r, sin(a + k) * r, z, (0.7 + 1.5 * rnd(i * 13)) * (1 - k), k < 0.4 ? 7 : k < 0.7 ? 6 : 5); }   // 튀어 오르는 불티
  });

  /* ----- 바람: 회오리 -----  색 번호: 1 외곽선, 2 안쪽 어둠, 3 짙은 초록, 4 초록, 5 옅은 초록, 6 흰 바람, 7·8 잎, 9·10 제비 */
  const GALE = ['#0e2c2c', '#15403c', '#2a7462', '#4cae8c', '#96e4bc', '#effff4', '#3c8a30', '#a8e070', '#1c2444', '#5670b4'];
  const endOf = (e) => (e.of - 1) * 0.25;
  const twister = (e, t) => { const end = endOf(e), grow = ease(seg(t, -0.3, 0.06)), die = seg(t, end + 0.14, end + 0.6), H = 84 * grow, R = e.rx * 0.86 * (0.45 + 0.55 * grow) * (1 + die * 0.3); solid(e, 'twister', -124, -131, 124, 50, GALE, S => {
    const NV = 22, NU = 28, G = [], axis = (v) => [sin(v * 3.4 - t * 6.5) * 9 * v, cos(v * 2.7 - t * 5) * 7 * v], rad = (v) => R * (0.2 + 0.8 * v ** 1.25) * (1 + 0.07 * sin(v * 15 - t * 15)) + (v < 0.07 ? (0.07 - v) * 90 : 0);
    for (let j = 0; j <= NV; j++) { const v = j / NV, [ax, ay] = axis(v), r = rad(v), row = []; G.push(row); for (let i = 0; i <= NU; i++) { const a = i / NU * TAU; row.push([ax + cos(a) * r, ay + sin(a) * r, H * v, i / NU, v]); } }
    // 나선으로 감기는 띠. 띠 사이는 비어서 안쪽이 들여다보인다
    const skin = (front) => (u, v) => { const w = u * 4 + v * 5.2 + t * 7.5, f = w - floor(w), id = (floor(w) % 4 + 4) % 4, n = nz(u * 64 + v * 40 + t * 120, v * 54 + id * 9), m = nz(u * 128 + t * 240, v * 96 + 30), wide = 0.62 + 0.2 * (1 - v) + (n - 0.5) * 0.5 - die * 0.95; if (f > wide || (v > 0.94 && n > 0.5) || m < die * 0.8) return 0;
      if (!front) return f < 0.14 ? 4 : n > 0.62 ? 3 : 2; const k = f / wide, lit = 0.5 - 0.5 * cos((u - 0.18) * TAU * 1) ; if (k < 0.16) return 6; if (k > 0.92) return 3; const c = (1 - k) * 0.7 + lit * 0.55 + (n - 0.5) * 1.1; return c > 0.92 ? 6 : c > 0.62 ? 5 : c > 0.3 ? 4 : 3; };
    const F = skin(1), I = skin(0); for (let j = NV - 1; j >= 0; j--) for (let i = 0; i < NU; i++) { const f = i < NU / 2 ? F : I, p = G[j][i], q = G[j][i + 1], r = G[j + 1][i], s = G[j + 1][i + 1]; S.tri(p, q, r, f); S.tri(q, r, s, f); }
    for (let i = 0; i < 30; i++) { const a = rnd(i * 3) * TAU + t * (9 + 3 * rnd(i)), k = (t * 0.9 + rnd(i * 7)) % 1, r = R * 0.45 + 14 * rnd(i * 5) + 8, o = grow * (1 - die) * (1 - k); S.ball(cos(a) * r, sin(a) * r, k * k * 20, (1.2 + 2.6 * rnd(i * 11)) * o, 6, 5); }   // 밑동에서 이는 먼지
    for (let i = 0; i < 22; i++) { const v = (rnd(i * 5) + t * 0.35) % 1, a = rnd(i) * TAU + t * (8 - v * 3), r = rad(v) * 1.12 + 3 + die * 22, [ax, ay] = axis(v), x = ax + cos(a) * r, y = ay + sin(a) * r, z = H * v, s = 2.5 * (1 - die) * grow, w = t * 14 + i; if (s < 0.6) continue; const c = i % 2 ? 7 : 8; S.tri([x - cos(w) * s * 1.6, y, z - sin(w) * s, 0, 0], [x + sin(w) * s * 0.6, y, z - cos(w) * s * 0.6, 0, 0], [x + cos(w) * s * 1.6, y, z + sin(w) * s, 0, 0], () => c); S.tri([x - cos(w) * s * 1.6, y, z - sin(w) * s, 0, 0], [x - sin(w) * s * 0.6, y, z + cos(w) * s * 0.6, 0, 0], [x + cos(w) * s * 1.6, y, z + sin(w) * s, 0, 0], () => c === 7 ? 8 : 7); }   // 휘말린 잎
    // 회오리를 감고 오르는 제비와 꽁무니의 바람
    const way = (t) => { const k = seg(t, -0.2, end + 0.5), a = 2.4 - k * (4.6 + end * 5), r = R * (0.7 + 0.5 * k) + 13, z = 16 + 78 * k; return [cos(a) * r, sin(a) * r, z]; }; if (t > -0.15 && die < 0.9) { const p = way(t), q = way(t - 0.03), d = [p[0] - q[0], p[1] - q[1], p[2] - q[2]], L = hypot(...d) || 1, f = d.map(v => v / L), side = [-f[1], f[0]], Q = hypot(...side) || 1, sx = side[0] / Q, sy = side[1] / Q, at = (a, b, c) => [p[0] + f[0] * a + sx * b, p[1] + f[1] * a + sy * b, p[2] + f[2] * a + c, 0, 0], flap = 5 * sin(t * 24);
      for (let j = 12; j > 0; j--) { const [x, y, z] = way(t - j * 0.016); S.ball(x, y, z, 2.4 * (1 - j / 13), 6, 5); }
      for (const m of [-1, 1]) { S.tri(at(7, 0, 0), at(-3, 0, 0), at(-6, m * 17, 4 + flap), () => 9); S.tri(at(7, 0, 0), at(2, m * 9, 4 + flap * 0.5), at(-6, m * 17, 4 + flap), () => 10); S.tri(at(-3, m, 0), at(-5, 0, 0), at(-15, m * 5, 0), () => 9); } S.ball(...at(6, 0, 1).slice(0, 3), 2.7, 9); S.ball(...at(2, 0, 0).slice(0, 3), 2.4, 6, 9); }
  }); };

  /* ----- 땅: 솟았다 무너지는 바위 -----  색 번호: 1 외곽선, 2~6 어두운 면부터 밝은 면, 7·8 이끼, 9 흙먼지, 10 먼지의 그늘, 11 금빛 금 */
  const CRAG = ['#20161a', '#3e2c2c', '#5e4438', '#866248', '#b48c60', '#dcbc88', '#4c8434', '#9cd05c', '#d8c4a0', '#a08868', '#ffd870'];
  // 모난 기둥 한 토막. z0~z1 높이, r0~r1 반지름, [lx, ly] 높이 1마다 기우는 거리, [ox, oy, oz] 옮긴 거리. 바닥 아래는 그리지 않는다
  const LIT = [-0.93, 0.36];   // 왼쪽 앞에서 오는 빛
  const block = (S, x, y, z0, z1, r0, r1, lx, ly, q, [ox, oy, oz], top, glow) => { const n = 6, at = (i, z, r) => { const a = (i % n + 0.5 * rnd(q + i % n)) / n * TAU + q, k = r * (0.82 + 0.36 * rnd(q * 3 + i % n)); return [x + ox + lx * z + cos(a) * k, y + oy + ly * z + sin(a) * k, z + oz]; }, cut = (i) => top ? (rnd(q + i % n * 5) - 0.5) * r0 * 0.9 + cos(i / n * TAU + q) * r1 * 0.5 : 0;
    const A = [], C = []; for (let i = 0; i <= n; i++) { A.push(at(i, z0, r0)); const c = at(i, z1, r1); c[2] += cut(i); C.push(c); } const V = (p, u) => [p[0], p[1], p[2], u, p[2]];
    for (let i = 0; i < n; i++) { const mx = (A[i][1] - A[i + 1][1]), my = (A[i + 1][0] - A[i][0]), L = hypot(mx, my) || 1, l = -(mx * LIT[0] + my * LIT[1]) / L, b = l > 0.72 ? 6 : l > 0.35 ? 5 : l > -0.1 ? 4 : l > -0.55 ? 3 : 2, skin = (u, v) => { if (v < 0) return 0; const m = nz(u * 16 + q * 7 + i * 9, v * 1.5 + q * 5), c = nz(u * 9 + i * 13 + q, v * 0.8 + 40); if (glow > 0 && abs(c - 0.5) < 0.028 * glow) return 11; return u < 0.07 ? min(6, b + 1) : m < 0.34 ? max(2, b - 1) : m > 0.84 ? min(6, b + 1) : b; }; S.tri(V(A[i], 0), V(A[i + 1], 1), V(C[i], 0), skin); S.tri(V(A[i + 1], 1), V(C[i], 0), V(C[i + 1], 1), skin); }
    const m = [0, 0, 0]; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) m[k] += C[i][k] / n; const cap = (u, v) => v < 0 ? 0 : top ? nz(u * 21 + q * 9, v * 2 + u * 30) > 0.42 ? 8 : 7 : nz(u * 15 + q, v * 3) > 0.5 ? 6 : 5; for (let i = 0; i < n; i++) S.tri(V(C[i], 0), V(C[i + 1], 1), V(m, 0.5), cap); };
  // [가로, 세로(범위에 대한 비율), 높이, 반지름, 솟는 때]. 가운데의 큰 바위와 둘레의 바위
  const ROCKS = [[0, -0.34, 84, 15, 0], [-0.42, -0.3, 60, 11.5, 0.03], [0.42, -0.26, 66, 12, 0.02], [-0.8, -0.02, 42, 9.5, 0.07], [0.82, 0.04, 46, 10, 0.06], [-0.2, -0.72, 52, 11, 0.06], [0.3, -0.72, 46, 10, 0.08], [-0.98, 0.34, 24, 7, 0.11], [1, 0.4, 22, 7, 0.12], [-0.55, 0.72, 17, 6, 0.1], [0.6, 0.76, 19, 6.5, 0.11], [0.04, 0.9, 13, 5.5, 0.13]];
  const crags = (e, t) => solid(e, 'crags', -124, -131, 124, 60, CRAG, S => {
    ROCKS.forEach(([X, Y, h, r, d], i) => { const x = X * e.rx, y = Y * e.rx, T = t - d, up = T < 0.1 ? cl(T / 0.1) ** 0.6 * 1.12 : 1.12 - 0.12 * seg(T, 0.1, 0.18), die = t - 0.82 - rnd(i * 7) * 0.16; if (T <= 0 || die > 0.75) return; const lx = X * 0.34, ly = Y * 0.3, q = i * 1.7 + 1, glow = (1 - seg(T, 0.1, 0.5)) + seg(die, -0.2, 0) * 0.8, shake = die > -0.16 && die < 0 ? sin(t * 90 + i) * 0.9 : 0;
      for (let s = 0; s < 3; s++) { const a = [0, 0.42, 0.74, 1][s], b = [0, 0.42, 0.74, 1][s + 1], R = (v) => r * (1 - v * 0.62); let o = [shake, 0, -h * (1 - up)]; if (die > 0) { const z = a * h, D = max(0, die - (2 - s) * 0.05), fall = 210 * D * D, drop = min(fall, z), sink = max(0, fall - z); o = [(X || rnd(i + s) - 0.5) * (0.6 + s) * 26 * D, (rnd(i * 3 + s) * 0.9 + 0.2) * (s + 0.3) * 24 * D, -drop - sink * 0.55]; }
        block(S, x, y, a * h - 0.5, b * h, R(a), R(b), lx, ly, q + (die > 0 ? 0 : 0), o, s === 2, glow); } });
    // 솟을 때와 무너질 때 뿜는 흙먼지, 튀는 돌
    for (const [t0, n, w, hi] of [[0, 46, 1.15, 17], [0.92, 40, 1.05, 15]]) for (let i = 0; i < n; i++) { const k = (t - t0 - rnd(i) * 0.1) / (0.45 + 0.3 * rnd(i * 3)); if (k <= 0 || k >= 1) continue; const a = (i + rnd(i * 5)) / n * TAU, r = e.rx * (0.5 + (w - 0.5) * ease(k)) * (0.75 + 0.35 * rnd(i * 7)); S.ball(cos(a) * r, sin(a) * r, 2 + hi * k * rnd(i * 9), (3 + 4.6 * rnd(i * 11)) * sin(3.1416 * min(1, 0.22 + k * 0.78)), 9, 10); }
    for (let i = 0; i < 34; i++) { const a = rnd(i * 5 + 1) * TAU, v = e.rx * (0.8 + 1.1 * rnd(i * 3)), U = 110 + 150 * rnd(i * 7), T = t - 0.02 - 0.05 * rnd(i), z = U * T - 210 * T * T; if (T <= 0 || z < 0) continue; S.ball(cos(a) * v * T * 1.1, sin(a) * v * T * 1.1, z, 1 + 2 * rnd(i * 11), i % 3 ? 5 : 6, 3); }
  });
  return {
    fire: { parts: { tails: { c: BLAZE, from: () => -0.06, to: () => 1.2, draw: tails } } },
    wind: { parts: { twister: { c: GALE, from: () => -0.3, to: e => endOf(e) + 0.6, draw: twister } } },
    earth: { parts: { crags: { c: CRAG, from: () => 0, to: () => 1.75, draw: crags } } },
  };
};
