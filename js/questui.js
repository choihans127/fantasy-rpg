// "임무" 탭: 일일 임무와 업적 화면. 규칙은 js/quest.js, 목표와 보상은 data.js의 DAILY·FEAT
import { G, say, wearTitle } from './game.js';
import { DAILY, FEAT, TITLES, GRADES, monStat, questText, featPrize, bothWord, modText } from './data.js';
import { featVal, featGot, featSum, titleOwn, titleOf } from './feats.js';
import { dayOpen, dayVal, dayDone, allReady, dayReadyCount, claimDay, featReady, featReadyCount, claimFeat } from './quest.js';
import { save } from './save.js';
import { plateImg, plateFont } from './plate.js';
import { morph } from './morph.js';
import { toast, openTab } from './ui.js';

const num = (n) => Math.round(n).toLocaleString(), pc = (v) => +(v * 100).toFixed(1);
const node = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const btn = (text, fn) => { const b = node('button', '', text); b.disabled = !fn; b.onclick = fn; return b; };
export const prizeText = (r, lv) => [r.stone && `강화석 ${r.stone}개`, r.gold && `${num(monStat(lv).gold * r.gold)} G`, r.hp && `체력 물약 ${r.hp}개`, r.mp && `마나 물약 ${r.mp}개`, r.frag && `레이드 조각 ${r.frag}개`, r.title && `칭호 "${r.title}"`].filter(Boolean).join(' · ');
// 한 칸: 이름, 목표, 막대, 보상, 버튼
function card(name, side, text, v, n, prize, b, off) {
  const d = node('div', 'lab q' + (off ? ' off' : ''), `<b>${name}<i>${side}</i></b><small>${text}</small><u><s style="width:${Math.min(1, v / n) * 100}%"></s></u><small class="pz">${prize}</small>`); d.append(b); return d;
}
const top = (html, b) => { const d = node('div', 'qTop', `<div>${html}</div>`); if (!b) return d; b.className = 'tGo'; d.append(b); return d; };
let dayKey = '', featKey = '';
export function dailyPane(box) {
  const L = DAILY.list, vals = L.map(dayVal), key = JSON.stringify([G.cls, G.lv, G.day.d, vals, G.day.got]); if (key === dayKey && box.firstChild) return; dayKey = key;
  const open = L.filter(dayOpen), done = open.filter(dayDone).length, n = dayReadyCount(), go = (id) => () => { if (claimDay(id)) toast('보상을 받았습니다', 1.2); }, list = node('div', 'labs');
  L.forEach((Q, i) => { const ok = dayOpen(Q), got = G.day.got[Q.id]; list.append(card(Q.name, `${vals[i]}/${Q.n}`, questText(Q, Q.n), vals[i], Q.n, prizeText(Q.r, G.lv), btn(!ok ? `레벨 ${Q.lv}` : got ? '완료' : dayDone(Q) ? '받기' : '진행 중', ok && !got && dayDone(Q) ? go(Q.id) : null), !ok || got)); });
  morph(box, [top(`<b>오늘의 임무 ${done}/${open.length}</b><small>${G.day.got.all ? '오늘의 마무리 보상을 받았습니다' : `모두 끝내면 <em>${prizeText(DAILY.all, G.lv)}</em>`}</small>`, btn(n ? n === 1 && allReady() ? '마무리 보상 받기' : `모두 받기 (${n})` : '받을 보상 없음', n ? go() : null)), list,
    node('p', 'tNote', '캐릭터마다 따로 하고, 자정에 새로 시작합니다. 자동 사냥과 뒤에서 도는 던전, 탑도 모두 셉니다. 끝낸 임무의 보상을 잊고 받지 않았으면 다음에 켤 때 저절로 들어옵니다.')]);
}
export function featPane(box) {
  const key = JSON.stringify([G.cls, G.lv, FEAT.list.map(F => [featVal(F.id), featGot(F.id)])]); if (key === featKey && box.firstChild) return; featKey = key;
  const sum = featSum(), all = FEAT.list.reduce((a, F) => a + F.at.length, 0), k = Math.floor(sum / FEAT.every), n = featReadyCount(), up = (m) => FEAT.up.map(([s, v]) => `${bothWord({ atk: '공격력', hp: '최대 체력' }[s])} +${pc(v * m)}%`).join(', '), next = (k + 1) * FEAT.every, list = node('div', 'labs');
  const go = (id) => () => { const r = claimFeat(id); if (r) toast(`업적 보상 ${r.n}개를 받았습니다\n${[r.stone && `캐릭터마다 강화석 ${r.stone}개`, r.gold && '골드', r.frag && `레이드 조각 ${r.frag}개`].filter(Boolean).join(' · ')}${r.titles.length ? `\n칭호 ${r.titles.join(', ')}` : ''}`, r.titles.length ? 3.2 : 2.2); };
  for (const F of FEAT.list) {
    const g = featGot(F.id), max = F.at.length, end = g >= max, i = Math.min(g, max - 1), v = Math.min(featVal(F.id), F.at[i]), r = featReady(F);
    list.append(card(F.name, `${g}/${max}단계`, `${questText(F, F.at[i])}${F.word || end ? '' : ` · 지금 <em>${num(v)}</em>`}`, v, F.at[i], end ? '모든 단계를 이뤘습니다' : prizeText(featPrize(F, i), G.lv), btn(end ? '완료' : r ? r > 1 ? `받기 (${r})` : '받기' : '진행 중', r ? go(F.id) : null), end));
  }
  morph(box, [top(`<b>업적 ${sum}/${all}</b><small>${k ? `모든 캐릭터 <em>${up(k)}</em>` : '아직 효과가 없습니다'}${next <= all ? ` · ${next}개를 받으면 ${up(k + 1)}` : ''}</small>`, btn(n ? `모두 받기 (${n})` : '받을 보상 없음', n ? go() : null)), list,
    node('p', 'tNote', '업적은 모든 캐릭터가 함께 쌓습니다. 강화석과 골드는 지금 있는 캐릭터 모두가 저마다 받고, 레이드 조각은 함께 씁니다. 캐릭터를 지워도 업적은 남습니다.')]);
}
// 칭호: 얻은 것 중 하나를 골라 단다. 얻은 칭호는 모든 캐릭터가 쓴다. 이름은 머리 위에 뜨는 모양 그대로 보여 준다
let titleKey = '';
const plate = (T) => { const [src, w, h] = plateImg(T.name, T.g); return `<img class="plate" src="${src}" width="${w}" height="${h}" alt="${T.name}">`; };
export function titlePane(box) {
  const key = JSON.stringify([G.cls, G.title, TITLES.map(T => [titleOwn(T.id), featVal(T.feat)])]); if (key === titleKey && box.firstChild) return;
  if (!box.firstChild) box.textContent = ' '; titleKey = key; plateFont(TITLES.map(T => T.name).join('')).then(() => { if (titleKey === key) drawTitles(box); });
}
function drawTitles(box) {
  const now = titleOf(G), wear = (id) => () => { wearTitle(id); save(G); }, list = node('div', 'labs'), own = TITLES.filter(T => titleOwn(T.id)).reverse();
  for (const T of [...own, ...TITLES.filter(T => !titleOwn(T.id))]) {   // 얻은 것은 높은 등급부터, 못 얻은 것은 얻기 쉬운 것부터
    const has = titleOwn(T.id), on = now === T, F = FEAT.list.find(f => f.id === T.feat), n = F.at[T.at - 1], met = !has && featVal(F.id) >= n;   // met: 목표는 이뤘고 업적 보상만 안 받았다
    const d = card(plate(T), '', `<b style="--c:${GRADES[T.g].col}">${GRADES[T.g].name}</b> <em>${say(modText(T.mods))}</em>`, featVal(F.id), n, `업적 ${F.name}: ${questText(F, n)}`, btn(on ? '떼기' : has ? '달기' : met ? '업적에서<br>받기' : '못 얻음', has ? wear(on ? '' : T.id) : met ? () => openTab('Feat') : null), !has && !met); d.classList.add('tt'); list.append(d);
  }
  morph(box, [top(`${now ? plate(now) : '<b>칭호 없음</b>'}<small>${now ? `<em>${say(modText(now.mods))}</em> · ` : ''}얻은 칭호 ${own.length}/${TITLES.length}</small>`), list,
    node('p', 'tNote', '칭호는 업적 보상으로 얻고, 모든 캐릭터가 쓸 수 있습니다. 캐릭터마다 하나를 골라 달면 머리 위에 보이고, 달고 있는 칭호의 능력만 오릅니다.')]);
}
