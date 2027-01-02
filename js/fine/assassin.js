// 암살자의 스킬(보내 준 그림). 기사(knight.js)와 같은 틀이다: 스킬마다 여덟 장면, 다섯째가 맞는 순간, 일곱째가 부서지기, 여덟째가 자국
// 자료는 tools/sprites/fromeight.py의 ROGUE. 은신, 그림자걸음, 독 단지, 칼날폭풍, 급소찌르기, 연속베기, 발목 긋기, 칼날 던지기는 그림이 오면 여기에 더한다
export const NAMES = { '밤하늘 표창': 'shuriken', '그림자 손아귀': 'clutch', '독안개 장막': 'skullfog', '심장 겨누기': 'heartstab', '그림자 베기': 'shadowcut', '천 개의 칼날': 'manyblades', '어둠 찌르기': 'darkspikes', '그믐 난무': 'darkmoons', '달을 삼킨 칼': 'moonsword', '월식 걸음': 'eclipsestep', '빛을 벤 자리': 'lightcuts', '그림자 장례': 'coffin', '이름 지우기': 'namecut', '천 겹 그림자': 'shadowfour', '마지막 숨': 'reaper', '틈새 베기': 'rift', '거울 살해': 'mirrors', '멎은 시계': 'stillclock', '초승달 낫': 'crescentscythe', '나비 무덤': 'butterflies', '개기일식': 'fulleclipse' };
export const RUNED = ['밤하늘 표창', '그림자 손아귀', '독안개 장막', '심장 겨누기'];

export default ({ K, show, spray, motes, mist, quake, ritual, shards, stand }) => {
  const { sin, cos, hypot, round, min, max, rnd, seg } = K, { PI } = Math;
  const DUST = ['#3a2e28', '#6a5646', '#9a8268', '#c8b090'], VIO = ['#2c1c48', '#6a3ab0', '#b070ff', '#ecd4ff'], NAVY = ['#24406a', '#5a8ac8', '#a8d4ff', '#f0faff'], GOLD = ['#7a4a18', '#d8902c', '#ffd070', '#fff4c8'], RUBY = ['#6a1018', '#c8202c', '#ff6a6a', '#ffd0cc'], EMBER = ['#5a1410', '#d83420', '#ff8a48', '#ffe0a0'], MOON = ['#4a5468', '#8a9ab4', '#d0dcf0', '#ffffff'], MIST = ['#2c5a34', '#5a9a50', '#a0e080', '#e4ffc0'], PALE = ['#2a4a5c', '#4a9ac8', '#8ae0ff', '#e8fcff'];
  const still = { how: Array(8).fill('mix') }, each = (of, gap, f) => { for (let n = 0; n < of; n++) f(n * gap, n); };
  const glint = (k = 3, v = 24, h = 50) => (X, Y, t) => k * sin(hypot(X, Y + h) * 0.12 - t * v), blaze = (X, Y, t) => 4 * sin(Y * 0.12 + X * 0.03 + t * 26), fog = (X, Y, t) => 3 * sin(Y * 0.07 + X * 0.05 + t * 9);
  const GROW = ['mix', 'rise', 'rise', 'mix', 'mix', 'mix', 'mix', 'mix'], RISE = [-0.3, -0.21, -0.13, -0.06, 0.02, 0.4, 0.94, 1.24], FAST = [0.07, 0.06, 0.05, 0.05, 0.04, 0.12, 0.14, 0.2], DROP = [-0.6, -0.42, -0.25, -0.1, 0, 0.36, 0.96, 1.3], DOWN = [0.1, 0.1, 0.1, 0.07, 0.03, 0.14, 0.16, 0.2];
  // 한 번에 파고드는 것(dash): 누른 순간 맞으니 앞의 네 장면을 짧게 지난다
  const dash = { at: [0, 0.03, 0.06, 0.1, 0.14, 0.34, 0.56, 0.74], by: [0.02, 0.03, 0.03, 0.03, 0.02, 0.09, 0.12, 0.14] };
  // 잇달아 여러 번 베는 것(0.09초마다): 두 번 벨 때마다 다섯째와 여섯째가 한 번씩 오간다
  const flurry = { at: [-0.3, -0.22, -0.14, -0.06, 0, 0.03, 0.1, 0.36], by: [0.07, 0.06, 0.06, 0.05, 0.02, 0.05, 0.14, 0.18], beats: { gap: 0.18, per: 2, p: [4, 5], on: 0.09, rest: 0.22, to: 0.1 }, end: [0.5, 0.86] };

  /* ----- 각인석 ----- */
  // 밤하늘 표창: 별이 표창이 되어 쏟아지고, 때릴 때마다 다섯 자루가 새로 꽂힌다
  const STUCK = [[-61, 2], [-33, -36], [36, -36], [62, 0], [0, 23]];
  show('shuriken', { dive: 1, parts: ritual('AQUA', 60, 1.9), at: [-0.6, -0.42, -0.26, -0.12, 0, 0.03, 0.1, 0.42], by: [0.1, 0.1, 0.08, 0.05, 0.03, 0.05, 0.14, 0.2], beats: { gap: 0.3, p: [4, 5], on: 0.13, rest: 0.34, to: 0.1 }, end: [0.6, 1.05], extra: NAVY, land: still, shine: glint(3, 20),
    move: (i, t) => i === 1 || i === 2 ? { dy: -6 * sin(PI * seg(t, -0.42, -0.1)) } : i === 3 ? { dx: 34 * (1 - seg(t, -0.12, 0)), dy: -60 * (1 - seg(t, -0.12, 0)) } : {},
    more: (S, t, { E, W1, of, box, A }) => { each(of, 0.3, (b, n) => { STUCK.forEach(([x, y], j) => { const T = t - b - 0.012 * j, q = -T / 0.19; if (n && T < 0 && q < 1) stand(S, [box[0], box[1], box[2] + x + round(70 * q), box[3] + y - round(150 * q)], A.f0, 1, 1, null, 3); if (T > 0 && T < 0.34) for (let i = 0; i < 6; i++) { const a = i * 1.05 + n, v = 90 * (0.5 + rnd(i * 7 + j)); S.ball(x / 2 + cos(a) * v * T, y + sin(a) * v * T, 5 + 90 * T - 260 * T * T, 1.5 * (1 - T / 0.34), i % 2 ? W1 : E(2)); } }); mist(S, t, b, 8, 60, 120, 7, 4, [E(1), E(0)], n * 5, 0.36); }); motes(S, t, -0.5, of * 0.3, 26, 62, 60, [E(2), W1], 3); } });
  // 그림자 손아귀: 양쪽 틈에서 두 손이 솟아 펴졌다가 가운데에서 맞잡는다
  show('clutch', { parts: ritual('VIO', 56, 1.5), at: RISE, by: FAST, how: ['mix', 'rise', 'rise', 'mix', 'mix', 'mix', 'mix', 'mix'], end: [1.36, 1.85], extra: VIO, land: still, heart: 70, shine: glint(4, 26, 70),
    move: (i, t) => i === 4 ? { dx: quake(t, 0.02, 0.28, 3) } : i === 5 ? { dx: 1.2 * sin(t * 56) } : i === 6 ? { dy: 14 * seg(t, 0.94, 1.5) } : {},
    more: (S, t, { E, W1 }) => { for (const m of [-1, 1]) { spray({ ...S, ball: (x, ...r) => S.ball(x + m * 38, ...r) }, t, -0.28, 12, 90, 130, [E(2), E(1)], { q: m * 5 + 9, size: 1.6 }); } spray(S, t, 0.02, 46, 200, 130, [E(2), W1, E(3)], { z0: 50, size: 2, life: 0.6 }); shards(S, t, 0.02, 28, 170, 130, 2.3, [E(0), E(1)], 3, 50); mist(S, t, 0.02, 22, 50, 130, 9, 5, [E(1), E(0)], 7, 0.45); motes(S, t, 0, 1.4, 30, 60, 70, [E(2), E(1)], 3); } });
  // 독안개 장막: 틈에서 샌 안개가 해골이 되어 입을 벌리고 독을 토한다
  show('skullfog', { parts: ritual('LEAF', 56, 1.6), at: [-0.3, -0.21, -0.12, -0.04, 0.03, 0.56, 1.06, 1.4], by: FAST, how: GROW, end: [1.5, 2.05], extra: MIST, land: { ...still, glow: fog }, heart: 80, shine: fog,
    move: (i, t) => i > 0 && i < 7 ? { dx: i === 4 ? quake(t, 0.03, 0.3, 2) : 0, sway: (h) => h < 40 ? 0 : min(1, (h - 40) / 60) * (i === 6 ? 4 : 1.8) * sin(h * 0.05 - t * 7) } : {},
    more: (S, t, { E, W1, hot }) => { mist(S, t, 0.04, 40, 30, 150, 10, 6, [E(2), E(1), E(0)], 7, 0.7); mist(S, t, 0.3, 26, 50, 140, 12, 6, [E(1), E(0)], 17, 0.8); spray(S, t, 0.04, 34, 150, 110, [hot, W1, E(2)], { z0: 40, size: 1.9 }); for (let i = 0; i < 18; i++) { const T = t - 0.1 - 1.3 * rnd(i), L = 0.7; if (T > 0 && T < L) { const a = i * 2.4, r = 20 + 46 * rnd(i * 3); S.ball(cos(a) * r, sin(a) * r, 6 + 60 * T, 2.6 * sin(T / L * PI), E(2 + i % 2)); } } } });
  // 심장 겨누기: 겨눔선에 루비 심장이 맺히고, 긴 칼이 날아와 꿰뚫어 깨뜨린다
  show('heartstab', { parts: ritual('FIRE', 46, 1.15), at: [-0.3, -0.22, -0.12, -0.05, 0.02, 0.32, 0.7, 0.94], by: [0.06, 0.06, 0.05, 0.04, 0.03, 0.1, 0.14, 0.16], end: [1.05, 1.5], turn: 1, extra: RUBY, land: still, heart: 70, shine: glint(4, 30, 70),
    move: (i, t) => i === 4 ? { dx: quake(t, 0.02, 0.2, 3) } : i === 5 ? { dx: 3 * seg(t, 0.02, 0.1) } : i === 1 ? { sx: 1 + 0.06 * max(0, sin(t * 46)), sy: 1 + 0.06 * max(0, sin(t * 46)) } : {},
    more: (S, t, { E, W1 }) => { shards(S, t, 0.02, 44, 210, 120, 2.6, [E(1), E(2), E(3)], 3, 60); spray(S, t, 0.02, 40, 200, 110, [W1, E(2), E(1)], { z0: 60, size: 2 }); for (let i = 0; i < 34; i++) { const T = t - 0.02 - 0.1 * rnd(i); if (T > 0 && T < 0.4) S.ball(10 + 230 * T * (0.5 + rnd(i * 3)), (rnd(i * 5) - 0.5) * 30, 62 + 76 * T * (0.5 + rnd(i * 3)) + 14 * (rnd(i * 7) - 0.5), 2 * (1 - T / 0.4), i % 3 ? E(2) : W1); } motes(S, t, 0.1, 1.1, 20, 46, 60, [E(2), E(1)], 3); } });

  /* ----- 2차, 3차 ----- */
  // 그림자 베기: 갈라진 틈의 연기가 큰 칼이 되어 내려와 벤다
  show('shadowcut', { ...dash, end: [0.84, 1.1], turn: 1, extra: VIO, land: still, shine: glint(4, 36), move: (i, t) => i === 2 ? { dy: -10 * (1 - seg(t, 0.06, 0.1)) } : i === 4 ? { dx: quake(t, 0.14, 0.14, 1.8) } : {},
    more: (S, t, { E, W1 }) => { spray(S, t, 0.12, 22, 140, 130, [E(2), W1, E(1)], { size: 1.6, life: 0.45 }); mist(S, t, 0.14, 12, 26, 72, 14, 4.5, [E(1), E(0)], 7, 0.5); } });
  // 천 개의 칼날: 별빛이 칼로 길어져 부채로 펴지고, 번갈아 떨어져 꽂힌다
  const PIN = (n) => { const a = n * 2.4 + 0.6, r = 14 + 34 * ((n * 0.618) % 1); return [round(cos(a) * r), round(sin(a) * r * 0.5)]; };
  show('manyblades', { ...flurry, extra: NAVY, land: still, shine: glint(3, 30),
    move: (i, t) => i === 3 ? { dy: -16 * (1 - seg(t, -0.06, 0)) } : {},
    more: (S, t, { E, W1, of, A, box }) => each(of, 0.09, (b, n) => { const [x, y] = PIN(n), q = (b - t) / 0.13; if (q > 0 && q < 1) stand(S, [box[0], box[1], box[2] + x, box[3] + y - round(96 * q)], A.k0, 0.9, 0.9, null, 3); spray({ ...S, ball: (X, Y, ...r) => S.ball(X + x / 2, Y + y, ...r) }, t, b, 7, 110, 110, [W1, E(2)], { q: n * 7, size: 1.4, life: 0.3 }); }) });
  // 어둠 찌르기: 왼쪽부터 가시가 줄지어 솟고 마지막에 가장 큰 가시가 꿰뚫는다
  show('darkspikes', { ...dash, how: ['mix', 'rise', 'rise', 'rise', 'mix', 'mix', 'mix', 'mix'], end: [0.9, 1.2], turn: 1, extra: VIO, land: still, shine: glint(4, 30), move: (i, t) => i === 4 ? { dx: quake(t, 0.14, 0.18, 2.4) } : {},
    more: (S, t, { E, W1 }) => { shards(S, t, 0.1, 26, 130, 180, 2, [E(0), E(1)], 3); spray(S, t, 0.14, 28, 170, 150, [E(2), W1, E(3)], { size: 1.8, z0: 16, life: 0.5 }); mist(S, t, 0.14, 12, 40, 96, 9, 5, [E(1), E(0)], 7, 0.4); shards(S, t, 0.56, 16, 80, 90, 1.9, [E(0), E(1)], 9, 24); } });
  // 그믐 난무: 가는 그믐달이 하나씩 늘어 엇갈리고, 벨 때마다 각도를 바꿔 번쩍인다
  show('darkmoons', { ...flurry, extra: GOLD, shine: (X, Y, t) => 4 * sin(Math.atan2(Y + 44, X) * 2 - t * 34), move: (i, t) => i === 4 || i === 5 ? { sx: 1 + 0.05 * sin(t * 35), sy: 1 + 0.05 * cos(t * 35) } : {},
    more: (S, t, { E, W1, of }) => each(of, 0.09, (b, n) => spray(S, t, b, 8, 170, 70, [E(2), W1, E(3)], { q: n * 7, size: 1.5, life: 0.35, z0: 42 })) });
  // 달을 삼킨 칼: 떠오른 달을 어둠이 삼키고, 검은 칼이 번쩍이며 달 조각이 터진다
  show('moonsword', { dive: 1, at: DROP, by: DOWN, how: ['mix', 'mix', 'mix', 'mix', 'rise', 'mix', 'mix', 'mix'], end: [1.42, 1.9], extra: [...MOON.slice(0, 3), GOLD[2]], land: still, heart: 90, shine: glint(3, 20, 100),
    move: (i, t) => i === 4 ? { dx: quake(t, 0, 0.26, 2.6) } : i === 6 ? { dy: -8 * seg(t, 0.96, 1.4) } : {},
    more: (S, t, { E, W1, hot }) => { shards(S, t, 0, 30, 150, 200, 2.4, [E(1), E(2), W1], 3, 20); spray(S, t, 0, 44, 170, 190, [hot, W1, E(2)], { size: 2 }); mist(S, t, 0.02, 20, 30, 96, 12, 5, [E(0)], 7, 0.5); motes(S, t, 0.1, 1.5, 24, 40, 70, [E(2), E(3)], 3); } });

  /* ----- 4차, 5차 ----- */
  // 월식 걸음: 달이 가려지고, 어둠의 길을 따라온 붉은 눈썹달이 크게 벤다
  show('eclipsestep', { ...dash, end: [0.92, 1.26], turn: 1, extra: EMBER, land: still, shine: blaze, move: (i, t) => i === 3 ? { dx: 0 } : i === 4 ? { dx: quake(t, 0.14, 0.18, 2.4) } : {},
    more: (S, t, { E, W1, hot }) => { spray(S, t, 0.12, 44, 190, 170, [hot, E(2), W1, E(1)], { size: 1.9, life: 0.5, z0: 14 }); motes(S, t, 0.1, 1, 24, 46, 64, [E(2), E(1)], 3); mist(S, t, 0.56, 12, 20, 54, 10, 5, [E(0)], 7, 0.5, 0, -74); } });
  // 빛을 벤 자리: 허공에 벤 틈마다 빛이 뿜어 나온다
  show('lightcuts', { ...flurry, how: Array(8).fill('ring'), heart: 46, extra: GOLD, shine: glint(5, 40, 46), move: (i, t) => i === 4 ? { sx: 1 + 0.05 * sin(t * 50), sy: 1 + 0.05 * sin(t * 50) } : i === 7 ? { dy: 16 * seg(t, 0.36, 0.8) ** 2 } : {},
    more: (S, t, { E, W1, of }) => each(of, 0.09, (b, n) => spray(S, t, b, 9, 190, 80, [E(2), W1, E(3)], { q: n * 7, size: 1.7, life: 0.36, z0: 44 })) });
  // 그림자 장례: 땅이 꺼지고 관이 솟아, 뚜껑이 열리며 그림자 손들이 움켜쥔다
  show('coffin', { at: [-0.3, -0.22, -0.14, -0.05, 0.03, 0.46, 1.04, 1.4], by: FAST, how: ['ring', 'rise', 'rise', 'mix', 'mix', 'mix', 'mix', 'mix'], end: [1.52, 2], extra: [...DUST.slice(0, 2), VIO[1], VIO[2]], land: still, heart: 70, shine: (X, Y, t) => 4 * sin(Y * 0.08 + t * 18 + X * 0.03),
    move: (i, t) => i === 4 ? { dx: quake(t, 0.03, 0.3, 2.6) } : i === 5 ? { sway: (h) => h < 40 ? 0 : 1.2 * sin(h * 0.08 - t * 16) } : {},
    more: (S, t, { E, W1, hot }) => { shards(S, t, -0.22, 30, 120, 210, 2.3, [E(0), E(1)], 3); mist(S, t, -0.2, 18, 40, 104, 10, 5, [E(1), E(0)], 5, 0.45); spray(S, t, 0.03, 40, 180, 150, [hot, E(3), W1, E(2)], { size: 1.9, z0: 34 }); mist(S, t, 0.05, 20, 50, 124, 9, 5, [E(2)], 9, 0.5); motes(S, t, 0, 1.5, 36, 56, 84, [E(3), E(2)], 3); } });
  // 이름 지우기: 비석이 솟고, 큰 낫이 비석째 벤다
  show('namecut', { ...dash, how: ['mix', 'rise', 'mix', 'mix', 'mix', 'mix', 'mix', 'mix'], end: [0.96, 1.3], turn: 1, extra: [...DUST.slice(0, 2), '#8a9a8c', '#a8ffd8'], land: still, shine: glint(4, 34, 80), move: (i, t) => i === 4 ? { dx: quake(t, 0.14, 0.18, 2.8) } : {},
    more: (S, t, { E, W1, hot }) => { shards(S, t, 0, 16, 90, 140, 2, [E(0), E(1)], 9); shards(S, t, 0.14, 34, 170, 160, 2.4, [E(2), E(2), E(1)], 3, 40); spray(S, t, 0.13, 34, 190, 130, [hot, E(3), W1], { z0: 44, size: 1.9, life: 0.45 }); mist(S, t, 0.56, 18, 30, 84, 12, 5, [E(2), E(1)], 7, 0.5); } });
  // 천 겹 그림자: 그림자가 넷으로 갈라져, 왼쪽과 오른쪽이 번갈아 달려들어 벤다
  show('shadowfour', { ...flurry, how: GROW, end: [0.52, 0.9], extra: VIO, land: still, shine: glint(4, 36, 60), move: (i, t) => i === 3 ? { sx: 1 + 0.08 * (1 - seg(t, -0.06, 0)) } : i === 6 ? { sway: (h) => 2.5 * sin(h * 0.06 - t * 12) } : {},
    more: (S, t, { E, W1, of }) => each(of, 0.09, (b, n) => { spray(S, t, b, 9, 170, 90, [W1, E(3), E(2)], { q: n * 7, size: 1.6, life: 0.34, z0: 48 }); if (n % 3 === 0) mist(S, t, b, 7, 40, 104, 10, 5, [E(1), E(0)], n * 5, 0.4); }) });
  // 마지막 숨: 푸른 안개에서 두건 망토가 솟아 낫을 들어 올렸다가 반달로 쓸어 벤다
  show('reaper', { at: [-0.3, -0.22, -0.14, -0.06, 0.03, 0.4, 1, 1.34], by: FAST, how: GROW, end: [1.46, 1.96], turn: 1, extra: PALE, land: { ...still, glow: fog }, heart: 80, shine: (X, Y, t) => 4 * sin(Math.atan2(Y + 60, X) * 2 + hypot(X, Y + 60) * 0.05 - t * 24),
    move: (i, t) => i === 3 ? { dy: -3 * seg(t, -0.06, 0.03) } : i === 4 ? { dx: quake(t, 0.03, 0.26, 3.2) } : i === 5 ? { dy: 1.5 * sin(t * 6) } : i === 6 ? { dy: -12 * seg(t, 1, 1.5) } : {},
    more: (S, t, { E, W1, hot }) => { mist(S, t, -0.3, 30, 20, 110, 8, 6, [E(1), E(0)], 5, 0.6); for (let i = 0; i < 70; i++) { const T = t - 0.02 - 0.0016 * i, a = -0.5 + 3.9 * i / 70, r = 44 + 14 * rnd(i * 5) + (30 + 60 * rnd(i * 3)) * T; if (T > 0 && T < 0.4) S.ball(cos(a) * r, sin(a) * r, 4 + 10 * rnd(i * 7) + 90 * T * rnd(i), (1 + 1.1 * rnd(i * 9)) * (1 - T / 0.4), i % 3 ? E(2) : W1); } spray(S, t, 0.03, 44, 200, 170, [hot, W1, E(2), E(3)], { size: 2 }); shards(S, t, 0.03, 26, 150, 190, 2.2, [E(0), E(1)], 3); motes(S, t, 0.1, 1.6, 34, 56, 90, [E(2), E(3)], 3, 1.2); } });

  /* ----- 6차, 7차 ----- */
  // 틈새 베기: 허공의 금이 벌어져 별하늘이 보이고, 칼 빛이 틈을 따라 내리긋는다
  show('rift', { ...dash, how: ['mix', 'ring', 'ring', 'ring', 'mix', 'mix', 'mix', 'mix'], heart: 66, end: [0.92, 1.26], turn: 1, extra: VIO, land: still, shine: glint(4, 30, 66), move: (i, t) => i === 4 ? { dx: quake(t, 0.14, 0.2, 3.2) } : i === 5 ? { sx: 1 - 0.1 * seg(t, 0.36, 0.56) } : {},
    more: (S, t, { E, W1, hot }) => { shards(S, t, 0.13, 50, 210, 130, 2.6, [E(3), E(2), W1, E(1)], 3, 58); spray(S, t, 0.13, 44, 220, 120, [hot, W1, E(2)], { z0: 62, size: 2, life: 0.55 }); motes(S, t, 0.2, 0.9, 24, 50, 60, [E(2), E(3)], 3); } });
  // 거울 살해: 거울이 펼쳐지고, 깨진 면마다 칼이 튀어나와 가운데를 찌른다
  show('mirrors', { ...flurry, how: ['fall', 'mix', 'mix', 'mix', 'mix', 'mix', 'mix', 'mix'], end: [0.56, 0.96], extra: ['#4a6478', '#88b4cc', '#c8e8f4', '#ffffff'], land: still, shine: (X, Y, t) => 3 * sin(X * 0.09 + Y * 0.06 - t * 26), move: (i, t) => i === 5 ? { sx: 1.05 } : {},
    more: (S, t, { E, W1, of }) => { const over = (of - 1) * 0.09 + 0.14; each(of, 0.09, (b, n) => spray(S, t, b, 9, 160, 90, [W1, E(2), E(1)], { q: n * 7, size: 1.6, life: 0.34, z0: 46 })); shards(S, t, over, 56, 150, 110, 2.6, [E(1), E(2), W1], 3, 56); } });
  // 멎은 시계: 시계가 멎으면 칼 여덟 자루가 허공에 멈춰 서고, 바늘이 다시 움직이는 순간 모두 꽂힌다
  show('stillclock', { dive: 1, at: DROP, by: DOWN, how: ['ring', 'mix', 'fall', 'mix', 'mix', 'mix', 'mix', 'mix'], end: [1.44, 1.94], extra: [...GOLD.slice(0, 3), NAVY[2]], land: still, heart: 112, shine: glint(3, 18, 110),
    move: (i, t) => i === 3 ? { dx: 0.8 * sin(t * 90) } : i === 4 ? { dx: quake(t, 0, 0.28, 3.4) } : i === 5 ? { dx: 0.8 * sin(t * 60) * (1 - seg(t, 0.4, 0.8)) } : i === 6 ? { dy: 16 * seg(t, 0.98, 1.44) ** 2 } : {},
    more: (S, t, { E, W1, hot }) => { for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.4, x = cos(a) * 30, y = sin(a) * 34; for (let j = 0; j < 6; j++) { const T = t - 0.008 * i, b = j * 1.05 + i; if (T > 0 && T < 0.4) S.ball(x + cos(b) * 70 * T, y + sin(b) * 70 * T, 5 + (80 + 60 * rnd(i * 7 + j)) * T - 260 * T * T, 1.9 * (1 - T / 0.4), j % 2 ? E(2) : W1); } } spray(S, t, 0, 46, 210, 190, [hot, W1, E(2), E(3)], { size: 2 }); shards(S, t, 0.96, 40, 130, 110, 2.6, [E(1), E(2), E(0)], 5, 90); mist(S, t, 0.02, 20, 50, 130, 8, 5, [E(1), E(0)], 7, 0.4); motes(S, t, 0.1, 1.6, 34, 56, 90, [E(2), W1], 3, 1.2); } });
  // 초승달 낫: 초승달에 자루가 이어져 낫이 되고, 땅을 끌고 와 크게 베어 올린다
  show('crescentscythe', { ...dash, at: [0, 0.03, 0.06, 0.11, 0.15, 0.38, 0.64, 0.86], end: [1, 1.36], turn: 1, extra: MOON, land: still, heart: 60, shine: (X, Y, t) => 4 * sin(Math.atan2(Y + 60, X) * 3 + t * 26), move: (i, t) => i === 2 ? { dx: -16 * (1 - seg(t, 0.06, 0.11)) } : i === 4 ? { dx: quake(t, 0.15, 0.2, 3) } : i === 5 ? { dy: -4 * seg(t, 0.38, 0.64) } : i === 6 ? { dy: -10 * seg(t, 0.64, 1) } : {},
    more: (S, t, { E, W1, hot }) => { shards(S, t, 0.14, 40, 200, 190, 2.5, [E(2), W1, E(1)], 3, 20); spray(S, t, 0.13, 50, 200, 210, [hot, W1, E(2)], { size: 2, life: 0.65 }); for (let i = 0; i < 46; i++) { const T = t - 0.13 - 0.002 * i, a = -1.3 + 2.9 * i / 46, r = 52 + 16 * rnd(i * 5) + (40 + 90 * rnd(i * 3)) * T; if (T > 0 && T < 0.45) S.ball(cos(a) * r, 0, max(2, 58 + sin(a) * r), (0.9 + rnd(i * 9)) * (1 - T / 0.45), i % 3 ? E(2) : W1); } motes(S, t, 0.2, 1.1, 30, 56, 80, [W1, E(2)], 3, 1.2); } });
  // 나비 무덤: 검은 꽃에서 나비가 날아올라, 모여들었다 흩어지기를 되풀이한다
  show('butterflies', { ...flurry, how: ['mix', 'rise', 'mix', 'mix', 'mix', 'mix', 'mix', 'mix'], beats: { gap: 0.18, per: 2, p: [4, 5], on: 0.09, rest: 0.26, to: 0.1 }, at: [-0.3, -0.22, -0.14, -0.06, 0, 0.03, 0.12, 0.5], end: [0.74, 1.2], extra: ['#3a1a50', '#a03ae0', '#ff5a90', '#ffd0f0'], land: still, shine: glint(4, 30, 70),
    more: (S, t, { E, W1, of }) => { each(of, 0.09, (b, n) => { spray(S, t, b, 10, 200, 90, [E(2), W1, E(1)], { q: n * 7, size: 1.8, life: 0.38, z0: 60 }); }); motes(S, t, -0.1, of * 0.09 + 0.7, 50, 74, 96, [E(2), E(1), E(3)], 3, 1.3); } });
  // 개기일식: 해가 가려지고 검은 해에서 칼 일곱 자루가 부챗살로 쏟아져 땅을 벤다
  show('fulleclipse', { dive: 1, at: [-0.6, -0.46, -0.32, -0.18, 0, 0.42, 1.04, 1.4], by: [0.1, 0.1, 0.1, 0.1, 0.04, 0.14, 0.16, 0.2], how: ['mix', 'mix', 'mix', 'mix', 'fall', 'mix', 'mix', 'mix'], end: [1.56, 2.1], extra: [...DUST.slice(0, 1), EMBER[1], GOLD[2], GOLD[3]], land: still, heart: 110, shine: (X, Y, t) => 4 * sin(hypot(X, Y + 110) * 0.14 - t * 22),
    move: (i, t) => i === 4 ? { dx: quake(t, 0, 0.32, 3.4) } : i === 6 ? { dy: 14 * seg(t, 1.04, 1.56) ** 2 } : {},
    more: (S, t, { E, W1, hot }) => { for (let i = 0; i < 54; i++) { const q = (rnd(i * 3) + t * 1.6 + 2) % 1, r = 90 * (1 - q), a = i * 2.4 + q * 3, o = seg(t, -0.5, -0.3) * (1 - seg(t, -0.08, 0.03)); S.ball(cos(a) * r * 0.9, 0, max(2, 110 + sin(a) * r), 1.7 * o * sin(q * PI), i % 3 ? E(1) : E(2)); } for (let j = 0; j < 7; j++) { const a = 0.35 + j * 0.407; for (let i = 0; i < 10; i++) { const T = t - i * 0.006, r = 10 + i * 5.4; if (T > 0 && T < 0.55) S.ball(cos(a) * r + 24 * (rnd(i * 3 + j) - 0.5) * T, sin(a) * r - 24, 4 + (100 + 80 * rnd(i * 7 + j)) * T - 260 * T * T, 2.1 * (1 - T / 0.55), i % 3 ? E(1 + i % 2) : W1); } } spray(S, t, 0, 54, 220, 210, [hot, W1, E(2), E(3)], { size: 2.1 }); shards(S, t, 0, 34, 170, 220, 2.3, [E(0), E(1)], 3); shards(S, t, 1.02, 34, 110, 90, 2.5, [E(2), E(1)], 5, 96); mist(S, t, 0.02, 24, 60, 150, 9, 5.5, [E(1), E(0)], 7, 0.45); motes(S, t, 0.1, 1.8, 42, 66, 96, [E(2), E(3)], 3, 1.3); } });
};
