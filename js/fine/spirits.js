// 정령 스킬의 입체 그림: 물의 정령(고래와 물기둥), 바람의 정령(회오리와 제비), 땅의 정령(솟았다 무너지는 바위). 형식은 sea.js와 같고, reel('spirits/이름+단계')로 미리 그려 둔 것을 옮긴다. 불의 정령은 drawn.js에 있다
// 정령이 자라는 단계(form: 0 정령, 1 상급, 2 정령왕. js/game.js의 formOf)마다 더 크고 화려해진다. 땅의 정령은 상급부터 배우니 0이 없다
// 좌표는 bulk.js와 같다: 바닥 (gx, gy)와 높이 z. 캐릭터 사이에 서는 그림(mid)이라 적을 가리지 않는다
export default (B, K, { solid, geyser, fluke, limb, block, fowl }) => {
  const { sin, cos, abs, sqrt, hypot, floor, min, max, TAU, rnd, ease, cl, seg, nz } = K;
  const mix = (a, b, k) => a + (b - a) * k;

  /* ----- 바람: 회오리 -----  색 번호: 1 외곽선, 2 안쪽 어둠, 3 짙은 초록, 4 초록, 5 옅은 초록, 6 흰 바람, 7·8 잎, 9·10 제비 */
  const GALE = ['#0e2c2c', '#15403c', '#2a7462', '#4cae8c', '#96e4bc', '#effff4', '#3c8a30', '#a8e070', '#1c2444', '#5670b4', '#ffd870'];
  // H 높이, R 너비, dust 먼지 수, leaf 잎 수, bird 제비 수, kids 곁의 작은 회오리 수
  const WIND = [{ H: 54, R: 0.56, dust: 14, leaf: 7, bird: 0, kids: 0 }, { H: 84, R: 0.86, dust: 30, leaf: 22, bird: 1, kids: 0 }, { H: 89, R: 0.9, dust: 40, leaf: 30, bird: 3, kids: 3 }];
  const endOf = (e) => (e.of - 1) * 0.25;
  const twister = (form) => (e, t) => { const A = WIND[form], end = endOf(e), grow = ease(seg(t, -0.3, 0.06)), die = seg(t, end + 0.14, end + 0.6), H = A.H * grow, R = e.rx * A.R * (0.45 + 0.55 * grow) * (1 + die * 0.3); solid(e, 'twister', -124, -143, 124, 50, GALE, S => {
    const axis = (v) => [sin(v * 3.4 - t * 6.5) * 9 * v, cos(v * 2.7 - t * 5) * 7 * v], rad = (v) => R * (0.2 + 0.8 * v ** 1.25) * (1 + 0.07 * sin(v * 15 - t * 15)) + (v < 0.07 ? (0.07 - v) * 90 : 0);
    // 나선으로 감기는 띠. 띠 사이는 비어서 안쪽이 들여다보인다
    const skin = (front) => (u, v) => { const w = u * 4 + v * 5.2 + t * 7.5, f = w - floor(w), id = (floor(w) % 4 + 4) % 4, n = nz(u * 64 + v * 40 + t * 120, v * 54 + id * 9), m = nz(u * 128 + t * 240, v * 96 + 30), wide = 0.62 + 0.2 * (1 - v) + (n - 0.5) * 0.5 - die * 0.95; if (f > wide || (v > 0.94 && n > 0.5) || m < die * 0.8) return 0;
      if (!front) return f < 0.14 ? 4 : n > 0.62 ? 3 : 2; const k = f / wide, lit = 0.5 - 0.5 * cos((u - 0.18) * TAU * 1) ; if (k < 0.16) return 6; if (k > 0.92) return 3; const c = (1 - k) * 0.7 + lit * 0.55 + (n - 0.5) * 1.1; return c > 0.92 ? 6 : c > 0.62 ? 5 : c > 0.3 ? 4 : 3; };
    const funnel = (X, Y, k, NV, NU) => { const G = [], F = skin(1), I = skin(0); for (let j = 0; j <= NV; j++) { const v = j / NV, [ax, ay] = axis(v), r = rad(v) * k, row = []; G.push(row); for (let i = 0; i <= NU; i++) { const a = i / NU * TAU; row.push([X + ax * k + cos(a) * r, Y + ay * k + sin(a) * r, H * v * k, i / NU, v]); } }
      for (let j = NV - 1; j >= 0; j--) for (let i = 0; i < NU; i++) { const f = i < NU / 2 ? F : I, p = G[j][i], q = G[j][i + 1], r = G[j + 1][i], s = G[j + 1][i + 1]; S.tri(p, q, r, f); S.tri(q, r, s, f); } };
    funnel(0, 0, 1, 22, 28); for (let i = 0; i < A.kids; i++) { const a = i / A.kids * TAU + t * 2.6, r = e.rx * (0.98 + 0.2 * die); funnel(cos(a) * r, sin(a) * r, 0.36, 12, 18); }   // 정령왕: 둘레를 도는 작은 회오리
    for (let i = 0; i < A.dust; i++) { const a = rnd(i * 3) * TAU + t * (9 + 3 * rnd(i)), k = (t * 0.9 + rnd(i * 7)) % 1, r = R * 0.45 + 14 * rnd(i * 5) + 8, o = grow * (1 - die) * (1 - k); S.ball(cos(a) * r, sin(a) * r, k * k * 20, (1.2 + 2.6 * rnd(i * 11)) * o, 6, 5); }   // 밑동에서 이는 먼지
    for (let i = 0; i < A.leaf; i++) { const v = (rnd(i * 5) + t * 0.35) % 1, a = rnd(i) * TAU + t * (8 - v * 3), r = rad(v) * 1.12 + 3 + die * 22, [ax, ay] = axis(v), x = ax + cos(a) * r, y = ay + sin(a) * r, z = H * v, s = 2.5 * (1 - die) * grow, w = t * 14 + i; if (s < 0.6) continue; const c = form > 1 && i % 3 === 0 ? 11 : i % 2 ? 7 : 8; S.tri([x - cos(w) * s * 1.6, y, z - sin(w) * s, 0, 0], [x + sin(w) * s * 0.6, y, z - cos(w) * s * 0.6, 0, 0], [x + cos(w) * s * 1.6, y, z + sin(w) * s, 0, 0], () => c); S.tri([x - cos(w) * s * 1.6, y, z - sin(w) * s, 0, 0], [x - sin(w) * s * 0.6, y, z + cos(w) * s * 0.6, 0, 0], [x + cos(w) * s * 1.6, y, z + sin(w) * s, 0, 0], () => c === 7 ? 8 : 7); }   // 휘말린 잎
    // 회오리를 감고 오르는 제비와 꽁무니의 바람
    for (let n = 0; n < A.bird; n++) { const way = (t) => { const k = seg(t, -0.2, end + 0.5), a = 2.4 + n * 2.1 - k * (4.6 + end * 5), r = R * (0.7 + 0.5 * k) + 13, z = 16 + n * 9 + (A.H - 8 - n * 9) * k; return [cos(a) * r, sin(a) * r, z]; }; if (t > -0.15 && die < 0.9) { const p = way(t), q = way(t - 0.03), d = [p[0] - q[0], p[1] - q[1], p[2] - q[2]], L = hypot(...d) || 1, f = d.map(v => v / L), side = [-f[1], f[0]], Q = hypot(...side) || 1, sx = side[0] / Q, sy = side[1] / Q, hd = Math.atan2(f[1], f[0]);
      for (let j = 12; j > 0; j--) { const [x, y, z] = way(t - j * 0.016); S.ball(x, y, z, 2.4 * (1 - j / 13), 6, 5); }
      fowl(S, 'swallow', { x: p[0], y: p[1], z: p[2], s: 1.05, yaw: hd, tilt: 0.35, bank: 0.3, flap: 0.3 + 0.7 * sin(t * 24), t, look: { body: [9, 9, 9, 10, 10, 6], wing: [1, 9, 9, 10, 10, 6], tip: 1, belly: [5, 6, 6], beak: [1, 11], eye: 11, crest: [9, 10, 6] } }); } }
  }); };

  /* ----- 땅: 솟았다 무너지는 바위 -----  색 번호: 1 외곽선, 2~6 어두운 면부터 밝은 면, 7·8 이끼, 9 흙먼지, 10 먼지의 그늘, 11~13 금빛 금과 수정 */
  const CRAG = ['#20161a', '#3e2c2c', '#5e4438', '#866248', '#b48c60', '#dcbc88', '#4c8434', '#9cd05c', '#d8c4a0', '#a08868', '#ffc848', '#c07a1c', '#fff2b0'];
  // [가로, 세로(범위에 대한 비율), 높이, 반지름, 솟는 때]. 가운데의 큰 바위와 둘레의 바위
  const ROCKS = [[0, -0.34, 84, 15, 0], [-0.42, -0.3, 60, 11.5, 0.03], [0.42, -0.26, 66, 12, 0.02], [-0.8, -0.02, 42, 9.5, 0.07], [0.82, 0.04, 46, 10, 0.06], [-0.2, -0.72, 52, 11, 0.06], [0.3, -0.72, 46, 10, 0.08], [-0.98, 0.34, 24, 7, 0.11], [1, 0.4, 22, 7, 0.12], [-0.55, 0.72, 17, 6, 0.1], [0.6, 0.76, 19, 6.5, 0.11], [0.04, 0.9, 13, 5.5, 0.13]];
  // 정령왕: 더 높은 바위와 사이사이의 금빛 수정(끝의 1)
  const KINGS = [...ROCKS.map(([x, y, h, r, d]) => [x * 1.06, y, h * (h > 50 ? 1.17 : 1.25), r * 1.12, d]), [-0.24, 0.02, 44, 5.5, 0.16, 1], [0.24, -0.02, 50, 6, 0.14, 1], [-0.66, 0.26, 34, 5, 0.18, 1], [0.68, 0.32, 36, 5, 0.17, 1], [-0.62, -0.62, 62, 6.5, 0.15, 1], [0.66, -0.62, 66, 6.5, 0.16, 1], [-1.14, 0.06, 30, 5, 0.2, 1], [1.16, 0.12, 32, 5, 0.2, 1]];
  const crags = (form) => (e, t) => solid(e, 'crags', -124, -131, 124, 60, CRAG, S => {
    (form > 1 ? KINGS : ROCKS).forEach(([X, Y, h, r, d, gem], i) => { const x = X * e.rx, y = Y * e.rx, T = t - d, up = T < 0.1 ? cl(T / 0.1) ** 0.6 * 1.12 : 1.12 - 0.12 * seg(T, 0.1, 0.18), die = t - 0.82 - rnd(i * 7) * 0.16; if (T <= 0 || die > 0.75) return; const lx = X * 0.34, ly = Y * 0.3, q = i * 1.7 + 1, glow = (1 - seg(T, 0.1, 0.5)) + seg(die, -0.2, 0) * 0.8, shake = die > -0.16 && die < 0 ? sin(t * 90 + i) * 0.9 : 0;
      for (let s = 0; s < 3; s++) { const a = [0, 0.42, 0.74, 1][s], b = [0, 0.42, 0.74, 1][s + 1], R = (v) => r * (1 - v * 0.62); let o = [shake, 0, -h * (1 - up)]; if (die > 0) { const z = a * h, D = max(0, die - (2 - s) * 0.05), fall = 210 * D * D, drop = min(fall, z), sink = max(0, fall - z); o = [(X || rnd(i + s) - 0.5) * (0.6 + s) * 26 * D, (rnd(i * 3 + s) * 0.9 + 0.2) * (s + 0.3) * 24 * D, -drop - sink * 0.55]; }
        block(S, x, y, a * h - 0.5, b * h, R(a), R(b), lx, ly, q + (die > 0 ? 0 : 0), o, gem ? 2 : s === 2, glow); } });
    // 솟을 때와 무너질 때 뿜는 흙먼지, 튀는 돌
    for (const [t0, n, w, hi] of [[0, 46, 1.15, 17], [0.92, 40, 1.05, 15]]) for (let i = 0; i < n; i++) { const k = (t - t0 - rnd(i) * 0.1) / (0.45 + 0.3 * rnd(i * 3)); if (k <= 0 || k >= 1) continue; const a = (i + rnd(i * 5)) / n * TAU, r = e.rx * (0.5 + (w - 0.5) * ease(k)) * (0.75 + 0.35 * rnd(i * 7)); S.ball(cos(a) * r, sin(a) * r, 2 + hi * k * rnd(i * 9), (3 + 4.6 * rnd(i * 11)) * sin(3.1416 * min(1, 0.22 + k * 0.78)), 9, 10); }
    for (let i = 0; i < 34; i++) { const a = rnd(i * 5 + 1) * TAU, v = e.rx * (0.8 + 1.1 * rnd(i * 3)), U = 110 + 150 * rnd(i * 7), T = t - 0.02 - 0.05 * rnd(i), z = U * T - 210 * T * T; if (T <= 0 || z < 0) continue; S.ball(cos(a) * v * T * 1.1, sin(a) * v * T * 1.1, z, 1 + 2 * rnd(i * 11), i % 3 ? 5 : 6, 3); }
  });

  /* ----- 물: 고래 -----  색 번호는 bulk.js의 파도와 같다(9~11은 고래의 몸). 쓴 캐릭터의 뒤에 선다 */
  const DEEP = ['#0c2048', '#143c7c', '#1c559c', '#2f86d4', '#58b0f0', '#9adcfc', '#84b4e4', '#f2fcff', '#14244e', '#24407c', '#3a62a8'];
  const SPOUTS = [{ h: 46, R: 22, n: 7, t: 0 }, { h: 76, R: 36, n: 12, t: 0.56, w: 32, up: 58 }, { h: 88, R: 48, n: 16, t: 0.56, w: 44, up: 72, ring: 9 }], SLAP = 0.56;   // h 물기둥의 높이, w·up 고래 꼬리의 너비와 높이, ring 둘레의 물줄기 수
  const whale = (form) => (e, t) => { const A = SPOUTS[form]; solid(e, 'whale', -124, -143, 124, 50, DEEP, S => {
    if (A.w) { geyser(S, { gy: -4, t, R: A.R * 0.8, h: 24 + form * 4, n: 9, life: 0.45, q: 2 }); fluke(S, { gy: -6, h: A.up * ease(seg(t, 0.02, 0.36)), w: A.w, slap: seg(t, SLAP - 0.16, SLAP + 0.02) ** 2, t, o: t < SLAP + 0.04 }); }
    geyser(S, { gy: -4, t: t - A.t, R: A.R, h: A.h, n: A.n, life: 0.8, q: 6 });
    for (let i = 0; i < (A.ring || 0); i++) { const a = i / A.ring * TAU + 0.3, d = SLAP + 0.06 + i * 0.03; geyser(S, { gx: cos(a) * e.rx * 1.12, gy: sin(a) * e.rx * 1.12, t: t - d, R: 11, h: 40, n: 4, life: 0.5, q: i * 5 + 3 }); }   // 정령왕: 둘레에서 차례로 솟는 물줄기
  }); };
  const made = {}; for (const f of [0, 1, 2]) Object.assign(made, {
    ['water' + f]: { parts: { whale: { c: DEEP, from: () => 0, to: () => SPOUTS[f].t + 1.2, draw: whale(f) } } },
    ['wind' + f]: { parts: { twister: { c: GALE, from: () => -0.3, to: e => endOf(e) + 0.6, draw: twister(f) } } },
    ['earth' + f]: { parts: { crags: { c: CRAG, from: () => 0, to: () => 1.75, draw: crags(f) } } },
  }); return made;
};
