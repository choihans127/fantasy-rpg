// 광전사의 스킬(보내 준 그림). 기사(knight.js)와 같은 틀이다: 스킬마다 여덟 장면, 다섯째가 맞는 순간, 일곱째가 부서지기, 여덟째가 자국
// 바닥은 둥근 원판이 아니라 스킬마다 다른 모양으로 갈라진다: 그림에서 흙을 조각내어 깎는 것은 fromeight.py의 soil
export const NAMES = { '산맥 가르기': 'ridge', '강철 회오리': 'steelwind', '핏빛 울부짖음': 'bloodhowl', '들끓는 심장': 'boilheart', '피의 일격': 'bloodcut', '대지 가르기': 'earthsplit', 광폭화: 'frenzy', '상처 벌리기': 'ripwound', '피의 소용돌이': 'bloodspin', '붉은 종말': 'bloodgems', '핏빛 도약': 'bloodleap', '적월 난무': 'moonblades', '전장의 종언': 'sevenswords', '피의 해일': 'redtide', '피상어 떼': 'sharks', '바다 삼키기': 'maw', '수라의 도끼': 'asuraaxe', '지옥의 팔': 'hellarms', '터지는 심장': 'burstheart', '검은 태양': 'blacksun', '천 자루 대검': 'swordrain', '세상 가르기': 'worldsplit' };
export const RUNED = ['산맥 가르기', '강철 회오리', '핏빛 울부짖음', '들끓는 심장'];

export default ({ K, show, spray, motes, mist, quake, ritual, shards, stand, WAY }) => {
  const { sin, cos, abs, hypot, floor, round, min, max, rnd, ease, seg } = K, { PI } = Math;
  const DUST = ['#3a2e26', '#6a5642', '#9a8266', '#c8b492'], BLOOD = ['#5a0e18', '#b01c2c', '#f0505a', '#ffc0b8'], EMBER = ['#7a2410', '#e85a1c', '#ffae48', '#fff0b8'], STEEL = ['#3a4450', '#7a8898', '#c8d4e0', '#f4faff'];
  const quick = (n = 8, v = 0.05) => Array(n).fill(v), still = { how: Array(8).fill('mix') }, fall = (h, t, i) => i < h.length ? h[i] - h[0] * K.dive(t) : 0;
  const glint = (k = 3, v = 24) => (X, Y, t) => k * sin(hypot(X, Y + 50) * 0.12 - t * v), blaze = (X, Y, t) => 4 * sin(Y * 0.12 + X * 0.03 + t * 26), swirl = (v, n = 2) => (X, Y, t) => 4 * sin(Math.atan2(Y * 2, X) * n + Y * 0.05 - t * v);
  const DROP = [-0.6, -0.42, -0.2, -0.02, 0.06, 0.34, 0.95, 1.28], RISE = [-0.3, -0.19, -0.11, -0.04, 0.03, 0.3, 0.8, 1.1], BY = [0.1, 0.07, 0.06, 0.03, 0.05, 0.14, 0.14, 0.2], FAST = [0.06, 0.05, 0.04, 0.03, 0.04, 0.12, 0.12, 0.16];
  const beat = { at: [-0.3, -0.2, -0.12, -0.05, 0, 0.03, 0.1, 0.34], by: [0.08, 0.06, 0.05, 0.04, 0.02, 0.05, 0.1, 0.18], end: [0.48, 0.86] };   // 여러 번 맞는 것
  const each = (of, gap, f) => { for (let n = 0; n < of; n++) f(n * gap, n); };

  /* ----- 각인석 ----- */
  // 산맥 가르기: 금 간 칼이 떨어져 꽂히고, 그 자리에서 산봉우리가 솟는다
  show('ridge', { dive: 1, parts: ritual('FIRE', 56, 1.5), at: DROP, by: BY, how: ['mix', 'mix', 'mix', 'mix', 'rise', 'mix', 'mix', 'mix'], end: [1.5, 2], extra: [...DUST.slice(0, 3), EMBER[2]], heart: 60, land: still, shine: blaze,
    move: (i, t) => i < 3 ? { dy: fall([54, 54, 8], t, i) } : i === 4 ? { dx: quake(t, 0, 0.3, 3.4) } : i === 6 ? { dy: 6 * seg(t, 1, 1.4) } : {},
    more: (S, t, { E, W1, hot }) => { shards(S, t, 0, 44, 150, 250, 2.3, [E(0), E(1), E(2)], 3); mist(S, t, 0, 30, 50, 130, 10, 6, [E(2), E(1)], 7, 0.5); spray(S, t, 0.02, 44, 180, 200, [hot, W1, E(3)], { size: 2 }); shards(S, t, 0.95, 32, 100, 110, 2.3, [E(1), E(2)], 5, 50); motes(S, t, 0.2, 1.5, 24, 46, 60, [hot, E(3)], 3); } });
  // 강철 회오리: 칼바람이 밑에서부터 감겨 올라, 때릴 때마다 번쩍이며 돈다
  show('steelwind', { ...beat, parts: ritual('AQUA', 56, 1.9), how: ['mix', 'rise', 'rise', 'rise', 'mix', 'mix', 'mix', 'mix'], beats: { gap: 0.3, p: [4, 5], on: 0.12, rest: 0.3, to: 0.1 }, extra: STEEL, land: { ...still, glow: swirl(30) }, shine: swirl(34),
    move: (i, t) => i > 3 && i < 7 ? { dx: 2.4 * sin(t * 31) } : {},
    more: (S, t, { E, W1, of }) => { for (let i = 0; i < 46; i++) { const q = (rnd(i) + t * 1.3 + 2) % 1, a = i * 2.4 + t * 15, r = 16 + 44 * q, o = seg(t, -0.2, 0) * (1 - seg(t, of * 0.3, of * 0.3 + 0.3)); S.ball(cos(a) * r, sin(a) * r, 5 + 86 * q, 1.5 * o * sin(q * PI), i % 3 ? E(2) : W1); } each(of, 0.3, (b, n) => spray(S, t, b, 14, 190, 90, [W1, E(3), E(2)], { q: n * 9, size: 1.7, life: 0.4, z0: 30 })); } });
  // 핏빛 울부짖음: 핏빛 안개에서 늑대가 나타나 머리를 들고 울부짖는다
  show('bloodhowl', { parts: ritual('FIRE', 56, 1.5), at: [-0.3, -0.21, -0.13, -0.06, 0.02, 0.44, 1.02, 1.3], by: [0.08, 0.06, 0.05, 0.05, 0.04, 0.1, 0.14, 0.2], how: ['mix', 'rise', 'rise', 'mix', 'mix', 'mix', 'mix', 'mix'], end: [1.45, 1.95], extra: BLOOD, heart: 60, land: still, shine: glint(4, 30),
    move: (i, t) => i === 4 ? { dx: quake(t, 0.02, 0.4, 2), sy: 1 + 0.02 * sin(t * 44) } : i === 6 ? { dy: -8 * seg(t, 1.02, 1.4) } : {},
    more: (S, t, { E, W1, hot }) => { for (let n = 0; n < 3; n++) { mist(S, t, 0.02 + n * 0.16, 14, 60, 136, 8, 5, [E(1), E(0)], n * 7, 0.45); spray(S, t, 0.02 + n * 0.14, 18, 200, 90, [hot, E(2), W1], { q: n * 9, z0: 50, size: 1.8 }); } shards(S, t, 0.02, 26, 130, 190, 2.1, [E(1), E(2)], 3); motes(S, t, 0, 1.6, 30, 50, 64, [E(2), E(1)], 3); } });
  // 들끓는 심장: 사슬에 묶인 심장이 사슬을 끊고 불타오른다
  show('boilheart', { parts: ritual('FIRE', 46, 1.3), at: [0, 0.1, 0.22, 0.34, 0.46, 0.72, 1.1, 1.34], by: [0.08, 0.07, 0.06, 0.07, 0.05, 0.1, 0.1, 0.14], end: [1.46, 1.8], extra: EMBER, land: still, heart: 50, shine: blaze,
    move: (i, t) => i < 6 ? { sx: 1 + 0.035 * max(0, sin(t * 19)), sy: 1 + 0.035 * max(0, sin(t * 19)) } : {},
    more: (S, t, { E, W1 }) => { spray(S, t, 0.47, 28, 130, 130, [E(2), E(3), W1], { z0: 26 }); motes(S, t, 0, 1.3, 30, 40, 54, [E(1), E(2)], 3); shards(S, t, 0.46, 14, 120, 110, 1.8, [E(0)], 4, 34); } });

  /* ----- 2차, 3차 ----- */
  // 피의 일격: 핏빛 초승달이 내려와 땅을 가른다
  show('bloodcut', { at: [0, 0.03, 0.07, 0.11, 0.17, 0.34, 0.5, 0.64], by: quick(8, 0.035), end: [0.68, 0.9], turn: 1, extra: BLOOD, land: still, shine: glint(4, 40), move: (i, t) => i < 3 ? { dy: -12 * (1 - seg(t, 0, 0.1) ** 2) } : {},
    more: (S, t, { E, W1 }) => { spray(S, t, 0.1, 22, 130, 140, [E(2), E(1), W1], { size: 1.7, life: 0.45 }); } });
  // 대지 가르기: 땅이 여러 갈래로 갈라지고 틈마다 붉은 바위가 솟는다
  show('earthsplit', { at: RISE.map(v => v + 0.3), by: FAST, how: ['ring', 'mix', 'rise', 'rise', 'mix', 'mix', 'mix', 'mix'], end: [1.44, 1.8], extra: [...DUST.slice(0, 3), EMBER[1]], land: still, shine: blaze,
    more: (S, t, { E, hot, W1 }) => { shards(S, t, 0.05, 34, 130, 200, 2.1, [E(0), E(1), E(2)], 3); spray(S, t, 0.08, 24, 150, 150, [hot, E(3), W1], { size: 1.7 }); mist(S, t, 0.06, 18, 50, 110, 7, 5, [E(2), E(1)], 7, 0.4); } });
  // 광폭화: 발밑에서 붉은 불길이 일고 그 속에서 눈이 번뜩인다
  show('frenzy', { at: [0, 0.1, 0.22, 0.34, 0.46, 0.76, 0.94, 1.1], by: [0.07, 0.07, 0.07, 0.08, 0.06, 0.1, 0.1, 0.12], how: ['mix', 'rise', 'rise', 'rise', 'mix', 'mix', 'mix', 'mix'], end: [1.14, 1.42], extra: BLOOD, land: { ...still, glow: blaze }, shine: blaze,
    more: (S, t, { E, W1 }) => { spray(S, t, 0.46, 26, 130, 120, [E(2), W1, E(1)], { z0: 20 }); motes(S, t, 0, 1.1, 30, 36, 54, [E(2), E(1)], 3); } });
  // 상처 벌리기: 비스듬한 칼자국이 한 줄씩 겹쳐 그물이 되고, 한꺼번에 벌어진다
  show('ripwound', { at: [0, 0.09, 0.18, 0.27, 0.34, 0.48, 0.62, 0.74], by: quick(8, 0.03), end: [0.78, 1], turn: 1, extra: BLOOD, land: still, shine: glint(4, 40), move: (i, t) => i === 4 ? { dx: quake(t, 0.34, 0.12, 1.8) } : {},
    more: (S, t, { E, W1 }) => { for (let n = 0; n < 4; n++) spray(S, t, n * 0.09, 9, 130, 90, [E(2), W1, E(1)], { q: n * 9, size: 1.5, life: 0.35, z0: 26 }); spray(S, t, 0.34, 20, 150, 120, [E(2), E(1)], { size: 1.7, life: 0.45, z0: 26 }); } });
  // 피의 소용돌이: 핏줄기가 겹겹이 감기며 돈다
  show('bloodspin', { at: [0, 0.05, 0.1, 0.16, 0.2, 0.24, 0.3, 0.5], by: FAST, end: [0.6, 0.94], beats: { gap: 0.35, p: [4, 5], on: 0.13, rest: 0.32, to: 0.28 }, extra: BLOOD, land: { ...still, glow: swirl(28) }, shine: swirl(28), move: (i, t) => i > 1 && i < 7 ? { sx: 1 + 0.03 * sin(t * 22), dy: -1.5 * abs(sin(t * 16)) } : {},
    more: (S, t, { E, W1, of }) => { each(of, 0.35, (b, n) => spray(S, t, b + 0.02, 18, 190, 90, [E(2), E(1), W1], { q: n * 9, size: 1.8, life: 0.45, z0: 12 })); for (let i = 0; i < 34; i++) { const a = i * 2.4 + t * 13, r = 40 + 12 * sin(i * 3.1), q = (rnd(i) + t * 1.2) % 1, o = seg(t, 0, 0.1) * (1 - seg(t, of * 0.35, of * 0.35 + 0.3)); S.ball(cos(a) * r, sin(a) * r, 4 + 32 * q, 1.5 * o * sin(q * PI), i % 3 ? E(1) : E(2)); } } });
  // 붉은 종말: 갈라진 땅을 따라 핏빛 수정이 둘레로 솟구친다
  show('bloodgems', { at: RISE, by: FAST, how: ['mix', 'rise', 'rise', 'rise', 'mix', 'mix', 'mix', 'mix'], end: [1.2, 1.65], extra: [...DUST.slice(0, 2), BLOOD[2], BLOOD[3]], land: still, shine: glint(4, 26),
    more: (S, t, { E, W1, hot }) => { shards(S, t, -0.1, 24, 120, 180, 2.1, [E(0), E(1)], 9); shards(S, t, 0.03, 34, 160, 220, 2.2, [hot, hot + 4, E(2)], 3); spray(S, t, 0.03, 40, 190, 190, [W1, E(3), E(2)], { size: 1.9 }); shards(S, t, 0.8, 34, 110, 110, 2.2, [hot + 2, E(2)], 5, 24); motes(S, t, 0.1, 1.3, 24, 56, 54, [E(2), E(3)], 3); } });

  /* ----- 4차, 5차 ----- */
  // 핏빛 도약: 도끼가 허공에서 돌아 내리찍히고 땅이 비스듬히 팬다
  show('bloodleap', { at: [0, 0.04, 0.08, 0.12, 0.17, 0.4, 0.68, 0.86], by: quick(8, 0.03), end: [0.92, 1.24], turn: 1, extra: [...DUST.slice(0, 2), BLOOD[2], BLOOD[3]], land: still, heart: 60, shine: blaze,
    move: (i, t) => i < 3 ? { dy: -20 * (1 - seg(t, 0, 0.11) ** 2) } : i === 4 ? { dx: quake(t, 0.16, 0.2, 3) } : {},
    more: (S, t, { E, W1, hot }) => { spray(S, t, 0.12, 34, 170, 190, [hot, E(3), W1], { size: 1.9, life: 0.5 }); shards(S, t, 0.12, 28, 130, 200, 2.1, [E(0), E(1)], 3); mist(S, t, 0.14, 16, 40, 100, 8, 5, [E(1), E(0)], 7, 0.4); } });
  // 적월 난무: 붉은 달 아래에서 초승달 칼바람이 돈다
  show('moonblades', { at: [0, 0.05, 0.1, 0.15, 0.2, 0.24, 0.3, 0.5], by: FAST, end: [0.6, 0.95], beats: { gap: 0.3, p: [4, 5], on: 0.13, rest: 0.3, to: 0.28 }, extra: BLOOD, land: { ...still, glow: swirl(32) }, shine: (X, Y, t) => Y < -60 ? 0 : 4 * sin(Math.atan2(Y * 2, X) * 2 - t * 32),
    more: (S, t, { E, W1, of }) => { each(of, 0.3, (b, n) => { spray(S, t, b + 0.02, 18, 210, 70, [E(2), W1, E(1)], { q: n * 9, size: 1.8, life: 0.4, z0: 14 }); }); motes(S, t, 0, of * 0.3, 30, 60, 76, [E(2), E(1), E(3)], 3); } });
  // 전장의 종언: 일곱 자루 큰 칼이 한꺼번에 떨어져 꽂히고, 꽂힌 자리마다 불길이 인다
  show('sevenswords', { dive: 1, at: DROP, by: BY, end: [1.5, 2.05], extra: [...DUST.slice(0, 2), EMBER[1], EMBER[2]], land: still, heart: 20, shine: blaze,
    move: (i, t) => i === 1 || i === 2 ? { dy: fall([32, 32, 0], t, i) } : i === 3 || i === 4 ? { dx: quake(t, 0, 0.3, 3.2) } : {},
    more: (S, t, { E, W1, hot }) => { for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.2, r = i ? 34 : 0, x = cos(a) * r, y = sin(a) * r; for (let j = 0; j < 7; j++) { const g = t - 0.01 * i, b = j * 0.9 + i; if (g > 0 && g < 0.5) S.ball(x + cos(b) * 60 * g, y + sin(b) * 60 * g, 6 + (90 + 60 * rnd(i * 7 + j)) * g - 260 * g * g, 2 * (1 - g / 0.5), j % 3 ? E(j % 2) : W1); } } spray(S, t, 0, 50, 200, 200, [hot, W1, E(3)], { size: 2 }); mist(S, t, 0.02, 30, 60, 146, 9, 6, [E(1), E(0)], 7, 0.45); motes(S, t, 0.1, 1.7, 44, 60, 80, [E(3), E(2), hot], 3, 1.3); } });
  // 피의 해일: 왼쪽에서 핏빛 파도가 말려 들어와 적을 덮치고, 물이 빠진다
  show('redtide', { at: [-0.3, -0.22, -0.14, -0.06, 0.02, 0.34, 0.66, 0.96], by: [0.07, 0.07, 0.07, 0.06, 0.05, 0.12, 0.14, 0.2], how: ['mix', 'rise', 'mix', 'mix', 'mix', 'mix', 'mix', 'mix'], end: [1.1, 1.55], turn: 1, extra: BLOOD, land: { ...still, move: (i, t) => i < 4 ? { dx: -46 * (1 - ease(seg(t, -0.3, 0.02))) } : {} }, shine: (X, Y, t) => 4 * sin(X * 0.08 - Y * 0.05 - t * 22),
    move: (i, t) => i < 4 ? { dx: -46 * (1 - ease(seg(t, -0.3, 0.02))) } : i === 4 ? { sy: 1 + 0.06 * sin(PI * seg(t, 0.02, 0.34)) } : {},
    more: (S, t, { E, W1, hot }) => { for (let i = 0; i < 40; i++) { const q = (rnd(i * 3) + t * 2 + 2) % 1, o = seg(t, -0.25, -0.1) * (1 - seg(t, 0, 0.1)); S.ball(-50 + 70 * q, (rnd(i) - 0.5) * 50, 14 + 46 * sin(q * PI), 1.6 * o * sin(q * PI), i % 3 ? E(2) : W1); } spray(S, t, 0.02, 60, 170, 250, [hot, E(3), E(2), W1], { size: 2.2, life: 0.75, g: 260 }); spray(S, t, 0.12, 30, 200, 120, [E(2), E(3)], { q: 9, size: 1.9 }); } });
  // 피상어 떼: 때릴 때마다 다른 자리의 핏물에서 상어가 뛰어올라 물고 들어간다
  const LEAP = ['s0', 's1', 's2', 's3'], SPOT = (n, r = 74) => { const a = n * 2.4 + 0.5; return n ? [cos(a) * r, sin(a) * r * 0.5] : [0, 0]; }, mirror = {}, flip = (s, k) => mirror[k] ||= { ...s, x: -s.x - s.w, d: (() => { const d = new Uint8Array(s.w * s.h); for (let v = 0; v < s.h; v++) for (let u = 0; u < s.w; u++) d[v * s.w + u] = s.d[v * s.w + s.w - 1 - u]; return d; })() };
  const order = (of, per) => [...Array(of * per).keys()].sort((a, b) => SPOT(a)[1] - SPOT(b)[1]);
  const pools = (kind) => (S, t, { A, box, of }) => { const [W, H, PX, PY] = box; for (const n of order(of, 1)) { const T = t - n * 0.3 + 0.16, [x, y] = SPOT(n), B = [W, H, round(PX + x), round(PY + y)]; if (T < 0 || T > 0.95) continue; const p = T < 0.14 ? 4 : T < 0.34 ? 5 : T < 0.56 ? 6 : 7, s = A[kind + p], off = seg(T, 0.66, 0.95), up = kind === 'b' ? ease(seg(T, 0, 0.08)) : 1;
    if (kind === 'b' && T < 0.52) { const q = T / 0.52, m = n % 2 ? -1 : 1, i = q < 0.28 ? 0 : q < 0.5 ? 1 : q < 0.68 ? 2 : 3, f = m < 0 ? flip(A[LEAP[i]], LEAP[i]) : A[LEAP[i]]; stand(S, [W, H, round(B[2] + m * (q - 0.5) * 46), round(B[3] - 2 - 68 * sin(PI * min(1, q * 0.94 + 0.03)))], f, 1, 1, null, 3, (c, X, Y) => Y > 64 * sin(PI * q) + 4 ? 0 : c); }
    if (s && !off || s && off < 1) stand(S, B, s, 1, up, null, 2 + y / 100, (c, X, Y) => off && WAY.mix(X, Y) < off ? 0 : c); } };
  show('sharks', { at: Array(8).fill(9), from: -0.16, by: quick(), end: [0.9, 0.94], vary: 0.3, view: [460, 320, 230, 206], extra: BLOOD, land: { under: pools('g') },
    more: (S, t, k) => { pools('b')(S, t, k); const { E, W1, of } = k; each(of, 0.3, (b, n) => { const [x, y] = SPOT(n), m = n % 2 ? -1 : 1; for (const [o, d] of [[-0.16, -11], [0.3, 11]]) { const T = t - b - o; if (T > 0 && T < 0.5) for (let i = 0; i < 13; i++) { const a = i * 2.4, v = 50 * (0.5 + rnd(i * 7 + n)), z = 4 + 120 * (0.5 + rnd(i * 3 + n)) * T - 260 * T * T; if (z > 0) S.ball(x / 2 + m * d + cos(a) * v * T, y + sin(a) * v * T, z, 1.9 * (1 - T / 0.5), i % 3 ? E(1 + i % 2) : W1); } } }); } });
  // 바다 삼키기: 소용돌이에서 이빨이 둘러 솟고 커다란 아가리가 벌어졌다가 덥석 다물린다
  show('maw', { at: [-0.3, -0.21, -0.13, -0.06, 0.02, 0.38, 0.9, 1.2], by: [0.07, 0.06, 0.05, 0.05, 0.04, 0.1, 0.14, 0.2], how: ['mix', 'rise', 'rise', 'rise', 'mix', 'mix', 'mix', 'mix'], end: [1.4, 1.9], extra: BLOOD, land: { ...still, glow: swirl(16) }, shine: (X, Y, t) => 3 * sin(hypot(X, Y * 1.6) * 0.1 - t * 18),
    move: (i, t) => i === 3 ? { sy: 1 + 0.08 * sin(PI * seg(t, -0.06, 0.02)) } : i === 4 ? { dx: quake(t, 0.02, 0.3, 3.4) } : i === 5 ? { dy: 16 * ease(seg(t, 0.5, 0.95)) } : {},
    more: (S, t, { E, W1, hot }) => { spray(S, t, -0.14, 30, 130, 170, [hot, E(2), W1], { q: 5, size: 1.9 }); spray(S, t, 0.02, 64, 200, 240, [hot, E(3), E(2), W1], { size: 2.2, life: 0.75, g: 250 }); mist(S, t, 0.02, 26, 70, 146, 7, 5, [E(2), E(1)], 7, 0.4); spray(S, t, 0.9, 26, 110, 130, [E(2), W1], { q: 11, size: 1.8 }); } });

  /* ----- 6차, 7차 ----- */
  // 수라의 도끼: 불타는 도끼가 하늘에서 떨어져 땅을 사방으로 쪼갠다
  show('asuraaxe', { dive: 1, at: DROP, by: BY, end: [1.45, 1.95], extra: [...DUST.slice(0, 2), EMBER[1], EMBER[2]], land: still, heart: 60, shine: blaze,
    move: (i, t) => i === 1 || i === 2 ? { dy: fall([42, 42, 10], t, i) } : i === 3 || i === 4 ? { dx: quake(t, 0, 0.28, 3.4) } : {},
    more: (S, t, { E, W1, hot }) => { if (t < 0) for (let i = 0; i < 22; i++) { const q = (rnd(i) + t * 2.6 + 3) % 1; S.ball((rnd(i * 3) - 0.5) * 22, 0, 60 + 40 * q + 30 * (1 - K.dive(t)), 1.7 * (1 - q) * seg(t, -0.45, -0.3), i % 2 ? E(2) : E(3)); } shards(S, t, 0, 44, 170, 240, 2.3, [E(0), E(1)], 3); spray(S, t, 0, 54, 200, 220, [hot, W1, E(3), E(2)], { size: 2.1 }); mist(S, t, 0.02, 24, 50, 124, 9, 5.5, [E(1), E(0)], 7, 0.45); motes(S, t, 0.1, 1.6, 34, 44, 76, [E(3), E(2)], 3, 1.3); } });
  // 지옥의 팔: 땅의 틈마다 팔이 뻗어 나와, 때릴 때마다 한꺼번에 내리친다
  show('hellarms', { ...beat, how: ['mix', 'rise', 'rise', 'rise', 'mix', 'mix', 'mix', 'mix'], beats: { gap: 0.3, p: [4, 3], on: 0.15, rest: 0.3, to: 0.1 }, extra: [...DUST.slice(0, 2), EMBER[1], EMBER[2]], land: still, shine: blaze, move: (i, t) => i === 4 ? { dx: 1.6 * sin(t * 60) } : i === 3 ? { sy: 1 + 0.03 * sin(t * 20) } : {},
    more: (S, t, { E, W1, hot, of }) => { each(of, 0.3, (b, n) => { shards(S, t, b, 20, 150, 200, 2.2, [E(0), E(1)], n * 7); spray(S, t, b, 26, 190, 170, [hot, W1, E(3), E(2)], { q: n * 9, size: 1.9 }); mist(S, t, b, 12, 60, 130, 7, 5, [E(1), E(0)], n * 5, 0.4); }); motes(S, t, -0.2, of * 0.3, 40, 64, 60, [E(3), E(2)], 3); } });
  // 터지는 심장: 금테를 두른 심장이 두근거리며 부풀다 산산이 터진다
  show('burstheart', { at: [-0.3, -0.25, -0.16, -0.08, 0.02, 0.26, 0.7, 1.1], by: [0.05, 0.06, 0.05, 0.05, 0.03, 0.12, 0.18, 0.2], end: [1.24, 1.75], extra: [...BLOOD.slice(1), '#ffd870'], land: { ...still, glow: glint(3, 26), end: [0.16, 0.42] }, heart: 90, shine: glint(4, 30),
    move: (i, t) => i < 4 ? { sx: 1 + 0.07 * max(0, sin(t * 42)), sy: 1 + 0.07 * max(0, sin(t * 42)) } : i === 4 ? { dx: quake(t, 0.02, 0.24, 3) } : i === 5 || i === 6 ? { sx: 1 + 0.5 * seg(t, 0.26, 1.1), sy: 1 + 0.18 * seg(t, 0.26, 0.6), dy: 30 * seg(t, 0.4, 1.1) ** 2 } : {},
    more: (S, t, { E, W1, hot }) => { spray(S, t, 0.02, 70, 240, 150, [E(1), E(2), W1, E(3)], { size: 2.2, life: 0.8, z0: 50 }); shards(S, t, 0.03, 50, 210, 130, 2.5, [hot + 3, hot + 8, E(1), E(3)], 3, 52); spray(S, t, 0.14, 36, 260, 90, [E(1), E(2)], { q: 9, size: 1.9, z0: 40 }); motes(S, t, 0.3, 1.5, 34, 76, 50, [E(1), E(2), E(3)], 3, 1.3); } });
  // 검은 태양: 머리 위에서 검은 해가 자라며 적을 빨아들이다가, 불기둥을 쏟고 식어 부서진다
  show('blacksun', { dive: 1, at: [-0.6, -0.5, -0.36, -0.2, -0.01, 0.42, 0.96, 1.32], by: [0.06, 0.08, 0.1, 0.1, 0.04, 0.14, 0.16, 0.2], how: ['mix', 'mix', 'mix', 'mix', 'fall', 'mix', 'mix', 'mix'], end: [1.5, 2.05], extra: [...DUST.slice(0, 2), EMBER[1], EMBER[2]], land: still, heart: 120, shine: blaze,
    move: (i, t) => i === 4 ? { dx: quake(t, 0, 0.3, 2.6) } : i === 5 ? { dy: 2 * sin(t * 7) } : i === 6 ? { dy: 12 * seg(t, 1, 1.5) ** 2 } : {},
    more: (S, t, { E, W1, hot }) => { for (let i = 0; i < 64; i++) { const q = (rnd(i * 3) + t * 1.5 + 2) % 1, r = 100 * (1 - q) ** 1.3, a = i * 2.4 + q * 4, o = seg(t, -0.5, -0.25) * (1 - seg(t, -0.08, 0.04)); S.ball(cos(a) * r, sin(a) * r * 0.9, 3 + 76 * q * q, 1.8 * o * sin(q * PI), i % 3 ? E(i % 2) : E(3)); } spray(S, t, 0, 60, 210, 230, [hot, W1, E(3), E(2)], { size: 2.1 }); shards(S, t, 0, 36, 160, 230, 2.2, [E(0), E(1)], 3); mist(S, t, 0.03, 26, 50, 130, 9, 6, [E(1), E(0)], 7, 0.5); motes(S, t, 0.2, 1.8, 40, 54, 90, [E(3), E(2)], 3, 1.3); } });
  // 천 자루 대검: 때릴 때마다 큰 칼 한 자루와 작은 칼 둘이 쏟아져 여기저기 꽂히고, 핏빛으로 터진다
  const FALL = 0.26, page = (T) => T < 0.05 ? 4 : T < 0.16 ? 5 : T < 0.62 ? 2 : T < 0.84 ? 6 : 7, GAP = 0.25, stab = (n) => { const a = n * 2.4 + 0.5, r = n ? 34 + 58 * ((n * 0.618) % 1) : 0; return [cos(a) * r * 1.5, sin(a) * r * 0.68]; };
  const swords = (kind) => (S, t, { A, box, of }) => { const [W, H, PX, PY] = box; for (const n of [...Array(of * 3).keys()].sort((a, b) => stab(a)[1] - stab(b)[1])) { const big = n % 3 === 0, T = t - floor(n / 3) * GAP - (n % 3) * 0.06, [x, y] = stab(n), k = big ? 1 : 0.62, B = [W, H, round(PX + x), round(PY + y)];
    if (T >= 0 && T < 1.2) { const s = A[kind + page(T)], off = seg(T, 0.92, 1.2); if (s) stand(S, B, s, k, k, null, 2 + y / 100, (c, X, Y) => off && WAY.mix(X, Y) < off ? 0 : c); }
    else if (kind === 'b' && T > -FALL && T < 0) { const q = (-T / FALL) ** 1.3; stand(S, [W, H, B[2], round(B[3] - 4 - 170 * q)], A.f0, k * 0.9, k, null, 3); } } };
  show('swordrain', { at: Array(8).fill(9), from: -0.3, by: quick(), end: [1.24, 1.28], vary: GAP, view: [460, 330, 230, 216], extra: [...DUST.slice(0, 2), BLOOD[2], BLOOD[3]], land: { under: swords('g') },
    more: (S, t, k) => { swords('b')(S, t, k); const { E, W1, of } = k; for (let n = 0; n < of * 3; n++) { const T = t - floor(n / 3) * GAP - (n % 3) * 0.06, [x, y] = stab(n), big = n % 3 === 0; if (T > 0 && T < 0.55) for (let i = 0; i < (big ? 16 : 7); i++) { const a = i * 2.4, v = 76 * (0.5 + rnd(i * 7 + n)), z = 6 + 130 * (0.4 + rnd(i * 3 + n)) * T - 240 * T * T; if (z > 0) S.ball(x / 2 + cos(a) * v * T, y + sin(a) * v * T, z, 1.8 * (1 - T / 0.55), i % 4 ? i % 2 ? E(2) : W1 : E(1)); } } } });
  // 세상 가르기: 하늘만 한 칼이 비스듬히 내려와 땅을 X자로 가르고 불길이 치솟는다
  show('worldsplit', { dive: 1, at: [-0.6, -0.46, -0.24, -0.06, 0.02, 0.44, 1.06, 1.38], by: [0.1, 0.1, 0.08, 0.04, 0.04, 0.14, 0.16, 0.2], end: [1.6, 2.15], turn: 1, extra: [...DUST.slice(0, 2), EMBER[1], EMBER[2]], land: still, heart: 50, shine: blaze,
    move: (i, t) => i === 1 || i === 2 ? { dx: -26 * (1 - K.dive(t)), dy: -18 * (1 - K.dive(t)) + 34 * K.dive(t) } : i === 3 || i === 4 ? { dx: quake(t, 0, 0.36, 3.8) } : {},
    more: (S, t, { E, W1, hot }) => { for (const a of [0.42, PI - 0.42, PI + 0.42, -0.42]) for (let i = 0; i < 16; i++) { const g = t - i * 0.006, r = 8 + i * 5.2; if (g > 0 && g < 0.7) S.ball(cos(a) * r + 20 * (rnd(i * 3) - 0.5) * g, sin(a) * r * 1.1, 4 + (150 + 80 * rnd(i * 7)) * g - 260 * g * g, 2.4 * (1 - g / 0.7), i % 3 ? E(2 + i % 2) : W1); } shards(S, t, 0, 54, 210, 260, 2.4, [E(0), E(1)], 3); spray(S, t, 0, 60, 220, 220, [hot, W1, E(3), E(2)], { size: 2.2 }); mist(S, t, 0.02, 40, 70, 162, 10, 6.5, [E(1), E(0)], 7, 0.5); motes(S, t, 0.1, 1.9, 46, 70, 90, [E(3), E(2), hot], 3, 1.3); } });
};
