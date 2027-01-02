// 네 장면으로 받은 그림으로 만든 입체 그림(정령술사). 장면마다 선 것 b0~b3과 바닥 g0~g3을 tools/sprites/fromquad.py가 나눠 두고, 여기서는 그 사이를 잇는다
// 한 스킬은 show 한 줄: at 장면이 시작하는 때 넷, by 바뀌는 데 걸리는 시간, how 바뀌는 모양(mix 점점이, rise 밑에서부터, ring 가운데에서 번지며), end 사라지기 시작하는 때와 다 사라지는 때,
//   move 장면마다의 움직임(dx, dy, sx, sy, sway), shine 빛나는 색의 흐름, more 흩날리는 것. 바닥은 같은 때에 함께 바뀐다(g로 따로 적을 수 있다)
// 이름: 선 것은 스킬 이름, 바닥은 이름 + 'land'. 장면의 그림은 늘리지 않고 한 크기로 쓴다(fix). play(이름)이 스킬의 look에 펼쳐 넣을 것을 만든다
import { ART, load, drawing } from './artkit.js';
import { reel, warm, films } from './reel.js';
import * as COL from './quadcol.js';
import stonekit from './stonekit.js';

const NAMES = { '네 왕의 강림': 'crown', '정령 합창': 'chorus', '반딧불 폭풍': 'fireflies', '세계수의 씨앗': 'seed', '덩굴 손': 'hand', '버섯 고리': 'mushroom', '씨앗 소나기': 'shower', '어둠의 정령': 'shade', '빛의 정령': 'lightdeer', '정령 행진': 'parade', '혼령 떼': 'spooks', 화염구: 'fireball', '얼음 구슬': 'iceball', 마력탄: 'manabolt', 연쇄번개: 'zap', '왕의 숨결': 'breath', 고드름: 'icicle', 마나쉴드: 'dome', 운석: 'meteor', '뿌리 깊은 분노': 'roots', '숲의 눈': 'eye', '사슴왕의 숲': 'stag', '산거북의 걸음': 'tortoise' };
const RUNED = ['산거북의 걸음', '씨앗 소나기', '어둠의 정령', '빛의 정령'];   // 각인석의 스킬

export default (B, K, P) => {
  const { solid, puff, shards, flash } = P, { sin, cos, abs, hypot, floor, round, min, max, TAU, rnd, ease, cl, seg } = K, { PI } = Math;
  const { hash, still, put, stand, flit, fan } = drawing(B, K), made = {}, stone = stonekit(B, K, P);
  const box = (e, [W, H, X, Y], c, draw, key = 'a') => solid(e, key, -X / 2, -Y / 2, (W - X) / 2, (H - Y) / 2, c, draw, 0);
  const BODY = [420, 300, 210, 196], LAND = [360, 190, 180, 96], FAR = 210;
  // 바뀌는 모양: 점마다 0~1. 이보다 k가 커지면 새 장면이 보인다
  const WAY = { mix: (X, Y) => hash(X >> 1, Y >> 1), rise: (X, Y) => cl((Y + 190) / 200) * -0.78 + 0.78 + hash(X >> 1, Y >> 1) * 0.2, ring: (X, Y, h) => hypot(X, (Y + h) * 1.15) / FAR * 0.86 + hash(X >> 2, Y >> 2) * 0.13, flat: (X, Y) => hypot(X, Y * 2.1) / FAR * 0.86 + hash(X >> 2, Y >> 2) * 0.13, fall: (X, Y) => cl((Y + 190) / 200) * 0.78 + hash(X >> 1, Y >> 1) * 0.2 };
  const show = (name, { art = name, extra = ['#3a3028', '#5e5042', '#8c7a62', '#bca88a'], at, by, how = ['mix', 'rise', 'ring', 'mix'], end, heart = 70, move = () => ({}), shine, more, turn, dive, land = {}, from = at[0], view = BODY, parts = {}, keep = 0, also, bare }) => {
    const pal = COL[art.toUpperCase()], N = pal.length, C = [...pal, ...extra, '#ffffff'], W1 = C.length, E = (i) => N + 1 + i, last = end[1];
    const scene = (kind, { at: A, by: Q, how: M, move: mv, glow }) => (S, t, dim) => { const R = ART[art], hot = R.hot, off = seg(t, ...end);
      const under = kind === 'g' && keep, gate = (i, k) => k >= 1 ? null : k <= 0 ? 0 : (X, Y) => { const v = WAY[M[i]](X, Y, heart); return v > k ? 0 : v > k - 0.05 ? 2 : 1; };
      for (let i = 0; i < 4; i++) { const s = R[kind + i]; if (!s) continue; const a = seg(t, A[i], A[i] + Q[i]), j = [1, 2, 3].find(j => j > i && R[kind + j]), b = j ? seg(t, A[j], A[j] + Q[j]) : 0, on = gate(i, a), out = b > 0 ? gate(j, b) : 0; if (on === 0 || b >= 1 && !(under && j === under && t < A[3])) continue;
        const { dx = 0, dy = 0, sx = 1, sy = 1, sway } = mv(i, t, a) || {}, [W, H, PX, PY] = dim;
        stand(S, [W, H, PX + round(dx), PY + round(dy)], s, sx, sy, sway, i, (c, X, Y) => { let g = 1; if (on && !(g = on(X, Y))) return 0; if (out && out(X, Y)) return 0; if (off && WAY.fall(X, Y) < off * 1.02) return 0; if (g === 2) return (X + Y) & 1 ? W1 : hot; return c <= hot && glow ? max(1, min(hot, round(c + glow(X, Y, t, i)))) : c; }); } };
    const body = scene('b', { at, by, how, move, glow: shine }), G = { at, by, how: how.map(h => h === 'rise' || h === 'ring' ? 'flat' : h), move: () => null, glow: null, ...land }, ground = scene('g', G), T = { S: null, C, N, E, W1, hot: 0 };
    const draw = (e, t) => { if (!ART[art]) { load(art); return; } box(e, view, C, S => { body(S, t, view); more?.(S, t, { ...T, hot: ART[art].hot, box: view, A: ART[art] }); }); };
    const steady = (t) => t < end[0] && G.at.every((a, i) => t < a || t >= a + G.by[i]) ? G.at.filter(a => t >= a).length : 0;   // 바닥이 바뀌지 않는 동안은 한 장을 함께 쓴다
    const floorOf = (e, t) => { if (!ART[art]) { load(art); return; } const k = G.glow ? 0 : steady(t); if (k) put(e, still(name + k, f => box(f, LAND, C, S => ground(S, t, LAND))), C); else box({ x: e.x, y: e.y, m: e.m, tick: e.tick }, LAND, C, S => ground(S, t, LAND), 'low'); };
    const one = (d) => ({ c: C, turn, dive, from: () => from, to: () => last, draw: d });
    made[name] = { fix: 1, load: () => Promise.all([load(art), also && load(also)]), parts: { a: one(draw), ...Object.fromEntries(Object.entries(parts).map(([k, p]) => [k, { turn, ...p(C, { N, E, W1 }) }])) } }; if (!bare) made[name + 'land'] = { fix: 1, load: () => load(art), parts: { a: one(floorOf) } };
  };
  // 각인석의 꾸밈(둘레의 각인석, 하늘의 문양). 뒤의 것(rite)은 그림 뒤에, 앞의 것(front)은 그림 앞에 선다
  const ritual = (color, rx, end) => Object.fromEntries([['rite', -1], ['front', 1]].map(([k, m]) => [k, () => ({ c: stone.C, from: () => -0.26, to: () => end + 0.15, draw: stone.scene(k, (S, e, t) => stone.rite({ ...S, tri: (a, b, c, f) => { if ((a[1] + b[1] + c[1]) * m > 0) S.tri(a, b, c, f); }, ball: (x, y, ...r) => { if (y * m > 0) S.ball(x, y, ...r); } }, { ...e, rx }, t, end, stone[color], m < 0 ? 1 : 0)) })]));
  /* ----- 흩날리는 것 ----- */
  // 불티나 물방울: 가운데에서 튀어 올랐다 떨어진다. c 색 번호들, up 위로 튀는 힘, g 떨어지는 힘, z0 시작하는 높이
  const spray = (S, t, t0, n, R, up, c, { q = 0, size = 1.5, g = 210, z0 = 6, life = 0.6 } = {}) => { for (let i = 0; i < n; i++) { const T = t - t0 - 0.05 * rnd(i + q), L = life * (0.6 + 0.7 * rnd(i * 3 + q)); if (T <= 0 || T > L) continue; const a = rnd(i * 5 + q) * TAU, v = R * (0.5 + 0.9 * rnd(i * 7 + q)), z = z0 + up * (0.4 + 0.8 * rnd(i * 9 + q)) * T - g * T * T; if (z < 0) continue; S.ball(cos(a) * v * T, sin(a) * v * T, z, size * (0.6 + 0.8 * rnd(i * 11)) * (1 - T / L * 0.8), c[i % c.length]); } };
  // 천천히 떠오르는 불티나 반딧불
  const motes = (S, t, t0, t1, n, R, hi, c, q = 0, size = 1.1) => { for (let i = 0; i < n; i++) { const b = t0 + (t1 - t0) * (i / n), T = t - b, L = 0.9 + 0.5 * rnd(i + q); if (T <= 0 || T > L) continue; const a = i * 2.4 + q, r = R * Math.sqrt(rnd(i * 3 + q)); S.ball(cos(a) * r + 4 * sin(T * 5 + i), sin(a) * r, 4 + hi * T / L + 12 * rnd(i * 5), size * sin(T / L * PI), c[i % c.length]); } };
  const pop = (t, t0, d = 0.16, k = 0.1) => 1 + k * sin(PI * cl((t - t0) / d)), quake = (t, t0, d = 0.25, k = 3) => t > t0 && t < t0 + d ? k * sin(t * 120) * (1 - (t - t0) / d) : 0;
  const wave = (k, a, b, v) => (X, Y, t) => k * sin(X * a + Y * b - t * v);

  // 운석: 꼬리를 끌며 비스듬히 떨어져 박히고, 터진 뒤 식어 가는 바위가 남는다
  show('meteor', { dive: 1, at: [-0.6, 0, 0.09, 0.56], by: [0.12, 0.03, 0.14, 0.26], how: ['mix', 'ring', 'ring', 'mix'], heart: 10, end: [1.3, 1.85],
    move: (i, t) => i === 0 ? { dx: -100 * K.dive(t), dy: -150 * K.dive(t), sway: (h, x) => h > 70 ? (h - 70) * 0.07 * sin(h * 0.16 + t * 46) : 0 } : i === 1 ? { dx: quake(t, 0, 0.2) } : i === 2 ? { sx: pop(t, 0.1, 0.3, 0.07), sy: 0.86 + 0.14 * ease(seg(t, 0.09, 0.22)) + 0.05 * seg(t, 0.22, 0.56), sway: (h) => h > 30 ? (h - 30) * 0.03 * sin(h * 0.12 - t * 30) : 0 } : {},
    shine: (X, Y, t, i) => i === 3 ? 2.5 * sin(t * 6 + X * 0.03) - 6 * seg(t, 0.8, 1.4) : 3 * sin(Y * 0.12 + t * 30 + X * 0.05),
    more: (S, t, { E, hot, W1 }) => { spray(S, t, 0, 30, 120, 190, [hot, hot - 4, hot - 9], { size: 1.9 }); spray(S, t, 0.1, 44, 150, 240, [hot, hot - 3, hot - 8, hot - 12], { q: 7, size: 2 }); shards(S, t, 0.02, 26, 130, 190, 2.8, [E(0), E(1)], 3); puff(S, t, 0.3, 18, 20, 62, 46, 7, [E(1), E(0)], 5, 0.9); puff(S, t, 0, 22, 40, 92, 10, 6, [E(2), E(1)], 9, 0.5); motes(S, t, 0.5, 1.5, 20, 52, 50, [hot - 3, hot - 7], 4); },
    extra: ['#3a2c2a', '#5a4640', '#86705e', '#b09a80'] });
  // 뿌리 깊은 분노: 땅이 갈라지고, 룬이 새겨진 뿌리가 치솟아, 조여 얽혔다가, 말라 부서진다
  show('roots', { at: [-0.3, -0.02, 0.4, 1.2], by: [0.2, 0.12, 0.16, 0.24], how: ['ring', 'rise', 'mix', 'mix'], heart: 0, end: [1.55, 2.1], land: { how: ['flat', 'flat', 'flat', 'mix'] },
    move: (i, t) => i === 1 ? { sy: 0.25 + 0.75 * ease(seg(t, -0.02, 0.12)) + 0.05 * sin(PI * seg(t, 0.1, 0.24)), sway: (h, x) => h < 20 ? 0 : (h - 20) * (0.035 * sin(t * 9 + x * 0.05) - 0.16 * seg(t, 0.28, 0.44) * Math.sign(x)) } : i === 2 ? { dx: quake(t, 0.42, 0.22, 2), sx: 1.06 - 0.06 * ease(seg(t, 0.4, 0.6)) + 0.012 * sin(t * 16), sway: null } : {},
    shine: (X, Y, t, i) => i === 3 ? 0 : 3.4 * sin(Y * 0.09 + t * 15 + X * 0.02),
    more: (S, t, { E, hot, W1 }) => { shards(S, t, -0.02, 34, 130, 210, 2.8, [E(0), E(1), E(2)], 3); shards(S, t, 0.42, 20, 110, 150, 2.4, [E(1), E(2)], 8); puff(S, t, -0.04, 26, 36, 86, 12, 6.5, [E(3), E(2)], 7, 0.55); puff(S, t, 0.42, 20, 40, 92, 10, 5.5, [E(3), E(2)], 2, 0.5); spray(S, t, 0.42, 30, 110, 190, [hot, hot - 3, hot - 6], { q: 3 }); motes(S, t, 0, 1.6, 26, 54, 62, [hot, hot - 3], 2); puff(S, t, 1.6, 20, 20, 60, 20, 5, [E(3), E(2)], 12, 0.5); } });
  // 숲의 눈: 감긴 눈이 땅에서 솟아 반쯤 떴다가 번쩍 떠지고, 잎이 되어 흩어진다
  const LEAF = ['#4a6a2c', '#6e9a3a', '#a4cc5a', '#e0f8b0'];
  show('eye', { at: [-0.3, -0.05, 0.1, 1.5], by: [0.22, 0.07, 0.08, 0.3], how: ['rise', 'mix', 'ring', 'mix'], heart: 42, end: [2, 2.6], extra: LEAF, land: { how: ['flat', 'mix', 'mix', 'mix'] },
    move: (i, t) => i === 0 ? { dy: 60 * (1 - ease(seg(t, -0.3, -0.06))) * 0, sy: 0.3 + 0.7 * ease(seg(t, -0.3, -0.06)) } : i === 2 ? { dx: quake(t, 0.1, 0.2, 2), sy: pop(t, 0.1, 0.2, 0.05) } : {},
    shine: (X, Y, t, i) => i === 2 ? 2.2 * sin(hypot(X, Y + 44) * 0.14 - t * 20) : 1.6 * sin(t * 8 + X * 0.04),
    more: (S, t, { E, W1, hot, box }) => { puff(S, t, -0.28, 20, 50, 100, 10, 5, [E(1), E(0)], 7, 0.5); flash(S, (t - 0.1) / 0.24, 0, 30, 22, 74, [hot - 8, hot - 6, hot - 4, hot - 2, hot, W1], 22); spray(S, t, 0.1, 40, 150, 200, [hot, E(3), W1], { z0: 20, size: 1.6 }); motes(S, t, 0, 1.9, 34, 70, 66, [E(3), E(2)], 3);
      flit(S, box, t, 80, i => 1.5 + 0.8 * rnd(i), 0.8, (i, T) => { const a = rnd(i * 11) * TAU, q = 100 * Math.sqrt(rnd(i * 13)); return [cos(a + T) * (q + 40 * T), -40 + sin(a) * q * 0.55 - 70 * T]; }, [[E(2), E(1)], [E(1), E(0)], [E(3), E(2)]], 2.5); },
    parts: { rays: (C, { E, W1 }) => ({ c: C, o: 0.3, from: () => 0.1, to: () => 1.3, draw: (e, t) => box(e, BODY, C, S => { const o = ease(seg(t, 0.1, 0.24)) * (1 - seg(t, 0.8, 1.3)); if (o > 0.02) fan(S, BODY, BODY[2], BODY[3] - 46, 200, o, t * 0.5, W1, E(2)); }, 'rays') }) } });
  // 사슴왕의 숲: 빛의 윤곽이 걸어 나와 고개를 숙였다가, 뿔을 치켜들면 둘레에 숲이 솟는다
  show('stag', { at: [-0.34, -0.14, 0.02, 1.6], by: [0.16, 0.1, 0.24, 0.3], how: ['rise', 'mix', 'ring', 'mix'], heart: 90, end: [2.1, 2.7], extra: LEAF, view: [440, 300, 220, 200],
    move: (i, t) => i === 1 ? { dy: 2 * seg(t, -0.1, 0) } : i === 2 ? { sy: pop(t, 0.04, 0.3, 0.03), sway: (h, x) => h > 90 && abs(x) > 70 ? 1.4 * sin(t * 3 + h * 0.03 + x * 0.03) : 0 } : i === 0 ? { sway: (h, x) => 1.5 * sin(h * 0.08 - t * 20) } : {},
    shine: (X, Y, t, i) => 2.4 * sin(hypot(X, Y + 80) * 0.07 - t * 9),
    more: (S, t, { E, W1, hot, box }) => { puff(S, t, 0, 30, 60, 120, 12, 6, [E(1), E(0)], 7, 0.55); flash(S, t / 0.26, 0, 30, 60, 84, [hot - 8, hot - 6, hot - 4, hot - 2, hot, W1], 24); spray(S, t, 0, 40, 170, 210, [hot, E(3), W1], { z0: 30 }); motes(S, t, 0, 2.1, 44, 80, 80, [W1, hot, E(3)], 3);
      flit(S, box, t, 40, i => 0.1 + 1.5 * rnd(i), 1, (i, T) => [(rnd(i * 5) - 0.5) * 240 + 14 * sin(T * 4 + i), -150 + 90 * T + 30 * rnd(i * 3)], [[E(2), E(1)], [E(1), E(0)]], 2.2);
      flit(S, box, t, 110, i => 1.6 + 0.8 * rnd(i), 0.8, (i, T) => { const a = rnd(i * 11) * TAU, q = 110 * Math.sqrt(rnd(i * 13)); return [cos(a + 1.4 * T) * (q + 40 * T), -86 + sin(a + 1.4 * T) * q * 0.7 - 60 * T]; }, [[E(2), E(1)], [E(1), E(0)], [E(3), hot]], 2.6); } });
  // 산거북의 걸음: 산을 진 거북이 앞발을 들었다 내리찍고, 바위가 되어 무너진다
  show('tortoise', { parts: ritual('LEAF', 56, 1.4), at: [-0.3, -0.24, 0, 1.05], by: [0.02, 0.08, 0.03, 0.2], how: ['mix', 'mix', 'mix', 'mix'], heart: 0, end: [1.3, 1.8], turn: 1, land: { how: ['flat', 'flat', 'flat', 'mix'], by: [0.1, 0.1, 0.1, 0.25] },
    move: (i, t) => i < 2 ? { dx: -26 * (1 - ease(seg(t, -0.3, -0.08))), dy: -6 * sin(PI * seg(t, -0.22, 0)) } : i === 2 ? { dx: quake(t, 0, 0.3, 3), sy: 1 - 0.07 * sin(PI * seg(t, 0, 0.16)) + 0.008 * sin(t * 5) } : { sy: 1 - 0.3 * seg(t, 1.1, 1.8) },
    shine: (X, Y, t) => 2 * sin(t * 14 + X * 0.04), 
    more: (S, t, { E, hot, W1 }) => { puff(S, t, 0, 36, 40, 116, 14, 7, [E(3), E(2)], 7, 0.6); shards(S, t, 0, 40, 150, 230, 3.2, [E(1), E(2), E(0)], 4); spray(S, t, 0, 30, 150, 170, [hot, hot - 3, W1]); puff(S, t, 1.05, 30, 20, 90, 24, 7, [E(3), E(2)], 3, 0.7); shards(S, t, 1.05, 24, 90, 130, 3, [E(1), E(2)], 9, 30); } });

  // 네 왕의 강림: 왕관이 마법진에 내려앉으면 네 정령왕이 둘레에서 솟고, 왕관은 빛기둥 속으로 떠올랐다가 부서진다
  const KING = [[-112, -10, 0.02], [112, -12, 0.2], [-54, 20, 0.08], [56, 18, 0.14]], WHO = [0, 3, 1, 2], lift = (t) => 62 * ease(seg(t, 0.1, 0.4)) + 3 * sin(t * 5) * seg(t, 0.4, 0.6);   // 뒤에 선 왕부터 그린다
  show('crown', { also: 'royals', keep: 1, at: [-0.3, 0, 9, 1.6], by: [0.1, 0.03, 1, 0.24], how: ['mix', 'mix', 'mix', 'mix'], heart: 60, end: [1.75, 2.3], land: { how: ['flat', 'flat', 'flat', 'mix'], by: [0.2, 0.12, 1, 0.3] },
    move: (i, t) => i === 0 ? { dy: -78 * (-t / 0.3) ** 1.4 } : i === 1 ? { dy: -lift(t), sy: 1 - 0.08 * sin(PI * seg(t, 0, 0.1)) } : { dy: 34 - 62 },
    shine: (X, Y, t) => 2 * sin(t * 12 + X * 0.05), extra: ['#7a5418', '#c8902c', '#ffd048', '#fff0a8'],
    more: (S, t, { E, W1 }) => { puff(S, t, 0, 30, 50, 112, 10, 5.5, [E(2), E(1)], 7, 0.45); spray(S, t, 0, 44, 160, 200, [E(3), E(2), W1]); motes(S, t, 0.1, 1.7, 40, 74, 110, [E(3), W1, E(2)], 3); shards(S, t, 1.6, 20, 80, 110, 2, [E(1), E(2), E(3)], 5, 70); },
    parts: {
      beam: (C, { E, W1 }) => ({ c: C, o: 0.5, from: () => 0.06, to: () => 1.66, draw: (e, t) => box(e, BODY, C, S => S.raw((D) => { const [W, H, PX, PY] = BODY, o = ease(seg(t, 0.06, 0.2)) * (1 - ease(seg(t, 1.35, 1.66))), w = 34 * o; if (w < 1) return; for (let Y = 8; Y < PY - 4; Y++) { const f = 1 + 0.1 * sin(Y * 0.09 + t * 22); for (let X = floor(PX - w * 1.3); X <= PX + w * 1.3; X++) { const q = abs(X - PX) / (w * f), n = rnd(X * 3.1 + floor(Y / 9 + t * 40 + rnd(X) * 20) * 17); if (q < 1 && Y > 8 + 46 * rnd(floor(X / 2) * 7.7)) D[Y * W + X] = q < 0.2 ? W1 : q < 0.5 ? E(3) : q < 0.72 || n > 0.25 ? E(2) : 0; } } }), 'beam') }),
      front: () => ({ c: COL.ROYALS, from: () => 0, to: () => 2.2, draw: (e, t) => { if (!ART.royals) { load('royals'); return; } box(e, BODY, COL.ROYALS, S => KING.forEach(([x, y, t0], n) => { const i = WHO[n], a = seg(t, t0, t0 + 0.14), off = seg(t, 1.5 + n * 0.06, 2 + n * 0.06); if (a <= 0 || off >= 1) return;
        stand(S, [BODY[0], BODY[1], BODY[2] + x, BODY[3] + y], ART.royals['k' + i], 1, 0.3 + 0.7 * ease(a) + 0.05 * sin(PI * seg(t, t0 + 0.1, t0 + 0.26)), i === 3 ? null : (h, X) => h < 24 ? 0 : 1.5 * sin(h * 0.07 - t * 9 + i), n, (c, X, Y) => WAY.fall(X, Y) < off * 1.02 || a < 1 && WAY.rise(X, Y) > a * 1.05 ? 0 : c); }), 'kings'); } }) } });

  /* ----- 중간 크기의 스킬 ----- */
  // 따로 떼어 둔 조각(반딧불, 씨앗, 새싹)을 (x, y)에 찍는다. m이 -1이면 좌우를 뒤집고, lo~hi의 줄만 그린다
  const piece = (D, [W, H, PX, PY], s, x, y, m = 1, f) => { for (let v = 0; v < s.h; v++) for (let u = 0; u < s.w; u++) { const c = s.d[v * s.w + u]; if (!c || f && !f(u, v)) continue; const X = round(PX + x) + m * (s.x + u), Y = round(PY + y) + s.y + v; if (X >= 0 && X < W && Y >= 0 && Y < H) D[Y * W + X] = c; } };
  const PETAL = ['#3c7a34', '#7cc04a', '#f08ab0', '#ffd0dc'], GAP = 0.3;
  // 정령 합창: 불이 타오르고, 물이 감기고, 바람과 땅이 더해져 꼭대기에서 터진다
  show('chorus', { at: [-0.3, 0.28, 0.62, 1.32], by: [0.16, 0.14, 0.14, 0.12], how: ['rise', 'rise', 'rise', 'mix'], heart: 60, end: [1.95, 2.5], extra: ['#ff8a3a', '#5ab4ff', '#9af0c0', '#c89a5a'],
    move: (i, t) => ({ sy: i === 3 ? pop(t, 1.34, 0.24, 0.05) : 1 + 0.02 * sin(t * 11), sway: (h) => h < 16 ? 0 : min(1, (h - 16) / 40) * 3.2 * sin(h * 0.06 - t * 13) }),
    more: (S, t, { E, W1 }) => { for (let n = 0; n < 6; n++) spray(S, t, n * 0.35, 12, 120, 170, [E(n % 4), E(n % 4), W1], { q: n * 17, size: 1.8 }); motes(S, t, 0, 2.1, 44, 92, 90, [E(0), E(1), E(2), E(3)], 3, 1.4); puff(S, t, 0.66, 18, 50, 104, 10, 5, [E(3)], 7, 0.5); spray(S, t, 1.36, 44, 130, 150, [E(0), E(1), E(2), E(3), W1], { q: 5, z0: 110, size: 1.9 }); } });
  // 반딧불 폭풍: 풀밭의 반딧불이 모여 소용돌이가 되었다가 흩어진다
  show('fireflies', { at: [-0.3, 0.06, 0.4, 1.5], by: [0.2, 0.2, 0.2, 0.3], how: ['mix', 'rise', 'rise', 'mix'], heart: 70, end: [1.9, 2.5], extra: ['#2c4a1c', '#7aa83a', '#d8ff6a', '#fffcc0'],
    move: (i, t) => ({ sway: i === 2 || i === 1 ? (h) => h < 20 ? 0 : 3.4 * sin(h * 0.055 - t * 12) : (h) => 2 * sin(h * 0.05 - t * 5) }), shine: (X, Y, t, i) => i === 1 || i === 2 ? 7 * sin(X * 0.06 - Y * 0.03 - t * 20) : 4 * sin(t * 12 + X * 0.3 + Y * 0.2),
    more: (S, t, { E, W1, box, A }) => { motes(S, t, -0.2, 2, 50, 110, 80, [E(2), W1, E(3)], 3, 1.2); S.raw(D => { const o = seg(t, -0.25, 0.1) * (1 - seg(t, 1.9, 2.4)), g = seg(t, 1.4, 2.2); for (let i = 0; i < 20 * o; i++) { const a = i * 2.4 + t * (3.4 + 1.6 * rnd(i)), r = (56 + 62 * rnd(i * 3)) * (1 + g * 0.3), z = 16 + 130 * rnd(i * 5) + 8 * sin(t * 6 + i); piece(D, box, A.fly, cos(a) * r, sin(a) * r * 0.42 - z, cos(a + 1.57) > 0 ? 1 : -1, sin(t * 60 + i * 2) > 0.2 ? null : (u, v) => v > 6); } }); } });
  // 세계수의 씨앗: 날아온 씨앗이 내려앉아 깨지고, 꽃과 덩굴이 피어올랐다가 꽃잎과 껍데기만 남는다
  show('seed', { at: [0, 0.08, 0.3, 1.3], by: [0.02, 0.04, 0.2, 0.24], how: ['mix', 'ring', 'rise', 'mix'], heart: 50, end: [1.75, 2.3], extra: PETAL,
    move: (i, t) => i === 1 ? { dx: quake(t, 0.08, 0.2, 2), sx: pop(t, 0.08, 0.2, 0.06), sy: pop(t, 0.08, 0.2, 0.06) } : i === 2 ? { sy: 0.7 + 0.3 * ease(seg(t, 0.3, 0.55)), sway: (h) => h < 50 ? 0 : (h - 50) * 0.03 * sin(t * 4) } : {},
    shine: (X, Y, t) => 3 * sin(hypot(X, Y + 50) * 0.1 - t * 14),
    more: (S, t, { E, W1, hot, box }) => { spray(S, t, 0.08, 40, 150, 190, [hot, hot - 4, E(1), W1], { z0: 20, size: 1.8 }); shards(S, t, 0.08, 18, 120, 170, 2.6, [hot - 14, hot - 10], 3, 20); puff(S, t, 0, 20, 30, 100, 10, 5.5, [E(1), E(0)], 7, 0.5); motes(S, t, 0.2, 1.8, 26, 70, 80, [hot, W1, E(1)], 3);
      flit(S, box, t, 46, i => 1.1 + 0.9 * rnd(i), 0.9, (i, T) => { const a = rnd(i * 11) * TAU, q = 90 * Math.sqrt(rnd(i * 13)); return [cos(a + T) * (q + 20 * T), -110 + 70 * T + sin(a) * 40]; }, [[E(3), E(2)], [E(2), E(3)], [E(1), E(0)]], 2.6); } });
  // 덩굴 손: 손가락 끝이 땅을 뚫고 나와 활짝 폈다가 움켜쥔다
  show('hand', { at: [-0.3, -0.16, 0, 1.05], by: [0.08, 0.1, 0.05, 0.24], how: ['rise', 'rise', 'mix', 'mix'], heart: 90, end: [1.45, 2], extra: ['#4a6a2c', '#8a7a5a', '#c0ac84', '#c8ff9a'],
    move: (i, t) => i === 1 ? { sy: 0.45 + 0.55 * ease(seg(t, -0.16, -0.02)) } : i === 2 ? { dx: quake(t, 0, 0.3, 3), sx: 1 - 0.05 * sin(PI * seg(t, 0, 0.16)), sy: 1 - 0.07 * sin(PI * seg(t, 0, 0.16)) } : {}, shine: (X, Y, t) => 3 * sin(Y * 0.1 + t * 14 + X * 0.04),
    more: (S, t, { E, W1, hot, box }) => { shards(S, t, -0.26, 20, 110, 170, 2.6, [E(1), E(2)], 3); puff(S, t, -0.26, 20, 30, 92, 10, 5.5, [E(2), E(1)], 7, 0.5); flash(S, t / 0.2, 0, 30, 72, 50, [hot - 8, hot - 6, hot - 4, hot - 2, hot, W1], 16); spray(S, t, 0, 36, 140, 150, [hot, hot - 3, E(3)], { z0: 80 }); puff(S, t, 0, 20, 50, 108, 8, 5, [E(2), E(1)], 9, 0.5); flit(S, box, t, 40, i => 0.05 + 1.5 * rnd(i), 0.8, (i, T) => [(rnd(i * 5) - 0.5) * 150 + 12 * sin(T * 5 + i), -150 * rnd(i * 3) - 20 + 60 * T], [[E(0), E(3)], [E(1), E(0)]], 2.2); } });
  // 버섯 고리: 작은 버섯이 둥글게 돋고, 부풀어 올라 포자를 터뜨리고 시든다
  show('mushroom', { at: [-0.3, -0.16, 0, 1.1], by: [0.1, 0.1, 0.06, 0.28], how: ['ring', 'rise', 'mix', 'mix'], heart: 40, end: [1.5, 2.05], extra: ['#b08a3a', '#f0d078', '#7a4ab0', '#c89af0'],
    move: (i, t) => i === 1 ? { sy: 0.4 + 0.66 * ease(seg(t, -0.16, -0.03)) } : i === 2 ? { dx: quake(t, 0, 0.2, 2), sy: pop(t, 0, 0.3, 0.06), sway: (h) => h < 90 ? 0 : 1.6 * sin(h * 0.08 - t * 7) } : {},
    more: (S, t, { E, W1 }) => { const c = [E(1), E(3), E(0), E(2)]; puff(S, t, -0.16, 14, 40, 96, 8, 4.5, [E(1), E(0)], 7, 0.4); spray(S, t, 0, 54, 150, 150, [E(1), E(3), W1], { z0: 90, size: 1.9 }); for (let i = 0; i < 40; i++) { const T = t - 0.02 - 0.5 * rnd(i), L = 0.9 + 0.5 * rnd(i * 3); if (T < 0 || T > L) continue; const a = i * 2.4, r = 30 + 100 * (T / L) ** 0.6 * (0.5 + 0.6 * rnd(i * 5)); S.ball(cos(a) * r, sin(a) * r, 46 + 60 * rnd(i * 7) + 18 * T, 5.2 * (1 - T / L) * (0.5 + 0.7 * rnd(i * 9)), c[i % 2], c[2 + i % 2], 0, 1); } motes(S, t, 0, 1.9, 40, 100, 70, [E(1), E(3)], 3); } });
  // 씨앗 소나기: 빛나는 씨앗이 쏟아지고, 떨어진 자리에 싹이 트고 꽃이 핀다. 타격이 다섯이든 일곱이든 그 사이에 맞는다
  const drops = Array.from({ length: 42 }, (_, i) => { const n = floor(i / 6), a = i * 2.4, r = 100 * Math.sqrt(((i * 5) % 42 + 0.5) / 42); return [cos(a) * r, sin(a) * r * 0.46, n * GAP + (i % 6) * 0.045 - 0.02]; });
  show('shower', { parts: ritual('LEAF', 54, 2.1), at: [-0.3, 7, 0.95, 1.95], by: [0.2, 1, 0.5, 0.3], how: ['mix', 'mix', 'rise', 'mix'], heart: 20, end: [2.2, 2.7], extra: PETAL, land: { how: ['flat', 'flat', 'mix', 'mix'] },
    move: (i, t) => i === 2 ? { sy: 0.8 + 0.2 * ease(seg(t, 0.95, 1.4)), sway: (h) => h < 30 ? 0 : 1.4 * sin(t * 4 + h * 0.04) } : {}, shine: (X, Y, t) => 3 * sin(t * 9 + X * 0.05),
    more: (S, t, { E, W1, hot, box, A }) => { S.raw(D => { for (const [x, y, t0] of drops) { const T = t - t0; if (T > 0.04 && t < 1.5) piece(D, box, A.sprout, x, y, 1, (u, v) => v > A.sprout.h * (1 - T * 5) && hash(u + round(x), v) > seg(t, 1, 1.45)); } for (const [x, y, t0] of drops) { const T = t - t0; if (T > -0.26 && T < 0.02) piece(D, box, A.drop, x - T * 200, y + T * 520); } });
      for (let i = 0; i < drops.length; i += 1) { const [x, y, t0] = drops[i], T = t - t0; if (T < 0 || T > 0.35) continue; for (let j = 0; j < 7; j++) { const a = j / 7 * TAU + i, r = 40 * T * (1 + rnd(j + i)) + 4; S.ball(x + cos(a) * r, y / 0.5 + sin(a) * r, 46 * T - 150 * T * T + 3, 1.7 * (1 - T / 0.35), j % 2 ? hot : W1); } }
      flit(S, box, t, 60, i => 1.5 + 0.8 * rnd(i), 0.8, (i, T) => { const a = rnd(i * 11) * TAU, q = 106 * Math.sqrt(rnd(i * 13)); return [cos(a + T) * (q + 30 * T), -34 + sin(a) * q * 0.45 - 40 * T]; }, [[E(3), E(2)], [E(1), E(0)], [W1, E(3)]], 2.4); } });
  // 어둠의 정령: 어둠 속에서 눈이 뜨이고, 검은 고양이가 뛰쳐나와 할퀸 뒤 연기로 흩어진다
  show('shade', { parts: ritual('VIO', 52, 1.15), at: [-0.3, -0.12, 0.02, 0.85], by: [0.1, 0.1, 0.05, 0.24], how: ['rise', 'mix', 'mix', 'mix'], heart: 50, end: [1.05, 1.5], turn: 1, extra: ['#1a1230', '#3c2a68', '#7a50c0', '#d8b8ff'],
    move: (i, t) => i === 1 ? { dx: -24 * (1 - ease(seg(t, -0.14, 0.02))), dy: -10 * sin(PI * seg(t, -0.12, 0.04)) } : i === 2 ? { dx: 10 * ease(seg(t, 0, 0.12)) + quake(t, 0.02, 0.2, 2) } : { sway: (h) => 2.5 * sin(h * 0.06 - t * 8) }, shine: (X, Y, t) => 3 * sin(Y * 0.1 + X * 0.05 + t * 16),
    more: (S, t, { E, W1, hot }) => { puff(S, t, -0.28, 20, 20, 70, 14, 6, [E(1), E(0)], 7, 0.6); spray(S, t, 0.02, 34, 160, 130, [hot, hot - 3, E(3), W1], { z0: 50, size: 1.8 }); puff(S, t, 0.8, 20, 10, 60, 50, 6.5, [E(1), E(0)], 3, 0.7); motes(S, t, 0, 1.2, 20, 50, 70, [E(2), E(3)], 3); } });
  // 빛의 정령: 마법진에서 빛이 올라 흰 사슴이 걸어 나오고, 뿔 사이에 해가 걸린다
  show('lightdeer', { parts: ritual('GOLD', 40, 1.45), at: [0, 0.14, 0.42, 1.15], by: [0.1, 0.18, 0.2, 0.24], how: ['rise', 'rise', 'mix', 'mix'], heart: 70, end: [1.35, 1.75], turn: 1, extra: ['#a87a2c', '#e8c060', '#ffe89a', '#fff8d8'], move: () => ({}), shine: (X, Y, t) => 2.5 * sin(t * 8 + Y * 0.06),
    more: (S, t, { E, W1 }) => { motes(S, t, 0, 1.4, 36, 56, 100, [E(2), W1, E(3)], 3, 1.3); spray(S, t, 0.44, 24, 110, 110, [E(2), W1], { z0: 120 }); } });

  /* ----- 달려가는 떼: 한 번 맞을 때마다 한 마리가 가운데를 지나고, 마지막에는 넷이 함께 달린다. 두 동작을 번갈아 보인다 ----- */
  // 그림을 (x, y)에 세우고 wave(u)만큼 위아래로 물결치게 한다. o는 나타난 정도
  const walk = (D, [W, H, PX, PY], s, x, y, wave, o) => { const X0 = round(PX + x) + s.x, Y0 = round(PY + y) + s.y; for (let u = 0; u < s.w; u++) { const X = X0 + u, d = round(wave(s.x + u)); if (X < 0 || X >= W) continue; for (let v = 0; v < s.h; v++) { const c = s.d[v * s.w + u], Y = Y0 + v + d; if (c && Y >= 0 && Y < H && (o >= 1 || hash(u >> 1, v >> 1) < o)) D[Y * W + X] = c; } } };
  const pack = (name, gap, extra, fly, trail, hit) => { const pal = COL[name.toUpperCase()], N = pal.length, C = [...pal, ...extra, '#ffffff'], E = (i) => N + 1 + i, LANE = [-10, 20, -34, 4], V = 340;
    const draw = (e, t) => { const A = ART[name]; if (!A) { load(name); return; } const of = e.of || 1, runs = []; for (let n = 0; n < of; n++) { const all = n === of - 1; for (let j = 0; j < (all ? 4 : 1); j++) { const i = all ? j : n % 4; runs.push([i, (t - n * gap) * V - (all ? [-46, 30, 62, -84][j] : 0), LANE[i] + (all ? 0 : (n > 3 ? -12 : 0)), n * 7 + j]); } }
      box(e, BODY, C, S => { S.raw(D => { for (const [i, x, y, q] of runs.sort((a, b) => a[2] - b[2])) { const o = min(seg(x, -200, -130), 1 - seg(x, 120, 196), seg(t, -0.3, -0.16)); if (o <= 0) continue; const w = t * 24 + q, f = sin(w) > 0 ? 0 : 1, up = fly[i]; walk(D, BODY, A[`k${i}${f}`], x, y - (up ? up + 5 * sin(w * 0.5) : 7 * abs(cos(w))), up ? (u) => (up > 26 ? 5 * sin(w) * min(1, abs(u - 20) / 50) : 3.5 * sin(u * 0.035 + w * 0.5)) : () => 0, o); } });
        for (const [i, x, y, q] of runs) for (let j = 0; j < 12; j++) { const X = x - 30 - j * 11 - 6 * rnd(j + q), o = seg(X, -200, -140) * (1 - seg(x, 150, 260)) * seg(t, -0.3, -0.1); if (o > 0) trail(S, i, X, y * 2, j, o, t * 9 + q + j, E); }
        for (let n = 0; n < of; n++) { const T = t - n * gap; if (T > 0 && T < 0.7) hit(S, t, n * gap, n === of - 1 ? 3 : n % 4, E, n); } }); };
    made[name] = { load: () => load(name), parts: { a: { c: C, turn: 1, from: () => -0.3, to: (e) => gap * ((e?.of || 7) - 1) + 0.62, draw } } }; };
  // 정령 행진: 여우(불똥), 거북(흙먼지), 고래(물방울), 제비(바람)
  pack('parade', 0.3, ['#ff8a2c', '#ffe070', '#8a7654', '#c8b48c', '#4aa0f0', '#d0f0ff', '#58d0a8', '#d8ffec'], [0, 0, 18, 34],
    (S, i, x, y, j, o, w, E) => { const r = (1 - j / 13) * o; if (i === 1) { if (j < 7) S.ball(x + 20, y, 5 + j, 5.5 * r, E(3), E(2), 0, 1); } else S.ball(x, y + 5 * sin(w), (i ? 34 : 14) + 9 * sin(w * 0.7 + j), (i === 3 ? 1.5 : 2.3) * r, E(i * 2 + 1), E(i * 2)); },
    (S, t, t0, i, E, n) => { const c = i * 2; spray(S, t, t0, 18, 130, 150, [E(c), E(c + 1)], { q: n * 13, size: 1.9, z0: 10 }); puff(S, t, t0, 12, 30, 104, 7, 4.5, [E(3), E(2)], n * 5, 0.45); });
  // 혼령 떼: 사슴, 늑대, 올빼미, 도토리 모자를 쓴 혼령이 안개를 끌며 달린다
  pack('spooks', 0.26, ['#1c5a64', '#3a9aa0', '#7ae0d8', '#dcfffa'], [0, 0, 30, 16],
    (S, i, x, y, j, o, w, E) => S.ball(x + 10, y + 6 * sin(w * 0.6), 12 + 8 * sin(w * 0.5 + j) + j, 3.4 * (1 - j / 13) * o, E(j < 5 ? 2 : 1), E(j < 5 ? 1 : 0), 0, 1),
    (S, t, t0, i, E, n) => { spray(S, t, t0, 20, 130, 140, [E(2), E(3)], { q: n * 13, size: 1.8, z0: 14 }); puff(S, t, t0, 8, 30, 100, 9, 3.6, [E(1), E(0)], n * 5, 0.45); });

  /* ----- 작은 스킬: 자주 나오니 1초 안팎에 걷히게 한다 ----- */
  // 화염구: 부딪혀 튀고, 불덩이로 터지고, 그을린 땅과 연기가 남는다
  show('fireball', { at: [0, 0, 0.07, 0.36], by: [0.01, 0.02, 0.06, 0.16], how: ['mix', 'ring', 'ring', 'mix'], heart: 20, end: [0.6, 1.02], turn: 1, extra: ['#2c2226', '#54464a', '#8a7a74', '#c0ac98'],
    move: (i, t) => i === 2 ? { sx: 0.72 + 0.28 * ease(seg(t, 0.07, 0.17)) + 0.05 * seg(t, 0.17, 0.5), sy: 0.72 + 0.28 * ease(seg(t, 0.07, 0.17)) + 0.05 * seg(t, 0.17, 0.5) } : {}, shine: (X, Y, t, i) => i === 3 ? 3 * sin(t * 9 + X * 0.1) : 3 * sin(hypot(X, Y + 40) * 0.16 - t * 30),
    more: (S, t, { E, hot, W1 }) => { spray(S, t, 0.02, 26, 130, 170, [hot, hot - 5, hot - 10, W1], { z0: 20, size: 1.8 }); puff(S, t, 0.28, 12, 12, 44, 50, 5.5, [E(2), E(1)], 5, 0.6); puff(S, t, 0, 16, 30, 78, 7, 4.5, [E(3), E(2)], 9, 0.4); } });
  // 얼음 구슬: 금이 가며 박혔다가 사방으로 깨져 나간다
  show('iceball', { at: [0, 0, 0.12, 0.42], by: [0.01, 0.02, 0.04, 0.16], how: ['mix', 'mix', 'ring', 'mix'], heart: 26, end: [0.68, 1.08], extra: ['#5a7a90', '#9ac0d4', '#d4ecf8', '#f4fcff'],
    move: (i, t) => i === 2 ? { sx: 0.7 + 0.3 * ease(seg(t, 0.12, 0.2)), sy: 0.7 + 0.3 * ease(seg(t, 0.12, 0.2)) } : i === 1 ? { dx: quake(t, 0, 0.12, 2) } : {}, shine: (X, Y, t) => 2 * sin(t * 16 + X * 0.12 + Y * 0.1),
    more: (S, t, { E, W1 }) => { shards(S, t, 0.12, 20, 120, 130, 2.4, [E(1), E(2), E(3)], 3, 20); spray(S, t, 0.12, 20, 110, 110, [E(2), W1], { z0: 24, size: 1.5 }); puff(S, t, 0.1, 14, 24, 66, 7, 4.5, [E(3), E(1)], 9, 0.5); } });
  // 마력탄: 마법진에 꽂혀 빛줄기로 솟구치고, 깨진 조각이 떠다닌다
  show('manabolt', { at: [0, 0, 0.08, 0.34], by: [0.01, 0.02, 0.05, 0.14], how: ['mix', 'mix', 'ring', 'mix'], heart: 10, end: [0.55, 0.88], turn: 1, extra: ['#3a1a78', '#8a4af0', '#7ab4ff', '#ece0ff'],
    move: (i, t) => i === 2 ? { sy: 0.5 + 0.5 * ease(seg(t, 0.08, 0.16)) } : i === 3 ? { dy: -14 * seg(t, 0.34, 0.9) } : {}, shine: (X, Y, t) => 4 * sin(Y * 0.12 + t * 32),
    more: (S, t, { E, W1 }) => { spray(S, t, 0.06, 26, 120, 160, [E(1), E(2), E(3), W1], { size: 1.7 }); motes(S, t, 0, 0.5, 12, 40, 60, [E(2), E(3)], 3); } });
  // 연쇄번개: 번진 적마다 벼락이 꽂히고 전기가 감긴다
  show('zap', { bare: 1, at: [0.03, 0.09, 0.17, 0.28], by: [0.02, 0.02, 0.04, 0.06], how: ['fall', 'ring', 'mix', 'mix'], heart: 4, end: [0.34, 0.48], extra: ['#8a6a1c', '#ffd84a', '#fff4a8', '#ffffff'],
    move: (i, t) => i === 0 ? {} : i === 1 ? { sx: floor(t * 30) % 2 ? 1 : -1 } : { sx: floor(t * 20) % 2 ? 1 : -1 }, shine: (X, Y, t) => 5 * sin(t * 60 + X * 0.2 + Y * 0.1),
    more: (S, t, { E, W1 }) => spray(S, t, 0.08, 14, 110, 120, [E(1), E(2), W1], { size: 1.5, life: 0.35 }) });
  // 왕의 숨결: 네 숨결이 모여 고리로 감기고 그 위에 왕관이 뜬다
  show('breath', { bare: 1, at: [0.02, 0.1, 0.2, 0.4], by: [0.04, 0.05, 0.06, 0.1], how: ['mix', 'ring', 'rise', 'mix'], heart: 44, end: [0.48, 0.68], extra: ['#ff8a3a', '#5ab4ff', '#9af0c0', '#ffd868'],
    move: (i, t) => i === 0 ? { sx: 1.25 - 0.3 * seg(t, 0.02, 0.14), sy: 1.25 - 0.3 * seg(t, 0.02, 0.14) } : i === 3 ? { sx: 1 + 0.5 * seg(t, 0.4, 0.68), sy: 1 + 0.25 * seg(t, 0.4, 0.68) } : { sway: (h) => 1.6 * sin(h * 0.1 - t * 26), sx: pop(t, 0.1, 0.2, 0.06) },
    more: (S, t, { E, W1 }) => spray(S, t, 0.1, 18, 110, 110, [E(0), E(1), E(2), E(3), W1], { z0: 26, size: 1.7, life: 0.45 }) });
  // 고드름: 눈꽃이 깔린 자리에서 고드름이 겹겹의 고리로 솟았다가 부서진다. 제자리 기술이라 누르자마자 솟는다
  show('icicle', { at: [-0.04, 0, 0.1, 0.5], by: [0.04, 0.05, 0.08, 0.14], how: ['mix', 'rise', 'rise', 'mix'], heart: 0, end: [0.78, 1.2], extra: ['#5a7a90', '#9ac0d4', '#d4ecf8', '#f4fcff'], land: { how: ['flat', 'mix', 'mix', 'mix'] },
    move: (i, t) => i === 2 ? { sy: 0.7 + 0.3 * ease(seg(t, 0.1, 0.18)) + 0.06 * sin(PI * seg(t, 0.16, 0.28)) } : i === 3 ? { sx: 1 + 0.12 * ease(seg(t, 0.5, 1)), dy: 8 * seg(t, 0.7, 1.2) } : {},
    more: (S, t, { E, W1 }) => { shards(S, t, 0.48, 30, 150, 150, 2.6, [E(1), E(2), E(3)], 3, 20); spray(S, t, 0, 30, 170, 130, [E(2), W1], { size: 1.6 }); puff(S, t, 0, 24, 60, 128, 8, 5, [E(3), E(1)], 9, 0.45); puff(S, t, 0.48, 20, 60, 130, 12, 5.5, [E(3), E(1)], 2, 0.6); } });
  // 마나쉴드: 마법진에서 육각 조각이 올라와 둥근 막으로 이어진다. 막의 앞쪽(veil)은 캐릭터 위에 옅게 겹친다
  show('dome', { at: [0, 0.1, 0.34, 0.86], by: [0.1, 0.24, 0.16, 0.16], how: ['mix', 'rise', 'mix', 'mix'], heart: 40, end: [0.98, 1.22], extra: ['#1c4a78', '#3a90d8', '#8ad4ff', '#e8f8ff'], shine: (X, Y, t) => 4 * sin(Y * 0.09 - X * 0.04 + t * 12),
    more: (S, t, { E, W1 }) => motes(S, t, 0, 0.9, 20, 52, 70, [E(2), E(3), W1], 3), parts: { veil: (C) => ({ c: C, o: 0.34, from: () => 0.1, to: () => 1.22, draw: (e, t) => made.dome.parts.a.draw(e, t) }) } });

  /* ----- 날아가는 모습 ----- 방향 서른둘, 일렁임 셋으로 돌려 두고 옮기기만 한다. 아직 못 받았으면 직업 파일의 것을 쓴다 */
  const bullet = (name, old) => { const C = [...COL[name.toUpperCase()]], memo = {}; return (e) => { const A = ART[name]; if (!A) { load(name); old(e); return; } const n = round((e.a + TAU) / TAU * 32) % 32, v = floor(e.time * 14) % 3, f = memo[n * 3 + v] ||= (() => { const s = A.fly, R = Math.ceil(hypot(max(-s.x, s.x + s.w), max(-s.y, s.y + s.h))), W = R * 2 + 1, d = new Uint8Array(W * W), c = cos(n / 32 * TAU), q = sin(n / 32 * TAU), m = c < -0.01 ? -1 : 1; for (let Y = -R; Y <= R; Y++) for (let X = -R; X <= R; X++) { const u = X * c + Y * q, w = (Y * c - X * q) * m, k = max(0, -u - 12), U = round(u) - s.x, V = round(w + k * 0.05 * sin(u * 0.14 + v * 2.1)) - s.y; if (U >= 0 && U < s.w && V >= 0 && V < s.h) d[(Y + R) * W + X + R] = s.d[V * s.w + U]; } return { R, W, d }; })();
    B.g.globalAlpha = 1; B.g.stamp(B.H(e.x) - f.R / 2, B.H(e.y) - f.R / 2, f.W, f.W, f.d, C); }; };

  // 스킬의 look에 입힌다. 준비 동작(ready)과 시간(cast)은 직업 파일의 것을 그대로 쓰고, 떨어지는 동안(mark)과 맞은 뒤의 바닥(dn), 선 것(mid)을 바꾼다. 각인석은 둘레의 꾸밈(rite)을 그대로 입는다
  const wear = ({ look, shot }) => { const roll = films('quads', B, made); for (const name in NAMES) { const id = NAMES[name], { parts: own, fix } = made[id], floor = made[id + 'land'], L = look[name], all = reel('quads/' + id, B, own, fix), low = floor && reel(`quads/${id}land`, B, floor.parts, 1), order = ['a', 'front'].reduce((l, k) => own[k] ? l.filter(o => o !== k).concat(k) : l, Object.keys(own).filter(k => k !== 'veil')), runed = RUNED.includes(name), ring = L.dn;
    Object.assign(L, roll(id, low && id + 'land'), { d: own.a.to(), fall: own.a.from() < -0.05 && !own.a.dive ? 0.3 : 0, back: 0.6, hold: null, drop: null, up: runed ? L.up : own.veil ? e => all(e, 'veil', e.a) : null, mid: e => { if (!e.n) for (const k of order) all(e, k, e.drop ? e.a - e.d : e.a); } });
    if (low) Object.assign(L, { same: null, mark: e => low(e, 'a', e.a - e.d), dn: e => { if (runed) ring(e); if (!e.n) low(e, 'a', e.a); } }); }
    for (const [name, id] of [['화염구', 'fireball'], ['얼음 구슬', 'iceball'], ['마력탄', 'manabolt']]) { const L = look[name], { warm } = L; L.warm = (...a) => { load(id); warm(...a); }; shot[name] = bullet(id, shot[name]); }   // 날아가는 모습은 이 자리에서 그리니 자료를 미리 받는다
  };
  return Object.defineProperty(made, 'wear', { value: wear, enumerable: false });
};
