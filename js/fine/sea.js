// "밤바다의 노래"의 무거운 그림 넷. 시간과 범위만 알면 늘 같은 그림이라, 워커가 미리 그려 두고(js/fine/reel.js) 전투 화면에서는 옮기기만 한다
// (붓, kit.js의 부품, bulk.js의 부품) => { 이름: { from, to, o 진하기, c 색 목록, draw(e, t) } }. t는 첫 타격부터 흐른 시간(그 전은 음수), from~to는 그림이 있는 동안(e.of로 정해진다). document에 기대지 않는다
export default (B, K, { solid, billow, geyser, net, fluke }) => {
  const { seg, ease } = K;
  const TIDE = ['#080e2c', '#0e1a4a', '#16296a', '#1f3c8c', '#3058ac', '#7aa4e0', '#8496cc', '#eaf0ff', '#060a1e', '#101a42', '#1e2e66'], SEABED = ['#0c1640', '#142a68', '#20428e', '#6f98d8', '#e2ecff'];   // 달빛만 비치는 어두운 밤바다: 물은 짙은 남색, 거품만 밝다
  const endOf = (e) => (e.of - 1) * 0.35, go = (t, a, b) => { const k = seg(t, a, b); return k * k * (3 - 2 * k); };   // 마지막 타격
  const tide = (f) => ({ c: TIDE, from: () => -0.3, to: e => endOf(e) + 0.34, draw: (e, t) => { const end = endOf(e); f(e, t, end + 0.02, 1 - seg(t, end - 0.06, end + 0.34) ** 1.5); } });
  return { SEABED, parts: {
    // 뒤에서 일어나 가운데로 모이는 두 파도
    left: tide((e, t, m, sink) => solid(e, 'left', -138, -116, 138, 46, TIDE, S => billow(S, { gx: e.rx * (-1.4 + 0.8 * go(t, -0.3, m)), gy: -46 + 18 * go(t, -0.3, m), a: 0.5, W: 42, h: 76 * ease(seg(t, -0.3, 0.1)) * sink, curl: 2 * go(t, 0, m + 0.1), t, q: 2 }))),
    right: tide((e, t, m, sink) => solid(e, 'right', -138, -116, 138, 46, TIDE, S => billow(S, { gx: e.rx * (1.45 - 0.85 * go(t, 0, m)), gy: -42 + 18 * go(t, 0, m), a: Math.PI - 0.6, W: 39, h: 68 * ease(seg(t, 0, 0.38)) * sink, curl: 2 * go(t, 0.2, m + 0.1), t, q: 5 }))),
    // 일렁이는 물바닥. 떨어질 자리의 표시부터 마를 때까지 이어진다
    sea: { c: SEABED, o: 0.82, from: () => -0.3, to: e => endOf(e) + 1.9, draw: (e, t) => { const end = endOf(e); net({ ...e, q: 3 }, 'sea', e.rx * (t < 0 ? 1.3 * ease(1 + t / 0.3) : 1.3 + 0.12 * ease(seg(t, end, end + 0.3))), SEABED, t + 0.3, seg(t, end + 0.45, end + 1.9)); } },
    // 고래 꼬리가 솟아 내리치고 물기둥이 터진다
    breach: { c: TIDE, from: e => endOf(e) - 0.6, to: e => endOf(e) + 1.4, draw: (e, t) => { const end = endOf(e); solid(e, 'breach', -100, -112, 100, 40, TIDE, S => { fluke(S, { gy: 4, h: 72 * ease(seg(t, end - 0.6, end - 0.26)), w: 42, slap: seg(t, end - 0.15, end + 0.02) ** 2, t, o: t < end + 0.05 }); geyser(S, { gy: 8, t: t - end, R: e.rx * 0.95, h: 92, n: 15, life: 0.85, q: 4 }); }); } },
  } };
};
