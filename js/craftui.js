// "제작" 탭: 재료로 만드는 것을 모두 모은 곳. 장비 합성과 옵션 다시 뽑기(js/craft.js), 세트 장비 만들기와 관리(나눠 주기·올리기·분해·세트 바꾸기, js/raid.js), 날개(js/wing.js), 속성석(js/dungeon.js), 권능석(js/pow.js), 각인석(js/rune.js)
// 다른 창에는 만드는 버튼을 두지 않고 openCraft(창, 고를 것)로 여기를 연다. 새 제작은 index.html의 craftSeg와 pane○○, ui.js의 GROUPS·PANES에 더한다
import { G, say, better, might, toggleLock, runeAct } from './game.js';
import { FUSE, mightText, GRADES, SLOT_NAME, MYTHIC, DIVINE_LV, STONES, POW, POWERS, powText, powName, RUNE, SHARD, runesOf, runeOf, runeText, ELEMENTS, ELEM, setLabel, SET_GRADE, partOf, RAID, RAID_FORMS, raidForm, formTiers, raidGearLv, SETS, PARTS, fitSet, bothWord, WINGS, wingFx, wingLabel, modText } from './data.js';
import { nextGrade, wingNext, linesOf } from './items.js';
import { fuse, fuseList, fuseWeak, fuseLv, fuseGold, fusePlan, rollable, rollCost, rollOpts, pickOpts, rollGain } from './craft.js';
import { raid, fragOf, crew, nameOf, trade, assign, swapsOf, swapSet, raise, affordable, canRaise, raiseCost, melt, meltOf, meltLoot, LOOT_MELT } from './raid.js';
import { wingsOf, wingTiers, makeCost, craftWing, canRaiseWing, raiseCost as wingCost, raiseWing, meltOf as wingMelt, meltWing } from './wing.js';
import { wingCard } from './wingui.js';
import { mergeCost, mergePow, drawPows } from './pow.js';
import { mergeGems } from './dungeon.js';
import { runeLv, runeLeft, runeCost, tradeRune, grindRune, drawRunes } from './rune.js';
import { gradeName, pic, cell, setList, partLine, drawWin, closeWin, openItem, openLocks, lockedItems } from './gearui.js';
import { givers, kindName, pieceName } from './raidui.js';
import { powPic, powHtml, powsText } from './powui.js';
import { runeNames } from './riftui.js';
import { iconUrl } from './icons.js';
import { ask } from './ask.js';
import { toast, openTab } from './ui.js';
import { morph } from './morph.js';
import { save, slotNow } from './save.js';

const num = (n) => Math.round(n).toLocaleString();
const el = (tag, cls = '', html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const btn = (html, fn, cls = '', on) => { const b = el('button', cls, html); b.disabled = !fn; b.onclick = fn || null; if (on !== undefined) b.setAttribute('aria-pressed', on); return b; };
const two = (L, D) => { const w = el('div', 'treeWrap mkWrap'); w.append(L, D); return w; };
const grade = (g) => `<b style="--c:${GRADES[g].col}">${GRADES[g].name}</b>`;
const SURE = 2;   // 이 등급(Epic)부터는 재료로 쓰기 전에 묻는다. 분해와 같다

let from = 0, slot = 'weapon', picks = new Set(), last = null, note = '';   // 합성: 재료 등급, 만들 부위, 고른 재료, 마지막에 누른 장비, 방금 한 일
let made = null;                          // 방금 만든 장비
let want = { set: '', kind: 'weapon' }, make = 0, drawn = '';   // 세트 만들기: 세트와 부위, 장비 레벨
let first = null, mode = '', swapTo = '', ups = new Set();   // 세트 관리: 고른 장비(주인 없는 것은 묶음의 이름), 'give' 받을 캐릭터나 'swap' 바꿀 세트나 'many' 한 번에 올릴 장비를 고르는 중, 바꿀 세트, 올리려고 고른 것
let dice = null, hold = new Set();         // 옵션 다시 뽑기: 고른 장비, 잠근 줄의 번호
let plume = null, hatch = false, feat = { kind: '', lv: 0 };   // 날개: 고른 날개, 새로 만드는 중인지, 만들 종류와 레벨
let gem = null;                           // 속성석: 만들 [속성, 등급]
let stone = null, rune = '', said = '', drew = '';   // drew: 방금 조각으로 뽑은 것, 고른 권능석 [종류, 만들 등급], 고른 각인석, 방금 한 일
export function resetCraft() { picks = new Set(); last = made = first = stone = gem = dice = plume = null; hatch = false; feat = { kind: '', lv: 0 }; hold.clear(); ups.clear(); mode = note = said = drew = rune = drawn = ''; make = 0; want.set = ''; }
export function openCraft(name, it = null) {
  if (G.party) return; said = drew = '';
  if (name === 'PowUp') { if (it) stone = [it[0], Math.max(1, it[1])]; } else if (name === 'RuneUp') rune = it || rune; else if (name === 'GemUp') gem = it || gem; else if (name === 'Roll') { if (it !== dice) hold.clear(); dice = it; } else if (name === 'Kit') { first = it; mode = ''; } else if (name === 'Wing') { plume = it; hatch = !it; }
  closeWin(); openTab(name); document.getElementById('pane' + name).scrollTop = 0;
}

/* ----- 장비 합성 ----- */
export function fusePane(box) {
  const redo = () => fusePane(box), list = fuseList(from), now = might(), ups = new Set(list.filter(it => better(it, undefined, now)));
  for (const it of picks) if (!list.includes(it)) picks.delete(it);   // 그사이 분해했거나 착용했거나 잠근 것
  if (!list.includes(last)) last = null; if (!G.inv.includes(made)) made = null;
  const l = [...picks], full = l.length === FUSE.n, lv = l.length ? fuseLv(l) : 0, cost = lv ? fuseGold(from, lv) : 0, weak = fuseWeak(from), plan = fusePlan(from), to = from + 1;
  const tabs = el('div', 'segs mkGrades'), L = el('div', 'treeCol'), D = el('div', 'detail'), grid = el('div', 'mkGrid');
  for (let g = 0; g < FUSE.top; g++) tabs.append(btn(`${GRADES[g].name} → ${GRADES[g + 1].name}<small>재료 ${fuseList(g).length}개</small>`, () => { from = g; picks.clear(); last = made = null; note = ''; redo(); }, '', g === from));
  for (const it of [...list].sort((a, b) => ups.has(a) - ups.has(b) || a.lv - b.lv)) {
    const c = cell(it, now, () => { last = it; made = null; note = ''; if (picks.has(it)) picks.delete(it); else if (picks.size < FUSE.n) picks.add(it); else note = `재료는 ${FUSE.n}개까지입니다.`; redo(); }); c.setAttribute('aria-pressed', picks.has(it)); grid.append(c);
  }
  L.append(tabs, el('small', '', last ? `${grade(last.g)} ${last.name} · Lv.${last.lv} ${SLOT_NAME[last.slot]}${ups.has(last) ? ' · <b style="color:var(--good)">지금 낀 것보다 강함</b>' : ''}` : list.length ? `재료로 쓸 장비 ${FUSE.n}개를 누르세요. ▲는 지금 낀 것보다 강한 장비입니다.` : ''), list.length ? grid : el('p', 'tNote', `가방에 재료로 쓸 ${GRADES[from].name} 장비가 없습니다.`));
  const five = el('div', 'mkFive'); for (let i = 0; i < FUSE.n; i++) { const it = l[i]; five.append(it ? cell(it, now, () => { picks.delete(it); redo(); }) : el('div', 'cell')); }
  const kinds = el('div', 'mkSlots'); for (const k in SLOT_NAME) kinds.append(btn(SLOT_NAME[k], () => { slot = k; redo(); }, '', k === slot));
  const done = (r, n) => { picks.clear(); last = null; made = r; note = n > 1 ? `${n}번 합성했습니다.` : ''; save(G); redo(); };
  const go = () => { const r = fuse(l, slot); if (r) done(r, 1); };
  const all = () => { const P = fusePlan(from); let r = null, n = 0; for (const m of P) { const x = fuse(m, slot); if (x) { r = x; n++; } } if (r) done(r, n); };
  const strong = l.filter(it => ups.has(it)).length, bad = (text, fn) => ask('이 장비로 합성할까요?', text, '합성', fn, true);
  if (made) D.append(btn(`${pic(made)}<span>${note || '만들었습니다.'} <u>보기</u><br>${gradeName(made)}</span>`, () => openItem(made), 'mkMade'));
  else D.append(five, el('small', '', note || (lv ? `만들어지는 것: Lv.${lv} ${grade(to)} ${SLOT_NAME[slot]}` : `재료 ${FUSE.n}개 → ${grade(to)} ${SLOT_NAME[slot]} 1개`)));
  D.append(kinds);
  const auto = el('div', 'dBtns'); D.append(auto); auto.append(btn(weak.length >= FUSE.n ? '약한 것부터<br>고르기' : `약한 장비<br>${weak.length}/${FUSE.n}`, weak.length >= FUSE.n ? () => { picks = new Set(weak.slice(0, FUSE.n)); last = made = null; note = ''; redo(); } : null));
  if (plan.length > 1) auto.append(btn(`약한 장비로<br>${plan.length}번 합성`, () => bad(`${GRADES[from].name} 장비 ${plan.length * FUSE.n}개 → ${GRADES[to].name} ${SLOT_NAME[slot]} ${plan.length}개\n${num(plan.reduce((a, m) => a + fuseGold(from, fuseLv(m)), 0))} G를 씁니다. 끼어도 전투력이 오르지 않는 장비만 씁니다. 되돌릴 수 없습니다.`, all)));
  D.append(btn(cost && G.gold < cost ? `골드 부족 (${num(cost)} G)` : cost ? `합성 (${num(cost)} G)` : '합성', full && G.gold >= cost ? () => (from >= SURE || strong ? bad(`${GRADES[from].name} 장비 ${FUSE.n}개 → Lv.${lv} ${GRADES[to].name} ${SLOT_NAME[slot]}\n${strong ? `지금 낀 것보다 강한 장비가 ${strong}개 들어 있습니다. ` : ''}재료는 사라지고 되돌릴 수 없습니다.`, go) : go()) : null, 'main'));
  L.append(el('p', 'tNote', `같은 등급 ${FUSE.n}개와 골드로 한 등급 높은 장비를 만듭니다. 부위는 고르고 옵션은 무작위입니다. 레벨은 재료의 평균입니다. ${GRADES[FUSE.top].name}까지 만들 수 있고, Mythic부터는 보스와 레이드 등에서만 나옵니다. 낀 장비, 잠근 장비, 세트 장비는 재료에 나오지 않습니다.`));
  morph(box, [two(L, D)]);
  drawWin();
}

/* ----- 옵션 다시 뽑기 ----- */
export function rollPane(box) {
  const redo = () => rollPane(box), list = rollable(), worn = new Set([...Object.values(G.eq), G.wing.eq]); if (!list.includes(dice)) { dice = list.find(it => it.re) || list[0] || null; hold.clear(); }
  const it = dice, L = el('div', 'treeCol'), D = el('div', 'detail'), grid = el('div', 'mkGrid');
  for (const x of list) {
    const c = cell(x, undefined, () => { if (x !== dice) hold.clear(); dice = x; redo(); }); c.querySelector('.up')?.remove(); c.setAttribute('aria-pressed', x === it); if (worn.has(x)) c.querySelector('span').textContent = '착용 중'; if (x.re) c.insertAdjacentHTML('beforeend', '<i class="up">새 옵션</i>'); grid.append(c);
  }
  L.append(el('div', 'rlHave', `<span>골드 <b>${num(G.gold)}</b></span><span>강화석 <b>${num(G.bag.stone)}</b></span>`), el('p', 'tNote', '새로 나온 것을 보고 바꿀지 고릅니다. 지킬 옵션은 눌러서 잠그세요. 많이 잠글수록 비싸집니다.'), list.length ? grid : el('p', 'tNote', '옵션이 붙은 장비가 없습니다. Rare부터 옵션이 붙습니다.'));
  if (!it) D.append(el('small', '', '고른 장비가 없습니다.'));
  else {
    const A = linesOf(it), B = it.re && linesOf({ ...it, ...it.re }), rows = el('div', 'rlRows'), cost = rollCost(it, hold.size), up = B ? rollGain(it) : 0, full = (x) => Math.abs(x.v) >= Math.abs(x.top) - 1e-9, say1 = (x) => `<span>${say(x.text)}</span><small>${full(x) ? '최대' : `/ ${x.end}`}</small>`;
    D.append(el('div', 'rlName', `${gradeName(it)}<small>${GRADES[it.g].name} · Lv.${it.lv} ${SLOT_NAME[it.slot] || '날개'}</small>`), rows);
    rows.append(el('em', '', '지금 옵션 / 최대 (누르면 잠금)'), el('em', '', `새 옵션${B ? ` <span style="color:var(--${up > 0 ? 'good' : up < 0 ? 'bad' : 'dim'})">전투력 ${up ? `${up > 0 ? '▲' : '▼'} ${mightText(Math.abs(up))}` : '그대로'}</span>` : ''}`));
    A.forEach((a, i) => {
      const on = hold.has(i), b = B?.[i], can = on || hold.size < A.length - 1, gap = b && a.id === b.id ? Math.abs(b.v) - Math.abs(a.v) : 0, t = btn(say1(a), can ? () => { on ? hold.delete(i) : hold.add(i); redo(); } : null, full(a) ? 'full' : '', on); t.setAttribute('aria-label', `${say(a.text)}, ${on ? '잠금 풀기' : '잠그기'}`);
      rows.append(t, el('div', b ? `${full(b) ? 'full ' : ''}${gap > 0 ? 'up' : gap < 0 ? 'down' : ''}` : 'no', b ? a.id === b.id && !gap ? '<small>그대로</small>' : say1(b) : on ? '<small>잠금</small>' : '<small>?</small>'));
    });
    const poor = G.gold < cost.gold ? '골드 부족' : G.bag.stone < cost.stone ? '강화석 부족' : '', go = () => { if (rollOpts(it, hold)) save(G); redo(); }, end = (take) => () => { if (pickOpts(it, take)) save(G); redo(); }, pair = el('div', 'dBtns');
    pair.append(btn('원래 옵션 지키기', B ? end(false) : null), btn('새 옵션으로 바꾸기', B ? end(true) : null, up > 0 ? 'main' : ''));
    D.append(pair, btn(`${poor || (B ? '새 옵션을 버리고 다시 뽑기' : '다시 뽑기')}<br>${num(cost.gold)} G · 강화석 ${cost.stone}개`, poor ? null : () => up > 0 ? ask('더 좋은 새 옵션을 버릴까요?', `새 옵션으로 바꾸면 전투력이 ${mightText(up)} 오릅니다.\n다시 뽑으면 이 옵션은 사라집니다.`, '버리고 뽑기', go, true) : go(), up > 0 ? '' : 'main'));
  }
  const w = two(L, D); w.classList.add('rlWrap'); morph(box, [w]); drawWin();
}

/* ----- 조각으로 세트 장비 만들기 ----- */
export function forgePane(box) {
  const C = crew(), me = C[slotNow()], top = raidGearLv(Math.max(...C.filter(Boolean).map(s => s.lv))), can = (t) => t <= top, redo = () => forgePane(box);
  want.set ||= fitSet(me.cls, me.job) || Object.keys(SETS)[0]; make ||= RAID.tiers.filter(t => t <= raidGearLv(me.lv)).pop() || RAID.tiers[0];   // 처음에는 지금 캐릭터가 받을 수 있는 가장 높은 것
  const key = JSON.stringify([C.map(s => s && [s.lv, s.job, s.tier, s.fit]), want, make, RAID_FORMS.map(f => raid[f.key]), slotNow(), G.eq, G.inv.length]); if (key === drawn && box.firstChild) return; drawn = key;
  const F = raidForm(make), have = fragOf(make), sw = el('div', 'rSwap'), segs = (cls = 'segs') => el('div', cls), forms = segs(), lvs = segs('segs rTier'), sets = segs(), kinds = segs();
  for (const f of RAID_FORMS) { const L = formTiers(f); forms.append(btn(`${f.piece}<small>Lv.${L[0]}~${L.at(-1)} · ${raid[f.key]}/${RAID.swap}</small>`, () => { if (f !== F) make = L.filter(can).pop() || L[0]; redo(); }, '', f === F)); }
  for (const t of formTiers(F)) lvs.append(btn(`${t}`, can(t) ? () => { make = t; redo(); } : null, '', t === make));
  for (const id in SETS) sets.append(btn(`${SETS[id].name}<small>${PARTS[SETS[id].part].name}</small>`, () => { want.set = id; redo(); }, '', id === want.set));
  for (const k of ['weapon', 'helm', 'armor', 'glove', 'legs', 'boots', 'ring', 'ear']) kinds.append(btn(k === 'weapon' ? '무기' : SLOT_NAME[k], () => { want.kind = k; redo(); }, '', k === want.kind));
  sw.append(forms, lvs, sets, kinds);
  if (have >= RAID.swap) sw.append(el('p', 'tNote', `${F.piece} ${RAID.swap}개로 Lv.${make} ${pieceName({ ...want, lv: make })}를 만듭니다. 이 세트에 맞는 직업만 나오고, 레벨 ${make} 이상이어야 받을 수 있습니다.`), givers((i, s) => ask('세트 장비를 만들까요?', `${F.piece} ${RAID.swap}개 → Lv.${make} ${setLabel(want.set, make)} ${kindName(want.kind)}\n받는 캐릭터: ${nameOf(s)}`, '만들기', () => { if (trade(want.set, want.kind, i, make)) toast('가방에 넣었습니다', 1.5); redo(); }), { ...want, lv: make }, make));
  else sw.append(el('p', 'tNote', `${F.piece} ${RAID.swap}개를 모으면 Lv.${formTiers(F)[0]}~${formTiers(F).at(-1)}의 원하는 세트 장비를 만듭니다(지금 ${have}개). 조각은 주간 레이드에서 세트 장비가 나오지 않았을 때와 세트 장비를 분해할 때 받습니다.`));
  sw.append(el('div', '', partLine(want.set) + setList(want.set, null, make, bothWord))); box.replaceChildren(sw);
}

/* ----- 세트 관리: 레이드에서 나와 주인이 없는 것 나눠 주기, 등급 올리기, 분해, 세트 바꾸기를 한곳에서 ----- */
// 왼쪽은 세트 장비 목록, 오른쪽은 고른 것과 할 일. 주인 없는 것은 세트, 부위, 조각 종류가 같은 것끼리 묶는다
const lootKey = (x) => x.set + x.kind + raidForm(x.lv).key;
const frags = () => el('small', '', RAID_FORMS.map(f => `${f.piece} <b>${raid[f.key]}</b>`).join(' · '));
export function kitPane(box) {
  const redo = () => kitPane(box), worn = new Set(Object.values(G.eq)), M = {}; for (const x of raid.loot) (M[lootKey(x)] ||= []).push(x);
  const own = [...worn, ...G.inv].filter(it => it?.set).sort((a, b) => canRaise(b) - canRaise(a) || worn.has(b) - worn.has(a) || b.g - a.g || b.lv - a.lv);
  if (!(own.includes(first) || M[first])) { first = Object.keys(M)[0] || own[0] || null; mode = ''; }
  const it = first, a = M[it] && [...M[it]].sort((x, y) => x.lv - y.lv), L = el('div', 'treeCol'), D = el('div', 'detail'), at = (x) => () => { first = x; mode = ''; redo(); };
  const grid = (...k) => { const g = el('div', 'mkGrid'); g.append(...k); return g; }, head = (t, s) => el('div', 'tHead', `<h3>${t}</h3><small>${s}</small>`);
  L.append(frags());
  const up = own.filter(x => nextGrade(x)).sort((a, b) => worn.has(b) - worn.has(a) || a.g - b.g), can = affordable(up); if (mode === 'many') return manyPane(box, L, D, { up, can, worn, grid, head, redo });
  if (mode === 'give' && a) L.append(head('받을 캐릭터', '세트에 맞는 직업만 나옵니다'), givers((i, s) => ask('이 캐릭터에게 줄까요?', `Lv.${raidGearLv(Math.min(a.at(-1).lv, s.lv))} ${setLabel(a[0].set, raidGearLv(Math.min(a.at(-1).lv, s.lv)))} ${kindName(a[0].kind)} → ${nameOf(s)}\n한 번 주면 다른 캐릭터에게 옮길 수 없습니다.`, '주기', () => { assign(raid.loot.indexOf(a.at(-1)), i); toast('가방에 넣었습니다', 1.5); mode = ''; redo(); }), a.at(-1)));
  else if (mode === 'swap' && it?.free) {
    const segs = el('div', 'segs'); for (const id in SETS) if (id !== it.set) segs.append(btn(`${SETS[id].name}<small>${PARTS[SETS[id].part].name}용</small>`, () => { swapTo = id; redo(); }, '', id === swapTo));
    L.append(head('바꿀 세트', '등급, 수치, 옵션은 그대로이고 세트만 바뀝니다'), segs, el('div', '', partLine(swapTo) + setList(swapTo, null, it.lv)));
  } else {
    if (raid.loot.length) L.append(head('주인 없는 세트 장비', '레이드에서 나온 것'), grid(...Object.keys(M).map(k => {
      const x = M[k][0], b = btn(`${pic({ slot: x.kind, g: SET_GRADE, set: x.set, lv: x.lv })}<span>${M[k].length}개</span>`, at(k), 'cell', k === it); b.style.setProperty('--g', SETS[x.set].col); b.setAttribute('aria-label', `${setLabel(x.set, x.lv)} ${kindName(x.kind)} ${M[k].length}개`); return b; })));
    const both = el('div', 'kitBtns'), locks = lockedItems().length;
    both.append(btn('여러 개 올리기', can.length ? () => { ups = new Set(can.filter(x => worn.has(x))); mode = 'many'; redo(); } : null), btn(locks ? `잠금 한 번에 풀기 (${locks}개)` : '잠근 장비 없음', locks ? () => openLocks() : null));
    L.append(head('이 캐릭터의 세트 장비', '낀 것과 가방에 있는 것'), ...(own.length ? [both] : []), own.length ? grid(...own.map(x => { const c = cell(x, undefined, at(x)); c.querySelector('.up')?.remove(); c.setAttribute('aria-pressed', x === it); if (worn.has(x)) c.querySelector('span').textContent = '착용 중'; if (canRaise(x)) c.insertAdjacentHTML('beforeend', '<i class="up">올림</i>'); return c; })) : el('p', 'tNote', '세트 장비가 없습니다. 주간 레이드에서 나오고, 조각으로 만들 수도 있습니다.'),
      el('p', 'tNote', `"올림"은 조각이 모여 등급을 올릴 수 있는 것입니다. Legendary는 Mythic까지, 레벨 ${DIVINE_LV} 이상은 Divine까지 올립니다. 만들고 올리는 데는 그 장비 레벨의 레이드 조각을 쓰고, 분해하면 그 조각으로 돌려받습니다. 올린 것은 더 많이 돌려받습니다.`));
  }
  const got = (n, lv) => toast(`${raidForm(lv).piece} ${n}개를 받았습니다\n모은 조각 ${fragOf(lv)}개`, 1.8), sure = (text, fn) => ask('세트 장비를 분해할까요?', `${text}를 받습니다. 되돌릴 수 없습니다.`, '분해', () => { fn(); redo(); }, true), back = btn('뒤로', () => { mode = ''; redo(); });
  if (a) {   // 하나만 분해할 때는 보스 레벨이 가장 낮은 것부터, 줄 때는 가장 높은 것부터
    const x = a[0], top = a.at(-1), piece = raidForm(x.lv).piece, go = (n) => () => sure(`${setLabel(x.set, x.lv)} ${kindName(x.kind)} ${n}개\n${piece} ${n * LOOT_MELT}개`, () => { const m = meltLoot(a.slice(0, n)); if (m) got(m, x.lv); });
    D.append(el('div', '', pieceName(x)), el('small', '', `Lv.${x.lv}${top.lv > x.lv ? `~${top.lv}` : ''} · ${a.length}개`), el('div', '', partLine(x.set)), el('small', '', `받는 캐릭터의 직업에 맞는 장비가 됩니다.${top.free ? ' 받은 뒤 한 번 다른 세트로 바꿀 수 있습니다.' : ''}`));
    if (mode) D.append(back); else D.append(btn('캐릭터에게 주기', () => { mode = 'give'; redo(); }, 'main'), btn(`1개 분해 (조각 ${LOOT_MELT}개)`, go(1)), ...(a.length > 1 ? [btn(`모두 분해 (조각 ${a.length * LOOT_MELT}개)`, go(a.length))] : []));
  } else if (it) {
    const g = nextGrade(it), c = g && raiseCost(it), N = g && GRADES[g].name, piece = raidForm(it.lv).piece, on = worn.has(it);
    D.append(el('div', '', gradeName(it)), el('small', '', `${grade(it.g)} · Lv.${it.lv} ${SLOT_NAME[it.slot]}${on ? ' · 착용 중' : ''}`), el('div', '', partLine(it.set)));
    if (mode === 'swap') {
      const l = swapsOf(it.set), go = (list) => () => ask(`${SETS[swapTo].name} 세트로 바꿀까요?`, `${list.length > 1 ? `${SETS[it.set].name} 장비 ${list.length}개` : it.name}\n한 번 바꾸면 되돌릴 수 없습니다.`, '바꾸기', () => { const n = swapSet(list, swapTo); if (n) toast(`${SETS[swapTo].name} 세트로 ${n}개를 바꿨습니다`, 1.8); mode = ''; redo(); }, true);
      D.append(el('small', '', '장비 하나마다 한 번만 바꿀 수 있습니다.'), btn('이 장비만 바꾸기', go([it]), 'main'), ...(l.length > 1 ? [btn(`${SETS[it.set].name} ${l.length}개 모두`, go(l))] : []), back);
    } else {
      D.append(btn(g ? `${N}으로 올리기<br>${piece} ${fragOf(it.lv)}/${c}` : it.g === MYTHIC ? `Lv.${DIVINE_LV}부터<br>Divine으로 올리기` : '가장 높은 등급', g && canRaise(it) ? () => ask(`${N}으로 올릴까요?`, `${it.name}\n${piece} ${c}개를 씁니다. 세트와 옵션은 그대로이고 옵션이 하나 더 붙습니다.`, '올리기', () => { if (raise([it]).length) toast(`${it.name}\n${N} 등급이 되었습니다`, 1.8); redo(); }) : null, 'main'));
      D.append(it.lock && !on ? btn('잠김 · 눌러서 풀기', () => { toggleLock(it); redo(); }) : btn(on ? '낀 장비는 분해 안 됨' : `분해 (조각 ${meltOf(it)}개)`, on ? null : () => sure(`${GRADES[it.g].name} ${it.name}\n${piece} ${meltOf(it)}개`, () => { const n = melt(it); if (n) got(n, it.lv); })));
      if (it.free) D.append(btn('다른 세트로 바꾸기 (1번)', () => { const to = Object.keys(SETS).filter(id => id !== it.set); swapTo = to.find(id => SETS[id].part === partOf(G.cls, G.job)) || to[0]; mode = 'swap'; redo(); }));
    }
  } else D.append(el('small', '', '고른 세트 장비가 없습니다.'));
  morph(box, [two(L, D)]); drawWin();
}

// 여러 개 올리기: 누른 것을 모두 한 등급씩 올린다. 처음에는 낀 것만 골라 두고, 가진 조각보다 많이 고를 수는 없다
function manyPane(box, L, D, { up, can, worn, grid, head, redo }) {
  for (const x of ups) if (!up.includes(x)) ups.delete(x);
  const l = [...ups], sum = (key) => l.reduce((a, x) => a + (raidForm(x.lv).key === key ? raiseCost(x) : 0), 0), to = [MYTHIC, MYTHIC + 1].map(g => [g, l.filter(x => nextGrade(x) === g).length]).filter(x => x[1]);
  const pay = RAID_FORMS.filter(f => sum(f.key)).map(f => [f.piece, sum(f.key), raid[f.key]]), every = l.length >= can.length, back = btn('뒤로', () => { mode = ''; redo(); });
  const tap = (x) => () => { if (!ups.delete(x)) { if (affordable([...l, x]).length <= l.length) return toast(`${raidForm(x.lv).piece}이 모자랍니다`, 1.5); ups.add(x); } redo(); };
  L.append(head('올릴 장비 고르기', `${l.length}/${up.length}개 고름`), grid(...up.map(x => { const c = cell(x, undefined, tap(x)); c.querySelector('.up')?.remove(); c.setAttribute('aria-pressed', ups.has(x)); if (worn.has(x)) c.querySelector('span').textContent = '착용 중'; if (ups.has(x)) c.insertAdjacentHTML('beforeend', '<i class="up">올림</i>'); return c; })), el('p', 'tNote', '누르면 고르고 다시 누르면 뺍니다. 고른 것이 모두 한 등급씩 오르고, 세트와 옵션은 그대로입니다.'));
  D.append(el('div', '', '<b>여러 개 올리기</b>'), ...(l.length ? [...to.map(([g, n]) => el('small', '', `${grade(g)}으로 ${n}개`)), ...pay.map(([p, n, h]) => el('small', '', `${p} <b>${n}</b>개 씀 · ${h}개 있음`))] : [el('small', '', '올릴 장비를 고르세요.')]),
    btn(l.length ? `${l.length}개 올리기` : '고른 장비 없음', l.length ? () => ask(`세트 장비 ${l.length}개를 올릴까요?`, `${to.map(([g, n]) => `${GRADES[g].name}으로 ${n}개`).join(', ')}\n${pay.map(([p, n]) => `${p} ${n}개`).join(', ')}를 씁니다. 세트와 옵션은 그대로이고 옵션이 하나씩 더 붙습니다.`, '올리기', () => { const n = raise(l).length; ups.clear(); mode = ''; if (n) toast(`세트 장비 ${n}개의\n등급이 올랐습니다`, 1.8); redo(); }) : null, 'main'),
    btn(every ? '모두 빼기' : `모두 고르기 (${can.length}개)`, can.length ? () => { ups = new Set(every ? [] : can); redo(); } : null), back);
  morph(box, [two(L, D)]); drawWin();
}

/* ----- 날개: 깃털로 만들기, 올리기, 분해 ----- */
export function wingPane(box) {
  const redo = () => wingPane(box), w = G.wing, list = wingsOf(), T = wingTiers(), L = el('div', 'treeCol'), D = el('div', 'detail'), have = el('div', 'rlHave', `<span>깃털 <b>${num(w.f)}</b></span>`), head = (t, s) => el('div', 'tHead', `<h3>${t}</h3><small>${s}</small>`);
  if (!list.includes(plume)) plume = list[0] || null; if (!plume) hatch = true;
  L.append(have);
  if (hatch) {
    feat.kind ||= Object.keys(WINGS)[0]; if (!T.includes(feat.lv)) feat.lv = T.at(-1) || RAID.tiers[0]; const F = raidForm(feat.lv), c = makeCost(feat.lv), kinds = el('div', 'wgKinds'), forms = el('div', 'segs'), lvs = el('div', 'segs rTier'), name = wingLabel(feat.kind, feat.lv);
    for (const k in WINGS) kinds.append(btn(`${pic({ slot: 'wing', kind: k, g: SET_GRADE, lv: feat.lv })}<span><b>${WINGS[k].name}</b><small>${say(modText(wingFx(k, MYTHIC, feat.lv)))}</small></span>`, () => { feat.kind = k; redo(); }, '', k === feat.kind));
    for (const f of RAID_FORMS) { const l = formTiers(f), ok = l.filter(t => T.includes(t)); forms.append(btn(`${f.pre || '일반'} 날개<small>Lv.${l[0]}~${l.at(-1)}</small>`, ok.length ? () => { if (f !== F) feat.lv = ok.at(-1); redo(); } : null, '', f === F)); }
    for (const t of formTiers(F)) lvs.append(btn(`${t}`, T.includes(t) ? () => { feat.lv = t; redo(); } : null, '', t === feat.lv));
    L.append(forms, lvs, kinds);
    D.append(el('div', '', `<b class="gn" style="--g:${GRADES[SET_GRADE].col}">${name}</b>`), el('small', '', `${grade(SET_GRADE)} · Lv.${feat.lv}`), el('small', '', `고유 효과: ${say(modText(wingFx(feat.kind, SET_GRADE, feat.lv)))}`), el('small', '', '옵션 2개는 무작위로 붙습니다. 고유 효과의 뒤쪽은 Mythic에서 열립니다.'), el('small', '', '깃털은 원정 던전과 날개 분해에서 나옵니다. 강화된 날개는 두 배, 타락한 날개는 세 배로 나오고 듭니다.'),
      btn(T.length ? `만들기<br>깃털 ${num(w.f)}/${c}` : `레벨 ${RAID.lv}부터`, T.length && w.f >= c ? () => ask('이 날개를 만들까요?', `Lv.${feat.lv} ${name}\n깃털 ${c}개를 씁니다.`, '만들기', () => { const r = craftWing(feat.kind, feat.lv); if (r) { plume = r.it; hatch = false; save(G); toast(`${name}를 만들었습니다${r.on ? '\n더 강해서 바로 착용했습니다' : ''}`, 1.8); } redo(); }) : null, 'main'), ...(list.length ? [btn('뒤로', () => { hatch = false; redo(); })] : []));
  } else {
    const it = plume, g = wingNext(it), c = wingCost(it), N = g && GRADES[g].name, on = it === w.eq, grid = el('div', 'mkGrid wgGrid');
    for (const x of list) { const e = cell(x, undefined, () => { plume = x; redo(); }); e.setAttribute('aria-pressed', x === it); if (x === w.eq) e.querySelector('span').textContent = '착용 중'; if (canRaiseWing(x)) e.insertAdjacentHTML('beforeend', '<i class="up">올림</i>'); grid.append(e); }
    L.append(head('가진 날개', `${list.length}개`), grid, wingCard(it), el('p', 'tNote', `Legendary로 나와 깃털로 Mythic까지, 레벨 ${DIVINE_LV} 이상은 Divine까지 올립니다. 분해하면 만들고 올리는 데 드는 깃털의 60%를 돌려받고, 얻은 모양은 남습니다.`));
    D.append(el('div', '', gradeName(it)), el('small', '', `${grade(it.g)} · Lv.${it.lv}${on ? ' · 착용 중' : ''}`),
      btn(g ? `${N}으로 올리기<br>깃털 ${num(w.f)}/${c}` : it.g === MYTHIC ? `Lv.${DIVINE_LV}부터<br>Divine으로 올리기` : '가장 높은 등급', g && canRaiseWing(it) ? () => ask(`${N}으로 올릴까요?`, `${it.name}\n깃털 ${c}개를 씁니다. 옵션은 그대로이고 하나가 더 붙습니다.`, '올리기', () => { if (raiseWing(it)) { save(G); toast(`${it.name}\n${N} 등급이 되었습니다`, 1.8); } redo(); }) : null, 'main'),
      btn(on ? '단 날개는 분해 안 됨' : `분해 (깃털 ${wingMelt(it)}개)`, on ? null : () => ask('날개를 분해할까요?', `${GRADES[it.g].name} ${it.name}\n깃털 ${wingMelt(it)}개를 받습니다. 모양은 남지만 날개는 되돌릴 수 없습니다.`, '분해', () => { const n = meltWing(it); if (n) { save(G); toast(`깃털 ${n}개를 받았습니다`, 1.5); } redo(); }, true)),
      btn('원하는 날개 만들기', () => { hatch = true; redo(); }), btn('옵션 뽑기', () => openCraft('Roll', it)));
  }
  morph(box, [two(L, D)]); drawWin();
}

/* ----- 속성석 합치기 ----- */
export function gemUpPane(box) {
  const ids = Object.keys(ELEMENTS), redo = () => gemUpPane(box), L = el('div', 'treeCol'), D = el('div', 'detail'), grid = el('div', 'gemGrid');
  gem ||= ids.flatMap(id => G.gem[id].map((_, i) => [id, i + 1])).filter(([id, g]) => g > 1 && mergeGems(id, true, g)).sort((a, b) => a[1] - b[1])[0] || [ids[0], 2];
  const [id, g] = gem, E = ELEMENTS[id], low = G.gem[id][g - 2], one = low >= ELEM.merge, every = ids.filter(k => mergeGems(k, true, g));
  let all = 0; for (let i = 0; i < g - 1; i++) all = Math.floor((G.gem[id][i] + all) / ELEM.merge);   // 아래 등급을 모두 합쳤을 때 늘어나는 수
  const go = (fn) => () => { const was = G.gem[id][g - 1]; fn(); const n = G.gem[id][g - 1] - was; said = n > 0 ? `${g}등급 ${n}개를 만들었습니다.` : '합쳤습니다.'; save(G); redo(); };
  grid.append(el('span'), ...G.gem[id].map((_, i) => el('small', '', `${i + 1}등급`)));
  for (const k of ids) { grid.append(el('b', '', `<b style="--c:${ELEMENTS[k].col}">${ELEMENTS[k].name}</b>`)); G.gem[k].forEach((n, i) => { const b = btn(`${n}`, i ? () => { gem = [k, i + 1]; said = ''; redo(); } : null, i && Math.floor(G.gem[k][i - 1] / ELEM.merge) ? 'can' : '', k === id && i + 1 === g); b.setAttribute('aria-label', `${ELEMENTS[k].name} ${i + 1}등급 ${n}개`); grid.append(b); }); }
  L.append(el('small', '', '만들 속성과 등급을 누르세요. 숫자는 가진 수이고, 초록색은 바로 만들 수 있는 것입니다.'), grid, el('p', 'tNote', `한 등급 아래 ${ELEM.merge}개로 1개를 만듭니다. 높은 등급은 낮은 등급이 필요할 때 저절로 ${ELEM.merge}개로 나뉘니 합쳐도 손해가 없습니다. 속성석은 요일 던전에서 나오고, 성장 탭의 속성 힘, 무기 속성, 페어리에 씁니다.`));
  D.append(el('div', '', `<b style="--c:${E.col}">${E.name}의 속성석 ${g}등급</b>`), el('small', '', `${G.gem[id][g - 1]}개 있음<br>재료: ${g - 1}등급 ${low}/${ELEM.merge}개`), ...(said ? [el('small', '', said)] : []),
    btn('1개 만들기', one ? go(() => { G.gem[id][g - 2] -= ELEM.merge; G.gem[id][g - 1]++; }) : null, 'main'), btn(all ? `모두 합치기 (${all}개)` : '모두 합치기', mergeGems(id, true, g) ? go(() => mergeGems(id, false, g)) : null), btn(`모든 속성을 ${g}등급까지`, every.length ? go(() => every.forEach(k => mergeGems(k, false, g))) : null));
  morph(box, [two(L, D)]);
}

/* ----- 조각으로 무작위 돌 뽑기: 권능석과 각인석 창의 맨 위 줄. fn(n)은 n개를 뽑고 나온 것을 글로 돌려준다 ----- */
function drawRow(name, have, fn, redo) {
  const n = Math.floor(have / SHARD.need), e = el('div', 'spLeft mkDraw', `<span>${name} 조각 <b>${have}</b>/${SHARD.need}</span>`), go = (k) => () => { drew = fn(k); save(G); redo(); };
  e.append(btn('무작위 1개 뽑기', n ? go(1) : null)); if (n > 1) e.append(btn(`${n}개 모두`, go(n))); return e;
}
/* ----- 권능석 합치기 ----- */
export function powUpPane(box) {
  const K = Object.keys(POWERS), redo = () => powUpPane(box), L = el('div', 'treeCol'), D = el('div', 'detail'), grid = el('div', 'powGrid');
  stone ||= K.flatMap(id => STONES.map((_, g) => [id, g])).filter(([id, g]) => g && mergeCost(id, g)).sort((a, b) => b[1] - a[1])[0] || [K[0], 1];   // 처음에는 지금 만들 수 있는 가장 높은 것
  for (const id of K) for (let g = 0; g < STONES.length; g++) { const n = G.pow.own[id][g], b = btn(`${powPic(id, g)}${n ? `<span>${n}</span>` : ''}`, () => { stone = [id, Math.max(1, g)]; said = ''; redo(); }, n ? '' : 'no', stone[0] === id && stone[1] === g); b.setAttribute('aria-label', `${GRADES[g].name} ${powName(id)} ${n}개`); b.style.setProperty('--g', GRADES[g].col); grid.append(b); }
  const [id, g] = stone, cost = mergeCost(id, g), low = GRADES[g - 1].name, other = cost && Object.keys(cost).some(k => k !== id), have = K.reduce((a, k) => a + G.pow.own[k][g - 1], 0);
  const go = () => { const r = mergePow(id, g); if (r) { said = `만들었습니다.${r.on ? ' 바로 끼웠습니다.' : ''}`; save(G); } redo(); };
  const all = SHARD.grade.reduce((a, b) => a + b), body = el('div', 'mkPow');
  L.append(drawRow('권능석', G.pow.frag, (n) => `나온 것: ${powsText(drawPows(n))}`, redo), el('small', drew && 'mkGot', drew || '합쳐서 만들 권능석을 누르세요. 숫자는 끼우지 않고 가진 수입니다.'), body);
  body.append(grid, el('div', 'mkOdds', `<b>뽑기 확률</b>${SHARD.grade.map((w, i) => `<p>${grade(i)}<span>${+(w / all * 100).toFixed(1)}%</span></p>`).join('')}<small>조각은 봉인된 신전, 원정 던전, 무한의 탑 보스 층, 보스 연속전, 지역 보스에서 나옵니다.</small>`));
  D.append(el('div', 'powHead', `${powPic(id, g)}<div>${powHtml(stone)}</div>`), el('small', '', say(powText(id, g))), el('small', '', `재료: ${low} 권능석 ${Math.min(have, POW.merge)}/${POW.merge}개${cost ? `<br>${Object.entries(cost).map(([k, n]) => `${powName(k)} ${n}개`).join(', ')}` : ''}`), ...(said ? [el('small', '', said)] : []), el('p', 'tNote', `한 등급 아래의 권능석 ${POW.merge}개로 원하는 종류 하나를 만듭니다. 같은 종류부터 쓰고 모자라면 다른 종류를 씁니다. 끼운 것은 쓰지 않습니다. 권능석은 봉인된 신전에서 나오고, 끼우고 빼는 것은 장비 창의 오른손 칸에서 합니다.`),
    btn('만들기', cost ? () => (other || g - 1 >= SURE ? ask(other ? '다른 종류도 써서 만들까요?' : '합쳐서 만들까요?', `${GRADES[g].name} ${powName(id)}을 만듭니다.\n${Object.entries(cost).map(([k, n]) => `${low} ${powName(k)} ${n}개`).join(', ')}를 씁니다. 되돌릴 수 없습니다.`, '만들기', go, true) : go()) : null, 'main'));
  morph(box, [two(L, D)]);
}

/* ----- 각인석: 조각으로 무작위, 가루로 원하는 것 ----- */
export function runeUpPane(box) {
  const ids = runesOf(G.cls), R = (id) => runeOf(id, G.job), redo = () => runeUpPane(box), L = el('div', 'treeCol'), D = el('div', 'detail'), grid = el('div', 'rnGrid'); if (!ids.includes(rune)) rune = ids[0];
  for (const id of ids) { const v = runeLv(G, id), c = runeCost(G, id); grid.append(btn(`<i><img alt="" src="${iconUrl(R(id).name)}"></i><span>${R(id).name}</span><small>${!v ? '없음' : `${v}레벨${c === null ? '' : ` · ${runeLeft(G, id)}/${c}`}`}</small>`, () => { rune = id; said = ''; redo(); }, v ? 'own' : '', id === rune)); }
  const id = rune, v = runeLv(G, id), n = runeLeft(G, id), act = (fn, text) => { if (runeAct(fn)) { said = text; save(G); } redo(); };
  L.append(drawRow('각인석', G.rune.frag, (n) => { let l = []; runeAct(() => (l = drawRunes(G, n)).length > 0); return `나온 것: ${runeNames(l)}`; }, redo), el('div', 'spLeft', `<span>각인석 가루 <b>${G.rune.dust}</b>/${RUNE.trade}</span><small>아래에서 고른 각인석 1개를 만듭니다</small>`), ...(drew ? [el('small', 'mkGot', drew)] : []), grid);
  D.append(el('div', 'dHead rnHead', `<i><img alt="" src="${iconUrl(R(id).name)}"></i><b>${R(id).name}</b>`), el('small', '', v ? `${v}/${RUNE.max}레벨${v < RUNE.max ? ` · 남는 돌 ${n}개` : ''}` : '아직 없음'), el('p', '', say(runeText(id, G.job, Math.max(1, v)))), ...(said ? [el('p', 'rnMsg', said)] : []));
  if (n) D.append(btn(`남는 돌 ${n}개를 가루로`, () => ask('남는 돌을 가루로 바꿀까요?', `${R(id).name} 각인석의 남는 돌 ${n}개가 가루 ${n}개가 됩니다.\n지금 레벨은 그대로입니다. 되돌릴 수 없습니다.`, '바꾸기', () => act(() => grindRune(G, id) > 0, '가루로 바꿨습니다.'), true)));
  D.append(btn(v >= RUNE.max ? '다 키웠습니다' : `가루 ${RUNE.trade}개로 만들기`, v < RUNE.max && G.rune.dust >= RUNE.trade ? () => act(() => tradeRune(G, id), '1개를 만들었습니다.') : null, 'main'));
  L.append(el('p', 'tNote', `조각 ${SHARD.need}개는 ${ids.length}종 중 무작위 1개가 됩니다. 시공의 틈, 원정 던전, 무한의 탑 보스 층, 보스 연속전 첫 기록, ${RUNE.boss.stage}단계부터의 지역 보스에서 나옵니다.<br>가루는 각인석 칸이 열릴 때, 다 키운 각인석을 또 얻을 때, 남는 돌을 가루로 바꿀 때 생깁니다.`));
  morph(box, [two(L, D)]);
}
