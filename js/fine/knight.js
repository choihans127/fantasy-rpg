// 기사의 스킬(보내 준 그림). 스킬마다 여덟 장면이라 장면을 짧게 이어 넘긴다. 잇는 도구는 quads.js의 show, 자료와 전직 차수마다의 크기는 tools/sprites/fromeight.py
// 여섯째 장면까지가 나타나서 맞는 순간, 일곱째가 부서지기, 여덟째가 자국이다. 여러 번 맞는 것은 beats로 다섯째와 여섯째를 번갈아 보인다
export const NAMES = { '무너지지 않는 방패': 'bulwark', '창의 숲': 'spearwood', '대지의 포효': 'golem', '돌 심장': 'stoneheart', 강타: 'smash', 회전베기: 'whirl', 돌진: 'rush', 전투함성: 'warcry', 내려찍기: 'plunge', 땅울림: 'tremor', '숨 고르기': 'breather', '방패 강타': 'bash', '수호의 방패': 'ward', '응징의 일격': 'punish', '방벽 돌진': 'rampart', '무쇠 파동': 'ironwave', '성채의 심판': 'citadel', '성문 강타': 'ram', '무너지는 성벽': 'wallfall', '하늘 닻': 'anchor', '구름 성벽': 'cloudwall', '내려앉는 성': 'skycastle', '별자리 사슬': 'starchain', '방패 유성': 'shieldfall', '황도의 관문': 'stargate', '거인의 손바닥': 'palm', '성벽의 행진': 'march2', '하늘을 진 거인': 'atlas' };
export const RUNED = ['무너지지 않는 방패', '창의 숲', '대지의 포효', '돌 심장'];

export default ({ K, show, spray, motes, mist, quake, pop, ritual, shards, stand, WAY }) => {
  const { sin, cos, abs, hypot, floor, round, min, max, TAU, rnd, ease, seg } = K, { PI } = Math;
  const DUST = ['#3a2e26', '#6a5642', '#9a8266', '#c8b492'], GOLD = ['#8a5a18', '#e0a030', '#ffd870', '#fff4c8'], BLUE = ['#1e4a90', '#4a9ae8', '#a8dcff', '#f0faff'], EMBER = ['#7a2410', '#e85a1c', '#ffae48', '#fff0b8'];
  const quick = (n = 8, v = 0.05) => Array(n).fill(v), still = { how: Array(8).fill('mix') };
  // 그림마다 떠 있는 높이가 다르니(h, 점) 그 차이를 빼서, 한 번에 이어 떨어지는 것으로 보이게 한다
  const fall = (h, t, i) => i < h.length ? h[i] - h[0] * K.dive(t) : 0;
  const glint = (k = 3, v = 24) => (X, Y, t) => k * sin(hypot(X, Y + 50) * 0.12 - t * v), blaze = (X, Y, t) => 4 * sin(Y * 0.12 + X * 0.03 + t * 26);
  const DROP = [-0.6, -0.42, -0.2, -0.02, 0.06, 0.34, 0.95, 1.28], RISE = [-0.3, -0.19, -0.11, -0.04, 0.03, 0.3, 0.8, 1.1];
  const BY = [0.1, 0.07, 0.06, 0.03, 0.05, 0.14, 0.14, 0.2], FAST = [0.06, 0.05, 0.04, 0.03, 0.04, 0.12, 0.12, 0.16];

  /* ----- 각인석 ----- */
  // 무너지지 않는 방패: 마법진 위로 떠오른 큰 방패가 떨어져 박히고, 둘레에 빛의 방패가 둘러선다
  show('bulwark', { dive: 1, parts: ritual('AQUA', 52, 1.5), at: DROP, by: BY, end: [1.5, 2], extra: [...DUST.slice(1, 3), GOLD[2], BLUE[2]], heart: 60,
    move: (i, t) => i < 3 ? { dy: fall([60, 52, 16], t, i) } : i === 4 || i === 3 ? { dx: quake(t, 0, 0.24, 3) } : i === 5 ? { dy: -1.5 * abs(sin(t * 5)) } : { dy: 5 * seg(t, 0.95, 1.6) }, shine: glint(),
    more: (S, t, { E, W1, hot }) => { shards(S, t, 0, 30, 130, 200, 2.1, [E(0), E(1)], 3); mist(S, t, 0, 26, 50, 120, 9, 5.5, [E(1), E(0)], 7, 0.45); spray(S, t, 0.05, 40, 170, 170, [hot, W1, E(2)], { size: 1.9 }); shards(S, t, 0.95, 30, 120, 150, 2.2, [E(3), W1], 4, 40); motes(S, t, 0.2, 1.6, 26, 52, 54, [E(2), E(3)], 3); } });
  // 창의 숲: 마법진에서 창끝이 돋아 숲으로 서고, 맞을 때마다 땅이 번쩍이며 창이 다시 솟구친다
  show('spearwood', { parts: ritual('GOLD', 60, 1.9), at: [-0.3, -0.2, -0.12, -0.05, 0, 0.03, 0.1, 0.42], by: [0.08, 0.05, 0.05, 0.04, 0.02, 0.04, 0.1, 0.18], end: [0.6, 1.05], beats: { gap: 0.3, p: [4, 5], on: 0.17, rest: 0.34, to: 0.09 }, extra: DUST, land: still,
    shine: glint(4, 30), more: (S, t, { E, W1, hot, of }) => { for (let n = 0; n < of; n++) { spray(S, t, n * 0.3, 22, 160, 190, [hot, hot - 6, W1], { q: n * 9, size: 1.8, z0: 12 }); shards(S, t, n * 0.3, 14, 120, 190, 2.0, [E(1), E(2)], n * 7); mist(S, t, n * 0.3, 10, 70, 126, 8, 5, [E(2), E(1)], n * 5, 0.4); } shards(S, t, of * 0.3, 24, 110, 130, 2.0, [E(3), W1, E(1)], 4, 40); } });
  // 대지의 포효: 땅에서 돌 얼굴이 솟아 입을 크게 벌려 포효한다
  show('golem', { parts: ritual('GOLD', 60, 1.5), at: [-0.3, -0.21, -0.13, -0.06, 0.02, 0.44, 1.02, 1.32], by: [0.08, 0.05, 0.05, 0.05, 0.05, 0.1, 0.12, 0.2], end: [1.5, 2], extra: DUST, heart: 60,
    move: (i, t) => i === 4 ? { dx: quake(t, 0.02, 0.4, 2.4), sy: 1 + 0.02 * sin(t * 44) } : i === 5 ? { dx: 0.8 * sin(t * 50) * (1 - seg(t, 0.5, 0.9)) } : i === 6 ? { dy: 8 * seg(t, 1.02, 1.4) } : {}, shine: (X, Y, t) => 3 * sin(hypot(X, Y + 40) * 0.13 - t * 30),
    more: (S, t, { E, W1, hot }) => { shards(S, t, -0.2, 20, 90, 170, 2.0, [E(0), E(1)], 9); for (let n = 0; n < 3; n++) { mist(S, t, 0.02 + n * 0.16, 16, 64, 140, 10, 5.5, [E(3), E(2)], n * 7, 0.5); spray(S, t, 0.02 + n * 0.14, 18, 190, 110, [hot, hot - 6, W1], { q: n * 9, z0: 40, size: 1.8 }); } shards(S, t, 0.02, 34, 150, 220, 2.2, [E(0), E(1), E(2)], 3); shards(S, t, 1.02, 26, 90, 90, 2.2, [E(1), E(2)], 5, 50); motes(S, t, 0.1, 1.5, 22, 52, 50, [hot, hot - 5], 3); } });
  // 돌 심장: 돌 조각이 모여 심장이 되고, 돌판이 둘러서며 빛난다
  show('stoneheart', { parts: ritual('GOLD', 46, 1.3), at: [0, 0.1, 0.22, 0.34, 0.46, 0.74, 1.1, 1.34], by: [0.08, 0.06, 0.06, 0.07, 0.06, 0.1, 0.1, 0.14], end: [1.46, 1.8], extra: [...DUST.slice(1, 3), GOLD[2], GOLD[3]], land: still, heart: 50,
    shine: (X, Y, t) => 4 * sin(hypot(X, Y + 60) * 0.1 - t * 14), more: (S, t, { E, W1 }) => { spray(S, t, 0.47, 26, 110, 130, [E(2), E(3), W1], { z0: 20 }); motes(S, t, 0, 1.3, 34, 42, 56, [E(2), W1, E(3)], 3, 1.3); shards(S, t, 1.1, 20, 80, 90, 2.0, [E(0), E(1)], 4, 30); } });

  /* ----- 처음과 1차 ----- 작고 가볍게, 짧게 */
  // 강타: 초승달 칼자국이 내려와 땅을 때린다
  show('smash', { at: [0, 0.01, 0.15, 0.2, 0.25, 0.4, 0.5, 0.6], by: quick(8, 0.03), end: [0.62, 0.8], turn: 1, extra: BLUE, land: still, shine: glint(4, 40), move: (i, t) => ({ sx: 1.5, sy: 1.2, dy: i < 2 ? -16 * (1 - seg(t, 0, 0.1) ** 2) : 0 }),
    more: (S, t, { E, W1 }) => spray(S, t, 0.1, 14, 110, 110, [E(2), W1, E(1)], { size: 1.4, life: 0.35 }) });
  // 회전베기: 칼바람이 한 바퀴 돌아 고리로 닫힌다
  show('whirl', { at: [0, 0.03, 0.08, 0.13, 0.18, 0.3, 0.4, 0.5], by: quick(8, 0.035), end: [0.52, 0.74], turn: 1, extra: BLUE, land: still, shine: (X, Y, t) => 5 * sin(Math.atan2(Y * 2, X) * 2 - t * 40),
    more: (S, t, { E, W1 }) => { spray(S, t, 0.14, 18, 170, 50, [E(2), W1], { size: 1.4, life: 0.35, z0: 14 }); } });
  // 돌진: 뭉친 바람이 밀려와 부딪치고 먼지가 감긴다
  show('rush', { at: [0, 0.02, 0.05, 0.09, 0.15, 0.27, 0.38, 0.5], by: quick(8, 0.03), end: [0.54, 0.78], turn: 1, extra: DUST, land: still,
    move: (i, t) => i < 3 ? { dx: -14 * (1 - seg(t, 0, 0.09)) } : {}, shine: (X, Y, t) => 5 * sin(X * 0.12 - t * 44),
    more: (S, t, { E, W1, hot }) => { spray(S, t, 0.1, 14, 120, 110, [hot, W1], { size: 1.5, life: 0.35 }); shards(S, t, 0.1, 10, 90, 130, 1.8, [E(1), E(2)], 3); } });
  // 전투함성: 붉은 고리에서 불길이 일고 도끼 둘이 맞부딪친다
  show('warcry', { at: [0, 0.1, 0.22, 0.36, 0.44, 0.68, 0.96, 1.12], by: [0.06, 0.06, 0.07, 0.05, 0.05, 0.1, 0.1, 0.12], end: [1.16, 1.45], extra: EMBER, land: still, shine: blaze,
    move: (i, t) => i === 2 ? { dy: -10 * (1 - ease(seg(t, 0.22, 0.34))) } : i === 4 ? { dx: quake(t, 0.44, 0.14, 1.6) } : {},
    more: (S, t, { E, W1 }) => { spray(S, t, 0.42, 22, 120, 120, [E(2), W1, E(1)], { z0: 26 }); motes(S, t, 0.05, 1.1, 24, 30, 46, [E(1), E(2)], 3); } });
  // 내려찍기: 빛으로 나타난 칼이 곧게 내리꽂힌다
  show('plunge', { at: [0, 0.01, 0.05, 0.1, 0.15, 0.34, 0.66, 0.84], by: quick(8, 0.035), end: [0.88, 1.12], extra: DUST, land: still, shine: glint(3, 36),
    move: (i, t) => i < 3 ? { dy: [23, 23, 8][i] - 34 * (1 - seg(t, 0, 0.1) ** 2) } : i === 4 ? { dx: quake(t, 0.15, 0.12, 1.6) } : {},
    more: (S, t, { E, W1, hot }) => { spray(S, t, 0.1, 18, 110, 130, [hot, W1, hot - 8], { size: 1.6, life: 0.4 }); shards(S, t, 0.1, 14, 80, 140, 1.9, [E(1), E(2)], 3); motes(S, t, 0.5, 0.9, 12, 14, 40, [hot, W1], 3); } });
  // 땅울림: 땅이 갈라지고 바위가 둘레로 솟았다 주저앉는다
  show('tremor', { at: [0, 0.03, 0.07, 0.12, 0.17, 0.38, 0.6, 0.8], by: quick(8, 0.045), end: [0.86, 1.2], extra: DUST, land: still,
    more: (S, t, { E }) => { shards(S, t, 0.05, 30, 120, 180, 2.0, [E(0), E(1), E(2)], 3); mist(S, t, 0.05, 22, 50, 110, 8, 5, [E(2), E(1)], 7, 0.45); shards(S, t, 0.17, 18, 100, 150, 2.0, [E(1), E(2)], 8); } });
  // 숨 고르기: 초록 바람이 감겨 올라 잎을 날리고 흩어진다
  show('breather', { at: [0, 0.1, 0.22, 0.34, 0.46, 0.74, 0.92, 1.1], by: quick(8, 0.08), how: ['mix', 'rise', 'rise', 'rise', 'rise', 'mix', 'mix', 'mix'], end: [1.14, 1.46], extra: ['#2a6a44', '#5ab878', '#a8f0b8', '#f0fff0'], land: still, shine: (X, Y, t) => 5 * sin(X * 0.08 - Y * 0.07 - t * 18),
    more: (S, t, { E, W1 }) => { for (let i = 0; i < 16; i++) { const a = i * 2.4 + t * 7, q = (rnd(i) + t * 0.9) % 1, o = seg(t, 0.1, 0.3) * (1 - seg(t, 0.85, 1.2)); S.ball(cos(a) * 17, sin(a) * 17, 4 + 42 * q, 1.2 * o * sin(q * PI), i % 2 ? E(2) : W1); } } });

  /* ----- 2차, 3차 ----- */
  // 방패 강타: 빛의 윤곽이 방패가 되어 들이받고 금빛이 터진다
  show('bash', { at: [0, 0.03, 0.06, 0.1, 0.14, 0.34, 0.54, 0.7], by: quick(8, 0.035), end: [0.74, 1], turn: 1, extra: GOLD, land: still, shine: glint(3, 36), heart: 50,
    move: (i, t) => i < 3 ? { dx: -30 * (1 - seg(t, 0, 0.1) ** 2) } : i === 4 ? { dx: quake(t, 0.14, 0.14, 2) } : {},
    more: (S, t, { E, W1 }) => { spray(S, t, 0.11, 24, 150, 120, [E(2), W1, E(1)], { z0: 20, size: 1.7, life: 0.45 }); shards(S, t, 0.54, 20, 110, 110, 2.0, ['#5a86c8', 1].map(() => E(3)), 4, 24); } });
  // 수호의 방패: 마법진 위에 방패가 서고 빛의 둥근 막이 둘러싼다
  show('ward', { at: [0, 0.1, 0.22, 0.32, 0.42, 0.72, 1.06, 1.3], by: [0.08, 0.06, 0.06, 0.07, 0.08, 0.1, 0.1, 0.14], how: ['mix', 'mix', 'mix', 'rise', 'rise', 'mix', 'mix', 'mix'], end: [1.4, 1.74], extra: BLUE, land: still, shine: (X, Y, t) => 4 * sin(Y * 0.07 + X * 0.03 + t * 13),
    more: (S, t, { E, W1 }) => { spray(S, t, 0.44, 20, 120, 100, [E(2), W1], { z0: 24 }); motes(S, t, 0, 1.2, 30, 38, 48, [E(2), W1, E(1)], 3, 1.2); shards(S, t, 1.06, 22, 110, 100, 2.0, [E(1), E(2)], 4, 34); } });
  // 응징의 일격: 금빛 검이 둘레를 한 바퀴 돌며 빛의 고리를 남긴다
  const sword = (D, [W, H, PX, PY], s, a, k) => { const ux = -sin(a), uy = cos(a) * 0.5, n = hypot(ux, uy), L = (0.55 + 0.45 * n) * k, c = ux / n, d = uy / n, R = 64, x0 = cos(a) * 82, y0 = sin(a) * 38 - 6, T = Math.atan2(20, -45); const ct = cos(T), st = sin(T);   // 그림 속 검은 왼쪽 아래를 향해 누워 있다
    for (let Y = -R; Y <= R; Y++) for (let X = -R; X <= R; X++) { const p = (X * c + Y * d) / L, q = -X * d + Y * c, u = round(p * ct - q * st) - s.x, v = round(p * st + q * ct) - s.y; if (u < 0 || v < 0 || u >= s.w || v >= s.h) continue; const o = s.d[v * s.w + u]; if (!o) continue; const px = round(PX + x0 + X), py = round(PY + y0 + Y); if (px >= 0 && px < W && py >= 0 && py < H) D[py * W + px] = o; } };
  show('punish', { at: [0, 0.03, 0.08, 0.17, 0.26, 0.4, 0.56, 0.72], by: quick(8, 0.04), end: [0.78, 1.1], extra: GOLD, land: { ...still, glow: (X, Y, t) => 4 * sin(Math.atan2(Y * 2, X) - t * 24) }, shine: glint(3, 30),
    more: (S, t, { E, W1, hot, box, A }) => { const o = seg(t, 0, 0.3), a = -2.5 + TAU * 1.15 * (o * o * (3 - 2 * o)); if (t < 0.44) S.raw(D => { for (let i = t < 0.3 ? 2 : 0; i >= 0; i--) if (!i || (floor(t * 60) + i) % 2) sword(D, box, A.sword, a - i * 0.3, seg(t, 0, 0.04) * (1 - 0.8 * seg(t, 0.36, 0.44))); }); for (let n = 0; n < 4; n++) spray(S, t, 0.06 + n * 0.07, 10, 170, 80, [hot, W1, E(2)], { q: n * 9, size: 1.7, life: 0.45, z0: 10 }); motes(S, t, 0.3, 0.9, 20, 46, 34, [E(2), E(1)], 3); } });
  // 방벽 돌진: 방패를 맞댄 벽이 땅을 밀고 들어와 부딪친다
  show('rampart', { at: [0, 0.03, 0.06, 0.1, 0.15, 0.36, 0.6, 0.78], by: quick(8, 0.035), end: [0.84, 1.14], turn: 1, extra: DUST, land: still, shine: glint(3, 36),
    move: (i, t) => i < 3 ? { dx: -36 * (1 - seg(t, 0, 0.1) ** 2) } : i === 4 ? { dx: quake(t, 0.15, 0.16, 2.4) } : {},
    more: (S, t, { E, W1, hot }) => { spray(S, t, 0.12, 24, 150, 150, [hot, W1, hot - 8], { size: 1.8, life: 0.45 }); shards(S, t, 0.1, 24, 110, 170, 2.1, [E(0), E(1), E(2)], 3); mist(S, t, 0.1, 16, 40, 96, 9, 5, [E(2), E(1)], 7, 0.45); shards(S, t, 0.6, 18, 90, 100, 2.0, [E(3), W1], 4, 30); } });
  // 무쇠 파동: 달아오른 쇠기둥이 안에서 밖으로 솟는다
  show('ironwave', { at: RISE, by: FAST, end: [1.2, 1.6], extra: EMBER, land: { ...still, glow: blaze }, shine: blaze,
    more: (S, t, { E, W1, hot }) => { for (let n = 0; n < 3; n++) spray(S, t, -0.1 + n * 0.07, 22, 90 + 50 * n, 180, [hot, hot - 6, W1, E(1)], { q: n * 9, size: 1.9 }); shards(S, t, 0, 30, 130, 200, 2.1, [hot + 4, hot + 9], 3); mist(S, t, 0, 20, 60, 116, 9, 5, [hot + 20, hot + 14], 7, 0.45); motes(S, t, 0.1, 1.2, 30, 50, 60, [E(2), E(1)], 3); } });
  // 성채의 심판: 성벽이 둘러서고 한가운데로 빛의 검이 내려와 땅을 친다
  show('citadel', { dive: 1, at: [-0.6, -0.46, -0.32, -0.16, 0, 0.36, 0.96, 1.28], by: [0.1, 0.08, 0.08, 0.06, 0.03, 0.14, 0.14, 0.2], how: ['mix', 'rise', 'mix', 'mix', 'mix', 'mix', 'mix', 'mix'], end: [1.46, 1.95], extra: [...DUST.slice(1, 3), GOLD[2], GOLD[3]], land: still, shine: (X, Y, t) => 4 * sin(Y * 0.09 + t * 28), heart: 20,
    more: (S, t, { E, W1, hot }) => { shards(S, t, -0.46, 24, 110, 150, 2.0, [E(0), E(1)], 9); mist(S, t, -0.46, 18, 60, 118, 8, 5, [E(1), E(0)], 2, 0.4); spray(S, t, 0, 50, 190, 200, [hot, W1, E(2), E(3)], { size: 2, z0: 10 }); mist(S, t, 0, 22, 50, 136, 9, 5.5, [E(3), E(2)], 7, 0.45); motes(S, t, 0, 1.5, 36, 46, 70, [E(2), E(3), W1], 3, 1.3); shards(S, t, 0.96, 26, 110, 110, 2.1, [E(0), E(1)], 5, 30); } });

  /* ----- 4차, 5차 ----- */
  // 성문 강타: 쇠머리 통나무가 성문을 부순다
  show('ram', { at: [0, 0.03, 0.07, 0.11, 0.16, 0.36, 0.6, 0.78], by: quick(8, 0.035), end: [0.84, 1.16], turn: 1, extra: ['#3a2416', '#7a4c28', '#b07c48', '#ffe0a0'], land: still, shine: glint(3, 36), heart: 60,
    move: (i, t) => i === 4 ? { dx: quake(t, 0.16, 0.18, 3) } : i === 1 ? { dx: 3 * seg(t, 0.03, 0.07) } : {},
    more: (S, t, { E, W1, hot }) => { spray(S, t, 0.12, 30, 170, 160, [hot, W1, E(3)], { z0: 34, size: 1.9, life: 0.5 }); shards(S, t, 0.16, 34, 150, 200, 2.2, [E(0), E(1), E(2)], 3, 30); mist(S, t, 0.16, 16, 40, 104, 10, 5, [E(2), E(1)], 7, 0.5); } });
  // 무너지는 성벽: 성벽이 솟아 금이 가고 바깥으로 와르르 무너진다
  show('wallfall', { at: [-0.3, -0.27, -0.22, -0.04, 0.05, 0.3, 0.7, 1.04], by: [0.03, 0.05, 0.08, 0.04, 0.06, 0.12, 0.12, 0.2], how: ['mix', 'rise', 'rise', 'mix', 'mix', 'mix', 'mix', 'mix'], end: [1.2, 1.7], extra: ['#4a4028', '#8a7a48', '#c0ac6c', '#a89878'], land: { how: ['mix', 'rise', 'rise', 'mix', 'mix', 'mix', 'mix', 'mix'] },
    more: (S, t, { E }) => { mist(S, t, -0.2, 18, 50, 104, 9, 5, [E(3), E(1)], 2, 0.4); for (let n = 0; n < 2; n++) shards(S, t, 0.02 + n * 0.1, 30, 170, 150 + 40 * n, 2.3, [E(0), E(1), E(2)], n * 7 + 3, 26); mist(S, t, 0.04, 36, 70, 138, 11, 6, [E(3), E(1)], 7, 0.6); mist(S, t, 0.3, 22, 60, 126, 14, 6, [E(3), E(1)], 4, 0.7); } });
  // 하늘 닻: 소용돌이 위로 구름에서 닻이 떨어져 박히고, 물살이 적을 감아 끌어당긴다
  show('anchor', { dive: 1, at: DROP, by: BY, end: [1.45, 1.9], extra: [...BLUE.slice(1), DUST[2]], land: { ...still, glow: (X, Y, t) => 4 * sin(Math.atan2(Y * 2, X) * 2 + hypot(X, Y * 2) * 0.08 + t * 14) }, shine: (X, Y, t) => 4 * sin(X * 0.07 + Y * 0.05 + t * 20),
    move: (i, t) => i === 1 || i === 2 ? { dy: fall([39, 39, 0], t, i) } : i === 3 || i === 4 ? { dx: quake(t, 0, 0.2, 2.6) } : {},
    more: (S, t, { E, W1 }) => { for (let i = 0; i < 46; i++) { const q = (rnd(i * 3) + t * 1.5 + 2) % 1, r = 88 * (1 - q), a = i * 2.4 + q * 5, o = seg(t, -0.5, -0.1) * (1 - seg(t, 0.7, 1)); S.ball(cos(a) * r, sin(a) * r, 2 + 8 * q, 1.5 * o * sin(q * PI), i % 3 ? E(0) : E(1)); } spray(S, t, 0, 40, 160, 190, [E(1), W1, E(0)], { size: 1.9 }); shards(S, t, 0, 24, 120, 180, 2.0, [E(3)], 3); motes(S, t, 0.9, 1.6, 20, 40, 60, [E(1), E(0)], 3); } });
  // 구름 성벽: 구름이 모여 성벽으로 굳고, 때릴 때마다 번개와 바람이 돈다
  show('cloudwall', { at: [-0.3, -0.2, -0.12, -0.05, 0, 0.03, 0.1, 0.4], by: [0.08, 0.06, 0.05, 0.04, 0.02, 0.05, 0.12, 0.2], how: ['mix', 'rise', 'mix', 'rise', 'mix', 'mix', 'mix', 'mix'], end: [0.56, 1], beats: { gap: 0.35, p: [4, 5], on: 0.18, rest: 0.34, to: 0.1 }, extra: ['#5a78b8', '#a8c0ec', '#e8f0ff', '#8ae0ff'], land: still, shine: glint(4, 30),
    more: (S, t, { E, W1, of }) => { for (let n = 0; n < of; n++) { mist(S, t, n * 0.35, 20, 70, 138, 10, 6, [E(2), E(1)], n * 7, 0.5); spray(S, t, n * 0.35, 20, 190, 110, [E(3), W1, E(2)], { q: n * 9, size: 1.8, z0: 20 }); } mist(S, t, of * 0.35, 30, 40, 120, 22, 7, [E(2), E(1)], 3, 0.7); } });
  // 내려앉는 성: 구름 속의 성이 내려와 땅에 박히고, 빛의 고리가 퍼진 뒤 모래처럼 흩어진다
  show('skycastle', { dive: 1, at: DROP, by: BY, end: [1.5, 2.05], extra: [...DUST.slice(1), GOLD[2]], shine: glint(3, 24), heart: 40,
    move: (i, t) => i < 3 ? { dy: fall([43, 43, 26], t, i) } : i === 3 || i === 4 ? { dx: quake(t, 0, 0.3, 3.4) } : {},
    more: (S, t, { E, W1, hot }) => { shards(S, t, 0, 44, 180, 230, 2.3, [E(0), E(1)], 3); mist(S, t, 0, 40, 80, 158, 12, 7, [E(2), E(1)], 7, 0.6); mist(S, t, 0.16, 24, 60, 150, 12, 6, [E(2), E(1)], 2, 0.6); spray(S, t, 0.06, 44, 200, 180, [hot, W1, E(3)], { size: 2 }); motes(S, t, 0.9, 1.9, 44, 40, 76, [E(3), W1, hot], 3, 1.3); } });

  /* ----- 6차, 7차 ----- */
  // 별자리 사슬: 밤하늘이 깔리고 별 여섯이 사슬로 이어져 적을 가운데로 묶는다
  show('starchain', { at: [-0.3, -0.21, -0.13, -0.05, 0.03, 0.34, 0.86, 1.12], by: [0.08, 0.05, 0.06, 0.05, 0.05, 0.12, 0.1, 0.18], end: [1.26, 1.7], extra: ['#2c3c90', ...GOLD.slice(1)], land: { ...still, glow: glint(3, 20) }, shine: glint(3, 20), heart: 20,
    more: (S, t, { E, W1, hot }) => { for (let i = 0; i < 40; i++) { const q = (rnd(i * 3) + t * 1.6 + 2) % 1, r = 96 * (1 - q), a = i * 2.4 + q * 2; S.ball(cos(a) * r, sin(a) * r, 3 + 10 * q, 1.4 * seg(t, -0.25, 0) * (1 - seg(t, 0.4, 0.7)) * sin(q * PI), i % 3 ? E(2) : E(3)); } for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, g = t - 0.03, x = cos(a) * 46, y = sin(a) * 42; if (g > 0 && g < 0.5) for (let j = 0; j < 7; j++) { const b = j * 0.9 + i, v = 46 * (0.5 + rnd(i * 7 + j)) * g; S.ball(x + cos(b) * v, y + sin(b) * v, 8 + 40 * g - 90 * g * g, 1.6 * (1 - g / 0.5), j % 2 ? E(3) : W1); } } motes(S, t, 0, 1.3, 34, 50, 56, [E(2), E(3), W1], 3, 1.3); shards(S, t, 0.86, 30, 110, 110, 2.2, [E(1), E(2)], 4, 12); } });
  // 방패 유성: 별빛 방패가 때릴 때마다 여기저기 떨어져 박히고 깨진다
  const SPOT = (n) => { const a = n * 2.4 + 0.5, r = n ? 78 : 0; return [cos(a) * r, sin(a) * r * 0.5]; }, FALL = 0.3, page = (T) => T < 0.05 ? 2 : T < 0.1 ? 3 : T < 0.26 ? 4 : T < 0.55 ? 5 : T < 0.72 ? 6 : 7;
  const rained = (kind) => (S, t, { A, box, of }) => { const [W, H, PX, PY] = box; for (const n of [...Array(of).keys()].sort((a, b) => SPOT(a)[1] - SPOT(b)[1])) { const T = t - n * 0.35, [x, y] = SPOT(n), B = [W, H, round(PX + x), round(PY + y)];
    if (T >= 0 && T < 1.1) { const s = A[kind + page(T)], off = seg(T, 0.8, 1.1); if (s) stand(S, B, s, 1, 1, null, 2 + y / 100, (c, X, Y) => off && WAY.mix(X, Y) < off ? 0 : c); }
    else if (kind === 'b' && T > -FALL && T < 0) { const q = (-T / FALL) ** 1.3; stand(S, [W, H, round(B[2] - 92 * q), round(B[3] - 6 - 150 * q)], A.fly, 1, 1, null, 3); } } };
  show('shieldfall', { at: [9, 9, 9, 9, 9, 9, 9, 9], from: -0.3, by: quick(), end: [1.1, 1.14], vary: 0.35, view: [460, 320, 230, 206], extra: [...BLUE.slice(1), DUST[2]], land: { under: rained('g') },
    more: (S, t, k) => { rained('b')(S, t, k); const { E, W1, of } = k; for (let n = 0; n < of; n++) { const T = t - n * 0.35, [x, y] = SPOT(n); if (T > 0 && T < 0.7) for (let i = 0; i < 20; i++) { const a = i * 2.4, v = 80 * (0.5 + rnd(i * 7 + n)), z = 8 + 150 * (0.4 + rnd(i * 3 + n)) * T - 230 * T * T; if (z > 0) S.ball(x / 2 + cos(a) * v * T, y + sin(a) * v * T, z, 1.8 * (1 - T / 0.7), i % 4 ? i % 2 ? E(1) : W1 : E(3)); } } } });
  // 황도의 관문: 별자리판 위에 문이 서고, 문이 열리며 은하의 빛이 쏟아진다
  show('stargate', { dive: 1, at: [-0.6, -0.44, -0.28, -0.12, 0, 0.4, 1, 1.32], by: [0.12, 0.1, 0.08, 0.07, 0.05, 0.14, 0.14, 0.2], how: ['mix', 'rise', 'rise', 'mix', 'mix', 'mix', 'mix', 'mix'], end: [1.5, 2.05], extra: ['#3a3aa0', '#7a8cf0', '#c8d8ff', '#ffe6a8'], land: { ...still, glow: (X, Y, t) => 3 * sin(hypot(X, Y * 2) * 0.09 - t * 20) }, shine: (X, Y, t) => 3 * sin(hypot(X, Y + 60) * 0.1 - t * 18), heart: 60,
    more: (S, t, { E, W1, hot }) => { for (let i = 0; i < 90; i++) { const q = (rnd(i * 3) + max(0, t) * 1.3) % 1, a = PI * (0.5 + (rnd(i * 5) - 0.5) * 1.5), r = 84 * q, o = seg(t, -0.05, 0.1) * (1 - seg(t, 0.7, 1.1)); S.ball(cos(a) * r, sin(a) * r, 20 * (1 - q) ** 2 + 2, 1.9 * o * sin(min(1, q * 1.3) * PI), [E(1), E(2), W1, E(3)][i % 4]); } spray(S, t, 0, 46, 200, 170, [E(2), W1, E(3)], { size: 2, z0: 26 }); mist(S, t, 0.02, 30, 60, 156, 8, 5, [E(1), E(2)], 7, 0.5); motes(S, t, -0.3, 1.7, 50, 70, 84, [E(2), E(3), W1], 3, 1.3); } });
  // 거인의 손바닥: 갈라진 구름에서 거인의 손이 내려와 땅을 짚고, 돌이 되어 부서진다
  show('palm', { dive: 1, at: DROP, by: BY, end: [1.5, 2], extra: [...DUST.slice(0, 3), BLUE[2]], shine: glint(4, 26), heart: 30,
    move: (i, t) => i === 1 || i === 2 ? { dy: fall([62, 62, 35], t, i) } : i === 3 || i === 4 ? { dx: quake(t, 0, 0.32, 3.6) } : i === 6 ? { dx: quake(t, 0.95, 0.3, 1.4) } : {},
    more: (S, t, { E, W1, hot }) => { shards(S, t, 0, 46, 180, 250, 2.4, [E(0), E(1), E(2)], 3); mist(S, t, 0, 40, 70, 150, 12, 7, [E(2), E(1)], 7, 0.6); spray(S, t, 0.03, 46, 190, 200, [hot, W1, E(3)], { size: 2 }); shards(S, t, 0.95, 34, 90, 100, 2.3, [E(1), E(2)], 5, 50); mist(S, t, 1.2, 20, 40, 100, 20, 6, [E(2), E(1)], 4, 0.6); } });
  // 성벽의 행진: 망루와 성벽이 둘레로 늘어서서, 때릴 때마다 한 걸음씩 바깥으로 밀고 나간다
  const ranks = (S, t, { A, box, of }) => { const [W, H, PX, PY] = box, g = 0.3, last = g * (of - 1), n = max(0, min(of - 1, floor(t / g))), T = max(0, t - n * g), R = 34 + (106 / of) * (n + (t < 0 ? 0 : ease(min(1, T / 0.12)))), hop = t > 0 && n < of ? 7 * sin(PI * min(1, T / 0.12)) : 0, up = ease(seg(t, -0.28, -0.03)), off = seg(t, last + 0.5, last + 0.85), broke = t > last + 0.24;
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU, x = cos(a) * R, y = sin(a) * R * 0.52, tower = i % 2 === 0, s = tower ? A.tower : broke ? A.broken : A.wall, m = x * y < 0 ? 1 : -1, k = (tower ? 0.5 : 0.52) * (0.86 + 0.14 * R / 140), B = [W, H, round(PX + x), round(PY + y - hop)], X0 = s.x; if (up <= 0 || off >= 1) continue;
      const flip = m < 0 && !tower ? { ...s, x: -s.x - s.w, d: (ranks[s.w + ' ' + s.h + s.d[999]] ||= (() => { const d = new Uint8Array(s.w * s.h); for (let v = 0; v < s.h; v++) for (let u = 0; u < s.w; u++) d[v * s.w + u] = s.d[v * s.w + s.w - 1 - u]; return d; })()) } : s;
      stand(S, B, flip, k, k * up, null, 2 + y / 100, (c, X, Y) => off && (tower ? WAY.fall(X, Y * 2) : WAY.mix(X, Y)) < off ? 0 : c); } };
  show('march2', { at: [9, 9, 9, 9, -0.3, 0, 0.04, 0.34], by: [0, 0, 0, 0, 0.1, 0.03, 0.06, 0.2], end: [0.5, 0.95], from: -0.3, view: [460, 320, 230, 206], beats: { gap: 0.3, p: [5, 6], on: 0.14, rest: 0.3, to: 0.11 }, extra: DUST, land: still, shine: glint(3, 30),
    more: (S, t, k) => { ranks(S, t, k); const { E, of } = k; for (let n = 0; n < of; n++) { const R = 30 + 100 / of * (n + 1); mist(S, t, n * 0.3 + 0.06, 20, R * 0.9, R + 40, 8, 5.5, [E(3), E(2)], n * 7, 0.42); shards(S, t, n * 0.3 + 0.06, 16, 140, 170, 2.1, [E(0), E(1), E(2)], n * 5, 6); } shards(S, t, of * 0.3 + 0.1, 40, 150, 130, 2.2, ['', ''].map((_, i) => E(i + 1)), 9, 24); } });
  // 하늘을 진 거인: 별하늘을 떠받친 거인이 땅에서 일어나, 발을 들어 힘껏 밟는다
  show('atlas', { dive: 1, at: [-0.6, -0.42, -0.28, -0.15, 0, 0.42, 1.06, 1.36], by: [0.1, 0.07, 0.06, 0.05, 0.03, 0.14, 0.16, 0.2], how: ['rise', 'rise', 'mix', 'mix', 'mix', 'mix', 'mix', 'mix'], end: [1.6, 2.15], extra: [...DUST.slice(0, 3), BLUE[2]], shine: (X, Y, t) => 3 * sin(Y * 0.07 + X * 0.05 - t * 16), heart: 40,
    move: (i, t) => i === 1 ? { dy: 14 * (1 - ease(seg(t, -0.42, -0.28))) } : i === 2 ? { dy: 7 * (1 - ease(seg(t, -0.28, -0.16))) } : i === 4 ? { dx: quake(t, 0, 0.36, 3.6) } : i === 6 ? { dx: quake(t, 1.06, 0.3, 1.6), dy: 10 * seg(t, 1.14, 1.5) } : {},
    more: (S, t, { E, W1, hot }) => { shards(S, t, -0.58, 26, 110, 170, 2.1, [E(0), E(1)], 9); mist(S, t, -0.56, 20, 60, 120, 10, 5.5, [E(2), E(1)], 2, 0.45); shards(S, t, 0, 52, 200, 250, 2.4, [E(0), E(1), E(2)], 3); mist(S, t, 0, 46, 70, 164, 12, 7, [E(2), E(1)], 7, 0.62); mist(S, t, 0.18, 24, 90, 166, 9, 6, [E(2), E(1)], 4, 0.6); spray(S, t, 0, 54, 210, 200, [hot, W1, E(3)], { size: 2.1 }); for (let i = 0; i < 22; i++) { const T = (rnd(i) + t * 1.7 + 2) % 1, o = seg(t, -0.2, 0) * (1 - seg(t, 0.9, 1.1)); S.ball((rnd(i * 3) - 0.5) * 84, (rnd(i * 5) - 0.5) * 30, 68 * (1 - T) + 2, 1.5 * o, i % 2 ? E(3) : W1); } shards(S, t, 1.06, 36, 90, 90, 2.3, [E(1), E(2)], 5, 60); motes(S, t, 1.1, 1.9, 24, 50, 60, [E(3), W1], 3); } });
};
