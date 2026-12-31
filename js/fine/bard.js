export default (B, K) => {
  const { sin, cos, abs, hypot, min, max, TAU, rnd, al, ease, dot, disc, hoop, line, star, cl, seg, STAR, MOON, LILAC, MOONS, nz, field, flare, sparks, embers, circle, gather, ring, night, note } = K;
  const FORM = [[-0.92, 0.1], [-0.56, -0.42], [-0.2, 0.05], [0.12, -0.6], [0.42, -0.1], [0.72, -0.5], [0.98, 0.12]];   // 하늘에 뜨는 별자리
  function node(e, i, t) { const [u, v] = FORM[i]; return [e.x + u * e.rx * 0.9, e.y - 57 + v * 17 + sin(t * 3 + i) * 0.8]; }
  function seat(e, i) { const a = i / 7 * TAU - 0.5; return [e.x + cos(a) * e.rx * 0.68, e.y + sin(a) * e.rx * 0.34]; }
  function sky(e, k, o, t) { if (o <= 0) return; al(o); const w = 13 * ease(k), X = e.x - e.s * e.rx * 0.1, Y = e.y - 72; field(e, 'moon', X, Y, -w, -w, w, w, MOONS, (u, v) => { const d = hypot(u, v) / w, q = hypot(u - w * 0.42, v + w * 0.12) / (w * 0.84); return d > 1 || q < 1 ? 0 : 0.5 + (1 - d) * 0.9 - v / w * 0.2 + (nz(u * 5, v * 5) - 0.5) * 0.5; });   // 초승달
    for (let i = 0; i < 6; i++) { const q = cl(k * 7 - i); if (q <= 0) continue; const [x, y] = node(e, i, t), [x2, y2] = node(e, i + 1, t); al(0.35 * o); line(x, y, x + (x2 - x) * q, y + (y2 - y) * q, LILAC[3], 1.5); al(o); line(x, y, x + (x2 - x) * q, y + (y2 - y) * q, MOON[5]); }
    for (let i = 0; i < 7; i++) { if (k * 7 < i) continue; const [x, y] = node(e, i, t), s = 4 + sin(e.a * 11 + i * 2) * 1.2; star(x, y, s, STAR[5]); line(x - s * 0.4, y - s * 0.4, x + s * 0.4, y + s * 0.4, STAR[4]); line(x + s * 0.4, y - s * 0.4, x - s * 0.4, y + s * 0.4, STAR[4]); disc(x, y, 1.2, '#fff'); } al(1); }
  const look = {
    '잠든 하늘의 합창': { d: 2, fall: 0.35, cast: 0.45,
      ready: e => { gather(e, STAR, 12, -14); circle(e, 17, LILAC, e.k * 2, 5, 3, seg(e.k, 0.6, 1)); },
      mark: e => night(e, e.rx * 1.05 * ease(e.k), 0),
      drop: e => sky(e, e.k, 1, 0),
      dn: e => { const t = e.a, gone = seg(t, 1.35, 2); night(e, e.rx * 1.05, gone); circle({ ...e, a: t + 0.35 }, e.rx, LILAC, seg(t, -0.1, 0.25), 7, 0.7, gone); circle({ ...e, a: -t }, e.rx * 0.5, STAR, seg(t, 0.1, 0.35), 5, 0.9, gone); flare(e, t / 0.22, MOON);
        for (let i = 0; i < 7; i++) { const [x, y] = seat(e, i), k = seg(t, 0.1 + i * 0.05, 0.55 + i * 0.05); if (k > 0 && k < 1) { al(1 - k); hoop(x, y, 13 * ease(k), 6.5 * ease(k), 1, STAR[4]); hoop(x, y, 8 * ease(k), 4 * ease(k), 0.5, '#fff'); al(1); } } ring(e, e.rx * 1.15, seg(t, 0.4, 0.9), MOON); },
      up: e => { const t = e.a; sky(e, 1, 1 - seg(t, 0.55, 1.1), t);
        const o = seg(t, 0.38, 0.46) * (1 - seg(t, 0.62, 0.95)), w = 11 * o; if (o > 0) { al(0.85); field(e, 'moonlight', e.x, e.y, -w, -84, w, w * 0.4, MOON, (u, v) => { const s = abs(u) / w; return v > 0 && (v / (w * 0.4)) ** 2 + s * s > 1 ? 0 : (1 - s) * 1.1 + (nz(u * 8 + 9, v * 0.6 + t * 90) - 0.5) * 0.8 - (1 - o) * 0.5 + 0.1 - max(0, -v - 48) / 30; }); al(1); }
        for (let i = 0; i < 7; i++) { const [x, y] = seat(e, i), [sx, sy] = node(e, i, t), k = seg(t, i * 0.05 - 0.05, 0.1 + i * 0.05); if (k > 0 && k < 1) { const X = sx + (x - sx) * k * k, Y = sy + (y - 3 - sy) * k * k; const P = (j) => { const q = max(0, k - j * 0.05) ** 2; return [sx + (x - sx) * q, sy + (y - 3 - sy) * q]; }; for (const m of [1.6, 0.7]) for (let j = 9; j > 0; j--) line(...P(j), ...P(j - 1), m > 1 ? j > 5 ? LILAC[2] : LILAC[4] : j > 4 ? STAR[3] : STAR[5], max(0.5, 3.4 * m * (1 - j / 10))); star(X, Y, 7, STAR[5]); disc(X, Y, 2, '#fff'); }
          const b = seg(t, 0.1 + i * 0.05, 0.42 + i * 0.05); if (b > 0 && b < 1) { star(x, y - 4, 13 * (1 - b), b < 0.3 ? '#fff' : STAR[4]); sparks({ ...e, x, y, q: e.q + i * 4 }, 7, STAR, 80, b * 0.32, 0.32, { up: 50, y: -3 }); } }
        for (let i = 0; i < 12; i++) { const k = seg(t, 0.12 + i * 0.045, 1.35 + (i % 4) * 0.14); if (k <= 0 || k >= 1) continue; const a = i * 2.4 + t * 1.5, r = e.rx * (0.45 + 0.5 * rnd(i + 3)), x = e.x + cos(a) * r, y = e.y - 6 + sin(a) * r / 2 - 42 * k; al(min(1, k * 8) * min(1, (1 - k) * 2)); note(x, y, 2.1 + (i % 3) * 0.35, [STAR, LILAC, MOON][i % 3], i % 3 === 1); for (let j = 1; j < 4; j++) dot(x - sin(t * 5 + i + j) * 1.5, y + 3 + j * 3, [STAR, LILAC, MOON][i % 3][5 - j]); } al(1); embers(e, 24, STAR, e.rx * 0.9, 50, t - 0.2, 1.7); } },
  };
  return { look };
};
