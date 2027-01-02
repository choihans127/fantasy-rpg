// 소리: 언제, 얼마나 크게 낼지 정한다. 알림 소리는 js/tones.js, 스킬마다의 소리와 무기마다의 기본 공격은 js/skillsound.js(재료는 js/voices.js)에 있다.
// 자동 사냥은 1초에 몇 번씩 때리니 타격음은 간격을 두고, 이어질수록 작아지고, 큰 소리가 날 때는 비켜 준다.
// <audio>가 아니라 Web Audio만 쓴다: 다른 앱의 음악을 멈추지 않고 함께 들리게 하려는 것이다. <audio>나 mediaSession을 더하면 음악이 멈춘다
import { G, heard, used, formOf } from './game.js';
import { SET_GRADE, MYTHIC, isBuff, grand } from './data.js';
import { TONES, bake } from './tones.js';
import { brew, words } from './voices.js';
import { SKILL_SOUND, WEAPON_SOUND, GROWS } from './skillsound.js';
import { cryOf } from './cries.js';
const KEY = 'fantasy-rpg-sound', $ = (id) => document.getElementById(id);
const VOL = [['작게', 0.3], ['보통', 0.6], ['크게', 1]];
const LOUD = { crit: 0.5, tap: 0.4, get0: 0.5, get1: 0.7, get2: 0.8, get3: 0.9, level: 0.8, boss: 0.75, lord: 0.85 };   // 소리끼리의 크기
const GAP = { hit: 0.11, go: 0.11, crit: 0.45, tap: 0.06, get0: 0.25, get1: 0.25, level: 1.2, boss: 1, lord: 1 };   // 같은 소리 사이의 가장 짧은 간격(초). 치명타가 이보다 잦으면 보통 타격음으로 낸다
const MANY = ['blade', 'crit', 'tap'];   // 조금씩 다르게 네 번 만들어 섞어 내는 것
const SWORD = 0.34, HIT = 0.19, GO = 0.6;   // 기본 공격이 맞는 소리의 크기(검, 다른 무기)와, 쏘거나 휘두르는 소리를 거기에 곱하는 값. 무기마다는 WEAPON_SOUND의 v
const ART = [1, 0.62, 0.55], BASE = 0.3, LIFT = 0.04, BUFF = 0.65, CROWD = 0.3, SAME = 0.12;   // 스킬 소리: 맞는 순간, 되풀이해 맞을 때, 그 전의 크기. 처음 스킬의 크기와 차수마다 커지는 만큼, 저절로 쓰는 버프에 곱하는 값, 다른 스킬 소리가 나고 있을 때 하나마다 작아지는 정도, 같은 소리의 간격(초)
const HEAVY = { crash: 1.85, boom: 1.3, thunder: 1.3, stomp: 1.2, crumble: 1.2, castle: 1.4, great: 1.35, axe: 1.3, hammer: 1.3, gate: 1.2, wall: 1.2, dragon: 1.5, turtle: 1.3 }, PRESS = 0.55;   // 큰 기술은 확실히 크게: 이 재료가 든 소리에 곱하는 값(가장 무거운 것 하나). 1.5를 넘으면 그 뒤 PRESS초 동안 다른 전투 소리가 비켜 준다
const STAGE = [0.45, 1.1], BACK = 0.16;   // 큰 스킬(js/data.js의 grand)이 앞에 서는 시간(초)의 처음과 끝. 그동안 기본 공격과 치명타에 곱하는 값
// 몬스터의 울음(js/cries.js): 한 번에 하나, 무리가 많아도 드문드문. gap: 울음 사이의 가장 짧은 간격(초. 이 사이에서 무작위), same: 같은 목소리의 간격, 크기는 일반, 보스, 지역 보스. 큰 스킬이 나오는 동안은 울지 않는다
const CRY = { gap: [2.6, 4.6], same: 6, vol: [0.15, 0.34, 0.42], die: 0.7, art: 9, rest: 3, come: [0.45, 0.95] };   // die: 일반 몬스터가 쓰러질 때 우는 확률, art: 보스가 기술을 쓰며 우는 간격, rest: 보스가 방금 울었으면 쓰러질 때 울지 않는 시간, come: 등장 소리가 난 뒤 울기까지
const CALM = 0.14, COOL = 2.5;   // 타격이 이어질 때 한 번마다 작아지는 정도와 다시 커지는 데 걸리는 시간(초)
const set = { off: false, mute: false, cry: true, vol: 1 };   // off: 모두 끔, mute: 타격음만 끔, vol: VOL의 번호
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) { set.off = !!o.off; set.mute = !!o.mute; set.cry = o.cry !== false; if (VOL[o.vol]) set.vol = o.vol; } } catch { /* 저장 불가 환경 */ }

let ctx = null, out = null, heat = 0, heatAt = 0, hush = 0, front = 0, cryAt = 0, wait = null;   // heat: 요즘 얼마나 자주 때렸는지, hush: 큰 소리가 끝나는 때
const bank = {}, last = {}, kept = new Map(), near = [];   // kept: 미리 만들어 둔 스킬과 무기의 소리(글 → 소리들), near: 지금 나고 있는 스킬 소리가 끝나는 때
function open() {   // 처음 켤 때 한 번. 브라우저가 막으면 화면을 처음 누를 때 풀린다
  if (ctx || set.off || !window.AudioContext) return;
  try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch { /* 없는 브라우저 */ }
  ctx = new AudioContext(); out = ctx.createGain(); const lid = ctx.createDynamicsCompressor(); lid.threshold.value = -5; lid.ratio.value = 20; lid.attack.value = 0.002; lid.release.value = 0.12; out.connect(lid); lid.connect(ctx.destination); level();   // lid: 겹쳐도 찢어지지 않게 누른다
  (async () => { for (const k in TONES) { const l = []; for (let i = 0; i < (MANY.includes(k) ? 4 : 1); i++) l.push(await bake(k, i)); bank[k] = l; } })().catch(e => console.error('소리', e));
}
const level = () => { if (out) out.gain.value = VOL[set.vol][1]; };
// 보고 있을 때만 켠다. 꺼 두면 휴대폰의 소리 장치도 쉰다
function wake() { open(); if (!ctx) return; const want = !set.off && !document.hidden; if (want && ctx.state !== 'running') ctx.resume().catch(() => {}); if (!want && ctx.state === 'running') ctx.suspend().catch(() => {}); }
// 소리 하나. k 크기에 곱하는 값, p 높낮이, as 간격을 함께 세는 이름. 냈으면 true. 막혀 있는 동안의 소리는 쌓아 두지 않고 버린다
function play(name, k = 1, p = 1, as = name) {
  if (set.off || !ctx || ctx.state !== 'running' || !bank[name]) return false;
  const t = ctx.currentTime; if (t - (last[as] ?? -9) < (GAP[as] || 0)) return false; last[as] = t;
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = bank[name][Math.floor(Math.random() * bank[name].length)]; s.playbackRate.value = p; g.gain.value = (LOUD[name] || SWORD) * k; s.connect(g); g.connect(out); s.start(); return true;
}
const big = (name) => { if (play(name)) hush = ctx.currentTime + TONES[name][0] * 0.7; };   // 이 소리가 나는 동안 타격음은 작아진다
// 스킬과 무기의 소리는 지금 쓰는 것만 하나씩 미리 만들고, 쓰지 않게 된 것은 버린다(한꺼번에 만들면 화면이 끊기고 메모리를 많이 쓴다)
const armOf = () => WEAPON_SOUND[`${G.cls}:${G.job}`] || WEAPON_SOUND[G.cls] || WEAPON_SOUND.warrior;
let busy = false, lookAt = 0;
function stock(t) {
  if (busy || t < lookAt) return; const W = armOf(), want = []; for (const x of [W.hit, W.go]) if (x) want.push([x, 4]);
  for (const s of used()) for (const x of SKILL_SOUND[s.name] || []) if (x) want.push([x, 1]);
  if (set.cry) for (const m of new Map(G.mons.map(m => [m.kind + m.art + m.boss, m])).values()) { const x = cryOf(m); if (x) want.push([x, m.boss ? 1 : 2]); }
  const next = want.find(([x]) => !kept.has(x)); if (!next) { lookAt = t + 1; const live = new Set(want.map(x => x[0])); if (kept.size > live.size + 12) for (const x of kept.keys()) if (!live.has(x)) kept.delete(x); return; }
  busy = true; lookAt = t + 0.04; (async () => { const l = []; for (let i = 0; i < next[1]; i++) l.push(await brew(next[0], 0.2, i)); kept.set(next[0], l); })().catch(e => { kept.set(next[0], null); console.error('소리', next[0], e); }).finally(() => { busy = false; });
}
const weigh = new Map(), heavy = (text) => { if (!weigh.has(text)) weigh.set(text, Math.max(1, ...words(text).map(w => 1 + ((HEAVY[w?.k] || 1) - 1) * Math.min(1, 3.5 * (w?.v || 0))))); return weigh.get(text); };
// 만들어 둔 소리 하나를 낸다. 아직 못 만들었으면 넘어간다. 난 소리의 길이(초)를 돌려준다
function sing(text, k, p = 1) {
  const l = kept.get(text); if (!l || set.off || ctx.state !== 'running') return 0;
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = l[Math.floor(Math.random() * l.length)]; s.playbackRate.value = p; g.gain.value = k; s.connect(g); g.connect(out); s.start(); return s.buffer.duration / p;
}
function arts(looks, t) {   // 스킬: 이펙트가 보이는 바로 그 프레임에 난다
  const done = new Set(), full = looks.some(([n]) => n !== '치유' && SKILL_SOUND[n]);
  for (const [name, when] of looks) {
    const text = SKILL_SOUND[name]?.[when], id = name + when; if (!text || done.has(id) || name === '치유' && full || t - (last[id] ?? -9) < SAME) continue; done.add(id);   // 때리면서 회복하는 스킬에는 치유 소리를 겹치지 않는다
    const s = used().find(x => x.name === name), tier = s?.rune ? 5 : s?.tier || 0; while (near.length && near[0] < t) near.shift();
    const big = heavy(text), k = Math.min(0.95, big * ART[when] * (BASE + LIFT * tier) * (s && isBuff(s) ? BUFF : 1) * (t < hush && big <= 1.5 ? 0.5 : 1) / (big > 1.5 ? 1 : 1 + CROWD * near.length)), d = sing(text, k, (0.97 + Math.random() * 0.06) * (GROWS.includes(name) ? 1 - 0.07 * formOf() : 1)); if (!d) continue;
    last[id] = t; if (big > 1.5) hush = Math.max(hush, t + PRESS); if (s && when === 0 && (big > 1.5 || grand(s))) front = Math.max(front, t + Math.min(STAGE[1], Math.max(STAGE[0], d * 0.6))); if (when !== 1) { near.push(t + Math.min(0.7, d * 0.6)); near.sort((a, b) => a - b); }
  }
}
// 몬스터의 울음. 한 프레임에 여럿이 울면 보스, 그다음은 쓰러진 것을 고른다
function cry(list, t) {
  const say = (m, k = 1, p = 1) => { const x = cryOf(m), d = x && sing(x, CRY.vol[m.boss || 0] * k * (near.length ? 0.7 : 1), p * (0.97 + Math.random() * 0.06)); if (!d) return false; last['울음' + x] = t; cryAt = t + d + CRY.gap[0] + Math.random() * (CRY.gap[1] - CRY.gap[0]); return true; };
  for (const [m, why] of list) if (m.boss) { if (why === 'come') wait = { m, at: t + CRY.come[m.boss - 1] }; if (why === 'die') { wait = null; if (t - (last.art ?? -9) > CRY.rest && say(m, 1, 0.86)) { last.art = t; return; } } if (why === 'art' && !wait && t > front && t - (last.art ?? -9) > CRY.art && say(m, 0.8)) { last.art = t; return; } }
  if (wait) { if (t >= wait.at && (say(wait.m) || t > wait.at + 1.5)) { last.art = t; wait = null; } return; }
  if (t < cryAt || t < front || t < hush) return;
  const fit = list.filter(([m, why]) => !m.boss && t - (last['울음' + cryOf(m)] ?? -9) > CRY.same && (why === 'hit' || Math.random() < CRY.die)), one = fit.find(x => x[1] === 'die') || fit[0]; if (one) say(one[0], 1, one[1] === 'die' ? 0.9 : 1);
}
// 매 프레임: 이번 프레임에 조작하는 캐릭터가 때린 가장 센 것 하나만 낸다
export function soundTick() {
  const { hit: lv, swing, looks, cries } = heard; if (cries.length) heard.cries = []; heard.hit = heard.swing = 0; if (looks.length) heard.looks = []; if (!ctx || set.mute || ctx.state !== 'running') return;
  const t = ctx.currentTime; stock(t); if (looks.length) arts(looks, t); if (set.cry && (cries.length || wait)) cry(cries, t); if (!lv && !swing) return;
  while (near.length && near[0] < t) near.shift();
  const W = armOf(), p = (0.94 + Math.random() * 0.12) * (W.p || 1); heat *= Math.exp((heatAt - t) / COOL); heatAt = t;
  const soft = (t < front ? BACK : t < hush ? 0.4 : near.length ? 0.55 : 1) / (1 + heat * CALM);   // 스킬 소리가 나는 동안 기본 공격은 뒤로 물러난다
  if (swing & 1 && W.go && t - (last.go ?? -9) >= GAP.go && sing(W.go, HIT * GO * soft, p)) last.go = t;
  if (swing & 2 && t - (last.hit ?? -9) >= GAP.hit && (W.tone ? play(W.tone, soft, p, 'hit') : sing(W.hit, HIT * (W.v || 1) * soft, p))) { last.hit = t; heat++; }
  if (lv > 1) play('crit', t < front ? soft * 2 : soft, lv > 2 ? 1.18 : p, 'crit');   // 강화치명타는 더 높게
}
export function soundEvent(e) {
  if (e.type === 'levelup') big('level');
  if (e.type === 'boss') big(e.big ? 'lord' : 'boss');
  if (e.type === 'drop' && !(e.dust && e.item.g < SET_GRADE)) { const g = e.item.g; if (g >= SET_GRADE) big(g >= MYTHIC ? 'get3' : 'get2'); else play(g >= 2 ? 'get1' : 'get0'); }   // 자동 분해한 것은 조용히 넘긴다
}
function look() {
  const put = (id, text, on) => { $(id).textContent = text; if (on !== undefined) $(id).setAttribute('aria-pressed', on); };
  put('sndBtn', set.off ? '꺼짐' : '켜짐', !set.off); put('sndHit', set.mute ? '꺼짐' : '켜짐', !set.mute); put('sndVol', VOL[set.vol][0]); put('sndCry', set.cry ? '켜짐' : '꺼짐', set.cry); $('sndCry').disabled = set.off || set.mute; $('sndHit').disabled = $('sndVol').disabled = set.off;
}
export function openSound() {
  wake(); document.addEventListener('visibilitychange', wake);
  for (const n of ['pointerup', 'keydown']) addEventListener(n, wake, true);   // 브라우저는 처음 누른 뒤에야 소리를 허락하고, 전화가 오면 멈춰 둔다
}
export function initSound() {
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(set)); } catch { /* 무시 */ } level(); look(); wake(); };
  $('sndBtn').onclick = () => { set.off = !set.off; keep(); };
  $('sndHit').onclick = () => { set.mute = !set.mute; keep(); };
  $('sndCry').onclick = () => { set.cry = !set.cry; keep(); };
  $('sndVol').onclick = () => { set.vol = (set.vol + 1) % VOL.length; keep(); play('get1'); };   // 바꾼 크기를 바로 들려준다
  look(); openSound();
  addEventListener('click', (e) => { const b = e.target.closest?.('button,[role="button"]'); if (b && (e.isTrusted || b.dataset.rep)) play('tap'); }, true);   // 길게 눌러 이어지는 것(js/hold.js)도 소리를 낸다
}
