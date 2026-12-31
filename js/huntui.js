// "도전" 탭의 보스 사냥: 이미 잡은 지역 보스를 되풀이해 잡는다. 규칙은 game.js의 hunt
import { G, hunt, endHunt } from './game.js';
import { GRADES, DROPS, BOSS_EVERY, bossOf, stageLabel } from './data.js';
import { closeMenu } from './ui.js';

let drawn = '';
export function huntPane(box) {
  const key = [G.best, G.hunt, G.stage, !!G.run].join(); if (key === drawn && box.firstChild) return; drawn = key;
  const rows = [], list = document.createElement('div'); list.className = 'list'; list.id = 'huntList';
  for (let s = BOSS_EVERY; s < G.best; s += BOSS_EVERY) {
    const d = document.createElement('div'), b = document.createElement('button'), on = G.hunt && G.stage === s; d.className = 'shop';
    d.innerHTML = `<span>Lv.${s} ${bossOf(s).name}</span><small>${stageLabel(s)}</small>`;
    b.textContent = G.run ? '도전 중' : on ? '그만하기' : '사냥하기'; b.disabled = !!G.run; b.onclick = () => { on ? endHunt() : hunt(s); closeMenu(); }; d.append(b); rows.unshift(d);
  }
  const line = (n, d) => { const sum = d.weights.reduce((a, b) => a + b); return `<div><span>${n}</span><small>${d.weights.map((w, i) => w ? `<b style="color:${GRADES[i].col}">${GRADES[i].name} ${+(w / sum * d.chance * 100).toFixed(2)}%</b>` : '').filter(Boolean).join(' ')}</small></div>`; };
  box.innerHTML = `<h3>지역 보스<i>횟수 제한 없음</i></h3>${rows.length ? '' : `<p class="tNote">${stageLabel(BOSS_EVERY)}의 보스를 잡으면 열립니다.</p>`}<h3>장비가 나올 확률</h3><div class="list rates">${line('두목', DROPS.mini) + line('지역 보스', DROPS.boss)}</div>`;
  list.append(...rows); box.firstChild.after(list);
}
