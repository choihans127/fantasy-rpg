// 두목과 지역 보스를 일반 몬스터와 한눈에 구별하게 하는 것: 몸을 따라 빛나는 테두리, 등 뒤로 피어오르는 기운, 머리 위의 문장.
// 바닥에는 아무것도 두지 않는다. 바닥의 원은 보스 기술의 예고이니 헷갈리지 않게 한다
import { onLost } from './lost.js';
import { drawRim } from './sprites.js';

// 두목은 금빛, 지역 보스(던전, 탑, 레이드의 보스도)는 보랏빛. 붉은색은 위험 예고의 색이라 쓰지 않는다
// rim: 테두리의 안쪽과 바깥쪽 색과 두께(그림의 점), mist: 기운의 어두운 색부터 밝은 색까지, n: 기운의 수, r: 크기
const LOOK = [null, { rim: ['#ffd24a', '#ffb020', 2, 4], mist: ['#a8641a', '#f0a830', '#ffe690'], n: 8, r: 3.5 }, { rim: ['#f6c8ff', '#b444ff', 2, 6], mist: ['#4a1a90', '#9a3cf0', '#eab0ff'], n: 18, r: 6 }];
// 머리 위의 문장. 왼쪽 절반과 가운데 줄만 적고 오른쪽은 뒤집어 쓴다. 한 글자가 한 점(0.5칸)이다: k 외곽선, 1~4 어두운 금에서 밝은 금, r·p 보석, w 빛
const INK = { k: '#1c100a', 1: '#8a4f12', 2: '#c98a22', 3: '#f6c044', 4: '#fff0a8', r: '#b02468', p: '#ff7ac0', w: '#ffffff' };
const CREST = [null,
  ['kk........', 'k4k.......', 'k34k...kkk', 'k334k.k344', '.k334kk334', '.k23343333', '..kk233333', '....k23333', '....k2kk33', '....k2kwk3', '....k2kkk3', '....k12333', '.....k1k2k', '......kkkk'],   // 두목: 뿔 달린 투구
  ['.............k', '............kw', '............kw', '.kk........k34', 'k44k..kk...k34', 'k34k.k44k.k334', '.k3k.k34k.k334', '.k33k.k3k.k333', '.k334kk33k3333', '..k33343343kkk', '..k2333333krpp', '..k23kk33krppw', '..k2kpwk3krrpp', '..k23kk333krrp', '..k122222222kk', '..k11111122222', '...kkkkkkkkkkk'],   // 지역 보스: 보석 박힌 왕관
].map(R => R && R.map(r => r + [...r.slice(0, -1)].reverse().join('')));
const art = [], wisps = [], FR = 12, H = (v) => Math.round(v * 2) / 2, mk = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
onLost(() => { art.length = wisps.length = 0; });
function crest(b) {
  if (art[b]) return art[b]; const R = CREST[b], c = mk(R[0].length, R.length), g = c.getContext('2d');
  R.forEach((r, j) => [...r].forEach((k, i) => { if (INK[k]) { g.fillStyle = INK[k]; g.fillRect(i, j, 1, 1); } })); return art[b] = c;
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
  const c = crest(b); ctx.drawImage(c, Math.round(x - c.width / 2), H(top - c.height - 2 + Math.sin(t * 2.4)));
}
