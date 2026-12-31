// 도트 그림 만들기: node tools/sprites/make.mjs [이름...]  → img/*.png 와 js/sheets.js
// 이름을 적으면 그 그림만 다시 만든다. --preview <파일>을 붙이면 대표 장면만 모아 그린다.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url'; import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads'; import os from 'node:os';
import { render, png } from './engine.mjs'; import { SPECS } from './cast.mjs';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const blit = (dst, DW, b, w, h, x0, y0) => { for (let y = 0; y < h; y++) b.copy(dst, ((y0 + y) * DW + x0) * 4, y * w * 4, (y + 1) * w * 4); };
if (!isMainThread) {
  const { names, preview } = workerData;
  for (const n of names) {
    const s = SPECS[n], pick = preview && s.rows.length > 1 && (s.rows.length > 4 ? [s.rows[0][0], s.rows[1][1], s.rows[2][2], s.rows[3][0], s.rows[5][2]] : [s.rows[0][0], s.rows[0][2], ...s.rows.slice(1).map(r => r[1])]);
    const rows = preview && s.rows.length > 1 ? [pick] : s.rows, W = s.w * Math.max(...rows.map(r => r.length)), H = s.h * rows.length, out = Buffer.alloc(W * H * 4);
    rows.forEach((r, j) => r.forEach((o, i) => blit(out, W, Buffer.from(render(s, o)), s.w, s.h, i * s.w, j * s.h)));
    parentPort.postMessage([n, W, H, out]);
  }
} else {
  const a = process.argv.slice(2), pi = a.indexOf('--preview'), preview = pi >= 0 && a.splice(pi, 2)[1], names = a.length ? a : Object.keys(SPECS), n = Math.min(os.cpus().length, names.length), got = {};
  await Promise.all([...Array(n).keys()].map(k => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { names: names.filter((_, i) => i % n === k), preview } }); w.on('message', ([m, W, H, b]) => { got[m] = [W, H, Buffer.from(b)]; }); w.on('error', no); w.on('exit', ok); })));
  if (preview) { const L = names.map(m => got[m]), W = Math.max(...L.map(l => l[0])), H = L.reduce((s, l) => s + l[1], 0), o = Buffer.alloc(W * H * 4); for (let i = 0; i < o.length; i += 4) o.set([86, 150, 80, 255], i); let y = 0; for (const [w, h, b] of L) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = (j * w + i) * 4; if (b[p + 3]) b.copy(o, ((y + j) * W + i) * 4, p, p + 4); } y += h; } fs.writeFileSync(preview, png(W, H, o)); }
  else {
    fs.mkdirSync(root + '/img', { recursive: true }); for (const m of names) fs.writeFileSync(`${root}/img/${m}.png`, png(...got[m]));
    const info = Object.entries(SPECS).filter(([m]) => fs.existsSync(`${root}/img/${m}.png`)).map(([m, s]) => `  '${s.key}': ${JSON.stringify({ src: `img/${m}.png?v=${crypto.createHash('md5').update(fs.readFileSync(`${root}/img/${m}.png`)).digest('hex').slice(0, 8)}`, w: s.w, h: s.h, ax: s.ax, ay: s.ay, n: s.rows.map(r => r.length), ...s.info })},`);
    fs.writeFileSync(root + '/js/sheets.js', `// tools/sprites/make.mjs가 만든 파일. 직접 고치지 않는다.\n// 그림 목록: 한 칸 크기(w,h), 발 위치(ax,ay), 줄마다 장면 수(n), 게임 속 높이(top), 얼굴 칸(face)과 전신(full)의 [x,y,너비,높이]\nexport const SHEETS = {\n${info.join('\n')}\n};\n`);
  }
}
