// "임무" 탭: 일일 임무와 업적 화면. 규칙은 js/quest.js, 목표와 보상은 data.js의 DAILY·FEAT
import { G, say, wearTitle } from './game.js';
import { DAILY, FEAT, TITLES, TITLE_ALL, GRADES, monStat, questText, featPrize, bothWord, modText } from './data.js';
import { featVal, featGot, featSum, featPart, titleOwn, titleMods, titleNeed, titleOf } from './feats.js';
import { dayOpen, dayVal, dayDone, allReady, dayReadyCount, claimDay, featReady, featReadyCount, claimFeat, titleVal } from './quest.js';
import { save, slotNow } from './save.js';
import { plateImg, plateFont } from './plate.js';
import { morph } from './morph.js';
import { toast } from './ui.js';

const num = (n) => Math.round(n).toLocaleString(), pc = (v) => +(v * 100).toFixed(1);
const node = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const btn = (text, fn) => { const b = node('button', '', text); b.disabled = !fn; b.onclick = fn; return b; };
export const prizeText = (r, lv) => [r.stone && `강화석 ${r.stone}개`, r.gold && `${num(monStat(lv).gold * r.gold)} G`, r.hp && `체력 물약 ${r.hp}개`, r.mp && `마나 물약 ${r.mp}개`, r.frag && `레이드 조각 ${r.frag}개`].filter(Boolean).join(' · ');
// 한 칸: 이름, 목표, 막대, 보상, 버튼
function card(name, side, text, v, n, prize, b, off) {
  const d = node('div', 'lab q' + (off ? ' off' : ''), `<b>${name}<i>${side}</i></b><small>${text}</small><u><s style="width:${Math.min(1, v / n) * 100}%"></s></u><small class="pz">${prize}</small>`); d.append(b); return d;
}
const top = (html, b) => { const d = node('div', 'qTop', `<div>${html}</div>`); if (!b) return d; b.className = 'tGo'; d.append(b); return d; };
let dayKey = '', featKey = '', part = 'grow';   // part: 보고 있는 업적의 묶음
export function dailyPane(box) {
  const L = DAILY.list, vals = L.map(dayVal), key = JSON.stringify([G.cls, G.lv, G.day.d, vals, G.day.got]); if (key === dayKey && box.firstChild) return; dayKey = key;
  const open = L.filter(dayOpen), done = open.filter(dayDone).length, n = dayReadyCount(), go = (id) => () => { if (claimDay(id)) toast('보상을 받았습니다', 1.2); }, list = node('div', 'labs');
  L.forEach((Q, i) => { const ok = dayOpen(Q), got = G.day.got[Q.id]; list.append(card(Q.name, `${vals[i]}/${Q.n}`, questText(Q, Q.n), vals[i], Q.n, prizeText(Q.r, G.lv), btn(!ok ? `레벨 ${Q.lv}` : got ? '완료' : dayDone(Q) ? '받기' : '진행 중', ok && !got && dayDone(Q) ? go(Q.id) : null), !ok || got)); });
  morph(box, [top(`<b>오늘의 임무 ${done}/${open.length}</b><small>${G.day.got.all ? '오늘의 마무리 보상을 받았습니다' : `모두 끝내면 <em>${prizeText(DAILY.all, G.lv)}</em>`}</small>`, btn(n ? n === 1 && allReady() ? '마무리 보상 받기' : `모두 받기 (${n})` : '받을 보상 없음', n ? go() : null)), list,
    node('p', 'tNote', '캐릭터마다 따로 하고, 자정에 새로 시작합니다. 자동 사냥과 뒤에서 도는 던전, 탑도 모두 셉니다. 끝낸 임무의 보상을 잊고 받지 않았으면 다음에 켤 때 저절로 들어옵니다.')]);
}
export function featPane(box) {
  const key = JSON.stringify([part, G.cls, G.lv, FEAT.list.map(F => [featVal(F.id), featGot(F.id)])]); if (key === featKey && box.firstChild) return; featKey = key;
  const sum = featSum(), all = FEAT.list.reduce((a, F) => a + F.at.length, 0), k = featPart(sum), n = featReadyCount(), up = (m) => FEAT.up.map(([s, v]) => `${bothWord({ atk: '공격력', hp: '최대 체력' }[s])} +${pc(v * m)}%`).join(', '), next = (Math.floor(sum / FEAT.every) + 1) * FEAT.every, list = node('div', 'labs');
  const go = (id) => () => { const r = claimFeat(id); if (r) toast(`업적 보상 ${r.n}개를 받았습니다\n${[r.stone && `캐릭터마다 강화석 ${r.stone}개`, r.gold && '골드', r.frag && `레이드 조각 ${r.frag}개`].filter(Boolean).join(' · ')}`, 2.2); };
  const segs = node('div', 'segs cxTabs'); for (const t in FEAT.tabs) { const l = FEAT.list.filter(F => F.tab === t), m = l.reduce((a, F) => a + featReady(F), 0), b = node('button', '', `${FEAT.tabs[t]} ${l.reduce((a, F) => a + featGot(F.id), 0)}/${l.reduce((a, F) => a + F.at.length, 0)}${m ? ` <em class="new">받기 ${m}</em>` : ''}`); b.setAttribute('aria-pressed', t === part); b.onclick = () => { part = t; featPane(box); }; segs.append(b); }
  for (const F of FEAT.list) if (F.tab === part) {
    const g = featGot(F.id), max = F.at.length, end = g >= max, i = Math.min(g, max - 1), v = Math.min(featVal(F.id), F.at[i]), r = featReady(F);
    list.append(card(F.name, `${g}/${max}단계`, `${questText(F, F.at[i])}${F.word || end ? '' : ` · 지금 <em>${num(v)}</em>`}`, v, F.at[i], end ? '모든 단계를 이뤘습니다' : prizeText(featPrize(F, i), G.lv), btn(end ? '완료' : r ? r > 1 ? `받기 (${r})` : '받기' : '진행 중', r ? go(F.id) : null), end));
  }
  morph(box, [top(`<b>업적 ${sum}/${all}</b><small>${k ? `모든 캐릭터 <em>${up(k)}</em>` : '아직 효과가 없습니다'}${next <= all ? ` · ${next}개를 받으면 ${up(featPart(next))}` : ''}</small>`, btn(n ? `모두 받기 (${n})` : '받을 보상 없음', n ? go() : null)), segs, list,
    node('p', 'tNote', '업적은 모든 캐릭터가 함께 쌓습니다. 강화석과 골드는 지금 있는 캐릭터 모두가 저마다 받고, 레이드 조각은 함께 씁니다. 캐릭터를 지워도 업적은 남습니다.')]);
}
// 칭호: 얻은 것의 능력은 모두 더해 받고, 하나를 골라 머리 위에 단다. 이름은 머리 위에 뜨는 모양 그대로 보여 준다
let titleKey = '';
const plate = (T) => { const [src, w, h] = plateImg(T.name, T.g); return `<img class="plate" src="${src}" width="${w}" height="${h}" alt="${T.name}">`; };
export function titlePane(box) {
  const key = JSON.stringify([G.cls, G.title, TITLES.map(T => [titleOwn(G, T.id), titleVal(T)]), slotNow()]); if (key === titleKey && box.firstChild) return;
  if (!box.firstChild) box.textContent = ' '; titleKey = key; plateFont(TITLES.map(T => T.name).join('')).then(() => { if (titleKey === key) drawTitles(box); });
}
function drawTitles(box) {
  const now = titleOf(G), wear = (id) => () => { wearTitle(id); save(G); drawTitles(box); }, list = node('div', 'labs'), own = TITLES.filter(T => titleOwn(G, T.id)).sort((a, b) => b.g - a.g);
  for (const T of [...own, ...TITLES.filter(T => !titleOwn(G, T.id)).sort((a, b) => a.g - b.g)]) {   // 얻은 것은 높은 등급부터, 못 얻은 것은 낮은 등급부터
    const has = titleOwn(G, T.id), on = now === T, F = FEAT.list.find(f => f.id === T.feat), n = titleNeed(T), v = has ? n : titleVal(T);
    const d = card(plate(T), '', `<b style="--c:${GRADES[T.g].col}">${GRADES[T.g].name}</b> <em>${say(modText(T.mods))}</em>`, v, n, `${TITLE_ALL.includes(T.feat) ? '모두 함께: ' : ''}${questText(F, n).replace('한 캐릭터의 ', '')}${has || F.word ? '' : ` · 지금 <em>${num(v)}</em>`}`, btn(on ? '해제' : has ? '달기' : '못 얻음', has ? wear(on ? '' : T.id) : null), !has); d.classList.add('tt'); list.append(d);
  }
  const head = top(`${now ? plate(now) : '<b>칭호 없음</b>'}<small>얻은 칭호 ${own.length}/${TITLES.length}${own.length ? ` · 모두 더해 <em>${say(modText(titleMods(G).map(m => [m.stat, m.kind, m.value])))}</em>` : ''}</small>`); if (now) head.append(btn('칭호 해제', wear('')));
  morph(box, [head, list,
    node('p', 'tNote', '칭호는 캐릭터마다 따로 얻고, 목표를 이루면 저절로 들어옵니다. 얻은 칭호의 능력은 달지 않아도 모두 더해 이 캐릭터가 받습니다. 하나를 골라 달면 머리 위에 이름이 보이고, 해제해도 능력은 그대로입니다.')]);
}
