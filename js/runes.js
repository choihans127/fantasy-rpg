// 각인석의 자료. 직업 계열(CLASSES의 id)마다 8자리: 스킬이 생기는 돌 4, 효과가 붙는 돌 4. 2차 갈래마다 그 갈래에 맞는 돌이 따로 있다
// 모으고 키우는 것은 자리(계열-이름)이고, 그 돌이 무엇이 되는지는 캐릭터의 갈래가 정한다(RUNES의 of: [첫째 갈래, 둘째 갈래]. 고르는 것은 data.js의 runeOf). 2차 전직 전에는 첫째 갈래의 것으로 본다
// 한 자리의 두 돌은 종류(스킬인지 효과인지, 공격 칸인지 버프 칸인지)가 같아야 한다. 다르면 저장된 스킬 칸이 어긋난다(tools/balance.mjs가 확인한다)
// 자료만 두고 다른 모듈을 불러오지 않는다. 칸과 강화의 수치는 data.js의 RUNE, 규칙은 rune.js, 모양은 fine/runes.js와 fine/runes2.js, 화면은 runeui.js
//   skill  각인 스킬: CLASSES의 스킬과 같은 모양이고 스킬 칸에 들어간다. 각인석 레벨이 스킬 레벨이라 3·5레벨에 up이 열린다. 이름은 fine/의 모양 이름과 같다
//   mods   각인 효과: [능력치, 방식, 1레벨의 값, 레벨마다 더하는 값]. text의 {0}은 mods의 첫째 값(%)
//   buff   버프로 쓰거나 방어력을 올리는 스킬의 두 글자 이름(BUFF_SHORT)
//   pose   쓸 때의 캐릭터 동작: down 위에서 내려찍기, spin 한 바퀴 돌기, up 올려 치기, point 앞으로 내밀기, raise 높이 들기, shout 외치거나 연주하기
//   icon   아이콘(js/icons.js의 ICONS와 같은 모양)
// 저장에 자리의 id가 남으니 바꾸지 않는다. 갈래의 특성(CLASSES의 갈래에 붙는 것)과 같은 효과는 넣지 않는다
// 각인 스킬은 갈래의 특성과 맞물린다: 특성이 모아 둔 힘을 세거나 쓰거나 채운다(규칙은 game.js의 mustered, tune, settle). 힘은 기사 반격, 광전사 잃은 체력(가득 10), 암살자 가까운 표식의 수, 사냥꾼 그 적의 집중, 정령술사 나와 있는 정령, 사제 은총의 보호막(가득 10), 성기사 심판의 빛(가득 10), 격투가 연타, 화공 그 적의 색, 음유시인 흐르는 연주
//   센다: need·more 힘이 need 이상이면 more번 더(한 스킬의 타격 수는 둘뿐이어야 미리 그린 그림이 늘지 않는다. up에 n을 함께 두지 않는다) / per 힘 하나마다 피해·회복·공격력이 커지는 비율 / perT 약점이 길어지는 초
//   쓴다: use 1이면 힘을 모두 쓴다. wait는 자동 전투가 기다리는 힘 / blood·bloodUp 체력
//   채운다: fill 힘, fillFoe 맞은 적마다, lightFoe 심판의 빛(가득 찬 것에 대한 비율), combo 한 대마다 연타, sipFoe 맞은 적마다 체력, hitPct 적을 맞힐 때마다 회복, brim 은총을 가득, gain 그 버프가 도는 동안 맞을 때마다
//   바꾼다: marked·markDot 표식이 있는 적에게 피해·지속 피해, mix 다른 원소가 남은 적에게, els 원소가 번갈아, ring 기본 공격에 세 원소, prime 다음에 터지는 융합이나 색, pop 색을 곧바로 터뜨림, ooze 1초마다 스미는 색, farUp 멀리서 쓸수록, judgeUp·twice 심판의 빛을 세게·한 번 더, stay 정령·먹 짐승·연주를 더 머물게, renew 연주를 처음부터, stealth 은신
//   능력치 trait는 특성의 효과를 키운다
const EDGE = [['atk', 'pct', 0.14, 0.04], ['hp', 'pct', -0.1, 0]], GIANT = [['giant', 'flat', 0.12, 0.03]], ECHO = [['echo', 'flat', 0.12, 0.03]], BLAST = [['blast', 'flat', 0.8, 0.2]], REVIVE = [['revive', 'flat', 0.3, 0.1]];
const FLOW = [['mp', 'pct', 0.1, 0.03], ['mpr', 'pct', 0.15, 0.05], ['cdr', 'flat', 0.04, 0.01]];
const T = {
  edge: '공격력 {0}% 증가. 대신 최대 체력 10% 감소', giant: '보스에게 주는 피해 {0}% 증가', echo: '공격 스킬을 쓰면 {0}% 확률로 바로 다시 쓸 수 있음', blast: '적을 쓰러뜨리면 터져서 주변에 {0}% 피해',
  revive: '쓰러질 피해를 받으면 버티고 최대 체력의 {0}%로 되살아남(120초마다)', flow: '최대 마나 {0}%, 마나 회복 {1}% 증가, 재사용 시간 {2}% 감소',
};

const KITS = {
  /* ----- 전사: 기사 ----- */
  'warrior:0': {
    split: { name: '무너지지 않는 방패', role: '강적 하나 · 도발 · 반격', buff: '방벽', icon: ['#3a4458', ['crack', '#2a3040', '#c8d8f0'], ['shield', '#8a94a8', '#dfe8f4']],
      skill: { cd: 18, mp: 22, pose: 'down', desc: '거대한 방패가 떨어져 적 하나에 {mul}% 피해, {taunt}초 동안 자신을 노리게 함. 반격의 힘이 {fill}번 쌓인다', fx: { type: 'hit', mul: 21, taunt: 10, fill: 5, col: '#bcd0f0' }, up: [{ guard: 0.25, guardT: 8 }, { vuln: 0.12, vulnT: 6, ail: 'break' }] } },
    cyclone: { name: '창의 숲', role: '넓은 범위 · 반격', icon: ['#2c3c54', ['spearwood']],
      skill: { cd: 20, mp: 22, pose: 'down', desc: '땅에서 창이 줄지어 솟아 주변에 {mul}% 피해를 {n}번 준다. 반격의 힘이 {need}번 이상 쌓였으면 {more}번 더 솟는다', fx: { type: 'aoe', at: 'self', r: 2.7, mul: 3.5, n: 5, gap: 0.3, need: 5, more: 2, col: '#a8c4f0' }, up: [{ r: 0.4 }, { dot: 0.9, dotT: 5, ail: 'bleed' }] } },
    roar: { name: '대지의 포효', role: '제압 · 반격', icon: ['#5a3a1c', ['golem']],
      skill: { cd: 20, mp: 22, pose: 'shout', desc: '돌 거인의 머리가 솟아 포효해 주변에 {mul}% 피해, {stun}초 기절. 맞은 적 하나마다 반격의 힘이 {fillFoe}번 쌓인다', fx: { type: 'aoe', at: 'self', r: 3, mul: 12, stun: 2.5, fillFoe: 2, col: '#e8b070' }, up: [{ stun: 1 }, { weak: 0.08, weakT: 6, ail: 'fear' }] } },
    heart: { name: '돌 심장', role: '보호막 · 반격', buff: '돌심', icon: ['#4a3a2a', ['wall'], ['heart', '#a8896a', '#e8d0a8']],
      skill: { cd: 20, mp: 16, pose: 'raise', desc: '심장을 돌처럼 굳혀 {dur}초 동안 최대 체력의 {pct}%만큼 피해를 막는다. 그동안 맞을 때마다 반격의 힘이 {gain}번 더 쌓인다', fx: { type: 'shield', by: 'hp', pct: 0.28, dur: 8, gain: 2, col: '#d8b88a' }, up: [{ guard: 0.25, guardT: 8 }, { pct: 0.1 }] } },
    cliff: { name: '방패 너머의 칼', role: '반격 · 방어', icon: ['#34405a', ['shield', '#6a7488', '#bcc8dc'], ['sword']], text: '반격의 힘이 {0}% 더 세지고, 방어력 {1}%, 스킬 피해 {2}% 증가', mods: [['trait', 'flat', 0.2, 0.06], ['def', 'pct', 0.1, 0.03], ['sdmg', 'flat', 0.06, 0.02]] },
    oath: { name: '강철 서약', role: '방어 대신 공격', icon: ['#3a4050', ['halo', '#c8d0e0'], ['shield', '#8a94a8', '#dfe8f4']],
      text: '방어력 {0}%, 최대 체력 {1}% 증가, 맞으면 공격력의 {2}%로 반격. 대신 공격력 8% 감소', mods: [['def', 'pct', 0.15, 0.04], ['hp', 'pct', 0.1, 0.03], ['thorns', 'flat', 0.2, 0.05], ['atk', 'pct', -0.08, 0]] },
    giant: { name: '성문의 파수꾼', role: '보스 · 도발', icon: ['#3a3c4a', ['castle'], ['target']], text: '보스에게 주는 피해 {0}%, 도발 시간 {1}%, 방어력 {2}% 증가', mods: [['giant', 'flat', 0.1, 0.025], ['hold', 'flat', 0.2, 0.05], ['def', 'pct', 0.05, 0.02]] },
    ember: { name: '꺼지지 않는 불씨', role: '생존', icon: ['#3a1810', ['halo', '#ffb45a'], ['flame']], text: T.revive, mods: REVIVE },
  },

  /* ----- 전사: 광전사 ----- */
  'warrior:1': {
    split: { name: '산맥 가르기', role: '강적 하나 · 피', icon: ['#4a3426', ['ridge']],
      skill: { cd: 18, mp: 22, pose: 'down', desc: '산맥을 가르듯 내리쳐 돌산이 솟으며 적 하나에 {mul}% 피해', fx: { type: 'hit', mul: 20, blood: 0.12, bloodUp: 0.45, col: '#ffb45a' }, up: [{ crit: 0.2 }, { vuln: 0.12, vulnT: 6, ail: 'crack' }] } },
    cyclone: { name: '강철 회오리', role: '넓은 범위 · 흡혈', icon: ['#3a4456', ['swirl', '#c8d4e4'], ['axe']],
      skill: { cd: 20, mp: 22, pose: 'spin', desc: '칼바람을 두르고 주변에 {mul}% 피해를 {n}번 주고 준 피해의 {ls}%만큼 체력 회복. 체력이 60% 아래면 {more}번 더 돈다', fx: { type: 'aoe', at: 'self', r: 2.7, mul: 3.5, n: 5, gap: 0.3, ls: 0.02, need: 4, more: 2, col: '#c8d8f0' }, up: [{ r: 0.4 }, { dot: 0.9, dotT: 5, ail: 'bleed' }] } },
    roar: { name: '핏빛 울부짖음', role: '제압 · 피', icon: ['#3a0a12', ['waves', '#ff6a5a'], ['wolf']],
      skill: { cd: 20, mp: 22, pose: 'shout', desc: '피로 된 늑대가 울부짖어 주변에 {mul}% 피해, {stun}초 기절. 맞은 적 하나마다 체력 {sipFoe}%를 되찾는다', fx: { type: 'aoe', at: 'self', r: 3, mul: 10.5, stun: 2, blood: 0.08, bloodUp: 0.35, sipFoe: 0.015, col: '#ff5a4a' }, up: [{ stun: 1 }, { weak: 0.08, weakT: 6, ail: 'fear' }] } },
    heart: { name: '들끓는 심장', role: '공격 강화 · 피', buff: '들끓', icon: ['#3a0a10', ['boilheart']],
      skill: { cd: 24, mp: 16, pose: 'raise', desc: '심장이 들끓어 {dur}초 동안 공격력 {atk}%, 공격 속도 {aspd}% 증가', fx: { type: 'buff', dur: 12, atk: 0.14, aspd: 0.1, blood: 0.1, bloodUp: 0.4, col: '#ff4a3a' }, up: [{ dur: 3 }, { ls: 0.03 }] } },
    cliff: { name: '벼랑 끝의 검', role: '공격 대신 체력', icon: ['#5a1c1c', ['crack', '#3a1414', '#ff7a5a'], ['sword']], text: T.edge, mods: EDGE },
    oath: { name: '피로 쓴 서약', role: '흡혈', icon: ['#4a1018', ['script'], ['drop', '#e0303a', '#ffb0b0']], text: '준 피해의 {0}%만큼 체력 회복, 적을 쓰러뜨리면 체력 {1}% 회복, 최대 체력 {2}% 증가', mods: [['ls', 'flat', 0.012, 0.003], ['killHp', 'flat', 0.01, 0.003], ['hp', 'pct', 0.05, 0.02]] },
    giant: { name: '거인 사냥꾼', role: '보스 · 광기', icon: ['#4a2420', ['skull', '#d8cfb8', '#ff5a5a'], ['target']], text: '보스에게 주는 피해 {0}% 증가, 피의 광기로 커지는 피해가 {1}% 더 커짐', mods: [['giant', 'flat', 0.1, 0.025], ['trait', 'flat', 0.15, 0.05]] },
    ember: { name: '죽음을 비웃는 자', role: '생존 · 공격', icon: ['#2c0c10', ['halo', '#ff5a4a'], ['skull', '#e8dcc0', '#ff3a3a']], text: '쓰러질 피해를 받으면 버티고 최대 체력의 {0}%로 되살아남(120초마다). 공격력 {1}% 증가', mods: [['revive', 'flat', 0.2, 0.05], ['atk', 'pct', 0.05, 0.02]] },
  },

  /* ----- 도적: 암살자 ----- */
  'thief:0': {
    stars: { name: '밤하늘 표창', role: '넓은 범위 · 표식', icon: ['#1c2a50', ['ninjastar', 4, 5, 4], ['ninjastar', 20, 19, 4], ['ninjastar', 12, 12, 9, '#8a98e0']],
      skill: { cd: 20, mp: 22, pose: 'point', desc: '표창이 {n}번 쏟아져 범위 안의 적에게 {mul}% 피해씩. 표식이 있는 적에게는 {marked}% 더 아프다', fx: { type: 'aoe', at: 'target', r: 2.6, mul: 3.8, n: 5, gap: 0.3, marked: 0.25, col: '#a8b8ff' }, up: [{ r: 0.4 }, { dot: 1.5, dotT: 5, ail: 'bleed' }] } },
    heart: { name: '심장 겨누기', role: '강적 하나 · 표식', icon: ['#4a1430', ['stabheart'], ['stabber']],
      skill: { cd: 18, mp: 22, pose: 'point', desc: '칼 한 자루로 심장을 꿰뚫어 {mul}% 피해, 치명타 확률 {crit}% 증가. 다른 적의 표식까지 거두어, 표식 하나마다 피해가 {per}% 커진다', fx: { type: 'hit', mul: 20, crit: 0.25, per: 0.1, use: 1, col: '#ff6a8a' }, up: [{ crit: 0.2 }, { dot: 0.9, dotT: 5, ail: 'bleed' }] } },
    snare: { name: '그림자 손아귀', role: '모아서 제압 · 은신', icon: ['#1c1430', ['darkhands']],
      skill: { cd: 20, mp: 22, pose: 'raise', desc: '그림자로 된 두 손이 적을 움켜 모아 {mul}% 피해, {stun}초 속박. {stealth}초 동안 그림자에 몸을 감춘다. 보스는 끌려오지 않음', fx: { ail: 'bind', type: 'aoe', at: 'target', r: 2.4, pull: 3.8, mul: 13, stun: 2, stealth: 1.5, col: '#8a5af0' }, up: [{ weak: 0.08, weakT: 6, ail: 'fear' }, { stun: 1, ail: 'bind' }] } },
    mist: { name: '독안개 장막', role: '지속 피해 · 표식', icon: ['#1c3c1c', ['skullfog']],
      skill: { cd: 18, mp: 22, pose: 'raise', desc: '해골 모양의 독안개가 퍼져 {mul}% 피해, {dotT}초 동안 초당 {dot}%. 표식이 있는 적에게는 독이 {markDot}% 더 독하다', fx: { ail: 'poison', type: 'aoe', at: 'target', r: 2.5, mul: 9, dot: 2.3, dotT: 6, markDot: 0.5, col: '#8ae05a' }, up: [{ dotT: 2 }, { dot: 0.4, ail: 'poison' }] } },
    grin: { name: '웃는 단검', role: '치명타 · 표식', icon: ['#3a1c3a', ['slash', '#ff9ad0'], ['dagger']], text: '치명타 확률 {0}% 증가, 표식이 있는 적에게 더 커지는 치명타 피해가 {1}% 더 커짐', mods: [['crit', 'flat', 0.06, 0.015], ['trait', 'flat', 0.5, 0.15]] },
    fang: { name: '독 품은 송곳니', role: '중독', icon: ['#24341c', ['poison'], ['fangs']], text: '기본 공격에 3초 동안 초당 공격력 {0}% 독, 지속 피해 {1}% 증가', mods: [['venom', 'flat', 0.25, 0.06], ['dotUp', 'flat', 0.15, 0.05]] },
    chain: { name: '소리 없는 마무리', role: '처치', icon: ['#241c38', ['moon'], ['dagger', '#8a94c8', '#ffffff']], text: '적을 쓰러뜨리면 체력 {0}%와 마나 {1}% 회복, 스킬 피해 {2}% 증가', mods: [['killHp', 'flat', 0.015, 0.005], ['killMp', 'flat', 0.015, 0.005], ['sdmg', 'flat', 0.06, 0.02]] },
    gale: { name: '달그림자 망토', role: '회피 · 치명타', icon: ['#1c2044', ['moon'], ['hood']], text: '회피 확률 {0}%, 치명타 피해 {1}%, 이동 속도 {2}% 증가', mods: [['dodge', 'flat', 0.05, 0.015], ['cdmg', 'flat', 0.1, 0.03], ['spd', 'pct', 0.05, 0.01]] },
  },

  /* ----- 도적: 사냥꾼 ----- */
  'thief:1': {
    stars: { name: '까마귀 떼', role: '넓은 범위 · 집중', icon: ['#5a6a8a', ['crow', -4, -6], ['crow', 3, 5]],
      skill: { cd: 20, mp: 22, pose: 'raise', desc: '길들인 까마귀 떼가 {n}번 내리꽂혀 범위 안의 적에게 {mul}% 피해씩. 집중이 {need}번 이상 쌓인 적이면 {more}번 더 내리꽂힌다', fx: { type: 'aoe', at: 'target', r: 2.6, mul: 3.9, n: 5, gap: 0.3, need: 5, more: 2, col: '#8a9ac8' }, up: [{ r: 0.4 }, { dot: 0.9, dotT: 5, ail: 'bleed' }] } },
    heart: { name: '용 잡는 쇠뇌', role: '강적 하나 · 집중', icon: ['#4a3420', ['ballista']],
      skill: { cd: 18, mp: 22, pose: 'point', desc: '통나무만 한 화살로 적 하나를 꿰뚫어 {mul}% 피해, {stun}초 기절. 쌓인 집중을 모두 실어 하나마다 피해가 {per}% 커진다', fx: { type: 'hit', mul: 20, stun: 1, per: 0.06, use: 1, wait: 6, col: '#e8b868' }, up: [{ crit: 0.2 }, { vuln: 0.12, vulnT: 6, ail: 'break' }] } },
    snare: { name: '거미줄 올가미', role: '모아서 제압 · 집중', icon: ['#3a3454', ['web'], ['spider']],
      skill: { cd: 20, mp: 22, pose: 'raise', desc: '커다란 거미가 내려와 거미줄로 적을 끌어모아 {mul}% 피해, {stun}초 속박. 노린 적에게 집중이 {fill}번 쌓인다. 보스는 끌려오지 않음', fx: { ail: 'bind', type: 'aoe', at: 'target', r: 2.4, pull: 3.8, mul: 13, stun: 2, fill: 5, col: '#d8d4f0' }, up: [{ slow: 4 }, { stun: 1, ail: 'bind' }] } },
    mist: { name: '가시덤불 밭', role: '지속 피해 · 거리', icon: ['#24381c', ['briar']],
      skill: { cd: 18, mp: 22, pose: 'raise', desc: '꽃 핀 가시덤불이 발밑을 뒤덮어 {mul}% 피해, {dotT}초 동안 초당 {dot}% 출혈. {slow}초 동안 느려짐. 멀리서 쓸수록 {farUp}%까지 더 아프다', fx: { ail: 'bleed', type: 'aoe', at: 'target', r: 2.6, mul: 8.5, dot: 2.2, dotT: 6, slow: 3, farUp: 0.3, col: '#9ac85a' }, up: [{ dotT: 2 }, { dot: 0.4, ail: 'bleed' }] } },
    grin: { name: '매의 눈동자', role: '먼 적 · 집중', icon: ['#3a3c1c', ['target'], ['eye', '#ffd04a']], text: '먼 적에게 주는 피해 {0}% 증가, 거리와 집중으로 커지는 피해가 {1}% 더 커짐', mods: [['far', 'flat', 0.08, 0.025], ['trait', 'flat', 0.2, 0.06]] },
    fang: { name: '겹시위', role: '스킬 연발', icon: ['#2c4434', ['cycle', '#a8f0c8'], ['bow']], text: '공격 스킬을 쓰면 {0}% 확률로 바로 다시 쓸 수 있음, 공격 간격 {1}% 감소', mods: [['echo', 'flat', 0.12, 0.03], ['aspd', 'pct', -0.05, -0.01]] },
    chain: { name: '터지는 발자국', role: '무리 사냥', icon: ['#5a2410', ['rays', '#ffb050'], ['boot']], text: T.blast, mods: BLAST },
    gale: { name: '바람 두른 신발', role: '속도 · 회피', icon: ['#1c4a3c', ['wind', '#a8f0c8'], ['boot', '#4a9a7a', '#b8f0d8']], text: '회피 확률 {0}%, 이동 속도 {1}% 증가, 공격 간격 {2}% 감소', mods: [['dodge', 'flat', 0.05, 0.015], ['spd', 'pct', 0.08, 0.02], ['aspd', 'pct', -0.06, -0.015]] },
  },

  /* ----- 마법사: 원소술사 ----- */
  'mage:0': {
    comet: { name: '혜성 소나기', role: '넓은 범위 · 융합', icon: ['#2a1c3a', ['tricomet']],
      skill: { cd: 20, mp: 22, pose: 'raise', desc: '불, 얼음, 번개 혜성이 번갈아 {n}번 떨어져 범위 안의 적에게 {mul}% 피해씩. 떨어질 때마다 원소가 바뀌어 저절로 융합한다', fx: { type: 'aoe', at: 'target', r: 2.6, mul: 3.3, n: 5, gap: 0.3, el: 'fire', els: 1, col: '#ff9a5a' }, up: [{ r: 0.4 }, { dot: 1.5, dotT: 5, ail: 'burn' }] } },
    void: { name: '뇌신의 창', role: '강적 하나 · 융합', icon: ['#2a2058', ['boltspear']],
      skill: { cd: 18, mp: 22, pose: 'down', desc: '번개를 두른 금빛 창이 적 하나에 내리꽂혀 {mul}% 피해. 불이나 얼음이 남은 적이면 {mix}% 더 아프다', fx: { type: 'hit', mul: 20, el: 'bolt', mix: 0.35, col: '#d8b8ff' }, up: [{ crit: 0.2 }, { stun: 1, ail: 'shock' }] } },
    still: { name: '멈춘 시간', role: '제압 · 융합', icon: ['#1c4a6a', ['snow'], ['hourglass', '#bfe8ff']],
      skill: { cd: 20, mp: 22, pose: 'raise', desc: '커다란 시계가 멈추며 대상 주변의 시간을 얼려 {mul}% 피해, {stun}초 빙결. 맞은 적에게 다음에 터지는 원소 융합이 {prime}% 더 세다', fx: { ail: 'freeze', type: 'aoe', at: 'target', r: 2.8, mul: 12, stun: 2.5, el: 'ice', prime: 1, col: '#9ae4ff' }, up: [{ slow: 4 }, { stun: 1, ail: 'freeze' }] } },
    surge: { name: '세 원소의 고리', role: '공격 강화 · 융합', buff: '삼색', icon: ['#2a2444', ['cycle', '#ffe07a'], ['tri']],
      skill: { cd: 28, mp: 18, pose: 'raise', desc: '{dur}초 동안 불, 얼음, 번개의 고리를 두른다. 공격력 {atk}%, 스킬 피해 {sdmg}% 증가. 기본 공격에도 세 원소가 번갈아 실려 융합을 일으킨다', fx: { type: 'buff', dur: 14, atk: 0.14, sdmg: 0.08, ring: 1, col: '#ffd890' }, up: [{ dur: 3 }, { cdr: 0.04 }] } },
    echo: { name: '메아리 주문', role: '스킬 연발', icon: ['#24406a', ['waves', '#9ae4ff'], ['orb', '#5ab4ff']], text: T.echo, mods: ECHO },
    stream: { name: '맑은 물길', role: '마나 · 재사용', icon: ['#14405a', ['cycle', '#5ab4ff'], ['drop', '#5ab4ff', '#e4f6ff']], text: T.flow, mods: FLOW },
    glass: { name: '유리 지팡이', role: '공격 대신 체력', icon: ['#24506a', ['crack', '#2a3c50', '#bfe8ff'], ['staff', '#9ae4ff']], text: T.edge, mods: EDGE },
    spark: { name: '옮겨붙는 불티', role: '무리 사냥 · 융합', icon: ['#5a2410', ['rays', '#ffb050'], ['flame']], text: '적을 쓰러뜨리면 터져서 주변에 {0}% 피해, 원소 융합의 피해 {1}% 증가', mods: [['blast', 'flat', 0.6, 0.15], ['trait', 'flat', 0.35, 0.1]] },
  },

  /* ----- 마법사: 정령술사 ----- */
  'mage:1': {
    comet: { name: '씨앗 소나기', role: '넓은 범위 · 정령', icon: ['#1c4430', ['seeds']],
      skill: { cd: 20, mp: 22, pose: 'raise', desc: '빛나는 씨앗이 {n}번 쏟아져 꽃을 피우며 범위 안의 적에게 {mul}% 피해씩. 정령이 {need} 이상 나와 있으면 {more}번 더 쏟아진다', fx: { type: 'aoe', at: 'target', r: 2.6, mul: 3.5, n: 5, gap: 0.3, need: 3, more: 2, col: '#c8f06a' }, up: [{ r: 0.4 }, { vuln: 0.12, vulnT: 6, ail: 'pollen' }] } },
    void: { name: '어둠의 정령', role: '강적 하나 · 정령', buff: '어둠', icon: ['#1a1030', ['orb', '#3a2470', '#5a3ca0'], ['darkcat']],
      skill: { cd: 18, mp: 22, pose: 'raise', desc: '검은 고양이 모습의 정령이 적 하나를 할퀴어 {mul}% 피해를 주고 {petT}초 동안 함께 싸운다', fx: { type: 'hit', mul: 16, spirit: 'dark', petT: 14, petK: 0.05, col: '#a07aff' }, up: [{ crit: 0.2 }, { dot: 0.9, dotT: 5, ail: 'curse' }] } },
    still: { name: '산거북의 걸음', role: '제압 · 정령', icon: ['#4a5a34', ['tortoise']],
      skill: { cd: 20, mp: 22, pose: 'down', desc: '산만 한 거북 정령이 발을 굴러 대상 주변에 {mul}% 피해, {stun}초 기절. 나와 있는 정령이 힘을 보태 하나마다 피해가 {per}% 커진다', fx: { type: 'aoe', at: 'target', r: 2.8, mul: 10.5, stun: 2.5, per: 0.08, col: '#d8b868' }, up: [{ slow: 4 }, { stun: 1 }] } },
    surge: { name: '빛의 정령', role: '공격 강화 · 정령', buff: '빛살', icon: ['#4a4020', ['rays'], ['stag']],
      skill: { cd: 30, mp: 18, pose: 'raise', desc: '{dur}초 동안 사슴 모습의 빛의 정령을 부른다. 공격력 {atk}%, 공격 속도 {aspd}%를 올려 주고 {mul}% 피해로 싸운다. 이미 나와 있는 정령은 {stay}초 더 머문다', fx: { type: 'summon', spirit: 'light', dur: 12, mul: 0.6, atk: 0.18, aspd: 0.08, stay: 4, col: '#ffe89a' }, up: [{ dur: 3 }, { crit: 0.05 }] } },
    echo: { name: '정령왕의 인장', role: '정령', icon: ['#1c4a44', ['ring', '#8affd8'], ['crown']], text: '정령이 주는 피해 {0}%, 공격력 {1}% 증가', mods: [['pet', 'flat', 0.25, 0.08], ['atk', 'pct', 0.06, 0.02]] },
    stream: { name: '이슬 맺힌 잎', role: '마나 · 체력', icon: ['#1c4a3c', ['leaf'], ['drop', '#5ab4ff', '#e4f6ff']], text: '최대 마나 {0}%, 마나 회복 {1}%, 최대 체력 {2}% 증가, 재사용 시간 {3}% 감소', mods: [['mp', 'pct', 0.1, 0.03], ['mpr', 'pct', 0.15, 0.05], ['hp', 'pct', 0.06, 0.02], ['cdr', 'flat', 0.03, 0.01]] },
    glass: { name: '고목의 심장', role: '생존', icon: ['#3a2c1c', ['tree'], ['heart', '#8ae05a', '#e4ffc0']], text: T.revive, mods: REVIVE },
    spark: { name: '사냥 나선 정령들', role: '보스 · 정령', icon: ['#24383a', ['claws'], ['antler']], text: '보스에게 주는 피해 {0}%, 정령이 주는 피해 {1}% 증가', mods: [['giant', 'flat', 0.08, 0.02], ['pet', 'flat', 0.15, 0.04]] },
  },

  /* ----- 성직자: 사제 ----- */
  'cleric:0': {
    lances: { name: '빛의 창비', role: '넓은 범위 · 은총', icon: ['#5a4a24', ['lightrain']],
      skill: { cd: 20, mp: 22, pose: 'raise', desc: '빛으로 된 창이 {n}번 쏟아져 범위 안의 적에게 {mul}% 피해씩. 적을 맞힐 때마다 체력 {hitPct}%가 차고, 넘치면 은총의 보호막이 된다', fx: { type: 'aoe', at: 'target', r: 2.6, mul: 3.6, n: 5, gap: 0.3, hitPct: 0.012, col: '#fff0a8' }, up: [{ r: 0.4 }, { dot: 1.5, dotT: 5, ail: 'holy' }] } },
    stake: { name: '천사의 눈물', role: '강적 하나 · 은총', icon: ['#2c4a7a', ['wings'], ['drop', '#a8d8ff', '#ffffff']],
      skill: { cd: 18, mp: 22, pose: 'raise', desc: '하늘에서 떨어진 눈물이 적 하나를 적셔 {mul}% 피해, {vulnT}초 동안 받는 피해 {vuln}% 증가. 은총의 보호막을 모두 담아, 가득 찼으면 피해가 50% 커진다', fx: { type: 'hit', mul: 21.5, vuln: 0.08, vulnT: 6, per: 0.05, use: 1, col: '#a8d8ff' }, up: [{ crit: 0.2 }, { vuln: 0.05 }] } },
    bell: { name: '감싸는 날개', role: '제압 · 은총', icon: ['#4a5a8a', ['halo', '#ffffff'], ['wings', '#e4ecff', '#ffffff']],
      skill: { cd: 20, mp: 22, pose: 'raise', desc: '커다란 날개가 대상 주변을 덮어 {mul}% 피해, {stun}초 기절. 체력 {pct}% 회복. 은총의 보호막이 가득 찼으면 회복과 피해가 30% 커진다', fx: { type: 'aoe', at: 'target', r: 2.8, mul: 10.5, stun: 2.2, pct: 0.08, per: 0.03, col: '#e4ecff' }, up: [{ slow: 4 }, { stun: 1 }] } },
    spring: { name: '생명의 샘', role: '회복 · 은총', buff: '생명', icon: ['#1c4a44', ['fountain']],
      skill: { cd: 22, mp: 18, pose: 'raise', desc: '맑은 샘이 솟아 최대 체력의 {pct}% 회복. 은총의 보호막이 가득 찬다', fx: { type: 'heal', pct: 0.24, brim: 1 }, up: [{ guard: 0.2, guardT: 8 }, { pct: 0.1 }] } },
    seal: { name: '되풀이되는 기적', role: '스킬 연발', icon: ['#3a4a7a', ['cycle', '#fff2c8'], ['cross']], text: T.echo, mods: ECHO },
    oath: { name: '나누는 손길', role: '동료 · 체력', icon: ['#5a3a3c', ['hands'], ['plus']], text: '동료에게 가는 치유·보호막·강화 {0}%, 최대 체력 {1}%, 공격력 {2}% 증가', mods: [['aid', 'flat', 0.15, 0.05], ['hp', 'pct', 0.08, 0.025], ['atk', 'pct', 0.04, 0.01]] },
    dawn: { name: '두 번째 새벽', role: '생존', icon: ['#4a3020', ['rays', '#ffd890'], ['wings']], text: T.revive, mods: REVIVE },
    grail: { name: '넘치는 성배', role: '회복 · 은총', icon: ['#2c3c6a', ['halo', '#ffe88a'], ['cup']], text: '회복량 {0}% 증가, 은총의 보호막으로 커지는 피해가 {1}% 더 커짐, 재사용 시간 {2}% 감소', mods: [['heal', 'pct', 0.15, 0.05], ['trait', 'flat', 0.3, 0.1], ['cdr', 'flat', 0.05, 0.015]] },
  },

  /* ----- 성직자: 성기사 ----- */
  'cleric:1': {
    lances: { name: '빛의 망치질', role: '넓은 범위 · 도발 · 심판', icon: ['#5a4014', ['lighthammer']],
      skill: { cd: 20, mp: 22, pose: 'down', desc: '빛으로 된 망치가 주변을 {n}번 내리쳐 {mul}% 피해씩, {taunt}초 동안 자신을 노리게 함. 맞은 적 하나마다 심판의 빛이 {lightFoe}%씩 모인다', fx: { type: 'aoe', at: 'self', r: 2.7, mul: 3.4, n: 5, gap: 0.3, taunt: 8, lightFoe: 0.02, col: '#ffe08a' }, up: [{ r: 0.4 }, { vuln: 0.12, vulnT: 6, ail: 'break' }] } },
    stake: { name: '단죄의 말뚝', role: '강적 하나 · 심판', icon: ['#5a3414', ['stake']],
      skill: { cd: 18, mp: 22, pose: 'down', desc: '사슬 달린 말뚝이 하늘에서 떨어져 적 하나에 박혀 {mul}% 피해. 뒤따르는 심판의 빛이 {judgeUp}% 더 세다', fx: { type: 'hit', mul: 22, judgeUp: 0.6, col: '#ffd65a' }, up: [{ crit: 0.2 }, { vuln: 0.12, vulnT: 6, ail: 'brand' }] } },
    bell: { name: '맹세의 종', role: '제압 · 심판', icon: ['#4a3c14', ['bell']],
      skill: { cd: 20, mp: 22, pose: 'down', desc: '큰 종이 울려 대상 주변에 {mul}% 피해, {stun}초 기절. 심판의 빛이 {twice}%의 힘으로 한 번 더 떨어진다', fx: { type: 'aoe', at: 'target', r: 2.8, mul: 12, stun: 2.5, twice: 0.5, col: '#ffe08a' }, up: [{ stun: 1 }, { weak: 0.08, weakT: 6, ail: 'deaf' }] } },
    spring: { name: '빛의 성채', role: '보호막 · 심판', buff: '성채', icon: ['#4a5a8a', ['citadel']],
      skill: { cd: 20, mp: 16, pose: 'raise', desc: '{dur}초 동안 최대 체력의 {pct}%만큼 피해를 막는 빛의 성을 세운다. 그동안 맞으면 심판의 빛이 두 배로 모인다', fx: { type: 'shield', by: 'hp', pct: 0.28, dur: 8, gain: 1, col: '#ffe8a8' }, up: [{ guard: 0.25, guardT: 8 }, { pct: 0.1 }] } },
    seal: { name: '성전의 문장', role: '보스 · 심판', icon: ['#5a2424', ['target'], ['cross']], text: '보스에게 주는 피해 {0}%, 심판의 빛 피해 {1}% 증가', mods: [['giant', 'flat', 0.1, 0.025], ['trait', 'flat', 0.25, 0.08]] },
    oath: { name: '순례자의 맹세', role: '방어 대신 공격', icon: ['#3a4050', ['halo', '#ffe88a'], ['shield', '#c8c0a8', '#ffffff']],
      text: '방어력 {0}%, 최대 체력 {1}% 증가. 대신 공격력 6% 감소', mods: [['def', 'pct', 0.15, 0.04], ['hp', 'pct', 0.1, 0.03], ['atk', 'pct', -0.06, 0]] },
    dawn: { name: '무릎 꿇지 않는 기사', role: '생존 · 방어', icon: ['#4a3c24', ['banner'], ['helmet']], text: '쓰러질 피해를 받으면 버티고 최대 체력의 {0}%로 되살아남(120초마다). 방어력 {1}% 증가', mods: [['revive', 'flat', 0.25, 0.08], ['def', 'pct', 0.06, 0.02]] },
    grail: { name: '불타는 신념', role: '스킬 · 반격', icon: ['#5a2c10', ['flame'], ['cross']], text: '스킬 피해 {0}% 증가, 맞으면 공격력의 {1}%로 반격, 준 피해의 {2}%만큼 체력 회복', mods: [['sdmg', 'flat', 0.09, 0.025], ['thorns', 'flat', 0.2, 0.05], ['ls', 'flat', 0.006, 0.002]] },
  },

  /* ----- 격투가: 권사 ----- */
  'fighter:0': {
    fists: { name: '천 겹 주먹', role: '강적 하나', icon: ['#6a2418', ['speed', '#ffb060'], ['fist']],
      skill: { cd: 18, mp: 22, pose: 'point', desc: '눈에 보이지 않는 주먹으로 {mul}% 피해를 {n}번. 연타가 가득 쌓인다', fx: { type: 'hit', mul: 1.9, n: 12, col: '#ffb060' }, up: [{ crit: 0.2 }, { dot: 0.9, dotT: 5, ail: 'wound' }] } },
    coil: { name: '용틀임 차기', role: '넓은 범위 · 연타', icon: ['#1c4a48', ['dragontail'], ['kick']],
      skill: { cd: 20, mp: 22, pose: 'spin', desc: '용이 몸을 틀듯 돌려 차 주변에 {mul}% 피해를 {n}번 준다. 연타가 {need}번 이상 쌓였으면 {more}번 더 찬다(연타는 남는다)', fx: { type: 'aoe', at: 'self', r: 2.7, mul: 3.3, n: 5, gap: 0.25, need: 6, more: 2, col: '#5ad8c0' }, up: [{ r: 0.4 }, { dot: 0.9, dotT: 5, ail: 'wound' }] } },
    burst: { name: '기혈 폭발', role: '연타 터뜨리기', icon: ['#4a140c', ['boilblood']],
      skill: { cd: 20, mp: 22, pose: 'shout', desc: '끓어오른 기혈을 터뜨려 대상 주변에 {mul}% 피해. 쌓인 연타를 모두 써서 하나마다 피해 +{burst}%', fx: { type: 'aoe', at: 'target', r: 2.4, mul: 7, burst: 0.12, col: '#ff8a4a' }, up: [{ burst: 0.03 }, { dot: 0.9, dotT: 5, ail: 'wound' }] } },
    mount: { name: '산 같은 몸', role: '보호막 · 연타', buff: '산몸', icon: ['#5a7a9a', ['mountain']],
      skill: { cd: 20, mp: 16, pose: 'raise', desc: '산처럼 버티고 서서 {dur}초 동안 최대 체력의 {pct}%만큼 피해를 막는다. 쌓인 연타 하나마다 {per}% 두꺼워진다(연타는 남는다)', fx: { type: 'shield', by: 'hp', pct: 0.24, dur: 8, per: 0.04, col: '#e8b878' }, up: [{ guard: 0.25, guardT: 8 }, { pct: 0.1 }] } },
    breath: { name: '이어 쉬는 숨', role: '연타', icon: ['#1c3c5a', ['cycle', '#8ad4ff'], ['fist']], text: '연타를 터뜨려도 {0}%가 남음, 재사용 시간 {1}% 감소', mods: [['keep', 'flat', 0.3, 0.1], ['cdr', 'flat', 0.03, 0.01]] },
    warm: { name: '데워진 피', role: '흡수', icon: ['#5a1c24', ['drop', '#e0404a', '#ffb0b0'], ['up']], text: '준 피해의 {0}%만큼 체력 회복, 최대 체력 {1}% 증가', mods: [['ls', 'flat', 0.012, 0.003], ['hp', 'pct', 0.06, 0.02]] },
    giant: { name: '거인 넘어뜨리기', role: '보스', icon: ['#4a2420', ['skull', '#d8cfb8', '#ff5a5a'], ['palm']], text: T.giant, mods: GIANT },
    bare: { name: '맨주먹의 고집', role: '공격 대신 체력', icon: ['#5a3a1c', ['crack', '#3a2414', '#ffb060'], ['punch']], text: T.edge, mods: EDGE },
  },

  /* ----- 격투가: 기공사 ----- */
  'fighter:1': {
    fists: { name: '하늘을 덮는 손바닥', role: '강적 하나 · 연타', icon: ['#1c3c5a', ['rays', '#8ad4ff'], ['palm']],
      skill: { cd: 18, mp: 22, pose: 'down', desc: '기운으로 빚은 거대한 손바닥이 적 하나를 {n}번 내리눌러 {mul}% 피해씩. 누를 때마다 연타가 {combo}번 더 쌓인다', fx: { type: 'hit', mul: 7.4, n: 3, combo: 2, col: '#8ad4ff' }, up: [{ crit: 0.2 }, { vuln: 0.12, vulnT: 6, ail: 'crush' }] } },
    coil: { name: '학의 춤', role: '넓은 범위 · 회복', icon: ['#3c5a7a', ['swirl', '#8ac0d8'], ['crane']],
      skill: { cd: 20, mp: 22, pose: 'spin', desc: '기운으로 된 학들이 원을 그리며 날아 주변에 {mul}% 피해를 {n}번 준다. 적을 맞힐 때마다 기운을 물어 와 체력 {hitPct}% 회복', fx: { type: 'aoe', at: 'self', r: 2.7, mul: 3.5, n: 5, gap: 0.3, hitPct: 0.01, col: '#d8f0ff' }, up: [{ r: 0.4 }, { dot: 1.5, dotT: 5, ail: 'bleed' }] } },
    burst: { name: '단전 열기', role: '연타 터뜨리기', icon: ['#24305a', ['lotus']],
      skill: { cd: 20, mp: 22, pose: 'down', desc: '단전에 모은 기운이 연꽃처럼 피어나 대상 주변에 {mul}% 피해, 체력 {pct}% 회복. 쌓인 연타를 모두 써서 하나마다 +{burst}%', fx: { type: 'aoe', at: 'target', r: 2.5, mul: 6.6, pct: 0.06, burst: 0.12, col: '#b0a0ff' }, up: [{ burst: 0.03 }, { vuln: 0.12, vulnT: 6, ail: 'pollen' }] } },
    mount: { name: '고요한 물거울', role: '보호막 · 연타', buff: '거울', icon: ['#1c3c5a', ['watermirror']],
      skill: { cd: 20, mp: 16, pose: 'raise', desc: '{dur}초 동안 최대 체력의 {pct}%만큼 피해를 막는 물거울을 띄운다. 그동안 연타가 식지 않고, 맞을 때마다 {gain}번 쌓인다', fx: { type: 'shield', by: 'hp', pct: 0.28, dur: 8, gain: 2, col: '#8ae0ff' }, up: [{ guard: 0.25, guardT: 8 }, { pct: 0.1 }] } },
    breath: { name: '고인 기운', role: '연타 · 마나', icon: ['#1c4a5a', ['ring', '#8affe0'], ['orb', '#4ad8c0', '#ffffff']], text: '연타를 터뜨려도 {0}%가 남음, 마나 회복 {1}%, 스킬 피해 {2}% 증가', mods: [['keep', 'flat', 0.25, 0.08], ['mpr', 'pct', 0.15, 0.05], ['sdmg', 'flat', 0.04, 0.01]] },
    warm: { name: '되도는 숨', role: '회복', icon: ['#24504a', ['cycle', '#a8ffd8'], ['heart', '#4ad89a', '#e4fff0']], text: '회복량 {0}%, 최대 체력 {1}% 증가, 초당 체력 {2}% 회복', mods: [['heal', 'pct', 0.15, 0.05], ['hp', 'pct', 0.08, 0.025], ['regen', 'flat', 0.004, 0.001]] },
    giant: { name: '멀리 닿는 기운', role: '먼 적', icon: ['#2c3c6a', ['waves', '#a8c8ff'], ['palm']], text: '먼 적에게 주는 피해 {0}%, 치명타 확률 {1}% 증가', mods: [['far', 'flat', 0.1, 0.03], ['crit', 'flat', 0.06, 0.015]] },
    bare: { name: '비운 마음', role: '스킬 · 재사용', icon: ['#34405a', ['halo', '#e4f4ff'], ['taiji']], text: '스킬 피해 {0}% 증가, 재사용 시간 {1}% 감소', mods: [['sdmg', 'flat', 0.08, 0.025], ['cdr', 'flat', 0.04, 0.01]] },
  },

  /* ----- 화공: 채색사 ----- */
  'painter:0': {
    rain: { name: '물감 폭죽', role: '넓은 범위 · 색', icon: ['#1c1a40', ['paintrocket']],
      skill: { cd: 20, mp: 22, pose: 'up', desc: '물감이 든 폭죽이 {n}번 터져 {mul}% 피해씩. 맞을 때마다 색이 쌓인다', fx: { type: 'aoe', at: 'target', r: 2.6, mul: 3.9, n: 5, gap: 0.3, paint: 1, col: '#ff8ac0' }, up: [{ r: 0.4 }, { dot: 1.5, dotT: 5, ail: 'burn' }] } },
    dot: { name: '쏟아진 팔레트', role: '강적 하나 · 색', icon: ['#5a3a6a', ['splat', '#4ac0e0', '#c8f4ff'], ['palette']],
      skill: { cd: 18, mp: 22, pose: 'down', desc: '커다란 팔레트가 떨어져 {mul}% 피해. 적에게 쌓여 있던 색 하나마다 {per}% 더 아프고, 네 색이 한꺼번에 더 쌓인다', fx: { type: 'hit', mul: 22, paint: 4, per: 0.08, col: '#ffb04a' }, up: [{ crit: 0.2 }, { dot: 0.9, dotT: 5, ail: 'smear' }] } },
    scroll: { name: '액자 속 세상', role: '모아서 제압 · 색', icon: ['#3a2c5a', ['frame']],
      skill: { cd: 20, mp: 22, pose: 'spin', desc: '금빛 액자가 적을 그림 속으로 끌어모아 {mul}% 피해, {stun}초 속박. 갇힌 적에게 다음에 터지는 색이 {prime}% 더 세다. 보스는 끌려오지 않음', fx: { ail: 'bind', type: 'aoe', at: 'target', r: 2.4, pull: 3.8, mul: 12, stun: 2, paint: 2, prime: 0.6, col: '#ffd87a' }, up: [{ slow: 4 }, { stun: 1, ail: 'bind' }] } },
    screen: { name: '열두 폭 병풍', role: '보호막 · 색', buff: '병풍', icon: ['#5a3020', ['folding']],
      skill: { cd: 20, mp: 16, pose: 'raise', desc: '{dur}초 동안 최대 체력의 {pct}%만큼 피해를 막는 병풍을 두른다. 그동안 나를 때린 적에게 색이 {gain}번 쌓인다', fx: { type: 'shield', by: 'hp', pct: 0.28, dur: 8, gain: 1, col: '#e0b878' }, up: [{ guard: 0.25, guardT: 8 }, { pct: 0.1 }] } },
    well: { name: '마르지 않는 물감통', role: '색 · 재사용', icon: ['#3a5a6a', ['cycle', '#ffd04a'], ['pot']], text: '색이 터지는 피해 {0}% 증가, 재사용 시간 {1}% 감소', mods: [['paint', 'flat', 0.4, 0.1], ['cdr', 'flat', 0.03, 0.01]] },
    spread: { name: '흩날리는 꽃가루', role: '먼 적', icon: ['#5a3a54', ['wind', '#ffd0e8'], ['flowers']], text: '먼 적에게 주는 피해 {0}%, 스킬 피해 {1}% 증가', mods: [['far', 'flat', 0.1, 0.03], ['sdmg', 'flat', 0.06, 0.02]] },
    again: { name: '덧그리기', role: '스킬 연발', icon: ['#3a5a4a', ['swirl', '#a8f0c8'], ['brush']], text: T.echo, mods: ECHO },
    stamp: { name: '벽화의 꿈', role: '보스 · 색', icon: ['#4a3c5a', ['wall'], ['rainbow']], text: '보스에게 주는 피해 {0}%, 색이 터지는 피해 {1}% 증가', mods: [['giant', 'flat', 0.09, 0.025], ['paint', 'flat', 0.15, 0.05]] },
  },

  /* ----- 화공: 묵객 ----- */
  'painter:1': {
    rain: { name: '먹비', role: '넓은 범위 · 색', icon: ['#d8d0c0', ['inkdrops'], ['inkcloud']],
      skill: { cd: 20, mp: 22, pose: 'up', desc: '먹빛 비가 {n}번 쏟아져 {mul}% 피해씩. 맞을 때마다 색이 쌓인다', fx: { type: 'aoe', at: 'target', r: 2.6, mul: 3.9, n: 5, gap: 0.3, paint: 1, col: '#7a74a8' }, up: [{ r: 0.4 }, { dot: 1.5, dotT: 5, ail: 'ink' }] } },
    dot: { name: '혼을 담은 한 점', role: '강적 하나 · 색', icon: ['#e8e0d0', ['splat', '#d8402a', '#ff8a6a'], ['brush']],
      skill: { cd: 18, mp: 22, pose: 'down', desc: '붓끝에 온 힘을 모아 {mul}% 피해. 색이 단번에 가득 차 곧바로 터지고, 그 피해가 {prime}% 더 세다', fx: { type: 'hit', mul: 23, paint: 4, pop: 1, prime: 0.5, col: '#ff6a4a' }, up: [{ crit: 0.2 }, { dot: 0.9, dotT: 5, ail: 'ink' }] } },
    scroll: { name: '두루마리 감옥', role: '모아서 제압 · 먹 짐승', icon: ['#4a3a24', ['scroll']],
      skill: { cd: 20, mp: 22, pose: 'spin', desc: '펼친 두루마리가 적을 끌어모아 {mul}% 피해, {stun}초 속박. 먹으로 그린 짐승들이 {stay}초 더 머문다. 보스는 끌려오지 않음', fx: { ail: 'bind', type: 'aoe', at: 'target', r: 2.4, pull: 3.8, mul: 13, stun: 2, paint: 2, stay: 4, col: '#e8d8b0' }, up: [{ slow: 4 }, { stun: 1, ail: 'bind' }] } },
    screen: { name: '먹구름 도포', role: '보호막 · 색', buff: '도포', icon: ['#c8c0b0', ['cloudrobe']],
      skill: { cd: 20, mp: 16, pose: 'raise', desc: '{dur}초 동안 최대 체력의 {pct}%만큼 피해를 막는 먹구름을 걸친다. 그동안 가까운 적에게 1초마다 색이 {ooze}번 스민다', fx: { type: 'shield', by: 'hp', pct: 0.28, dur: 8, ooze: 1, col: '#8a90b8' }, up: [{ guard: 0.25, guardT: 8 }, { pct: 0.1 }] } },
    well: { name: '깊은 먹샘', role: '색 · 마나', icon: ['#2c2a3c', ['cycle', '#a8a0d0'], ['inkstone']], text: '색이 터지는 피해 {0}%, 최대 마나 {1}% 증가', mods: [['paint', 'flat', 0.45, 0.12], ['mp', 'pct', 0.1, 0.03]] },
    spread: { name: '번지는 먹물', role: '무리 사냥', icon: ['#d0c8d8', ['ink'], ['splat', '#4a4460', '#8a84b0']], text: T.blast, mods: BLAST },
    again: { name: '서늘한 붓끝', role: '치명타', icon: ['#d0d4dc', ['slash', '#4a5a8a'], ['brush']], text: '치명타 확률 {0}%, 치명타 피해 {1}% 증가', mods: [['crit', 'flat', 0.06, 0.015], ['cdmg', 'flat', 0.14, 0.05]] },
    stamp: { name: '붉은 낙관', role: '보스', icon: ['#e0d4c0', ['wall'], ['target']], text: T.giant, mods: GIANT },
  },

  /* ----- 음유시인: 군악사 ----- */
  'bard:0': {
    storm: { name: '폭풍 서곡', role: '넓은 범위 · 연주', icon: ['#243058', ['tornado']],
      skill: { cd: 20, mp: 22, pose: 'shout', desc: '오선이 회오리처럼 몰아쳐 {n}번 덮친다. 범위 안의 적에게 {mul}% 피해씩. 연주가 {need} 이상 흐르면 {more}번 더 덮친다', fx: { type: 'aoe', at: 'target', r: 2.6, mul: 3.2, n: 5, gap: 0.3, need: 2, more: 2, col: '#8ab8ff' }, up: [{ r: 0.4 }, { dot: 0.9, dotT: 5, ail: 'echo' }] } },
    pierce: { name: '유리를 깨는 고음', role: '강적 하나 · 연주', icon: ['#4a1c4a', ['goblet']],
      skill: { cd: 18, mp: 22, pose: 'shout', desc: '유리잔이 깨질 만큼 높은 음으로 적 하나에게 {mul}% 피해. 흐르는 연주 하나마다 {per}% 더 크게 울린다', fx: { type: 'hit', mul: 21, per: 0.06, col: '#ff9ae0' }, up: [{ crit: 0.2 }, { vuln: 0.12, vulnT: 6, ail: 'crack' }] } },
    lull: { name: '하늘을 울리는 징', role: '제압 · 연주', icon: ['#5a3410', ['gong']],
      skill: { cd: 20, mp: 22, pose: 'shout', desc: '큰 징을 쳐서 대상 주변에 {mul}% 피해, {stun}초 기절. 흐르는 연주가 {stay}초 더 이어진다', fx: { type: 'aoe', at: 'target', r: 2.8, mul: 12, stun: 2.5, stay: 3, col: '#ffc05a' }, up: [{ stun: 1 }, { weak: 0.08, weakT: 6, ail: 'deaf' }] } },
    encore: { name: '횃불 행진', role: '공격 강화 · 연주', buff: '횃불', icon: ['#4a1c10', ['smalltorch'], ['torch']],
      skill: { cd: 24, mp: 18, pose: 'raise', desc: '{dur}초 동안 횃불을 두르고 행진한다. 공격력 {atk}%, 공격 속도 {aspd}% 증가. 흐르는 연주 하나마다 오르는 공격력이 {per}% 커진다', fx: { type: 'buff', dur: 12, atk: 0.16, aspd: 0.08, per: 0.08, col: '#ff9a4a' }, up: [{ dur: 3 }, { guard: 0.2, guardT: 8 }] } },
    body: { name: '낡은 지휘봉', role: '연주 · 공격', icon: ['#5a3a24', ['score', '#ffe8c0'], ['baton']], text: '연주 효과 {0}%, 스킬 피해 {1}% 증가', mods: [['song', 'flat', 0.15, 0.05], ['sdmg', 'flat', 0.05, 0.015]] },
    round: { name: '돌림노래', role: '스킬 연발', icon: ['#24406a', ['cycle', '#9ae4ff'], ['note']], text: T.echo, mods: ECHO },
    throat: { name: '박자를 타는 발', role: '속도 · 재사용', icon: ['#4a3a1c', ['notes'], ['boot']], text: '공격 간격 {0}%, 재사용 시간 {1}% 감소, 이동 속도 {2}% 증가', mods: [['aspd', 'pct', -0.06, -0.015], ['cdr', 'flat', 0.04, 0.01], ['spd', 'pct', 0.06, 0.015]] },
    stage: { name: '무대의 열기', role: '공격 대신 체력', icon: ['#5a1c2c', ['flame'], ['notes']], text: T.edge, mods: EDGE },
  },

  /* ----- 음유시인: 현악사 ----- */
  'bard:1': {
    storm: { name: '달맞이꽃 노래', role: '넓은 범위 · 연주', icon: ['#24305a', ['moonbloom']],
      skill: { cd: 20, mp: 22, pose: 'shout', desc: '달빛을 머금은 꽃이 {n}번 피어 범위 안의 적에게 {mul}% 피해씩. 체력 {pct}% 회복. 흐르는 연주 하나마다 피해와 회복이 {per}% 커진다', fx: { type: 'aoe', at: 'target', r: 2.6, mul: 3, n: 5, gap: 0.3, pct: 0.07, per: 0.06, col: '#fff0a8' }, up: [{ r: 0.4 }, { vuln: 0.12, vulnT: 6, ail: 'pollen' }] } },
    pierce: { name: '은빛 소리굽쇠', role: '강적 하나 · 연주', icon: ['#2c3a5a', ['tuningfork']],
      skill: { cd: 18, mp: 22, pose: 'down', desc: '거대한 소리굽쇠가 적 하나를 울려 {mul}% 피해, {vulnT}초 동안 받는 피해 {vuln}% 증가. 흐르는 연주 하나마다 {perT}초 더 울린다', fx: { type: 'hit', mul: 22, vuln: 0.08, vulnT: 5, perT: 1, col: '#dfe8f4' }, up: [{ crit: 0.2 }, { dot: 0.9, dotT: 5, ail: 'echo' }] } },
    lull: { name: '깊은 밤의 자장가', role: '제압 · 연주', icon: ['#1c2450', ['nightcap']],
      skill: { cd: 20, mp: 22, pose: 'shout', desc: '졸린 달이 떠서 대상 주변에 {mul}% 피해, {stun}초 동안 재운다. 흐르는 연주가 {stay}초 더 이어진다', fx: { ail: 'sleep', type: 'aoe', at: 'target', r: 2.8, mul: 12, stun: 2.5, stay: 3, col: '#a8a0ff' }, up: [{ weak: 0.08, weakT: 6 }, { stun: 1, ail: 'sleep' }] } },
    encore: { name: '앙코르', role: '회복 · 연주', buff: '앙콜', icon: ['#5a2438', ['curtain'], ['note', '#ffe07a']],
      skill: { cd: 22, mp: 18, pose: 'raise', desc: '막이 다시 오르고 박수가 쏟아져 최대 체력의 {pct}% 회복. 흐르는 연주가 모두 처음부터 다시 이어진다', fx: { type: 'heal', pct: 0.26, renew: 1 }, up: [{ guard: 0.2, guardT: 8 }, { pct: 0.1 }] } },
    body: { name: '오래된 울림통', role: '연주', icon: ['#4a3018', ['halo', '#ffd890'], ['lute']], text: '연주 효과 {0}%, 최대 체력 {1}% 증가', mods: [['song', 'flat', 0.2, 0.06], ['hp', 'pct', 0.05, 0.02]] },
    round: { name: '이어 부르는 목소리', role: '동료 · 회복', icon: ['#3a4a6a', ['notes'], ['hands']], text: '동료에게 가는 치유·보호막·강화 {0}%, 회복량 {1}%, 공격력 {2}% 증가', mods: [['aid', 'flat', 0.15, 0.05], ['heal', 'pct', 0.1, 0.03], ['atk', 'pct', 0.04, 0.01]] },
    throat: { name: '맑은 목청', role: '마나 · 재사용', icon: ['#14405a', ['waves', '#8ad4ff'], ['bell']], text: T.flow, mods: FLOW },
    stage: { name: '다시 오르는 막', role: '생존', icon: ['#5a1c2c', ['halo', '#ffe88a'], ['harp']], text: T.revive, mods: REVIVE },
  },
};
// 모든 직업이 같은 돌을 쓰던 때의 돌이 어느 자리로 바뀌는지(save.js의 23 → 24). 적지 않은 것은 rune.js의 convert가 남는 돌로 정한다
const WAS = {
  'warrior-split': ['abyss'], 'warrior-cyclone': ['starfall', 'vines'], 'warrior-roar': ['stasis'], 'warrior-heart': ['stone', 'spring', 'brand'], 'warrior-cliff': ['glass'], 'warrior-oath': ['oath'], 'warrior-giant': ['giant', 'echo', 'chain'], 'warrior-ember': ['ember', 'stream'],
  'thief-stars': ['starfall'], 'thief-heart': ['abyss'], 'thief-snare': ['stasis', 'stone', 'spring'], 'thief-mist': ['vines', 'brand'], 'thief-grin': ['glass', 'giant'], 'thief-fang': ['echo'], 'thief-chain': ['chain'], 'thief-gale': ['oath', 'ember', 'stream'],
  'mage-comet': ['starfall', 'vines'], 'mage-void': ['abyss'], 'mage-still': ['stasis'], 'mage-surge': ['brand', 'stone', 'spring'], 'mage-echo': ['echo', 'giant'], 'mage-stream': ['stream', 'oath'], 'mage-glass': ['glass', 'ember'], 'mage-spark': ['chain'],
  'cleric-lances': ['starfall', 'vines'], 'cleric-stake': ['abyss', 'brand'], 'cleric-bell': ['stasis'], 'cleric-spring': ['spring', 'stone'], 'cleric-seal': ['giant', 'glass', 'echo', 'chain'], 'cleric-oath': ['oath'], 'cleric-dawn': ['ember'], 'cleric-grail': ['stream'],
  'fighter-fists': ['abyss'], 'fighter-coil': ['starfall', 'vines'], 'fighter-burst': ['stasis', 'brand'], 'fighter-mount': ['stone', 'spring'], 'fighter-breath': ['echo', 'chain'], 'fighter-warm': ['ember', 'stream', 'oath'], 'fighter-giant': ['giant'], 'fighter-bare': ['glass'],
  'painter-rain': ['starfall', 'vines'], 'painter-dot': ['abyss', 'brand'], 'painter-scroll': ['stasis'], 'painter-screen': ['stone', 'spring'], 'painter-well': ['stream', 'oath', 'ember'], 'painter-spread': ['chain'], 'painter-again': ['echo', 'glass'], 'painter-stamp': ['giant'],
  'bard-storm': ['starfall', 'vines'], 'bard-pierce': ['abyss', 'brand'], 'bard-lull': ['stasis'], 'bard-encore': ['spring', 'stone'], 'bard-body': ['oath', 'ember'], 'bard-round': ['echo', 'chain'], 'bard-throat': ['stream'], 'bard-stage': ['glass', 'giant'],
};
export const RUNES = Object.fromEntries(Object.keys(WAS).map(id => { const [cls, k] = id.split('-'); return [id, { cls, was: WAS[id], of: [0, 1].map(j => KITS[`${cls}:${j}`][k]) }]; }));
