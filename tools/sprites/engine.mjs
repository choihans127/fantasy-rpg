// 도트 그림 공장: 간단한 입체 모형을 쿼터뷰로 비춰 작은 도트로 줄이고, 정해진 색 단계로만 칠한다.
import zlib from 'node:zlib'; import fs from 'node:fs';
import { ramp, steps } from '../../js/ramp.js';
import { paint, grain, features } from './paint.mjs';
let SS = 4; const PITCH = 20 * Math.PI / 180, THIN = new Set(['gold', 'ruby', 'glow']);
export const R = ramp;   // 기준색 하나로 여섯 단계 색을 만든다
export const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
export const RAMPS = { // 어두움 → 밝음 (그늘은 푸른 쪽, 빛은 노란 쪽으로 색을 틀었다)
  steel: ['#20263c', '#3b4662', '#64728f', '#93a3ba', '#c6d3df', '#f7fbff'],
  dark: ['#15172a', '#232840', '#343c58', '#4b5674', '#6b7893', '#93a0b5'],
  gold: ['#4a2618', '#7f4a1e', '#b87a2a', '#e0a83c', '#f8d56a', '#fff6c0'],
  red: ['#350f22', '#5c1628', '#8c2230', '#b93438', '#d9544a', '#f0836a'],
  leather: ['#20131a', '#38211f', '#573627', '#7a5033', '#9d7046', '#bf9462'],
  skin: ['#6b3230', '#a3583f', '#d08a5e', '#eeb487', '#fbd3a8', '#ffe9cb'],
  hair: ['#2c1218', '#4d2020', '#7c3a22', '#b0622a', '#dc9440', '#fcd07a'],
  blade: ['#2a3352', '#50608a', '#8195b8', '#b4c6dc', '#e2edf6', '#ffffff'],
  bone: ['#3a2c3c', '#6a5a5c', '#a0907e', '#d2c4a4', '#efe6cc', '#fffdf0'],
  wood: ['#2a1614', '#4a2a1c', '#704424', '#966234', '#bc8648', '#e0b070'],
  white: ['#3c3c60', '#6c7098', '#a4aac6', '#d4d8e6', '#f2f3f8', '#ffffff'],
  ruby: ['#4a0a20', '#8a1230', '#c82440', '#f04a58', '#ff8a80', '#ffe0d8'],
};
for (const k in RAMPS) RAMPS[k] = RAMPS[k].map(hex);
// --- 벡터 ---
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = a => Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]), norm = a => mul(a, 1 / (len(a) || 1)), mix = (a, b, t) => add(mul(a, 1 - t), mul(b, t));
// 행렬은 열벡터 3개 [X,Y,Z]
export const ap = (m, v) => add(add(mul(m[0], v[0]), mul(m[1], v[1])), mul(m[2], v[2]));
export const mm = (a, b) => b.map(c => ap(a, c));
export const ry = a => [[Math.cos(a), 0, -Math.sin(a)], [0, 1, 0], [Math.sin(a), 0, Math.cos(a)]];
export const rx = a => [[1, 0, 0], [0, Math.cos(a), Math.sin(a)], [0, -Math.sin(a), Math.cos(a)]];
export const rz = a => [[Math.cos(a), Math.sin(a), 0], [-Math.sin(a), Math.cos(a), 0], [0, 0, 1]];
export const basis = (y, zh) => { const Y = norm(y), X = norm(cross(Y, zh)), Z = cross(X, Y); return [X, Y, Z]; };
export const ik = (a, b, l1, l2, hint) => { // 어깨 a, 손 b 사이의 팔꿈치
  let d = sub(b, a), L = Math.min(len(d), l1 + l2 - 0.05); const u = norm(d), e = add(a, mul(u, L));
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const s = norm(sub(hint, mul(u, dot(hint, u)))); return [add(add(a, mul(u, x)), mul(s, h)), e];
};
// --- 도형 ---
let P = [];
export const begin = () => { P = []; };
export const count = () => P.length, tagFrom = (n) => { for (let i = n; i < P.length; i++) { P[i].wpn = 1; P[i].mat = 'w:' + P[i].mat; const d = P[i].dec; if (d) P[i].dec = q => { const v = d(q); return v?.mat ? { ...v, mat: 'w:' + v.mat } : v; }; } };   // n번째 조각부터 무기로 표시한다
export const last = () => P[P.length - 1], prims = () => P;
// 원뿔 표면의 자리 [둘레의 각도, 축을 따라간 길이, 축까지의 거리]. 결을 그릴 때만 쓴다
const coneUV = (a, ab) => { let Y, X, Z; return p => { if (!Y) { Y = norm(ab); X = norm(cross(Y, Math.abs(Y[2]) > .9 ? [1, 0, 0] : [0, 0, 1])); Z = cross(X, Y); } const q = sub(p, a), x = dot(q, X), z = dot(q, Z); return [Math.atan2(x, z), dot(q, Y), Math.hypot(x, z)]; }; };
export const cone = (a, b, ra, rb, mat, dec) => { const ab = sub(b, a), L2 = dot(ab, ab), [a0, a1, a2] = a, [b0, b1, b2] = ab; P.push({ mat, dec, kind: 'cone', len: Math.sqrt(L2), uv: coneUV(a, ab), c: mix(a, b, .5), R: Math.sqrt(L2) / 2 + Math.max(ra, rb), seg: [a, b, Math.max(ra, rb)], f: p => { const x = p[0] - a0, y = p[1] - a1, z = p[2] - a2, t = Math.max(0, Math.min(1, (x * b0 + y * b1 + z * b2) / L2)), u = x - b0 * t, v = y - b1 * t, w = z - b2 * t; return Math.sqrt(u * u + v * v + w * w) - ra - (rb - ra) * t; }, loc: p => { const q = sub(p, a); return [0, dot(q, ab) / L2, 0]; } }); };
const locf = (c, m) => p => { const q = sub(p, c); return [dot(q, m[0]), dot(q, m[1]), dot(q, m[2])]; };
// 길쭉한 도형이 차지하는 자리: 가장 긴 축의 두 끝과 두께. 무기 둘레를 좁게 잡는 데 쓴다
const rod = (c, h, m, rd) => { const i = h[0] > h[1] ? h[0] > h[2] ? 0 : 2 : h[1] > h[2] ? 1 : 2, v = mul(m[i], h[i]); return [sub(c, v), add(c, v), Math.hypot(h[(i + 1) % 3], h[(i + 2) % 3]) + rd]; };
const h3 = (x, y, z) => Math.sqrt(x * x + y * y + z * z);
export const ell = (c, r, m, mat, dec) => { const loc = locf(c, m), r0 = r[0] ** 2, r1 = r[1] ** 2, r2 = r[2] ** 2, [s0, s1, s2] = r, [c0, c1, c2] = c, [[xa, xb, xc], [ya, yb, yc], [za, zb, zc]] = m, lo = -Math.min(...r); P.push({ mat, dec, kind: 'ell', size: r, loc, c, R: Math.max(...r), seg: rod(c, r, m, 0), f: p => { const x = p[0] - c0, y = p[1] - c1, z = p[2] - c2, q = x * xa + y * xb + z * xc, u = x * ya + y * yb + z * yc, v = x * za + y * zb + z * zc, k0 = h3(q / s0, u / s1, v / s2), k1 = h3(q / r0, u / r1, v / r2); return k1 < 1e-6 ? lo : k0 * (k0 - 1) / k1; } }); };
export const box = (c, h, m, rd, mat, dec, taper = 0) => { const loc = locf(c, m); P.push({ mat, dec, kind: 'box', size: h, loc, c, R: Math.hypot(...h) * (1 + Math.abs(taper)) + rd, seg: rod(c, mul(h, 1 + Math.abs(taper)), m, rd), f: p => { const q = loc(p), k = 1 - taper * q[1] / h[1], x = Math.abs(q[0]) - Math.max(.05, h[0] * Math.max(.05, k)), y = Math.abs(q[1]) - h[1], z = Math.abs(q[2]) - h[2]; return (h3(Math.max(x, 0), Math.max(y, 0), Math.max(z, 0)) + Math.min(Math.max(x, y, z), 0)) - rd; } }); };

// 삼각형 막(날개, 천)
export const tri = (a, b, c, r, mat, dec) => {
  const ba = sub(b, a), cb = sub(c, b), ac = sub(a, c), n = cross(ba, ac), ce = mul(add(add(a, b), c), 1 / 3), cl = (e, p) => { const t = Math.max(0, Math.min(1, dot(e, p) / dot(e, e))), q = sub(mul(e, t), p); return dot(q, q); };
  P.push({ mat, dec, loc: p => sub(p, a), c: ce, R: Math.max(len(sub(a, ce)), len(sub(b, ce)), len(sub(c, ce))) + r, f: p => { const pa = sub(p, a), pb = sub(p, b), pc = sub(p, c);
    const ins = Math.sign(dot(cross(ba, n), pa)) + Math.sign(dot(cross(cb, n), pb)) + Math.sign(dot(cross(ac, n), pc)) < 2;
    return Math.sqrt(ins ? Math.min(cl(ba, pa), cl(cb, pb), cl(ac, pc)) : dot(n, pa) ** 2 / dot(n, n)) - r; } });
};
// 치마·로브: 위는 좁고 아래는 넓은 통. m은 방향, shift는 아래쪽이 밀리는 정도
export const skirt = (c, m, h, r0, r1, zk, mat, dec, shift = [0, 0]) => { const loc = locf(c, m), L = Math.hypot(h, r1 - r0) / h; P.push({ mat, dec, kind: 'skirt', size: [r1, h / 2, r1], loc, c, R: Math.hypot(h / 2, Math.max(r0, r1)) + Math.hypot(...shift) + 1, f: p => { const q = loc(p), t = Math.max(0, Math.min(1, .5 - q[1] / h)), x = q[0] - shift[0] * t, z = (q[2] - shift[1] * t) / zk; return Math.max((Math.hypot(x, z) - r0 - (r1 - r0) * t) / L * Math.min(1, zk), Math.abs(q[1]) - h / 2); } }); };
// 직전 n개 도형을 이음매 없이 하나로 녹인다
export const blend = (n, k) => { const g = P.splice(-n), c = mul(g.reduce((s, p) => add(s, p.c), [0, 0, 0]), 1 / n); P.push({ ...g[0], c, R: Math.max(...g.map(p => len(sub(p.c, c)) + p.R)) + k / 2, f: p => g.slice(1).reduce((d, q) => { const v = q.f(p), h = Math.max(0, k - Math.abs(d - v)) / k; return Math.min(d, v) - h * h * k / 4; }, g[0].f(p)) }); };
// 직전 도형에서 타원 하나를 파낸다(두건의 얼굴 구멍 등)
export const carve = (c, r, m) => { const p0 = last(), f0 = p0.f, l = locf(c, m); p0.f = p => { const q = l(p), k = Math.hypot(q[0] / r[0], q[1] / r[1], q[2] / r[2]); return Math.max(f0(p), (1 - k) * Math.min(...r)); }; };

// --- 비추기 ---
const U = [0, Math.cos(PITCH), -Math.sin(PITCH)], NV = [0, Math.sin(PITCH), Math.cos(PITCH)];
let W, H, AX, AY, K;
const proj = p => [AX + p[0] * K, AY - dot(p, U) * K, dot(p, NV)];
const LIGHT = norm([-.5, .85, .62]), HALF = norm(add(LIGHT, NV));
// 재질 이름이 'w:'로 시작하면 무기. 무기 색표(wp.ramp)를 먼저 찾는다
const baseMat = m => m.startsWith('w:') ? m.slice(2) : m;
// spec: { w, h, ax, ay, k(확대), ramp, model, eyes, crisp(fine이어도 결 없이 여섯 단계로만), mark(얼굴을 직접 찍는 함수) }
// o.wp: 들고 있는 무기 { make, ramp, trail, spark }. base: 무기 없이 그린 같은 장면의 hits. 주면 무기 둘레만 다시 계산한다
export function render(spec, o, base0 = null) {
  const F = o.bust ? 1 : spec.fine || 1, fine = F > 1 && !spec.crisp, low = base0?.low ? base0.low : fine && spec.keep ? render({ ...spec, fine: undefined }, { ...o, trail: null, ring: null }) : null; ({ w: W, h: H, ax: AX, ay: AY } = spec); K = spec.k || 1; SS = fine ? 3 : 4; if (F > 1) { W *= F; H *= F; AX *= F; AY *= F; K *= F; } const own = { ...RAMPS, ...spec.ramp }, RAMP = new Proxy(own, { get: (t, m) => typeof m === 'string' && m.startsWith('w:') ? o.wp?.ramp?.[m.slice(2)] || t[m.slice(2)] : t[m] });
  const EDGE = spec.edge && hex(spec.edge);   // edge: 바깥 테두리 색. 새까만 옷이 어두운 맵에 묻히지 않게 할 때만 준다
  begin(); const M = spec.model(o), hits = new Array(W * SS * H * SS).fill(null), prims = P; hits.low = low;
  const scr = prims.map(p => proj(p.c)), wps = prims.map((p, i) => p.wpn ? i : -1).filter(i => i >= 0);
  // 무기에서 화면으로 4.2(그늘이 닿는 거리) 안에 드는지
  const rods = prims.map((p, i) => { if (!p.wpn) return null; if (!p.seg) return [scr[i], [0, 0], ((p.R + 4.2) * K) ** 2, 1]; const a = proj(p.seg[0]), b = proj(p.seg[1]), d = [b[0] - a[0], b[1] - a[1]]; return [a, d, ((p.seg[2] + 4.2) * K) ** 2, d[0] * d[0] + d[1] * d[1] || 1]; });
  const beside = (i, x, y) => { const [a, d, r, l] = rods[i], u = x - a[0], v = y - a[1], t = Math.max(0, Math.min(1, (u * d[0] + v * d[1]) / l)); return (u - d[0] * t) ** 2 + (v - d[1] * t) ** 2 < r; };
  const act = [], R2 = prims.map(p => ((p.R + .6) * K) ** 2), fresh = base0 && (hits.fresh = new Uint8Array(W * H));   // fresh: 무기 때문에 다시 비춘 도트
  const TW = (W * SS >> 4) + 1, tiles = [], arms = [], all = prims.map((_, i) => i), touch = (l, x, y, m) => l.filter(i => { const r = (prims[i].R + m) * K, S = 16 / SS, x0 = (x >> 4) * S, y0 = (y >> 4) * S, dx = Math.max(x0 - scr[i][0], 0, scr[i][0] - x0 - S), dy = Math.max(y0 - scr[i][1], 0, scr[i][1] - y0 - S); return dx * dx + dy * dy < r * r; });   // 16칸씩 묶어 그 둘레에 걸치는 조각만 본다
  for (let y = 0; y < H * SS; y++) for (let x = 0; x < W * SS; x++) {
    const sx = (x + .5) / SS, sy = (y + .5) / SS;
    const ti = (y >> 4) * TW + (x >> 4);
    if (base0 && !(arms[ti] ||= touch(wps, x, y, 4.2)).some(i => beside(i, sx, sy))) { hits[y * W * SS + x] = base0[y * W * SS + x]; continue; }
    const near = tiles[ti] ||= touch(all, x, y, .6); if (fresh) fresh[(y / SS | 0) * W + (x / SS | 0)] = 1; if (!near.length) continue; act.length = 0;
    let t0 = -60, t1 = 60; for (const i of near) { const dx = sx - scr[i][0], dy = sy - scr[i][1]; if (dx * dx + dy * dy < R2[i]) { act.push(prims[i]); t0 = Math.max(t0, scr[i][2] + prims[i].R + 1); t1 = Math.min(t1, scr[i][2] - prims[i].R - 1); } }
    if (!act.length) continue;
    const base = add([(sx - AX) / K, 0, 0], mul(U, (AY - sy) / K)); let t = Math.min(60, t0), best = null; const end = Math.max(-60, t1);
    const map = p => { let d = 1e9; for (let i = 0; i < act.length; i++) { const a = act[i]; if (d < 1e8) { const c = a.c, x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2], r = d + a.R + 1; if (x * x + y * y + z * z > r * r) continue; } const v = a.f(p); if (v < d) { d = v; best = a; } } return d; };
    let hit = false; const p = [base[0], 0, 0]; for (let k = 0; k < 90 && t > end; k++) { p[1] = base[1] + NV[1] * t; p[2] = base[2] + NV[2] * t; const d = map(p); if (d < .04) { hit = true; break; } t -= d * .8; }
    if (!hit) continue;
    const m = best, e = .12, n = norm([0, 1, 2].map(i => { const a = [...p], b = [...p]; a[i] += e; b[i] -= e; return m.f(a) - m.f(b); }));
    // 주변이 막힌 정도(그늘)
    let ao = 0; for (const h of [1.5, 3.5]) { const d = map(add(p, mul(n, h))); ao += Math.max(0, h - d) / h; }
    const dc = m.dec ? m.dec(m.loc(p)) : null, full = dc?.mat || m.mat, mat = baseMat(full), metal = mat === 'steel' || mat === 'gold' || mat === 'blade' || mat === 'dark' || mat === 'metal2';
    let s = .2 + .62 * Math.max(0, dot(n, LIGHT)) + .1 * n[1] - ao * .2 + (dc?.s || 0);
    if (metal) s += .5 * Math.max(0, dot(n, HALF)) ** 18 * .8 - .06; if (mat === 'skin') s = .42 + s * .55; if (mat === 'blade') s = .74 + (dc?.s || 0) + .012 * (dc?.y || 0);
    if (mat === 'glow') s = .55 + .42 * n[2] + (dc?.s || 0); if (mat === 'jelly') s = .3 + s * .62 + .4 * Math.max(0, dot(n, HALF)) ** 30;
    if (fine) { hits[y * W * SS + x] = { mat: full, s: m.own ? s : s + (spec.grain || grain)(mat, m, (m.uv || m.loc)(p)), t, p, n: [n[0], dot(n, U)] }; continue; }
    hits[y * W * SS + x] = o.bust ? { mat: full, s, t, p } : { mat: full, s, t };
  }
  if (o.bust) return { hits, M, proj, W, H, K, SS, RAMP };   // 얼굴 그림(faces.mjs)은 여기까지만 쓰고 칠하는 것은 따로 한다
  let px, out, at, set; const face = spec.eyes || spec.face, D = fine ? 2 : 1;   // D: px의 깊이를 모형의 단위로 되돌리는 값
  if (fine) {
    ({ px, at, set, out } = paint(spec, o, { hits, M, proj, W, H, K, SS, RAMP, low, was: base0 }));
    if (face && !low && M.Hd[2][2] > .2) features({ M, proj, RAMP, at: (x, y) => { const q = at(x, y); return q && { mat: q.mat, t: q.t * 2 / K }; }, put: set, get: (x, y) => [...out.subarray((y * W + x) * 4, (y * W + x) * 4 + 3)] }, { eye: spec.soft ? 'soft' : 'bold', iris: spec.eyes, at: [3.5, -2.4, 6.6], u: 1, mouth: [0, -6, 6], ...spec.face }, { shout: o.shout, deep: 3.4 });
  } else {
  // 도트로 줄이기: 칸마다 가장 많은 재질 하나만 남긴다
  px = new Array(W * H).fill(null);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = {}; let n = 0; for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) { const h = hits[(y * SS + j) * W * SS + x * SS + i]; if (!h) continue; n++; const g = c[h.mat] ||= { n: 0, s: 0, t: 0 }; g.n++; g.s += h.s; g.t += h.t; }
    if (n < SS * SS * .42) continue; for (const k in c) if (THIN.has(baseMat(k))) c[k].n *= 1.25;
    const [mat, g] = Object.entries(c).sort((a, b) => b[1].n - a[1].n)[0], q = g.n / (THIN.has(baseMat(mat)) ? 1.25 : 1);
    px[y * W + x] = { mat, l: Math.max(mat === 'hair' ? 1 : 0, Math.min(5, spec.tones ? g.s / q * 6 - .5 : Math.floor(g.s / q * 6))), t: g.t / q * K };
  }
  at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? null : px[y * W + x]; out = new Uint8ClampedArray(W * H * 4);
  set = (x, y, c, a = 255) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; out.set([...c, a], (y * W + x) * 4); };
  // 외톨이 밝기 점 정리
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = at(x, y); if (!p) continue; const ns = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)].filter(q => q && q.mat === p.mat); if (ns.length >= 3 && ns.every(q => Math.abs(q.l - p.l) > .5)) p.l = ns[0].l; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = at(x, y), nb = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)];
    if (!p) { if (nb.some(q => q)) set(x, y, spec.tones ? RAMP[nb.find(q => q).mat][0].map((v, i) => v * .62 + [22, 15, 30][i] * .2) : EDGE && !nb.some(q => q?.mat.startsWith('w:')) ? EDGE : [22, 15, 30]); continue; }
    let l = p.l; const f = nb.filter(q => q && q.t - p.t > (p.mat === 'hair' ? 1.1 : p.mat === 'leaf' || p.mat === 'snow' ? 1.6 : 1.9)); if (f.length) l = Math.max(0, l - 2); 
    set(x, y, f.some(q => q.t - p.t > 4.5) && l < 2 ? RAMP[p.mat][0] : spec.tones ? (RAMP[p.mat].fine ||= steps(RAMP[p.mat]))[Math.max(0, Math.round(l * 2))] : RAMP[p.mat][l]);
  }
  // 얼굴은 점으로 직접 찍는다
  spec.mark?.({ M, proj, at, set, o });
  if (spec.eyes && M.Hd[2][2] > .35) {
    const pr = v => { const [x, y, t] = proj(M.hv(v)), q = at(Math.floor(x), Math.floor(y)); return q && (q.mat === 'skin' || q.mat === 'hair') && q.t / K - t < 3.2 && q.t / K - t > -3 ? [Math.floor(x), Math.floor(y)] : null; };
    const L = [34, 16, 26], WH = [255, 252, 246], [I1, I2, I3] = spec.eyes.map(hex), UN = [236, 214, 206];
    const eR = pr([-3.4, -2.6, 6.4]), eL = pr([3.4, -2.6, 6.4]);   // 화면 왼쪽 눈(가까움), 오른쪽 눈(멂)
    if (eR) { const [x, y] = eR; for (const d of [-2, -1, 0, 1]) set(x + d, y - 2, L); set(x - 2, y - 1, L); set(x - 1, y - 1, WH); set(x, y - 1, I1); set(x + 1, y - 1, L); set(x - 1, y, WH); set(x, y, I2); set(x + 1, y, I1); set(x - 1, y + 1, UN); set(x, y + 1, I3); set(x + 1, y + 1, I2); if (!spec.soft) set(x - 2, y - 3, RAMP.hair[1]); set(x - 1, y - 3, L); set(x, y - 3, L); if (at(x - 1, y + 3)?.mat === 'skin') set(x - 1, y + 3, [246, 160, 126]); }
    if (eL) { const [x, y] = eL; for (const d of [-1, 0, 1, 2]) if (at(x + d, y - 2)) set(x + d, y - 2, L); set(x - 1, y - 1, WH); set(x, y - 1, I1); set(x + 1, y - 1, L); set(x - 1, y, WH); set(x, y, I2); set(x + 1, y, I1); set(x, y + 1, I3); set(x + 1, y + 1, I2); set(x - 1, y + 1, UN); }
    const m = pr([0, -5.9, 5.6]); if (m && at(...m).mat === 'skin') { set(m[0], m[1], o.shout ? [120, 30, 36] : RAMP.skin[1]); if (o.shout) { set(m[0] + 1, m[1], [120, 30, 36]); set(m[0], m[1] + 1, [200, 80, 80]); } }
  }
  }
  for (const [v, pat] of M.stamps || []) {   // 모형이 지정한 점 그림 (예: 슬라임 눈). 가려지면 찍지 않는다
    const [x, y, t] = proj(v), q = at(Math.floor(x), Math.floor(y)); if (!q || q.t * D / K - t > 2) continue;
    if (fine) { for (let j = 0; j < pat.rows.length * F; j++) for (let i = 0; i < pat.rows[j / F | 0].length * F; i++) { const ch = pat.rows[j / F | 0][i / F | 0], X = Math.floor(x) + i - pat.ox * F, Y = Math.floor(y) + j - pat.oy * F; if (ch && ch !== '.' && at(X, Y)) set(X, Y, hex(pat.pal[ch])); } continue; }
    pat.rows.forEach((r, j) => [...r].forEach((ch, i) => ch !== '.' && at(Math.floor(x) + i - pat.ox, Math.floor(y) + j - pat.oy) && set(Math.floor(x) + i - pat.ox, Math.floor(y) + j - pat.oy, hex(pat.pal[ch]))));
  }
  // 휘두른 자국. ring: 한 바퀴 도는 동작이라 몸 둘레로 남는다, left: 1은 왼손 칼, 2는 두 칼 모두
  if (o.trail || o.ring) {
    const cov = new Map(), b = M, N = 240 * D, put = (h, d, R1, t, k) => { for (let r = R1 * (.42 + .42 * (1 - t)); r < R1; r += .3 / K) { const q = proj(add(h, mul(d, r))), x = Math.floor(q[0]), id = Math.floor(q[1]) * W + x; if (x < 0 || x >= W) continue; const v = (t - k) / (1 - k) * .75 + (r / R1 - .42) / .58 * .4; if (!(cov.get(id) > v)) cov.set(id, v); } };
    if (o.ring) { const h0 = b.sp(0), d0 = norm(sub(b.tip, h0)), R1 = len(sub(b.tip, h0)), c = [0, h0[1], 0]; for (let i = 0; i <= N * 2; i++) { const t = i / N / 2, m = ry((o.ring[0] - o.ring[1]) * (1 - t)); put(add(c, ap(m, sub(h0, c))), ap(m, d0), R1, t, 0); } }
    else {
      const [from, k] = o.trail, a = spec.model({ ...from, wp: o.wp }), L = b.tip2 && o.left, hands = [...(L === 1 ? [] : [[a.sp(0), a.tip, b.sp(0), b.tip, 1]]), ...(L ? [[a.hl, a.tip2, b.hl, b.tip2, L === 1 ? 1 : -1]] : [])];
      for (const [hrA, tA, hrB, tB, s] of hands) { const R1 = len(sub(tB, hrB)), dA = norm(sub(tA, hrA)), dB = norm(sub(tB, hrB)), via = o.via ? ap(ry(o.yaw), norm([o.via[0] * s, o.via[1], o.via[2]])) : null;
        for (let i = 0; i <= N; i++) { const t = i / N; if (t < k) continue; const d = via ? norm(add(add(mul(dA, (1 - t) ** 2), mul(via, 2 * t * (1 - t) * 1.2)), mul(dB, t * t))) : norm(mix(dA, dB, t)); put(mix(hrA, hrB, t), d, R1, t, k); } }
    }
    const C = (o.wp?.trail || spec.trail || ['#d66040', '#f8b054', '#ffe8a0', '#ffffff']).map(hex);
    if (fine) { const T2 = [...steps(C), C[3]]; for (const [id, v] of cov) { const x = id % W, y = id / W | 0; if (x < 0 || x >= W || out[id * 4 + 3]) continue; const e = cov.has(id - 1) && cov.has(id + 1) && cov.has(id - W) && cov.has(id + W); if (v < .22 && (x + y) % 2 || v < .42 && (x + y * 2) % 4 === 0) continue; set(x, y, T2[Math.max(0, Math.min(7, Math.floor(v * 7.2) + (e ? 0 : 1)))]); } } else
    for (const [id, v] of cov) { const x = id % W, y = id / W | 0; if (x < 0 || x >= W || out[id * 4 + 3]) continue; if (v < .35 && (x + y) % 2) continue; set(x, y, C[Math.min(3, Math.floor(v * 3.6))]); }
  }
  // 빛 조각 (주문, 불씨)
  for (const [v, c, n, rad, sd] of M.sparks || []) { const [cx, cy] = proj(v); for (let i = 0; i < n; i++) { const a = i * 2.4 + sd, r = rad * K * (.45 + .55 * ((i * .618 + sd * .37) % 1)), x = Math.round(cx + Math.cos(a) * r), y = Math.round(cy + Math.sin(a) * r); if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) continue; const q = at(x, y); if (q && q.t * D / K > dot(v, NV)) continue; if (fine) { const a = hex(c[i % c.length]), b = hex(c[0]), e = hex(c[Math.min(c.length - 1, 1 + i % 2)]); set(x, y, b); for (const [u, w] of i % 3 ? [[1, 0], [0, 1], [1, 1]] : [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!(at(x + u, y + w)?.t * D / K > dot(v, NV))) set(x + u, y + w, i % 3 ? a : e); continue; } set(x, y, hex(c[i % c.length])); if (i % 3 === 0) { set(x + 1, y, hex(c[0])); set(x, y + 1, hex(c[0])); } } }
  out.hits = hits; out.px = px; out.w = W; return out;
}
// 몸만 그린 그림 a와 무기까지 그린 그림 b에서 달라진 도트만 남긴다
// 무기에서 세 점 넘게 떨어진 곳의 옅은 그늘 차이는 버린다(흩어진 점이 무기처럼 빛나지 않게)
export function diff(a, b) {
  const o = new Uint8ClampedArray(b.length), A = new Uint32Array(a.buffer), B = new Uint32Array(b.buffer), O = new Uint32Array(o.buffer), px = b.hits?.cells && b.px, w = px && b.w;
  const near = (i) => { for (let y = -3; y < 4; y++) for (let x = -3; x < 4; x++) if (px[i + y * w + x]?.mat.startsWith('w:')) return true; return false; };
  for (let i = 0; i < B.length; i++) if (B[i] >>> 24 && (!(A[i] >>> 24) || (A[i] ^ B[i]) & 0xffffff && (!px || near(i)))) O[i] = B[i];
  return o;
}
// PNG로 만든다. 색이 256가지를 넘지 않으면 색 목록과 번호로 적는다(보이는 것은 똑같고 파일이 3분의 1 넘게 작다)
// cell: 그림에 함께 적어 두는 칸의 크기와 발 위치(crop). make.mjs가 js/sheets.js를 쓸 때 읽는다
export function png(w, h, rgba, cell) {
  const px = new Uint32Array(w * h), n = new Map(); for (let i = 0; i < px.length; i++) { const v = px[i] = rgba[i * 4 + 3] ? rgba.readUInt32BE(i * 4) : 0; n.set(v, (n.get(v) || 0) + 1); }
  const cols = [...n].sort((a, b) => ((a[0] & 255) === 255) - ((b[0] & 255) === 255) || b[1] - a[1] || a[0] - b[0]).map(c => c[0]), small = cols.length <= 256, bits = small ? [1, 2, 4, 8].find(b => cols.length <= 1 << b) : 32, row = Math.ceil(w * bits / 8) + 1, raw = Buffer.alloc(row * h);
  const at = new Map(cols.map((c, i) => [c, i])); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = px[y * w + x]; if (small) raw[y * row + 1 + (x * bits >> 3)] |= at.get(v) << 8 - bits - (x * bits & 7); else raw.writeUInt32BE(v, y * row + 1 + x * 4); }
  const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(8 + b.length); o.writeUInt32BE(d.length); b.copy(o, 4); o.writeUInt32BE(zlib.crc32(b), 4 + b.length); return o; };
  const hd = Buffer.alloc(13); hd.writeUInt32BE(w); hd.writeUInt32BE(h, 4); hd[8] = small ? bits : 8; hd[9] = small ? 3 : 6;
  const clear = cols.filter(c => (c & 255) < 255).length, list = small ? [chunk('PLTE', Buffer.from(cols.flatMap(c => [c >>> 24, c >>> 16 & 255, c >>> 8 & 255]))), ...(clear ? [chunk('tRNS', Buffer.from(cols.slice(0, clear).map(c => c & 255)))] : [])] : [];
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), ...(cell ? [chunk('tEXt', Buffer.from('cell\0' + JSON.stringify(cell)))] : []), ...list, chunk('IDAT', zlib.deflateSync(raw, { level: 9, memLevel: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
export function cellOf(file) { const b = fs.readFileSync(file).subarray(0, 4096), i = b.indexOf('tEXtcell\0'); return i < 0 ? null : JSON.parse(b.subarray(i + 9, i + 4 + b.readUInt32BE(i - 4))); }
// 모든 장면이 함께 들어가는 가장 작은 칸으로 줄인다. 빈 가장자리가 휴대폰의 메모리를 차지하지 않게 한다. w, h: 한 칸, (ax, ay): 발 위치, k: 점 하나의 게임 속 크기
export function crop(W, H, b, { w, h, ax, ay, k }) {
  const n = W / w, m = H / h; let x0 = w, y0 = h, x1 = 0, y1 = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (b[(y * W + x) * 4 + 3]) { const i = x % w, j = y % h; if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
  if (x1 < x0) x0 = y0 = x1 = y1 = 0; x0 -= x0 % 2; y0 -= y0 % 2; const cw = x1 - x0 + 1, ch = y1 - y0 + 1, o = Buffer.alloc(cw * n * ch * m * 4);
  for (let j = 0; j < m; j++) for (let y = 0; y < ch; y++) for (let i = 0; i < n; i++) { const p = ((j * h + y0 + y) * W + i * w + x0) * 4; b.copy(o, ((j * ch + y) * cw * n + i * cw) * 4, p, p + cw * 4); }
  return [cw * n, ch * m, o, { w: cw, h: ch, ax: ax - x0, ay: ay - y0, k, x: x0, y: y0 }];
}
