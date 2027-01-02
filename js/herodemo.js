// 새 전사 견본(hero3.html): 사냥터에서 지금 전사와 3등신 전사(tools/sprites/trio.mjs)를 바꿔 가며 본다. 게임의 저장은 읽지도 쓰지도 않는다.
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


const { trial, getArt, registerSheet } = await import('./sprites.js'), { ART } = await import('./trialart.js'); await getArt('hero:warrior3');
await new Promise(ok => { const im = new Image(); im.onload = () => { registerSheet('hero:warrior4', im, ART); ok(); }; im.onerror = ok; im.src = ART.src; });
const bar = document.createElement('div'); bar.id = 'lookBar'; bar.innerHTML = '<div><button data-m="0">지금 전사</button><button data-m="3">모형으로 새로</button><button data-m="4">보내 준 그림</button></div>'; $('app').append(bar);
const show = (m) => { trial.on = m; for (const b of bar.querySelectorAll('button')) b.setAttribute('aria-pressed', +b.dataset.m === m); };
bar.onclick = (e) => { const m = e.target.dataset?.m; if (m) show(+m); }; show({ old: 0, model: 3 }[ask.get('view')] ?? 4);
await import('./main.js');
const { G } = await import('./game.js'); setInterval(() => { G.exp = 0; }, 200);   // 레벨업 빛기둥에 캐릭터가 가리지 않게
