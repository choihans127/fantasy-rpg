// 현악사의 스킬(보내 준 그림). 기사(knight.js)와 같은 틀이다: 스킬마다 여덟 장면, 다섯째가 맞는 순간, 일곱째가 부서지기, 여덟째가 자국
// 튕긴 음표부터 쉼표의 위로까지 일곱은 군악사도 함께 쓴다. 자료는 tools/sprites/fromeight.py의 STRINGS
import notes from './notes.js';
export const NAMES = { '달맞이꽃 노래': 'moonflower', '깊은 밤의 자장가': 'moonbed', '은빛 소리굽쇠': 'bigfork', 앙코르: 'encore', '튕긴 음표': 'plucknote', 되울림: 'backecho', '큰 울림': 'bigecho', '용기의 노래': 'lionharp', 불협화음: 'discord', '소나기 선율': 'noterain', '쉼표의 위로': 'restmark', '은빛 물결': 'silverwave', '생명의 노래': 'treeharp', '위안의 화음': 'bellchord', '달빛 가락': 'mooncut', '밤바다의 노래': 'nightsea', '보름달 합창': 'fullmoon', '별똥 가락': 'stardrops', '은하수의 노래': 'milkyway', '잠든 하늘의 합창': 'skychoir', '얼음 하프': 'iceharp', '오로라 자장가': 'aurora', '하늘고래의 노래': 'skywhale', '물방울 선율': 'waterdrop', '진주 비': 'pearlrain', '큰조개의 노래': 'clamsong', '꿈꾸는 오르골': 'orgel', '종달새 떼': 'larks', '달빛 무대': 'moonstage' };
export const RUNED = ['달맞이꽃 노래', '깊은 밤의 자장가', '은빛 소리굽쇠', '앙코르'];

export default ({ K, show, spray, motes, mist, flit, quake, pop, zoom, ritual, shards, stand, WAY }) => {
  const { sin, cos, abs, hypot, floor, round, min, max, TAU, rnd, ease, seg } = K, { PI } = Math, { tune, out } = notes(K);
  const DUST = ['#4a3a2c', '#7a644c', '#b09a78', '#dccaa4'], GOLD = ['#8a5a1c', '#e0a040', '#ffd870', '#fff4c8'], NIGHT = ['#2c3a78', '#6a80d0', '#b8c8ff', '#ffe8a0'], SEA = ['#1c4660', '#4a9ab8', '#a8e0f0', '#ffffff'], LEAF = ['#3a6a30', '#7ab84a', '#c8f08a', '#ffe070'];
  const quick = (n = 8, v = 0.05) => Array(n).fill(v), still = { how: Array(8).fill('mix') }, fall = (h, t, i) => h[i] - h[0] * K.dive(t), each = (of, gap, f) => { for (let n = 0; n < of; n++) f(n * gap, n); };
  const glint = (k = 3, v = 24, h = 50) => (X, Y, t) => k * sin(hypot(X, Y + h) * 0.12 - t * v), flow = (k = 3, v = 20) => (X, Y, t) => k * sin(X * 0.08 - Y * 0.05 - t * v), twinkle = (X, Y, t) => 3 * sin(X * 0.7 + Y * 0.5 + t * 14);
  const DROP = [-0.6, -0.42, -0.2, -0.02, 0.06, 0.34, 0.95, 1.28], RISE = [-0.3, -0.2, -0.12, -0.05, 0.02, 0.3, 0.84, 1.14], BY = [0.1, 0.07, 0.06, 0.03, 0.05, 0.14, 0.16, 0.2], FAST = [0.06, 0.05, 0.05, 0.05, 0.04, 0.12, 0.14, 0.18], GROW = ['mix', 'rise', 'rise', 'mix', 'mix', 'mix', 'mix', 'mix'];
  const beat = { at: [-0.3, -0.2, -0.12, -0.05, 0, 0.03, 0.1, 0.36], by: [0.08, 0.07, 0.06, 0.05, 0.03, 0.05, 0.14, 0.2], end: [0.52, 0.94], how: GROW };   // 여러 번 맞는 것
  const SONG = { at: [0, 0.1, 0.22, 0.34, 0.46, 0.76, 1.1, 1.32], by: [0.08, 0.08, 0.08, 0.07, 0.06, 0.12, 0.14, 0.16], end: [1.42, 1.78] };   // 노래와 회복

  /* ----- 각인석 ----- */
  // 달맞이꽃 노래: 달빛 웅덩이에서 꽃봉오리가 올라와, 때릴 때마다 한꺼번에 활짝 핀다
  show('moonflower', { ...beat, parts: ritual('GOLD', 62, 1.9), beats: { gap: 0.3, p: [4, 5], on: 0.16, rest: 0.34, to: 0.1 }, extra: LEAF, land: still, shine: glint(3, 20),
    move: (i, t) => i > 0 && i < 7 ? { sway: (h) => h > 20 ? (h - 20) * 0.02 * sin(t * 8 + h * 0.03) : 0 } : {},
    more: (S, t, { E, W1, hot, of, box }) => { each(of, 0.3, (b, n) => { spray(S, t, b, 20, 170, 130, [E(3), W1, E(2)], { q: n * 9, size: 1.7, z0: 40 }); out(S, box, t, b, 5, 130, 70, [E(3), W1], n * 5, 0.7); }); motes(S, t, -0.1, of * 0.3, 40, 60, 70, [E(3), hot, E(2)], 3); } });
  // 깊은 밤의 자장가: 밤구름이 뭉게뭉게 일고, 잠옷 모자를 쓴 달이 베개에서 하품하며 노래한다
  show('moonbed', { parts: ritual('PINK', 62, 1.8), at: [-0.3, -0.2, -0.11, 0.02, 0.3, 0.66, 1.2, 1.48], by: [0.08, 0.08, 0.08, 0.08, 0.08, 0.14, 0.14, 0.2], how: GROW, end: [1.62, 2.1], extra: NIGHT, land: still, shine: glint(3, 14),
    move: (i, t) => i < 7 ? { dy: 2 * sin(t * 5), sy: 1 + 0.012 * sin(t * 6) } : {},
    more: (S, t, { E, W1, box }) => { mist(S, t, -0.25, 26, 50, 124, 9, 6, [E(1), E(0)], 7, 0.5); for (let n = 0; n < 4; n++) out(S, box, t, 0.06 + n * 0.28, 6, 150, 70, [E(3), E(2)], n * 7, 0.9); motes(S, t, 0, 1.7, 36, 66, 70, [E(3), W1, E(2)], 3); } });
  // 은빛 소리굽쇠: 거대한 소리굽쇠가 하늘에서 떨어져 꽂히고, 은빛 소리가 겹겹이 퍼진다
  show('bigfork', { dive: 1, parts: ritual('AQUA', 46, 1.5), at: DROP, by: BY, end: [1.45, 1.95], extra: ['#4a5a74', '#9ab0cc', '#dce8f8', '#ffffff'], heart: 80, land: still, shine: glint(5, 34, 80),
    move: (i, t) => i === 1 || i === 2 ? { dy: fall([160, 0, 0], t, i) } : i === 3 || i === 4 ? { dx: quake(t, 0, 0.3, 3) } : i === 5 ? { sway: (h) => h > 20 ? 1.8 * sin(t * 64) * (1 - seg(t, 0.3, 0.95)) : 0 } : i === 6 ? { dy: 10 * seg(t, 0.95, 1.4) ** 2 } : {},
    more: (S, t, { E, W1, hot, box }) => { shards(S, t, 0, 30, 130, 200, 2.2, [E(0), E(1)], 3); spray(S, t, 0, 44, 190, 190, [W1, E(2), hot], { size: 1.9 }); for (let n = 0; n < 3; n++) spray(S, t, 0.1 + n * 0.2, 18, 240, 40, [E(2), W1], { q: n * 9, z0: 44, size: 1.6, life: 0.4 }); out(S, box, t, 0.1, 8, 150, 80, [E(2), W1], 3, 0.9); motes(S, t, 0.2, 1.4, 24, 46, 70, [E(2), W1], 3); } });
  // 앙코르: 붉은 양탄자가 펼쳐지고 막이 다시 올라, 조명 아래로 장미와 꽃가루가 쏟아진다
  show('encore', { ...SONG, parts: ritual('GOLD', 46, 1.4), how: ['mix', 'fall', 'mix', 'mix', 'mix', 'mix', 'mix', 'mix'], extra: ['#8a1c24', '#f0505a', '#ffd870', '#fff4c8'], land: { ...still, at: [0, 0.1, 0.22, 9, 9, 9, 0.46, 1.32] },
    more: (S, t, { E, W1, box }) => { motes(S, t, 0.1, 1.4, 34, 44, 70, [E(2), E(3)], 3, 1.3); flit(S, box, t, 40, i => 0.44 + 0.7 * rnd(i), 0.8, (i, T) => [(rnd(i * 5) - 0.5) * 150 + 10 * sin(T * 6 + i), -120 * (0.6 + 0.4 * rnd(i * 3)) + 110 * T], [[E(1), E(0)], [E(2), E(1)], [E(3), E(2)]], 2); out(S, box, t, 0.46, 5, 110, 70, [E(3), E(2)], 3, 0.8); } });

  /* ----- 처음과 1차(군악사와 함께) ----- */
  // 튕긴 음표: 금빛 보석 음표가 부딪혀 소리 물결과 작은 음표로 깨진다
  show('plucknote', { at: [9, 9, 9, 0, 0.05, 0.16, 0.32, 0.46], by: quick(8, 0.03), end: [0.52, 0.74], turn: 1, heart: 20, extra: GOLD, land: still, shine: glint(4, 40, 20), move: (i, t) => i > 3 ? { dx: 12 * seg(t, 0.05, 0.5) } : {},
    more: (S, t, { E, W1, hot, box }) => { spray(S, t, 0.03, 16, 130, 110, [hot, W1, E(2)], { z0: 12, size: 1.5, life: 0.4 }); out(S, box, t, 0.06, 3, 80, 26, [E(3), E(2)], 3, 0.45); } });
  // 되울림: 초승달 같은 소리가 겹쳐 고리로 감기고, 별빛을 내며 울린다
  show('backecho', { bare: 1, at: [0, 0.03, 0.07, 0.11, 0.15, 0.25, 0.35, 0.44], by: quick(8, 0.03), end: [0.48, 0.62], turn: 1, heart: 16, extra: ['#2a7a80', '#6ad8d0', '#c8fff4', '#ffffff'], shine: (X, Y, t) => 5 * sin(Math.atan2(Y + 16, X) * 2 - t * 40), move: (i, t) => i > 3 ? zoom(0.86 + 0.24 * ease(seg(t, 0.15, 0.5)), 16) : { dx: -12 * (1 - seg(t, 0, 0.1)) },
    more: (S, t, { E, W1 }) => spray(S, t, 0.15, 11, 110, 90, [E(1), E(2), W1], { z0: 8, size: 1.4, life: 0.32 }) });
  // 큰 울림: 굵은 줄 셋이 휘었다 튕기고, 소리 구슬이 터져 땅이 갈라진다
  show('bigecho', { at: [-0.3, -0.18, -0.1, -0.03, 0.03, 0.24, 0.5, 0.7], by: FAST, end: [0.8, 1.1], extra: ['#8a5a1c', '#ffd878', '#7ae0d8', '#fff4cc'], heart: 50, land: still, shine: flow(4, 44),
    move: (i, t) => i > 3 && i < 6 ? { dy: 1.6 * sin(t * 90) * (1 - seg(t, 0.03, 0.6)) } : {},
    more: (S, t, { E, W1, hot, box }) => { spray(S, t, 0.03, 28, 190, 110, [E(1), E(2), W1, hot], { z0: 24, size: 1.7, life: 0.5 }); out(S, box, t, 0.04, 6, 120, 46, [E(1), E(2)], 3, 0.6); mist(S, t, 0.04, 12, 40, 92, 7, 4.5, [E(2), E(1)], 7, 0.35); } });
  // 용기의 노래: 불길 사이에 사자 머리 하프가 떠올라, 줄이 떨릴 때마다 불이 솟는다
  show('lionharp', { ...SONG, how: GROW, extra: ['#8a2414', '#f0602a', '#ffc050', '#fff0b0'], land: still, shine: (X, Y, t) => 4 * sin(Y * 0.1 + X * 0.03 + t * 20), move: (i, t) => i < 6 ? { dy: 1.5 * sin(t * 7) } : {},
    more: (S, t, { E, W1, box }) => { motes(S, t, 0, 1.4, 34, 42, 62, [E(1), E(2), W1], 3, 1.2); spray(S, t, 0.46, 22, 110, 120, [E(1), E(2), W1], { z0: 14 }); out(S, box, t, 0.46, 5, 100, 80, [E(2), E(3)], 3, 0.8); } });
  // 불협화음: 보랏빛과 풀빛 악보가 엉키고, 금 간 음표가 부딪혀 공기를 찢는다
  show('discord', { bare: 1, at: [-0.3, -0.2, -0.1, -0.03, 0.02, 0.22, 0.46, 0.64], by: FAST, end: [0.76, 1.04], heart: 36, extra: ['#3a1c58', '#9a50e0', '#7af08a', '#e8e0f4'], shine: (X, Y, t) => 5 * sin(hypot(X, Y + 36) * 0.2 - floor(t * 24) * 2.1),
    move: (i, t) => i < 2 ? { sway: (h) => 2 * sin(h * 0.14 + floor(t * 24) * 2) } : i === 4 || i === 5 ? { dx: (floor(t * 24) % 3 - 1) * 1.8 * (1 - seg(t, 0.1, 0.45)) } : {},
    more: (S, t, { E, W1, box }) => { shards(S, t, 0.02, 24, 160, 110, 1.6, [E(3), E(1), E(2)], 3, 20); spray(S, t, 0.02, 24, 170, 100, [E(2), E(1), W1], { z0: 20, size: 1.6, life: 0.5 }); out(S, box, t, 0.04, 6, 120, 44, [E(2), E(1)], 4, 0.6); } });
  // 비처럼 쏟아지는 것: 때릴 때마다 per개가 저마다의 자리에 떨어져 셋째부터의 장면으로 터진다
  const rain = (art, { gap, per, R, ry = 0.5, drops, size = 0.7, main = 1, fast = 0.26, high = 160, last = 0.95, view, extra, after }) => { const SPOT = (n) => { const a = n * 2.4 + 0.5, r = n ? R * (0.4 + 0.6 * ((n * 0.618) % 1)) : 0; return [round(cos(a) * r), round(sin(a) * r * ry)]; }, when = (n) => floor(n / per) * gap + (n % per) * gap / per * 0.7, page = (T) => T < 0.06 ? 3 : T < 0.17 ? 4 : T < 0.36 ? 5 : T < 0.6 ? 6 : 7;
    const fallen = (kind) => (S, t, { A, box, of }) => { const [W, H, PX, PY] = box; for (const n of [...Array(of * per).keys()].sort((a, b) => SPOT(a)[1] - SPOT(b)[1])) { const T = t - when(n), [x, y] = SPOT(n), k = n % per ? size : main, B = [W, H, PX + x, PY + y];
      if (T >= 0 && T < last) { const s = A[kind + page(T)], off = seg(T, last - 0.3, last); if (s) stand(S, B, s, k, k, null, 2 + y / 100, (c, X, Y) => off && WAY.mix(X, Y) < off ? 0 : c); } else if (kind === 'b' && T > -fast && T < 0) stand(S, [W, H, B[2] - round(18 * T / -fast), round(B[3] - 6 - high * (-T / fast) ** 1.2)], A[drops[n % drops.length]], k, k, null, 3); } };
    show(art, { at: Array(8).fill(9), from: -0.3, by: quick(), end: [last, last + 0.04], vary: gap, view, extra, land: { under: fallen('g') }, more: (S, t, k) => { fallen('b')(S, t, k); for (let n = 0; n < k.of * per; n++) after(S, t - when(n), SPOT(n), n, k, n % per ? size : main); } }); };
  const splash = (S, T, [x, y], n, { E, W1 }, k, c = 10, z0 = 5) => { if (T > 0 && T < 0.5) for (let i = 0; i < c * k; i++) { const a = i * 2.4 + n, v = 70 * (0.5 + rnd(i * 7 + n)), z = z0 + 120 * k * (0.4 + rnd(i * 3 + n)) * T - 260 * T * T; if (z > 0) S.ball(x / 2 + cos(a) * v * T, y + sin(a) * v * T, z, 1.6 * (1 - T / 0.5), i % 3 ? E(1 + i % 2) : W1); } };
  // 소나기 선율: 파랑, 보라, 풀빛 음표가 빗방울처럼 떨어져 물보라를 낸다
  rain('noterain', { gap: 0.3, per: 2, R: 66, drops: ['n0', 'n1', 'n2'], size: 0.72, extra: ['#3a5a8a', '#8ac0f0', '#b890f0', '#90e8a8'], after: splash });
  // 쉼표의 위로: 커다란 쉼표가 내려앉아 방울지고, 풀밭에서 새싹이 돋는다
  show('restmark', { ...SONG, how: ['mix', 'fall', 'mix', 'mix', 'rise', 'mix', 'mix', 'mix'], extra: ['#3a7a3c', '#7ac85a', '#c8f49a', '#fff8d8'], land: still, shine: (X, Y, t) => 3 * sin(Y * 0.1 + t * 10), move: (i, t) => i > 0 && i < 6 ? { dy: 2 * sin(t * 6) } : i === 6 ? { dy: -16 * seg(t, 1.1, 1.7) } : {},
    more: (S, t, { E, W1, box }) => { motes(S, t, 0, 1.4, 34, 40, 60, [E(2), W1, E(3)], 3, 1.2); flit(S, box, t, 14, i => 0.5 + 0.7 * rnd(i), 0.8, (i, T) => { const a = rnd(i * 11) * TAU + T; return [cos(a) * 60, -16 - 40 * rnd(i * 3) - 46 * T]; }, [[E(2), E(1)], [E(1), E(0)]], 2); } });

  /* ----- 2차, 3차 ----- */
  // 은빛 물결: 왼쪽에서 은빛 물이 밀려와 높이 일었다가 부서진다
  const surf = (d) => (i, t) => i < 4 ? { dx: -d * (1 - ease(seg(t, -0.3, 0.02))) } : {};
  show('silverwave', { at: RISE.map((v, i) => i > 5 ? v - 0.16 : v), by: FAST, how: GROW, end: [1.06, 1.4], turn: 1, extra: SEA, land: { ...still, move: surf(40) }, shine: flow(4, 24), move: (i, t) => i === 4 ? { sy: 1 + 0.06 * sin(PI * seg(t, 0.02, 0.3)) } : surf(40)(i, t),
    more: (S, t, { E, W1, box }) => { spray(S, t, 0.02, 40, 160, 190, [E(3), E(2), E(1)], { size: 1.9 }); out(S, box, t, 0.02, 5, 120, 60, [E(2), W1], 3, 0.7); } });
  // 생명의 노래: 뿌리가 얽혀 하프처럼 휜 나무로 자라고, 흰 꽃이 피며 노래한다
  show('treeharp', { ...SONG, how: ['mix', 'rise', 'rise', 'mix', 'mix', 'mix', 'mix', 'mix'], extra: ['#3a6a30', '#8ad060', '#d0f8a0', '#ffffff'], land: still, shine: flow(3, 14), move: (i, t) => i > 1 && i < 7 ? { sway: (h) => h > 40 ? (h - 40) * 0.02 * sin(t * 6 + h * 0.03) : 0 } : {},
    more: (S, t, { E, W1, box }) => { motes(S, t, 0, 1.4, 34, 42, 64, [E(2), E(1), W1], 3, 1.2); out(S, box, t, 0.46, 6, 110, 80, [E(2), E(1)], 3, 0.8); flit(S, box, t, 22, i => 0.6 + 0.8 * rnd(i), 0.8, (i, T) => [(rnd(i * 5) - 0.5) * 120 + 10 * sin(T * 5 + i), -100 * (0.5 + 0.5 * rnd(i * 3)) + 70 * T], [[W1, E(2)], [E(1), E(0)]], 2); } });
  // 위안의 화음: 커다란 꽃이 피고, 가지에 달린 금빛 종 셋이 흔들리며 울린다
  show('bellchord', { at: RISE, by: FAST, how: ['mix', 'mix', 'mix', 'mix', 'mix', 'mix', 'mix', 'mix'], end: [1.26, 1.66], heart: 70, extra: ['#b0604a', '#ffb890', '#ffd870', '#fff4d0'], land: still, shine: glint(3, 20, 70), move: (i, t) => i > 1 && i < 6 ? { sway: (h) => h < 96 && h > 50 ? 2.4 * sin(t * 22) * (1 - seg(t, 0.3, 0.9)) * (96 - h) / 40 : 0 } : i === 6 ? { dy: 14 * seg(t, 0.84, 1.3) } : {},
    more: (S, t, { E, W1, hot, box }) => { for (let n = 0; n < 3; n++) { spray(S, t, 0.02 + n * 0.2, 16, 190, 30, [E(2), E(3), W1], { q: n * 9, z0: 32, size: 1.6, life: 0.45 }); out(S, box, t, 0.02 + n * 0.2, 4, 130, 64, [E(3), E(2)], n * 5, 0.8); } motes(S, t, 0, 1.2, 30, 56, 56, [E(1), E(2), W1], 3); } });
  // 달빛 가락: 초승달이 날아와 쪼개지고 작은 별로 흩어진다
  show('mooncut', { at: [9, 9, 9, 0, 0.06, 0.22, 0.44, 0.66], by: quick(8, 0.04), end: [0.78, 1.04], turn: 1, heart: 26, extra: NIGHT, land: still, shine: glint(4, 30, 26), move: (i, t) => i === 4 ? { dx: 5 * seg(t, 0.06, 0.2) } : {},
    more: (S, t, { E, W1, hot }) => { spray(S, t, 0.03, 26, 160, 120, [W1, E(2), hot], { z0: 14, size: 1.7, life: 0.5 }); shards(S, t, 0.05, 12, 120, 90, 1.5, [E(2), hot - 6], 3, 16); motes(S, t, 0.1, 0.9, 16, 34, 40, [E(2), W1], 3); } });
  // 밤바다의 노래: 달빛 어린 밤바다가 밀려들어, 때릴 때마다 큰 파도가 부서진다
  show('nightsea', { ...beat, turn: 1, beats: { gap: 0.35, p: [4, 5], on: 0.17, rest: 0.34, to: 0.1 }, extra: SEA, land: { ...still, move: surf(44) }, shine: flow(4, 20), move: (i, t) => i < 4 ? surf(44)(i, t) : i === 4 || i === 5 ? { dx: 5 * sin(t * 18), sy: 1 + 0.07 * sin(t * 18 + 1) } : {},
    more: (S, t, { E, W1, of, box }) => { each(of, 0.35, (b, n) => { spray(S, t, b, 34, 170, 210, [W1, E(2), E(1)], { q: n * 9, size: 1.9, life: 0.6 }); out(S, box, t, b, 4, 140, 60, [W1, E(2)], n * 5, 0.8); }); } });
  // 보름달 합창: 커다란 보름달이 음표를 끌며 떨어져 땅을 깨고, 달 껍데기가 갈라져 흩어진다
  show('fullmoon', { dive: 1, at: [-0.6, -0.5, -0.24, -0.03, 0.02, 0.32, 0.9, 1.26], by: [0.1, 0.1, 0.06, 0.03, 0.04, 0.12, 0.14, 0.2], end: [1.42, 1.9], extra: DUST, land: still, heart: 40, shine: glint(3, 26, 30),
    move: (i, t) => i > 0 && i < 4 ? { dy: fall([190, 99, 55, 14], t, i) } : i === 4 ? { dx: quake(t, 0, 0.3, 3.4) } : i === 6 ? { sx: 1 + 0.12 * seg(t, 0.9, 1.4) } : {},
    more: (S, t, { E, W1, hot, box }) => { shards(S, t, 0, 44, 180, 230, 2.3, [E(0), E(1), E(2)], 3); spray(S, t, 0, 50, 200, 190, [hot, W1, E(3)], { size: 2 }); mist(S, t, 0.02, 26, 50, 132, 9, 6, [E(2), E(1)], 7, 0.5); out(S, box, t, 0.04, 10, 160, 80, [E(3), W1], 3, 0.9); motes(S, t, 0.1, 1.6, 30, 56, 70, [hot, E(3)], 3); } });

  /* ----- 4차, 5차 ----- */
  // 별똥 가락: 적마다 파란 테의 별이 비스듬히 떨어져 푸른 불꽃과 별 조각으로 터진다
  show('stardrops', { at: [9, 9, 9, 0.1, 0.13, 0.22, 0.38, 0.52], by: quick(8, 0.03), end: [0.58, 0.8], turn: 1, heart: 30, extra: ['#a86018', '#ffc850', '#fff0a8', '#6ab0ff'], land: still, shine: glint(4, 36, 30),
    more: (S, t, { E, W1, hot, A, box: [W, H, PX, PY] }) => { if (t >= 0 && t < 0.12) { const q = 1 - t / 0.11; stand(S, [W, H, round(PX - 96 * q), round(PY - 16 - 118 * q)], A.fly, 1, 1, null, 3); } spray(S, t, 0.11, 18, 150, 150, [E(1), E(2), W1, E(3)], { size: 1.7, life: 0.45, z0: 8 }); shards(S, t, 0.12, 12, 130, 140, 1.7, [E(1), E(2)], 3, 10); } });
  // 은하수의 노래: 하늘의 은하수가 폭포처럼 쏟아져 내리고, 때릴 때마다 별빛이 튄다
  show('milkyway', { ...beat, how: ['mix', 'mix', 'fall', 'fall', 'mix', 'mix', 'mix', 'mix'], beats: { gap: 0.3, p: [4, 5], on: 0.15, rest: 0.34, to: 0.1 }, extra: NIGHT, land: { ...still, glow: flow(4, 14) }, shine: (X, Y, t) => 4 * sin(Y * 0.09 - t * 26 + X * 0.03) + 1.5 * sin(X * 0.9 + t * 12),
    more: (S, t, { E, W1, of, box }) => { each(of, 0.3, (b, n) => { spray(S, t, b, 26, 190, 170, [E(2), W1, E(3), E(1)], { q: n * 9, size: 1.8, life: 0.55 }); out(S, box, t, b, 5, 150, 50, [E(3), E(2)], n * 5, 0.8); }); motes(S, t, -0.2, of * 0.3, 44, 62, 90, [E(3), E(2), W1], 3); } });
  // 잠든 하늘의 합창: 구름 위로 실에 매단 별과 초승달이 내려와 흔들리며 노래한다
  show('skychoir', { at: [-0.3, -0.22, -0.12, -0.03, 0.04, 0.5, 1.02, 1.3], by: FAST, how: ['mix', 'fall', 'fall', 'mix', 'mix', 'mix', 'mix', 'mix'], end: [1.44, 1.9], heart: 80, extra: NIGHT, land: still, shine: glint(3, 20, 90), move: (i, t) => i > 0 && i < 6 ? { sway: (h) => (130 - min(130, h)) * 0.035 * sin(t * 7) * (h > 22 ? 1 : 0) } : {},
    more: (S, t, { E, W1, hot, box }) => { for (let n = 0; n < 3; n++) { spray(S, t, 0.04 + n * 0.18, 20, 220, 40, [E(3), E(2), W1], { q: n * 9, z0: 30, size: 1.7, life: 0.5 }); out(S, box, t, 0.04 + n * 0.18, 7, 160, 84, [E(3), W1, E(2)], n * 7, 0.9); } mist(S, t, 0.04, 22, 60, 140, 8, 6, [E(1), E(0)], 7, 0.5); motes(S, t, 0, 1.6, 36, 66, 84, [E(3), W1], 3); } });
  // 얼음 하프: 눈꽃 무늬가 얼어붙고 얼음 기둥 사이에서 하프가 솟아 차가운 소리를 낸다
  show('iceharp', { at: RISE, by: FAST, how: ['mix', 'rise', 'rise', 'mix', 'mix', 'mix', 'mix', 'mix'], end: [1.3, 1.75], heart: 70, extra: ['#4a90b8', '#a8e4f8', '#e0faff', '#ffffff'], land: still, shine: glint(4, 26, 70), move: (i, t) => i === 2 ? { sy: 0.9 + 0.1 * ease(seg(t, -0.12, -0.04)) } : i === 4 ? { dx: quake(t, 0.02, 0.24, 2.4) } : i === 6 ? { dy: 12 * seg(t, 0.84, 1.3) ** 2 } : {},
    more: (S, t, { E, W1, box }) => { shards(S, t, 0.02, 40, 180, 200, 2.1, [E(1), E(2), E(0)], 3, 10); spray(S, t, 0.02, 36, 200, 150, [W1, E(2), E(1)], { size: 1.8, z0: 24 }); mist(S, t, 0.02, 22, 50, 126, 7, 5, [E(2), E(1)], 7, 0.45); out(S, box, t, 0.06, 8, 150, 90, [E(2), W1], 3, 0.8); shards(S, t, 0.84, 24, 90, 90, 2, [E(1), E(2)], 7, 50); motes(S, t, 0.1, 1.4, 26, 52, 50, [W1, E(2)], 3); } });
  // 오로라 자장가: 땅에서 풀빛, 옥빛, 보랏빛 장막이 차례로 피어올라, 때릴 때마다 너울거린다
  show('aurora', { ...beat, how: ['mix', 'rise', 'rise', 'rise', 'mix', 'mix', 'mix', 'mix'], beats: { gap: 0.3, p: [4, 5], on: 0.16, rest: 0.36, to: 0.1 }, extra: ['#2a7a50', '#6af0a8', '#b88af8', '#e8fff0'], land: { ...still, glow: glint(4, 20, 0) }, shine: (X, Y, t) => 4 * sin(X * 0.11 - t * 12 + sin(Y * 0.05)), move: (i, t) => i > 0 && i < 7 ? { sway: (h) => h > 28 ? 3.4 * sin(h * 0.05 - t * 9) : 0 } : {},
    more: (S, t, { E, W1, of, box }) => { each(of, 0.3, (b, n) => { spray(S, t, b, 20, 190, 110, [E(1), E(2), W1], { q: n * 9, size: 1.7, life: 0.5, z0: 14 }); out(S, box, t, b, 4, 140, 80, [E(3), E(1)], n * 5, 0.8); }); motes(S, t, -0.2, of * 0.3, 50, 62, 90, [E(1), E(2), E(3)], 3, 1.2); } });
  // 하늘고래의 노래: 별구름을 헤치고 나온 고래가 활처럼 휘어 물로 뛰어들고, 꼬리만 남아 잠긴다
  show('skywhale', { dive: 1, at: [-0.6, -0.47, -0.3, -0.13, 0.01, 0.36, 0.7, 1.04], by: [0.1, 0.09, 0.07, 0.06, 0.04, 0.1, 0.16, 0.22], end: [1.3, 1.85], turn: 1, extra: SEA, land: { ...still, glow: glint(3, 12, 0) }, heart: 20, shine: twinkle,
    move: (i, t) => i === 2 ? { dx: -14 + 14 * seg(t, -0.34, -0.1), dy: -4 * sin(PI * seg(t, -0.3, -0.1)) } : i === 3 ? { dx: 8 * seg(t, -0.12, 0.02), dy: 16 * seg(t, -0.12, 0.02) } : i === 4 ? { dy: 12 * seg(t, 0.06, 0.38) } : i === 6 ? { dy: 12 * seg(t, 0.8, 1.05) } : {},
    more: (S, t, { E, W1, hot, box }) => { spray(S, t, 0, 76, 230, 280, [W1, E(2), E(1), hot], { size: 2.3, life: 0.8, g: 260 }); spray(S, t, 0.1, 36, 250, 130, [E(2), W1], { q: 9, size: 1.9 }); mist(S, t, 0.02, 34, 70, 158, 8, 6, [E(2), E(1)], 7, 0.5); spray(S, t, 0.5, 26, 130, 170, [E(2), W1], { q: 21, size: 1.8 }); out(S, box, t, 0.06, 8, 170, 90, [E(2), W1], 3, 0.9); motes(S, t, -0.5, 1.5, 36, 76, 80, [W1, E(2)], 3); } });

  /* ----- 6차, 7차 ----- */
  // 물방울 선율: 물결에서 커다란 물방울이 부풀다가 터져 물보라가 왕관처럼 인다
  show('waterdrop', { at: [-0.3, -0.22, -0.14, -0.06, 0.02, 0.26, 0.6, 0.94], by: FAST, how: ['mix', 'rise', 'mix', 'mix', 'mix', 'mix', 'mix', 'mix'], end: [1.14, 1.6], heart: 60, extra: SEA, land: { ...still, glow: glint(4, 16, 0) }, shine: glint(3, 22, 60), move: (i, t) => i > 0 && i < 4 ? { sx: 1 + 0.04 * sin(t * 40), sy: 1 - 0.04 * sin(t * 40) } : i === 4 ? { sy: 0.86 + 0.2 * ease(seg(t, 0.02, 0.14)) } : {},
    more: (S, t, { E, W1, box }) => { spray(S, t, 0.02, 80, 220, 260, [E(2), W1, E(1)], { size: 2.3, life: 0.8, z0: 24, g: 260 }); spray(S, t, 0.1, 40, 240, 120, [E(2), E(1)], { q: 9, size: 1.8 }); mist(S, t, 0.02, 24, 60, 140, 7, 5, [E(2), E(1)], 7, 0.45); out(S, box, t, 0.04, 9, 160, 80, [E(2), W1], 3, 0.9); } });
  // 진주 비: 희고 발그레한 진주가 꼬리를 끌며 쏟아져 물보라를 내고 구른다
  rain('pearlrain', { gap: 0.3, per: 3, R: 104, drops: ['p0', 'p1', 'p0', 'p2', 'p1'], size: 0.46, main: 0.74, last: 1.05, view: [460, 320, 230, 206], extra: ['#8a90a8', '#dce4f4', '#ffd0e0', '#ffffff'], after: (S, T, at, n, k, z) => splash(S, T, at, n, k, z, 16) });
  // 큰조개의 노래: 바닷가에서 큰조개가 떠올라 입을 벌리고, 진주가 사방으로 빛을 쏟는다
  show('clamsong', { at: [-0.3, -0.21, -0.12, -0.04, 0.03, 0.52, 1.06, 1.34], by: FAST, how: ['mix', 'rise', 'rise', 'mix', 'mix', 'mix', 'mix', 'mix'], end: [1.48, 2], heart: 70, extra: ['#5aa8b0', '#ffc0e0', '#fff0b0', '#ffffff'], land: { ...still, glow: flow(2, 8) }, shine: glint(3.4, 24, 76), move: (i, t) => i === 4 ? { dx: quake(t, 0.03, 0.3, 2.4) } : i === 5 ? { sy: 1 + 0.014 * sin(t * 9) } : {},
    more: (S, t, { E, W1, hot, box }) => { for (let n = 0; n < 3; n++) { spray(S, t, 0.03 + n * 0.16, 30, 250, 90, [W1, E(2), E(1), hot], { q: n * 9, size: 2, z0: 38, life: 0.6 }); out(S, box, t, 0.04 + n * 0.16, 7, 170, 90, [E(2), E(1), W1], n * 7, 0.9); } spray(S, t, 0.03, 40, 190, 200, [E(0), W1], { q: 31, size: 1.9 }); mist(S, t, 0.03, 26, 76, 158, 7, 5, [E(0), E(2)], 7, 0.45); motes(S, t, 0, 1.7, 40, 64, 90, [W1, E(1), E(2)], 3, 1.4); } });
  // 꿈꾸는 오르골: 달과 별을 새긴 오르골이 보랏빛 구름에 내려앉아 뚜껑이 열리고, 태엽이 돌며 악보가 흘러나온다
  show('orgel', { dive: 1, at: [-0.6, -0.5, -0.22, -0.02, 0.06, 0.62, 1.16, 1.44], by: [0.1, 0.08, 0.05, 0.03, 0.07, 0.14, 0.16, 0.2], how: ['mix', 'mix', 'mix', 'mix', 'rise', 'mix', 'mix', 'mix'], end: [1.56, 2.1], extra: ['#6a4aa0', '#b890f0', '#ffd870', '#fff4d0'], land: still, heart: 50, shine: glint(3, 22, 60),
    move: (i, t) => i === 1 || i === 2 ? { dy: fall([200, 81, 40], t, i) } : i === 3 ? { sy: 1 - 0.08 * sin(PI * seg(t, 0, 0.08)) } : i === 4 || i === 5 ? { dy: -1.5 * abs(sin(t * 9)) } : i === 6 ? { dy: -10 * seg(t, 1.2, 1.6) } : {},
    more: (S, t, { E, W1, hot, box }) => { mist(S, t, 0, 34, 50, 136, 9, 6.5, [E(1), E(0)], 7, 0.55); spray(S, t, 0, 30, 170, 150, [E(1), W1], { size: 1.8 }); for (let n = 0; n < 5; n++) { out(S, box, t, 0.1 + n * 0.16, 7, 170, 90, [E(2), E(1), W1], n * 7, 1); spray(S, t, 0.1 + n * 0.16, 14, 200, 110, [E(2), E(3), hot], { q: n * 9, size: 1.8, z0: 34 }); } motes(S, t, 0, 1.8, 48, 62, 96, [E(2), E(1), W1], 3, 1.4); } });
  // 종달새 떼: 때릴 때마다 종달새가 번갈아 좌우에서 날개를 치며 내리꽂히고, 금빛 바람과 깃털이 터진다
  const GAP = 0.26, NEST = (n) => { const a = n * 2.4 + 0.5, r = n ? 74 : 0; return [cos(a) * r, sin(a) * r * 0.42]; }, mirror = {}, flip = (s, k) => mirror[k] ||= { ...s, x: -s.x - s.w, d: (() => { const d = new Uint8Array(s.w * s.h); for (let v = 0; v < s.h; v++) for (let u = 0; u < s.w; u++) d[v * s.w + u] = s.d[v * s.w + s.w - 1 - u]; return d; })() };
  show('larks', { at: Array(8).fill(9), from: -0.3, by: quick(), end: [1.1, 1.14], vary: GAP, view: [460, 320, 230, 206], extra: GOLD,
    land: { under: (S, t, { A, box: [W, H, PX, PY], of }) => { const T = t - (of - 1) * GAP, off = seg(T, 0.8, 1.1); if (T > 0.3 && off < 1) stand(S, [W, H, PX, PY], A.g7, 1, 1, null, 2, (c, X, Y) => WAY.mix(X, Y) > seg(T, 0.3, 0.5) || off && WAY.mix(X, Y) < off ? 0 : c); } },
    more: (S, t, { A, E, W1, of, box }) => { const [W, H, PX, PY] = box; each(of, GAP, (b, n) => { const T = t - b, [x, y] = NEST(n), m = n % 2 ? -1 : 1, pick = (k) => m < 0 ? flip(A[k], k) : A[k];
        const gust = (k, a, z, k1, k2) => { if (T > a && T < z) { const on = seg(T, a, a + 0.05), gone = seg(T, a + (z - a) * 0.5, z); stand(S, [W, H, round(PX + x), round(PY + y - 6 - 14 * seg(T, 0, 0.7))], pick(k), k1, k1, null, k2, (c, X, Y) => WAY.mix(X, Y) > on || gone && WAY.mix(X, Y) < gone ? 0 : c); } };
        gust('b6', 0.26, 0.74, 0.72, 1); gust('b5', 0.1, 0.44, 0.72, 1); gust('b4', 0, 0.2, 0.66, 2);
        for (const [d, k] of [[0, 1], [0.1, 0.5]]) { const q = (T + 0.36 - d) / 0.36; if (q > 0 && q < 1) { const e = q * q * 0.5 + q * 0.5, i = q > 0.66 ? 3 : floor(q * 9) % 3, w = d * 320; stand(S, [W, H, round(PX + x - m * (190 - w) * (1 - e)), round(PY + y - 30 + w * 0.3 - (100 + w) * (1 - e) - 10 * sin(q * PI))], pick('s' + i), 0.54 * k + 0.1, 0.54 * k + 0.1, null, 3 + k); } }
        out(S, box, T, 0, 4, 120, 60, [E(2), E(3)], n * 5, 0.7); if (T > 0 && T < 0.5) for (let i = 0; i < 16; i++) { const a = i * 2.4, v = 110 * (0.5 + rnd(i * 7 + n)), z = 24 + 90 * (rnd(i * 3 + n) - 0.3) * T; if (z > 0) S.ball(x / 2 + cos(a) * v * T, y + sin(a) * v * T, z, 1.8 * (1 - T / 0.5), i % 3 ? E(1 + i % 2) : W1); } }); } });
  // 달빛 무대: 마루가 깔리고 무대가 솟아 막이 열리면, 커다란 달이 떠올라 달빛을 쏟는다
  show('moonstage', { at: [-0.3, -0.2, -0.09, -0.02, 0.04, 0.6, 1.16, 1.5], by: [0.07, 0.08, 0.06, 0.05, 0.05, 0.14, 0.18, 0.22], how: ['mix', 'rise', 'mix', 'mix', 'mix', 'mix', 'mix', 'mix'], end: [1.66, 2.2], heart: 110, extra: NIGHT, land: still, shine: (X, Y, t) => 3.4 * sin(hypot(X, Y + 130) * 0.1 - t * 18),
    move: (i, t) => i === 4 ? { dx: quake(t, 0.04, 0.24, 2) } : {},
    more: (S, t, { E, W1, hot, box }) => { mist(S, t, -0.18, 30, 60, 130, 9, 6, [E(1), E(0)], 11, 0.5); for (let n = 0; n < 4; n++) { spray(S, t, 0.04 + n * 0.17, 30, 250, 70, [W1, E(2), E(3), hot], { q: n * 9, size: 2, z0: 50, life: 0.6 }); out(S, box, t, 0.05 + n * 0.17, 8, 180, 100, [E(2), E(3), W1], n * 7, 1); } mist(S, t, 0.05, 34, 80, 170, 8, 6, [E(2), E(1)], 7, 0.5); motes(S, t, 0, 1.9, 54, 78, 110, [E(2), W1, E(3)], 3, 1.5); } });
};
