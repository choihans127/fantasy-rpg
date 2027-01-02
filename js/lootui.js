// "얻는 것" 창: 사냥터의 보스와 지역 보스, 요일 던전, 무한의 탑, 주간 레이드에서 나오는 것과 확률.
// 보여 주는 값은 모두 실제로 뽑을 때 쓰는 표에서 가져온다(items.js의 stageLoot·towerLoot·raidLoot, dungeon.js의 dungeonReward, tower의 towerReward, rushWeekly·rushFirst).
// 새 콘텐츠는 PLACES_OF에 한 줄을 더하고 openLoot('이름', 값)으로 연다
import { G, say, jobInfo } from './game.js';
import { deepOf, SHARD, DEEP, DEEPS, deepPay, PARTS, CLASSES, GRADES, DIVINE_LV, BOSS_STAT, REGIONS, BOSS_EVERY, ELEMENTS, ELEM, DUNGEON, DUNGEONS, MONSTERS, TOWER, DROP_SLOT, SLOT_NAME, monStat, expUp, monsOf, lapName, regionOf, bossOf, stageLabel, isBossStage, towerBoss, towerLv, towerReward, RAID, SETS, setLabel, raidWeek, freeWeek, raidBoss, raidForm, formTiers, RIFT, runeOf, runesOf, riftLv, TEMPLE, templePay, POWERS, POW, powText, RUSH, rushWeekly, rushFirst, DAILY, FEAT, questText, featPrize, FITS } from './data.js';
import { deepLv, deepNow } from './deep.js';
import { wingLine } from './deepui.js';
import { midFeather } from './wing.js';
import { GEAR_SLOTS, deepLoot, stageLoot, towerLoot, raidLoot, rushLoot, lootInfo, mainText, traitText } from './items.js';
import { runeChance, fragChance } from './rune.js';
import { dungeonReward, stepOf, stepLv, dungeonOpen } from './dungeon.js';
import { bestTier, LOOT_MELT } from './raid.js';
import { riftStep, riftReward, riftNow, riftOf, riftOpen } from './rift.js';
import { riftPrize } from './riftui.js';
import { gearImg } from './icons.js';
import { gradeName, topCard } from './gearui.js';
import { GOAL, ownFit } from './fit.js';
import { matText } from './trialui.js';
import { prizeText } from './questui.js';

const $ = (id) => document.getElementById(id), num = (n) => Math.round(n).toLocaleString();
const el = (tag, cls = '', html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const btn = (html, fn, cls = '', on) => { const b = el('button', cls, html); b.disabled = !fn; b.onclick = fn; if (on !== undefined) b.setAttribute('aria-pressed', on); return b; };
const pct = (p) => { const v = p * 100; return !v ? '0%' : `${+v.toFixed(v >= 10 ? 1 : v >= 0.1 ? 2 : 3)}%`; };
const BG = ['#3a3833', '#1f3a5c', '#402a5e', '#17503f', '#5c3f14', '#5e1c32', '#544a78'];   // 등급마다 그림 바탕색(gearui.js와 같다)
const sum = (w) => w.reduce((a, b) => a + b);
const pay = (s, S) => `${num(s.gold * S.gold)} G · 경험치 ${num(s.exp * S.exp * expUp(G.lv))}`;

let at = 'Stage', val = {}, grade = -1, slot = 'weapon';   // 보고 있는 곳, 곳마다 고른 값, 고른 등급(-1이면 가장 잘 나오는 등급)과 부위
// view(값)가 돌려주는 것: title, sub, prev·next(값, 없으면 null), tabs [[이름, 값, 골랐는지]], loot(장비 표), lines [[이름, 내용]], note
// 이곳에서 얻는 의상 한 줄(js/fit.js의 GOAL)
const fitLine = (id) => [`${FITS[id].name} 의상`, `${GOAL[id][0]} (${ownFit(id) ? '얻음' : `지금 ${Math.min(GOAL[id][1], GOAL[id][2]())}/${GOAL[id][1]}`}). 능력치 없이 겉모습만 바꿉니다`];
const DIVINE_NOTE = ` Divine은 레벨 ${DIVINE_LV} 이상의 장비에서만 나오고, 옵션은 장비 레벨이 높을수록 셉니다.`;
const PLACES_OF = {
  Stage: { name: '사냥터 · 보스', now: () => G.stage, view: (s) => {
    const big = isBossStage(s), first = s - (s - 1) % BOSS_EVERY, last = Math.max(REGIONS.length * BOSS_EVERY, Math.ceil(Math.max(G.best, G.stage) / BOSS_EVERY) * BOSS_EVERY), m = monStat(s), mini = big ? s - 1 : s;
    const to = (n) => big ? n + BOSS_EVERY - 1 : n;   // 옆 지역으로 가도 보스면 보스, 지역 보스면 지역 보스를 본다
    return { title: big ? bossOf(s).name : lapName(`${regionOf(s).name} 보스`, s), sub: `Lv.${s} · ${stageLabel(s)}`,
      prev: first > 1 ? to(first - BOSS_EVERY) : null, next: first + BOSS_EVERY <= last ? to(first + BOSS_EVERY) : null,
      tabs: [['보스', mini, !big], ['지역 보스', first + BOSS_EVERY - 1, big]], loot: stageLoot(s, G.lv, big),
      lines: [[big ? '지역 보스' : '보스', pay(m, big ? BOSS_STAT.boss : BOSS_STAT.mini)], ...(big && runeChance(s, G.lv) ? [['각인석 · 조각', `각인석 ${pct(runeChance(s, G.lv))} · 각인석 조각 ${pct(fragChance(s, G.lv).rune)} · 권능석 조각 ${pct(fragChance(s, G.lv).pow)}`]] : []), [monsOf(s).map(k => lapName(MONSTERS[k].name, s)).join(', '), pay(m, { gold: 1, exp: 1 })]],
      note: `일반 몬스터는 장비를 떨어뜨리지 않습니다.${big ? DIVINE_NOTE : ''}` };
  } },
  Dungeon: { name: '요일 던전', now: () => (DUNGEONS.find(D => D.day === new Date().getDay()) || DUNGEONS[0]).id, view: (id) => {
    const D = DUNGEONS.find(D => D.id === id), E = ELEMENTS[id], n = stepOf(D), r = dungeonReward(D, n), what = E ? `${E.name}의 속성석` : '강화석';
    const from = Array.from({ length: ELEM.grades }, (_, i) => i * 4 + 1).filter(s => s > n).concat(n).sort((a, b) => a - b);
    return { title: D.name, sub: `${dungeonOpen() ? '' : `레벨 ${DUNGEON.lv}에 열림 · `}${n}단계 · Lv.${stepLv(n)}`, tabs: DUNGEONS.map(X => [X.id === 'stone' ? '강화석' : ELEMENTS[X.id].name, X.id, X.id === id]),
      steps: from.map(s => { const x = dungeonReward(D, s); return [`${s}단계 <i>Lv.${stepLv(s)}</i>`, `${E ? `${x.g}등급 ` : ''}${what} <b>${x.n}개</b>`, s === n]; }),
      lines: [['깰 때마다', `${num(r.gold)} G · 경험치 ${num(r.exp)}`], ['쓰는 곳', E ? `${E.name} 속성 힘을 올립니다(성장 탭의 속성)` : '장비 칸을 강화합니다(성장 탭의 장비)']],
      note: '보스를 잡으면 반드시 나옵니다. 장비는 나오지 않습니다.' };
  } },
  Tower: { name: '무한의 탑', now: () => G.tower + 1, view: (f) => {
    const b = towerBoss(f), r = towerReward(f, G.lv), up = (n) => f - (f - 1) % TOWER.big + n - 1;
    return { title: `${f}층`, sub: `${G.lv < TOWER.lv ? `레벨 ${TOWER.lv}에 열림 · ` : ''}몬스터 Lv.${towerLv(f)}${f <= G.tower ? ' · 이미 깸' : ''}`, prev: f > 1 ? Math.max(1, f - TOWER.big) : null, next: f + TOWER.big,
      tabs: [['보통 층', b ? up(1) : f, !b], [`보스 ${up(TOWER.mini)}층`, up(TOWER.mini), b === 1], [`지역 보스 ${up(TOWER.big)}층`, up(TOWER.big), b === 2]], loot: towerLoot(f, G.lv),
      lines: [['처음 깰 때', `${num(r.gold)} G · 경험치 ${num(r.exp)}`], ...(r.mats ? [['함께 받는 재료', matText(r.mats, true)]] : [])], note: `보상은 층마다 처음 깰 때 한 번 받습니다. ${b ? '속성석은 20층마다 등급이 오릅니다.' : `장비, 강화석, 속성석, 조각은 ${TOWER.mini}층마다 나옵니다.`}` };
  } },
  Rift: { name: '시공의 틈', now: () => riftStep(), view: (s) => {
    const r = riftReward(s), D = riftOf(riftNow().no), top = Math.max(12, riftStep() + 4);
    return { title: `깊이 ${s}`, sub: `${riftOpen() ? '' : `레벨 ${RIFT.lv}에 열림 · `}몬스터 Lv.${riftLv(s)}`, prev: s > 1 ? s - 1 : null, next: s < top ? s + 1 : null, tabs: [],
      steps: [['각인석 몫이 있을 때', `몫 1번마다 <b>${RIFT.per}개</b> (한 번에 ${RIFT.use}번까지)`], ['몫과 상관없이', `${pct(r.luck)} 확률로 <b>1개</b>`], ['깰 때마다 각인석 조각', `<b>${RIFT.frag}개</b> (제작 탭에서 ${SHARD.need}개로 무작위 1개)`]],
      lines: [['깰 때마다', `${num(r.gold)} G · 경험치 ${num(r.exp)}`], [`${jobInfo().name} 각인석 ${runesOf(G.cls).length}종 중 무작위`, runesOf(G.cls).map(id => runeOf(id, G.job).name).join(', ')], ['지금 차례의 수호자', D.boss.name]],
      note: `몫은 하루 ${RIFT.day}번씩 ${RIFT.max}번까지 쌓입니다. 깊을수록 하나 더 나올 확률이 오릅니다. 장비는 나오지 않습니다.` };
  } },
  Temple: { name: '봉인된 신전', now: () => 'B', view: (id) => {
    const T = TEMPLE.grades, g = T.find(x => x.id === id), p = templePay(g, G.lv), all = sum(g.w);
    return { title: `${id}등급`, sub: `${G.lv < TEMPLE.lv ? `레벨 ${TEMPLE.lv}에 열림 · ` : ''}${g.at ? `${g.at}점부터` : '셋째 봉인까지 풀면'}`, tabs: T.map(x => [x.id, x.id, x === g]),
      steps: GRADES.map((R, i) => g.w[i] && [`<b style="--c:${R.col}">${R.name}</b> 권능석`, pct(g.w[i] / all)]).filter(Boolean),
      lines: [['함께 받는 것', `권능석 조각 ${g.frag}개 · ${num(p.gold)} G · 경험치 ${num(p.exp)}`], ...Object.keys(POWERS).map(k => [`<b style="--c:${POWERS[k].col}">${POWERS[k].name}</b>`, say(powText(k, g.w.indexOf(Math.max(...g.w))))])],
      note: `마지막 보스를 잡으면 권능석이 반드시 하나 나오고, 종류 ${Object.keys(POWERS).length}가지는 확률이 모두 같습니다. 같은 등급 ${POW.merge}개를 제작 탭에서 합치면 원하는 종류로 한 등급 위의 권능석이 됩니다.` };
  } },
  Rush: { name: '보스 연속전', now: () => (Math.floor(G.rush.best / RUSH.mile) + 1) * RUSH.mile, view: (n) => {
    const w = rushWeekly(G.lv), top = Math.max(RUSH.mile * 6, (Math.floor(G.rush.best / RUSH.mile) + 1) * RUSH.mile);
    return { title: `${n}명 잡기`, sub: n <= G.rush.best ? '이미 받음' : `최고 기록 ${G.rush.best}명`, prev: n > RUSH.mile ? n - RUSH.mile : null, next: n < top ? n + RUSH.mile : null, tabs: [], loot: rushLoot(n, G.lv),
      lines: [['처음 달성할 때 함께', matText(rushFirst(n, G.lv), true)], [`매주, ${RUSH.week}명까지 잡은 보스마다`, `${num(w.gold)} G · 강화석 ${w.stone}개`], fitLine('suit')], note: `장비, 속성석, 조각은 ${RUSH.mile}명마다 처음 한 번, 골드와 강화석은 보스 순서마다 ${RUSH.week}명까지 한 주에 한 번 받습니다. 기록과 보상은 캐릭터마다 따로입니다.` };
  } },
  Raid: { name: '주간 레이드', now: () => bestTier(), view: (lv) => {
    const B = raidBoss(raidWeek(), lv), S = SETS[B.set], i = RAID.tiers.indexOf(lv), F = raidForm(lv), L = formTiers(F), from = Math.max(0, Math.min(L.length - 8, L.indexOf(lv) - 3));
    return { title: B.name, sub: `이번 주 보스 · Lv.${lv}`, prev: RAID.tiers[i - 1], next: RAID.tiers[i + 1], tabs: L.slice(from, from + 8).map(t => [t, t, t === lv]), loot: raidLoot(lv, G.lv),
      lines: [['참가한 캐릭터마다', `자기 직업 장비 1개 · ${num(monStat(lv).gold * RAID.gold)} G · 강화석 ${RAID.stone(lv)}개`], [`<b style="--c:${S.col}">${setLabel(B.set, lv)}</b> 세트 장비 (${PARTS[S.part].name}용)`, `${pct(RAID.chance(lv))} · 부위는 무작위, 받을 캐릭터는 직접 고름`], ['세트 장비가 안 나오면', `${F.piece} ${RAID.frag(lv)}개 (제작 탭에서 ${RAID.swap}개로 Lv.${L[0]}~${L.at(-1)}의 원하는 세트 장비를 만듦)`], ['세트 장비를 분해하면', `${F.piece} ${LOOT_MELT}개 (올린 것은 더 많이, 오른손과 왼손은 반씩)`], fitLine('black'), fitLine(B.set)],
      note: (freeWeek() ? '이번 주는 횟수 제한 없이 이길 때마다 보상을 받습니다.' : '보상은 캐릭터마다 한 주에 한 번, 이겼을 때 받습니다.') + ' 위의 장비 확률은 캐릭터마다 받는 장비이고, 지금 캐릭터의 직업으로 보여 줍니다. 레이드 장비의 레벨은 10레벨 단위입니다.' + DIVINE_NOTE };
  } },
  Deep: { name: '원정 던전', now: () => `${deepNow().id}:${deepNow().bosses.length - 2}`, view: (v) => {
    const full = (X) => X ? `${X.id}:${X.bosses.length - 2}` : null, [id, at] = v.split(':'), D = DEEPS.find(X => X.id === id), n = +at, all = D.bosses.length - 2, lv = deepLv(D), P = deepPay(lv, n / all, D);
    return { title: deepOf(D, lv).name, sub: `${D.need}인 · ${G.lv < DEEP.lv ? `레벨 ${DEEP.lv}에 열림 · ` : ''}보스 Lv.${lv}`, prev: full(DEEPS[DEEPS.indexOf(D) - 1]), next: full(DEEPS[DEEPS.indexOf(D) + 1]), tabs: Array.from({ length: all + 1 }, (_, i) => [!i ? '막보만' : i === all ? '모두 잡음' : `중간 ${i}마리`, `${id}:${i}`, i === n]), loot: deepLoot(lv, G.lv, n / all, D),
      lines: [['참가한 캐릭터마다', `자기 직업 장비 1개 · ${num(P.gold)} G`], ['함께 받는 재료', matText(P.mats, true)], ['막보가 주는 날개', wingLine(D, lv)], ['중간 보스가 주는 깃털', n ? `${n * midFeather(lv)}개 (한 마리에 ${midFeather(lv)}개)` : `없음 (한 마리를 잡을 때마다 ${midFeather(lv)}개)`]], note: `막보를 잡았을 때 캐릭터마다 하루 ${DEEP.day}번까지 받습니다. 장비의 레벨은 10레벨 단위입니다.` + DIVINE_NOTE };
  } },
  Quest: { name: '임무 · 업적', now: () => 'day', view: (v) => {
    const day = v === 'day', tabs = [['일일 임무', 'day', day], ['업적', 'feat', !day]];
    return day ? { title: '일일 임무', sub: '캐릭터마다 하루 한 번', tabs, lines: [fitLine('hanbok')], steps: [...DAILY.list.map(Q => [questText(Q, Q.n), prizeText(Q.r, G.lv)]), ['모두 끝내면', prizeText(DAILY.all, G.lv)]], note: '장비는 나오지 않습니다. 골드는 받을 때의 레벨을 따릅니다.' }
      : { title: '업적', sub: '모든 캐릭터가 함께 쌓음', tabs, lines: [fitLine('white')], steps: FEAT.list.flatMap(F => F.at.map((n, i) => [questText(F, n), prizeText(featPrize(F, i), G.lv)])), note: '장비는 나오지 않습니다. 강화석과 골드는 캐릭터 모두가 받고, 레이드 조각은 함께 씁니다. 골드는 받는 캐릭터의 레벨을 따릅니다.' };
  } },
};

export function openLoot(where = 'Stage', v = PLACES_OF[where].now()) { at = where; val[where] = v; $('loot').hidden = false; draw(); $('lootIn').scrollTop = 0; }
export const closeLoot = () => { $('loot').hidden = true; };
export function initLoot() {
  $('loot').onclick = (e) => { if (e.target === $('loot')) closeLoot(); };
  $('info').onclick = () => { const R = G.run; if (!R) openLoot('Stage', G.stage); else if (R.id === 'tower') openLoot('Tower', R.f); else if (R.id === 'rift') openLoot('Rift', R.step); else if (R.id === 'rush') openLoot('Rush', Math.ceil(R.n / RUSH.mile) * RUSH.mile); else if (R.id === 'temple') openLoot('Temple', R.now?.id); else if (R.id === 'raid') openLoot('Raid', R.lv); else if (R.id === 'deep') openLoot('Deep'); else if (R.id === 'dungeon') openLoot('Dungeon', DUNGEONS.find(D => 'dungeon-' + D.id === R.key).id); };
}
export const lootBtn = (where, v) => btn('얻는 것', () => openLoot(where, v), 'lootBtn');

function draw() {
  const V = PLACES_OF[at].view(val[at]), go = (v) => v === null || v === undefined ? null : () => { val[at] = v; draw(); };
  const top = el('div', 'segs'), head = el('div', 'lHead'), tabs = el('div', 'segs'), lines = el('div', 'list lLines', V.lines.map(([a, b]) => `<div><span>${a}</span><small>${b}</small></div>`).join(''));
  top.append(...Object.entries(PLACES_OF).map(([k, P]) => btn(P.name, () => openLoot(k, val[k]), '', k === at)), btn('닫기', closeLoot, 'x'));
  head.append(el('div', '', `<b>${V.title}</b><small>${V.sub}</small>`)); if ('prev' in V) { const a = btn('◀', go(V.prev)), b = btn('▶', go(V.next)); a.ariaLabel = '이전'; b.ariaLabel = '다음'; head.prepend(a); head.append(b); }
  const bar = el('div', 'lBar'); bar.append(head, tabs);
  tabs.append(...V.tabs.map(([t, v, on]) => btn(t, go(v), '', on)));
  const body = V.loot ? gear(V.loot) : V.steps ? [el('div', 'list lSteps', V.steps.map(([a, b, on]) => `<div class="${on ? 'on' : ''}"><span>${a}</span><small>${b}</small></div>`).join(''))] : [];
  $('lootIn').replaceChildren(top, bar, ...body, lines, el('p', 'tNote', V.note));
}
// 장비: 등급별 확률, 부위 9종, 고른 장비의 수치와 붙을 수 있는 옵션
function gear(L) {
  const all = sum(L.weights), rate = (g) => L.chance * L.weights[g] / all, best = L.weights.indexOf(Math.max(...L.weights)), g = L.weights[grade] ? grade : best, share = (s) => DROP_SLOT[s] / sum(Object.values(DROP_SLOT));
  const gs = el('div', 'lGrades'), grid = el('div', 'lItems');
  GRADES.slice(0, L.weights.length).forEach((R, i) => { const b = btn(`<b>${R.name}</b><span>${L.weights[i] ? pct(rate(i)) : '안 나옴'}</span>`, L.weights[i] ? () => { grade = i; draw(); } : null, '', i === g); b.style.setProperty('--g', R.col); gs.append(b); });
  for (const s of GEAR_SLOTS) {
    const { it } = lootInfo(G.cls, G.job, s, g, L), b = btn(`${gearImg(it, G.cls, BG[g])}<span>${SLOT_NAME[s]}<i>${pct(rate(g) * share(s))}</i></span>`, () => { slot = s; draw(); }, topCard(g).trim(), s === slot);
    b.style.setProperty('--g', GRADES[g].col); grid.append(b);
  }
  const { it, opts, fx } = lootInfo(G.cls, G.job, slot, g, L), trait = say(traitText(it)), list = (t, o, sep) => o.n ? `<small class="op"><b>${t} ${o.n}개</b> (아래 중 무작위)<br>${say(o.list.join(sep))}</small>` : '';
  const card = el('div', 'gear' + topCard(g), `<div class="gt">${gradeName({ ...it, g })}<em>${GRADES[g].name} · Lv.${it.lv} ${SLOT_NAME[slot]}</em></div><small>${say(mainText(it))}</small>${trait ? `<small class="tr">${trait}</small>` : ''}${list('옵션', opts, ' · ')}${list('특수 효과', fx, '<br>')}${opts.n ? '' : '<small class="op">추가 옵션 없음</small>'}`);
  card.style.setProperty('--g', GRADES[g].col);
  const row = el('div', 'lRow'); row.append(grid, card);
  return [el('p', 'lChance', `장비 1개가 나올 확률 <b>${pct(L.chance)}</b>`), gs, row];
}
