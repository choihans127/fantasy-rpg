// 살아 있는 것을 그리는 바탕: 단면이 둥근 통(몸, 다리, 목), 단면을 이어 붙인 머리, 털 뭉치, 깃털. 용(dragon.js)과 짐승(beasts.js)이 함께 쓴다
// 화면을 보는 띠(bulk.js의 limb)와 달리 통이 틀리면 등과 배가 돌아가 보이고, 보는 쪽과 비스듬한 가장자리에 그늘 줄이 생겨 몸과 다리가 나뉘어 보인다
export default (K, { limb, pick }) => {
  const { sin, cos, abs, sqrt, min, max, floor, TAU, nz } = K, LX = -0.46, LY = 0.3, LZ = 0.84, VY = 0.894, VZ = 0.447;   // 빛은 왼쪽 위 앞에서, 눈은 앞 위에서
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const l = sqrt(dot(a, a)) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], off = (a, t) => unit(add(a, t, -dot(a, t))), mix = (a, b, v) => a.map((q, i) => q + (b[i] - q) * v);
  const lit = (n) => 0.44 + 0.5 * (n[0] * LX + n[1] * LY + n[2] * LZ), facing = (n) => n[1] * VY + n[2] * VZ;
  // 점들을 부드럽게 잇고 길이를 따라 고르게 n토막으로 나눈다
  const thread = (P, n) => { const at = (i) => P[max(0, min(P.length - 1, i))], L = []; let len = 0; for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < 12; j++) { const f = j / 12, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], p = [0, 1, 2].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f ** 3)); if (L.length) { const o = L[L.length - 1].p; len += Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]); } L.push({ p, len }); }
    const R = []; for (let i = 0, j = 0; i <= n; i++) { const d = len * i / n; while (j < L.length - 2 && L[j + 1].len < d) j++; const a = L[j], b = L[j + 1], f = min(1, (d - a.len) / (b.len - a.len || 1)); R.push(a.p.map((v, k) => v + (b.p[k] - v) * f)); } return { R, len }; };
  // 고리들을 이은 껍질. ring마다 점 m개의 [x, y, z, 밝기, 마주 보는 정도]. skin(u 둘레 0~1, v 길이 0~1, l 밝기, f 1이면 정면 0이면 옆)
  const hull = (S, rings, skin) => { const n = rings.length - 1, m = rings[0].length - 1; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = rings[i][j], b = rings[i][j + 1], c = rings[i + 1][j], d = rings[i + 1][j + 1]; if (a[2] < 0 && b[2] < 0 && c[2] < 0 && d[2] < 0) continue;
    if ((b[0] - a[0]) * ((c[1] - a[1]) / 2 - c[2] + a[2]) - (c[0] - a[0]) * ((b[1] - a[1]) / 2 - b[2] + a[2]) < 0 && (b[0] - d[0]) * ((c[1] - d[1]) / 2 - c[2] + d[2]) - (c[0] - d[0]) * ((b[1] - d[1]) / 2 - b[2] + d[2]) > 0) continue;   // 뒤를 보는 면
    const f = (x, y) => { const e = (k) => (a[k] * (1 - x) + b[k] * x) * (1 - y) + (c[k] * (1 - x) + d[k] * x) * y; return e(2) < 0 ? 0 : skin((j + x) / m, (i + y) / n, e(3), e(4)); }; S.tri([a[0], a[1], a[2], 0, 0], [b[0], b[1], b[2], 1, 0], [c[0], c[1], c[2], 0, 1], f); S.tri([b[0], b[1], b[2], 1, 0], [c[0], c[1], c[2], 0, 1], [d[0], d[1], d[2], 1, 1], f); } };
  // 뾰족하게 가늘어지는 갈래(갈기, 수염). 가운데에 밝은 결이 있다
  const lock = (S, P, w, c, n = 7) => { if (P(0)[2] > 0) limb(S, n, P, v => w * (0.7 + 1.1 * v * (1 - v)) * (1 - v ** 2.2) + 0.15, (u, v) => u < -0.3 ? c[2] : u > 0.35 || v < 0.12 ? c[0] : c[1]); };
  const ground = (S) => ({ tri: (a, b, c, f) => { if (a[2] + b[2] + c[2] > 0) S.tri(a, b, c, f); }, ball: (x, y, z, ...o) => { if (z > 0) S.ball(x, y, z, ...o); } });   // 땅 밑은 그리지 않는다
  const along = (L, v) => { const f = min(0.9999, max(0, v)) * (L.length - 1), i = floor(f), k = f - i, q = k * k * (3 - 2 * k), a = L[i], b = L[i + 1]; return typeof a === 'number' ? a + (b - a) * q : mix(a, b, q); };   // 고르게 놓인 값들의 사이
  // 점들을 지나는 통. W(v)는 반지름이나 [옆, 위아래], up은 등이 향하는 쪽. u는 등이 0, 배가 0.5. 마디마다의 자리와 방향을 돌려준다
  const tube = (S, pts, W, skin, { n = 14, M = 14, up = [0, 0, 1] } = {}) => { const { R, len } = thread(pts, n), F = []; let N = up; for (let i = 0; i <= n; i++) { const T = unit(add(R[min(n, i + 1)], R[max(0, i - 1)], -1)); N = off(add(off(N, T), up, 0.25), T); const w = W(i / n), [a, b] = typeof w === 'number' ? [w, w] : w; F.push({ p: R[i], T, N, B: cross(T, N), v: i / n, a, b }); }
    hull(S, F.map(f => Array.from({ length: M + 1 }, (_, j) => { const a = j / M * TAU, C = cos(a), D = sin(a), q = unit(add(f.N.map(k => k * C * f.a), f.B, D * f.b)); return [...add(add(f.p, f.N, C * f.b), f.B, D * f.a), lit(q), facing(q)]; })), skin); return { F, len }; };
  // 머리의 자리: X 앞, Z 위. at(f 앞, o 옆, h 위)
  const frame = (p, face, crown, k) => { const X = unit(face), Z = off(crown, X), Y = cross(X, Z); return { at: (f, o, h) => [0, 1, 2].map(i => p[i] + (X[i] * f + Y[i] * o + Z[i] * h) * k), X, Y, Z, k }; };
  // 단면을 이어 붙인 껍질. L은 [앞뒤, 반너비, 위, 아래]들. skin(u, v, l, f, 앞뒤 자리)
  const loft = (S, L, at, skin, sq = 0.85, m = 3) => { const G = []; for (let i = 0; i < L.length - 1; i++) for (let j = 0; j < m; j++) { const f = j / m, q = f * f * (3 - 2 * f); G.push(L[i].map((v, z) => v + (L[i + 1][z] - v) * (z ? q : f))); } G.push(L[L.length - 1]); const g0 = G[0][0], g1 = G[G.length - 1][0], M = 16;
    hull(S, G.map(([f, hw, hi, lo]) => Array.from({ length: M + 1 }, (_, j) => { const a = j / M * TAU, C = cos(a), D = sin(a), s = (q) => Math.sign(q) * abs(q) ** sq, p = at(f, hw * s(D), (hi + lo) / 2 + (hi - lo) / 2 * s(C)), q = unit(add(p, at(f, 0, (hi + lo) / 2), -1)); return [...p, lit(q), facing(q)]; })), (u, v, l, f) => skin(u, v, l, f, g0 + (g1 - g0) * v)); };
  // 깃털 하나. p 뿌리, d 뻗는 쪽(길이까지), s 너비가 벌어지는 쪽(반너비까지), c [짙은 줄, 그늘, 바탕, 밝은 곳], tip 끝의 색(없으면 바탕), sag 끝이 처지는 거리
  const EDGE = [0.5, 0.86, 1, 0.92, 0.05], feather = (S, p, d, s, c, tip = 0, sag = 0, n = 4) => { const R = []; for (let i = 0; i <= n; i++) { const v = i / n, q = add(p, d, v), w = EDGE[Math.round(v * 4)]; q[2] -= sag * v * v; R.push([-1, 0, 1].map(u => { const g = add(q, s, u * w); return [g[0], g[1], g[2] + (u ? 0 : 0.5), u, v]; })); }
    const f = (u, v) => { const a = abs(u); if (a < 0.13) return c[3]; if (a > 0.82 || v > 0.95) return c[0]; if (tip && v > 0.7 - a * 0.08) return tip; return (v * 9 - a * 1.6 + 9) % 1 < 0.2 ? c[1] : u < 0 ? c[3] : c[2]; }; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const a = R[i][j], b = R[i][j + 1], e = R[i + 1][j], g = R[i + 1][j + 1]; S.tri(a, b, e, f); S.tri(b, e, g, f); } };
  // 짧은 털의 결. c는 어두운 것부터 여섯, k 결의 세기
  const fur = (c, l, u, v, f, k = 0.3, q = 0) => f < 0.2 ? c[0] : pick(c, l + (nz(u * 46 + q, v * 13 + q * 3) - 0.5) * k);
  return { add, dot, unit, cross, off, mix, lit, facing, thread, hull, lock, ground, along, tube, frame, loft, feather, fur };
};
