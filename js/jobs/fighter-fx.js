// 격투가의 스킬 효과. (붓) => ({ look, shot, link }). 모양은 js/fx.js의 BRUSH와 LOOK 참고
export default (B) => {
  const { TAU, INK, tone, rnd, al, out, ease, dot, disc, hoop, line, stroke, star, puff, bolt, flash, shock, chips, motes, pillar, rune, slashAt, cross4, smoke, flames, cracks, spikes, spinBlades, GOLD, FIRE, WHITE, EARTH, DUST, ZAP, HEAL, GALE, CLOUD } = B;
  const JADE = tone('#4ad8c0'), SKY = tone('#6ac8ff');
  // 원뿔 모양 주먹 바람. 때린 방향으로 짧은 선이 모이고 끝에서 터진다
  const jab = (e, c, n, L = 15) => { const a = [-0.35, 0.3, -0.05, 0.5, -0.6, 0.12][n % 6], s = e.s, x = e.x + (rnd(n + 9) - 0.5) * 8, y = e.y - 9 + (rnd(n + 3) - 0.5) * 9, r = L * (1 - ease(Math.min(1, e.k * 1.6))); al(out(e.k, 0.4));
    stroke(x - s * Math.cos(a) * (r + 7), y - Math.sin(a) * (r + 7), x + s * Math.cos(a) * 3, y + Math.sin(a) * 3, 4.5, c); const q = 7 * ease(e.k); hoop(x, y, q, q, 0.5, c[5]); if (e.k < 0.55) star(x, y, 6 * (1 - e.k), c[5]); al(1); };
  // 묵직한 한 방: 뒤로 뚫고 나가는 충격과 겹고리
  const blow = (e, c, R) => { const k = ease(e.k), y = e.y - 9; al(out(e.k, 0.35)); for (const [o, m] of [[0, 1], [5, 0.72], [10, 0.45]]) hoop(e.x + e.s * (o * k + 2), y, R * m * k * 0.55, R * m * k, 1.5, c[4]); al(1); for (let i = 0; i < 7; i++) { const a = (rnd(e.q + i) - 0.5) * 1.5, r0 = 5 + k * 9, r1 = r0 + R * (1 - e.k) * (0.7 + rnd(e.q + i * 3) * 0.6); al(out(e.k, 0.4)); stroke(e.x + e.s * Math.cos(a) * r0, y + Math.sin(a) * r0, e.x + e.s * Math.cos(a) * r1, y + Math.sin(a) * r1, 3, c); } al(1); if (e.k < 0.4) disc(e.x, y, R * 0.4 * (1 - e.k * 2.5), '#fff'); };
  // 큰 주먹의 그림자가 내리꽂힌다
  const giant = (x, y, r, c) => { const bar = (X, Y, W, Hh, col) => { const g = B.g; g.fillStyle = col; g.fillRect(B.H(X), B.H(Y), B.H(W), B.H(Hh)); };
    bar(x - r * 0.6 - 1, y - r * 1.75, r * 1.2 + 2, r, INK); bar(x - r * 0.6, y - r * 1.7, r * 1.2, r, WHITE[3]); bar(x - r * 0.6, y - r * 1.2, r * 1.2, r * 0.25, c[1]);   // 손목
    bar(x - r - 1, y - r - 1, r * 2 + 2, r * 1.5 + 2, INK); bar(x - r, y - r, r * 2, r * 1.5, c[3]); bar(x - r, y - r, r * 2, r * 0.3, c[4]); bar(x + r * 0.7, y - r, r * 0.3, r * 1.5, c[2]);
    for (let i = 0; i < 4; i++) { const X = x - r + i * r * 0.5; bar(X - 0.5, y + r * 0.15, r * 0.5 + 1, r * 0.75 + 1, INK); bar(X + 0.5, y + r * 0.15, r * 0.5 - 1, r * 0.75, c[4]); bar(X + 0.5, y + r * 0.2, r * 0.2, r * 0.45, c[5]); }
    bar(x - r * 1.15 - 1, y - r * 0.35, r * 1.3 + 2, r * 0.4 + 1.5, INK); bar(x - r * 1.15, y - r * 0.3, r * 1.3, r * 0.4, c[4]); };   // 엄지
  // 휘감는 기운 띠
  const coil = (e, c, R, n = 3, h = 26) => { al(out(e.k, 0.6)); for (let j = 0; j < n; j++) for (let i = 0; i < 16; i++) { const t = i / 16, a = e.a * 7 + j / n * TAU - t * 3, r = R * (1 - t * 0.35); disc(e.x + Math.cos(a) * r, e.y - 2 - t * h * Math.min(1, e.k * 3) + Math.sin(a) * r * 0.45, 1.9 * (1 - t * 0.7), c[i < 5 ? 5 : i < 10 ? 4 : 3]); } al(1); };
  // 내민 손바닥 모양의 바람
  const palm = (x, y, r, c) => { disc(x, y, r, c[2]); disc(x, y, r * 0.8, c[3]); for (let i = -1.5; i <= 1.5; i++) { line(x + i * r * 0.42, y - r * 0.4, x + i * r * 0.52, y - r * 1.55 + Math.abs(i) * r * 0.18, c[3], r * 0.34); dot(x + i * r * 0.52, y - r * 1.5 + Math.abs(i) * r * 0.18, c[5], 2); } line(x - r * 0.7, y, x - r * 1.35, y - r * 0.6, c[3], r * 0.34); disc(x, y, r * 0.42, c[5]); };
  const rings = (e, a, b) => { for (const o of [0, 0.15, 0.3]) if (e.k > o) shock({ ...e, k: (e.k - o) / (1 - o) }, o === 0.15 ? b : a); };
  const orb = (x, y, r, c, time, tail, k, v) => { for (let i = tail; i > 0; i--) { al(0.8 * (1 - i / (tail + 1))); disc(x - k * i * r * 0.7, y - v * i * r * 0.7 + Math.sin(time * 26 + i) * 0.8, r * (1 - i / (tail + 3)), c[i > tail / 2 ? 2 : 3]); } al(1); disc(x, y, r + 0.7, c[1]); disc(x, y, r, c[3]); disc(x - r * 0.15, y - r * 0.15, r * 0.65, c[5]); disc(x - r * 0.15, y - r * 0.15, r * 0.3, '#fff'); al(0.8); hoop(x, y, r * 1.5, r * 1.5, 0.5, c[4], time * 14, time * 14 + 4); al(1); };
  const look = {
    // 처음과 1차
    '주먹 잇기': { d: 0.24, up: e => jab(e, e.c, e.n) },
    '한 바퀴 차기': { d: 0.42, dn: e => shock(e, DUST, 3), up: e => { spinBlades(e, 1, e.c, 1.2); smoke(e, 6, DUST, e.rx * 0.8, 3); } },
    '파고들기': { d: 0.4, up: e => { blow(e, e.c, 15); smoke(e, 6, DUST, 13, 4); } },
    '모아 지르기': { d: 0.5, dn: e => shock({ ...e, rx: 20 }, e.c), up: e => { blow(e, FIRE, 21); chips(e, 8, GOLD, 11, 17); } },
    '두 손 밀치기': { d: 0.36, up: e => { al(out(e.k, 0.4)); const x = e.x + e.s * 9 * ease(e.k); palm(x, e.y - 6 + (e.n % 2 ? 4 : -2), 4.5, e.c); al(1); blow({ ...e, y: e.y + (e.n % 2 ? 3 : -3) }, e.c, 13); } },
    '돌개바람 차기': { d: 0.4, dn: e => shock(e, GALE, 4), up: e => { spinBlades({ ...e, q: e.q + e.n }, 2, e.n % 2 ? GALE : e.c, 1.4); chips(e, 7, DUST, 12); } },
    '기합': { d: 0.8, dn: e => rings({ ...e, rx: 24 }, e.c, WHITE), up: e => { flames({ ...e, rx: 13 }, 14, FIRE, 30); motes(e, 8, GOLD, 30, 13); } },
    // 권사
    '쉴 틈 없는 주먹': { d: 0.24, up: e => { jab(e, e.c, e.n, 18); jab({ ...e, k: Math.min(1, e.k * 1.3) }, GOLD, e.n + 3, 12); } },
    '산 울리기': { d: 0.65, dn: e => { cracks({ ...e, rx: 26 }, FIRE, 9); shock({ ...e, rx: 27 }, EARTH); }, up: e => { spikes({ ...e, rx: 22 }, 8, EARTH, 13); blow(e, FIRE, 26); chips(e, 13, EARTH, 20, 22); } },
    '타오르는 투지': { d: 0.9, dn: e => rune({ ...e, rx: 20 }, FIRE, 20, 5, 3), up: e => { flames({ ...e, rx: 14 }, 18, FIRE, 40); motes(e, 10, GOLD, 40, 14); } },
    '성큼 딛기': { d: 0.5, dn: e => { cracks({ ...e, rx: 22 }, e.c, 8); shock({ ...e, rx: 24 }, DUST); }, up: e => { blow(e, e.c, 19); chips(e, 11, EARTH, 18, 18); } },
    '소나기 주먹': { d: 0.26, up: e => { for (const i of [0, 2, 4]) jab({ ...e, k: Math.min(1, e.k * (1 + i * 0.12)) }, i === 2 ? GOLD : e.c, e.n * 2 + i, 19); } },
    '산을 여는 주먹': { d: 0.8, fall: 0.3, drop: e => { giant(e.x - e.s * (1 - e.k) * 22, e.y - 12 - (1 - e.k) * 58, 11, FIRE); }, dn: e => { flash(e, FIRE[5], 0.45); cracks(e, FIRE, 12); shock(e, FIRE); }, up: e => { spikes(e, 13, EARTH, 20, e.rx * 0.95); al(out(e.k, 0.3)); giant(e.x, e.y - 12, 11, FIRE); al(1); chips(e, 16, EARTH, 28); } },
    '우레 딛기': { d: 0.5, dn: e => { cracks({ ...e, rx: 26 }, ZAP, 9); shock({ ...e, rx: 27 }, ZAP); }, up: e => { bolt(e.x + 6, e.y - 110, e.x, e.y - 4, ZAP, Math.floor(e.a * 25) + e.q, 1.4 * (1 - e.k)); blow(e, GOLD, 22); chips(e, 10, ZAP, 16, 19); } },
    '천 번의 파도': { d: 0.28, up: e => { for (const i of [0, 1, 3, 4]) jab({ ...e, k: Math.min(1, e.k * (1 + i * 0.1)) }, i % 2 ? WHITE : GOLD, e.n * 3 + i, 22); if (e.n % 2) cross4(e, e.y - 9, 14, GOLD); } },
    '하늘을 멈춘 주먹': { d: 1, fall: 0.3, drop: e => { rune({ ...e, k: e.k * 0.6 }, GOLD, e.rx, 8); giant(e.x, e.y - 14 - (1 - ease(e.k)) * 80, 14, GOLD); }, dn: e => { flash(e, '#fff', 0.5); cracks(e, GOLD, 14); rings(e, GOLD, FIRE); }, up: e => { pillar(e, 12, 160, GOLD); al(out(e.k, 0.35)); giant(e.x, e.y - 14, 14, GOLD); al(1); spikes(e, 14, GOLD, 18, e.rx * 0.95); chips(e, 18, GOLD, 32); } },
    // 기공사
    '숨결 장풍': { d: 0.45, up: e => { blow(e, e.c, 15); motes({ ...e, y: e.y - 4 }, 6, HEAL, 14, 9); } },
    '기 돌리기': { d: 1, dn: e => rune({ ...e, rx: 18 }, JADE, 18, 8, 2.4), up: e => { coil(e, HEAL, 15, 3, 32); motes(e, 10, HEAL, 32, 13); } },
    '맥 터뜨리기': { d: 0.7, dn: e => { flash(e, JADE[5]); rings(e, JADE, WHITE); }, up: e => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3, r = e.rx * 0.62 * ease(Math.min(1, e.k * 1.6)); puff(e.x + Math.cos(a) * r, e.y - 6 + Math.sin(a) * r / 2, 5.5 * (1 - e.k), JADE); } star(e.x, e.y - 9, 17 * (1 - e.k), JADE[5]); chips(e, 12, JADE, 18); } },
    '구름 미는 손': { d: 0.55, up: e => { smoke(e, 9, CLOUD, 17, 8); al(out(e.k, 0.4)); palm(e.x + e.s * 10 * ease(e.k), e.y - 7, 6.5, SKY); al(1); blow(e, SKY, 17); } },
    '흐르는 기운': { d: 0.45, up: e => { coil(e, SKY, 11, 2, 18); star(e.x, e.y - 9, 9 * (1 - e.k), SKY[5]); } },
    '푸른 소용돌이': { d: 0.5, fall: 0.3, drop: e => rune({ ...e, k: e.k * 0.6 }, SKY, e.rx, 8), dn: e => { al(0.3 * out(e.k, 0.5)); disc(e.x, e.y, e.rx, SKY[2], e.rx / 2); al(1); shock(e, SKY, 3); }, up: e => { coil({ ...e, a: e.a + e.n * 0.4 }, SKY, e.rx * 0.9, 4, 30); motes(e, 9, HEAL, 26); } },
    '하늘 미는 손': { d: 0.6, dn: e => shock({ ...e, rx: 26 }, SKY), up: e => { al(out(e.k, 0.4)); palm(e.x + e.s * 12 * ease(e.k), e.y - 8, 8.5, SKY); al(1); blow(e, WHITE, 22); star(e.x, e.y - 9, 20 * (1 - e.k), GOLD[5]); } },
    '별 잇기': { d: 0.5, up: e => { star(e.x, e.y - 9, 15 * (1 - e.k), GOLD[5]); al(out(e.k, 0.4)); hoop(e.x, e.y - 9, 12 * ease(e.k), 12 * ease(e.k), 1, SKY[4]); al(1); motes({ ...e, y: e.y - 3 }, 7, SKY, 18, 10); } },
    '온 하늘의 숨': { d: 0.55, fall: 0.3, drop: e => rune({ ...e, k: e.k * 0.6 }, SKY, e.rx, 12, 2.4), dn: e => { al(0.35 * out(e.k, 0.5)); disc(e.x, e.y, e.rx, SKY[2], e.rx / 2); al(1); shock(e, e.n % 2 ? GOLD : SKY, 3); }, up: e => { coil({ ...e, a: e.a + e.n * 0.4 }, e.n % 2 ? WHITE : SKY, e.rx * 0.92, 5, 42); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + e.a * 2 + e.n; al(out(e.k, 0.6)); star(e.x + Math.cos(a) * e.rx * 0.7, e.y - 18 + Math.sin(a) * e.rx * 0.35, 5, GOLD[5]); } al(1); motes(e, 10, HEAL, 34); } },
  };
  const ball = (r, tail, c0) => ({ x, y, a, c, time }) => orb(x, y, r, c0 || c, time, tail, Math.cos(a), Math.sin(a));
  const push = (r) => ({ x, y, a, time }) => { const k = Math.cos(a), v = Math.sin(a); for (let i = 5; i > 0; i--) { al(0.55 * (1 - i / 6)); puff(x - k * i * r * 0.9, y - v * i * r * 0.9 + Math.sin(time * 20 + i * 2) * 1.5, r * (1 - i * 0.11), CLOUD, 0); } al(1); palm(x, y, r, SKY); };
  const flow = (c, stars) => ({ x, y, x2, y2, k, a }) => { const L = Math.hypot(x2 - x, y2 - y) || 1, nx = -(y2 - y) / L, ny = (x2 - x) / L, n = Math.ceil(L / 1.6), h = Math.min(1, k * 2.4); al(k < 0.5 ? 1 : (1 - k) * 2);
    for (const s of [1, -1]) for (let i = 0; i <= n * h; i++) { const t = i / n, w = Math.sin(t * Math.PI * 3 - a * 16) * 4.5 * s * Math.sin(Math.PI * t), r = 1.8 * (0.5 + 0.5 * Math.sin(Math.PI * t)); disc(x + (x2 - x) * t + nx * w, y + (y2 - y) * t + ny * w, r, c[s > 0 ? 4 : 3]); }
    if (stars) for (const t of [0, 0.5, 1]) star(x + (x2 - x) * t, y + (y2 - y) * t, 6 * (1 - k) + 2, GOLD[5]); al(1); };
  return {
    look,
    shot: { '기탄': ball(2.8, 4), '숨결 장풍': ball(4.6, 7), '맥 터뜨리기': ball(5.6, 6, JADE), '구름 미는 손': push(5.5), '하늘 미는 손': push(7.5) },
    link: { '흐르는 기운': flow(SKY), '별 잇기': flow(SKY, 1) },
  };
};
