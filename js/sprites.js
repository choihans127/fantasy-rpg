// 그림 공급자. img/의 도트 그림(js/sheets.js 목록)을 쓰고, 그림이 없으면 코드로 그린다.
// 그림을 바꿀 때는 registerSheet(key, image, 정보)만 호출하면 게임 쪽 코드는 그대로 두고 그림만 교체된다.
//   key   : 'hero:warrior', 'hero:warrior:0'(2차 전직 갈래), 'pet:skeleton', 'mon:slime', 'mon:slime:mini'(보스), 'mon:slime:boss'(지역 보스), 'map:0'(지역 나무·바위) ...
//   state : { back(뒷모습), action('idle'|'walk'|'attack'), frame(0,1..), flash(피격 흰색), t(시간), p(공격 진행 0~1), move(몇 번째 공격 동작인지 0~2) }
import { CLASSES, CLASS_IDS, FORK, ELEMENTS, fitJob } from './data.js';
import { SHEETS, WEAPONS, MOVE_ARMS, POSE_ARMS, GEAR_ART } from './sheets.js';
import { ramp, steps } from './ramp.js';
import { glow, glowBits } from './glow.js';
import { trim, lay } from './raidarm.js';
import { deco } from './wingform.js';
import { fill, tidy } from './store.js';
import { onLost, keepDrawn } from './lost.js';

// tier: 전직 차수. 처음 직업 'hero:warrior', 1차 'hero:warrior:t1', 2차 'hero:warrior:0', 3차 'hero:warrior:0:1', 4차 'hero:warrior:0:2', 5차 'hero:warrior:0:3', 6차 'hero:warrior:0:4', 7차 'hero:warrior:0:5'. 그림이 없는 차수는 바로 앞 차수의 그림을 쓴다
export const heroKey = (cls, job, tier = 0) => 'hero:' + cls + (tier < 2 ? tier ? ':t1' : '' : ':' + job + (tier > 2 ? ':' + (tier - 2) : ''));
// 의상(s.fit)을 입은 캐릭터의 그림 이름. 'fit:hanbok:mage:0', 2차 전직 전이라 다른 무기를 들면 뒤에 ':b'가 붙는다. 그림이 없으면 ''
export const fitKey = (s) => { const k = s.fit ? `fit:${s.fit}:${fitJob(s)}` : ''; return !SHEETS[k] ? '' : s.tier < FORK && WEAPONS[k + ':b'] ? k + ':b' : k; };
const plain = (key) => key.replace(/:b$|#\d$/, '');   // #1, #2: 강화된 날개와 타락한 날개(wing.js의 wingOf)
const formOf = (key) => +(/^wing:.*#(\d)$/.exec(key)?.[1] || 0);
// 캐릭터(G나 저장된 캐릭터)의 지금 모습. 의상 그림을 받는 동안에는 원래 옷으로 보인다
export const lookKey = (s) => { const k = fitKey(s), p = plain(k); if (k && !sheets[p] && !failed[p]) loadSheet(p); return k && sheets[p] ? k : heroKey(s.cls, s.job, s.tier); };
const cache = new Map();
const sheets = {};
// 그림 파일 등록. info: 한 칸 크기 w,h / 발 위치 ax,ay / 줄마다 장면 수 n / k 게임 속 배율
//   줄 순서: 6줄 = 앞(서기, 걷기, 공격), 뒤(서기, 걷기, 공격) / 4줄 = 앞(움직임, 공격), 뒤(움직임, 공격) / 1줄 = frame 번호 그대로
// 지역마다 바뀌는 색이 몸이 아니라 불꽃, 꽃, 결정인 그림. 121레벨부터의 색(LAPS)을 입힐 때 몸만 물들이고 이것은 남긴다
const RICH = /^mon:(skykeeper|stareater|halfpriest|gemwitch|bellringer|sunqueen|snowtusk|icejaw|chaincrone|winterowl|ironcook|embernewt|twinrock|chimneytoad|craterheart)\b/;   // 원정 던전의 보스: 금빛, 보석, 불꽃은 제 색으로 두고 나머지도 절반만 물들인다
const HOT = /^mon:(buffalo|hound|stag|rhino|bear|tortoise|chalice)\b/;
export function registerSheet(key, img, info) { sheets[key] = { k: 0.5, ...info, img, looks: {}, hot: HOT.test(key), rich: RICH.test(key) }; cache.clear(); }
// 이어서 할 캐릭터와 물건 그림은 처음에 받고, 몬스터와 지역 그림은 그 지역에 갈 때, 나머지는 보일 때 받는다(많아서 한꺼번에 받으면 느리고 메모리도 많이 쓴다)
const area = (key) => /^(mon|map):/.test(key), lazy = (key) => area(key) || /^(hero:|fairy:|fit:|wing:|bare:|pet:)/.test(key), waits = {}, failed = {};
const loadSheet = (key) => sheets[key] ? Promise.resolve() : waits[key] ||= new Promise(ok => {
  const im = new Image(), done = () => { delete waits[key]; ok(); };
  im.onload = () => { registerSheet(key, im, SHEETS[key]); done(); }; im.onerror = () => { failed[key] = 1; done(); }; fill(im, SHEETS[key].src);   // 못 받으면 코드로 그린 그림을 쓴다
});
// s: 이어서 할 캐릭터. 있으면 그 직업의 그림만 기다리고 나머지는 이어서 받는다
export function loadSheets(s) {
  const k = s && nameOf(heroKey(s.cls, s.job, s.tier)), first = Promise.all([...Object.keys(SHEETS).filter(k => !lazy(k)), ...(SHEETS[k] ? [k] : [])].map(loadSheet));
  setTimeout(() => tidy([...Object.values(SHEETS).map(v => v.src), ...Object.values(SHEETS).flatMap(v => [v.m?.src, v.s?.src, v.f].filter(Boolean)), ...[WEAPONS, MOVE_ARMS, POSE_ARMS].flatMap(T => Object.values(T).flatMap(l => Object.values(l).map(v => v[0].length > 1 ? v[0] : v))), ...Object.values(GEAR_ART)]), 20e3); return first;
}
export const getArt = (key) => SHEETS[key = plain(key)] ? loadSheet(key) : Promise.resolve();   // 메뉴에 그릴 그림 하나를 받는다
const coming = (key) => !sheets[key] && !!SHEETS[key] && !failed[key];   // 아직 받는 중인 그림
// 이 지역들의 그림만 남긴다. 첫 지역을 먼저 받고 나머지는 이어서 미리 받는다. 첫 지역이 준비되면 끝나는 약속을 돌려준다
export function useArt(...lists) {
  const all = new Set(lists.flat()); for (const k in sheets) if (area(k) && !all.has(k)) delete sheets[k];
  for (const k in failed) if (all.has(k)) delete failed[k];
  const get = (l) => Promise.all(l.filter(k => SHEETS[k]).map(loadSheet)), first = get(lists[0]); first.then(() => lists.slice(1).forEach(get)); return first;
}
const FPS = { idle: 5, walk: 12, move: 7 }, TINT = '#c800c8', EDGE = 22 << 16 | 15 << 8 | 30;
const nameOf = (key) => { while ((!SHEETS[key] || failed[key]) && key.startsWith('hero:') && key.split(':').length > 2) key = /:\d+:[2-9]$/.test(key) ? key.replace(/\d+$/, n => n - 1) : key.slice(0, key.lastIndexOf(':')); return key; };   // 그림이 없는 차수는 바로 앞 차수로
const sheetOf = (key) => sheets[nameOf(plain(key))];
// 날개를 단 캐릭터의 몸: 옷에 날개가 그려진 직업과 의상만 그것을 뺀 그림이 따로 있다. 받는 동안에는 원래 몸으로 보인다
const bareOf = (key) => { const b = 'bare:' + nameOf(plain(key)); if (!SHEETS[b]) return null; if (!sheets[b] && !failed[b]) loadSheet(b); return sheets[b] || null; };
// 착용한 무기 그림. 필요할 때 하나씩 받아 온다. 받는 동안에는 들고 있던 무기를 그대로 보여 준다
const arms = {}, held = {}, looks = new Map();
// 무기의 모습 '디자인:색:속성:빛의 단계'(js/items.js의 lookOf)를 푼다. 숫자만 주면 그 디자인 그대로
const armLook = (v) => { if (typeof v === 'number') return { n: v, dye: '' }; let o = looks.get(v); if (!o) { const [n, col, el, step, form] = v.split(':'); looks.set(v, o = { n: +n, el, step: +step, form: +form || 0, dye: el ? '~' + ELEMENTS[el].col : col ? '~' + col : '' }); } return o; };
// 무기를 겹쳐 그린다. a: 무기 그림, (sx, sy): 칸, w·h: 칸의 크기, t: 흐른 시간(없으면 빛 조각 없이)
function putArm(ctx, a, L, sx, sy, w, h, ax, ay, k, t) {
  if (L.el) glow(ctx, a, L, sx, sy, w, h, ax, ay, k); const T = L.form ? trim(a, L.form, sx, sy) : null; lay(ctx, T?.back, k);
  ctx.drawImage(L.dye && (L.el || !a.own) ? look(a, '', false, L.dye, sx, sy) : a.img, sx, sy, w, h, -ax * k, -ay * k, w * k, h * k);
  lay(ctx, T?.over, k);
  if (L.el && t !== undefined) glowBits(ctx, a, L, sx, sy, ax, ay, k, t);
}
// 무기 목록에서 디자인 n을 고른다. 무기마다 칸의 크기와 발 위치가 따로 있으면 [주소, w, h, ax, ay]로 적혀 있고, 없는 디자인이면 있는 것 가운데 하나를 쓴다
const pickArm = (L, n) => { const v = L && (L[n] ?? Object.values(L)[0]); if (!v) return null; if (typeof v === 'string') return { src: v }; const [src, w, h, ax, ay] = v; return { src, w, h, ax, ay, k: 0.25 }; };
function armOf(key, v) {
  const n = armLook(v).n;
  while (!WEAPONS[key] && key.startsWith('hero:') && key.split(':').length > 2) key = /:\d+:[2-9]$/.test(key) ? key.replace(/\d+$/, v => v - 1) : key.slice(0, key.lastIndexOf(':'));
  const p = pickArm(WEAPONS[key], n), base = sheets[plain(key)]; if (!p || !base) return null;
  const a = arms[p.src] ||= { ...base, ...p, looks: {}, img: fill(new Image(), p.src) };
  if (a.img.complete && a.img.naturalWidth) held[key] = a; return held[key] || null;
}
// 둘째와 셋째 공격 동작의 그림(몸과 무기). set이 's'면 스킬에 맞춘 동작(tools/sprites/poses.mjs). 전투 화면에 나온 것만 받고, 몸과 무기가 다 오기 전에는 null이라 첫 동작을 쓴다
const more = {}, got = (a) => a.img.complete && a.img.naturalWidth > 0;
function moveOf(key, n, set = 'm', bare) {
  const k = nameOf(plain(key)), sh = sheets[k], M = (bare && SHEETS['bare:' + k] || SHEETS[k])?.[set]; if (!sh || !M) return null;
  const get = (src, o) => more[src] ||= { ...sh, ...M, ...o, looks: {}, img: fill(new Image(), src) }, body = get(M.src); if (n === undefined) return got(body) ? { body } : null;
  const p = pickArm((set === 's' ? POSE_ARMS : MOVE_ARMS)[key === plain(key) ? k : key], armLook(n).n), arm = p && get(p.src, p); return arm && got(body) && got(arm) ? { body, arm } : null;
}
export const loadArm = (key, n) => { armOf(key, n); const a = arms[pickArm(WEAPONS[key], armLook(n).n)?.src]; return !a || (a.img.complete && a.img.naturalWidth) ? Promise.resolve() : new Promise(ok => { a.img.addEventListener('load', ok, { once: true }); a.img.addEventListener('error', ok, { once: true }); }); };
// 지역 색으로 바꾼 그림, 맞았을 때의 하얗게 뜬 그림. lap: 한 바퀴 돌 때마다 그림 전체에 입히는 색(보스도 바뀐다). 밝고 어두운 정도는 그대로 두고 외곽선까지 물들인다. 눈, 불꽃, 보석처럼 밝고 짙은 색은 조금만 물들여 생김새가 남게 한다
// 그림 한 장을 한꺼번에 바꾸면 큰 보스는 20ms가 걸려 처음 때릴 때 멈칫한다. 그래서 그리려는 칸(sx, sy)만 그때그때 바꾼다
const patch = { c: null, g: null };
onLost(() => { for (const s of [...Object.values(sheets), ...Object.values(arms)]) s.looks = {}; cache.clear(); patch.c = patch.g = null; });
function look(sh, tint, flash, lap, sx, sy) {
  const hue = !sh.tint && tint.includes('(') ? tint : '', id = (sh.tint ? tint : hue) + (flash ? '!' : '') + lap; if (!id) return sh.img;   // hue: 색이 정해진 보스 그림을 돌려 쓰는 CSS filter
  let o = sh.looks[id];
  if (!o) {
    if (lap[0] === '~') { const old = Object.keys(sh.looks).filter(k => k[0] === '~'); if (old.length > 2) delete sh.looks[old[0]]; }   // 속성이나 의상을 바꾼 뒤의 지난 색은 버린다
    const c = mk(sh.img.width, sh.img.height), to = sh.tint && tint ? steps(ramp(tint)) : [], map = new Map(steps(ramp(TINT)).map((v, i) => [v[0] << 16 | v[1] << 8 | v[2], to[i]]));
    o = sh.looks[id] = { c, g: c.getContext('2d'), map, own: lap[0] === '~', dark: lap[0] === '~' && ramp(lap.slice(1))[3][1] < 110, L: lap && ramp(lap.replace('~', '')), memo: new Map(), done: new Set() };
  }
  const at = sy * 65536 + sx;
  if (!o.done.has(at)) {
    o.done.add(at); const { map, L, memo, own, dark } = o, w = sh.w, h = sh.h; if (!patch.g) { patch.c = mk(w, h); patch.g = patch.c.getContext('2d', { willReadFrequently: true }); } if (patch.c.width < w || patch.c.height < h) { patch.c.width = Math.max(w, patch.c.width); patch.c.height = Math.max(h, patch.c.height); }
    const g = patch.g; g.clearRect(0, 0, w, h); g.filter = hue || 'none'; g.drawImage(sh.img, sx, sy, w, h, 0, 0, w, h); g.filter = 'none';
    const d = g.getImageData(0, 0, w, h), p = d.data, dye = (q, tinted) => { const l = Math.min(4.99, (q[0] * 0.3 + q[1] * 0.59 + q[2] * 0.11) / 255 * (own && dark ? 3.2 : 5.4)), i = l | 0, k = l - i, w = own ? 0.85 : sh.rich ? Math.max(...q) > 110 && Math.min(...q) < Math.max(...q) * 0.6 ? 0.1 : 0.5 : sh.hot ? tinted ? 0.12 : 0.7 : !tinted && Math.max(...q) > 150 && Math.min(...q) < Math.max(...q) * 0.5 ? 0.3 : 0.7; return q.map((v, j) => v * (1 - w) + (L[i][j] * (1 - k) + L[i + 1][j] * k) * w); };
    for (let i = 0; i < p.length; i += 4) {
      if (!p[i + 3]) continue; const v = p[i] << 16 | p[i + 1] << 8 | p[i + 2]; let n = memo.get(v);
      if (n === undefined) { n = map.get(v) || null; if (lap) n = v === EDGE ? own ? null : L[1] : dye(n || [p[i], p[i + 1], p[i + 2]], !!n); if (flash) n = v === EDGE ? n : (n || [p[i], p[i + 1], p[i + 2]]).map(q => q + (255 - q) * 0.7); memo.set(v, n); }
      if (n) { p[i] = n[0]; p[i + 1] = n[1]; p[i + 2] = n[2]; }
    }
    o.g.putImageData(d, sx, sy);
  }
  return o.c;
}
// st.t: 흐른 시간(초), st.p: 공격 동작의 진행(0~1)
function cell(sh, st, tint) {
  const R = sh.n.length; let row = 0, f = st.frame || 0;
  if (R > 1) { const atk = st.action === 'attack', half = R / 2, a = half === 3 ? (atk ? 2 : st.action === 'walk' ? 1 : 0) : atk ? 1 : 0; row = a + (st.back ? half : 0); const n = sh.n[row]; f = atk ? Math.min(n - 1, Math.floor((st.p ?? 0.5) * n)) : Math.floor((st.t || 0) * (half === 3 ? FPS[st.action] || 5 : FPS.move)) % n; }
  return { img: look(sh, tint, st.flash, st.lap || '', f * sh.w, row * sh.h), sx: f * sh.w, sy: row * sh.h, w: sh.w, h: sh.h, ax: sh.ax, ay: sh.ay, k: sh.k };
}
// 게임 속 머리 높이. 그림 파일이 없으면 null
export const topOf = (key) => sheetOf(key)?.top ?? null;
export const hasArt = (key) => !!sheetOf(key) || coming(key);
// 크게 그린 얼굴(tools/sprites/faces.mjs). 직업, 의상, 페어리에 있고 보일 때 하나씩 받는다
const faces = {};
function faceOf(key) {
  key = plain(key); while (!SHEETS[key] && key.startsWith('hero:') && key.split(':').length > 2) key = /:\d+:[2-9]$/.test(key) ? key.replace(/\d+$/, v => v - 1) : key.slice(0, key.lastIndexOf(':'));
  const src = SHEETS[key]?.f; if (!src) return null;
  return faces[src] ||= (() => { const f = { img: new Image() }; f.wait = new Promise(ok => { f.img.onload = () => { f.ok = 1; ok(); }; f.img.onerror = () => { delete faces[src]; f.bad = 1; ok(); }; }); fill(f.img, src); return f; })();
}
// 얼굴(face)이나 전신(full)을 캔버스에 꽉 차게 그린다
// arm: 함께 그릴 무기 디자인 번호(직업 그림만)
export function portrait(cv, key, part, arm, small) {
  keepDrawn(cv, () => portrait(cv, key, part, arm));
  const big = part === 'face' && !small && faceOf(key);
  if (big) { const n = cv.dataset.wait = key + part; if (!big.ok) return void big.wait.then(() => { if (cv.dataset.wait === n) portrait(cv, key, part, arm, big.bad); }); cv.width = big.img.width; cv.height = big.img.height; return void cv.getContext('2d').drawImage(big.img, 0, 0); }
  if (coming(key)) { const n = cv.dataset.wait = key + part; return void loadSheet(key).then(() => { if (cv.dataset.wait === n) portrait(cv, key, part, arm, small); }); } cv.dataset.wait = '';
  const sh = sheetOf(key), [x, y, w, h] = sh?.[part] || (part !== 'face' ? [0, 0, 16, 22] : sh && key.startsWith('fairy:') ? [-9, -26 - (key.at(-1) >> 1), 18, 18].map((v, i) => v * 0.5 / sh.k + (i ? i > 1 ? 0 : sh.ay : sh.ax)) : [2, 4, 12, 12]); cv.width = w; cv.height = h;
  if (sh) cv.getContext('2d').drawImage(sh.img, 0, 0, sh.w, sh.h, -x, -y, sh.w, sh.h);   // 첫 칸만. 통째로 그리면 옆 장면의 끝이 비쳐 보인다
  else cv.getContext('2d').drawImage(sprite(key).img, -x, -y);
  if (arm !== undefined && sh) loadArm(key, arm).then(() => { const a = armOf(key, arm); if (!a) return; const L = armLook(arm), s = cell(a, {}, ''), g = cv.getContext('2d'); g.save(); g.translate(sh.ax - x, sh.ay - y); putArm(g, a, L, s.sx, s.sy, s.w, s.h, s.ax, s.ay, 1); g.restore(); });
}

// 몬스터의 서 있는 모습을 빈 곳을 잘라 내고 캔버스 가운데에 크게 그린다(도감). dim: 아직 만나지 못한 몬스터의 그림자
const dense = (cv) => { if (cv.hi !== cv.width) { cv.width *= 2; cv.height *= 2; cv.hi = cv.width; } };   // 세밀한 그림이 뭉개지지 않게 캔버스를 두 배로 촘촘하게 한다(화면에서의 크기는 CSS가 정한다)
export function figure(cv, key, tint, dim) {
  dense(cv); keepDrawn(cv, () => figure(cv, key, tint, dim));
  return getArt(key).then(() => {
    const sh = sheetOf(key), s = sh ? cell(sh, { t: 0 }, tint) : null, src = s ? s.img : sprite(key, {}, tint).img, w = s ? s.w : src.width, h = s ? s.h : src.height;
    const c = mk(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0, w, h, 0, 0, w, h);
    if (sh && formOf(key)) { g.save(); g.translate(sh.ax, sh.ay); for (const o of deco(sh, formOf(key), 0, 0)) lay(g, o, 1); g.restore(); }
    const p = g.getImageData(0, 0, w, h).data; let x0 = w, x1 = 0, y0 = h, y1 = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (p[(y * w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const W = x1 - x0 + 1, H = y1 - y0 + 1, k = Math.min(sh ? sh.k * 8 : 4, cv.width / W, cv.height / H), o = cv.getContext('2d'); o.imageSmoothingEnabled = k < 1; o.clearRect(0, 0, cv.width, cv.height);
    if (dim) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#39415f'; g.fillRect(0, 0, w, h); }
    o.drawImage(c, x0, y0, W, H, Math.round((cv.width - W * k) / 2), Math.round(cv.height - H * k), Math.round(W * k), Math.round(H * k));
  });
}

// 캐릭터를 캔버스에 통째로 그린다(날개 창, 캐릭터 고르기). key: 날개 그림, 없으면 ''. q: 게임 한 칸의 절반이 차지하는 크기(두 배로 늘리기 전의 캔버스 px). dim: 아직 얻지 못한 모양. low: 발 아래에 남기는 자리
// 날개 끝까지 잘리지 않는 캔버스의 높이(q가 1, low가 5일 때): 그림의 높이에 발밑 여백을 더하고, 강화된, 타락한 날개는 결정과 발톱(13까지)만큼 더한다
export const wingTall = (key) => { const S = SHEETS[plain(key)]; return Math.ceil(S.ay * S.k * 2) + 6 + (formOf(key) ? 13 : 0); };
export function wingShot(cv, s, key, arm, q = 1, dim, low = 5) {
  const go = () => wingShot(cv, s, key, arm, q, dim, low), k = plain(fitKey(s)) || nameOf(heroKey(s.cls, s.job, s.tier)), wait = [plain(key), k, 'bare:' + k].filter(n => SHEETS[n] && !sheets[n] && !failed[n]); dense(cv); keepDrawn(cv, go); cv.dataset.wing = key;
  if (wait.length) return void Promise.all(wait.map(loadSheet)).then(() => { if (cv.dataset.wing === key) go(); });
  const g = cv.getContext('2d'), put = () => { if (cv.dataset.wing !== key) return; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.imageSmoothingEnabled = false; g.setTransform(q * 4, 0, 0, q * 4, cv.width / 2, cv.height - low * q * 2); if (key) draw(g, key, { action: 'idle', t: 0.3 }, 0, 0); g.globalAlpha = dim ? 0.35 : 1; draw(g, lookKey(s), { bare: !!key, arm, action: 'idle', t: 0 }, 0, 0); g.globalAlpha = 1; };
  put(); loadArm(lookKey(s), arm).then(put);
}
// 캐릭터의 지금 모습을 그린다. 의상 그림이 아직 없으면 받은 다음에 그린다
export function portraitOf(cv, s, part, arm) { const k = fitKey(s); cv.dataset.look = k; (k && !sheets[plain(k)] ? loadSheet(plain(k)) : { then: (f) => f() }).then(() => { if (cv.dataset.look === k) portrait(cv, lookKey(s), part, arm); }); }

const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function rows(c, r, pal, x, y, flash) {
  for (let j = 0; j < r.length; j++) for (let i = 0; i < r[j].length; i++) {
    const ch = r[j][i]; if (ch === '.') continue;
    c.fillStyle = flash && ch !== 'o' ? '#fff' : pal[ch]; c.fillRect(x + i, y + j, 1, 1);
  }
}

const BODY = [
  '...oooooo...', '..ohhhhhho..', '..ohhhhhho..', '..ohssssho..', '..osesseso..', '..osssssso..', '...oooooo...',
  '..occcccco..', '.osccccccso.', '.osccddccso.', '..occcccco..', '..oddddddo..'];
const BACK = ['..ohhhhhho..', '..ohhhhhho..', '..ohhhhhho..'];
const LEGS = [
  ['..occoocco..', '..occoocco..', '..obboobbo..', '..ooo..ooo..'],
  ['..occoocco..', '..occoobbo..', '..obbo.oo...', '..ooo.......'],
  ['..occoocco..', '..obboocco..', '...oo.obbo..', '......ooo...'],
];
const SLIME = ['....oooo....', '..oommmmoo..', '.ommwmmmmmo.', '.ommmmmmmmo.', 'ommemmmmemmo', 'ommmmmmmmmmo', 'ommmmmmmmmmo', '.oommmmmmoo.', '..oooooooo..'];
const SLIME2 = ['............', '...oooooo...', '.oommwmmmoo.', 'ommmmmmmmmmo', 'ommemmmmemmo', 'ommmmmmmmmmo', 'ommmmmmmmmmo', 'oommmmmmmmoo', '.oooooooooo.'];
const BAT = ['oo........oo', 'omo......omo', 'ommo.oo.ommo', 'ommmommommmo', '.ommmmmmmmo.', '..omemmemo..', '...ommmmo...', '....oooo....'];
const BAT2 = ['............', '............', '.oo..oo..oo.', 'ommoommoommo', 'ommmmmmmmmmo', '.o.omemmemo.', '...ommmmo...', '....oooo....'];

function human(c, pal, st, weapon) {
  const X = 2, Y = 5, fr = st.action === 'walk' ? 1 + (st.frame % 2) : 0;
  const body = st.back ? [BODY[0], BODY[1], BODY[2], ...BACK, ...BODY.slice(6)] : BODY;
  rows(c, body, pal, X, Y, st.flash); rows(c, LEGS[fr], pal, X, Y + 12, st.flash);
  const s = st.action === 'attack' ? -2 : 0, R = (dx, dy, w, h, col) => { c.fillStyle = st.flash ? '#fff' : col; c.fillRect(X + dx, Y + dy, w, h); };
  if (weapon === 'warrior') { R(11, 2 + s, 1, 8, '#1a1420'); R(11, 3 + s, 1, 6, '#e6edf5'); R(10, 9 + s, 3, 1, '#c9a23a'); R(1, 2, 10, 1, '#7d8798'); }
  if (weapon === 'thief') { R(11, 7 + s, 1, 4, '#dfe6ee'); R(11, 11 + s, 1, 1, '#8a6a3a'); if (!st.back) R(3, 5, 6, 1, pal.h); }
  if (weapon === 'mage') { R(1, 2, 10, 1, pal.h); R(4, -2, 4, 2, pal.h); R(5, -4, 2, 2, pal.h); R(11, 1 + s, 1, 13, '#8a5a2a'); R(10, -1 + s, 3, 3, '#7ad0ff'); R(11, s, 1, 1, '#fff'); }
  if (weapon === 'cleric') { R(11, 4 + s, 1, 10, '#8a6a3a'); R(10, 1 + s, 3, 3, '#f0c24b'); R(11, s, 1, 5, '#f0c24b'); if (!st.back) R(5, 8, 2, 3, '#f0c24b'); }
  if (weapon === 'ranger') { R(10, 2 + s, 1, 2, '#8a5a2a'); R(11, 3 + s, 1, 9, '#8a5a2a'); R(10, 11 + s, 1, 2, '#8a5a2a'); R(9, 4 + s, 1, 7, '#e6edf5'); R(3, -1, 6, 1, pal.h); }
  if (weapon === 'skeleton') { R(11, 3 + s, 1, 8, '#b8b0a0'); R(4, 8, 4, 1, '#1a1420'); R(4, 10, 4, 1, '#1a1420'); }
  if (weapon === 'goblin') { R(11, 5 + s, 1, 7, '#6a4a2a'); R(10, 3 + s, 3, 3, '#8a6a3a'); R(0, 3, 2, 1, pal.s); R(10, 3, 2, 1, pal.s); }
}

const BASEPAL = { o: '#1a1420', s: '#f1c9a0', e: '#1a1420' };
// 반환: { img, ax, ay } — (ax, ay)는 발 위치(그림 안 좌표)
function build(key, st, tint) {
  const [type, id, job] = key.split(':'), j = job === undefined ? null : CLASSES[id].jobs[job];
  if (type === 'pet') { const c = mk(16, 22); human(c.getContext('2d'), { ...BASEPAL, s: '#e8e2d0', h: '#e8e2d0', c: '#cfc8b4', d: '#a89f8a', b: '#a89f8a', e: '#b06aff' }, st, id); return { img: c, ax: 8, ay: 21 }; }
  if (type === 'hero') { const c = mk(16, 22); human(c.getContext('2d'), { ...BASEPAL, ...CLASSES[id].pal, ...j?.pal }, st, j?.weapon || id); return { img: c, ax: 8, ay: 21 }; }
  if (['goblin', 'frost', 'lizard', 'imp', 'knight', 'skel'].includes(id)) { const c = mk(16, 22); human(c.getContext('2d'), { ...BASEPAL, s: tint || '#7ab04a', h: tint || '#7ab04a', c: '#7a5a3a', d: '#5a4028', b: '#3a2a1a', e: '#c02020' }, st, 'goblin'); return { img: c, ax: 8, ay: 21 }; }
  if (id === 'bat') { const c = mk(12, 8); rows(c.getContext('2d'), st.frame % 2 ? BAT2 : BAT, { o: '#1a1420', e: '#ffd040', m: tint || '#7a5aa8' }, 0, 0, st.flash); return { img: c, ax: 6, ay: 8 }; }
  { const c = mk(12, 9); rows(c.getContext('2d'), st.frame % 2 ? SLIME2 : SLIME, { o: '#1a1420', e: '#1a1420', m: tint || '#58c46a', w: '#ffffffaa' }, 0, 0, st.flash); return { img: c, ax: 6, ay: 9 }; }   // 나머지는 슬라임 모양으로
}
export function sprite(key, st = {}, tint = '') {
  const k = `${key}|${st.back ? 1 : 0}|${st.action || 'idle'}|${st.frame || 0}|${st.flash ? 1 : 0}|${tint}`;
  let s = cache.get(k);
  if (!s) { s = build(key, { action: 'idle', frame: 0, ...st }, tint); cache.set(k, s); }
  return s;
}
// st.arm: 손에 든 무기의 모습(js/items.js의 lookOf), st.bare: 날개를 달아 옷에 그려진 날개를 뺀다
// 직업마다 마지막으로 그린 모습. 전직하거나 옷을 갈아입어 새 그림을 받는 동안 대신 보인다
const worn = {}, jobOf = (key) => plain(key).split(':').find(w => CLASS_IDS.includes(w));
export function draw(ctx, key, st, x, y, flip, scale = 1, tint = '') {
  x = Math.round(x); y = Math.round(y); const form = formOf(key); if (form) key = plain(key);
  const sh = sheetOf(key), two = st.move !== undefined ? moveOf(key, st.arm, 'm', st.bare) : null, own = two && moveOf(key, st.arm, 's', st.bare);
  const at = st.pose && sh ? SHEETS[nameOf(plain(key))]?.s?.pose[st.pose] ?? 0 : st.move, mv = at > 2 ? own : two;   // at: 몇 번째 동작인지. 스킬의 낱말(pose)은 드는 법마다 다른 동작이다
  if (mv && at && st.action === 'attack') {   // 첫 동작이 아닌 공격 동작
    const b = mv.body, v = mv.arm, k = b.k, row = at - (at > 2 ? 3 : 1) + (st.back ? b.n.length / 2 : 0), f = Math.max(0, Math.min(b.n[row] - 1, Math.floor((st.p ?? 0.5) * b.n[row]))), sx = f * b.w, sy = row * b.h; ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
    ctx.drawImage(b.img, sx, sy, b.w, b.h, -b.ax * k, -b.ay * k, b.w * k, b.h * k); if (v) putArm(ctx, v, armLook(st.arm), f * v.w, row * v.h, v.w, v.h, v.ax, v.ay, v.k, st.t);
    ctx.restore(); return;
  }
  if (sh) {   // 보스·지역 보스 그림은 이미 큰 크기로 그려져 있어 scale을 쓰지 않는다
    if (st.arm !== undefined) worn[sh.job ||= jobOf(key)] = key; const s = cell(st.bare && bareOf(key) || sh, st, tint), k = s.k; ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
    ctx.drawImage(s.img, s.sx, s.sy, s.w, s.h, -s.ax * k, -s.ay * k, s.w * k, s.h * k);
    if (form) for (const o of deco(sh, form, s.sx, s.sy)) lay(ctx, o, k);
    const a = st.arm === undefined ? null : armOf(key, st.arm); if (a) putArm(ctx, a, armLook(st.arm), s.sx / s.w * a.w, s.sy / s.h * a.h, a.w, a.h, a.ax, a.ay, a.k, st.t);
    ctx.restore(); return;
  }
  if (coming(key)) { if (lazy(key)) loadSheet(key); const was = worn[jobOf(key)]; if (was && was !== key && sheets[plain(was)]) draw(ctx, was, { ...st, pose: undefined, move: undefined }, x, y, flip, scale, tint); return; }   // 받는 동안에는 같은 직업의 지난 모습을 보이고, 그것도 없으면 잠깐 비워 둔다
  const s = sprite(key, st, tint), w = s.img.width * scale, h = s.img.height * scale;
  if (flip) { ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1); ctx.drawImage(s.img, -s.ax * scale, y - s.ay * scale, w, h); ctx.restore(); }
  else ctx.drawImage(s.img, x - s.ax * scale, y - s.ay * scale, w, h);
}
// 몬스터의 몸을 따라 빛나는 테두리(js/bossmark.js). 그리려는 칸만 한 번 만들어 두고 옮긴다. 안쪽(n점까지, col)은 또렷하게, 바깥(f점까지, glow)은 흐리게
const RIM = 7, RING = (r) => Array.from({ length: 16 }, (_, i) => [Math.round(Math.cos(i * Math.PI / 8) * r), Math.round(Math.sin(i * Math.PI / 8) * r)]);
export function drawRim(ctx, key, st, x, y, flip, col, glow, n, f) {
  const sh = sheetOf(key); if (!sh) return; const s = cell(sh, st, ''), z = 0.5 / s.k, rim = RIM * z, w = s.w + rim * 2, h = s.h + rim * 2, i = s.sx / s.w, j = s.sy / s.h, id = 'rim' + col, k = s.k;   // z: 두 배로 세밀한 그림이면 2
  const o = sh.looks[id] ||= { c: mk(w * Math.max(...sh.n), h * sh.n.length), done: new Set() };
  if (!o.done.has(j * 64 + i)) {
    o.done.add(j * 64 + i); const a = mk(w, h), b = mk(w, h), A = a.getContext('2d'), B = b.getContext('2d'), g = o.c.getContext('2d');
    A.drawImage(sh.img, s.sx, s.sy, s.w, s.h, rim, rim, s.w, s.h); A.globalCompositeOperation = 'source-in';
    for (const [r, c, al] of [[f, glow, 0.5], [n, col, 1]]) { A.fillStyle = c; A.fillRect(0, 0, w, h); B.clearRect(0, 0, w, h); for (const [dx, dy] of RING(r * z)) B.drawImage(a, dx, dy); g.globalAlpha = al; g.drawImage(b, i * w, j * h); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.drawImage(a, i * w, j * h); g.globalCompositeOperation = 'source-over';   // 몸 안쪽은 비워 보스가 비쳐 보일 때도 색이 덮이지 않게
  }
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (flip) ctx.scale(-1, 1); ctx.drawImage(o.c, i * w, j * h, w, h, -(s.ax + rim) * k, -(s.ay + rim) * k, w * k, h * k); ctx.restore();
}
// 그림의 머리 끝이 발밑에서 얼마나 높은지(게임 단위). 치켜든 무기나 날개는 빼고 몸 가운데만 본다
export function headOf(key) {
  const sh = sheetOf(key); if (!sh || sh.head !== undefined) return sh?.head ?? 0;
  const w = Math.round(Math.max(8, (sh.top || 20) * 0.55) / sh.k), g = mk(w, sh.h).getContext('2d', { willReadFrequently: true }); g.drawImage(sh.img, sh.ax - w / 2, 0, w, sh.h, 0, 0, w, sh.h);
  const p = g.getImageData(0, 0, w, sh.h).data, i = p.findIndex((v, n) => n % 4 === 3 && v); return sh.head = i < 0 ? sh.top : (sh.ay - (i / 4 / w | 0)) * sh.k;
}
export function tree(leaf) {
  const c = mk(16, 28), g = c.getContext('2d');
  g.fillStyle = '#0004'; g.fillRect(2, 25, 12, 3); g.fillStyle = '#5a3a22'; g.fillRect(7, 19, 3, 7);
  [[10, 13, 4], [14, 8, 6], [12, 4, 5], [6, 1, 4]].forEach(([w, y, h], i) => { g.fillStyle = leaf[i]; g.fillRect(8 - w / 2, y, w, h); });
  g.fillStyle = '#ffffff33'; g.fillRect(5, 3, 2, 1); g.fillRect(9, 7, 2, 1);
  return { img: c, ax: 8, ay: 26 };
}
export function rock(col) {
  const c = mk(12, 9), g = c.getContext('2d');
  g.fillStyle = '#0004'; g.fillRect(0, 6, 12, 3); g.fillStyle = '#1a1420'; g.fillRect(2, 0, 7, 1); g.fillRect(1, 1, 10, 7);
  g.fillStyle = col; g.fillRect(2, 1, 8, 6); g.fillStyle = '#ffffff55'; g.fillRect(2, 1, 5, 2); g.fillStyle = '#00000033'; g.fillRect(6, 5, 4, 2);
  return { img: c, ax: 6, ay: 7 };
}
