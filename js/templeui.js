// "도전" 탭의 봉인된 신전 화면과 결과 알림. 규칙은 js/temple.js
import { G, backRun } from './game.js';
import { last } from './auto.js';
import { gotText } from './trialui.js';
import { TEMPLE, TEMPLE_BOSSES, GRADES, POW, templeGrade, templePay } from './data.js';
import { templeOpen, templeLeft, templeRest, startTemple } from './temple.js';
import { powHas } from './pow.js';
import { powHtml, powsText } from './powui.js';
import { openPow } from './gearui.js';
import { lootBtn } from './lootui.js';
import { toast, closeMenu, openTab } from './ui.js';
import { save } from './save.js';

const num = (n) => Math.round(n).toLocaleString(), S = TEMPLE.score;
const btn = (t, can, fn, cls = '') => { const b = document.createElement('button'); b.textContent = t; b.disabled = !can; b.onclick = fn; b.className = cls; return b; };
const node = (cls, html = '', tag = 'div') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
let drawn = '';
export function templePane(box) {
  const open = templeOpen(), left = templeLeft(), w = open && G.tp.auto ? templeRest() : 0, R = backRun()?.id === 'temple' ? backRun().name : '', key = JSON.stringify([G.lv, G.tp, left, w, R, !!G.run, G.pow, last.temple]); if (key === drawn && box.firstChild) return; drawn = key;
  const best = G.tp.best === null ? null : templeGrade(G.tp.best), top = node('tTop', `<div><small>최고 등급</small><b${best ? ` style="color:${best.col}"` : ''}>${best ? best.id : '없음'}</b><small>${best ? G.tp.best + '점' : ''}</small></div>
    <div class="tNext"><b>내 레벨에 맞춰진 봉인 셋</b><small>${TEMPLE.limit / 60}분 안에 몬스터 ${TEMPLE.count}마리씩 세 곳을 비우면, 점수에 따라 옛 신이 깨어납니다</small><small>끼운 권능석: ${G.pow.on.filter(Boolean).map(powHtml).join(', ') || '없음'}</small></div>`);
  const two = node('tBtns'); two.append(btn(!open ? `레벨 ${TEMPLE.lv}에 열립니다` : G.run ? '도전 중' : left ? `직접 입장 ${left}/${TEMPLE.tries}` : '오늘은 끝', open && left && !G.run, () => { if (startTemple()) closeMenu(); }, 'tGo'), lootBtn('Temple', best?.id)); top.append(two);
  const say = !open ? '' : !G.tp.auto ? '켜 두면 사냥하는 동안 뒤에서 알아서 돕니다. 자동은 바닥 공격을 피하지 않고 조각도 찾지 않아 직접 할 때보다 등급이 낮습니다.' : R ? `뒤에서 도는 중: ${R}` : w ? `져서 쉬는 중입니다. 레벨이 오르거나 전투력이 ${TEMPLE.retry * 100}% 늘면, 아니면 ${w}분 뒤에 다시 갑니다.` : left ? '곧 뒤에서 돕니다. 요일 던전이 남아 있으면 던전을 먼저 돕니다.' : '오늘 횟수를 모두 돌았습니다. 자정이 지나면 다시 돕니다.';
  const auto = node('dAuto tAuto', `<small>${say}${last.temple ? `<br>지난 결과: ${gotText(last.temple).replaceAll('\n', ' · ')}` : ''}</small>`), sw = btn(G.tp.auto ? '자동 돌기 멈추기' : '자동으로 돌기', open, () => { G.tp.auto = !G.tp.auto; save(G); templePane(box); }); sw.setAttribute('aria-pressed', G.tp.auto); auto.append(sw);
  const max = S.shard * S.shards * TEMPLE.rooms.length, how = node('tpHow', [['시간', S.time, `${S.fast}초 안에 다 풀면 만점`], ['봉인 조각', max, `바닥의 금빛 조각을 밟으면 ${S.shard}점씩`], ['피하기', S.trap, `발밑의 원에 맞을 때마다 −${S.hit}점`]].map(([t, n, d]) => `<div><b>${t}<i>${n}점</i></b><small>${d}</small></div>`).join(''));
  const list = node('list tList tpList', TEMPLE.grades.map(g => { const p = templePay(g, G.lv), lo = g.w.findIndex(v => v > 0), hi = g.w.findLastIndex(v => v > 0); return `<div><span><b style="color:${g.col}">${g.id}</b> <i>${g.at ? g.at + '점부터' : '그 아래'}</i></span><small>${TEMPLE_BOSSES[g.boss].name}</small><small><b style="color:${GRADES[lo].col}">${GRADES[lo].name}</b> ~ <b style="color:${GRADES[hi].col}">${GRADES[hi].name}</b> 권능석 · ${num(p.gold)} G</small></div>`; }).join(''));
  const head = node('', '등급과 보상', 'h3'); if (powHas()) { const b = btn('가진 권능석', true, () => { openTab('Gear'); openPow(); }, 'tpPow'); head.append(b); }
  box.replaceChildren(top, auto, node('', '점수', 'h3'), how, head, list, node('tNote', `권능석은 장비 탭의 오른손 칸에 끼웁니다. 공격이 맞을 때 가끔 특별한 힘이 터지고, 무기를 바꿔도 남습니다. 레벨 ${POW.at[0]}과 ${POW.at[1]}에 자리가 하나씩 열립니다. 마지막 보스를 잡았을 때만 횟수가 줄고, 횟수는 자정에 다시 찹니다.`, 'p'));
}
export function templeEvent(e) {
  if (!/^temple/.test(e.type)) return;
  if (e.back) return void ((e.type === 'templeClear' || e.type === 'templeEnd') && save(G));   // 뒤에서 돈 것은 끝난 뒤에 한 번에 알린다
  if (e.type === 'templeStart') toast('봉인된 신전\n금빛 조각을 밟고 발밑의 원을 피하세요', 2.4);
  if (e.type === 'templeSeal') toast(`${e.g.id}등급 · ${e.s.sum}점\n시간 ${e.s.time} · 조각 ${e.s.shard} · 피하기 ${e.s.dodge}`, 2.4);
  if (e.type === 'templeClear') { toast(`봉인된 신전 ${e.g.id}등급 완료!\n${powsText([e.pow])}${e.on ? ' (바로 끼움)' : ''}\n${num(e.gold)} G · 경험치 ${num(e.exp)}`, 4, true); save(G); }
  if (e.type === 'templeEnd') { toast(`봉인된 신전 실패\n${e.why === 'time' ? '시간이 다 됐습니다' : '쓰러졌습니다'} · 횟수는 줄지 않았습니다`, 3); save(G); }
}
