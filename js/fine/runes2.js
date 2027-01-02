// 2차 갈래마다 따로 둔 각인석의 효과. runes.js가 불러 공용 꾸밈을 입힌다. (js/fx.js의 붓, kit.js의 부품) => { look, tint, above }
//   tint: 꾸밈의 색. above: 머리 위에 큰 것이 뜨는 것(문양을 그 뒤에 크게 비춘다)
export default (B, K) => {
  const { sin, cos, abs, sqrt, hypot, round, floor, min, max, TAU, INK, rnd, al, ease, dot, disc, hoop, line, star, seg, LAVA, HOLY, STONE, DIRT, INKS, STAR, LILAC, SOOT, INKPOOL, MOONS, REDS, STEEL, FROST, BOLTS, LIFE, SOUL, WATER, nz, field, bar, flare, scorch, rift, rise, rubble, sparks, dust, embers, blaze, circle, gather, ring, wave, pool, whirl, crystal, wings, plus, beam, fog, slash, pow, air, streaks, around, thunder, shield, hand, flower, petal, drift, drops, crown, aura, lifts, coil, moon, sound, night, note } = K;
  const IRON = ['#1c2438', '#34425e', '#56698c', '#8298bc', '#b4c8e4', '#e2ecfa', '#ffffff'], GORE = ['#1c060c', '#4c0c16', '#8c1420', '#cc2428', '#f8564a', '#ffb08c', '#fff0e0'], CROW = ['#0c0e1a', '#1c2238', '#303a5c', '#4c5a88', '#8494c4', '#c4d0f0', '#ffffff'], WOODS = ['#2a180e', '#52301a', '#7c4c28', '#a8713c', '#d09c5c', '#f0cc90', '#fff2d0'], VOID = ['#0c0618', '#1e0f38', '#3a1c70', '#6436b8', '#9a68f0', '#d4b4ff', '#ffffff'], BRIAR = ['#10200e', '#1e3c18', '#346424', '#558c34', '#86b84c', '#c0e078', '#f4ffc8'], SEEDS = ['#1c3c14', '#3c6c1c', '#6ca428', '#a4d840', '#d8f87c', '#f8ffc8', '#ffffff'], STORM = ['#1c1048', '#3c2490', '#6c48d8', '#a080ff', '#d0b8ff', '#f0e8ff', '#ffffff'], SHELL = ['#241c10', '#4a3c1c', '#74602c', '#a48c44', '#d0bc6c', '#f0e4a8', '#fffbe0'], TEARS = ['#1c3c70', '#3468b0', '#5c9ce4', '#90c8fa', '#c4e8ff', '#ecfaff', '#ffffff'], DOWN = ['#404c74', '#6c7ca8', '#a0b0d4', '#ccd8f0', '#eaf0fc', '#ffffff', '#ffffff'], CHI = ['#102c58', '#1c5490', '#3488d0', '#64bcf4', '#a4e0ff', '#dcf6ff', '#ffffff'], DANTIAN = ['#1c1c5c', '#40389c', '#7060dc', '#a494ff', '#d0c8ff', '#f0ecff', '#ffffff'], GOLDEN = ['#4a2c0c', '#8a5a18', '#c8902c', '#f0c04c', '#ffe48c', '#fff6cc', '#ffffff'], BRONZE = ['#2c160a', '#5c3012', '#945420', '#c88434', '#f0b858', '#ffe49c', '#fff8dc'], MOONLIT = ['#28306c', '#5c5c98', '#b09858', '#ecd060', '#fff094', '#fffad4', '#ffffff'];
  const PAINTS = ['#e0484a', '#f0b83a', '#4ac07a', '#4a9af0', '#b06ae0'].map(B.tone);
  const at = (e, i, n, m = 0.92) => { const a = i * 2.4 + e.q + e.n * 1.3, r = e.rx * sqrt((i + 0.5) / n) * m; return [e.x + cos(a) * r, e.y + sin(a) * r / 2]; };
  const round_ = (e, n, r, spin, draw) => { const L = []; for (let i = 0; i < n; i++) { const a = i / n * TAU + spin; L.push([e.x + cos(a) * r, e.y + sin(a) * r / 2, i, a]); } L.sort((p, q) => p[1] - q[1]).forEach(p => draw(...p)); };   // 둘레에 세운 것을 뒤에서 앞으로 그린다
  const first = (draw) => (e) => { if (!e.n) draw(e); };
  const smear = (x, y, r, c, o, q) => { if (o <= 0 || r < 1) return; al(o); disc(x, y, r, c[1], r / 2); disc(x - r * 0.15, y - r * 0.1, r * 0.75, c[3], r * 0.36); disc(x - r * 0.3, y - r * 0.18, r * 0.25, c[5], r * 0.1); for (let i = 0; i < 6; i++) { const a = i * 1.1 + q; disc(x + cos(a) * r * 1.25, y + sin(a) * r * 0.62, r * (0.12 + rnd(q + i) * 0.16), c[2], r * 0.1); } al(1); };
  const heart = (e, key, x, y, r, c, o) => { if (o <= 0 || r < 2) return; al(o); field(e, key, x, y, -r * 1.3, -r * 1.2, r * 1.3, r * 1.3, c, (u, v) => { const X = u / r, Y = -v / r, h = Y > 0.35 ? 0.55 - hypot(abs(X) - 0.5, Y - 0.35) : Y < -1.1 ? -1 : 1.05 * ((Y + 1.1) / 1.45) ** 0.72 - abs(X); if (h < 0) return 0; if (h < 0.09) return 0.07; const vein = abs(nz(u * 3 + 9, v * 3 + e.a * 20) - 0.5) < 0.025; return (vein ? 0.3 : 0.54) - X * 0.17 + Y * 0.06 + (hypot(X + 0.5, Y - 0.5) < 0.2 ? 0.4 : 0); }, 0.3); al(1); };
  const look = {
    // ── 기사 ──
    '무너지지 않는 방패': { d: 1.4, cast: 0.3, ready: e => gather(e, IRON, 12, -18, 22),   // 성벽만 한 방패가 떨어져 땅에 박힌다
      dn: e => { const t = e.a, gone = seg(t, 0.9, 1.4); scorch(e, 27, 0.4, SOOT, gone); flare(e, t / 0.24, IRON, 36); al(1 - gone); rift(e, 8, 33, seg(t, 0.03, 0.13), 1.1 - t, IRON, 2.8); al(1); for (const d of [0, 0.12]) ring(e, 46, (t - d) / 0.34, IRON, 2.5); wave(e, 'w', 42, (t - 0.03) / 0.5, DIRT, 0.4); } },
    '창의 숲': { d: 0.68,
      dn: e => { const t = e.a; if (!e.n) scorch(e, e.rx, 0.3, SOOT, seg(t, 0.3, 0.68)); ring(e, e.rx * 1.08, t / 0.34, IRON, 1.5); } },
    // ── 광전사 ──
    '핏빛 울부짖음': { d: 1.4, cast: 0.3, ready: e => gather(e, GORE, 13, -16, 22),   // 등 뒤에 핏빛 짐승의 머리가 떠올라 입을 벌린다
      dn: e => { const t = e.a, gone = seg(t, 0.9, 1.4); pool(e, 'p', e.rx * 0.7 * ease(seg(t, 0, 0.2)), GORE, 0.6, gone); flare(e, t / 0.25, GORE); for (const d of [0, 0.1, 0.2, 0.3]) ring(e, e.rx * 1.15, (t - d) / 0.34, GORE, 2); wave(e, 'w', e.rx * 1.12, t / 0.5, GORE, 0.45); } },
    '들끓는 심장': { d: 1.6,
      dn: e => { const t = e.a, gone = seg(t, 1.05, 1.6); pool(e, 'p', 24 * ease(seg(t, 0, 0.2)), GORE, 0.7, gone, 26); al(1 - gone); rift(e, 9, 30, seg(t, 0, 0.18), 0.9 + 0.35 * sin(t * 22) - t * 0.4, GORE, 2.4); al(1); aura(e, 'a', 18, 54, GORE, 0.65 * seg(t, 0, 0.1) * (1 - seg(t, 0.9, 1.5))); for (const d of [0, 0.28, 0.56]) ring(e, 38, (t - d) / 0.3, GORE, 2); },
      up: e => { const t = e.a, b = 1 + 0.2 * max(0, sin(t * 22)) ** 3, k = ease(seg(t, 0, 0.1)), o = 1 - seg(t, 0.36, 0.55), y = e.y - 35; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.3, r = 13 * k, l = 8 + 7 * sin(t * 22 + i); if (o > 0) { al(o); line(e.x + cos(a) * r, y + sin(a) * r, e.x + cos(a + 0.25) * (r + l), y + sin(a + 0.25) * (r + l), GORE[2], 1.5); line(e.x + cos(a) * r, y + sin(a) * r, e.x + cos(a + 0.25) * (r + l), y + sin(a + 0.25) * (r + l), GORE[5], 0.5); } } al(1); heart(e, 'h', e.x, y, 12.5 * k * b, GORE, o); drops(e, 12, [GORE], 60, 95, t, 0.9, 1.5, 20); embers(e, 16, LAVA, 20, 46, t, 1.5); } },
    // ── 암살자 ──
    '그림자 손아귀': { d: 1.3, fall: 0.3,
      mark: e => pool(e, 'p', e.rx * 1.15 * e.k, VOID, 0.6),
      dn: e => { const t = e.a, gone = seg(t, 0.75, 1.3); pool(e, 'p', e.rx * (1.15 - 0.25 * ease(seg(t, 0, 0.3))), VOID, 0.9, gone, 18); ring(e, e.rx * 1.35, 1 - t / 0.3, VOID, 2); ring(e, e.rx, (t - 0.24) / 0.36, VOID, 1.5); } },
    // ── 사냥꾼 ──
    '까마귀 떼': { d: 0.75, fall: 0.3,
      mark: first(e => circle(e, e.rx, CROW, e.k * 1.4, 7, 1.2)),
      dn: e => { const t = e.a; if (!e.n) pool(e, 'shade', e.rx * 0.95, CROW, 0.35, seg(t, 0.35, 0.75)); ring(e, e.rx * 1.08, t / 0.34, CROW, 1.5); } },
    '용 잡는 쇠뇌': { d: 1.1, cast: 0.34, ready: e => { const k = ease(e.k), s = e.s || 1, x = e.x + s * 8, y = e.y - 14; al(min(1, e.k * 3)); for (const [w, c] of [[3.6, INK], [2.2, WOODS[3]]]) for (const m of [-1, 1]) line(x, y, x - s * 7 * k, y + m * 17, c, w); for (const m of [-1, 1]) line(x - s * 7 * k, y + m * 17, x - s * 17 * k, y, '#f4ead0', 0.5); al(1); gather(e, GOLDEN, 10, -14); },   // 쇠뇌를 당겼다가 통나무 화살을 쏜다
      dn: e => { const t = e.a, gone = seg(t, 0.65, 1.1); scorch(e, 24, 0.4, SOOT, gone); al(1 - gone); rift(e, 5, 34, seg(t, 0.04, 0.14), 0.9 - t, GOLDEN, 2.6, e.s > 0 ? [-0.5, -0.1, 0.3, 0.7] : [2.5, 2.9, 3.3, 3.7]); al(1); ring(e, 40, (t - 0.04) / 0.3, GOLDEN, 2); } },
    '가시덤불 밭': { d: 1.7, fall: 0.3,
      mark: e => circle(e, e.rx, BRIAR, e.k * 1.4, 7, 0.8),
      dn: e => { const t = e.a, g = ease(seg(t, 0, 0.28)), gone = seg(t, 1.2, 1.7); pool(e, 'p', e.rx * g, BRIAR.slice(0, 4), 0.55, gone, 2); al(1 - gone); for (let i = 0; i < 9; i++) { let a = i / 9 * TAU + e.q, x = e.x, y = e.y, r = 0; const b = i % 2 ? 1 : -1, n = 26; for (let j = 0; j < n * g; j++) { a += b * (0.05 + j * 0.011); r = e.rx / n * 1.5; const X = x + cos(a) * r, Y = y + sin(a) * r / 2, w = 2.6 * (1 - j / n) + 0.8; line(x, y, X, Y, BRIAR[0], w + 1.2); line(x, y, X, Y, BRIAR[3], w); line(x, y - 0.5, X, Y - 0.5, BRIAR[5], 0.5); if (j % 3 === 1) { const c = a + (j % 2 ? 1.3 : -1.3); line(X, Y, X + cos(c) * 3.4, Y + sin(c) * 2.4, BRIAR[0], 1.5); line(X, Y, X + cos(c) * 3, Y + sin(c) * 2, '#f0dcb0', 0.6); } x = X; y = Y; } } al(1); ring(e, e.rx * 1.12, t / 0.36, BRIAR, 2); } },
    // ── 원소술사 ──
    '뇌신의 창': { d: 1.2, cast: 0.34, ready: e => { gather(e, STORM, 13, -18, 24); thunder(e.x - 9, e.y - 52, e.x + 9, e.y - 40, STORM, e.q + floor(e.a * 30), 0.6); },
      dn: e => { const t = e.a, gone = seg(t, 0.7, 1.2); scorch(e, 29, 0.5, SOOT, gone); flare(e, t / 0.24, STORM, 40); for (let i = 0; i < 7; i++) { const k = seg(t, 0.03 + i * 0.01, 0.14), o = 1 - seg(t, 0.35 + rnd(i) * 0.3, 0.9), a = i / 7 * TAU + e.q; if (o <= 0 || k <= 0) continue; al(o); thunder(e.x, e.y, e.x + cos(a) * 40 * k, e.y + sin(a) * 20 * k, i % 2 ? BOLTS : STORM, e.q + i * 5 + floor(t * 22), 0.55); } al(1); for (const d of [0, 0.14]) ring(e, 48, (t - d) / 0.3, STORM, 2.5); } },
    '세 원소의 고리': { d: 1.7,
      dn: e => { const t = e.a, gone = seg(t, 1.1, 1.7); circle(e, 31, GOLDEN, seg(t, 0, 0.2) * 1.3, 3, 1.5, gone); for (const [i, c] of [LAVA, FROST, BOLTS].entries()) { ring(e, 42, (t - i * 0.13) / 0.4, c, 2); aura({ ...e, x: e.x + (i - 1) * 9 }, 'a' + i, 9, 44, c, 0.5 * seg(t, i * 0.06, 0.2) * (1 - seg(t, 0.8, 1.5))); } },
      up: e => { const t = e.a, o = 1 - seg(t, 0.44, 0.6), r = 23 * ease(seg(t, 0, 0.12)) * (1 - 0.25 * seg(t, 0.3, 0.55)); if (o > 0) { al(o); for (const [i, c] of [LAVA, FROST, BOLTS].entries()) { const N = c.length; for (let j = 15; j >= 0; j--) { const a = i * TAU / 3 + t * 11 - j * 0.1, x = e.x + cos(a) * r, y = e.y - 19 - j * 0.15 + sin(a) * r * 0.45, q = 1 - j / 16; disc(x, y, 4.2 * q, c[max(1, N - 2 - floor(j / 4))]); if (!j) { disc(x, y, 5.6, INK); if (i === 0) { disc(x, y, 5, LAVA[4]); disc(x - 1, y + 0.6, 3, LAVA[6]); blaze(e, x, y - 2, 4.5, 13, LAVA, 1, t, 1); } else if (i === 1) { crystal(x, y + 7, 14, 4, 0, FROST, 2); } else { disc(x, y, 4.4, BOLTS[3]); disc(x, y, 2.4, '#fff'); for (let z = 0; z < 3; z++) thunder(x, y, x + cos(z * 2.1 + t * 20) * 10, y + sin(z * 2.1 + t * 20) * 9, BOLTS, z + floor(t * 30), 0.4); } } } } al(1); } pow(e.x, e.y - 19, 30, (t - 0.42) / 0.24, GOLDEN, e.q, 14); embers(e, 8, LAVA, 22, 44, t, 1.5); embers({ ...e, q: e.q + 3 }, 8, FROST, 22, 44, t, 1.5); lifts(e, 9, 20, 46, t, 1.4, BOLTS); } },
    // ── 정령술사 ──
    '씨앗 소나기': { d: 0.85, fall: 0.3,
      mark: first(e => circle(e, e.rx, LIFE, e.k * 1.4, 5, 1.2)),
      dn: e => { const t = e.a; for (let i = 0; i < 5; i++) { const [x, y] = at(e, i, 5), k = seg(t, 0.13 + i * 0.025, 0.3 + i * 0.025); al(0.8 * (1 - seg(t, 0.55, 0.85))); disc(x, y, 8 * ease(k), SEEDS[1], 4 * ease(k)); disc(x, y, 6 * ease(k), SEEDS[2], 3 * ease(k)); } al(1); ring(e, e.rx * 1.08, t / 0.36, SEEDS, 1.5); } },
    '산거북의 걸음': { d: 1.5, fall: 0.3,   // 숲을 등에 진 거북 정령이 내려앉는다
      mark: e => { al(0.5 * e.k); disc(e.x, e.y, e.rx * 0.8 * e.k, INK, e.rx * 0.4 * e.k); al(1); circle(e, e.rx, SHELL, e.k * 1.4, 6, 0.7); },
      dn: e => { const t = e.a, gone = seg(t, 0.95, 1.5); scorch(e, e.rx * 0.9, 0.5, SOOT, gone); flare(e, t / 0.24, SHELL); al(1 - gone); rift(e, 11, e.rx * 1.05, seg(t, 0, 0.13), 1 - t, SHELL, 3); al(1); for (const d of [0, 0.12, 0.24]) ring(e, e.rx * 1.2, (t - d) / 0.36, d ? LIFE : SHELL, 2.5); wave(e, 'w', e.rx * 1.15, t / 0.5, DIRT, 0.45); } },
    // ── 사제 ──
    '천사의 눈물': { d: 1.5, cast: 0.34, ready: e => gather(e, TEARS, 12, -20, 22),
      dn: e => { const t = e.a, gone = seg(t, 0.95, 1.5); pool(e, 'p', 32 * ease(seg(t, 0.05, 0.25)), TEARS, 0.75, gone, 22); for (const d of [0.05, 0.19, 0.33, 0.47]) ring(e, 45, (t - d) / 0.46, TEARS, 1.5); circle(e, 27, HOLY, seg(t, 0.05, 0.25) * 1.3, 8, 1, gone); } },
    '감싸는 날개': { d: 1.6, fall: 0.3,
      mark: e => circle(e, e.rx, HOLY, e.k * 1.4, 8, 1),
      dn: e => { const t = e.a, gone = seg(t, 1, 1.6); flare(e, t / 0.3, DOWN); circle(e, e.rx, HOLY, 1, 8, 1, gone); for (const d of [0, 0.16, 0.32]) ring(e, e.rx * 1.15, (t - d) / 0.4, d ? HOLY : DOWN, 2); } },
    // ── 성기사 ──
    '빛의 망치질': { d: 0.66,
      dn: e => { const t = e.a; round_(e, 2, e.rx * 0.68, e.q + e.n * 1.25, (x, y, i) => { const p = { ...e, x, y }; if (i === 0) scorch(p, 15, 0.45, SOOT, seg(t, 0.35, 0.66)); al(1 - seg(t, 0.3, 0.6)); rift({ ...p, q: e.q + i * 4 + e.n }, 5, 17, seg(t, 0.06, 0.14), 1.2 - t * 1.8, HOLY, 1.8); al(1); ring(p, 24, (t - 0.06) / 0.28, HOLY, 2); }); ring(e, e.rx * 1.1, (t - 0.06) / 0.36, HOLY, 1.5); } },
    '빛의 성채': { d: 1.6,
      dn: e => { const t = e.a, gone = seg(t, 1, 1.6); circle(e, 31, HOLY, seg(t, 0, 0.2) * 1.3, 6, 0.8, gone); flare(e, t / 0.28, HOLY, 32); for (const d of [0, 0.18]) ring(e, 42, (t - d) / 0.4, HOLY, 2); keep(e, false); },
      up: e => { const t = e.a; keep(e, true); pow(e.x, e.y - 15, 26, (t - 0.14) / 0.24, HOLY, e.q, 12); lifts(e, 12, 26, 44, t, 1.4, HOLY); embers(e, 12, HOLY, 28, 40, t, 1.5); } },
    // ── 기공사 ──
    '하늘을 덮는 손바닥': { d: 1.1, cast: 0.34, ready: e => gather(e, CHI, 14, -16, 24),
      dn: e => { const t = e.a; if (e.n < 2) { ring(e, 36, t / 0.24, CHI, 2); return; } const gone = seg(t, 0.65, 1.1); al(0.8 * (1 - gone)); for (const [o, c] of [[1.4, CHI[0]], [0, CHI[2]]]) { disc(e.x, e.y + 2, 15 + o, c, 8 + o / 2); for (const [u, v] of [[-22, -3], [-11, -11], [0, -14], [11, -12], [20, -7]]) line(e.x + u * 0.5, e.y + 2 + v * 0.4, e.x + u, e.y + v, c, 5 + o * 2); } al(1); al(1 - gone); rift(e, 10, 40, seg(t, 0, 0.12), 1 - t, CHI, 2.2); al(1); for (const d of [0, 0.1]) ring(e, 50, (t - d) / 0.34, CHI, 2.5); wave(e, 'w', 46, t / 0.5, CHI, 0.4); } },
    '학의 춤': { d: 0.62,
      dn: e => { const t = e.a; whirl(e, 'w', e.rx * 1.05, DOWN.slice(0, 6), 3, 2 * e.s, 0.7 * (1 - seg(t, 0.25, 0.6)), 4); ring(e, e.rx * 1.1, t / 0.34, CHI, 1.5); } },
    '단전 열기': { d: 1.5, fall: 0.3,
      mark: e => circle(e, e.rx, DANTIAN, e.k * 1.4, 8, -1.6),
      dn: e => { const t = e.a, gone = seg(t, 0.95, 1.5); whirl(e, 'w', e.rx * 1.1, DANTIAN, 5, 1.3, 0.95 * (1 - gone), 5); flare(e, t / 0.25, DANTIAN); for (const d of [0, 0.1, 0.2]) ring(e, e.rx * 1.25, (t - d) / 0.34, d ? CHI : DANTIAN, 2.5); } },
    '고요한 물거울': { d: 1.6,   // 등 뒤에 둥근 물거울이 서고 물방울이 둘레를 돈다
      dn: e => { const t = e.a, gone = seg(t, 1, 1.6), r = 25 * ease(seg(t, 0, 0.2)), y = e.y - 21; pool(e, 'p', 27 * ease(seg(t, 0, 0.2)), WATER, 0.65, gone, 10); for (const d of [0, 0.25, 0.5]) ring(e, 38, (t - d) / 0.5, CHI, 1.5); if (r > 2 && gone < 1) { al((1 - gone) * 0.9); field(e, 'm', e.x, y, -r, -r, r, r, CHI, (u, v) => { const d = hypot(u, v) / r; if (d > 1) return 0; if (d > 0.93) return 0.95; if (d > 0.87) return 0.12; const q = hypot(u + 5, v - 3), w = sin(q * 0.9 - t * 15) * (1 - seg(t, 0.1, 1.2)); return 0.42 + w * 0.17 + ((u - v) / r > 0.25 && (u - v) / r < 0.52 ? 0.3 : 0) - v / r * 0.14; }, 0.7); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; disc(e.x + cos(a) * r, y + sin(a) * r, 2.3, CHI[0]); disc(e.x + cos(a) * r, y + sin(a) * r, 1.6, CHI[5]); } al(1); } },
      up: e => { const t = e.a, o = 1 - seg(t, 0.38, 0.58); if (o > 0) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t * 5, x = e.x + cos(a) * 23, y = e.y - 9 - (i % 3) * 8 + sin(a) * 8; if (sin(a) < -0.2) continue; al(o); disc(x, y, 2.9, CHI[0]); disc(x, y, 2.3, CHI[3]); disc(x - 0.7, y - 0.8, 1, '#fff'); al(1); } crown(e, 29, 15, 14, [WATER], t, 0.45); drops(e, 12, [WATER], 55, 100, t, 0.9, 1.4, 6); embers(e, 10, CHI, 22, 40, t, 1.5); } },
    // ── 채색사 ──
    '물감 폭죽': { d: 0.9, fall: 0.3,
      mark: first(e => circle(e, e.rx, LILAC, e.k * 1.4, 5, 1.5)),
      dn: e => { const t = e.a; for (let i = 0; i < 5; i++) { const [x, y] = at(e, i, 5), k = ease(seg(t, 0.14, 0.34)); smear(x, y, (5 + rnd(e.q + i) * 4) * k, PAINTS[(i + e.n) % 5], 0.85 * (1 - seg(t, 0.55, 0.9)), e.q + i); } ring(e, e.rx * 1.1, t / 0.36, PAINTS[e.n % 5], 1.5); } },
    '쏟아진 팔레트': { d: 1.5, cast: 0.34, ready: e => { gather(e, PAINTS[floor(e.a * 20) % 5], 14, -18, 24); },
      dn: e => { const t = e.a, gone = seg(t, 1, 1.5); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + e.q, r = i % 2 ? 29 : 17, k = ease(seg(t, 0.05 + i * 0.006, 0.24)); smear(e.x + cos(a) * r * k, e.y + sin(a) * r * k / 2, (i % 2 ? 6 : 9) * k, PAINTS[i % 5], 0.9 * (1 - gone), i); } for (const [i, c] of PAINTS.entries()) ring(e, 50, (t - 0.04 - i * 0.06) / 0.36, c, 2); } },
    '액자 속 세상': { d: 1.5, fall: 0.3,   // 금빛 액자가 뒤에 서고 그 안의 풍경이 살아 움직인다
      mark: e => circle(e, e.rx * 1.3, GOLDEN, e.k * 1.4, 4, 0.7),
      dn: e => { const t = e.a, k = ease(seg(t, 0, 0.16)), gone = seg(t, 1, 1.5), w = 35 * k, h = 50 * k, y = e.y + 3; ring(e, e.rx * 1.4, 1 - t / 0.3, GOLDEN, 2); if (k > 0.1 && gone < 1) { al(1 - gone); bar(e.x - w - 1, y - h - 1, w * 2 + 2, h + 2, INK); bar(e.x - w, y - h, w * 2, h, GOLDEN[2]); bar(e.x - w, y - h, w * 2, 1.5, GOLDEN[5]); bar(e.x - w, y - h, 1.5, h, GOLDEN[4]); bar(e.x - w + 3, y - h + 3, w * 2 - 6, h - 6, GOLDEN[0]); const W = w - 4.5, a = y - h + 4.5, H = h - 9; field(e, 'art', e.x, a, -W, 0, W, H, ['#3a2a6a', '#6a4aa0', '#c86a98', '#ffa880', '#ffe0a0', '#3c8a5c', '#66b85c', '#a8dc6c', '#fff6d8'], (u, v) => { const p = v / H, hill = 0.62 + sin(u * 0.16 + 1) * 0.08, near = 0.78 + sin(u * 0.11 + 4) * 0.07, S = hypot(u - 9, v - H * 0.34) / 6.5; if (p > near) return 0.72 + (nz(u * 7, v * 9) > 0.62 ? 0.11 : 0); if (p > hill) return 0.61; if (S < 1) return 0.97; return 0.06 + p * 0.75 + (nz(u * 2 + t * 24, v * 7) > 0.66 ? 0.11 : 0); }, 0.35); for (const [x, z] of [[-w, -h], [w, -h], [-w, 0], [w, 0]]) { disc(e.x + x, y + z, 4.5, INK); disc(e.x + x, y + z, 3.7, GOLDEN[3]); disc(e.x + x - 0.8, y + z - 0.9, 1.6, GOLDEN[6]); } al(1); } } },
    // ── 묵객 ──
    '먹구름 도포': { d: 1.6,
      dn: e => { const t = e.a, gone = seg(t, 1, 1.6), k = ease(seg(t, 0, 0.22)); pool(e, 'p', 30 * k, INKS, 0.7, gone, 9); fog(e, 'back', e.x, e.y - 22, 29 * k, 21 * k, INKPOOL, 0.95 * (1 - gone), 22); for (const d of [0, 0.2]) ring(e, 42, (t - d) / 0.42, INKS, 2); },
      up: e => { const t = e.a, o = 1 - seg(t, 0.36, 0.58); coil(e, 20, 36, 1.8, 7, INKS, seg(t, 0, 0.24), seg(t, 0.26, 0.56), e.q); if (o > 0) { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + t * 4, x = e.x + cos(a) * 24, y = e.y - 8 - (i % 3) * 8 + sin(a) * 9, r = 5.2 + rnd(i) * 2; if (sin(a) < -0.35) continue; al(o); disc(x, y, r + 0.9, INKS[0], r * 0.75 + 0.9); disc(x, y, r, INKS[3], r * 0.75); disc(x - 1, y - 1.2, r * 0.7, INKS[5], r * 0.45); hoop(x, y, r * 0.5, r * 0.36, 1, INKS[1], t * 6 + i, t * 6 + i + 4.2); al(1); } } drops(e, 14, [INKS], 70, 95, t, 0.9, 1.6, 8); embers(e, 12, INKS, 26, 40, t, 1.5); } },
    // ── 군악사 ──
    '하늘을 울리는 징': { d: 1.5, fall: 0.3,
      dn: e => { for (const d of [0, 0.2, 0.42]) sound(e, e.rx * 1.18, (e.a - d) / 0.46, BRONZE, 2, 20); } },
    '횃불 행진': { d: 1.7,
      dn: e => { for (const d of [0, 0.2, 0.4]) ring(e, 42, (e.a - d) / 0.4, LAVA, 2); },
      up: e => { const t = e.a; embers(e, 24, LAVA, 28, 58, t, 1.65); for (let i = 0; i < 4; i++) { const k = seg(t, i * 0.08, 0.75 + i * 0.1); if (k > 0 && k < 1) { al(min(1, (1 - k) * 2)); note(e.x + (i - 1.5) * 12 + sin(t * 6 + i) * 2, e.y - 22 - 32 * ease(k), 1.8, i % 2 ? HOLY : LAVA.slice(2), i % 2 === 0); } } al(1); } },
    // ── 현악사 ──
    '달맞이꽃 노래': { d: 0.95, fall: 0.3,
      mark: first(e => circle(e, e.rx, MOONLIT, e.k * 1.4, 8, 0.8)),
      dn: e => { const t = e.a; sound(e, e.rx * 1.08, t / 0.44, MOONLIT, 1.5, 10); } },
    '은빛 소리굽쇠': { d: 1.4, cast: 0.34, ready: e => gather(e, IRON, 12, -18, 22),
      dn: e => { const t = e.a, gone = seg(t, 0.9, 1.4); flare(e, t / 0.24, IRON, 34); for (const d of [0.04, 0.12, 0.2, 0.28, 0.38, 0.48]) sound(e, 46, (t - d) / 0.42, d * 100 % 3 > 1 ? SOUL : IRON, 2, 16); circle(e, 28, IRON, seg(t, 0.03, 0.2) * 1.4, 8, 1.6, gone); } },
  };
  // 둘레에 선 탑 여섯과 그 사이의 성벽. front: 캐릭터 앞쪽 절반
  const keep = (e, front) => { const t = e.a, up = (i) => ease(seg(t, i * 0.02, 0.12 + i * 0.02)), o = 1 - (front ? seg(t, 0.38, 0.58) : seg(t, 0.95, 1.5)); if (o <= 0) return; al(o); const P = (i) => { const a = i / 6 * TAU + TAU / 12; return [e.x + cos(a) * 27, e.y + sin(a) * 13.5, sin(a)]; }; const at_ = (i) => P(i)[2] > 0.1 === front;
    for (let i = 0; i < 6; i++) { const [x, y, z] = P(i), [X, Y, Z] = P((i + 1) % 6), h = 11 * up(i); if ((z + Z > 0) !== front || h < 1) continue; const n = max(1, round(abs(X - x) / 1)); for (let j = 0; j <= n; j++) { const q = j / n, a = x + (X - x) * q, b = y + (Y - y) * q, m = h + (floor(j / 3) % 2 ? 2.2 : 0); bar(a - 0.5, b - m - 0.5, 1, 0.5, HOLY[0]); bar(a - 0.5, b - m, 1, m, front ? HOLY[2] : HOLY[1]); bar(a - 0.5, b - m, 1, 1, HOLY[4]); if (j % 4 === 0) bar(a - 0.5, b - m * 0.6, 0.5, m * 0.3, HOLY[0]); } }
    for (let i = 0; i < 6; i++) { if (!at_(i)) continue; const [x, y] = P(i), h = 25 * up(i), w = 4.4; if (h < 2) continue; bar(x - w - 0.7, y - h - 0.7, w * 2 + 1.4, h + 2, HOLY[0]); bar(x - w, y - h, w * 2, h + 1, HOLY[3]); bar(x - w, y - h, w * 0.8, h + 1, HOLY[5] || '#fff'); bar(x + w - 2, y - h, 2, h + 1, HOLY[1]); for (const m of [-1, 0, 1]) { bar(x + m * 3.7 - 1.7, y - h - 3.4, 3.4, 4, HOLY[0]); bar(x + m * 3.7 - 1.1, y - h - 2.8, 2.2, 3.2, HOLY[4]); } bar(x - 0.9, y - h * 0.62, 1.8, h * 0.2, HOLY[0]); if (h > 20) star(x, y - h - 7, 3.2, '#ffffff'); } al(1); };
  // 둘레를 도는 횃불 여섯. front: 캐릭터 앞쪽 절반
  const tint = { '무너지지 않는 방패': IRON, '창의 숲': IRON, '핏빛 울부짖음': GORE, '들끓는 심장': GORE, '그림자 손아귀': VOID, '까마귀 떼': CROW.slice(1), '용 잡는 쇠뇌': GOLDEN, '가시덤불 밭': BRIAR, '뇌신의 창': STORM, '세 원소의 고리': GOLDEN, '씨앗 소나기': SEEDS, '산거북의 걸음': SHELL, '천사의 눈물': TEARS, '감싸는 날개': DOWN, '빛의 망치질': HOLY, '빛의 성채': HOLY,
    '하늘을 덮는 손바닥': CHI, '학의 춤': CHI, '단전 열기': DANTIAN, '고요한 물거울': CHI, '물감 폭죽': LILAC, '쏟아진 팔레트': GOLDEN, '액자 속 세상': GOLDEN, '먹구름 도포': INKS, '하늘을 울리는 징': BRONZE, '횃불 행진': LAVA, '달맞이꽃 노래': MOONLIT, '은빛 소리굽쇠': IRON };
  const above = ['핏빛 울부짖음', '산거북의 걸음', '천사의 눈물', '무너지지 않는 방패', '하늘을 덮는 손바닥', '하늘을 울리는 징', '은빛 소리굽쇠', '뇌신의 창'];
  return { look, tint, above };
};
