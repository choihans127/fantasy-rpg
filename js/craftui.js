// "제작" 탭: 재료로 만드는 것을 모두 모은 곳. 장비 합성(js/craft.js), 세트 장비 만들기·등급 올리기·분해(js/raid.js), 권능석(js/pow.js), 각인석(js/rune.js)
// 다른 창에는 만드는 버튼을 두지 않고 openCraft(창, 고를 것)로 여기를 연다. 새 제작은 index.html의 craftSeg와 pane○○, ui.js의 GROUPS·PANES에 더한다
import { G, say, better, might, toggleLock, runeAct } from './game.js';
import { FUSE, GRADES, SLOT_NAME, MYTHIC, DIVINE_LV, STONES, POW, POWERS, powText, powName, RUNE, runesOf, runeOf, runeText, RAID, RAID_FORMS, raidForm, formTiers, raidGearLv, SETS, PARTS, fitSet, bothWord } from './data.js';
import { nextGrade } from './items.js';
import { fuse, fuseList, fuseWeak, fuseLv, fuseGold, fusePlan } from './craft.js';
import { raid, fragOf, crew, nameOf, trade, raise, canRaise, raiseCost, melt, meltOf, meltLoot, LOOT_MELT } from './raid.js';
import { mergeCost, mergePow } from './pow.js';
import { runeLv, runeLeft, runeCost, tradeRune, grindRune } from './rune.js';
import { gradeName, pic, cell, setList, partLine, drawWin, closeWin, openItem } from './gearui.js';
import { givers, kindName, pieceName } from './raidui.js';
import { powPic, powHtml } from './powui.js';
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
const SURE = 2;   // 이 등급(Epic)부터는 재료로 쓰기 전에 묻는다. 파는 것과 같다

let from = 0, slot = 'weapon', picks = new Set(), last = null, note = '';   // 합성: 재료 등급, 만들 부위, 고른 재료, 마지막에 누른 장비, 방금 한 일
let made = null;                          // 방금 만든 장비
let want = { set: '', kind: 'weapon' }, make = 0, drawn = '';   // 세트 만들기: 세트와 부위, 장비 레벨
let first = null;                         // 등급 올리기와 분해에서 맨 앞에 보일 장비(장비 창에서 넘어왔을 때)
let stone = null, rune = '', said = '';   // 고른 권능석 [종류, 만들 등급], 고른 각인석, 방금 한 일
export function resetCraft() { picks = new Set(); last = made = first = stone = null; note = said = rune = drawn = ''; make = 0; want.set = ''; }
export function openCraft(name, it = null) {
  if (G.party) return; said = '';
  if (name === 'PowUp') { if (it) stone = [it[0], Math.max(1, it[1])]; } else if (name === 'RuneUp') rune = it || rune; else first = it;
  closeWin(); openTab(name); document.getElementById('pane' + name).scrollTop = 0;
}

/* ----- 장비 합성 ----- */
export function fusePane(box) {
  const redo = () => fusePane(box), list = fuseList(from), now = might(), ups = new Set(list.filter(it => better(it, undefined, now)));
  for (const it of picks) if (!list.includes(it)) picks.delete(it);   // 그사이 팔렸거나 착용했거나 잠근 것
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
  if (have >= RAID.swap) sw.append(el('p', 'tNote', `${F.piece} ${RAID.swap}개로 Lv.${make} ${pieceName(want)}를 만듭니다. 받을 캐릭터를 고르세요. 레벨 ${make} 이상이어야 받을 수 있습니다.`), givers((i, s) => ask('세트 장비를 만들까요?', `${F.piece} ${RAID.swap}개 → Lv.${make} ${SETS[want.set].name} ${kindName(want.kind)}\n받는 캐릭터: ${nameOf(s)}`, '만들기', () => { if (trade(want.set, want.kind, i, make)) toast('가방에 넣었습니다', 1.5); redo(); }), want, make));
  else sw.append(el('p', 'tNote', `${F.piece} ${RAID.swap}개를 모으면 Lv.${formTiers(F)[0]}~${formTiers(F).at(-1)}의 원하는 세트 장비를 만듭니다(지금 ${have}개). 조각은 주간 레이드에서 세트 장비가 나오지 않았을 때와 세트 장비를 분해할 때 받습니다.`));
  sw.append(el('div', '', partLine(want.set) + setList(want.set, null, make, bothWord))); box.replaceChildren(sw);
}

/* ----- 세트 장비의 등급 올리기와 분해 ----- */
const sets = (on) => { const l = [...(on ? Object.values(G.eq) : []), ...G.inv].filter(it => it?.set); return first && l.includes(first) ? [first, ...l.filter(it => it !== first)] : l; };
function row(it, text, ...b) { const d = el('div', it === first ? 'pickd' : '', `${pic(it)}<div>${gradeName(it)}<small>${text}</small></div>`); d.style.setProperty('--g', GRADES[it.g].col); d.append(...b); return d; }
const frags = () => el('p', 'tNote', `가진 조각: ${RAID_FORMS.map(f => `${f.piece} <b>${raid[f.key]}개</b>`).join(' · ')}`);
export function raisePane(box) {
  const worn = new Set(Object.values(G.eq)), list = el('div', 'list mkList'), l = sets(true).filter(it => nextGrade(it) || it.g === MYTHIC).sort((a, b) => (b === first) - (a === first) || canRaise(b) - canRaise(a) || worn.has(b) - worn.has(a));
  for (const it of l) {
    const g = nextGrade(it), c = g && raiseCost(it), N = g && GRADES[g].name, piece = raidForm(it.lv).piece;
    list.append(row(it, `${worn.has(it) ? '착용 중 · ' : ''}Lv.${it.lv} ${SLOT_NAME[it.slot]}${g ? `<br>${piece} ${fragOf(it.lv)}/${c}` : ''}`, btn(g ? `${N}으로<br>올리기` : `Lv.${DIVINE_LV}부터<br>Divine`, g && canRaise(it) ? () => ask(`${N}으로 올릴까요?`, `${it.name}\n${piece} ${c}개를 씁니다. 세트와 옵션은 그대로이고 옵션이 하나 더 붙습니다.`, '올리기', () => { if (raise(it)) toast(`${it.name}\n${N} 등급이 되었습니다`, 1.8); raisePane(box); }) : null)));
  }
  morph(box, [frags(), l.length ? list : el('p', 'tNote', '올릴 수 있는 세트 장비가 없습니다.'), el('p', 'tNote', `Legendary 세트 장비를 조각으로 Mythic까지, 레벨 ${DIVINE_LV} 이상은 Divine까지 올립니다. 그 장비 레벨의 레이드에서 나오는 조각을 씁니다. 지금 캐릭터가 끼거나 가방에 둔 것만 보입니다.`)]); drawWin();
}
export function meltPane(box) {
  const redo = () => meltPane(box), list = el('div', 'list mkList'), l = sets(false), M = {}; for (const x of raid.loot) (M[`${x.set}${x.kind}${raidForm(x.lv).key}`] ||= []).push(x);
  const got = (n, lv) => toast(`${raidForm(lv).piece} ${n}개를 받았습니다\n모은 조각 ${fragOf(lv)}개`, 1.8), sure = (text, fn) => ask('세트 장비를 분해할까요?', `${text}를 받습니다. 되돌릴 수 없습니다.`, '분해', () => { fn(); redo(); }, true);
  for (const k in M) {   // 레이드 창에 모여 아직 주인이 없는 것. 하나만 할 때는 보스 레벨이 가장 낮은 것부터
    const a = [...M[k]].sort((x, y) => x.lv - y.lv), it = a[0], d = el('div', 'mkLoot', `<div>${pieceName(it)} ${a.length > 1 ? `${a.length}개` : ''}<small>레이드에서 나와 주인이 없는 것 · Lv.${it.lv}${a.at(-1).lv > it.lv ? `~${a.at(-1).lv}` : ''}</small></div>`);
    const go = (n) => () => sure(`${SETS[it.set].name} ${kindName(it.kind)} ${n}개\n${raidForm(it.lv).piece} ${n * LOOT_MELT}개`, () => { const m = meltLoot(a.slice(0, n)); if (m) got(m, it.lv); });
    d.append(btn(`1개 분해<br>조각 ${LOOT_MELT}개`, go(1)), ...(a.length > 1 ? [btn(`모두 분해<br>조각 ${a.length * LOOT_MELT}개`, go(a.length))] : [])); list.append(d);
  }
  for (const it of l) list.append(row(it, `${GRADES[it.g].name} · Lv.${it.lv} ${SLOT_NAME[it.slot]}<br>${raidForm(it.lv).piece} ${meltOf(it)}개`, it.lock ? btn('잠김<br>눌러서 풀기', () => { toggleLock(it); redo(); }) : btn('분해', () => sure(`${GRADES[it.g].name} ${it.name}\n${raidForm(it.lv).piece} ${meltOf(it)}개`, () => { const n = melt(it); if (n) got(n, it.lv); }))));
  morph(box, [frags(), list.firstChild ? list : el('p', 'tNote', '분해할 세트 장비가 없습니다.'), el('p', 'tNote', '세트 장비를 레이드 조각으로 되돌립니다. Mythic이나 Divine으로 올린 것은 조각을 더 돌려받습니다. 낀 장비는 나오지 않습니다. 세트가 아닌 장비는 합성하거나 팔 수 있습니다.')]); drawWin();
}

/* ----- 권능석 합치기 ----- */
export function powUpPane(box) {
  const K = Object.keys(POWERS), redo = () => powUpPane(box), L = el('div', 'treeCol'), D = el('div', 'detail'), grid = el('div', 'powGrid');
  stone ||= K.flatMap(id => STONES.map((_, g) => [id, g])).filter(([id, g]) => g && mergeCost(id, g)).sort((a, b) => b[1] - a[1])[0] || [K[0], 1];   // 처음에는 지금 만들 수 있는 가장 높은 것
  for (const id of K) for (let g = 0; g < STONES.length; g++) { const n = G.pow.own[id][g], b = btn(`${powPic(id, g)}${n ? `<span>${n}</span>` : ''}`, () => { stone = [id, Math.max(1, g)]; said = ''; redo(); }, n ? '' : 'no', stone[0] === id && stone[1] === g); b.setAttribute('aria-label', `${GRADES[g].name} ${powName(id)} ${n}개`); b.style.setProperty('--g', GRADES[g].col); grid.append(b); }
  const [id, g] = stone, cost = mergeCost(id, g), low = GRADES[g - 1].name, other = cost && Object.keys(cost).some(k => k !== id), have = K.reduce((a, k) => a + G.pow.own[k][g - 1], 0);
  const go = () => { const r = mergePow(id, g); if (r) { said = `만들었습니다.${r.on ? ' 바로 끼웠습니다.' : ''}`; save(G); } redo(); };
  L.append(el('small', '', '만들 권능석을 누르세요. 숫자는 끼우지 않고 가진 수입니다.'), grid);
  D.append(el('div', 'powHead', `${powPic(id, g)}<div>${powHtml(stone)}</div>`), el('small', '', say(powText(id, g))), el('small', '', `재료: ${low} 권능석 ${Math.min(have, POW.merge)}/${POW.merge}개${cost ? `<br>${Object.entries(cost).map(([k, n]) => `${powName(k)} ${n}개`).join(', ')}` : ''}`), ...(said ? [el('small', '', said)] : []), el('p', 'tNote', `한 등급 아래의 권능석 ${POW.merge}개로 원하는 종류 하나를 만듭니다. 같은 종류부터 쓰고 모자라면 다른 종류를 씁니다. 끼운 것은 쓰지 않습니다. 권능석은 봉인된 신전에서 나오고, 끼우고 빼는 것은 장비 창의 오른손 칸에서 합니다.`),
    btn('만들기', cost ? () => (other || g - 1 >= SURE ? ask(other ? '다른 종류도 써서 만들까요?' : '합쳐서 만들까요?', `${GRADES[g].name} ${powName(id)}을 만듭니다.\n${Object.entries(cost).map(([k, n]) => `${low} ${powName(k)} ${n}개`).join(', ')}를 씁니다. 되돌릴 수 없습니다.`, '만들기', go, true) : go()) : null, 'main'));
  morph(box, [two(L, D)]);
}

/* ----- 각인석 조각 ----- */
export function runeUpPane(box) {
  const ids = runesOf(G.cls), R = (id) => runeOf(id, G.job), redo = () => runeUpPane(box), L = el('div', 'treeCol'), D = el('div', 'detail'), grid = el('div', 'rnGrid'); if (!ids.includes(rune)) rune = ids[0];
  for (const id of ids) { const v = runeLv(G, id), c = runeCost(G, id); grid.append(btn(`<i><img alt="" src="${iconUrl(R(id).name)}"></i><span>${R(id).name}</span><small>${!v ? '없음' : `${v}레벨${c === null ? '' : ` · ${runeLeft(G, id)}/${c}`}`}</small>`, () => { rune = id; said = ''; redo(); }, v ? 'own' : '', id === rune)); }
  const id = rune, v = runeLv(G, id), n = runeLeft(G, id), act = (fn, text) => { if (runeAct(fn)) { said = text; save(G); } redo(); };
  L.append(el('div', 'spLeft', `<span>각인석 조각 <b>${G.rune.dust}</b></span><small>조각 ${RUNE.trade}개로 원하는 각인석 1개</small>`), grid);
  D.append(el('div', 'dHead rnHead', `<i><img alt="" src="${iconUrl(R(id).name)}"></i><b>${R(id).name}</b>`), el('small', '', v ? `${v}/${RUNE.max}레벨${v < RUNE.max ? ` · 남는 돌 ${n}개` : ''}` : '아직 없음'), el('p', '', say(runeText(id, G.job, Math.max(1, v)))), ...(said ? [el('p', 'rnMsg', said)] : []));
  if (n) D.append(btn(`남는 돌 ${n}개를 조각으로`, () => ask('남는 돌을 조각으로 바꿀까요?', `${R(id).name} 각인석의 남는 돌 ${n}개가 조각 ${n}개가 됩니다.\n지금 레벨은 그대로입니다. 되돌릴 수 없습니다.`, '바꾸기', () => act(() => grindRune(G, id) > 0, '조각으로 바꿨습니다.'), true)));
  D.append(btn(v >= RUNE.max ? '다 키웠습니다' : `조각 ${RUNE.trade}개로 만들기`, v < RUNE.max && G.rune.dust >= RUNE.trade ? () => act(() => tradeRune(G, id), '1개를 만들었습니다.') : null, 'main'));
  L.append(el('p', 'tNote', '조각은 각인석 칸이 열릴 때, 다 키운 각인석을 또 얻을 때, 남는 돌을 조각으로 바꿀 때 생깁니다. 끼우고 강화하는 것은 스킬 탭의 각인석 창에서 합니다.'));
  morph(box, [two(L, D)]);
}
