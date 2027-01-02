// 허공에 뜨지 않은 원정 던전의 맵: 숲에 둘러싸인 얼어붙은 강(서리), 용암에 둘러싸인 분화구. 자료는 data.js의 DEEPS에 있는 region.path(wild: 1), 부르는 곳은 world.js의 makeWorld
// path = { size 한 변의 칸 수, wild: 1, around 바깥에 있는 것('woods' 나무가 빽빽한 눈밭, 'lava' 용암), bank 길 옆으로 더 걸을 수 있는 너비,
//   rooms: [{ id, x, y, r }] 보스의 자리. 길에 그대로 이어져 있다가 싸울 때만 둘레가 막힌다(방 이름의 문), roads: [{ pts: [[x, y]], half }] 굽은 길, out: { room, way } 문지기를 잡기 전에 막힌 곳: room의 둘레에서 way번째 길 쪽만 빼고 모두 }
const BASE = 0, ROAD = 2, WATER = 4;
function rng(s) { const f = () => (s = (s * 16807) % 2147483647) / 2147483647; f.now = () => s; return f; }
// 점들을 부드럽게 잇는 길
export function bend(p, n = 8) { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c; for (let k = 0; k < n; k++) { const t = k / n; o.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); } } o.push(p.at(-1)); return o; }
const near = (L, x, y) => { let m = 1e9; for (let i = 0; i < L.length - 1; i++) { const [ax, ay] = L[i], ux = L[i + 1][0] - ax, uy = L[i + 1][1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy || 1))); m = Math.min(m, Math.hypot(x - ax - ux * t, y - ay - uy * t)); } return m; };
export function wild(region, seed) {
  const P = region.path, n = P.size, r = rng(seed * 7919 + 13), woods = P.around === 'woods', tiles = new Uint8Array(n * n), solid = new Uint8Array(n * n).fill(1), post = new Uint8Array(n * n), objs = [], gates = {}, R = Object.fromEntries(P.rooms.map(o => [o.id, o])), L = P.roads.map(o => ({ half: o.half, pts: bend(o.pts) }));
  const wav = (x, y) => Math.sin(x * 0.7 + y * 0.3) * 0.5 + Math.sin(x * 0.31 - y * 0.83 + 2) * 0.6, out = new Float32Array(n * n);   // out: 걸을 수 있는 땅의 끝에서 얼마나 떨어졌는지(안이면 음수)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x, X = x + 0.5, Y = y + 0.5, w = wav(X, Y); let road = 9e9, room = 9e9; for (const q of L) road = Math.min(road, near(q.pts, X, Y) - q.half); for (const q of P.rooms) if (q.r) room = Math.min(room, Math.hypot(X - q.x, Y - q.y) - q.r);
    const d = out[i] = Math.min(road - P.bank - w * 0.7, room - (woods ? 1.4 : 0.9) - Math.max(0, w) * 0.5); if (d < 0) solid[i] = 0;
    tiles[i] = Math.min(road + w * 0.35, room) < 0 ? ROAD : woods || d < 0.5 ? BASE : WATER;
  }
  const put = (x, y, k, v, art) => { const i = (y | 0) * n + (x | 0); objs.push({ x, y, k, v, art: art && 'map:' + art }); if (k !== 'deco') { solid[i] = 1; post[i] = 1; } }, free2 = (x, y, d) => !objs.some(o => o.k !== 'deco' && Math.hypot(o.x - x, o.y - y) < d), clear = (x, y, d) => P.rooms.every(o => Math.hypot(o.x - x, o.y - y) > o.r + d);
  const order = Array.from({ length: n * n }, (_, i) => i); for (let i = order.length; --i;) { const j = r() * (i + 1) | 0; [order[i], order[j]] = [order[j], order[i]]; }
  for (const i of order) {
    const x = i % n + 0.2 + r() * 0.6, y = (i / n | 0) + 0.2 + r() * 0.6, d = out[i], q = r();
    if (woods) { if (d > 0.1 && d < 15) { const rocky = d < 1.6 && q < 0.3; if (free2(x, y, d < 2.5 ? 1.25 : 1.75)) rocky ? put(x, y, 'rock', 3 + (r() * 2 | 0), q < 0.1 ? P.spire : undefined) : put(x, y, 'tree', r() * 3 | 0); } else if (d < -0.4 && tiles[i] === BASE && q < 0.1) put(x, y, 'deco', 5 + (r() * 3 | 0)); }
    else if (d > -0.5 && d < 0.5) { if (q < 0.5 && free2(x, y, 2.1)) put(x, y, q < 0.2 ? 'tree' : 'rock', q < 0.2 ? r() * 3 | 0 : 3 + (r() * 2 | 0)); }
    else if (d < -0.8 && q < 0.05) put(x, y, 'deco', 5 + (r() * 3 | 0));
    else if (d > 2.6 && q < 0.045 && free2(x, y, 3.4)) { for (let j = 0; j < n * n; j++) { const k = Math.hypot(j % n + 0.5 - x, (j / n | 0) + 0.5 - y); if (k < 0.9 + q * 14 && out[j] > 1.6) tiles[j] = BASE; } put(x, y, 'tree', r() * 3 | 0); if (q < 0.02) put(x + 0.9, y + 0.5, 'rock', 3); }   // 용암에 솟은 바위섬
  }
  // 문: 자리의 둘레에서 걸을 수 있는 칸만 막는다. 기둥도 그 칸에만 선다
  const fence = (id, o, ok = () => true) => { const cells = [], posts = [], k = Math.round((o.r + 0.5) * 7.6); for (let i = 0; i < n * n; i++) { const d = Math.hypot(i % n + 0.5 - o.x, (i / n | 0) + 0.5 - o.y); if (d > o.r && d < o.r + 1.5 && !solid[i] && ok(i % n + 0.5, (i / n | 0) + 0.5)) cells.push(i); } for (let j = 0; j < k; j++) { const a = j / k * Math.PI * 2, x = o.x + Math.cos(a) * (o.r + 0.6), y = o.y + Math.sin(a) * (o.r + 0.6); if (cells.includes((y | 0) * n + (x | 0))) posts.push([x, y]); } gates[id] = { id, cells, posts, shut: false, x: o.x, y: o.y, ring: o.r + 0.6 }; };
  for (const o of P.rooms) if (o.r && o.id !== 'start') fence(o.id, o);
  const back = L[P.out.way]; fence('out', R[P.out.room], (x, y) => near(back.pts, x, y) > back.half + P.bank + 1.2);
  const free = []; for (let i = 0; i < n * n; i++) if (!solid[i]) free.push(i);
  return { n, region, art: 'map:' + region.art, tiles, solid, post, reach: solid.map(v => 1 - v), free, objs, gates, rooms: R, start: { x: P.rooms[0].x, y: P.rooms[0].y }, dice: r.now() };
}
