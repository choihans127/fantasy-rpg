// 바닥 그림: 타일 정보를 받아 풀, 흙길, 돌바닥, 물, 가장자리 절벽을 도트로 칠한다.
// 게임 좌표 1칸을 도트 2개로 그려 캐릭터 그림과 도트 크기를 맞춘다.
import { ramp } from './ramp.js';
export const Q = 2, CLIFF = 26;
const DIRT = 2, STONE = 3, WATER = 4, OUT = 9, S = 256;
const pack = ([r, g, b]) => (255 << 24 | b << 16 | g << 8 | r) >>> 0;
const tones = (hex) => ramp(hex).map(pack);
const lerp = (a, b, t) => { let o = 0; for (let s = 0; s < 32; s += 8) { const x = a >>> s & 255, y = b >>> s & 255; o |= Math.round(x + (y - x) * t) << s; } return o >>> 0; };

// 이어 붙여도 티 나지 않는 부드러운 얼룩
function blotch(r, cell) {
  const n = S / cell, g = Array.from({ length: n * n }, r), o = new Float32Array(S * S), sm = (t) => t * t * (3 - 2 * t);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const X = x / cell, Y = y / cell, i = X | 0, j = Y | 0, a = sm(X - i), b = sm(Y - j), k = (i + 1) % n, l = (j + 1) % n;
    o[y * S + x] = (g[j * n + i] * (1 - a) + g[j * n + k] * a) * (1 - b) + (g[l * n + i] * (1 - a) + g[l * n + k] * a) * b;
  }
  return o;
}
const TUFT = [['a...b', '.a.b.', '.abb.'], ['..b..', 'a.b.a', '.abb.'], ['b..', '.ab', '.a.']];
const PEB = [['.bb.', 'baac', '.cc.'], ['bb', 'ac'], ['.b.', 'bac']];
const BLOOM = [['.f.', 'fyf', '.f.'], ['f', 's'], ['ff', 'ff']];

export function paintGround(w, N, TW, TH, r) {
  const R = w.region, W = N * TW * Q, H = N * TH * Q + CLIFF, page = typeof document !== 'undefined', c = page ? document.createElement('canvas') : new OffscreenCanvas(W, H); c.width = W; c.height = H;   // 워커에서도 칠한다(js/world.js의 paintAhead)
  const g = c.getContext('2d', { willReadFrequently: !page }), img = g.createImageData(W, H), px = new Uint32Array(img.data.buffer), type = new Uint8Array(W * H).fill(OUT);
  const big = blotch(r, 64), mid = blotch(r, 16), fine = blotch(r, 4), wx = blotch(r, 32), at = (n, x, y) => n[(y & 255) * S + (x & 255)];
  const hw = TW * Q / 2, hh = TH * Q / 2, X0 = W / 2, T = w.tiles, lava = R.lava;
  const tile = (x, y) => T[Math.max(0, Math.min(N - 1, y | 0)) * N + Math.max(0, Math.min(N - 1, x | 0))];
  // 1) 칸마다 땅 종류: 경계를 얼룩으로 흔들어 자연스럽게 만든다
  for (let y = 0; y < N * TH * Q; y++) {
    const b = y / hh, half = Math.min(y, N * TH * Q - y) * TW / TH;
    for (let x = Math.max(0, Math.ceil(X0 - half)); x < X0 + half && x < W; x++) {
      const a = (x + 0.5 - X0) / hw, u = (a + b) / 2, v = (b - a) / 2;
      let t = tile(u, v); if (t !== STONE) { t = tile(u + (at(wx, x, y * 2) - 0.5) * 0.8 + (at(fine, x, y) - 0.5) * 0.12, v + (at(wx, x + 97, y * 2 + 51) - 0.5) * 0.8); if (t === STONE) t = 0; }
      type[y * W + x] = t < 2 ? 0 : t;
    }
  }
  // 2) 색칠
  const G1 = tones(R.g1), G2 = tones(R.g2), sp = pack(ramp(R.sp)[3]), D = tones(R.dirt), K = tones(R.stone), A = tones(R.water), E = tones(R.edge);
  const grass = [sp, lerp(sp, G1[3], 0.5), G1[3], G2[3], lerp(G2[3], G2[4], 0.35)], dirt = [lerp(D[2], D[3], 0.6), D[3], lerp(D[3], D[4], 0.25), lerp(D[3], D[4], 0.55)];
  const water = lava ? [A[2], A[3], pack([240, 130, 40]), pack([255, 206, 92])] : [lerp(A[2], A[3], 0.35), lerp(A[2], A[3], 0.75), A[3], A[4]], foam = lava ? pack([255, 236, 160]) : lerp(A[5], pack([255, 255, 255]), 0.5);
  for (let y = 0; y < N * TH * Q; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, t = type[i]; if (t === OUT) continue;
    const m = at(mid, x, y * 2), f = at(fine, x, y * 2), n = at(big, x, y * 2) * 0.45 + m * 0.35 + f * 0.2;
    if (t === 0) { px[i] = grass[n < 0.3 ? 0 : n < 0.42 ? 1 : n < 0.56 ? 2 : n < 0.7 ? 3 : 4]; const d = type[i + W * 2]; if (d === DIRT || d === WATER) px[i] = grass[type[i + W] === t ? 4 : 0]; }
    else if (t === DIRT) { px[i] = dirt[n < 0.36 ? 0 : n < 0.52 ? 1 : n < 0.68 ? 2 : 3]; if (y > 3 && type[i - W * 3] === 0) px[i] = lerp(D[2], D[3], 0.2); }
    else if (t === STONE) {   // 두 줄로 어긋나게 깐 판석
      const a = (x + 0.5 - X0) / hw, b = y / hh, u = (a + b) / 2, v = (b - a) / 2, fu = u - (u | 0), row = v * 2 | 0, fv = v * 2 - row, s = (fu + (row % 2) * 0.35) % 1, p = s < 0.55 ? s / 0.55 : (s - 0.55) / 0.45, k = 0.1;
      const lone = Math.min(fu, 1 - fu, v - (v | 0), 1 - v + (v | 0)) < 0.05 + f * 0.05;
      px[i] = lone ? grass[1] : p < k * 0.6 || fv < k ? K[1] : p < k * 1.7 || fv < k * 2.1 ? K[4] : p > 1 - k || fv > 1 - k * 1.2 ? K[2] : n > 0.6 ? lerp(K[3], K[4], 0.5) : n < 0.36 ? lerp(K[2], K[3], 0.5) : K[3];
    } else {
      let k = 1; while (k < 13 && y >= k && (type[i - W * k] === WATER || type[i - W * k] === OUT)) k++;
      if (k < 8) px[i] = k < 2 ? E[1] : k < 4 ? E[4] : f > 0.55 ? E[3] : E[2];   // 물가의 흙벽
      else if (k < 10) px[i] = foam;
      else {
        const l = at(mid, x >> 1, y * 2) * 0.6 + at(big, x, y * 3) * 0.4; px[i] = water[l < 0.38 ? 0 : l < 0.52 ? 1 : l < 0.7 ? 2 : lava ? 3 : 2];
        if (Math.abs(l - 0.52) < 0.012 && f > 0.4) px[i] = water[3]; if (k < 13) px[i] = lerp(px[i], foam, 0.3);
        if (type[i + W] < WATER || type[i + 1] < WATER || type[i - 1] < WATER) px[i] = foam;
      }
    }
  }
  // 3) 가장자리 절벽
  for (let x = 0; x < W && !(R.disc || R.path); x++) {
    const e = Math.ceil(N * TH * Q - Math.abs(x + 0.5 - X0) * TH / TW), base = N * TH * Q / 2; if (e <= base) continue;
    const left = x < X0; for (let k = 0; k < CLIFF; k++) { const y = e + k; if (y >= H) break; const f = at(fine, x, k * 2), m = at(mid, x, k * 6), i = y * W + x; px[i] = k < 2 ? E[0] : k > CLIFF - 3 ? E[0] : E[Math.max(0, (left ? 3 : 2) - (m + f * 0.5 > 0.85 ? 1 : 0) - (k > 15 ? 1 : 0) + (f > 0.72 ? 1 : 0))]; }
  }
  if (R.disc || R.path) for (let x = 0; x < W; x++) for (let y = 0, k = CLIFF; y < H; y++) {   // 허공에 뜬 바닥: 바닥이 끝나는 곳마다 아래로 절벽
    const i = y * W + x; if (type[i] !== OUT) { k = 0; continue; } if (k >= CLIFF) continue;
    const m = at(mid, x, k * 6) + at(fine, x, k * 2) * 0.5; if (k > CLIFF * (0.45 + m * 0.4)) { k = CLIFF; continue; }
    px[i] = E[k < 2 ? 0 : Math.max(0, (x < X0 ? 3 : 2) + (m > 0.9 ? 1 : 0) - (k / 9 | 0))]; k++;
  }
  // 4) 풀포기, 조약돌, 꽃
  const stamp = (rows, x, y, pal) => rows.forEach((s, j) => { for (let i = 0; i < s.length; i++) if (s[i] !== '.') { const o = (y + j) * W + x + i; if (type[o] < STONE) px[o] = pal[s[i]]; } });
  const tp = { a: lerp(sp, G1[2], 0.4), b: lerp(G2[3], G2[4], 0.6) }, pp = { a: D[4], b: lerp(D[4], D[5], 0.5), c: D[1] }, fl = R.flowers.map(h => pack(ramp(h)[4])), n = N * N * 5;
  for (let q = 0; q < n; q++) {
    const u = r() * N, v = r() * N, x = Math.round((u - v) * hw + X0), y = Math.round((u + v) * hh), t = type[y * W + x], z = r(); if (x < 4 || x > W - 8 || y < 4) continue;
    if (t === 0) { if (z < 0.93) stamp(TUFT[q % 3], x, y, tp); else stamp(BLOOM[q % 3], x, y, { f: fl[q % fl.length], y: pack([255, 226, 120]), s: grass[0] }); }
    else if (t === DIRT && z < 0.45) stamp(PEB[q % 3], x, y, pp);
  }
  g.putImageData(img, 0, 0);
  // 5) 나무와 바위 그림자
  g.fillStyle = 'rgba(16,10,34,0.3)';
  for (const o of w.objs) { const x = Math.round((o.x - o.y) * hw + X0), y = Math.round((o.x + o.y) * hh), a = o.k === 'tree' ? 21 : o.k === 'rock' ? 14 : 6, b = Math.round(a * 0.42); for (let j = -b; j <= b; j++) { const k = Math.round(a * Math.sqrt(1 - (j / (b + 0.5)) ** 2)); g.fillRect(x - k + 2, y + j, k * 2, 1); } }
  return c;
}
