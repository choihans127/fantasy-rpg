// 3등신 캐릭터의 몸(2027-01-02에 사용자가 고른 C). 지금은 전사 한 명만 있고 견본(hero3.html)에서만 보인다.
// 자세는 모두가 함께 쓰는 것(human.mjs, moves.mjs, poses.mjs)을 이 몸의 비율로 옮겨 쓰고(fit), 서기와 달리기만 따로 둔다.
// 색은 여섯 단계로만 끊어 칠하고(spec의 crisp) 눈과 입은 점으로 찍는다(mark)
import * as E from './engine.mjs'; import { poses, FRONT, BACK } from './human.mjs';
const { add, sub, mul, mix, norm, ap, mm, ry, rx, rz, basis, ik, cone, ell, box, blend, hex, len } = E, PI = Math.PI, A = Math.abs;
const HS = .88, B = { hip: 15.4, body: 11.2, R: [8.8, 8.7, 8.5], neck: .9, sh: 5.6, arm: 5.3, hx: 3 };
const PIT = 20 * PI / 180, NV = [0, Math.sin(PIT), Math.cos(PIT)];
const chain = (P, r, mat, dec, k = 1) => { const c = E.count(); for (let i = 0; i < P.length - 1; i++) cone(P[i], P[i + 1], r[i], r[i + 1], mat, dec && (q => dec([q[0], (i + q[1]) / (P.length - 1), q[2]]))); blend(E.count() - c, k); };
// 함께 쓰는 자세를 3등신의 팔다리 길이로 옮긴다
const hand = ([x, y, z]) => [x * 1.17 - Math.max(0, y - 9) * .5, y * 1.13 + .83, z * 1.13 + Math.max(0, y - 9) * .35], foot = f => [f[0] * 1.8, f[1] * 1.1, f[2] * 1.2, f[3]];
// 두 손으로 쥘 때 손과 손 사이. 손잡이도 그만큼 길게 늘인다
const GRIP = 3.9;
// 칼끝이 보는 사람 쪽으로 오면 날밑이 손을 가린다. 화면과 나란한 쪽으로 눕혀 손잡이를 쥔 두 손이 보이게 한다
const flat = (o) => { const b = norm(o.blade || [0, 1, 0]), s = Math.sin(o.yaw), c = Math.cos(o.yaw), d = b[2] * c - b[0] * s; return o.back || d < .1 ? b : norm([b[0] + d * s * .75, b[1], b[2] - d * c * .75]); };
// 머리가 커서 손을 머리 위로 모으면 칼이 얼굴을 가린다. 높이 드는 자세는 오른손만 머리 옆으로 빼서 든다(k: 얼마나 높이 들었는지 0~1)
const high = (o) => o.own || !o.two ? 0 : Math.max(0, Math.min(1, (o.hr[1] - 7) / 3));
const fit = (o0) => { const k = high(o0), o = k ? { ...o0, two: k > .4 ? 0 : 1, blade: mix(norm(o0.blade), norm([-.4, 1, -.25]), k * .7) } : o0; return o.own ? o : { ...o, blade: flat(o), hip: [o.hip[0], o.hip[1] * 1.1, o.hip[2]], fl: foot(o.fl), fr: foot(o.fr), hr: mix(hand(o.hr), [-13.4, 6 + o.hr[1] * .42, -1], k), hl: hand(o.hl), flut: (o.flut || 0) * .35, sway: (o.sway || 0) * .07 }; };
const body = (o0) => { const o1 = fit(o0), o = { ...o1, yaw: o1.yaw + (o1.back ? .16 : -.26), hy: (o1.hy || 0) + (o1.back ? 0 : .12) };   // 얼굴과 앞자락이 더 보이게 몸을 조금 돌린다
  const Y = ry(o.yaw), w = v => ap(Y, v), T = mm(Y, mm(ry(o.twist || 0), mm(rz(o.roll || 0), rx(o.lean || 0)))), P = mm(Y, ry((o.twist || 0) * .3)), H = w(o.hip), at = v => add(H, ap(T, v)), ph = v => add(H, ap(P, v)), S = .55;
  for (const s of [1, -1]) {   // 다리 갑옷
    const f = s > 0 ? o.fl : o.fr, hj = ph([s * B.hx, -.6, 0]), l = 7.1, ft = mm(Y, mm(ry(s * (o.toe ?? .25)), rx(f[3] || 0))), a0 = add(w(f.slice(0, 3)), ap(ft, [0, 2.3, 0])), [k, a] = ik(hj, a0, l, l, w([s * .25, 0, 1])), fw = ap(Y, norm([s * .25, .1, 1]));
    cone(hj, k, 3.1, 2.5, 'navy', q => ({ s: A(q[1] - .55) < .05 ? -.2 : 0 }));
    cone(mix(k, a, .12), a, 2.5, 2.15, 'steel', q => q[1] > .8 ? { mat: 'gold' } : q[1] > .7 ? { s: -.25 } : { s: o.back ? -.08 : .06 });
    const KM = basis(norm(sub(k, hj)), fw); ell(add(k, mul(fw, .9)), [2.25, 2.5, 1.9], KM, 'steel', q => { const d = Math.hypot(q[0] / 2.25, q[1] / 2.5); return d > .74 ? { mat: 'gold' } : d > .6 ? { s: -.3 } : { s: A(q[0]) < .35 ? .25 : 0 }; });
    ell(add(a, ap(ft, [0, -.9, 1.5])), [2.15, 1.55, 3.6], ft, 'steel', q => q[1] < -.85 ? { mat: 'dark' } : A(q[2] - .6) < .2 || A(q[2] - 1.9) < .2 ? { s: -.34 } : null);
  }
  // 허리 아래: 감색 바지, 양옆의 둥근 갑옷, 끝이 뾰족한 붉은 천
  ell(ph([0, 0, 0]), [4.7, 2.7, 3.7], P, 'navy');
  for (const s of [1, -1]) for (const [yw, x, z, d] of [[.95, 5.1, 2.2, .1], [2.2, 4.5, -2.6, .1]]) { const M = mm(P, mm(ry(s * yw), rx(-.4))); box(ph([s * x, -1.9 - d, z]), [2.5, 2.9, .5], M, .7, 'steel', q => q[1] < -2.6 || A(q[0]) > 2.7 ? { mat: 'gold' } : q[1] < -2.2 ? { s: -.25 } : { s: q[0] * s < -.6 ? .14 : -.02 }, -.16); }
  const sway = o.sway || 0; { const M = mm(P, rx(-.17 - sway)), c = ph([0, -3.9, 4.3 + sway * 3.4]); box(c, [2.4, 5.2, .25], M, .35, 'red', q => { const e = 5.2 - A(q[0]) * .95 + q[1], m = q[1] + 1.9, d = A(q[0]) * 1.7 + A(m); return e < .75 || A(q[0]) > 2.2 ? { mat: 'gold' } : d < .95 || A(d - 2) < .33 && A(m) < 1.3 && A(q[0]) > .5 ? { mat: 'gold' } : q[1] > .6 && A(q[0] - .7) < .2 ? { s: 0 } : { s: .24 }; });
    const L = E.last(), f = L.f; L.f = p => { const q = L.loc(p); return Math.max(f(p), (A(q[0]) * .95 - q[1] - 5.2) * .72); }; }
  if (o.back) ell(ph([0, -1.2, -2.9]), [3.3, 2.9, 1.6], P, 'steel', q => q[1] < -1.9 ? { mat: 'gold' } : { s: A(q[1] + .4) < .2 ? -.3 : 0 });
  // 몸통
  const b = B.body; ell(at([0, b * .36, 0]), [4.1, b * .32, 3.4], T, 'steel', q => ({ s: A(((q[1] + 9) % 1.7) - .85) < .2 ? -.35 : -.08 }));
  ell(at([0, 1.5, 0]), [4.75, 1.15, 4], T, 'leather', q => A(A(q[1]) - .7) < .12 ? { s: -.2 } : { s: .08 }); box(at([0, 1.5, 4]), [1.55, 1.25, .25], T, .35, 'gold', q => A(q[0]) < .85 && A(q[1]) < .6 ? { mat: 'leather' } : { s: .1 });
  ell(at([0, b * .67, .25]), [5.5, 4, 4.3], T, 'steel', q => { const e = q[1] + 1.75 - Math.max(0, 1 - A(q[0]) / 3.2) * 1.1; if (A(e) < .36) return { mat: 'gold' }; if (e < 0) return { s: -.2 }; if (q[2] > 0) return { s: A(q[0]) < .16 ? -.28 : q[0] * .015 }; return { s: A(q[0]) < .2 ? -.25 : .05 }; });
  for (const s of [1, -1]) ell(at([s * 4, b * .84, 3.5]), [1, 1, .7], T, 'gold', q => ({ s: Math.hypot(q[0], q[1]) < .45 ? .2 : -.05 }));
  // 목도리
  const c0 = E.count(); ell(at([0, b * .97, .35]), [4.7, 1.55, 4.3], T, 'red', q => ({ s: Math.sin(q[0] * 1.3 + q[1] * 2.4) * .13 })); ell(at([0, b * .9, 2.6]), [2.7, 1.5, 1.8], T, 'red', q => ({ s: A(q[0] - .3) < .25 ? -.25 : 0 })); blend(E.count() - c0, 1);
  // 팔
  const hr = at(o.hr), dir = ap(T, norm(o.blade || [0, 1, 0])), hl = o.two ? add(hr, mul(dir, -GRIP)) : at(o.hl); let HR, HLl;
  for (const s of [1, -1]) {
    const sj = at([s * B.sh, b * .8, 0]), [e, h] = ik(sj, s > 0 ? hl : hr, B.arm, B.arm, ap(T, (s > 0 ? o.el : o.er) || [s * .6, -.35, -.7]));
    cone(sj, e, 2.05, 1.8, 'navy'); cone(mix(e, h, .05), mix(e, h, .8), 1.95, 2.15, 'steel', q => q[1] > .8 ? { mat: 'gold' } : q[1] > .7 ? { s: -.25 } : null); ell(e, [2.05, 2.05, 2.05], T, 'steel', q => Math.hypot(q[0], q[1]) > 1.55 ? { mat: 'gold' } : null);
// 손: 칼을 쥔 손은 손잡이를 따라 서고 손가락 마디가 손잡이를 감싼다
    const held = s < 0 || o.two; if (held) { const G = basis(dir, ap(Y, [0, 0, 1])); ell(h, [2.05, 1.85, 2.05], G, 'steel', q => A(q[1]) < .16 || A(A(q[1]) - 1.05) < .16 ? { s: -.24 } : { s: q[2] > .6 ? .1 : 0 }); } else ell(h, [1.9, 2.1, 1.9], T, 'steel', q => A(A(q[0]) - .5) < .17 && q[1] < .4 ? { s: -.28 } : null);
    const up = Math.max(0, h[1] - sj[1]) * .05, M = mm(T, rz(s * (-.34 + up))), pc = at([s * (B.sh + .75), b * .8 + .7, 0]);
    ell(at([s * (B.sh + 1.5), b * .8 - 1.5, 0]), [2.35, 1.9, 2.6], mm(T, rz(s * (-.5 + up))), 'steel', q => q[1] < -.75 ? { mat: 'gold' } : q[1] < -.4 ? { s: -.3 } : null);
    ell(pc, [3.7, 3.2, 3.8], M, 'steel', q => q[1] < -1 ? { mat: 'gold' } : q[1] < -.65 ? { s: -.34 } : q[0] * -s > 2.3 && q[1] > 0 ? { mat: 'gold' } : null);
    if (s < 0) HR = h; else HLl = h;
  }
  // 무기: 지금 게임의 무기 그림(weapons.mjs)을 그대로 든다
  const M0 = basis(dir, norm(add(NV, [.35, .1, 0]))), X = { o, Y, w, I: Y, T, at, hip: H, sw: 0, bk: 1, hr: HR, hl: HLl, hrT: HR, dir, B: M0, sp: d => add(HR, mul(dir, d)), stamps: [], sparks: [] }; X.tip = X.sp(20);
  if (o.wp) { const n = E.count(); o.wp.make(X); cone(X.sp(-GRIP - 2.6), X.sp(-3), .85, .85, 'leather', q => ({ s: Math.sin(q[1] * 16) > .2 ? .1 : -.16 })); ell(X.sp(-GRIP - 3.2), [1.35, 1.35, 1.35], M0, 'gold'); E.tagFrom(n); }
  // 머리
  const Hd = mm(Y, mm(ry(o.hy || 0), mm(rz(o.hz || 0), rx((o.hp || 0) - .3)))), R = B.R, hc = add(at([0, b, 0]), ap(Hd, [0, R[1] * .86 * HS + B.neck, .5])), hv = v => add(hc, ap(Hd, mul(v, HS))), bell = (c, r, ...a) => E.ell(c, mul(r, HS), ...a), c1 = E.count();
  bell(hv([0, .5, -.3]), [R[0] * .95, R[1] * .9, R[2] * .95], Hd, 'skin'); bell(hv([0, -3.5, 1.7]), [6.5, 4.7, 6], Hd, 'skin'); blend(E.count() - c1, 2.4);
  for (const s of [1, -1]) bell(hv([s * 9.3, -2.6, 1.2]), [1.5, 2.6, 1.7], mm(Hd, ry(s * .5)), 'skin', q => Math.hypot(q[0] / 1.5, q[1] / 2.6) < .55 ? { s: -.3 } : null);
  // 머리카락: 둥근 덩어리에서 몇 갈래만 크게 뻗고, 앞머리는 이마를 덮는 굵은 갈래
  const fl = o.fl2 || 0, wave = o.flut || 0, az = q => Math.atan2(q[0], q[2]), tw = a => A(((a * 2.1) % 1 + 1) % 1 - .5) * 2;
  // 넓은 빛 한 줄(cap), 뻗은 갈래의 등에 한 점씩(len이 큰 곳), 갈래 사이의 가는 골
  const gloss = q => { const a = az(q), L = len(q) || 1, e = q[1] / L, z = tw(a) * .17; return { s: (L < 10.5 ? e > .42 + z && e < .7 + z * .4 ? .2 : 0 : L > 11 + tw(a * 2.3) && L < 14 + tw(a * 3.1) * .8 && q[1] > -2 ? .17 : 0) - (L < 10.5 && Math.sin(a * 11 + q[1] * .25) > .93 ? .16 : 0) - (q[1] < -2 ? .1 : 0) + .03 }; };
  const pts = (a, m, t) => [a, mix(a, m, .5), m, mix(m, t, .55), t], n0 = E.count();
  bell(hv([0, 2.5, -1.3]), [9.8, 9.2, 9.1], Hd, 'hair', gloss);
  for (let [a, m, t, r] of [
    [[-3.6, 7.6, 1.4], [-6.6, 13, 1], [-2.4, 19, 0], 2.9], [[2, 8, .4], [6.6, 13, -1], [14, 18.6, -2.6], 3.2],
    [[6, 6, -1], [11.6, 9.4, -2.4], [18.6, 9.6, -4], 2.9], [[7.6, 1.6, -2.4], [12.4, 2.4, -3.6], [17.4, -.6, -5], 2.5], [[7.6, -3, -2.6], [10.6, -5.4, -3.4], [12.6, -9.6, -4], 2.1],
    [[-6, 5.6, 1], [-12, 7.6, .4], [-19.4, 4, -.4], 3.1], [[-7.8, .8, -1.4], [-12.6, .6, -2], [-17, -5, -2.4], 2.7], [[-7.4, -3.8, -3], [-10.8, -6.4, -3.6], [-12.4, -11.4, -4], 2.3],
    [[-6, 4, -5.6], [-11, 5.4, -8], [-16, 2.6, -9.6], 2.7], [[5.4, 5, -6], [10, 7, -8.6], [15.4, 7, -10.6], 2.7], [[6.4, -.6, -6], [10.6, -2, -8.4], [14, -6, -9.4], 2.4],
    [[-3.6, -3.6, -6.4], [-5, -8, -7.2], [-7.6, -12, -7.4], 2.4], [[.2, -3.8, -7.2], [.4, -8.4, -8], [.6, -12.6, -8], 2.5], [[4, -3.6, -6.2], [5.6, -7.8, -7], [8.6, -11.4, -7], 2.4]]) { const w = [0, fl * 4 + wave * .25, 0]; t = mix(a, t, .93); const P = pts(a, m, add(t, w)); for (let i = 0; i < 4; i++) cone(hv(P[i]), hv(P[i + 1]), HS * r * [1.25, 1.12, .84, .46][i], HS * r * [1.12, .84, .46, .03][i], 'hair'); }
  blend(E.count() - n0, .7);
  const lock = (P, r, s) => chain(pts(...P).map(hv), [r * .8, r * 1.05, r, r * .6, .08].map(v => v * HS), 'hair', q => ({ s: s + (q[1] > .28 + A(q[0]) * .06 && q[1] < .48 ? .2 : 0) + (q[1] < .1 ? -.02 : 0) - (q[1] > .8 ? .06 : 0) }), 1.2);
  lock([[-3.6, 8.4, 4], [-7.6, 4.4, 6.2], [-7.6, -4.6, 6]], 2.2, .01); lock([[3.6, 8.2, 4], [7.6, 4.2, 5.8], [7.8, -3.6, 5.4]], 2.1, -.02); lock([[-2.2, 9.2, 4.6], [-5.2, 6.2, 8], [-6.2, 1.8, 8.4]], 2.1, .03);
  lock([[2.8, 9.2, 4.6], [5.4, 6.4, 7.8], [5.8, 2.2, 8.2]], 2, .02); lock([[-.6, 9.6, 5], [-2.4, 6.8, 9], [-3.2, 3.4, 9.5]], 1.9, -.03); lock([[.8, 9.6, 5], [1.8, 6.6, 9.2], [.6, .2, 9.9]], 2.2, .05);
  // 머리띠: 이마에서는 앞머리 밑으로, 뒤에서는 머리카락 위로 지나 왼쪽 뒤에서 매듭짓는다
  bell(hv([0, 3, -1.7]), [10.1, 1.55, 10.9], mm(Hd, rx(.1)), 'red', q => ({ s: A(q[1]) > .85 ? -.16 : Math.sin(az(q) * 9) * .05 })); const ks = o.ks || 1, kn = o.back ? [6.4, 1.8, -10.2] : [ks * 9.6, 1.8, -5.6]; bell(hv(kn), [1.7, 2, 1.7], Hd, 'red');
  const tail = (L, r, k) => chain([[0, 0, 0], ...L].map(v => hv(add(kn, [v[0] * ks, v[1], v[2]]))), r.map(v => v * HS), 'red', q => ({ s: (A(q[0]) < .35 ? -.14 : .04) + k }));
  tail([[3, .4 + wave * .3, -.8], [7, -.4 + wave, -1.6], [12.4, 1.4 + wave * 1.7, -2.4]], [.9, 2, 2.1, .1], 0); tail([[2.2, -2.2 + wave * .3, -.6], [4.8, -5.6 + wave * .8, -1.2], [8.2, -10.4 + wave * 1.5, -1.8]], [.9, 1.8, 1.9, .1], -.06);
  return Object.assign(X, { hv, Hd });
};
const ramp6 = (...a) => a.map(hex);
const RAMP = { skin: ramp6('#8a4434', '#c47a58', '#eaa882', '#fdd3ae', '#ffe2c2', '#fff0dc'), hair: ramp6('#5a2a1a', '#8c4a24', '#bd7436', '#dfa04a', '#f2c46c', '#fce6a4'), steel: ramp6('#2c2c3a', '#4a4e62', '#6c7288', '#949bae', '#bdc4d0', '#f0f5f8'), navy: ramp6('#14141e', '#20212e', '#2e303f', '#3f4254', '#565a6e', '#767b90'), red: ramp6('#45101e', '#701a28', '#a0242c', '#cc3632', '#e4564a', '#f58a74'), gold: ramp6('#5a3018', '#8c5a20', '#bd862e', '#e0ae48', '#f6d47a', '#fff4c4'), blade: ramp6('#3a4260', '#62708e', '#8c9ab2', '#b4c4d2', '#dae8ee', '#ffffff'), leather: ramp6('#24120f', '#472619', '#6f3f26', '#986038', '#bf8a56', '#e0b584'), dark: ramp6('#1e1e2a', '#30323f', '#454858', '#5d6174', '#7d8296', '#a4aabc') };
// 얼굴은 점으로 찍는다. 살갗 위에만 찍어 머리카락과 무기에 가려진다
const C = { L: '#2c1216', k: '#4c1e1c', m: '#7c3818', b: '#c67e2c', h: '#ffffff', w: '#ffffff', g: '#bdaeb4', r: '#6e3c26', p: '#ffb89a', n: '#dc9676', o: '#a8604c', O: '#7a2428', t: '#e07068' };
const EYE = { r: ['..rrr...', '....rrr.', '..LLLLLL', '.LLkkkkL', 'LgwkhkkL', '.gwmkkm.', '.gwmkkm.', '..wbbbg.', '...bb...'], l: ['....rr', '..rr..', '.LLLLL', '.kkkgL', 'hkkkw.', 'kkkmw.', 'mkkmw.', '.bbbw.', '.bb...'] };
const mark = ({ M, proj, at, set, o }) => {
  if (M.Hd[2][2] < .2) return; const far = M.Hd[2][0];
  const put = (v, rows, dx, dy) => { const [x, y] = proj(M.hv(v)).map(Math.round); rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.' && at(x + i + dx, y + j + dy)?.mat === 'skin') set(x + i + dx, y + j + dy, hex(C[ch])); })); };
  put([-3.7, -2, 7.4], EYE.r, -4, -5); put([3.7, -2, 7.4], EYE.l, -3, -5); put([-5.8, -5.2, 6.2], ['ppp'], -1, 0); if (far < .7) put([5.6, -5.2, 6.2], ['pp'], -1, 0);
  put([1.2, -3.9, 9], ['n'], 0, 0); put([.3, -6.3, 7.6], o.shout ? ['OOO', 'OtO', '.O.'] : ['ooo'], -1, 0);
};
// 서기: 두 손으로 칼을 비스듬히 세운다. 달리기: 칼을 뒤로 끌며 크게 내딛는다
const idle = (i, back) => { const c = [0, .5, 1, .5][i]; return { own: 1, back, yaw: back ? BACK : FRONT, hip: [0, 13 - c * .5, 0], twist: -.1, lean: .08, hy: back ? .1 : -.42, hp: .02, fl: [5.6, 0, 2.2], fr: [-5.8, 0, -1], hr: back ? [-4, 4.6 - c * .2, 8] : [.4, 5 - c * .2, 7.6], hl: [5, 3, 6], blade: back ? [-.45, .8, .5] : [.52, .76, .42], two: 1, flut: [0, .4, .7, .3][i], sway: .03 * c }; };
const run = (i, back) => { const a = i / 8 * PI * 2, s = Math.cos(a), leg = f => { const q = (f % (2 * PI) + 2 * PI) % (2 * PI), c = Math.cos(q), n = Math.sin(q); return [0, Math.max(0, -n) * 5 + (n > 0 ? Math.max(0, -c - .5) * 2.4 : 0), c * 7.4 + .4, n > 0 ? Math.max(0, -c) * .9 - Math.max(0, c) * .3 : -n * .7]; }, L = leg(a), Q = leg(a + PI); L[0] = 2.6; Q[0] = -2.6;
  return { own: 1, back, yaw: back ? BACK : FRONT, hip: [0, 13.7 + Math.cos(2 * a + .9) * .6, 1], twist: -.2 + s * .2, lean: .28, hy: back ? .1 : -.34, hp: -.18, fl: L, fr: Q, hl: [6, 4, 5], hr: back ? [-4.4, 4 + A(s) * .5, 7] : [.6, 3.6 + A(s) * .5, 7], blade: back ? [-.5, .35, .6] : [.68, .34, .6], two: 1, flut: 1.1 + Math.sin(a * 2) * .5, sway: -.08 }; };
const rows = () => { const P = poses('sword', 'slash', 1); return [false, true].flatMap((b, k) => [[0, 1, 2, 3].map(i => idle(i, b)), [...Array(8).keys()].map(i => run(i, b)), P[k * 3 + 2]]); };
export const TRIO = (hero) => ({ warrior3: hero('warrior3', '금날개 대검', {}, ['sword', 'slash', 1], RAMP, null, { model: body, rows: rows(), crisp: 1, mark, keep: null, thick: 0, noFace: 1, arms: [2], tones: 11, w: 144, h: 116, ax: 68, ay: 92, info: { face: [53, 43, 30, 30], full: [42, 34, 50, 64] } }) });
