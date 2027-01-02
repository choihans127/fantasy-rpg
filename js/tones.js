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
  s.connect(f); f.connect(fade(c, t, d, v, at)); s.start(t, from); s.stop(t + d + 0.02);
}
const bell = (c, t, f, d, v) => { strike(c, 'sine', t, f, f, d, v, 0.002); strike(c, 'sine', t, f * 2.01, f * 2.01, d * 0.5, v * 0.3, 0.002); strike(c, 'triangle', t, f * 3, f * 3, d * 0.25, v * 0.12, 0.002); };   // 맑은 종소리
const horn = (c, t, f, d, v) => { for (const k of [0.996, 1.004]) strike(c, 'triangle', t, f * k, f * k, d, v, 0.03); strike(c, 'sine', t, f * 2, f * 2, d * 0.7, v * 0.35, 0.03); };   // 부드러운 나팔
const C5 = 523.25, E5 = 659.26, G5 = 783.99, A5 = 880, C6 = 1046.5, E6 = 1318.5, G6 = 1568, C7 = 2093;

// 이름: [길이(초), 그리기]. 자주 나는 것일수록 짧고 작고 낮게, 드문 것일수록 길고 또렷하게 둔다
export const TONES = {
  // 타격: 무기마다 다르다. blade 베기, blunt 치기, spark 마법과 연주
  blade: [0.16, (c) => { hiss(c, 'bandpass', 0, 3400, 1300, 1.1, 0.1, 0.5, 0.002, 0.12); strike(c, 'triangle', 0, 240, 90, 0.09, 0.3, 0.001); strike(c, 'sine', 0, 120, 60, 0.12, 0.35, 0.001); }],
  blunt: [0.18, (c) => { hiss(c, 'lowpass', 0, 1900, 350, 0.7, 0.08, 0.5, 0.001, 0.3); strike(c, 'sine', 0, 170, 55, 0.15, 0.6, 0.001); strike(c, 'triangle', 0, 310, 120, 0.05, 0.2, 0.001); }],
  spark: [0.2, (c) => { hiss(c, 'bandpass', 0, 1500, 3000, 1.6, 0.09, 0.28, 0.003, 0.5); strike(c, 'triangle', 0, 620, 300, 0.12, 0.25, 0.002); strike(c, 'sine', 0, 190, 90, 0.13, 0.35, 0.001); }],
  // 치명타: 타격 위에 겹쳐 난다. 낮은 쿵과 쇠가 울리는 끝
  crit: [0.36, (c) => { strike(c, 'sine', 0, 150, 42, 0.26, 0.7, 0.001); hiss(c, 'highpass', 0, 1800, 3600, 0.7, 0.07, 0.35, 0.001, 0.7); hiss(c, 'lowpass', 0, 2600, 300, 0.7, 0.18, 0.4, 0.001, 0.2); strike(c, 'triangle', 0.005, 1480, 1400, 0.24, 0.12, 0.001); strike(c, 'sine', 0.005, 2230, 2150, 0.3, 0.07, 0.001); }],
  level: [1.5, (c) => { [C5, E5, G5, C6].forEach((f, i) => horn(c, i * 0.09, f, i === 3 ? 1 : 0.35, 0.2)); for (const f of [E5, G5]) horn(c, 0.27, f, 0.9, 0.1); [G6, C7].forEach((f, i) => bell(c, 0.36 + i * 0.09, f, 0.8, 0.07)); }],
  // 얻은 장비: get0 Rare까지, get1 Epic부터, get2 Legendary부터, get3 Mythic부터
  get0: [0.3, (c) => { bell(c, 0, A5, 0.16, 0.22); bell(c, 0.06, E6, 0.24, 0.2); }],
  get1: [0.6, (c) => [C5 * 1.5, C6, E6].forEach((f, i) => bell(c, i * 0.07, f, 0.45, 0.24))],
  get2: [1.3, (c) => { [C5, G5, C6, E6, G6].forEach((f, i) => bell(c, i * 0.075, f, 0.9, 0.2)); for (const f of [C5, G5]) horn(c, 0.3, f, 0.9, 0.12); }],
  get3: [2.2, (c) => { hiss(c, 'bandpass', 0, 400, 5000, 0.9, 0.5, 0.14, 0.35, 0.4); [C5, E5, G5, C6, E6, G6, C7].forEach((f, i) => bell(c, 0.2 + i * 0.07, f, 1.3, 0.16)); for (const f of [C5 / 2, C5, E5, G5]) horn(c, 0.66, f, 1.4, 0.12); strike(c, 'sine', 0.66, 110, 50, 0.6, 0.4, 0.002); }],
  // 보스: 북 두 번과 낮은 뿔피리. 지역 보스는 더 낮고 길다
  boss: [1.1, (c) => { for (const t of [0, 0.2]) { strike(c, 'sine', t, 130, 48, 0.3, 0.6, 0.002); hiss(c, 'lowpass', t, 700, 160, 0.7, 0.16, 0.35, 0.002, t); } for (const f of [147, 220]) horn(c, 0.22, f, 0.8, 0.2); }],
  lord: [1.9, (c) => { for (const t of [0, 0.24, 0.48]) { strike(c, 'sine', t, 110, 36, 0.45, 0.65, 0.002); hiss(c, 'lowpass', t, 900, 120, 0.7, 0.3, 0.4, 0.002, t); } for (const f of [110, 165, 220, 261.6]) horn(c, 0.5, f, 1.35, 0.15); hiss(c, 'lowpass', 0.5, 300, 900, 1, 1.2, 0.15, 0.3, 0.6); }],
  tap: [0.07, (c) => { strike(c, 'triangle', 0, 520, 380, 0.05, 0.4, 0.001); hiss(c, 'lowpass', 0, 1500, 600, 0.8, 0.025, 0.3, 0.001, 0.4); }],   // 나무 버튼
};
export async function bake(name) { const [sec, draw] = TONES[name], ctx = new OfflineAudioContext(1, Math.ceil(sec * RATE), RATE); draw({ ctx, noise: noise(ctx) }); return ctx.startRendering(); }   // 한 번 만들어 두고 되풀이해 튼다
