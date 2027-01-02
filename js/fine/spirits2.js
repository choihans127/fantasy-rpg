// 정령술사 3차·4차의 입체 그림: 정령 합창(꼬여 오르는 네 색의 줄기), 뿌리 깊은 분노(거대한 뿌리), 정령 행진(달려가는 네 짐승), 네 왕의 강림(떨어지는 왕관과 네 기둥). 형식은 spirits.js와 같다
// 여러 번 맞는 스킬은 첫 타격의 그림 하나가 끝까지 잇는다(e.of가 타격 수)
export default (B, K, { solid, geyser, limb, block, pick, round, puff, shards, beast, finned, fowl, tortoise }) => {
  const { sin, cos, abs, sqrt, floor, min, max, TAU, rnd, ease, cl, seg, nz } = K, PI = Math.PI;
  // 네 원소를 한 도화지에 함께 쓰는 색: 1 외곽선, 2~8 물(bulk.js와 같다), 9~11 고래의 몸, 12~17 불, 18~22 바람, 23~27 땅, 28·29 이끼, 30·31 흙먼지, 32~36 금, 37 흰빛
  const ALL = ['#141026', '#143c7c', '#1c559c', '#2f86d4', '#58b0f0', '#9adcfc', '#84b4e4', '#f2fcff', '#14244e', '#24407c', '#3a62a8', '#7a1614', '#c22e16', '#f05a1a', '#ff8e28', '#ffc84a', '#fff2b8', '#15403c', '#2a7462', '#4cae8c', '#96e4bc', '#effff4', '#4a2e24', '#70503a', '#9a744a', '#c89c64', '#ecd098', '#4c8434', '#9cd05c', '#d8c4a0', '#a08868', '#6a3c10', '#b06c18', '#eaa02c', '#ffd45c', '#fff4c0', '#ffffff'];
  const HUES = [[12, 13, 14, 15, 16, 17], [2, 3, 4, 5, 6, 8], [18, 19, 20, 21, 22, 22], [23, 24, 25, 26, 27, 36]], GOLD = [32, 33, 34, 35, 36, 37], ROCK = [0, 1, 23, 23, 24, 25, 26, 28, 29, 30, 31, 35, 33, 36];

  /* ----- 정령 합창: 한 번 맞을 때마다 네 색의 줄기가 하나씩 솟아 꼬이고, 마지막에 꽃처럼 벌어진다 ----- */
  const GAP = 0.35, last = (e) => (e.of - 1) * GAP;
  const choir = (e, t) => solid(e, 'choir', -128, -140, 128, 58, ALL, S => { const L = last(e), open = ease(seg(t, L - 0.04, L + 0.3)), die = seg(t, L + 0.3, L + 0.8);
    for (let i = 0; i < 4; i++) { const T = t - i * GAP, up = ease(seg(T, -0.12, 0.2)); if (up <= 0) continue; const H = 104 * up, a0 = i * TAU / 4 + t * 2.6, c = HUES[i], beat = (v) => { let s = 0; for (let n = i; n < e.of; n++) { const d = (v - (t - n * GAP) * 2.6) / 0.11; s += t > n * GAP - 0.05 ? Math.exp(-d * d) : 0; } return s; };
      const way = (o) => (v) => { const a = a0 + o + v * (7.6 - open * 3.4), r = e.rx * (0.72 * (1 - v) ** 1.3 + 0.17 + 0.05 * sin(v * 9 - t * 9)) + open * v ** 2 * 58; return [cos(a) * r, sin(a) * r, H * (v - open * 0.42 * v ** 3.2)]; };
      const P = way(0); for (const [o, w, q] of [[0, 8.6, 0], [0.5, 3.2, 50], [-0.42, 2.4, 90]]) limb(S, 40, way(o), v => w * min(1, v * 6 + 0.12) * (1 - v) ** 0.45 * (1 + 0.75 * beat(v)) * (1 - die * 0.4) * (0.4 + 0.6 * up) + 0.3, (u, v) => { const n = nz(u * 10 + i * 31 + q, v * 120 - t * 110), m = nz(u * 18 + i * 17 + q, v * 70 - t * 60); if (die > 0 && m < die * 1.2 - (1 - v) * 0.15) return 0; if (abs(u) > 0.8 + 0.34 * n) return 0; return pick(c, round(u, n, beat(v) * 0.4 + open * v * 0.12 - (q ? 0.08 : 0))); });   // 굵은 가닥과 곁의 가는 두 가닥
      if (die < 1) { const [x, y, z] = P(1), r = (7 + 2 * sin(t * 20 + i)) * up * (1 - die); S.ball(x, y, z, r, c[4], c[3]); S.ball(x - 1, y + 2, z + 1, r * 0.55, 37, c[5]); }   // 줄기 끝에서 노래하는 정령
      for (let j = 0; j < 12; j++) { const k = (t * 0.9 + rnd(i * 20 + j)) % 1, [x, y, z] = P(k), a = rnd(j * 3 + i) * TAU, r = 11 + 9 * k; S.ball(x + cos(a) * r, y + sin(a) * r, z, 1.9 * (1 - k * 0.5) * up * (1 - die), c[5], c[4]); } }
    for (let n = 0; n < e.of; n++) { const c = HUES[n % 4]; puff(S, t, n * GAP, 26, e.rx * 0.35, e.rx * 1.12, 16, 5, n < 4 ? [c[4], c[3]] : [36, 35], n * 9); }
    for (const c of HUES) shards(S, t, L, 9, 120, 190, 2.6, [c[3], c[4], c[5]], c[0], 60);
  });

  /* ----- 뿌리 깊은 분노: 땅을 뚫고 솟은 뿌리들이 휘감아 내리친다 -----  색 번호: 1 외곽선, 2~6 나무껍질, 7~10 잎, 11 틈의 빛, 12·13 흙, 14~16 꽃 */
  const ROOT = ['#120c0a', '#2e1c14', '#4c3020', '#70492a', '#9c7040', '#cca25e', '#1f5220', '#3f8a2c', '#7cc440', '#c8f06a', '#f4ffb4', '#7a5638', '#54382a', '#d0487c', '#ff9ac0', '#fff0c0'];
  // [둘레의 각도, 나온 자리, 높이, 굵기, 솟는 때, 안으로 굽은 정도]
  const ROOTS = [[-1.57, 0.5, 112, 11, 0, 0.3], [-2.4, 0.72, 92, 9.5, 0.03, 0.9], [-0.74, 0.72, 98, 9.5, 0.02, 0.9], [-2.95, 0.95, 66, 8, 0.06, 1.1], [-0.2, 0.95, 70, 8, 0.05, 1.1], [2.65, 0.98, 46, 6.5, 0.09, 1.2], [0.5, 0.98, 48, 6.5, 0.08, 1.2], [2, 0.95, 30, 5.5, 0.11, 1.1], [1.12, 0.95, 32, 5.5, 0.12, 1.1], [-1.2, 0.95, 74, 7, 0.05, -0.5], [-1.95, 0.95, 70, 7, 0.07, -0.5]];
  const roots = (e, t) => solid(e, 'roots', -140, -143, 140, 62, ROOT, S => {
    ROOTS.forEach(([a, r, h, w, d, bend], i) => { const up = ease(seg(t, d - 0.04, d + 0.16)), slam = ease(seg(t, 0.2 + d, 0.42 + d)) * (bend > 0.5 ? 1 : 0.15), die = seg(t, 1.05 + d, 1.6 + d); if (up <= 0 || die >= 1) return; const H = h * up * (1 - die * 0.35), C = cos(a), N = sin(a), q = i * 23, side = i % 2 ? 1 : -1;
      const P = (v) => { const s = v * v, in_ = bend * s * (0.55 + 0.5 * slam), k = e.rx * r * (1 - in_) + sin(v * 7 + i) * 4 * v, curl = sin(v * 5 + t * 3 * (1 - slam) + i) * 9 * v * side; return [C * k - N * curl, N * k + C * curl, H * (sin(min(1, v * 1.02) * (1.57 + slam * 1.05 * min(1, bend))) * (1 - 0.12 * v))]; }, W = (v) => w * (1 - v) ** 0.62 * (1 + 0.12 * sin(v * 24 + i)) * (0.4 + 0.6 * up) + 0.7;
      limb(S, 24, P, W, (u, v) => { const n = nz(u * 13 + q, v * 22), m = nz(u * 26 + q, v * 9 + 40), g = nz(u * 7 + q + 30, v * 34); if (die > 0 && nz(u * 20 + q, v * 60) < die * 1.2 - (1 - v) * 0.2) return 0; if (abs(g - 0.5) < 0.02 * (1 - seg(t, 0.5, 1.1)) + 0.004 && abs(u) < 0.7) return 11; if (n > 0.8 && v > 0.15) return u < 0 ? 9 : 8; const k = 0.5 - u * 0.5 + (m - 0.5) * 0.9; return k > 0.86 ? 6 : k > 0.62 ? 5 : k > 0.38 ? 4 : k > 0.14 ? 3 : 2; });
      for (let j = 1; j < 9; j++) { const v = j / 9.5, [x, y, z] = P(v), ww = W(v), m = j % 2 ? 1 : -1, s = (4.5 + ww * 0.55) * up * (1 - die); if (v > 0.9 || z < 3) continue;   // 가시와 잎
        S.tri([x + m * ww * 0.6, y + 1, z - 2, 0, 0], [x + m * ww * 0.6, y + 1, z + 3, 0, 0], [x + m * (ww + s), y + 1, z + 4, 0, 0], () => m < 0 ? 6 : 4); if (j % 3 === i % 3) { const L = s * 1.5, X = x + m * ww * 0.7; S.tri([X, y + ww, z, 0, 0], [X + m * L * 0.5, y + ww, z - L * 0.12, 0, 0], [X + m * L * 1.3, y + ww, z + L * 0.5, 0, 0], () => 8); S.tri([X, y + ww, z, 0, 0], [X + m * L * 0.45, y + ww, z + L * 0.55, 0, 0], [X + m * L * 1.3, y + ww, z + L * 0.5, 0, 0], () => 9); } }
      const k = seg(t, 0.55 + i * 0.03, 0.75 + i * 0.03) * (1 - die); if (k > 0) { const [x, y, z] = P(0.42), R = 3.6 * k; for (let j = 0; j < 5; j++) S.ball(x + cos(j * 1.257 + 0.3) * R * 1.1, y + 9, z + sin(j * 1.257 + 0.3) * R * 1.1, R * 0.8, 15, 14); S.ball(x, y + 11, z, R * 0.6, 16); } });   // 분노가 가라앉으며 피는 꽃
    puff(S, t, 0, 44, e.rx * 0.5, e.rx * 1.2, 18, 7, [12, 13], 1, 0.6); puff(S, t, 0.36, 30, e.rx * 0.1, e.rx * 0.95, 15, 6, [12, 13], 5, 0.55); shards(S, t, 0.01, 30, e.rx * 1.7, 240, 2.6, [12, 13, 5], 3); shards(S, t, 0.38, 22, e.rx * 1.5, 170, 2.2, [9, 10, 12], 8);
  });

  /* ----- 정령 행진: 여우, 고래, 제비, 거북이 차례로 달려 지나가고 마지막에는 함께 달린다 ----- */
  const LOOK = (c, o) => ({ fur: c, skin: c, belly: [27, 30, 37], mark: 1, mane: c.slice(3), eye: [36, 1], claw: 37, mouth: [12, 13], nose: 1, ...o }), FOX = LOOK(HUES[0], { belly: [16, 17, 37] }), WHALE = LOOK([9, 2, 10, 11, 5, 6], { belly: [7, 6, 8] }), BIRD = { body: [18, 18, 19, 20, 21, 22], wing: [18, 18, 19, 20, 21, 22], tip: 18, belly: [21, 22, 37], beak: [33, 35], eye: 36, crest: [19, 20, 21] }, TURTLE = { skin: [23, 23, 24, 25, 26, 27], shell: [18, 28, 28, 20, 29, 36], edge: [33, 35], line: 1, eye: 35, claw: [30, 37] };
  const fox = (S, x, y, m, t, s) => beast(S, 'fox', { x, y, z: 27 * s + abs(sin(t * 11)) * 15, m, s, yaw: 0.28, run: t * 22, tilt: cos(t * 11) * 0.24, tails: 3, jaw: 0.3, t, look: FOX });
  const whale = (S, x, y, m, k, t, s) => { finned(S, 'whale', { x, y, z: sin(PI * k) * 52 - 8, m, s: s * 0.95, yaw: 0.25, tilt: (0.5 - k) * 1.5, swim: t * 9, t, look: WHALE });
    for (let i = 0; i < 34; i++) { const q = (t * 2.2 + rnd(i)) % 1, f = (rnd(i * 3) * 80 - 50) * s; S.ball(x + m * (f - q * 16), y + (rnd(i * 5) - 0.5) * 26, max(0, sin(PI * k) * 52 - 18 - q * q * 30), 2.6 * (1 - q), i % 3 ? 8 : 6, i % 3 ? 7 : 4); } };
  const bird = (S, x, y, z, m, t, s) => { fowl(S, 'swallow', { x, y, z, m, s: s * 1.7, yaw: 0.2, tilt: sin(t * 8) * 0.2, flap: 0.3 + 0.75 * sin(t * 17), t, look: BIRD });
    for (const d of [-20, 0, 20]) for (let j = 1; j < 16; j++) S.ball(x - m * (18 + j * 4.5), y + d * s * 1.6, z + sin(j * 0.5 - t * 16 + d) * 4, 2.6 * (1 - j / 16), 22, 21); };
  const turtle = (S, x, y, m, t, s) => { tortoise(S, { x, y, z: 14 * s + abs(sin(t * 15)) * 3, m, s, yaw: 0.3, walk: t * 15, tilt: sin(t * 15) * 0.07, t, look: TURTLE });
    for (let i = 0; i < 20; i++) { const k = (t * 2 + rnd(i)) % 1; S.ball(x - m * (16 + k * 50 * s), y + (rnd(i * 3) - 0.5) * 44 * s, 2 + 15 * k * rnd(i * 5), (2 + 5 * rnd(i * 7)) * sin(PI * (0.2 + k * 0.8)), 30, 31); } };
  // [짐승, 맞는 차례, 세로 자리, 크기]. 여섯 번보다 적게 맞으면 앞에서부터
  const LINE = [[0, 0, -4, 1.1], [3, 1, 6, 1.1], [1, 2, -6, 1.15], [2, 3, 0, 1.15], [1, 4, -44, 0.85], [0, 4, 20, 0.85], [3, 5, -40, 0.9], [2, 5, -8, 1], [0, 5, 36, 0.95]];
  const march = (e, t) => solid(e, 'march', -190, -143, 190, 62, ALL, S => { for (const [b, n, y, s] of LINE) { const T = t - n * 0.3, k = (T + 0.3) / 0.62; if (k <= 0 || k >= 1 || n >= e.of) continue; const m = n % 2 ? -1 : 1, X = m * (k - 0.5) * 290, zoom = s * min(1, k * 7, (1 - k) * 7);
      if (b === 0) fox(S, X, y, m, t + n, zoom); else if (b === 1) whale(S, X, y, m, k, t, zoom); else if (b === 2) bird(S, X, y, 34 + 16 * cos(k * TAU), m, t, zoom); else turtle(S, X, y, m, t, zoom);
      if (b === 1) for (const [x, d] of [[-0.44, 0.03], [0.4, 0.5]]) geyser(S, { gx: m * x * 260, gy: y, t: T + 0.3 - d, R: 22, h: 34, n: 7, life: 0.5, q: n + 3 }); }
    for (let n = 0; n < e.of; n++) { const c = [[16, 15], [30, 31], [8, 6], [22, 21], [8, 6], [36, 35]][n % 6]; puff(S, t, n * 0.3, 22, e.rx * 0.3, e.rx * 1.05, 14, 4.6, c, n * 7); } });

  /* ----- 네 왕의 강림: 거대한 왕관이 떨어져 꽂히고, 네 귀퉁이에서 불·물·바람·땅의 기둥이 솟는다 ----- */
  const KING = [[-1.1, -0.35], [1.1, -0.35], [0.72, 0.72], [-0.72, 0.72]];
  const crown = (S, z, R, h, spin, die, hot) => { const N = 60, top = (i) => { const f = i / N * 10 % 1, big = floor(i / N * 10) % 2; return h * 0.46 + h * (big ? 0.34 : 0.56) * max(0, 1 - abs(f - 0.5) * 2.3); }, at = (i, k, z1) => { const a = i / N * TAU + spin, r = R * (1 + 0.16 * k); return [cos(a) * r, sin(a) * r, z + z1, i / N, k]; };
    for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * TAU + spin, front = sin(a) > 0, l = (front ? 1 : -1) * (-cos(a) * 0.75 + sin(a) * 0.35), sk = (u, v) => { const n = nz(u * 128, v * 24); if (die > 0 && nz(u * 200, v * 40 + 9) < die * 1.15) return 0; const shine = abs((u * 3 + v * 0.3 - hot * 1.3) % 1) < 0.05; if (v < 0.07 || (v > 0.36 && v < 0.42)) return front ? 36 : 33; return shine && front ? 37 : pick(GOLD, (front ? 0.44 : 0.22) + l * 0.27 + (n - 0.5) * 0.22 + v * 0.1); }; const A = at(i, 0, 0), b = at(i + 1, 0, 0), c = at(i, top(i) / h, top(i)), d = at(i + 1, top(i + 1) / h, top(i + 1)); S.tri(A, b, c, sk); S.tri(b, c, d, sk); }
    for (let j = 0; j < 10; j++) { const a = (j + 0.5) / 10 * TAU + spin, big = j % 2, c = HUES[j % 4], r = 1 - die; if (r <= 0) continue; const T = at((j + 0.5) / 10 * N, big ? 0.8 : 1.02, h * (big ? 0.8 : 1.02)); S.ball(T[0], T[1], T[2] + 2, (big ? 2.6 : 3.8) * r, big ? 36 : c[4], big ? 34 : c[2]); if (!big) S.ball(T[0] - 1, T[1] + 1, T[2] + 3, 1.3 * r, 37); if (sin(a) > 0) { const q = at((j + 0.5) / 10 * N, 0.2, h * 0.21); S.ball(q[0], q[1] + 1, q[2], 3.6 * r, c[3], c[1]); S.ball(q[0] - 1, q[1] + 3, q[2] + 1, 1.2 * r, 37); } } };
  const kings = (e, t) => solid(e, 'kings', -156, -143, 156, 62, ALL, S => { const fall = seg(t, -0.3, 0), R = e.rx * 0.5;
    KING.forEach(([u, v], i) => { const x = u * e.rx, y = v * e.rx, T = t - 0.04 - i * 0.04, up = ease(seg(T, 0, 0.18)), die = seg(T, 0.75, 1.2), c = HUES[i], H = (v < 0 ? 92 : 74) * up; if (T <= 0 || die >= 1) return;
      if (i === 1) { geyser(S, { gx: x, gy: y, t: T, R: 19, h: 84, n: 11, life: 1, q: 5 }); return; }
      if (i === 3) { for (const [dx, dy, h, r, d] of [[0, -4, 1, 11, 0], [-13, 3, 0.66, 8, 0.03], [12, 4, 0.56, 7.5, 0.05], [1, 15, 0.34, 6.5, 0.07]]) { const g = T - 0.72 - d, drop = g > 0 ? 190 * g * g : 0; for (let s = 0; s < 2; s++) block(S, x + dx, y + dy, s * H * h * 0.55 - 0.5, H * h * (s ? 1 : 0.55), r * (s ? 0.72 : 1), r * (s ? 0.4 : 0.72), dx * 0.008, 0, i + dx + 20, [dx * max(0, g) * 2, 0, -drop], s, 1 - seg(T, 0.1, 0.6), ROCK); } return; }
      // 불기둥과 바람기둥: 세 가닥이 꼬여 오른다
      for (let j = 0; j < 3; j++) { const o = j * TAU / 3 - t * (i ? 9 : 5), r = (w) => i ? 5 + 15 * w : 8 * (1 - w * 0.6) + 2; limb(S, 20, w => [x + cos(o + w * 5) * r(w), y + sin(o + w * 5) * r(w), H * w], w => (i ? 5.4 * (0.6 + 0.5 * w) : 9 * (1 - w) ** 0.7 + 0.6) * (1 - die * 0.5), (a, w) => { const n = nz(a * 9 + j * 20, w * 60 - t * 130); if (abs(a) > 0.75 + n * 0.45 || nz(a * 16 + j * 9, w * 50 - t * 90) < die * 1.2 || (i && w > 0.93 && n > 0.5)) return 0; return pick(c, round(a, n, (1 - w) * 0.15)); }); } });
    if (t < 1.35) { const sq = t > 0 ? sin(min(1, t / 0.2) * PI) * 5 : 0; crown(S, (1 - fall ** 1.6) * 74 + sq, R * (0.8 + 0.2 * fall), 46, 0.3 + (1 - fall) * 2, seg(t, 0.85, 1.35), t); }
    // 왕관 안에서 솟는 빛
    const o = ease(seg(t, 0.02, 0.14)) * (1 - seg(t, 0.45, 0.8)); if (o > 0) limb(S, 12, v => [0, 0, 118 * v * min(1, o * 1.4)], v => R * 0.55 * o * (1 - v * 0.55), (u, v) => { const n = nz(u * 12, v * 40 - t * 160); return abs(u) > 0.8 + n * 0.3 || n < v * 0.75 - 0.12 ? 0 : abs(u) < 0.34 ? 37 : n > 0.5 ? 36 : 35; });
    puff(S, t, 0, 44, R, e.rx * 1.3, 16, 6, [36, 34], 2, 0.55); KING.forEach((_, i) => shards(S, t, 0.02, 10, e.rx * 2, 230, 2.6, HUES[i].slice(2, 5), i * 7)); shards(S, t, 0.9, 36, 80, 120, 2.2, [35, 36, 34], 5, 24);
  });
  return {
    choir: { parts: { choir: { c: ALL, from: () => -0.12, to: e => last(e) + 0.8, draw: choir } } },
    roots: { parts: { roots: { c: ROOT, from: () => 0, to: () => 1.72, draw: roots } } },
    march: { parts: { march: { c: ALL, from: () => -0.3, to: e => (e.of - 1) * 0.3 + 0.5, draw: march } } },
    kings: { parts: { kings: { c: ALL, from: () => -0.3, to: () => 1.55, draw: kings } } },
  };
};
