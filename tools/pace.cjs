// 성장 속도 재기: 처음부터 자동 사냥으로 키우며 레벨마다 걸린 게임 시간을 잰다. 게임을 띄워 두고 node tools/pace.cjs [포트] [최대 시간] [직업:갈래,...]
// 출력: L레벨:걸린 시간/st그때 최고 단계/d쓰러진 횟수/G그때까지 번 골드(천). 추천 능력치, 물약 없음, 얻은 장비는 자동 착용. 쓰러지면 5분 뒤나 레벨이 오를 때 다시 도전한다. 직업마다 최대 110초 걸린다
const { chromium } = require('playwright'); const [,, port = 8000, maxH = 120, list = 'warrior:0,thief:1,mage:0,cleric:0'] = process.argv;
(async () => { const b = await chromium.launch();
  await Promise.all(list.split(',').map(async cb => { const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
    await p.route('**/js/main.js', r => r.fulfill({ contentType: 'text/javascript', body: '' }));
    await p.goto(`http://localhost:${port}/`);
    const r = await p.evaluate(async ([cb, maxH]) => { const g = await import('/js/game.js'), d = await import('/js/data.js'), I = await import('/js/items.js'), G = g.G, [cls, br] = cb.split(':');
      g.start({ cls, lv: 1, exp: 0, gold: 0, stage: 1, best: 1, push: true, auto: true, attr: { str: 0, con: 0, dex: 0, int: 0, wis: 0 }, pts: 0, eq: I.newEq(), enh: I.newEnh(), inv: [], hunt: false, bag: { hp: 0, mp: 0, atkS: 0, defS: 0, stone: 0 }, job: -1, tier: 0, sk: { '0a0': 1 }, sp: 0, bar: ['0a0', null, null, null, null, null], tower: 0 });
      let lv = 1, t = 0, out = [], w0 = performance.now(), dead = 0, stuck = 0; const at = [5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120];
      while (G.lv < 120 && t < maxH * 3600 && performance.now() - w0 < 110000) { g.update(.1); t += .1; for (const e of G.events) if (e.type === 'dead') { dead++; stuck = t; } G.events.length = 0;
        if (!G.push && t - stuck > 300 || G.lv > lv && !G.push) { G.push = true; stuck = t; }
        if (G.lv > lv) { lv = G.lv; for (const [k, n] of Object.entries(g.recommend(G.pts))) g.allocate(k, n); while (g.canJob()) g.chooseJob(+br); for (let i = 0; i < 40 && G.sp > 0; i++) { const L = d.allSkills(cls, G.job, G.tier).filter(s => !g.learnBlock(s)); if (!L.length) break; g.learn(L[i * 7 % L.length].id); }
          for (const a of at) if (lv >= a && !out.some(o => o[0] === a)) out.push([a, +(t / 3600).toFixed(2), G.best, dead, Math.round(G.gold / 1000)]); } }
      return [cb, 'lv' + G.lv, (t / 3600).toFixed(1) + 'h', ...out.map(o => `L${o[0]}:${o[1]}h/st${o[2]}/d${o[3]}/G${o[4]}`)].join(' '); }, [cb, +maxH]); console.log(r); }));
  await b.close(); })();
