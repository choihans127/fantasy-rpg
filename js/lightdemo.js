// 빛과 분위기 견본(light.html): 사냥터 한 곳에서 지금 화면과 새 화면을 바꿔 가며 본다. 게임의 저장은 읽지도 쓰지도 않는다.
// 게임 화면(index.html)을 그대로 가져와 쓰고, 저장이 들어갈 자리는 메모리로 바꿔 둔다
const ask = new URLSearchParams(location.search), $ = (id) => document.getElementById(id);
const page = await fetch('index.html').then(r => r.text());
const { hero } = await import('../tools/hero.mjs'), { VERSION } = await import('./save.js');
const lv = 168, h = Object.assign(hero('mage', lv, 0, 4, 0.6), { v: VERSION, stage: 162, best: 162, push: false, gold: 1e6, scr: { atkS: 0, defS: 0 }, rst: { used: 0, seen: 9, attr: 2, old: 0 }, mute: [], tw: { auto: false, stuck: null } }); h.dg.auto = false;
h.bag = { hp: 99, mp: 99, atkS: 0, defS: 0, stone: 0, dust: 0 };
localStorage.setItem('fantasy-rpg-save', JSON.stringify(h)); localStorage.setItem('fantasy-rpg-view', '{}');

const doc = new DOMParser().parseFromString(page, 'text/html'); doc.querySelectorAll('link[rel=manifest],script').forEach(e => e.remove());
document.head.append(...[...doc.head.querySelectorAll('link,meta[name=theme-color]')].map(e => document.importNode(e, true))); document.body.replaceChildren(...[...doc.body.childNodes].map(e => document.importNode(e, true)));
const cv = Object.assign(document.createElement('canvas'), { id: 'gl' }); $('cv').after(cv);
await Promise.all([...document.head.querySelectorAll('link[rel=stylesheet]')].map(l => l.sheet || new Promise(r => { l.onload = l.onerror = r; })));

const { initLight, set, info } = await import('./light.js'); const { nextFrame } = await import('./clock.js'); void nextFrame;
const { veil } = await import('./render.js'); initLight(cv);

/* ----- 견주는 버튼 ----- */
const bar = document.createElement('div'); bar.id = 'lightBar'; bar.innerHTML = '<div><button data-m="old">지금 화면</button><button data-m="half">반반</button><button data-m="new">새 화면</button><button id="deep"></button></div><span id="lightFps"></span>'; $('app').append(bar);
const show = (m) => { set.on = m !== 'old'; set.split = m === 'half' ? 0.5 : 0; for (const b of bar.querySelectorAll('[data-m]')) b.setAttribute('aria-pressed', b.dataset.m === m); count = null; };
let count = null; bar.onclick = (e) => { const m = e.target.dataset?.m; if (m) show(m); if (e.target.id === 'deep') { set.deep ^= 1; $('deep').textContent = '밤: ' + (set.deep ? '짙게' : '은은하게'); } };
set.deep = ask.get('deep') === '1' ? 1 : 0; $('deep').textContent = '밤: ' + (set.deep ? '짙게' : '은은하게'); show(['old', 'half', 'new'].includes(ask.get('view')) ? ask.get('view') : 'new');

// fps: 화면이 실제로 바뀐 횟수와, 게임이 계산하고 그리기를 부탁하는 데 걸린 시간
const draw = veil.on; veil.on = (o) => {
  draw(o); const t = performance.now(); count ||= { n: -1, t }; count.n++;
  if (t - count.t > 1000) { const gone = t - count.t; if (gone < 3000) $('lightFps').textContent = `${Math.round(count.n * 1000 / gone)} fps` + (set.on && info.gpu ? ` · 빛 ${info.gpu.toFixed(1)}ms` : '') + (info.why && set.on ? ' · ' + info.why : ''); count = { n: 0, t }; }
};
await import('./main.js');
