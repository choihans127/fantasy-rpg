// 스킬 효과용 도트 판. 효과 하나가 작은 사각형 수천 개라서 캔버스에 하나씩 그리면 느리다. 메모리에 모두 찍은 뒤 그림 한 장으로 옮긴다.
// js/fx.js의 붓이 캔버스 대신 그대로 쓴다: fillStyle, globalAlpha, fillRect와, 그림을 통째로 옮기는 stamp, roll, paste만 있다. 한 점은 캔버스의 한 점(게임 단위의 1/q)이다
const cols = new Map(), probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
function parse(c) {   // 색 이름 → [투명도 0~1, 0xBBGGRR]
  let v = cols.get(c); if (v) return v;
  probe.fillStyle = '#000'; probe.fillStyle = c; const s = probe.fillStyle, n = s[0] === '#' ? [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)) : s.match(/[\d.]+/g).map(Number);
  v = [n[3] ?? 1, n[2] << 16 | n[1] << 8 | n[0]]; cols.set(c, v); return v;
}
const pals = new WeakMap(), palOf = (cs) => { let p = pals.get(cs); if (!p) { const b = Array.from(cs, c => parse(c)[1]), mix = (c, to, k) => [0, 8, 16].reduce((v, h, i) => v | Math.round((c >> h & 255) * (1 - k[i]) + to[i] * k[i]) << h, 0); p = Uint32Array.from([...b, ...b.map(c => mix(c, [255, 252, 244], (c & 255) > (c >> 16 & 255) ? [0.5, 0.46, 0.28] : [0.3, 0.44, 0.5])), ...b.map(c => mix(c, [52, 30, 84], [0.2, 0.2, 0.2]))]); pals.set(cs, p); } return p; };   // 색 목록 → 숫자. 뒤에 같은 차례로 밝은 것과 그늘진 것을 한 벌씩 더 둔다(js/fine/bulk.js의 공이 쓴다). 목록은 한 번 만들어 계속 쓰는 것이어야 한다
export const tap = { to: null };   // 빛 견본(js/light.js)이 여기에 함수를 적으면 판을 옮길 때마다 같은 그림을 받는다. 게임에서는 비어 있다
// 두 색을 겹친다. a: 위 색의 진하기 0~255
const over = (d, c, a) => { const o = a + (d >>> 24) * (255 - a) / 255, k = a / o, B = d >> 16 & 255, G = d >> 8 & 255, R = d & 255; return (o + 0.5 << 24 | B + ((c >> 16 & 255) - B) * k + 0.5 << 16 | G + ((c >> 8 & 255) - G) * k + 0.5 << 8 | R + ((c & 255) - R) * k + 0.5) >>> 0; };
export function dots(plain) {   // plain: 캔버스 없이 메모리만. 효과 하나를 따로 찍어 두었다가 paste로 옮길 때 쓴다
  const cv = plain ? {} : document.createElement('canvas'), out = plain ? null : cv.getContext('2d'); let img = null, px = null, w = 0, h = 0, q = 1, ca = 1, rgb = 0, last = '', shown = null, x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
  return {
    globalAlpha: 1, fade: 1,   // fade: 이 뒤로 찍는 것을 모두 이만큼 흐리게(함께 간 동료의 스킬)
    set fillStyle(c) { if (c !== last) { last = c; [ca, rgb] = parse(c); } },
    resize(W, H, Q) { q = Q; w = cv.width = W * Q; h = cv.height = H * Q; if (out) { img = out.createImageData(w, h); px = new Uint32Array(img.data.buffer); } else px = new Uint32Array(w * h); x0 = y0 = 1e9; x1 = y1 = 0; },
    fillRect(x, y, dx, dy) {
      const l = Math.max(0, x * q + 0.5 | 0), t = Math.max(0, y * q + 0.5 | 0), r = Math.min(w, (x + dx) * q + 0.5 | 0), b = Math.min(h, (y + dy) * q + 0.5 | 0); if (l >= r || t >= b) return;
      const a = Math.round(this.globalAlpha * this.fade * ca * 255); if (a <= 0) return;
      if (l < x0) x0 = l; if (t < y0) y0 = t; if (r > x1) x1 = r; if (b > y1) y1 = b;
      const c = (a << 24 | rgb) >>> 0;
      if (r - l === 1 && b - t === 1) { const o = t * w + l; px[o] = a === 255 || !px[o] ? c : over(px[o], rgb, a); return; }   // 한 점짜리가 가장 많다
      if (a === 255) { for (let j = t; j < b; j++) for (let i = j * w + l, e = i + r - l; i < e; i++) px[i] = c; return; }
      for (let j = t; j < b; j++) for (let i = j * w + l, e = i + r - l; i < e; i++) {
        const d = px[i]; if (!d) { px[i] = c; continue; }
        const o = a + (d >>> 24) * (255 - a) / 255, k = a / o, B = d >> 16 & 255, G = d >> 8 & 255, R = d & 255;   // 이미 찍힌 색 위에 비치게 겹친다
        px[i] = (o + 0.5 << 24 | B + ((rgb >> 16) - B) * k + 0.5 << 16 | G + ((rgb >> 8 & 255) - G) * k + 0.5 << 8 | R + ((rgb & 255) - R) * k + 0.5) >>> 0;
      }
    },
    // 색 번호로 된 그림을 찍는다. d: 칸마다 색 번호 + 1(0은 빈칸), 한 줄은 n칸, m줄. (x, y)는 왼쪽 위
    stamp(x, y, n, m, d, cs) {
      const X = Math.round(x * q), Y = Math.round(y * q), l = Math.max(0, -X), r = Math.min(n, w - X), t = Math.max(0, -Y), b = Math.min(m, h - Y), a = Math.round(this.globalAlpha * this.fade * 255); if (l >= r || t >= b || a <= 0) return;
      x0 = Math.min(x0, X + l); y0 = Math.min(y0, Y + t); x1 = Math.max(x1, X + r); y1 = Math.max(y1, Y + b); const P = palOf(cs), A = a << 24;
      for (let j = t; j < b; j++) for (let i = j * n + l, e = j * n + r, o = (Y + j) * w + X + l; i < e; i++, o++) { const k = d[i]; if (k) px[o] = a === 255 || !px[o] ? (A | P[k - 1]) >>> 0 : over(px[o], P[k - 1], a); }
    },
    // stamp와 같지만 d가 [길이, 색 번호 + 1]을 이어 적은 것(js/fine/reel.js의 pack)
    roll(x, y, n, m, d, cs, flip) {
      const X = Math.round(x * q), Y = Math.round(y * q), l = Math.max(0, -X), r = Math.min(n, w - X), t = Math.max(0, -Y), b = Math.min(m, h - Y), a = Math.round(this.globalAlpha * this.fade * 255); if (l >= r || t >= b || a <= 0) return;
      x0 = Math.min(x0, X + l); y0 = Math.min(y0, Y + t); x1 = Math.max(x1, X + r); y1 = Math.max(y1, Y + b); const P = palOf(cs), A = a << 24;
      if (a === 255 && !flip && !l && !t && r === n && b === m) { for (let i = 0, j = 0, c = 0, o = Y * w + X; j < m && i < d.length; i += 2) { const k = d[i + 1], z = c + d[i]; if (k) { const v = (A | P[k - 1]) >>> 0; for (let p = o + c; p < o + z; p++) px[p] = v; } if (z >= n) { c = 0; j++; o += w; } else c = z; } return; }   // 잘리지도 비치지도 않는 것이 대부분이라 따로 빠르게
      for (let i = 0, j = 0, c = 0; j < b && i < d.length; i += 2) { const k = d[i + 1], z = c + d[i]; if (k && j >= t) { const v = (A | P[k - 1]) >>> 0, o = (Y + j) * w + X, e = o + Math.min(flip ? n - c : z, r); for (let p = o + Math.max(flip ? n - z : c, l); p < e; p++) px[p] = a === 255 || !px[p] ? v : over(px[p], P[k - 1], a); } if (z >= n) { c = 0; j++; } else c = z; }
    },
    get box() { return { px, w, x0, y0, x1, y1 }; },
    clear() { for (let j = y0; j < y1; j++) px.fill(0, j * w + x0, j * w + x1); x0 = y0 = 1e9; x1 = y1 = 0; },
    paste(D, x, y) { const F = this.fade;   // 다른 판 D에 찍힌 것을 (x, y)만큼 옮겨 겹친다
      const s = D.box, X = Math.round(x * q), Y = Math.round(y * q), l = Math.max(s.x0, -X), r = Math.min(s.x1, w - X), t = Math.max(s.y0, -Y), b = Math.min(s.y1, h - Y); if (l >= r || t >= b) return;
      x0 = Math.min(x0, X + l); y0 = Math.min(y0, Y + t); x1 = Math.max(x1, X + r); y1 = Math.max(y1, Y + b);
      for (let j = t; j < b; j++) for (let i = j * s.w + l, e = j * s.w + r, o = (Y + j) * w + X + l; i < e; i++, o++) { let c = s.px[i]; if (!c) continue; if (F < 1) c = (Math.round((c >>> 24) * F) << 24 | c & 0xffffff) >>> 0; px[o] = c >>> 24 === 255 || !px[o] ? c : over(px[o], c, c >>> 24); }
    },
    flush(ctx, al = 1) {   // 찍은 것을 옮기고 비운다
      const W = x1 - x0, H = y1 - y0; shown = null; if (W <= 0) return; shown = [x0, y0, W, H];
      out.putImageData(img, 0, 0, x0, y0, W, H); ctx.globalAlpha = al; ctx.drawImage(cv, x0, y0, W, H, x0 / q, y0 / q, W / q, H / q); tap.to?.(ctx, cv, x0, y0, W, H, x0 / q, y0 / q, q);
      this.clear();
    },
    again(ctx, x, y, al = 1) { if (shown) { const [l, t, W, H] = shown; ctx.globalAlpha = al; ctx.drawImage(cv, l, t, W, H, l / q + Math.round(x * q) / q, t / q + Math.round(y * q) / q, W / q, H / q); tap.to?.(ctx, cv, l, t, W, H, l / q + Math.round(x * q) / q, t / q + Math.round(y * q) / q, q); } },   // 지난번에 옮긴 그림을 (x, y)만큼 밀어 한 번 더 쓴다
  };
}
