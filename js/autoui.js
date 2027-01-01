// "도전" 탭의 첫 화면: 뒤에서 도는 자동 진행 다섯 가지의 지금 상태를 한눈에 보고 켜고 끈다. 차례와 규칙은 js/auto.js
import { G, backRun } from './game.js';
import { RIFT, DUNGEON, TEMPLE, TOWER, RAID, templeGrade } from './data.js';
import { last } from './auto.js';
import { riftNow, riftOpen, riftWay, riftHave, riftStuck } from './rift.js';
import { dungeonOpen } from './dungeon.js';
import { dungeonLeft } from './dungeonui.js';
import { templeOpen, templeLeft, templeRest } from './temple.js';
import { towerOpen, towerRest } from './tower.js';
import { raid, picked, doneThisWeek, bestTier, raidRest, setAuto } from './raid.js';
import { gotText } from './trialui.js';
import { save } from './save.js';

const two = (n) => String(n).padStart(2, '0'), clock = (t) => { const d = new Date(t); return `${two(d.getHours())}:${two(d.getMinutes())}`; };
const again = (m) => `져서 쉬는 중 · ${m}분 뒤 다시`;
// 한 줄: lock 못 여는 까닭, on 켜짐, flip 켜고 끄기, info 남은 횟수나 기록, wait 켜져 있고 돌고 있지 않을 때의 말
const ROWS = [
  { id: 'rift', view: 'Rift', name: '시공의 틈', lock: () => riftOpen() ? '' : `레벨 ${RIFT.lv}에 열림`, on: () => G.rift.auto, flip: () => { G.rift.auto = !G.rift.auto; }, info: () => `각인석 몫 ${riftHave()}번`, wait: () => riftStuck() ? '깨지 못해 다음 틈을 기다림' : riftWay() ? '곧 들어갑니다' : `${clock(riftNow().next)}에 열림` },
  { id: 'dungeon', view: 'Dungeon', name: '요일 던전', lock: () => dungeonOpen() ? '' : `레벨 ${DUNGEON.lv}에 열림`, on: () => G.dg.auto, flip: () => { G.dg.auto = !G.dg.auto; }, info: () => `오늘 ${dungeonLeft()}번 남음`, wait: () => dungeonLeft() ? '곧 돕니다' : '오늘은 끝 · 자정에 다시' },
  { id: 'temple', view: 'Temple', name: '봉인된 신전', lock: () => templeOpen() ? '' : `레벨 ${TEMPLE.lv}에 열림`, on: () => G.tp.auto, flip: () => { G.tp.auto = !G.tp.auto; }, info: () => `오늘 ${templeLeft()}번 남음${G.tp.best === null ? '' : ` · 최고 ${templeGrade(G.tp.best).id}등급`}`, wait: () => !templeLeft() ? '오늘은 끝 · 자정에 다시' : templeRest() ? again(templeRest()) : '곧 돕니다' },
  { id: 'raid', view: 'Raid', name: '주간 레이드', lock: () => picked().length >= RAID.min && G.lv >= RAID.lv || raid.auto.on ? '' : `레벨 ${RAID.lv} 이상 ${RAID.min}명부터`, on: () => raid.auto.on, flip: () => setAuto(!raid.auto.on, raid.auto.lv || bestTier()), info: () => `보스 Lv.${raid.auto.lv || bestTier()} · ${picked().length}명`, wait: () => picked().length < RAID.min ? `레벨 ${RAID.lv} 이상 ${RAID.min}명부터` : doneThisWeek() ? '이번 주는 끝 · 월요일에 다시' : raidRest() ? again(raidRest()) : '곧 출발합니다' },
  { id: 'tower', view: 'Tower', name: '무한의 탑', lock: () => towerOpen() ? '' : `레벨 ${TOWER.lv}에 열림`, on: () => G.tw.auto, flip: () => { G.tw.auto = !G.tw.auto; }, info: () => G.tower ? `최고 ${G.tower}층` : '기록 없음', wait: () => { const w = towerRest(); return w ? `${w.f}층에서 막힘 · ${w.m}분 뒤 다시` : '곧 오릅니다'; } },
];
const put = (e, t) => { if (e.textContent !== t) e.textContent = t; };
const el = (tag, cls, text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
// 줄은 한 번만 만들고 글만 고친다. 누르는 동안 버튼이 바뀌지 않는다. go(창): 그 창으로 간다
export function autoPane(box, go) {
  if (!box.firstChild) {
    const list = el('div', 'auList');
    for (const r of ROWS) {
      const d = el('div', 'au'), name = el('button', 'auGo', r.name), mid = el('div', 'auMid'), sw = el('button', 'auSw'); r.el = d; r.parts = [el('b', ''), el('span', ''), el('small', '')]; mid.append(...r.parts); r.sw = sw;
      name.setAttribute('aria-label', `${r.name} 화면으로`); name.onclick = () => go(r.view); sw.onclick = () => { r.flip(); save(G); autoPane(box, go); }; d.append(name, mid, sw); list.append(d);
    }
    const h = el('h3', '', '자동 진행'); h.append(el('i', '', '위에서부터 차례로 돌고, 레이드와 탑은 번갈아 돕니다'));
    box.append(h, list, el('p', 'tNote', '켜 두면 사냥하는 동안 뒤에서 돕니다. 이름을 누르면 그 화면으로 갑니다. 신전은 직접 하면 더 높은 등급을 받습니다.'));
  }
  const R = backRun();
  for (const r of ROWS) {
    const lock = r.lock(), on = !lock && !!r.on(), run = on && R?.id === r.id, [info, now, got] = r.parts;
    put(info, lock ? '' : r.info()); put(now, lock || (!on ? '꺼져 있음' : run ? `도는 중 · ${R.name}` : r.wait())); put(got, last[r.id] ? `지난 결과: ${gotText(last[r.id]).replaceAll('\n', ' · ')}` : '');
    r.el.classList.toggle('going', run); r.el.classList.toggle('idle', !on); put(r.sw, on ? '켜짐' : '꺼짐'); r.sw.disabled = !!lock; r.sw.setAttribute('aria-pressed', on); r.sw.setAttribute('aria-label', `${r.name} 자동 ${on ? '끄기' : '켜기'}`);
  }
}
