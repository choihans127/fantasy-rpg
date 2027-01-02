// 등에 다는 날개: wing-모양-단계(0~4). 몸 그림과 따로 만들어 게임이 겹쳐 그린다(js/wingart.js). 줄은 앞모습과 뒷모습, 한 줄이 날갯짓 한 번(8장)이다.
// 만들기: node tools/sprites/make.mjs $(node -p "['night','dawn','gold','flame','twin','light'].flatMap(w => [0,1,2,3,4].map(g => `wing-${w}-${g}`)).join(' ')")
import { steps } from '../../js/ramp.js';
import { R, add, sub, mul, mix, norm, cross, dot, ap, ry, cone, ell, last } from './engine.mjs';
const PI = Math.PI, N = 8, SIZE = [32, 35, 38, 42, 45], cl = v => Math.max(0, Math.min(1, v)), H6 = a => a.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
// 끝이 뾰족하고 살짝 휘는 깃 하나. 날개의 면(u 바깥, v 위, z 앞) 위에서 그린다. dec(t 뿌리0~끝1, x -1~1)
const quill = (F, u, v, a, l, w, z, { bend = 0, jag = 0, th = .55, dec, mat = 'a', fat = .3 }) => {
  const A = F.P(u, v, z), B = F.P(u + Math.cos(a) * l, v + Math.sin(a) * l, z), Y = norm(sub(B, A)), Z = F.Z, X = norm(cross(Y, Z));
  const W = t => t < 0 || t > 1 ? 0 : w * (t < fat ? .4 + .6 * (t / fat) ** .7 : (1 - ((t - fat) / (1 - fat)) ** 1.7)) * (jag ? 1 - jag * ((t * 6.5) % 1) : 1);
  const loc = p => { const q = sub(p, A), y = dot(q, Y), t = y / l; return [dot(q, X) - bend * l * t * t * 1, y, dot(q, Z), t]; };
  cone(A, B, w + Math.abs(bend) * l, w + Math.abs(bend) * l, mat); const P = last();
  P.f = p => { const q = loc(p), t = q[3]; return Math.max(Math.abs(q[0]) - W(cl(t)), -q[1], q[1] - l, Math.abs(q[2]) - th) * .75; };
  P.loc = loc; P.kind = 'quill';   // 깃대의 밝은 줄과 비스듬히 갈라진 깃가지
  P.dec = q => { const t = cl(q[3]), x = q[0] / (W(t) || 1), d = dec(t, x), y = t * l, r = Math.abs(x); if (fat > .4 || d?.mat === 'glow') return d; const b = (y - Math.abs(q[0]) * 1.1) / 1.5, k = b - Math.floor(b), cut = (Math.sin(Math.floor(b) * 7.3 + l) > .55);
    return { ...d, s: (d?.s || 0) + (r < .1 && t < .88 ? .24 : r < .24 && x > 0 && t < .8 ? -.14 : 0) + (r > .16 && k < .26 ? cut ? -.24 : -.12 : r > .2 && k > .7 ? .07 : 0) }; };
};
const orb = q => ({ s: Math.max(-.5, Math.min(.2, (q[1] - q[0]) * .14 - .2)) });   // 뼈대에 박힌 보석의 둥근 빛
const LOOKS = {
  night: { top: 1.08, low: -.75, n: 9, len: 1, jag: .3, bend: -.05, w: 3.3, tail: 4, crest: 0,
    ramp: { a: H6(['#0c0d18', '#141626', '#1e2236', '#2c324e', '#40486c', '#5c6892']), b: H6(['#0c0d18', '#14182e', '#1c2444', '#2a3a66', '#3c5690', '#5a80c0']), c: H6(['#1a1030', '#2a1a4a', '#3c2668', '#54388c', '#7450b4', '#9a78d8']), glow: H6(['#1480d8', '#20a0f0', '#3cc4ff', '#70e0ff', '#a8f2ff', '#e8ffff']), horn: R('#3a4058') },
    dec: (i, k) => (t, x) => k === 0 && i % 2 === 0 && Math.abs(x + .1) < .42 && t > .3 && t < .78 ? { mat: 'glow', s: Math.abs(x + .1) < .16 ? .12 : -.18 } : k === 1 && i % 2 && Math.abs(x) < .4 && t > .35 && t < .75 ? { mat: 'glow', s: -.1 } : { mat: k === 3 ? 'c' : t > .6 ? 'b' : 'a', s: (x > .35 ? -.2 : x < -.5 ? .3 : .06) + t * .12 } },
  dawn: { top: 1.12, low: -.7, n: 9, len: 1.05, jag: 0, bend: -.07, w: 3.5, tail: 4, crest: 3, horn: 'scroll',
    ramp: { a: H6(['#8a86b8', '#b0aed6', '#d2d2ee', '#eaeafa', '#f8f8ff', '#ffffff']), b: H6(['#7468b8', '#9488d8', '#b4a8f0', '#d0c8fc', '#e6e0ff', '#f8f4ff']), c: H6(['#5a48b0', '#7460d0', '#9480ec', '#b4a4fa', '#d0c6ff', '#ece8ff']), glow: H6(['#8ab0ff', '#a8c8ff', '#c4dcff', '#dceaff', '#f0f8ff', '#ffffff']), horn: R('#c89a8a') },
    dec: (i, k) => (t, x) => ({ mat: k === 2 ? (t > .5 ? 'b' : 'a') : t > .8 ? 'c' : t > .6 ? 'b' : 'a', s: (x > .4 ? -.14 : Math.abs(x) < .13 ? -.06 : .22) + (i % 2 ? -.04 : .06) }) },
  gold: { top: .8, low: -.95, n: 10, len: 1.12, jag: .16, bend: .07, w: 3.1, tail: 3, crest: 5, horn: 'crown',
    ramp: { a: H6(['#8a4a12', '#b8701a', '#e09a28', '#f6c244', '#ffe07a', '#fff6c8']), b: H6(['#a86018', '#d08c24', '#f0b83c', '#ffdc70', '#fff0a8', '#fffce8']), c: H6(['#6a3410', '#964f14', '#c07a1e', '#e0a030', '#f8c850', '#ffe890']), glow: H6(['#ffd868', '#ffe890', '#fff4b8', '#fffbdc', '#ffffff', '#ffffff']), horn: H6(['#7a4410', '#a86a18', '#d89a2c', '#f8cc58', '#ffec9c', '#fffbe0']) },
    dec: (i, k) => (t, x) => Math.abs(x) < .16 && t < .8 ? { mat: 'glow', s: .1 } : { mat: k === 2 ? 'c' : t > .6 ? 'b' : 'a', s: (x > .45 ? -.3 : x < -.5 ? .2 : .02) + (i % 2 ? -.05 : .07) } },
  flame: { top: .92, low: -.9, n: 8, len: 1.05, jag: .22, bend: .2, w: 3.9, tail: 3, tl: 1.25, crest: 0, horn: 'antler',
    ramp: { a: H6(['#4a0e14', '#7a1618', '#b0281a', '#d8401c', '#f05c24', '#ff8038']), b: H6(['#9a2a10', '#c84a14', '#ee701a', '#ff9428', '#ffb840', '#ffd868']), c: H6(['#d86810', '#f49018', '#ffb82c', '#ffd850', '#ffee88', '#fffbd0']), glow: H6(['#ffb030', '#ffcc48', '#ffe470', '#fff4a8', '#fffcd8', '#ffffff']), horn: R('#5a2c24') },
    dec: (i, k) => (t, x) => { const q = t + Math.abs(x) * .16 + (i % 3) * .04; return { mat: q > .84 ? 'c' : q > .52 ? 'b' : 'a', s: (x > .4 ? -.2 : Math.abs(x) < .18 ? .22 : .02) + (i % 2 ? -.05 : .05) }; } },
  twin: { top: 1.02, low: -.7, n: 8, len: 1.08, jag: 0, bend: -.03, w: 3.7, tail: 4, crest: 0, horn: 'claw',
    ramp: { a: H6(['#14080e', '#260c16', '#421020', '#641628', '#8a2034', '#b43444']), b: H6(['#4a0a18', '#7a1022', '#aa182c', '#d42c3a', '#ee5050', '#ff8878']), c: H6(['#a4c0c8', '#c0d8dc', '#dcecec', '#eef8f6', '#fafffe', '#ffffff']), d: H6(['#0c4a5a', '#126a7a', '#1e8e9c', '#36b4bc', '#64d6d4', '#a4f0e8']), glow: R('#ffffff'), horn: H6(['#4a4850', '#74727c', '#a09ea6', '#c8c6ca', '#e6e4e4', '#ffffff']) },
    dec: (i, k, s) => (t, x) => { const e = (x > .4 ? -.26 : Math.abs(x) < .14 ? -.14 : .08) + (i % 2 ? -.05 : .06); return s < 0 ? { mat: t > (k ? .55 : .34) ? 'b' : 'a', s: e } : { mat: t > (k ? .6 : .36) ? 'd' : 'c', s: e }; } },
  light: { top: .86, low: -.85, n: 4, len: 1, jag: 0, bend: .05, w: 9, tail: 2, crest: 2, horn: 'none', pane: 1,
    ramp: { a: H6(['#a87820', '#cc9830', '#e8b848', '#f8d468', '#ffe890', '#fff4c0']), b: H6(['#2088a0', '#30a8bc', '#48c8d0', '#70e0dc', '#a0f0e8', '#d0fcf4']), c: H6(['#5a4a9a', '#7864b8', '#9a84d4', '#b8a4ea', '#d4c4f8', '#ecE4ff']), glow: H6(['#ffe890', '#fff0b0', '#fff8d0', '#fffde8', '#ffffff', '#ffffff']), horn: R('#ffffff') },
    dec: (i, k) => (t, x) => { const r = Math.abs(x), g = { mat: 'glow', s: .3 }; if (r > .8 || t > .95) return g; if (r < .07 && t < .9) return g; const q = Math.hypot((t - .6) * 2.6, (r - .42) * .9), a = Math.atan2(r - .42, (t - .6) * 2.9); if (t > .36 && t < .84 && Math.abs(((q * 7 - a / PI / 2) % 1 + 1) % 1 - .5) < .17 && q < .42) return g; if (t < .34 && Math.abs(Math.sin(t * 46)) < .32) return g; if (t > .84 && Math.abs(Math.sin(r * 9)) < .25) return g; return { mat: k === 3 ? 'b' : (i + (t > .55)) % 2 ? 'b' : 'a', s: .1 + t * .2 }; } },
};
const model = (id, g) => o => { const S = LOOKS[id], L = SIZE[g], n = Math.round(S.n * [.67, .75, .82, .9, 1][g]), ww = .5 + L / 88;
  const Y = ry(o.back ? PI - .24 : .24), at = v => ap(Y, add([0, 13, 0], v)), big = Math.sin(o.ph), lag = Math.sin(o.ph - .9), lag2 = Math.sin(o.ph - 1.6);
  for (const s of [-1, 1]) {
    const fr = (e, fold, z0, y0 = 7.5) => { const U = [s * Math.cos(fold), 0, -Math.sin(fold)], n0 = [s * Math.sin(fold), 0, Math.cos(fold)]; return { e, Z: ap(Y, n0), P: (u, v, z = 0) => at(add(add([s * 2, y0, z0], mul(U, u * Math.cos(e) - v * Math.sin(e))), add([0, u * Math.sin(e) + v * Math.cos(e), 0], mul(n0, z)))) }; };
    const F = fr(big * .16, .3 - big * .24, -4.5), q = (F, u, v, a, l, w, z, i, k, o2 = {}) => { const h = F.P(u, v, 0)[1] - 6 - (i % 3) * 1.1, d = F.e; if (-Math.sin(a + d) * l > h) { const m = Math.max(0, h); l = Math.max(l * .62, Math.min(l, m / Math.max(.05, -Math.sin(a + d)))); a = -Math.asin(Math.min(1, m / l)) - d; } quill(F, u, v, a, l, w * ww, z, { bend: S.bend, jag: S.jag, fat: S.pane ? .5 : .3, dec: S.dec(i, k, s), ...o2 }); };
    const E = [L * .16, L * .3], W = [L * .48, L * .47], dr = -lag * .1, on = t => t < .45 ? mix([...W, 0], [...E, 0], t / .45) : mix([...E, 0], [L * .04, L * .02, 0], (t - .45) / .55);
    if (g > 1 && S.tail) { const T = fr(-big * .05, .2 - lag2 * .12, -5.4, 4); for (let i = S.tail - 1; i >= 0; i--) { const t = i / (S.tail - 1 || 1); q(T, L * .03, -i * .5, -.3 - t * .62 + lag2 * .05, L * (.56 - t * .2) * (S.tl || 1), S.w * .95, -i * .3, i, 3); } }
    for (let i = n - 1; i >= 0; i--) { const t = i / (n - 1), p = on(t * .92), a = S.top - (S.top - S.low) * t ** .86 + dr * (1 - t * .6), l = L * S.len * (i ? .98 - t ** .9 * .5 : S.pane ? 1 : .92); q(F, p[0], p[1], a, l, (S.pane ? S.w * (1 - t * .25) : S.w) * (i % 2 ? .94 : 1.04), -i * .3, i, 0); }
    if (!S.pane) { const m = Math.max(3, n - 1); for (let i = m - 1; i >= 0; i--) { const t = i / (m - 1), p = on(t * .95); q(F, p[0], p[1], S.top - .22 - (S.top - S.low + .1) * t + dr * .7, L * (.56 - t * .16), S.w * .9, .9 - i * .12, i, 1); }
      const c = [3, 4, 5, 6, 7][g]; for (let i = c - 1; i >= 0; i--) { const t = i / (c - 1), p = on(t); q(F, p[0], p[1], S.top - .5 - (S.top - S.low) * t, L * .29, S.w * .8, 1.9 - i * .1, i, 2, { jag: 0 }); } }
    // 머리 옆으로 솟는 작은 깃
    if (g > 2) for (let i = S.crest - 1; i >= 0; i--) { const t = i / Math.max(1, S.crest - 1); q(F, E[0] - i * L * .02, E[1] - i * L * .03, 1.5 - t * .5 * (S.pane ? 1.4 : 1) + lag * .05, L * (.42 - t * .1), S.w * (S.pane ? .5 : .85), 2.6 - i * .2, i, S.pane ? 3 : 2); }
    // 어깨의 뼈대와 장식
    const q1 = L / 58, q2 = .45 + L / 110, b = (a, c, r0, r1, m = 'horn', sh = .1) => cone(F.P(...a), F.P(...c), r0, r1, m, () => ({ s: sh })), z = 3;
    if (S.pane) { b([0, 0, 1.5], [E[0], E[1], 1.5], .8, .8, 'glow', .3); b([E[0], E[1], 1.5], [W[0], W[1], 1.5], .8, .7, 'glow', .3); if (g > 2) for (const [x, y, r] of [[L * .1, L * .12, 3.2], [L * .2, L * .33, 2.4]]) for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI, c = (i + 1) / 10 * 2 * PI; b([x + Math.cos(a) * r, y + Math.sin(a) * r, 3], [x + Math.cos(c) * r, y + Math.sin(c) * r, 3], .6, .6, 'glow', .3); } continue; }
    const th = 1 + g * .16; b([0, 0, 2], [E[0], E[1], z], th * .9, th); b([E[0], E[1], z], [W[0], W[1], z], th, th * .75);
    const spike = (x, y, a, l, r, c = .5, k = 4) => { l *= q1; r *= q2; let p = [x, y, z + .6]; for (let i = 0; i < k; i++) { const d = a + c * i / k, e = [p[0] + Math.cos(d) * l / k, p[1] + Math.sin(d) * l / k, p[2]]; b(p, e, r * (1 - i / k), r * (1 - (i + 1) / k) + .15, 'horn', .16); p = e; } };
    if (g < 3) { if (g) spike(...W, 1.6, 6 + g * 3, 1.5, -.4); continue; }
    if (!S.horn) { spike(...W, 1.7, 9, 1.5, -.5); ell(F.P(...E, 4.6), [1.8, 1.8, 1.3], Y, 'glow', orb); spike(...E, 2.0, 7, 1.3, -.6); }
    if (S.horn === 'scroll') { spike(...W, 1.9, 17, 1.9, -1.2, 6); for (const [x, y, r] of [[...E, 3.6], [L * .05, L * .08, 2.6]]) for (let i = 0; i < 14; i++) { const k = i / 14, c = (i + 1) / 14, f = (t) => [x + Math.cos(t * 9 + 1) * r * (1 - t * .75), y + Math.sin(t * 9 + 1) * r * (1 - t * .75), 4.6]; b(f(k), f(c), .95, .9, 'horn', .25); } ell(F.P(...W, 4.6), [1.6, 1.6, 1.3], Y, 'glow', orb); }
    if (S.horn === 'crown') { spike(...W, 1.2, 11, 1.7, .3); ell(F.P(...W, 4.6), [1.9, 1.9, 1.3], Y, 'glow', orb); for (const t of [.25, .6]) ell(F.P(E[0] + (W[0] - E[0]) * t, E[1] + (W[1] - E[1]) * t, 4.4), [1.3, 1.3, 1.1], Y, 'glow', orb); }
    if (S.horn === 'antler') { spike(...W, 1.15, 19, 1.9, .9, 6); spike(W[0] + 2, W[1] + 5, .5, 9, 1.2, .9); spike(W[0] + 3, W[1] + 10, 1.9, 8, 1, .5); spike(...E, 1.7, 11, 1.5, -.8); ell(F.P(...W, 4.6), [1.6, 1.6, 1.3], Y, 'glow', orb); }
    if (S.horn === 'claw') { spike(...W, 1.8, 11, 1.7, -.7); for (let i = 0; i < 5; i++) { const p = on(.08 + i * .2); spike(p[0], p[1], .45 - i * .32, L * (.34 - i * .03), 1.15, -.35); } spike(...E, 2.2, 9, 1.5, -.9); }
  } return { Hd: ry(0), hv: v => v }; };
// 빛무늬 날개의 면은 뒤가 비친다
const clear = (id) => { if (id !== 'light') return; const S = new Set(['a', 'b', 'c'].flatMap(k => steps(LOOKS.light.ramp[k]).map(c => c.map(Math.round).join()))); return (a) => { for (let i = 0; i < a.length; i += 4) if (a[i + 3] && S.has(a[i] + ',' + a[i + 1] + ',' + a[i + 2])) a[i + 3] = 190; }; };
const rows = [0, 1].map(b => Array.from({ length: N }, (_, i) => ({ ph: i / N * PI * 2, back: !!b })));
export const WINGS = Object.fromEntries(Object.keys(LOOKS).flatMap(id => SIZE.map((L, g) => { const w = Math.round(L * 1.95) * 2 + 24, up = Math.round(L * 1.75) + 30; return [`wing-${id}-${g}`, { key: `wing:${id}:${g}`, w, h: up + 14, ax: w / 2, ay: up, k: 1, model: model(id, g), rows, ramp: LOOKS[id].ramp, after: clear(id) }]; })));
