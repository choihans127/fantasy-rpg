// 얼굴 그림(초상화): 전투용과 같은 모형을 크게 비춰 머리와 어깨만 잘라 다시 칠한다. 그래서 옷, 모자, 의상이 저절로 따라온다.
// 눈, 눈썹, 코, 입은 아래의 점 그림으로 찍고, 머리카락에는 결과 윤기를 넣는다.
import { render, hex, sub, dot } from './engine.mjs';
import { FRONT } from './human.mjs';
const LINE = [30, 17, 30], mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
// 눈 한쪽(화면 왼쪽). L 속눈썹, l 옅은 선, w 흰자, s 흰자의 그늘, 1~3 눈동자(어두움 → 밝음), P 동공, H 반짝임. 오른쪽 눈은 좌우를 뒤집고 반짝임만 그대로 둔다
const EYES = {
  soft: ['..LLLLL..', '.LLLLLLL.', 'LLs1111LL', 'L.w1PP11L', '..w1PP11L', '..w1PP2w.', '..w2222w.', '..w2332..', '...333...', '...lll...'],
  bold: ['.........', '.LLLLLL..', 'LLLLLLLL.', '.Ls1111LL', '..w1PP1L.', '..w1PP2w.', '..w2222w.', '...332...', '...ll....'],
  pixie: ['..LLLLL..', '.LLLLLLL.', 'LL11111LL', 'L.1PPP11L', '..1PPP11.', '..1PPP12.', '..222222.', '..233332.', '...2332..', '....ll...'],
};
const SHINE = { soft: [[3, 3], [4, 3], [3, 4], [4, 4], [6, 6]], bold: [[3, 4], [4, 4], [3, 5], [6, 6]], pixie: [[3, 3], [4, 3], [3, 4], [4, 4], [3, 5], [6, 7]] };
// spec: 그림 모형, o: 자세, f: { n 한 변의 점 수, k 배율, c 가운데에 둘 곳(머리 좌표), eye 눈 모양, at 눈의 자리 [x, y, z], mouth, hair(머리 좌표에서 정수리까지) }
export function bust(spec, o, f) {
  const n = f.n, probe = spec.model({ ...o, bust: 1 }), U0 = [0, Math.cos(Math.PI / 9), -Math.sin(Math.PI / 9)], c = probe.hv(f.c);
  const r = render({ ...spec, w: n, h: n, k: f.k, ax: n / 2 - c[0] * f.k, ay: n / 2 + dot(c, U0) * f.k }, { ...o, bust: 1 }), { hits, M, proj, SS, K, RAMP } = r, Hd = M.Hd, h0 = M.hv([0, 0, 0]);
  const px = new Array(n * n).fill(null), at = (x, y) => x < 0 || y < 0 || x >= n || y >= n ? null : px[y * n + x];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const g = {}; let m = 0; for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) { const h = hits[(y * SS + j) * n * SS + x * SS + i]; if (!h) continue; m++; const q = g[h.mat] ||= { n: 0, s: 0, t: 0, p: h.p }; q.n++; q.s += h.s; q.t += h.t; }
    if (m < SS * SS * .42) continue; const [mat, q] = Object.entries(g).sort((a, b) => b[1].n - a[1].n)[0]; let s = q.s / q.n;
    if (mat === 'hair') {   // 정수리에서 흘러내리는 결과 둥근 윤기
      const d = sub(q.p, h0), v = [dot(d, Hd[0]), dot(d, Hd[1]), dot(d, Hd[2])], a = Math.atan2(v[0], v[2] + 2), w = Math.sin(a * 23 + Math.sin(v[1] * .5) * .8) * .6 + Math.sin(a * 41 + 1) * .4; s += w * .1;
      const b = v[1] - f.hair + Math.sin(a * 23) * .5; if (v[2] > -3 && Math.abs(b) < .75) s += .24; else if (Math.abs(b) < 1.3) s += .08;
    }
    if (/steel|blade/.test(mat)) s = .08 + s * .76; else if (mat === 'gold' && s > .6) s = .6 + (s - .6) * .62;   // 쇠붙이가 하얗게 날아가지 않게
    if (mat === 'skin') s = .74 + (s - .66) * .62;   // 살빛은 맑게
    px[y * n + x] = { mat, s: Math.max(mat === 'hair' ? .16 : 0, Math.min(.999, s)), t: q.t / q.n };
  }
  const out = new Uint8ClampedArray(n * n * 4), put = (x, y, v) => { if (x >= 0 && y >= 0 && x < n && y < n) out.set([...v.map(Math.round), 255], (y * n + x) * 4); };
  const get = (x, y) => [...out.subarray((y * n + x) * 4, (y * n + x) * 4 + 3)];
  // 색 단계는 전투용의 두 배로 나눈다
  const tone = (mat, s) => { const l = Math.min(5, Math.round(Math.max(0, s * 6 - .5) * 2) / 2), i = Math.floor(l), R = RAMP[mat]; return l === i ? R[i] : mixc(R[i], R[i + 1], .5); };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const p = at(x, y), nb = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)]; if (!p) { if (nb.some(q => q)) put(x, y, spec.edge ? hex(spec.edge) : LINE); continue; }
    const gap = Math.max(0, ...nb.map(q => q ? q.t - p.t : 0)), edge = gap > (p.mat === 'hair' ? .8 : 1.3); let s = p.s; if (p.mat === 'skin' && edge) { put(x, y, gap > 2.5 ? RAMP.skin[1] : RAMP.skin[2]); continue; }
    put(x, y, edge ? gap > 3 ? mixc(RAMP[p.mat][0], LINE, .4) : tone(p.mat, Math.max(0, s - .3)) : tone(p.mat, s));
  }
  // 얼굴. 앞을 가린 것(안경, 두건)이 있으면 찍지 않는다
  const spot = (v) => { const [x, y, t] = proj(M.hv(v)); return [Math.round(x), Math.round(y), t]; }, bare = (x, y, t, hair) => { const q = at(x, y); return q && (q.mat === 'skin' || hair && q.mat === 'hair') && Math.abs(q.t - t) < 4; };
  const SK = RAMP.skin, EYE = EYES[f.eye], [I1, I2, I3] = f.iris.map(hex), INK = f.ink || [40, 20, 32], COL = { L: INK, l: mixc(SK[2], INK, .35), w: [255, 253, 250], s: [206, 196, 216], 1: I1, 2: I2, 3: I3, P: mixc(I1, INK, .6) };
  for (const s of [-1, 1]) {
    const [x0, y0, t] = spot([s * f.at[0], f.at[1], f.at[2]]), W = EYE[0].length, ox = x0 - (W >> 1), oy = y0 - (EYE.length >> 1), set = (i, j, v) => bare(ox + i, oy + j, t, 1) && put(ox + i, oy + j, v);
    EYE.forEach((row, j) => { for (let i = 0; i < W; i++) { const ch = row[s < 0 ? i : W - 1 - i]; if (ch !== '.') set(i, j, COL[ch]); } });
    for (const [i, j] of SHINE[f.eye]) set(s < 0 ? i : i + 0, j, i > 5 ? mixc(I3, [255, 255, 255], .6) : [255, 255, 255]);
    // 눈썹과 볼
    const by = oy - (f.eye === 'bold' ? 1 : 2), br = f.eye === 'bold' ? [[1, 0], [2, 0], [3, 0], [4, 1], [5, 1], [6, 1], [3, 1], [2, 1]] : [[1, 1], [2, 0], [3, 0], [4, 0], [5, 0]];
    for (const [i, j] of br) { const X = ox + (s < 0 ? i : W - 1 - i), Y = by + j; if (bare(X, Y, t, 0)) put(X, Y, RAMP.hair[1]); }
    const [cx, cy, ct] = spot([s * (f.at[0] + 1.3 * f.u), f.at[1] - 3.1 * f.u, f.at[2] - .8]); for (let j = -1; j <= 1; j++) for (let i = -3; i <= 3; i++) if (bare(cx + i, cy + j, ct, 0) && Math.abs(i) + Math.abs(j) < 4) put(cx + i, cy + j, mixc(get(cx + i, cy + j), [244, 110, 110], f.eye === 'bold' ? .16 : .34));
  }
  const [mx, my, mt] = spot(f.mouth), dark = [150, 52, 56]; if (bare(mx, my, mt)) {
    const m = f.eye === 'bold' ? [[-1, 0], [0, 0], [1, 0], [2, -1]] : [[-2, -1], [-1, 0], [0, 0], [1, 0], [2, -1]]; for (const [i, j] of m) put(mx + i, my + j, dark); if (f.eye === 'pixie') for (const i of [-1, 0, 1]) { put(mx + i, my - 1, dark); put(mx + i, my, [232, 92, 96]); put(mx + i, my + 1, i ? SK[3] : dark); }
    put(mx, my - 3, mixc(SK[2], SK[3], .5)); put(mx + 1, my - 4, SK[5]); }
  return out;
}
const POSE = { yaw: FRONT, back: false, hip: [0, 13, 0], twist: -.18, lean: .02, hy: -.46, hp: -.16, fl: [2.7, 0, 1.6], fr: [-2.9, 0, -1.4], hr: [-7.4, 1.4, 3], hl: [6.6, 1.2, 1.8], blade: [-.8, -.2, .35], cape: [0, 0, 0], ph: .6, sway: 0, flut: .6 };
const GLOW = { fire: ['#6a1a10', '#e0602a', '#ffd070'], water: ['#123a7a', '#2f8ae0', '#a8ecff'], wind: ['#0f5040', '#2fae78', '#b8ffd0'], earth: ['#4a2c12', '#a8702c', '#f0d080'], light: ['#7a4a10', '#e0a030', '#fff0a0'], dark: ['#3a1260', '#9a4ae0', '#f0b0ff'] };
// 얼굴 그림을 만드는 것: 직업, 의상, 페어리
export const hasFace = (spec) => !spec.noFace && /^(hero|fit|fairy):/.test(spec.key);
// 이름에 맞는 얼굴 그림. { n, px }
export function faceOf(name, spec, over) {
  if (name.startsWith('fairy-')) { const f = { n: 48, k: 2.45, c: [0, 1.6, 0], eye: 'pixie', iris: GLOW[name.split('-')[1]], at: [2.75, -.7, 5], u: .72, hair: 4.6, mouth: [0, -3.5, 4.7], ...over }; return { n: f.n, px: bust(spec, { a: 0, ph: .5, k: 0, bust: 1, spin: 0 }, f) }; }
  const f = { n: 60, k: 2.1, c: [0, 1.2, 0], eye: spec.soft ? 'soft' : 'bold', iris: spec.eyes, at: [3.5, -2.4, 6.6], u: 1, hair: 6, mouth: [0, -6, 6], ...over }; return { n: f.n, px: bust(spec, POSE, f) };
}
