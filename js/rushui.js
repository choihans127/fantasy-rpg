// "도전" 탭의 보스 연속전 화면과 결과 알림. 규칙은 js/rush.js
import { G } from './game.js';
import { RUSH, BOSSES, GRADES, rushList, rushFrom, rushWeekly, rushFirst, rushGear } from './data.js';
import { rushOpen, weekBest, bossNo, startRush } from './rush.js';
import { autoBtn } from './autoui.js';
import { lootBtn } from './lootui.js';
import { matText } from './trialui.js';
import { toast, closeMenu } from './ui.js';
import { save } from './save.js';

const num = (n) => Math.round(n).toLocaleString();
const least = (w) => GRADES[w.findIndex(v => v > 0)];
let drawn = '';
export function rushPane(box) {
  const L = rushList(G.best), open = rushOpen(), rush = G.rush, at = rushFrom(rush.best), wk = weekBest(), key = JSON.stringify([G.lv, L.length, !!G.run, rush, wk]); if (key === drawn && box.firstChild) return; drawn = key;
  const w = rushWeekly(G.lv), M = RUSH.mile, from = Math.floor(rush.best / M) * M, b = document.createElement('button'), two = document.createElement('div');
  box.innerHTML = `<div class="tTop"><div><small>최고 기록</small><b>${rush.best ? rush.best + '명' : '없음'}</b></div>
    <div class="tNext"><small>${at > 1 ? `다음 도전은 <b>${at}번째 ${BOSSES[bossNo(at, L)]?.name || '보스'}</b>부터` : rush.best ? '다음 도전은 첫 보스부터' : '아직 기록이 없습니다'}</small><small>이번 주 보상 <b>${wk}명</b>까지 · ${wk >= RUSH.week ? '모두 받음' : `${RUSH.week}명까지 한 명마다 ${num(w.gold)} G · 강화석 ${w.stone}개`}</small><small>제한 시간 ${RUSH.limit / 60}분 · 물약 없이 · 한 명마다 체력과 마나 ${RUSH.heal * 100}% 회복</small></div></div>
    <h3>처음 달성할 때 보상</h3><div class="list tList">${[1, 2, 3, 4].map(i => from + i * M).map(n => `<div class="big"><span>${n}명</span><small><b style="--c:${least(rushGear(n)).col}">${least(rushGear(n)).name} 이상 장비</b></small><small>${matText(rushFirst(n, G.lv), true)}</small></div>`).join('')}</div>
    <h3>나오는 순서</h3><div class="rushRow">${L.map((i, n) => `<span><i>${n + 1}</i>${BOSSES[i].name}</span>`).join('') || '<span>아직 잡은 지역 보스가 없습니다</span>'}</div>
    <p class="tNote">잡아 본 지역 보스가 차례로 나오고, 모두 잡으면 처음 보스부터 다시 나옵니다. 보스는 내 레벨에 맞춰지고 뒤로 갈수록 강해집니다. ${RUSH.mile}명을 넘길 때마다 다음 도전의 시작이 뒤로 옮겨지고, 건너뛴 보스의 이번 주 보상은 첫 보스를 잡을 때 한꺼번에 받습니다. 자동을 켜 두면 뒤에서 저절로 도전합니다. 도전 횟수는 제한이 없고, 쓰러지거나 그만두어도 그때까지의 기록과 보상은 남습니다. 기록과 보상은 캐릭터마다 따로이고, 이번 주 보상은 월요일에 새로 시작합니다.</p>`;
  b.className = 'tGo'; b.disabled = !open || !!G.run; b.textContent = !open ? `지역 보스 ${L.length}/${RUSH.need}` : G.run ? '도전 중' : at > 1 ? `${at}번째부터` : '도전하기';
  b.onclick = () => { if (startRush()) closeMenu(); }; two.className = 'tBtns'; two.append(b, lootBtn('Rush'), autoBtn('rush')); box.querySelector('.tTop').append(two);
  if (!open) { const p = document.createElement('p'); p.className = 'tNote'; p.textContent = `사냥터에서 지역 보스를 ${RUSH.need}명 잡으면 열립니다.`; box.querySelector('.tTop').after(p); }
}
export function rushEvent(e) {
  if (e.back && /^rush/.test(e.type)) return save(G);   // 뒤에서 돈 것은 js/auto.js가 모아서 알린다
  if (e.type === 'rushClear') { toast(`${e.n}명 처치!${e.m ? `\n${e.n}명 첫 달성 · ${matText(e.m)}` : e.gold ? `\n${num(e.gold)} G · 강화석 ${e.stone}개` : ''}`, e.m ? 2.6 : 1.5); save(G); }
  if (e.type === 'rushEnd') {
    const g = e.got, l = [g.gold && `${num(g.gold)} G`, g.stone && `강화석 ${g.stone}개`, g.gem && `속성석 ${g.gem}개`, g.items && `장비 ${g.items}개`].filter(Boolean).join(' · ');
    toast(`보스 연속전 ${e.n}명${g.up ? ' · 새 기록!' : ` · 최고 ${G.rush.best}명`}\n${{ time: '시간이 다 됐습니다', dead: '쓰러졌습니다', quit: '그만두었습니다' }[e.why]}${l ? `\n${l}` : ''}`, 4); save(G);
  }
}
