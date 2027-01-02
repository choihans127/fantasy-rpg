// 새 전사 견본(hero3.html): 사냥터에서 지금 전사와 보내 준 그림으로 만든 전사(tools/sprites/fromart.py, fromtwo.py)를 바꿔 가며 본다. 게임의 저장은 읽지도 쓰지도 않는다.
const ask = new URLSearchParams(location.search), $ = (id) => document.getElementById(id);
// 게임 화면(index.html)을 그대로 가져와 쓰고, 저장이 들어갈 자리는 메모리로 바꿔 둔다
const page = await fetch('index.html').then(r => r.text());
const { hero } = await import('../tools/hero.mjs'), { VERSION } = await import('./save.js');
const lv = 45, h = Object.assign(hero('warrior', lv, 0, 1, 0.6), { v: VERSION, stage: 40, best: 40, push: false, gold: 1e6, scr: { atkS: 0, defS: 0 }, rst: { used: 0, seen: 9, attr: 2, old: 0 }, mute: [], tw: { auto: false, stuck: null } }); h.dg.auto = false;
h.bag = { hp: 99, mp: 99, atkS: 0, defS: 0, stone: 0, dust: 0 };
localStorage.setItem('fantasy-rpg-save', JSON.stringify(h)); localStorage.setItem('fantasy-rpg-view', '{}');

const doc = new DOMParser().parseFromString(page, 'text/html'); doc.querySelectorAll('link[rel=manifest],script').forEach(e => e.remove());
document.head.append(...[...doc.head.querySelectorAll('link,meta[name=theme-color]')].map(e => document.importNode(e, true))); document.body.replaceChildren(...[...doc.body.childNodes].map(e => document.importNode(e, true)));
await Promise.all([...document.head.querySelectorAll('link[rel=stylesheet]')].map(l => l.sheet || new Promise(r => { l.onload = l.onerror = r; })));


const { trial, registerSheet } = await import('./sprites.js'), { ART } = await import('./trialart.js');
// 4: 받은 그림 아홉 장, 5: 앞뒤 두 장만으로 만든 것. 칼날은 게임의 무기처럼 따로 겹쳐 그린다
const { WEAPONS } = await import('./sheets.js');
await Promise.all([[4, ART.src, ART.arm], [5, ART.src.replace('.png', '2.png'), ART.arm.replace('-arm', '2-arm')]].map(([n, src, arm]) => new Promise(ok => { WEAPONS['hero:warrior' + n] = { 2: [arm, ART.w, ART.h, ART.ax, ART.ay] }; const im = new Image(); im.onload = () => { registerSheet('hero:warrior' + n, im, ART); ok(); }; im.onerror = ok; im.src = src; })));
const bar = document.createElement('div'); bar.id = 'lookBar'; bar.innerHTML = '<div><button data-m="0">지금 전사</button><button data-m="4">그림 아홉 장</button><button data-m="5">앞뒤 두 장만</button></div><div><button data-el>속성 없음</button><button data-form>일반 무기</button></div>'; $('app').append(bar);
const show = (m) => { trial.on = m; for (const b of bar.querySelectorAll('button')) b.setAttribute('aria-pressed', +b.dataset.m === m); };
bar.onclick = (e) => { const m = e.target.dataset?.m; if (m) show(+m); }; show({ old: 0, two: 5 }[ask.get('view')] ?? 4);
await import('./main.js');
const { G } = await import('./game.js'); setInterval(() => { G.exp = 0; }, 200);   // 레벨업 빛기둥에 캐릭터가 가리지 않게
// 무기에 입힌 속성과 레이드 세트의 장식을 바꿔 가며 본다(보이는 것만 바꾸고 능력치는 그대로)
const EL = [['', '속성 없음'], ['fire', '불'], ['water', '물'], ['wind', '바람'], ['earth', '땅'], ['light', '빛'], ['dark', '어둠']], FORM = [[0, '일반 무기'], [130, '강화된 무기'], [240, '타락한 무기']], own = { ...G.eq.weapon };
const wear = (b, L, i, f) => { b.textContent = L[i][1]; b.setAttribute('aria-pressed', i > 0); f(L[i][0]); }, dress = (sel, L, name, f) => { const b = bar.querySelector(sel); let i = Math.max(0, L.findIndex(v => String(v[0]) === ask.get(name))); wear(b, L, i, f); b.onclick = (e) => { e.stopPropagation(); wear(b, L, i = (i + 1) % L.length, f); }; };
dress('[data-el]', EL, 'el', (v) => { G.inf.on = v; if (v) G.inf.lv[v] = 20; }); dress('[data-form]', FORM, 'form', (v) => Object.assign(G.eq.weapon, v ? { set: 'oath', lv: v } : { set: own.set, lv: own.lv }));
