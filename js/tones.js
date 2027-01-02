// 게임의 소리를 음원 파일 없이 만든다. 소리 하나는 짧은 음(strike)과 바람 같은 소리(hiss)를 겹친 것이다.
// strike와 hiss는 pixelcore의 audio/synth.js에서 가져와 고쳤다. Copyright (c) 2026 Shikhar, MIT License (전문은 licenses/pixelcore.txt)
const RATE = 44100;
let white = null;   // 1초짜리 잡음. 씨앗이 같아 늘 같은 소리가 난다
function noise(ctx) {
  if (!white) { white = new Float32Array(RATE); let s = 0x5EED; for (let i = 0; i < RATE; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; white[i] = s / 2 ** 31 - 1; } }
  const b = ctx.createBuffer(1, RATE, RATE); b.copyToChannel(white, 0); return b;
}
// 크기: 0에서 at초 만에 v까지 오르고 d초에 걸쳐 사라진다
function fade(c, t, d, v, at) { const g = c.ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(0.0008, t + d); g.connect(c.ctx.destination); return g; }
const slide = (p, t, d, a, b) => { p.setValueAtTime(a, t); if (b !== a) p.exponentialRampToValueAtTime(b, t + d); };
// 음: t초부터 d초 동안 a에서 b(Hz)로 미끄러지며 사라진다
function strike(c, type, t, a, b, d, v, at = 0.004) { const o = c.ctx.createOscillator(); o.type = type; slide(o.frequency, t, d, a, b); o.connect(fade(c, t, d, v, at)); o.start(t); o.stop(t + d + 0.02); }
// 잡음: 거르는 높이가 a에서 b(Hz)로 움직인다. from: 잡음의 어디부터 쓸지(겹치는 것끼리 다르게)
function hiss(c, type, t, a, b, q, d, v, at = 0.003, from = 0) {
  const s = c.ctx.createBufferSource(), f = c.ctx.createBiquadFilter(); s.buffer = c.noise; s.loop = true; f.type = type; f.Q.value = q; slide(f.frequency, t, d, a, b);
  s.connect(f); f.connect(fade(c, t, d, v, at)); s.start(t, (from + c.take * 0.137) % 0.9); s.stop(t + d + 0.02);
}
const bell = (c, t, f, d, v) => { strike(c, 'sine', t, f, f, d, v, 0.002); strike(c, 'sine', t, f * 2.01, f * 2.01, d * 0.5, v * 0.3, 0.002); strike(c, 'triangle', t, f * 3, f * 3, d * 0.25, v * 0.12, 0.002); };   // 맑은 종소리
const horn = (c, t, f, d, v) => { for (const k of [0.996, 1.004]) strike(c, 'triangle', t, f * k, f * k, d, v, 0.03); strike(c, 'sine', t, f * 2, f * 2, d * 0.7, v * 0.35, 0.03); };   // 부드러운 나팔
const C5 = 523.25, E5 = 659.26, G5 = 783.99, A5 = 880, C6 = 1046.5, E6 = 1318.5, G6 = 1568, C7 = 2093;

// 이름: [길이(초), 그리기]. 자주 나는 것일수록 짧고 작고 낮게, 드문 것일수록 길고 또렷하게 둔다
export const TONES = {
  // 타격: 무기마다 다르다. blade 베기, blunt 치기, spark 마법과 연주. 음(strike)을 쓰지 않고 잡음만 겹친다: 높이가 떨어지는 음은 공이 튀는 것처럼, 맑은 음은 "팅" 하고 들린다(사용자가 알려 줌)
  // 휴대폰 스피커는 낮은 소리를 거의 못 내니 묵직함은 300~900Hz의 짧은 잡음으로 만든다
  blade: [0.17, (c) => { hiss(c, 'bandpass', 0, 5200, 1800, 0.6, 0.11, 0.55, 0.006, 0.12); hiss(c, 'bandpass', 0.018, 700, 420, 0.5, 0.075, 1.5, 0.001, 0.3); hiss(c, 'lowpass', 0.018, 260, 160, 0.5, 0.1, 1.3, 0.001, 0.6); }],
  blunt: [0.17, (c) => { hiss(c, 'highpass', 0, 2200, 2200, 0.5, 0.012, 0.4, 0.0005, 0.7); hiss(c, 'bandpass', 0, 620, 340, 0.5, 0.085, 1.9, 0.001, 0.3); hiss(c, 'lowpass', 0, 280, 150, 0.5, 0.13, 1.7, 0.001, 0.5); }],
  spark: [0.2, (c) => { hiss(c, 'bandpass', 0, 1300, 3600, 0.5, 0.14, 0.5, 0.012, 0.5); hiss(c, 'bandpass', 0.012, 900, 500, 0.5, 0.07, 1.1, 0.001, 0.2); hiss(c, 'lowpass', 0.012, 260, 160, 0.5, 0.1, 1.1, 0.001, 0.7); }],
  // 치명타: 타격 위에 겹쳐 난다. 세 번 잇달아 으스러지고 낮게 깔린다
  crit: [0.34, (c) => { [[0, 1], [0.016, 0.7], [0.036, 0.5]].forEach(([t, v], i) => { hiss(c, 'highpass', t, 1700, 2600, 0.5, 0.035, 0.45 * v, 0.0005, i * 0.21); hiss(c, 'bandpass', t, 800, 380, 0.5, 0.09, 1.7 * v, 0.001, 0.1 + i * 0.27); }); hiss(c, 'lowpass', 0, 420, 130, 0.5, 0.3, 1.5, 0.001, 0.45); }],
  level: [1.5, (c) => { [C5, E5, G5, C6].forEach((f, i) => horn(c, i * 0.09, f, i === 3 ? 1 : 0.35, 0.2)); for (const f of [E5, G5]) horn(c, 0.27, f, 0.9, 0.1); [G6, C7].forEach((f, i) => bell(c, 0.36 + i * 0.09, f, 0.8, 0.07)); }],
  // 얻은 장비: get0 Rare까지, get1 Epic부터, get2 Legendary부터, get3 Mythic부터
  get0: [0.16, (c) => { hiss(c, 'bandpass', 0, 2400, 1500, 0.6, 0.045, 0.5, 0.002, 0.2); hiss(c, 'bandpass', 0.055, 1500, 700, 0.5, 0.08, 0.9, 0.002, 0.55); }],   // 가방에 툭 넣는 소리. 자주 나서 종소리를 쓰지 않는다
  get1: [0.6, (c) => [C5 * 1.5, C6, E6].forEach((f, i) => bell(c, i * 0.07, f, 0.45, 0.24))],
  get2: [1.3, (c) => { [C5, G5, C6, E6, G6].forEach((f, i) => bell(c, i * 0.075, f, 0.9, 0.2)); for (const f of [C5, G5]) horn(c, 0.3, f, 0.9, 0.12); }],
  get3: [2.2, (c) => { hiss(c, 'bandpass', 0, 400, 5000, 0.9, 0.5, 0.14, 0.35, 0.4); [C5, E5, G5, C6, E6, G6, C7].forEach((f, i) => bell(c, 0.2 + i * 0.07, f, 1.3, 0.16)); for (const f of [C5 / 2, C5, E5, G5]) horn(c, 0.66, f, 1.4, 0.12); strike(c, 'sine', 0.66, 110, 50, 0.6, 0.4, 0.002); }],
  // 보스: 북 두 번과 낮은 뿔피리. 지역 보스는 더 낮고 길다
  boss: [1.1, (c) => { for (const t of [0, 0.2]) { strike(c, 'sine', t, 130, 48, 0.3, 0.6, 0.002); hiss(c, 'lowpass', t, 700, 160, 0.7, 0.16, 0.35, 0.002, t); } for (const f of [147, 220]) horn(c, 0.22, f, 0.8, 0.2); }],
  lord: [1.9, (c) => { for (const t of [0, 0.24, 0.48]) { strike(c, 'sine', t, 110, 36, 0.45, 0.65, 0.002); hiss(c, 'lowpass', t, 900, 120, 0.7, 0.3, 0.4, 0.002, t); } for (const f of [110, 165, 220, 261.6]) horn(c, 0.5, f, 1.35, 0.15); hiss(c, 'lowpass', 0.5, 300, 900, 1, 1.2, 0.15, 0.3, 0.6); }],
  tap: [0.05, (c) => { hiss(c, 'bandpass', 0, 1500, 900, 0.7, 0.03, 0.8, 0.0008, 0.4); hiss(c, 'lowpass', 0, 420, 260, 0.5, 0.04, 0.9, 0.001, 0.1); }],   // 나무 버튼
};
// take: 몇 번째로 만드는 것인지. 잡음의 다른 곳을 써서 되풀이해 때려도 똑같이 들리지 않는다
export async function bake(name, take = 0) { const [sec, draw] = TONES[name], ctx = new OfflineAudioContext(1, Math.ceil(sec * RATE), RATE); draw({ ctx, noise: noise(ctx), take }); return ctx.startRendering(); }   // 한 번 만들어 두고 되풀이해 튼다
