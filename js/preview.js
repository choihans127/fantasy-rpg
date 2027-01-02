// 스킬 미리보기(preview.html): 키우지 않은 직업의 스킬을 실제 전투 화면으로 되풀이해 보고 fps를 잰다. 저장하지 않는다
// 주소에 ?cls=bard&job=1&lv=125&skill=스킬 이름. 적지 않으면 현악사의 "밤바다의 노래"
import { G, start, update, cast, stat } from './game.js';
import { initRender, resize, render } from './render.js';
import * as D from './data.js';
import { loadSheets, useArt } from './sprites.js';
import { nextFrame } from './clock.js';
import { openSound, soundTick } from './sound.js';
import { hero } from '../tools/hero.mjs';

const $ = (id) => document.getElementById(id), ask = new URLSearchParams(location.search), EVERY = 3.8;
const cls = D.CLASSES[ask.get('cls')] ? ask.get('cls') : 'bard', job = ask.has('job') ? +ask.get('job') ? 1 : 0 : 1, lv = Math.min(300, Math.max(50, +ask.get('lv') || 125)), stage = 33;
const h = Object.assign(hero(cls, lv, job, 3, 0.6, { bare: true }), { stage, best: stage, auto: false, scr: { atkS: 0, defS: 0 }, rst: { used: 0, seen: 9, attr: 2 }, mute: [] });
const stone = D.runesOf(cls).find(id => D.runeOf(id, job).name === ask.get('skill') && D.runeOf(id, job).skill); if (stone) { h.rune.own[stone] = [5, 0]; h.rune.on[0] = stone; }   // 각인 스킬은 그 돌을 끼워서 본다
initRender($('cv'), $('tv')); const fit = () => resize(innerWidth, innerHeight); addEventListener('resize', fit); fit();
await Promise.all([loadSheets(h), useArt(D.artOf(stage))]); start(h); G.auto = false; G.mute = G.bar.filter(Boolean);
const list = D.allSkills(cls, job, G.tier), skill = stone ? D.runeSkill(stone, job, 5) : list.find(s => s.name === ask.get('skill')) || list.find(s => s.name === '밤바다의 노래') || list.find(s => s.kind === 'a' && !D.isBuff(s));
if (!stone) G.sk[skill.id] ||= 5; if (!G.bar.includes(skill.id)) G.bar[0] = skill.id; $('name').textContent = skill.name;

// 허수아비: 제자리에 서서 맞기만 한다
const c = G.hero, self = skill.fx.at === 'self', X = c.x, Y = c.y, near = self ? 0 : Math.min(3, stat('range') * 0.75); G.mons = G.mons.filter(m => !m.boss).slice(0, 5); G.world.objs = G.world.objs.filter(o => Math.hypot(o.x - X, o.y - Y) > 5);
const spots = G.mons.map((m, i) => { const a = i * 2.4 + 0.5, r = self ? 1.3 + 0.35 * (i % 3) : i ? 0.9 + 0.3 * (i % 2) : 0; return [m, X + near + Math.cos(a) * r, Y - near * 0.55 + Math.sin(a) * r]; });
const hold = () => { for (const [m, x, y] of spots) Object.assign(m, { x, y, hp: 1e15, max: 1e15, acd: 0.5, cdm: 1.2, dash: 0, chg: 9, scd: 99 }); c.x = X; c.y = Y; c.hp = stat('hp'); c.mp = stat('mp'); c.acd = 9; };

openSound();   // 화면을 한 번 누르면 소리도 난다
let last = 0, wait = 1, n = 0, sum = 0, slow = 0, t0 = 0;
nextFrame(function loop(t) {
  try {
    const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t; wait -= dt; hold();
    if (wait <= 0) { G.cd = {}; G.gcd = 0; if (cast(skill.id)) wait = EVERY; }
    G.gcd = Math.max(G.gcd, 0.5); update(dt); hold(); G.events.length = 0; soundTick();
    const a = performance.now(); render(); const w = performance.now() - a; n++; sum += w; slow = Math.max(slow, w);
    if (t - t0 > 1000) { if (t0) $('fps').textContent = `${Math.round(n * 1000 / (t - t0))} fps\n그리기 평균 ${(sum / n).toFixed(1)}ms · 가장 길 때 ${slow.toFixed(1)}ms`; t0 = t; n = sum = slow = 0; }
  } finally { nextFrame(loop); }
});
