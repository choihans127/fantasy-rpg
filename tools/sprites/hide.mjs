// 몬스터의 살결과 생김새 부품: 털, 비늘, 껍데기, 나무껍질, 바위, 깃털의 결과 눈, 발톱, 털 뭉치
// 결은 조각에 붙은 자리(loc)로 셈하니 걸어도 미끄러지지 않는다. 밝기만이 아니라 겉면을 실제로 올리고 내려 빛을 받는다
import { add, sub, mul, mix, norm, len, dot, cross, ap, mm, ry, cone, ell, tri, last, prims } from './engine.mjs';
const PI = Math.PI, TAU = PI * 2, S2 = [-1, 1];
export const rnd = (i, j = 0) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const rnd3 = (i, j, k) => rnd(i + k * 57.31, j + k * 13.7);
// 부드러운 얼룩 (0~1)
export const cloud = (x, y, z) => { const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), f = (t) => t * t * (3 - 2 * t), u = f(x - a), v = f(y - b), w = f(z - c), l = (p, q, t) => p + (q - p) * t, g = (i, j, k) => rnd3(a + i, b + j, c + k);
  return l(l(l(g(0, 0, 0), g(1, 0, 0), u), l(g(0, 1, 0), g(1, 1, 0), u), v), l(l(g(0, 0, 1), g(1, 0, 1), u), l(g(0, 1, 1), g(1, 1, 1), u), v), w); };

/* ----- 결: 자리 [u 둘레(0~n), v 결이 흐르는 쪽] → { h 높이 0~1, s 밝기, mat } ----- */
// 지붕널처럼 앞 줄이 뒷줄을 덮는 조각. tip 1은 뾰족(털), 0은 둥금(비늘)
const shingle = (u, v, n, tip) => {
  const j0 = Math.floor(v);
  for (let j = j0 - 1; j <= j0; j++) { const x = u + (j & 1) * .5, i = Math.floor(x), a = Math.abs(x - i - .5) * 2, t = (v - j) / 1.75, id = ((i % n) + n) % n, w = tip ? 1.1 - Math.max(0, t - .2) ** 1.2 * 1.35 : t < .45 ? 1.08 : Math.sqrt(Math.max(0, 1 - ((t - .45) / .55) ** 2)) * 1.08; if (a < w && t < 1) return { t, a, e: w - a, r: rnd(id, j) }; }
  return { t: 0, a: 1, e: 0, r: .5 };
};
export const pelt = (deep = .28) => (u, v, n) => { const g = shingle(u, v + Math.sin(u * 2.4) * .3 + Math.sin(u * 5.3 + v * .7) * .22, n, 1); return { h: g.t, s: (g.t - .5) * deep + (g.r - .5) * .1 - (g.a < .16 && g.t > .3 ? .05 : 0) }; };
export const scales = (deep = .34) => (u, v, n) => { const g = shingle(u, v, n, 0); return { h: g.t * (1 - g.a * .3), s: (g.t - .55) * deep + (g.r - .5) * .1 - (g.e < .16 ? .1 : 0) + (g.a < .3 && g.t > .55 ? .07 : 0) }; };
export const plumes = (deep = .3) => (u, v, n) => { const g = shingle(u, v, n, 0); return { h: g.t, s: (g.t - .5) * deep + (g.r - .5) * .1 - (g.a < .14 ? .14 : 0) + Math.sin(g.t * 16 + g.a * 5) * .03 }; };
export const bark = (deep = .26) => (u, v, n) => { const w = u + Math.sin(v * 1.3) * .35 + Math.sin(v * .5 + u) * .3, k = Math.abs((w % 1 + 1) % 1 - .5) * 2, c = ((v * .5 + rnd(Math.floor(((w % n) + n) % n)) * 3) % 1 + 1) % 1; return { h: Math.min(1, (1 - k) * 2.4), s: k > .72 ? -deep : (c < .1 ? -deep * .7 : 0) + (k < .3 ? .08 : 0) }; };
// 껍데기: 가로로 이어진 판. 판마다 앞 끝이 밝고 이음매가 어둡다. 작은 홈이 드문드문 있다
export const plates = (deep = .24, pit = .06) => (u, v, n) => { const k = (v % 1 + 1) % 1, i = Math.floor(u * 2), j = Math.floor(v * 3); return { h: k < .12 ? 0 : 1 - k * .3, s: (k < .12 ? -deep : k < .3 ? .1 : (.5 - k) * .1) - (rnd(((i % (2 * n)) + 2 * n) % (2 * n), j) > .86 ? pit * 1.6 : 0) }; };
// 겉면에 결을 입힌다(바로 앞 도형에). uv: loc → [둘레 0~1, 흐르는 길이]. n 한 바퀴의 수, l 한 줄의 길이, amp 높이
export const wear = (tex, n, l, amp, uv, keep) => { const p = last(), f0 = p.f, d0 = p.dec, at = p.loc; n = Math.max(3, Math.round(n));
  const g = (q) => { const [a, v] = uv(q); return tex(a * n, v / l, n); };
  p.own = 1; p.R += amp; p.f = (x) => { const d = f0(x); return d > amp * 4 ? d - amp : d - amp * g(at(x)).h; };
  p.dec = (q) => { const o = d0 ? d0(q) : null; if (o?.bare || keep && keep(q)) return o; const t = g(q); return { mat: t.mat, ...o, s: (o?.s || 0) + t.s }; }; return p; };
// 타원의 결이 흐르는 방향: 뒤로(-z), 아래로(-y), 앞에서 둘레로
export const along = { back: q => [Math.atan2(q[0], q[1]) / TAU, -q[2] + 40], down: q => [Math.atan2(q[0], q[2]) / TAU, -q[1] + 40], up: q => [Math.atan2(q[0], q[2]) / TAU, q[1] + 40] };
export const hide = (c, r, m, mat, tex, n, l, amp, uv = along.back, dec, keep) => { ell(c, r, m, mat, dec); return wear(tex, n, l, amp, uv, keep); };
// 둘레 자리까지 아는 원뿔. loc는 [옆, 0~1, 앞]. 결이 있으면 a에서 b로 흐른다
export const limb = (a, b, ra, rb, mat, dec, tex, n, l, amp = .25) => { cone(a, b, ra, rb, mat, dec); const p = last(), d = sub(b, a), L = len(d) || 1, Y = norm(d), h = Math.abs(Y[2]) > .9 ? [0, 1, 0] : [0, 0, 1], X = norm(cross(Y, h)), Z = cross(X, Y); p.loc = (v) => { const q = sub(v, a); return [dot(q, X), dot(q, Y) / L, dot(q, Z)]; }; if (tex) wear(tex, n, l, amp, q => [Math.atan2(q[0], q[2]) / TAU, q[1] * L + 40]); return p; };
// 여러 점을 잇는 굵기가 변하는 줄기
export const rope = (pts, r, mat, dec, tex, n, l, amp) => { const N = pts.length - 1, R = (i) => typeof r === 'function' ? r(i / N) : r[0] + (r[1] - r[0]) * i / N; for (let i = 0; i < N; i++) limb(pts[i], pts[i + 1], R(i), R(i + 1), mat, dec && (q => dec(q, (i + q[1]) / N)), tex, n, l, amp); };
// 점들을 부드럽게 지나는 곡선
export const curve = (p, n = 4) => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c; for (let k = 0; k < n; k++) { const t = k / n; o.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } } return [...o, p.at(-1)]; };

/* ----- 바위: 모난 면과 갈라진 금 ----- */
const cells = (x, y, z) => { const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z); let d1 = 9, d2 = 9, id = 0, n = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const u = a + i, v = b + j, w = c + k, r = rnd3(u, v, w), dx = u + .15 + r * .7 - x, dy = v + .15 + rnd3(v, w, u) * .7 - y, dz = w + .15 + rnd3(w, u, v) * .7 - z, d = dx * dx + dy * dy + dz * dz; if (d < d1) { d2 = d1; d1 = d; id = r; n = dy * .8 - dx * .5; } else if (d < d2) d2 = d; } return [Math.sqrt(d2) - Math.sqrt(d1), id, n]; };
// size: 면 하나의 크기, vein: 금에 드러나는 재질(드문 금만)
export const rock = (size, amp = .3, vein, rare = .6, p = last()) => { const f0 = p.f, d0 = p.dec, at = p.loc, k = 1 / size, o = rnd(Math.round(p.c[0] * 0 + p.R * 91)) * 20;
  p.own = 1; p.R += amp; p.f = (x) => { const d = f0(x); if (d > amp * 4) return d - amp; const q = at(x), [e, id] = cells(q[0] * k + o, q[1] * k + 9, q[2] * k + 9); return d - amp * (e < .09 ? .1 : .55 + id * .45); };
  p.dec = (q) => { const g = d0 ? d0(q) : null; if (g?.mat) return g; const [e, id, n] = cells(q[0] * k + o, q[1] * k + 9, q[2] * k + 9), c = e < .1, v = vein && c && cloud(q[0] * k * .6 + o, q[1] * k * .6 + 3, q[2] * k * .6 + 5) > rare; return v ? { mat: vein, s: .05 } : { s: (g?.s || 0) + (c ? -.26 : (id - .5) * .14 + n * .12 + (e < .2 ? .07 : 0)) }; }; return p; };

/* ----- 부품 ----- */
// 모난 결정: 여섯 면이 저마다 다른 밝기. a에서 b로, 끝은 뾰족하게. base: 뿌리의 반대쪽도 뾰족하게
export const prism = (a, b, r, mat, s = 0, cut = .68) => { const m = mix(a, b, cut), f = (q) => { const k = Math.floor((Math.atan2(q[0], q[2]) / TAU + 1) * 6) % 6; return { s: s + [.2, .02, -.16, -.1, .1, -.02][k] + q[1] * .06 }; }; limb(a, m, r * .82, r, mat, f); limb(m, b, r, .06, mat, q => ({ s: f(q).s + .1 })); };
// 날개의 막: 손목 w에서 두 손가락 끝 p, q 사이. 결이 부챗살처럼 퍼지고 가장자리가 밝다
export const web = (w, p, q, mat, s = 0, r = .34, veins = 3) => { tri(w, p, q, r, mat); last().own = 1; const A = sub(p, w), B = sub(q, w), aa = dot(A, A), bb = dot(B, B), ab = dot(A, B), D = aa * bb - ab * ab || 1; last().dec = (v) => { const x = dot(v, A), y = dot(v, B), i = (x * bb - y * ab) / D, j = (y * aa - x * ab) / D, d = i + j, f = j / (d || 1), k = Math.abs(((f * veins) % 1 + 1) % 1 - .5) * 2; return { s: s + (d > .9 ? .14 : (d - .6) * .2) - (k > .8 && d > .25 ? .15 : 0) + Math.sin(d * 21) * .025 }; }; };
// 박쥐 날개 한 장: 어깨 sh, 손목 wr, 손가락 끝들 tips, 몸에 닿는 아래쪽 lo
export const wing = (sh, wr, tips, lo, up, bone, mem, nail = 'bone', r = 1.3) => {
  limb(sh, wr, r * 1.2, r * .85, bone, q => ({ s: Math.sin(q[1] * 30) * .05 })); ell(wr, [r, r, r], ry(0), bone); horn([wr, add(wr, mul(up, r * 1.6)), add(wr, add(mul(up, r * 2.7), [0, 0, r * .7]))], r * .55, nail, 3);
  for (const t of tips) { const m = add(mix(wr, t, .5), mul(up, r * .4)); cone(wr, m, r * .7, r * .5, bone); ell(m, [r * .6, r * .6, r * .6], ry(0), bone); cone(m, t, r * .48, r * .18, bone); claw(t, add(t, mul(norm(sub(t, wr)), r * 1.2)), r * .3, nail); }
  [...tips, lo].slice(1).forEach((b, i) => { const a = tips[i], m = mix(mix(a, b, .5), wr, .2), n = mix(mix(a, m, .55), wr, .04), n2 = mix(mix(m, b, .45), wr, .04); web(wr, a, n, mem, -i * .05); web(wr, n, m, mem, -i * .05 - .04); web(wr, m, n2, mem, -i * .05 - .07); web(wr, n2, b, mem, -i * .05 - .05); }); web(wr, sh, lo, mem, -.12);
};
// 사마귀나 징: 겉에 박힌 작은 알갱이들
export const studs = (list, r, m, mat, s = .08) => { for (const p of list) ell(p, [r, r, r], m, mat, q => ({ s: q[1] < 0 ? s - .12 : s })); };
// 눈 한 쌍: 어두운 테두리, 위가 그늘진 눈동자, 동공, 빛점. slit 세로 동공, lid 위 눈꺼풀이 덮는 정도, tilt 눈꼬리
export const eyes = (at, m, x, y, z, r, { mat = 'eye', slit = 0, lid = 0, tilt = .2, pup = 'dark', wide = 1, cx = .12 } = {}) => { for (const s of S2) { const M = mm(m, ry(s * .32)); ell(at([s * x, y, z]), [r * wide, r * 1.05, r * .72], M, mat, q => { const a = q[0] / r / wide, b = q[1] / r / 1.05, d = Math.hypot(a, b); if (q[2] < 0 || d > .86 || b > .78 - lid + a * s * tilt) return { mat: 'dark', s: -.7, bare: 1 }; if (Math.hypot(a + .36, b - .34) < .24) return { mat: 'white', s: .6, bare: 1 }; const px = a + s * cx; if (pup && (slit ? Math.abs(px) < slit * (1 - Math.abs(b)) && Math.abs(b) < .8 : Math.hypot(px, b) < .36)) return { mat: pup, s: -.7, bare: 1 }; return { mat, s: .34 - Math.max(0, b + .1) * .4, bare: 1 }; }); } };
// 빛나는 눈: 가운데가 희게 타고 둘레로 번진다
export const embers = (at, m, x, y, z, r, mat = 'glow', wide = 1.15) => { for (const s of S2) ell(at([s * x, y, z]), [r * wide, r, r * .6], m, mat, q => { const d = Math.hypot(q[0] / r / wide, q[1] / r); return { mat: d < .45 ? 'white' : mat, s: d < .45 ? .5 : .32 - d * .3, bare: 1 }; }); };
// 털 뭉치: p에서 d로 길이 l. 굽은 갈래 k개
export const tuft = (p, d, l, r, mat, s = 0, bend = [0, -.25, 0]) => { const a = add(p, mul(d, l * .5)), b = add(add(p, mul(d, l)), mul(bend, l)); cone(p, a, r, r * .78, mat, () => ({ s: s - .05 })); cone(a, b, r * .78, .08, mat, q => ({ s: s + q[1] * .1 })); };
// 발톱: 밝은 등과 어두운 뿌리
export const claw = (a, b, r, mat = 'bone') => cone(a, b, r, .1, mat, q => ({ s: q[1] < .2 ? -.2 : .08 }));
// 굽은 뿔: 마디가 있다. pts를 지나 r에서 뾰족하게
export const horn = (pts, r, mat = 'bone', rings = 9) => { const c = curve(pts, 4); rope(c, t => r * (1 - t) ** .8 + .12, mat, (q, t) => ({ s: (Math.sin(t * rings * TAU) > .45 ? -.17 : .03) + t * .1 })); };
// 발: 발등과 발가락 셋, 발톱
export const paw = (at, m, [x, y, z], r, mat, nail = 'dark', l = 1) => { ell(at([x, y + r * .15, z]), [r * 1.15, r * .85, r * 1.25], m, mat); for (const k of [-1, 0, 1]) { const t = [x + k * r * .72, y - r * .2, z + r * (1.1 - Math.abs(k) * .2)]; ell(at(t), [r * .5, r * .55, r * .7], m, mat, () => ({ s: .07 })); if (nail) claw(at([t[0], t[1] - r * .05, t[2] + r * .45]), at([t[0] + k * .1, t[1] - r * .42, t[2] + r * (.55 + .6 * l)]), r * .22, nail); } };
// 이빨 한 줄: 입의 가장자리를 따라 n개
export const teeth = (pos, n, l, r, mat = 'white') => { for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : .5, [a, d] = pos(t), k = typeof l === 'function' ? l(t) : l; cone(a, add(a, mul(d, k)), r, .08, mat, () => ({ s: .25 })); } };
// 왕관: 테, 세운 잎, 보석
export const diadem = (at, r, y, n, mat, h, gem = 'ruby') => { for (let i = 0; i < n; i++) { const p = (k, yy, m = 1) => { const t = k / n * TAU; return at([Math.sin(t) * r * m, y + yy, Math.cos(t) * r * m]); }; for (const [yy, q, s] of [[-.5, .62, -.1], [.45, .8, .06]]) cone(p(i, yy), p(i + 1, yy), q, q, mat, () => ({ s })); const a = p(i, .5), b = p(i, h * .5, 1.1), c = p(i, h, 1.2); cone(a, b, .95, 1.05, mat, q => ({ s: q[1] * .1 })); cone(b, c, 1.05, .12, mat, () => ({ s: .1 })); ell(p(i, h * .42, 1.16), [.5, .75, .5], ry(0), gem, () => ({ s: .15 })); for (const d of [-.26, .26]) cone(p(i + d, .5), p(i + d * .8, h * .42, 1.1), .5, .1, mat); ell(p(i + .5, .2, 1.08), [.55, .55, .55], ry(0), gem); } };
// 사람 모양 몬스터의 살갗: human.mjs가 만든 몸의 조각에 재질마다 결을 입힌다. map: { 재질: 결의 이름 }
const COATS = {
  warty: (u, v, n) => { const c = cloud(u * .9 + 9, v * .9 + 9, 3), i = Math.floor(u * .8), j = Math.floor(v * .8), r = rnd(i, j), d = Math.hypot(u * .8 - i - .5, v * .8 - j - .5); return { h: r > .72 && d < .34 ? 1 : 0, s: (c - .5) * .26 + (r > .72 && d < .34 ? .1 : r > .72 && d < .46 ? -.14 : 0) }; },
  scales: scales(.3), fur: pelt(.3),
  wraps: (u, v, n) => { const k = (((v + Math.sin(u / n * TAU) * .5) % 1) + 1) % 1, j = Math.floor(v + Math.sin(u / n * TAU) * .5); return { h: k < .14 ? 0 : 1, s: (k < .14 ? -.3 : k > .84 ? .1 : 0) + (rnd(j) - .5) * .14 + Math.sin(u * 9 + v) * .025 }; },
  plate: (u, v) => { const k = ((v * .42 % 1) + 1) % 1, i = Math.floor(u * .6), a = (u * .6 - i - .5) * 1.7, b = (k - .78) * 2.4; return { h: k < .1 ? 0 : .7, s: k < .1 ? -.28 : k < .2 ? .14 : Math.hypot(a, b) < .32 ? .24 : Math.hypot(a, b) < .5 ? -.16 : 0 }; },
  ribs: (u, v) => ({ h: 0, s: cloud(u + 9, v * 1.4 + 9, 2) > .68 ? -.2 : Math.sin(u * 4 + v * .7) * .05 }),
};
const SIZE = { warty: 1.3, scales: 1.5, fur: 1.7, wraps: 2, plate: 2, ribs: 1.2 }, HIGH = { warty: .28, scales: .22, fur: .3, wraps: .24, plate: .12, ribs: 0 };
export const coat = (map, F = 1) => { for (const p of prims()) { const name = map[p.mat]; if (!name || p.own || !p.loc || p.wpn) continue; if (name === 'rock') { if (p.kind !== 'cone') rock(2.3 * F, .24, map.vein, .62, p); continue; }
  const r = p.kind === 'cone' ? p.R - p.len / 2 : p.size ? (p.size[0] + p.size[2]) / 2 : 3; if (r < .9) continue;
  const tex = COATS[name], l = SIZE[name] * F, n = Math.max(4, Math.round(r * TAU / l)), amp = HIGH[name] * Math.min(1, r / 2), at = p.loc, f0 = p.f, d0 = p.dec, uv = p.uv ? (x) => { const u = p.uv(x); return [u[0] / TAU, u[1]]; } : (x) => along.down(at(x));
  p.own = 1; p.R += amp; if (amp) p.f = (x) => { const d = f0(x); if (d > amp * 4) return d - amp; const [a, v] = uv(x); return d - amp * tex(a * n, v / l, n).h; };
  p.loc = (x) => { const q = at(x); q.u = uv(x); return q; }; p.dec = (q) => { const o = d0 ? d0(q) : null; if (o?.bare || o?.mat && o.mat !== p.mat) return o; const t = tex(q.u[0] * n, q.u[1] / l, n); return { ...o, s: (o?.s || 0) + t.s }; }; } };
