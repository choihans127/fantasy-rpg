// 화공의 입체 그림. 오색 주먹(차례로 내리꽂히는 물감 주먹 다섯), 하늘 채색(온갖 색이 섞인 커다란 주먹). 형식은 woods.js와 같다
export default (B, K, { solid, limb, pick, orb }) => {
  const { sin, cos, abs, sqrt, min, max, TAU, rnd, ease, seg, nz } = K, PI = Math.PI;
  // 1 외곽선, 2~7 분홍, 8~13 노랑, 14~19 파랑, 20~25 풀빛, 26~31 보라
  const C = ['#1a0e20', '#6a1040', '#b02468', '#ec4890', '#ff7cb4', '#ffb4d4', '#fff0f8', '#7a4408', '#c07a10', '#f4b020', '#ffd048', '#ffe890', '#fffce8', '#0c3474', '#185cb4', '#2c90ec', '#60bcff', '#acdcff', '#f0faff', '#14501c', '#248438', '#44bc54', '#7ce080', '#b8f8b0', '#f4fff0', '#341470', '#5a2cb0', '#8a54e8', '#b488ff', '#d8c0ff', '#f8f0ff'];
  const HUE = [2, 8, 14, 20, 26].map(i => [0, 1, 2, 3, 4, 5].map(j => i + j));
  const scene = (key, draw) => (e, t) => solid(e, key, -190, -144, 190, 62, C, S => draw(S, e, t));
  const wet = (c, l, n) => l > 0.86 + n * 0.1 ? c[5] : pick(c.slice(0, 5), l + (n - 0.5) * 0.18);   // 젖어 반들거리는 결
  // 아래로 내리찍는 주먹. (x, y, z)는 손가락 마디의 밑, s 크기, hue(u, v)는 그 자리의 색, melt 녹아내린 정도, tail 위로 끌리는 물감의 길이
  const fist = (S0, x, y, z, s, hue, t, melt, tail, q) => { if (melt >= 1) return; const k = (1 - melt) ** 1.4, w = 1 + melt * 0.75, m = (p) => [x + (p[0] - x) * w, p[1], z + (p[2] - z) * k, p[3], p[4]], S = { tri: (a, b, c, f) => S0.tri(m(a), m(b), m(c), f), ball: (X, Y, Z, r, ...c) => S0.ball(x + (X - x) * w, Y, z + (Z - z) * k, r * (1 - melt * 0.6), ...c) };
    const L = (b) => (u, v) => { const n = nz(u * 9 + b * 7 + q, v * 14 - t * 4); return wet(hue(u * 0.3 + b, v), 0.64 - u * 0.46, n); }, O = (b) => (u, v, l) => wet(hue(u + b, v), l + 0.06, nz(u * 24 + b * 9 + q, v * 9 - t * 4));
    const E = (b, c) => (u, v) => abs(u) > 0.84 || v < 0.05 || v > 0.96 ? c : L(b)(u, v), cap = (v) => sqrt(max(0.04, 1 - abs(v * 2 - 1) ** 6));
    orb(S, x, y - 2 * s, z + 26 * s, [25 * s, 13 * s, 19 * s], O(0.1));   // 손등
    for (let i = 0; i < 4; i++) { const X = x + (i - 1.5) * 11.6 * s, h = [2.4, 0, 0.6, 3][i] * s; limb(S, 10, v => [X, y + (9 + 7 * sin(v * PI * 0.8)) * s, z + h + (5 + 21 * v) * s], v => 6.7 * cap(v) * s, (u, v) => v > 0.36 && v < 0.41 && abs(u) < 0.6 ? hue(i * 0.2, 0.3)[1] : E(i * 0.2 + 0.05, hue(i * 0.2, 0.3)[0])(u, v)); }   // 접은 손가락 넷
    limb(S, 12, v => [x + (-26 + 33 * v) * s, y + (12 + 12 * sin(v * 2)) * s, z + (37 - 12 * v + 3 * sin(v * 3)) * s], v => 6.4 * cap(v) * s, E(0.9, hue(0.9, 0.3)[0]));   // 엄지
    // 손목 위로 길게 끌리는 물감. 끝은 여러 가닥으로 갈라진다
    const T = tail * s; if (T > 4) { limb(S, 16, v => [x + sin(v * 5 - t * 9 + q) * 4 * v * s, y - 2, z + 40 * s + T * v], v => (12 + 4 * v * (1 - v) - 1.5 * sin(v * 14 - t * 12) - 9 * v ** 2) * s * min(1, (1 - v) * 5 + 0.05), L(0.4)); for (let j = 0; j < 4; j++) { const o = (j - 1.5) * 7; limb(S, 9, v => [x + (o + sin(v * 6 + j * 2 - t * 11) * 3) * s, y + (j % 2 ? 6 : -5) * s, z + 40 * s + T * (0.3 + (0.55 + 0.22 * (j % 3)) * v)], v => 5 * (1 - v) ** 0.7 * s, L(j * 0.27)); } }
    for (let j = 0; j < 6; j++) { const f = (t * 1.3 + rnd(j + q)) % 1, X = (rnd(j * 3 + q) - 0.5) * 38 * s; S.ball(x + X, y + 14 * s, z + 16 * s * (1 - f), 2.6 * s * (1 - f * 0.5), hue(j * 0.3, 0.4)[3], hue(j * 0.3, 0.4)[1]); } };   // 흘러내리는 방울
  // 왕관처럼 튀어 오르는 물감. 갈래마다 끝이 방울로 떨어져 나간다
  const splash = (S, t, x, y, r, h, n, hue, q, life = 0.62) => { const k = t / life; if (k <= 0 || k >= 1) return; for (let i = 0; i < n; i++) { const a = (i + 0.4 * rnd(i + q)) / n * TAU, c = hue(i), H = h * (sin(a) > 0 ? 0.42 : 1) * (0.55 + 0.6 * rnd(i * 3 + q)) * sin(min(1, k * 1.25) * PI * 0.94), R0 = r * (0.35 + 0.35 * ease(k)), R1 = r * (0.55 + 0.75 * ease(k)), X = cos(a), Y = sin(a), w = r * 0.12 * (1 - k * 0.75); if (H < 1) continue; limb(S, 8, v => [x + X * (R0 + (R1 - R0) * v ** 1.5), y + Y * (R0 + (R1 - R0) * v ** 1.5), H * sin(v * 1.9) / 0.95], v => w * (1.25 - v * 0.95), (u, v) => wet(c, 0.62 - u * 0.46, nz(u * 6 + i * 5, v * 12))); S.ball(x + X * R1 * 1.05, y + Y * R1 * 1.05, H * 1.06, w * 0.95, c[4], c[2]); S.ball(x + X * R1 * (1.1 + 0.35 * k), y + Y * R1 * (1.1 + 0.35 * k), H * (1.1 + 0.25 * sin(k * PI)), w * 0.55, c[3], c[2]); } };
  const spray = (S, t, n, v, U, size, q) => { for (let i = 0; i < n; i++) { const a = rnd(i * 5 + q) * TAU, V = v * (0.35 + 0.85 * rnd(i * 3 + q)), z = 5 + U * (0.4 + 0.7 * rnd(i * 7 + q)) * t - 230 * t * t, c = HUE[i % 5]; if (t > 0 && z > 0) S.ball(cos(a) * V * t, sin(a) * V * t, z, size * (0.5 + rnd(i * 11 + q)), c[3], c[1]); } };
  const land = (T, H, d = 0.3) => T < 0 ? (-T / d) ** 1.3 * H : 0;

  /* ----- 오색 주먹 ----- */
  const fists = scene('fists', (S, e, t) => { const R = e.rx, P = [[0, -0.05, 1.05, 0], [-0.82, -0.36, 0.74, 0.1], [0.8, -0.42, 0.74, 0.2], [0.68, 0.56, 0.7, 0.3], [-0.68, 0.6, 0.7, 0.4]]; P.forEach(([x, y, s, d], i) => { const T = t - d, c = HUE[i], m = seg(T, 0.42, 0.85), sq = T > 0 && T < 0.12 ? sin(T / 0.12 * PI) * 0.16 : 0; if (T < -0.3 || T > 1) return; fist(S, x * R, y * R, land(T, 84 - i * 3), s, () => c, t, min(1, m + sq), T < 0 ? 44 : 44 * (1 - seg(T, 0, 0.16)), i * 9); splash(S, T - 0.01, x * R, y * R, (i ? 30 : 46), (i ? 30 : 46), i ? 9 : 13, () => c, i * 7); }); spray(S, t, 26, R * 1.8, 210, 2.6, 3); });

  /* ----- 하늘 채색: 다섯 빛깔이 소용돌이치며 섞인 주먹 하나 ----- */
  const sky = scene('skyfist', (S, e, t) => { const R = e.rx, mix = (u, v) => HUE[(Math.floor(u * 5 + v * 1.6 + nz(u * 14 + 30, v * 9) * 1.2 + 20.3) % 5 + 5) % 5], m = seg(t, 0.62, 1.2), sq = t > 0 && t < 0.16 ? sin(t / 0.16 * PI) * 0.2 : 0; fist(S, 0, -2, land(t, 38, 0.35), 1.7, mix, t, min(1, m + sq), t < 0 ? 34 : 34 * (1 - seg(t, 0.02, 0.25)), 5); splash(S, t - 0.01, 0, 0, R * 1.05, 84, 20, i => HUE[i % 5], 2, 0.8); splash(S, t - 0.12, 0, 0, R * 0.72, 52, 13, i => HUE[(i * 2 + 1) % 5], 9, 0.7); splash(S, t - 0.95, 0, 0, R * 0.5, 24, 11, i => HUE[i % 5], 5, 0.5); spray(S, t, 64, R * 2, 270, 3.4, 3);
    // 하늘에 남은 물감이 비처럼 떨어진다
    for (let i = 0; i < 26; i++) { const T = t - 0.25 - 0.9 * rnd(i * 3), z = 128 - 330 * max(0, T), c = HUE[i % 5], a = i * 2.4, r = R * sqrt((i + 0.5) / 26); if (T < 0) continue; const x = cos(a) * r, y = sin(a) * r; if (z > 0) { limb(S, 5, v => [x, y, z + 17 * v], v => 3.4 * (1 - v) ** 0.7, (u) => wet(c, 0.6 - u * 0.5, 0.5)); } else splash(S, T - 0.39, x, y, 8, 9, 5, () => c, i, 0.3); } });
  const one = (draw, from, to) => ({ parts: { a: { c: C, from: () => from, to: () => to, draw } } });
  return { fists: one(fists, -0.3, 1.25), skyfist: one(sky, -0.35, 1.85) };
};
