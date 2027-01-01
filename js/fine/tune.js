// 음유시인의 입체 그림. 소나기 선율(쏟아지는 음표), 영웅 교향(내리꽂히는 높은음자리표와 음표들). 형식은 woods.js와 같다
export default (B, K, { solid, limb, pick, orb, puff, shards }) => {
  const { sin, cos, abs, hypot, floor, min, max, TAU, rnd, ease, seg } = K, PI = Math.PI;
  // 1 외곽선, 2~7 보라, 8~13 민트, 14~19 금, 20~25 분홍, 26~31 하늘, 32~34 먼지
  const C = ['#140e24', '#33206a', '#5636a4', '#7e58d8', '#a888f8', '#d0bcff', '#f6f0ff', '#0c4450', '#14747c', '#24a89c', '#5cd8b8', '#a8f4d4', '#f0fff8', '#6a3a0c', '#aa661a', '#e09a2c', '#ffc848', '#ffe88c', '#fffce4', '#6a1440', '#a82868', '#e04c8c', '#ff80b0', '#ffb8d0', '#fff0f6', '#143a7a', '#2264b0', '#3c94e0', '#70c0ff', '#b4e0ff', '#f0faff', '#c8c0dc', '#e4dff0', '#ffffff'];
  const HUE = [2, 8, 14, 20, 26].map(i => [0, 1, 2, 3, 4, 5].map(j => i + j)), GOLD = HUE[2], SONG = [0, 1, 3, 4, 2];
  const scene = (key, draw) => (e, t) => solid(e, key, -190, -144, 190, 62, C, S => draw(S, e, t));
  const gloss = (c, k = 0.5) => (u) => abs(u + 0.42) < 0.13 ? c[5] : pick(c.slice(0, 5), k + 0.14 - u * 0.42);   // 둥글고 반들거리는 결
  // 높은음자리표의 한 붓 길
  const CLEF = [[0.02, 0.3], [0.13, 0.38], [0.24, 0.3], [0.17, 0.15], [-0.04, 0.12], [-0.25, 0.25], [-0.24, 0.46], [-0.02, 0.64], [0.17, 0.82], [0.17, 0.98], [0.06, 1.04], [-0.04, 0.9], [0, 0.66], [0.07, 0.3], [0.12, 0], [0.04, -0.13], [-0.1, -0.1]], road = (P, v) => { const q = min(P.length - 1.001, v * (P.length - 1)), i = floor(q), f = q - i, g = (k) => P[max(0, min(P.length - 1, k))], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return [0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f ** 3)); };
  // 음표. (x, y, z)는 머리의 밑, s 크기, kind 0 깃발 하나, 1 둘이 이어진 것, 2 깃발 둘, 3 높은음자리표. a 기울기, q 눌린 정도
  const note = (S, x, y, z, s, kind, c, a = 0, q = 0) => { if (s <= 0.03) return; const CA = cos(a), SA = sin(a), w = 1 + q * 0.5, h = 1 - q * 0.45, P = (X, Z, Y = 0) => [x + (X * CA + Z * SA) * s * w, y + Y * s, z + (Z * CA - X * SA) * s * h], G = gloss(c);
    if (kind === 3) { limb(S, 64, v => { const [X, Z] = road(CLEF, v); return P(X * 56, Z * 56 + 9, v > 0.68 ? 5 : 0); }, v => (v < 0.06 ? 2.2 + v * 30 : v < 0.5 ? 4.1 : v < 0.68 ? 3 : 2.9) * s, G); const p = P(-6.5, 5.5, 6); S.ball(p[0], p[1], p[2], 4.6 * s, c[4], c[2]); return; }
    const head = (X) => limb(S, 12, v => P(X + (v * 2 - 1) * 8.6, 6.4 + (v * 2 - 1) * 2.6, 2), v => 6.3 * s * Math.sqrt(max(0, 1 - (v * 2 - 1) ** 2)) + 0.3, (u, v) => hypot(u + 0.42, (v - 0.36) * 1.7) < 0.24 ? c[5] : pick(c.slice(0, 5), 0.66 - u * 0.42 - (v - 0.5) * 0.34)), stem = (X, H) => limb(S, 3, v => P(X + 7.4, 8 + (H - 8) * v), () => 1.7 * s, G);
    if (kind === 1) { head(-12); head(13); stem(-12, 37); stem(13, 41); for (const o of [0, 8]) limb(S, 6, v => P(-5.6 + 27 * v, 36.5 - o + 4.4 * v, 1), () => 3 * s, gloss(c, 0.45)); return; }
    head(0); stem(0, 42); for (const o of kind ? [0, 10] : [0]) limb(S, 10, v => P(7.6 + 15 * sin(v * 2.3) * (1 - v * 0.25), 42 - o - 22 * v ** 1.15, 1), v => (4.4 * (1 - v) ** 0.8 + 0.5) * s, G); };
  const fall = (t, t0, d, H) => { const k = (t0 - t) / d; return k > 0 ? k ** 1.3 * H : 0; };
  const burst = (S, t, x, y, r, c, q) => { if (t <= 0 || t > 0.4) return; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + q, k = ease(t / 0.4), R = r * (0.35 + 0.9 * k), s = (1 - k) * r * 0.2; S.ball(x + cos(a) * R, y + sin(a) * R, 4 + 13 * sin(k * PI), s, i % 2 ? c[4] : 34, c[2]); } };   // 떨어진 자리에서 튀는 소리 방울

  /* ----- 소나기 선율: 한 번에 넷씩, 커다란 음표가 비처럼 떨어져 튀어 오르고 터진다 ----- */
  const drizzle = scene('drizzle', (S, e, t) => { for (let n = 0; n < e.of; n++) for (let j = 0; j < 4; j++) { const i = n * 4 + j, t0 = n * 0.3 + j * 0.045, T = t - t0; if (T < -0.3 || T > 0.62) continue; const a = i * 2.4 + 0.7, r = e.rx * (j ? 0.35 + 0.55 * rnd(i * 3) : 0.16), x = cos(a) * r, y = sin(a) * r, c = HUE[SONG[i % 5]], s = (j ? 0.82 : 1.12) * (0.9 + 0.3 * rnd(i)), hop = T > 0 ? abs(sin(min(1, T / 0.42) * PI)) * 15 : 0, sq = T > 0 && T < 0.07 ? 1 - T / 0.07 : 0, gone = seg(T, 0.4, 0.56);
      const z = fall(T, 0, 0.3, 108) + hop; note(S, x, y, z, s * (1 - gone), [1, 0, 2, 0, 1, 2][i % 6], c, (T < 0 ? -0.5 * T / 0.3 * (i % 2 ? 1 : -1) : sin(T * 15) * 0.22 * (1 - gone)) * 1.2, sq * 0.8); if (T < 0) for (let k = 1; k < 5; k++) S.ball(x + 3 * sin(k * 2 + i), y - 2, z + 30 * s + k * 12, (4.2 - k * 0.7) * s, c[3], c[1]); burst(S, T, x, y, 19 * s, c, i); burst(S, T - 0.42, x, y, 12 * s, c, i + 0.3); } });

  /* ----- 영웅 교향: 집채만 한 높은음자리표가 내리꽂히고, 다섯 줄 악보가 둘레를 감아 돌며 금빛 음표가 쏟아진다 ----- */
  const symphony = scene('symphony', (S, e, t) => { const R = e.rx, die = seg(t, 1.5, 1.85), z = fall(t, 0, 0.34, 60), sq = t > 0 ? max(0, sin(min(1, t / 0.24) * PI * 2)) * 0.28 * (1 - seg(t, 0, 0.24)) : 0; note(S, 0, -R * 0.14, z + 1, 1.72 * (1 - die), 3, GOLD, t < 0 ? t * 0.9 : sin(t * 9) * 0.05 * (1 - seg(t, 0, 0.9)), sq);
    // 둘레를 감는 악보. 앞쪽은 낮게 지나간다
    const o = ease(seg(t, 0.04, 0.34)), g = seg(t, 1.25, 1.7), spin = t * 1.5; if (o > 0 && g < 1) for (let l = 0; l < 5; l++) limb(S, 60, v => { const a = (v * 0.94) * TAU * o + spin + 2.2; return [cos(a) * R * 0.98, sin(a) * R * 0.98, 13 + l * 6.2 + 5 * sin(a * 3 + t * 5) + (sin(a) < 0 ? 12 : 0) * abs(sin(a))]; }, v => 1.25 * (1 - g) * min(1, (1 - v) * 9) * min(1, v * 9 + 0.2), () => l % 2 ? 19 : 18);
    for (let i = 0; i < 9; i++) { const a = i / 9 * 0.94 * TAU + spin + 2.5, q = seg(t, 0.1 + i * 0.025, 0.24 + i * 0.025) * (1 - g); if (q > 0) { const y = sin(a) * R * 0.98; note(S, cos(a) * R * 0.98, y + 2, 15 + (i % 3) * 8 + (y < 0 ? 10 : 0), 0.56 * q, [0, 1, 2][i % 3], HUE[SONG[i % 5]], sin(t * 8 + i) * 0.15); } }
    // 쏟아지는 큰 음표
    for (let i = 0; i < 9; i++) { const t0 = 0.05 + i * 0.065, T = t - t0; if (T < -0.28 || T > 0.95) continue; const a = i * 2.4 + 1.1, r = R * (0.42 + 0.4 * rnd(i * 3)), x = cos(a) * r, y = sin(a) * r, c = i % 2 ? HUE[SONG[i % 5]] : GOLD, s = (1.02 + 0.3 * rnd(i)) * (1 - seg(T, 0.7, 0.9)), h = fall(T, 0, 0.28, 92); note(S, x, y, h + (T > 0 ? abs(sin(min(1, T / 0.3) * PI)) * 8 : 0), s, [1, 2, 0][i % 3], c, T < 0 ? T * 1.4 * (i % 2 ? 1 : -1) : sin(T * 13) * 0.16 * (1 - seg(T, 0, 0.7)), T > 0 && T < 0.07 ? 1 - T / 0.07 : 0); if (T < 0) for (let k = 1; k < 5; k++) S.ball(x, y - 2, h + 36 * s + k * 12, (5 - k * 0.8) * s, c[3], c[1]); burst(S, T, x, y, 21, c, i); burst(S, T - 0.74, x, y, 15, c, i + 0.3); }
    puff(S, t, 0, 46, R * 0.3, R * 1.25, 17, 6.5, [34, 32], 2, 0.6); shards(S, t, 0, 40, R * 1.8, 250, 2.6, [18, 19, 17], 4); burst(S, t - 1.52, 0, 0, 46, GOLD, 1); });
  const one = (draw, from, to) => ({ parts: { a: { c: C, from: () => from, to, draw } } });
  return { drizzle: one(drizzle, -0.3, e => (e.of - 1) * 0.3 + 0.76), symphony: one(symphony, -0.35, () => 1.95) };
};
