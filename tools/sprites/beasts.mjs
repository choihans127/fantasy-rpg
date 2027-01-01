// 레벨 구간별 몬스터 모형: 버섯, 네발짐승, 거미, 전갈, 유령, 정령, 골렘, 나무, 용과 인간형 머리·장비
// kind: 0 일반, 1 두목(장식 추가), 2 지역 보스
import { add, sub, mul, mix, norm, ap, mm, ry, rx, rz, basis, cone, ell, box, tri, skirt, blend } from './engine.mjs';
import { FRONT, BACK } from './human.mjs';
const PI = Math.PI;
// 움직임 4장면(ph)과 공격 4장면(a: 1 준비, 2 치기, 3 뻗기, 4 돌아오기)을 앞뒤로
export const gait = () => [false, true].flatMap(back => { const yaw = back ? BACK : FRONT; return [[0, 1, 2, 3].map(i => ({ ph: i * PI / 2, a: 0, yaw, back })), [1, 2, 3, 4].map(a => ({ ph: 0, a, yaw, back }))]; });
const REACH = [0, -2, 3.4, 5, 1.6], HIT = [0, -1, .7, 1, .3];   // 공격 장면마다 몸이 앞으로 가는 정도, 동작의 세기
// 둘째와 셋째 공격 동작(정령, 페어리, 먹으로 그린 짐승): 한 바퀴 돌며 치기, 뛰어올라 덮치기. 앞 2, 앞 3, 뒤 2, 뒤 3의 네 줄. spin: 몸이 도는 각도, up: 뜬 높이, go: 앞으로 더 나가는 정도, k: 몇 번째 동작인지
export const tricks = () => [false, true].flatMap(back => { const yaw = back ? BACK : FRONT, f = (k) => (p, i) => ({ ph: i * PI / 2, yaw, back, k, ...p });
  return [[{ a: 1, spin: -.7 }, { a: 2, spin: -2.6, up: 2 }, { a: 3, spin: -4.9, up: 1.6 }, { a: 4, spin: 0 }].map(f(2)), [{ a: 1, up: 3, go: -2 }, { a: 1, up: 9, go: 1 }, { a: 3, up: 3, go: 3.4 }, { a: 4, go: 1 }].map(f(3))]; });
export const frame = (o, y = 0) => { const Y = ry(o.yaw + (o.spin || 0)), c = ap(ry(o.yaw), [0, y + (o.up || 0), (REACH[o.a] || 0) + (o.go || 0)]); return [Y, v => add(c, ap(Y, v)), HIT[o.a] || 0]; };
export const eye = (at, m, x, y, z, r = 1.7, mat = 'eye') => { for (const s of [-1, 1]) ell(at([s * x, y, z]), [r, r * 1.1, r * .7], m, mat, q => mat === 'eye' && Math.abs(q[0] + s * r * .2) < r * .4 && Math.abs(q[1]) < r * .8 ? { mat: 'dark', s: -.6 } : { s: .22 }); };
export const crown = (at, r, y, n, mat, h) => { for (let i = 0; i < n; i++) { const p = (k, yy, m = 1) => { const t = k / n * PI * 2; return at([Math.sin(t) * r * m, y + yy, Math.cos(t) * r * m]); }; cone(p(i, 0), p(i + 1, 0), 1, 1, mat); cone(p(i, .5), p(i, h, 1.18), 1.2, .25, mat); ell(p(i + .5, .2, 1.05), [.8, .8, .8], ry(0), 'ruby'); } };
export const chain = (pts, r0, r1, mat, dec) => pts.slice(1).forEach((p, i) => { const n = pts.length - 1; cone(pts[i], p, r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat, dec); });

/* ----- 버섯: 슬라임과 같은 통통 튀는 동작(hop) ----- */
export const mush = (kind) => (o) => {
  const Y = ry(o.yaw * .85), w = 1 / Math.sqrt(o.s), c = [0, o.y, 0], at = v => add(c, ap(Y, [v[0] * w, v[1] * o.s, v[2] * w + (o.z || 0) * v[1] / 14]));
  for (const s of [-1, 1]) ell(at([s * 3.2, 1.4, 1.2]), [2.7, 1.7, 3.2], Y, 'bone', () => ({ s: -.12 }));
  ell(at([0, 7.8, 0]), [7.2, 7.6 * o.s, 6.8], Y, 'bone'); ell(at([0, 14.6, -.6]), [9, 1.5, 8.6], Y, 'bone', q => ({ s: Math.sin(Math.atan2(q[0], q[2]) * 14) * .1 - .12 }));
  const spot = [[0, .75, .66], [-.72, .5, .5], [.7, .42, .58], [-.25, .98, .1], [.6, .75, -.3], [-.7, .55, -.45], [.1, .5, -.86]].map(norm);
  ell(at([0, 17.4, -.8]), [11.6 * w, 7 * o.s, 11 * w], Y, 'cap', q => { const n = norm([q[0] / 11.6, q[1] / 7, q[2] / 11]); return spot.some((s, i) => Math.hypot(...sub(n, s)) < (i % 2 ? .24 : .32)) ? { mat: 'white', s: -.04 } : q[1] < -4 ? { s: -.15 } : null; });
  if (!o.back) { eye(at, Y, 2.9, 7.6, 6.3, 1.6, 'dark'); for (const s of [-1, 1]) ell(at([s * 2.9 - .5, 8.5, 7.5]), [.6, .65, .4], Y, 'white', () => ({ s: .5 })); if (o.bite) ell(at([0, 4, 6.8]), [1.9, 1.5, .8], Y, 'ruby', () => ({ s: -.3 })); else cone(at([-1, 4.6, 6.8]), at([1, 4.6, 6.8]), .45, .45, 'dark', () => ({ s: -.5 })); }
  if (kind) for (const [x, z, k] of [[-6.4, 3, 1], [6.8, -2, .8], [5.4, 5, .55]]) { const a = at([x, 21, z]), b = add(a, [x * .22, 4 * k, 0]); cone(a, b, 1.1 * k, .9 * k, 'bone'); ell(b, [3.2 * k, 2.1 * k, 3.2 * k], Y, 'cap', q => Math.hypot(q[0], q[2] - k) < .9 * k ? { mat: 'white' } : null); }
  return { Hd: Y, hv: at };
};

/* ----- 네발짐승: 늑대, 멧돼지 ----- */
export const quad = (type, kind = 0) => (o) => {
  const boar = type === 'boar', bob = Math.abs(Math.sin(o.ph)) * 1.1, [Y, at, h] = frame(o, bob * .5), H = boar ? 8.4 : 10.4, leg = boar ? 1.9 : 1.6, dy = h < 0 ? -1.6 : 0;
  for (const [x, z, p] of [[-1, 6, 0], [1, 6, PI], [-1, -6, PI], [1, -6, 0]]) { const s = Math.sin(o.ph + p), u = Math.max(0, Math.cos(o.ph + p)), a = at([x * (boar ? 4 : 3.2), H - 2.4, z]), f = o.a ? [x * 4, 0, z + (z > 0 ? h * 3 : -h * 2)] : [x * 3.8, u * 2 - bob * .5, z + s * 3.6], k = mix(a, at([f[0], Math.max(1.2, f[1]), f[2]]), .5);
    cone(a, add(k, ap(Y, [0, .4, z > 0 ? .8 : -1])), boar ? 3.2 : 2.9, leg, 'fur'); cone(add(k, ap(Y, [0, .4, z > 0 ? .8 : -1])), at([f[0], Math.max(1.4, f[1] + 1.2), f[2]]), leg, leg * .85, boar ? 'dark' : 'fur'); ell(at([f[0], Math.max(1.1, f[1] + 1), f[2] + .9]), [leg * 1.05, 1.2, leg * 1.4], Y, boar ? 'dark' : 'mane'); }
  const strip = q => ({ s: Math.sin(q[2] * 1.7 + q[1]) * .05 });
  if (boar) { ell(at([0, H + 1, -1.4]), [6.6, 6.6, 9.4], Y, 'fur', strip); ell(at([0, H + 1.6, 4]), [6.4, 6.4, 5.8], Y, 'fur', strip); blend(2, 3); }
  else { ell(at([0, H, -3]), [4.2, 4.4, 7.6], Y, 'fur', strip); ell(at([0, H + 1, 4]), [5.2, 5.6, 5.8], Y, 'fur', strip); blend(2, 3); }
  const hc = boar ? [0, H + 1.8 + dy, 10.6 + h] : [0, H + 6.6 + dy, 9.4 + h * 1.6], M = mm(Y, rx(boar ? .12 : h > 0 ? -.05 : .1)), hv = v => add(at(hc), ap(M, v));
  if (boar) {
    ell(hv([0, 0, 0]), [6.4, 6.2, 6.2], M, 'fur'); cone(hv([0, -1.6, 4]), hv([0, -2.2, 8.4]), 3.8, 3, 'fur'); ell(hv([0, -2.2, 9.4]), [3.1, 2.6, 1.3], M, 'snout', q => q[2] > .5 && Math.hypot(Math.abs(q[0]) - 1.2, q[1]) < .7 ? { mat: 'dark', s: -.4 } : null);
    for (const s of [-1, 1]) { cone(hv([s * 3.2, -3.6, 6.6]), hv([s * 5.4, -3, 9]), 1.3, 1.1, 'bone'); cone(hv([s * 5.4, -3, 9]), hv([s * 5.8, 1.6 + kind, 10]), 1.1, .2, 'bone'); cone(hv([s * 4, 4.4, -.6]), hv([s * 7, 8, -1]), 2, .3, 'fur'); }
    for (let i = 0; i < 8; i++) { const z = 8 - i * 2.5, y = H + 6.8 + Math.sin(i / 7 * PI) * 1.4; cone(at([0, y, z]), at([0, y + 3.6 + kind, z - 2.2]), 1.7, .2, 'mane', () => ({ s: .08 })); }
    cone(at([0, H + 3, -10]), at([1, H + 5, -13]), .9, .5, 'mane'); eye(hv, M, 3, 1.4, 5.2, 1.35);
  } else {
    ell(hv([0, 0, 0]), [6, 5.6, 5.6], M, 'fur'); cone(hv([0, -1, 3.4]), hv([0, -1.8, 9]), 3.4, 1.9, 'fur', q => q[1] > .1 ? { s: .08 } : null); ell(hv([0, -.9, 10.4]), [1.4, 1.1, 1], M, 'dark');
    const j = h > 0 ? 2.4 : .6; cone(hv([0, -3.2, 3]), hv([0, -3.4 - j, 7.8]), 2.2, 1.3, 'mane'); for (const s of [-1, 1]) { cone(hv([s * 1.4, -2.8, 7.8]), hv([s * 1.4, -4.8, 8]), .65, .15, 'white'); cone(hv([s * 3.4, 3.4, -1]), hv([s * 5, 10.4, -1.6]), 2.4, .3, 'fur'); cone(hv([s * 3.6, 4, 0]), hv([s * 4.8, 8.8, -.6]), 1.3, .2, 'dark'); for (const [y, z, l] of [[-1, 0, 6], [-4, -1, 5], [2, -2.4, 5]]) cone(hv([s * 4.4, y, z]), hv([s * (6 + l * .5), y - 2.4, z - l * .8]), 2.3, .2, 'mane'); }
    for (let i = 0; i < 6; i++) cone(at([0, H + 5.6 - i * .5, 5 - i * 2.4]), at([0, H + 9.6 - i * .9 + kind, 1.4 - i * 2.4]), 2.1, .2, 'mane');
    const w = Math.sin(o.ph) * 2; chain([[0, H + 1, -9], [w * .4, H + 3, -13], [w, H + 6.4, -16.4], [w * 1.2, H + 10, -17.6]].map(at), 2.2, .3, 'mane'); ell(at([w * .7, H + 4.8, -15]), [2.7, 3.6, 2.8], mm(Y, rx(-.6)), 'mane'); eye(hv, M, 2.7, .9, 4.9, 1.4, kind === 2 ? 'glow' : 'eye');
    if (kind) for (const s of [-1, 1]) for (const [x, z, l] of [[3, 3, 5], [4.6, -1, 6.4]]) cone(at([s * x, H + 4, z]), at([s * (x + l * .5), H + 4 + l, z - 3]), 1.5, .15, 'horn', () => ({ s: .1 }));
    if (kind === 2) crown(v => hv(v), 4, 5.4, 7, 'horn', 6);
  }
  return { Hd: M, hv };
};

/* ----- 거미 ----- */
export const spider = (kind) => (o) => {
  const [Y, at, h] = frame(o, 0), up = o.a ? h * 2 : Math.sin(o.ph * 2) * .5, B = mm(Y, rx(-.22));
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const p = Math.sin(o.ph + i * PI / 2 + (s > 0 ? PI : 0)), lift = o.a && i === 0 ? 8 + h * 3 : Math.max(0, p) * 2.6, sp = [8, 3, -3.6, -9][i], b = at([s * 3.4, 8 + up, 4 - i * 2]), k = at([s * (9.4 - (i === 0 || i === 3 ? 1.4 : 0)), 14.6 + lift * .5, sp]), f = at([s * (14 - (i === 0 || i === 3 ? 2.4 : 0)), 1 + lift, sp * 1.55 + (o.a && i === 0 ? 4 : p * 1.4)]);
    cone(b, k, 1.5, 1.35, 'fur', q => Math.abs(q[1] - .75) < .14 ? { mat: 'mark' } : null); cone(k, f, 1.35, .45, 'fur', q => Math.abs(q[1] - .4) < .12 ? { mat: 'mark' } : null); }
  ell(at([0, 11.4 + up, -7.4]), [7.8, 7, 8.6], B, 'fur', q => q[1] > 1 && (Math.abs(Math.abs(q[0]) - Math.abs(q[2]) * .55) < .95 && Math.abs(q[2]) < 6 || Math.hypot(q[0], q[2]) < 1.8) ? { mat: 'mark', s: .1 } : { s: Math.sin(q[0] * 3 + q[2] * 2) * .06 });
  ell(at([0, 8.6 + up, 3.4]), [5.6, 4.9, 5.4], Y, 'fur', q => ({ s: Math.sin(q[0] * 3) * .05 }));
  if (!o.back) { eye(at, Y, 2.1, 9.4 + up, 8.1, 1.6); eye(at, Y, 4.3, 10.8 + up, 6.4, .95, 'ruby'); eye(at, Y, 1.2, 12.2 + up, 7, .8, 'ruby'); }
  for (const s of [-1, 1]) { cone(at([s * 1.8, 6.4 + up, 7.8]), at([s * 2.3, 4.6 + up, 9.6]), 1.5, 1.2, 'fur'); cone(at([s * 2.3, 4.6 + up, 9.6]), at([s * 1.2, 1.6 + up, 9.8]), 1, .15, 'bone'); }
  if (kind) for (const [x, y, z, l] of [[-4, 17, -8, 5], [4, 17, -8, 5], [0, 18.4, -7, 6], [-3, 16, -12, 5], [3, 16, -12, 5]]) cone(at([x, y + up - 1, z]), at([x * 1.6, y + l, z - 2.4]), 1.5, .2, 'bone');
  if (kind === 2) crown(v => at([v[0], v[1] + up, v[2] + 2.6]), 3.6, 12.8, 7, 'gold', 5);
  return { Hd: Y, hv: at };
};

/* ----- 전갈 ----- */
export const scorpion = (kind) => (o) => {
  const [Y, at, h] = frame(o, 0), seg = q => q[1] > 0 && Math.abs(q[2]) < .5 ? { s: -.15 } : null;
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const p = Math.sin(o.ph + i * 2.1 + (s > 0 ? PI : 0)), z = 3 - i * 4.4, k = at([s * 9, 7.4, z * 1.2]), l = Math.max(0, p) * 2; cone(at([s * 4, 5, z]), k, 1.3, 1.1, 'shell'); cone(k, at([s * 12.4, .8 + l, z * 1.5 + p]), 1.1, .35, 'shell'); }
  ell(at([0, 5.6, 3]), [6.6, 4, 6], Y, 'shell'); for (let i = 0; i < 3; i++) ell(at([0, 5.8 - i * .1, -1.4 - i * 3]), [6.4 - i * .9, 3.8 - i * .4, 2.7], Y, 'shell', seg);
  const t = h > 0 ? h : h * .4, pts = [[0, 6, -9], [0, 9, -13.4], [0, 14.6, -14.6], [0, 20 - t, -11.6 + t * 4], [0, 22 - t * 5, -6 + t * 9]].map(at); pts.slice(1).forEach((p, i) => { cone(pts[i], p, 2.3 - i * .2, 2.1 - i * .2, 'shell'); ell(p, [2.7 - i * .2, 2.7 - i * .2, 2.7 - i * .2], Y, 'shell'); });
  const e = pts[4]; ell(add(e, ap(Y, [0, .2, 1.6])), [2.7, 2.6, 3], Y, 'mark'); cone(add(e, ap(Y, [0, .4, 3.6])), add(e, ap(Y, [0, -3.6, 6.4])), 1.4, .15, 'mark', () => ({ s: .15 }));
  for (const s of [-1, 1]) { const r = h * 2.4, el = at([s * 9.6, 6.6, 7.4]), c = at([s * 8 - s * r * .4, 7.2, 13 + r]); cone(at([s * 4.6, 5.6, 6]), el, 1.6, 1.7, 'shell'); cone(el, c, 1.7, 1.8, 'shell'); ell(c, [3.4, 2.9, 3.9], mm(Y, ry(-s * .3)), 'shell'); const g = 1 + (h < 0 ? .9 : .2); cone(add(c, ap(Y, [s * 1.6, .3, 2.4])), add(c, ap(Y, [s * 1.4 * g, .5, 7.6])), 1.7, .3, 'shell'); cone(add(c, ap(Y, [-s * 1.6, -.2, 2.2])), add(c, ap(Y, [-s * 1.2 * g, 0, 6.6])), 1.4, .3, 'shell'); }
  if (!o.back) eye(at, Y, 2.1, 7.8, 7.7, 1.4);
  if (kind) for (const [x, z] of [[-3.4, 1], [3.4, 1], [-3, -4], [3, -4], [0, -1.5]]) cone(at([x, 8.6, z]), at([x * 1.5, 13.4, z - 2.4]), 1.4, .2, 'bone');
  return { Hd: Y, hv: at };
};

/* ----- 유령 ----- */
export const ghost = (kind) => (o) => {
  const b = Math.sin(o.ph) * .9, [Y, at, h] = frame(o, 3 + b), T = mm(Y, rx(h * .18)), g = v => at(ap(rx(h * .18), v)), w = Math.sin(o.ph + 1) * 1.4;
  skirt(g([0, 11, -.6]), T, 17, 5.2, 9, .9, 'cloth', q => ({ s: Math.sin(Math.atan2(q[0], q[2]) * 8) * .12 - (q[1] < -5 ? .08 : 0) }), [w * .6, -2 - h * 2]);
  for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2, x = Math.sin(a) * 7.6, z = Math.cos(a) * 6.6; cone(g([x + w * .5, 4, z - 2]), g([x * 1.1 + w, -1.4 - (i % 3) * 1.3, z - 4 - h]), 2.2, .3, 'cloth', () => ({ s: -.1 })); }
  ell(g([0, 20, 0]), [8.4, 8.4, 8.2], T, 'cloth'); cone(g([0, 26, -3]), g([w * .5, 29, -8.6]), 4, .6, 'cloth'); ell(g([0, 19, 3.4]), [5.9, 6, 5.4], T, 'dark', () => ({ s: -.6 }));
  if (!o.back) { eye(g, T, 2.6, 19.4, 8.4, 1.6, 'glow'); ell(g([0, 15.6 - Math.max(0, h) * .5, 7.8]), [1.6, .8 + Math.max(0, h) * 1.4, .8], T, 'glow', () => ({ s: -.2 })); }
  for (const s of [-1, 1]) { const y = h ? 11 + h * 3 : 7.6 + b * .5, e = g([s * 9, 11.4, 2.4]), f = g([s * (h > 0 ? 6.4 : 9.6), y, 7 + h * 5]); cone(g([s * 5.2, 15.6, 0]), e, 2.4, 2.6, 'cloth'); cone(e, f, 2.6, 3.1, 'cloth'); for (const k of [-1, 0, 1]) cone(add(f, ap(T, [k, 0, 1])), add(f, ap(T, [k * 1.7, -1.4, 5])), .7, .2, 'bone'); }
  if (kind) { for (const s of [-1, 1]) for (let i = 0; i < 5; i++) ell(g([s * (1.2 + i * 1.5), 11.4 + i * .8 - Math.sin(i / 4 * PI) * 1.4, 7.4 - i * .8]), [.95, .95, .95], T, 'gold'); crown(g, 6.4, 25, 8, 'gold', 4.4); }
  return { Hd: T, hv: g };
};

/* ----- 정령: 빛나는 핵과 도는 조각 ----- */
export const wisp = (kind) => (o) => {
  const [Y, at, h] = frame(o, 15 + Math.sin(o.ph) * 1.2), n = kind ? 9 : 6, R = 9.6 + (h < 0 ? -2.4 : h * 2.4), core = add(at([0, 0, 0]), [0, 0, 0]);
  ell(core, [6.2, 6.4, 6], Y, 'glow', q => ({ s: Math.sin(q[0] * 1.3 + q[1] * 1.6 + o.ph) * .06 - .1 })); for (const [x, y, k] of [[0, 7, 1], [-3, 5, .7], [3, 5, .7]]) cone(at([x, y - 2, -1]), at([x * 1.4 + Math.sin(o.ph + x), y + 5.4 * k, -3]), 2.9 * k, .3, 'glow', () => ({ s: -.12 }));
  chain([[0, -4, 0], [Math.sin(o.ph) * 1.4, -8, -2], [Math.sin(o.ph + 1) * 2.4, -12, -4]].map(at), 3.6, .3, 'glow', () => ({ s: -.16 }));
  if (!o.back) { eye(at, Y, 2.3, .4, 5.3, 1.45, 'dark'); for (const s of [-1, 1]) ell(at([s * 2.3 - .4, 1.3, 6.3]), [.5, .6, .4], Y, 'white', () => ({ s: .5 })); }
  for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + o.ph / n * 2 + (o.a || 0) * .25, y = Math.sin(a * 2 + 1) * 3, p = at([Math.sin(a) * R, y, Math.cos(a) * R * .9]), d = ap(Y, norm([Math.sin(a) * .5, 1, Math.cos(a) * .4])), l = 3.8 + (i % 2) * 1.2 + (kind ? .6 : 0); cone(p, add(p, mul(d, l)), 1.9, .2, 'ice', () => ({ s: .1 })); cone(p, add(p, mul(d, -l * .7)), 1.9, .2, 'ice', () => ({ s: -.08 })); }
  if (kind) crown(at, 4.6, 5.4, 6, 'ice', 4.6);
  return { Hd: Y, hv: at };
};

/* ----- 골렘 ----- */
export const golem = (kind) => (o) => {
  const [Y, at, h] = frame(o, 0), s0 = Math.sin(o.ph), sq = Math.abs(s0) * .8, T = mm(Y, mm(rz(s0 * .05), rx(h * .16))), t = v => at(add([0, 9.4 + sq * .5, 0], ap(mm(rz(s0 * .05), rx(h * .16)), v)));
  const rock = (k = 1) => q => Math.abs(q[0] * .8 + q[1] * .6 - k) < .38 ? { mat: 'glow', s: -.1 } : Math.abs(q[0] * .5 - q[1] + 1.8 * k) < .4 ? { s: -.24 } : { s: Math.sin(q[0] * 1.2 + q[2] * 1.7) * .05 };
  for (const s of [-1, 1]) { const u = o.a ? 0 : Math.max(0, Math.cos(o.ph + (s > 0 ? PI : 0))) * 2, z = o.a ? s * 1.6 : Math.sin(o.ph + (s > 0 ? PI : 0)) * 3; box(at([s * 4.4, 6.4 + u * .6, z * .5]), [1.9, 2.6, 2], Y, 1, 'stone'); box(at([s * 4.8, 2.4 + u, z + .8]), [2.7, 1.7, 3.2], Y, .9, 'stone', q => ({ s: Math.sin(q[0] + q[2]) * .06 })); }
  box(t([0, 1.6, 0]), [4, 2.2, 3], T, 1.2, 'stone', () => ({ s: -.08 })); box(t([0, 8.4, 0]), [7, 4.6, 4.4], T, 1.8, 'stone', rock(.6), -.16); ell(t([0, 8, 6]), [2.3, 2.5, 1.2], T, 'glow');
  const hd = t([0, 16.2, 2.6]), H = mm(T, rx(-.05)), hv = v => add(hd, ap(H, v)); box(hd, [3.9, 3, 3.3], H, 1.4, 'stone', q => q[2] > 3 && Math.abs(q[1] - .1) < .9 && Math.abs(q[0]) < 3.6 ? { mat: 'dark', s: -.5 } : null, .1); if (!o.back) eye(hv, H, 1.8, .1, 4.5, 1.05, 'glow'); box(hv([0, 2.6, 2.6]), [3.9, .5, 1.8], H, .7, 'stone', () => ({ s: .08 }));
  for (const s of [-1, 1]) { const sw = o.a ? 0 : Math.sin(o.ph + (s > 0 ? 0 : PI)) * 3, S = t([s * 9.4, 11, 0]), e = t(o.a === 1 ? [s * 11.4, 17, 0] : o.a ? [s * 10.6, 7, 5 * h + 1] : [s * 12.4, 5, sw * .4]), f = o.a === 1 ? t([s * 8, 24, 1]) : o.a ? at([s * (7.6 - h), 5.4 - h * 2 + (o.a === 4 ? 2 : 0), 7 + h * 3]) : t([s * 12.6, -3.2, sw + 1.4]);
    ell(S, [4.4, 4, 4.2], T, 'stone', rock(1)); cone(S, e, 2.4, 2.4, 'stone', () => ({ s: -.12 })); const m = mix(e, f, .62), B = basis(sub(f, e), ap(Y, [0, 0, 1])); cone(e, f, 2.5, 2.8, 'stone', () => ({ s: -.1 })); box(m, [3.1, 3.4, 3], B, 1.2, 'stone', rock(-.4), -.14); ell(f, [3.8, 3.6, 3.8], Y, 'stone'); }
  if (kind) for (const [x, y, z, l] of [[-9, 13, -1, 7], [9, 13, -1, 7], [-6, 14, -4, 9], [6, 14, -4, 9], [0, 14, -5, 10]]) { const a = t([x, y - 1, z]), d = ap(T, norm([x * .07, 1, -.35])); cone(a, add(a, mul(d, l * .7)), 2, 1.7, 'gem', () => ({ s: .06 })); cone(add(a, mul(d, l * .7)), add(a, mul(d, l + 1)), 1.7, .1, 'gem', () => ({ s: .18 })); }
  return { Hd: H, hv };
};

/* ----- 걷는 나무 ----- */
export const treant = (kind) => (o) => {
  const [Y, at, h] = frame(o, 0), sw = Math.sin(o.ph) * .06, L = v => at(ap(mm(rz(sw), rx(h * .14)), v)), M = mm(Y, mm(rz(sw), rx(h * .14))), bark = q => ({ s: Math.sin(q[1] * 26) * .07 });
  for (const [x, z, p] of [[-1, .7, 0], [1, .7, PI], [-.8, -.9, PI], [.9, -.9, 0]]) { const u = o.a ? 0 : Math.max(0, Math.cos(o.ph + p)) * 1.8, d = o.a ? 0 : Math.sin(o.ph + p) * 2; cone(at([x * 2.6, 7, z * 2.4]), at([x * 5, 2.8 + u, z * 4 + d]), 3, 2.1, 'wood', bark); cone(at([x * 5, 2.8 + u, z * 4 + d]), at([x * 8.4, .8 + u, z * 6 + d + 1]), 2.1, .5, 'wood', bark); }
  cone(L([0, 6, 0]), L([0, 20, 0]), 6.4, 5.4, 'wood', bark);
  const leaf = (s) => q => ({ s: s + Math.sin(q[0] * 1.9 + q[1] * 1.1) * Math.sin(q[1] * 2.1 - q[2] * 1.3) * .14 }); ell(L([0, 27, -1.6]), [9.4, 7, 8.6], M, 'leaf', leaf(-.05)); for (let i = 0; i < 12; i++) { const a = i * 2.4, y = 1 - i / 11 * 1.3, k = Math.sqrt(1 - y * y * .7), r = 4.6 + (i * 7 % 3) * .7; ell(L([Math.cos(a) * 8.4 * k, 27 + y * 5.4, Math.sin(a) * 7.4 * k - 1.6]), [r, r * .84, r], M, 'leaf', leaf(y * .08)); }
  if (!o.back) { eye(L, M, 2.6, 15.4, 5.2, 2, 'dark'); eye(L, M, 2.5, 15.2, 6.5, 1.05, 'glow'); for (const s of [-1, 1]) cone(L([s * 1.2, 17, 6]), L([s * 5, 19, 4.4]), .9, .8, 'wood', () => ({ s: -.1 })); cone(L([0, 13.6, 6]), L([0, 12, 9]), 1.3, .7, 'wood'); ell(L([0, 9.6, 6]), [3.1, 1 + Math.max(0, h) * 1.2, 1], M, 'dark', () => ({ s: -.6 })); }
  for (const s of [-1, 1]) { const w = o.a ? 0 : Math.sin(o.ph + (s > 0 ? 0 : PI)) * 2, e = L([s * 11.4, o.a === 1 ? 20 : 12, 2 + h * 2]), f = o.a === 1 ? L([s * 13, 28, 3]) : L([s * (12 - h * 4), 8 - h * 2, 6 + w + h * 6]); cone(L([s * 5, 16, 0]), e, 2.5, 2, 'wood', bark); cone(e, f, 2.1, 2.4, 'wood', bark); for (const k of [-1, 0, 1]) cone(f, add(f, ap(M, [k * 2.4, o.a === 1 ? 4 : -3, 3.4])), 1.2, .25, 'wood'); ell(e, [2.8, 2.4, 2.8], M, 'leaf', leaf(0)); }
  if (kind) { for (const s of [-1, 1]) { const a = L([s * 5, 30, 0]), b = L([s * 10.4, 37, -1]), c = L([s * 10, 43, 0]); cone(a, b, 1.9, 1.5, 'bone'); cone(b, c, 1.5, .2, 'bone'); cone(b, L([s * 15, 39.4, 0]), 1.3, .2, 'bone'); cone(mix(a, b, .5), L([s * 6, 38, 2]), 1.2, .2, 'bone'); } for (const [x, y, z] of [[-6, 28, 6], [5, 31, 5.4], [0, 25, 7.6], [8, 26, 3]]) ell(L([x, y, z]), [1.6, 1.7, 1.5], M, 'glow'); }
  if (kind === 2) for (const [x, y, z, k] of [[5.4, 9, 3.4, 1], [6, 13, 0, .7], [-5.8, 11, 2.4, .8]]) ell(L([x, y, z]), [2.9 * k, 1.1, 2.7 * k], M, 'glow', () => ({ s: -.2 }));
  return { Hd: M, hv: L };
};

/* ----- 용 ----- */
export const drake = (kind) => (o) => {
  const [Y, at, h] = frame(o, 0), big = kind === 2, f = o.a ? [0, .9, .3, .1, .5][o.a] : Math.sin(o.ph) * .45 + .3, b = Math.abs(Math.sin(o.ph)) * .8;
  for (const s of [-1, 1]) { const p = o.ph + (s > 0 ? PI : 0), u = o.a ? 0 : Math.max(0, Math.cos(p)) * 2, z = o.a ? s : Math.sin(p) * 3; ell(at([s * 5, 7.4 + b, -3 + z * .3]), [3.2, 4.4, 4.2], Y, 'scale'); cone(at([s * 5.4, 5, -3 + z * .5]), at([s * 5.6, 2 + u, -2 + z]), 2.2, 1.7, 'scale'); ell(at([s * 5.6, 1.4 + u, -.2 + z]), [2.3, 1.4, 3.3], Y, 'scale'); for (const k of [-1, 0, 1]) cone(at([s * 5.6 + k * 1.4, 1.2 + u, 2.2 + z]), at([s * 5.6 + k * 1.7, .5 + u, 4.4 + z]), .8, .2, 'bone');
    const a = at([s * 4.6, 11 + b, 5]), e = at([s * 6.8, 8 + b, 7.6 + h * 2]); cone(a, e, 1.7, 1.3, 'scale'); cone(e, at([s * 5.4, 6.4 + b + h, 10.6 + h * 2]), 1.3, .9, 'scale'); }
  const belly = q => q[2] > 0 && Math.abs(q[0]) < 3.1 ? { mat: 'bone', s: Math.sin(q[1] * 2.6) > .5 ? -.2 : -.02 } : { s: Math.sin(q[0] * 2.4) * Math.sin(q[1] * 2.4 + q[2] * 2) * .07 };
  ell(at([0, 9.4 + b, -1.4]), [6.4, 6.6, 7.4], mm(Y, rx(-.2)), 'scale', belly); ell(at([0, 12.6 + b, 3]), [5, 5.6, 5], mm(Y, rx(-.2)), 'scale', belly);
  const hc = [0, 22.4 + b - Math.max(0, h) * 4.4 + (h < 0 ? 1.6 : 0), 7.4 + h * 4.4], M = mm(Y, rx(h > 0 ? .06 : -.06)), hv = v => add(at(hc), ap(M, v)); cone(at([0, 14 + b, 3]), hv([0, -2, -2.4]), 3.9, 3.3, 'scale', q => ({ s: Math.sin(q[1] * 14) * .05 }));
  ell(hv([0, 0, 0]), [6.4, 5.8, 6], M, 'scale'); cone(hv([0, -.6, 3.4]), hv([0, -1.2, 9]), 4, 2.7, 'scale'); const j = Math.max(0, h) * 3; cone(hv([0, -3.4, 3]), hv([0, -3.8 - j, 8]), 2.8, 1.8, 'scale', () => ({ s: -.1 })); if (j) ell(hv([0, -3 - j * .4, 7.6]), [2, 1 + j * .4, 2.4], M, 'glow');
  for (const s of [-1, 1]) { ell(hv([s * 1.4, .9, 10.8]), [.6, .5, .5], M, 'dark', () => ({ s: -.5 })); cone(hv([s * 1.9, -2.6, 9]), hv([s * 1.9, -4.8, 9.2]), .7, .15, 'white'); cone(hv([s * 3.2, 4, -2]), hv([s * 5, 8.4, -7]), 1.8, 1.3, 'bone'); cone(hv([s * 5, 8.4, -7]), hv([s * 4.6, 13 + kind, -9]), 1.3, .2, 'bone'); cone(hv([s * 5, -.6, -1]), hv([s * 9.4, .8, -5]), 1.9, .2, 'wing'); if (kind) cone(hv([s * 5, 1.6, -2]), hv([s * 10, 5, -7]), 1.6, .2, 'bone'); }
  if (!o.back) { eye(hv, M, 3.3, 1.6, 4.7, 1.7, big ? 'glow' : 'eye'); for (const s of [-1, 1]) cone(hv([s * 1.6, 3.2, 5.6]), hv([s * 5.4, 4.6, 3.2]), .9, .8, 'scale', () => ({ s: -.12 })); }
  const w = Math.sin(o.ph) * 2.4, tl = [[0, 8 + b, -7], [w * .3, 5, -12], [w, 3.4, -17], [w * 1.6, 4.6, -21.4], [w * 1.8, 7.6, -24]].map(at); chain(tl, 4.6, 1, 'scale'); const e = tl[4]; for (const s of [-1, 1]) tri(tl[3], add(e, ap(Y, [s * 3.4, 1.4, 0])), add(e, ap(Y, [0, 5, -1.4])), .5, 'wing');
  for (let i = 0; i < 6; i++) { const p = i < 2 ? hv([0, 5.4 - i * 3, -3 - i * 2.4]) : i < 5 ? at([0, 17.6 + b - (i - 2) * 2.6, -2 - (i - 2) * 3.4]) : tl[1]; cone(p, add(p, ap(Y, [0, 3.4, -2.2])), 1.6, .2, 'wing', () => ({ s: .06 })); }
  const S = big ? 1.25 : 1; for (const s of [-1, 1]) { const o0 = [s * 3.6, 16 + b, -2.4], d = (l, a, z) => add(o0, [s * Math.cos(a) * l * S, Math.sin(a) * l * S, z]), sh = at(o0), wr = at(d(12, f + .7, -3)), tips = [d(23, f + .32, -8), d(19.4, f - .14, -9), d(13.4, f - .66, -8)].map(at), lo = at([s * 3.4, 10 + b, -6]);
    cone(sh, wr, 1.6, 1.2, 'scale'); tips.forEach(t => cone(wr, t, .95, .3, 'scale')); cone(wr, add(wr, ap(Y, [s * .6, 3.4, 1])), .9, .15, 'bone'); [[tips[0], tips[1], 0], [tips[1], tips[2], -.1], [tips[2], lo, -.05]].forEach(([p, q, k]) => { const m = mix(mix(p, q, .5), wr, .2); tri(wr, p, m, .36, 'wing', () => ({ s: k })); tri(wr, m, q, .36, 'wing', () => ({ s: k - .06 })); }); tri(wr, sh, lo, .36, 'wing', () => ({ s: -.1 })); }
  if (big) crown(v => hv(v), 4, 5, 7, 'gold', 5);
  return { Hd: M, hv };
};

/* ----- 인간형: 도마뱀 전사, 임프, 빈 갑옷 기사, 해골 병사 ----- */
export const lizardHead = (X) => { const { hv, Hd, o, at, T, Y, sw } = X, j = o.shout ? 2 : .4;
  ell(hv([0, 1.4, -1]), [7.4, 6.8, 7.2], Hd, 'skin', q => ({ s: Math.sin(q[0] * 2.2) * Math.sin(q[1] * 2.2) * .06 })); cone(hv([0, -.4, 3.6]), hv([0, -1.4, 11]), 4.6, 2.8, 'skin'); cone(hv([0, -3.8, 3]), hv([0, -4 - j, 9.6]), 3.4, 2, 'bone', () => ({ s: -.06 })); if (o.shout) ell(hv([0, -3.6, 9]), [2.1, 1, 2.2], Hd, 'ruby', () => ({ s: -.1 }));
  for (const s of [-1, 1]) { ell(hv([s * 1.3, .6, 12.4]), [.6, .5, .5], Hd, 'dark', () => ({ s: -.5 })); ell(hv([s * 4.2, 3.6, 4.4]), [2.4, 2.4, 2], Hd, 'skin'); ell(hv([s * 4.5, 3.8, 5.6]), [1.7, 1.8, 1.1], Hd, 'eye', q => Math.abs(q[0]) < .55 && Math.abs(q[1]) < 1.5 ? { mat: 'dark', s: -.6 } : { s: .22 }); for (const [y, l] of [[4, 6], [0, 6.4], [-3.4, 5]]) cone(hv([s * 5, y, -2]), hv([s * (6.4 + l * .7), y + 1.6, -4 - l * .5]), 1.8, .2, 'frill'); }
  for (let i = 0; i < 4; i++) cone(hv([0, 7.4 - i * 1.6, 1 - i * 3]), hv([0, 12 - i * 2, -2.4 - i * 3.4]), 1.7, .2, 'frill');
  const p = [[0, 1, -2.6], [sw * .6, -3, -7], [sw * 1.6, -6.4, -12], [sw * 2.4, -5.4, -16.4]].map(v => at(v)); chain(p, 3, .5, 'skin'); };
export const impHead = (X) => { const { hv, Hd, o, at } = X, f = o.flut ?? 0;
  ell(hv([0, .8, -.6]), [8.6, 7.8, 8], Hd, 'skin'); for (const s of [-1, 1]) { cone(hv([s * 4, 6.4, 1.4]), hv([s * 7, 11.4, 1]), 2, 1.4, 'bone'); cone(hv([s * 7, 11.4, 1]), hv([s * 5, 16, 2.6]), 1.4, .2, 'bone'); cone(hv([s * 7, .6, -.4]), hv([s * 14.4, 4, -3]), 2.2, .3, 'skin'); ell(hv([s * 3.2, -.2, 7]), [2.1, 1.9, 1], Hd, 'eye', q => Math.abs(q[0] + s * .5) < .65 && Math.abs(q[1]) < 1.2 ? { mat: 'dark', s: -.6 } : { s: .22 }); cone(hv([s * 1.1, 1.5, 7.9]), hv([s * 5.8, 3.8, 6.2]), .9, .8, 'skin', () => ({ s: -.3 })); cone(hv([s * 2.4, -4.2, 6.9]), hv([s * 2.5, -6.2, 7]), .7, .15, 'white'); }
  ell(hv([0, -4, 6.8]), [3.6, .7 + (o.shout ? 1.2 : 0), 1.2], Hd, 'dark', () => ({ s: -.5 })); ell(hv([0, -1.8, 7.8]), [.9, .7, .7], Hd, 'skin', () => ({ s: .1 }));
  for (const s of [-1, 1]) { const a = at([s * 2.4, 7, -2.6]), w = at([s * 9, 14 + f * .5, -6]), t = [[17, 13 + f, -8], [15, 6 + f, -8], [8.4, 1.4, -6]].map(v => at([s * v[0], v[1], v[2]])); cone(a, w, 1.1, .9, 'skin'); t.forEach(q => cone(w, q, .7, .25, 'skin')); tri(w, t[0], t[1], .34, 'wing'); tri(w, t[1], t[2], .34, 'wing', () => ({ s: -.1 })); tri(w, t[2], a, .34, 'wing', () => ({ s: -.06 })); }
  chain([[0, 0, -2.6], [2, -3, -7], [5, -2, -10], [6, 2, -11.4]].map(at), .9, .7, 'skin'); cone(at([6, 2, -11.4]), at([6, 5.4, -12]), 2, .2, 'skin'); };
export const helm = (kind) => (X) => { const { hv, Hd, o } = X, f = o.flut ?? 0;
  ell(hv([0, .8, -.4]), [8.8, 9, 8.8], Hd, 'steel', q => q[2] > 3 && Math.abs(q[1] + .6) < 1.5 && Math.abs(q[0]) < 6.6 ? { mat: 'dark', s: -.6 } : q[2] > 3 && Math.abs(q[0]) < .7 ? { mat: 'gold' } : q[2] > 3 && q[1] < -3 && Math.abs((q[0] + 9) % 2 - 1) < .4 ? { mat: 'dark', s: -.4 } : null); if (!o.back) for (const s of [-1, 1]) ell(hv([s * 2.9, .2, 7.9]), [1.5, .95, .8], Hd, 'glow');
  if (kind) { for (const s of [-1, 1]) { cone(hv([s * 7.6, 4, 0]), hv([s * 13, 7, -1]), 2.3, 1.8, 'bone'); cone(hv([s * 13, 7, -1]), hv([s * 14, 15, 1]), 1.8, .2, 'bone'); } } else for (let i = 0; i < 5; i++) cone(hv([0, 9 - i * .6, 3 - i * 2.4]), hv([0, 13.6 - i * 1.4, -1 - i * 3 - f * .4]), 2.1, .6, 'cloth'); };
export const kettle = ({ hv, Hd }) => { ell(hv([0, 5, -.6]), [10.8, 1.3, 10.6], Hd, 'cap'); ell(hv([0, 6, -.6]), [8.6, 5.4, 8.4], Hd, 'cap', q => Math.abs(q[0]) < .6 ? { s: .12 } : null); };
export const boneCrown = ({ hv, Hd }) => { crown(hv, 8, 6.4, 9, 'gold', 6.4); };
export const spear = (X) => { const { sp, B } = X; cone(sp(-11), sp(13), .85, .85, 'wood'); cone(sp(12), sp(14), 1.5, 1.4, 'frill'); box(sp(17), [1.8, 3.6, .3], B, .3, 'blade', q => ({ s: q[0] > 0 ? .06 : -.16 }), .85); for (const s of [-1, 1]) cone(sp(12.4), add(sp(10), mul(B[0], s * 2.8)), .9, .2, 'frill'); X.tip = sp(20); };
export const fork = (X) => { const { sp, B } = X; cone(sp(-8), sp(10), .85, .85, 'dark'); cone(add(sp(10), mul(B[0], -3.2)), add(sp(10), mul(B[0], 3.2)), 1, 1, 'dark'); for (const s of [-1, 0, 1]) cone(add(sp(10), mul(B[0], s * 3.2)), add(sp(s ? 15.4 : 17.4), mul(B[0], s * 3.4)), 1.05, .2, 'glow'); X.tip = sp(17); };
// 기사와 해골의 대검, 방패(몸 그림에 함께 그린다)
const flat = (q, a) => ({ y: q[1], s: Math.abs(q[0]) < .75 && q[1] < a ? -.27 : q[0] > 0 ? .12 : -.08 });
export const greatsword = (BL = 25, wd = 2.7) => (X) => { const { sp, B, I } = X; cone(sp(-4), sp(2), .8, .8, 'leather'); ell(sp(-4.8), [1.35, 1.35, 1.35], I, 'gold'); box(sp(2.6), [wd * 1.55, .6, .5], B, .5, 'gold'); ell(sp(2.6), [1.5, 1.5, 1.4], B, 'ruby');
  box(sp(3.5 + BL / 2), [wd, BL / 2, .25], B, .3, 'blade', q => flat(q, BL / 2 - 4), .08); box(sp(3.5 + BL + 2.3), [wd * .49, 2.6, .2], B, .3, 'blade', q => flat(q, -9), .88); X.tip = sp(BL + 6.6); };
export const shield = (r = 1) => (X) => { const { hl, T, o } = X, F = mm(T, ry(o.back ? .5 : .12)), c = add(hl, ap(F, [.8, -.4, 2])); ell(c, [5.6 * r, 7 * r, 1.5], F, 'steel', q => { const a = Math.hypot(q[0] / 5.6 / r, q[1] / 7 / r); return a > .8 ? { mat: 'gold' } : Math.abs(q[0]) < .9 || Math.abs(q[1] - 1) < .9 ? { mat: 'steel', s: .12 } : { mat: 'cloth' }; }); ell(add(c, ap(F, [0, 1, 1.3])), [1.6, 1.6, 1.1], F, 'gold'); };
