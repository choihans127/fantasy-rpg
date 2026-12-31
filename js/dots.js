// 스킬 효과용 도트 판. 효과 하나가 작은 사각형 수천 개라서 캔버스에 하나씩 그리면 느리다. 메모리에 모두 찍은 뒤 그림 한 장으로 옮긴다.
// js/fx.js의 붓이 캔버스 대신 그대로 쓴다: fillStyle, globalAlpha, fillRect만 있다. 한 점은 캔버스의 한 점(게임 단위의 1/q)이다
const cols = new Map(), probe = document.createElement('canvas').getContext('2d');
function parse(c) {   // 색 이름 → [투명도 0~1, 0xBBGGRR]
  let v = cols.get(c); if (v) return v;
  probe.fillStyle = '#000'; probe.fillStyle = c; const s = probe.fillStyle, n = s[0] === '#' ? [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)) : s.match(/[\d.]+/g).map(Number);
  v = [n[3] ?? 1, n[2] << 16 | n[1] << 8 | n[0]]; cols.set(c, v); return v;
}
export function dots() {
  const cv = document.createElement('canvas'), out = cv.getContext('2d'); let img = null, px = null, w = 0, h = 0, q = 1, ca = 1, rgb = 0, last = '', x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
  return {
    globalAlpha: 1,
    set fillStyle(c) { if (c !== last) { last = c; [ca, rgb] = parse(c); } },
    resize(W, H, Q) { q = Q; w = cv.width = W * Q; h = cv.height = H * Q; img = out.createImageData(w, h); px = new Uint32Array(img.data.buffer); x0 = y0 = 1e9; x1 = y1 = 0; },
    fillRect(x, y, dx, dy) {
      const l = Math.max(0, Math.round(x * q)), t = Math.max(0, Math.round(y * q)), r = Math.min(w, Math.round((x + dx) * q)), b = Math.min(h, Math.round((y + dy) * q)); if (l >= r || t >= b) return;
      const a = Math.round(this.globalAlpha * ca * 255); if (a <= 0) return;
      if (l < x0) x0 = l; if (t < y0) y0 = t; if (r > x1) x1 = r; if (b > y1) y1 = b;
      const c = (a << 24 | rgb) >>> 0;
      for (let j = t; j < b; j++) for (let i = j * w + l, e = i + r - l; i < e; i++) {
        const d = px[i]; if (a === 255 || !d) { px[i] = c; continue; }
        const o = a + (d >>> 24) * (255 - a) / 255, k = a / o, B = d >> 16 & 255, G = d >> 8 & 255, R = d & 255;   // 이미 찍힌 색 위에 비치게 겹친다
        px[i] = (o + 0.5 << 24 | B + ((rgb >> 16) - B) * k + 0.5 << 16 | G + ((rgb >> 8 & 255) - G) * k + 0.5 << 8 | R + ((rgb & 255) - R) * k + 0.5) >>> 0;
      }
    },
    flush(ctx) {   // 찍은 것을 옮기고 비운다
      const W = x1 - x0, H = y1 - y0; if (W <= 0) return;
      out.putImageData(img, 0, 0, x0, y0, W, H); ctx.globalAlpha = 1; ctx.drawImage(cv, x0, y0, W, H, x0 / q, y0 / q, W / q, H / q);
      for (let j = y0; j < y1; j++) px.fill(0, j * w + x0, j * w + x1); x0 = y0 = 1e9; x1 = y1 = 0;
    },
  };
}
