// 도트 그림 만들기: node tools/sprites/make.mjs [이름...]  → img/*.png 와 js/sheets.js
// 이름을 적으면 그 그림만 다시 만든다. --list는 그림은 두고 img/에 있는 것으로 js/sheets.js만 다시 쓴다(합치다 충돌했을 때). --preview <파일>을 붙이면 대표 장면만 모아 그린다(--weapon 0~8로 들 무기를 고른다).
// --design 번호를 붙이면 몸과 다른 무기는 두고 그 디자인의 무기 그림만 만든다(디자인을 더했을 때).
// 둘째와 셋째 공격 동작(moves)은 img/m/에 따로 만든다. --moves를 붙이면 이것만 만든다(동작을 고쳤을 때).
// 이 동작의 칸은 위로 pad, 아래로 low만큼 더 높다(큰 무기를 내려치면 발밑으로 내려간다. 끝이 잘리면 늘린다).
// 스킬에 맞춘 동작(poses.mjs)은 img/s/에 따로 만든다. --moves에도 들어가고, --poses를 붙이면 이것만 만든다(poses.mjs만 고쳤을 때. 모두 만들면 20분쯤).
// 얼굴 그림(faces.mjs)은 img/f/에 함께 만든다. --faces를 붙이면 이것만 만든다(몇 초. 눈이나 칠하는 법을 고쳤을 때).
// 장비 창의 그림(무기 gearart.mjs, 나머지 gearwear.mjs)은 img/g/에 있고 --gear [이름]으로만 만든다(모두 2분. 이름은 helm처럼 일부만 적어도 된다).
// 직업 그림(wk가 있는 것)은 몸만 img/이름.png로, 무기는 디자인마다 img/w/이름-번호.png로 나눠 만든다. 게임이 둘을 겹쳐 그린다. 의상(outfits.mjs)은 2차 전직 전에 드는 무기도 이름-b번호.png로 만든다.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url'; import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads'; import os from 'node:os';
import { render, diff, png, crop, cellOf } from './engine.mjs'; import { SPECS, weapon } from './cast.mjs'; import { DESIGNS } from './weapons.mjs'; import { faceOf, hasFace } from './faces.mjs'; import { GEAR_ART, gearStrip, raidStrip } from './gearart.mjs';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
// 이 그림이 드는 무기 디자인(js/items.js의 lookOf): 직업은 차수마다 하나, 의상은 2차부터의 여섯 가지와 전직 전(wk0)의 두 가지
const armsOf = (n, s, i) => s.arms || (s.key.startsWith('fit:') ? i ? [1, 2] : [3, 4, 5, 6, 7, 8] : [/-t1$/.test(n) ? 2 : /-\d-\d$/.test(n) ? 3 + +n.at(-1) : /-\d$/.test(n) ? 3 : 1]);
const blit = (dst, DW, b, w, h, x0, y0) => { for (let y = 0; y < h; y++) b.copy(dst, ((y0 + y) * DW + x0) * 4, y * w * 4, (y + 1) * w * 4); };
if (!isMainThread) {
  const { names, preview, wn, only, moving, facing, posing } = workerData, use = (n) => only < 0 || n === only;
  for (const n of names) {
    const s = SPECS[n], pick = preview && s.rows.length > 1 && (s.rows.length > 4 ? [s.rows[0][0], s.rows[1][1], s.rows[2][2], s.rows[3][0], s.rows[5][2]] : [s.rows[0][0], s.rows[0][2], ...s.rows.slice(1).map(r => r[1])]);
    // 그림 한 장: 몸은 img/to.png, 무기는 arm(몇 번째 종류, 디자인 번호)의 이름으로
    const sheet = (s0, rows, to, arm) => {
      const F = s0.fine || 1, s = { ...s0, w: s0.w * F, h: s0.h * F }, post = (to, b) => parentPort.postMessage(F > 1 && !preview ? [to, ...crop(W, H, b, { w: s.w, h: s.h, ax: s.ax * F, ay: s.ay * F, k: 0.5 / F })] : [to, W, H, b]);
      const W = s.w * Math.max(...rows.map(r => r.length)), H = s.h * rows.length, out = Buffer.alloc(W * H * 4);
      const kinds = s.wk && !s.bare && !preview ? [s.wk, s.wk0].filter(Boolean) : [], wo = kinds.map(() => DESIGNS.map(() => Buffer.alloc(W * H * 4)));   // wk0: 2차 전직 전에 드는 무기(의상만)
      rows.forEach((r, j) => r.forEach((o, i) => {
        const s = s0, put = (dst, a) => blit(dst, W, Buffer.from(a), s.w * F, s.h * F, i * s.w * F, j * s.h * F);
        if (s.wk && preview && wn >= 0) return put(out, render(s, { ...o, wp: weapon(s.wk, wn) }));
        const a = render(s, s.wk ? { ...o, trail: null, ring: null } : o); if (F > 1 && !s.wk && !preview) { const X = s.w * F, Y = s.h * F; let cut = 0; for (let x = 0; x < X; x++) cut ||= a[x * 4 + 3] || a[((Y - 1) * X + x) * 4 + 3]; for (let y = 0; y < Y; y++) cut ||= a[y * X * 4 + 3] || a[(y * X + X - 1) * 4 + 3]; if (cut) console.warn(`${n}: ${j}줄 ${i}번 장면이 칸 밖으로 잘렸다`); } s.after?.(a); put(out, a); wo.forEach((l, i2) => l.forEach((b, d) => use(d) && armsOf(n, s, i2).includes(d) && put(b, diff(a, render(s, { ...o, wp: weapon(kinds[i2], d) }, a.hits)))));
      }));
      wo.forEach((l, i) => l.forEach((b, k) => use(k) && armsOf(n, s, i).includes(k) && post(arm(i, k), b)));
      if (only < 0) post(to, out);
    };
    if (hasFace(s) && !preview && !moving && only < 0) { const f = faceOf(n, s); parentPort.postMessage(['f/' + n, f.n, f.n, Buffer.from(f.px)]); } if (facing) continue;
    if (!moving) sheet(s, preview && s.rows.length > 1 ? [pick] : s.rows, n, (i, k) => `w/${n}-${i ? 'b' : ''}${k}`);
    for (const [dir, rows] of [['m', !posing && s.moves], ['s', s.skill]]) if (rows && !preview) { const pad = s.pad || 0, low = dir === 'm' && s.low || 0; sheet({ ...s, h: s.h + pad + low, ay: s.ay + pad }, rows, `${dir}/${n}`, (i, k) => `${dir}/${n}-${i ? 'b' : 'w'}${k}`); }
  }
} else {
  const a = process.argv.slice(2), pi = a.indexOf('--preview'), preview = pi >= 0 && a.splice(pi, 2)[1], wi = a.indexOf('--weapon'), wn = wi >= 0 ? +a.splice(wi, 2)[1] : 2, di = a.indexOf('--design'), only = di >= 0 ? +a.splice(di, 2)[1] : -1, mi = a.indexOf('--moves'), only2 = mi >= 0 && !!a.splice(mi, 1), si = a.indexOf('--poses'), posing = si >= 0 && !!a.splice(si, 1), moving = only2 || posing, fi = a.indexOf('--faces'), facing = fi >= 0 && !!a.splice(fi, 1), gi = a.indexOf('--gear'), gear = gi >= 0 && !!a.splice(gi, 1), list = a[0] === '--list' || gear, names = list ? [] : a.length ? a.flatMap(m => SPECS['bare-' + m] && only < 0 && !facing && !preview ? [m, 'bare-' + m] : [m]) : Object.keys(SPECS).filter(m => (only < 0 || SPECS[m].wk && !SPECS[m].bare) && (!moving || (posing ? SPECS[m].skill : SPECS[m].moves)) && (!facing || hasFace(SPECS[m]))), n = Math.min(os.cpus().length, names.length), got = {};
  await Promise.all([...Array(n).keys()].map(k => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { names: names.filter((_, i) => i % n === k), preview, wn, only, moving, facing, posing } }); w.on('message', ([m, W, H, b, c]) => { got[m] = [W, H, Buffer.from(b), c]; if (!preview) { fs.writeFileSync(`${root}/img/${m}.png`, png(...got[m])); got[m] = 1; } }); w.on('error', no); w.on('exit', ok); })));
  if (preview) { const L = names.map(m => got[m]), W = Math.max(...L.map(l => l[0])), H = L.reduce((s, l) => s + l[1], 0), o = Buffer.alloc(W * H * 4); for (let i = 0; i < o.length; i += 4) o.set([86, 150, 80, 255], i); let y = 0; for (const [w, h, b] of L) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = (j * w + i) * 4; if (b[p + 3]) b.copy(o, ((y + j) * W + i) * 4, p, p + 4); } y += h; } fs.writeFileSync(preview, png(W, H, o)); }
  else {
    if (gear) for (const id of Object.keys(GEAR_ART).filter(id => !a.length || a.some(n => id.includes(n)))) { got['g/' + id] = gearStrip(id); got[`g/${id}-raid`] = raidStrip(id); }
    for (const d of ['w', 'm', 's', 'f', 'g']) fs.mkdirSync(`${root}/img/${d}`, { recursive: true }); for (const m of Object.keys(got)) if (got[m] !== 1) fs.writeFileSync(`${root}/img/${m}.png`, png(...got[m]));
    const hash = (m) => crypto.createHash('md5').update(fs.readFileSync(`${root}/img/${m}.png`)).digest('hex').slice(0, 8), has = (m) => fs.existsSync(`${root}/img/${m}.png`);
    for (const [m, s] of Object.entries(SPECS)) if (s.fine && s.wk && !s.bare) for (const [d, w] of [['w', ''], ['m', 'w'], ['s', 'w']]) [s.wk, s.wk0].forEach((kind, i) => kind && DESIGNS.forEach((_, k) => { const f = `${d}/${m}-${i ? 'b' : w}${k}`; if (!armsOf(m, s, i).includes(k) && got[`${d}/${m}-${i ? 'b' : w}${armsOf(m, s, i)[0]}`]) fs.rmSync(`${root}/img/${f}.png`, { force: true }); }));   // 들지 않는 디자인의 옛 무기 그림은 지운다
    const cells = {}, cell = (m) => cells[m] ??= cellOf(`${root}/img/${m}.png`) || 0;
    const arm = (key, m) => DESIGNS.some((_, k) => has(m + k) && cell(m + k)) ? [`  '${key}': {${DESIGNS.flatMap((_, k) => { const c = has(m + k) && cell(m + k); return c ? [`${k}:${JSON.stringify([`img/${m}${k}.png?v=${hash(m + k)}`, c.w, c.h, c.ax, c.ay])}`] : []; }).join()}},`] : has(m + 0) ? [`  '${key}': ${JSON.stringify(DESIGNS.map((_, k) => { while (!has(m + k)) k--; return `img/${m}${k}.png?v=${hash(m + k)}`; }))},`] : [];
    const arms = (dir, w) => Object.entries(SPECS).filter(([, s]) => s.wk && !s.bare).flatMap(([m, s]) => [...arm(s.key, `${dir}/${m}-${w}`), ...(s.wk0 ? arm(s.key + ':b', `${dir}/${m}-b`) : [])]).join('\n');
    const dims = (m, d) => { const c = cell(m); return c ? { w: c.w, h: c.h, ax: c.ax, ay: c.ay, k: c.k } : d; }, shift = (m, i) => { const c = cell(m); return c ? Object.fromEntries(Object.entries(i || {}).map(([k, v]) => [k, k === 'face' || k === 'full' ? v.map((q, j) => q * 0.5 / c.k - (j === 0 ? c.x : j === 1 ? c.y : 0)) : v])) : i; };
    const move = (m, s) => s.moves && has('m/' + m) ? { m: { src: `img/m/${m}.png?v=${hash('m/' + m)}`, n: s.moves.map(r => r.length), ...dims('m/' + m, s.pad && { h: s.h + s.pad + (s.low || 0), ay: s.ay + s.pad }) }, ...(s.skill && has('s/' + m) && { s: { src: `img/s/${m}.png?v=${hash('s/' + m)}`, n: s.skill.map(r => r.length), pose: s.words, ...dims('s/' + m, s.pad && { h: s.h + s.pad, ay: s.ay + s.pad }) } }) } : {};
    const info = Object.entries(SPECS).filter(([m]) => has(m)).map(([m, s]) => `  '${s.key}': ${JSON.stringify({ src: `img/${m}.png?v=${hash(m)}`, ...dims(m, { w: s.w, h: s.h, ax: s.ax, ay: s.ay }), n: s.rows.map(r => r.length), ...shift(m, s.info), ...(has('f/' + m) && { f: `img/f/${m}.png?v=${hash('f/' + m)}` }), ...move(m, s) })},`);
    fs.writeFileSync(root + '/js/sheets.js', `// tools/sprites/make.mjs가 만든 파일. 직접 고치지 않는다.\n// 그림 목록: 한 칸 크기(w,h), 발 위치(ax,ay), 줄마다 장면 수(n), 게임 속 높이(top), 얼굴 칸(face)과 전신(full)의 [x,y,너비,높이], 둘째와 셋째 공격 동작(m), 스킬에 맞춘 동작(s, pose는 낱말마다의 동작 번호), 크게 그린 얼굴(f)\nexport const SHEETS = {\n${info.join('\n')}\n};\n// 직업 그림에 겹치는 무기. 칸 배치는 같은 이름의 몸 그림과 같다. 순서는 tools/sprites/weapons.mjs의 DESIGNS\nexport const WEAPONS = {\n${arms('w', '')}\n};\n// 둘째와 셋째 공격 동작에 겹치는 무기\nexport const MOVE_ARMS = {\n${arms('m', 'w')}\n};\n// 스킬에 맞춘 동작에 겹치는 무기\nexport const POSE_ARMS = {\n${arms('s', 'w')}\n};\n// 장비 창의 그림: 무기는 직업-번호(0 처음, 1과 2는 2차 갈래), 왼손은 직업-off-번호, 방어구는 직업-부위. 일곱 등급이 가로로 이어져 있다. 끝에 -raid가 붙은 것은 레이드 세트: 강화된 것의 Legendary, Mythic, Divine, 타락한 것의 셋\nexport const GEAR_ART = {\n${Object.keys(GEAR_ART).flatMap(id => [id, id + '-raid']).filter(id => has('g/' + id)).map(id => `  '${id}': 'img/g/${id}.png?v=${hash('g/' + id)}',`).join('\n')}\n};\n// 사용자가 보내 준 그림으로 바꾼 캐릭터는 이것이 모형으로 만든 그림을 대신한다\nimport { renew } from './newart.js';\nrenew(SHEETS, WEAPONS, MOVE_ARMS, POSE_ARMS);\n`);
  }
}
