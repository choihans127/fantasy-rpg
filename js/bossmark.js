// 보스와 지역 보스를 일반 몬스터와 한눈에 구별하게 하는 것: 몸을 따라 빛나는 테두리, 등 뒤로 피어오르는 기운, 머리 위의 문장.
// 바닥에는 아무것도 두지 않는다. 바닥의 원은 보스 기술의 예고이니 헷갈리지 않게 한다
import { onLost } from './lost.js';
import { drawRim } from './sprites.js';

// 보스는 금빛, 지역 보스(던전, 탑, 레이드의 보스도)는 보랏빛. 붉은색은 위험 예고의 색이라 쓰지 않는다
// rim: 테두리의 안쪽과 바깥쪽 색과 두께(그림의 점), mist: 기운의 어두운 색부터 밝은 색까지, n: 기운의 수, r: 크기
const LOOK = [null, { rim: ['#ffd24a', '#ffb020', 2, 4], mist: ['#a8641a', '#f0a830', '#ffe690'], n: 8, r: 3.5 }, { rim: ['#f6c8ff', '#b444ff', 2, 6], mist: ['#4a1a90', '#9a3cf0', '#eab0ff'], n: 18, r: 6 }];
// 머리 위의 문장. 몸과 같은 크기의 점(한 칸에 D개)으로 찍는다. 조각을 뒤에서부터 겹치고, 조각마다 면의 방향을 알려 주면 빛에 따라 색을 고른다.
// 좌표는 칸이고 가운데가 x 0, 위가 y 0이다. 왼쪽과 오른쪽이 같으니 오른쪽만 적는다
const D = 4, GOLD = ['#4a2608', '#7a430e', '#a86618', '#cf8c24', '#eeb43a', '#fbd468', '#fff4bc'], DIM = ['#341a08', '#54300c', '#744410', '#8f5a16', '#a86f20', '#bd842c', '#d09a3c'], GEM = ['#4c0a34', '#7c1450', '#b02468', '#dc4490', '#ff7ac0', '#ffb4de', '#ffffff'], VOID = ['#1c100a'];
const oval = (cx, cy, rx, ry, pal) => (x, y) => { const u = (x - cx) / rx, v = (y - cy) / ry; return u * u + v * v < 1 && [u, v, pal]; };
const horn = (a, b, c, r) => (x, y) => { let m = 9, o = null; for (let i = 0; i <= 40; i++) { const t = i / 40, q = 1 - t, R = r * (1 - t ** 1.6) + 0.14, u = (x - q * q * a[0] - 2 * q * t * b[0] - t * t * c[0]) / R, v = (y - q * q * a[1] - 2 * q * t * b[1] - t * t * c[1]) / R, d = Math.hypot(u, v); if (d < 1 && d < m) { m = d; o = [u, v, GOLD, t < 0.75 && (t * 9 + 0.4) % 1 < 0.22 ? -1.6 : 0]; } } return o; };
// 위로 솟은 갈래: 가운데 모서리를 사이에 두고 밝은 면과 어두운 면으로 나뉜다
const spike = (cx, w, top, bot, pal) => (x, y) => { const k = (y - top) / (bot - top), d = (x - cx) / w; return k > 0 && k < 1 && Math.abs(d) < k ** 1.5 * 0.9 + 0.1 && [d < 0 ? -0.35 : 0.55, 0.05, pal, Math.abs(Math.abs(d) - k ** 1.5 * 0.9) < 0.14 ? 1 : 0]; };
const hull = (x) => 1.3 * (1 - (x / 11) ** 2);   // 왕관의 띠가 둥글게 휜 정도
const CREST = [null,
  { w: 21, h: 15, parts: [   // 보스: 뿔 달린 투구
    horn([4.2, 6.4], [9.6, 7.4], [8.7, 0.5], 1.9), oval(0, 7.4, 5.6, 5.8, GOLD),
    (x, y) => y > 7 && y < 13.6 - Math.max(0, x - 3.4) * 1.5 && x < 5.3 && x > 0.7 && [x / 6, 0.12, GOLD],
    (x, y) => { const q = y - 6.2 - hull(x * 2) * 0.6; return q > -0.9 && q < 0.7 && x < 5.7 && [x / 6.4, q * 0.7 - 0.25, GOLD, (x + 0.25) % 1.9 < 0.5 && Math.abs(q + 0.1) < 0.28 ? 2 : 0]; },   // 이마의 띠와 못
    (x, y) => x > 1.1 && x < 4.3 && y > 8.2 + (4.3 - x) * 0.28 && y < 10.1 - (x - 1.1) * 0.12 && [0, 0, VOID], oval(2.6, 9.4, 0.5, 0.42, ['#ffe690']),
    (x, y) => x < 0.7 && y > 10.4 && y < 14 && [0, 0, VOID], (x, y) => x > 1.6 && x < 4 && y > 11.1 && y < 12.9 && x * 1.25 % 1 < 0.42 && [0, 0, VOID],
    spike(0, 1.15, 0.6, 7, GOLD), (x, y) => x < 0.85 && y > 6.4 && y < 11.6 - x && [x < 0.4 ? -0.3 : 0.5, 0, GOLD], oval(0, 6.5, 1.15, 1.3, GEM)] },
  { w: 27, h: 18, parts: [   // 지역 보스: 보석 박힌 왕관
    spike(3.4, 1.8, 5.2, 13, DIM), spike(8.6, 1.7, 5.8, 13, DIM),
    spike(11, 2.6, 3.6, 15, GOLD), spike(6.1, 2.9, 4, 15, GOLD), spike(0, 3.3, 1.6, 15, GOLD),
    (x, y) => { const q = y - 10.4 - hull(x) - Math.abs(Math.sin(x * 0.56)) * -1.2; return x < 11.4 && q > 0 && y < 15 && [x / 12, -0.1, GOLD, q < 0.35 ? 1.5 : 0]; },
    (x, y) => { const q = y - 12.9 - hull(x); return x < 11.8 && q > 0 && q < 3 && [x / 12.5, q < 0.6 || q > 2.4 ? -0.3 : 0.35, GOLD, q < 0.6 || q > 2.4 ? 0.8 : -0.8]; },
    ...[3.9, 6.7, 9.5].map((x, i) => oval(x, 14.4 + hull(x), i === 1 ? 0.95 : 0.6, i === 1 ? 0.8 : 0.6, i === 1 ? GEM : GOLD)),
    oval(11, 3.1, 1.05, 1.05, GOLD), oval(6.1, 3.5, 1.1, 1.1, GEM), oval(0, 1.7, 1.35, 1.35, GOLD),
    oval(0, 12.6, 2.9, 3.3, GOLD), oval(0, 12.6, 2.15, 2.55, GEM)] },
];
const art = [], wisps = [], FR = 12, H = (v) => Math.round(v * 2) / 2, mk = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
onLost(() => { art.length = wisps.length = 0; });
function crest(b) {
  if (art[b]) return art[b]; const { w, h, parts } = CREST[b], n = (w + 1) * D, m = (h + 1) * D, c = mk(n, m), g = c.getContext('2d'), id = new Int8Array(n * m).fill(-1), at = (i, j) => i < 0 || j < 0 || i >= n || j >= m ? -1 : id[j * n + i], put = (i, j, col) => { g.fillStyle = col; g.fillRect(i, j, 1, 1); }, col = [];
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const X = (i + 0.5 - n / 2) / D, y = (j + 0.5) / D - 0.5, s = X < 0 ? -1 : 1;
    for (let k = parts.length; k--;) { const o = parts[k](Math.abs(X), y); if (!o) continue; const u = o[0] * s, v = o[1], l = Math.sqrt(Math.max(0, 1 - u * u - v * v)) * 0.62 - u * 0.42 - v * 0.66; id[j * n + i] = k; col[j * n + i] = [o[2], 1 + l * 5 + (o[3] || 0)]; break; } }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const k = at(i, j);
    if (k >= 0) { const [pal, q] = col[j * n + i], hid = at(i, j - 1) > k || at(i - 1, j) > k || at(i + 1, j) > k; put(i, j, pal[Math.max(0, Math.min(pal.length - 1, Math.round(q) - (hid ? 2 : 0)))]); }   // 앞 조각에 가려지는 가장자리는 어둡게
    else { let near = false; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y < 6 && at(i + x, j + y) >= 0) near = true; if (near) put(i, j, '#1c100a'); } }   // 몸과 같은 굵은 외곽선
  return art[b] = c;
}
// 기운 한 줄기가 피어올라 가늘어지며 사라지는 장면 12장. 미리 그려 두고 옮기기만 한다
function wisp(b) {
  if (wisps[b]) return wisps[b]; const { mist, r } = LOOK[b], w = Math.ceil(r * 4) + 2, h = Math.ceil(r * 9), c = mk(w * FR, h), g = c.getContext('2d');
  for (let f = 0; f < FR; f++) { const k = (f + 0.5) / FR, R = r * 2 * Math.min(1, 0.45 + k * 2) * (1 - k * k * 0.85), L = R * 2.6;
    mist.forEach((col, j) => { const q = R * (1 - j * 0.3), l = L * (1 - j * 0.26); g.fillStyle = col; g.globalAlpha = [0.55, 0.7, 0.9][j] * (1 - k ** 3);
      for (let y = 0; y < l + q; y++) { const u = y < q ? Math.sqrt(1 - (1 - y / q) ** 2) : 1 - ((y - q) / l) ** 1.3, m = Math.round(q * u), X = f * w + w / 2 + Math.round(Math.sin(y * 0.28 + f * 0.7) * (y / (l + q)) * r * 0.7); if (m > 0) { g.clearRect(X - m, h - 1 - y - j * 2, m * 2, 1); g.fillRect(X - m, h - 1 - y - j * 2, m * 2, 1); } } }); }
  return wisps[b] = { c, w, h };
}
// 몸보다 먼저 그린다. (x, y): 발밑, h: 머리 높이, t: 시간
export function bossBack(ctx, b, key, st, x, y, flip, h, t) {
  const L = LOOK[b], W = wisp(b), a0 = ctx.globalAlpha, w = h * 0.4;
  for (let i = 0; i < L.n; i++) {   // 몸 둘레에서 피어오르는 기운. 가운데일수록 높이 오른다
    const k = (t * 0.55 + i * 0.618) % 1, s = (i / (L.n - 1) - 0.5) * 2, X = x + s * w * (1 - k * 0.3) + Math.sin(t * 1.7 + i * 2.1) * 1.5, Y = y + 1 - h * (0.05 + k * (1 - s * s * 0.55));
    ctx.drawImage(W.c, (k * FR | 0) * W.w, 0, W.w, W.h, H(X - W.w / 4), H(Y - W.h / 2), W.w / 2, W.h / 2);
  }
  ctx.globalAlpha = 0.85 + 0.15 * Math.sin(t * 3.2); drawRim(ctx, key, st, x, y, flip, ...L.rim); ctx.globalAlpha = a0;
}
// 몸을 그린 다음에 그린다. top: 머리 끝
export function bossCrest(ctx, b, x, top, t) {
  const c = crest(b); ctx.drawImage(c, Math.round((x - c.width / D / 2) * D) / D, Math.round((top - c.height / D - 1.5 + Math.sin(t * 2.4)) * D) / D, c.width / D, c.height / D);
}
