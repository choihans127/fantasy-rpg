// 등에 단 날개의 모습: 강화된 날개는 깃 끝에 푸른 결정이 자라고, 타락한 날개는 깃 끝에 뼈 발톱이 돋고 보랏빛 금이 번진다(손에 든 레이드 무기의 js/raidarm.js와 같은 뜻)
// 그림 파일을 따로 두지 않는다. 날개 그림의 칸마다 깃 끝을 찾아 한 번 입혀 두고 옮기니, 새 날개에도 저절로 붙는다
import { onLost } from './lost.js';
import * as A from './raidarm.js';
const word = (l) => l.map(([r, g, b]) => (255 << 24 | b << 16 | g << 8 | r) >>> 0), ICE = word(A.ICE), SKIN = word(A.SKIN), BONE = word(A.BONE);   // 점 하나를 한 번에 적는 수
const made = new Map(), mk = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }); onLost(() => { made.clear(); tmp = null; });
// 칠한 점(w×h)에서 그림이 있는 곳만 캔버스로 옮긴다. 캔버스를 다시 읽으면 휴대폰에서 느리다. (x, y): 발에서 왼쪽 위까지
function crop(I, x, y) { const { data: D, width: w, height: h } = I; let x0 = w, y0 = h, x1 = -1, y1 = 0; for (let j = 0, i = 3; j < h; j++) for (let m = 0; m < w; m++, i += 4) if (D[i]) { if (m < x0) x0 = m; if (m > x1) x1 = m; if (j < y0) y0 = j; y1 = j; } if (x1 < 0) return null; const c = mk(x1 - x0 + 1, y1 - y0 + 1); c.getContext('2d').putImageData(I, -x0, -y0); return { c, x: x + x0, y: y + y0 }; }
let tmp = null; const pad0 = (w, h) => { const c = (tmp ||= mk(w, h).getContext('2d', { willReadFrequently: true })).canvas; c.width = w; c.height = h; return tmp; };   // 읽기만 하는 캔버스 하나를 돌려 쓴다
const LOW = 0.75, GAP = 0.2, NEAR = 4;   // 수평에서 이만큼 아래까지의 깃만(라디안) / 깃 끝끼리 이만큼은 떨어진 것만 / 깃 끝으로 칠 만큼 둘레보다 멀리 나온 길이(점)
// a: 날개 그림(img, w, h, ax, ay, k), (sx, sy): 칸. 돌려주는 것: 날개 위에 차례로 얹을 것(raidarm.js의 lay로 그린다)
export function deco(a, form, sx, sy) {
  const { w, h, k } = a, id = `${a.img.src}|${form}|${sx}|${sy}`; let o = made.get(id); if (o) return o; if (made.size > 120) made.clear();
  const u = Math.round(1 / k), pad = 8 * u, W = w + pad * 2, H = h + pad * 2, g = pad0(w, h); g.drawImage(a.img, sx, sy, w, h, 0, 0, w, h);
  const src = g.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] > 128;
  const I = g.createImageData(W, H), D = new Uint32Array(I.data.buffer), put = (x, y, v) => { x = Math.round(x) + pad; y = Math.round(y) + pad; if (x >= 0 && y >= 0 && x < W && y < H) D[y * W + x] = v; };
  const cx = a.ax, cy = a.ay - 15 * u, tips = [];   // 깃이 모이는 등 한가운데
  for (const s of [1, -1]) {   // 가운데에서 부채꼴로 훑어 가장 멀리 나온 곳(깃 끝)을 찾는다
    const far = []; for (let t = -1.5; t <= LOW; t += 0.02) { let r = Math.hypot(w, h); while (r > 0 && !on(Math.round(cx + s * Math.cos(t) * r), Math.round(cy + Math.sin(t) * r))) r--; far.push([t, r]); }
    const top = far.filter(([, r], i) => r > 9 * u && far.slice(Math.max(0, i - 4), i + 5).every(q => q[1] <= r) && r - Math.min(far[Math.max(0, i - 7)][1], far[Math.min(far.length - 1, i + 7)][1]) > NEAR);
    const own = []; for (const [t, r] of top.sort((p, q) => q[1] - p[1])) if (own.every(v => Math.abs(v - t) > GAP)) { own.push(t); tips.push({ t, r, s, x: cx + s * Math.cos(t) * r, y: cy + Math.sin(t) * r, d: Math.atan2(Math.sin(t), s * Math.cos(t)) }); }
  }
  const ray = (x, y, d) => (f, v) => [x + Math.cos(d) * f - Math.sin(d) * v, y + Math.sin(d) * f + Math.cos(d) * v], big = (p) => Math.max(0.5, Math.min(1, 0.55 + (p.r / (40 * u)) * 0.5 - Math.max(0, p.t) * 0.4));
  const shard = (x, y, d, l) => { const R = ray(x, y, d), e = Math.max(1.6, l * 0.21); for (let f = -l * 0.3; f <= l; f += 0.5) { const m = f < l * 0.4 ? e * (0.55 + 0.45 * (f + l * 0.3) / (l * 0.7)) : e * (1 - (f - l * 0.4) / (l * 0.6)); for (let v = -m; v <= m; v += 0.5) { const up = v * (Math.cos(d) > 0 ? 1 : -1) < 0; put(...R(f, v), ICE[Math.abs(v) < 0.6 ? 4 : up ? 3 : f > l * 0.55 ? 2 : 1]); } } };
  const claw = (x, y, d, l, s) => { const R = ray(x, y, d); for (let f = -l * 0.25; f <= l; f += 0.4) { const q = Math.max(0, f / l), m = (1 - q) * u * 0.62 + 0.3, b = s * l * 0.34 * q * q; for (let v = -m; v <= m; v += 0.5) put(...R(f, b + v), BONE[v < -m * 0.3 ? 4 : v < m * 0.4 ? 3 : 2]); } };
  for (const p of tips) { const l = (form === 1 ? 8 : 6) * u * big(p), R = ray(p.x, p.y, p.d); if (form === 1) { if (p.t < -0.5) for (const v of [1, -1]) shard(...R(-l * 0.3, l * 0.16 * v), p.d + 0.4 * v, l * 0.6); shard(...R(-l * 0.1, 0), p.d, l); } else claw(...R(-1, 0), p.d, l, p.s); }
  const dark = (form === 1 ? ICE : SKIN)[0], full = (x, y) => x >= 0 && y >= 0 && x < W && y < H && D[y * W + x], edge = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!D[y * W + x] && (full(x - 1, y) || full(x + 1, y) || full(x, y - 1) || full(x, y + 1))) edge.push([x, y]); for (const [x, y] of edge) D[y * W + x] = dark;
  let over = null; if (form === 2) {   // 깃에 번진 금. 등에서 깃 끝으로 뻗는다
    const J = g.createImageData(w, h), E = new Uint32Array(J.data.buffer); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { if (!on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1)) continue; const X = (x - cx) / u, Y = (y - cy) / u, r = Math.hypot(X, Y), t = Math.atan2(Y, Math.abs(X)), n = Math.abs(Math.sin(t * 9 + Math.sin(r * 0.55) * 0.8) + 0.35 * Math.sin(r * 0.9 + t * 5)); if (n < 0.13 && r > 5) E[y * w + x] = n < 0.06 ? SKIN[4] : SKIN[3]; }
    over = crop(J, -a.ax, -a.ay);
  }
  made.set(id, o = [over, crop(I, -a.ax - pad, -a.ay - pad)]); return o;
}
