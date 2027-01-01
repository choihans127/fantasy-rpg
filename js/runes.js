// 각인석의 자료. 직업 계열(CLASSES의 id)마다 8종: 스킬이 생기는 돌 4, 효과가 붙는 돌 4. 같은 계열의 두 갈래는 같은 돌을 쓴다
// 자료만 두고 다른 모듈을 불러오지 않는다. 칸과 강화의 수치는 data.js의 RUNE, 규칙은 rune.js, 모양은 fine/runes.js, 화면은 runeui.js
//   skill  각인 스킬: CLASSES의 스킬과 같은 모양이고 스킬 칸에 들어간다. 각인석 레벨이 스킬 레벨이라 3·5레벨에 up이 열린다. 이름은 fine/runes.js의 모양 이름과 같다
//   mods   각인 효과: [능력치, 방식, 1레벨의 값, 레벨마다 더하는 값]. text의 {0}은 mods의 첫째 값(%)
//   buff   버프로 쓰거나 방어력을 올리는 스킬의 두 글자 이름(BUFF_SHORT)
//   icon   아이콘(js/icons.js의 ICONS와 같은 모양)
//   was    모든 직업이 같은 돌을 쓰던 때의 돌 중 이것으로 바뀌는 것(save.js의 23 → 24). 적지 않은 것은 rune.js의 convert가 남는 돌로 정한다
// 저장에 id가 남으니 id는 바꾸지 않는다. 갈래의 특성(CLASSES의 갈래에 붙는 것)과 같은 효과는 넣지 않는다
const EDGE = [['atk', 'pct', 0.14, 0.04], ['hp', 'pct', -0.1, 0]], GIANT = [['giant', 'flat', 0.12, 0.03]], ECHO = [['echo', 'flat', 0.12, 0.03]], BLAST = [['blast', 'flat', 0.8, 0.2]], REVIVE = [['revive', 'flat', 0.3, 0.1]];
const FLOW = [['mp', 'pct', 0.1, 0.03], ['mpr', 'pct', 0.15, 0.05], ['cdr', 'flat', 0.04, 0.01]];
const T = {
  edge: '공격력 {0}% 증가. 대신 최대 체력 10% 감소', giant: '두목과 보스에게 주는 피해 {0}% 증가', echo: '공격 스킬을 쓰면 {0}% 확률로 바로 다시 쓸 수 있음', blast: '적을 쓰러뜨리면 터져서 주변에 {0}% 피해',
  revive: '쓰러질 피해를 받으면 버티고 최대 체력의 {0}%로 되살아남(120초마다)', flow: '최대 마나 {0}%, 마나 회복 {1}% 증가, 재사용 시간 {2}% 감소',
};

export const RUNES = {
  /* ----- 전사 ----- */
  'warrior-split': { name: '산맥 가르기', role: '강적 하나', was: ['abyss'], icon: ['#4a3426', ['crack', '#6a5040', '#ffc070'], ['swordDown']],
    skill: { cd: 18, mp: 22, desc: '큰 칼로 적 하나를 내리갈라 {mul}% 피해', fx: { type: 'hit', mul: 24, col: '#ffb45a' }, up: [{ crit: 0.2 }, { vuln: 0.12, vulnT: 6 }] } },
  'warrior-cyclone': { name: '강철 회오리', role: '넓은 범위', was: ['starfall', 'vines'], icon: ['#3a4456', ['swirl', '#c8d4e4'], ['axe']],
    skill: { cd: 20, mp: 22, desc: '칼바람을 두르고 주변에 {mul}% 피해를 {n}번 준다', fx: { type: 'aoe', at: 'self', r: 2.7, mul: 3.6, n: 5, gap: 0.3, col: '#c8d8f0' }, up: [{ r: 0.4 }, { n: 2 }] } },
  'warrior-roar': { name: '대지의 포효', role: '제압', was: ['stasis'], icon: ['#5a3a1c', ['waves', '#ffc070'], ['horn']],
    skill: { cd: 20, mp: 22, desc: '땅을 흔드는 외침으로 주변에 {mul}% 피해, {stun}초 기절', fx: { type: 'aoe', at: 'self', r: 3, mul: 12, stun: 2.5, col: '#e8b070' }, up: [{ slow: 4 }, { stun: 1 }] } },
  'warrior-heart': { name: '돌 심장', role: '보호막', was: ['stone', 'spring', 'brand'], buff: '돌심', icon: ['#4a3a2a', ['wall'], ['heart', '#a8896a', '#e8d0a8']],
    skill: { cd: 20, mp: 16, desc: '{dur}초 동안 최대 체력의 {pct}%만큼 피해를 막는 보호막', fx: { type: 'shield', by: 'hp', pct: 0.28, dur: 8, col: '#d8b88a' }, up: [{ guard: 0.25, guardT: 8 }, { pct: 0.1 }] } },
  'warrior-cliff': { name: '벼랑 끝의 검', role: '공격 대신 체력', was: ['glass'], icon: ['#5a1c1c', ['crack', '#3a1414', '#ff7a5a'], ['sword']], text: T.edge, mods: EDGE },
  'warrior-oath': { name: '강철 서약', role: '방어 대신 공격', was: ['oath'], icon: ['#3a4050', ['halo', '#c8d0e0'], ['shield', '#8a94a8', '#dfe8f4']],
    text: '방어력 {0}%, 최대 체력 {1}% 증가, 맞으면 공격력의 {2}%로 반격. 대신 공격력 8% 감소', mods: [['def', 'pct', 0.15, 0.04], ['hp', 'pct', 0.1, 0.03], ['thorns', 'flat', 0.2, 0.05], ['atk', 'pct', -0.08, 0]] },
  'warrior-giant': { name: '거인 사냥꾼', role: '보스', was: ['giant', 'echo', 'chain'], icon: ['#4a2420', ['skull', '#d8cfb8', '#ff5a5a'], ['target']], text: T.giant, mods: GIANT },
  'warrior-ember': { name: '꺼지지 않는 불씨', role: '생존', was: ['ember', 'stream'], icon: ['#3a1810', ['halo', '#ffb45a'], ['flame']], text: T.revive, mods: REVIVE },

  /* ----- 도적 ----- */
  'thief-stars': { name: '밤하늘 표창', role: '넓은 범위', was: ['starfall'], icon: ['#1c2a50', ['rain', '#a8b8e8'], ['star', '#c8d4ff', '#ffffff']],
    skill: { cd: 20, mp: 22, desc: '표창이 {n}번 쏟아져 범위 안의 적에게 {mul}% 피해씩', fx: { type: 'aoe', at: 'target', r: 2.6, mul: 4.3, n: 5, gap: 0.3, col: '#a8b8ff' }, up: [{ r: 0.4 }, { n: 2 }] } },
  'thief-heart': { name: '심장 겨누기', role: '강적 하나', was: ['abyss'], icon: ['#4a1430', ['target'], ['heart', '#d83a5a', '#ff9ab0']],
    skill: { cd: 18, mp: 22, desc: '급소 한 곳만 노려 {mul}% 피해, 치명타 확률 {crit}% 증가', fx: { type: 'hit', mul: 22, crit: 0.25, col: '#ff6a8a' }, up: [{ vuln: 0.12, vulnT: 6 }, { crit: 0.2 }] } },
  'thief-snare': { name: '거미줄 올가미', role: '모아서 제압', was: ['stasis', 'stone', 'spring'], icon: ['#34304a', ['net', '#c8c4e0'], ['trap']],
    skill: { cd: 20, mp: 22, desc: '올가미로 적을 끌어모아 {mul}% 피해, {stun}초 기절. 두목은 끌려오지 않음', fx: { type: 'aoe', at: 'target', r: 2.4, pull: 3.8, mul: 13, stun: 2, col: '#d8d4f0' }, up: [{ slow: 4 }, { stun: 1 }] } },
  'thief-mist': { name: '독안개 장막', role: '지속 피해', was: ['vines', 'brand'], icon: ['#1c3c1c', ['wind', '#8ae05a'], ['poison']],
    skill: { cd: 18, mp: 22, desc: '독안개가 퍼져 {mul}% 피해, {dotT}초 동안 초당 {dot}%', fx: { type: 'aoe', at: 'target', r: 2.5, mul: 9, dot: 2.5, dotT: 6, col: '#8ae05a' }, up: [{ dotT: 2 }, { slow: 4 }] } },
  'thief-grin': { name: '웃는 단검', role: '치명타', was: ['glass', 'giant'], icon: ['#3a1c3a', ['slash', '#ff9ad0'], ['dagger']], text: '치명타 확률 {0}%, 치명타 피해 {1}% 증가', mods: [['crit', 'flat', 0.06, 0.015], ['cdmg', 'flat', 0.14, 0.05]] },
  'thief-fang': { name: '독 품은 송곳니', role: '중독', was: ['echo'], icon: ['#24341c', ['poison'], ['fangs']], text: '기본 공격에 3초 동안 초당 공격력 {0}% 독, 지속 피해 {1}% 증가', mods: [['venom', 'flat', 0.25, 0.06], ['dotUp', 'flat', 0.15, 0.05]] },
  'thief-chain': { name: '터지는 발자국', role: '무리 사냥', was: ['chain'], icon: ['#5a2410', ['rays', '#ffb050'], ['boot']], text: T.blast, mods: BLAST },
  'thief-gale': { name: '바람 두른 신발', role: '속도 · 회피', was: ['oath', 'ember', 'stream'], icon: ['#1c4a3c', ['wind', '#a8f0c8'], ['boot', '#4a9a7a', '#b8f0d8']], text: '회피 확률 {0}%, 이동 속도 {1}% 증가, 공격 간격 {2}% 감소', mods: [['dodge', 'flat', 0.05, 0.015], ['spd', 'pct', 0.08, 0.02], ['aspd', 'pct', -0.06, -0.015]] },

  /* ----- 마법사 ----- */
  'mage-comet': { name: '혜성 소나기', role: '넓은 범위', was: ['starfall', 'vines'], icon: ['#3a1c3a', ['rain', '#ffb070'], ['fireball']],
    skill: { cd: 20, mp: 22, desc: '불꼬리 혜성이 {n}번 떨어져 범위 안의 적에게 {mul}% 피해씩', fx: { type: 'aoe', at: 'target', r: 2.6, mul: 3.6, n: 5, gap: 0.3, el: 'fire', col: '#ff9a5a' }, up: [{ r: 0.4 }, { n: 2 }] } },
  'mage-void': { name: '어둠의 정령', role: '강적 하나 · 정령', was: ['abyss'], buff: '어둠', icon: ['#1a1030', ['orb', '#4a2a90', '#a07aff'], ['eye', '#8a5af0']],
    skill: { cd: 18, mp: 22, desc: '어둠의 정령이 적 하나를 덮쳐 {mul}% 피해를 주고 {petT}초 동안 함께 싸운다', fx: { type: 'hit', mul: 16, spirit: 'dark', petT: 14, petK: 0.05, col: '#a07aff' }, up: [{ crit: 0.2 }, { vuln: 0.12, vulnT: 6 }] } },
  'mage-still': { name: '멈춘 시간', role: '제압', was: ['stasis'], icon: ['#1c4a6a', ['snow'], ['hourglass', '#bfe8ff']],
    skill: { cd: 20, mp: 22, desc: '대상 주변의 시간을 얼려 {mul}% 피해, {stun}초 기절', fx: { type: 'aoe', at: 'target', r: 2.8, mul: 12, stun: 2.5, el: 'ice', col: '#9ae4ff' }, up: [{ slow: 4 }, { stun: 1 }] } },
  'mage-surge': { name: '빛의 정령', role: '공격 강화 · 정령', was: ['brand', 'stone', 'spring'], buff: '빛살', icon: ['#4a4020', ['rays', '#ffe89a'], ['antler']],
    skill: { cd: 30, mp: 18, desc: '{dur}초 동안 빛의 정령을 부른다. 공격력 {atk}%, 공격 속도 {aspd}%를 올려 주고 {mul}% 피해로 싸운다', fx: { type: 'summon', spirit: 'light', dur: 12, mul: 0.6, atk: 0.18, aspd: 0.08, col: '#ffe89a' }, up: [{ dur: 3 }, { crit: 0.05 }] } },
  'mage-echo': { name: '메아리 주문', role: '스킬 연발', was: ['echo', 'giant'], icon: ['#24406a', ['waves', '#9ae4ff'], ['orb', '#5ab4ff']], text: T.echo, mods: ECHO },
  'mage-stream': { name: '맑은 물길', role: '마나 · 재사용', was: ['stream', 'oath'], icon: ['#14405a', ['cycle', '#5ab4ff'], ['drop', '#5ab4ff', '#e4f6ff']], text: T.flow, mods: FLOW },
  'mage-glass': { name: '유리 지팡이', role: '공격 대신 체력', was: ['glass', 'ember'], icon: ['#24506a', ['crack', '#2a3c50', '#bfe8ff'], ['staff', '#9ae4ff']], text: T.edge, mods: EDGE },
  'mage-spark': { name: '옮겨붙는 불티', role: '무리 사냥', was: ['chain'], icon: ['#5a2410', ['rays', '#ffb050'], ['flame']], text: T.blast, mods: BLAST },

  /* ----- 성직자 ----- */
  'cleric-lances': { name: '빛의 창비', role: '넓은 범위', was: ['starfall', 'vines'], icon: ['#5a4a24', ['rain', '#fff2c8'], ['swordDown', '#ffe88a', '#ffffff']],
    skill: { cd: 20, mp: 22, desc: '빛으로 된 창이 {n}번 쏟아져 범위 안의 적에게 {mul}% 피해씩', fx: { type: 'aoe', at: 'target', r: 2.6, mul: 3.6, n: 5, gap: 0.3, col: '#fff0a8' }, up: [{ r: 0.4 }, { n: 2 }] } },
  'cleric-stake': { name: '단죄의 말뚝', role: '강적 하나', was: ['abyss', 'brand'], icon: ['#5a3414', ['beam', '#ffe07a'], ['cross']],
    skill: { cd: 18, mp: 22, desc: '하늘에서 내린 말뚝이 적 하나에 박혀 {mul}% 피해', fx: { type: 'hit', mul: 24, col: '#ffd65a' }, up: [{ crit: 0.2 }, { vuln: 0.12, vulnT: 6 }] } },
  'cleric-bell': { name: '맹세의 종', role: '제압', was: ['stasis'], icon: ['#4a3c14', ['waves', '#ffe88a'], ['dome', '#e0b040']],
    skill: { cd: 20, mp: 22, desc: '큰 종이 울려 대상 주변에 {mul}% 피해, {stun}초 기절', fx: { type: 'aoe', at: 'target', r: 2.8, mul: 12, stun: 2.5, col: '#ffe08a' }, up: [{ slow: 4 }, { stun: 1 }] } },
  'cleric-spring': { name: '생명의 샘', role: '회복', was: ['spring', 'stone'], buff: '생명', icon: ['#1c4a44', ['ring', '#5ab4ff'], ['plus']],
    skill: { cd: 22, mp: 18, desc: '최대 체력의 {pct}% 회복', fx: { type: 'heal', pct: 0.26 }, up: [{ guard: 0.2, guardT: 8 }, { pct: 0.1 }] } },
  'cleric-seal': { name: '성전의 문장', role: '보스', was: ['giant', 'glass', 'echo', 'chain'], icon: ['#5a2424', ['target'], ['cross']], text: T.giant, mods: GIANT },
  'cleric-oath': { name: '순례자의 맹세', role: '방어 대신 공격', was: ['oath'], icon: ['#3a4050', ['halo', '#ffe88a'], ['shield', '#c8c0a8', '#ffffff']],
    text: '방어력 {0}%, 최대 체력 {1}% 증가. 대신 공격력 6% 감소', mods: [['def', 'pct', 0.15, 0.04], ['hp', 'pct', 0.1, 0.03], ['atk', 'pct', -0.06, 0]] },
  'cleric-dawn': { name: '두 번째 새벽', role: '생존', was: ['ember'], icon: ['#4a3020', ['rays', '#ffd890'], ['wings']], text: T.revive, mods: REVIVE },
  'cleric-grail': { name: '넘치는 성배', role: '회복 · 마나', was: ['stream'], icon: ['#2c3c6a', ['halo', '#ffe88a'], ['cup']], text: '회복량 {0}%, 최대 마나 {1}% 증가, 재사용 시간 {2}% 감소', mods: [['heal', 'pct', 0.15, 0.05], ['mp', 'pct', 0.1, 0.03], ['cdr', 'flat', 0.05, 0.015]] },

  /* ----- 격투가 ----- */
  'fighter-fists': { name: '천 겹 주먹', role: '강적 하나', was: ['abyss'], icon: ['#6a2418', ['speed', '#ffb060'], ['fist']],
    skill: { cd: 18, mp: 22, desc: '눈에 보이지 않는 주먹으로 {mul}% 피해를 {n}번. 연타가 가득 쌓인다', fx: { type: 'hit', mul: 1.9, n: 12, col: '#ffb060' }, up: [{ crit: 0.2 }, { n: 2 }] } },
  'fighter-coil': { name: '용틀임 차기', role: '넓은 범위', was: ['starfall', 'vines'], icon: ['#1c4a48', ['swirl', '#5ad8c0'], ['kick']],
    skill: { cd: 20, mp: 22, desc: '몸을 틀며 솟구쳐 주변에 {mul}% 피해를 {n}번 준다', fx: { type: 'aoe', at: 'self', r: 2.7, mul: 3.6, n: 5, gap: 0.25, col: '#5ad8c0' }, up: [{ r: 0.4 }, { n: 2 }] } },
  'fighter-burst': { name: '기혈 폭발', role: '연타 터뜨리기', was: ['stasis', 'brand'], icon: ['#7a2c1c', ['rays', '#ffe07a'], ['heart', '#ff6a3a', '#ffe0a0']],
    skill: { cd: 20, mp: 22, desc: '대상 주변에 {mul}% 피해. 쌓인 연타를 모두 써서 하나마다 피해 +{burst}%', fx: { type: 'aoe', at: 'target', r: 2.4, mul: 7, burst: 0.12, col: '#ff8a4a' }, up: [{ stun: 1.5 }, { burst: 0.03 }] } },
  'fighter-mount': { name: '산 같은 몸', role: '보호막', was: ['stone', 'spring'], buff: '산몸', icon: ['#4a3a2a', ['rock'], ['arm']],
    skill: { cd: 20, mp: 16, desc: '{dur}초 동안 최대 체력의 {pct}%만큼 피해를 막는 보호막', fx: { type: 'shield', by: 'hp', pct: 0.28, dur: 8, col: '#e8b878' }, up: [{ guard: 0.25, guardT: 8 }, { pct: 0.1 }] } },
  'fighter-breath': { name: '이어 쉬는 숨', role: '연타', was: ['echo', 'chain'], icon: ['#1c3c5a', ['cycle', '#8ad4ff'], ['fist']], text: '연타를 터뜨려도 {0}%가 남음, 재사용 시간 {1}% 감소', mods: [['keep', 'flat', 0.3, 0.1], ['cdr', 'flat', 0.03, 0.01]] },
  'fighter-warm': { name: '데워진 피', role: '흡수', was: ['ember', 'stream', 'oath'], icon: ['#5a1c24', ['drop', '#e0404a', '#ffb0b0'], ['up']], text: '준 피해의 {0}%만큼 체력 회복, 최대 체력 {1}% 증가', mods: [['ls', 'flat', 0.012, 0.003], ['hp', 'pct', 0.06, 0.02]] },
  'fighter-giant': { name: '거인 넘어뜨리기', role: '보스', was: ['giant'], icon: ['#4a2420', ['skull', '#d8cfb8', '#ff5a5a'], ['palm']], text: T.giant, mods: GIANT },
  'fighter-bare': { name: '맨주먹의 고집', role: '공격 대신 체력', was: ['glass'], icon: ['#5a3a1c', ['crack', '#3a2414', '#ffb060'], ['punch']], text: T.edge, mods: EDGE },

  /* ----- 화공 ----- */
  'painter-rain': { name: '먹비', role: '넓은 범위', was: ['starfall', 'vines'], icon: ['#d8d0c0', ['rain', '#4a4460'], ['ink']],
    skill: { cd: 20, mp: 22, desc: '먹빛 비가 {n}번 쏟아져 {mul}% 피해씩. 맞을 때마다 색이 쌓인다', fx: { type: 'aoe', at: 'target', r: 2.6, mul: 3.9, n: 5, gap: 0.3, paint: 1, col: '#7a74a8' }, up: [{ r: 0.4 }, { n: 2 }] } },
  'painter-dot': { name: '혼을 담은 한 점', role: '강적 하나', was: ['abyss', 'brand'], icon: ['#e8e0d0', ['splat', '#d8402a', '#ff8a6a'], ['brush']],
    skill: { cd: 18, mp: 22, desc: '붓끝에 온 힘을 모아 {mul}% 피해. 색이 한꺼번에 쌓인다', fx: { type: 'hit', mul: 25, paint: 4, col: '#ff6a4a' }, up: [{ crit: 0.2 }, { vuln: 0.12, vulnT: 6 }] } },
  'painter-scroll': { name: '두루마리 감옥', role: '모아서 제압', was: ['stasis'], icon: ['#4a3a24', ['score', '#e8dcc0'], ['net', '#4a4460']],
    skill: { cd: 20, mp: 22, desc: '펼친 두루마리가 적을 끌어모아 {mul}% 피해, {stun}초 기절. 두목은 끌려오지 않음', fx: { type: 'aoe', at: 'target', r: 2.4, pull: 3.8, mul: 13, stun: 2, paint: 2, col: '#e8d8b0' }, up: [{ slow: 4 }, { stun: 1 }] } },
  'painter-screen': { name: '열두 폭 병풍', role: '보호막', was: ['stone', 'spring'], buff: '병풍', icon: ['#5a3020', ['wall'], ['flowers']],
    skill: { cd: 20, mp: 16, desc: '{dur}초 동안 최대 체력의 {pct}%만큼 피해를 막는 병풍을 두른다', fx: { type: 'shield', by: 'hp', pct: 0.28, dur: 8, col: '#e0b878' }, up: [{ guard: 0.25, guardT: 8 }, { pct: 0.1 }] } },
  'painter-well': { name: '깊은 먹샘', role: '색 · 마나', was: ['stream', 'oath', 'ember'], icon: ['#2c2a3c', ['cycle', '#a8a0d0'], ['inkstone']], text: '색이 터지는 피해 {0}%, 최대 마나 {1}% 증가', mods: [['paint', 'flat', 0.45, 0.12], ['mp', 'pct', 0.1, 0.03]] },
  'painter-spread': { name: '번지는 먹물', role: '무리 사냥', was: ['chain'], icon: ['#d0c8d8', ['ink'], ['splat', '#4a4460', '#8a84b0']], text: T.blast, mods: BLAST },
  'painter-again': { name: '덧그리기', role: '스킬 연발', was: ['echo', 'glass'], icon: ['#3a5a4a', ['swirl', '#a8f0c8'], ['brush']], text: T.echo, mods: ECHO },
  'painter-stamp': { name: '붉은 낙관', role: '보스', was: ['giant'], icon: ['#e0d4c0', ['wall'], ['target']], text: T.giant, mods: GIANT },

  /* ----- 음유시인 ----- */
  'bard-storm': { name: '폭풍 서곡', role: '넓은 범위', was: ['starfall', 'vines'], icon: ['#2a3a6a', ['noteRain'], ['bolt']],
    skill: { cd: 20, mp: 22, desc: '몰아치는 선율이 {n}번 덮쳐 범위 안의 적에게 {mul}% 피해씩', fx: { type: 'aoe', at: 'target', r: 2.6, mul: 3.6, n: 5, gap: 0.3, col: '#8ab8ff' }, up: [{ r: 0.4 }, { n: 2 }] } },
  'bard-pierce': { name: '유리를 깨는 고음', role: '강적 하나', was: ['abyss', 'brand'], icon: ['#4a1c4a', ['crack', '#6a3a6a', '#ffc8f0'], ['note']],
    skill: { cd: 18, mp: 22, desc: '한 음을 끝까지 올려 적 하나에게 {mul}% 피해', fx: { type: 'hit', mul: 24, col: '#ff9ae0' }, up: [{ crit: 0.2 }, { vuln: 0.12, vulnT: 6 }] } },
  'bard-lull': { name: '깊은 밤의 자장가', role: '제압', was: ['stasis'], icon: ['#1c2450', ['moon'], ['notes']],
    skill: { cd: 20, mp: 22, desc: '나른한 가락으로 대상 주변에 {mul}% 피해, {stun}초 동안 재운다', fx: { type: 'aoe', at: 'target', r: 2.8, mul: 12, stun: 2.5, col: '#a8a0ff' }, up: [{ weak: 0.08, weakT: 6 }, { stun: 1 }] } },
  'bard-encore': { name: '앙코르', role: '회복', was: ['spring', 'stone'], buff: '앙콜', icon: ['#5a2438', ['notes'], ['heart']],
    skill: { cd: 22, mp: 18, desc: '박수 소리에 힘을 얻어 최대 체력의 {pct}% 회복', fx: { type: 'heal', pct: 0.26 }, up: [{ guard: 0.2, guardT: 8 }, { pct: 0.1 }] } },
  'bard-body': { name: '오래된 울림통', role: '연주', was: ['oath', 'ember'], icon: ['#4a3018', ['halo', '#ffd890'], ['lute']], text: '연주 효과 {0}%, 최대 체력 {1}% 증가', mods: [['song', 'flat', 0.2, 0.06], ['hp', 'pct', 0.05, 0.02]] },
  'bard-round': { name: '돌림노래', role: '스킬 연발', was: ['echo', 'chain'], icon: ['#24406a', ['cycle', '#9ae4ff'], ['note']], text: T.echo, mods: ECHO },
  'bard-throat': { name: '맑은 목청', role: '마나 · 재사용', was: ['stream'], icon: ['#14405a', ['waves', '#8ad4ff'], ['bell']], text: T.flow, mods: FLOW },
  'bard-stage': { name: '무대의 열기', role: '공격 대신 체력', was: ['glass', 'giant'], icon: ['#5a1c2c', ['flame'], ['notes']], text: T.edge, mods: EDGE },
};
for (const id in RUNES) RUNES[id].cls = id.split('-')[0];
