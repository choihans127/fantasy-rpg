// 네 장면으로 받은 그림으로 만든 입체 그림(정령술사). 장면마다 선 것 b0~b3과 바닥 g0~g3을 tools/sprites/fromquad.py가 나눠 두고, 여기서는 그 사이를 잇는다
// 한 스킬은 show 한 줄: at 장면이 시작하는 때 넷, by 바뀌는 데 걸리는 시간, how 바뀌는 모양(mix 점점이, rise 밑에서부터, ring 가운데에서 번지며), end 사라지기 시작하는 때와 다 사라지는 때,
//   move 장면마다의 움직임(dx, dy, sx, sy, sway), shine 빛나는 색의 흐름, more 흩날리는 것. 바닥은 같은 때에 함께 바뀐다(g로 따로 적을 수 있다)
// 이름: 선 것은 스킬 이름, 바닥은 이름 + 'land'. 장면의 그림은 늘리지 않고 한 크기로 쓴다(fix). play(이름)이 스킬의 look에 펼쳐 넣을 것을 만든다
import { ART, load, drawing } from './artkit.js';
import { reel, warm, films } from './reel.js';
import * as COL from './quadcol.js';
import stonekit from './stonekit.js';

const NAMES = { '네 왕의 강림': 'crown', 운석: 'meteor', '뿌리 깊은 분노': 'roots', '숲의 눈': 'eye', '사슴왕의 숲': 'stag', '산거북의 걸음': 'tortoise' };
const RUNED = ['산거북의 걸음'];   // 각인석의 스킬

export default (B, K, P) => {
  const { solid, puff, shards, flash } = P, { sin, cos, abs, hypot, floor, round, min, max, TAU, rnd, ease, cl, seg } = K, { PI } = Math;
  const { hash, still, put, stand, flit, fan } = drawing(B, K), made = {}, stone = stonekit(B, K, P);
  const box = (e, [W, H, X, Y], c, draw, key = 'a') => solid(e, key, -X / 2, -Y / 2, (W - X) / 2, (H - Y) / 2, c, draw, 0);
  const BODY = [420, 300, 210, 196], LAND = [360, 190, 180, 96], FAR = 210;
  // 바뀌는 모양: 점마다 0~1. 이보다 k가 커지면 새 장면이 보인다
  const WAY = { mix: (X, Y) => hash(X >> 1, Y >> 1), rise: (X, Y) => cl((Y + 190) / 200) * -0.78 + 0.78 + hash(X >> 1, Y >> 1) * 0.2, ring: (X, Y, h) => hypot(X, (Y + h) * 1.15) / FAR * 0.86 + hash(X >> 2, Y >> 2) * 0.13, flat: (X, Y) => hypot(X, Y * 2.1) / FAR * 0.86 + hash(X >> 2, Y >> 2) * 0.13, fall: (X, Y) => cl((Y + 190) / 200) * 0.78 + hash(X >> 1, Y >> 1) * 0.2 };
  const show = (name, { art = name, extra = ['#3a3028', '#5e5042', '#8c7a62', '#bca88a'], at, by, how = ['mix', 'rise', 'ring', 'mix'], end, heart = 70, move = () => ({}), shine, more, turn, dive, land = {}, from = at[0], view = BODY, parts = {}, keep = 0, also }) => {
    const pal = COL[art.toUpperCase()], N = pal.length, C = [...pal, ...extra, '#ffffff'], W1 = C.length, E = (i) => N + 1 + i, last = end[1];
    const scene = (kind, { at: A, by: Q, how: M, move: mv, glow }) => (S, t, dim) => { const R = ART[art], hot = R.hot, off = seg(t, ...end);
      const under = kind === 'g' && keep, gate = (i, k) => k >= 1 ? null : k <= 0 ? 0 : (X, Y) => { const v = WAY[M[i]](X, Y, heart); return v > k ? 0 : v > k - 0.05 ? 2 : 1; };
      for (let i = 0; i < 4; i++) { const s = R[kind + i]; if (!s) continue; const a = seg(t, A[i], A[i] + Q[i]), j = [1, 2, 3].find(j => j > i && R[kind + j]), b = j ? seg(t, A[j], A[j] + Q[j]) : 0, on = gate(i, a), out = b > 0 ? gate(j, b) : 0; if (on === 0 || b >= 1 && !(under && j === under && t < A[3])) continue;
        const { dx = 0, dy = 0, sx = 1, sy = 1, sway } = mv(i, t, a) || {}, [W, H, PX, PY] = dim;
        stand(S, [W, H, PX + round(dx), PY + round(dy)], s, sx, sy, sway, i, (c, X, Y) => { let g = 1; if (on && !(g = on(X, Y))) return 0; if (out && out(X, Y)) return 0; if (off && WAY.fall(X, Y) < off * 1.02) return 0; if (g === 2) return (X + Y) & 1 ? W1 : hot; return c <= hot && glow ? max(1, min(hot, round(c + glow(X, Y, t, i)))) : c; }); } };
    const body = scene('b', { at, by, how, move, glow: shine }), G = { at, by, how: how.map(h => h === 'rise' || h === 'ring' ? 'flat' : h), move: () => null, glow: null, ...land }, ground = scene('g', G), T = { S: null, C, N, E, W1, hot: 0 };
    const draw = (e, t) => { if (!ART[art]) { load(art); return; } box(e, view, C, S => { body(S, t, view); more?.(S, t, { ...T, hot: ART[art].hot, box: view, s: e.s, A: ART[art] }); }); };
    const steady = (t) => t < end[0] && G.at.every((a, i) => t < a || t >= a + G.by[i]) ? G.at.filter(a => t >= a).length : 0;   // 바닥이 바뀌지 않는 동안은 한 장을 함께 쓴다
    const floorOf = (e, t) => { if (!ART[art]) { load(art); return; } const k = G.glow ? 0 : steady(t); if (k) put(e, still(name + k, f => box(f, LAND, C, S => ground(S, t, LAND))), C); else box({ x: e.x, y: e.y, m: e.m, tick: e.tick }, LAND, C, S => ground(S, t, LAND), 'low'); };
    const one = (d) => ({ c: C, turn, dive, from: () => from, to: () => last, draw: d });
    made[name] = { fix: 1, load: () => Promise.all([load(art), also && load(also)]), parts: { a: one(draw), ...Object.fromEntries(Object.entries(parts).map(([k, p]) => [k, { turn, ...p(C, { N, E, W1 }) }])) } }; made[name + 'land'] = { fix: 1, load: () => load(art), parts: { a: one(floorOf) } };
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

  // 스킬의 look에 입힌다. 준비 동작(ready)과 시간(cast)은 직업 파일의 것을 그대로 쓰고, 떨어지는 동안(mark)과 맞은 뒤의 바닥(dn), 선 것(mid)을 바꾼다. 각인석은 둘레의 꾸밈(rite)을 그대로 입는다
  const wear = (look) => { const roll = films('quads', B, made); for (const name in NAMES) { const id = NAMES[name], own = made[id].parts, L = look[name], all = reel('quads/' + id, B, own, 1), low = reel(`quads/${id}land`, B, made[id + 'land'].parts, 1), order = ['a', 'front'].reduce((l, k) => own[k] ? l.filter(o => o !== k).concat(k) : l, Object.keys(own)), runed = RUNED.includes(name), ring = L.dn;
    Object.assign(L, roll(id, id + 'land'), { d: own.a.to(), fall: own.a.from() < -0.05 && !own.a.dive ? 0.3 : 0, back: 0.6, same: null, hold: null, drop: null, up: runed ? L.up : null, mid: e => { if (!e.n) for (const k of order) all(e, k, e.drop ? e.a - e.d : e.a); }, mark: e => low(e, 'a', e.a - e.d), dn: e => { if (runed) ring(e); if (!e.n) low(e, 'a', e.a); } }); } };
  return Object.defineProperty(made, 'wear', { value: wear, enumerable: false });
};
