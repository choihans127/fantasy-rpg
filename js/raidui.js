// 주간 레이드 화면: 도전 탭의 레이드, 지난 보상(세트 장비를 나누고 만들고 분해하는 것은 js/craftui.js), 전투 중의 파티 표시
import { G, team, takeLead, meter } from './game.js';
import { brief, mightText, RAID, SETS, setLabel, SET_GRADE, SET_UP, MYTHIC, DIVINE, DIVINE_LV, PARTS, partOf, partJobs, GRADES, SLOT_NAME, raidWeek, freeWeek, raidBoss, raidNew, RAID_FORMS, raidForm, raidGearLv, formTiers, PLACES, jobOf } from './data.js';
import { raid, crew, picked, togglePick, powerOf, canRaid, raidDone, bestTier, startRaid, nameOf, setAuto, raidRest } from './raid.js';
import { portraitOf } from './sprites.js';
import { lookOf, setTag } from './items.js';
import { gradeName } from './gearui.js';
import { lootBtn } from './lootui.js';
import { toast, closeMenu, openTab } from './ui.js';
import { openCraft } from './craftui.js';
import { autoBtn } from './autoui.js';
import { slotNow } from './save.js';

const $ = (id) => document.getElementById(id);
const num = (n) => Math.round(n).toLocaleString();
const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
export const kindName = (k) => k === 'weapon' ? '무기(양손)' : SLOT_NAME[k];
export const pieceName = (it) => `<b style="--c:${SETS[it.set].col}">${setLabel(it.set, it.lv)} ${kindName(it.kind)}</b>`;
const face = (s, cls = 'pf') => { const c = document.createElement('canvas'); c.className = cls; portraitOf(c, s, 'face'); return c; };

let fresh = false;   // 방금 싸우고 나왔으면 피해 기록을 위쪽에 보여 준다
let tier = 0, drawn = '';   // 고른 난이도
// 이미 가졌는지: 장비 레벨까지 같아야 같은 장비다(일반, 강화된, 타락한도 레벨로 나뉜다). 레벨이 다른 것만 있으면 그중 가장 높은 레벨을 알려 준다
function hasSet(s, it) {
  const lv = raidGearLv(Math.min(it.lv, s.lv)), l = [...Object.values(s.eq), ...s.inv].filter(x => x?.set === it.set && x.slot === it.kind).map(x => x.lv), n = l.filter(x => x === lv).length;   // lv: 이 캐릭터가 받으면 될 레벨
  return n ? n < PLACES.filter(p => p.slot === it.kind).length ? `${n}개 있음` : '이미 있음' : l.length ? `Lv.${Math.max(...l)} 있음` : '';   // 반지와 귀걸이는 두 개까지 낀다
}
// 받을 캐릭터를 고르는 줄
export function givers(fn, it, min = 0) {   // min: 이 레벨부터 받을 수 있다 / it: 줄 세트 장비(set, kind, lv). 그 세트의 역할을 맡는 직업만 나오고, 이미 가진 캐릭터를 알려 준다
  const row = el('div', 'rGive'); crew().forEach((s, i) => { if (!s || SETS[it.set].part !== partOf(s.cls, s.job)) return; const b = el('button', ''); b.append(face(s), el('span', '', nameOf(s))); const has = hasSet(s, it); if (has) b.append(el('em', '', has)); if (b.disabled = s.lv < min) b.append(el('em', '', '레벨 부족')); b.onclick = () => fn(i, s); row.append(b); });
  return row.firstChild ? row : el('p', 'tNote', `이 세트에 맞는 캐릭터가 없습니다. ${PARTS[SETS[it.set].part].name}용 직업: ${partJobs(SETS[it.set].part).join(', ')}`);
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
export const raidAt = () => raid.auto.on ? raid.auto.lv : tier || bestTier();   // 자동으로 돌 보스 레벨. 꺼져 있으면 레이드 창에서 고른 것
export function raidPane(box) {
  const A = raid.auto; tier ||= A.on ? A.lv : bestTier();
  const C = crew(), l = picked(C), pow = C.map((s, i) => s && powerOf(i)), week = raidWeek(), B = raidBoss(week, tier), S = SETS[B.set], done = raidDone(), free = freeWeek(week), used = C.map(s => canRaid(s) && raidDone(s)), can = C.filter(canRaid).length, rest = can - used.filter(Boolean).length;
  const key = JSON.stringify([C.map(s => s && [s.lv, s.job, s.tier, s.eq.weapon?.name]), pow, l, week, used, tier, raid.loot, raid.frag, raid.frag1, raid.frag2, raid.last, raid.meter, fresh, A.on, A.lv]); if (key === drawn && box.firstChild) return; drawn = key; box.innerHTML = '';
  const own = (n) => { const d = el('div', 'dAuto tAuto', `<small>${n ? `<b>주인을 정하지 않은 세트 장비 ${n}개</b>` : RAID_FORMS.map(f => `${f.piece} <b>${raid[f.key]}개</b>`).join(' · ')}<br>${n ? '캐릭터에게 주거나 조각으로 분해하세요' : `세트 장비가 나오지 않으면 그 레벨의 조각을 받습니다. ${RAID.swap}개로 원하는 세트 장비를 만듭니다`}</small>`), b = el('button', n ? 'tGo' : '', '세트 관리'); b.onclick = () => openCraft('Kit'); d.append(b); return d; };   // 나눠 주고 만들고 올리고 분해하는 것은 모두 제작 탭에서 한다
  if (raid.loot.length) box.append(own(raid.loot.length));
  const mine = C[slotNow()].lv >= RAID.lv, left = 7 - ((new Date().getDay() + 6) % 7), top = el('div', 'tTop rTop', `<div class="tNext"><b>${B.name}</b><small>이번 주 보스 · ${left}일 남음${free ? ' · <b style="color:var(--good)">이번 주는 횟수 제한 없음</b>' : ` · 횟수가 남은 캐릭터 <b>${rest}/${can}명</b>`}</small><small>세트 장비 <b style="--c:${S.col}">${setLabel(B.set, tier)}</b> (${PARTS[S.part].name}용) ${Math.round(RAID.chance(tier) * 100)}%</small></div>`), go = el('button', 'tGo');
  go.textContent = !mine ? `레벨 ${RAID.lv} 필요` : done ? '이번 주 완료' : l.length < RAID.min ? (can >= RAID.min && rest < RAID.min ? '함께 갈 캐릭터 없음' : `${RAID.min}명부터`) : `${l.length}명 직접 출발`; go.disabled = l.length < RAID.min || !mine;
  go.onclick = () => { if (startRaid(tier)) closeMenu(); }; const two = el('div', 'tBtns'); two.append(go, lootBtn('Raid', tier), autoBtn('raid')); top.append(two); box.append(top); if (fresh) meterBox(box);
  const F = raidForm(tier), T = el('div', 'segs rTier'), forms = el('div', 'segs'), to = (t) => { tier = t; if (A.on) setAuto(true, t); raidPane(box); };
  for (const f of RAID_FORMS) { const L = formTiers(f), b = el('button', '', `${f.name} <small>Lv.${L[0]}~${L.at(-1)}</small>`); b.setAttribute('aria-pressed', f === F); b.onclick = () => { if (f !== F) to(L.includes(bestTier()) ? bestTier() : f.at < F.at ? L.at(-1) : L[0]); }; forms.append(b); }
  for (const t of formTiers(F)) { const b = el('button', '', `${t}`); b.setAttribute('aria-pressed', t === tier); b.onclick = () => to(t); T.append(b); }
  box.append(el('h3', '', '보스 레벨 <small>장비는 10레벨 단위로 나옵니다</small>'), forms, T, el('div', 'rNew', raidNew(week).map(s => `<div class="${tier >= s.at ? 'on' : ''}"><small>${tier >= s.at ? '새 기술' : '잠김'} · Lv.${s.at}부터</small><b>${s.name}</b><small>${s.tip}</small></div>`).join('')));   // 보스 레벨이 오르며 더 쓰는 기술
  const crewBox = el('div', 'rCrew'); C.forEach((s, i) => {
    if (!s) return; const me = i === slotNow(), ok = canRaid(s) && !used[i], on = l.includes(i), b = el('button', ''), c = document.createElement('canvas'); portraitOf(c, s, 'full', lookOf(s));
    b.setAttribute('aria-pressed', on); b.disabled = !ok || done; b.append(c, el('span', '', `Lv.${s.lv}<br>${jobOf(s.cls, s.job, s.tier).name}<br><b>${mightText(pow[i])}</b>${setTag(s.eq)}`), el('small', '', (used[i] ? '이번 주 완료' : !ok ? `레벨 ${RAID.lv}부터` : me ? '플레이 중' : on ? '참가' : '쉼') + ` <em>${PARTS[partOf(s.cls, s.job)]?.short || '역할 없음'}</em>`));
    b.onclick = () => { if (me) toast('플레이 중인 캐릭터는 꼭 함께 갑니다', 1.8); else if (!togglePick(i)) toast(`${RAID.max}명까지 갈 수 있습니다. 먼저 한 명을 빼세요`, 1.8); raidPane(box); }; crewBox.append(b);
  }); box.append(el('h3', '', `데려갈 캐릭터 ${l.length}/${RAID.max} <small>${done ? '횟수가 남은 캐릭터로 바꾸면 또 갈 수 있습니다' : '눌러서 넣고 뺍니다. 숫자는 전투력'}</small>`), crewBox);
  if (!fresh) meterBox(box);
  if (raid.last) {
    const L = raid.last; box.append(el('h3', '', '지난 레이드 보상'), el('div', 'list rLast', L.rows.map(r => `<div><span>${r.who}</span><small>${gradeName(r.item)}</small></div>`).join('') + `<div><span>모두 똑같이</span><small>${num(L.gold)} G · 강화석 ${L.stone}개</small></div><div><span>공동 보상</span><small>${L.hit ? '세트 장비가 나왔습니다' : `${raidForm(L.lv || 0).piece} ${L.frag}개`}</small></div>`));
  }
  if (!raid.loot.length) box.append(own(0));
  box.append(el('p', 'tNote', `레벨 ${RAID.lv} 이상인 캐릭터 중에서 고른 ${RAID.min}~${RAID.max}명이 함께 싸웁니다. 지금 플레이하는 캐릭터는 꼭 들어가고, 고른 조합은 다음에도 남습니다. 고른 캐릭터가 이번 주 횟수를 썼으면 남은 캐릭터가 레벨이 높은 순서로 대신합니다. 한 명을 조작하고 나머지는 스스로 싸우며, 왼쪽 얼굴을 누르면 조작할 캐릭터가 바뀝니다. 보스가 노리는 캐릭터는 위쪽 이름판 아래에 나오고, 기사와 성기사의 도발 스킬로 자신을 노리게 할 수 있습니다. ${freeWeek(week) ? '이번 주는 몇 번이든 이길 수 있고 보상도 매번 받습니다. 다음 월요일부터는 캐릭터마다 한 주에 한 번 이길 수 있고, 져도' : '횟수는 캐릭터마다 따로 셉니다. 저마다 한 주에 한 번 이길 수 있고, 이기면 함께 간 캐릭터의 횟수만 줄고, 져도'} 다시 도전할 수 있습니다. 레이드에서 쓴 물약은 줄지 않습니다. Lv.${RAID_FORMS[1].at}부터는 ${RAID_FORMS[1].name}, Lv.${RAID_FORMS[2].at}부터는 ${RAID_FORMS[2].name}입니다. 보스가 기술을 더 자주, 더 여러 가지로 쓰고 캐릭터마다 받는 장비의 등급이 좋아집니다. 레이드 장비의 레벨은 ${RAID.step}레벨 단위이고, 보스와 받는 캐릭터의 레벨 중 낮은 쪽에 맞춥니다. 자동 반복은 고른 캐릭터와 보스 레벨로 뒤에서 돌다가 플레이 중인 캐릭터의 횟수를 쓰면 멈추고, 다른 캐릭터로 바꾸면 이어서 돌고, 직접 싸울 때와 같은 보상을 받습니다. 나온 세트 장비는 제작 탭의 세트 관리에 모아 두니 나중에 주인을 정하거나 조각으로 분해하면 됩니다. 세트는 ${GRADES[SET_GRADE].name} 등급으로 나오고 제작 탭에서 조각으로 Mythic까지, 레벨 ${DIVINE_LV} 이상의 장비는 Divine까지 올릴 수 있습니다. Mythic으로 채운 단계는 세트 효과가 ${Math.round((SET_UP[MYTHIC] - 1) * 100)}%, Divine으로 채운 단계는 ${Math.round((SET_UP[DIVINE] - 1) * 100)}% 강해지고, 장비 레벨이 높을수록 더 강해집니다. 오른손과 왼손은 둘 다 껴야 1개로 칩니다. 세트마다 맞는 역할이 있지만 어느 직업이든 낄 수 있습니다.`));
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
    if (e.type === 'raidWin') toast(`레이드 자동 반복 · ${A.n}번째 승리\n${L.hit ? `세트 장비: ${setLabel(raid.loot.at(-1).set, raid.loot.at(-1).lv)} ${kindName(raid.loot.at(-1).kind)}` : `${raidForm(L.lv || 0).piece} ${L.frag}개`} · 강화석 ${L.stone}개`, 3);
    if (e.type === 'raidEnd' && raidRest()) toast(`레이드에서 ${A.lost.n}번 이어서 졌습니다\n${RAID.again}분 쉬고 다시 도전합니다. 보스 레벨을 낮추면 바로 다시 돕니다`, 4);
    return;
  }
  if (e.type === 'raidWin' || e.type === 'raidEnd') fresh = true;
  if (e.type === 'raidWin') { toast('주간 레이드 승리!', 2.5); setTimeout(() => openTab('Trial', 'Raid'), 1200); }
  if (e.type === 'raidEnd') { toast(`레이드 실패\n${e.why === 'time' ? '시간이 다 됐습니다' : '모두 쓰러졌습니다'}. 다시 도전할 수 있습니다`, 3); setTimeout(() => openTab('Trial', 'Raid'), 1800); }
}
