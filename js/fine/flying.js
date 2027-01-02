// 날아가는 짐승의 입체 그림: 화살처럼 날아가는 것(shot)과 적에서 적으로 건너뛰는 것(link)에 입힌다. 한 걸음(LOOP초)을 미리 그려 두고(reel.js) 되풀이해 옮긴다
// 그림은 늘 오른쪽을 보게 그리고 왼쪽으로 갈 때는 뒤집는다. 땅 밑이 잘리지 않게 UP만큼 띄워 그리고 그만큼 내려 찍는다. 뒤에 남는 자국(먹, 바람, 빛)은 점으로 그때그때 그린다
import bulk from './bulk.js';
import stonekit from './stonekit.js';
import dragon from './dragon.js';
import { reel, warm } from './reel.js';
const UP = 50, LOOP = 0.4;
const scenes = (B, K, P) => {
  const { beast, fowl, arrow, tongue } = P, { sin, cos, TAU } = K, { C, scene, hide, crane, bird, ROCK, STEEL, FIRE, GOLD, BLOOD, NIGHT, AQUA, BONE, DARK } = stonekit(B, K, P), made = {};
  const add = (name, draw) => { made[name] = { parts: { a: { c: C, turn: 1, from: () => 0, to: () => LOOP, draw: scene('a', (S, e, t) => draw(S, t, t / LOOP * TAU)) } } }; };
  const WOLF = hide(NIGHT, { belly: [NIGHT[3], NIGHT[5], BONE[5]] }), TAWNY = [FIRE[0], FIRE[1], FIRE[2], FIRE[3], FIRE[3], FIRE[4]];
  add('천랑 화살', (S, t, a) => { beast(S, 'wolf', { x: -26, y: 0, z: UP - 12, s: 0.72, wisp: 1, yaw: 0.2, jaw: 0.75 + 0.25 * sin(a), t: t * 1.5, look: WOLF }); arrow(S, 26, 8, UP, -1, 0, 30, 1.1, [STEEL[3], STEEL[5], ROCK[1], ROCK[3], NIGHT[3], NIGHT[5]]); });
  add('무리 사냥', (S, t, a) => beast(S, 'wolf', { z: UP, s: 0.55, yaw: 0.15, run: a, tilt: 0.12 * sin(a), jaw: 0.6, t: t * 2, look: WOLF }));
  add('범 그리기', (S, t, a) => beast(S, 'tiger', { x: -4, z: UP, s: 0.66, yaw: 0.2, run: a, tilt: 0.15 * sin(a), jaw: 0.8, t: t * 2, look: hide(BONE, { mark: DARK[1], eye: [GOLD[4], BLOOD[2]], nose: BLOOD[2] }) }));
  add('산군의 도약', (S, t, a) => { beast(S, 'tiger', { x: -6, z: UP, s: 0.84, yaw: 0.2, run: a, tilt: 0.15 * sin(a), jaw: 1, t: t * 2, look: hide(TAWNY, { mark: DARK[1], eye: [GOLD[5], BLOOD[2]], nose: BLOOD[2] }) }); for (let i = 0; i < 7; i++) tongue(S, -30 + i * 7, -4, UP + 2, 20 + 4 * sin(a + i * 2), 5, t, i, FIRE, -18, 0); });
  add('먹두루미', (S, t, a) => crane(S, -8, 0, UP, 0.95, 0.12, 0.2 + 0.8 * sin(a), 1)); add('학 날리기', (S, t, a) => crane(S, -8, 0, UP, 0.85, 0.12, 0.2 + 0.8 * sin(a), 1));
  add('번개매', (S, t, a) => bird(S, 0, 0, UP, 0.95, 1, 0.3 + 0.7 * sin(a), 0.1, [GOLD[1], GOLD[2], GOLD[3], GOLD[4], GOLD[5], BONE[5]], 'hawk', 0, { strike: 0.7 }));
  const MISTY = { skin: [NIGHT[1], NIGHT[2], NIGHT[3], NIGHT[4], AQUA[4], BONE[5]], belly: [STEEL[3], BONE[4], BONE[5]], fin: [NIGHT[4], STEEL[4], BONE[5]], horn: [GOLD[2], GOLD[3], GOLD[4]] }, wyrm = dragon(K, P);
  add('구름용', (S, t, a) => wyrm(S, { pts: Array.from({ length: 10 }, (_, i) => { const v = i / 9; return [-58 + 62 * v, 7 * cos(v * 6 - a), UP + 8 * sin(v * 6.5 - a) * (1 - v * 0.5)]; }), w: 4.6, s: 0.55, look: () => MISTY, t, jaw: 0.7, eye: [GOLD[5], BLOOD[2]], legs: [0.45, 0.78], red: [BLOOD[0], BLOOD[2], BLOOD[4]], n: 40 }));
  return made;
};
export default scenes;
export const flying = (B, K, all) => {
  const { al, dot, disc, sin, cos, abs, hypot, seg, ease, rnd, TAU } = K, made = scenes(B, K, bulk(B, K)), memo = {}, INK = ['#1c1a2c', '#3c3a54', '#8c94b0'], SKY = ['#3a62b8', '#88b0ff', '#e4f2ff'], SUN = ['#e8a430', '#ffcc50', '#fffdf0'], FOAM = ['#7a9cc8', '#c4dcf4', '#ffffff'];
  const put = (name, x, y, m, time) => { const e = memo[name] ||= { rx: 1, of: 1, m: {}, tick: 0 }; e.x = x; e.y = y + UP; e.s = m; const t = (time % LOOP + LOOP) % LOOP; e.tick = Math.floor(t * 30); (e.roll ||= reel(`flying/${name}`, B, made[name].parts))(e, 'a', t); };
  // 지나온 자리의 자국. L 길이, r 굵기, c 색 셋
  const wake = (x, y, a, time, c, L = 52, r = 4) => { const C = cos(a), S = sin(a); for (let i = 9; i > 0; i--) { const k = i / 9, w = sin(time * 18 - i * 0.9) * 3.5 * k; al(0.8 * (1 - k) + 0.1); disc(x - C * (16 + L * k) - S * w, y - S * (16 + L * k) + C * w, r * (1 - k * 0.8), c[i % 3]); } al(1); };
  const shot = (name, c, L, r) => { all.shot[name] = ({ x, y, a, time }) => { wake(x, y, a, time, c, L, r); put(name, x, y, cos(a) < 0 ? -1 : 1, time); }; };
  shot('천랑 화살', SKY); shot('범 그리기', INK); shot('산군의 도약', ['#f0640c', '#ffa020', '#ffdc60'], 64, 6); shot('먹두루미', INK, 44, 3); shot('학 날리기', SUN, 44, 3);
  // 건너뛰는 것: 다음 적에게 닿을 때까지만 보이고, 닿으면 그 자리의 그림(small-직업.js)이 잇는다
  const leap = (name, c, hop, n = 1) => { all.link[name] = ({ x, y, x2, y2, k, a, q }) => { const h = seg(k, 0, 0.5), m = x2 < x ? -1 : 1, at = (t) => [x + (x2 - x) * t, y + (y2 - y) * t - hop * sin(t * Math.PI)], o = 1 - seg(k, 0.45, 0.8); for (let i = 0; i < 14; i++) { const t = h * (i / 14), [X, Y] = at(t); al(o * (0.25 + 0.6 * i / 14)); disc(X, Y + 3 * sin(i * 2.1 + q), (1 + 3 * i / 14) * o, c[i % 3]); } al(1); if (h < 1) for (let i = n - 1; i >= 0; i--) { const [X, Y] = at(Math.max(0, h - i * 0.22)); put(name, X - m * i * 5, Y + (i % 2 ? 7 : 0), m, a * 1.6 + i * 0.13); } }; };
  leap('무리 사냥', SKY, 10); leap('번개매', SUN, 14); leap('구름용', FOAM, 8);
  for (const name in made) { const L = all.look[name], old = L.warm; L.warm = (...o) => { old?.(...o); warm(`flying/${name}`, 1, 1); }; }
};
