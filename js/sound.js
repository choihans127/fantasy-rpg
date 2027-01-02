// 소리: 언제, 얼마나 크게 낼지 정한다. 소리 자체는 js/tones.js가 만든다.
// 자동 사냥은 1초에 몇 번씩 때리니 타격음은 간격을 두고, 이어질수록 작아지고, 큰 소리가 날 때는 비켜 준다.
// <audio>가 아니라 Web Audio만 쓴다: 다른 앱의 음악을 멈추지 않고 함께 들리게 하려는 것이다. <audio>나 mediaSession을 더하면 음악이 멈춘다
import { G, heard } from './game.js';
import { SET_GRADE, MYTHIC } from './data.js';
import { TONES, bake } from './tones.js';
const KEY = 'fantasy-rpg-sound', $ = (id) => document.getElementById(id);
const VOL = [['작게', 0.3], ['보통', 0.6], ['크게', 1]];
const LOUD = { blade: 0.34, blunt: 0.34, spark: 0.34, crit: 0.5, tap: 0.4, get0: 0.5, get1: 0.7, get2: 0.8, get3: 0.9, level: 0.8, boss: 0.75, lord: 0.85 };   // 소리끼리의 크기
const GAP = { hit: 0.11, crit: 0.45, tap: 0.06, get0: 0.25, get1: 0.25, level: 1.2, boss: 1, lord: 1 };   // 같은 소리 사이의 가장 짧은 간격(초). 치명타가 이보다 잦으면 보통 타격음으로 낸다
const ARM = { warrior: 'blade', thief: 'blade', fighter: 'blunt', cleric: 'blunt', painter: 'blunt', mage: 'spark', bard: 'spark' };   // 새 직업을 더하면 여기에도. 없으면 blade
const MANY = ['blade', 'blunt', 'spark', 'crit', 'tap'];   // 조금씩 다르게 네 번 만들어 섞어 내는 것
const CALM = 0.14, COOL = 2.5;   // 타격이 이어질 때 한 번마다 작아지는 정도와 다시 커지는 데 걸리는 시간(초)
const set = { off: false, mute: false, vol: 1 };   // off: 모두 끔, mute: 타격음만 끔, vol: VOL의 번호
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) { set.off = !!o.off; set.mute = !!o.mute; if (VOL[o.vol]) set.vol = o.vol; } } catch { /* 저장 불가 환경 */ }

let ctx = null, out = null, heat = 0, heatAt = 0, hush = 0;   // heat: 요즘 얼마나 자주 때렸는지, hush: 큰 소리가 끝나는 때
const bank = {}, last = {};
function open() {   // 처음 켤 때 한 번. 브라우저가 막으면 화면을 처음 누를 때 풀린다
  if (ctx || set.off || !window.AudioContext) return;
  try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch { /* 없는 브라우저 */ }
  ctx = new AudioContext(); out = ctx.createGain(); const lid = ctx.createDynamicsCompressor(); lid.threshold.value = -10; lid.ratio.value = 12; lid.attack.value = 0.002; lid.release.value = 0.12; out.connect(lid); lid.connect(ctx.destination); level();   // lid: 겹쳐도 찢어지지 않게 누른다
  (async () => { for (const k in TONES) { const l = []; for (let i = 0; i < (MANY.includes(k) ? 4 : 1); i++) l.push(await bake(k, i)); bank[k] = l; } })().catch(e => console.error('소리', e));
}
const level = () => { if (out) out.gain.value = VOL[set.vol][1]; };
// 보고 있을 때만 켠다. 꺼 두면 휴대폰의 소리 장치도 쉰다
function wake() { open(); if (!ctx) return; const want = !set.off && !document.hidden; if (want && ctx.state !== 'running') ctx.resume().catch(() => {}); if (!want && ctx.state === 'running') ctx.suspend().catch(() => {}); }
// 소리 하나. k 크기에 곱하는 값, p 높낮이, as 간격을 함께 세는 이름. 냈으면 true. 막혀 있는 동안의 소리는 쌓아 두지 않고 버린다
function play(name, k = 1, p = 1, as = name) {
  if (set.off || !ctx || ctx.state !== 'running' || !bank[name]) return false;
  const t = ctx.currentTime; if (t - (last[as] ?? -9) < (GAP[as] || 0)) return false; last[as] = t;
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = bank[name][Math.floor(Math.random() * bank[name].length)]; s.playbackRate.value = p; g.gain.value = LOUD[name] * k; s.connect(g); g.connect(out); s.start(); return true;
}
const big = (name) => { if (play(name)) hush = ctx.currentTime + TONES[name][0] * 0.7; };   // 이 소리가 나는 동안 타격음은 작아진다
// 매 프레임: 이번 프레임에 조작하는 캐릭터가 때린 가장 센 것 하나만 낸다
export function soundTick() {
  const lv = heard.hit; heard.hit = 0; if (!lv || set.mute || !ctx) return;
  const t = ctx.currentTime, k = (t < hush ? 0.4 : 1), p = 0.92 + Math.random() * 0.16; heat *= Math.exp((heatAt - t) / COOL); heatAt = t;
  const soft = k / (1 + heat * CALM); if (!play(ARM[G.cls] || 'blade', soft, p, 'hit')) return; heat++;
  if (lv > 1) play('crit', soft, lv > 2 ? 1.18 : p, 'crit');   // 강화치명타는 더 높게
}
export function soundEvent(e) {
  if (e.type === 'levelup') big('level');
  if (e.type === 'boss') big(e.big ? 'lord' : 'boss');
  if (e.type === 'drop' && !(e.dust && e.item.g < SET_GRADE)) { const g = e.item.g; if (g >= SET_GRADE) big(g >= MYTHIC ? 'get3' : 'get2'); else play(g >= 2 ? 'get1' : 'get0'); }   // 자동 분해한 것은 조용히 넘긴다
}
function look() {
  const put = (id, text, on) => { $(id).textContent = text; if (on !== undefined) $(id).setAttribute('aria-pressed', on); };
  put('sndBtn', set.off ? '꺼짐' : '켜짐', !set.off); put('sndHit', set.mute ? '꺼짐' : '켜짐', !set.mute); put('sndVol', VOL[set.vol][0]); $('sndHit').disabled = $('sndVol').disabled = set.off;
}
export function initSound() {
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(set)); } catch { /* 무시 */ } level(); look(); wake(); };
  $('sndBtn').onclick = () => { set.off = !set.off; keep(); };
  $('sndHit').onclick = () => { set.mute = !set.mute; keep(); };
  $('sndVol').onclick = () => { set.vol = (set.vol + 1) % VOL.length; keep(); play('get1'); };   // 바꾼 크기를 바로 들려준다
  look(); wake();
  document.addEventListener('visibilitychange', wake);
  for (const n of ['pointerup', 'keydown']) addEventListener(n, wake, true);   // 브라우저는 처음 누른 뒤에야 소리를 허락하고, 전화가 오면 멈춰 둔다
  addEventListener('click', (e) => { const b = e.target.closest?.('button,[role="button"]'); if (b && (e.isTrusted || b.dataset.rep)) play('tap'); }, true);   // 길게 눌러 이어지는 것(js/hold.js)도 소리를 낸다
}
