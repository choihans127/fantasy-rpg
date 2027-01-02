// 무기에 입힌 속성의 빛: 무기 둘레를 따라가는 테두리와, 속성마다 다르게 흩날리는 조각. 무기 그림(sheet)의 칸마다 한 번 만들어 두고 옮긴다. 무기의 색은 js/sprites.js가 물들인다
// L: { el 속성, step 빛의 단계 1~5 }. 단계가 오를수록 테두리가 두껍고 조각이 많다
import { ELEMENTS } from './data.js';
import { ramp } from './ramp.js';
import { onLost } from './lost.js';
const PAD = 7, fineOf = (k) => 0.5 / k, mk = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), made = new Map(), cols = {}, TAU = Math.PI * 2;
onLost(() => made.clear());
const tones = (el) => cols[el] ||= ramp(ELEMENTS[el].col).map(v => `rgb(${v.join()})`);
const rimTone = (el) => el === 'light' ? 5 : el === 'earth' ? 3 : 4;   // 테두리 안쪽 줄의 밝기
const ring = (r) => Array.from({ length: 12 }, (_, i) => [Math.round(Math.cos(i / 12 * TAU) * r), Math.round(Math.sin(i / 12 * TAU) * r)]);
// 한 칸의 테두리 그림 c와, 무기 위의 점 pts(조각이 태어나는 자리)
// z: 그림이 얼마나 세밀한지(1, 두 배로 세밀하면 2). 빛의 두께를 여기에 맞춘다
function cellOf(a, L, sx, sy, w, h, z = fineOf(a.k)) {
  const pad = PAD * z;
  const id = `${a.img.src}|${L.el}|${L.step}|${sx}|${sy}`; let o = made.get(id); if (o) return o;
  if (made.size > 400) for (const k of [...made.keys()].slice(0, 100)) made.delete(k);   // 오래된 것부터 버린다
  const W = w + pad * 2, H = h + pad * 2, s = mk(W, H), b = mk(W, H), c = mk(W, H), S = s.getContext('2d', { willReadFrequently: true }), B = b.getContext('2d'), g = c.getContext('2d'), C = tones(L.el);
  S.drawImage(a.img, sx, sy, w, h, pad, pad, w, h); const p = S.getImageData(pad, pad, w, h).data, on = []; for (let i = 3; i < p.length; i += 4) if (p[i] > 128) on.push(i >> 2);
  S.globalCompositeOperation = 'source-in';
  for (const [r, col, al] of [[2 + L.step, C[2], 0.13 + L.step * 0.035], [1 + Math.ceil(L.step / 2), C[3], 0.3 + L.step * 0.05], [1, C[rimTone(L.el)], 0.85]]) { S.fillStyle = col; S.fillRect(0, 0, W, H); B.clearRect(0, 0, W, H); for (const [x, y] of ring(r * z)) B.drawImage(s, x, y); g.globalAlpha = al; g.drawImage(b, 0, 0); }
  const pts = on.length ? Array.from({ length: 16 }, (_, i) => { const q = on[Math.floor((i * 0.618 + 0.03) % 1 * on.length)]; return [q % w, q / w | 0]; }) : [];
  made.set(id, o = { c, pts }); return o;
}
export function glow(ctx, a, L, sx, sy, w, h, ax, ay, k) { const p = PAD * fineOf(a.k); ctx.drawImage(cellOf(a, L, sx, sy, w, h).c, -(ax + p) * k, -(ay + p) * k, (w + p * 2) * k, (h + p * 2) * k); }
// 흩날리는 조각: 불은 피어오르고, 물은 방울져 떨어지고, 바람은 휘감고, 땅은 부스러져 맴돌고, 빛은 반짝이고, 어둠은 연기로 번진다
export function glowBits(ctx, a, L, sx, sy, ax, ay, k, t) {
  const { pts } = cellOf(a, L, sx, sy, a.w, a.h), C = tones(L.el), n = 3 + L.step * 2, was = ctx.globalAlpha; if (!pts.length) return;
  const put = (x, y, s, c, al) => { ctx.globalAlpha = was * al; ctx.fillStyle = c; ctx.fillRect(Math.round(x * 2) / 2, Math.round(y * 2) / 2, s, s); };
  for (let i = 0; i < n; i++) {
    const u = t * (L.el === 'light' ? 1.3 : L.el === 'water' ? 1.1 : 0.9) + i * 0.377, q = u % 1, [px, py] = pts[(i * 5 + Math.floor(u) * 3) % pts.length], x = (px - ax) * k, y = (py - ay) * k;
    if (L.el === 'fire') { const s = q < 0.35 ? 2 : q < 0.7 ? 1.5 : 1; put(x + Math.sin(t * 7 + i * 2) * 1.2, y - q * 9, s, C[q < 0.3 ? 5 : q < 0.6 ? 4 : 3], 1 - q * q); }
    else if (L.el === 'water') { const Y = y + q * q * 9; put(x, Y, 1.5, C[3], 1 - q * q); put(x, Y - 1, 1, C[5], 1 - q * q); }
    else if (L.el === 'wind') { const d = q * TAU, r = 3 + q * 4; for (let j = 0; j < 4; j++) put(x + Math.cos(d - j * 0.22) * r, y + Math.sin(d - j * 0.22) * r * 0.55 - q * 3, j ? 0.5 : 1, C[j < 2 ? 5 : 4], (1 - q) * (1 - j * 0.2)); }
    else if (L.el === 'earth') { const d = t * 1.6 + i * 2.4, r = 3 + i % 3; put(x + Math.cos(d) * r, y + Math.sin(d) * r * 0.5 - 1 + q * 3, i % 2 ? 1.5 : 1, C[i % 3 ? 3 : 4], Math.sin(q * Math.PI)); }
    else if (L.el === 'light') { const s = Math.sin(q * Math.PI) * (i % 3 ? 1.5 : 3); put(x - s, y, 0.5, C[5], 1); for (let j = -s; j <= s; j += 0.5) { put(x + j, y, 0.5, '#fff', 1); put(x, y + j, 0.5, '#fff', 1); } }
    else { const s = 1 + Math.sin(q * Math.PI) * 1.5; put(x + Math.sin(q * 5 + i) * 3, y - q * 7, s, C[i % 2 ? 2 : 1], (1 - q) * 0.85); if (i % 2) put(x + Math.sin(q * 5 + i) * 3, y - q * 7, 0.5, C[5], 1 - q); }
  }
  ctx.globalAlpha = was;
}
