// 각인석의 효과(js/runes.js의 이름). 2차 갈래마다 나누면서 더한 것은 runes2.js에 있고, 여기서 함께 꾸민다. 부품은 kit.js. 돌마다 그 직업 계열의 재료를 쓴다
// 여러 번 쏟아지는 것(n이 있는 스킬)은 0.3초마다 겹치니 짧게 두고, 마법진은 첫 번째에만 그린다
import branches from './runes2.js';
import bulk from './bulk.js';
import { films } from './reel.js';
import stones from './stones.js';
import stones2 from './stones2.js';
import stones3 from './stones3.js';
import stones4 from './stones4.js';
import stones5 from './stones5.js';
export default (B, K) => {
  const { sin, cos, abs, sqrt, hypot, round, floor, min, max, TAU, INK, rnd, al, ease, dot, disc, hoop, line, star, seg, LAVA, VIOLET, HOLY, STONE, DIRT, INKS, STAR, MOON, LILAC, SOOT, INKPOOL, MOONS, FIST, STEEL, FROST, BOLTS, TOXIC, LIFE, SOUL, WATER, nz, field, bar, flare, scorch, rift, rise, rubble, sparks, dust, embers, blaze, glyph, circle, gather, ring, wave, pool, whirl, frost, flake, plus, beam, fire, fog, swing, stab, pow, air, grove, around, thunder, shield, petal, drift, drops, crown, aura, lifts, coil, moon, slash, staff, sound, enso, night, note } = K;
  const AMBERS = ['#4a2010', '#8a4414', '#c87a1c', '#f0a83a', '#ffd470', '#fff2c0', '#ffffff'], DAWN = ['#3a1424', '#7a2038', '#c83a50', '#ff6a78', '#ffb0a8', '#ffeae0', '#ffffff'], VOID = ['#0c0618', '#1e0f38', '#3a1c70', '#6436b8', '#9a68f0', '#d4b4ff', '#ffffff'], PAPER = ['#5a3a20', '#a87c48', '#d4b47c', '#ecd8a8', '#fbf0d0', '#ffffff'], SEAL = ['#4a0c10', '#8c1a1c', '#d03428', '#f4624a', '#ffa88c', '#fff0e4'], TEAL = ['#0c2c30', '#145458', '#22908a', '#4cd0bc', '#98f4dc', '#e8fff8', '#ffffff'], MIST = ['#1c3a20', '#2c5a28', '#437c30', '#629c3c', '#8abc50', '#b4d870'], BREEZE = ['#5a6070', '#8c98a8', '#bcc8d4', '#e4ecf2', '#ffffff'], PEARL = ['#3a4460', '#5a6888', '#8c98b4', '#bcc8dc', '#e4ecf6', '#ffffff'], TUNE = ['#1c2c6c', '#3454b0', '#5c88ec', '#94bcff', '#d0e4ff', '#ffffff'], GLASS = ['#5a1c50', '#a03c8c', '#e468c4', '#ffa4e4', '#ffd8f4', '#ffffff'];
  const PAINTS = ['#e0484a', '#f0b83a', '#4ac07a', '#4a9af0', '#b06ae0'].map(B.tone);
  const at = (e, i, n, m = 0.92) => { const a = i * 2.4 + e.q + e.n * 1.3, r = e.rx * sqrt((i + 0.5) / n) * m; return [e.x + cos(a) * r, e.y + sin(a) * r / 2]; };
  // 어둠 속의 두 눈. s 크기, o 뜬 정도
  const eyes = (x, y, s, o) => { if (o <= 0) return; for (const m of [-1, 1]) { disc(x + m * 4 * s, y, 2.7 * s, INK, 2.2 * s * o); disc(x + m * 4 * s, y, 2.2 * s, VOID[4], 1.8 * s * o); disc(x + m * 4 * s, y, 1.4 * s, VOID[5], 1.5 * s * o); disc(x + m * 4 * s, y, 0.5 * s, INK, 1.6 * s * o); } };
  const first = (draw) => (e) => { if (!e.n) draw(e); };
  // 거미줄. pull: 안으로 당겨진 정도
  const web = (e, R, c, o, pull) => { if (o <= 0) return; al(o); const n = 10, P = (i, r) => { const a = i / n * TAU + e.q; return [e.x + cos(a) * r, e.y + sin(a) * r / 2]; }; for (let i = 0; i < n; i++) line(...P(i, 0), ...P(i, R * 1.06), c[3], 1); for (const [k, m] of [0.22, 0.42, 0.62, 0.82, 1].entries()) for (let i = 0; i < n; i++) { const r = R * m, [x, y] = P(i, r), [X, Y] = P(i + 1, r), [mx, my] = P(i + 0.5, r * (0.86 - pull * 0.16)); line(x, y, mx, my, c[k % 2 ? 4 : 3], 0.5); line(mx, my, X, Y, c[4], 0.5); if ((i + k) % 3 === 0) dot(mx, my, '#fff', 2); } al(1); };
  // 솟은 산 하나(산 같은 몸). 뒤에 비친다
  const peak = (e, key, x, y, w, h, o) => { if (o <= 0) return; al(o); field(e, key, x, y, -w, -h, w, 2, STONE, (u, v) => { const t = -v / h, r = (1 - t) * w * (0.82 + nz(t * 60 + x, 9) * 0.3); if (abs(u) > r || t < 0) return 0; const n = nz(u * 5 + x, v * 5), m = u + (n - 0.5) * 9 * (1 - t); return t > 0.7 + (nz(u * 9, 3) - 0.5) * 0.25 ? (m < 0 ? 1 : 0.82) : m < 0 ? 0.62 + n * 0.16 : 0.26 + n * 0.16; }, 0.6); al(1); };
  const smear = (x, y, r, c, o, q) => { if (o <= 0) return; al(o); disc(x, y, r, c[1], r / 2); disc(x - r * 0.15, y - r * 0.1, r * 0.75, c[2], r * 0.36); for (let i = 0; i < 5; i++) { const a = i * 1.3 + q; disc(x + cos(a) * r * 1.25, y + sin(a) * r * 0.62, r * (0.12 + rnd(q + i) * 0.16), c[1], r * 0.1); } al(1); };
  const look = {
    // ── 전사 ──
    '산맥 가르기': { d: 1.5, cast: 0.3, ready: e => gather(e, AMBERS, 12, -20, 22),
      dn: e => { const t = e.a, gone = seg(t, 0.95, 1.5); scorch(e, 30, 0.55, SOOT, gone); flare(e, t / 0.24, AMBERS, 34); al(1 - gone); rift(e, 9, 36, seg(t, 0, 0.1), 1.25 - t / 1.1, AMBERS, 3.2); al(1); ring(e, 42, t / 0.3, AMBERS, 2.5); wave(e, 'w', 40, t / 0.5, DIRT, 0.4); } },
    '강철 회오리': { d: 0.6,
      dn: e => { const t = e.a; whirl(e, 'w', e.rx * 1.08, STEEL, 3, 2.6, 0.9 * (1 - seg(t, 0.25, 0.6))); ring(e, e.rx * 1.1, t / 0.32, STEEL, 1.5); } },
    '대지의 포효': { d: 1.5, cast: 0.3, ready: e => gather(e, AMBERS, 12, -13, 20),
      dn: e => { const t = e.a, gone = seg(t, 0.95, 1.5); scorch(e, e.rx * 0.8, 0.45, SOOT, gone); flare(e, t / 0.25, AMBERS); al(1 - gone); rift(e, 12, e.rx, seg(t, 0, 0.16), 1.15 - t, AMBERS, 2.8); al(1); for (const [i, d] of [0, 0.1, 0.2].entries()) ring(e, e.rx * 1.12, (t - d) / 0.36, i % 2 ? DIRT : AMBERS, 2); wave(e, 'w', e.rx * 1.1, t / 0.55, DIRT, 0.45); } },
    '돌 심장': { d: 1.4,
      dn: e => { const t = e.a, gone = seg(t, 0.9, 1.4); al(1 - gone); rift(e, 7, 22, seg(t, 0, 0.12), 1.1 - t, AMBERS, 2.2); al(1); circle(e, 24, AMBERS, seg(t, 0.05, 0.3), 6, 1, gone); ring(e, 30, t / 0.36, AMBERS, 2); },
      up: e => { const t = e.a, L = []; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2; L.push([e.x + cos(a) * 17, e.y + sin(a) * 8.5, 12 + rnd(e.q + i) * 7, 3.6, -cos(a) * 0.35, i * 0.012]); } rise(e, L, STONE, 0.3, 0.55, 0.5 - t); const k = ease(seg(t, 0.1, 0.24)), b = 1 + 0.12 * sin(t * 26), o = seg(t, 0.55, 0.85); if (k > 0) { shield(e, 'sh', e.x, e.y - 15, 13 * k * b, STONE, 1, o); al((1 - o) * k); star(e.x, e.y - 15, 7 * b, AMBERS[5]); al(1); } rubble(e, 9, STONE, 80, 90, t, 0.8, 1.5); embers(e, 12, AMBERS, 18, 36, t, 1.35); } },
    // ── 도적 ──
    '밤하늘 표창': { d: 0.7, fall: 0.3,
      mark: first(e => circle(e, e.rx, VOID, e.k * 1.4, 7, 1.6)),
      dn: e => { const t = e.a; if (!e.n) night(e, e.rx * ease(seg(t, 0, 0.14)), seg(t, 0.4, 0.7)); ring(e, e.rx * 1.08, t / 0.36, SOUL, 1.5); } },
    '심장 겨누기': { d: 1, cast: 0.34, ready: e => { const y = e.y - 12, r = 24 - 14 * ease(e.k); al(e.k); hoop(e.x, y, r, r, 0.5, DAWN[3], e.k * 4, e.k * 4 + 4.6, 5); al(1); gather(e, DAWN, 10, -12); },
      dn: e => { const t = e.a; pool(e, 'p', 17 * ease(seg(t, 0, 0.16)), DAWN, 0.75, seg(t, 0.55, 1)); ring(e, 26, t / 0.3, DAWN, 1.5); } },
    '거미줄 올가미': { d: 1.2, fall: 0.3,
      mark: e => web(e, e.rx * (1.5 - 0.5 * ease(e.k)), BREEZE, e.k * 0.7, 0),
      dn: e => { const t = e.a, k = ease(seg(t, 0, 0.3)); pool(e, 'p', e.rx * 0.8, VOID, 0.4, seg(t, 0.5, 1.1)); web(e, e.rx * (1.05 - 0.4 * k), BREEZE, 1 - seg(t, 0.7, 1.2), k); ring(e, e.rx * 1.3, 1 - t / 0.3, BREEZE, 1.5); } },
    '독안개 장막': { d: 1.7, fall: 0.3,
      mark: e => circle(e, e.rx, TOXIC, e.k * 1.4, 5, 1.2),
      dn: e => { const t = e.a; haze(e, 'low', e.x, e.y - 5, e.rx * 1.15, e.rx * 0.5, MIST, 0.62 * seg(t, 0, 0.12) * (1 - seg(t, 0.8, 1.6))); ring(e, e.rx * 1.12, t / 0.4, TOXIC, 2); } },
    // ── 마법사 ──
    '혜성 소나기': { d: 0.85, fall: 0.3,
      mark: first(e => circle(e, e.rx, LAVA, e.k * 1.4, 7, 1.3)),
      dn: e => { const t = e.a; if (e.n % 2 === 0) scorch(e, e.rx * 0.85, 0.42, SOOT, seg(t, 0.4, 0.85)); ring(e, e.rx * 1.1, (t - 0.08) / 0.34, LAVA, 2); } },
    '어둠의 정령': { d: 1.3, cast: 0.36, ready: e => { gather(e, VOID, 13, -18, 22); eyes(e.x, e.y - 40, 1.3, seg(e.k, 0.3, 0.6)); },   // 어둠 속에서 눈을 뜬 고양이가 세 번 할퀸다
      dn: e => { const t = e.a, gone = seg(t, 0.8, 1.3); pool(e, 'pool', 30 * (0.4 + 0.6 * seg(t, 0, 0.14)), VOID, 0.85, gone, 14); circle(e, 27, VOID, seg(t, 0, 0.16) * 1.4, 7, -2, gone); ring(e, 40, t / 0.32, VOID, 2.5); ring(e, 40, (t - 0.16) / 0.36, VOID, 1.5); } },
    '멈춘 시간': { d: 1.7, fall: 0.3,
      mark: e => circle(e, e.rx, FROST, e.k * 1.4, 12, 0.5),
      dn: e => { const t = e.a, gone = seg(t, 1.15, 1.7), R = e.rx; frost(e, 'ice', R, FROST, ease(seg(t, 0, 0.16)), gone); if (gone < 1) { al(1 - gone); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, m = i % 3 ? 0.9 : 0.82; line(e.x + cos(a) * R * m, e.y + sin(a) * R * m / 2, e.x + cos(a) * R, e.y + sin(a) * R / 2, FROST[6], i % 3 ? 1 : 2); } hoop(e.x, e.y, R, R / 2, 1.5, FROST[4]); hoop(e.x, e.y, R * 0.95, R * 0.475, 0.5, FROST[6]); const h = t < 0.2 ? t * 14 : 2.8; for (const [a, l, w] of [[h - 1.6, 0.72, 1.5], [h * 0.35 + 0.6, 0.48, 2.5]]) { line(e.x, e.y, e.x + cos(a) * R * l, e.y + sin(a) * R * l / 2, FROST[1], w + 1); line(e.x, e.y, e.x + cos(a) * R * l, e.y + sin(a) * R * l / 2, '#fff', w * 0.6); } disc(e.x, e.y, 2.5, FROST[5], 1.4); al(1); } ring(e, R * 1.15, t / 0.32, FROST, 2.5); } },
    '빛의 정령': { d: 1.7,   // 머리 위로 빛으로 된 사슴뿔이 자라고 둥근 해가 걸린다
      dn: e => { const t = e.a, gone = seg(t, 1.1, 1.7); circle(e, 29, HOLY, seg(t, 0, 0.18) * 1.3, 8, 1.6, gone); aura(e, 'a', 17, 50, HOLY, 0.9 * seg(t, 0, 0.1) * (1 - seg(t, 0.9, 1.6))); for (let i = 0; i < 3; i++) ring(e, 40, (t - i * 0.14) / 0.4, HOLY, 2 - i * 0.5); },
      up: e => { const t = e.a, o = 1 - seg(t, 0.36, 0.56), k = ease(seg(t, 0, 0.22)), y = e.y - 30; beam(e, 'beam', e.x, e.y, 13, 110, HOLY, seg(t, 0, 0.04) * (1 - seg(t, 0.12, 0.34)) * 0.9); if (o > 0) { al(o); hoop(e.x, y - 14, 15 * k, 15 * k, 1.5, HOLY[3]); hoop(e.x, y - 14, 15 * k, 15 * k, 0.5, '#fff'); for (const m of [-1, 1]) for (const [w, c] of [[3.6, HOLY[1]], [2.2, HOLY[3]], [0.9, '#fff']]) for (const [a, b, u, v, d] of [[3, 0, 9, -10, 0], [9, -10, 19, -15, 0.2], [19, -15, 21, -28, 0.45], [9, -10, 8, -24, 0.4], [19, -15, 30, -20, 0.55]]) { const q = seg(k, d, d + 0.45); if (q > 0) line(e.x + m * a, y + b, e.x + m * (a + (u - a) * q), y + b + (v - b) * q, c, w * (1 - d * 0.5)); } for (const m of [-1, 1]) for (const [u, v] of [[21, -28], [8, -24], [30, -20]]) if (k > 0.9) { star(e.x + m * u, y + v, 5, HOLY[4]); disc(e.x + m * u, y + v, 1.3, '#fff'); } al(1); } lifts(e, 14, 18, 54, t, 1.5, HOLY); embers(e, 16, HOLY, 20, 52, t, 1.6); } },
    // ── 성직자 ──
    '빛의 창비': { d: 0.75, fall: 0.3,
      mark: first(e => circle(e, e.rx, HOLY, e.k * 1.4, 8, 1.1)),
      dn: e => { const t = e.a; for (let i = 0; i < 7; i++) { const [x, y] = at(e, i, 7); ring({ ...e, x, y }, 12, (t - 0.12 - i * 0.02) / 0.32, HOLY, 1); } ring(e, e.rx * 1.08, t / 0.36, HOLY, 1.5); } },
    '단죄의 말뚝': { d: 1.4, cast: 0.34, ready: e => gather(e, HOLY, 12, -18, 20),
      dn: e => { const t = e.a, gone = seg(t, 0.9, 1.4); scorch(e, 26, 0.4, SOOT, gone); flare(e, t / 0.26, HOLY, 36); al(1 - gone); rift(e, 8, 32, seg(t, 0, 0.12), 1.2 - t, HOLY, 2.6); al(1); circle(e, 34, HOLY, seg(t, 0, 0.16) * 1.4, 4, 1, gone); ring(e, 44, t / 0.3, HOLY, 2.5); } },
    '맹세의 종': { d: 1.5, fall: 0.3,
      mark: e => circle(e, e.rx, HOLY, e.k * 1.4, 8, 0.8),
      dn: e => { const t = e.a; flare(e, t / 0.26, HOLY); circle(e, e.rx, HOLY, 1, 8, 0.8, seg(t, 0.9, 1.5)); for (const d of [0, 0.16, 0.32, 0.48]) sound(e, e.rx * 1.12, (t - d) / 0.5, AMBERS, 1.5, 16); } },
    '생명의 샘': { d: 1.7,
      dn: e => { const t = e.a, gone = seg(t, 1.1, 1.7); pool(e, 'p', 23 * ease(seg(t, 0, 0.2)), WATER, 0.7, gone, 20); circle(e, 27, LIFE, seg(t, 0, 0.25), 6, 1, gone); for (const d of [0, 0.22, 0.44]) ring(e, 32, (t - d) / 0.42, WATER, 1.5); },
      up: e => { const t = e.a; crown(e, 25, 13, 13, [WATER], t, 0.45); drops(e, 18, [WATER], 48, 120, t, 1, 1.4, 6); coil(e, 15, 38, 1.7, 2.6, LIFE, seg(t, 0.1, 0.5), seg(t, 0.4, 0.95), e.q); plus(e, 9, LIFE, 18, 34, t, 1.6); embers(e, 10, LIFE, 18, 36, t, 1.6); } },
    // ── 격투가 ──
    '천 겹 주먹': { d: 0.32 },
    '용틀임 차기': { d: 0.62,
      dn: e => { const t = e.a; whirl(e, 'w', e.rx, TEAL, 2, 2.2 * e.s, 0.95 * (1 - seg(t, 0.25, 0.6))); ring(e, e.rx * 1.12, t / 0.34, TEAL, 1.5); } },
    '기혈 폭발': { d: 1.4, fall: 0.3,
      mark: e => circle(e, e.rx, LAVA, e.k * 1.4, 5, 2),
      dn: e => { const t = e.a, gone = seg(t, 0.9, 1.4); scorch(e, e.rx * 0.95, 0.5, SOOT, gone); flare(e, t / 0.24, LAVA); al(1 - gone); rift(e, 10, e.rx, seg(t, 0, 0.13), 1.2 - t, LAVA, 2.8); al(1); ring(e, e.rx * 1.2, t / 0.3, LAVA, 3); ring(e, e.rx * 1.1, (t - 0.1) / 0.36, AMBERS, 1.5); wave(e, 'w', e.rx * 1.12, t / 0.46, LAVA, 0.4); } },
    '산 같은 몸': { d: 1.5,
      dn: e => { const t = e.a, o = seg(t, 0.02, 0.18), g = 1 - seg(t, 0.95, 1.45), u = ease(o); peak(e, 'l', e.x - 17, e.y + 1, 15, 34 * u, 0.85 * g); peak(e, 'r', e.x + 18, e.y + 1, 14, 29 * u, 0.85 * g); peak(e, 'c', e.x, e.y - 1, 20, 54 * u, 0.9 * g); ring(e, 34, t / 0.36, AMBERS, 2); wave(e, 'w', 34, t / 0.55, DIRT, 0.45); al(g); rift(e, 7, 25, seg(t, 0, 0.12), 1 - t, AMBERS, 2.2); al(1); },
      up: e => { const t = e.a; dust(e, 32, 9, t / 0.6, DIRT); rubble(e, 10, STONE, 90, 95, t, 0.85, 1.6); coil(e, 16, 32, 1.4, 2.6, AMBERS, seg(t, 0.12, 0.45), seg(t, 0.38, 0.85), e.q); embers(e, 14, AMBERS, 22, 42, t, 1.45); } },
    // ── 화공 ──
    먹비: { d: 0.9 , fall: 0.3,
      dn: e => { const t = e.a; for (let i = 0; i < 6; i++) { const [x, y] = at(e, i, 6), k = seg(t, 0.12 + i * 0.02, 0.24 + i * 0.02); if (k > 0) smear(x, y, (4 + rnd(e.q + i) * 4) * ease(k), i % 3 ? INKS : PAINTS[(i / 3 + e.n) % 5 | 0], 0.8 * (1 - seg(t, 0.5, 0.9)), e.q + i); } } },
    '혼을 담은 한 점': { d: 1.5, cast: 0.36, ready: e => gather(e, SEAL, 12, -18, 22),
      dn: e => { const t = e.a, gone = seg(t, 0.95, 1.5); enso(e, 34, ease(seg(t, 0.02, 0.24)), gone); pool(e, 'p', 24 * ease(seg(t, 0.02, 0.16)), SEAL, 0.8, gone, 8); ring(e, 44, (t - 0.03) / 0.3, SEAL, 2.5); } },
    '두루마리 감옥': { d: 1.4, fall: 0.3,
      mark: e => enso(e, e.rx * (1.45 - 0.4 * e.k), e.k * 1.1, 0),
      dn: e => { const t = e.a, gone = seg(t, 0.85, 1.4); circle(e, e.rx * 0.82, INKS.slice(0, 6), seg(t, 0, 0.18) * 1.3, 8, 1, gone); ring(e, e.rx * 1.3, 1 - t / 0.3, PAPER, 2); ring(e, e.rx, (t - 0.2) / 0.4, PAPER, 1.5); } },
    '열두 폭 병풍': { d: 1.5,
      dn: e => { const t = e.a, k = ease(seg(t, 0.02, 0.22)), o = 1 - seg(t, 1, 1.45); ring(e, 34, t / 0.36, PAPER, 2); circle(e, 28, HOLY, seg(t, 0, 0.25), 6, 1, seg(t, 0.9, 1.4)); if (o > 0) { al(o); for (let i = 0; i < 12; i++) { const u = i - 5.5, x = e.x + u * 6.2 * k, z = i % 2, y = e.y - 5 + z * 2 + abs(u) * 0.75, h = 37, W = 3.1; bar(x - W - 0.5, y - h - 0.5, W * 2 + 1, h + 1, INK); bar(x - W, y - h, W * 2, h, '#7a3a22'); bar(x - W + 0.5, y - h + 1.5, W * 2 - 1, h - 4, z ? PAPER[3] : PAPER[4]); bar(x - W, y - h, W * 2, 1, HOLY[3]); const m = i % 4, c = PAINTS[i % 5]; if (m === 0) { line(x + 1, y - 5, x - 1, y - 28, INKS[1], 0.8); for (let j = 0; j < 5; j++) disc(x + sin(j * 2.2) * 1.7, y - 11 - j * 4.4, 1.3, c[3]); } else if (m === 1) for (let j = 0; j < 4; j++) { const q = 6 + j * 5; line(x - 2, y - q, x, y - q - 5 - j, INKS[2 + j % 2], 1); line(x, y - q - 5 - j, x + 2, y - q, INKS[3 + j % 2], 1); } else if (m === 2) { disc(x + 0.5, y - 28, 1.7, '#e0584a'); for (let j = 0; j < 4; j++) line(x - 2, y - 7 - j * 3, x + 2, y - 7 - j * 3 - j % 2, TUNE[2], 0.5); } else { line(x - 0.5, y - 5, x + 0.5, y - 30, '#3a7a44', 1.2); for (let j = 0; j < 4; j++) line(x, y - 12 - j * 5, x + (j % 2 ? 2 : -2), y - 9 - j * 5, '#4c9a58', 0.8); } } al(1); } },
      up: e => { const t = e.a; drift(e, 14, 30, 42, t, 1.3, (x, y, a, i) => petal(x, y, a, PAINTS[i % 5])); embers(e, 12, HOLY, 24, 34, t, 1.4); } },
    // ── 음유시인 ──
    '폭풍 서곡': { d: 0.8, fall: 0.3,
      mark: first(e => circle(e, e.rx, TUNE, e.k * 1.4, 7, 1.6)),
      dn: e => { const t = e.a; if (!(e.n % 2)) whirl(e, 'w', e.rx, TUNE, 3, 1.4, 0.95 * (1 - seg(t, 0.4, 0.8))); sound(e, e.rx * 1.1, t / 0.44, TUNE, 2, 12); } },
    '유리를 깨는 고음': { d: 1.2, cast: 0.34, ready: e => { gather(e, GLASS, 12, -14, 20); },
      dn: e => { const t = e.a; for (const d of [0, 0.09, 0.18]) sound(e, 38, (t - d) / 0.42, GLASS, 2.5, 18); circle(e, 27, GLASS, seg(t, 0, 0.14) * 1.4, 8, 2, seg(t, 0.5, 1.1)); } },
    '깊은 밤의 자장가': { d: 1.9, fall: 0.3,
      mark: e => circle(e, e.rx, SOUL, e.k * 1.4, 6, 0.6),
      dn: e => { const t = e.a; night(e, e.rx * ease(seg(t, 0, 0.22)), seg(t, 1.2, 1.9)); for (const d of [0, 0.3, 0.6]) sound(e, e.rx * 1.05, (t - d) / 0.7, LILAC, 1.5, 8); } },
    앙코르: { d: 1.7,
      dn: e => { const t = e.a, gone = seg(t, 1.1, 1.65); flare(e, t / 0.28, HOLY, 28); circle(e, 28, HOLY, seg(t, 0, 0.2), 8, 1.3, gone); aura(e, 'a', 17, 40, HOLY, 0.7 * seg(t, 0, 0.1) * (1 - seg(t, 0.8, 1.5))); for (const d of [0, 0.18, 0.36]) sound(e, 34, (t - d) / 0.44, d ? LIFE : HOLY, 1.5, 12); },
      up: e => { const t = e.a, o = 1 - seg(t, 0.22, 0.5); if (o > 0) for (const [s, k] of [[-1, 'l'], [1, 'r']]) { const x = e.x + s * 26 * (1 - 0.35 * sin(t * 9)); al(0.6); field(e, k, x, e.y, -14, -110, 14, 5, HOLY, (u, v) => { const h = -v / 110, w = 3 + (1 - h) * 9, c = abs(u + s * h * 6) / w; return c > 1 ? 0 : (1 - c) * 0.9 + 0.1 - h * 0.35 - (1 - o) * 0.8; }); al(1); } drift(e, 26, 30, 58, t, 1.5, (x, y, a, i) => { const c = PAINTS[i % 5], w = abs(cos(a * 1.4)) * 1.6 + 0.4; bar(x - w - 0.4, y - 1.2, w * 2 + 0.8, 2.6, c[1]); bar(x - w, y - 0.8, w * 2, 1.8, cos(a * 1.4) > 0 ? c[4] : c[3]); }); for (let i = 0; i < 5; i++) { const k = seg(t, i * 0.07, 0.8 + i * 0.1); if (k <= 0 || k >= 1) continue; al(min(1, (1 - k) * 2)); note(e.x + (i - 2) * 9 + sin(t * 6 + i) * 2, e.y - 12 - 32 * ease(k), 1.8, i % 2 ? LIFE : HOLY, i % 2 === 0); } al(1); plus(e, 7, LIFE, 18, 32, t, 1.5); } },
    // ── 효과가 붙는 돌이 쓰는 것. 자주 나오니 가볍게 ──
    '연쇄 폭발': { d: 0.7, dn: e => { const t = e.a; scorch(e, e.rx * 0.8, 0.42, SOOT, seg(t, 0.35, 0.7)); ring(e, e.rx * 1.1, t / 0.28, LAVA, 2); }, up: e => { const t = e.a; fire(e, 'f', e.x, e.y - 2, e.rx * 0.55, t / 0.42); pow(e.x, e.y - 8, e.rx * 0.75, t / 0.2, LAVA, e.q, 11, 0.8); rubble(e, 6, STONE, 110, 80, t, 0.6, 1.3, LAVA); embers(e, 7, LAVA, e.rx * 0.6, 26, t, 0.66); } },
    '꺼지지 않는 불씨': { d: 1.9,
      dn: e => { const t = e.a, gone = seg(t, 1.25, 1.85); scorch(e, 30, 0.45, SOOT, gone); flare(e, t / 0.3, LAVA, 40); circle(e, e.rx, LAVA, seg(t, 0, 0.2), 8, 1.4, gone); aura(e, 'a', 18, 62, LAVA, 1 * seg(t, 0, 0.08) * (1 - seg(t, 1, 1.75))); for (const d of [0, 0.16, 0.32]) ring(e, 46, (t - d) / 0.4, LAVA, 2.5); },
      up: e => { const t = e.a, k = ease(seg(t, 0.02, 0.26)), o = 1 - seg(t, 0.4, 0.7), y = e.y - 20 - 8 * k; beam(e, 'b', e.x, e.y, 13, 150, LAVA, seg(t, 0, 0.05) * (1 - seg(t, 0.12, 0.42)), 0.7); if (o > 0) { al(o); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const q = i / 8, x = e.x + s * (3 + q * 27 * k), Y = y - sin(q * 2.2) * 15 * k + q * q * 5, l = (7 + 9 * sin(Math.PI * min(1, q + 0.15))) * k; for (let j = 0; j < 9; j++) { const m = j / 8, w = 2.6 * (1 - m) + 0.4; disc(x + s * m * l * 0.55, Y + m * l - sin(t * 18 + i + j * 0.5) * 0.8, w, LAVA[max(2, 7 - floor(m * 4 + q * 2))]); } } disc(e.x, y - 5, 3.4, LAVA[2]); disc(e.x, y - 5, 2.6, LAVA[6]); disc(e.x, y - 9, 2, LAVA[6]); al(1); } pow(e.x, e.y - 12, 36, t / 0.26, LAVA, e.q, 15); embers(e, 26, LAVA, 26, 62, t, 1.8); } },   // 불새의 날개
    메아리: { d: 0.8, dn: e => { const t = e.a; for (const d of [0, 0.12, 0.24]) ring(e, e.rx * 1.1, (t - d) / 0.4, FROST, 1.5); }, up: e => { const t = e.a; for (const [i, d] of [0, 0.1, 0.2].entries()) { const k = seg(t, d, d + 0.36); if (k > 0 && k < 1) { al((1 - k) * 0.9); hoop(e.x, e.y - 12, 9 + k * 15, 13 + k * 13, 1, FROST[5 - i], 0, TAU, 6 + i); } } al(1); } },
  };
  // 결이 큰 독안개. 덩어리가 천천히 흐르고 가장자리가 옅게 풀린다
  const haze = (e, key, x, y, w, h, c, o) => { if (o > 0) field(e, key, x, y, -w, -h, w, h, c, (u, v) => { const p = (u / w) ** 2 + (v / h) ** 2; if (p > 1) return 0; const n = nz(u * 0.8 + e.a * 9 + e.q * 7, v * 1.6 + e.a * 5), m = nz(u * 1.9 - e.a * 13 + 40, v * 3.4 + 20); return (1 - p) * 0.6 + n * 0.75 + (m - 0.5) * 0.35 - 0.22 - (1 - o) * 1.1; }, 1.5); };

  // ── 각인의 꾸밈: 모든 각인 스킬이 함께 입어 일반 스킬보다 화려하다 ──
  // 둘레에 글자가 빛나는 각인석이 솟고, 금빛 겹마법진이 깔리고, 첫 순간 하늘에 그 돌만의 문양이 뜬다. 가운데는 비워 몬스터를 가리지 않는다
  const TINT = { '산맥 가르기': AMBERS, '강철 회오리': STEEL, '대지의 포효': AMBERS, '돌 심장': AMBERS, '밤하늘 표창': SOUL, '심장 겨누기': DAWN, '거미줄 올가미': VIOLET, '독안개 장막': TOXIC, '혜성 소나기': LAVA, '어둠의 정령': VOID, '멈춘 시간': FROST, '빛의 정령': HOLY, '빛의 창비': HOLY, '단죄의 말뚝': HOLY, '맹세의 종': AMBERS, '생명의 샘': LIFE,
    '천 겹 주먹': LAVA, '용틀임 차기': TEAL, '기혈 폭발': LAVA, '산 같은 몸': AMBERS, '먹비': VIOLET, '혼을 담은 한 점': SEAL, '두루마리 감옥': SEAL, '열두 폭 병풍': HOLY, '폭풍 서곡': TUNE, '유리를 깨는 고음': GLASS, '깊은 밤의 자장가': SOUL, '앙코르': HOLY };
  const more = branches(B, K); Object.assign(look, more.look); Object.assign(TINT, more.tint);
  // 돌의 문양. 이름에서 정해지는 좌우대칭 무늬라 돌마다 다르다
  const ABOVE = ['맹세의 종', '단죄의 말뚝', '깊은 밤의 자장가', '혼을 담은 한 점', ...more.above];   // 머리 위에 큰 것이 뜨는 스킬은 문양을 그 뒤에 크게 비춘다
  const markOf = (q) => { const P = []; for (let y = 0; y < 9; y++) for (let x = 0; x < 5; x++) if (abs(y - 4) + x < 6 && (!x && y % 2 === 0 || rnd(q * 3.7 + y * 5 + x) < 0.46)) for (const s of x ? [-1, 1] : [1]) P.push([s * x, y - 4]); return P; };
  const emblem = (x, y, r, a, c, M, o) => { if (o <= 0 || r < 2) return; const N = c.length, k = r / 15; al(o); hoop(x, y, r, r, 2.2, INK); hoop(x, y, r, r, 1.2, HOLY[4]); hoop(x, y, r * 0.8, r * 0.8, 0.5, c[N - 2], a, a + 5.2, 4);
    for (const d of [0, TAU / 8]) for (let i = 0; i < 4; i++) { const b = a + d + i * TAU / 4, g = b + TAU / 4; line(x + cos(b) * r, y + sin(b) * r, x + cos(g) * r, y + sin(g) * r, c[N - 3], 0.5); disc(x + cos(b) * r, y + sin(b) * r, 1.3, c[N - 2]); }
    for (const [u, v] of M) bar(x + u * 2 * k - k - 0.5, y + v * 2 * k - k - 0.5, 2 * k + 1, 2 * k + 1, INK); for (const [u, v] of M) bar(x + u * 2 * k - k, y + v * 2 * k - k, 2 * k, 2 * k, v < 0 ? c[N - 1] : c[N - 2]); al(1); };
  const pillar = (x, y, h, k, c, q, lit) => { const n = round(h * k * 2), N = c.length; if (n < 2) return; disc(x, y, 4.4, INK, 1.8); for (let j = 0; j <= n; j++) { const t = j / (h * 2), w = t > 0.84 ? 2.9 * (1 - t) / 0.16 : 2.9 - t * 0.5, Y = y - j / 2; bar(x - w - 0.5, Y, w * 2 + 1, 0.5, INK); if (w > 0.4) { bar(x - w, Y, w * 2, 0.5, STONE[2]); bar(x - w, Y, w * 0.7, 0.5, STONE[4]); bar(x + w - 0.5, Y, 0.5, 0.5, c[N - 3]); } }
    if (k > 0.8) for (let i = 0; i < 3; i++) glyph(x + 0.3, y - 4 - i * 3.6, q + i * 7, lit > 0.5 ? '#ffffff' : c[N - 2]); al(0.75 * lit); line(x, y - h * k, x, y - h * k - 22 * lit, c[N - 2], 1); al(1); star(x, y - h * k - 1, 2 + 3 * lit, c[N - 2]); };
  // 입체로 그리는 돌(stones.js): [장면, 마지막으로 맞은 뒤 이어지는 시간, 가장 많이 맞는 횟수, 맞는 간격]. 둘레의 수정과 하늘의 문양도 장면에 들어 있다
  const SOLID = { '무너지지 않는 방패': ['bastion', 1.4], '창의 숲': ['spearwood', 0.66, 7, 0.3], '대지의 포효': ['roar', 1.44], '산맥 가르기': ['ridge', 1.42], '강철 회오리': ['bladestorm', 0.6, 7, 0.3], '핏빛 울부짖음': ['howl', 1.4],
    '밤하늘 표창': ['starblade', 0.82, 7, 0.3], '심장 겨누기': ['heartshot', 1.17], '그림자 손아귀': ['clutch', 1.2], '독안개 장막': ['miasma', 1.57], '까마귀 떼': ['ravens', 0.74, 7, 0.3], '용 잡는 쇠뇌': ['dragonbolt', 1.16], '거미줄 올가미': ['spider', 1.26], '가시덤불 밭': ['briar', 1.52],
    '혜성 소나기': ['comets', 0.82, 7, 0.3], '뇌신의 창': ['godspear', 1.08], '멈춘 시간': ['icetime', 1.44], '씨앗 소나기': ['seeds', 1.12, 7, 0.3], '어둠의 정령': ['shadecat', 1.18], '산거북의 걸음': ['tortoise', 1.52],
    '빛의 창비': ['lightrain', 0.94, 7, 0.3], '천사의 눈물': ['tear', 1.32], '감싸는 날개': ['embrace', 1.4], '빛의 망치질': ['forge', 0.66, 7, 0.3], '단죄의 말뚝': ['stake', 1.34], '맹세의 종': ['oathbell', 1.5],
    '천 겹 주먹': ['fists', 0.62, 14, 0.09], '용틀임 차기': ['dragonkick', 0.66, 7, 0.25], '기혈 폭발': ['chiburst', 1.36], '하늘을 덮는 손바닥': ['skypalm', 1.16], '학의 춤': ['cranes', 0.66, 7, 0.3], '단전 열기': ['dantian', 1.32],
    '물감 폭죽': ['paintworks', 1.02, 7, 0.3], '쏟아진 팔레트': ['palette', 1.32], '액자 속 세상': ['painting', 1.36], '먹비': ['inkrain', 0.98, 7, 0.3], '혼을 담은 한 점': ['onedot', 1.32], '두루마리 감옥': ['scrolljail', 1.36],
    '폭풍 서곡': ['overture', 0.76, 7, 0.3], '유리를 깨는 고음': ['goblet', 1.12], '하늘을 울리는 징': ['gong', 1.46], '달맞이꽃 노래': ['primrose', 1.12, 7, 0.3], '은빛 소리굽쇠': ['fork', 1.36], '깊은 밤의 자장가': ['lullaby', 1.76],
    '돌 심장': ['stoneheart', 1.42], '들끓는 심장': ['boilheart', 1.42], '세 원소의 고리': ['trinity', 1.42], '빛의 정령': ['stag', 1.44], '생명의 샘': ['fountain', 1.42], '빛의 성채': ['citadel', 1.46], '산 같은 몸': ['mountain', 1.46], '고요한 물거울': ['mirror', 1.42], '열두 폭 병풍': ['folding', 1.46], '먹구름 도포': ['cloudrobe', 1.42], '횃불 행진': ['torches', 1.42], '앙코르': ['encore', 1.44] };
  const CALM = ['stoneheart', 'boilheart', 'trinity', 'stag', 'fountain', 'citadel', 'mountain', 'mirror', 'folding', 'cloudrobe', 'torches', 'encore'];   // 버프, 회복, 보호막(stones4.js): 원래 평면 그림에 서 있던 것을 빼고 공용 마법진만 깐다
  const big = bulk(B, K), SETS = Object.entries({ stones, stones2, stones3, stones4 }).flatMap(([file, make]) => { const made = make(B, K, big), roll = films(file, B, made); return Object.keys(made).map(id => [id, roll]); }), FILM = Object.fromEntries(SETS);
  for (const name in TINT) { const L = look[name], c = TINT[name], q = [...name].reduce((s, ch) => (s * 31 + ch.charCodeAt(0)) % 997, 7), M = markOf(q), { ready, dn, up } = L, [film, tail, most = 1, gap = 0] = SOLID[name] || [], short = L.d < 1, back = ABOVE.includes(name);
    const size = (e) => max(34, e.rx * 1.1), n = (R) => R > 45 ? 8 : 6, hold = short ? 0.3 : 0.62, T = (e) => e.a + e.n * (name === '천 겹 주먹' || name === '하늘을 덮는 손바닥' ? 0.1 : 0.3);   // 여러 번 때리는 것은 때릴 때마다 이어져 보인다
    L.cast ||= 0.3; L.ready = (e) => { ready ? ready(e) : gather(e, c, 13, -13, 21); emblem(e.x, e.y - 46, 11 * ease(seg(e.k, 0, 0.6)), e.a * 5, c, M, 1 - seg(e.k, 0.85, 1)); };
    if (film) Object.assign(L, FILM[film](film), { d: tail + gap * (most - 1), back: 0.6, calm: CALM.includes(film), drop: null });
    L.dn = (e) => { const t = e.a, R = size(e), end = film && !e.n ? tail - 0.3 + gap * ((e.of || 1) - 1) : hold, w = 1 - seg(t, end, end + 0.28); if (film && e.n && t > 0.8) return; const o = w * (e.n ? 1 : seg(t, 0, 0.1)), m = n(R), a = T(e) * 0.9;
      if (o > 0) { const N = c.length, P = (i, r) => [e.x + cos(i / m * TAU + 0.35) * r, e.y + sin(i / m * TAU + 0.35) * r / 2]; al(o * 0.9); hoop(e.x, e.y, R * 1.06, R * 0.53, 1.5, HOLY[3]); hoop(e.x, e.y, R * 1.06, R * 0.53 - 0.5, 0.5, HOLY[5]); hoop(e.x, e.y, R * 0.93, R * 0.465, 0.5, c[N - 3], a, a + 5.6, 4); for (let i = 0; i < m; i++) { line(...P(i, R), ...P(i + 2, R), c[N - 3], 1); line(...P(i, R), ...P(i + 2, R), c[N - 2], 0.5); } const g = round(R / 3); for (let i = 0; i < g; i++) { const b = i / g * TAU + a; glyph(e.x + cos(b) * R, e.y + sin(b) * R / 2, i + q, i % 2 ? HOLY[5] : c[N - 1]); } al(1); }
      if (!CALM.includes(film)) dn?.(e); if (!e.n) { ring(e, R * 1.25, t / 0.36, HOLY, 2.5); ring(e, R * 1.25, (t - 0.1) / 0.36, c, 1.5); } };
    L.up = film ? (e) => { const t = e.a; if (!e.n) { sparks(e, 16, HOLY, size(e) * 4.6, t, 0.42, { up: 50 }); embers(e, 12, c, size(e), 44, t - 0.05, 1); } } : (e) => { const t = e.a, R = size(e), m = n(R), k = (e.n ? 1 : ease(seg(t, 0, 0.1))) * (1 - seg(t, hold, hold + 0.2) ** 2), lit = max(0, 1 - t / 0.34), S = (front) => { if (k > 0) for (let i = 0; i < m; i++) { const b = i / m * TAU + 0.35; if (sin(b) > 0 === front) pillar(e.x + cos(b) * R, e.y + sin(b) * R / 2, 15, k, c, q + i, lit); } };
      const sign = () => { const o = 1 - seg(t, 0.3, 0.52), y = e.y - 64, z = back ? 1.6 : 1; if (e.n || o <= 0) return; al(o * 0.8); for (let i = 0; i < 12; i++) { const b = i / 12 * TAU + t * 1.5, r = 20 * z + (i % 2 ? 12 : 5) * ease(seg(t, 0, 0.2)); line(e.x + cos(b) * 18 * z, y + sin(b) * 18 * z, e.x + cos(b) * r, y + sin(b) * r, i % 2 ? HOLY[5] : c[c.length - 2], i % 2 ? 1 : 0.5); } emblem(e.x, y, 15 * z * (1.35 - 0.35 * ease(seg(t, 0, 0.1))), t * 3, c, M, o); };
      S(false); if (back) sign(); up(e); S(true); if (!back) sign(); if (e.n) return;
      sparks(e, 16, HOLY, R * 4.6, t, 0.42, { up: 50 }); embers(e, 16, c, R, 44, t - 0.05, L.d * 0.9); };
  }
  // 특성과 맞물리는 순간(stones5.js). 이름은 game.js의 bondLook. 앞에 튀는 불똥만 평면으로 얹는다
  const bonds = stones5(B, K, big), roll5 = films('stones5', B, bonds), BOND = { 'warrior:0': ['knight', '#ffd27a'], 'warrior:1': ['berserk', '#ff4a3a'], 'thief:0': ['assassin', '#a07aff'], 'thief:1': ['ranger', '#d6f08a'], 'mage:0': ['element', '#e8a0ff'], 'mage:1': ['spirit', '#8affd8'], 'cleric:0': ['priest', '#e4ecff'], 'cleric:1': ['paladin', '#fff2a8'], 'fighter:0': ['fist', '#ffb060'], 'fighter:1': ['chi', '#8ad4ff'], 'painter:0': ['paint', '#ff8ac0'], 'painter:1': ['ink', '#8a84b8'], 'bard:0': ['march', '#ffc05a'], 'bard:1': ['moon', '#fff0a8'] };
  for (const k in BOND) { const [id, c] = BOND[k], C = B.tone(c); look[`호응 ${k}`] = { ...roll5(id), d: 0.8, back: 0.6, up: (e) => embers(e, 8, C, e.rx * 0.8, 40, e.a - 0.2, 0.55) }; }
  return { look };
};
