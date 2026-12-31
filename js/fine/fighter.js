export default (B, K) => {
  const { sin, cos, abs, TAU, INK, rnd, al, ease, disc, hoop, star, seg, LAVA, STONE, DIRT, SOOT, bar, flare, scorch, rift, rise, rubble, sparks, dust, embers, blaze, gather, ring, fist } = K;
  const look = {
    '산 가르기': { d: 1.7, fall: 0.3, cast: 0.4,
      ready: e => { gather(e, LAVA, 14, -10); hoop(e.x, e.y, 6 + 10 * e.k, 3 + 5 * e.k, 1, LAVA[5], 0, TAU, 2); },
      mark: e => { al(0.6 * e.k); disc(e.x, e.y, 19 * e.k + 3, INK, 9.5 * e.k + 1.5); al(1); hoop(e.x, e.y, 34 * (1.5 - e.k), 17 * (1.5 - e.k), 0.5, LAVA[5], 0, TAU, 2); },
      drop: e => { const h = (1 - e.k) ** 0.8 * 95, x = e.x - e.s * h * 0.3, y = e.y - 11 - h; blaze(e, x, y, 23, 66, LAVA, 1, e.a * 1.7, 3); fist(e, x, y - 2, 14, e.s); for (let i = 0; i < 6; i++) { const X = x + (i - 2.5) * 7.5; bar(X, y - 44 - rnd(i) * 30, 0.5, 20 + rnd(i * 3) * 16, LAVA[5 + i % 3]); } },
      dn: e => { const t = e.a, gone = seg(t, 1.15, 1.7), A = e.s > 0 ? -0.5 : 0.5; scorch(e, e.rx * 0.95, 0.55, SOOT, gone); flare(e, t / 0.2, LAVA); al(1 - gone); rift(e, 7, e.rx * 0.7, seg(t, 0, 0.12), 0.9 - t, LAVA, 1.8); rift({ ...e, q: e.q + 3 }, 2, e.rx * 1.25, seg(t, 0, 0.16), 1.2 - t / 1.4, LAVA, 6.5, [A, A + Math.PI]); al(1); ring(e, e.rx * 1.2, t / 0.34, LAVA, 1.5); },
      up: e => { const t = e.a, A = e.s > 0 ? -0.5 : 0.5, C = cos(A), S = sin(A) / 2, L = []; for (let i = -4; i <= 4; i++) for (const m of [-1, 1]) { const r = i / 4 * e.rx * 1.1, k = 1 - abs(i) / 5.2, w = 7 + 4 * k; L.push([e.x + C * r - sin(A) * m * w * 1.4, e.y + S * r + C * m * w * 0.5, (6 + 17 * k) * (0.8 + rnd(e.q + i * 3 + m) * 0.35), 2.6 + 2 * k, m * (e.s > 0 ? 0.16 : -0.16) + (rnd(i + m) - 0.5) * 0.2, 0.02 + abs(i) * 0.022]); }
        const back = L.filter(r => r[1] < e.y), front = L.filter(r => r[1] >= e.y); rise(e, back, STONE, 0.36, 0.66, 1 - t * 1.4);
        const o = seg(t, 0, 0.05) * (1 - seg(t, 0.2, 0.5)); if (o > 0) for (let i = -3; i <= 3; i++) { const r = i / 3.4 * e.rx; blaze(e, e.x + C * r, e.y + S * r, 7, (30 - abs(i) * 5) * (0.5 + o * 0.5), LAVA, o, t, i); }
        if (t < 0.15) { al(1); fist(e, e.x, e.y - 13, 14, e.s, seg(t, 0.07, 0.15)); } if (t < 0.09) { star(e.x, e.y - 4, 34 * (1 - t * 9), '#fff'); }
        rise(e, front.map(r => [r[0], r[1], r[2] * 0.62, r[3], r[4], r[5]]), STONE, 0.36, 0.66, 1 - t * 1.4);
        for (const [d, y, w] of [[0, -4, 1], [0.05, -20, 0.72]]) { const k = seg(t, d, d + 0.26); if (k > 0 && k < 1) { al((1 - k) * 1.5); const R = 46 * w * ease(k); hoop(e.x, e.y + y, R, R * 0.3, 1, LAVA[6]); hoop(e.x, e.y + y, R * 0.92, R * 0.27, 0.5, LAVA[4], 0, TAU, 4); al(1); } }
        dust(e, e.rx * 1.16, 10, t / 0.62, DIRT); rubble(e, 18, STONE, 130, 120, t, 1, 2); sparks(e, 20, LAVA, 220, t, 0.4, { up: 70 }); embers(e, 18, LAVA, e.rx * 0.7, 36, t - 0.2, 1.4); } },
  };
  return { look };
};
