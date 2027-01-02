// 손에 든 레이드 세트 무기의 모습: 강화된 것은 푸른 결정, 타락한 것은 박쥐 날개와 뼈 가시와 보랏빛 금(장비 창의 그림 tools/sprites/gearmood.mjs와 같은 뜻).
// 그림 파일을 따로 두지 않는다. 무기 그림의 칸마다 무기의 모양을 재서 한 번 입혀 두고 옮기니, 새 직업과 의상에도 저절로 붙는다
// 무기의 방향과 가장 넓은 곳(날밑, 지팡이 머리, 방패 가운데)을 찾아 큰 장식을 달고, 나머지 자리에는 작은 것을 단다
import { onLost } from './lost.js';
const made = new Map(), mk = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), rgb = (s) => s.split(' ').map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
onLost(() => made.clear());
export const ICE = rgb('#16224a #2b5cc0 #4a9cff #8fd0ff #e6f8ff'), SKIN = rgb('#1c0c34 #42207c #5c30a8 #a050f0 #dca0ff'), BONE = rgb('#2a1c38 #6e5c80 #b0a0c0 #dcd0e6 #ffffff');
const TRIM_PAD = 12;   // 칸 둘레의 여백(게임 칸)
// 무기 덩어리마다 방향과 너비를 잰다. ink: 어두운 테두리의 점. 휘두른 자국에는 테두리가 없으니 이것만 재면 무기만 남는다
function measure(on, ink, w, h, u) {
  const seen = new Uint8Array(w * h), out = [], least = 7 * u * u;
  for (let s = 0; s < w * h; s++) if (on[s] && !seen[s]) {
    const q = [s]; seen[s] = 1; for (let i = 0; i < q.length; i++) { const p = q[i], x = p % w; for (const n of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) if (n >= 0 && n < w * h && on[n] && !seen[n]) { seen[n] = 1; q.push(n); } }
    const all = q.length, e = q.filter(p => ink[p]); if (all < least || e.length < u * 5) continue;
    let mx = 0, my = 0, a = 0, b = 0, c = 0; for (const p of e) { mx += p % w; my += p / w | 0; } mx /= e.length; my /= e.length; for (const p of e) { const x = p % w - mx, y = (p / w | 0) - my; a += x * x; b += x * y; c += y * y; }
    const t = Math.atan2(2 * b, a - c) / 2, dx = Math.cos(t), dy = Math.sin(t), lo = {}, hi = {}; let t0 = 1e9, t1 = -1e9;
    for (const p of e) { const x = p % w - mx, y = (p / w | 0) - my, k = Math.round(x * dx + y * dy), v = y * dx - x * dy; t0 = Math.min(t0, k); t1 = Math.max(t1, k); if (!(v > lo[k])) lo[k] = v; if (!(v < hi[k])) hi[k] = v; }
    let best = -1, at = 0; for (let k = t0; k <= t1; k++) { let s = 0; for (let j = -u; j <= u; j++) if (hi[k + j] !== undefined) s += hi[k + j] - lo[k + j]; if (s > best) { best = s; at = k; } }
    out.push({ q, mx, my, dx, dy, lo, hi, t0, t1, at, L: t1 - t0, W: best / (2 * u + 1) });
  }
  return out;
}
// 그림이 있는 곳만 남긴다. (x, y): 발에서 그 그림의 왼쪽 위까지
function cut(c, x, y) {
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0; for (let j = 0, i = 3; j < c.height; j++) for (let m = 0; m < c.width; m++, i += 4) if (d[i]) { if (m < x0) x0 = m; if (m > x1) x1 = m; if (j < y0) y0 = j; y1 = j; }
  if (x1 < x0) return null; const o = mk(x1 - x0 + 1, y1 - y0 + 1); o.getContext('2d').drawImage(c, -x0, -y0); return { c: o, x: x + x0, y: y + y0 };
}
export function trim(a, form, sx, sy) {
  const { w, h, k } = a, id = `${a.img.src}|${form}|${sx}|${sy}`; let o = made.get(id); if (o) return o;
  if (made.size > 600) for (const k of [...made.keys()].slice(0, 100)) made.delete(k);
  const u = Math.round(1 / k), pad = TRIM_PAD * u, W = w + pad * 2, H = h + pad * 2, c = mk(W, H), g = c.getContext('2d', { willReadFrequently: true }), over = form === 2 ? mk(w, h) : null;
  g.drawImage(a.img, sx, sy, w, h, pad, pad, w, h); const src = g.getImageData(pad, pad, w, h).data, on = new Uint8Array(w * h), ink = new Uint8Array(w * h); for (let i = 0; i < on.length; i++) if (src[i * 4 + 3] > 128) { on[i] = 1; ink[i] = Math.max(src[i * 4], src[i * 4 + 1], src[i * 4 + 2]) < 80 ? 1 : 0; }
  const I = g.createImageData(W, H), D = I.data, put = (x, y, v) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; D[i] = v[0]; D[i + 1] = v[1]; D[i + 2] = v[2]; D[i + 3] = 255; };
  const fill = (P, tone) => { const xs = P.map(p => p[0]), ys = P.map(p => p[1]); for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) { let s = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xa, ya] = P[i], [xb, yb] = P[j]; if (ya > y !== yb > y && x < (xb - xa) * (y - ya) / (yb - ya) + xa) s = !s; } if (s) put(x, y, tone(x, y)); } };
  const line = (A, B, r0, r1, v) => { const n = Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1])) || 1; for (let i = 0; i <= n; i++) { const q = i / n, r = r0 + (r1 - r0) * q, x = A[0] + (B[0] - A[0]) * q, y = A[1] + (B[1] - A[1]) * q; for (let j = Math.ceil(y - r); j <= y + r; j++) for (let m = Math.ceil(x - r); m <= x + r; m++) if (Math.hypot(m - x, j - y) <= r + .2) put(m, j, typeof v === 'function' ? v(j - y, q) : v); } };
  const FX = pad + a.ax + u, FY = pad + a.ay - 17.5 * u, clear = (x, y, d, l) => [.45, .9].every(q => Math.hypot((x + Math.cos(d) * l * q - FX) / 8, (y + Math.sin(d) * l * q - FY) / 7) > u);   // 얼굴 앞에는 달지 않는다
  // (x, y)에서 각도 d로 자라는 것들. l 길이
  const ray = (x, y, d) => (f, s) => [x + Math.cos(d) * f - Math.sin(d) * s, y + Math.sin(d) * f + Math.cos(d) * s];
  const shard = (x, y, d, l) => { if (!clear(x, y, d, l)) return; const R = ray(x, y, d), e = Math.max(1.1 * u * .8, l * .2), up = Math.cos(d) > 0 ? -1 : 1; for (const s of [1, -1]) fill([R(-u, 0), R(l * .55, e * s), R(l, 0)], () => ICE[s === up ? 3 : 1]); line(R(0, 0), R(l * .86, 0), .6, .3, ICE[2]); line(R(l * .3, e * .35 * up), R(l * .72, e * .3 * up), .45, .2, ICE[4]); };
  const thorn = (x, y, d, l, turn) => { if (!clear(x, y, d, l)) return; const R = ray(x, y, d); let p = R(-u, 0); for (let i = 1; i <= 5; i++) { const q = i / 5, n = R(l * q, turn * l * .42 * q * q); line(p, n, u * .62 * (1.15 - q), u * .62 * (.95 - q), (v) => BONE[v < -.2 * u ? 4 : v < .25 * u ? 3 : 2]); p = n; } };
  const wing = (x, y, d, l, turn) => { if (!clear(x, y, d, l)) return; const R = ray(x, y, d), P = (f, s) => R(f * l, s * l * turn), rim = [[0, 0], [.42, -.2], [1, -.12]], tips = [[1, -.12], [.98, .34], [.66, .62], [.3, .66]], poly = [...rim.map(q => P(...q)), P(.8, .18), P(.98, .34), P(.66, .34), P(.66, .62), P(.42, .42), P(.3, .66), P(.1, .3)];
    fill(poly, (i, j) => SKIN[(i * .7 + j) / u % 3 < .8 ? 1 : 2]); for (const q of tips.slice(1)) line(P(.42, -.2), P(...q), u * .22, .3, SKIN[3]); line(P(0, 0), P(.42, -.2), u * .42, u * .36, SKIN[3]); line(P(.42, -.2), P(1, -.12), u * .36, u * .2, SKIN[4]); };
  const parts = measure(on, ink, w, h, u), big = Math.max(0, ...parts.map(p => p.L));
  for (const m of parts) {
    const at = (t, s) => { let k = Math.round(t); while (m.lo[k] === undefined && k > m.t0) k--; const v = s > 0 ? m.hi[k] : m.lo[k]; return [pad + m.mx + m.dx * k - m.dy * v, pad + m.my + m.dy * k + m.dx * v]; }, ax = Math.atan2(m.dy, m.dx), size = Math.min(1, Math.max(.62, m.L / (20 * u)));
    const side = (t, s, lean) => [...at(t, s), ax + s * Math.PI / 2 - s * lean], far = (t) => t >= m.at ? 1 : -1;   // lean: 무기의 앞뒤로 기운 정도(+면 축의 방향)
    const open = (x, y, d, l) => [0, .7, -.7, 1.3, -1.3, 1.9, -1.9].map(q => d + q).find(d => clear(x, y, d, l)) ?? d;   // 얼굴을 피해 돌려 단다
    for (const s of [1, -1]) {
      if (form === 1) { const l = 6.6 * u * size, [x, y, e] = side(m.at, s, 0), d = open(x, y, e, l); shard(x, y, d - .62, 4.6 * u * size); shard(x, y, d + .62, 4.6 * u * size); shard(x, y, d, l); }
      else if (m.L > big * .6) { const f = m.at > (m.t0 + m.t1) / 2 ? -1 : 1, l = 9.5 * u * size, [x, y, e] = side(m.at, s, f * -.25); wing(x, y, open(x, y, e, l), l, s * f > 0 ? 1 : -1); }
    }
    const step = 4.6 * u; for (const f of [1, -1]) for (let t = m.at + f * step * 1.05, i = 0; f > 0 ? t < m.t1 - u : t > m.t0 + u; t += f * step, i++) for (const s of i % 2 ? [-1] : [1]) { const [x, y, d] = side(t, s, f * .6); form === 1 ? shard(x, y, d, (3.6 - Math.min(1, i * .3)) * u) : thorn(x, y, d, 3.4 * u, -s * f); }
  }
  // 어두운 테두리. 얼굴 앞으로 나온 것은 지운다
  const edge = [], dark = (form === 1 ? ICE : SKIN)[0]; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!D[(y * W + x) * 4 + 3] && ((x && D[(y * W + x - 1) * 4 + 3]) || (x < W - 1 && D[(y * W + x + 1) * 4 + 3]) || (y && D[((y - 1) * W + x) * 4 + 3]) || (y < H - 1 && D[((y + 1) * W + x) * 4 + 3]))) edge.push([x, y]); for (const [x, y] of edge) put(x, y, dark);
  g.putImageData(I, 0, 0);
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.ellipse(FX, FY, 7 * u, 6 * u, 0, 0, 7); g.fill();
  if (over) {   // 무기에 번진 금. 무기의 결을 따라 움직이게 칸이 아니라 무기의 자리로 잰다
    const V = over.getContext('2d'), J = V.createImageData(w, h); for (const m of parts) for (const i of m.q) { const x = i % w, y = i / w | 0; if (!on[i - 1] || !on[i + 1] || !on[i - w] || !on[i + w]) continue; const X = x - m.mx, Y = y - m.my, t = (X * m.dx + Y * m.dy) / u, v = (Y * m.dx - X * m.dy) / u; if (t * u < m.t0 || t * u > m.t1 || Math.abs(v * u) > m.W * 1.5) continue; const n = Math.abs(Math.sin(t * .62 + Math.sin(v * 1.3) * 1.6 + 1) * 1.1 + Math.sin(v * .9 - t * .31)); if (n < .3) J.data.set([...(n < .14 ? SKIN[4] : SKIN[2]), 255], i * 4); }
    V.putImageData(J, 0, 0);
  }
  made.set(id, o = { back: cut(c, -a.ax - pad, -a.ay - pad), over: over && cut(over, -a.ax, -a.ay) }); return o;
}
// 무기보다 먼저 뒤에 그릴 것(back)과 무기 위에 얹을 금(over). 그리는 것은 lay
export const lay = (ctx, o, k) => { if (o) ctx.drawImage(o.c, o.x * k, o.y * k, o.c.width * k, o.c.height * k); };
