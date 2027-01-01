// 화면의 도트 조각(나무판, 양피지, 버튼, 메뉴 아이콘): node tools/sprites/ui.mjs  → img/ui/*.png
// css/wood.css가 border-image와 바탕으로 쓴다. 도트 한 점을 K배로 키워 저장하고, 화면에서는 한 점이 2px로 보인다.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { png } from './engine.mjs';
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../img/ui'), K = 4;
const hex = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)).concat(c.length > 7 ? parseInt(c.slice(7, 9), 16) : 255);
let seed = 1; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), one = (l) => l[int(0, l.length - 1)];
class Pad {
  constructor(w, h, fill) { this.w = w; this.h = h; this.d = Buffer.alloc(w * h * 4); if (fill) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) this.set(x, y, fill); }
  set(x, y, c) { this.d.set(typeof c === 'string' ? hex(c) : c, (y * this.w + x) * 4); }
  add(x, y, k) { x = (x % this.w + this.w) % this.w; y = (y % this.h + this.h) % this.h; const i = (y * this.w + x) * 4; for (let j = 0; j < 3; j++) this.d[i + j] = Math.max(0, Math.min(255, this.d[i + j] + k)); }
  save(name) { const W = this.w * K, H = this.h * K, o = Buffer.alloc(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) this.d.copy(o, (y * W + x) * 4, ((y / K | 0) * this.w + (x / K | 0)) * 4, ((y / K | 0) * this.w + (x / K | 0)) * 4 + 4); fs.writeFileSync(`${out}/${name}.png`, png(W, H, o)); }
}
// 아홉 조각 테두리. rings: 바깥부터의 색, [밝은 쪽, 어두운 쪽]이면 빛이 왼쪽 위에서 온다. cut: 모서리를 깎는 점 수, tex: [시작, 끝, 확률, 밝기들] 나뭇결
function frame(n, rings, fill, { cut = 1, tex, low } = {}) {
  const p = new Pad(n, n); seed = n * 77 + rings.length;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const ex = Math.min(x, n - 1 - x), ey = Math.min(y, n - 1 - y), d = Math.min(ex, ey); if (ex + ey < cut) continue;
    const c = d < rings.length ? rings[d] : fill, lit = Math.min(x, y) === d && n - 1 - y !== d && !(n - 1 - x === d && y > d);
    p.set(x, y, cut > 1 && ex + ey === cut ? rings[0] : Array.isArray(c) ? c[lit ? 0 : 1] : c);
    if (tex && d >= tex[0] && d < tex[1] && rnd() < tex[2]) p.add(x, y, one(tex[3]));
  }
  if (low) for (let x = 2; x < n - 2; x++) p.set(x, n - 3, low);   // 버튼 아래쪽의 두께
  return p;
}
function ring(N, cols, fill) {
  const p = new Pad(N, N), c = (N - 1) / 2;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const d = N / 2 - Math.hypot(x - c, y - c); if (d < -0.15) continue; const v = cols[Math.floor(d + 0.15)] ?? fill; p.set(x, y, Array.isArray(v) ? v[x + y < N - 1 ? 0 : 1] : v); }
  return p;
}
const INK = '#24140c', EDGE = ['#c08a52', '#5e3a1f'];
fs.mkdirSync(out, { recursive: true });
/* ----- 바탕: 이어 붙여도 티가 나지 않는 결 ----- */
{ seed = 11; const p = new Pad(96, 96, '#e2cb98');
  for (let i = 0; i < 26; i++) { const cx = int(0, 95), cy = int(0, 95), R = int(3, 9), k = one([-5, -4, 4, 5]); for (let y = -R; y <= R; y++) for (let x = -R * 2; x <= R * 2; x++) { const q = x * x / 4 + y * y; if (q < R * R && !((x + y) % 2 && q > (R - 2) ** 2)) p.add(cx + x, cy + y, k); } }
  for (let i = 0; i < 90; i++) { const x = int(0, 95), y = int(0, 95), k = one([-16, -10, 10]), n = int(1, 4); for (let j = 0; j < n; j++) p.add(x + j, y, k); }
  p.save('parch'); }
{ seed = 23; const p = new Pad(96, 64, '#7a4d2b');
  for (let y = 0; y < 64; y++) if (y % 16 < 2) for (let x = 0; x < 96; x++) p.add(x, y, y % 16 ? 16 : -46);
  for (let i = 0; i < 70; i++) { const x = int(0, 95), y = int(0, 63), k = one([-14, -9, 9]), n = int(4, 20); if (y % 16 > 1) for (let j = 0; j < n; j++) p.add(x + j, y, k); }
  for (let s = 0; s < 64; s += 16) { const x = int(0, 95); for (let y = 1; y < 16; y++) p.add(x, s + y, -40); for (const o of [-3, 3]) { p.add(x + o, s + 4, -50); p.add(x + o, s + 12, -50); } }
  p.save('wood'); }
/* ----- 창: 나무 틀에 쇠 모서리, 안은 양피지 ----- */
{ const p = frame(36, [INK, EDGE, '#8d5b33', '#85552f', '#6d4425', INK, '#b79a62'], '#00000000', { tex: [2, 5, 0.3, [-12, 10]] });
  for (const cx of [0, 1]) for (const cy of [0, 1]) {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      if (x + y < 1 || (x > 4 && y > 4)) continue;
      const line = !x || !y || x === 7 || y === 7 || (x === 4 && y > 4) || (y === 4 && x > 4); p.set(cx ? 35 - x : x, cy ? 35 - y : y, line ? '#1b1a1f' : (x === 1 && !cx) || (y === 1 && !cy) ? '#9aa0a8' : '#6c7079');
    }
    const X = cx ? 32 : 2, Y = cy ? 32 : 2; p.set(X, Y, '#e6e9ec'); p.set(X + 1, Y, '#8a9098'); p.set(X, Y + 1, '#8a9098'); p.set(X + 1, Y + 1, '#3a3c44');
  }
  p.save('panel'); }
frame(20, [INK, EDGE], '#7a4d2b', { tex: [2, 20, 0.35, [-10, 8, -6]] }).save('plate');                                  // 전투 화면의 나무판
frame(16, [INK, ['#d9a669', '#6b4222']], '#a06b3c', { tex: [2, 13, 0.25, [-10, 10]], low: '#7d5029' }).save('btn');      // 버튼
frame(16, ['#2a0d0a', ['#f0876a', '#7a1f18']], '#c0402f', { low: '#9a2c22' }).save('go');                                // 가장 중요한 버튼
frame(16, ['#8d774c', ['#d3bd8c', '#a89263']], '#c4ae7e').save('off');                                                   // 누를 수 없는 버튼
frame(16, [INK, ['#2b1a10', '#6b4a2c']], '#45301e').save('slot');                                                        // 아이템 칸
frame(16, ['#a98a55', ['#f7e9c4', '#d3b983']], '#eedcb0', { cut: 2 }).save('card');                                      // 종이쪽
frame(16, ['#7a1f18', '#c0402f', ['#fff6d8', '#e3cc98']], '#fbeec9', { cut: 2 }).save('pick');                           // 고른 것
/* ----- 연계 스킬: 앞 스킬에 이어서 나가는 스킬의 쇠틀(iron, 네 귀퉁이에 못)과 두 스킬을 잇는 쇠사슬(links) ----- */
{ const p = frame(16, ['#1b1a1f', ['#d5dae0', '#5d626b'], '#8a9098'], '#2b1a10');
  for (const x of [1, 13]) for (const y of [1, 13]) { for (let i = 0; i < 4; i++) p.set(x + i % 2, y + (i >> 1), '#3a3c44'); p.set(x, y, '#f4f6f8'); }
  p.save('iron');
  const S = { S: '#d5dae0', s: '#8a9098', d: '#5d626b', k: '#1b1a1f' }, q = new Pad(12, 7);
  '...kkkkkk...|..kSSSSSSk..|kkkSkkkkskkk|SSSskkkkSSSs|kkkskkkkdkkk|..kddddddk..|...kkkkkk...'.split('|').forEach((l, y) => [...l].forEach((c, x) => c !== '.' && q.set(x, y, S[c])));
  q.save('links'); }
ring(60, [INK, EDGE, '#8d5b33', INK], '#00000044').save('joy'); ring(26, [INK, ['#d9a669', '#6b4222'], ['#b98150', '#7d5029']], '#a06b3c').save('knob');
/* ----- 메뉴 아이콘 12×12 ----- */
const C = { k: '#1c120c', w: '#fff4d8', g: '#e0a83a', y: '#ffd970', b: '#8a5a30', B: '#b98150', r: '#c0402f', s: '#8a93a0', S: '#dfe6ec', n: '#4f8f3c', N: '#8fd06a', u: '#3f6fb5', U: '#8ab8f0' };
const ICONS = {
  menu: '....kkkk....|...kBkkBk...|...kk..kk...|..kkkkkkkk..|.kBBBBBBBbk.|kBBBBBBBBbbk|kbbbkyykbbbk|kkkkkgykkkkk|kBBBkkkkBbbk|kBBBBBBBbbbk|kbBBBBBbbbbk|.kkkkkkkkkk.',
  grow: '.....kk.....|....kNNk....|...kNNNnk...|..kNNNNnnk..|.kNNNNNnnnk.|kkkkNNnnkkkk|...kNNnnk...|...kNNnnk...|...kkkkkk...|...kNNnnk...|...kkkkkk...|............',
  skill: '............|.kkkkk.kkkkk|kuUUUUkUUUuk|kuUwwUkUwwuk|kuUUUUkUUUuk|kuUwwUkUwwuk|kuUUUUkUUUuk|kuUwwUkUwwuk|kuUUUUkUUUuk|kuuuuukuuuuk|.kkkkkkkkkk.|............',
  trial: 'kkk......kkk|kSSk....kSSk|kSsSk..kSsSk|.kSsSkkSsSk.|..kSsSSsSk..|...kSssSk...|...kSssSk...|.kkSsSSsSkk.|.kgkSkkSkgk.|.kbgk..kgbk.|kbkkk..kkkbk|kk........kk',
  craft: '....kkkkkk..|...kSSSSsk..|...kSssssk..|....kkBkk...|.....kBk....|kkkkkkkkkkkk|kSSSSSSSSSsk|.kkSSSSSskk.|...kSSssk...|..kkSsskk...|.kSSssssssk.|.kkkkkkkkkk.',
  quest: '.kkkkkkkkkk.|kwwwwwwwwwBk|kBwwwwwwwwkk|.kwrrrrrwwk.|.kwwwwwwwwk.|.kwrrrrwwwk.|.kwwwwwwwwk.|.kwrrrrrwwk.|.kwwwwwwwwk.|kkwwwwwwwwBk|kBBBBBBBBBBk|.kkkkkkkkkk.',
  shop: '...kkkkkk...|..kyyyyggk..|.kyywyyyggk.|kyywkkkkyggk|kyyykyyyyggk|kyyykkkyyggk|kyyyyyykyggk|kyyykkkkyggk|kyyyyyyyyggk|.kyyyyyyggk.|..kggggggk..|...kkkkkk...',
  set: '....kkkk....|.kk.kSSk.kk.|kSSkkSSkkSsk|kSSSSSSSSSsk|.kSSSkkSSsk.|kkSSk..kSskk|kSSSk..kSssk|.kSSSkkSssk.|kSSSSSSSsssk|kSskkSskkssk|.kk.kSsk.kk.|....kkkk....',
};
for (const [n, s] of Object.entries(ICONS)) { const p = new Pad(12, 12); s.split('|').forEach((l, y) => [...l].forEach((c, x) => c !== '.' && p.set(x, y, C[c]))); p.save('i-' + n); }
