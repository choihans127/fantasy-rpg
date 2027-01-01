// 화면 위 정보창과 조작부
import { G, trait, traitNow, piled, say, stat, mpOf, buffLeft, toggleBuff, cast, castWhy, potWhy, preview, might, mightOf, better, allocate, recommend, challenge, buyGear, buyItem, useItem, skillOf, jobInfo, canJob, learn, learnBlock, resetsLeft, resetSkills, spentSp, canResetAttr, resetAttr, spentPts, equip, putSkill, chooseJob, linked, trails, leads, opens } from './game.js';
import { CHAIN, overCrit, brief, mightText, byDefOf, backDefOf, partOf, traitOf, CLASSES, CLASS_IDS, jobOf, TIER_LV, FORK, tierOf, ro, giftText, KILLS_PER_STAGE, expNeed, expUp, expLeft, stageLabel, ATTRS, attrText, recOf, SHOP, SLOT_NAME, SLOTS, BUFFS, isBuff, buffName, SP_JOB, SKILL_MAX, allSkills, tierSkills, chainOf, describe, tell, upRows, linkText, modText, manaOf, paintOf, runesOf, runeOf } from './data.js';
import { portrait, portraitOf } from './sprites.js';
import { palFace, palFrame } from './palbox.js';
import { iconUrl } from './icons.js';
import { shopItem, shopList, placeFor, mainText, traitText, lookOf } from './items.js';
import { initGear, gearPane, closeWin } from './gearui.js';
import { initLoot, closeLoot } from './lootui.js';
import { ask } from './ask.js';
import { slotNow } from './save.js';
import { partyFrame } from './raidui.js';
import { labPane, fairyPane, resetGuild, showOn } from './guildui.js';
import { codexPane, resetCodex } from './codexui.js';
import { runePane, resetRune, nextOf } from './runeui.js';
import { fusePane, rollPane, forgePane, kitPane, gemUpPane, powUpPane, runeUpPane, resetCraft } from './craftui.js';
import { elemPane } from './dungeonui.js';
import { dailyPane, featPane, titlePane } from './questui.js';
import { dayReadyCount, featReadyCount } from './quest.js';
import { trialPane, trialFrame, backChip } from './trialui.js';
import { gainMight, resetGains } from './gains.js';
import { morph } from './morph.js';
import { initBack } from './back.js';
import { initHold } from './hold.js';

const $ = (id) => document.getElementById(id);
const num = (n) => Math.round(n).toLocaleString();
// 왼쪽 탭과 그 안의 창. 강해지는 것은 성장, 던전류는 도전(js/trialui.js), 재료로 만드는 것은 제작(js/craftui.js)에 모은다. 새 창은 index.html의 growSeg와 pane○○, 아래 PANES에 더한다
const GROUPS = { Grow: ['Char', 'Gear', 'Elem', 'Fairy', 'Lab', 'Codex'], Skill: ['Skill', 'Rune'], Trial: ['Trial'], Craft: ['Fuse', 'Roll', 'Forge', 'Kit', 'GemUp', 'PowUp', 'RuneUp'], Quest: ['Daily', 'Feat', 'Title'], Shop: ['Shop'], Set: ['Set'] };
const SEGS = { Grow: 'growSeg', Skill: 'skillSeg', Craft: 'craftSeg', Quest: 'questSeg' };   // 묶음 안의 창을 고르는 줄. 보이는 창의 맨 위로 옮겨 다닌다
const PANES = { Char: () => charPane(), Gear: () => gearPane(), Elem: () => elemPane($('gElem')), Fairy: () => fairyPane($('gFairy')), Lab: () => labPane($('gLab')), Codex: () => codexPane($('gCodex')), Skill: () => skillPane(), Rune: () => runePane($('gRune')), Trial: () => trialPane(), Fuse: () => fusePane($('gFuse')), Roll: () => rollPane($('gRoll')), Forge: () => forgePane($('gForge')), Kit: () => kitPane($('gKit')), GemUp: () => gemUpPane($('gGemUp')), PowUp: () => powUpPane($('gPowUp')), RuneUp: () => runeUpPane($('gRuneUp')), Daily: () => dailyPane($('gDaily')), Feat: () => featPane($('gFeat')), Title: () => titlePane($('gTitle')), Shop: () => shop(), Set: () => {} };
const lastIn = {};     // 묶음마다 마지막에 본 창
let shown = 'Char';    // 지금 보이는 창
let tapped = false;   // 지금 창 안을 누른 일을 처리하는 중
addEventListener('click', (e) => { if (e.target.closest?.('.sheet,.ask')) { tapped = true; setTimeout(() => { tapped = false; }); } }, true);
/* ----- 소식: 위쪽 가운데에 한 번에 하나씩. 겹치면 앞의 것이 읽힐 만큼(SOON) 지난 뒤에 차례로 뜬다 ----- */
// 얻은 것은 여기가 아니라 js/gains.js로 왼쪽 끝에, 보스가 나온 것은 bossIn으로 위쪽 이름판에 알린다
const SOON = 1.6, LINE = 4;   // 뒤이은 소식이 있을 때 한 소식이 떠 있는 가장 짧은 시간(초), 기다리는 소식의 최대 수
let toastT = 0, nextT = 0, freeAt = 0, queue = [];
function put(m) {
  const now = performance.now(), el = $('toast'); freeAt = now + (m.hold || m.over ? m.sec : Math.min(m.sec, SOON)) * 1000;
  el.className = `toast${m.over ? ' over' : ''}${m.line ? ' line' : ''}`; el.textContent = m.msg; if (m.sub) { const s = document.createElement('small'); s.textContent = m.sub; el.append(s); }
  el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, m.sec * 1000);
}
function later() { clearTimeout(nextT); if (queue.length) nextT = setTimeout(() => { if (performance.now() >= freeAt) put(queue.shift()); later(); }, Math.max(0, freeAt - performance.now()) + 30); }
function tellOne(m) {
  m.over &&= [...document.querySelectorAll('.sheet,.ask')].some(e => !e.hidden);   // 누른 일로 창이 닫혔으면 사냥 중의 소식이다
  if (m.over || (!queue.length && performance.now() >= freeAt)) { put(m); return later(); }
  if (queue.at(-1)?.msg === m.msg) return;
  queue.push(m); if (queue.length > LINE) queue.splice(Math.max(0, queue.findIndex(x => !x.hold)), 1); later();
}
// hold: 놓치면 안 되는 알림. 끝까지 보여 준 뒤에 다음 것이 뜬다
// 창 안을 눌러서 뜬 알림은 기다리지 않고 창 위에, 사냥 중에 저절로 뜬 알림은 창 뒤에 보인다
export const toast = (msg, sec = 2.2, hold = false, over = tapped) => tellOne({ msg, sec, hold, over });
export const news = (msg, sub = '', sec = 2) => tellOne({ msg, sub, sec, line: true });   // 판 없이 글자 한 줄(새 지역, 단계 돌파)
export function bossIn(big) { const r = $('run'); r.classList.remove('in', 'bigIn'); void r.offsetWidth; r.classList.add(big ? 'bigIn' : 'in'); }

let tipT = 0;   // 스킬이나 물약을 못 쓴 이유. 화면 아래에 잠깐 보인다
function tip(msg) { if (!msg) return; $('tip').textContent = msg; $('tip').hidden = false; clearTimeout(tipT); tipT = setTimeout(() => { $('tip').hidden = true; }, 1500); }
const useSlot = (id) => { if (id && !cast(id)) tip(castWhy(id)); };
export let held = false;
let dirty = false;   // 메뉴를 누르고 있는 동안에는 다시 그리지 않는다. 그리면 누르던 버튼이 사라져 터치가 씹힌다
let seen = 0;                      // 메뉴를 마지막으로 열었을 때 남아 있던 포인트

export function startScreen(onPick, onBack, onImport) {   // onBack: 다른 캐릭터가 있을 때만 준다. 없으면 그 자리에 불러오기를 둔다(새 휴대폰, 데이터를 지운 뒤)
  $('startLoad').hidden = !!onBack; $('startLoad').onclick = onImport;
  $('back').hidden = !onBack; $('back').onclick = () => { $('start').hidden = true; onBack(); };
  let pick = null; $('start').hidden = false; $('about').textContent = '직업을 누르면 설명이 나옵니다.'; $('cards').innerHTML = '';
  for (const id of CLASS_IDS) {
    const c = CLASSES[id], b = document.createElement('button'); b.className = 'card'; b.setAttribute('aria-pressed', 'false');
    const cv = document.createElement('canvas'); portrait(cv, 'hero:' + id, 'full', 1);
    b.append(cv); b.insertAdjacentHTML('beforeend', `<b>${c.name}</b><em>${c.role}</em>`);
    b.onclick = () => { pick = id; for (const x of $('cards').children) x.setAttribute('aria-pressed', x === b); $('go').disabled = false; $('about').innerHTML = `<b>${c.name}</b> ${c.desc}<br>50레벨 전직: ${c.jobs.map(j => `<b>${j.name}</b> ${j.role}`).join(' / ')}`; };
    $('cards').append(b);
  }
  $('go').disabled = true;
  $('go').onclick = () => { if (pick) { $('start').hidden = true; onPick(pick); } };
}

// 캐릭터 고르기. list: 칸마다 저장된 캐릭터(빈칸은 null), now: 플레이 중인 칸(없으면 -1)
export function slotScreen(list, now, { onPick, onNew, onClose }) {
  const box = $('slotCards'), done = (fn) => () => { $('slots').hidden = true; fn(); }; box.innerHTML = '';
  list.forEach((s, i) => {
    const b = el('button', 'card' + (s ? '' : ' empty')); b.setAttribute('aria-pressed', i === now);
    if (s) {
      const cv = document.createElement('canvas'), j = jobOf(s.cls, s.job, s.tier); portraitOf(cv, s, 'full', lookOf(s.eq.weapon));
      b.append(cv); b.insertAdjacentHTML('beforeend', `<div><b>${j.name}</b><span>Lv.${s.lv}</span><span>${mightText(mightOf(s))}</span></div>`);
      b.onclick = done(i === now ? onClose : () => onPick(i));
    } else { b.innerHTML = '<i>+</i><small>새 캐릭터</small>'; b.onclick = done(() => onNew(i)); }
    box.append(b);
  });
  $('slotX').hidden = now < 0; $('slotX').onclick = done(onClose); $('slotN').textContent = `${list.filter(Boolean).length}/${list.length}`; $('slots').hidden = false;
  if (box.children[now]) box.scrollTop = box.children[now].offsetTop - box.offsetTop - (box.clientHeight - box.children[now].offsetHeight) / 2; else box.scrollTop = 0;   // 플레이 중인 캐릭터가 보이는 자리부터
}
// 캐릭터를 바꿨을 때 앞 캐릭터를 보던 화면 상태를 비운다
function resetView() { draft = {}; pick = '0a0'; armJob = -1; place = ''; drawn = ''; seen = 0; resetGuild(); resetCodex(); resetRune(); resetCraft(); mt = null; resetGains(); queue = []; $('mtPop').hidden = $('menu').hidden = true; G.joy.on = false; hud(); }

export let openTab = () => {};   // 메뉴를 그 탭으로 연다
const busy = () => { if (G.party) tip('레이드 중에는 메뉴를 열 수 없습니다'); return !!G.party; };   // 다른 캐릭터를 조작하는 동안 장비나 포인트를 건드리지 않게
let ready = false;
export function initHud({ onReset, onSlots, onExport, onImport }) {
  if (ready) return resetView(); ready = true;
  $('hud').hidden = false;
  for (let i = SLOTS; i < SLOTS + BUFFS; i++) $('s' + i).onclick = () => { const s = skillOf(G.bar[i]); if (s) tip(`${s.name}: ${toggleBuff(s.id) ? '저절로 씁니다' : '쓰지 않습니다'}`); };
  for (let i = 0; i < SLOTS; i++) $('s' + i).onclick = () => { if (G.bar[i]) useSlot(G.bar[i]); else if (!busy()) { $('menu').hidden = false; tab('Skill', true); } };
  $('auto').onclick = () => { G.auto = !G.auto; hud(); };
  $('chal').onclick = () => challenge();
  $('menuBtn').onclick = () => { if (busy()) return;   // 전직할 수 있으면 전직 버튼으로, 새로 찍을 것이 생겼으면 그 탭을, 아니면 마지막에 보던 탭을 연다
    const fresh = G.pts + G.sp > seen, can = ownSkills().some(s => !learnBlock(s)); seen = G.pts + G.sp; place = ''; $('menu').hidden = false;
    if (canJob()) { pick = 'job0'; armJob = -1; tab('Skill', true); $('tree').querySelector('.jobBtn').scrollIntoView({ block: 'start' }); } else if (fresh && G.pts) tab('Char'); else if (fresh && can) tab('Skill', true); else { showOn(); menu(); }
  };
  $('fsBtn').onclick = async () => {   // 전체화면 + 가로 고정 (지원하지 않는 환경에서는 조용히 넘어간다)
    try { if (document.fullscreenElement) await document.exitFullscreen(); else { await document.documentElement.requestFullscreen(); await screen.orientation.lock('landscape'); } } catch { /* 미지원 */ }
  };
  const tab = (name, exact) => {   // name: 창 이름 또는 묶음 이름(마지막에 본 창을 연다). exact: 묶음과 이름이 같은 창(Skill)을 그대로 연다
    if (GROUPS[name] && !exact) name = lastIn[name] || GROUPS[name][0];
    const group = Object.keys(GROUPS).find(k => GROUPS[k].includes(name)); lastIn[group] = shown = name; place = '';
    for (const p in PANES) $('pane' + p).hidden = p !== name;
    for (const g in GROUPS) $('tab' + g).setAttribute('aria-pressed', g === group);
    const S = $(SEGS[group]); if (S) { $('pane' + name).prepend(S); for (const b of S.children) b.setAttribute('aria-pressed', b.dataset.v === name); }
    showOn(); if (name === 'Skill') toLearn(); else menu();
  };
  for (const g in GROUPS) $('tab' + g).onclick = () => tab(g);
  for (const k in SEGS) for (const b of $(SEGS[k]).children) b.onclick = () => tab(b.dataset.v, true);
  openTab = (name, view) => { if (G.party) return; $('menu').hidden = false; tab(name); if (view) trialPane(view); };
  initGear(); initLoot();
  portrait($('potHp').querySelector('canvas'), 'item:hp', 'full'); portrait($('potMp').querySelector('canvas'), 'item:mp', 'full');
  for (const [b, k] of [['potHp', 'hp'], ['potMp', 'mp']]) $(b).onclick = () => { if (!useItem(k)) tip(potWhy(k)); };
  document.querySelectorAll('.sk .ic,.pots .ic').forEach(x => x.append(document.createElement('em')));   // 남은 초
  initPoints();
  // 창 바깥(게임 화면)을 누르면 닫힌다. 창 안에서 누른 채 밖으로 끌고 나온 것은 닫기로 치지 않는다
  const M = $('menu'); let outside = false;
  for (const w of [M, $('gWin')]) w.addEventListener('pointerdown', () => { held = true; }, true);
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { if (held) setTimeout(() => { held = false; if (dirty && !M.hidden) menu(); }, 80); }, true);   // 누름(click)이 처리된 다음에
  M.addEventListener('pointerdown', (e) => { outside = e.target === M; });
  M.addEventListener('click', (e) => { if (outside && e.target === M) M.hidden = true; });
  $('menuX').onclick = closeMenu;
  initHold([M, $('gWin')], () => menu());
  initBack([['ask', () => $('askNo').click()], ['loot', closeLoot], ['gWin', closeWin], ['start', () => $('back').click(), () => !$('back').hidden], ['slots', () => $('slotX').click(), () => !$('slotX').hidden], ['menu', closeMenu]], tip);
  for (const b of $('shopSeg').children) b.onclick = () => { shopAt = b.dataset.v; shop(); $('paneShop').scrollTop = 0; };
  $('reset').onclick = () => ask('처음부터 다시 시작할까요?', `Lv.${G.lv} ${jobInfo().name}의 레벨, 장비, 골드가 모두 지워집니다.\n다른 캐릭터와 길드 연구, 몬스터 도감, 업적은 그대로 남습니다. 되돌릴 수 없습니다.`, '모두 지우기', () => { for (const k in folds) if (k.startsWith(slotNow() + ':')) delete folds[k]; onReset(); }, true);
  $('toSlots').onclick = () => { M.hidden = true; onSlots(); };
  $('saveOut').onclick = () => { $('saveMsg').textContent = `휴대폰의 다운로드 폴더에 저장합니다: ${onExport()}`; };
  $('saveIn').onclick = onImport;
  // 조이스틱: 왼쪽 아래 넓은 곳 어디든 누르면 그 자리에 생기고, 떼면 제자리로 돌아간다
  const Z = $('joyZone'), J = $('joy'), K = $('knob'); let cx = 0, cy = 0;
  const mv = (e) => { let x = e.clientX - cx, y = e.clientY - cy; const l = Math.hypot(x, y), z = J.currentCSSZoom || 1, m = (J.offsetWidth / 2 - 12) * z; if (l > m) { x *= m / l; y *= m / l; } K.style.transform = `translate(${x / z}px,${y / z}px)`; G.joy.on = l > 8; G.joy.x = x / m; G.joy.y = y / m; };
  const end = () => { G.joy.on = false; K.style.transform = ''; J.style.transform = ''; };
  Z.addEventListener('pointerdown', (e) => { Z.setPointerCapture(e.pointerId); J.style.transform = ''; const r = J.getBoundingClientRect(), z = J.currentCSSZoom || 1; cx = e.clientX; cy = e.clientY; J.style.transform = `translate(${(cx - r.left - r.width / 2) / z}px,${(cy - r.top - r.height / 2) / z}px)`; mv(e); });
  Z.addEventListener('pointermove', (e) => { if (Z.hasPointerCapture(e.pointerId)) mv(e); });
  Z.addEventListener('pointerup', end); Z.addEventListener('pointercancel', end);
  const keys = {}, kj = () => { const x = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), y = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0); G.joy.on = !!(x || y); G.joy.x = x; G.joy.y = y; };
  addEventListener('keydown', (e) => { if (!$('start').hidden || !$('slots').hidden) return; if (e.key === 'Escape') { if (!$('ask').hidden) $('ask').hidden = true; else if (!$('loot').hidden) closeLoot(); else if (!$('gWin').hidden) closeWin(); else M.hidden = true; } keys[e.key] = 1; kj(); if (e.key >= '1' && e.key <= String(SLOTS)) useSlot(G.bar[+e.key - 1]); });
  addEventListener('keyup', (e) => { keys[e.key] = 0; kj(); });
  hud();
}

/* ----- 전투력 ----- */
let mt = null, mtFrom = 0, mtT = 0;   // mt: 화면에 적힌 전투력(null이면 캐릭터가 막 바뀐 것), mtFrom: 알림이 뜨기 전의 값
function showMight() {
  const v = might(), was = mt; $('cp').textContent = mightText(v);
  if (G.party) { mt = null; return; }   // 레이드에서는 조작하는 캐릭터의 값만 보여 준다
  mt = v; if (was === null || was === v) return;
  if ($('menu').hidden) return gainMight(v - was);   // 사냥 중에는 얻은 것 줄에
  if ($('mtPop').hidden) mtFrom = was;   // 이어서 바뀌면 처음 값에서 얼마나 달라졌는지 합쳐서 보여 준다
  const d = v - mtFrom, p = $('mtPop'); p.hidden = !d; if (!d) return;
  p.className = 'mtPop ' + (d > 0 ? 'up' : 'down'); p.innerHTML = `전투력 ${mightText(v)} <b>${d > 0 ? '▲' : '▼'} ${mightText(Math.abs(d))}</b>`;
  clearTimeout(mtT); mtT = setTimeout(() => { p.hidden = true; }, 1800);
}
// 가끔 바뀌는 것
export const closeMenu = () => { $('menu').hidden = true; };
export function hud() {
  $('nm').textContent = `Lv.${G.lv} ${jobInfo().name}`; $('stage').textContent = G.run ? G.run.name : stageLabel(G.stage); $('gold').textContent = num(G.gold) + ' G';
  $('info').classList.toggle('lite', !!G.run); $('prog').textContent = G.run ? `몬스터 Lv.${G.run.lv}` : G.push ? `${G.hunt ? '보스 사냥' : '처치'} ${Math.min(G.kills, KILLS_PER_STAGE)}/${KILLS_PER_STAGE}` : '반복 사냥 중';
  $('chal').hidden = (G.push && !G.hunt) || !!G.boss || !!G.run; $('chal').textContent = G.hunt ? '보스 사냥 끝내기' : '보스에게 도전'; $('boss').hidden = !G.boss;
  $('auto').setAttribute('aria-pressed', G.auto); $('auto').textContent = G.auto ? '자동 ON' : '자동 OFF';
  for (let i = 0; i < SLOTS + BUFFS; i++) { const b = $('s' + i), s = skillOf(G.bar[i]); if (i >= SLOTS) { const off = !!s && G.mute.includes(s.id); b.hidden = !s; b.classList.toggle('off', off); if (s) b.setAttribute('aria-label', `${s.name} ${off ? '꺼짐' : '자동'}`); } b.classList.toggle('locked', !s); b.classList.toggle('follow', !!s?.link); b.classList.toggle('opens', opens(s)); b.lastElementChild.textContent = s ? s.name : '빈칸'; const im = b.querySelector('img'); im.hidden = !s; if (s && im.dataset.k !== s.name) { im.dataset.k = s.name; im.src = iconUrl(s.name); } }
  showMight(); portraitOf($('face'), G, 'face'); palFace();
  for (const [id, k] of [['potHp', 'hp'], ['potMp', 'mp']]) { const b = $(id); b.querySelector('b').textContent = G.bag[k]; b.querySelector('u').style.height = G.potT / 3 * 100 + '%'; b.setAttribute('aria-label', `${k === 'hp' ? '체력' : '마나'} 물약 ${G.bag[k]}개`); } $('potHp').classList.toggle('none', !G.bag.hp); $('potMp').classList.toggle('none', !G.bag.mp);
  const left = G.pts + G.sp; seen = Math.min(seen, left);
  $('menuBtn').textContent = canJob() ? '전직!' : left ? `메뉴 +${left}` : '메뉴'; $('menuBtn').classList.toggle('has', left > 0 || canJob());
  $('tabSkill').dataset.n = canJob() ? '!' : G.sp ? `+${G.sp}` : '';
  $('tabGrow').dataset.n = G.pts ? `+${G.pts}` : ''; $('growSeg').firstElementChild.textContent = G.pts ? `능력치 +${G.pts}` : '능력치';
  const qd = dayReadyCount(), qf = featReadyCount(); $('menuBtn').classList.toggle('gift', qd + qf > 0); $('tabQuest').classList.toggle('gift', qd + qf > 0);   // 받을 보상이 있으면 빨간 점
  $('questSeg').firstElementChild.textContent = qd ? `일일 임무 · ${qd}개 받기` : '일일 임무'; $('questSeg').children[1].textContent = qf ? `업적 · ${qf}개 받기` : '업적';
  if (!$('menu').hidden) { if (held) dirty = true; else menu(); }
}
let xpLv = 0;
// 매 프레임 부르는 것은 달라졌을 때만 적는다. 같은 값이라도 적으면 브라우저가 화면 배치를 다시 계산한다. 막대는 화면의 한 점보다 작은 차이를 세지 않는다
const text = (e, v) => { if (e.textContent !== v) e.textContent = v; }, flag = (e, c, on) => { if (e.classList.contains(c) !== on) e.classList.toggle(c, on); };
const size = (e, k, v, step = 0.25) => { v = Math.round(v / step) * step; if (e.at !== v) { e.at = v; e.style[k] = v + '%'; } };
let chips = '', heap = '';
// 쌓인 힘(연타, 반격, 집중 …): 스킬 버튼 옆의 숫자와 눈금. 가득 차면 숫자가 희게 빛난다
function pileUp() {
  const p = piled(), e = $('pile'), key = p ? p.name + p.say + '/' + p.n + '/' + p.max : ''; if (key === heap) return; heap = key; e.hidden = !p; if (!p) return;
  text($('pileN'), String(p.say)); text($('pileT'), p.name); flag(e, 'full', p.n >= p.max); const B = $('pileB'); while (B.children.length < p.max) B.append(document.createElement('u'));
  [...B.children].forEach((u, i) => { u.hidden = i >= p.max; flag(u, 'on', i < p.n); });
}
// 매 프레임 바뀌는 것
export function frame() {
  const h = G.hero, mhp = stat('hp'), mmp = stat('mp');
  size($('hp'), 'width', h.hp / mhp * 100); size($('mp'), 'width', h.mp / mmp * 100);
  text($('hpt'), `${brief(Math.min(Math.ceil(h.hp), Math.round(mhp)))}/${brief(mhp)}${h.shield + h.ward > 0 ? ` +${brief(h.shield + h.ward, 1e5)}` : ''}`); text($('mpt'), `${brief(Math.floor(h.mp))}/${brief(mmp)}`);
  const need = expNeed(G.lv), xt = `EXP ${(Math.floor(G.exp / need * 1000) / 10).toFixed(1)}%  ·  다음 레벨까지 ${num(Math.max(1, need - G.exp))}`;
  size($('xp'), 'width', G.exp / need * 100, 0.05); text($('xpt'), xt);
  if (G.lv !== xpLv) { if (xpLv && G.lv > xpLv) { const x = $('xpBar'); x.classList.remove('up'); void x.offsetWidth; x.classList.add('up'); } xpLv = G.lv; }   // 레벨이 오르면 한 번 빛난다
  pileUp();
  if (G.boss) size($('bosshp'), 'width', Math.max(0, G.boss.hp / G.boss.max * 100), 0.1);
  trialFrame(); partyFrame(); palFrame();
  const sec = (b, t) => text(b.querySelector('em'), t > 0 ? String(Math.ceil(t)) : '');
  sec($('potHp'), G.potT); sec($('potMp'), G.potT);
  for (let i = 0; i < SLOTS + BUFFS; i++) { const b = $('s' + i), s = skillOf(G.bar[i]), on = i >= SLOTS && s ? buffLeft(s) : 0; sec(b, i >= SLOTS ? on : s ? G.cd[s.id] : 0); flag(b, 'on', on > 0); size(b.querySelector('u'), 'height', s && !on ? (G.cd[s.id] || 0) / s.cd * 100 : 0, 0.5); flag(b, 'nomp', !!s && h.mp < mpOf(s)); flag(b, 'chain', !!(linked(s) || leads(s))); }
  const left = Object.keys(G.scr).filter(k => G.scr[k] > 0);
  if (!$('menu').hidden) for (const e of document.querySelectorAll('#shopU [data-scr]')) text(e, scrLeft(e.dataset.scr));
  const bf = left.map(k => `<span>${buffName(SHOP.use[k].name)} ${Math.ceil(G.scr[k])}</span>`).join('') + h.buffs.filter(b => !G.bar.some((id, i) => i >= SLOTS && skillOf(id)?.name === b.name)).map(b => `<span>${buffName(b.name)} ${Math.ceil(b.t)}</span>`).join('') + expChip() + backChip() + traitChip() + (G.combo ? `<span class="lk">연계 ${Math.ceil(Math.max(...G.combo.map(c => c.t)))}</span>` : ''); if (chips !== bf) { chips = bf; morph($('buffs'), [...el('div', '', bf).childNodes]); }
}
const expChip = () => { const k = expUp(G.lv), m = Math.ceil(expLeft() / 60); return k > 1 ? `<span>경험치 ${k}배 ${m > 60 ? `${Math.ceil(m / 60)}시간` : `${m}분`}</span>` : ''; };   // 경험치 행사(data.js의 EXP_EVENT)
const clock = (t) => { const s = Math.ceil(t), m = Math.floor(s / 60), p = (n) => String(n).padStart(2, '0'); return m < 60 ? `${m}:${p(s % 60)}` : `${Math.floor(m / 60)}:${p(m % 60)}:${p(s % 60)}`; };   // 남은 시간. 1:05, 1:02:05
const scrLeft = (k) => G.scr[k] > 0 ? `남은 시간 ${clock(G.scr[k])}` : '';   // 창을 그릴 때도 적어 둔다. 비워 두면 다음 프레임에 채울 때까지 깜박인다
function shopRow(box, name, desc, label, can, fn) {
  const d = document.createElement('div'), b = document.createElement('button'); d.className = 'shop';
  d.innerHTML = `<span>${name}</span><small>${desc}</small>`; b.textContent = label; b.disabled = !can; b.onclick = fn; d.append(b); box.append(d);
}
let shopSlot = 'weapon', shopAt = 'U';   // 상점에서 보고 있는 부위와 칸(U 물약과 주문서, W 장비)
function shop() {
  $('purse').textContent = `가진 돈 ${num(G.gold)} G`;
  const W = el('div', ''), U = el('div', '');   // 여기에 만들어 두고 끝에서 달라진 곳만 옮긴다
  for (const b of $('shopSeg').children) { const on = b.dataset.v === shopAt; b.setAttribute('aria-pressed', on); $('shop' + b.dataset.v).hidden = !on; } $('sOnly').hidden = shopAt !== 'W';
  const gear = (box, slot, list) => list.forEach((it, i) => {
    const price = it[it.length - 1], item = shopItem(G.cls, slot, i, G.job), now = G.eq[placeFor(G.eq, item)], own = !!now && now.g === 0 && now.name === item.name, old = !own && !better(item), tr = traitText(item);
    shopRow(box, item.name, `${say(mainText(item))}${tr ? `, ${say(tr)}` : ''} · Lv.${it[1]} 이상`, own ? '착용 중' : old ? '더 약함' : G.lv < it[1] ? `Lv.${it[1]}` : `${num(price)} G`, !own && !old && G.lv >= it[1] && G.gold >= price, () => buyGear(slot, i));
  });
  morph($('sOnly'), Object.entries(SLOT_NAME).map(([k, n]) => { const b = el('button', '', n); b.setAttribute('aria-pressed', k === shopSlot); b.onclick = () => { shopSlot = k; shop(); }; return b; }));
  gear(W, shopSlot, shopList(G.cls, shopSlot, G.job));
  for (const k in SHOP.use) {
    const it = SHOP.use[k], d = el('div', 'useRow', `<span>${it.name}${it.dur ? `<i data-scr="${k}">${scrLeft(k)}</i>` : ''}<b>${G.bag[k]}개 있음</b></span><small>${say(it.desc)}</small>`), row = el('div', 'gb');
    const add = (t, can, fn) => { const x = el('button', '', t); x.disabled = !can; x.onclick = fn; row.append(x); };
    add('사용', G.bag[k], () => { if (!useItem(k)) toast(potWhy(k), 1.5); });
    if (it.dur) add('모두 사용', G.bag[k] > 1, () => useItem(k, G.bag[k]));
    for (const n of [1, 10]) add(`${n}개 ${num(it.price * n)} G`, G.gold >= it.price * n, () => buyItem(k, n));
    d.append(row); U.append(d);
  }
  for (const [id, x] of [['shopW', W], ['shopU', U]]) morph($(id), [...x.childNodes]);
}
/* ----- 스킬트리 화면: 왼쪽은 나무, 오른쪽은 고른 것의 설명 ----- */
let pick = '0a0', armJob = -1;   // pick: 고른 스킬 id 또는 'job0' / 'job1'(다음 전직. 갈래가 없으면 job0), 'job0:2a0'은 그 전직의 스킬 미리 보기. armJob: 한 번 더 누르면 전직할 갈래
const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
// 앞 스킬을 써야 이어서 나가는 연계 스킬의 그림은 쇠틀에 넣어 다른 스킬과 구별한다(전투 화면의 칸은 hud에서)
const iconBox = (s) => { const im = `<img alt="" src="${iconUrl(s.name)}">`; return s.link ? `<i class="ironBox">${im}<b>연계</b></i>` : im; };
// 연계 한 줄: 쓰는 순서대로 그림을 쇠사슬로 잇고, 저마다 몇 차에 열리는지 적는다. 누르면 그 스킬을 본다. at: 지금 보는 스킬의 직업 갈래
const stepName = (t) => t ? t + '차' : '기본';
function chainBox(D, s, job, mine) {
  const l = chainOf(G.cls, job, s), more = job < 0 && CLASSES[G.cls].jobs.some((_, j) => chainOf(G.cls, j, s).length > l.length); if (!l.length && !more) return;
  const box = el('div', 'linkBox'), row = el('div', 'chainRow');
  (l.length ? l : [s]).forEach((k, n) => {
    if (n) row.append(el('i')); const own = G.sk[k.id] > 0, can = k.tier <= G.tier && mine, b = el('button', `${k.id === s.id ? 'me' : ''}${own ? '' : ' off'}`, `<img alt="" src="${iconUrl(k.name)}"><small>${stepName(k.tier)}</small>`);
    b.setAttribute('aria-label', `${stepName(k.tier)} ${k.name}`); b.disabled = !can && k.id !== s.id; b.onclick = () => { if (k.id === s.id) return; pick = k.id; armJob = -1; menu(); }; row.append(b);
  });
  if (more) row.append(el('i'), el('button', 'off', `<b>?</b><small>${FORK}차</small>`)); row.lastChild.disabled ||= more;
  const at = l.findIndex(k => k.id === s.id), nx = l[at + 1];
  box.append(row, el('p', '', at > 0 ? `<b>이어지면</b> ${linkText(s)}` : nx ? `<b>연계</b> 다음은 ${nx.name}${nx.tier > G.tier ? ` (${nx.tier}차에 열림)` : ''}` : `<b>연계</b> ${FORK}차에서 고르는 갈래마다 다르게 이어집니다`)); D.append(box);
}
function skillRow(box, label, list, preview) {
  const row = el('div', 'trow', `<h4>${label}</h4>`);
  list.forEach((s) => {
    const r = preview ? 0 : G.sk[s.id] || 0, can = !preview && !learnBlock(s), key = preview ? preview + s.id : s.id;
    if (s.prev) row.append(el('i', (s.from === s.prev ? 'link chained' : 'link') + (!preview && (G.sk[s.prev] || 0) >= s.need ? ' on' : '')));
    const b = el('button', `node ${s.kind}${s.link ? ' follow' : ''}${r ? ' own' : ''}${can ? ' can' : ''}`, `${iconBox(s)}<span>${s.name}</span><em>${r ? `${r}/${SKILL_MAX}` : `Lv.${s.lv}`}</em>`);
    b.setAttribute('aria-pressed', pick === key); b.onclick = () => { pick = key; armJob = -1; menu(); }; row.append(b);
  });
  box.append(row);
}
const ownSkills = () => allSkills(G.cls, G.job, G.tier);   // 지금 직업으로 볼 수 있는 스킬
// 스킬 창을 열 때: 찍을 포인트가 남았는데 고른 스킬을 더 못 올리면, 올릴 수 있는 스킬을 골라 보이는 곳까지 넘겨 준다
function toLearn() {
  const go = G.sp > 0 && !/^job/.test(pick) && (!skillOf(pick) || learnBlock(skillOf(pick))) && ownSkills().filter(s => !learnBlock(s)).at(-1);
  if (go) { pick = ownSkills().find(s => s.tier === go.tier && !learnBlock(s)).id; armJob = -1; } menu();
  if (go) $('tree').querySelector('.node[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest' });
}
/* 스킬 칸 고르기: 지금 올려 둔 칸을 전투 화면과 같은 자리에 보여 주고, 누른 칸에 바로 올린다 */
const PAD = [5, 2, 3, 4, 1, 0];   // 전투 화면의 배치 (윗줄, 아랫줄)
let place = '', placeMsg = '';    // place: 칸을 고르는 중인 스킬 id
const openPad = (s, msg = '') => { place = s.id; placeMsg = msg; menu(); };
function slotPad(D, s) {
  const at = G.bar.indexOf(s.id), pad = el('div', 'pad');
  D.append(el('div', 'dHead', `${iconBox(s)}<b>${s.name}</b>`), el('p', '', placeMsg || (at < 0 ? '올릴 칸을 누르세요. 그 칸의 스킬과 바뀝니다.' : '옮길 칸을 누르세요. 두 칸이 서로 바뀝니다.')));
  for (const i of PAD) {
    const o = skillOf(G.bar[i]), b = el('button', 'slot' + (i === at ? ' me' : '') + (o?.link ? ' follow' : opens(o) ? ' opens' : ''), `<i class="ic">${o ? `<img alt="" src="${iconUrl(o.name)}">` : ''}</i><span>${o ? o.name : '빈칸'}</span>`);
    b.onclick = () => { if (i === at) return; placeMsg = !o ? '올렸습니다.' : at < 0 ? `${o.name} 대신 올렸습니다.` : `${o.name} 자리와 바꿨습니다.`; putSkill(s.id, i); menu(); }; pad.append(b);
  }
  const ok = el('button', 'main', at >= 0 ? '완료' : placeMsg ? '나중에' : '취소'); ok.onclick = () => { place = ''; menu(); }; D.append(pad, ok);
}
/* 단계(기본, 1차, 2차…)마다 접고 편다. 다 찍은 단계와 아직 전직하지 않은 단계는 접혀 있고, 직접 접거나 편 것은 이 기기에 기억한다 */
const FOLD = 'fantasy-rpg-fold';
let folds = {}; try { folds = JSON.parse(localStorage.getItem(FOLD)) || {}; } catch { /* 저장 불가 환경 */ }
const foldKey = (t) => `${slotNow()}:${G.cls}:${t}`;
const isOpen = (t, auto) => folds[foldKey(t)] ?? auto;
function foldBtn(t, open, name) {
  const b = el('button', 'fold', open ? '−' : '+'); b.setAttribute('aria-expanded', open); b.setAttribute('aria-label', `${name} 스킬 ${open ? '접기' : '펴기'}`);
  b.onclick = () => { folds[foldKey(t)] = !open; try { localStorage.setItem(FOLD, JSON.stringify(folds)); } catch { /* 무시 */ } menu(); }; return b;
}
const traitChip = () => { const t = trait()?.pip ? null : traitNow(); return t?.on ? `<span class="tr">${t.name} ${t.n}</span>` : ''; };
const traitBox = (t, job = G.job) => el('div', 'linkBox trait', `<b>특성 · ${t.name}</b><p>${say(giftText(t))}</p>${byDefOf(G.cls, job) ? `<p>${say(defText(job))}</p>` : ''}`);
const defText = (job) => `스킬 피해는 공격력 대신 방어력의 ${Math.round(byDefOf(G.cls, job) * 100)}%로 계산한다. 반격도 방어력으로, 기본 공격은 공격력으로 계산한다.`;
let drawn = '';
function skillPane() {
  if (place !== pick) place = '';
  // 바뀐 것이 없으면 다시 그리지 않는다. 사냥 중에 다시 그리면 누르고 있던 버튼이 사라져 터치가 씹힌다
  const now = JSON.stringify([G.cls, G.lv, G.job, G.tier, G.sk, G.sp, G.bar, G.mute, pick, armJob, place, placeMsg, folds, slotNow(), resetsLeft()]); if (now === drawn) return; drawn = now;
  const c = CLASSES[G.cls], T = $('tree'), D = $('detail'); T.innerHTML = ''; D.innerHTML = '';
  const rows = (tier, job, preview) => { const l = tierSkills(G.cls, job, tier); skillRow(T, '액티브', l.filter(s => s.kind === 'a'), preview); skillRow(T, '패시브', l.filter(s => s.kind === 'p'), preview); };
  const sp = el('div', 'spLeft', `<span>남은 스킬포인트 <b>${G.sp}</b></span>`); T.append(sp);
  if (resetsLeft() > 0) {
    const b = el('button', '', `스킬 초기화권 ${resetsLeft()}장`); b.disabled = spentSp() < 1; sp.append(b);
    b.onclick = () => ask('스킬을 초기화할까요?', `스킬에 찍은 ${spentSp()}포인트를 모두 돌려받아 다시 찍습니다.\n직업과 능력치는 그대로입니다. 초기화권 1장을 쓰고, 되돌릴 수 없습니다.`, '초기화', () => { if (resetSkills()) { place = ''; pick = '0a0'; armJob = -1; menu(); } });
  }
  const own = Array.from({ length: G.tier + 1 }, (_, t) => { const l = tierSkills(G.cls, G.job, t); return { t, sum: l.reduce((a, s) => a + (G.sk[s.id] || 0), 0), max: l.length * SKILL_MAX, name: `${t ? t + '차' : '기본'} ${tierOf(G.cls, G.job, t).name}` }; });
  const head = (name, note, b) => { const h = el('div', 'tHead', `<h3>${name}</h3><small>${note}</small>`); h.append(b); h.onclick = (e) => { if (e.target !== b) b.click(); }; T.append(h); };
  const full = own.filter(o => o.sum === o.max), group = full.length > 1, all = group && isOpen('done', false);   // 다 배운 단계가 둘 이상이면 한 줄로 묶는다
  if (group) head(all ? '다 배운 단계' : full.map(o => o.name).join(' · '), all ? '' : '모두 배움', foldBtn('done', all, '다 배운 단계'));
  for (const { t, sum, max, name } of own) {
    if (group && sum === max && !all) continue;
    const open = isOpen(t, sum < max); head(name, sum === max ? '모두 배움' : `${sum}/${max}`, foldBtn(t, open, name));
    if (t === FORK && trait()) T.append(traitBox(trait())); if (open) rows(t, G.job);
  }
  const tier = G.tier + 1, fork = tier === FORK, next = tier in TIER_LV ? fork ? c.jobs : [tierOf(G.cls, G.job, tier)] : [];   // 다음 전직
  next.forEach((j, i) => {
    const b = el('button', 'jobBtn' + (canJob() ? ' can' : ''), `<b>${tier}차 ${j.name}</b><small>${j.role}</small>`); b.setAttribute('aria-pressed', pick === 'job' + i);
    b.onclick = () => { pick = 'job' + i; armJob = -1; menu(); };
    const key = `${tier}-${i}`, open = isOpen(key, canJob()), h = el('div', 'tHead'); h.append(b, foldBtn(key, open, `${tier}차 ${j.name}`)); T.append(h); if (open) rows(tier, fork ? i : G.job, `job${i}:`);
  });
  const m = /^job(\d)(?::(.+))?$/.exec(pick), i = m && fork ? +m[1] : G.job, j = m && next[m[1]];   // 미리 보는 전직의 갈래와 직업
  if (m ? !j || (m[2] && m[2][0] != tier) : !skillOf(pick)) { pick = '0a0'; return skillPane(); }
  if (m && !m[2]) {
    D.append(el('b', '', j.name), el('p', '', j.desc)); if (fork && j.trait) D.append(traitBox(j.trait, +m[1]));
    D.append(el('small', '', `전직하면 바로: ${say(modText(j.bonus))}, 스킬포인트 +${SP_JOB}`));
    const n = +m[1], b = el('button', 'main', canJob() ? armJob === n ? '한 번 더 누르면 전직합니다' : `${ro(j.name)} 전직` : `레벨 ${TIER_LV[tier]}에 전직`); b.disabled = !canJob();
    b.onclick = () => { if (armJob === n) { armJob = -1; pick = tier + 'a0'; chooseJob(n); } else armJob = n; menu(); };
    D.append(b); if (fork) D.append(el('small', '', '갈래는 한 번 고르면 바꿀 수 없습니다.')); return;
  }
  const s = m ? tierSkills(G.cls, i, tier).find(x => x.id === m[2]) : skillOf(pick), r = m ? 0 : G.sk[s.id] || 0;
  if (place) return slotPad(D, s);
  D.append(el('div', 'dHead', `${iconBox(s)}<span><b>${s.name}</b><small>${s.kind === 'a' ? `${isBuff(s) ? s.fx.spirit || s.fx.type === 'summon' ? '소환' : '버프' : s.link ? '연계 공격' : '공격'} · ${r}/${SKILL_MAX}</small><small>마나 ${num(mpOf(s))} · ${s.cd}초` : `패시브 · ${r}/${SKILL_MAX}</small><small>항상 적용`}</small></span>`), el('p', '', (r ? '' : '1레벨: ') + say(tell(s, r), i)));
  if (r && r < SKILL_MAX) D.append(el('p', 'next', `다음 레벨: ${s.kind === 'p' ? say(describe(s, r + 1), i) : nextOf(say(describe(s, r)), say(describe(s, r + 1)))}`));
  if (s.up) D.insertAdjacentHTML('beforeend', upRows(s, r, say));
  if (s.fx?.mul && byDefOf(G.cls, i)) D.append(el('small', '', `방어력의 ${Math.round(byDefOf(G.cls, i) * 100)}%로 계산` + (m ? '' : ` (${num(stat('def') * byDefOf(G.cls, i))})`)));
  if (s.fx?.song) D.append(el('small', '', '동료에게는 절반만큼 갑니다. 같은 능력치는 가장 센 연주만 듣습니다.'));
  if (s.kind === 'a') chainBox(D, s, i, !m);
  if (m) { D.append(el('small', '', `${ro(j.name)} 전직하면 배울 수 있습니다.`)); return; }
  const why = learnBlock(s), b = el('button', 'main', r ? why.replace('스킬포인트', '포인트') || '레벨 올리기' : why || '배우기'); b.disabled = !!why; b.onclick = () => { if (learn(s.id) && s.kind === 'a' && !r && !G.bar.includes(s.id) && !trails(s)) openPad(s, '배웠습니다! 칸이 가득 찼으니 바꿀 칸을 누르세요.'); }; if (s.kind !== 'a' || !r) D.append(b);
  else {   // 배운 액티브는 버튼을 한 줄에 모아 긴 설명도 넘기지 않고 보이게 한다
    const on = G.bar.includes(s.id), row = el('div', 'dBtns'), add = (t, fn) => { const x = el('button', '', t); x.onclick = fn; row.append(x); }; row.append(b);
    if (isBuff(s)) { D.append(el('small', '', '버프 칸에서 저절로 씁니다.')); add(G.mute.includes(s.id) ? '자동 켜기' : '자동 끄기', () => toggleBuff(s.id)); }
    else {
      if (trails(s)) D.append(el('small', '', on ? '칸에서 내려도 저절로 이어집니다.' : '칸에 없어도 저절로 이어집니다.'));
      add(on ? '옮기기' : '칸에 올리기', () => openPad(s)); if (on) add('내리기', () => equip(s.id));
    }
    D.append(row);
  }
}
function menu() {
  dirty = false; PANES[shown]();
}
/* ----- 능력치: 먼저 나눠 보고 "적용"을 눌러야 찍힌다 ----- */
let draft = {};   // 아직 적용하지 않은 포인트
const used = () => Object.values(draft).reduce((a, b) => a + b, 0);
function addPt(k, n) { const v = (draft[k] || 0) + n; if (v < 0 || (n > 0 && used() >= G.pts)) return false; draft[k] = v; charPane(); return true; }
const recText = () => Object.entries(recOf(G.cls, G.job, G.tier)).map(([k, n]) => `${ATTRS.find(a => a[0] === k)[2]} ${n}`).join(' · ');   // 추천대로 나누기의 비율
function initPoints() {
  for (const [k, en, ko, what] of ATTRS) {
    const d = el('div', '', `<span><b>${en}</b> ${ko}</span><small>${what}</small>`), mk = (t, n, name) => {
      const b = el('button', '', t); b.setAttribute('aria-label', `${ko} ${name}`); let t0 = 0, rep = false;
      const stop = () => clearTimeout(t0), go = () => { rep = true; if (addPt(k, n)) t0 = setTimeout(go, 70); };   // 길게 누르면 계속 찍힌다
      b.addEventListener('pointerdown', () => { rep = false; stop(); t0 = setTimeout(go, 400); });
      for (const e of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(e, stop);
      b.oncontextmenu = (e) => e.preventDefault(); b.onclick = () => { if (!rep) addPt(k, n); rep = false; }; return b;
    };
    d.append(mk('−', -1, '내리기'), el('em', ''), mk('+', 1, '올리기')); d.dataset.k = k; $('ups').append(d);
  }
  $('rec').onclick = () => { draft = recommend(G.pts); charPane(); };
  $('ptRe').onclick = () => ask('능력치를 초기화할까요?', `능력치에 찍은 ${spentPts()}포인트를 모두 돌려받아 다시 찍습니다.\n${jobInfo().name} 추천은 ${recText()}입니다.\n캐릭터마다 한 번만 쓸 수 있고, 되돌릴 수 없습니다.`, '초기화', () => { draft = {}; if (resetAttr()) menu(); });
  $('ptNo').onclick = () => { draft = {}; charPane(); };
  $('ptOk').onclick = () => { const d = draft; draft = {}; for (const k in d) allocate(k, d[k]); charPane(); };
}
/* 능력치 창에 보이는 수치. [이름, 값(능력치 모음 s), 적는 법, 보일 조건]. derive()에 능력치를 더하면 여기에도 더한다 */
const pct = (v) => +(v * 100).toFixed(1) + '%', dec = (t) => (v) => +v.toFixed(2) + t, per = (v) => '초당 ' + (+v.toFixed(1)).toLocaleString(), at = (k) => (s) => s[k];
const inRune = (k) => () => runesOf(G.cls).some(id => runeOf(id, G.job).mods?.some(m => m[0] === k));   // 이 직업의 각인석에 있는 것만
const STATS = [
  ['공격', [['공격력', at('atk'), num], ['치명타 확률', at('crit'), pct], ['치명타 피해', at('cdmg'), pct], ['강화치명타 확률', (s) => overCrit(s.crit), pct, () => false], ['공격 간격', at('aspd'), dec('초')], ['사거리', at('range'), dec('칸')], ['스킬 공격력', (s) => s.def * byDefOf(G.cls, G.job), num, () => byDefOf(G.cls, G.job)], ['스킬 피해', at('sdmg'), pct], ['재사용 시간 감소', at('cdr'), pct], ['연계 피해', at('link'), pct], ['지속 피해', at('dotUp'), pct], ['정령·소환수 피해', at('pet'), pct, () => traitOf(G.cls, G.job)?.bond || allSkills(G.cls, G.job, G.tier).some(x => x.fx?.pet)], ['기본 공격 독', at('venom'), pct], ['가까운 적 피해', at('near'), pct, () => partOf(G.cls, G.job) === 'melee'], ['먼 적 피해', at('far'), pct, () => partOf(G.cls, G.job) === 'ranged'], ['반격 피해', (s) => s.thorns * (backDefOf(G.cls, G.job) || 1), pct],
    ['보스 피해', at('giant'), pct, inRune('giant')], ['스킬 연발', at('echo'), pct, inRune('echo')], ['처치 폭발', at('blast'), pct, inRune('blast')], ['남는 연타', at('keep'), pct, inRune('keep')], ['특성 효과', at('trait'), pct, inRune('trait')], ['색 터짐 피해', at('paint'), pct, () => paintOf(G.cls, G.job)], ['연주 효과', at('song'), pct, () => allSkills(G.cls, G.job, G.tier).some(x => x.fx?.song)]]],
  ['생존 · 보조', [['체력', at('hp'), num], ['방어력', at('def'), num], ['회피 확률', at('dodge'), pct], ['체력 회복', (s) => s.hp * s.regen, per], ['흡혈', at('ls'), pct], ['처치 시 체력', at('killHp'), pct], ['회복량', at('heal'), pct], ['동료에게 가는 효과', at('aid'), pct, () => partOf(G.cls, G.job) === 'aid'], ['도발 시간', at('hold'), pct, () => partOf(G.cls, G.job) === 'tank'], ['되살아남', at('revive'), pct, inRune('revive')], ['마나', at('mp'), num], ['마나 회복', (s) => s.mp * s.mpr * manaOf(G.cls).rate, per], ['처치 시 마나', at('killMp'), pct], ['이동 속도', at('spd'), dec('칸')], ['골드 획득', at('gold'), pct], ['경험치 획득', at('exp'), pct], ...Object.entries(CHAIN).map(([k, C]) => [C.name, at(k), C.raw ? dec(C.raw) : pct, () => false])]],
];
function charPane() {
  const c = CLASSES[G.cls], n = used(), attr = { ...G.attr }; for (const k in draft) attr[k] += draft[k];
  const pow = might(), plus = might({ attr }) - pow, now = preview(), to = preview({ attr }), cur = {}; for (const k in now) cur[k] = stat(k);
  const row = ([name, get, f, when]) => {
    const v = get(cur); if (when && !v && !when()) return '';
    const d = n ? get(to) - get(now) : 0, t = d && f(Math.abs(d)).replace(/초당 |초/g, '');
    return `<div${v ? '' : ' class="zero"'}><span>${say(name)}</span><b>${parseFloat(t) ? f(v).replace('초당 ', '') : f(v)}${parseFloat(t) ? `<i>${d > 0 ? '+' : '−'}${t}</i>` : ''}</b></div>`;
  };
  const made = el('div', ''); made.innerHTML = `<div class="mtRow"><span>${jobInfo().name} Lv.${G.lv}</span><span>전투력</span><b>${mightText(pow)}${plus ? `<i>${plus > 0 ? '+' : '−'}${mightText(Math.abs(plus))}</i>` : ''}</b></div>`
    + STATS.map(([t, l]) => `<section><h4>${t}</h4>${l.map(row).join('')}</section>`).join('') + `<div><span>골드</span><b>${num(G.gold)} G</b></div><div><span>최고 기록</span><b>${stageLabel(G.best)}</b></div>`; morph($('stats'), [...made.childNodes]);
  $('ptsLabel').textContent = `능력치 · 남은 포인트 ${G.pts - n}`; $('rec').hidden = n > 0; $('rec').disabled = !G.pts; $('ptRe').hidden = n > 0 || !canResetAttr(); $('ptRe').disabled = spentPts() < 1; if (!$('ptRe').hidden) $('ptsLabel').textContent = `남은 포인트 ${G.pts}`; $('rec').textContent = $('ptRe').hidden ? '추천대로 나누기' : '추천대로'; $('ptNo').hidden = $('ptOk').hidden = !n;
  for (const d of $('ups').children) {
    const k = d.dataset.k, v = draft[k] || 0, [minus, plus] = d.querySelectorAll('button');
    d.querySelector('small').textContent = say(attrText(G.cls, k, G.job)); d.querySelector('em').textContent = c.attr[k] + G.attr[k] + v; d.classList.toggle('chg', v > 0); minus.disabled = !v; plus.disabled = n >= G.pts;
  }
}
