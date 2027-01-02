// "도전" 탭의 원정 던전 화면과 전투 중의 알림. 규칙은 js/deep.js, 수치는 data.js의 DEEP·DEEPS
import { G } from './game.js';
import { DEEP, DEEPS, WING, WINGS, wingK, wingLabel, SET_GRADE, GRADES, MONSTERS, PARTS, mightText, partOf, jobOf, deepPay, deepOf, RAID_FORMS, raidForm, formTiers } from './data.js';
import { deep, deepNow, deepSet, setDeep, deepLeft, deepCrew, deepPick, deepLv, setDeepLv, setDeepSkip, startDeep } from './deep.js';
import { crew, powerOf } from './raid.js';
import { midFeather } from './wing.js';
import { portraitOf, figure } from './sprites.js';
import { lookOf, setTag } from './items.js';
import { gradeName } from './gearui.js';
import { lootBtn } from './lootui.js';
import { matText } from './trialui.js';
import { toast, news, closeMenu, openTab } from './ui.js';
import { slotNow } from './save.js';

const num = (n) => Math.round(n).toLocaleString(), mmss = (s) => `${Math.floor(s / 60)}분 ${s % 60}초`;
const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const gotWing = (r) => (r.wing ? ` · ${r.wing.name ? gradeName(r.wing) : WINGS[r.wing].name}${r.on ? '(착용)' : ''}` : '') + (r.feather ? ` · 깃털 ${r.feather}개` : '');
// 막보가 주는 날개 한 줄. 레벨은 보스와 받는 캐릭터 중 낮은 쪽의 10 단위
export const wingLine = (D, lv) => `<b style="--c:${GRADES[SET_GRADE].col}">${GRADES[SET_GRADE].name}</b> ${wingLabel(D.wing, lv)}. 처음에는 꼭, 그 뒤로는 ${Math.round(WING.chance * 100)}% 확률이고 가끔 다른 종류. 안 나오면 깃털 ${WING.last * wingK(lv)}개`;
const least = (w) => GRADES[w.findIndex(v => v > 0)];
const howMany = (n, all) => !n ? '막보만' : n === all ? '모두 잡으면' : `중간 보스 ${n}마리까지`;
let drawn = '';
export function deepPane(box) {
  const C = crew(), lv = deepLv(), D = deepOf(deepNow(), lv), F = raidForm(lv), l = deepCrew(D), left = deepLeft(), pow = C.map((s, i) => s && powerOf(i)), me = slotNow(), used = C.map(s => s && deepLeft(s)), all = D.bosses.length - 2, best = deep.best[D.id];
  const key = JSON.stringify([C.map(s => s && [s.lv, s.job, s.tier, s.eq.weapon?.name]), pow, l, lv, used, deep, me, !!G.party]); if (key === drawn && box.firstChild) return; drawn = key; box.innerHTML = '';
  const ok = C[me].lv >= DEEP.lv, go = el('button', 'tGo'), two = el('div', 'tBtns'), T = DEEP.tiers, i = T.indexOf(lv), step = (t, name, v) => { const b = el('button', '', t); b.ariaLabel = name; b.disabled = !v; b.onclick = () => { setDeepLv(v); deepPane(box); }; return b; };
  const tabs = el('div', 'segs dpTabs'); for (const X of DEEPS) { const b = el('button', '', `${X.name} <small>${X.need}인</small>`); b.setAttribute('aria-pressed', X.id === D.id); b.onclick = () => { setDeep(X.id); deepPane(box); }; tabs.append(b); }
  const top = el('div', 'tTop rTop dpTop', `<div class="tNext"><b>${D.name}</b><small>${D.need}인 · 제한 시간 ${D.limit / 60}분 · 이 캐릭터의 오늘 남은 횟수 <b>${left}/${DEEP.day}번</b></small><small>최고 기록 ${best ? `Lv.${best.lv} · ${howMany(best.n, all).replace('잡으면', '잡음')} · ${mmss(best.t)}` : '없음'}</small></div>`);
  go.textContent = !ok ? `레벨 ${DEEP.lv} 필요` : left <= 0 ? '오늘 완료' : l.length < D.need ? (C.filter((s, i) => s?.lv >= DEEP.lv && used[i] > 0).length < D.need && C.filter(s => s?.lv >= DEEP.lv).length >= D.need ? '함께 갈 캐릭터 없음' : `캐릭터 ${D.need}명 필요`) : `${D.need}명 출발`; go.disabled = l.length < D.need;
  go.onclick = () => { if (startDeep(D, lv)) closeMenu(); }; two.append(go, lootBtn('Deep', `${D.id}:${all}`)); top.append(two);
  const row = el('div', 'dpLv'), way = el('div', 'segs'); row.append(step('◀', '낮은 레벨', T[i - 1]), el('b', '', `보스 Lv.${lv}`), step('▶', '높은 레벨', T[i + 1]), way);
  for (const [t, v] of [['모두 잡기', false], ['바로 막보', true]]) { const b = el('button', '', t); b.setAttribute('aria-pressed', !!deepSet(D).skip === v); b.onclick = () => { setDeepSkip(v); deepPane(box); }; way.append(b); } way.prepend(el('small', '', '자동 사냥일 때'));
  const forms = el('div', 'segs dpForms'); for (const X of RAID_FORMS) { const L = formTiers(X), b = el('button', '', `${X.pre || '보통'} <small>Lv.${L[0]}~${L.at(-1)}${X.more ? ` · 기술 +${X.more}` : ''}</small>`); b.setAttribute('aria-pressed', X === F); b.onclick = () => { if (X !== F) setDeepLv(L.filter(t => t <= G.lv).pop() || L[0]); deepPane(box); }; forms.append(b); }
  const road = el('div', 'dpRoad', D.bosses.map(B => `<div><canvas width="96" height="72"></canvas><span><small>${B.role}</small><b>${B.name}</b><small>${B.tip}</small>${(B.more || []).slice(0, F.more).map(s => `<small class="more">+ ${s.tip}</small>`).join('')}</span></div>`).join('')); D.bosses.forEach((B, n) => figure(road.children[n].firstChild, `mon:${MONSTERS[B.kind].art}:boss`, B.hue || B.tint));
  const pay = el('div', 'list dpPay', Array.from({ length: all + 1 }, (_, n) => { const P = deepPay(lv, n / all, D), g = least(P.gear); return `<div><span>${howMany(n, all)}</span><small><b style="--c:${g.col}">${g.name} 이상 장비</b>${n ? ` · 깃털 ${n * midFeather(lv)}개` : ''} · ${num(P.gold)} G · ${matText(P.mats)}</small></div>`; }).join('') + `<div><span>막보가 늘</span><small>${wingLine(D, lv)}</small></div>`);
  const crewBox = el('div', 'rCrew'); C.forEach((s, i) => {
    if (!s) return; const fit = s.lv >= DEEP.lv && used[i] > 0, on = l.includes(i), b = el('button', ''), c = document.createElement('canvas'); portraitOf(c, s, 'full', lookOf(s));
    b.setAttribute('aria-pressed', on); b.disabled = !fit || left <= 0; b.append(c, el('span', '', `Lv.${s.lv}<br>${jobOf(s.cls, s.job, s.tier).name}<br><b>${mightText(pow[i])}</b>${setTag(s.eq)}`), el('small', '', (s.lv < DEEP.lv ? `레벨 ${DEEP.lv}부터` : !fit ? '오늘 완료' : `${i === me ? '플레이 중' : on ? '참가' : '쉼'} · ${used[i]}번`) + ` <em>${PARTS[partOf(s.cls, s.job)]?.short || '역할 없음'}</em>`));
    b.onclick = () => { if (!deepPick(i, D)) toast('플레이 중인 캐릭터는 꼭 함께 갑니다', 1.8); deepPane(box); }; crewBox.append(b);
  });
  box.append(tabs, top, forms, row, road, el('h3', '', '보상 <small>막보를 잡을 때 함께 간 캐릭터마다 받습니다</small>'), pay, el('h3', '', `데려갈 캐릭터 ${l.length}/${D.need} <small>${ok && left <= 0 ? '횟수가 남은 캐릭터로 바꾸면 또 갈 수 있습니다' : '눌러서 바꿉니다. 숫자는 전투력, 아래는 오늘 남은 횟수'}</small>`), crewBox);
  if (deep.last && (deep.last.id || 'well') === D.id) { const L = deep.last; box.append(el('h3', '', `지난 보상 <small>Lv.${L.lv} · ${howMany(L.n, L.all).replace('잡으면', '잡음')} · ${mmss(L.t)}</small>`), el('div', 'list rLast', L.rows.map(r => `<div><span>${r.who}</span><small>${gradeName(r.item)}${gotWing(r)}</small></div>`).join('') + `<div><span>저마다 똑같이</span><small>${num(L.gold)} G · ${matText(L.mats)}</small></div>`)); }
  box.append(el('p', 'tNote', `길을 따라가며 싸우는 던전입니다. 문지기를 잡으면 길이 열리고, 막보로 바로 가거나 중간 보스를 먼저 잡을 수 있습니다. 화살표가 다음 길을 알려 줍니다. 한 명을 조작하고 나머지는 스스로 따라오며, 왼쪽 얼굴을 누르면 조작할 캐릭터가 바뀝니다. 모두 쓰러지면 마지막으로 이긴 자리에서 ${D.lives}번까지 다시 일어납니다. 횟수는 캐릭터마다 하루 ${DEEP.day}번이고, 막보를 잡으면 함께 간 캐릭터의 횟수만 줄어듭니다. 막보를 잡지 못하면 보상은 없지만 횟수도 줄지 않습니다. 고른 캐릭터가 횟수를 다 썼으면 남은 캐릭터가 전투력이 높은 순서로 대신합니다. 쓴 물약은 줄지 않습니다.`));
}
export function deepEvent(e) {
  if (e.type === 'deepBoss') news(e.B.tip);
  if (e.type === 'deepBeat') news(e.first ? '길이 열렸습니다 · 막보로 바로 가도 됩니다' : `${e.B.name} 처치! 보상이 커집니다`);
  if (e.type === 'deepAgain') news(`다시 일어났습니다 · 남은 기회 ${e.left}번`);
  if (e.type === 'deepWin') { const w = e.rows.find(r => r.wing)?.wing; toast(`${e.D.name} 정복!\n${e.n === e.all ? '모든 보스를 잡아 가장 높은 보상을 받았습니다' : `중간 보스 ${e.n}/${e.all}마리`}${w ? `\n날개: ${w.name}. 장비 창에서 볼 수 있습니다` : ''}`, 3); setTimeout(() => openTab('Trial', 'Deep'), 1400); }
  if (e.type === 'deepEnd') { toast(`${e.D.name} 실패\n${e.why === 'time' ? '시간이 다 됐습니다' : '모두 쓰러졌습니다'}. 횟수는 줄지 않았습니다`, 3); setTimeout(() => openTab('Trial', 'Deep'), 1800); }
}
