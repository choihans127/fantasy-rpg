// 3인과 4인 원정 던전의 그림: 바닥 예고(ZONES, 기술의 kind)와 몸 곁의 표시(PROPS, 소품의 t). 부르는 곳은 fx.js의 drawZone과 drawProp, 기술은 deepmoves.js
// 붓(B)은 fx.js의 것을 빌려 쓴다. 바닥은 효과 판에 찍으니 fillStyle, globalAlpha, fillRect만 쓴다
const TAU = Math.PI * 2, R2 = Math.SQRT1_2, rnd = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
// 둥근 방 안에서 test(맵의 dx, dy)가 참인 곳을 가로줄로 나눠 예고마다 한 번만 재어 둔다: [x, y, 길이]
function runs(z, rx, test) {
  if (z.runs?.rx === rx) return z.runs; const u = rx / z.r * R2, L = []; L.rx = rx;
  for (let j = -Math.floor(rx / 2); j <= rx / 2; j++) { const w = Math.floor(Math.sqrt(Math.max(0, rx * rx - 4 * j * j))); let s = null; for (let i = -w; i <= w + 1; i++) { const on = i <= w && test((i / u + 2 * j / u) / 2, (2 * j / u - i / u) / 2); if (on && s === null) s = i; else if (!on && s !== null) { L.push([s, j, i - s]); s = null; } } }
  return z.runs = L;
}
const fill = (B, L, x, y, c, a, k = 1) => { B.al(a); B.g.fillStyle = c; x = B.H(x); y = B.H(y); for (const [i, j, w] of L) { const q = k < 1 ? Math.round(w * k) : w; if (q > 0) B.g.fillRect(x + i + (w - q >> 1), y + j, q, 1); } };
const edges = (B, L, x, y, c, a) => { B.al(a); B.g.fillStyle = c; x = B.H(x); y = B.H(y); for (const [i, j, w] of L) if (w > 2) { B.g.fillRect(x + i, y + j, 1.5, 1); B.g.fillRect(x + i + w - 1.5, y + j, 1.5, 1); } };
const at = (x, y, u, dx, dy) => [x + (dx - dy) * u * R2, y + (dx + dy) * u * R2 / 2];
const SNOW = ['#2a5a7a', '#4a8ab4', '#7ac0e4', '#a8e0f8', '#d8f4ff', '#ffffff'];   // FIRE와 같은 차례의 얼음색. 기술의 hue가 정한다
const life = (z) => z.live ? Math.min(1, (z.t - z.d) / z.hold) : 0;
const mod = (a, n) => ((a % n) + n) % n;
function warn(B, L, x, y, k, red, col) { fill(B, L, x, y, red[3], 0.26); fill(B, L, x, y, col, 0.4, k); edges(B, L, x, y, red[4], 0.9); }

export const ZONES = {
  lanes(B, x, y, rx, k, z) {
    const nx = -Math.sin(z.ang), ny = Math.cos(z.ang), L = runs(z, rx, (a, b) => mod((a * nx + b * ny) / z.w + 0.5 + z.odd, 2) < 1), u = rx / z.r, e = life(z), hot = z.hue === 'fire', c = hot ? B.FIRE : B.ICE, top = hot ? '#ffe08a' : '#eef8ff', ca = Math.cos(z.ang), sa = Math.sin(z.ang);
    if (!z.live) warn(B, L, x, y, k, B.tone('#ff4a30'), c[4]); else { fill(B, L, x, y, top, 0.75 * (1 - e)); fill(B, L, x, y, c[3], 0.35 * (1 - e)); }
    // 줄을 따라 굴러오는 눈덩이. 터질 때가 되면 빨라진다
    const n = Math.ceil(z.r / z.w); for (let i = -n; i <= n; i++) { if (mod(i + z.odd, 2)) continue; for (let j = 0; j < 7; j++) { const o = i * z.w + (rnd(i * 7 + j) - 0.5) * z.w * 0.7, q = z.live ? e * 1.3 : k * k * 0.8, d = ((rnd(i * 13 + j * 3) + q) % 1 * 2 - 1) * z.r; if (d * d + o * o > z.r * z.r * 0.92) continue; const [X, Y] = at(x, y, u, ca * d + nx * o, sa * d + ny * o), r = (z.live ? 5 : 2) + rnd(j + i) * 3; B.al(z.live ? 1 - e : 0.4 + k * 0.5); B.disc(X, Y - r * 0.4, r, c[2], r * 0.7); B.disc(X - r * 0.15, Y - r * 0.65, r * 0.8, top, r * 0.55); } }
  },
  plates(B, x, y, rx, k, z) {
    const u = rx / z.r, cell = (v) => Math.floor(v / z.c + 0.5), L = runs(z, rx, (a, b) => mod(cell(a) + cell(b) + z.odd, 2) === 0), e = life(z), F = B.FIRE;
    if (z.live) { fill(B, L, x, y, F[4], 0.8 * (1 - e)); fill(B, L, x, y, F[5], 0.6 * (1 - e), 1 - e); } else { fill(B, L, x, y, F[1], 0.34); fill(B, L, x, y, F[3], 0.15 + 0.38 * k, k); edges(B, L, x, y, F[3], 0.95); }
    const n = Math.ceil(z.r / z.c); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { if (mod(i + j + z.odd, 2) || Math.hypot(i, j) * z.c > z.r - 0.8) continue; const [X, Y] = at(x, y, u, i * z.c, j * z.c), s = z.c * u * R2 * 0.55; B.al(z.live ? 1 - e : 0.25 + 0.6 * k); for (const [a, b] of [[1, 0], [0, 0.5], [-1, 0], [0, -0.5]]) B.line(X + a * s, Y + b * s, X + b * 2 * s, Y - a * s / 2, z.live ? F[5] : F[4], 1); }   // 칸마다 벌어진 금
  },
  crack(B, x, y, rx, k, z) {
    const u = rx / z.r, hot = z.hue === 'fire', c = hot ? B.FIRE : B.ICE, deep = hot ? ['#b03414', '#f07a22', '#ffd060', '#5a4048', '#7a5a5e'] : ['#12344e', '#1e5474', '#dff4ff', c[4], '#f2fbff'], C = Math.cos(z.ang), S = Math.sin(z.ang), C2 = Math.cos(z.ang + z.wide), S2 = Math.sin(z.ang + z.wide), L = runs(z, rx, (a, b) => C * b - S * a >= 0 && C2 * b - S2 * a < 0 && a * a + b * b > z.hub * z.hub);
    if (!z.live) { warn(B, L, x, y, k, B.tone('#ff4a30'), c[4]); for (let i = 0; i < 9; i++) { let a = z.ang + z.wide * (i + 0.5) / 9, d = z.hub, [X, Y] = at(x, y, u, Math.cos(a) * d, Math.sin(a) * d); B.al(0.9); for (let j = 1; j < 7 && d < z.r * Math.min(1, k * 1.3); j++) { a += (rnd(i * 9 + j) - 0.5) * 0.3; d = Math.min(z.r, d + z.r / 6); const [X2, Y2] = at(x, y, u, Math.cos(a) * d, Math.sin(a) * d); B.line(X, Y + 1, X2, Y2 + 1, c[1], 1.5); B.line(X, Y, X2, Y2, hot ? '#ffd060' : '#f4fbff', 1); X = X2; Y = Y2; } } return; }
    const t = z.t - z.d, out = Math.min(1, t * 4) * Math.min(1, (z.hold - t) * 2); fill(B, L, x, y, deep[0], 0.86 * out); fill(B, L, x, y + 1, deep[1], 0.5 * out, 0.7); edges(B, L, x, y, deep[2], out); B.al(out);
    for (let i = 0; i < 11; i++) { const a = z.ang + z.wide * (0.12 + rnd(i * 3 + 1) * 0.76), d = z.hub + 0.8 + rnd(i * 5) * (z.r - z.hub - 1.4), [X, Y] = at(x, y, u, Math.cos(a) * d, Math.sin(a) * d), r = 3 + rnd(i) * 5, b = Math.sin(z.t * 2 + i) * 0.8; B.al(out); B.disc(X, Y + 1.5 + b, r, c[1], r * 0.45); B.disc(X, Y + b, r, deep[3], r * 0.45); B.disc(X - r * 0.15, Y - 0.5 + b, r * 0.7, deep[4], r * 0.28); }   // 떠다니는 얼음 조각
  },
  duo(B, x, y, rx, k, z) {
    const G = B.tone('#3fd86a'), ok = z.full(), c = ok ? G : B.tone('#ffc04a'); B.al(0.28); B.disc(x, y, rx, c[3], rx / 2); B.al(0.35); B.disc(x, y, rx * k, c[4], rx * k / 2); B.al(0.95); B.hoop(x, y, rx, rx / 2, 1.5, c[4]); B.hoop(x, y, rx * 0.8, rx * 0.4, 0.5, c[5], 0, TAU, 4);
    for (let i = 0; i < z.need; i++) { const X = x + (i - (z.need - 1) / 2) * 12; B.al(0.9); B.disc(X, y - 2.5, 2.6, c[5], 2.2); B.disc(X, y + 2, 4.4, c[5], 2); }   // 필요한 사람 수
  },
  wave(B, x, y, rx, k, z) {
    const r = z.rad(), u = rx / z.r, F = z.hue === 'ice' ? SNOW : B.FIRE, A = z.ang + Math.PI / 4; if (r < 0 && r <= -1 || r > z.r) return; const G = B.tone('#3fd86a');
    const edge = (q, col, a) => { const X = x + Math.cos(A + q) * rx, Y = y + Math.sin(A + q) * rx / 2; B.al(a); B.line(x + Math.cos(A + q) * u, y + Math.sin(A + q) * u / 2, X, Y, col, 1); };
    for (const s of [-1, 1]) edge(z.open * s, G[4], r < 0 ? 0.5 * (1 + r) + 0.2 : 0.35); if (r < 0) return; const R = r * u, n = Math.max(20, Math.round(R * 0.55));
    for (let i = 0; i < n; i++) { const q = z.open + (TAU - z.open * 2) * i / (n - 1), a = A + q, X = x + Math.cos(a) * R, Y = y + Math.sin(a) * R / 2, h = 7 + 5 * Math.sin(z.t * 14 + i * 2.1) + rnd(i) * 3; B.al(0.4); B.disc(X, Y, 6, F[1], 3); B.al(0.95); B.shard(X, Y + 2, h + 4, 4, (rnd(i * 3) - 0.5) * 0.4, [F[1], F[1], F[2], F[2], F[3], F[3]]); B.shard(X, Y + 1.5, h * 0.7, 2.6, 0, [F[3], F[3], F[3], F[4], F[4], F[5]]); }
  },
  ebb(B, x, y, rx, k, z) {
    const u = rx / z.r, r = z.hole * u, F = z.hue === 'ice' ? SNOW : B.FIRE, G = B.tone('#3fd86a'), t = z.t - z.d, out = z.live ? Math.min(1, (z.hold - t) * 2) : 0, from = z.live ? r : rx - (rx - r) * k; B.al(0.22 * (z.live ? out : 1)); B.band(x, y, r, rx, F[2]);
    B.al(z.live ? 0.82 * out : 0.5); B.band(x, y, from, rx, F[2]); B.al(z.live ? 0.9 * out : 0.5); for (let i = 0; i < 46; i++) { const a = i * 2.4 + z.t * 0.12, d = from + (rx - from) * rnd(i * 7), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d / 2, w = 5 + rnd(i) * 9; B.g.fillStyle = i % 3 ? F[3] : F[4]; B.g.fillRect(B.H(X), B.H(Y), w, 1); B.g.fillRect(B.H(X + w * 0.6), B.H(Y + 1), w * 0.6, 1); }
    B.al(0.95 * (z.live ? out : 1)); B.hoop(x, y, from, from / 2, 1.5, F[4]); B.hoop(x, y, from - 1.5, from / 2 - 1, 0.5, F[5]); if (!z.live) { B.al(0.2); B.disc(x, y, r, G[4], r / 2); } B.al(0.9); B.hoop(x, y, r - 3, r / 2 - 1.5, 1, G[5], 0, TAU, 4);
  },
};
export const PROPS = {
  tie(B, o, x, y, t) {   // 얼음 사슬. 멀어질수록 팽팽하고 밝아진다
    const c = B.ICE, X = (o.dx - o.dy) * 16, Y = (o.dx + o.dy) * 8, n = Math.max(2, Math.round(Math.hypot(X, Y * 1.4) / 4)), sag = Math.max(0, 1 - o.k) * 14, hot = o.left < 0.35 && t * 8 % 1 < 0.5;
    for (let i = -n; i <= n; i++) { const q = i / n, px = x + X * q, py = y - 13 + Y * q + sag * (1 - q * q), r = i % 2 ? 2 : 3; B.al(1); B.disc(px, py, r + 1, B.INK, r * 0.8 + 1); B.disc(px, py, r, hot ? '#ff8a6a' : c[o.k > 0.75 ? 5 : 4], r * 0.8); if (!(i % 2)) B.disc(px, py, 1.2, c[1], 1); }
    for (const s of [-1, 1]) { B.al(0.9); B.hoop(x + X * s, y - 12 + Y * s, 9, 4, 2, B.INK); B.hoop(x + X * s, y - 12 + Y * s, 9, 4, 1, c[5]); }
  },
  gaze(B, o, x, y, t) {   // 머리 위의 큰 눈. 차오르는 동안은 감겨 있고, 뜨면 움직이지 않는다
    const Y = y - 78, w = 24, h = o.open ? 13 : 1 + 4 * o.k * o.k; B.al(0.16); B.disc(x, Y, w * 1.5, o.open ? '#ffd060' : B.ICE[4], w); for (const [e, c] of [[2, B.INK], [0.8, o.open ? '#ffe9a0' : '#cfe4f4'], [0, o.open ? '#fffbe8' : '#8aa8c4']]) { B.al(1); B.g.fillStyle = c; for (let j = -h - e; j <= h + e; j += 0.5) { const q = (w + e) * Math.sqrt(Math.max(0, 1 - Math.abs(j / (h + e)) ** 1.3)); B.g.fillRect(B.H(x - q), B.H(Y + j), B.H(q * 2), 0.5); } }
    if (o.open) { B.disc(x, Y, 11, '#a05a10'); B.disc(x, Y, 9.5, '#ffb020'); B.disc(x, Y, 5, B.INK, 9); B.disc(x - 3, Y - 4, 2.2, '#ffffff'); B.al(0.5); const k = t * 1.2 % 1; B.al(0.7 * (1 - k)); B.hoop(x, Y, 24 + k * 50, 13 + k * 27, 1.5, '#ffe08a'); } else { B.al(1); for (let i = -2; i <= 2; i++) B.line(x + i * 8, Y + h + 1, x + i * 10, Y + h + 5, B.INK, 1); }
  },
  ember(B, o, x, y, t) {   // 머리 위의 불씨. 남은 시간만큼 둘레의 고리가 줄어든다
    const F = B.FIRE, Y = y - 46 + Math.sin(t * 6), r = 5.5 + (1 - o.k) * 4; B.al(0.25); B.disc(x, Y, r + 9, F[3]); B.al(1); B.disc(x, Y, r + 1, B.INK); B.disc(x, Y, r, F[2]); B.shard(x, Y - r * 0.3, r * 2.4, r * 0.8, Math.sin(t * 9) * 0.2, [F[2], F[2], F[3], F[3], F[4], F[4]]); B.disc(x, Y, r * 0.75, F[3]); B.disc(x, Y + 0.5, r * 0.45, F[5]); B.hoop(x, Y, r + 5, r + 5, 2.5, B.INK); B.hoop(x, Y, r + 5, r + 5, 1.5, o.k < 0.35 ? '#ff5a3a' : F[4], -Math.PI / 2, -Math.PI / 2 + TAU * o.k); B.al(0.5); B.disc(x, y, 12, F[3], 6);
  },
  catch(B, o, x, y, t) { const G = B.tone('#3fd86a'), k = t * 1.6 % 1, Y = y - 44 - Math.abs(Math.sin(t * 5)) * 3; B.al(0.9 * (1 - k)); B.hoop(x, y, 20 - k * 10, 10 - k * 5, 1.5, G[5]); B.al(1); for (const [w, c] of [[3.5, B.INK], [1.5, G[5]]]) for (const s of [-1, 1]) B.line(x, Y, x + s * 5, Y - 5, c, w); },   // 불씨를 받을 사람
  boulder(B, o, x, y, t) { const k = o.k, z = 150 * (1 - k * k), Y = y - 12 - z; if (k < 0.25) return; if (o.hue === 'ice') { const c = B.ICE; B.al(Math.min(1, (k - 0.25) * 5)); for (const [e, q] of [[1.5, B.INK], [0, c[3]], [-3, c[5]]]) for (let j = -24; j <= 14; j++) { const w = (j < 2 ? 11 * (j + 24) / 26 * 0.9 + 1 : 11 * (1 - (j - 2) / 13) + 1) + e; if (w > 0) { B.g.fillStyle = q; B.g.fillRect(B.H(x - w + (e < -1 ? -2 : 0)), B.H(Y - j), B.H(e < -1 ? w : w * 2), 1); } } return; }
    B.al(Math.min(1, (k - 0.25) * 5)); B.disc(x, Y, 17, B.INK, 15); B.disc(x, Y, 16, '#4a3a40', 14); B.disc(x - 2, Y - 3, 12.5, '#6e5a60', 10); B.disc(x - 4, Y - 6, 7, '#927c80', 5); for (const [a, b, c, d] of [[-9, 2, -1, 5], [-1, 5, 6, 1], [6, 1, 12, 4], [-1, 5, 1, 12]]) { B.line(x + a, Y + b, x + c, Y + d, '#b03a18', 1.5); B.line(x + a, Y + b, x + c, Y + d, '#ffb04a', 0.5); } },
};
