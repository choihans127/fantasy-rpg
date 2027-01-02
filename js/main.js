import { G, newResets, newAttrReset, weakHere, start, update, offlineReward, stopBack, unstick } from './game.js';
import { run, onFault } from './guard.js';
import { initRender, resize, render } from './render.js';
import { newInfuse, newEntry, newBar, ELEMENTS, newGems, newFairy, newDay, newRune, newRift, newPow, newTemple, newHaul, newWing, newRush, newTitles, AWAY, RUNE, SHARD, runeOf, FORK, ro, regionOf, artOf, artOfRun } from './data.js';
import { startScreen, initHud, hud, frame, toast, news, bossIn } from './ui.js';
import { slotScreen } from './slotui.js';
import { gainItem, gainText, gainFrag } from './gains.js';
import { initTrial, trialEvent } from './trialui.js';
import { dungeonTick, resetDungeon } from './dungeon.js';
import { resetRift, riftTick } from './rift.js';
import { fairyTick } from './fairy.js';
import { fitTick } from './fit.js';
import { autoTick, resetAuto } from './auto.js';
import { resetQuest, questTick, questEvent } from './quest.js';
import { load, save, wipe, slots, slotNow, useSlotNo, newer } from './save.js';
import { saveCodex } from './codex.js';
import { saveFile, openFile } from './backup.js';
import { ask } from './ask.js';
import { splitRush } from './rush.js';
import { splitTitles } from './feats.js';
import { newRuneSlots } from './rune.js';
import { initFps, fpsTick, fpsDone } from './fps.js';
import { initSound, soundTick, soundEvent } from './sound.js';
import { nextFrame } from './clock.js';
import { pass, slow, stage } from './feel.js';
import { initRefit } from './refit.js';
import { newEq, newEnh } from './items.js';
import { loadSheets, useArt } from './sprites.js';
import { paintAhead, repaint } from './world.js';
import { onLost, onDead } from './lost.js';

const app = document.getElementById('app');
initRender(document.getElementById('cv'), document.getElementById('tv'));
const fit = () => { const r = app.getBoundingClientRect(); if (r.width && r.height) resize(Math.round(r.width), Math.round(r.height)); };
new ResizeObserver(fit).observe(app); fit();

// 지금 싸우는 곳과 다음 지역의 그림을 받아 둔다. 탑과 던전에 있는 동안에는 돌아갈 사냥터의 그림도 남긴다
let artAt = '';
const art = (stage, R) => { const k = (R ? R.key + R.lv + (R.n || '') : '') + '/' + Math.floor((stage - 1) / 5); if (k === artAt) return; artAt = k; if (!R) paintAhead(regionOf(stage + 5), Math.floor((stage - 1) / 5) + 2); return R ? useArt(artOfRun(R), [...artOf(stage), ...(R.soon ? artOfRun({ ...R, boss: R.soon }) : [])]) : useArt(artOf(stage), artOf(stage + 5)); };
const keep = () => { save(G); saveCodex(); };
// 휴대폰이 그래픽 메모리를 비워 그려 둔 그림을 잃었을 때(js/lost.js). 지금 바닥을 다시 칠하고 다음 지역 것은 워커에 다시 맡긴다
onLost(() => { if (!G.world) return; repaint(G.world); if (!G.run) paintAhead(regionOf(G.stage + 5), Math.floor((G.stage - 1) / 5) + 2); });
// 화면이 끝내 살아나지 않으면 새로 연다(저장은 pagehide에서). 되풀이하지 않게 5분에 한 번만, 인터넷이 될 때만
onDead(async () => {
  const k = 'fantasy-rpg-dead', was = +sessionStorage.getItem(k) || 0; if (Date.now() - was < 300e3) return;
  if (!await fetch(location.href, { cache: 'no-cache' }).then(r => r.ok, () => false)) return; sessionStorage.setItem(k, Date.now()); location.reload();
});
let running = false, looping = false, last = 0, saveT = 0, wall = 0, gone = 0;
function paid(sec) { const r = offlineReward(sec); if (r) setTimeout(() => toast(`자리를 비운 ${Math.floor(r.sec / 60)}분 동안\n${r.gold.toLocaleString()} G · 경험치 ${r.exp.toLocaleString()} 획득`, 4), 300); return r; }
// 게임을 끄지 않고 다른 앱을 보거나 화면을 꺼 두었다 돌아온 때. 그동안은 그려지지 않아 전투가 멈춰 있으니 꺼 둔 것과 같이 준다. 레이드 중에는 흩어진 뒤에 준다
function awake() { const now = Date.now(), d = (now - wall) / 1000; wall = now; if (d >= AWAY.min) gone = Math.min(AWAY.max, gone + d); if (gone && !G.party) { const sec = gone; gone = 0; paid(sec); keep(); hud(); } }
function begin({ gift, runeNew, setNew, spiritNew, linkNew, fragNew, rushNew, wingNew, ...data }, away) {
  start(data);
  if (gift) setTimeout(() => toast(`무한의 탑 ${gift.f}층까지의 추가 보상\n강화석 ${gift.stone}개 · 속성석 ${gift.gem}개를 받았습니다`, 5), away >= 60 ? 4400 : 300);
  if (away) paid(away);
  const n = newResets(); if (n) setTimeout(() => resetToast(n), 300 + (away >= 60 ? 4100 : 0) + (gift ? 5100 : 0));
  const wait = 300 + (away >= 60 ? 4100 : 0) + (gift ? 5100 : 0) + (n ? 4100 : 0);
  if (runeNew) setTimeout(() => toast('각인석이 직업마다 다른 돌로 바뀌었습니다\n모은 레벨과 개수는 그대로입니다. 메뉴의 스킬 탭에서 돌마다 한 번 다른 돌로 바꿀 수 있습니다', 6), wait);
  if (setNew) setTimeout(() => toast('세트 장비가 역할마다 나뉘었습니다\n이미 모은 것은 그대로이고, 장비 창에서 하나마다 한 번 다른 세트로 바꿀 수 있습니다', 6), wait + (runeNew ? 6100 : 0));
  if (spiritNew) setTimeout(() => toast('흑마법사가 정령술사로 바뀌었습니다\n레벨과 장비는 그대로이고 스킬포인트를 모두 돌려받았습니다. 메뉴의 스킬 탭에서 다시 찍을 수 있습니다', 7), wait + (runeNew ? 6100 : 0) + (setNew ? 6100 : 0));
  runeToast(wait + (runeNew ? 6100 : 0) + (setNew ? 6100 : 0) + (spiritNew ? 7100 : 0) + (linkNew ? 6100 : 0));
  if (linkNew) setTimeout(() => toast('연계가 전직할 때마다 이어지게 바뀌었습니다\n배운 스킬은 그대로이고, 스킬 칸은 이어지는 연계의 첫 스킬로 다시 채웠습니다', 6), wait + (runeNew ? 6100 : 0) + (setNew ? 6100 : 0) + (spiritNew ? 7100 : 0));
  const old = [fragNew && `무한의 탑 ${fragNew.f}층까지 ${fragNew.n}개씩`, rushNew && `보스 연속전 ${rushNew.f}명까지 ${rushNew.n}개씩`].filter(Boolean);
  if (old.length) setTimeout(() => toast(`이미 깬 기록의 각인석·권능석 조각을 받았습니다\n${old.join(' · ')}. 메뉴의 제작 탭에서 뽑을 수 있습니다`, 6), wait + (runeNew ? 6100 : 0) + (setNew ? 6100 : 0) + (spiritNew ? 7100 : 0) + (linkNew ? 6100 : 0));
  if (wingNew) setTimeout(() => toast('날개가 레벨, 등급, 옵션이 있는 장비가 되었습니다\n얻은 모양마다 날개를 하나씩 받았고, 키우는 데 쓴 깃털도 돌려받았습니다. 장비 창의 날개 칸에서 볼 수 있습니다', 7), wait + (linkNew ? 6100 : 0) + (old.length ? 6100 : 0) + (runeNew ? 6100 : 0) + (setNew ? 6100 : 0) + (spiritNew ? 7100 : 0));
  setTimeout(attrToast, wait);
  resetDungeon(); resetRift(); resetAuto(); initTrial(); resetQuest();
  initHud({ onReset: () => { running = false; wipe(); create(slotNow()); }, onSlots: () => { save(G); choose(); }, onExport: () => { keep(); return saveFile(); }, onImport: importFile });
  running = true; wall = Date.now(); gone = 0; keep(); if (!looping) { looping = true; nextFrame(loop); }
}
const tell = (msg) => document.getElementById('toast').hidden && (toast(msg, msg.includes('\n') ? 3.4 : 1.8), true);   // 다른 알림이 떠 있으면 기다린다
const resetToast = (n) => toast(`스킬 초기화권 ${n}장을 받았습니다\n메뉴의 스킬 탭에서 쓸 수 있습니다`, 4);
const attrToast = () => { if (newAttrReset()) { toast('능력치를 한 번 초기화할 수 있습니다\n갈래마다 추천 능력치가 다릅니다. 메뉴의 성장 탭에서 다시 찍을 수 있습니다', 5); save(G); } };
// 새로 열린 각인석 칸. 같은 레벨에 뜨는 다른 알림(전직, 탑)이 있으면 그 뒤에 알린다
function runeToast(ms, all = G.events) {
  const n = G.party ? 0 : newRuneSlots(G); if (!n) return; save(G);
  setTimeout(() => toast(`각인석 칸 ${n}개가 열렸습니다\n가루 ${n * RUNE.trade}개를 받았습니다. 메뉴의 스킬 탭에서 원하는 각인석으로 바꾸세요`, 5), ms + (all.some(e => e.type === 'jobReady' || e.type === 'trialOpen') ? 4000 : 0));
}
function importFile() { const was = running; openFile({ onStop: () => { running = false; }, onFail: () => { running = was; } }); }
/* ----- 캐릭터 칸 ----- */
function play(i) { if (running) save(G); useSlotNo(i); const s = load(); begin(s, (Date.now() - (s.t || Date.now())) / 1000); }
function choose() { slotScreen(slots(), running ? slotNow() : -1, { onPick: play, onNew: create, onClose: () => {} }); }
function create(i) {   // i번 칸에 새 캐릭터. 고르기 전까지는 하던 캐릭터가 그대로다
  if (newer(i)) return ask('업데이트가 필요합니다', `${i + 1}번 칸에 이 버전에 없는 직업의 캐릭터가 있습니다.\n게임을 업데이트하면 그대로 이어서 할 수 있습니다.`, '새로고침', () => location.reload());
  startScreen((cls) => { if (running) save(G); useSlotNo(i); begin(newHero(cls), 0); }, slots().some(Boolean) ? choose : null, importFile);
}
const newHero = (cls) => ({ cls, lv: 1, exp: 0, gold: 0, stage: 1, best: 1, push: true, auto: true, attr: { str: 0, con: 0, dex: 0, int: 0, wis: 0 }, pts: 0, eq: newEq(), enh: newEnh(), inv: [], hunt: false, bag: { hp: 3, mp: 1, atkS: 0, defS: 0, stone: 0, dust: 0 },
  job: -1, tier: 0, sk: { '0a0': 1 }, sp: 0, bar: newBar(), mute: [], tower: 0, tw: { auto: true, stuck: null },
  gem: newGems(), elem: { fire: 0, water: 0, wind: 0, earth: 0, light: 0, dark: 0 }, dg: { day: '', n: {}, best: {}, auto: true }, fairy: newFairy(), scr: { atkS: 0, defS: 0 }, rst: { used: 0, seen: 0, old: 0, attr: 0 }, day: newDay(), title: '', rune: newRune(), rift: newRift(), fit: '', pow: newPow(), tp: newTemple(), haul: newHaul(), wing: newWing(), inf: newInfuse(), rush: newRush(), ent: newEntry(), tl: newTitles() });
// 어디서 오류가 나도 다음 프레임은 꼭 부탁한다. 한 번이라도 빠지면 게임이 그대로 멈춘다
function loop(t) { try { step(t); } finally { nextFrame(loop); } }
function step(t) {
  fpsTick(t);
  if (!running) { last = t; wall = Date.now(); return; }   // 캐릭터를 고르는 중
  const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
  run('자리 비움', awake);
  run('전투', () => { dungeonTick(); const d = pass(dt); if (d) { update(d); fairyTick(d); } }, unstick);   // 보스를 쓰러뜨린 느린 장면 동안은 화면의 전투가 멈춰 있다
  run('자동 진행', () => autoTick(dt), stopBack);
  run('임무', () => { questTick(dt, tell); riftTick(dt, tell); fitTick(dt, tell); });
  run('그리기', () => stage(render)); run('화면', frame); run('소리', soundTick);
  if (G.events.length && !slow()) {   // 결과와 얻은 것은 느린 장면이 끝난 뒤에 알린다
    const all = G.events.splice(0);   // 먼저 비운다. 하나가 실패해도 같은 알림을 되풀이하지 않는다
    run('그림 받기', () => { if (all.some(e => e.type === 'stage')) art(G.stage, G.run); });
    for (const e of all) { run('소리', () => soundEvent(e)); run('알림 ' + e.type, () => told(e, all)); }
    run('알림', () => { const n = newResets(); if (n) resetToast(n); attrToast(); runeToast(200, all); hud(); });
  }
  saveT += dt; if (saveT > 5) { saveT = 0; run('저장', keep); }
  fpsDone();
}
function told(e, all) {
  if (e.type === 'region' && !all.some(x => x.type === 'dead')) news(regionOf(G.stage).name, weakHere() ? `약점 ${ELEMENTS[weakHere()].name}` : '', 2.4);
  if (e.type === 'dead' && !e.run) toast(e.gap ? '쓰러졌습니다\n몬스터의 레벨이 너무 높습니다. 레벨을 올려 다시 도전하세요' : '쓰러졌습니다\n한 단계 아래에서 다시 힘을 기릅니다', 2.6);
  if (e.type === 'clear' && !all.some(x => x.type === 'region')) news(e.hunt ? '보스 처치!' : '단계 돌파!', '', 1.2);
  if (e.type === 'drop') { gainItem(e.item, e.note, e.worn, e.dust, e.fresh); save(G); }
  if (e.type === 'boss') bossIn(e.big);
  if (e.type === 'shard') { gainFrag(e.k === 'rune' ? '각인석 조각' : '권능석 조각', G[e.k].frag, SHARD.need); save(G); }
  if (e.type === 'rune') { gainText('각인석', e.ids.map(id => runeOf(id, G.job).name).join(' · ')); save(G); }
  trialEvent(e); questEvent(e);
  if (e.type === 'jobReady') toast((all.some(x => x.type === 'trialOpen') ? '무한의 탑이 열렸습니다\n' : '') + `${e.tier}차 전직을 할 수 있습니다\n메뉴의 스킬 탭에서 ${e.tier === FORK ? '길을 고르세요' : '전직하세요'}`, 4);
  if (e.type === 'job') toast(`${ro(e.name)} 전직했습니다`, 3);
}
document.addEventListener('visibilitychange', () => { if (running && document.hidden) keep(); });
addEventListener('pagehide', () => { if (running && !document.hidden) keep(); });   // 이미 가려져 있었으면 그때 저장했다. 다시 저장하면 자리를 비운 시간이 사라진다
// 던전·탑·레이드, 보스전은 저장되지 않으니 끝난 뒤에, 메뉴를 보거나 움직이는 중에는 멈춘 뒤에 새로고침한다
initRefit(() => running && !G.run && !G.party && !G.boss && !G.hero.dead && !G.joy.on && [...document.querySelectorAll('.sheet,.ask,.start')].every(e => e.hidden));

initFps(); initSound(); onFault((msg) => news('오류를 건너뛰고 계속합니다', msg, 6));
splitRush(); splitTitles(); const s = load();
await Promise.all([loadSheets(s), art(s?.stage || 1)]);
if (s) begin(s, (Date.now() - (s.t || Date.now())) / 1000); else if (slots().some(Boolean)) choose(); else create(0);
