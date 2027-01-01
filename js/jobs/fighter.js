// 격투가의 자료(직업 번호 4). 모양은 js/jobs/index.js에 적혀 있다
// 연타: 때릴 때마다 하나씩 쌓이고(hits.max까지, hits.t초 동안 못 때리면 사라진다), fx에 burst가 있는 스킬이 모두 써서 연타 하나마다 burst만큼 더 세진다. 규칙은 js/game.js
const SKIN = '#f0b890', PALE = '#ffe0c4', JADE = '#5ad8c0', MINT = '#d8fff4', ORANGE = '#ff9a4a';
export default {
  id: 'fighter',
  cls: {
    name: '격투가', role: '근접 · 연타', desc: '빠른 주먹과 발차기를 잇는다. 때릴수록 연타가 쌓이고, 모은 연타를 한 번에 터뜨린다.',
    pal: { h: '#3a3440', c: '#e07a34', d: '#8a4220', b: '#3a2a24' }, fx: '#ffb060', hits: { max: 10, t: 5 },
    base: { hp: 205, mp: 65, atk: 15, def: 5.5, range: 1.1, aspd: 0.55, spd: 3.6, crit: 0.14 },
    attr: { str: 8, con: 7, dex: 9, int: 2, wis: 3 }, atkBy: { str: 0.65, dex: 0.55 }, rec: { str: 2, dex: 2, con: 1 }, grow: { hp: 1, mp: 1.55 },
    skills: [
      { name: '주먹 잇기', lv: 1, cd: 3, mp: 6, desc: '두 주먹을 번갈아 질러 {mul}% 피해로 {n}번 연속 공격', pose: 'flurry', fx: { type: 'hit', mul: 0.8, n: 3 }, up: [{ n: 1 }, { vuln: 0.1, vulnT: 4, ail: 'break' }] },
      { name: '한 바퀴 차기', lv: 3, cd: 6, mp: 12, desc: '한 바퀴 돌려 차 주변 모든 적에게 {mul}% 피해', pose: 'spin', fx: { type: 'aoe', at: 'self', r: 1.8, mul: 1.6 }, up: [{ r: 0.4 }, { stun: 0.5 }] },
      { name: '파고들기', lv: 6, cd: 7, mp: 12, desc: '낮게 파고들며 주먹을 질러 {mul}% 피해, {stun}초 기절', pose: 'point', fx: { type: 'dash', mul: 1.9, stun: 1 }, up: [{ stun: 0.5 }, { vuln: 0.1, vulnT: 4, ail: 'break' }] },
      { name: '모아 지르기', lv: 10, cd: 9, mp: 16, desc: '힘을 모아 주먹을 크게 질러 {mul}% 피해. 쌓인 연타를 모두 써서 하나마다 피해 +{burst}%', pose: 'point', fx: { type: 'hit', mul: 2.4, burst: 0.08 }, up: [{ burst: 0.02 }, { stun: 1 }] },
    ],
    passives: [
      { name: '굳은살', lv: 2, mods: [['atk', 'pct', 0.03]] },
      { name: '잔걸음', lv: 5, mods: [['dodge', 'flat', 0.012], ['spd', 'pct', 0.02]] },
      { name: '맷집', lv: 8, mods: [['hp', 'pct', 0.04]] },
      { name: '깊은 호흡', lv: 12, mods: [['regen', 'flat', 0.002], ['mpr', 'pct', 0.05]] },
    ],
    first: { name: '연격가', role: '근접 · 연타', desc: '손과 발이 따로 쉬지 않는다. 기합으로 몸을 달구고 더 빠르게 몰아친다.', fx: '#ffa04a',
      bonus: [['hp', 'pct', 0.08], ['crit', 'flat', 0.02]],
      skills: [
        { name: '두 손 밀치기', lv: 20, cd: 5, mp: 14, desc: '두 손바닥으로 힘껏 밀쳐 {mul}% 피해로 {n}번 연속 공격, {stun}초 기절', pose: 'point', fx: { type: 'hit', mul: 1.5, n: 2, stun: 0.7 }, up: [{ crit: 0.15 }, { vuln: 0.1, vulnT: 4, ail: 'break' }] },
        { name: '돌개바람 차기', lv: 26, cd: 9, mp: 20, desc: '바람을 일으키며 돌려 차 주변에 {mul}% 피해를 {n}번 준다', pose: 'whirl', fx: { type: 'aoe', at: 'self', r: 2.3, mul: 0.85, n: 3, gap: 0.22 }, up: [{ n: 1 }, { dot: 0.25, dotT: 3, ail: 'bleed' }] },
        { name: '기합', lv: 34, cd: 20, mp: 20, desc: '{dur}초 동안 공격력 {atk}%, 공격 속도 {aspd}% 상승', fx: { type: 'buff', dur: 10, atk: 0.22, aspd: 0.12 }, up: [{ dur: 3 }, { crit: 0.1 }] },
      ],
      passives: [
        { name: '빠른 손놀림', lv: 20, mods: [['aspd', 'pct', -0.015]] },
        { name: '단단한 주먹', lv: 24, mods: [['atk', 'pct', 0.03]] },
        { name: '빈틈 읽기', lv: 30, mods: [['crit', 'flat', 0.01], ['cdmg', 'flat', 0.02]] },
      ] },
    jobs: [
      { name: '권사', role: '연타 · 일격', desc: '숨 쉼 없는 주먹으로 연타를 쌓고, 산을 울리는 한 방으로 터뜨린다.', pal: { h: '#8a2a2a', c: '#c03a34', d: '#6a1c20' }, fx: '#ff7a4a',
        rec: { dex: 2, con: 2, str: 1 }, grow: { hp: 1.04, mp: 1.5 },
        bonus: [['atk', 'pct', 0.03], ['hp', 'pct', 0.1]],
        skills: [
          { name: '쉼 없는 주먹', lv: 50, cd: 7, mp: 18, desc: '주먹을 쉬지 않고 내질러 {mul}% 피해로 {n}번 연속 공격', pose: 'flurry', fx: { type: 'hit', mul: 0.54, n: 6 }, up: [{ n: 1 }, { dot: 0.3, dotT: 4, ail: 'wound' }] },
          { name: '산 울리기', lv: 56, cd: 9, mp: 24, desc: '산봉우리가 솟도록 주먹을 질러 {mul}% 피해. 쌓인 연타를 모두 써서 하나마다 피해 +{burst}%', pose: 'point', fx: { type: 'hit', mul: 2.8, burst: 0.06 }, up: [{ burst: 0.02 }, { stun: 1 }] },
          { name: '타오르는 투지', lv: 64, cd: 24, mp: 28, desc: '{dur}초 동안 공격력 {atk}%, 치명타 확률 {crit}% 상승', fx: { type: 'buff', dur: 12, atk: 0.16, crit: 0.1 }, up: [{ dur: 3 }, { aspd: 0.06 }] },
        ],
        passives: [
          { name: '주먹의 길', lv: 50, mods: [['atk', 'pct', 0.03]] },
          { name: '멈추지 않는 손', lv: 54, mods: [['aspd', 'pct', -0.012]] },
          { name: '맞아 본 몸', lv: 60, mods: [['hp', 'pct', 0.03], ['dodge', 'flat', 0.01]] },
        ],
        next: [{ name: '철권', role: '연타 · 파괴', desc: '한 걸음에 파고들어 소나기처럼 두드리고, 마지막 주먹으로 산을 연다.', fx: '#ff6a3a',
          bonus: [['atk', 'pct', 0.02], ['cdmg', 'flat', 0.04], ['hp', 'pct', 0.08]],
          skills: [
            { name: '성큼 딛기', lv: 80, cd: 11, mp: 20, desc: '성큼 뛰어들어 땅이 갈라지도록 내리밟아 {mul}% 피해, {stun}초 기절', pose: 'stomp', fx: { type: 'dash', mul: 3.4, stun: 1 }, up: [{ vuln: 0.12, vulnT: 5, ail: 'crack' }, { stun: 0.5 }] },
            { name: '소나기 주먹', lv: 88, cd: 12, mp: 26, desc: '주먹을 소나기처럼 내리꽂아 {mul}% 피해로 {n}번 연속 공격', pose: 'flurry', fx: { type: 'hit', mul: 0.6, n: 7 }, up: [{ n: 1 }, { dot: 0.4, dotT: 4, ail: 'wound' }], link: [{ n: 2 }, { crit: 0.2 }] },
            { name: '산 가르기', lv: 98, cd: 14, mp: 34, desc: '솟아오른 산을 내리쳐 둘로 갈라 대상 주변에 {mul}% 피해. 쌓인 연타를 모두 써서 하나마다 피해 +{burst}%', pose: 'down', fx: { type: 'aoe', at: 'target', r: 1.8, mul: 2.9, burst: 0.04 }, up: [{ burst: 0.02 }, { vuln: 0.12, vulnT: 5, ail: 'crack' }], link: [{ mul: 0.4 }, { stun: 1 }] },
          ],
          passives: [
            { name: '갈라진 바위', lv: 80, mods: [['cdmg', 'flat', 0.04]] },
            { name: '무거운 주먹', lv: 85, mods: [['atk', 'pct', 0.03]] },
            { name: '이어지는 걸음', lv: 92, mods: [['link', 'flat', 0.06]] },
          ] },
        { name: '권성', role: '연타 · 극한', desc: '천 번을 두드려도 지치지 않고, 마지막 한 번에 하늘이 멈춘다.', fx: '#ffd04a',
          bonus: [['atk', 'pct', 0.03], ['crit', 'flat', 0.02], ['hp', 'pct', 0.08]],
          skills: [
            { name: '우레 딛기', lv: 120, cd: 11, mp: 28, desc: '벼락을 두른 발로 내리밟아 {mul}% 피해, {stun}초 감전', pose: 'stomp', fx: { ail: 'shock', type: 'dash', mul: 4.5, stun: 1 }, up: [{ vuln: 0.12, vulnT: 5, ail: 'break' }, { stun: 0.5, ail: 'shock' }] },
            { name: '천 번의 파도', lv: 128, cd: 12, mp: 34, desc: '파도처럼 밀려드는 주먹으로 {mul}% 피해로 {n}번 연속 공격', pose: 'flurry', fx: { type: 'hit', mul: 0.7, n: 8 }, up: [{ n: 1 }, { dot: 0.5, dotT: 4, ail: 'wound' }], link: [{ n: 2 }, { crit: 0.2 }] },
            { name: '하늘 멈추기', lv: 140, cd: 14, mp: 44, desc: '금빛 주먹이 내리꽂혀 튀어 오른 바위까지 허공에 멈추며 대상 주변에 {mul}% 피해. 쌓인 연타를 모두 써서 하나마다 피해 +{burst}%', pose: 'down', fx: { type: 'aoe', at: 'target', r: 2.1, mul: 3.6, burst: 0.04 }, up: [{ burst: 0.02 }, { stun: 0.7, ail: 'halt' }], link: [{ mul: 0.4 }, { stun: 1 }] },
          ],
          passives: [
            { name: '왕의 주먹', lv: 120, mods: [['atk', 'pct', 0.03]] },
            { name: '꺼지지 않는 몸', lv: 125, mods: [['hp', 'pct', 0.02], ['ls', 'flat', 0.003]] },
            { name: '끝없는 연타', lv: 132, mods: [['link', 'flat', 0.05]] },
          ] }] },
      { name: '기공사', role: '원거리 · 회복', desc: '몸 안의 기를 손끝으로 내보내 멀리서 싸우고, 기를 돌려 스스로 상처를 아문다.', shot: '기탄', pal: { h: '#e8f0f0', c: '#2f8a84', d: '#1c5450' }, fx: '#6ae8d0',
        rec: { dex: 3, str: 1, con: 1 }, grow: { hp: 0.94, mp: 1.8 },
        bonus: [['range', 'flat', 2.5], ['heal', 'pct', 0.1], ['atk', 'pct', 0.05]],
        skills: [
          { name: '숨결 장풍', lv: 50, cd: 4, mp: 14, desc: '손바닥에서 기운을 내뿜어 {mul}% 피해, 준 피해의 {ls}%만큼 체력 회복', pose: 'point', fx: { type: 'proj', mul: 2.7, ls: 0.08 }, up: [{ vuln: 0.1, vulnT: 4, ail: 'break' }, { dot: 0.3, dotT: 4, ail: 'wound' }] },
          { name: '기 돌리기', lv: 56, cd: 16, mp: 24, desc: '최대 체력의 {pct}% 회복. 쌓인 연타를 모두 써서 하나마다 회복량 +{burst}%', fx: { type: 'heal', pct: 0.16, burst: 0.05 }, up: [{ guard: 0.2, guardT: 6 }, { pct: 0.05 }] },
          { name: '맥 터뜨리기', lv: 64, cd: 12, mp: 32, desc: '기운을 흘려보내 맥을 터뜨려 범위 {mul}% 피해. 쌓인 연타를 모두 써서 하나마다 피해 +{burst}%', pose: 'point', fx: { type: 'aoe', at: 'target', r: 2, mul: 2.7, burst: 0.06, proj: 1 }, up: [{ r: 0.4 }, { dot: 0.3, dotT: 4, ail: 'wound' }] },
        ],
        passives: [
          { name: '기의 흐름', lv: 50, mods: [['atk', 'pct', 0.03]] },
          { name: '맑은 숨', lv: 54, mods: [['heal', 'pct', 0.04], ['regen', 'flat', 0.001]] },
          { name: '넓은 그릇', lv: 60, mods: [['sdmg', 'flat', 0.02], ['mpr', 'pct', 0.04]] },
        ],
        next: [{ name: '도사', role: '원거리 · 흐름', desc: '구름을 밀듯 부드럽게 손을 저어 적을 휘감고, 그 기운을 거두어 숨을 고른다.', fx: '#7ad8ff',
          bonus: [['atk', 'pct', 0.03], ['heal', 'pct', 0.08], ['hp', 'pct', 0.08]],
          skills: [
            { name: '구름 미는 손', lv: 80, cd: 11, mp: 20, desc: '구름을 밀어 보내 {mul}% 피해, {slow}초 동안 느려짐', pose: 'point', fx: { type: 'proj', mul: 3.8, slow: 2 }, up: [{ ls: 0.1 }, { dot: 0.4, dotT: 4, ail: 'wound' }] },
            { name: '흐르는 기운', lv: 88, cd: 12, mp: 26, desc: '물처럼 흐르는 기운이 최대 {n}명을 차례로 휘감아 {mul}% 피해', pose: 'point', fx: { type: 'chain', n: 5, mul: 3.1 }, up: [{ crit: 0.1 }, { vuln: 0.12, vulnT: 5, ail: 'wet' }], link: [{ mul: 0.4 }, { ls: 0.05 }] },
            { name: '푸른 소용돌이', lv: 98, cd: 14, mp: 34, desc: '푸른 기운이 소용돌이쳐 체력을 {pct}% 회복하고 넓은 범위에 {mul}% 피해를 {n}번 준다', pose: 'down', fx: { type: 'aoe', at: 'target', r: 2.4, mul: 0.88, n: 6, gap: 0.25, pct: 0.06 }, up: [{ r: 0.4 }, { dot: 0.4, dotT: 4, ail: 'wound' }], link: [{ mul: 0.5 }, { pct: 0.05 }] },
          ],
          passives: [
            { name: '구름의 결', lv: 80, mods: [['atk', 'pct', 0.02], ['range', 'flat', 0.08]] },
            { name: '아무는 숨', lv: 85, mods: [['heal', 'pct', 0.03], ['ls', 'flat', 0.003]] },
            { name: '이어지는 숨결', lv: 92, mods: [['link', 'flat', 0.06]] },
          ] },
        { name: '선인', role: '원거리 · 순환', desc: '하늘과 같은 숨을 쉰다. 내쉬면 별이 흔들리고 들이쉬면 상처가 사라진다.', fx: '#a8f0ff',
          bonus: [['atk', 'pct', 0.04], ['heal', 'pct', 0.08], ['hp', 'pct', 0.08]],
          skills: [
            { name: '하늘 미는 손', lv: 120, cd: 11, mp: 28, desc: '하늘만 한 손바닥으로 밀어붙여 {mul}% 피해, {stun}초 기절', pose: 'point', fx: { type: 'proj', mul: 5.0, stun: 0.7 }, up: [{ ls: 0.1 }, { vuln: 0.12, vulnT: 5, ail: 'crush' }] },
            { name: '별 잇기', lv: 128, cd: 12, mp: 34, desc: '별과 별을 잇는 기운이 최대 {n}명에게 번져 {mul}% 피해', pose: 'point', fx: { type: 'chain', n: 6, mul: 4.1 }, up: [{ n: 2 }, { vuln: 0.12, vulnT: 5, ail: 'brand' }], link: [{ mul: 0.4 }, { ls: 0.05 }] },
            { name: '온 하늘의 숨', lv: 140, cd: 14, mp: 44, desc: '푸른 용과 금빛 용의 기운이 휘감아 올라 체력을 {pct}% 회복하고 넓은 범위에 {mul}% 피해를 {n}번 준다', pose: 'raise', fx: { type: 'aoe', at: 'target', r: 2.7, mul: 0.98, n: 7, gap: 0.25, pct: 0.07 }, up: [{ r: 0.3 }, { dot: 0.5, dotT: 4, ail: 'burn' }], link: [{ mul: 0.5 }, { pct: 0.05 }] },
          ],
          passives: [
            { name: '하늘의 맥', lv: 120, mods: [['atk', 'pct', 0.03]] },
            { name: '마르지 않는 숨', lv: 125, mods: [['heal', 'pct', 0.03], ['hp', 'pct', 0.02]] },
            { name: '돌고 도는 기운', lv: 132, mods: [['link', 'flat', 0.05]] },
          ] }] },
    ],
  },
  weaponK: 0.95,
  shop: {
    base: [['낡은 권갑', 1, 4, 150], ['강철 권갑', 8, 11, 900], ['곰발 권갑', 16, 25, 3500], ['서리바위 권갑', 28, 40, 12000], ['범무늬 권갑', 38, 53, 20000]],
    jobs: [
      [['돌주먹 쇄권', 20, 28, 6000], ['붉은 범 쇄권', 28, 38, 12000], ['무쇠산 쇄권', 50, 67, 32000], ['거인의 쇄권', 64, 85, 52000]],
      [['옥빛 기공환', 20, 28, 6000], ['물결 기공환', 28, 38, 12000], ['구름무늬 기공환', 50, 68, 32000], ['별고리 기공환', 64, 86, 52000]],
    ],
  },
  gear: { weapon: '권갑', helm: '머리띠', armor: '도복', glove: '손목 띠', legs: '무도 각반', boots: '가죽 무도화', myth: { weapon: '산이 물러선 주먹', armor: '천 번 꿰맨 도복' } },
  off: { base: ['왼손 권갑', 'strike', '메아리치는 주먹'], jobs: [['왼손 쇄권', 'strike', '두 번째 산울림'], ['기운 염주', 'tome', '숨을 꿴 염주']] },
  arms: [
    { name: '쇄권', myth: '하늘을 울린 쇄권', k: 0.95, mods: [['cdmg', 'flat', 0.08]] },
    { name: '기공환', myth: '끝없이 도는 고리', k: 0.97, mods: [['heal', 'pct', 0.12]] },
  ],
  buffs: { 기합: '기합', '타오르는 투지': '투지', '기 돌리기': '순환' },
  glyphs: {
    // 앞으로 내지른 주먹
    punch: (d, c = SKIN, l = PALE) => { d.L(1, 15, 8, 13, '#c0503a', 5); d.R(9, 8, 9, 10, c); for (let i = 0; i < 4; i++) { d.R(17, 8 + i * 3 - (i > 2 ? 1 : 0), 4, 2, c); d.R(17, 8 + i * 3 - (i > 2 ? 1 : 0), 2, 1, l); } d.R(10, 8, 6, 2, l); d.R(10, 14, 6, 2, '#b8704a'); },
    // 차올린 발
    kick: (d, c = '#e0803a', l = '#ffb870') => { d.L(3, 18, 11, 12, c, 5); d.L(3, 18, 10, 12, l); d.L(11, 12, 17, 6, SKIN, 4); d.R(15, 3, 6, 5, SKIN); d.R(18, 2, 4, 4, SKIN); d.R(15, 4, 3, 1, PALE); },
    // 마주 편 두 손바닥
    palm: (d, c = SKIN, l = PALE) => { d.R(7, 11, 10, 9, c); for (let i = 0; i < 4; i++) { d.R(7 + i * 3 - (i > 2 ? 1 : 0), 4 + (i % 3 ? 0 : 2), 2, 9, c); d.R(7 + i * 3 - (i > 2 ? 1 : 0), 4 + (i % 3 ? 0 : 2), 1, 7, l); } d.L(4, 11, 8, 16, c, 2); d.R(9, 14, 5, 3, '#c88860'); },
    // 권갑
    knuckle: (d, c = '#b8c4d4', l = '#ffffff') => { d.R(4, 9, 14, 10, c); for (let i = 0; i < 4; i++) { d.R(5 + i * 4, 5, 3, 6, c); d.R(5 + i * 4, 5, 1, 4, l); } d.R(4, 14, 14, 2, '#e0b040'); d.R(6, 19, 11, 2, '#8a5a30'); d.R(5, 10, 10, 1, l); },
    // 팔목의 고리와 기운
    hoops: (d, c = JADE, l = MINT) => { d.A(12, 12, 9, 0, 360, '#e0b040', 2, 9); d.A(12, 12, 9, 200, 300, '#fff0a0', 1, 9); d.D(12, 12, 4, c); d.D(11, 11, 1.4, l); for (const [x, y] of [[12, 2], [12, 21], [2, 12], [21, 12]]) d.D(x, y, 1.5, c); },
    // 구슬을 꿴 줄
    beads: (d, c = JADE, l = MINT) => { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, x = 12 + Math.cos(a) * 8, y = 11 + Math.sin(a) * 7.5; d.D(x, y, 1.7, i % 3 ? c : '#e0b040'); d.R(x - 1, y - 1, 1, 1, l); } d.R(11, 19, 2, 4, '#c0503a'); },
    // 이마에 두른 띠
    sash: (d, c = '#e07a34', l = '#ffb870') => { d.A(12, 10, 9, 0, 360, '#8a4220', 3, 5); d.A(12, 11, 9, 0, 180, c, 4, 6); d.A(12, 11, 9, 20, 160, l, 1, 6); d.D(12, 15, 2.6, '#e0b040'); d.R(11, 14, 2, 2, '#fff6c0'); d.L(3, 11, 1, 19, c, 2); d.L(4, 12, 5, 21, c, 2); },
    // 깃이 겹친 도복
    dobok: (d, c = '#e8dcc8', l = '#ffffff') => { d.M(['.mmmm..mmmm.', 'mmlmmmmmmmmm', 'mlmmkmmkmmmm', 'mlmmmkkmmmmm', 'mm.mmkmmm.mm', '...mlkmmm...', '...mlmmmm...', '...bbbbbb...', '...mbbmmm...', '..mmlbmmmm..', '..mlmbmmmm..', '..mmmm.mmm..'], 6, 6, { m: c, l, k: '#c0602a', b: '#c0602a' }); },
  },
  icons: {
    '주먹 잇기': ['#7a4020', ['speed', '#ffd27a'], ['punch']], '한 바퀴 차기': ['#5a3a1c', ['swirl', '#ffb060'], ['kick']], 파고들기: ['#6a3420', ['speed', '#ffb060'], ['boot', '#a85a2a', '#e8a060']], '모아 지르기': ['#7a2c1c', ['rays', '#ffd060'], ['fist']],
    굳은살: ['#5a3a30', ['fist']], 잔걸음: ['#3a4a34', ['speed', '#b0e08a'], ['boot']], 맷집: ['#5a2a34', ['heart']], '깊은 호흡': ['#24485a', ['swirl', '#8ad4e8'], ['drop', '#5ab4ff', '#d8f0ff', 1]],
    '두 손 밀치기': ['#7a3a1c', ['waves', ORANGE], ['palm']], '돌개바람 차기': ['#3a4a5a', ['swirl', '#c8e8f0'], ['kick']], 기합: ['#7a2a1c', ['flame'], ['stun']],
    '빠른 손놀림': ['#4a4424', ['speed', '#ffe07a'], ['punch']], '단단한 주먹': ['#4a4a58', ['knuckle']], '빈틈 읽기': ['#4a2a3a', ['eye', '#e07a34']],
    '쉼 없는 주먹': ['#7a2420', ['claws', '#ff9a5a'], ['punch']], '산 울리기': ['#5a2c20', ['crack', '#7a5030', '#ffb050'], ['fist']], '타오르는 투지': ['#6a1c1c', ['flame', '#ff5a3a', '#ffc060'], ['heart', '#ff8a4a', '#ffe0a0']],
    '주먹의 길': ['#5a2a24', ['rays', '#ff9a5a'], ['fist']], '멈추지 않는 손': ['#5a3420', ['swirl', '#ff9a5a'], ['punch']], '맞아 본 몸': ['#5a2a2a', ['arm']],
    '성큼 딛기': ['#6a2c1c', ['crack'], ['boot', '#b04a2a', '#ff9a6a']], '소나기 주먹': ['#4a2438', ['claws', '#ffb0a0'], ['fist']], '산 가르기': ['#7a1c14', ['rock'], ['punch']],
    '갈라진 바위': ['#4a3428', ['crack']], '무거운 주먹': ['#3a3444', ['knuckle', '#8a7a90', '#d8c8e0']], '이어지는 걸음': ['#5a3a24', ['swirl', '#ffd060'], ['boot']],
    '우레 딛기': ['#4a3a14', ['bolt'], ['boot', '#c08a2a', '#ffe07a']], '천 번의 파도': ['#6a4a14', ['waves', '#ffe08a'], ['punch', '#ffd890', '#fff4d0']], '하늘 멈추기': ['#7a5a14', ['rays', '#fff0a0'], ['orb', '#ffb830'], ['fist']],
    '왕의 주먹': ['#5a4414', ['fist'], ['halo']], '꺼지지 않는 몸': ['#5a2414', ['flame'], ['heart']], '끝없는 연타': ['#5a4a1c', ['swirl', '#ffe07a'], ['fist']],
    '숨결 장풍': ['#1c4a48', ['waves', JADE], ['palm']], '기 돌리기': ['#1c5a44', ['swirl', '#7af0b0'], ['heart', '#5ad890', '#d8ffe8']], '맥 터뜨리기': ['#144a54', ['rays', JADE], ['orb', '#3ac0b0']],
    '기의 흐름': ['#1c3e48', ['swirl', JADE]], '맑은 숨': ['#244a44', ['plus']], '넓은 그릇': ['#1c3a54', ['orb', '#4a9ae0']],
    '구름 미는 손': ['#24486a', ['waves', '#b0e4ff'], ['palm']], '흐르는 기운': ['#1c4460', ['arcs', '#7ad8ff'], ['orb', '#5ab8f0']], '푸른 소용돌이': ['#14385a', ['swirl', '#7ad8ff'], ['plus', '#8ae8d0', '#ffffff']],
    '구름의 결': ['#2a4660', ['waves', '#d8f0ff']], '아무는 숨': ['#1c4a50', ['heart', '#4ac8c0', '#d0fff8']], '이어지는 숨결': ['#1c3c5a', ['swirl', '#8ae0ff'], ['orb', '#4ab0e0']],
    '하늘 미는 손': ['#2a3a7a', ['rays', '#b8e8ff'], ['palm', '#d8f0ff', '#ffffff']], '별 잇기': ['#1c2a5a', ['arcs', '#a8f0ff'], ['star', '#a8e8ff', '#ffffff']], '온 하늘의 숨': ['#1c3a6a', ['swirl', '#d0f8ff'], ['dragonUp', '#5ac0f0', '#ffffff']],
    '하늘의 맥': ['#24346a', ['beam', '#8ad8ff']], '마르지 않는 숨': ['#1c4a6a', ['drop', '#5ac8f0', '#e0ffff']], '돌고 도는 기운': ['#243a6a', ['hoops', '#7ad8ff', '#ffffff']],
  },
  gearArt: { cloth: ['#c87838', '#ffb870'], arms: [['knuckle'], ['knuckle', '#c0503a', '#ffb090'], ['hoops']], offs: [['knuckle', '#8a94a8', '#d8e0ec'], ['knuckle', '#8a3a34', '#e09080'], ['beads']], head: ['sash'], body: ['dobok'] },
};
