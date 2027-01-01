// 주간 레이드 화면: 도전 탭의 레이드, 보상 나누기, 조각 교환, 전투 중의 파티 표시
import { G, team, takeLead, meter, backRun } from './game.js';
import { brief, mightText, RAID, SETS, SET_GRADE, SET_UP, MYTHIC, DIVINE, DIVINE_LV, PARTS, partOf, fitSet, GRADES, SLOT_NAME, raidWeek, freeWeek, raidBoss, raidNew, RAID_FORMS, raidForm, formTiers, raidGearLv, jobOf, bothWord } from './data.js';
import { raid, fragOf, crew, picked, togglePick, powerOf, doneThisWeek, bestTier, startRaid, assign, trade, nameOf, setAuto, raidRest, meltLoot, LOOT_MELT } from './raid.js';
import { portraitOf } from './sprites.js';
import { lookOf } from './items.js';
import { gradeName, setList, partLine } from './gearui.js';
import { lootBtn } from './lootui.js';
import { ask } from './ask.js';
import { toast, closeMenu, openTab } from './ui.js';
import { slotNow } from './save.js';

const $ = (id) => document.getElementById(id);
const num = (n) => Math.round(n).toLocaleString();
const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const kindName = (k) => k === 'weapon' ? '무기(양손)' : SLOT_NAME[k];
const pieceName = (it) => `<b style="--c:${SETS[it.set].col}">${SETS[it.set].name} ${kindName(it.kind)}</b>`;
const face = (s, cls = 'pf') => { const c = document.createElement('canvas'); c.className = cls; portraitOf(c, s, 'face'); return c; };

let fresh = false;   // 방금 싸우고 나왔으면 피해 기록을 위쪽에 보여 준다
let tier = 0, want = { set: '', kind: 'weapon' }, pickKind = '', make = 0, drawn = '';   // make: 조각으로 만들 장비의 레벨. 고른 난이도, 조각으로 바꿀 세트 장비, 나눠 줄 것 중 고른 묶음
const hasSet = (s, it) => [...Object.values(s.eq), ...s.inv].some(x => x?.set === it.set && x.slot === it.kind);
// 받을 캐릭터를 고르는 줄
function givers(fn, it, min = 0) {   // min: 이 레벨부터 받을 수 있다 / it: 이미 같은 세트 장비가 있는 캐릭터를 알려 준다
  const row = el('div', 'rGive'); crew().forEach((s, i) => { if (!s) return; const b = el('button', ''); b.append(face(s), el('span', '', nameOf(s))); if (it && hasSet(s, it)) b.append(el('em', '', '이미 있음')); else if (it && SETS[it.set].part === partOf(s.cls, s.job)) b.append(el('em', 'fit', '역할 맞음')); b.disabled = s.lv < min; b.onclick = () => fn(i, s); row.append(b); }); return row;
}
// 많이 때린 순서로. 같은 직업이 둘이면 번호를 붙인다
const byDmg = (M) => { const job = (p) => jobOf(p.cls, p.job, p.tier).name; return M.rows.map(p => ({ ...p, name: M.rows.filter(q => job(q) === job(p)).length > 1 ? `${job(p)} (${p.i + 1}번)` : job(p) })).sort((a, b) => b.dmg - a.dmg); };
const aid = (n) => n >= 1e6 ? brief(n) : n >= 1e4 ? `${Math.round(n / 1e3) / 10}만` : num(n);   // 도운 피해: 내 강화와 약점 덕분에 동료가 더 준 피해
const pct = (v) => Math.round(v * 100) + '%';
function meterBox(box) {
  const M = raid.meter; if (!M) return;
  const d = el('div', 'rMeter'); byDmg(M).forEach((p) => { const c = el('div', '', `<b>${p.name}</b><strong>${brief(p.dps)}<small>DPS</small></strong><i><u style="width:${p.part * 100}%"></u></i><span>${pct(p.part)} · 총 ${brief(p.dmg)}</span>${p.aid ? `<span class="aid">도움 +${brief(p.aid)}</span>` : ''}`); c.prepend(face(p)); d.append(c); });
  box.append(el('h3', '', `지난 전투 피해량 <small>Lv.${M.lv} ${M.name} · ${M.win ? '승리' : '실패'} · ${M.t}초 · 도움은 내 강화 덕분에 동료가 더 준 피해</small>`), d);
}
// 주인을 기다리는 세트 장비. 자동으로 돌면 많이 쌓이니 같은 것끼리 묶고, 묶음을 고르면 보스 레벨이 높은 것부터 준다
function lootBox(box) {
  const M = {}; raid.loot.forEach((it, n) => { const k = it.set + it.kind; (M[k] ||= []).push(n); });
  if (!M[pickKind]) pickKind = Object.keys(M)[0]; const l = M[pickKind], n = l.reduce((a, b) => raid.loot[b].lv > raid.loot[a].lv ? b : a), it = raid.loot[n];
  const d = el('div', 'rLoot', `<div>${pieceName(it)}${l.length > 1 ? ` <b>${l.length}개</b>` : ''}<small>누구에게 줄까요? 받는 캐릭터의 직업에 맞는 장비가 됩니다.${it.free ? ' 받은 뒤 장비 창에서 한 번 다른 세트로 바꿀 수 있습니다.' : ''}${raid.loot.length > 1 ? ` 나눠 줄 세트 장비가 모두 ${raid.loot.length}개 있습니다.` : ''}</small>${partLine(it.set)}</div>`);
  if (Object.keys(M).length > 1) { const row = el('div', 'segs'); for (const k in M) { const x = raid.loot[M[k][0]], b = el('button', '', `${Object.values(M).some(m => raid.loot[m[0]].set !== it.set) ? SETS[x.set].name + ' ' : ''}${x.kind === 'weapon' ? '무기' : SLOT_NAME[x.kind]}${M[k].length > 1 ? ' ' + M[k].length : ''}`); b.setAttribute('aria-pressed', k === pickKind); b.onclick = () => { pickKind = k; raidPane(box); }; row.append(b); } d.append(row); }
  d.append(givers((i, s) => ask('이 캐릭터에게 줄까요?', `${SETS[it.set].name} ${kindName(it.kind)} → ${nameOf(s)}\n한 번 주면 다른 캐릭터에게 옮길 수 없습니다.`, '주기', () => { assign(raid.loot.indexOf(it), i); toast('가방에 넣었습니다', 1.5); raidPane(box); }), it), meltRow(box, l.map(i => raid.loot[i]), it)); return d;
}
// 고른 묶음을 조각으로 분해하는 줄. 하나만 할 때는 보스 레벨이 가장 낮은 것부터
function meltRow(box, l, it) {
  const row = el('div', 'rMelt'), name = `${SETS[it.set].name} ${kindName(it.kind)}`, low = l.reduce((a, b) => b.lv < a.lv ? b : a);
  const sum = (list) => RAID_FORMS.map(f => [f.piece, list.filter(x => raidForm(x.lv) === f).length * LOOT_MELT]).filter(x => x[1]).map(x => `${x[0]} ${x[1]}개`).join(', ');
  const add = (text, list) => { const b = el('button', '', `${text} (조각 ${list.length * LOOT_MELT}개)`); b.onclick = () => ask('세트 장비를 분해할까요?', `${name} ${list.length}개\n${sum(list)}를 받습니다. 되돌릴 수 없습니다.`, '분해', () => { const got = sum(list); if (meltLoot(list)) toast(`${got}를 받았습니다`, 1.8); raidPane(box); }, true); row.append(b); };
  add(l.length > 1 ? '1개 분해' : '분해', [low]); if (l.length > 1) add(`${l.length}개 모두 분해`, l); return row;
}
// 자동 반복을 켜고 끄는 줄
function autoRow(box, { mine, done, n, rest, run }) {
  const A = raid.auto, can = mine && n >= RAID.min, free = freeWeek();
  const say = !A.on ? `한 번 누르면 사냥하는 동안 뒤에서 되풀이합니다. 끌 때까지 이어집니다.` : !can ? `레벨 ${RAID.lv} 이상 캐릭터 ${RAID.min}명부터 돌 수 있습니다.` : run ? `뒤에서 도는 중: Lv.${A.lv} ${n}명` : done ? '이번 주는 이겼습니다. 다음 월요일에 저절로 다시 돕니다.' : rest ? `${A.lost.n}번 이어서 져서 쉽니다. 전투력이 ${RAID.retry * 100}% 늘거나 보스 레벨을 바꾸면 바로, 아니면 ${rest}분 뒤에 다시 갑니다.` : '곧 뒤에서 출발합니다. 틈, 던전, 신전이 먼저이고 탑과는 번갈아 돕니다.';
  const d = el('div', 'dAuto tAuto', `<small>${say}${A.n ? `<br>켠 뒤로 ${A.n}번 승리 · 세트 장비 ${A.sets}개 · 조각 ${A.frag}개` : ''}</small>`), sw = el('button', A.on ? '' : 'tGo', A.on ? '자동 반복 멈추기' : free ? '자동으로 반복' : '매주 자동으로');
  sw.disabled = !A.on && !can; sw.setAttribute('aria-pressed', A.on); sw.onclick = () => { setAuto(!A.on, tier); raidPane(box); }; d.append(sw); return d;
}
export function raidPane(box) {
  const A = raid.auto; tier ||= A.on ? A.lv : bestTier();
  const C = crew(), l = picked(C), pow = C.map((s, i) => s && powerOf(i)), week = raidWeek(), B = raidBoss(week, tier), S = SETS[B.set], done = doneThisWeek(), rest = A.on ? raidRest() : 0, run = backRun()?.id === 'raid'; want.set ||= fitSet(C[slotNow()].cls, C[slotNow()].job) || B.set;
  const key = JSON.stringify([C.map(s => s && [s.lv, s.job, s.tier, s.eq.weapon?.name]), pow, l, week, done, tier, want, raid.loot, raid.frag, raid.frag1, raid.frag2, make, raid.last, raid.meter, fresh, A, rest, run, pickKind]); if (key === drawn && box.firstChild) return; drawn = key; box.innerHTML = '';
  if (raid.loot.length) box.append(lootBox(box));   // 주인을 정하지 않은 세트 장비가 있으면 가장 먼저
  const mine = C[slotNow()].lv >= RAID.lv, left = 7 - ((new Date().getDay() + 6) % 7), top = el('div', 'tTop rTop', `<div class="tNext"><b>${B.name}</b><small>이번 주 보스 · ${left}일 남음${freeWeek(week) ? ' · <b style="color:var(--good)">이번 주는 횟수 제한 없음</b>' : ''}</small><small>세트 장비 <b style="--c:${S.col}">${S.name}</b> (${PARTS[S.part].name}용) ${Math.round(RAID.chance(tier) * 100)}%</small></div>`), go = el('button', 'tGo');
  go.textContent = done ? '이번 주 완료' : !mine ? `레벨 ${RAID.lv} 필요` : l.length < RAID.min ? `${RAID.min}명부터` : `${l.length}명 직접 출발`; go.disabled = done || l.length < RAID.min || !mine;
  go.onclick = () => { if (startRaid(tier)) closeMenu(); }; const two = el('div', 'tBtns'); two.append(go, lootBtn('Raid', tier)); top.append(two); box.append(top, autoRow(box, { mine, done, n: l.length, rest, run })); if (fresh) meterBox(box);
  const F = raidForm(tier), T = el('div', 'segs rTier'), forms = el('div', 'segs'), to = (t) => { tier = t; if (A.on) setAuto(true, t); raidPane(box); };
  for (const f of RAID_FORMS) { const L = formTiers(f), b = el('button', '', `${f.name} <small>Lv.${L[0]}~${L.at(-1)}</small>`); b.setAttribute('aria-pressed', f === F); b.onclick = () => { if (f !== F) to(L.includes(bestTier()) ? bestTier() : f.at < F.at ? L.at(-1) : L[0]); }; forms.append(b); }
  for (const t of formTiers(F)) { const b = el('button', '', `${t}`); b.setAttribute('aria-pressed', t === tier); b.onclick = () => to(t); T.append(b); }
  box.append(el('h3', '', '보스 레벨 <small>장비는 10레벨 단위로 나옵니다</small>'), forms, T, el('div', 'rNew', raidNew(week).map(s => `<div class="${tier >= s.at ? 'on' : ''}"><small>${tier >= s.at ? '새 기술' : '잠김'} · Lv.${s.at}부터</small><b>${s.name}</b><small>${s.tip}</small></div>`).join('')));   // 보스 레벨이 오르며 더 쓰는 기술
  const crewBox = el('div', 'rCrew'); C.forEach((s, i) => {
    if (!s) return; const me = i === slotNow(), ok = s.lv >= RAID.lv, on = l.includes(i), b = el('button', ''), c = document.createElement('canvas'); portraitOf(c, s, 'full', lookOf(s.eq.weapon));
    b.setAttribute('aria-pressed', on); b.disabled = !ok; b.append(c, el('span', '', `Lv.${s.lv}<br>${jobOf(s.cls, s.job, s.tier).name}<br><b>${mightText(pow[i])}</b>`), el('small', '', !ok ? `레벨 ${RAID.lv}부터` : me ? '플레이 중' : on ? '참가' : '쉼'), el('em', '', PARTS[partOf(s.cls, s.job)]?.short || '역할 없음'));
    b.onclick = () => { if (me) toast('플레이 중인 캐릭터는 꼭 함께 갑니다', 1.8); else if (!togglePick(i)) toast(`${RAID.max}명까지 갈 수 있습니다. 먼저 한 명을 빼세요`, 1.8); raidPane(box); }; crewBox.append(b);
  }); box.append(el('h3', '', `데려갈 캐릭터 ${l.length}/${RAID.max} <small>눌러서 넣고 뺍니다. 숫자는 전투력</small>`), crewBox);
  if (!fresh) meterBox(box);
  if (raid.last) {
    const L = raid.last; box.append(el('h3', '', '지난 레이드 보상'), el('div', 'list rLast', L.rows.map(r => `<div><span>${r.who}</span><small>${gradeName(r.item)}</small></div>`).join('') + `<div><span>모두 똑같이</span><small>${num(L.gold)} G · 강화석 ${L.stone}개</small></div><div><span>공동 보상</span><small>${L.hit ? '세트 장비가 나왔습니다' : `${raidForm(L.lv || 0).piece} ${L.frag}개`}</small></div>`));
  }
  const top1 = raidGearLv(Math.max(...C.filter(Boolean).map(s => s.lv))), can1 = (t) => t <= top1; make ||= RAID.tiers.filter(t => t <= raidGearLv(C[slotNow()].lv)).pop() || RAID.tiers[0];   // 만들 장비의 레벨. 처음에는 지금 캐릭터가 받을 수 있는 가장 높은 것
  const MF = raidForm(make), have = fragOf(make), sw = el('div', 'rSwap', `<h3>조각으로 만들기 <small>${RAID_FORMS.map(f => `${f.piece} ${raid[f.key]}`).join(' · ')}</small></h3>`), formRow = el('div', 'segs'), lvRow = el('div', 'segs rTier');
  for (const f of RAID_FORMS) { const L = formTiers(f), b = el('button', '', `${f.piece}<small>Lv.${L[0]}~${L.at(-1)} · ${raid[f.key]}/${RAID.swap}</small>`); b.setAttribute('aria-pressed', f === MF); b.onclick = () => { if (f !== MF) make = L.filter(can1).pop() || L[0]; raidPane(box); }; formRow.append(b); }
  for (const t of formTiers(MF)) { const b = el('button', '', `${t}`); b.setAttribute('aria-pressed', t === make); b.disabled = !can1(t); b.onclick = () => { make = t; raidPane(box); }; lvRow.append(b); }
  const row1 = el('div', 'segs'), row2 = el('div', 'segs');
  for (const id in SETS) { const b = el('button', '', `${SETS[id].name}<small>${PARTS[SETS[id].part].name}</small>`); b.setAttribute('aria-pressed', id === want.set); b.onclick = () => { want.set = id; raidPane(box); }; row1.append(b); }
  for (const k of ['weapon', 'helm', 'armor', 'glove', 'legs', 'boots', 'ring', 'ear']) { const b = el('button', '', k === 'weapon' ? '무기' : SLOT_NAME[k]); b.setAttribute('aria-pressed', k === want.kind); b.onclick = () => { want.kind = k; raidPane(box); }; row2.append(b); }
  sw.append(formRow, lvRow, row1, el('div', '', partLine(want.set) + setList(want.set, null, make, bothWord)), row2);
  if (have >= RAID.swap) sw.append(el('p', 'tNote', `${MF.piece} ${RAID.swap}개로 Lv.${make} ${pieceName(want)}를 만듭니다. 받을 캐릭터를 고르세요. 레벨 ${make} 이상이어야 받을 수 있습니다.`), givers((i, s) => ask('세트 장비를 만들까요?', `${MF.piece} ${RAID.swap}개 → Lv.${make} ${SETS[want.set].name} ${kindName(want.kind)}\n받는 캐릭터: ${nameOf(s)}`, '만들기', () => { if (trade(want.set, want.kind, i, make)) toast('가방에 넣었습니다', 1.5); raidPane(box); }), want, make));
  else sw.append(el('p', 'tNote', `세트 장비가 나오지 않았을 때와 세트 장비를 분해할 때 그 레벨의 조각을 받습니다. ${MF.piece} ${RAID.swap}개를 모으면 Lv.${formTiers(MF)[0]}~${formTiers(MF).at(-1)}의 원하는 세트 장비를 만듭니다.`));
  box.append(sw, el('p', 'tNote', `레벨 ${RAID.lv} 이상인 캐릭터 중에서 고른 ${RAID.min}~${RAID.max}명이 함께 싸웁니다. 지금 플레이하는 캐릭터는 꼭 들어가고, 고른 조합은 다음에도 남습니다. 한 명을 조작하고 나머지는 스스로 싸우며, 왼쪽 얼굴을 누르면 조작할 캐릭터가 바뀝니다. 보스가 노리는 캐릭터는 위쪽 이름판 아래에 나오고, 기사와 성기사의 도발 스킬로 자신을 노리게 할 수 있습니다. ${freeWeek(week) ? '이번 주는 몇 번이든 이길 수 있고 보상도 매번 받습니다. 다음 월요일부터는 한 주에 한 번 이길 수 있고, 져도' : '한 주에 한 번 이길 수 있고, 져도'} 다시 도전할 수 있습니다. 레이드에서 쓴 물약은 줄지 않습니다. Lv.${RAID_FORMS[1].at}부터는 ${RAID_FORMS[1].name}, Lv.${RAID_FORMS[2].at}부터는 ${RAID_FORMS[2].name}입니다. 보스가 기술을 더 자주, 더 여러 가지로 쓰고 캐릭터마다 받는 장비의 등급이 좋아집니다. 레이드 장비의 레벨은 ${RAID.step}레벨 단위이고, 보스와 받는 캐릭터의 레벨 중 낮은 쪽에 맞춥니다. 자동 반복은 고른 캐릭터와 보스 레벨로 뒤에서 돌고, 직접 싸울 때와 같은 보상을 받습니다. 나온 세트 장비는 여기에 모아 두니 나중에 주인을 정하거나 조각으로 분해하면 됩니다. 이미 나눠 준 세트 장비는 장비 탭의 가방에서 잠금을 풀고 분해합니다. 세트는 ${GRADES[SET_GRADE].name} 등급으로 나오고 장비 탭에서 조각으로 Mythic까지, 레벨 ${DIVINE_LV} 이상의 장비는 Divine까지 올릴 수 있습니다. Mythic으로 채운 단계는 세트 효과가 ${Math.round((SET_UP[MYTHIC] - 1) * 100)}%, Divine으로 채운 단계는 ${Math.round((SET_UP[DIVINE] - 1) * 100)}% 강해지고, 장비 레벨이 높을수록 더 강해집니다. 오른손과 왼손은 둘 다 껴야 1개로 칩니다. 세트마다 맞는 역할이 있지만 어느 직업이든 낄 수 있습니다.`));
}
/* ----- 전투 중의 파티 ----- */
let shown = null, dpsAt = 0;
// 보스가 노리는 캐릭터의 이름. 같은 직업이 둘이면 왼쪽 얼굴의 순서를 붙인다
const aimName = (i) => { const job = (p) => jobOf(p.cls, p.job, p.tier).name, l = team(), n = job(l[i]); return l.filter(p => job(p) === n).length > 1 ? `${n} (${i + 1}번)` : n; };
export function partyFrame() {
  const P = $('party'), A = $('bossAim'), D = $('dps'), foc = G.boss?.foc; P.hidden = D.hidden = !G.party; A.hidden = !G.party || !foc || !!foc.dead; if (!G.party) { shown = null; return; }
  if (shown !== G.party) { shown = G.party; dpsAt = 0; P.replaceChildren(...G.party.map((p, i) => { const b = el('button', ''); b.append(face(p), el('i', '', '<u></u>')); b.setAttribute('aria-label', `${nameOf(p)} 조작`); b.onclick = () => takeLead(i); return b; })); }
  if (!A.hidden) { const t = `노리는 중: ${aimName(team().findIndex(p => p.hero === foc))}`; if (A.textContent !== t) A.textContent = t; }
  team().forEach((p, i) => { const b = P.children[i], h = p.hero; const on = String(p === G), w = Math.round(Math.max(0, h.hp / (h.max || 1) * 100) * 2) / 2 + '%', u = b.querySelector('u'); if (b.getAttribute('aria-pressed') !== on) b.setAttribute('aria-pressed', on); if (b.classList.contains('down') !== !!h.dead) b.classList.toggle('down', !!h.dead); if (u.at !== w) u.style.width = u.at = w; });
  if (performance.now() >= dpsAt) { dpsAt = performance.now() + 500; D.innerHTML = byDmg(meter()).map(p => `<div${p.i === G.party.indexOf(G.lead) ? ' class="me"' : ''}><i style="width:${p.part * 100}%"></i><span>${p.name}</span><u>${p.aid ? '+' + aid(p.aid) : ''}</u><b>${brief(p.dps)}</b><em>${pct(p.part)}</em></div>`).join(''); }
}
export function raidEvent(e) {
  if (e.back) {   // 뒤에서 끝난 판은 하던 것을 막지 않고 알리기만 한다
    const A = raid.auto, L = raid.last;
    if (e.type === 'raidWin') toast(`레이드 자동 반복 · ${A.n}번째 승리\n${L.hit ? `세트 장비: ${SETS[raid.loot.at(-1).set].name} ${kindName(raid.loot.at(-1).kind)}` : `${raidForm(L.lv || 0).piece} ${L.frag}개`} · 강화석 ${L.stone}개`, 3);
    if (e.type === 'raidEnd' && raidRest()) toast(`레이드에서 ${A.lost.n}번 이어서 졌습니다\n${RAID.again}분 쉬고 다시 도전합니다. 보스 레벨을 낮추면 바로 다시 돕니다`, 4);
    return;
  }
  if (e.type === 'raidWin' || e.type === 'raidEnd') fresh = true;
  if (e.type === 'raidWin') { toast('주간 레이드 승리!', 2.5); setTimeout(() => openTab('Trial', 'Raid'), 1200); }
  if (e.type === 'raidEnd') { toast(`레이드 실패\n${e.why === 'time' ? '시간이 다 됐습니다' : '모두 쓰러졌습니다'}. 다시 도전할 수 있습니다`, 3); setTimeout(() => openTab('Trial', 'Raid'), 1800); }
}
