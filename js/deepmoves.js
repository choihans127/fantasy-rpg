// 3인 "겨울이 잠든 강"과 4인 "잠들지 않는 분화구"의 보스 기술. 쓰는 곳은 data.js의 DEEPS, 예고와 소품의 그림은 fxdeep.js
// 오래 이어지는 기술은 R.acts에 하나씩 넣는다: { tick(dt, 보스, 살아 있는 사람들) 끝나면 true, go(h) 자동 전투가 갈 곳, props() 그릴 것, info() 위쪽 이름판의 글, end() 치울 때 }. 부르는 곳은 deep.js
import { G, MOVES, live, strike, call, show } from './game.js';

const TAU = Math.PI * 2, D2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), run = () => G.run.self, here = () => G.world.rooms[run().now], mod = (a, n) => ((a % n) + n) % n, turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const AFTER = 0.5;   // 터진 자리가 바닥에 보이는 시간(초)
const home = (m, t) => { const r = here(); if (D2(m, r) > 0.6) { show('link', m, { r: 1.4 }); m.x = r.x; m.y = r.y; show('link', m, { r: 1.4 }); } m.root = t; m.scd = Math.max(m.scd, t + 1); };
const busy = (m, t) => { m.scd = Math.max(m.scd, t + 1); };
const later = (t, fn) => run().queue.push({ t, fn });
const act = (a) => { run().acts.push(a); return a; };
const hit = (h, m, mul) => strike(h, { atk: m.atk * mul, pct: G.run.bite * mul, src: m });
const inside = (p, r, k = 0.5) => { const d = D2(p, r), max = r.r - k; return d > max ? { x: r.x + (p.x - r.x) / d * max, y: r.y + (p.y - r.y) / d * max } : p; };
// 방 전체에 깔리는 무늬 예고. test(p, 여유)는 위험한 자리인지, flee(p)는 가장 가까운 안전한 자리
function floor(m, s, kind, o) { const r = here(), z = { x: r.x, y: r.y, r: r.r, t: 0, d: s.wait, atk: m.atk * s.mul, pct: G.run.bite * s.mul, col: m.def2.col, src: m, kind, hue: s.hue, hold: AFTER, every: 99, ...o }; G.zones.push(z); return z; }
const boom = (z, n, r, col) => later(z.d, () => { G.shake = Math.max(G.shake, 0.5); for (let i = 0, k = 0; k < n && i < n * 6; i++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * (z.r - 0.6), p = { x: z.x + Math.cos(a) * d, y: z.y + Math.sin(a) * d }; if (z.test(p, -0.4)) { k++; show('bossHit', p, { r, col }); } } });

Object.assign(MOVES, {
  lanes(m, s, h) {   // 눈사태: 나란한 줄이 하나 걸러 하나씩 쏟아지고, 다음에는 그 사이의 줄이 쏟아진다
    const r = here(), ang = Math.round(Math.atan2(h.y - m.y, h.x - m.x) / (Math.PI / 4)) * (Math.PI / 4), nx = -Math.sin(ang), ny = Math.cos(ang), off = (p) => (p.x - r.x) * nx + (p.y - r.y) * ny, odd = Math.random() < 0.5 ? 1 : 0; let t = 0;
    for (let i = 0; i <= s.more; i++) {
      const wait = i ? s.wait * 0.78 : s.wait, k = (odd + i) % 2, bad = (p, q = 0) => { const u = mod(off(p) / s.w + 0.5 + k, 2); return u < 1 + q / s.w || u > 2 - q / s.w; };
      later(t, () => { boom(floor(m, { ...s, wait }, 'lanes', { ang, w: s.w, odd: k, test: (p, q) => D2(p, r) < r.r + 1.5 && bad(p, q), flee: (p) => { const o = off(p), c = [-1, 1].map(d => (Math.floor(o / s.w + 0.5) + d) * s.w).sort((a, b) => Math.abs(a - o) - Math.abs(b - o)).find(c => Math.abs(c) < r.r - 0.8) ?? 0; return inside({ x: p.x + nx * (c - o), y: p.y + ny * (c - o) }, r); } }), 5, 1.3, s.hue ? '#ff8a3a' : '#e8f6ff'); });
      t += wait + 0.35;
    }
    m.root = t; busy(m, t); call(m, s.more ? '번갈아 쏟아집니다!' : '줄 사이로!', '#dff2ff');
  },
  checker(m, s) {   // 달군 쇠판: 바둑판처럼 한 칸 걸러 달아오르고, 다음에는 식어 있던 칸이 달아오른다
    const r = here(), odd = Math.random() < 0.5 ? 1 : 0, cell = (v) => Math.floor(v / s.c + 0.5); let t = 0;
    for (let i = 0; i <= s.more; i++) {
      const wait = i ? s.wait * 0.78 : s.wait, k = (odd + i) % 2, hot = (x, y) => mod(cell(x - r.x) + cell(y - r.y) + k, 2) === 0;
      later(t, () => { boom(floor(m, { ...s, wait }, 'plates', { c: s.c, odd: k, test: (p, q = 0) => D2(p, r) < r.r + 1.5 && (hot(p.x, p.y) || q > 0 && (hot(p.x + q, p.y) || hot(p.x - q, p.y) || hot(p.x, p.y + q) || hot(p.x, p.y - q))), flee: (p) => {
        const a = cell(p.x - r.x), b = cell(p.y - r.y); let best = null, bd = 1e9; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const q = { x: r.x + (a + i) * s.c, y: r.y + (b + j) * s.c }; if (hot(q.x, q.y) || D2(q, r) > r.r - 0.6) continue; const e = { x: q.x + Math.max(-s.c / 2 + 0.5, Math.min(s.c / 2 - 0.5, p.x - q.x)), y: q.y + Math.max(-s.c / 2 + 0.5, Math.min(s.c / 2 - 0.5, p.y - q.y)) }, d = D2(e, p); if (d < bd) { bd = d; best = e; } } return best || r; } }), 6, 1.2, '#ff8a3a'); });
      t += wait + 0.35;
    }
    m.root = t; busy(m, t); call(m, '식은 칸으로!', '#ffd0a0');
  },
  shatter(m, s) {   // 얼음이 조각조각 차례로 깨져 물이 드러난다. 깨진 자리는 한동안 남는다
    const r = here(), n = s.n, a0 = Math.random() * TAU, dir = Math.random() < 0.5 ? 1 : -1, first = Math.random() * n | 0, gone = new Set(), w = TAU / n, last = s.wait + s.gap * (s.take - 1), at = (p) => mod(Math.atan2(p.y - r.y, p.x - r.x) - a0, TAU) / w;
    home(m, last); call(m, s.hue ? '땅이 갈라집니다!' : '얼음이 깨집니다!', '#ffe0b0');
    for (let i = 0; i < s.take; i++) { const k = mod(first + dir * i, n); gone.add(k); later(i * s.gap, () => { const z = floor(m, s, 'crack', { ang: a0 + k * w, wide: w, hub: 1.1, hold: s.hold + (s.take - 1 - i) * s.gap, every: s.every, test: (p, q = 0) => { const d = D2(p, r), u = at(p); if (d < 1.1 - q || d > r.r + 1.5) return false; const e = Math.min(1, q / Math.max(0.5, d)) / w; return mod(u - k + e, n) < 1 + e * 2; }, flee: (p) => { let b = null, bd = 1e9; for (let j = 0; j < n; j++) if (!gone.has(j)) { const a = a0 + (j + 0.5) * w, d = Math.max(2, Math.min(r.r - 1.2, D2(p, r))), q = { x: r.x + Math.cos(a) * d, y: r.y + Math.sin(a) * d }; if (D2(q, p) < bd) { bd = D2(q, p); b = q; } } return b && Math.abs(turn(Math.atan2(b.y - r.y, b.x - r.x) - Math.atan2(p.y - r.y, p.x - r.x))) > 1.6 && D2(p, r) > 1 ? r : b || r; } }); boom(z, 3, 1.4, s.hue ? '#ff8a3a' : '#9ad8ff'); }); }
  },
  chain(m, s) {   // 두 사람이 얼음 사슬로 이어진다. 충분히 멀어지면 끊어진다
    const l = live().filter(p => !p.caged).sort(() => Math.random() - 0.5); if (l.length < 2) return void (m.scd = 0.3);
    const [a, b] = l, r = here(); let left = s.time; busy(m, Math.min(4, s.time * 0.6)); call(a, '서로 멀어지세요!', '#c0e0ff'); call(b, '서로 멀어지세요!', '#c0e0ff');
    act({
      tick(dt) { left -= dt; if (a.dead || b.dead) return true; if (D2(a, b) > s.far) { for (const p of [a, b]) show('bossHit', p, { r: 0.8, col: '#bfe6ff' }); call(a, '끊었다!', '#9af0ff'); return true; } if (left > 0) return false; for (const p of [a, b]) { show('bossHit', p, { r: 1.6, col: '#bfe6ff' }); hit(p, m, s.mul); } return true; },
      go(h) { if (h !== a && h !== b) return null; const o = h === a ? b : a, d = D2(h, o) || 1, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, k = s.far / 2 + 0.7, c = inside({ x: mx, y: my }, r, k + 0.3 > r.r ? r.r : k + 0.3), ux = (h.x - o.x) / d, uy = (h.y - o.y) / d; return { ...inside({ x: c.x + ux * k, y: c.y + uy * k }, r, 0.4), near: 0.2 }; },
      props: () => [{ t: 'tie', x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, dx: (b.x - a.x) / 2, dy: (b.y - a.y) / 2, k: D2(a, b) / s.far, left: left / s.time, back: -0.3 }], info: () => `사슬을 끊으세요 · ${Math.ceil(left)}초`,
    });
  },
  still(m, s) {   // 부엉이가 눈을 뜬 동안 움직이면 얼어붙는다
    G.zones = G.zones.filter(z => z.src !== m); home(m, s.wait + s.watch); call(m, '눈을 뜨면 멈추세요!', '#ffe08a'); let t = 0, open = false; const frozen = new Map();
    act({
      tick(dt, b, l) { t += dt; if (t < s.wait) return false; if (!open) { open = true; G.shake = 0.4; call(m, '멈추세요!', '#ff9a7a'); } if (t > s.wait + 0.3) for (const h of l) if (h.moving && !(frozen.get(h) > t)) { frozen.set(h, t + 0.9); show('bossHit', h, { r: 1, col: '#bfe6ff' }); hit(h, m, s.mul); } return t > s.wait + s.watch; },
      go: (h) => t > s.wait - 0.25 ? { x: h.x, y: h.y } : null,
      props: () => [{ t: 'gaze', x: m.x, y: m.y, k: Math.min(1, t / s.wait), open, back: 0.6 }], info: () => open ? '움직이지 마세요!' : '곧 눈을 뜹니다',
    });
  },
  relay(m, s) {   // 불씨 넘기기: 불씨가 든 사람이 동료에게 닿으면 넘어간다. 끝까지 넘기면 보스에게 돌아가 터진다
    let h = live().filter(p => p !== m.foc)[0] || live()[0], from = null, left = s.keep, n = 0, cool = 0; if (!h || live().length < 2) return void (m.scd = 0.3);
    busy(m, Math.min(6, s.keep * 1.6)); call(h, '동료에게 넘기세요!', '#ffc86a'); const next = (o = h) => live().filter(p => p !== h && p !== from).sort((a, b) => D2(a, o) - D2(b, o))[0] || live().find(p => p !== h);
    act({
      tick(dt) { left -= dt; cool -= dt; const q = next(); if (h.dead) { if (!q) return true; h = q; left = s.keep; }
        if (q && cool <= 0) { const p = live().find(p => p !== h && (p !== from || live().length < 3) && D2(p, h) < 1.15); if (p) { from = h; h = p; n++; left = s.keep; cool = 0.45; show('bossHit', p, { r: 0.7, col: '#ffb04a' }); if (n >= s.pass) { show('link', m, { r: 1.4 }); show('bossHit', m, { r: 2.6, col: '#ffb04a' }); m.stun = s.stun; m.vuln = s.stun; m.vulnV = 0.3; m.root = 0; call(m, '불씨가 돌아왔다!', '#ffe08a'); return true; } call(p, `${n}/${s.pass}`, '#ffc86a'); } }
        if (left > 0) return false; for (const p of live()) if (D2(p, h) < 2.2) hit(p, m, p === h ? s.mul : s.mul * 0.5); show('bossHit', h, { r: 2.2, col: '#ff8a3a' }); return true; },
      go(p) { const q = next(); if (p === h && q) return { x: q.x, y: q.y, near: 0.6 }; if (p === q) return { x: h.x, y: h.y, near: 0.6 }; return null; },
      props: () => [{ t: 'ember', x: h.x, y: h.y, k: left / s.keep, back: 0.2 }, ...(next() ? [{ t: 'catch', x: next().x, y: next().y, back: 0.1 }] : [])], info: () => `불씨 넘기기 ${n}/${s.pass} · ${Math.ceil(left)}초`,
    });
  },
  duo(m, s) {   // 바위 둘이 함께 떨어진다. 자리마다 두 사람씩(사람이 모자라면 한 사람씩) 받치지 않으면 모두 다친다
    const r = here(); let more = s.more || 0, t = 0, C = null, d = s.wait; const need = () => live().length > 3 ? 2 : 1;
    const drop = (wait) => { const a = Math.random() * Math.PI, n = live().length > 1 ? 2 : 1; t = 0; d = wait; C = Array.from({ length: n }, (_, i) => ({ x: r.x + Math.cos(a + i * Math.PI) * r.r * 0.5, y: r.y + Math.sin(a + i * Math.PI) * r.r * 0.5 })); for (const c of C) G.zones.push(c.z = { ...c, r: s.r, t: 0, d: wait, atk: 0, pct: 0, col: m.def2.col, src: m, kind: 'duo', hue: s.hue, need: need(), test: () => false, full: () => live().filter(p => D2(p, c) < s.r).length >= need() }); };
    home(m, s.wait * (1 + more)); drop(s.wait); call(m, need() > 1 ? '두 사람씩 짝지어 받으세요!' : '한 사람씩 받으세요!', '#8aff9a');
    act({
      tick(dt, b, l) { t += dt; if (t < d) return false; let ok = true; for (const c of C) { const q = l.filter(p => D2(p, c) < s.r); show('bossHit', c, { r: s.r, col: '#ffa070' }); if (q.length < need()) ok = false; else for (const p of q) hit(p, m, s.mul * 0.22); } G.shake = 0.7; if (!ok) { call(m, '받치지 못했다!', '#ff9a7a'); for (const p of l) hit(p, m, s.mul); } if (more-- > 0) { drop(s.wait * 0.85); return false; } return true; },
      go(h) { if (C.length < 2) return { ...C[0], near: s.r * 0.5 }; const l = live().sort((a, b) => (D2(a, C[0]) - D2(a, C[1])) - (D2(b, C[0]) - D2(b, C[1]))), i = l.indexOf(h), c = C[i < l.length / 2 ? 0 : 1]; return { x: c.x, y: c.y, near: s.r * 0.5 }; },
      props: () => C.map((c, i) => ({ t: 'boulder', hue: s.hue, x: c.x, y: c.y, k: Math.min(1, t / d), i, back: 0.3 })), info: () => `바위 받치기 · ${Math.max(0, d - t).toFixed(1)}초`,
    });
  },
  wave(m, s, h) {   // 불길의 고리가 번져 나간다. 끊긴 틈으로만 지나갈 수 있다
    const r = here(), a = Math.atan2(h.y - m.y, h.x - m.x), L = []; let g = a + 0.7, t = 0; const pre = 1.3; for (let i = 0; i < s.n; i++) { L.push({ at: pre + i * s.gap, gap: g, hit: new Set() }); g += (Math.random() < 0.5 ? -1 : 1) * (0.6 + Math.random() * 0.5); }
    const end = L.at(-1).at + r.r / s.v; home(m, end); call(m, s.hue ? '고리의 틈으로!' : '불길의 틈으로!', '#ffc06a'); const rad = (q) => 0.6 + (t - q.at) * s.v;
    for (const q of L) G.zones.push(q.z = { x: m.x, y: m.y, r: r.r, t: 0, d: end + 9, atk: 0, pct: 0, col: m.def2.col, src: m, kind: 'wave', hue: s.hue, ang: q.gap, open: s.open, test: () => false, rad: () => t < q.at ? (t > q.at - pre ? (t - q.at) / pre : -1) : rad(q) });
    act({
      tick(dt, b, l) { t += dt; for (const q of L) { const R = rad(q); if (t < q.at || R > r.r) continue; for (const p of l) { const d = D2(p, m); if (q.hit.has(p) || Math.abs(d - R) > 0.35) continue; if (Math.abs(turn(Math.atan2(p.y - m.y, p.x - m.x) - q.gap)) * Math.max(d, 0.8) < s.open * Math.max(d, 0.8) + 0.15) continue; q.hit.add(p); show('bossHit', p, { r: 0.9, col: m.def2.col }); hit(p, m, s.mul); } } if (t < end) return false; G.zones = G.zones.filter(z => !L.some(q => q.z === z)); return true; },
      go(p) { const d = D2(p, m), q = L.find(q => t < q.at || rad(q) < d + 0.5); if (!q) return null; const off = turn(Math.atan2(p.y - m.y, p.x - m.x) - q.gap); if (Math.abs(off) < s.open * 0.55) return null; const e = Math.max(1.3, Math.min(r.r - 1, d)), b = q.gap + off - Math.sign(off) * Math.min(Math.abs(off), 0.7); return { x: m.x + Math.cos(b) * e, y: m.y + Math.sin(b) * e, near: 0.15 }; },
      info: () => '고리의 틈으로 지나가세요',
    });
  },
  ebb(m, s) {   // 용암이 차오른다. 보스 곁의 마른 땅만 안전하다
    const r = here(); home(m, s.wait + s.hold); call(m, s.hue ? '보스 곁으로!' : '마른 땅으로!', '#8aff9a');
    G.zones.push({ x: r.x, y: r.y, r: r.r + 1, t: 0, d: s.wait, atk: m.atk * s.mul, pct: G.run.bite * s.mul, col: m.def2.col, src: m, kind: 'ebb', hue: s.hue, hole: s.hole, hold: s.hold, every: s.every });
  },
});
