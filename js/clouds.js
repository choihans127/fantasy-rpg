// 떠 있는 곳의 발아래로 흘러가는 구름바다(원정 던전 하늘성). 층마다 한 장을 한 번만 그려 두고 이어 붙여 옮긴다
import { onLost } from './lost.js';
const W = 480, H = 256, Q = 2;   // 한 장의 크기(게임 칸)와 촘촘함. 바닥과 같은 굵기의 도트
let made = {}; onLost(() => { made = {}; });
const mixed = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
function layer(col, under, seed, n) {   // 아래가 평평하고 위가 몽글몽글한 구름 덩이들. 네 끝이 이어진다
  const c = document.createElement('canvas'); c.width = W * Q; c.height = H * Q; const g = c.getContext('2d'); let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const puff = (x, y, a, b, k) => { g.fillStyle = k; for (let j = -Math.round(b * Q); j <= b * Q; j++) { const w = Math.round(a * Math.sqrt(Math.max(0, 1 - (j / (b * Q + 0.5)) ** 2)) * Q); for (const dx of [-W, 0, W]) for (const dy of [-H, 0, H]) g.fillRect(Math.round((x + dx) * Q) - w, Math.round((y + dy) * Q) + j, w * 2, 1); } };
  const dark = mixed(col, under, 0.45), lit = mixed(col, '#fff2d8', 0.28);
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = (i + r() * 0.7) / n * H, L = 30 + r() * 42, B = Array.from({ length: 9 }, (_, k) => { const u = (k / 8 - 0.5) * 2; return [x + u * L, y - (1 - u * u) * (4 + r() * 7), L * 0.2 * (1.15 - Math.abs(u) * 0.6) + r() * 3]; });
    for (const [a, b, q] of B) puff(a, b + 3, q * 1.2, q * 0.62, dark); for (const [a, b, q] of B) puff(a, b, q * 1.1, q * 0.55, col); for (const [a, b, q] of B) puff(a - q * 0.15, b - q * 0.2, q * 0.62, q * 0.26, lit);
  }
  return c;
}
// 먼 층일수록 덜 따라온다. cam: 화면 가운데의 맵 위치, t: 지난 시간
export function drawClouds(ctx, R, vw, vh, camX, camY, t) {
  const L = made[R.name] ||= R.clouds.map((c, i) => layer(c, R.sky, 77 + i * 131, [9, 7, 5][i] || 3));
  L.forEach((im, i) => { const f = 0.35 + i * 0.2, x0 = -(((camX * f - t * (2 + i * 2)) % W + W) % W), y0 = -(((camY * f + i * 53) % H + H) % H); ctx.globalAlpha = 0.5 + i * 0.1; for (let x = x0; x < vw; x += W) for (let y = y0; y < vh; y += H) ctx.drawImage(im, Math.round(x * Q) / Q, Math.round(y * Q) / Q, W, H); });
  ctx.globalAlpha = 1;
}
