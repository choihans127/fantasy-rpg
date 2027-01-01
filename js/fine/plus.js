// 6차부터의 효과 파일이 함께 쓰는 작은 부품. kit.js의 부품에 더해 쓴다: (B, K) => { ...K, 아래의 것 }
export default (B, K) => {
  const { sin, cos, round, max, min, TAU, INK, rnd, al, ease, disc, line, field } = K;
  const at = (e, x, y, q = 0) => ({ ...e, x, y, q: e.q + q });
  // f가 색 번호를 바로 주는 그림. -1이면 빈칸
  const pic = (e, key, x, y, x0, y0, x1, y1, c, f) => field(e, key, x, y, x0, y0, x1, y1, c, (u, v) => { const i = f(u, v); return i < 0 ? 0 : (i + 0.5) / c.length; }, 0);
  // 둥글게 퍼지는 구름 뭉치
  const puffs = (e, n, r, h, t, c, s = 5) => { if (t <= 0 || t >= 1) return; for (let i = 0; i < n; i++) { const a = (i + rnd(e.q + i) * 0.6) / n * TAU, R = r * (0.3 + 0.7 * ease(t)) * (0.8 + rnd(i * 3) * 0.3), x = e.x + cos(a) * R, y = e.y + sin(a) * R / 2 - h * t * rnd(i + 5), z = s * (1 - t) * (0.7 + rnd(i * 7) * 0.7); if (z < 0.6) continue; al(min(1, (1 - t) * 1.8)); disc(x, y, z, c[1], z * 0.8); disc(x - z * 0.15, y - z * 0.25, z * 0.78, c[3], z * 0.6); disc(x - z * 0.3, y - z * 0.4, z * 0.4, c[c.length - 1], z * 0.32); } al(1); };
  // 마디를 이은 굵은 선(팔, 덩굴, 용의 몸). L: [x, y, 반지름] 목록, c: [테두리, 바탕, 빛]
  const limb = (L, c, lit = 0.35) => { for (const [d, k] of [[1, c[0]], [0, c[1]], [-1, c[2]]]) for (let i = 1; i < L.length; i++) { const [x, y, r] = L[i - 1], [X, Y, R] = L[i], n = max(1, round(Math.hypot(X - x, Y - y) / 1.4)); for (let j = 0; j <= n; j++) { const t = j / n, w = d < 0 ? (r + (R - r) * t) * lit : r + (R - r) * t + d; if (w > 0.2) disc(x + (X - x) * t - (d < 0 ? (r + (R - r) * t) * 0.35 : 0), y + (Y - y) * t - (d < 0 ? (r + (R - r) * t) * 0.3 : 0), w, k); } } };
  // 여러 모를 채운 도형. P: [x, y] 목록(볼록할 것)
  const poly = (P, c, edge) => { let y0 = 1e9, y1 = -1e9; for (const [, y] of P) { y0 = min(y0, y); y1 = max(y1, y); } for (let y = round(y0 * 2) / 2; y <= y1; y += 0.5) { let a = 1e9, b = -1e9; for (let i = 0; i < P.length; i++) { const [x, v] = P[i], [X, V] = P[(i + 1) % P.length]; if ((v <= y) === (V <= y)) continue; const u = x + (X - x) * (y - v) / (V - v); a = min(a, u); b = max(b, u); } if (b > a) K.bar(a, y, b - a, 0.5, c); } if (edge) for (let i = 0; i < P.length; i++) line(...P[i], ...P[(i + 1) % P.length], edge); };
  const spark4 = (x, y, r, c) => { line(x - r, y, x + r, y, c); line(x, y - r, x, y + r, c); disc(x, y, r * 0.3, '#ffffff'); };
  return { ...K, at, pic, puffs, limb, poly, spark4, INK };
};
