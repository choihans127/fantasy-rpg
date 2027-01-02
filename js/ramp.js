// 색 단계 만들기. 게임(js/)과 그림 도구(tools/sprites/)가 함께 쓴다.
const rgb = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// 기준색 하나로 어두움 → 밝음 여섯 단계를 만든다. 그늘은 보랏빛, 빛은 노란빛으로 기운다.
export function ramp(base) { const b = rgb(base), mix = (to, k, m = 1) => b.map((v, i) => Math.min(255, Math.round((v + (to[i] - v) * k) * m))); return [mix([28, 12, 40], 0.78), mix([34, 16, 52], 0.55), mix([44, 24, 66], 0.27), b, mix([255, 244, 214], 0.14, 1.22), mix([255, 250, 230], 0.36, 1.34)]; }
// 여섯 단계 사이에 한 단계씩 더 넣은 열한 단계. 두 배로 세밀한 그림(tools/sprites/paint.mjs)이 쓰고, 게임이 지역 색으로 바꿀 때(js/sprites.js의 look)도 같은 것을 쓴다
export const steps = (R) => R.flatMap((c, i) => i < R.length - 1 ? [c, c.map((v, j) => Math.round((v + R[i + 1][j]) / 2))] : [c]);
