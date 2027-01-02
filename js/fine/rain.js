// 때릴 때마다 여러 개가 저마다의 자리에 떨어져 터지는 그림. 현악사(strings.js)와 군악사(band.js)가 함께 쓴다
export default ({ K, show, stand, WAY }) => {
  const { sin, cos, floor, round, rnd, seg } = K, quick = (n = 8, v = 0.05) => Array(n).fill(v);
  // 비처럼 쏟아지는 것: 때릴 때마다 per개가 저마다의 자리에 떨어져 셋째부터의 장면으로 터진다
  const rain = (art, { gap, per, R, ry = 0.5, drops, size = 0.7, main = 1, fast = 0.26, high = 160, last = 0.95, view, extra, after }) => { const SPOT = (n) => { const a = n * 2.4 + 0.5, r = n ? R * (0.4 + 0.6 * ((n * 0.618) % 1)) : 0; return [round(cos(a) * r), round(sin(a) * r * ry)]; }, when = (n) => floor(n / per) * gap + (n % per) * gap / per * 0.7, page = (T) => T < 0.06 ? 3 : T < 0.17 ? 4 : T < 0.36 ? 5 : T < 0.6 ? 6 : 7;
    const fallen = (kind) => (S, t, { A, box, of }) => { const [W, H, PX, PY] = box; for (const n of [...Array(of * per).keys()].sort((a, b) => SPOT(a)[1] - SPOT(b)[1])) { const T = t - when(n), [x, y] = SPOT(n), k = n % per ? size : main, B = [W, H, PX + x, PY + y];
      if (T >= 0 && T < last) { const s = A[kind + page(T)], off = seg(T, last - 0.3, last); if (s) stand(S, B, s, k, k, null, 2 + y / 100, (c, X, Y) => off && WAY.mix(X, Y) < off ? 0 : c); } else if (kind === 'b' && T > -fast && T < 0) stand(S, [W, H, B[2] - round(18 * T / -fast), round(B[3] - 6 - high * (-T / fast) ** 1.2)], A[drops[n % drops.length]], k, k, null, 3); } };
    show(art, { at: Array(8).fill(9), from: -0.3, by: quick(), end: [last, last + 0.04], vary: gap, view, extra, land: { under: fallen('g') }, more: (S, t, k) => { fallen('b')(S, t, k); for (let n = 0; n < k.of * per; n++) after(S, t - when(n), SPOT(n), n, k, n % per ? size : main); } }); };
  const splash = (S, T, [x, y], n, { E, W1 }, k, c = 10, z0 = 5) => { if (T > 0 && T < 0.5) for (let i = 0; i < c * k; i++) { const a = i * 2.4 + n, v = 70 * (0.5 + rnd(i * 7 + n)), z = z0 + 120 * k * (0.4 + rnd(i * 3 + n)) * T - 260 * T * T; if (z > 0) S.ball(x / 2 + cos(a) * v * T, y + sin(a) * v * T, z, 1.6 * (1 - T / 0.5), i % 3 ? E(1 + i % 2) : W1); } };
  return { rain, splash };
};
