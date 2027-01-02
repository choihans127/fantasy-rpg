// 스킬 소리의 재료: 불, 얼음, 바위, 짐승의 울음, 악기 … 스킬마다 무엇을 언제 겹칠지는 js/skillsound.js에 적는다.
// 재료 하나는 (c, t 시작, p 높이에 곱하는 값, l 길이에 곱하는 값). 크기는 저마다 비슷하게 맞춰 둔다. 튀는 공처럼 들리지 않게, 때리는 것은 음이 아니라 잡음으로 만든다
import { RATE, noise, fade, slide, strike as S, hiss as H, bell, horn } from './tones.js';
const lot = (c, n, d, fn) => { for (let i = 0; i < n; i++) fn(d * (i + c.r()) / n, i); };   // 흩어진 알갱이 n개
// 크기가 1초에 hz번 떨리는 자리. 여기에 넣은 소리는 함께 떨린다
function shake(c, t, d, hz, deep = 0.8, type = 'sine') { const m = c.ctx.createGain(), o = c.ctx.createOscillator(), k = c.ctx.createGain(); m.gain.value = 1 - deep / 2; k.gain.value = deep / 2; o.type = type; o.frequency.value = hz; o.connect(k); k.connect(m.gain); m.connect(c.out); o.start(t); o.stop(t + d + 0.05); return { ...c, out: m }; }
// 목소리: 톱니 음을 입 모양(F: 두드러지는 높이들)으로 거른다. pts: [[그때까지의 몫 0~1, 높이(Hz)] …], rough: 거친 정도
function voice(c, t, pts, d, v, F, { rough = 0, hz = 28, at = 0.05, type = 'sawtooth' } = {}) {
  const o = c.ctx.createOscillator(), g = c.ctx.createGain(); o.type = type; o.frequency.setValueAtTime(pts[0][1], t); for (const [k, f] of pts.slice(1)) o.frequency.linearRampToValueAtTime(f, t + d * k);
  if (rough) { const l = c.ctx.createOscillator(), a = c.ctx.createGain(); l.frequency.value = hz; a.gain.value = pts[0][1] * rough; l.connect(a); a.connect(o.frequency); l.start(t); l.stop(t + d); }
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.setValueAtTime(v, t + d * 0.6); g.gain.linearRampToValueAtTime(0, t + d); g.connect(c.out);
  for (const f of F) { const b = c.ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 3.5; o.connect(b); b.connect(g); } o.start(t); o.stop(t + d);
}
// 몸통: hold초 동안 버티다가 tau초씩 천천히 사라지는 잡음. 무거운 것은 때리는 순간이 아니라 이 몸통이 길어야 무겁게 들린다
function B(c, type, t, a, b, q, v, hold, tau, from = 0) {
  const s = c.ctx.createBufferSource(), f = c.ctx.createBiquadFilter(), g = c.ctx.createGain(), d = hold + tau * 5; s.buffer = c.noise; s.loop = true; f.type = type; f.Q.value = q; slide(f.frequency, t, hold + tau * 2, a, b);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.003); g.gain.setTargetAtTime(0, t + hold, tau); s.connect(f); f.connect(g); g.connect(c.out); s.start(t, (from + c.take * 0.137) % 0.9); s.stop(t + d);
}
// 눌러 찌그러뜨리는 자리: 휴대폰이 못 내는 낮은 소리에서 들리는 배음이 생긴다
let bend = null;
function drive(c, k = 3) { const w = c.ctx.createWaveShaper(), g = c.ctx.createGain(); if (!bend) { bend = new Float32Array(1025); for (let i = 0; i < 1025; i++) bend[i] = Math.tanh((i / 512 - 1) * 4); } w.curve = bend; g.gain.value = k / 4; g.connect(w); w.connect(c.out); return { ...c, out: g }; }
// 쇠: 서로 어긋난 높이의 울림. 맑은 음이 되지 않는다
const metal = (c, t, f, d, v) => { for (const [k, a] of [[1, 1], [2.76, 0.7], [4.07, 0.5], [5.4, 0.5], [8.93, 0.3]]) S(c, 'sine', t, f * k, f * k * 0.995, d / k ** 0.5, v * a, 0.001); };
// 쇠붙이의 울림: 큰 것일수록 f를 낮게, d를 길게. 높이가 촘촘히 어긋난 여러 울림이 서로 떨리고 거친 잡음이 함께 울려, 맑은 "팅" 소리가 되지 않는다. at: 차오르는 시간
const PLATE = [1, 1.34, 1.71, 2.18, 2.63, 3.27, 3.91, 4.66, 5.58, 6.7];
function steel(c, t, f, d, v, at = 0.002) { PLATE.forEach((k, i) => { const h = f * k * (0.985 + 0.03 * c.r()), e = at + d / k ** 0.45, a = v / (1 + i * 0.14); if (h > 9000) return; for (const x of [0.994, 1.006]) S(c, 'sine', t, h * x, h * x * 0.997, e, a * 0.34, at); H(c, 'bandpass', t, h, h, 20, e * 0.85, a * 3.8, at, c.r() * 0.8); }); }
const soft = (c, t, f, d, v, at = 0.09) => { for (const k of [0.997, 1.003]) S(c, 'sine', t, f * k, f * k, d, v, at); };   // 천천히 떠오르는 부드러운 음
const pluck = (c, t, f, d, v) => { S(c, 'sawtooth', t, f, f, d * 0.3, v * 0.3, 0.002); S(c, 'triangle', t, f, f, d, v, 0.002); S(c, 'sine', t, f * 2, f * 2, d * 0.5, v * 0.4, 0.002); };   // 뜯는 줄
const bloop = (c, t, f, v = 0.4) => S(c, 'sine', t, f, f * 1.9, 0.07, v, 0.008);   // 물방울
const scale = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784, 880, 1046.5];   // 다섯 음 가락
const run = (c, t, list, gap, fn) => list.forEach((n, i) => fn(t + i * gap, scale[n]));

export const VOICES = {
  /* 때리기와 베기 */
  punch: (c, t, p) => { H(c, 'bandpass', t, 620 * p, 340 * p, 0.5, 0.09, 1.9, 0.001, 0.3); H(c, 'lowpass', t, 280 * p, 150 * p, 0.5, 0.13, 1.6, 0.001, 0.5); },
  bang: (c, t, p, l) => { H(c, 'highpass', t, 1600 * p, 1600 * p, 0.5, 0.015, 0.4, 0.0005, 0.7); H(c, 'bandpass', t, 480 * p, 240 * p, 0.5, 0.16 * l, 2, 0.001, 0.3); H(c, 'lowpass', t, 240 * p, 90 * p, 0.5, 0.3 * l, 2, 0.001, 0.1); },
  stomp: (c, t, p, l) => { const q = Math.sqrt(p), k = drive(c, 2); H(c, 'bandpass', t, 900 * q, 380 * q, 0.5, 0.1, 1.5, 0.001, 0.6); B(k, 'lowpass', t, 520 * q, 130 * q, 0.6, 1.5, 0.05 * l, 0.1 * l, 0.2); B(k, 'bandpass', t, 400 * q, 240 * q, 0.7, 0.8, 0.05 * l, 0.09 * l, 0.5); },
  cut: (c, t, p) => { H(c, 'bandpass', t, 5600 * p, 1900 * p, 0.6, 0.13, 0.7, 0.006, 0.12); H(c, 'bandpass', t + 0.02, 760 * p, 420 * p, 0.5, 0.08, 1.4, 0.001, 0.3); },
  slit: (c, t, p) => H(c, 'bandpass', t, 7200 * p, 3600 * p, 0.8, 0.09, 1, 0.003, 0.4),   // 가볍고 날카롭게
  swing: (c, t, p, l) => H(c, 'bandpass', t, 500 * p, 2400 * p, 1, 0.28 * l, 1.3, 0.09 * l, 0.2),   // 크게 휘두르는 바람
  stab: (c, t, p) => { H(c, 'highpass', t, 3200 * p, 5200 * p, 0.6, 0.05, 0.6, 0.008, 0.5); H(c, 'bandpass', t + 0.03, 900 * p, 500 * p, 0.6, 0.06, 1.6, 0.001, 0.1); },
  rip: (c, t, p, l) => { const k = shake(c, t, 0.24 * l, 55 * p, 0.95, 'square'); H(k, 'bandpass', t, 2200 * p, 3800 * p, 0.7, 0.26 * l, 1.3, 0.02, 0.3); },   // 찢기
  gore: (c, t, p) => { H(c, 'lowpass', t, 1500 * p, 260 * p, 1.5, 0.16, 1.1, 0.004, 0.6); lot(c, 4, 0.14, (x) => H(c, 'bandpass', t + x, 700 * p, 380 * p, 2, 0.05, 1, 0.004, c.r() * 0.8)); },   // 젖은 살과 피
  claw: (c, t, p) => { for (let i = 0; i < 3; i++) H(c, 'bandpass', t + i * 0.022, 4200 * p, 1500 * p, 0.8, 0.1, 0.8, 0.003, i * 0.25); },
  mace: (c, t, p) => { H(c, 'highpass', t, 1700 * p, 1700, 0.5, 0.012, 0.4, 0.0005, 0.7); H(c, 'bandpass', t, 470 * p, 250 * p, 0.5, 0.13, 2.1, 0.001, 0.3); H(c, 'lowpass', t, 240 * p, 120 * p, 0.5, 0.19, 2, 0.001, 0.5); metal(c, t, 330 * p, 0.09, 0.05); },   // 쇠몽둥이
  maul: (c, t, p) => { H(c, 'highpass', t, 1300 * p, 1000, 0.5, 0.018, 0.5, 0.0005, 0.7); H(c, 'bandpass', t, 400 * p, 190 * p, 0.45, 0.17, 2.5, 0.001, 0.3); H(c, 'lowpass', t, 260 * p, 80 * p, 0.6, 0.3, 2.8, 0.002, 0.5); H(c, 'bandpass', t + 0.028, 560 * p, 260 * p, 0.5, 0.15, 1.5, 0.002, 0.1); },   // 큰 망치: 닿고, 짓눌린다
  clang: (c, t, p, l) => { metal(c, t, 410 * p, 0.42 * l, 0.16); H(c, 'highpass', t, 2600, 4200, 0.5, 0.03, 0.5, 0.0005, 0.2); H(c, 'bandpass', t, 620 * p, 380 * p, 0.5, 0.08, 1.1, 0.001, 0.5); },
  blades: (c, t, p, l) => lot(c, 6, 0.3 * l, (x) => { metal(c, t + x, (900 + 900 * c.r()) * p, 0.1, 0.05); H(c, 'bandpass', t + x, 5200 * p, 2600 * p, 0.8, 0.07, 0.5, 0.002, c.r() * 0.8); }),   // 수많은 칼날
  chain: (c, t, p, l) => lot(c, 13, 0.45 * l, (x) => { metal(c, t + x, (1100 + 700 * c.r()) * p, 0.06, 0.07); H(c, 'bandpass', t + x, 3800 * p, 3000 * p, 1, 0.025, 0.5, 0.001, c.r() * 0.8); }),
  /* 터짐, 무너짐 */
  // 가장 큰 것: 운석, 성, 산이 떨어진다. 갈라지는 소리, 짓누르는 몸통, 한 번 더 내려앉는 소리, 흩어지는 잔해가 이어진다
  crash: (c, t, p, l) => {
    const q = Math.sqrt(p), k = drive(c, 2.6); H(c, 'highpass', t, 1700, 900, 0.5, 0.06, 1.1, 0.0005, 0.2); H(c, 'bandpass', t, 900 * q, 320 * q, 0.5, 0.16, 2.6, 0.0008, 0.5);
    B(k, 'lowpass', t, 900 * q, 200 * q, 0.6, 1.5, 0.18 * l, 0.22 * l, 0.1); B(k, 'bandpass', t, 430 * q, 230 * q, 0.6, 1.3, 0.22 * l, 0.27 * l, 0.6);
    B(k, 'bandpass', t + 0.11 * l, 520 * q, 260 * q, 0.5, 1.2, 0.12 * l, 0.24 * l, 0.35); B(c, 'lowpass', t + 0.05, 1500 * q, 350, 0.4, 0.35, 0.25 * l, 0.28 * l, 0.8);
    lot(c, 20, 0.85 * l, (x) => H(c, 'bandpass', t + 0.14 + x, (380 + 900 * c.r()) * q, 300 * q, 0.9, 0.06 + 0.08 * c.r(), 1.5 * (1 - x / (1.05 * l)) * (0.4 + c.r()), 0.001, c.r() * 0.8));
  },
  boom: (c, t, p, l) => { const q = Math.sqrt(p), k = drive(c, 2); H(c, 'highpass', t, 2200, 1200, 0.5, 0.05, 0.6, 0.001, 0.45); H(c, 'bandpass', t, 800 * q, 330 * q, 0.5, 0.13, 1.6, 0.001, 0.2); B(k, 'lowpass', t, 1100 * q, 190 * q, 0.6, 1.1, 0.07 * l, 0.13 * l, 0.1); B(k, 'bandpass', t, 460 * q, 240 * q, 0.6, 0.9, 0.09 * l, 0.15 * l, 0.6); },
  burst: (c, t, p) => { H(c, 'bandpass', t, 1500 * p, 420 * p, 0.5, 0.2, 1.7, 0.002, 0.2); H(c, 'lowpass', t, 500 * p, 120 * p, 0.5, 0.25, 1.3, 0.002, 0.7); },
  pop: (c, t, p) => { H(c, 'bandpass', t, 1100 * p, 500 * p, 0.7, 0.07, 1.9, 0.001, 0.2); H(c, 'highpass', t, 3000, 3000, 0.5, 0.02, 0.4, 0.0005, 0.6); },
  rumble: (c, t, p, l) => { const k = shake(c, t, 1 * l, 13 * p, 0.6); H(k, 'lowpass', t, 260 * p, 120 * p, 0.7, 1 * l, 2.4, 0.12 * l, 0.3); H(k, 'bandpass', t, 420 * p, 240 * p, 0.7, 0.8 * l, 0.9, 0.1 * l, 0.5); },
  rock: (c, t, p, l) => { H(c, 'lowpass', t, 700 * p, 120 * p, 0.5, 0.3 * l, 1.6, 0.002, 0.4); lot(c, 9, 0.32 * l, (x) => H(c, 'bandpass', t + x, (500 + 900 * c.r()) * p, 300 * p, 1, 0.06 + 0.05 * c.r(), 1.2 * (1 - x), 0.001, c.r() * 0.8)); },
  crumble: (c, t, p, l) => { H(c, 'lowpass', t, 600 * p, 140 * p, 0.5, 0.9 * l, 1.1, 0.03, 0.2); lot(c, 24, 0.9 * l, (x) => H(c, 'bandpass', t + x, (350 + 1100 * c.r()) * p, 260 * p, 1, 0.05 + 0.08 * c.r(), 1.2 * c.r() + 0.3, 0.001, c.r() * 0.8)); },
  rise: (c, t, p, l) => { const k = shake(c, t, 0.5 * l, 24, 0.7); H(k, 'bandpass', t, 240 * p, 900 * p, 0.7, 0.5 * l, 1.8, 0.16 * l, 0.2); H(c, 'lowpass', t, 160, 420 * p, 0.7, 0.5 * l, 1.6, 0.14 * l, 0.6); },   // 땅을 뚫고 솟기
  iron: (c, t, p, l) => lot(c, 4, 0.26 * l, (x, i) => { steel(c, t + x, (200 + 45 * i) * p, 0.34, 0.14); H(c, 'bandpass', t + x, 700 * p, 400 * p, 0.6, 0.06, 1.3, 0.001, c.r() * 0.8); }),   // 차례로 솟는 쇠기둥
  drop: (c, t, p, l) => { H(c, 'bandpass', t, 420 * p, 1700 * p, 1, 0.68 * l, 1.3, 0.56 * l, 0.2); H(c, 'lowpass', t, 200, 500 * p, 0.7, 0.66 * l, 0.8, 0.56 * l, 0.5); },   // 위에서 점점 빨라지며 떨어지는 바람. 0.6초에 닿는다
  /* 물체: 무기와 성. 나타나는 것이 무엇인지 들리게 한다. 떨어지는 동안(뽑히는 쇠, 끌리는 돌)이나 부딪힌 뒤의 여운에 그 물체의 소리를 두면 폭발에 묻히지 않는다 */
  draw: (c, t, p, l) => { const k = shake(c, t, 0.42 * l, 74, 0.5, 'triangle'); H(k, 'bandpass', t, 1700 * p, 5200 * p, 1.1, 0.4 * l, 1.5, 0.2 * l, 0.2); steel(c, t + 0.1 * l, 640 * p, 0.5 * l, 0.07, 0.16 * l); },   // 스르릉 뽑히는 칼
  sword: (c, t, p, l) => { H(c, 'highpass', t, 3000, 4600, 0.5, 0.03, 0.6, 0.0005, 0.2); H(c, 'bandpass', t, 900 * p, 480 * p, 0.5, 0.08, 1.8, 0.001, 0.5); steel(c, t, 520 * p, 0.65 * l, 0.15); },   // 챙: 칼이 꽂히거나 부딪힌다
  great: (c, t, p, l) => { const k = drive(c, 2); H(c, 'highpass', t, 2200, 1500, 0.5, 0.05, 0.8, 0.0005, 0.3); B(k, 'bandpass', t, 620 * p, 300 * p, 0.6, 1.3, 0.05, 0.09, 0.2); steel(c, t, 250 * p, 2.3 * l, 0.42); steel(c, t + 0.05, 395 * p, 1.5 * l, 0.16); },   // 쩌엉: 하늘만 한 칼이나 닻
  spear: (c, t, p, l) => { H(c, 'bandpass', t, 1300 * p, 4200 * p, 1.2, 0.06, 0.9, 0.03, 0.4); H(c, 'bandpass', t + 0.045, 860 * p, 480 * p, 0.6, 0.07, 2.2, 0.0008, 0.1); const k = shake(c, t + 0.06, 0.32 * l, 31, 1); H(k, 'bandpass', t + 0.06, 640 * p, 560 * p, 5, 0.32 * l, 3.6, 0.004, 0.6); steel(k, t + 0.06, 760 * p, 0.26 * l, 0.05); },   // 푹 꽂히고 자루가 부르르 떤다
  axe: (c, t, p, l) => { const k = drive(c, 2.4); H(c, 'highpass', t, 1500, 1000, 0.5, 0.035, 1.1, 0.0005, 0.2); H(c, 'bandpass', t, 760 * p, 260 * p, 0.6, 0.13, 2.6, 0.0008, 0.5); B(k, 'bandpass', t, 420 * p, 230 * p, 0.7, 1.2, 0.05 * l, 0.1 * l, 0.3); steel(c, t, 310 * p, 0.6 * l, 0.24); lot(c, 7, 0.22 * l, (x) => H(c, 'bandpass', t + 0.05 + x, (700 + 700 * c.r()) * p, 420 * p, 2.5, 0.035, 1.9, 0.0006, c.r() * 0.8)); },   // 쩍: 찍히고 갈라진다
  hammer: (c, t, p, l) => { const k = drive(c, 2.8); H(c, 'highpass', t, 1300, 900, 0.5, 0.025, 0.7, 0.0005, 0.7); H(c, 'bandpass', t, 420 * p, 210 * p, 0.5, 0.16, 2.8, 0.001, 0.3); B(k, 'lowpass', t, 640 * p, 160 * p, 0.6, 1.3, 0.07 * l, 0.1 * l, 0.1); steel(c, t, 205 * p, 0.95 * l, 0.36); },   // 쾅 짓누르는 쇳덩이
  shield: (c, t, p, l) => { H(c, 'bandpass', t, 1500 * p, 700 * p, 0.6, 0.04, 1.3, 0.0006, 0.4); B(c, 'bandpass', t, 560 * p, 380 * p, 0.8, 1.9, 0.03, 0.06, 0.2); steel(c, t, 300 * p, 0.85 * l, 0.26); steel(c, t + 0.012, 353 * p, 0.55 * l, 0.13); },   // 텅: 넓은 쇠판
  grind: (c, t, p, l) => { const k = shake(c, t, 0.62 * l, 19, 0.7, 'triangle'), m = shake(k, t, 0.62 * l, 43, 0.6, 'square'); H(m, 'bandpass', t, 360 * p, 620 * p, 0.9, 0.62 * l, 3, 0.1 * l, 0.1); H(m, 'bandpass', t, 1150 * p, 1500 * p, 1.4, 0.58 * l, 1.3, 0.12 * l, 0.5); },   // 드르륵 끌리는 돌
  slab: (c, t, p, l) => { const k = drive(c, 2.2); H(c, 'bandpass', t, 1700 * p, 1100 * p, 1.4, 0.022, 2.2, 0.0005, 0.6); H(c, 'bandpass', t, 560 * p, 290 * p, 0.7, 0.13, 2.4, 0.0008, 0.3); B(k, 'lowpass', t, 560 * p, 170 * p, 0.6, 1.2, 0.04 * l, 0.08 * l, 0.2); lot(c, 5, 0.16 * l, (x) => H(c, 'bandpass', t + 0.05 + x, (900 + 900 * c.r()) * p, 700 * p, 1.6, 0.025, 0.9, 0.0006, c.r() * 0.8)); },   // 쿵 놓이는 큰 돌
  wall: (c, t, p, l) => { VOICES.grind(c, t, p, 0.8 * l); [0.1, 0.22, 0.34].forEach((x, i) => VOICES.slab(c, t + x * l, p * (1.15 - 0.14 * i), 1)); },   // 드르륵 솟으며 한 층씩 쌓이는 벽
  gate: (c, t, p, l) => { const k = drive(c, 2); VOICES.chain(c, t, 0.7 * p, 0.45 * l); const x = t + 0.17 * l; H(c, 'bandpass', x, 700 * p, 300 * p, 0.6, 0.12, 2.6, 0.0008, 0.3); B(k, 'bandpass', x, 400 * p, 260 * p, 0.8, 1.2, 0.05, 0.1, 0.6); steel(c, x, 170 * p, 1.3 * l, 0.34); },   // 철커덩 내려오는 쇠창살 문
  castle: (c, t, p, l) => { VOICES.grind(c, t, 0.85 * p, 1.1 * l); [0, 0.13, 0.25, 0.36, 0.5].forEach((x, i) => VOICES.slab(c, t + x * l, p * (1.1 - 0.1 * i), 1 + 0.25 * i)); H(c, 'lowpass', t + 0.5 * l, 700 * p, 240, 0.5, 0.7 * l, 1.3, 0.005, 0.7); },   // 성이 층층이 들어앉는다
  lid: (c, t, p, l) => { VOICES.grind(c, t, 1.1 * p, 0.45 * l); const x = t + 0.25 * l; H(c, 'bandpass', x, 400 * p, 330 * p, 3, 0.16, 5, 0.001, 0.2); H(c, 'bandpass', x, 900 * p, 760 * p, 3, 0.07, 2.4, 0.0008, 0.5); H(c, 'bandpass', x + 0.07, 430 * p, 350 * p, 3, 0.1, 2, 0.001, 0.6); },   // 관 뚜껑이 끌리다 덜컥 닫힌다
  /* 불 */
  flare: (c, t, p, l) => { H(c, 'lowpass', t, 220 * p, 1800 * p, 0.7, 0.45 * l, 1.5, 0.07, 0.1); H(c, 'bandpass', t, 500 * p, 300 * p, 0.6, 0.4 * l, 1, 0.05, 0.6); },   // 화르륵 붙는 불
  fire: (c, t, p, l) => { const k = shake(c, t, 0.95 * l, 15, 0.55), m = shake(k, t, 0.95 * l, 23, 0.4); H(m, 'bandpass', t, 380 * p, 750 * p, 0.5, 0.95 * l, 1.7, 0.1, 0.2); H(m, 'lowpass', t, 300 * p, 160 * p, 0.6, 0.9 * l, 1.3, 0.08, 0.7); },
  crackle: (c, t, p, l) => lot(c, 26, 0.75 * l, (x) => H(c, 'bandpass', t + x, (1800 + 3200 * c.r()) * p, 1800 * p, 1.2, 0.012 + 0.02 * c.r(), 1.3 * c.r() + 0.2, 0.0005, c.r() * 0.8)),
  lava: (c, t, p, l) => { H(c, 'lowpass', t, 380 * p, 900 * p, 1, 0.8 * l, 1.5, 0.1, 0.3); lot(c, 8, 0.6 * l, (x) => bloop(c, t + x, (110 + 130 * c.r()) * p, 0.35)); },
  /* 얼음 */
  ice: (c, t, p, l) => { H(c, 'highpass', t, 3800 * p, 6000, 0.6, 0.06, 0.6, 0.0005, 0.3); H(c, 'bandpass', t, 1300 * p, 700, 0.5, 0.07, 1, 0.001, 0.6); lot(c, 15, 0.3 * l, (x) => { const f = (2600 + 4600 * c.r()) * p; S(c, 'sine', t + x, f, f * 0.98, 0.03 + 0.06 * c.r(), 0.11 * (1.1 - x), 0.0006); }); },   // 와장창
  freeze: (c, t, p, l) => { lot(c, 22, 0.36 * l, (x) => H(c, 'bandpass', t + x * (1.6 - x), (2400 + 3000 * c.r()) * p, 2400 * p, 3, 0.02, 1.1, 0.0006, c.r() * 0.8)); H(c, 'bandpass', t, 2600 * p, 6400 * p, 1.5, 0.45 * l, 0.5, 0.2 * l, 0.1); },   // 쩌저적 얼어붙기
  frost: (c, t, p, l) => { const k = shake(c, t, 1 * l, 5, 0.5); H(k, 'bandpass', t, 1500 * p, 2600 * p, 2.5, 1 * l, 1.1, 0.25 * l, 0.4); H(k, 'highpass', t, 5000, 5000, 0.5, 0.9 * l, 0.16, 0.25 * l, 0.1); },   // 눈보라
  snow: (c, t, p, l) => { H(c, 'lowpass', t, 1300 * p, 400 * p, 0.5, 0.35 * l, 1, 0.03, 0.2); lot(c, 8, 0.2 * l, (x) => H(c, 'bandpass', t + x, 2200 * p, 1600 * p, 1, 0.03, 0.5, 0.002, c.r() * 0.8)); },
  spikes: (c, t, p, l) => lot(c, 7, 0.24 * l, (x, i) => { H(c, 'bandpass', t + x, (1500 + 260 * i) * p, 3200 * p, 1.2, 0.07, 1, 0.01, c.r() * 0.8); S(c, 'sine', t + x + 0.02, (2300 + 420 * i) * p, 2300 * p, 0.06, 0.06, 0.001); }),   // 차례로 돋는 얼음
  /* 번개 */
  zap: (c, t, p, l) => { const k = shake(c, t, 0.3 * l, 62 * p, 1, 'square'), m = shake(k, t, 0.3 * l, 97 * p, 0.7, 'square'); H(m, 'bandpass', t, 4200 * p, 1700 * p, 0.6, 0.3 * l, 2, 0.002, 0.3); H(c, 'highpass', t, 4000, 2500, 0.5, 0.035, 0.7, 0.0005, 0.6); },
  buzz: (c, t, p, l) => { const k = shake(c, t, 0.7 * l, 50 * p, 1, 'square'); H(k, 'bandpass', t, 2600 * p, 3000 * p, 1, 0.7 * l, 1.2, 0.05, 0.1); S(k, 'sawtooth', t, 100 * p, 100 * p, 0.6 * l, 0.12, 0.04); },   // 지지직
  thunder: (c, t, p, l) => { const k = drive(c, 2), m = shake(k, t, 1.1 * l, 9, 0.6); H(c, 'highpass', t, 1800, 900, 0.5, 0.09, 1.3, 0.0005, 0.2); H(c, 'lowpass', t, 3200 * p, 260 * p, 0.6, 0.3, 1.6, 0.001, 0.6); B(m, 'lowpass', t + 0.03, 950 * p, 240, 0.6, 1.2, 0.2 * l, 0.18 * l, 0.3); B(m, 'bandpass', t + 0.16 * l, 480 * p, 260, 0.6, 1, 0.12 * l, 0.16 * l, 0.7); },
  /* 바람 */
  gust: (c, t, p, l) => { H(c, 'bandpass', t, 600 * p, 1700 * p, 0.9, 0.34 * l, 1.5, 0.09 * l, 0.3); },
  wind: (c, t, p, l) => { H(c, 'bandpass', t, 420 * p, 1100 * p, 1.3, 1 * l, 1.5, 0.3 * l, 0.2); H(c, 'bandpass', t + 0.1, 1600 * p, 800 * p, 1.5, 0.8 * l, 0.6, 0.25 * l, 0.6); },
  whirl: (c, t, p, l) => { const k = shake(c, t, 1.2 * l, 6.5 * p, 0.85); H(k, 'bandpass', t, 600 * p, 1300 * p, 1.2, 1.2 * l, 1.9, 0.2 * l, 0.2); H(k, 'lowpass', t, 300 * p, 500 * p, 0.7, 1.1 * l, 1, 0.2 * l, 0.5); },   // 도는 바람
  breath: (c, t, p, l) => { H(c, 'bandpass', t, 700 * p, 1200 * p, 1, 0.5 * l, 0.9, 0.22 * l, 0.2); H(c, 'bandpass', t + 0.4 * l, 1100 * p, 480 * p, 1, 0.7 * l, 1, 0.12 * l, 0.6); },
  cloud: (c, t, p, l) => { H(c, 'lowpass', t, 500 * p, 900 * p, 0.5, 0.5 * l, 1.8, 0.1 * l, 0.4); },   // 뭉게뭉게 부딪치는 구름
  /* 물 */
  splash: (c, t, p, l) => { H(c, 'lowpass', t, 3600 * p, 500 * p, 0.6, 0.45 * l, 1.2, 0.006, 0.7); H(c, 'highpass', t + 0.03, 3000 * p, 4200, 0.5, 0.3 * l, 0.25, 0.03, 0.2); lot(c, 7, 0.3 * l, (x) => bloop(c, t + 0.05 + x, (380 + 500 * c.r()) * p, 0.16)); },
  drops: (c, t, p, l) => lot(c, 9, 0.5 * l, (x) => bloop(c, t + x, (600 + 800 * c.r()) * p, 0.25)),
  wave: (c, t, p, l) => { H(c, 'lowpass', t, 380 * p, 2400 * p, 0.6, 1.3 * l, 1.3, 0.3 * l, 0.1); H(c, 'highpass', t + 0.3 * l, 2600 * p, 1800, 0.5, 0.9 * l, 0.35, 0.06, 0.5); H(c, 'lowpass', t, 180, 320 * p, 0.6, 1 * l, 1.4, 0.28 * l, 0.7); },
  bubble: (c, t, p, l) => lot(c, 8, 0.4 * l, (x) => bloop(c, t + x, (260 + 500 * x / l) * p, 0.34)),
  gas: (c, t, p, l) => { H(c, 'highpass', t, 2600 * p, 1800 * p, 0.6, 0.9 * l, 0.5, 0.08, 0.3); H(c, 'bandpass', t, 900 * p, 600 * p, 1, 0.8 * l, 0.6, 0.1, 0.6); },   // 새어 나오는 독
  /* 활 */
  bow: (c, t, p) => { H(c, 'bandpass', t, 420 * p, 260 * p, 1.2, 0.09, 2, 0.001, 0.2); H(c, 'bandpass', t + 0.01, 3600 * p, 1600 * p, 0.9, 0.2, 0.9, 0.012, 0.5); },   // 시위를 놓고 화살이 나는 소리
  arrow: (c, t, p) => { H(c, 'bandpass', t, 4200 * p, 2400 * p, 1.5, 0.1, 0.6, 0.02, c.r() * 0.8); H(c, 'bandpass', t + 0.03, 820 * p, 520 * p, 0.8, 0.06, 1.8, 0.0008, 0.3); },   // 날아와 꽂힘
  volley: (c, t, p, l) => lot(c, 9, 0.32 * l, (x) => VOICES.arrow(c, t + x, p * (0.85 + 0.4 * c.r()))),
  /* 어둠, 혼령 */
  dark: (c, t, p, l) => { H(c, 'lowpass', t, 140 * p, 900 * p, 1.2, 0.6 * l, 1.9, 0.3 * l, 0.3); voice(c, t, [[0, 92 * p], [1, 66 * p]], 0.7 * l, 0.6, [340, 720], { rough: 0.05, at: 0.2 * l }); },
  void: (c, t, p, l) => { H(c, 'bandpass', t, 3200 * p, 180 * p, 1.4, 0.55 * l, 1.9, 0.26 * l, 0.5); },   // 빨려 들기
  shade: (c, t, p, l) => { H(c, 'bandpass', t, 1400 * p, 320 * p, 0.9, 0.3 * l, 1.4, 0.03, 0.4); H(c, 'bandpass', t, 300 * p, 900 * p, 1, 0.3 * l, 0.8, 0.12 * l, 0.1); },   // 스르륵 숨거나 옮겨 가기
  ghost: (c, t, p, l) => { voice(c, t, [[0, 420 * p], [0.4, 560 * p], [1, 300 * p]], 0.8 * l, 0.28, [600 * p, 1100 * p], { rough: 0.025, hz: 6, at: 0.2 * l, type: 'triangle' }); H(c, 'bandpass', t, 900 * p, 600 * p, 3, 0.9 * l, 1, 0.25 * l, 0.2); },
  /* 빛 */
  holy: (c, t, p, l) => { [1, 1.26, 1.5, 2].forEach((k, i) => soft(c, t + i * 0.02, 784 * k * p, 1.1 * l, 0.07)); H(c, 'highpass', t, 5000, 7000, 0.5, 0.6 * l, 0.12, 0.1, 0.3); },
  beam: (c, t, p, l) => { H(c, 'bandpass', t, 1800 * p, 4800 * p, 0.8, 0.55 * l, 0.9, 0.04, 0.2); H(c, 'lowpass', t, 500 * p, 260 * p, 0.6, 0.4 * l, 1.2, 0.004, 0.5); soft(c, t, 1046 * p, 0.6 * l, 0.06, 0.03); soft(c, t, 1568 * p, 0.5 * l, 0.05, 0.03); },   // 내리쬐는 빛기둥
  star: (c, t, p, l) => lot(c, 7, 0.45 * l, (x) => soft(c, t + x, (1900 + 2200 * c.r()) * p, 0.25, 0.06, 0.012)),   // 반짝임
  choir: (c, t, p, l) => { for (const f of [261.6, 329.6, 392, 523.3]) voice(c, t, [[0, f * p], [1, f * p]], 1.1 * l, 0.09, [650, 1080, 2600], { rough: 0.006, hz: 5.5, at: 0.2 * l }); },
  ward: (c, t, p, l) => { H(c, 'bandpass', t, 500 * p, 1500 * p, 1, 0.5 * l, 1, 0.12, 0.2); metal(c, t + 0.1, 300 * p, 0.6 * l, 0.07); soft(c, t + 0.08, 392 * p, 0.8 * l, 0.12); soft(c, t + 0.08, 588 * p, 0.7 * l, 0.08); },   // 둘러서는 보호막
  aura: (c, t, p, l) => { H(c, 'bandpass', t, 260 * p, 1600 * p, 0.9, 0.8 * l, 1.5, 0.35 * l, 0.2); H(c, 'lowpass', t, 120, 420 * p, 0.8, 0.8 * l, 1.5, 0.3 * l, 0.5); },   // 차오르는 기운
  /* 짐승 */
  roar: (c, t, p, l) => { voice(c, t, [[0, 105 * p], [0.25, 150 * p], [1, 78 * p]], 0.85 * l, 1.1, [420 * p, 900 * p, 2100], { rough: 0.22, hz: 31, at: 0.07 }); H(c, 'bandpass', t, 900 * p, 420 * p, 0.7, 0.8 * l, 1, 0.07, 0.3); },
  growl: (c, t, p, l) => { voice(c, t, [[0, 82 * p], [1, 66 * p]], 0.45 * l, 1, [350 * p, 760 * p], { rough: 0.3, hz: 24, at: 0.04 }); H(c, 'bandpass', t, 600 * p, 360 * p, 0.8, 0.4 * l, 0.7, 0.04, 0.6); },
  howl: (c, t, p, l) => voice(c, t, [[0, 260 * p], [0.3, 470 * p], [0.7, 450 * p], [1, 320 * p]], 1.1 * l, 0.75, [480 * p, 950 * p], { rough: 0.012, hz: 6, at: 0.12 }),
  screech: (c, t, p, l) => { voice(c, t, [[0, 1500 * p], [0.2, 1900 * p], [1, 980 * p]], 0.45 * l, 0.5, [2200 * p, 3400 * p], { rough: 0.06, hz: 42, at: 0.02 }); H(c, 'bandpass', t, 3200 * p, 2000 * p, 1, 0.3 * l, 0.4, 0.02, 0.1); },
  caw: (c, t, p) => { for (const x of [0, 0.16]) voice(c, t + x, [[0, 520 * p], [0.3, 640 * p], [1, 420 * p]], 0.14, 0.7, [1100 * p, 1900 * p], { rough: 0.2, hz: 70, at: 0.012 }); },
  tweet: (c, t, p, l) => lot(c, 6, 0.45 * l, (x) => S(c, 'sine', t + x, (2700 + 900 * c.r()) * p, (3600 + 900 * c.r()) * p, 0.07, 0.16, 0.012)),
  whale: (c, t, p, l) => { voice(c, t, [[0, 150 * p], [0.35, 330 * p], [0.6, 240 * p], [1, 120 * p]], 1.5 * l, 0.8, [300 * p, 640 * p], { rough: 0.015, hz: 5, at: 0.25 }); H(c, 'lowpass', t, 300, 500, 0.6, 1.3 * l, 0.5, 0.3, 0.2); },
  meow: (c, t, p) => voice(c, t, [[0, 480 * p], [0.35, 760 * p], [1, 380 * p]], 0.42, 0.7, [900 * p, 1700 * p], { rough: 0.05, hz: 30, at: 0.04 }),
  dragon: (c, t, p, l) => { const d = 1.05 * l; voice(c, t, [[0, 62 * p], [0.22, 118 * p], [0.55, 104 * p], [1, 54 * p]], d, 1.1, [380 * p, 820 * p, 1900 * p], { rough: 0.35, hz: 27, at: 0.09 }); voice(c, t + 0.03, [[0, 190 * p], [0.25, 330 * p], [0.6, 290 * p], [1, 150 * p]], d * 0.9, 0.5, [700 * p, 1500 * p, 2900 * p], { rough: 0.16, hz: 41, at: 0.12 }); const k = shake(c, t, d, 33, 0.6); H(k, 'bandpass', t, 500 * p, 1300 * p, 0.7, d, 1.5, 0.2 * l, 0.3); },   // 용: 굵은 목과 높은 목이 함께 울리는 포효
  coil: (c, t, p, l) => { const k = shake(c, t, 0.75 * l, 5.5 / l, 0.75); H(k, 'bandpass', t, 380 * p, 1500 * p, 1, 0.75 * l, 2, 0.14 * l, 0.1); lot(c, 30, 0.62 * l, (x, i) => H(c, 'bandpass', t + x, (1500 + 900 * Math.sin(i * 0.5)) * p, 1200 * p, 2, 0.02, 1.2 * Math.sin(Math.PI * (i + 1) / 32), 0.001, c.r() * 0.8)); },   // 긴 몸이 휘감아 지나가고 비늘이 스친다
  tiger: (c, t, p, l) => { voice(c, t, [[0, 88 * p], [0.3, 165 * p], [0.5, 150 * p], [1, 70 * p]], 0.6 * l, 1.2, [480 * p, 1050 * p, 2300], { rough: 0.3, hz: 36, at: 0.05 }); H(c, 'bandpass', t + 0.08 * l, 1300 * p, 520 * p, 0.7, 0.42 * l, 1.3, 0.05, 0.3); voice(c, t + 0.5 * l, [[0, 76 * p], [1, 58 * p]], 0.3 * l, 0.6, [340 * p, 700 * p], { rough: 0.4, hz: 22, at: 0.04 }); },   // 어흥: 터지고 그르렁거리며 잦아든다
  bite: (c, t, p) => { H(c, 'bandpass', t, 2600 * p, 1700 * p, 1.6, 0.025, 2, 0.0005, 0.2); H(c, 'bandpass', t, 620 * p, 340 * p, 0.7, 0.08, 2, 0.001, 0.5); H(c, 'bandpass', t + 0.035, 1500 * p, 700 * p, 1.2, 0.06, 1.2, 0.002, 0.7); },   // 콱 무는 이빨
  yip: (c, t, p) => { for (const [x, k] of [[0, 1], [0.13, 1.15]]) voice(c, t + x, [[0, 430 * p * k], [0.35, 700 * p * k], [1, 400 * p * k]], 0.12, 0.7, [950 * p, 1900 * p], { rough: 0.14, hz: 48, at: 0.012 }); },   // 여우
  crane: (c, t, p, l) => { for (const x of [0, 0.2]) { const k = shake(c, t + x * l, 0.22 * l, 34, 0.8); voice(k, t + x * l, [[0, 560 * p], [0.3, 720 * p], [1, 610 * p]], 0.2 * l, 0.8, [1250 * p, 2500 * p], { rough: 0.05, hz: 34, at: 0.02 }); } },   // 뚜루루 우는 두루미
  phoenix: (c, t, p, l) => { voice(c, t, [[0, 620 * p], [0.3, 1180 * p], [0.55, 1040 * p], [0.75, 1400 * p], [1, 900 * p]], 0.85 * l, 0.5, [1500 * p, 2700 * p], { rough: 0.035, hz: 13, at: 0.06 }); H(c, 'bandpass', t, 700 * p, 1900 * p, 0.8, 0.8 * l, 1, 0.2 * l, 0.3); },   // 길게 솟는 불새의 울음
  neigh: (c, t, p, l) => { voice(c, t, [[0, 500 * p], [0.2, 900 * p], [0.5, 760 * p], [1, 340 * p]], 0.7 * l, 0.8, [1000 * p, 2000 * p], { rough: 0.12, hz: 13, at: 0.04 }); H(c, 'bandpass', t + 0.5 * l, 900 * p, 500 * p, 0.8, 0.25 * l, 0.9, 0.03, 0.4); },
  turtle: (c, t, p, l) => { voice(c, t, [[0, 58 * p], [0.4, 84 * p], [1, 48 * p]], 1 * l, 1, [300 * p, 560 * p, 1100 * p], { rough: 0.2, hz: 15, at: 0.16 }); VOICES.slab(c, t, 0.8 * p, 1.4); H(c, 'bandpass', t + 0.02, 430 * p, 380 * p, 3, 0.16, 4, 0.001, 0.4); },   // 등딱지가 쿵, 느린 울음
  skitter: (c, t, p, l) => lot(c, 20, 0.5 * l, (x) => H(c, 'bandpass', t + x, (1400 + 1700 * c.r()) * p, 1300 * p, 2.5, 0.014, 2.2 * (0.4 + 0.6 * c.r()), 0.0005, c.r() * 0.8)),   // 여러 다리가 사각사각
  flap: (c, t, p, l) => { for (let i = 0; i < 3; i++) H(c, 'bandpass', t + i * 0.1 * l, 420 * p, 800 * p, 0.7, 0.12 * l, 1.6, 0.035 * l, i * 0.2); },   // 큰 날갯짓
  flock: (c, t, p, l) => lot(c, 16, 0.5 * l, (x) => H(c, 'bandpass', t + x, (900 + 1200 * c.r()) * p, 1500 * p, 0.9, 0.05, 0.9, 0.014, c.r() * 0.8)),   // 떼 지은 작은 날개
  hoof: (c, t, p, l) => { for (const x of [0, 0.09, 0.2, 0.29]) { H(c, 'bandpass', t + x * l, 620 * p, 380 * p, 1, 0.07, 1.9, 0.001, x); H(c, 'lowpass', t + x * l, 220, 110, 0.6, 0.1, 1.2, 0.001, 0.5); } },
  /* 몬스터의 울음: js/cries.js가 쓴다. 자주 나니 짧고, 통통 튀지 않게 잡음과 거친 목소리로만 만든다 */
  squish: (c, t, p, l) => { const k = shake(c, t, 0.26 * l, 17, 0.6); H(k, 'bandpass', t, 420 * p, 860 * p, 3, 0.15 * l, 3, 0.03, 0.2); H(k, 'bandpass', t + 0.1 * l, 980 * p, 460 * p, 3, 0.16 * l, 2.6, 0.02, 0.6); H(c, 'lowpass', t, 700 * p, 300 * p, 1, 0.2 * l, 0.8, 0.02, 0.4); },   // 물컹거리는 몸
  spore: (c, t, p, l) => { H(c, 'bandpass', t, 620 * p, 420 * p, 1, 0.06, 1.8, 0.004, 0.3); H(c, 'bandpass', t + 0.04, 1900 * p, 1100 * p, 0.8, 0.28 * l, 1.1, 0.04, 0.1); },   // 푸슉 뿜는 포자
  chitter: (c, t, p, l) => { const k = shake(c, t, 0.3 * l, 46, 0.95, 'square'), m = shake(k, t, 0.3 * l, 11, 0.5); H(m, 'bandpass', t, 2300 * p, 1700 * p, 2, 0.3 * l, 2.4, 0.02, 0.2); H(m, 'bandpass', t, 900 * p, 760 * p, 2, 0.26 * l, 1.2, 0.02, 0.6); },   // 찌르르 떠는 턱
  wings: (c, t, p, l) => { const k = shake(c, t, 0.34 * l, 88 * p, 0.95, 'triangle'); H(k, 'bandpass', t, 700 * p, 1100 * p, 1, 0.34 * l, 2.4, 0.07, 0.3); H(k, 'bandpass', t, 2200 * p, 2600 * p, 1.2, 0.3 * l, 0.7, 0.07, 0.6); },   // 붕 떠는 딱지날개
  snort: (c, t, p, l) => { for (const [x, k] of [[0, 1], [0.15, 0.85]]) { const m = shake(c, t + x * l, 0.14 * l, 42, 0.8); H(m, 'bandpass', t + x * l, 620 * p * k, 400 * p * k, 1.2, 0.14 * l, 2.6, 0.015, x); voice(m, t + x * l, [[0, 150 * p * k], [0.4, 190 * p * k], [1, 110 * p * k]], 0.13 * l, 0.7, [480 * p, 1150 * p], { rough: 0.3, hz: 38, at: 0.015 }); } },   // 꿀, 꿀
  cackle: (c, t, p, l) => { [1, 1.12, 0.92].forEach((k, i) => { const x = t + i * 0.1 * l; voice(c, x, [[0, 270 * p * k], [0.3, 330 * p * k], [1, 210 * p * k]], 0.09 * l, 0.8, [850 * p, 1900 * p, 2900], { rough: 0.28, hz: 54, at: 0.01 }); H(c, 'bandpass', x, 2100 * p, 1300 * p, 1, 0.05, 0.6, 0.002, i * 0.3); }); },   // 키득키득
  grunt: (c, t, p, l) => { voice(c, t, [[0, 96 * p], [0.25, 140 * p], [1, 72 * p]], 0.36 * l, 1.1, [520 * p, 1000 * p, 2200], { rough: 0.3, hz: 33, at: 0.025 }); H(c, 'bandpass', t, 800 * p, 420 * p, 0.8, 0.28 * l, 0.9, 0.02, 0.4); },   // 크어
  rattle: (c, t, p, l) => lot(c, 9, 0.3 * l, (x) => { const f = (850 + 900 * c.r()) * p; H(c, 'bandpass', t + x, f, f * 0.94, 5, 0.03, 4.5 * (0.5 + c.r() * 0.5), 0.0006, c.r() * 0.8); }),   // 달그락거리는 뼈
  moan: (c, t, p, l) => { voice(c, t, [[0, 108 * p], [0.4, 132 * p], [1, 84 * p]], 0.5 * l, 0.8, [420 * p, 780 * p], { rough: 0.06, hz: 9, at: 0.09 }); H(c, 'bandpass', t, 760 * p, 480 * p, 1.5, 0.48 * l, 1.3, 0.1, 0.2); },   // 으어
  whisper: (c, t, p, l) => { const k = shake(c, t, 0.45 * l, 9, 0.9); H(k, 'bandpass', t, 1100 * p, 1700 * p, 3, 0.45 * l, 2.2, 0.03, 0.2); H(k, 'bandpass', t, 2900 * p, 2200 * p, 2.5, 0.45 * l, 1.2, 0.03, 0.6); },   // 알아들을 수 없는 속삭임
  hissing: (c, t, p, l) => { const k = shake(c, t, 0.42 * l, 31, 0.35); H(k, 'bandpass', t, 2600 * p, 3600 * p, 0.9, 0.42 * l, 1.5, 0.06, 0.2); H(k, 'bandpass', t, 1100 * p, 900 * p, 1, 0.36 * l, 0.7, 0.05, 0.6); },   // 쉬익
  hum: (c, t, p, l) => { const k = shake(c, t, 0.46 * l, 7, 0.5); H(k, 'bandpass', t, 760 * p, 980 * p, 3, 0.46 * l, 3.4, 0.12, 0.2); H(k, 'bandpass', t, 1500 * p, 2100 * p, 2.4, 0.42 * l, 1.8, 0.14, 0.5); },   // 웅얼거리는 기운
  /* 숲 */
  leaf: (c, t, p, l) => lot(c, 18, 0.5 * l, (x) => H(c, 'bandpass', t + x, (2600 + 2600 * c.r()) * p, 3000 * p, 1, 0.03 + 0.04 * c.r(), 0.7, 0.008, c.r() * 0.8)),
  creak: (c, t, p, l) => lot(c, 15, 0.5 * l, (x) => H(c, 'bandpass', t + x, (480 + 520 * x) * p, 420 * p, 4, 0.03, 2.4, 0.001, c.r() * 0.8)),   // 나무가 뒤틀리며 자람
  petal: (c, t, p, l) => { H(c, 'bandpass', t, 1600 * p, 3000 * p, 1, 0.3 * l, 0.7, 0.1 * l, 0.3); soft(c, t + 0.06, 880 * p, 0.45 * l, 0.07, 0.05); soft(c, t + 0.11, 1318 * p, 0.45 * l, 0.05, 0.05); },   // 꽃이 피어남
  vine: (c, t, p, l) => { H(c, 'bandpass', t, 500 * p, 1500 * p, 1.5, 0.4 * l, 1.3, 0.14 * l, 0.3); VOICES.creak(c, t + 0.05, 1.3 * p, 0.7 * l); },
  /* 물감, 먹, 종이 */
  paint: (c, t, p) => { H(c, 'lowpass', t, 1900 * p, 280 * p, 1, 0.16, 1.5, 0.003, 0.3); H(c, 'bandpass', t + 0.05, 900 * p, 1500 * p, 2, 0.07, 0.8, 0.02, 0.6); bloop(c, t + 0.12, 300 * p, 0.2); bloop(c, t + 0.19, 420 * p, 0.14); },   // 철퍽
  dab: (c, t, p) => { H(c, 'lowpass', t, 1900 * p, 320 * p, 1, 0.12, 1.5, 0.002, 0.3); H(c, 'bandpass', t + 0.04, 900 * p, 1500 * p, 1.2, 0.06, 0.9, 0.015, 0.6); },   // 물감이 살짝 묻는 소리. 기본 공격에 쓴다
  brush: (c, t, p, l) => { H(c, 'lowpass', t, 1100 * p, 380 * p, 0.8, 0.07, 1.3, 0.004, 0.6); const k = shake(c, t, 0.36 * l, 29, 0.45, 'triangle'), m = shake(k, t, 0.36 * l, 67, 0.55, 'triangle'); H(m, 'bandpass', t, 1300 * p, 3300 * p, 0.9, 0.36 * l, 1.9, 0.12 * l, 0.2); H(k, 'bandpass', t, 620 * p, 820 * p, 1, 0.3 * l, 1.1, 0.08 * l, 0.7); H(c, 'bandpass', t + 0.27 * l, 2400 * p, 5200 * p, 1, 0.07, 1, 0.02, 0.4); },   // 먹을 머금은 붓: 눌러 대고, 털이 종이를 쓸고, 끝을 홱 든다
  flick: (c, t, p, l) => lot(c, 9, 0.24 * l, (x) => { const f = (700 + 1500 * c.r()) * p; H(c, 'bandpass', t + x, f, f * 0.55, 1.1, 0.03 + 0.03 * c.r(), 1.8 * (0.35 + c.r()), 0.001, c.r() * 0.8); }),   // 후두둑 튀는 먹 방울
  paper: (c, t, p, l) => { const k = shake(c, t, 0.4 * l, 21, 0.95, 'triangle'); H(k, 'bandpass', t, 2300 * p, 3000 * p, 0.8, 0.45 * l, 1.3, 0.03, 0.4); },
  page: (c, t, p) => { H(c, 'bandpass', t, 1400 * p, 4200 * p, 0.8, 0.22, 1, 0.1, 0.2); H(c, 'bandpass', t + 0.15, 900 * p, 600 * p, 0.7, 0.07, 1.6, 0.001, 0.5); },
  /* 악기 */
  note: (c, t, p) => pluck(c, t, 392 * p, 0.5, 0.35),
  strum: (c, t, p) => { [146.8, 220, 293.7].forEach((f, i) => { const x = t + i * 0.012; S(c, 'triangle', x, f * p, f * p, 0.16, 0.3, 0.003); S(c, 'sine', x, f * 2 * p, f * 2 * p, 0.07, 0.1, 0.003); H(c, 'bandpass', x, 1500 * p, 800 * p, 0.8, 0.025, 1.1, 0.0008, i * 0.3); }); },   // 손바닥으로 눌러 짧게 튕긴 줄. 자주 나니 울리지 않게
  lute: (c, t, p) => run(c, t, [0, 3, 5, 7], 0.022, (x, f) => pluck(c, x, f * p, 0.6, 0.2)),
  harp: (c, t, p, l) => run(c, t, [0, 2, 3, 5, 7, 8, 10], 0.045 * l, (x, f) => pluck(c, x, f * p, 0.5, 0.2)),
  string: (c, t, p, l) => { const k = shake(c, t, 0.6 * l, 24 * p, 0.5); S(k, 'sawtooth', t, 98 * p, 96 * p, 0.6 * l, 0.28, 0.003); S(k, 'sawtooth', t, 196 * p, 194 * p, 0.5 * l, 0.24, 0.003); S(k, 'triangle', t, 392 * p, 390 * p, 0.4 * l, 0.16, 0.003); H(c, 'bandpass', t, 1500 * p, 700 * p, 1, 0.05, 1, 0.001, 0.3); },   // 굵은 현
  brass: (c, t, p, l) => { for (const [x, f] of [[0, 261.6], [0.11, 329.6], [0.22, 392]]) voice(c, t + x * l, [[0, f * p * 0.97], [0.12, f * p], [1, f * p]], (x ? 0.5 : 0.4) * l, 0.3, [700, 1300, 2300], { at: 0.03 }); },
  call: (c, t, p, l) => { for (const f of [196, 293.7]) voice(c, t, [[0, f * p * 0.95], [0.15, f * p], [1, f * p]], 0.8 * l, 0.35, [600, 1100], { at: 0.06 }); },   // 뿔피리 한 번
  drum: (c, t, p, l) => { H(c, 'lowpass', t, 520 * p, 90 * p, 0.8, 0.35 * l, 2.6, 0.001, 0.2); H(c, 'bandpass', t, 1400 * p, 700 * p, 0.6, 0.03, 0.8, 0.0005, 0.6); },
  cymbal: (c, t, p, l) => { H(c, 'highpass', t, 4200 * p, 6000 * p, 0.5, 1 * l, 0.9, 0.001, 0.2); for (const f of [523, 811, 1327, 1971, 2963]) S(c, 'square', t, f * p, f * p, 0.5 * l, 0.03, 0.001); },
  gong: (c, t, p, l) => { for (const [k, v] of [[1, 0.4], [1.47, 0.3], [2.09, 0.3], [2.56, 0.3], [3.9, 0.26], [5.3, 0.2], [7.1, 0.12]]) S(c, 'sine', t, 104 * k * p, 102 * k * p, 1.9 * l, v * 0.6, 0.02); H(c, 'bandpass', t, 900 * p, 2200 * p, 0.7, 1 * l, 0.5, 0.15, 0.3); H(c, 'lowpass', t, 400, 120, 0.6, 0.12, 1.5, 0.001, 0.6); },
  toll: (c, t, p, l) => { for (const [k, v] of [[0.5, 0.3], [1, 0.34], [1.19, 0.22], [1.56, 0.14], [2, 0.2], [2.51, 0.1]]) S(c, 'sine', t, 262 * k * p, 262 * k * p, 1.7 * l / k ** 0.4, v, 0.003); H(c, 'bandpass', t, 1600 * p, 900 * p, 0.7, 0.04, 1, 0.0005, 0.3); },   // 큰 종
  chimes: (c, t, p, l) => run(c, t, [5, 7, 8, 10], 0.09 * l, (x, f) => bell(c, x, f * 2 * p, 0.5, 0.11)),
  box: (c, t, p, l) => run(c, t, [7, 5, 8, 7, 10], 0.13 * l, (x, f) => { bell(c, x, f * 2 * p, 0.35, 0.13); H(c, 'highpass', x, 4000, 4000, 1, 0.008, 0.2, 0.0005, 0.3); }),   // 오르골
  organ: (c, t, p, l) => { for (const f of [130.8, 196, 261.6, 311.1, 392]) for (const [k, v] of [[1, 0.08], [2, 0.07], [4, 0.05], [6, 0.025]]) S(c, 'sine', t, f * k * p, f * k * p, 1.7 * l, v, 0.05); H(c, 'bandpass', t, 1200, 900, 0.8, 0.2, 0.4, 0.03, 0.3); },
  fork: (c, t, p, l) => { soft(c, t, 440 * p, 1.8 * l, 0.28, 0.01); S(c, 'sine', t, 2750 * p, 2750 * p, 0.3, 0.07, 0.001); },   // 소리굽쇠
  clash: (c, t, p, l) => { for (const f of [233, 247, 349, 370, 523]) voice(c, t, [[0, f * p], [1, f * p * 0.94]], 0.6 * l, 0.16, [900, 2100, 3300], { at: 0.01 }); },   // 어긋난 화음
  lull: (c, t, p, l) => run(c, t, [5, 3, 2], 0.2 * l, (x, f) => soft(c, x, f * p, 0.9 * l, 0.16, 0.06)),   // 자장가
  high: (c, t, p, l) => { voice(c, t, [[0, 880 * p], [0.5, 1320 * p], [1, 1320 * p]], 0.6 * l, 0.3, [1400, 2700], { rough: 0.015, hz: 6, at: 0.06 }); },   // 높은 목소리
  clap: (c, t, p, l) => lot(c, 46, 1.1 * l, (x) => H(c, 'bandpass', t + x, (1100 + 900 * c.r()) * p, 1000 * p, 1.2, 0.03, 1 * (0.4 + 0.6 * c.r()), 0.001, c.r() * 0.8)),
  /* 그 밖 */
  heart: (c, t, p) => { for (const [x, v] of [[0, 1], [0.17, 0.8]]) { H(c, 'lowpass', t + x, 300 * p, 110 * p, 0.8, 0.16, 2.8 * v, 0.006, x); H(c, 'bandpass', t + x, 420 * p, 260 * p, 0.8, 0.08, 1 * v, 0.004, 0.5); } },
  tick: (c, t, p, l) => { for (let i = 0; i < 4; i++) { H(c, 'bandpass', t + i * 0.11 * l, (i % 2 ? 1900 : 2600) * p, 1800 * p, 4, 0.022, 2.6, 0.0005, i * 0.2); H(c, 'bandpass', t + i * 0.11 * l, 700 * p, 600 * p, 2, 0.03, 0.9, 0.0005, 0.5); } },
  march: (c, t, p, l) => { for (let i = 0; i < 4; i++) { H(c, 'lowpass', t + i * 0.12 * l, 480 * p, 130 * p, 0.6, 0.12, 2, 0.002, i * 0.2); H(c, 'bandpass', t + i * 0.12 * l, 2600, 2000, 1, 0.03, 0.4, 0.002, i * 0.1); } },
  wheel: (c, t, p, l) => { const k = shake(c, t, 0.9 * l, 11 * p, 0.9, 'triangle'); H(k, 'lowpass', t, 480 * p, 220 * p, 0.7, 0.9 * l, 2.2, 0.06, 0.2); H(k, 'bandpass', t, 1200 * p, 800 * p, 1, 0.8 * l, 0.7, 0.06, 0.5); },
  door: (c, t, p, l) => { VOICES.creak(c, t, 0.7 * p, l); H(c, 'lowpass', t, 180, 360 * p, 0.7, 0.6 * l, 1.8, 0.25 * l, 0.4); },   // 무겁게 열리는 문
  cloth: (c, t, p, l) => { const k = shake(c, t, 0.45 * l, 12, 0.9); H(k, 'bandpass', t, 700 * p, 1300 * p, 0.7, 0.5 * l, 1.7, 0.05, 0.3); },   // 펄럭이는 천
  whistle: (c, t, p, l) => H(c, 'bandpass', t, 900 * p, 3200 * p, 7, 0.34 * l, 2.2, 0.14 * l, 0.3),   // 피융 올라가는 불꽃
  web: (c, t, p, l) => { H(c, 'bandpass', t, 3000 * p, 900 * p, 1.5, 0.2 * l, 1.1, 0.02, 0.2); lot(c, 6, 0.2, (x) => H(c, 'bandpass', t + 0.08 + x, 1500 * p, 1100 * p, 3, 0.03, 1.1, 0.002, c.r() * 0.8)); },   // 실이 휘감김
  block: (c, t, p) => { H(c, 'bandpass', t, 760 * p, 520 * p, 1.6, 0.08, 2.6, 0.0008, 0.3); H(c, 'bandpass', t, 1800 * p, 1500 * p, 2, 0.03, 0.9, 0.0005, 0.6); },   // 나무토막
  trap: (c, t, p) => { for (const x of [0, 0.07]) { metal(c, t + x, 620 * p, 0.07, 0.12); H(c, 'bandpass', t + x, 1900 * p, 1300 * p, 1.5, 0.03, 1.6, 0.0005, x + 0.2); } },   // 철컥
};

// 적은 글 하나를 소리로 만든다. 낱말마다 이름@시작(초)*크기^높이:길이(뒤의 것은 차례가 바뀌어도 된다). 씨앗이 같아 늘 같은 소리가 난다
export const words = (text) => text.split(' ').map(w => { const k = /^[a-z]+/.exec(w)?.[0], rest = w.slice(k?.length || 0), q = {}; for (const [, m, n] of rest.matchAll(/([@*^:])([\d.]+)/g)) q[m] = +n; return VOICES[k] && !rest.replace(/[@*^:][\d.]+/g, '') ? { k, t: q['@'] || 0, v: q['*'] ?? 1, p: q['^'] || 1, l: q[':'] || 1 } : null; });
const LONG = 2.6, PART = 0.09, TOP = 2.4, DEEP = 260;   // 가장 긴 길이(초). 크기를 재는 토막의 길이. 눌러 담을 수 있는 꼭대기. 휴대폰 스피커가 거의 못 내는 높이(Hz): 크기를 잴 때 뺀다
// 만든 뒤 휴대폰에서 들리는 크기가 모두 같게 맞추고(loud), 튀는 꼭대기는 부드럽게 눌러 담고, 조용한 꼬리를 자른다
export async function brew(text, loud = 0.2, turn = 0) {   // turn: 되풀이해 나는 것을 조금씩 다르게 만들 때의 번호
  const ctx = new OfflineAudioContext(1, LONG * RATE, RATE), hum = noise(ctx); let s = 7 + turn * 977; for (const ch of text) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 2 ** 32; };
  for (const w of words(text)) if (w) { const out = ctx.createGain(); out.gain.value = w.v; out.connect(ctx.destination); VOICES[w.k]({ ctx, noise: hum, take: r() * 9, r, out }, w.t, w.p, w.l); }
  const d = (await ctx.startRendering()).getChannelData(0), n = PART * RATE | 0, a = 1 / (1 + 2 * Math.PI * DEEP / RATE); let top = 0, end = 0, peak = 0, y = 0, was = 0;
  for (let i = 0; i < d.length; i += n) { let e = 0; for (let j = i; j < i + n && j < d.length; j++) { y = a * (y + d[j] - was); was = d[j]; e += y * y; const k = Math.abs(d[j]); if (k > peak) peak = k; } e = Math.sqrt(e / n); if (e > top) top = e; if (e > top * 0.012) end = i + n; }
  const k = Math.min(loud / (top || 1), TOP / (peak || 1)), L = Math.min(d.length, end), b = new AudioBuffer({ length: Math.max(1, L), sampleRate: RATE, numberOfChannels: 1 }), q = b.getChannelData(0), F = Math.min(L, 1000);
  for (let i = 0; i < L; i++) q[i] = 0.95 * Math.tanh(d[i] * k) * Math.min(1, (L - i) / F); return b;
}
