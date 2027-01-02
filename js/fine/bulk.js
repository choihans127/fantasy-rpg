// 덩어리가 큰 효과의 부품: 굽은 면을 입체로 세워 굵은 색면으로 칠한다(파도). (붓, kit.js의 부품) => 부품 모음. 여기 것은 한 장에 몇 ms씩 걸리니 매번 그리지 말고 js/fine/reel.js로 미리 그려 둔다
// 바닥 좌표 (gx, gy)와 높이 z를 화면에 (gx, gy / 2 - z)로 옮긴다. gy가 클수록 앞이다. 색은 점을 섞지 않고 끊어 칠해 만화처럼 또렷하게 둔다
import forms from './forms.js';
import beasts from './beasts.js';
import birds from './birds.js';
import flesh from './flesh.js';
import arms from './arms.js';
import works from './works.js';
import { DIVE } from './kit.js';
export default (B, K) => {
  const { H, disc, dot, al } = B, { nz, rnd, seg, cl, field, TAU } = K, { sin, cos, abs, sqrt, hypot, round, floor, min, max } = Math;
  // 입체 도화지. 한 효과 안에서 key마다 하나이고, 안의 그림은 1초에 30번만 새로 만든다(field와 같다). draw(S)에서 S.tri, S.ball로 찍는다
  // (x0, y0)~(x1, y1)은 그릴 수 있는 범위(효과의 자리에서 잰 거리)
  // 구름과 연기 한 덩이의 겉: 작은 송이 여럿이 겹친 64x64칸. 값은 밝기(0~9), -1은 빈칸
  const LUMP = new Int8Array(4096).fill(-1), BUD = [[0, 0.06, 0.7]]; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.4 * rnd(i), r = 0.3 + 0.1 * rnd(i * 3); BUD.push([cos(a) * (0.97 - r), sin(a) * (0.97 - r), r]); } BUD.push([-0.28, -0.24, 0.42], [0.26, -0.3, 0.34]);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const u = (x + 0.5) / 32 - 1, v = (y + 0.5) / 32 - 1; let top = -9; for (const [a, b, r] of BUD) { const X = u - a, Y = v - b, m = r * r - X * X - Y * Y; if (m > 0) { const z = sqrt(m) + r * 0.4 - b * 0.35; if (z > top) { top = z; LUMP[y * 64 + x] = max(0, min(9, round(9 * (0.3 + 0.5 * (-X * 0.5 - Y * 0.75 + sqrt(m) * 0.5) / r)))); } } } }
  let Z = new Float32Array(0), D = new Uint8Array(0);   // 모두가 번갈아 쓰는 깊이와 색 번호
  function solid(e, key, x0, y0, x1, y1, c, draw, ink = 1) {
    let r = e.m[key]; if (!r || r.tick !== e.tick) {
      const w = round((x1 - x0) * 2), h = round((y1 - y0) * 2); if (Z.length < w * h) { Z = new Float32Array(w * h); D = new Uint8Array(w * h); } Z.fill(-1e9, 0, w * h); D.fill(0, 0, w * h);
      let l = w, t = h, R = 0, b = 0; const grow = (a, y, A, Y) => { if (a < l) l = a; if (y < t) t = y; if (A > R) R = A; if (Y > b) b = Y; };
      // 꼭짓점 [gx, gy, z, u, v]. 점마다 f(u, v)가 색 번호(1부터, 0은 비움)를 정한다
      const tri = (p, q, s, f) => {
        const ax = (p[0] - x0) * 2, ay = (p[1] / 2 - p[2] - y0) * 2, bx = (q[0] - x0) * 2, by = (q[1] / 2 - q[2] - y0) * 2, cx = (s[0] - x0) * 2, cy = (s[1] / 2 - s[2] - y0) * 2, A = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (abs(A) < 0.01) return;
        const X0 = max(0, floor(min(ax, bx, cx))), X1 = min(w - 1, Math.ceil(max(ax, bx, cx))), Y0 = max(0, floor(min(ay, by, cy))), Y1 = min(h - 1, Math.ceil(max(ay, by, cy))); if (X0 > X1 || Y0 > Y1) return; grow(X0, Y0, X1 + 1, Y1 + 1);
        const da = p[1] + p[2] * 0.6, db = q[1] + q[2] * 0.6, dc = s[1] + s[2] * 0.6, ix = (cy - ay) / A, iy = -(cx - ax) / A, jx = -(by - ay) / A, jy = (bx - ax) / A;
        for (let Y = Y0; Y <= Y1; Y++) for (let X = X0, o = Y * w + X0, m = (X0 + 0.5 - ax) * ix + (Y + 0.5 - ay) * iy, n = (X0 + 0.5 - ax) * jx + (Y + 0.5 - ay) * jy; X <= X1; X++, o++, m += ix, n += jx) { if (m < -0.01 || n < -0.01 || m + n > 1.01) continue;
          const d = da + (db - da) * m + (dc - da) * n; if (d <= Z[o]) continue; const k = f(p[3] + (q[3] - p[3]) * m + (s[3] - p[3]) * n, p[4] + (q[4] - p[4]) * m + (s[4] - p[4]) * n); if (k) { Z[o] = d; D[o] = k; } }
      };
      // 공. k 색 번호, k2 아래쪽 그늘의 색. 밝은 점과 사이의 그늘은 js/dots.js가 늘려 둔 색(밝은 것은 +N, 어두운 것은 +2N)을 쓴다. fluff가 1이면 구름이나 연기처럼 겉이 몽글몽글하다
      const N = c.length * 3 < 256 ? c.length : 0, ball = (gx, gy, z, r, k, k2 = k, fluff = 0) => { const X = (gx - x0) * 2, Y = (gy / 2 - z - y0) * 2, q = r * 2, d = gy + z * 0.6 + r, a = max(0, floor(X - q)), A = min(w - 1, Math.ceil(X + q)), t = max(0, floor(Y - q)), T = min(h - 1, Math.ceil(Y + q)); if (a > A || t > T) return; grow(a, t, A + 1, T + 1); const lo = N && k <= N ? k + 2 * N : k2, hi = N && k <= N ? k + N : k, deep = N && k2 <= N ? k2 + 2 * N : k2, puffy = fluff && q > 5, Q = q * q;
        for (let y = t; y <= T; y++) for (let x = a, o = y * w + a; x <= A; x++, o++) { const u = x + 0.5 - X, v = y + 0.5 - Y, m = u * u + v * v; if (m > Q || d < Z[o]) continue; if (q < 3.2) { Z[o] = d; D[o] = v > q * 0.3 ? k2 : k; continue; }
          if (puffy) { const b = LUMP[(floor((u / q + 1) * 31.9) + floor((v / q + 1) * 31.9) * 64)]; if (b < 0) continue; const l = b / 9 - u / q * 0.16 - v / q * 0.5; Z[o] = d; D[o] = l > 0.86 ? hi : l > 0.36 ? k : l > 0.14 ? lo : l > -0.2 ? k2 : deep; continue; }
          const g = (-u * 0.42 - v * 0.62 + sqrt(Q - m) * 0.66) / q; Z[o] = d; D[o] = g > 0.93 ? hi : g > 0.42 ? k : g > 0.2 ? lo : m > Q * 0.8 && u > 0 && g > -0.35 && q > 8 ? lo : k2; } };
      const lit = (k) => N && k && k <= N ? k + N : k, dim = (k) => N && k && k <= N ? k + 2 * N : k;   // 같은 색의 밝은 것과 그늘진 것
      const raw = (f) => { grow(0, 0, w, h); f(D, Z, w, h); };   // 그림으로 만든 조각을 점마다 바로 적는다(drawn.js)
      const G = e.zoom; if (G) { const [g, cz] = G, m = (p) => [p[0] * g, p[1] * g, cz + (p[2] - cz) * g, p[3], p[4]]; draw({ tri: (p, q, s, f) => tri(m(p), m(q), m(s), f), ball: (x, y, z, r, ...a) => ball(x * g, y * g, cz + (z - cz) * g, r * g, ...a), lit, dim }); } else draw({ tri, ball, lit, dim, raw });   // 떨어지기 전에 작게 나타나 커진다(plunge)
      l = max(0, l - 1); t = max(0, t - 1); R = min(w, R + 1); b = min(h, b + 1); const W = max(0, R - l), V = max(0, b - t), d = r && r.d.length >= W * V ? r.d : new Uint8Array(W * V * 1.3 | 0); r = e.m[key] = { tick: e.tick, d, w: W, h: V, x: x0 + l / 2, y: y0 + t / 2 };
      for (let y = 0, o = 0; y < V; y++) for (let x = 0, i = (y + t) * w + l; x < W; x++, o++, i++) { let k = D[i]; if (!k && ink && ((x && D[i - 1]) || (x < W - 1 && D[i + 1]) || (y && D[i - w]) || (y < V - 1 && D[i + w]))) k = ink; d[o] = k; }   // 둘레에 짙은 줄을 두른다
    }
    if (r.w > 0) B.g.stamp(H(e.x) + r.x, H(e.y) + r.y, r.w, r.h, r.d, c);
  }

  /* ----- 파도 ----- */
  // 옆에서 본 모습 셋: 부풀어 오름 → 말림 → 덮침. 뒤쪽 바닥에서 마루를 넘어 입술 끝(TIP)까지, 다시 안쪽을 타고 앞쪽 바닥까지 [앞으로 나간 거리, 높이]
  const NV = 30, TIP = 0.6, curve = (L) => { const n = L.length - 1, at = (i) => L[max(0, min(n, i))]; return Array.from({ length: NV + 1 }, (_, j) => { const q = j / NV * n, i = min(n - 1, floor(q)), t = q - i, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); return [0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)); }); };
  const SHAPE = [[[-1.05, 0], [-0.75, 0.26], [-0.45, 0.6], [-0.15, 0.9], [0.05, 1], [0.18, 0.96], [0.26, 0.84], [0.28, 0.66], [0.32, 0.4], [0.45, 0.16], [0.72, 0]],
    [[-1.1, 0], [-0.78, 0.3], [-0.45, 0.68], [-0.1, 0.96], [0.24, 1.04], [0.56, 0.9], [0.78, 0.62], [0.46, 0.74], [0.18, 0.5], [0.24, 0.18], [0.74, 0]],
    [[-1.15, 0], [-0.8, 0.28], [-0.42, 0.62], [-0.02, 0.86], [0.4, 0.84], [0.8, 0.52], [1.06, 0.06], [0.74, 0.44], [0.3, 0.44], [0.34, 0.14], [0.86, 0]]].map(curve);
  // 파도 하나. (gx, gy) 마루의 자리, a 나아가는 쪽(바닥에서 잰 각도), W 마루의 반너비, h 높이, curl 0 부풂 ~ 1 말림 ~ 2 덮침, t 흐른 시간, taper 1이면 양 끝이 뾰족하게 모인다
  // 색 번호: 1 외곽선, 2 짙은 골, 3 그늘, 4 바탕, 5 밝은 곳, 6 비치는 빛, 7 거품의 그늘, 8 거품
  function billow(S, { gx, gy, a, W, h, curl, t, q = 0, bow = 0.5, taper = 0 }) {
    if (h < 2) return; const C = cos(a), N = sin(a), NU = 22, G = [];
    for (let i = 0; i <= NU; i++) { const s = i / NU * 2 - 1, e = (1 - s * s) ** 0.62, hh = h * e * (0.88 + 0.24 * nz(s * 30 + q * 9, t * 14 + q * 5)), c = cl((curl - abs(s) * 0.45) / 2) * 2, k = min(1, floor(c)), f = c - k, row = []; G.push(row);
      for (let j = 0; j <= NV; j++) { const A = SHAPE[k][j], Z = SHAPE[k + 1][j], p = (A[0] + (Z[0] - A[0]) * f) * (h * 0.35 * (1 - taper) + hh * (0.65 + 0.35 * taper)) - s * s * W * bow, z = max(0, A[1] + (Z[1] - A[1]) * f) * hh; row.push([gx + C * p - N * s * W, gy + N * p + C * s * W, z, s * W, j / NV]); } }
    const skin = (u, v) => { const wob = sin(v * 9 + q) * 1.6;
      if (v <= TIP) { const d = TIP - v, near = d < 0.27, rag = near ? nz(u * 5 + q * 7, 20 + t * 34) : 0, rag2 = near ? nz(u * 11 + 3, v * 60 - t * 90) : 0, foam = 0.03 + 0.15 * rag * rag + 0.05 * rag2; if (d < foam) return d > foam * 0.72 && rag2 < 0.5 ? 7 : 8;
        const n = nz((u + wob) * 6.5 + q * 11, v * 34 - t * 46), k = v / TIP; if (n > 0.74 && k > 0.35) return 6; if (n < 0.24) return k > 0.5 ? 3 : 2; if (d < foam + 0.035) return 6; const m = nz((u + wob) * 2.1 + 50, v * 26 - t * 30); return m > 0.6 - k * 0.14 ? 5 : m < 0.36 - k * 0.1 ? 3 : 4; }
      const k = (v - TIP) / (1 - TIP), n = nz((u - wob) * 7.5 + q * 5, v * 26 + t * 60), edge = 1 - 0.1 - 0.16 * nz(u * 6 + 9, t * 40); if (k > edge) return 8; if (k > edge - 0.05) return 7; return n > 0.7 ? k > 0.45 ? 6 : 4 : n > 0.54 ? k > 0.45 ? 4 : 3 : n < 0.3 ? 1 : k > 0.7 ? 4 : 2; };
    for (let j = NV - 1; j >= 0; j--) for (let i = 0; i < NU; i++) { const p = G[i][j], r = G[i + 1][j], s = G[i][j + 1], x = G[i + 1][j + 1]; S.tri(p, r, s, skin); S.tri(r, x, s, skin); }   // 앞쪽부터 찍어 가려질 점은 칠하지 않는다
    // 입술과 앞쪽 바닥의 몽글몽글한 거품
    const lip = round(NV * TIP); for (let i = 1; i < NU * 2; i++) { const g = G[i >> 1], g2 = G[min(NU, (i >> 1) + (i & 1))], z = 1 - abs(i / NU - 1), big = min(1, h / 40) * (0.35 + 0.65 * sqrt(z)), mid = (o) => [0, 1, 2].map(k => (g[o][k] + g2[o][k]) / 2);
      const w = rnd(i + q * 3 + floor(t * 12 + rnd(i)) * 0.7), [x, y, zz] = mid(lip); S.ball(x + C * w * 2, y + N * w * 2, zz + w * 2 - 1, (1.5 + 2.3 * w) * big, 8, 7); const v = rnd(i * 5 + q + floor(t * 10 + rnd(i * 3)) * 0.9), [X, Y, zy] = mid(NV); S.ball(X + C * v * 3, Y + N * v * 3, zy + 0.5, (1.6 + 2.4 * v) * big, 8, 7); }
    for (let i = 0; i < 26; i++) { const g = G[1 + floor(rnd(i * 3 + q) * (NU - 1))][lip], k = (t * (1.6 + rnd(i)) + rnd(i * 7)) % 1, d = k * h * 0.42 * (0.4 + rnd(i * 11)); S.ball(g[0] + C * d, g[1] + N * d, g[2] + sin(k * 3) * h * 0.1 * rnd(i * 13) - k * k * h * 0.25, 1.3 * (1 - k) + 0.3, 8); }   // 앞으로 흩날리는 물방울
  }

  /* ----- 물기둥과 물바닥 ----- */
  // 한 줄기: 밑이 굵고 끝이 뾰족하다. x2는 끝이 기운 거리, die 0~1이면 끝부터 부서져 흩어진다. 색 번호는 파도와 같다
  const spout = (S, gx, gy, x2, h, w, t, q, die) => { if (h < 2 || die >= 1) return; const n = 9, P = []; for (let i = 0; i <= n; i++) { const v = i / n, r = w * (1 - v) ** 0.75 * (0.85 + 0.3 * rnd(q + i)) + 0.3; P.push([[gx + x2 * v * (0.6 + 0.4 * v) - r, gy, h * v, -1, v], [gx + x2 * v * (0.6 + 0.4 * v) + r, gy, h * v, 1, v]]); }
    const skin = (u, v) => { const a = nz(u * w * 2.6 + q * 13, v * h * 0.9 - t * 130), b = nz(u * w * 5 + q * 7, v * h * 2.2 - t * 90); if (b < die * 1.15 + (abs(u) > 0.55 ? 0.22 * v : 0)) return 0; const k = v * 0.85 + (a - 0.5) * 1.3 + (abs(u) - 0.5) * 0.35; return k > 0.55 ? 8 : k > 0.44 ? 7 : k > 0.3 ? 6 : a > 0.52 ? 5 : a > 0.36 ? 4 : 3; };
    for (let i = 0; i < n; i++) { S.tri(P[i][0], P[i][1], P[i + 1][0], skin); S.tri(P[i][1], P[i + 1][0], P[i + 1][1], skin); } };
  // 솟구치는 물기둥 묶음. t 솟은 뒤 흐른 시간, R 퍼진 너비, h 높이, n 줄기 수, life 모두 무너지는 시간
  const geyser = (S, { gx = 0, gy = 0, t, R, h, n = 13, life = 0.8, q = 0 }) => { if (t <= 0 || t >= life * 1.5) return; mound(S, gx, gy, R * 0.42, 15 * (1 - seg(t, 0.1, life)), t, q);
    for (let i = 0; i < n; i++) { const u = rnd(i * 9 + q) * 2 - 1, k = t / (life * 0.7), H = h * 0.42 * (1 - abs(u) * 0.5) * sin(min(1, k) * 3.1416) ** 0.6; spout(S, gx + u * R * 0.3, gy + 7 + 5 * rnd(i), u * R * 0.5, H, 3.4, t + 1, q + i * 3 + 40, seg(k, 0.55, 1)); }   // 앞줄의 낮은 물줄기
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1, r = rnd(q + i * 3), d = abs(u) * 0.07 + r * 0.04, T = t - d; if (T <= 0) continue; const top = h * (1 - abs(u) * 0.62) * (0.62 + 0.5 * r), k = T / life, up = T < 0.1 ? (T / 0.1) ** 0.6 : 1 + 0.08 * sin(k * 3) - max(0, k - 0.25) ** 2 * 0.9; spout(S, gx + u * R * 0.3, gy + (rnd(q + i * 7) - 0.5) * R * 0.3 * (1 - abs(u)), u * R * (0.65 + 0.3 * k), top * max(0, up), (3.1 + 2.2 * r) * (1 - 0.3 * k), t, q + i, seg(k, 0.3, 1)); }
    for (let i = 0; i < n * 7; i++) { const a = rnd(q + i * 5) * 6.283, v = (0.25 + rnd(i * 3 + q)) * R * 1.25, U = h * (1.6 + 2.4 * rnd(i * 7 + q)), z = U * t - h * 3.1 * t * t; if (z < 0) continue; const s = (0.5 + 1.5 * rnd(i * 11)) * (1 - seg(t, life * 0.6, life * 1.5) * 0.7); S.ball(gx + cos(a) * v * t / life, gy + sin(a) * v * t / life, z, s, i % 3 ? 8 : 6, i % 3 ? 7 : 4); }   // 튀어 오른 방울
  };
  // 밑동의 거품 둔덕까지 더해 바닥과 이어지게 한다
  const mound = (S, gx, gy, R, h, t, q) => { for (let i = 0; i < 46; i++) { const a = rnd(i * 3 + q) * 6.283, r = R * sqrt(rnd(i * 5 + q)), z = h * (1 - r / R) * rnd(i * 7), s = (1.5 + 3 * rnd(i * 11 + floor(t * 12 + rnd(i)))) * min(1, h / 8); S.ball(gx + cos(a) * r, gy + sin(a) * r, z, s, i % 4 ? 8 : 6, i % 4 ? 7 : 5); } };
  // 바닷속에서 솟아 내리치는 고래 꼬리. 색 번호 9~11은 고래의 몸(짙은 데부터). h 솟은 높이, w 지느러미의 반너비, slap 내리친 정도
  const fluke = (S, { gx = 0, gy = 0, h, w, slap = 0, t, o = true }) => { if (h < 3 || !o) return; const N = 16, V = 12, G = [], F = 72, low = F - h;   // low: 아직 물에 잠긴 만큼
    for (let j = 0; j <= V; j++) { const row = []; G.push(row); for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, v = j / V, bend = slap * max(0, v - 0.2), z = F * v * (1 - slap * 0.75 * v) - low - abs(u) ** 2 * (4 + 7 * sin(t * 7)) * (v > 0.6 ? 1 : 0.4); row.push([gx + u * w * (1 + bend * 0.25), gy + bend * 46, max(-1, z), u, z < 0 ? -1 : v]); } }
    const skin = (u, v) => { if (v < 0) return 0; const a = abs(u), stem = 0.24 - 0.2 * v, top = 0.9 - 0.05 * nz(u * 40 + 11, 7) * min(1, a * 3) + 0.1 * sin(3.1416 * min(1, a * 1.15)) - 0.13 * max(0, 1 - a / 0.13) - 0.05 * a, bot = 0.55 + 0.34 * a ** 1.1, fin = v < top && v > bot && a < 0.97, body = v < 0.78 && a < stem; if (!fin && !body) return 0;
      const n = nz(u * 26 + 9, v * 30); if (fin && top - v < 0.022 + 0.02 * n) return 6; const spot = nz(u * 60 + 30, v * 44); if (fin && spot > 0.79) return a > 0.4 ? 7 : 6; if (fin && abs(nz(u * 22 + 70, v * 30) - 0.5) < 0.016) return 6; if (body && !fin) return u < -stem * 0.55 ? 11 : u > stem * 0.3 ? 9 : n > 0.66 ? 11 : 10; const rib = nz(u * 34 + 50, v * 7); return v - bot < 0.045 ? 9 : v - bot < 0.07 ? 3 : n > 0.8 && top - v < 0.14 ? 7 : rib > 0.62 ? 3 : rib > 0.45 ? 11 : 10; };
    for (let j = 0; j < V; j++) for (let i = 0; i < N; i++) { const p = G[j][i], q = G[j][i + 1], r = G[j + 1][i], s = G[j + 1][i + 1]; if (p[4] < 0) continue; S.tri(p, q, r, skin); S.tri(q, r, s, skin); }
    mound(S, gx, gy + 3, 13, 5, t, 3); for (let i = 0; i < 24; i++) { const k = (t * 1.9 + rnd(i)) % 1, u = rnd(i * 5) * 2 - 1, z = (h * 0.85 - abs(u) * 8) * (1 - k * k); S.ball(gx + u * w, gy + 2, z, 1.2 * (1 - k * 0.5), 8, 6); } };
  // 끝이 둥근 얼룩. nz보다 매끈해서 굵은 물결 줄에 쓴다
  const SM = new Float32Array(16384), base = () => { for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { let v = 0; for (const [n, w] of [[8, 0.72], [16, 0.28]]) { const X = x / 128 * n, Y = y / 128 * n, i = floor(X), j = floor(Y), a = X - i, b = Y - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b), R = (i, j) => rnd((i % n) * 31.7 + (j % n) * 77.3 + n * 5); v += w * ((R(i, j) * (1 - p) + R(i + 1, j) * p) * (1 - q) + (R(i, j + 1) * (1 - p) + R(i + 1, j + 1) * p) * q); } SM[y << 7 | x] = v; } };
  let FI = null;   // 네 배로 촘촘히 펴 둔 것(처음 쓸 때 한 번). 점마다 사이를 계산하지 않아 가볍다
  const fill = () => { base(); FI = new Float32Array(262144); for (let Y = 0; Y < 512; Y++) { const j = Y >> 2, b = (Y & 3) / 4, r = j << 7, s = (j + 1 & 127) << 7; for (let X = 0; X < 512; X++) { const k = X >> 2, a = (X & 3) / 4, l = k + 1 & 127; FI[Y << 9 | X] = (SM[r | k] * (1 - a) + SM[r | l] * a) * (1 - b) + (SM[s | k] * (1 - a) + SM[s | l] * a) * b; } } };
  const sm = (x, y) => FI[(y * 4 & 511) << 9 | (x * 4 & 511)];
  // 일렁이는 물바닥: 짙은 물 위로 흰 물결 줄이 그물처럼 흐른다. gone이 커지면 물이 먼저 마르고 줄만 남았다가 끊어진다. c: [짙은 물, 물, 밝은 물, 옅은 줄, 흰 줄]
  const net = (e, key, r, c, time, gone = 0, o = 0.82) => { if (r < 2 || gone >= 1) return; if (!FI) fill(); al(o); const I = [0.1, 0.3, 0.5, 0.7, 0.9], dry = gone * 1.6 - 0.1, W = 0.032 * (1 - gone * 0.75); field(e, key, e.x, e.y, -r * 1.06, -r * 0.53, r * 1.06, r * 0.53, c, (u, v) => { const p = hypot(u, v * 2) / r; if (p > 1.05) return 0; const n = sm(u * 1.1 + e.q * 9, v * 2.2), edge = p + (n - 0.5) * 0.5; if (edge > 0.9) return 0;
      const x = u * 0.95 + sin(v * 0.22 + time * 2.2) * 2.4, y = v * 2 + sin(u * 0.13 - time * 1.7) * 2.4, m = sm(x + time * 5, y), k = sm(x * 0.8 + 70, y * 0.8 - time * 6); if (edge > 0.875) return gone < 0.3 ? I[4] : 0; if (n > gone * 0.8) { if (abs(m - 0.5) < W) return I[4]; if (abs(k - 0.5) < W * 0.8) return I[3]; }
      return gone > 0 && sm(u * 0.9 + 60, v * 1.8 + e.q) < dry ? 0 : m > 0.6 ? I[2] : k < 0.42 ? I[0] : I[1]; }, 0); al(1); };

  /* ----- 줄기와 바위 ----- */
  // 길을 따라 휘는 통통한 줄기. P(v) => [gx, gy, z], W(v) 반너비. 색은 skin(u 가로 -1~1, v 길이 0~1)
  const limb = (S, n, P, W, skin) => { const R = []; for (let i = 0; i <= n; i++) { const v = i / n, a = P(max(0, v - 0.02)), b = P(min(1, v + 0.02)), p = P(v), dx = b[0] - a[0], dy = (b[1] - a[1]) / 2 - (b[2] - a[2]), L = hypot(dx, dy) || 1, w = W(v), row = []; for (const u of [-1, -0.5, 0, 0.5, 1]) row.push([p[0] - dy / L * w * u, p[1] + sqrt(1 - u * u) * w, p[2] - dx / L * w * u + sqrt(1 - u * u) * w * 0.5, u, v]); R.push(row); }
    for (let i = n - 1; i >= 0; i--) for (let j = 0; j < 4; j++) { const a = R[i][j], b = R[i][j + 1], c = R[i + 1][j], d = R[i + 1][j + 1]; S.tri(a, b, c, skin); S.tri(b, c, d, skin); } };
  // 모난 기둥 한 토막. 색 번호는 spirits.js의 CRAG이고, M을 주면 그 번호를 M의 번호로 바꿔 쓴다. z0~z1 높이, r0~r1 반지름, [lx, ly] 높이 1마다 기우는 거리, [ox, oy, oz] 옮긴 거리. 바닥 아래는 그리지 않는다
  const LIT = [-0.93, 0.36];   // 왼쪽 앞에서 오는 빛
  // 면마다 모서리가 밝고 깨진 줄과 층이 지나며, 윗모서리는 떨어져 나가 한 번 더 꺾인다. M.ice가 켜져 있으면 얼음처럼 비스듬한 빛줄기만 지난다
  const block = (S, x, y, z0, z1, r0, r1, lx, ly, q, [ox, oy, oz], top, glow, M) => { const n = 6, H = z1 - z0, keen = top || r1 < r0 * 0.3, ice = M && M.ice, at = (i, z, r, j) => { const a = (i % n + 0.5 * rnd(q + i % n)) / n * TAU + q, k = r * (0.82 + 0.36 * rnd(q * 3 + i % n)) * (j ? 0.9 + 0.2 * rnd(q * 7 + i % n + j * 11) : 1); return [x + ox + lx * z + cos(a) * k, y + oy + ly * z + sin(a) * k, z + oz]; }, cut = (i) => top ? (rnd(q + i % n * 5) - 0.5) * r0 * 0.9 + cos(i / n * TAU + q) * r1 * 0.5 : 0;
    const L = [[z0, r0, 0]]; if (H > 9) L.push([z0 + H * 0.46, r0 + (r1 - r0) * 0.4, 1]); if (!keen) { const c = min(r1 * 0.34, H * 0.18); L.push([z1 - c, r0 + (r1 - r0) * (1 - c / H), 2], [z1, r1 * 0.74, 3]); } else L.push([z1, r1, 0]);
    const G = L.map(([z, r, j], k) => Array.from({ length: n + 1 }, (_, i) => { const p = at(i, z, r, j); if (k === L.length - 1) p[2] += cut(i); else if (k) p[2] += (rnd(q * 5 + i % n + k * 3) - 0.5) * min(3, H * 0.14); return p; })), C = G[G.length - 1], V = (p, u) => [p[0], p[1], p[2], u, p[2] - oz - z0], base = z0 + oz;
    for (let j = 0; j < G.length - 1; j++) for (let i = 0; i < n; i++) { const A = G[j], D = G[j + 1], mx = A[i][1] - A[i + 1][1], my = A[i + 1][0] - A[i][0], W = hypot(mx, my) || 1, l = -(mx * LIT[0] + my * LIT[1]) / W + (rnd(q + i * 3 + j * 7) - 0.5) * 0.24 + (!keen && j === G.length - 2 ? 0.5 : 0), b = l > 0.72 ? 6 : l > 0.35 ? 5 : l > -0.1 ? 4 : l > -0.55 ? 3 : 2, w = max(3, W), R = rnd(q * 11 + i * 5 + j * 13), R1 = rnd(q * 3 + i * 17 + j);
      const paint = (u, v) => { if (v + base < 0) return 0; const m = nz(u * 16 + q * 7 + i * 9, v * 1.5 + q * 5), c = nz(u * 9 + i * 13 + q, v * 0.8 + 40); if (glow > 0 && abs(c - 0.5) < 0.028 * glow) return 11; if (top === 2) return u < 0.1 || m > 0.86 ? 13 : b > 4 ? 13 : b > 3 ? 11 : 12; const d = u * w; if (d < 0.75) return min(6, b + 1); if (ice) { const g = d * 0.11 + v * 0.055 + q + i * 0.37, f = g - floor(g); return f < 0.16 ? min(6, b + 1) : f > 0.2 && f < 0.26 ? min(6, b + 1) : f > 0.72 ? max(2, b - 1) : b; }
        if (w - d < 0.6 || v + base < 1.1) return max(2, b - 1); if (R > 0.45) { const z = v * 0.28 + q, k = d - w * (0.28 + 0.5 * R1) - (abs(z - floor(z) - 0.5) * 4 - 1) * (1 + R1) - v * 0.1 * (R - 0.7); if (abs(k) < 0.42) return 2; if (k > 0 && k < 1) return min(6, b + 1); }
        const y = v * 0.11 + d * 0.035 * (R - 0.5) + m * 0.35 + q, s = y - floor(y); return s < 0.09 ? max(2, b - 1) : s < 0.17 ? min(6, b + 1) : s < 0.5 && R > 0.6 ? max(2, b - (m < 0.5 ? 1 : 0)) : m > 0.82 ? min(6, b + 1) : b; };
      const skin = M ? (u, v) => M[paint(u, v)] : paint; S.tri(V(A[i], 0), V(A[i + 1], 1), V(D[i], 0), skin); S.tri(V(A[i + 1], 1), V(D[i], 0), V(D[i + 1], 1), skin); }
    const m = [0, 0, 0]; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) m[k] += C[i][k] / n; const T = (p, u, v) => [p[0], p[1], p[2], u, v], cap0 = (u, v) => top === 2 ? 13 : top ? nz(u * 21 + q * 9, v * 9 + u * 30) > 0.42 ? 8 : 7 : v < 0.2 || nz(u * 15 + q, v * 9) > 0.56 ? 6 : 5, cap = M ? (u, v) => M[cap0(u, v)] : cap0; if (m[2] > 0) for (let i = 0; i < n; i++) S.tri(T(C[i], 0, 0), T(C[i + 1], 1, 0), T(m, 0.5, 1), cap); };
  // 위에서 떨어지는 장면을 느리게 나타났다가 빨라지게 바꾼다. 장면의 음수 시각을 DIVE초로 늘려 처음은 느린 그림처럼, 끝은 빠르게 흘린다. 멀리 있을 때는 작고(far배) 다가올수록 커진다. cz는 그때의 가운데 높이(0이면 크기를 바꾸지 않는다): 화면은 캐릭터 위로 100쯤까지만 보이니 머뭇거리는 동안 그 안에 있게 낮게 둔다
  // 장면이 스스로 K.dive로 떨어지면 own을 1로 둔다. 이 부품이 있는 스킬은 js/game.js가 DIVE초 뒤에 피해를 준다
  const plunge = ({ parts }, cz = 45, own = 0, far = 0.42) => { const P = parts.a, d0 = -P.from({ of: 1 }); return { parts: { a: { ...P, dive: DIVE, from: () => -DIVE, draw: (e, t) => { if (t >= 0) { e.zoom = null; return P.draw(e, t); } const k = cl(1 + t / DIVE); e.zoom = cz ? [(far + (1 - far) * k ** 3) * (0.2 + 0.8 * (1 - (1 - min(1, k / 0.35)) ** 3)), cz] : null; P.draw(e, own ? t : -d0 * (1 - k ** 3)); e.zoom = null; } } } }; };
  const F = forms(K, { limb }), M = flesh(K, { limb, ...F }), W = works(K, { limb, ...F });
  return { plunge, solid, billow, geyser, net, fluke, mound, limb, block, ...F, ...beasts(K, { limb, ...F }), ...birds(K, { limb, ...F }), ...M, ...arms(K, { limb, ...F, ...M }), works: W };
};
