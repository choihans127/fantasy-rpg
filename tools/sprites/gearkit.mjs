// 장비 그림(img/g/) 칠하는 판: 납작한 조각을 차례로 겹쳐 세밀한 도트 그림 한 칸을 만든다. 무엇을 그리는지는 gearart.mjs에 있다.
// 조각마다 가장자리에서의 깊이로 볼록한 정도를 셈해 여덟 단계로 칠하고, 뒤의 조각과 만나는 곳마다 어두운 선을 긋는다.
import { ramp } from '../../js/ramp.js';
export const N = 64, Z = N / 48;   // 한 칸의 점 수. 그리는 쪽은 한 변을 48로 보고 자리를 적는다
const LINE = [20, 14, 28], mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), rad = (a) => a * Math.PI / 180, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const LIGHT = [-.52, -.66, .54], HALF = (() => { const h = [LIGHT[0], LIGHT[1], LIGHT[2] + 1], l = Math.hypot(...h); return h.map(v => v / l); })();
// 기준색 → 여덟 단계
const made = {}, tones = (c) => made[c] ||= (() => { const r = ramp(c); return [...Array(8).keys()].map(i => { const t = i / 7 * 5, k = Math.min(4, Math.floor(t)); return mixc(r[k], r[k + 1], t - k); }); })();
export const PRISM = ['#f48ac0', '#f8c070', '#8ae0a8', '#7ac4f8', '#b494f8'];
/* ----- 모양: 안쪽이 음수인 거리 ----- */
const seg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)); return [Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t), t]; };
const sdPoly = (p) => (x, y) => { let d = 1e9, s = 1; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; d = Math.min(d, seg(x, y, a, b)[0]); if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) s = -s; } return d * s; };
const sdTube = (p, r) => (x, y) => { let d = 1e9; for (let i = 0; i < p.length - 1; i++) { const [l, t] = seg(x, y, p[i], p[i + 1]); d = Math.min(d, l - r[i] - (r[i + 1] - r[i]) * t); } return d; };
const sdEll = (u, v, a, b) => (x, y) => { const X = x - u, Y = y - v, k0 = Math.hypot(X / a, Y / b), k1 = Math.hypot(X / a / a, Y / b / b); return k1 < 1e-6 ? -Math.min(a, b) : k0 * (k0 - 1) / k1; };
// 점들을 지나는 부드러운 선
export const bend = (p, n = 7) => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c; for (let k = 0; k < n; k++) { const t = k / n; o.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } } return [...o, p.at(-1)]; };
export const mirror = (p) => [...p, ...p.slice().reverse().map(([u, v]) => [u, -v])];   // 반쪽 윤곽을 축(v = 0)에 뒤집어 잇는다
/* ----- 판 ----- */
// 조각의 설정 o: mat 색 이름이나 (u, v) => 이름, b 가장자리가 둥근 폭, as 'round' 볼록 / 'facet' 두 면으로 꺾임 / 'flat' 납작, add (u, v) => 밝기, shine 번쩍임, line: 0 뒤와의 경계선 없음, cut 파낼 모양, thin 가는 것
// board의 dim(v): 그 뒤에 그리는 조각을 v만큼 어둡게 한다(뒤에 선 것)
// form: 레이드 세트의 종류(0 일반, 1 강화된, 2 타락한). 장식(orn)이 이것을 보고 달라진다
export function board(mats, form = 0) {
  const parts = [], sparks = [], st = { dim: 0 };
  const frame = (M) => {   // M: [cx, cy, 각도, 뒤집기 1/-1, 배율]. u는 그 각도로 뻗는 쪽, v는 그 오른쪽
    const [cx, cy, A, m, k] = M, c = Math.cos(rad(A)), s = Math.sin(rad(A)), inv = (x, y) => { const X = (x - cx) / k, Y = (y - cy) / k; return [X * c - Y * s, (X * s + Y * c) * m]; }, out = (u, v) => [cx + k * (u * c + v * m * s), cy + k * (-u * s + v * m * c)];
    const put = (f, mat, o = {}) => { const g = o.cut ? (u, v) => Math.max(f(u, v), -o.cut(u, v)) : f; parts.push({ dim: st.dim, f: (x, y) => g(...inv(x, y)) * k, inv, mat, as: 'round', ...o, b: (o.b || 2) * k }); };
    const F = {
      form, out, put,
      poly: (p, mat, o) => put(sdPoly(p), mat, { as: 'facet', ...o }),
      tube: (p, r0, r1, mat, o) => { const q = p.length > 2 ? bend(p) : p; put(sdTube(q, q.map((_, i) => { const t = i / (q.length - 1); return typeof r0 === 'function' ? r0(t) : r0 + (r1 - r0) * t; })), mat, { b: Math.max(typeof r0 === 'function' ? r0(.5) : r0, r1, 1), ...o }); },
      ell: (u, v, a, b, mat, o) => put(sdEll(u, v, a, b), mat, { b: Math.min(a, b), ...o }),
      ring: (u, v, r, w, mat, o) => put((x, y) => Math.abs(Math.hypot(x - u, y - v) - r) - w, mat, { b: w, ...o }),
      // 보석: 둥근 것과 모난 것. 왼쪽 위에 빛이 맺힌다
      gem: (u, v, r, mat = 'gem', o) => put(sdEll(u, v, r, r), mat, { b: r * 1.1, shine: .9, ...o }),
      dia: (u, v, a, b, mat = 'gem', o) => F.poly([[u + a, v], [u, v + b], [u - a, v], [u, v - b]], mat, { b: b, shine: .5, ...o }),
      // 잎이나 깃 한 장: (u, v)에서 각도 a로 길이 l, 너비 w
      leaf: (u, v, a, l, w, mat, o) => F.sub(u, v, a).poly(mirror(bend([[0, 0], [l * .28, w * .8], [l * .6, w * .85], [l, 0]], 5)), mat, { add: (x, y) => Math.abs(y) < .45 && x < l * .75 ? -.16 : 0, ...o }),
      plume: (u, v, a, l, w, mat, o) => F.sub(u, v, a).poly([...bend([[0, -w * .3], [l * .45, -w * .8], [l * .8, -w * .62], [l, -w * .3]], 5), ...bend([[l, -w * .3], [l * .8, w * .5], [l * .4, w * .7], [0, w * .3]], 5)], mat, { as: 'round', b: w, add: (x, y) => Math.abs(y + w * .1) < .4 ? -.14 : 0, ...o }),
      // 불꽃 한 갈래
      fire: (u, v, a, l, w, mat, o) => F.sub(u, v, a).poly([...bend([[-1, -w * .7], [l * .3, -w], [l * .62, -w * .25], [l, -w * .6]], 6), ...bend([[l, -w * .6], [l * .74, w * .55], [l * .36, w * .75], [-1, w * .7]], 6)], mat, { as: 'round', b: w * .9, ...o }),
      sub: (u, v, a = 0, k2 = 1) => { const [x, y] = out(u, v); return frame([x, y, A - a * m, m, k * k2]); },   // 각도는 u에서 v 쪽으로 돌면 양수
      flip: () => frame([cx, cy, A, -m, k]),
      both: (fn) => { fn(F); fn(F.flip()); },   // 축의 양쪽에 똑같이
      star: (u, v, r, c) => { sparks.push([...out(u, v), r, c]); },
    };
    return F;
  };
  return { dim: (v) => { st.dim = v; }, frame: (cx, cy, a = 45, k = 1) => frame([cx * Z, cy * Z, a, 1, k * Z]), paint: (glow, vein) => paint(parts, sparks, mats, glow, vein) };
}
function paint(parts, sparks, mats, glow, vein) {   // vein(x, y): 몸에 번진 금. 0 없음, 1 가장자리, 2 빛나는 가운데
  const px = new Array(N * N).fill(null), at = (x, y) => x < 0 || y < 0 || x >= N || y >= N ? null : px[y * N + x];
  for (const p of parts) {
    const on = new Uint8Array(N * N), S = 4;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const d = p.f(x + .5, y + .5); if (d > 1.2) continue; let n = 0;
      if (d < -1.2) n = S * S; else for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) if (p.f(x + (i + .5) / S, y + (j + .5) / S) < 0) n++;
      if (n >= S * S * (p.thin ? .3 : .48)) on[y * N + x] = 1;
    }
    if (p.line !== 0) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const q = at(x, y); if (q && !on[y * N + x] && (x && on[y * N + x - 1] || x < N - 1 && on[y * N + x + 1] || y && on[y * N + x - N] || y < N - 1 && on[y * N + x + N])) q.c = mixc(tones(q.m)[0], LINE, .45); }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (!on[y * N + x]) continue; const X = x + .5, Y = y + .5, e = .35, d = Math.max(0, -p.f(X, Y)), gx = p.f(X + e, Y) - p.f(X - e, Y), gy = p.f(X, Y + e) - p.f(X, Y - e), l = Math.hypot(gx, gy) || 1, k = clamp(d / p.b);
      const w = p.as === 'facet' ? .62 : p.as === 'flat' ? (d < 1.1 ? .6 : 0) : Math.sqrt(1 - k * k) * .92, n = [gx / l * w, gy / l * w, Math.sqrt(1 - w * w)], [u, v] = p.inv(X, Y);
      let m = typeof p.mat === 'function' ? p.mat(u, v) : p.mat; m = mats[m] || m;
      let s = .22 + .7 * Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]) + (p.shine ?? .3) * Math.max(0, n[0] * HALF[0] + n[1] * HALF[1] + n[2] * HALF[2]) ** 22 + (p.add ? p.add(u, v) : 0);
      if (p.lit) s = p.lit + (1 - p.lit) * k;   // 스스로 빛나는 것은 가운데가 가장 밝다
      const V = vein && !p.lit && !p.dim && d > .8 ? vein(x, y) : 0; if (V) { px[y * N + x] = { m, c: V > 1 ? [226, 150, 255] : [84, 30, 120] }; continue; }
      px[y * N + x] = { m, c: p.dim ? mixc(tones(m)[Math.floor(clamp(s, 0, .999) * 8)], LINE, p.dim) : tones(m)[Math.floor(clamp(s, 0, .999) * 8)] };
    }
  }
  const out = Buffer.alloc(N * N * 4), set = (x, y, c, a = 255) => { if (x >= 0 && y >= 0 && x < N && y < N) out.set([...c.map(v => Math.round(clamp(v, 0, 255))), a], (y * N + x) * 4); }, by = (x, y, f) => f(x - 1, y) || f(x + 1, y) || f(x, y - 1) || f(x, y + 1), edge = (x, y) => !at(x, y) && by(x, y, at), halo = glow && tones(glow)[4];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const p = at(x, y); if (p) set(x, y, p.c); else if (edge(x, y)) set(x, y, LINE); else if (halo && by(x, y, edge)) set(x, y, halo, 120); }
  for (const [x, y, r, c] of sparks) { const X = Math.floor(x), Y = Math.floor(y), t = tones(mats[c] || c); if ([[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].some(([a, b]) => at(X + a, Y + b) || edge(X + a, Y + b))) continue; for (let i = 1; i <= r; i++) for (const [a, b] of [[i, 0], [-i, 0], [0, i], [0, -i]]) set(X + a, Y + b, t[i === r ? 4 : 6]); set(X, Y, [255, 255, 255]); }
  return out;
}
