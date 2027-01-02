// 캐릭터 머리 위의 칭호. 등급마다 모양이 다르다. 한 번 그려 둔 그림을 매 프레임 옮기기만 한다.
// 한 점은 CSS 1px(캐릭터 그림의 한 점과 같다)이고 글자만 화면 해상도로 쓴다
import { onLost } from './lost.js';
const INK = '#1c100a';
// 등급마다의 색: 가장 어두운 것부터 밝은 것까지 다섯
const C = [
  ['#4a2e18', '#6b4526', '#8f6238', '#b5854e', '#e0bd84'],
  ['#16305a', '#27528c', '#3d7cc0', '#78b4ee', '#d4ecff'],
  ['#331758', '#54308c', '#7d4cc4', '#b48af0', '#ecdcff'],
  ['#0b4034', '#176a54', '#2c9c78', '#6edab0', '#d8ffec'],
  ['#6a3408', '#a8641a', '#dc9a2c', '#ffcf5c', '#fff4c0'],
  ['#4e0820', '#8c1434', '#cc2c50', '#ff6a80', '#ffdcd0'],
], GOLD = C[4];
const CROWN = ['4....4....4', '34..343..43', '3343343433.', '33333333333', '2r22u2222r2', '11111111111'].map(s => s.padEnd(11, '3'));
const GEM = ['..4..', '.433.', '43322', '.321.', '..1..'];

class Pad {
  constructor(w, h) { this.w = w; this.h = h; this.d = Array(w * h).fill(0); }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : 0; }
  art(rows, x, y, cs, flip) { rows.forEach((r, j) => [...r].forEach((k, i) => { if (k !== '.') this.set(x + (flip ? r.length - 1 - i : i), y + j, k === 'r' ? '#e04058' : k === 'u' ? '#58b0ff' : cs[k]); })); }
  edge(c = INK) { const o = this.d.slice(); for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!o[y * this.w + x] && (this.get(x - 1, y) && o[y * this.w + x - 1] || this.get(x + 1, y) && o[y * this.w + x + 1] || y && o[(y - 1) * this.w + x] || y < this.h - 1 && o[(y + 1) * this.w + x])) this.d[y * this.w + x] = c; return this; }
}
// 날개: 뿌리에서 부챗살로 뻗는 깃. s: 왼쪽 -1, 오른쪽 1
function wing(p, x, y, s, L, cs, n = 5, beat = 0) {
  for (let i = n - 1; i >= 0; i--) { const a = -1.05 + i * 0.36 + beat * 0.1, l = L * (1 - i * 0.13);
    for (let k = 0; k <= l; k += 0.5) { const u = k / l, X = x + s * Math.cos(a) * k, Y = y + Math.sin(a) * k + u * u * l * 0.16, w = u > 0.85 ? 1 : u < 0.2 ? 2 : 3;
      for (let j = 0; j < w; j++) p.set(X, Y + j, cs[j === 0 ? 4 : j === w - 1 ? 1 : u < 0.4 ? 2 : 3]); } }
}
// 월계 가지: 글자 옆을 감싸 올라가는 줄기와 잎
function laurel(p, x, y, s, n, cs) {
  for (let a = 1.3; a > 1.3 - n * 0.42; a -= 0.08) p.set(x + s * Math.cos(a) * 6, y - 1 + Math.sin(a) * 10, cs[1]);
  for (let i = 0; i < n; i++) { const a = 1.15 - i * 0.42, X = x + s * Math.cos(a) * 6, Y = y - 1 + Math.sin(a) * 10;
    for (const [dx, dy, c] of [[1, 0, 2], [2, 0, 2], [1, -1, 3], [2, -1, 3], [3, -1, 3], [3, -2, 4], [2, -2, 4], [4, -2, 4]]) p.set(X + s * dx, Y + dy, cs[c]);
    for (const [dx, dy, c] of [[-1, -1, 2], [-1, -2, 3], [-2, -2, 3], [-2, -3, 4]]) p.set(X + s * dx, Y + dy, cs[c]); }
}
// 판 없이 글자와 장식만(사용자가 고름). Normal 글자만, Rare 보석, Epic 월계 가지, Elite 긴 월계와 보석, Legendary 날개와 왕관, Mythic 불빛 날개와 빛의 고리
function shape(g, tw, f) {
  const c = C[g], p = new Pad(tw + 76, 56), m = p.w / 2, y = 30, L = m - tw / 2 - 5, R = m + tw / 2 + 4, t = f / 6 * 6.283;
  if (g === 1) for (const s of [-1, 1]) { const X = s < 0 ? L : R; p.art(GEM, X - 2, y + 5, C[1]); p.set(X + s * 5, y + 7, C[1][3]); p.set(X + s * 7, y + 7, C[1][2]); }
  if (g === 2 || g === 3) { laurel(p, L - 2, y + 8, -1, g === 2 ? 5 : 6, g === 2 ? C[2] : C[3]); laurel(p, R + 2, y + 8, 1, g === 2 ? 5 : 6, g === 2 ? C[2] : C[3]); }
  if (g === 3) p.art(GEM, m - 2, y - 6, C[3]);
  if (g > 3) { const W = g === 5 ? ['', '#8c1434', '#d83850', '#ff8a5a', '#fff0b0'] : ['', '#a8641a', '#f0c060', '#fff0c0', '#ffffff'];
    for (const s of [-1, 1]) wing(p, s < 0 ? L : R, y + 8, s, g === 5 ? 25 : 19, W, g === 5 ? 6 : 5, Math.sin(t) * (g === 5 ? 1 : 0.5));
    if (g === 5) { for (let a = 0; a < 6.283; a += 0.05) p.set(m + Math.cos(a) * 15, y - 9 + Math.sin(a) * 4, GOLD[Math.sin(a + t) > 0.6 ? 4 : 2]); }
    p.art(CROWN, m - 5, y - (g === 5 ? 9 : 8), GOLD); }
  return { p: p.edge(), ty: y + 8, by: y + 17, grad: g ? [c[4], c[3], g > 3 ? GOLD[2] : c[2]] : ['#fff8e8', '#dccfae', '#b8a67e'] };
}
const FRAMES = [1, 1, 1, 1, 6, 6];   // 등급마다의 장면 수. 1초에 8장
const FONT = (k) => `${14 * k}px Jua, sans-serif`, mk = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
let probe = null;
function make(name, g, f, D) {
  probe ||= mk(1, 1).getContext('2d'); probe.font = FONT(1); let tw = Math.ceil(probe.measureText(name).width); tw += tw % 2;
  const o = shape(g, tw, f), p = o.p, cv = mk(Math.ceil(p.w * D), Math.ceil(p.h * D)), x = cv.getContext('2d');
  for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) { const c = p.d[j * p.w + i]; if (c) { const l = Math.round(i * D), t = Math.round(j * D); x.fillStyle = c; x.fillRect(l, t, Math.round((i + 1) * D) - l, Math.round((j + 1) * D) - t); } }
  x.font = FONT(D); x.lineJoin = 'round'; const fill = x.createLinearGradient(0, (o.ty - 6) * D, 0, (o.ty + 6) * D); o.grad.forEach((c, i) => fill.addColorStop(i / 2, c));
  const each = (fn) => { let X = (p.w - tw) / 2; for (const ch of name) { const w = probe.measureText(ch).width; fn(ch, X * D, (o.ty + 5) * D); X += w; } };
  x.strokeStyle = INK; x.lineWidth = 4 * D; each((c, a, b) => x.strokeText(c, a, b)); x.fillStyle = fill; each((c, a, b) => x.fillText(c, a, b));
  return { cv, p, tw, ty: o.ty, by: o.by * D };
}
// 글꼴을 받은 다음에 그려야 그림에 다른 글꼴이 남지 않는다. 못 받으면 기본 글꼴로 그린다
export const plateFont = (text) => document.fonts.load(FONT(1), text).catch(() => {});
onLost(() => { now = null; });
let now = null;   // 마지막에 쓴 칭호의 그림만 갖고 있는다
export function drawPlate(tx, name, g, x, y, D, t) {   // (x, y): 아래 가운데, 화면의 점. D: 한 점의 크기
  if (now?.name !== name || now.D !== D) { const n = now = { name, D, L: [], ok: false }; plateFont(name).then(() => { n.ok = true; }); }
  if (!now.ok) return; const f = Math.floor(t * 8) % FRAMES[g], im = now.L[f] ||= make(name, g, f, D); tx.drawImage(im.cv, Math.round(x - im.cv.width / 2), Math.round(y - im.by));
}
const imgs = {};
export function plateImg(name, g) {   // 메뉴에 놓을 그림: [주소, 너비, 높이]. 빈 둘레는 잘라 낸다
  if (imgs[name]) return imgs[name]; const D = Math.min(3, Math.ceil(window.devicePixelRatio || 1)), { cv, p, tw, ty } = make(name, g, 0, D); let l = (p.w - tw) / 2 - 2, r = (p.w + tw) / 2 + 2, t = ty - 9, b = ty + 10;   // 글자의 자리부터: 장식이 없는 Normal도 있다
  p.d.forEach((c, i) => { if (c) { const X = i % p.w, Y = i / p.w | 0; l = Math.min(l, X); r = Math.max(r, X + 1); t = Math.min(t, Y); b = Math.max(b, Y + 1); } });
  const o = mk((r - l) * D, (b - t) * D); o.getContext('2d').drawImage(cv, -l * D, -t * D); return imgs[name] = [o.toDataURL(), r - l, b - t];
}
