// 새 캐릭터 견본(hero3.html): 사용자가 보내 준 그림으로 바꾼 캐릭터(js/newart.js)를 차수마다 골라 사냥터에서 본다. 그 차수의 캐릭터가 없어도 볼 수 있다. 게임의 저장은 읽지도 쓰지도 않는다.
const ask = new URLSearchParams(location.search), $ = (id) => document.getElementById(id);
// 게임 화면(index.html)을 그대로 가져와 쓰고, 저장이 들어갈 자리는 메모리로 바꿔 둔다
const page = await fetch('index.html').then(r => r.text());
const { hero } = await import('../tools/hero.mjs'), { VERSION } = await import('./save.js');
// 견본의 이름: [직업, 레벨, 갈래, 버튼의 글]
const SHOW = { mage: ['mage', 65, 1, '정령술사 2차'], t3: ['mage', 85, 1, '3차'], t4: ['mage', 125, 1, '4차'], t5: ['mage', 165, 1, '5차'], t6: ['mage', 205, 1, '6차'], t7: ['mage', 245, 1, '7차'], e2: ['mage', 65, 0, '원소술사 2차'], ...Object.fromEntries([3, 4, 5, 6, 7].map(t => ['e' + t, ['mage', t * 40 - 35, 0, t + '차']])), ...Object.fromEntries([['k', 'warrior', 0, '기사'], ['b', 'warrior', 1, '광전사'], ['a', 'thief', 0, '암살자'], ['h', 'thief', 1, '사냥꾼'], ['c', 'cleric', 0, '사제'], ['p', 'cleric', 1, '성기사'], ['f', 'fighter', 0, '권사'], ['g', 'fighter', 1, '기공사'], ['d', 'painter', 0, '채색사'], ['i', 'painter', 1, '묵객'], ['m', 'bard', 0, '군악사'], ['y', 'bard', 1, '현악사']].flatMap(([c, w, j, n]) => [2, 3, 4, 5, 6, 7].map(t => [c + t, [w, [65, 85, 125, 165, 205, 245][t - 2], j, (t === 2 ? n + ' ' : '') + t + '차']]))), ...Object.fromEntries([['warrior', '전사'], ['thief', '도적'], ['mage', '마법사'], ['cleric', '성직자'], ['fighter', '격투가'], ['painter', '화공'], ['bard', '음유시인']].flatMap(([w, n]) => [[w + '0', [w, 15, 0, n + ' 처음']], [w + '1', [w, 35, 0, n + ' 1차']]])) }, pick = ask.get('view') === 't5' ? 't5' : SHOW[ask.get('who')] ? ask.get('who') : 'warrior0', [who, lv, job] = SHOW[pick], h = Object.assign(hero(who, lv, job, 1, 0.6), { v: VERSION, stage: Math.round(lv * 0.9), best: lv, push: false, gold: 1e6, scr: { atkS: 0, defS: 0 }, rst: { used: 0, seen: 9, attr: 2, old: 0 }, mute: [], tw: { auto: false, stuck: null } }); h.dg.auto = false;
h.bag = { hp: 99, mp: 99, atkS: 0, defS: 0, stone: 0, dust: 0 };
localStorage.setItem('fantasy-rpg-save', JSON.stringify(h)); localStorage.setItem('fantasy-rpg-view', '{}');

const doc = new DOMParser().parseFromString(page, 'text/html'); doc.querySelectorAll('link[rel=manifest],script').forEach(e => e.remove());
document.head.append(...[...doc.head.querySelectorAll('link,meta[name=theme-color]')].map(e => document.importNode(e, true))); document.body.replaceChildren(...[...doc.body.childNodes].map(e => document.importNode(e, true)));
await Promise.all([...document.head.querySelectorAll('link[rel=stylesheet]')].map(l => l.sheet || new Promise(r => { l.onload = l.onerror = r; })));


const bar = document.createElement('div'); bar.id = 'lookBar'; bar.innerHTML = `<div>${Object.entries(SHOW).map(([k, v]) => `<a href="?who=${k}"${k === pick ? ' class="on"' : ''}>${v[3]}</a>`).join('')}</div><div><button data-el>속성 없음</button><button data-form>일반 무기</button></div>`; $('app').append(bar);
await import('./main.js');
const game = await import('./game.js'), { G } = game;
if (who === 'mage') setTimeout(() => { G.mute = G.bar.filter(id => game.skillOf(id)?.fx?.type === 'shield'); G.hero.shield = G.hero.soakT = 0; }, 300);   // 둥근 보호막이 몸을 가려 견본에서는 끈다
 setInterval(() => { G.exp = 0; }, 200);   // 레벨업 빛기둥에 캐릭터가 가리지 않게
// 무기에 입힌 속성과 레이드 세트의 장식을 바꿔 가며 본다(보이는 것만 바꾸고 능력치는 그대로)
const EL = [['', '속성 없음'], ['fire', '불'], ['water', '물'], ['wind', '바람'], ['earth', '땅'], ['light', '빛'], ['dark', '어둠']], FORM = [[0, '일반 무기'], [130, '강화된 무기'], [240, '타락한 무기']], own = { ...G.eq.weapon };
const wear = (b, L, i, f) => { b.textContent = L[i][1]; b.setAttribute('aria-pressed', i > 0); f(L[i][0]); }, dress = (sel, L, name, f) => { const b = bar.querySelector(sel); let i = Math.max(0, L.findIndex(v => String(v[0]) === ask.get(name))); wear(b, L, i, f); b.onclick = (e) => { e.stopPropagation(); wear(b, L, i = (i + 1) % L.length, f); }; };
dress('[data-el]', EL, 'el', (v) => { G.inf.on = v; if (v) G.inf.lv[v] = 20; }); dress('[data-form]', FORM, 'form', (v) => Object.assign(G.eq.weapon, v ? { set: 'oath', lv: v } : { set: own.set, lv: own.lv }));
