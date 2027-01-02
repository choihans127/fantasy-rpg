// 게임 데이터: 직업, 스킬, 몬스터, 지역. 수치만 고치면 밸런스가 바뀐다.

// 스킬 효과(fx.type)
//  hit   : 대상 한 명 타격 (n회, mul 배율, crit 치명타 확률 추가)
//  aoe   : 범위 타격 (at: 'self' 내 주변 / 'target' 대상 위치, r 반경(칸))
//  dash  : 대상에게 순간 접근 후 타격
//  proj  : 투사체 한 발
//  chain : 대상에서 주변 n명에게 번짐
//  heal  : 최대 체력의 pct 회복
//  buff  : dur초 동안 능력치 상승 (atk/def/crit/aspd/ls), stealth초 동안 몬스터가 나를 찾지 못함
//  shield: 최대 체력의 pct만큼 피해를 막는 보호막 (dur초). by: 'hp'면 회복량을 타지 않는다. by: 'mp'면 최대 마나의 pct이고 회복량을 타지 않으며, 재사용 시간보다 오래 가서 자동일 때 끊기지 않게 새로 쓴다
//    soak(마나쉴드): 보호막을 두르는 대신 dur초 동안 받는 피해를 마나가 대신 받는다. 마나 1이 막는 피해. pct는 동료에게 나눠 주는 보호막에만 쓴다
//  trap  : 대상 앞에 덫을 놓고, 밟으면 반경 r 폭발
//  summon: dur초 동안 함께 싸우는 정령 하나 (spirit: 속성, mul: 한 대의 피해)
// 타격 스킬 공통 덧붙임: stun 기절(초) / slow 느려짐(초) / dot 초당 피해 배율 + dotT(초)
//  / vuln 받는 피해 증가 + vulnT(초) / ls 준 피해의 일부를 체력으로 / aoe의 n, gap: 여러 번 터짐 / aoe의 pct: 시전하면 체력 회복
//  / guard 방어력 상승 + guardT(초): 치유와 보호막에 덧붙는다
//  / burst: 쌓인 연타(CLASSES의 hits)를 모두 써서, 연타 하나마다 mul과 pct가 이 비율만큼 커진다
//  / blood: 최대 체력의 이만큼을 써서 피해가 bloodUp만큼 커진다. 갈래의 trait.keep 아래로는 쓰지 않는다(광전사)
//  / el: 스킬의 원소(fire, ice, bolt, star). 원소술사의 특성(원소 융합)이 쓴다
// up: 스킬이 UP_AT(3, 5)레벨이 될 때 fx에 더해지는 값. 설명은 upText가 만든다
//  / ail: 그 효과의 이름(AILS: 화상, 빙결, 출혈 …). up에 적으면 이름과 모습이 붙고, fx에 적으면 스킬이 처음부터 가진 효과의 이름이다. 5레벨의 것은 스킬의 속성과 맞아야 한다
// 설명(desc)의 {mul} 같은 칸에는 스킬 레벨이 반영된 값이 들어간다.
// song: 연주. 다른 강화처럼 동료에게 PARTY_SHARE만큼 가고, 연주끼리는 능력치마다 가장 센 것만 듣는다. 공격 스킬에 songT와 함께 적으면 때린 뒤 songT초 동안 연주가 이어진다(버프 칸을 쓰지 않는다) / weak: weakT초 동안 적의 공격력이 약해지는 비율
// link: 바로 앞 스킬을 쓴 뒤 LINK_T초 안에 쓰면 더해지는 값(연계). mul은 피해 증가 비율. 누가 누구 뒤에 오는지는 js/links.js에 있다
// paint 색 쌓기(PAINT). 효과의 pull: 이 거리(칸) 안의 적까지 한가운데로 끌어모은다(보스는 끌려오지 않는다), pet: 불러내는 짐승 그림(pet:이름), petT·petK: 때린 뒤 petT초 동안 스킬 피해의 petK배로 함께 싸운다
// spirit: 정령을 부른다(fire, water, wind, earth, light, dark. 규칙은 game.js의 spirit, 수치는 SPIRITS). summon이면 dur초, 공격 스킬이면 때린 뒤 petT초 동안 스킬 피해의 petK배로 싸운다. tend: 3초마다 채워 주는 체력, wall: 5초마다 두르는 보호막(최대 체력의 비율). BUFF_KEYS의 능력치를 함께 적으면 정령이 있는 동안 오른다
// skills 액티브 / passives 패시브(mods: [능력치, 방식, 스킬 레벨당 값]) / bonus 전직 즉시 받는 능력치
// first 1차 전직(갈래 없음) / jobs 2차 전직의 두 갈래 / next 3차부터 이어지는 전직(갈래 없음). 전직 레벨은 TIER_LV
// 상태 이상의 이름. k: 어느 효과의 이름인지(dot 지속 피해, stun 멈춤, vuln 받는 피해 증가, weak 공격력 감소), do: 멈춘 모습을 적는 말, col: 색, look: 지속 피해가 몸에 보이는 모양(puff 피어오름, drip 흘러내림, star 반짝임, ring 울림). 그리는 것은 js/fx.js의 ailments와 marks
export const AILS = {
  burn: { k: 'dot', name: '화상', col: '#ff8a22', look: 'puff' }, bleed: { k: 'dot', name: '출혈', col: '#e03444', look: 'drip' }, poison: { k: 'dot', name: '중독', col: '#8ad04a', look: 'puff' }, frost: { k: 'dot', name: '동상', col: '#8ad4ff', look: 'puff' },
  wound: { k: 'dot', name: '내상', col: '#ff9a7a', look: 'star' }, curse: { k: 'dot', name: '저주', col: '#b060ff', look: 'puff' }, holy: { k: 'dot', name: '성흔', col: '#ffe07a', look: 'star' }, sprite: { k: 'dot', name: '정령불', col: '#7affc0', look: 'puff' },
  echo: { k: 'dot', name: '메아리', col: '#9ab8ff', look: 'ring' }, ink: { k: 'dot', name: '먹물', col: '#8088b0', look: 'drip' }, smear: { k: 'dot', name: '물감 번짐', col: '#ff8ac0', look: 'drip' },
  freeze: { k: 'stun', name: '빙결', do: '얼어붙음', col: '#8ad4ff' }, shock: { k: 'stun', name: '감전', do: '몸이 굳음', col: '#ffe04a' }, bind: { k: 'stun', name: '속박', do: '묶임', col: '#8ac85a' }, sleep: { k: 'stun', name: '수면', do: '잠듦', col: '#b0a8ff' }, halt: { k: 'stun', name: '멈춤', do: '시간이 멎음', col: '#e8d8a0' },
  break: { k: 'vuln', name: '갑옷 깨짐', col: '#c8d0e0' }, weakp: { k: 'vuln', name: '급소 드러남', col: '#ff5a7a' }, crack: { k: 'vuln', name: '균열', col: '#d8a860' }, crush: { k: 'vuln', name: '짓눌림', col: '#a07ae0' }, brand: { k: 'vuln', name: '낙인', col: '#ffe07a' }, wet: { k: 'vuln', name: '흠뻑 젖음', col: '#5ab4ff' }, pollen: { k: 'vuln', name: '꽃가루', col: '#ffb0d0' },
  blind: { k: 'weak', name: '실명', col: '#fff2b0' }, fear: { k: 'weak', name: '공포', col: '#a06ae0' }, deaf: { k: 'weak', name: '귀울림', col: '#9ab8ff' }, seal: { k: 'weak', name: '혈 막힘', col: '#8ae0ff' },
};
export const ailOf = (s, k) => s ? s.split(' ').find(a => AILS[a].k === k) || '' : '';   // 스킬에 붙은 이름 가운데 이 효과의 것
import { JOBS } from './jobs/index.js';
import { HIGH } from './high/index.js';
import { RUNES } from './runes.js';
import { LINKS, LINK_UP } from './links.js';
export const CLASSES = {
  warrior: {
    name: '전사', role: '근접 · 방어', desc: '높은 체력과 방어력으로 적 한가운데서 버티며 싸운다.',
    pal: { h: '#a9b3c4', c: '#b8403c', d: '#7c2424', b: '#4a3424' }, fx: '#ffd27a',
    base: { hp: 240, mp: 60, atk: 16, def: 7, range: 1.15, aspd: 0.75, spd: 3.3, crit: 0.08 },
    attr: { str: 10, con: 9, dex: 5, int: 2, wis: 3 }, atkBy: { str: 1, dex: 0.2 }, rec: { str: 3, con: 1, dex: 1 }, grow: { hp: 1.15, mp: 1.32 },
    skills: [
      { name: '강타', lv: 1, cd: 3, mp: 6, desc: '무기를 크게 내리쳐 {mul}% 피해', pose: 'down', fx: { type: 'hit', mul: 2.2 }, up: [{ vuln: 0.1, vulnT: 4, ail: 'break' }, { stun: 1 }] },
      { name: '회전베기', lv: 3, cd: 6, mp: 12, desc: '한 바퀴 돌며 베어 주변 모든 적에게 {mul}% 피해', pose: 'spin', fx: { type: 'aoe', at: 'self', r: 1.8, mul: 1.5 }, up: [{ r: 0.4 }, { dot: 0.25, dotT: 3, ail: 'bleed' }] },
      { name: '돌진', lv: 6, cd: 8, mp: 12, desc: '적에게 몸을 부딪쳐 {mul}% 피해, {stun}초 기절', pose: 'point', fx: { type: 'dash', mul: 1.8, stun: 1.5 }, up: [{ stun: 0.5 }, { vuln: 0.1, vulnT: 4, ail: 'break' }] },
      { name: '전투함성', lv: 10, cd: 20, mp: 18, desc: '{dur}초 동안 공격력 {atk}%, 방어력 {def}% 상승', fx: { type: 'buff', dur: 10, atk: 0.3, def: 0.3 }, up: [{ dur: 3 }, { crit: 0.1 }] },
    ],
    passives: [
      { name: '단련된 몸', lv: 2, mods: [['hp', 'pct', 0.04]] },
      { name: '무기 숙련', lv: 5, mods: [['atk', 'pct', 0.03]] },
      { name: '갑옷 숙련', lv: 8, mods: [['def', 'pct', 0.05]] },
      { name: '전투 호흡', lv: 12, mods: [['regen', 'flat', 0.002], ['mpr', 'pct', 0.05]] },
    ],
    first: { name: '투사', role: '근접 · 돌파', desc: '온갖 싸움터를 거치며 무기와 몸을 함께 다듬었다.', fx: '#ffc06a',
      bonus: [['hp', 'pct', 0.08], ['atk', 'pct', 0.03]],
      skills: [
        { name: '내려찍기', lv: 20, cd: 5, mp: 14, desc: '뛰어올라 칼을 곧게 내리꽂아 {mul}% 피해, {stun}초 기절', pose: 'down', fx: { type: 'hit', mul: 2.9, stun: 1 }, up: [{ crit: 0.15 }, { dot: 0.25, dotT: 3, ail: 'bleed' }] },
        { name: '땅울림', lv: 26, cd: 9, mp: 20, desc: '땅을 내리쳐 바위가 물결처럼 솟으며 주변 모든 적에게 {mul}% 피해, {slow}초 동안 느려짐', pose: 'down', fx: { type: 'aoe', at: 'self', r: 2.3, mul: 2.4, slow: 2 }, up: [{ r: 0.4 }, { stun: 0.7 }] },
        { name: '숨 고르기', lv: 34, cd: 18, mp: 22, desc: '최대 체력의 {pct}% 회복', fx: { type: 'heal', pct: 0.22 }, up: [{ guard: 0.2, guardT: 6 }, { pct: 0.08 }] },
      ],
      passives: [
        { name: '굳센 근육', lv: 20, mods: [['hp', 'pct', 0.04]] },
        { name: '무기 단련', lv: 24, mods: [['atk', 'pct', 0.03]] },
        { name: '빈틈 찾기', lv: 30, mods: [['crit', 'flat', 0.01], ['cdmg', 'flat', 0.02]] },
      ] },
    jobs: [
      { name: '기사', role: '방어 · 반격', desc: '단단한 방패로 버티며, 맞을 때마다 되받아친다.', pal: { h: '#dfe6f0', c: '#3f66b0', d: '#28417a' }, fx: '#9ac4ff',
        rec: { con: 4, dex: 1 }, grow: { hp: 1.35, mp: 1.32 }, byDef: 0.8, backDef: 0.5,
        trait: { name: '되갚는 힘', short: '반격', counter: 0.1, max: 10, t: 10, big: 8, pip: 1, block: 0.4, cut: 0.6, worth: { out: 1.12 }, text: '{block}% 확률로 공격을 방패로 막아 피해를 {cut}% 줄인다. 맞거나 막을 때마다 반격의 힘이 {max}번까지 쌓인다. 재사용 시간이 {big}초 이상인 공격 스킬이 모두 써서, 하나마다 피해가 {counter}% 커진다.' },
        bonus: [['hp', 'pct', 0.12], ['def', 'pct', 0.2], ['atk', 'pct', 0.08]],
        skills: [
          { name: '방패 강타', lv: 50, cd: 6, mp: 16, desc: '방패로 들이받아 {mul}% 피해, {stun}초 기절, {taunt}초 동안 자신을 노리게 함', pose: 'point', fx: { type: 'hit', mul: 2.8, stun: 2, taunt: 6 }, up: [{ vuln: 0.1, vulnT: 4, ail: 'break' }, { stun: 0.5 }] },
          { name: '수호의 방패', lv: 56, cd: 18, mp: 24, desc: '{dur}초 동안 최대 체력의 {pct}%만큼 피해를 막는 보호막', fx: { type: 'shield', pct: 0.25, dur: 8 }, up: [{ dur: 2 }, { guard: 0.2, guardT: 8 }] },
          { name: '응징의 일격', lv: 64, cd: 12, mp: 30, desc: '금빛 검을 한 바퀴 휘둘러 주변 모든 적에게 {mul}% 피해, {stun}초 기절, {taunt}초 동안 자신을 노리게 함', pose: 'spin', fx: { type: 'aoe', at: 'self', r: 2.4, mul: 3.4, stun: 1, taunt: 6 }, up: [{ r: 0.4 }, { vuln: 0.1, vulnT: 4, ail: 'brand' }] },
        ],
        passives: [
          { name: '철벽', lv: 50, mods: [['def', 'pct', 0.05]] },
          { name: '반격', lv: 54, mods: [['thorns', 'flat', 0.15]] },
          { name: '불굴', lv: 60, mods: [['hp', 'pct', 0.04], ['regen', 'flat', 0.001]] },
        ],
        next: [{ name: '방패기사', role: '방어 · 제압', desc: '돌진으로 적을 묶고 성벽처럼 버티며 주변을 무너뜨린다.', fx: '#bcd8ff',
          bonus: [['hp', 'pct', 0.1], ['def', 'pct', 0.15], ['atk', 'pct', 0.05]],
          skills: [
            { name: '방벽 돌진', lv: 80, cd: 12, mp: 20, desc: '방패를 벽처럼 세우고 돌진해 {mul}% 피해, {stun}초 기절, {taunt}초 동안 자신을 노리게 함', pose: 'point', fx: { type: 'dash', mul: 3.6, stun: 1.5, taunt: 8 }, up: [{ vuln: 0.12, vulnT: 5, ail: 'break' }, { stun: 0.5 }] },
            { name: '무쇠 파동', lv: 88, cd: 12, mp: 24, desc: '땅을 내리쳐 쇠기둥이 물결처럼 솟으며 주변 모든 적에게 {mul}% 피해, {slow}초 동안 느려짐', pose: 'down', fx: { type: 'aoe', at: 'self', r: 2.6, mul: 3.2, slow: 3 }, up: [{ r: 0.4 }, { guard: 0.2, guardT: 6 }], link: [{ mul: 0.4 }, { stun: 1 }] },
            { name: '성채의 심판', lv: 98, cd: 14, mp: 32, desc: '성벽이 둘러서고 그 안에 빛의 검이 내려 넓은 주변에 {mul}% 피해, {taunt}초 동안 자신을 노리게 함', pose: 'raise', fx: { type: 'aoe', at: 'self', r: 3, mul: 4.8, taunt: 8 }, up: [{ r: 0.4 }, { weak: 0.06, weakT: 5, ail: 'blind' }], link: [{ mul: 0.5 }, { vuln: 0.15, vulnT: 6 }] },
          ],
          passives: [
            { name: '성벽 체질', lv: 80, mods: [['def', 'pct', 0.04], ['hp', 'pct', 0.03]] },
            { name: '되받는 방패', lv: 85, mods: [['thorns', 'flat', 0.1]] },
            { name: '전열 유지', lv: 92, mods: [['cDef']] },
          ] },
        { name: '철옹성', role: '방어 · 진압', desc: '스스로 움직이는 요새가 되어 전장을 짓누른다.', fx: '#d4e6ff',
          bonus: [['hp', 'pct', 0.1], ['def', 'pct', 0.12], ['atk', 'pct', 0.03]],
          skills: [
            { name: '성문 강타', lv: 120, cd: 12, mp: 28, desc: '성문을 부수는 쇠머리 통나무로 들이받아 {mul}% 피해, {stun}초 기절, {taunt}초 동안 자신을 노리게 함', pose: 'point', fx: { type: 'hit', mul: 5.4, stun: 1.5, taunt: 10 }, up: [{ vuln: 0.12, vulnT: 5, ail: 'break' }, { stun: 0.5 }] },
            { name: '무너지는 성벽', lv: 128, cd: 12, mp: 32, desc: '둘레에 솟은 성벽이 바깥으로 무너지며 주변 모든 적에게 {mul}% 피해, {slow}초 동안 느려짐', pose: 'down', fx: { type: 'aoe', at: 'self', r: 2.8, mul: 4.2, slow: 3 }, up: [{ r: 0.4 }, { guard: 0.25, guardT: 8 }], link: [{ mul: 0.4 }, { stun: 1 }] },
            { name: '천년 요새', lv: 140, cd: 14, mp: 42, desc: '땅에서 거대한 요새가 솟아 넓은 주변에 {mul}% 피해, {taunt}초 동안 자신을 노리게 함', pose: 'raise', fx: { type: 'aoe', at: 'self', r: 3.3, mul: 6.2, taunt: 10 }, up: [{ r: 0.3 }, { vuln: 0.12, vulnT: 5, ail: 'crack' }], link: [{ mul: 0.5 }, { guard: 0.4, guardT: 8 }] },
          ],
          passives: [
            { name: '요새의 심장', lv: 120, mods: [['hp', 'pct', 0.04], ['def', 'pct', 0.03]] },
            { name: '가시 성벽', lv: 125, mods: [['thorns', 'flat', 0.1]] },
            { name: '물러섬 없는 행진', lv: 132, mods: [['link', 'flat', 0.08]] },
          ] }] },
      { name: '광전사', role: '광역 · 흡혈', desc: '방어를 버리고 휘몰아치며, 준 피해로 체력을 채운다.', pal: { h: '#7a2a2a', c: '#8a3a2a', d: '#4a1c18' }, fx: '#ff7a5a',
        rec: { str: 2, dex: 2, con: 1 }, grow: { hp: 1.21, mp: 1.32 },
        trait: { name: '피의 광기', short: '광기', rage: 0.4, keep: 0.3, safe: 0.5, sip: 0.12, worth: { out: 1.1 }, text: '체력이 줄어든 만큼 피해가 커져 {rage}%까지 오른다. 큰 기술은 체력을 써서 더 세게 때리고, 체력이 {keep}% 아래면 피를 쓰지 않는다. 흡혈로는 1초에 체력의 {sip}%까지 찬다.' },
        bonus: [['atk', 'pct', 0.08], ['ls', 'flat', 0.04]],
        skills: [
          { name: '피의 일격', lv: 50, cd: 5, mp: 9, desc: '핏빛 칼날로 내리그어 {mul}% 피해, 준 피해의 {ls}%만큼 체력 회복', pose: 'down', fx: { blood: 0.06, bloodUp: 0.3, type: 'hit', mul: 3.2, ls: 0.25 }, up: [{ ls: 0.1 }, { dot: 0.3, dotT: 4, ail: 'bleed' }] },
          { name: '대지 가르기', lv: 56, cd: 8, mp: 24, desc: '칼을 내리쳐 땅이 갈라지고 붉은 바위가 솟아 넓은 주변에 {mul}% 피해, {slow}초 동안 느려짐', pose: 'down', fx: { type: 'aoe', at: 'self', r: 2.8, mul: 2.6, slow: 3 }, up: [{ r: 0.4 }, { vuln: 0.1, vulnT: 4, ail: 'crack' }] },
          { name: '광폭화', lv: 64, cd: 24, mp: 30, desc: '{dur}초 동안 공격력 {atk}%, 공격 속도 {aspd}% 상승', fx: { type: 'buff', dur: 12, atk: 0.3, aspd: 0.2 }, up: [{ dur: 3 }, { ls: 0.03 }] },
        ],
        passives: [
          { name: '분노', lv: 50, mods: [['atk', 'pct', 0.03]] },
          { name: '피의 갈증', lv: 54, mods: [['ls', 'flat', 0.012]] },
          { name: '난폭함', lv: 60, mods: [['sdmg', 'flat', 0.04]] },
        ],
        next: [{ name: '혈귀', role: '광역 · 폭주', desc: '상처를 벌리고 피의 소용돌이로 무리를 삼킨다.', fx: '#ff5a4a',
          bonus: [['atk', 'pct', 0.05], ['ls', 'flat', 0.02]],
          skills: [
            { name: '상처 벌리기', lv: 80, cd: 12, mp: 20, desc: '같은 자리를 거듭 찢어 {mul}% 피해로 {n}번 연속 공격, {dotT}초 동안 초당 {dot}% 출혈', pose: 'flurry', fx: { ail: 'bleed', type: 'hit', mul: 1.3, n: 3, dot: 0.3, dotT: 4 }, up: [{ n: 1 }, { dot: 0.25, ail: 'bleed' }] },
            { name: '피의 소용돌이', lv: 88, cd: 12, mp: 14, desc: '칼을 휘두르며 돌아, 따라다니는 피의 소용돌이가 주변에 {mul}% 피해를 {n}번 준다', pose: 'whirl', fx: { blood: 0.06, bloodUp: 0.25, type: 'aoe', at: 'self', r: 2.6, mul: 0.95, n: 4, gap: 0.35 }, up: [{ r: 0.4 }, { dot: 0.4, dotT: 4, ail: 'bleed' }], link: [{ n: 2 }, { ls: 0.04 }] },
            { name: '붉은 종말', lv: 98, cd: 14, mp: 19, desc: '땅에서 핏빛 수정이 솟구쳐 넓은 주변에 {mul}% 피해', pose: 'down', fx: { blood: 0.1, bloodUp: 0.4, type: 'aoe', at: 'self', r: 3.2, mul: 5.4 }, up: [{ crit: 0.15 }, { dot: 0.4, dotT: 4, ail: 'bleed' }], link: [{ mul: 0.5 }, { ls: 0.06 }] },
          ],
          passives: [
            { name: '끓는 피', lv: 80, mods: [['atk', 'pct', 0.03]] },
            { name: '전장의 굶주림', lv: 85, mods: [['killHp', 'flat', 0.008], ['killMp', 'flat', 0.008]] },
            { name: '광란의 흐름', lv: 92, mods: [['cAspd']] },
          ] },
        { name: '수라', role: '광역 · 파괴', desc: '붉은 달 아래 멈추지 않고, 쓰러뜨릴수록 거세진다.', fx: '#ff3a3a',
          bonus: [['atk', 'pct', 0.05], ['ls', 'flat', 0.02], ['hp', 'pct', 0.05]],
          skills: [
            { name: '핏빛 도약', lv: 120, cd: 12, mp: 28, desc: '높이 뛰어올라 도끼날로 내리찍어 {mul}% 피해, {dotT}초 동안 초당 {dot}% 출혈', pose: 'down', fx: { ail: 'bleed', type: 'dash', mul: 5.0, dot: 0.4, dotT: 4 }, up: [{ crit: 0.15 }, { dot: 0.25, ail: 'bleed' }] },
            { name: '적월 난무', lv: 128, cd: 12, mp: 19, desc: '붉은 달 아래에서 돌며 초승달 칼바람이 주변에 {mul}% 피해를 {n}번 준다', pose: 'whirl', fx: { blood: 0.08, bloodUp: 0.3, type: 'aoe', at: 'self', r: 2.8, mul: 1.05, n: 5, gap: 0.3 }, up: [{ r: 0.4 }, { dot: 0.5, dotT: 4, ail: 'bleed' }], link: [{ n: 2 }, { ls: 0.03 }] },
            { name: '전장의 종언', lv: 140, cd: 14, mp: 25, desc: '하늘에서 거대한 칼들이 떨어져 불타오르며 넓은 주변에 {mul}% 피해', pose: 'down', fx: { blood: 0.12, bloodUp: 0.4, type: 'aoe', at: 'self', r: 3.4, mul: 6.8 }, up: [{ crit: 0.15 }, { dot: 0.5, dotT: 4, ail: 'burn' }], link: [{ mul: 0.5 }, { ls: 0.05 }] },
          ],
          passives: [
            { name: '투신의 피', lv: 120, mods: [['atk', 'pct', 0.03]] },
            { name: '핏빛 갑주', lv: 125, mods: [['ls', 'flat', 0.008], ['def', 'pct', 0.03]] },
            { name: '멎지 않는 북소리', lv: 132, mods: [['link', 'flat', 0.08]] },
          ] }] },
    ],
  },
  thief: {
    name: '도적', role: '근접 · 치명타', desc: '빠른 공격과 높은 치명타로 적을 순식간에 쓰러뜨린다.',
    pal: { h: '#2f5a44', c: '#444a5a', d: '#272b36', b: '#2a2a2a' }, fx: '#b6f27a',
    base: { hp: 170, mp: 70, atk: 15, def: 4, range: 1.1, aspd: 0.5, spd: 3.9, crit: 0.25 },
    attr: { str: 6, con: 5, dex: 11, int: 3, wis: 4 }, atkBy: { dex: 0.8, str: 0.4 }, rec: { dex: 3, str: 1, con: 1 }, grow: { hp: 0.85, mp: 1.75 },
    skills: [
      { name: '급소찌르기', lv: 1, cd: 3, mp: 6, desc: '단검으로 급소를 꿰뚫어 {mul}% 피해, 치명타 확률 +{crit}%', pose: 'point', fx: { type: 'hit', mul: 2.6, crit: 0.4 }, up: [{ crit: 0.2 }, { dot: 0.25, dotT: 3, ail: 'bleed' }] },
      { name: '연속베기', lv: 3, cd: 5, mp: 10, desc: '두 단검으로 번갈아 베어 {mul}% 피해로 {n}번 연속 공격', pose: 'flurry', fx: { type: 'hit', mul: 0.7, n: 4 }, up: [{ n: 1 }, { dot: 0.25, dotT: 3, ail: 'bleed' }] },
      { name: '그림자걸음', lv: 6, cd: 7, mp: 12, desc: '그림자가 되어 적 곁으로 옮겨 가 {mul}% 피해', pose: 'point', fx: { type: 'dash', mul: 2.2 }, up: [{ crit: 0.1 }, { vuln: 0.1, vulnT: 4, ail: 'weakp' }] },
      { name: '칼날폭풍', lv: 10, cd: 12, mp: 20, desc: '한 바퀴 돌며 칼날을 흩뿌려 주변 모든 적에게 {mul}% 피해', pose: 'spin', fx: { type: 'aoe', at: 'self', r: 2.2, mul: 2.4 }, up: [{ r: 0.4 }, { dot: 0.25, dotT: 3, ail: 'bleed' }] },
    ],
    passives: [
      { name: '예리한 감각', lv: 2, mods: [['crit', 'flat', 0.015]] },
      { name: '단검 숙련', lv: 5, mods: [['atk', 'pct', 0.03]] },
      { name: '가벼운 발', lv: 8, mods: [['dodge', 'flat', 0.02], ['spd', 'pct', 0.02]] },
      { name: '재빠른 손', lv: 12, mods: [['aspd', 'pct', -0.02]] },
    ],
    first: { name: '추격꾼', role: '근접 · 추적', desc: '한번 노린 적은 놓치지 않는다. 독과 칼로 발을 묶는다.', fx: '#a8e8a0',
      bonus: [['crit', 'flat', 0.01], ['hp', 'pct', 0.1], ['dodge', 'flat', 0.03]],
      skills: [
        { name: '발목 긋기', lv: 20, cd: 5, mp: 14, desc: '낮게 숙여 발목을 그어 {mul}% 피해, {slow}초 동안 느려짐', pose: 'up', fx: { type: 'hit', mul: 3.0, slow: 2 }, up: [{ vuln: 0.1, vulnT: 4, ail: 'weakp' }, { dot: 0.25, dotT: 3, ail: 'bleed' }] },
        { name: '독 단지', lv: 26, cd: 10, mp: 20, desc: '독 단지를 던져 깨뜨려 범위 {mul}% 피해, {dotT}초 동안 초당 {dot}% 독', pose: 'point', fx: { ail: 'poison', type: 'aoe', at: 'target', r: 1.8, mul: 1.6, dot: 0.35, dotT: 4, col: '#8ae05a' }, up: [{ r: 0.3 }, { dotT: 2 }] },
        { name: '칼날 던지기', lv: 34, cd: 9, mp: 24, desc: '적에서 적으로 튀는 칼날을 던져 최대 {n}명에게 {mul}% 피해', pose: 'up', fx: { type: 'chain', n: 4, mul: 2.6 }, up: [{ n: 1 }, { dot: 0.25, dotT: 3, ail: 'bleed' }] },
      ],
      passives: [
        { name: '밝은 귀', lv: 20, mods: [['dodge', 'flat', 0.01], ['crit', 'flat', 0.005]] },
        { name: '추격 본능', lv: 24, mods: [['spd', 'pct', 0.02], ['atk', 'pct', 0.01]] },
        { name: '급소 공부', lv: 30, mods: [['cdmg', 'flat', 0.02], ['ls', 'flat', 0.002]] },
      ] },
    jobs: [
      { name: '암살자', role: '치명타 · 은신', desc: '모습을 감추고 급소만 노려 큰 피해를 준다.', pal: { h: '#3a2a4a', c: '#2e2638', d: '#1c1626' }, fx: '#d08aff',
        rec: { dex: 3, con: 2 }, grow: { hp: 0.8, mp: 1.67 },
        trait: { name: '죽음의 표식', short: '표식', mark: 0.2, t: 6, hide: 1.5, gap: 8, worth: { out: 1.08 }, text: '스킬에 맞은 적에게 {t}초 동안 표식이 남고, 표식이 있는 적에게는 치명타 피해가 {mark}% 더 크다. 표식이 있는 적을 쓰러뜨리면 {hide}초 동안 모습을 감춘다({gap}초마다 한 번).' },
        bonus: [['crit', 'flat', 0.05], ['cdmg', 'flat', 0.1], ['hp', 'pct', 0.15], ['dodge', 'flat', 0.1]],
        skills: [
          { name: '그림자 베기', lv: 50, cd: 6, mp: 18, desc: '그림자 속으로 파고들어 크게 베어 {mul}% 피해, 치명타 확률 +{crit}%', pose: 'down', fx: { type: 'dash', mul: 3.4, crit: 0.3 }, up: [{ crit: 0.2 }, { vuln: 0.1, vulnT: 4, ail: 'weakp' }] },
          { name: '은신', lv: 56, cd: 20, mp: 20, desc: '{stealth}초 동안 모습을 감추고, {dur}초 동안 치명타 확률 {crit}% 상승', fx: { type: 'buff', dur: 8, crit: 0.2, stealth: 4 }, up: [{ stealth: 1 }, { crit: 0.1 }] },
          { name: '천 개의 칼날', lv: 64, cd: 12, mp: 32, desc: '허공에 뜬 수많은 칼날이 꽂혀 {mul}% 피해로 {n}번 연속 공격', pose: 'flurry', fx: { type: 'hit', mul: 0.75, n: 8 }, up: [{ n: 1 }, { dot: 0.3, dotT: 4, ail: 'bleed' }] },
        ],
        passives: [
          { name: '치명적인 급소', lv: 50, mods: [['cdmg', 'flat', 0.06]] },
          { name: '독 바른 칼', lv: 54, mods: [['venom', 'flat', 0.05]] },
          { name: '암살 본능', lv: 60, mods: [['crit', 'flat', 0.01], ['spd', 'pct', 0.02]] },
        ],
        next: [{ name: '밤그림자', role: '치명타 · 연격', desc: '어둠에서 파고들어 숨 쉴 틈 없이 급소를 벤다.', fx: '#b07aff',
          bonus: [['crit', 'flat', 0.02], ['cdmg', 'flat', 0.05], ['hp', 'pct', 0.08]],
          skills: [
            { name: '어둠 찌르기', lv: 80, cd: 11, mp: 20, desc: '어둠으로 빚은 가시와 함께 파고들어 찔러 {mul}% 피해, 치명타 확률 +{crit}%', pose: 'point', fx: { type: 'dash', mul: 4.0, crit: 0.3 }, up: [{ vuln: 0.12, vulnT: 5, ail: 'weakp' }, { weak: 0.06, weakT: 5, ail: 'blind' }] },
            { name: '그믐 난무', lv: 88, cd: 12, mp: 26, desc: '그믐달 모양의 칼날을 잇달아 그어 {mul}% 피해로 {n}번 연속 공격', pose: 'flurry', fx: { type: 'hit', mul: 0.8, n: 7 }, up: [{ n: 1 }, { dot: 0.4, dotT: 4, ail: 'bleed' }], link: [{ n: 2 }, { crit: 0.2 }] },
            { name: '달을 삼킨 칼', lv: 98, cd: 14, mp: 34, desc: '어둠이 달을 집어삼키며 터져 대상 주변에 {mul}% 피해, 치명타 확률 +{crit}%', pose: 'down', fx: { type: 'aoe', at: 'target', r: 1.8, mul: 5.0, crit: 0.2 }, up: [{ r: 0.4 }, { weak: 0.06, weakT: 5, ail: 'fear' }], link: [{ mul: 0.5 }, { crit: 0.3 }] },
          ],
          passives: [
            { name: '밤의 눈', lv: 80, mods: [['crit', 'flat', 0.01], ['dodge', 'flat', 0.01]] },
            { name: '깊은 상처', lv: 85, mods: [['cdmg', 'flat', 0.04]] },
            { name: '그림자 이음', lv: 92, mods: [['cSure']] },
          ] },
        { name: '무영', role: '치명타 · 암습', desc: '달이 가려진 찰나에 다가와 빛보다 먼저 벤다.', fx: '#9a5aff',
          bonus: [['crit', 'flat', 0.02], ['cdmg', 'flat', 0.05], ['hp', 'pct', 0.08]],
          skills: [
            { name: '월식 걸음', lv: 120, cd: 11, mp: 28, desc: '달이 가려진 틈으로 파고들어 {mul}% 피해, 치명타 확률 +{crit}%', pose: 'point', fx: { type: 'dash', mul: 5.2, crit: 0.3 }, up: [{ vuln: 0.12, vulnT: 5, ail: 'weakp' }, { weak: 0.07, weakT: 5, ail: 'blind' }] },
            { name: '빛을 벤 자리', lv: 128, cd: 12, mp: 34, desc: '벤 자리마다 빛이 터져 나와 {mul}% 피해로 {n}번 연속 공격', pose: 'flurry', fx: { type: 'hit', mul: 0.95, n: 8 }, up: [{ n: 1 }, { dot: 0.5, dotT: 4, ail: 'bleed' }], link: [{ n: 2 }, { crit: 0.2 }] },
            { name: '그림자 장례', lv: 140, cd: 14, mp: 44, desc: '무덤과 관이 솟고 그림자 손들이 적을 움켜쥐어 대상 주변에 {mul}% 피해, 치명타 확률 +{crit}%', pose: 'raise', fx: { type: 'aoe', at: 'target', r: 2.1, mul: 6.4, crit: 0.2 }, up: [{ r: 0.4 }, { stun: 0.7, ail: 'bind' }], link: [{ mul: 0.5 }, { crit: 0.3 }] },
          ],
          passives: [
            { name: '월식의 눈', lv: 120, mods: [['crit', 'flat', 0.01], ['cdmg', 'flat', 0.02]] },
            { name: '소리 없는 숨', lv: 125, mods: [['dodge', 'flat', 0.01], ['hp', 'pct', 0.02]] },
            { name: '꼬리 무는 그림자', lv: 132, mods: [['link', 'flat', 0.08]] },
          ] }] },
      { name: '사냥꾼', role: '원거리 · 덫', desc: '활을 들고 멀리서 싸우며 덫으로 적을 묶는다.', weapon: 'ranger', shot: 'arrow', pal: { h: '#4a7a3a', c: '#6a5a34', d: '#46391f' }, fx: '#d6f08a',
        rec: { dex: 4, con: 1 }, grow: { hp: 0.87, mp: 1.89 },
        trait: { name: '사냥꾼의 집중', short: '집중', focus: 0.015, far: 0.12, farAt: 3.5, max: 10, t: 4, pip: 1, worth: { out: 1.12 }, text: '멀리서 맞힐수록 피해가 {far}%까지 커진다. 같은 적을 계속 노리면 집중이 {max}번까지 쌓여, 그 적에게 주는 피해가 하나마다 {focus}% 커진다.' },
        bonus: [['range', 'flat', 2.9]],
        skills: [
          { name: '강철 화살', lv: 50, cd: 4, mp: 14, desc: '무거운 강철 화살을 쏘아 {mul}% 피해, {slow}초 동안 느려짐', pose: 'point', fx: { type: 'proj', mul: 2.5, slow: 1.5 }, up: [{ vuln: 0.1, vulnT: 4, ail: 'break' }, { dot: 0.15, dotT: 3, ail: 'bleed' }] },
          { name: '폭발 덫', lv: 56, cd: 9, mp: 22, desc: '적 앞에 덫을 놓는다. 밟으면 범위 {mul}% 피해, {stun}초 기절', pose: 'down', fx: { type: 'trap', r: 1.6, mul: 2.2, stun: 1 }, up: [{ r: 0.4 }, { dot: 0.3, dotT: 4, ail: 'burn' }] },
          { name: '화살비', lv: 64, cd: 13, mp: 34, desc: '하늘로 쏘아 올린 화살이 넓은 범위에 {n}번 쏟아져 {mul}% 피해', pose: 'up', fx: { type: 'aoe', at: 'target', r: 2.1, mul: 0.7, n: 4, gap: 0.3 }, up: [{ n: 1 }, { dot: 0.3, dotT: 4, ail: 'bleed' }] },
        ],
        passives: [
          { name: '활 숙련', lv: 50, mods: [['atk', 'pct', 0.03]] },
          { name: '매의 눈', lv: 54, mods: [['range', 'flat', 0.15], ['crit', 'flat', 0.01]] },
          { name: '속사', lv: 60, mods: [['aspd', 'pct', -0.025]] },
        ],
        next: [{ name: '저격수', role: '원거리 · 폭풍', desc: '바람을 실은 화살로 적을 몰아 폭풍 속에 가둔다.', fx: '#a8f0c0',
          bonus: [['atk', 'pct', 0.03], ['spd', 'pct', 0.05], ['hp', 'pct', 0.08]],
          skills: [
            { name: '회오리 화살', lv: 80, cd: 11, mp: 20, desc: '회오리를 감은 화살을 쏘아 {mul}% 피해, {slow}초 동안 느려짐', pose: 'point', fx: { type: 'proj', mul: 3.8, slow: 2 }, up: [{ vuln: 0.12, vulnT: 5, ail: 'break' }, { dot: 0.4, dotT: 4, ail: 'bleed' }] },
            { name: '바람길 사격', lv: 88, cd: 12, mp: 26, desc: '바람길을 탄 화살이 최대 {n}명을 차례로 꿰뚫어 {mul}% 피해', pose: 'point', fx: { type: 'chain', n: 5, mul: 3.2 }, up: [{ crit: 0.1 }, { dot: 0.4, dotT: 4, ail: 'bleed' }], link: [{ mul: 0.4 }, { n: 2 }] },
            { name: '폭풍의 눈', lv: 98, cd: 14, mp: 34, desc: '커다란 회오리가 화살을 휘감고 돌며 넓은 범위에 {mul}% 피해를 {n}번 준다', pose: 'up', fx: { type: 'aoe', at: 'target', r: 2.4, mul: 0.85, n: 6, gap: 0.25 }, up: [{ r: 0.4 }, { dot: 0.4, dotT: 4, ail: 'bleed' }], link: [{ mul: 0.5 }, { stun: 0.5 }] },
          ],
          passives: [
            { name: '바람 읽기', lv: 80, mods: [['crit', 'flat', 0.01], ['range', 'flat', 0.1]] },
            { name: '폭풍 활시위', lv: 85, mods: [['atk', 'pct', 0.03]] },
            { name: '순풍', lv: 92, mods: [['cTwin']] },
          ] },
        { name: '천랑', role: '원거리 · 뇌우', desc: '번개를 시위에 걸고 하늘을 화살로 덮는다.', fx: '#8ae8e0',
          bonus: [['atk', 'pct', 0.04], ['crit', 'flat', 0.02], ['hp', 'pct', 0.08]],
          skills: [
            { name: '벼락 화살', lv: 120, cd: 11, mp: 28, desc: '벼락을 실은 화살을 쏘아 {mul}% 피해, {stun}초 감전', pose: 'point', fx: { ail: 'shock', type: 'proj', mul: 5.0, stun: 0.7 }, up: [{ vuln: 0.12, vulnT: 5, ail: 'break' }, { stun: 0.5, ail: 'shock' }] },
            { name: '갈라지는 돌풍', lv: 128, cd: 12, mp: 34, desc: '갈라진 바람 칼날이 최대 {n}명에게 번져 {mul}% 피해', pose: 'down', fx: { type: 'chain', n: 6, mul: 4.2 }, up: [{ n: 2 }, { dot: 0.5, dotT: 4, ail: 'bleed' }], link: [{ mul: 0.4 }, { dot: 0.4, dotT: 4 }] },
            { name: '하늘을 덮는 화살', lv: 140, cd: 14, mp: 44, desc: '하늘을 가득 덮은 화살이 넓은 범위에 {n}번 쏟아져 {mul}% 피해', pose: 'up', fx: { type: 'aoe', at: 'target', r: 2.7, mul: 0.95, n: 7, gap: 0.25 }, up: [{ r: 0.3 }, { dot: 0.5, dotT: 4, ail: 'bleed' }], link: [{ mul: 0.5 }, { stun: 0.5 }] },
          ],
          passives: [
            { name: '먹구름의 눈', lv: 120, mods: [['crit', 'flat', 0.01], ['range', 'flat', 0.08]] },
            { name: '질긴 시위', lv: 125, mods: [['atk', 'pct', 0.03]] },
            { name: '몰아치는 바람', lv: 132, mods: [['link', 'flat', 0.08]] },
          ] }] },
    ],
  },
  mage: {
    name: '마법사', magic: true, role: '원거리 · 광역', desc: '체력은 약하지만 멀리서 강력한 광역 마법을 쓴다.',
    pal: { h: '#6a48c0', c: '#4c3aa6', d: '#30246e', b: '#3a2a4a' }, fx: '#7ad0ff',
    base: { hp: 130, mp: 140, atk: 19, def: 3, range: 4.6, aspd: 0.9, spd: 3.1, crit: 0.1 },
    attr: { str: 2, con: 4, dex: 5, int: 12, wis: 6 }, atkBy: { int: 1.1, wis: 0.1 }, rec: { int: 3, wis: 1, con: 1 }, grow: { hp: 0.63, mp: 1.55, cost: 0.06 },
    skills: [
      { name: '화염구', lv: 1, cd: 3, mp: 10, desc: '불덩이를 던져 터뜨려 범위 {mul}% 피해', pose: 'point', fx: { el: 'fire', type: 'aoe', at: 'target', proj: true, r: 1.4, mul: 2.0, col: '#ff9a4a' }, up: [{ r: 0.3 }, { dot: 0.25, dotT: 3, ail: 'burn' }] },
      { name: '얼음 구슬', lv: 3, cd: 5, mp: 12, desc: '얼음을 둥글게 뭉친 구슬을 날려 {mul}% 피해, {slow}초 동안 느려짐', pose: 'point', fx: { el: 'ice', type: 'proj', mul: 2.8, slow: 3, col: '#bfe8ff' }, up: [{ vuln: 0.1, vulnT: 4, ail: 'crack' }, { stun: 1, ail: 'freeze' }] },
      { name: '연쇄번개', lv: 6, cd: 7, mp: 16, desc: '번개가 최대 {n}명에게 번져 {mul}% 피해', pose: 'point', fx: { el: 'bolt', type: 'chain', n: 5, mul: 1.7, col: '#fff27a' }, up: [{ n: 1 }, { stun: 0.5, ail: 'shock' }] },
      { name: '운석', lv: 10, cd: 14, mp: 28, desc: '하늘에서 불타는 운석이 떨어져 넓은 범위에 {mul}% 피해', pose: 'down', fx: { el: 'fire', type: 'aoe', at: 'target', r: 2.4, mul: 3.6, col: '#ff6a3a' }, up: [{ r: 0.4 }, { dot: 0.3, dotT: 4, ail: 'burn' }] },
    ],
    passives: [
      { name: '마력 확장', lv: 2, mods: [['mp', 'pct', 0.05]] },
      { name: '지팡이 숙련', lv: 5, mods: [['atk', 'pct', 0.03]] },
      { name: '명상', lv: 8, mods: [['mpr', 'pct', 0.1]] },
      { name: '마법 갑옷', lv: 12, mods: [['def', 'pct', 0.05], ['hp', 'pct', 0.03]] },
    ],
    first: { name: '마도사', role: '원거리 · 마력', desc: '날것의 마력을 다듬어 쏘고, 두르고, 터뜨린다.', fx: '#9ab8ff',
      bonus: [['atk', 'pct', 0.03], ['mp', 'pct', 0.1], ['hp', 'pct', 0.05]],
      skills: [
        { name: '마력탄', lv: 20, cd: 4, mp: 18, desc: '마력을 뭉쳐 쏘아 {mul}% 피해', pose: 'point', fx: { type: 'proj', mul: 3.2, col: '#9ab8ff' }, up: [{ crit: 0.15 }, { vuln: 0.1, vulnT: 4, ail: 'brand' }] },
        { name: '고드름', lv: 26, cd: 10, mp: 26, desc: '발밑에서 고드름이 겹겹의 고리로 솟아 주변 모든 적에게 {mul}% 피해, {slow}초 동안 느려짐', pose: 'down', fx: { el: 'ice', type: 'aoe', at: 'self', r: 2.4, mul: 2.4, slow: 3, col: '#bfe8ff' }, up: [{ r: 0.4 }, { stun: 0.7, ail: 'freeze' }] },
        { name: '마나쉴드', lv: 34, cd: 18, mp: 30, desc: '{dur}초 동안 받는 피해를 마나가 대신 받는다(마나 1당 피해 {soak}). 동료에게는 보호막을 나눈다', fx: { type: 'shield', soak: 2.5, by: 'mp', pct: 0.55, dur: 20 }, up: [{ dur: 2 }, { guard: 0.25, guardT: 7 }] },
      ],
      passives: [
        { name: '깊은 샘', lv: 20, mods: [['mp', 'pct', 0.04], ['mpr', 'pct', 0.05]] },
        { name: '주문 연마', lv: 24, mods: [['sdmg', 'flat', 0.03]] },
        { name: '고요한 집중', lv: 30, mods: [['atk', 'pct', 0.03]] },
      ] },
    jobs: [
      { name: '원소술사', role: '광역 원소 마법', desc: '불과 얼음, 번개를 넓게 퍼부어 무리를 쓸어 낸다.', pal: { h: '#c85a30', c: '#a84a2a', d: '#6a2c1c' }, fx: '#ffb25a',
        rec: { int: 3, dex: 1, wis: 1 }, trait: { name: '원소 융합', short: '융합', fuse: 1.2, r: 2, t: 8, gap: 0.6, worth: { out: 1.12 }, text: '불, 얼음, 번개 스킬에 맞은 적에게 그 원소가 {t}초 동안 남는다. 다른 원소로 때리면 둘이 섞여 터지며 주변에 {fuse}% 피해를 준다. 별은 어느 원소와도 섞인다.' },
        bonus: [['atk', 'pct', 0.05], ['sdmg', 'flat', 0.08]],
        skills: [
          { name: '용암 분출', lv: 50, cd: 7, mp: 24, desc: '땅에서 용암이 솟구쳐 범위 {mul}% 피해, {dotT}초 동안 초당 {dot}% 화상', pose: 'raise', fx: { ail: 'burn', el: 'fire', type: 'aoe', at: 'target', r: 1.9, mul: 2.6, dot: 0.4, dotT: 4, col: '#ff7a3a' }, up: [{ r: 0.3 }, { dotT: 2 }] },
          { name: '블리자드', lv: 56, cd: 12, mp: 30, desc: '눈보라와 얼음 조각이 휘몰아쳐 범위에 {mul}% 피해를 {n}번 주고 느려지게 함', pose: 'spin', fx: { el: 'ice', type: 'aoe', at: 'target', r: 2.3, mul: 0.75, n: 5, gap: 0.35, slow: 2, col: '#bfe8ff' }, up: [{ n: 1 }, { stun: 0.7, ail: 'freeze' }] },
          { name: '천둥 사슬', lv: 64, cd: 13, mp: 38, desc: '번개로 된 사슬이 최대 {n}명을 잇달아 옭아매 {mul}% 피해, {stun}초 감전', pose: 'point', fx: { ail: 'shock', el: 'bolt', type: 'chain', n: 8, mul: 3.4, stun: 1, col: '#fff27a' }, up: [{ n: 2 }, { stun: 0.5, ail: 'shock' }] },
        ],
        passives: [
          { name: '원소 친화', lv: 50, mods: [['sdmg', 'flat', 0.04]] },
          { name: '마력 순환', lv: 54, mods: [['mp', 'pct', 0.04], ['mpr', 'pct', 0.05]] },
          { name: '빠른 영창', lv: 60, mods: [['cdr', 'flat', 0.025]] },
        ],
        next: [{ name: '융합술사', role: '광역 · 원소 순환', desc: '불, 얼음, 번개를 차례로 이어 원소의 힘을 끌어올린다.', fx: '#ffd27a',
          bonus: [['atk', 'pct', 0.04], ['mp', 'pct', 0.1]],
          skills: [
            { name: '타오르는 숨결', lv: 80, cd: 11, mp: 34, desc: '불길을 길게 내뿜어 범위 {mul}% 피해, {dotT}초 동안 초당 {dot}% 화상', pose: 'point', fx: { ail: 'burn', el: 'fire', type: 'aoe', at: 'target', proj: true, r: 1.9, mul: 3.0, dot: 0.4, dotT: 4, col: '#ff7a3a' }, up: [{ r: 0.3 }, { dotT: 2 }] },
            { name: '서리 결박', lv: 88, cd: 12, mp: 38, desc: '얼음 고리가 조여 들어 수정 속에 가둬 범위 {mul}% 피해, {slow}초 동안 느려짐', pose: 'spin', fx: { el: 'ice', type: 'aoe', at: 'target', r: 2.2, mul: 3.2, slow: 3, col: '#bfe8ff' }, up: [{ r: 0.4 }, { stun: 1, ail: 'freeze' }], link: [{ vuln: 0.2, vulnT: 6 }, { stun: 1 }] },
            { name: '하늘 벼락', lv: 98, cd: 14, mp: 46, desc: '하늘에서 벼락이 최대 {n}명의 머리 위로 차례로 내리쳐 {mul}% 피해', pose: 'raise', fx: { el: 'bolt', type: 'chain', n: 8, mul: 4.8, col: '#fff27a' }, up: [{ crit: 0.15 }, { stun: 1, ail: 'shock' }], link: [{ mul: 0.5 }, { n: 2 }] },
          ],
          passives: [
            { name: '불의 인장', lv: 80, mods: [['sdmg', 'flat', 0.04]] },
            { name: '서리의 인장', lv: 85, mods: [['mp', 'pct', 0.04], ['mpr', 'pct', 0.05]] },
            { name: '원소 순환', lv: 92, mods: [['cHaste']] },
          ] },
        { name: '대마도사', role: '광역 · 천체', desc: '원소의 끝에서 하늘의 이치를 읽고 별을 끌어내린다.', fx: '#ffe6a0',
          bonus: [['atk', 'pct', 0.04], ['sdmg', 'flat', 0.04], ['mp', 'pct', 0.1]],
          skills: [
            { name: '태초의 불', lv: 120, cd: 11, mp: 44, desc: '세상의 첫 불씨를 던져 불길이 꽃잎처럼 피어나 범위 {mul}% 피해, {dotT}초 동안 초당 {dot}% 화상', pose: 'point', fx: { ail: 'burn', el: 'fire', type: 'aoe', at: 'target', proj: true, r: 2.1, mul: 4.0, dot: 0.5, dotT: 4, col: '#ff7a3a' }, up: [{ r: 0.3 }, { dotT: 2 }] },
            { name: '만년설', lv: 128, cd: 12, mp: 50, desc: '커다란 눈송이가 내려 쌓이며 범위에 {mul}% 피해를 {n}번 주고 느려지게 함', pose: 'raise', fx: { el: 'ice', type: 'aoe', at: 'target', r: 2.5, mul: 0.85, n: 5, gap: 0.3, slow: 2, col: '#bfe8ff' }, up: [{ n: 1 }, { stun: 0.7, ail: 'freeze' }], link: [{ vuln: 0.2, vulnT: 6 }, { stun: 0.7 }] },
            { name: '별무리 낙하', lv: 140, cd: 14, mp: 60, desc: '별무리가 하늘에서 쏟아져 내려 넓은 범위에 {mul}% 피해', pose: 'down', fx: { el: 'star', type: 'aoe', at: 'target', r: 2.9, mul: 6.2, col: '#ffe6a0' }, up: [{ crit: 0.15 }, { vuln: 0.12, vulnT: 5, ail: 'brand' }], link: [{ mul: 0.5 }, { dot: 0.5, dotT: 4 }] },
          ],
          passives: [
            { name: '만상의 이치', lv: 120, mods: [['sdmg', 'flat', 0.04]] },
            { name: '마르지 않는 마력', lv: 125, mods: [['mp', 'pct', 0.04], ['mpr', 'pct', 0.05]] },
            { name: '돌고 도는 별', lv: 132, mods: [['link', 'flat', 0.08]] },
          ] }] },
      { name: '정령술사', role: '소환 · 네 정령', desc: '불, 물, 바람, 땅의 정령을 불러 함께 싸운다. 정령이 여럿 모일수록 모두 강해진다.', pal: { h: '#e8f0e0', c: '#2a8a80', d: '#1c5a58' }, fx: '#6ae8c8',
        rec: { int: 3, dex: 1, con: 1 }, trait: { name: '정령 공명', short: '공명', bond: 0.05, max: 6, pip: 1, worth: { out: 1.15 }, text: '함께 나와 있는 정령 하나마다 내가 주는 모든 피해가 {bond}% 커진다. 각인석으로 부른 정령도 센다(최대 {max}).' },
        bonus: [['atk', 'pct', 0.05], ['hp', 'pct', 0.1]],
        skills: [
          { name: '불의 정령', lv: 50, cd: 9, mp: 22, desc: '불의 정령을 불러 {petT}초 동안 함께 싸운다. 불의 정령이 솟아올라 터지며 범위 {mul}% 피해와 {dotT}초 동안 초당 {dot}% 화상을 주고, 그 뒤로 불덩이를 던진다', pose: 'raise', fx: { ail: 'burn', type: 'aoe', at: 'target', r: 2.0, mul: 1.5, dot: 0.3, dotT: 4, spirit: 'fire', petT: 14, petK: 0.5, col: '#ff8a3a' }, up: [{ petT: 4 }, { dot: 0.2, ail: 'burn' }] },
          { name: '물의 정령', lv: 56, cd: 24, mp: 36, desc: '{dur}초 동안 물의 정령을 부른다. 3초마다 체력을 {tend}% 채워 주고 {mul}% 피해로 싸운다', fx: { type: 'summon', spirit: 'water', dur: 22, mul: 0.6, tend: 0.02, col: '#5ab4ff' }, up: [{ dur: 4 }, { slow: 1 }] },
          { name: '바람의 정령', lv: 64, cd: 12, mp: 34, desc: '바람의 정령을 불러 {petT}초 동안 함께 싸우며 공격 속도가 {aspd}% 오른다. 나타나며 범위에 {mul}% 피해를 {n}번 준다', pose: 'raise', fx: { type: 'aoe', at: 'target', r: 2.2, mul: 0.7, n: 4, gap: 0.25, spirit: 'wind', petT: 16, petK: 0.7, aspd: 0.12, col: '#a8f0c8' }, up: [{ aspd: 0.05 }, { dot: 0.3, dotT: 4, ail: 'bleed' }] },
        ],
        passives: [
          { name: '정령 친화', lv: 50, mods: [['atk', 'pct', 0.03]] },
          { name: '나눠 쉬는 숨', lv: 54, mods: [['mp', 'pct', 0.04], ['mpr', 'pct', 0.05]] },
          { name: '깊은 유대', lv: 60, mods: [['pet', 'flat', 0.08]] },
        ],
        next: [{ name: '계약자', role: '소환 · 상급 정령', desc: '정령들이 상급으로 자라고 땅의 정령이 앞을 막아선다.', fx: '#5ae0b0',
          bonus: [['atk', 'pct', 0.04], ['hp', 'pct', 0.08]],
          skills: [
            { name: '땅의 정령', lv: 80, cd: 11, mp: 34, desc: '땅의 정령을 불러 {petT}초 동안 방어력이 {def}% 오르고, 5초마다 최대 체력 {wall}%의 보호막을 두른다. 나타나며 범위 {mul}% 피해', pose: 'raise', fx: { type: 'aoe', at: 'target', r: 2.0, mul: 2.8, spirit: 'earth', petT: 16, petK: 0.25, def: 0.15, wall: 0.06, col: '#d8a860' }, up: [{ stun: 1 }, { vuln: 0.12, vulnT: 5, ail: 'crack' }] },
            { name: '정령 합창', lv: 88, cd: 12, mp: 38, desc: '네 정령의 기운이 번갈아 휘감아 올라 범위에 {mul}% 피해를 {n}번 준다', pose: 'raise', fx: { type: 'aoe', at: 'target', r: 2.4, mul: 0.75, n: 5, gap: 0.35, col: '#8affd8' }, up: [{ n: 1 }, { dot: 0.4, dotT: 4, ail: 'sprite' }], link: [{ mul: 0.4 }, { ls: 0.03 }] },
            { name: '뿌리 깊은 분노', lv: 98, cd: 14, mp: 46, desc: '땅을 뚫고 나온 거대한 뿌리가 조여 넓은 범위에 {mul}% 피해, {dotT}초 동안 초당 {dot}% 피해', pose: 'down', fx: { type: 'aoe', at: 'target', r: 2.7, mul: 4.2, dot: 0.4, dotT: 5, col: '#9ad85a' }, up: [{ r: 0.3 }, { stun: 0.7, ail: 'bind' }], link: [{ mul: 0.5 }, { dotT: 3 }] },
          ],
          passives: [
            { name: '상급 계약', lv: 80, mods: [['atk', 'pct', 0.03]] },
            { name: '정령의 그릇', lv: 85, mods: [['hp', 'pct', 0.03], ['mp', 'pct', 0.03]] },
            { name: '이어지는 노래', lv: 92, mods: [['cPet']] },
          ] },
        { name: '정령왕', role: '소환 · 네 정령왕', desc: '네 정령왕이 계약에 응해, 부르면 하늘과 땅이 함께 움직인다.', fx: '#7af0e0',
          bonus: [['atk', 'pct', 0.04], ['hp', 'pct', 0.08]],
          skills: [
            { name: '왕의 숨결', lv: 120, cd: 11, mp: 44, desc: '왕관을 쓴 네 빛깔의 숨결이 최대 {n}명에게 번져 {mul}% 피해, {slow}초 동안 느려짐', pose: 'point', fx: { type: 'chain', n: 7, mul: 3.8, slow: 3, col: '#8ae8ff' }, up: [{ vuln: 0.12, vulnT: 5, ail: 'brand' }, { dot: 0.5, dotT: 4, ail: 'sprite' }] },
            { name: '정령 행진', lv: 128, cd: 12, mp: 50, desc: '왕관을 쓴 정령들이 줄지어 달려 지나며 범위에 {mul}% 피해를 {n}번 준다', pose: 'spin', fx: { type: 'aoe', at: 'target', r: 2.6, mul: 0.85, n: 6, gap: 0.3, col: '#8affd8' }, up: [{ n: 1 }, { dot: 0.5, dotT: 4, ail: 'sprite' }], link: [{ mul: 0.65 }, { ls: 0.03 }] },
            { name: '네 왕의 강림', lv: 140, cd: 14, mp: 60, desc: '왕관이 내려앉고 네 정령왕이 둘레에서 솟아올라 넓은 범위에 {mul}% 피해, {dotT}초 동안 초당 {dot}% 정령불', pose: 'down', fx: { ail: 'sprite', type: 'aoe', at: 'target', r: 3, mul: 5.4, dot: 0.5, dotT: 5, col: '#ffe6a0' }, up: [{ r: 0.3 }, { vuln: 0.15, vulnT: 6, ail: 'brand' }], link: [{ mul: 0.75 }, { dotT: 3 }] },
          ],
          passives: [
            { name: '왕과의 약속', lv: 120, mods: [['atk', 'pct', 0.03]] },
            { name: '자연의 갑옷', lv: 125, mods: [['hp', 'pct', 0.03], ['def', 'pct', 0.04]] },
            { name: '멈추지 않는 계절', lv: 132, mods: [['link', 'flat', 0.08]] },
          ] }] },
    ],
  },
  cleric: {
    name: '성직자', magic: true, role: '원거리 · 회복', desc: '스스로 치유하고 축복을 걸어 오래 버티며 싸운다.',
    pal: { h: '#e8c85a', c: '#ece8dc', d: '#b9b39a', b: '#7a6a4a' }, fx: '#fff2a8',
    base: { hp: 180, mp: 120, atk: 15, def: 5, range: 4.0, aspd: 0.85, spd: 3.1, crit: 0.08 },
    attr: { str: 4, con: 6, dex: 4, int: 7, wis: 10 }, atkBy: { wis: 0.75, int: 0.35 }, rec: { wis: 3, con: 1, int: 1 }, grow: { hp: 0.9, mp: 0.9, cost: 0.05 },
    skills: [
      { name: '신성타격', lv: 1, cd: 3, mp: 8, desc: '빛의 십자가로 내리쳐 {mul}% 피해', pose: 'point', fx: { type: 'proj', mul: 2.3, col: '#fff2a8' }, up: [{ crit: 0.15 }, { vuln: 0.1, vulnT: 4, ail: 'brand' }] },
      { name: '치유', lv: 3, cd: 8, mp: 16, desc: '최대 체력의 {pct}% 회복', fx: { type: 'heal', pct: 0.35 }, up: [{ guard: 0.15, guardT: 5 }, { pct: 0.1 }] },
      { name: '축복', lv: 6, cd: 20, mp: 18, desc: '{dur}초 동안 공격력 {atk}%, 방어력 {def}% 상승', fx: { type: 'buff', dur: 12, atk: 0.25, def: 0.4 }, up: [{ dur: 3 }, { crit: 0.1 }] },
      { name: '심판', lv: 10, cd: 12, mp: 24, desc: '대상 주변에 빛기둥을 내려 {mul}% 피해', pose: 'raise', fx: { type: 'aoe', at: 'target', r: 2.0, mul: 2.8, col: '#fff2a8' }, up: [{ r: 0.4 }, { weak: 0.05, weakT: 5, ail: 'blind' }] },
    ],
    passives: [
      { name: '기도', lv: 2, mods: [['mpr', 'pct', 0.08]] },
      { name: '철퇴 숙련', lv: 5, mods: [['atk', 'pct', 0.03]] },
      { name: '신앙의 힘', lv: 8, mods: [['heal', 'pct', 0.05]] },
      { name: '굳은 믿음', lv: 12, mods: [['hp', 'pct', 0.03], ['def', 'pct', 0.03]] },
    ],
    first: { name: '순례자', role: '원거리 · 수련', desc: '몸과 마음을 닦아 빛을 더 오래, 더 멀리 비춘다.', fx: '#ffe8b0',
      bonus: [['heal', 'pct', 0.08], ['hp', 'pct', 0.06], ['atk', 'pct', 0.03]],
      skills: [
        { name: '빛의 낙인', lv: 20, cd: 6, mp: 16, desc: '타오르는 빛의 낙인을 찍어 {mul}% 피해, {vulnT}초 동안 받는 피해 {vuln}% 증가', pose: 'point', fx: { ail: 'brand', type: 'proj', mul: 2.6, vuln: 0.1, vulnT: 4, col: '#fff2a8' }, up: [{ crit: 0.15 }, { dot: 0.25, dotT: 4, ail: 'burn' }] },
        { name: '빛무리', lv: 26, cd: 11, mp: 26, desc: '빛 구슬이 무리 지어 내려 범위에 {mul}% 피해를 {n}번 준다', pose: 'raise', fx: { type: 'aoe', at: 'target', r: 2, mul: 0.75, n: 4, gap: 0.35, col: '#ffe8b0' }, up: [{ n: 1 }, { weak: 0.05, weakT: 5, ail: 'blind' }] },
        { name: '수련의 기도', lv: 34, cd: 22, mp: 24, desc: '{dur}초 동안 방어력 {def}%, 공격 속도 {aspd}% 상승', fx: { type: 'buff', dur: 10, def: 0.2, aspd: 0.15 }, up: [{ dur: 3 }, { crit: 0.08 }] },
      ],
      passives: [
        { name: '맑은 마음', lv: 20, mods: [['mpr', 'pct', 0.06]] },
        { name: '빛의 수련', lv: 24, mods: [['atk', 'pct', 0.03]] },
        { name: '굳센 신심', lv: 30, mods: [['hp', 'pct', 0.03], ['def', 'pct', 0.03]] },
      ] },
    jobs: [
      { name: '사제', role: '치유 · 보호막', desc: '보호막과 치유로 쓰러지지 않고 빛으로 심판한다.', pal: { h: '#f4f0ff', c: '#dfe4ff', d: '#a0a8d8' }, fx: '#cfe0ff',
        rec: { wis: 3, con: 1, dex: 1 }, grow: { hp: 0.78, mp: 1.03, cost: 0.055 },
        trait: { name: '넘치는 은총', short: '은총', over: 0.2, glow: 0.12, t: 10, worth: { out: 1.08, live: 1.12 }, text: '치유로 넘친 체력이 사라지지 않고 {t}초 동안 보호막이 된다. 보호막은 최대 체력의 {over}%까지이고 동료에게도 생긴다. 보호막이 남아 있는 동안 내 피해가 {glow}% 커진다.' },
        bonus: [['heal', 'pct', 0.15], ['mp', 'pct', 0.15]],
        skills: [
          { name: '빛의 장막', lv: 50, cd: 16, mp: 24, desc: '{dur}초 동안 최대 마나의 {pct}%만큼 피해를 막는 보호막', fx: { type: 'shield', by: 'mp', pct: 0.8, dur: 20 }, up: [{ dur: 2 }, { guard: 0.2, guardT: 8 }] },
          { name: '성스러운 파동', lv: 56, cd: 9, mp: 28, desc: '빛의 물결이 주변으로 퍼져 {mul}% 피해를 주고 최대 체력의 {pct}% 회복', pose: 'down', fx: { type: 'aoe', at: 'self', r: 2.8, mul: 2.4, pct: 0.1 }, up: [{ r: 0.4 }, { pct: 0.05 }] },
          { name: '천상의 빛', lv: 64, cd: 13, mp: 38, desc: '하늘이 갈라지며 빛이 쏟아져 넓은 범위에 {mul}% 피해, {stun}초 기절', pose: 'raise', fx: { type: 'aoe', at: 'target', r: 2.5, mul: 3.8, stun: 1, col: '#ffffff' }, up: [{ r: 0.3 }, { vuln: 0.1, vulnT: 4, ail: 'brand' }] },
        ],
        passives: [
          { name: '자비', lv: 50, mods: [['heal', 'pct', 0.05]] },
          { name: '신성 집중', lv: 54, mods: [['sdmg', 'flat', 0.04], ['atk', 'pct', 0.02]] },
          { name: '신의 가호', lv: 60, mods: [['hp', 'pct', 0.03], ['def', 'pct', 0.04]] },
        ],
        next: [{ name: '대사제', role: '치유 · 광휘', desc: '새벽빛으로 상처를 씻고 어둠을 몰아낸다.', fx: '#e8f0ff',
          bonus: [['heal', 'pct', 0.1], ['atk', 'pct', 0.05], ['mp', 'pct', 0.1]],
          skills: [
            { name: '여명의 빛', lv: 80, cd: 11, mp: 30, desc: '구름 위로 해가 떠오르며 햇살이 뻗어 범위 {mul}% 피해', pose: 'raise', fx: { type: 'aoe', at: 'target', r: 2.2, mul: 3.4, col: '#fff2c8' }, up: [{ vuln: 0.12, vulnT: 5, ail: 'brand' }, { dot: 0.4, dotT: 4, ail: 'burn' }] },
            { name: '은총의 비', lv: 88, cd: 12, mp: 34, desc: '은총의 빗방울이 범위에 {n}번 내려 {mul}% 피해, 쓰면 최대 체력의 {pct}% 회복', pose: 'raise', fx: { type: 'aoe', at: 'target', r: 2.4, mul: 0.85, n: 4, gap: 0.35, pct: 0.1, col: '#cfe0ff' }, up: [{ n: 1 }, { pct: 0.05 }], link: [{ mul: 0.4 }, { pct: 0.1 }] },
            { name: '첫 새벽', lv: 98, cd: 14, mp: 42, desc: '세상의 첫 해가 솟아 넓은 범위를 비추며 {mul}% 피해, {stun}초 기절', pose: 'raise', fx: { type: 'aoe', at: 'target', r: 2.8, mul: 4.8, stun: 1, col: '#ffffff' }, up: [{ r: 0.3 }, { dot: 0.4, dotT: 4, ail: 'burn' }], link: [{ mul: 0.5 }, { guard: 0.3, guardT: 8 }] },
          ],
          passives: [
            { name: '따스한 손길', lv: 80, mods: [['heal', 'pct', 0.05], ['atk', 'pct', 0.02]] },
            { name: '빛의 샘', lv: 85, mods: [['mpr', 'pct', 0.06], ['mp', 'pct', 0.04]] },
            { name: '새벽 찬가', lv: 92, mods: [['cHeal']] },
          ] },
        { name: '성자', role: '치유 · 천상', desc: '하늘문을 열어 빛과 노래로 싸움을 끝낸다.', fx: '#fff6d8',
          bonus: [['heal', 'pct', 0.1], ['atk', 'pct', 0.05], ['mp', 'pct', 0.1]],
          skills: [
            { name: '축복받은 창', lv: 120, cd: 11, mp: 40, desc: '날개 돋친 빛의 창을 던져 {mul}% 피해', pose: 'point', fx: { type: 'proj', mul: 5.2, col: '#fff2c8' }, up: [{ vuln: 0.12, vulnT: 5, ail: 'brand' }, { weak: 0.07, weakT: 5, ail: 'blind' }] },
            { name: '빛의 성가', lv: 128, cd: 12, mp: 46, desc: '펼쳐진 성가집에서 노래가 울려 범위에 {mul}% 피해를 {n}번 주고, 쓰면 최대 체력의 {pct}% 회복', pose: 'raise', fx: { type: 'aoe', at: 'target', r: 2.6, mul: 1.1, n: 4, gap: 0.35, pct: 0.1, col: '#cfe0ff' }, up: [{ n: 1 }, { pct: 0.05 }], link: [{ mul: 0.4 }, { pct: 0.1 }] },
            { name: '하늘문', lv: 140, cd: 14, mp: 56, desc: '하늘의 문이 열리며 빛이 쏟아져 넓은 범위에 {mul}% 피해, {stun}초 기절', pose: 'raise', fx: { type: 'aoe', at: 'target', r: 3, mul: 6.2, stun: 1, col: '#ffffff' }, up: [{ r: 0.3 }, { dot: 0.5, dotT: 4, ail: 'holy' }], link: [{ mul: 0.5 }, { guard: 0.35, guardT: 8 }] },
          ],
          passives: [
            { name: '천상의 화음', lv: 120, mods: [['heal', 'pct', 0.05], ['atk', 'pct', 0.02]] },
            { name: '은빛 성배', lv: 125, mods: [['mpr', 'pct', 0.06], ['hp', 'pct', 0.02]] },
            { name: '끝없는 찬송', lv: 132, mods: [['link', 'flat', 0.08]] },
          ] }] },
      { name: '성기사', role: '근접 · 신성', desc: '갑옷을 입고 앞에 나서 신성한 힘으로 내리친다.', pal: { h: '#f0c24b', c: '#c8ccd8', d: '#8a7a3a' }, fx: '#ffe07a',
        rec: { con: 2, wis: 2, dex: 1 }, grow: { hp: 1.26, mp: 0.38, cost: 0.008 }, byDef: 1.35, backDef: 1,
        trait: { name: '심판의 빛', short: '심판', store: 0.5, judge: 10, r: 2.6, max: 10, t: 15, big: 8, pip: 1, block: 0.3, cut: 0.6, worth: { out: 1.08 }, text: '{block}% 확률로 공격을 막아 피해를 {cut}% 줄인다. 받은 피해를 빛으로 모은다(최대 체력의 {store}%까지). 재사용 시간이 {big}초 이상인 공격 스킬을 쓰면 모은 만큼 주변에 심판의 빛이 떨어져 방어력의 {judge}% 피해까지 준다.' },
        bonus: [['range', 'flat', -2.75], ['atk', 'pct', 0.12], ['hp', 'pct', 0.12], ['def', 'pct', 0.2]],
        skills: [
          { name: '성스러운 강타', lv: 50, cd: 5, mp: 16, desc: '빛나는 망치로 내리쳐 {mul}% 피해, {stun}초 기절, {taunt}초 동안 자신을 노리게 함', pose: 'down', fx: { type: 'hit', mul: 3.2, stun: 1, taunt: 6 }, up: [{ vuln: 0.1, vulnT: 4, ail: 'break' }, { stun: 0.5 }] },
          { name: '신성 지대', lv: 56, cd: 11, mp: 28, desc: '십자가가 둘러선 빛의 땅이 따라다니며 주변에 {mul}% 피해를 {n}번 준다, {taunt}초 동안 자신을 노리게 함', pose: 'raise', fx: { type: 'aoe', at: 'self', r: 2.2, mul: 0.8, n: 5, gap: 0.6, taunt: 6 }, up: [{ n: 1 }, { weak: 0.06, weakT: 5, ail: 'blind' }] },
          { name: '빛의 돌격', lv: 64, cd: 11, mp: 32, desc: '빛을 창처럼 두르고 돌격해 {mul}% 피해, {stun}초 기절', pose: 'point', fx: { type: 'dash', mul: 4.4, stun: 1.5 }, up: [{ stun: 0.5 }, { vuln: 0.1, vulnT: 4, ail: 'brand' }] },
        ],
        passives: [
          { name: '성검', lv: 50, mods: [['atk', 'pct', 0.03]] },
          { name: '신성한 갑옷', lv: 54, mods: [['def', 'pct', 0.05]] },
          { name: '빛의 보답', lv: 60, mods: [['ls', 'flat', 0.006], ['hp', 'pct', 0.02]] },
        ],
        next: [{ name: '심판관', role: '근접 · 광휘', desc: '빛을 두르고 뛰어들어 태양처럼 내리친다.', fx: '#ffd65a',
          bonus: [['atk', 'pct', 0.04], ['hp', 'pct', 0.08], ['def', 'pct', 0.08]],
          skills: [
            { name: '서광 돌파', lv: 80, cd: 11, mp: 26, desc: '아침 햇살을 두른 방패로 들이받아 {mul}% 피해, {stun}초 기절, {taunt}초 동안 자신을 노리게 함', pose: 'point', fx: { type: 'dash', mul: 4.2, stun: 1, taunt: 8 }, up: [{ stun: 0.5 }, { weak: 0.06, weakT: 5, ail: 'blind' }] },
            { name: '빛의 고리', lv: 88, cd: 12, mp: 30, desc: '몸을 둘러싸고 도는 빛의 고리가 주변에 {mul}% 피해를 {n}번 준다', pose: 'whirl', fx: { type: 'aoe', at: 'self', r: 2.6, mul: 0.9, n: 4, gap: 0.4 }, up: [{ n: 1 }, { dot: 0.4, dotT: 4, ail: 'holy' }], link: [{ mul: 0.4 }, { pct: 0.1 }] },
            { name: '태양 내리치기', lv: 98, cd: 14, mp: 38, desc: '해를 품은 거대한 망치가 내리꽂혀 주변 모든 적에게 {mul}% 피해, {stun}초 기절, {taunt}초 동안 자신을 노리게 함', pose: 'down', fx: { type: 'aoe', at: 'self', r: 2.8, mul: 5.0, stun: 1, taunt: 8 }, up: [{ r: 0.4 }, { dot: 0.4, dotT: 4, ail: 'burn' }], link: [{ mul: 0.5 }, { vuln: 0.15, vulnT: 6 }] },
          ],
          passives: [
            { name: '서광의 검', lv: 80, mods: [['atk', 'pct', 0.03]] },
            { name: '빛나는 갑주', lv: 85, mods: [['def', 'pct', 0.04], ['hp', 'pct', 0.02]] },
            { name: '맹세의 고리', lv: 92, mods: [['cRegen']] },
          ] },
        { name: '대행자', role: '근접 · 태양', desc: '한낮의 태양을 갑옷에 두르고 어둠을 태운다.', fx: '#ffb83a',
          bonus: [['atk', 'pct', 0.04], ['hp', 'pct', 0.08], ['def', 'pct', 0.08]],
          skills: [
            { name: '일출 돌격', lv: 120, cd: 11, mp: 34, desc: '떠오르는 해를 등에 지고 돌격해 {mul}% 피해, {stun}초 기절, {taunt}초 동안 자신을 노리게 함', pose: 'point', fx: { type: 'dash', mul: 5.2, stun: 1, taunt: 10 }, up: [{ stun: 0.5 }, { dot: 0.5, dotT: 4, ail: 'burn' }] },
            { name: '불타는 왕관', lv: 128, cd: 12, mp: 40, desc: '불타는 거대한 왕관이 둘레를 감싸 주변에 {mul}% 피해를 {n}번 준다', pose: 'raise', fx: { type: 'aoe', at: 'self', r: 2.8, mul: 0.95, n: 5, gap: 0.4 }, up: [{ n: 1 }, { dot: 0.5, dotT: 4, ail: 'burn' }], link: [{ mul: 0.4 }, { pct: 0.1 }] },
            { name: '정오의 심판', lv: 140, cd: 14, mp: 50, desc: '거대한 해시계 위로 정오의 빛이 내리쬐어 주변 모든 적에게 {mul}% 피해, {stun}초 기절, {taunt}초 동안 자신을 노리게 함', pose: 'raise', fx: { type: 'aoe', at: 'self', r: 3.1, mul: 6.2, stun: 1, taunt: 10 }, up: [{ r: 0.3 }, { dot: 0.5, dotT: 4, ail: 'burn' }], link: [{ mul: 0.5 }, { vuln: 0.15, vulnT: 6 }] },
          ],
          passives: [
            { name: '태양의 검', lv: 120, mods: [['atk', 'pct', 0.03]] },
            { name: '한낮의 갑주', lv: 125, mods: [['def', 'pct', 0.04], ['hp', 'pct', 0.02]] },
            { name: '지지 않는 해', lv: 132, mods: [['link', 'flat', 0.08]] },
          ] }] },
    ],
  },
};
for (const J of JOBS) CLASSES[J.id] = J.cls;   // 나중에 더한 직업(js/jobs/)
for (const H of HIGH) for (const id in H.tiers) H.tiers[id].forEach((t, j) => CLASSES[id].jobs[j].next.push(t));   // 5차부터의 전직(js/high/)
export const CLASS_IDS = Object.keys(CLASSES);   // 직업 번호 순서
export const TIER_LV = [0, 20, 50, 80, 120, 160, 200, 240];   // 차수마다의 전직 레벨. 0은 처음 직업, 1차는 갈래 없음, 2차(FORK)에서만 두 갈래로 나뉘고 그 뒤는 일직선
export const FORK = 2;               // 갈래가 나뉘는 차수
/* 연계를 이을 때 벌어지는 일: 3차부터의 세 번째 패시브. 갈래마다 첫 힘(3차)이 다르고 4차는 연계 피해(link), 5~7차는 차수마다 다른 힘이다. 한 갈래 안에서는 겹치지 않는다
   패시브에 mods: [['이름']]으로 적으면 at만큼씩(스킬 1레벨당) 더해진다. [['이름', 1.5]]처럼 적으면 그 갈래만 1.5배다(갈래끼리 세기를 맞출 때). 읽는 것은 stat('이름'), 규칙은 js/game.js의 forge와 chained에 있다. 전투력은 어느 것이든 1레벨에 MIGHT.chain으로 센다
   text: 설명(#은 값), name: 능력치 창의 이름, raw: 퍼센트가 아닌 값의 단위, buff: [올리는 능력치, 버프 줄의 두 글자], r: 범위(칸) */
export const CHAIN_T = 6;   // 연계를 이어 걸리는 강화의 시간(초)
export const CHAIN = {
  cDef: { at: 0.045, text: '연계를 이으면 6초 동안 방어력 +#%', name: '연계 방어력', buff: ['def', '굳건'] },
  cAspd: { at: 0.06, text: '연계를 이으면 6초 동안 공격 속도 +#%', name: '연계 공격 속도', buff: ['aspd', '몰아'] },
  cSdmg: { at: 0.04, text: '연계를 이으면 6초 동안 스킬 피해 +#%', name: '연계 스킬 강화', buff: ['sdmg', '고조'] },
  cCdmg: { at: 0.08, text: '연계를 이으면 6초 동안 치명타 피해 +#%', name: '연계 치명타 피해', buff: ['cdmg', '예리'] },
  cRegen: { at: 0.003, text: '연계를 이으면 6초 동안 초당 체력 #% 회복', name: '연계 체력 회복', buff: ['regen', '온기'] },
  cSure: { at: 1, text: '연계를 이으면 다음 기본 공격 #번이 반드시 치명타', name: '연계 확정 치명타', raw: '번' },
  cTwin: { at: 1, text: '연계를 이으면 다음 기본 공격 #번에 화살을 한 발 더 쏨', name: '연계 겹화살', raw: '번' },
  cStrike: { at: 1.5, text: '연계를 이은 뒤 첫 기본 공격의 피해 +#%', name: '연계 뒤 한 방' },
  cHaste: { at: 0.3, text: '연계를 이으면 다른 스킬의 재사용 시간 #초 감소', name: '연계 재사용 감소', raw: '초' },
  cCrew: { at: 0.2, text: '연계를 이으면 나와 동료 모두의 재사용 시간 #초 감소', name: '연계 합주', raw: '초' },
  cCrewMp: { at: 0.004, text: '연계를 이으면 나와 동료 모두 마나 #% 회복', name: '연계 마나 나눔' },
  cPet: { at: 0.3, text: '연계를 이으면 나와 있는 정령이 모두 한 번 더 공격해 원래의 #% 피해', name: '연계 정령 공격' },
  cHeal: { at: 0.02, text: '연계를 이으면 체력이 가장 적은 동료(혼자면 나)의 체력 #% 회복', name: '연계 치유' },
  cHits: { at: 1, text: '연계를 이으면 연타가 #번 더 쌓임', name: '연계 연타', raw: '번' },
  cStain: { at: 0.2, text: '연계를 이으면 주변 적에게 #% 확률로 색이 한 겹 번짐', name: '연계 색 번짐', r: 3 },
  cStay: { at: 0.6, text: '연계를 이으면 먹으로 그린 짐승이 #초 더 머묾', name: '연계 먹 짐승', raw: '초' },
  cWide: { at: 0.05, text: '연계 스킬의 범위 +#%', name: '연계 범위' },
  cCrit: { at: 0.05, text: '연계 스킬의 치명타 확률 +#%', name: '연계 치명타 확률' },
  cExec: { at: 0.12, text: '체력이 절반 아래인 적에게 연계 스킬 피해 +#%', name: '연계 마무리' },
  cFull: { at: 0.08, text: '체력이 절반 넘는 적에게 연계 스킬 피해 +#%', name: '연계 선제' },
  cFin: { at: 0.1, text: '연계의 마지막 스킬 피해 +#%', name: '연계 마지막 피해' },
  cAfter: { at: 0.5, text: '연계 스킬이 지나간 자리가 한 번 더 터져 주변에 #% 피해', name: '연계 여파', r: 2 },
};
export const LINK_T = 6;             // 연계를 이어 쓸 수 있는 시간(초)
// 한 차수의 직업 자료. 0 처음 직업 / 1 first / 2 고른 갈래 / 3부터 갈래의 next
export const tierOf = (cls, job, tier) => { const c = CLASSES[cls], j = c.jobs[job]; return tier === 0 ? c : tier === 1 ? c.first : tier === FORK ? j : j?.next[tier - FORK - 1]; };
// 지금 직업 정보. 앞 차수의 값 위에 새 차수의 값을 덮는다
export const jobOf = (cls, job, tier) => Object.assign({}, ...Array.from({ length: tier + 1 }, (_, i) => tierOf(cls, job, i)));

// 이름 뒤에 붙는 '로/으로'. 받침이 있으면(ㄹ 빼고) 으로
export const ro = (s) => { const n = (s.charCodeAt(s.length - 1) - 0xac00) % 28; return s + (n > 0 && n !== 8 ? '으로' : '로'); };

/* ----- 스킬트리 -----
   스킬 id = 차수 + a(액티브)/p(패시브) + 순번. 예) '0a0' 처음 직업의 첫 액티브, '2p2' 2차 셋째 패시브 */
export const SKILL_MAX = 5;          // 스킬 레벨 상한
export const SP_PER_LV = 1;          // 레벨업마다 받는 스킬포인트
export const SP_JOB = 3;             // 전직할 때 받는 스킬포인트
export const RESET_LV = [140];  // 스킬 초기화권을 한 장씩 받는 레벨
export const SLOTS = 6;              // 화면에 올리는 공격 스킬 칸 수
export const BUFFS = 7;              // 버프 칸 수. 한 직업이 가지는 버프류는 많아야 5개라 각인 스킬까지 모두 들어간다(정령술사만 각인 스킬 둘: 빛과 어둠의 정령)
export const isBuff = (s) => ['buff', 'heal', 'shield', 'summon'].includes(s.fx?.type) || !!s.fx?.spirit;   // 버프 칸에 들어가는 스킬: 강화, 회복, 보호막, 소환, 정령(나타나며 때리는 것도). 그 밖에 때리면서 돕는 것은 공격 스킬이다
export const grand = (s) => s.cd >= 14 && !!s.fx?.mul && !isBuff(s);   // 큰 스킬: 갈래마다 차수별로 가장 큰 공격. 나오는 동안 소리와 화면에서 다른 것이 비켜 준다
// 스킬을 쓸 때의 캐릭터 동작. 스킬에 pose로 적고, 없으면 종류로 정한다. 드는 법마다의 자세는 tools/sprites/poses.mjs에 있다
//   down 내려찍기, spin 한 바퀴 돌기, whirl 이어지는 동안 계속 돌기, flurry 세 동작을 빠르게 잇기, up 올려 치기, point 찌르거나 쏘거나 내밀기, raise 높이 들기, shout 외치거나 연주하기, stomp 발로 내리밟기(격투가의 권갑만)
export const poseOf = (s) => s.pose || (isBuff(s) ? 'raise' : s.fx.type === 'hit' && s.fx.n > 2 ? 'flurry' : s.fx.at === 'self' ? 'spin' : 'point');
// 전투 화면에 보이는 버프의 두 글자 이름. 서로 겹치지 않게 짓는다(빠지거나 겹치면 tools/balance.mjs가 알려 준다)
export const BUFF_SHORT = {
  '힘의 주문서': '공격', '수호의 주문서': '방어', '별의 축복': '별빛',
  전투함성: '함성', '숨 고르기': '호흡', '수호의 방패': '방패', '무쇠 파동': '무쇠', '무너지는 성벽': '성벽', 광폭화: '광폭', 은신: '은신',
  마나쉴드: '마나', '불의 정령': '불꽃', '물의 정령': '물결', '바람의 정령': '바람', '땅의 정령': '바위', 치유: '치유', 축복: '축복', '수련의 기도': '기도', '빛의 장막': '장막',
  ...Object.assign({}, ...HIGH.map(H => H.buffs)),
  ...Object.fromEntries(Object.values(RUNES).flatMap(R => R.of).filter(R => R.buff).map(R => [R.name, R.buff])),   // 각인 스킬
};
Object.assign(BUFF_SHORT, Object.fromEntries(Object.values(CHAIN).filter(C => C.buff).map(C => [C.buff[1], C.buff[1]])));   // 연계를 이어 걸리는 강화
export const buffName = (name) => BUFF_SHORT[name] || name.slice(0, 2);
export const slotsFor = (s) => isBuff(s) ? [SLOTS, SLOTS + BUFFS] : [0, SLOTS];   // G.bar에서 이 스킬이 들어갈 수 있는 칸(앞 6칸은 공격, 뒤 7칸은 버프)
export const newBar = () => ['0a0', ...Array(SLOTS + BUFFS - 1).fill(null)];
export const UP_AT = [3, 5];          // 추가 효과(up)가 열리는 스킬 레벨
const RANK_UP = 0.12;                // 스킬 레벨 1당 효과 증가(1레벨 대비)
export const SOAK_UP = 0.15;      // 마나쉴드: 스킬 레벨 1당 마나 1이 더 막는 피해
const PREV_NEED = [[0, 1, 2, 3], ...Array(TIER_LV.length - 1).fill([0, 2, 3])];   // 차수마다 배우는 데 필요한 바로 앞 스킬의 레벨
export const BUFF_KEYS = { atk: 'pct', def: 'pct', crit: 'flat', aspd: 'pct', ls: 'flat', regen: 'flat', sdmg: 'flat', cdmg: 'flat', cdr: 'flat', mpr: 'pct', dodge: 'flat', near: 'flat', far: 'flat' };   // 강화(buff)가 올릴 수 있는 능력치와 더하는 방식
const SCALED = ['mul', 'pct', 'atk', 'def', 'aspd', 'dot', 'vuln', 'regen', 'weak', 'sdmg', 'cdmg', 'cdr', 'tend', 'wall'];   // 스킬 레벨에 따라 커지는 값
const PERCENT = [...SCALED, 'crit', 'ls', 'burst', 'mpr', 'dodge', 'near', 'far', 'per', 'marked', 'markDot', 'mix', 'farUp', 'judgeUp', 'twice', 'prime', 'hitPct', 'sipFoe', 'lightFoe'];

// 연계(js/links.js)를 스킬 이름마다 { from: 앞 스킬의 id, line: 그 연계의 스킬 이름들 }로 펴 둔 것. 갈래를 고르기 전에는 두 갈래가 함께 쓰는 것만
const paths = {};
function pathOf(cls, job) {
  const key = `${cls}:${job}`; if (paths[key]) return paths[key]; const out = paths[key] = {}, { both, jobs } = LINKS[cls], ids = {}, cut = (l) => l.split(' > ');
  for (let t = 0; t < TIER_LV.length; t++) tierOf(cls, job, t)?.skills.forEach((s, i) => { ids[s.name] = `${t}a${i}`; });
  for (const l of [...both, ...(jobs[job] || [])].map(cut)) { const a = out[l[0]], line = a ? a.line : []; if (!a) { line.push(l[0]); out[l[0]] = { from: null, line }; } for (let i = 1; i < l.length; i++) { line.push(l[i]); out[l[i]] = { from: ids[l[i - 1]], line }; } }
  return out;
}
// 그 스킬이 든 연계의 스킬들을 쓰는 순서대로(아직 전직하지 않은 차수까지). 연계가 없으면 빈 목록
export function chainOf(cls, job, s) { const l = pathOf(cls, job)[s.name]?.line; return l ? allSkills(cls, job, TIER_LV.length - 1).filter(k => k.kind === 'a' && l.includes(k.name)).sort((a, b) => l.indexOf(a.name) - l.indexOf(b.name)) : []; }
// 공격 칸 n개에 올릴 스킬: 배운 연계마다 첫 스킬 하나씩, 이어지는 피해를 모두 더해 센 것부터
export function bestBar(cls, job, tier, sk, n = SLOTS) {
  const own = allSkills(cls, job, tier).filter(s => s.kind === 'a' && sk[s.id] && !isBuff(s)), worth = (s) => (s.fx.mul || 0) * (s.fx.n && s.fx.type !== 'chain' ? s.fx.n : 1) * (s.fx.type === 'aoe' || s.fx.type === 'chain' ? 1.5 : 1), sum = (s) => { const nx = own.find(k => k.from === s.id); return worth(s) + (nx ? sum(nx) : 0); };
  return own.filter(s => !own.some(k => k.id === s.from)).map(s => [s.id, sum(s) / s.cd ** 0.6]).sort((a, b) => b[1] - a[1]).slice(0, n).map(([id]) => id);
}
// 한 차수의 스킬 목록
export function tierSkills(cls, job, tier) {
  const src = tierOf(cls, job, tier); if (!src) return [];
  const list = (kind, arr) => arr.map((s, i) => ({ ...s, ...(CHAIN[s.mods?.[0][0]] && { mods: s.mods.map(([k, n = 1]) => [k, 'flat', Math.round(CHAIN[k].at * n * 1e4) / 1e4]) }), id: tier + kind + i, kind, tier, need: PREV_NEED[tier][i], prev: i ? tier + kind + (i - 1) : null, ...(kind === 'a' && { from: pathOf(cls, job)[s.name]?.from || null, link: pathOf(cls, job)[s.name]?.from ? s.link || LINK_UP(tier) : null }) }));
  return [...list('a', src.skills), ...list('p', src.passives)];
}
export const allSkills = (cls, job, upto) => Array.from({ length: upto + 1 }, (_, i) => tierSkills(cls, job, i)).flat();
export function fxAt(s, rank, linked) {   // 스킬 레벨을 반영한 효과. linked: 연계로 이어 쓴 경우
  const f = { ...s.fx }, k = 1 + RANK_UP * (Math.max(1, rank) - 1);
  for (const n of SCALED) if (f[n]) f[n] *= k;
  if (f.type === 'buff' && f.crit) f.crit *= k;
  if (f.soak) f.soak += SOAK_UP * (Math.max(1, rank) - 1);
  const add = (u) => { for (const n in u) f[n] = n === 'ail' ? (f.ail ? f.ail + ' ' : '') + u.ail : n === 'mul' ? f.mul * (1 + u.mul) : Math.round(((f[n] || 0) + u[n]) * 1000) / 1000; };
  (s.up || []).forEach((u, i) => { if (rank >= UP_AT[i]) add(u); });
  if (linked) (s.link || []).forEach(add);
  return f;
}
// 추가 효과 설명. 원래 있던 효과면 늘어나는 양을, 없던 효과면 새로 생기는 효과를 적는다
export const upText = (s, i) => plusText(s.up[i], s.fx);
// 열린 추가 효과 가운데 desc의 칸({dur} 같은)에 드러나지 않는 것. 스킬 설명 끝에 이어 적는다
export const gotText = (s, rank) => (s.up || []).flatMap((u, i) => rank < UP_AT[i] || Object.keys(u).some(k => s.desc.includes(`{${k}}`)) ? [] : [upText(s, i)]).join(', ');
export const upRows = (s, rank, say) => { const l = s.up.flatMap((_, i) => rank < UP_AT[i] ? `<li><b>${UP_AT[i]}레벨</b>${say(upText(s, i))}</li>` : []); return l.length ? `<ul class="rankUps">${l.join('')}</ul>` : ''; };   // 아직 안 열린 추가 효과. 열린 것은 설명(tell)에 들어간다
// 화면에 보이는 스킬 설명: 지금 레벨의 효과를 모두 담고, 추가 효과로 달라진 숫자와 새로 생긴 효과는 색을 다르게 한다
export function tell(s, rank) {
  const on = new Set((s.up || []).flatMap((u, i) => rank >= UP_AT[i] ? Object.keys(u) : [])), got = gotText(s, rank), red = (t) => `<span class="got">${t}</span>`;
  return describe(on.size ? { ...s, desc: s.desc.replace(/\{(\w+)\}(%|초|번|명|칸)?/g, (m, k) => on.has(k) ? red(m) : m) } : s, rank) + (got && '. ' + red(got));
}
export const linkText = (s) => s.link.map(u => plusText(u, s.fx)).join(', ');
function plusText(u, f) {
  const p = (v) => Math.round(v * 100), A = AILS[u.ail], on = A ? A.name + ': ' : '', more = (k, name, unit) => f[k] ? `${name} +${u[k]}${unit}` : '';
  if (u.mul) return `피해 +${p(u.mul)}%`;
  if (u.dot && f.dot) return `초당 ${A?.name || '지속'} 피해 +${p(u.dot)}%`;
  if (u.dot) return `${on}${f.type === 'summon' ? '소환수에게 맞으면 ' : ''}${u.dotT}초 동안 초당 ${p(u.dot)}%${A ? '' : ' 피해'}`;
  if (u.dotT) return `${AILS[ailOf(f.ail, 'dot')]?.name || '지속 피해'} 시간 +${u.dotT}초`;
  if (u.vuln && f.vuln) return `적이 받는 피해 +${p(u.vuln)}%`;
  if (u.vuln) return `${on}${u.vulnT}초 동안 ${A ? '' : '적이 '}받는 피해 ${p(u.vuln)}% 증가`;
  if (u.weak && f.weak) return `${on}적의 공격력 -${p(u.weak)}%`;
  if (u.weak) return `${on}${u.weakT}초 동안 적 공격력 ${p(u.weak)}% 감소`;
  for (const [k, n] of [['atk', '공격력'], ['def', '방어력'], ['aspd', '공격 속도'], ['regen', '초당 체력 회복'], ['sdmg', '스킬 피해'], ['cdmg', '치명타 피해'], ['mpr', '마나 회복'], ['dodge', '회피'], ['near', '가까운 적에게 주는 피해'], ['far', '먼 적에게 주는 피해']]) if (u[k]) return `${n} +${pc(u[k])}%`;
  if (u.cdr) return `재사용 시간 -${pc(u.cdr)}%`;
  if (u.guard) return `${u.guardT}초 동안 방어력 ${p(u.guard)}% 상승`;
  if (u.stun) return more('stun', `${AILS[ailOf(f.ail, 'stun')]?.name || '기절'} 시간`, '초') || A && `${on}${u.stun}초 ${A.do}` || `${u.stun}초 기절`;
  if (u.paint) return `색이 ${u.paint}번 더 쌓임`;
  if (u.petT) return `함께 싸우는 시간 +${u.petT}초`;
  if (u.slow) return more('slow', '느려지는 시간', '초') || (f.type === 'summon' ? `${f.pet ? '소환수' : '정령'}에게 맞은 적이 ${u.slow}초 동안 느려짐` : `${u.slow}초 동안 느려짐`);
  if (u.n) return f.type === 'chain' ? `대상 +${u.n}명` : `공격 횟수 +${u.n}번`;
  if (u.r) return `범위 +${u.r}칸`;
  if (u.dur) return `지속 시간 +${u.dur}초`;
  if (u.stealth) return `모습을 감추는 시간 +${u.stealth}초`;
  if (u.burst) return `연타 하나마다 +${p(u.burst)}%`;
  if (u.crit) return `치명타 확률 +${p(u.crit)}%`;
  if (u.ls) return f.ls ? `체력 흡수 +${p(u.ls)}%` : `준 피해의 ${p(u.ls)}%만큼 체력 회복`;
  if (u.pct) return `${f.type === 'shield' ? '보호막' : '체력 회복'} +${p(u.pct)}%`;
  return '';
}
export function passiveMods(cls, job, sk, tier) {   // 전직 보너스와 배운 패시브를 능력치 수정 목록으로
  const out = Array.from({ length: tier + 1 }, (_, i) => tierOf(cls, job, i)?.bonus || []).flat().map(([stat, kind, value]) => ({ stat, kind, value }));
  for (const s of allSkills(cls, job, tier)) if (s.kind === 'p' && sk[s.id]) for (const [stat, kind, v] of s.mods) out.push({ stat, kind, value: v * sk[s.id] });
  return out;
}
const STAT_TEXT = {
  gold: '골드 +#%', exp: '경험치 +#%',
  atk: '공격력 +#%', def: '방어력 +#%', hp: '최대 체력 +#%', mp: '최대 마나 +#%', crit: '치명타 확률 +#%', cdmg: '치명타 피해 +#%', aspd: '공격 간격 #%', spd: '이동 속도 +#%',
  mpr: '마나 회복 +#%', heal: '회복량 +#%', regen: '초당 체력 회복 +#%', dodge: '회피 확률 +#%', ls: '준 피해의 #%만큼 체력 회복', sdmg: '스킬 피해 +#%', cdr: '재사용 시간 -#%',
  thorns: '맞으면 공격력의 #%로 반격', venom: '기본 공격에 3초 동안 초당 공격력 #% 독', killHp: '처치하면 체력 #% 회복', killMp: '처치하면 마나 #% 회복', dotUp: '지속 피해 +#%', pet: '정령과 소환수 피해 +#%', link: '연계로 쓴 스킬 피해 +#%', aid: '동료에게 가는 치유·보호막·강화 +#%', hold: '도발 시간 +#%', near: '가까운 적에게 주는 피해 +#%', far: '먼 적에게 주는 피해 +#%', song: '연주 효과 +#%', paint: '색이 터지는 피해 +#%',
};
const pc = (v) => String(Math.round(v * 1000) / 10);
export const modText = (mods, rank = 1) => mods.map(([k, , v]) => CHAIN[k] ? CHAIN[k].text.replace('#', CHAIN[k].raw ? Math.round(v * rank * 100) / 100 : pc(v * rank)) : k === 'range' ? `사거리 ${v > 0 ? '+' : ''}${Math.round(v * rank * 100) / 100}칸` : STAT_TEXT[k].replace('#', (k === 'aspd' && v > 0 ? '+' : '') + pc(v * rank))).join(', ');
export function describe(s, rank) {
  if (s.kind === 'p') return modText(s.mods, Math.max(1, rank));
  const f = fxAt(s, rank); return s.desc.replace(/\{(\w+)\}/g, (_, k) => k === 'soak' ? Math.round(f[k] * 100) / 100 : PERCENT.includes(k) ? ['regen', 'tend', 'wall', 'hitPct', 'sipFoe'].includes(k) ? pc(f[k]) : Math.round(f[k] * 100) : f[k]) + (f.blood ? `. 체력 ${pc(f.blood)}%를 써서 ${f.mul ? '피해' : '오르는 공격력'} ${pc(f.bloodUp)}% 증가` : '');
}
// 색 쌓기: 스킬 fx의 paint만큼, 기본 공격은 한 번씩 적에게 색이 쌓이고 max에 이르면 터진다. t초 동안 더 쌓이지 않으면 마른다. 같은 적은 터진 뒤 gap초 안에는 다시 터지지 않는다
// 터질 때의 범위 r(0이면 그 적만), 피해 mul, 기절 stun은 CLASSES나 갈래의 paint에 적는다. 보스의 기절은 hurt()가 줄인다
// 정령: 속성마다 떠 있는 높이 fly, 공격 간격 cd(초), 때리는 범위 r(없으면 하나), 좋아하는 자리 at(주인공에서 몇 칸)
// 정령은 주인공에게 붙어 다니지 않고 곁을 스스로 돌아다닌다: go 걷는 빠르기(초에 몇 칸), rest 한곳에 머무는 시간(초, 최소와 최대), leash 주인공이 이만큼 멀어져야 따라나선다
export const SPIRITS = {
  far: 6, tend: 3, wall: 5,   // far: 주인공 곁(at)에 떠서 공격하는 거리(칸). 정령에 far가 따로 있으면 그만큼 다가가서 싸운다, tend·wall: 체력을 채우고 보호막을 두르는 간격(초)
  wide: 2.4, near: 1.6,   // wide: 돌아다니는 넓이(칸. 싸울 때는 반쯤), near: 따라나섰다가 이만큼 가까워지면 다시 제멋대로 다닌다
  fire: { fly: 4, cd: 1.1, r: 1.1, at: [1.5, -0.6], go: 2.6, rest: [0.3, 1.4], leash: 2.9 }, water: { fly: 9, cd: 1.2, at: [-0.6, 1.5], go: 1, rest: [0.2, 1], leash: 2.5 }, wind: { fly: 15, cd: 0.7, at: [-1.5, -0.3], go: 3, rest: [0, 0.2], leash: 3.3 },
  earth: { fly: 0, cd: 1.5, far: 1, at: [0.9, 0.7], go: 0.8, rest: [1.2, 3], leash: 2.3 }, light: { fly: 6, cd: 1, at: [-0.3, -1.6], go: 1.6, rest: [0.8, 2.2], leash: 2.7 }, dark: { fly: 2, cd: 1, at: [-1.5, 1.3], go: 2, rest: [0.8, 2.6], leash: 3.1 },
};
export const PAINT = { max: 5, t: 8, gap: 1.5 };
// 정령이나 무기에 입힌 속성이 준 피해의 숫자 색. 치명타로 터져도 이 색이고 크기만 커진다
export const AID_COL = '#4ff0d4';
// 한 대에 깎인 체력이 최대 체력의 얼마인지에 따라 피해 숫자와 화면 흔들림이 달라진다: small 아래는 작고 흐리게(흔들리지 않음), large부터는 크게
export const PAIN = { small: 0.02, large: 0.06 };
// 갈래의 특성(jobs의 trait): 2차 전직을 하면 저절로 붙고 레벨이 없다. 수치는 trait에, 규칙은 game.js에 있다. worth: 전투력에 곱하는 값(out 공격, live 버티기). pip: 1이면 쌓인 수를 스킬 버튼 옆에 숫자로 보인다(js/game.js의 piled). 없으면 버프 줄에 보인다
// 갈래의 byDef: 스킬 피해를 공격력 대신 방어력에 이만큼을 곱해 계산한다(기사, 성기사). backDef: 반격(thorns)과 심판의 빛은 방어력에 이만큼을 곱한다. 기본 공격, 권능석, 무기 효과, 페어리는 그대로 공격력이다
export const byDefOf = (cls, job) => CLASSES[cls].jobs[job]?.byDef || 0, backDefOf = (cls, job) => CLASSES[cls].jobs[job]?.backDef || 0;
export const traitOf = (cls, job) => CLASSES[cls].jobs[job]?.trait;
export const giftText = (t) => t.text.replace(/\{(\w+)\}/g, (_, k) => t[k] < 1 && k !== 'gap' || k === 'fuse' || k === 'judge' ? Math.round(t[k] * 1000) / 10 : t[k]);
export const paintOf = (cls, job) => CLASSES[cls].jobs[job]?.paint || CLASSES[cls].paint;
export const KILLS_PER_STAGE = 8;   // 보스가 나오는 처치 수
// 사냥터의 몬스터. count: 한 번에 있는 수, pack: 한 무리의 수(최소, 최대), back: 쓰러진 뒤 다음 무리가 나오기까지(초), chase: 한꺼번에 덤비는 수(15단계 아래, 30단계 아래, 그 뒤. 가까운 순서이고 나머지는 제자리에서 어슬렁거린다), near: 나타나는 거리의 한도(칸)
export const HUNT = { count: 18, pack: [3, 4], back: 0.4, chase: [1, 2, 3], near: 9 };

// 몬스터. art: 그림(tools/sprites/cast.mjs), tint: 색, hp·atk: monStat에 곱하는 배율, spd: 이동 속도
//  특징  shot: 멀리서 쏨 { r 거리(칸), col 색 } / venom: 맞으면 중독 / chill: 맞으면 둔화 / charge: 웅크렸다가 돌진 / def: 방어력 배율
export const MONSTERS = {
  // 1~5 바람 초원
  slime: { name: '들판 슬라임', art: 'slime', tint: '#58c46a', hp: 1.0, atk: 0.9, spd: 1.5 },
  mush: { name: '통통버섯', art: 'mush', tint: '#e0604a', hp: 1.1, atk: 0.9, spd: 1.3 },
  bat: { name: '들박쥐', art: 'bat', tint: '#7a8ad0', hp: 0.7, atk: 1.1, spd: 2.4, fly: 9 },
  // 6~10 속삭이는 숲
  goblin: { name: '숲 고블린', art: 'goblin', tint: '#6cae4a', hp: 1.1, atk: 1.1, spd: 2.0 },
  boar: { name: '엄니멧돼지', art: 'boar', tint: '#9a6a48', hp: 1.2, atk: 1.0, spd: 1.6, charge: 1 },
  spider: { name: '그늘거미', art: 'spider', tint: '#6a4a8a', hp: 0.95, atk: 0.9, spd: 2.3, venom: 1 },
  // 11~15 붉은 황무지
  scorpion: { name: '붉은집게 전갈', art: 'scorpion', tint: '#d0603a', hp: 1.0, atk: 1.0, spd: 1.9, venom: 1 },
  lizard: { name: '모래비늘 전사', art: 'lizard', tint: '#c8a04a', hp: 1.2, atk: 1.1, spd: 2.0 },
  duskbat: { name: '노을박쥐', art: 'bat', tint: '#e07a4a', hp: 0.9, atk: 1.2, spd: 2.6, fly: 9 },
  // 16~20 서리 설원
  iceslime: { name: '서리 슬라임', art: 'slime', tint: '#8ad8f0', hp: 1.1, atk: 0.9, spd: 1.5, chill: 1 },
  wolf: { name: '흰갈기 늑대', art: 'wolf', tint: '#8c9cb8', hp: 0.9, atk: 1.1, spd: 2.5, charge: 1 },
  snowisp: { name: '눈꽃 정령', art: 'wisp', tint: '#7ad0f8', hp: 0.9, atk: 0.8, spd: 1.7, fly: 6, chill: 1, shot: { r: 3.6, col: '#9ae4ff' } },
  // 21~25 잊힌 묘지
  skel: { name: '묘지 해골병', art: 'skel', tint: '#8a7a6a', hp: 1.1, atk: 1.1, spd: 1.8 },
  ghost: { name: '떠도는 혼', art: 'ghost', tint: '#a8b4e0', hp: 0.85, atk: 0.8, spd: 1.6, fly: 5, shot: { r: 3.4, col: '#8affd8' } },
  bloodbat: { name: '피날개 박쥐', art: 'bat', tint: '#b03048', hp: 0.85, atk: 1.2, spd: 2.7, fly: 9 },
  // 26~30 독안개 늪
  toxmush: { name: '독갓버섯', art: 'mush', tint: '#a04ac0', hp: 1.2, atk: 0.9, spd: 1.4, venom: 1 },
  boglizard: { name: '늪비늘 사냥꾼', art: 'lizard', tint: '#4a9a6a', hp: 1.1, atk: 1.2, spd: 2.1 },
  bogspider: { name: '이끼등 거미', art: 'spider', tint: '#7a8a3a', hp: 0.9, atk: 1.0, spd: 2.4, venom: 1 },
  // 31~35 수정 갱도
  miner: { name: '갱도 고블린', art: 'goblin', tint: '#c08a4a', hp: 1.0, atk: 1.2, spd: 2.1 },
  gemwisp: { name: '수정 정령', art: 'wisp', tint: '#c070f0', hp: 0.85, atk: 0.9, spd: 1.7, fly: 6, shot: { r: 3.8, col: '#e0a0ff' } },
  golem: { name: '바위 골렘', art: 'golem', tint: '#8a8498', hp: 1.15, atk: 1.2, spd: 1.2, def: 1.4 },
  // 36~40 잿불 화산
  imp: { name: '불씨 임프', art: 'imp', tint: '#d8503a', hp: 0.85, atk: 0.9, spd: 2.0, shot: { r: 3.6, col: '#ff9040' } },
  lavascorp: { name: '용암 전갈', art: 'scorpion', tint: '#7a4a58', hp: 1.0, atk: 1.1, spd: 2.0, venom: 1 },
  lavagolem: { name: '용암 골렘', art: 'golem', tint: '#9a4a3a', hp: 1.15, atk: 1.2, spd: 1.3, def: 1.4 },
  // 41~45 달빛 고목숲
  treant: { name: '걷는 고목', art: 'treant', tint: '#5a7ad0', hp: 1.2, atk: 1.1, spd: 1.2 },
  moonwolf: { name: '달그림자 늑대', art: 'wolf', tint: '#4a4a8a', hp: 0.9, atk: 1.2, spd: 2.7, charge: 1 },
  moonwisp: { name: '달빛 정령', art: 'wisp', tint: '#f0e08a', hp: 0.85, atk: 0.9, spd: 1.8, fly: 6, shot: { r: 3.8, col: '#fff0a0' } },
  // 46~50 망령의 성채
  guard: { name: '근위 해골', art: 'skel', tint: '#8a3a5a', hp: 1.0, atk: 1.2, spd: 2.0 },
  knight: { name: '빈 갑옷 기사', art: 'knight', tint: '#7a86a8', hp: 1.1, atk: 1.2, spd: 1.6, def: 1.5 },
  wraith: { name: '성채의 망령', art: 'ghost', tint: '#7a5aa8', hp: 0.9, atk: 0.9, spd: 1.8, fly: 5, chill: 1, shot: { r: 3.6, col: '#d090ff' } },
  // 51~55 얼음 협곡
  icewolf: { name: '서리엄니 늑대', art: 'wolf', tint: '#5ab0e0', hp: 1.0, atk: 1.2, spd: 2.7, charge: 1, chill: 1 },
  icegolem: { name: '얼음 골렘', art: 'golem', tint: '#7ac0f0', hp: 1.15, atk: 1.2, spd: 1.3, def: 1.4, chill: 1 },
  whelp: { name: '푸른 새끼용', art: 'drake', tint: '#4a8ae0', hp: 0.9, atk: 1.0, spd: 2.0, shot: { r: 3.8, col: '#8ae4ff' } },
  // 56~60 용의 둥지
  abyssimp: { name: '심연 임프', art: 'imp', tint: '#8a4ac0', hp: 0.9, atk: 1.0, spd: 2.2, shot: { r: 3.8, col: '#d070ff' } },
  dragoon: { name: '용비늘 기사', art: 'knight', tint: '#b04a3a', hp: 1.1, atk: 1.3, spd: 1.8, def: 1.4, charge: 1 },
  drake: { name: '붉은 비룡', art: 'drake', tint: '#d8483a', hp: 1.1, atk: 1.1, spd: 2.2, shot: { r: 4, col: '#ffa040' } },
  // 61~65 산호 해안
  crab: { name: '산호집게 게', art: 'crab', tint: '#e06a4a', hp: 1.15, atk: 1.1, spd: 1.7, def: 1.3 },
  lampjelly: { name: '등불 해파리', art: 'jelly', tint: '#5ab8e8', hp: 0.95, atk: 0.9, spd: 1.6, fly: 4, shot: { r: 3.8, col: '#a0e8ff' } },
  waveserp: { name: '물비늘 뱀', art: 'serpent', tint: '#3a9a9a', hp: 1.1, atk: 1.1, spd: 2.1, venom: 1 },
  // 66~70 모래 왕릉
  scarab: { name: '황금 풍뎅이', art: 'beetle', tint: '#d8a030', hp: 1.05, atk: 1.0, spd: 1.8, def: 1.5 },
  mummy: { name: '붕대 파수병', art: 'mummy', tint: '#c8b890', hp: 1.25, atk: 1.2, spd: 1.5 },
  tombserp: { name: '왕릉 독사', art: 'serpent', tint: '#c07a30', hp: 1.0, atk: 1.2, spd: 2.4, venom: 1 },
  // 71~75 하늘 절벽
  hawk: { name: '벼락깃 매', art: 'bird', tint: '#6a8ae0', hp: 0.95, atk: 1.2, spd: 2.7, fly: 4, charge: 1 },
  cloudwisp: { name: '구름 정령', art: 'wisp', tint: '#c8d8f0', hp: 0.95, atk: 0.9, spd: 1.8, fly: 6, shot: { r: 4, col: '#f0f8ff' } },
  cliffgarg: { name: '절벽 석상', art: 'gargoyle', tint: '#8a96a8', hp: 1.15, atk: 1.2, spd: 1.7, def: 1.5 },
  // 76~80 식인 정원
  pollen: { name: '꽃가루 버섯', art: 'mush', tint: '#e080b8', hp: 1.2, atk: 1.0, spd: 1.6, chill: 1 },
  thornbug: { name: '가시 풍뎅이', art: 'beetle', tint: '#5aa04a', hp: 1.1, atk: 1.1, spd: 2.0, def: 1.4, charge: 1 },
  mawbloom: { name: '입벌린 꽃', art: 'plant', tint: '#c0407a', hp: 1.1, atk: 1.0, spd: 1.2, venom: 1, shot: { r: 3.6, col: '#c0f060' } },
  // 81~85 거인의 미궁
  mazegarg: { name: '미궁 석상', art: 'gargoyle', tint: '#a07a5a', hp: 1.15, atk: 1.1, spd: 1.7, def: 1.5 },
  watcheye: { name: '떠도는 눈', art: 'eyeball', tint: '#a05a8a', hp: 0.95, atk: 0.9, spd: 1.7, fly: 5, shot: { r: 4, col: '#ffd060' } },
  bullman: { name: '미궁 뿔전사', art: 'minotaur', tint: '#9a5a40', hp: 1.3, atk: 1.3, spd: 1.9, charge: 1 },
  // 86~90 태엽 공방
  gearspider: { name: '톱니 거미', art: 'spider', tint: '#b08040', hp: 1.0, atk: 1.1, spd: 2.5 },
  clockman: { name: '태엽 병정', art: 'clockwork', tint: '#c89048', hp: 1.15, atk: 1.2, spd: 1.8, def: 1.3 },
  steamgolem: { name: '증기 골렘', art: 'golem', tint: '#7a6a5a', hp: 1.25, atk: 1.3, spd: 1.3, def: 1.5 },
  // 91~95 핏빛 사원
  gorebat: { name: '핏빛 박쥐', art: 'bat', tint: '#d02a40', hp: 0.95, atk: 1.2, spd: 2.8, fly: 9 },
  bloodlich: { name: '핏빛 사제', art: 'lich', tint: '#8a2a3a', hp: 1.0, atk: 1.0, spd: 1.6, shot: { r: 4, col: '#ff6a7a' } },
  ogre: { name: '제물지기 오우거', art: 'ogre', tint: '#a0584a', hp: 1.4, atk: 1.4, spd: 1.5 },
  // 96~100 무너진 천공섬
  starhawk: { name: '별깃 매', art: 'bird', tint: '#c8a850', hp: 1.0, atk: 1.2, spd: 2.8, fly: 4, charge: 1 },
  skygolem: { name: '하늘 골렘', art: 'golem', tint: '#a8c0d8', hp: 1.2, atk: 1.2, spd: 1.4, def: 1.5 },
  seraph: { name: '빛바랜 파수천사', art: 'seraph', tint: '#c8b8a0', hp: 1.15, atk: 1.3, spd: 2.1 },
  // 101~105 심해 궁전
  deepjelly: { name: '심해 해파리', art: 'jelly', tint: '#7a4ac8', hp: 1.0, atk: 0.9, spd: 1.7, fly: 4, chill: 1, shot: { r: 4, col: '#c0a0ff' } },
  pearlcrab: { name: '흑진주 게', art: 'crab', tint: '#4a4a70', hp: 1.2, atk: 1.2, spd: 1.8, def: 1.5 },
  deeplizard: { name: '심해 비늘병', art: 'lizard', tint: '#3a7ab0', hp: 1.15, atk: 1.3, spd: 2.2 },
  // 106~110 악몽의 서재
  bookghost: { name: '책장의 망령', art: 'ghost', tint: '#c0a070', hp: 1.0, atk: 1.0, spd: 1.8, fly: 5, chill: 1, shot: { r: 3.8, col: '#f0e0a0' } },
  nighteye: { name: '악몽의 눈', art: 'eyeball', tint: '#5a4a9a', hp: 1.05, atk: 1.1, spd: 2.0, fly: 5 },
  inklich: { name: '잉크 마도사', art: 'lich', tint: '#3a4a7a', hp: 1.05, atk: 1.0, spd: 1.7, venom: 1, shot: { r: 4.2, col: '#7a8aff' } },
  // 111~115 별무덤
  meteor: { name: '별똥 정령', art: 'wisp', tint: '#ff9a5a', hp: 1.0, atk: 1.1, spd: 2.1, fly: 6, shot: { r: 4, col: '#ffc080' } },
  starknight: { name: '별철 기사', art: 'knight', tint: '#5a5a9a', hp: 1.2, atk: 1.3, spd: 1.8, def: 1.6 },
  stardrake: { name: '별그늘 비룡', art: 'drake', tint: '#6a4ab8', hp: 1.15, atk: 1.2, spd: 2.3, shot: { r: 4.2, col: '#c0a0ff' } },
  // 116~120 세계의 끝
  fallen: { name: '추락한 천사', art: 'seraph', tint: '#6a4a78', hp: 1.15, atk: 1.3, spd: 2.3, charge: 1 },
  voiddrake: { name: '공허룡', art: 'drake', tint: '#b03a7a', hp: 1.2, atk: 1.2, spd: 2.3, chill: 1, shot: { r: 4.2, col: '#ff80c0' } },
  doomogre: { name: '종말의 거인', art: 'ogre', tint: '#5a4a68', hp: 1.45, atk: 1.5, spd: 1.6 },
  // 121레벨부터 지역마다 한 종씩 더 섞여 나온다(REGIONS의 more)
  bloomstag: { name: '꽃뿔 사슴', art: 'stag', tint: '#f08ac0', hp: 1.0, atk: 1.1, spd: 2.5, charge: 1 },
  mossrhino: { name: '이끼등 코뿔소', art: 'rhino', tint: '#6a9a3a', hp: 1.25, atk: 1.1, spd: 1.6, def: 1.4, charge: 1 },
  firebuffalo: { name: '불갈기 물소', art: 'buffalo', tint: '#ff7a2a', hp: 1.2, atk: 1.2, spd: 1.9, charge: 1 },
  icebear: { name: '얼음등 곰', art: 'bear', tint: '#7ad0f0', hp: 1.25, atk: 1.2, spd: 1.7, chill: 1 },
  ghosthound: { name: '도깨비불 들개', art: 'hound', tint: '#58e0a0', hp: 0.95, atk: 1.2, spd: 2.7, charge: 1 },
  reedmantis: { name: '갈대숲 사마귀', art: 'mantis', tint: '#5aa84a', hp: 1.0, atk: 1.3, spd: 2.3, venom: 1 },
  gemtortoise: { name: '수정등 거북', art: 'tortoise', tint: '#c080f0', hp: 1.2, atk: 1.0, spd: 1.2, def: 1.6 },
  emberbird: { name: '잿불 불새', art: 'firebird', tint: '#f0602a', hp: 0.95, atk: 1.0, spd: 2.3, fly: 4, shot: { r: 3.8, col: '#ffb040' } },
  moonmoth: { name: '달무늬 나비', art: 'moth', tint: '#5ac8e8', hp: 0.9, atk: 0.9, spd: 1.9, fly: 5, shot: { r: 3.8, col: '#a0f0ff' } },
  fangcup: { name: '이빨 술잔', art: 'chalice', tint: '#a04ad0', hp: 1.1, atk: 1.2, spd: 1.8, def: 1.4, venom: 1 },
  froststag: { name: '얼음꽃 사슴', art: 'stag', tint: '#8ae0ff', hp: 1.05, atk: 1.2, spd: 2.6, charge: 1, chill: 1 },
  drakehound: { name: '용불 들개', art: 'hound', tint: '#ff5a2a', hp: 1.05, atk: 1.3, spd: 2.7, charge: 1 },
  thornpuffer: { name: '가시 복어', art: 'puffer', tint: '#4ab0d0', hp: 1.1, atk: 1.1, spd: 1.7, fly: 4, def: 1.3, venom: 1 },
  dunerhino: { name: '모래등 코뿔소', art: 'rhino', tint: '#d0a040', hp: 1.25, atk: 1.2, spd: 1.7, def: 1.5, charge: 1 },
  cliffgriffin: { name: '절벽 그리핀', art: 'griffin', tint: '#4a7ac8', hp: 1.15, atk: 1.2, spd: 2.4, charge: 1 },
  petalmoth: { name: '꽃가루 나비', art: 'moth', tint: '#f070a8', hp: 1.0, atk: 1.0, spd: 1.9, fly: 5, venom: 1, shot: { r: 3.8, col: '#ffb0d8' } },
  bluebuffalo: { name: '푸른불 물소', art: 'buffalo', tint: '#4aa0ff', hp: 1.25, atk: 1.3, spd: 2.0, charge: 1 },
  gearmantis: { name: '놋쇠 사마귀', art: 'mantis', tint: '#c89048', hp: 1.1, atk: 1.3, spd: 2.3, def: 1.3 },
  bloodbird: { name: '핏빛 불새', art: 'firebird', tint: '#d02a48', hp: 1.05, atk: 1.1, spd: 2.4, fly: 4, shot: { r: 4, col: '#ff8a9a' } },
  dawngriffin: { name: '새벽깃 그리핀', art: 'griffin', tint: '#e0b050', hp: 1.2, atk: 1.3, spd: 2.5, charge: 1 },
  abysspuffer: { name: '심해 복어', art: 'puffer', tint: '#7a5ac8', hp: 1.2, atk: 1.2, spd: 1.8, fly: 4, def: 1.4, chill: 1 },
  inkcup: { name: '잉크 술잔', art: 'chalice', tint: '#3a6ae0', hp: 1.15, atk: 1.3, spd: 1.9, def: 1.4, venom: 1 },
  startortoise: { name: '별돌 거북', art: 'tortoise', tint: '#f0c850', hp: 1.3, atk: 1.2, spd: 1.3, def: 1.7 },
  voidbear: { name: '공허등 곰', art: 'bear', tint: '#e04aa0', hp: 1.35, atk: 1.4, spd: 1.9, def: 1.2 },
};
export const SHOT_CD = 1.9;   // 멀리서 쏘는 몬스터의 공격 간격(초). 가까이서 때리는 몬스터는 1.2초
export const AILMENT = { venom: 0.12, venomT: 3, chill: 0.35, chillT: 1.6 };   // 중독: 1초마다 공격력의 비율, 둔화: 이동 속도 감소. 중독만으로는 쓰러지지 않는다
export const CHARGE = { cd: 5, min: 1.8, max: 4.5, wait: 0.55, t: 0.5, spd: 7, mul: 1.4 };   // 돌진: min~max칸 떨어졌을 때 wait초 웅크렸다가 달려든다
// 레벨이 오를수록 커지는 배율. 캐릭터, 장비, 몬스터의 공격력·방어력·체력·마나에 똑같이 곱해서 숫자는 가파르게 커지고 같은 레벨끼리의 싸움은 그대로다(1레벨 1배, 50레벨 4.8배, 80레벨 11배, 110레벨 20배)
// 장비는 자기 레벨의 배율을 쓰고 저장하지 않고 읽을 때 곱한다(js/items.js의 baseOf). 위의 네 수치를 퍼센트가 아닌 값으로 더하는 것을 새로 만들면 이것을 곱한다
export const SWELL = 25;   // 작을수록 가파르다
export const swell = (lv) => 1 + ((lv - 1) / SWELL) ** 2;
// 전투 화면의 피해와 체력처럼 자리가 좁은 곳에 적는 수. 백만(top)부터는 만 단위로 줄인다
export const brief = (n, top = 1e6) => (n = Math.round(n), n < top ? String(n) : n >= 1e6 && n < 1e7 ? (n / 1e4).toFixed(1) + '만' : n < 1e8 ? Math.round(n / 1e4) + '만' : (n / 1e8).toFixed(1) + '억');
export const mightText = (n) => Math.abs(n) < 1e8 ? Math.round(n).toLocaleString() : (n < 0 ? '−' : '') + brief(Math.abs(n));   // 전투력. 1억부터는 줄인다
// at: 배율을 정하는 레벨. 탑처럼 내 레벨보다 높은 몬스터와 싸우는 곳은 내 레벨을 넣는다(js/game.js의 foeAt)
export const monStat = (lv, at = lv) => ({
  hp: Math.round((40 + 16 * lv) * (1 + Math.min(0.3, Math.max(0, lv - 60) / 200)) * swell(at)),   // 60레벨부터 120레벨까지 1.3배로 서서히 단단해진다
  atk: Math.round((5 + 3.2 * lv) * swell(at)),
  def: Math.round(lv * 0.6 * swell(at)),
  exp: 6 + 3 * lv,
  gold: 4 + 2 * lv,
});
// 다음 레벨까지 필요한 경험치. LV_FAST까지는 자동 사냥으로 30분 안쪽, 그 뒤로 점차 느려진다. LV_SLOW부터는 더 가파르게 늘지 않는다(걸리는 시간은 tools/pace.cjs로 잰다)
export const LV_FAST = 50, LV_SLOW = 120;
export const expNeed = (lv) => Math.round(19 * Math.pow(lv, 1.3) * Math.pow(Math.max(1, Math.min(lv, LV_SLOW) / LV_FAST), 5.4) * Math.max(1, lv / LV_SLOW));
// 꺼 둔 동안의 보상: 켜 놓고 사냥터에서 자동 사냥할 때 실제로 벌던 경험치와 골드의 share만큼을 max초까지 준다(쉬는 캐릭터도 같다)
// 버는 속도는 최근 span~span/2초의 사냥으로 잰다(js/game.js의 earn). 잰 시간이 trust초가 안 되면 guess(단계)로 어림한다: 1초에 그 단계 몬스터 몇 마리 몫의 경험치와 골드를 버는지(강해질수록 빨리 잡고 보스 몫이 있어 는다)
// 사냥 속도가 달라질 것을 고치면 node tools/away.mjs로 켜 놓은 것과 견준다
export const AWAY = { share: 0.5, min: 60, max: 8 * 3600, span: 600, trust: 120, guess: (lv) => ({ exp: 0.7 + 0.01 * lv, gold: 0.8 + 0.0115 * lv }) };
export const newHaul = () => ({ t: 0, exp: 0, gold: 0 });   // 최근에 사냥한 시간(초)과 그동안 번 것
// 레벨 차이: 몬스터가 나보다 free레벨 넘게 높으면 1레벨마다 내가 주는 피해는 give씩 줄고(최소 min) 받는 피해는 take씩 는다. 단계만 앞서 나가는 것을 막는다
export const LV_GAP = { free: 2, give: 0.04, take: 0.02, min: 0.2 };
// 사냥터 몬스터에게 맞는 피해의 배율. from레벨까지는 1배이고 to레벨부터 max배다. 장비가 갖춰질수록 너무 안 아파지는 것을 메운다. 탑, 던전, 레이드는 자기 배율(atk)로 맞추니 쓰지 않는다
export const STING = { from: 20, to: 60, max: 2.5 };
export const stingOf = (lv) => 1 + (STING.max - 1) * Math.min(1, Math.max(0, lv - STING.from) / (STING.to - STING.from));
export const gapOf = (heroLv, monLv) => Math.max(0, monLv - heroLv - LV_GAP.free);

// 능력치 다섯 가지. 레벨이 오를 때마다 POINTS_PER_LV만큼 받아 직접 찍는다.
// 마지막은 직업과 상관없는 효과. 공격력(마법력)에 드는지는 직업의 atkBy를 보고 attrText가 앞에 붙인다
export const ATTRS = [
  ['str', 'STR', '힘', ''],
  ['con', 'CON', '체질', '체력, 방어력'],
  ['dex', 'DEX', '민첩', '치명타, 공격 속도'],
  ['int', 'INT', '지능', '마나'],
  ['wis', 'WIS', '지혜', '마나, 마나 회복, 회복량'],
];
export const attrText = (cls, k, job) => [CLASSES[cls].atkBy[k] && '공격력', ATTRS.find(a => a[0] === k)[3], k === 'con' && byDefOf(cls, job) && '스킬 피해'].filter(Boolean).join(', ') || '이 직업에는 효과 없음';
// 마법으로 싸우는 직업(magic)에게는 공격력을 마법력이라고 보여 준다. 이름만 다르고 계산은 같다. 자료에는 늘 '공격력'으로 적고 화면에 낼 때 바꾼다
export const atkWord = (cls, text) => CLASSES[cls].magic ? text.replaceAll('공격력', '마법력') : text;
const BACK = /공격력의 ([\d.]+)%로 반격/g;   // 반격의 글. 기사와 성기사에게는 방어력의 비율로 바꿔 보여 준다
export const backWord = (cls, job, text) => { const k = backDefOf(cls, job); return k ? text.replace(BACK, (_, n) => `방어력의 ${+(n * k).toFixed(1)}%로 반격`) : text; };
export const bothWord = (text) => text.replace(BACK, '$&(탱커는 방어력 기준)').replaceAll('공격력', '공격력·마법력');   // 모든 캐릭터가 함께 쓰는 곳(연구소, 레이드)
export const POINTS_PER_LV = 5;
// 찍은 포인트(a)와 레벨에서 실제 전투 수치를 계산한다. 직업마다 공격력에 반영되는 능력치(atkBy)가 다르다.
// 체력과 마나가 자라는 정도(grow)는 직업마다 다르고, 2차에서 갈래의 값으로 바뀐다
export const growOf = (cls, job = -1, tier = 0) => (tier >= FORK && CLASSES[cls].jobs[job]?.grow) || CLASSES[cls].grow;
// 추천대로 나누기의 비율(다섯 포인트마다). 2차에서 갈래의 역할에 맞춘 값(rec)으로 바뀐다
export const recOf = (cls, job = -1, tier = 0) => (tier >= FORK && CLASSES[cls].jobs[job]?.rec) || CLASSES[cls].rec;
export const MANA = { magic: { rate: 0.018, wis: 0.002 }, melee: { rate: 0.05, wis: 0.002 } };   // 마나 회복: 초당 최대 마나의 rate만큼, 지혜 1마다 wis만큼 더. 마법 직업은 다 쓰면 차는 데 30초쯤 걸린다
export const manaOf = (cls) => MANA[CLASSES[cls].magic ? 'magic' : 'melee'];
// 스킬에 드는 마나. 마나가 많이 자라는 직업은 레벨이 오르는 만큼 더 쓴다(grow의 cost: 10레벨부터 1마다 더 드는 비율)
export const costAt = (s, cls, lv, job, tier) => Math.round(s.mp * (1 + (growOf(cls, job, tier).cost || 0) * Math.max(0, lv - 10)) * swell(lv));
export function derive(cls, lv, a, job, tier) {
  const c = CLASSES[cls], b = c.base, g = growOf(cls, job, tier), up = swell(lv); let atk = b.atk;
  for (const k in c.atkBy) atk += c.atkBy[k] * a[k];
  return {
    atk: atk * up, hp: (b.hp + g.hp * (14 * a.con + 6 * (lv - 1))) * up, mp: (b.mp + g.mp * (5 * a.wis + 3 * a.int + 2 * (lv - 1))) * up,
    def: (b.def + 0.6 * a.con + 0.2 * (lv - 1)) * up, crit: Math.min(0.6, b.crit + 0.004 * a.dex),
    aspd: b.aspd / (1 + 0.008 * a.dex), heal: 1 + 0.01 * a.wis, mpr: 1 + manaOf(cls).wis * a.wis, range: b.range, spd: b.spd,
    regen: 0.012, cdmg: 1.8, dodge: 0, ls: 0, sdmg: 0, cdr: 0, thorns: 0, venom: 0, gold: 0, exp: 0, killHp: 0, killMp: 0, dotUp: 0, pet: 0, link: 0, paint: 0, song: 0, aid: 0, hold: 0, near: 0, far: 0,   // 패시브로 올리는 수치
    giant: 0, echo: 0, blast: 0, revive: 0, keep: 0, trait: 0,   // 각인석(RUNES)으로만 오르는 수치
  };
}

// 지역은 5단계(몬스터 레벨 5)마다 바뀌고 121단계부터는 처음 지역부터 다시 돈다(그때마다 LAPS의 색과 이름이 붙는다). 그림은 cast.mjs의 map-번호와 같은 순서
// mons: 첫째는 1단계부터, 둘째는 2단계부터, 셋째는 4단계부터 나온다(monsOf). more: 두 바퀴째(121단계)부터 함께 나오는 새 몬스터
export const REGIONS = [
  { name: '바람 초원', floor: 'meadow', g1: '#4f9a4a', g2: '#57a652', sp: '#3f8440', dirt: '#b99a62', stone: '#8f9098', water: '#3f7fd0', edge: '#5a4030', sky: '#1b2a44', flowers: ['#f0d850', '#f4f4fa', '#f090b0'],
    leaf: ['#1f6a3a', '#2a7f45', '#37954f', '#49ab5c'], trees: 0.035, rocks: 0.01, water_: 0.2, mons: ['slime', 'mush', 'bat'], more: 'bloomstag' },
  { name: '속삭이는 숲', floor: 'forest', g1: '#356f42', g2: '#3c7a48', sp: '#28583a', dirt: '#7d6a48', stone: '#6f7a70', water: '#2f6a9a', edge: '#3a2c22', sky: '#101c1c', flowers: ['#b890f0', '#e8e8f0', '#6ac0d8'],
    leaf: ['#17492e', '#1f5c38', '#2a7044', '#3a8a52'], trees: 0.1, rocks: 0.015, water_: 0.16, mons: ['goblin', 'boar', 'spider'], more: 'mossrhino' },
  { name: '붉은 황무지', floor: 'waste', g1: '#c49a5c', g2: '#cca466', sp: '#a87e48', dirt: '#a8683c', stone: '#8a6a5a', water: '#c8552a', edge: '#5a3020', sky: '#2a1414', lava: true, flowers: ['#e8703a', '#f0d8a0'],
    leaf: ['#6a5a2a', '#84702e', '#9a8638', '#b09a48'], trees: 0.012, rocks: 0.05, water_: 0.14, mons: ['scorpion', 'lizard', 'duskbat'], more: 'firebuffalo' },
  { name: '서리 설원', floor: 'snow', g1: '#dfe9f2', g2: '#e9f1f8', sp: '#bfd0e0', dirt: '#a9bccf', stone: '#8c9cb0', water: '#6ab0e8', edge: '#5a6a80', sky: '#141c30', flowers: ['#8ad8f8', '#ffffff'],
    leaf: ['#2a5a5a', '#3a7272', '#e9f1f8', '#ffffff'], trees: 0.05, rocks: 0.03, water_: 0.2, mons: ['iceslime', 'wolf', 'snowisp'], more: 'icebear' },
  { name: '잊힌 묘지', floor: 'grave', g1: '#56705a', g2: '#5e7860', sp: '#465c50', dirt: '#6e6068', stone: '#8a8aa2', water: '#3a4a6a', edge: '#33293a', sky: '#12121e', flowers: ['#e8e4f0', '#a07ae0'],
    leaf: ['#33443a', '#3f5446', '#4d6654', '#5a7a62'], trees: 0.055, rocks: 0.012, water_: 0.12, mons: ['skel', 'ghost', 'bloodbat'], more: 'ghosthound' },
  { name: '독안개 늪', floor: 'swamp', g1: '#5c7038', g2: '#66793e', sp: '#46582e', dirt: '#6a5a38', stone: '#6a7458', water: '#5a7a3a', edge: '#33301e', sky: '#121a12', flowers: ['#c060e0', '#c8e060'],
    leaf: ['#33441e', '#445826', '#566e2e', '#6a8438'], trees: 0.07, rocks: 0.012, water_: 0.24, mons: ['toxmush', 'boglizard', 'bogspider'], more: 'reedmantis' },
  { name: '수정 갱도', floor: 'cave', g1: '#6e6478', g2: '#766c80', sp: '#584e64', dirt: '#8a6c54', stone: '#9088a4', water: '#3a6aa0', edge: '#352a40', sky: '#120e1c', flowers: ['#c070f0', '#60d0f0'],
    leaf: ['#5a3a7a', '#744a98', '#9060b8', '#b080d8'], trees: 0.04, rocks: 0.045, water_: 0.12, mons: ['miner', 'gemwisp', 'golem'], more: 'gemtortoise' },
  { name: '잿불 화산', floor: 'basalt', g1: '#5e4a4c', g2: '#665052', sp: '#48383e', dirt: '#7c4a3a', stone: '#6e5a60', water: '#d8542a', edge: '#33201f', sky: '#200c0c', lava: true, flowers: ['#ff8a3a', '#ffc050'],
    leaf: ['#3a2a2e', '#4c363a', '#5e4448', '#725458'], trees: 0.03, rocks: 0.04, water_: 0.2, mons: ['imp', 'lavascorp', 'lavagolem'], more: 'emberbird' },
  { name: '달빛 고목숲', floor: 'moon', g1: '#3a6078', g2: '#416880', sp: '#2c4c66', dirt: '#6a5e78', stone: '#7480a8', water: '#4a7ae0', edge: '#262440', sky: '#0c1024', flowers: ['#8af0f8', '#d8a8ff', '#ffffff'],
    leaf: ['#26387a', '#304a98', '#3e5eb8', '#5a7ad0'], trees: 0.09, rocks: 0.012, water_: 0.17, mons: ['moonwolf', 'moonwisp', 'treant'], more: 'moonmoth' },
  { name: '망령의 성채', floor: 'castle', g1: '#625e70', g2: '#6a6678', sp: '#4e4a5e', dirt: '#6e5450', stone: '#8c889c', water: '#4a2a4a', edge: '#2a2434', sky: '#100c18', flowers: ['#c03a5a', '#e0c070'],
    leaf: ['#3a3844', '#4a4856', '#5c5a68', '#706e7c'], trees: 0.045, rocks: 0.025, water_: 0.12, mons: ['guard', 'wraith', 'knight'], more: 'fangcup' },
  { name: '얼음 협곡', floor: 'glacier', g1: '#a8cce8', g2: '#b2d4ee', sp: '#8ab2d6', dirt: '#8aa0c4', stone: '#7aa0cc', water: '#3a7ac8', edge: '#38507c', sky: '#0e1830', flowers: ['#8ae4ff', '#c0b0ff'],
    leaf: ['#3a7aa8', '#5a9ac8', '#8ac8e8', '#d0f0ff'], trees: 0.05, rocks: 0.035, water_: 0.22, mons: ['icewolf', 'whelp', 'icegolem'], more: 'froststag' },
  { name: '용의 둥지', floor: 'nest', g1: '#6e4650', g2: '#764c56', sp: '#563640', dirt: '#8a5a48', stone: '#6a5678', water: '#e0482a', edge: '#2e1a26', sky: '#1a0a14', lava: true, flowers: ['#ff5a6a', '#ffb060'],
    leaf: ['#3a2434', '#4c3044', '#603e54', '#785068'], trees: 0.035, rocks: 0.035, water_: 0.18, mons: ['abyssimp', 'dragoon', 'drake'], more: 'drakehound' },
  { name: '산호 해안', floor: 'coast', g1: '#e0cc98', g2: '#e8d4a2', sp: '#c8b07e', dirt: '#c8a878', stone: '#c89a90', water: '#3ab0d0', edge: '#8a6a50', sky: '#0e2a3a', flowers: ['#ff8a7a', '#ffffff', '#7ae0e0'],
    leaf: ['#2a7a5a', '#389468', '#4cae78', '#6ac88e'], trees: 0.04, rocks: 0.03, water_: 0.27, mons: ['crab', 'lampjelly', 'waveserp'], more: 'thornpuffer' },
  { name: '모래 왕릉', floor: 'tomb', g1: '#d0a860', g2: '#d8b26a', sp: '#b48c48', dirt: '#a87848', stone: '#b89868', water: '#4a8a9a', edge: '#6a4828', sky: '#24180e', flowers: ['#f0d060', '#4ac0b0'],
    leaf: ['#5a7a3a', '#6e9046', '#84a452', '#9ab862'], trees: 0.035, rocks: 0.04, water_: 0.1, mons: ['scarab', 'mummy', 'tombserp'], more: 'dunerhino' },
  { name: '하늘 절벽', floor: 'cliff', g1: '#88b08a', g2: '#92ba92', sp: '#6e9a7a', dirt: '#a8a090', stone: '#a0a8b8', water: '#a8d8f8', edge: '#5a6a88', sky: '#3a5a8a', flowers: ['#ffffff', '#ffe070', '#8ab8ff'],
    leaf: ['#3a7a6a', '#4c9480', '#64ac94', '#84c8ac'], trees: 0.04, rocks: 0.045, water_: 0.24, mons: ['hawk', 'cloudwisp', 'cliffgarg'], more: 'cliffgriffin' },
  { name: '식인 정원', floor: 'garden', g1: '#4a7a3e', g2: '#528446', sp: '#3a6434', dirt: '#7a5a4a', stone: '#7a8068', water: '#7a3a7a', edge: '#33251e', sky: '#1a1020', flowers: ['#ff6aa0', '#ffd060', '#c080ff'],
    leaf: ['#2a5a2e', '#38703a', '#4a8848', '#64a45a'], trees: 0.1, rocks: 0.01, water_: 0.18, mons: ['pollen', 'thornbug', 'mawbloom'], more: 'petalmoth' },
  { name: '거인의 미궁', floor: 'maze', g1: '#7c7660', g2: '#847e68', sp: '#66604c', dirt: '#8a7454', stone: '#a09478', water: '#4a6a5a', edge: '#38301f', sky: '#16140c', flowers: ['#c0d060', '#e8e0c0'],
    leaf: ['#46542e', '#58683a', '#6c7e46', '#829656'], trees: 0.075, rocks: 0.04, water_: 0.1, mons: ['watcheye', 'mazegarg', 'bullman'], more: 'bluebuffalo' },
  { name: '태엽 공방', floor: 'works', g1: '#6a5c54', g2: '#72645c', sp: '#564a44', dirt: '#94683c', stone: '#8a7a70', water: '#3a4a4e', edge: '#2e221c', sky: '#181008', flowers: ['#f0b850', '#7af0e0'],
    leaf: ['#5a4632', '#70583c', '#886c48', '#a48658'], trees: 0.06, rocks: 0.035, water_: 0.12, mons: ['gearspider', 'clockman', 'steamgolem'], more: 'gearmantis' },
  { name: '핏빛 사원', floor: 'blood', g1: '#6a3e42', g2: '#724448', sp: '#542e34', dirt: '#8a5a4e', stone: '#8a6468', water: '#a01a2a', edge: '#2e1418', sky: '#1c060a', lava: true, flowers: ['#ff4a5a', '#f0c080'],
    leaf: ['#4a1a22', '#62242e', '#7c303a', '#98404a'], trees: 0.055, rocks: 0.025, water_: 0.16, mons: ['gorebat', 'bloodlich', 'ogre'], more: 'bloodbird' },
  { name: '무너진 천공섬', floor: 'ruin', g1: '#b0c4a8', g2: '#bacdb2', sp: '#94ac90', dirt: '#c8b88a', stone: '#d0ccc0', water: '#8ac0f0', edge: '#7a7488', sky: '#4a6aa8', flowers: ['#fff0a0', '#ffffff', '#a0c0ff'],
    leaf: ['#6a8a5a', '#80a26a', '#98ba7c', '#b4d094'], trees: 0.045, rocks: 0.04, water_: 0.26, mons: ['starhawk', 'skygolem', 'seraph'], more: 'dawngriffin' },
  { name: '심해 궁전', floor: 'deepsea', g1: '#2e5a74', g2: '#34627c', sp: '#24485e', dirt: '#4a6a7a', stone: '#5a86a0', water: '#123a6a', edge: '#142838', sky: '#04101e', flowers: ['#6af0e0', '#b080ff', '#ff90b0'],
    leaf: ['#1a5a62', '#247078', '#328a8e', '#48a8a6'], trees: 0.06, rocks: 0.025, water_: 0.2, mons: ['deepjelly', 'pearlcrab', 'deeplizard'], more: 'abysspuffer' },
  { name: '악몽의 서재', floor: 'library', g1: '#4e4058', g2: '#564660', sp: '#3e3248', dirt: '#7a5840', stone: '#6e6078', water: '#2a2040', edge: '#221a2a', sky: '#0e0814', flowers: ['#f0d890', '#9a7aff'],
    leaf: ['#3e2a4a', '#50385e', '#644874', '#7c5c8e'], trees: 0.07, rocks: 0.02, water_: 0.12, mons: ['bookghost', 'nighteye', 'inklich'], more: 'inkcup' },
  { name: '별무덤', floor: 'stars', g1: '#3a3c62', g2: '#40426a', sp: '#2e3052', dirt: '#5a4a72', stone: '#6a6a94', water: '#2a5ac8', edge: '#1a1a34', sky: '#060614', flowers: ['#ffe890', '#a0c0ff', '#ff9ac0'],
    leaf: ['#2a2a5a', '#383a72', '#4a4c8c', '#6264aa'], trees: 0.045, rocks: 0.04, water_: 0.16, mons: ['meteor', 'starknight', 'stardrake'], more: 'startortoise' },
  { name: '세계의 끝', floor: 'end', g1: '#3e2e44', g2: '#44334a', sp: '#302236', dirt: '#5e3850', stone: '#5a4a66', water: '#c02a7a', edge: '#180e1e', sky: '#0a0410', lava: true, flowers: ['#ff5a9a', '#c0a0ff'],
    leaf: ['#2e1a34', '#3e2646', '#50345a', '#684674'], trees: 0.045, rocks: 0.035, water_: 0.2, mons: ['fallen', 'voiddrake', 'doomogre'], more: 'voidbear' },
];
export const regionOf = (stage) => REGIONS[Math.floor((stage - 1) / 5) % REGIONS.length];
export const monsOf = (stage) => { const n = (stage - 1) % 5, R = regionOf(stage), L = R.mons.slice(0, n < 1 ? 1 : n < 3 ? 2 : 3); return lapOf(stage) ? [...L, R.more] : L; };   // 이 단계에 나오는 몬스터
// 모든 지역을 한 바퀴(120단계) 돌 때마다 몬스터의 이름 앞에 붙는 말과 전체 색. 다 쓰면 처음부터 다시 쓰고 뒤에 숫자가 붙는다
export const LAPS = [
  { pre: '강화된', col: '#4a90ff' }, { pre: '타락한', col: '#a040e0' }, { pre: '저주받은', col: '#50c040' },
  { pre: '피에 물든', col: '#e02838' }, { pre: '얼어붙은', col: '#60e0f0' }, { pre: '종말의', col: '#ffb020' },
];
export const lapOf = (stage) => { const n = Math.floor((stage - 1) / (REGIONS.length * 5)); return n ? { ...LAPS[(n - 1) % LAPS.length], again: Math.floor((n - 1) / LAPS.length) } : null; };
export const LAP_UP = 0.2;   // 한 바퀴 돌 때마다 몬스터의 체력과 공격력이 더 오르는 비율
export const lapPow = (stage) => 1 + LAP_UP * Math.floor((stage - 1) / (REGIONS.length * 5));
export const lapName = (name, stage) => { const L = lapOf(stage); return L ? `${L.pre} ${name}${L.again ? ' ' + (L.again + 1) : ''}` : name; };
export const stageLabel = (stage) => {
  const r = Math.floor((stage - 1) / 5);
  return `${regionOf(stage).name} ${r + 1}-${((stage - 1) % 5) + 1}`;
};

// 상점. 무기: [이름, 필요 레벨, 공격력, 값] / 방어구: [이름, 필요 레벨, 방어력, 체력, 값]
export const SHOP = {
  weapon: {
    warrior: [['낡은 검', 1, 4, 150], ['강철 검', 8, 12, 900], ['기사의 대검', 16, 26, 3500], ['서리강철 대검', 28, 42, 12000], ['용맹의 대검', 38, 56, 20000]],
    thief: [['녹슨 단검', 1, 4, 150], ['강철 단검', 8, 11, 900], ['그림자 칼날', 16, 24, 3500], ['까치독 단검', 28, 39, 12000], ['밤이슬 단검', 38, 52, 20000]],
    mage: [['나무 지팡이', 1, 5, 150], ['수정 지팡이', 8, 14, 900], ['별빛 지팡이', 16, 30, 3500], ['달무리 지팡이', 28, 48, 12000], ['하늘못 지팡이', 38, 65, 20000]],
    cleric: [['나무 철퇴', 1, 4, 150], ['은 철퇴', 8, 11, 900], ['새벽의 철퇴', 16, 23, 3500], ['종지기의 철퇴', 28, 38, 12000], ['순백의 철퇴', 38, 51, 20000]],
  },
  // 2차 전직 뒤에는 위 목록 대신 직업 무기를 판다. 순서는 CLASSES의 jobs와 같다
  jobWeapon: {
    warrior: [[['파수꾼의 기사검', 20, 28, 6000], ['성문지기의 기사검', 28, 38, 12000], ['백금 기사검', 50, 67, 32000], ['대장군의 기사검', 64, 85, 52000]], [['핏빛 양손대검', 20, 36, 6000], ['산을 가르는 양손대검', 28, 49, 12000], ['노을빛 양손대검', 50, 86, 32000], ['거인의 양손대검', 64, 109, 52000]]],
    thief: [[['그믐 암살검', 20, 28, 6000], ['까마귀 암살검', 28, 38, 12000], ['서리달 암살검', 50, 68, 32000], ['칠흑 암살검', 64, 86, 52000]], [['사냥꾼의 활', 20, 28, 6000], ['매깃 장궁', 28, 38, 12000], ['고목 장궁', 50, 68, 32000], ['천리 장궁', 64, 86, 52000]]],
    mage: [[['불씨 지팡이', 20, 35, 6000], ['폭풍눈 지팡이', 28, 47, 12000], ['세 갈래 원소 지팡이', 50, 84, 32000], ['하늘불 지팡이', 64, 107, 52000]], [['새싹 정령 지팡이', 20, 35, 6000], ['속삭이는 정령 지팡이', 28, 47, 12000], ['고목 정령 지팡이', 50, 84, 32000], ['왕의 정령 지팡이', 64, 107, 52000]]],
    cleric: [[['순례자의 홀', 20, 27, 6000], ['은종 홀', 28, 37, 12000], ['백합 홀', 50, 66, 32000], ['대성당의 홀', 64, 83, 52000]], [['수련 기사의 전투 망치', 20, 27, 6000], ['백은 전투 망치', 28, 37, 12000], ['성벽 전투 망치', 50, 66, 32000], ['광휘의 전투 망치', 64, 83, 52000]]],
  },
  armor: [['천 옷', 1, 2, 20, 120], ['가죽 갑옷', 8, 6, 60, 800], ['사슬 갑옷', 16, 13, 140, 3200], ['강철 갑옷', 28, 21, 236, 9000], ['왕실 갑옷', 44, 32, 364, 20000], ['영웅담의 갑옷', 64, 46, 524, 42000]],
  // 나머지 부위: [이름 앞에 붙는 말, 레벨, 값]. 이름 뒤는 직업별 부위 이름이고 수치는 GEAR의 같은 레벨 Normal과 같다
  parts: [['수습생의', 1, 60], ['여행자의', 8, 400], ['숙련자의', 16, 1600], ['정예의', 28, 5500], ['왕실의', 44, 12000], ['영웅담의', 64, 25000]],
  use: {
    hp: { name: '체력 물약', desc: '체력 40% 회복', price: 15 },
    mp: { name: '마나 물약', desc: '마나 40% 회복', price: 15 },
    atkS: { name: '힘의 주문서', desc: '60초 동안 공격력 20% 상승. 쓸수록 시간이 쌓임', price: 80, dur: 60, buff: { atk: 0.2 } },
    defS: { name: '수호의 주문서', desc: '60초 동안 방어력 40% 상승. 쓸수록 시간이 쌓임', price: 80, dur: 60, buff: { def: 0.4 } },
  },
};

/* ===== 장비 등급, 보스, 드롭 ===== */
// mul: 기본 수치 배율, opts: 추가 옵션 개수, dust: 분해하면 나오는 강화석 가루(DUST)
export const GRADES = [
  { id: 'normal', name: 'Normal', col: '#cfc9ba', mul: 1, opts: 0, dust: 1, pre: '평범한' },
  { id: 'rare', name: 'Rare', col: '#5fb0ff', mul: 1.15, opts: 1, dust: 2, pre: '빛나는' },
  { id: 'epic', name: 'Epic', col: '#bd84ff', mul: 1.3, opts: 2, dust: 4, pre: '영웅의' },
  { id: 'elite', name: 'Elite', col: '#3fe0a8', mul: 1.5, opts: 3, dust: 10, pre: '맹세의' },
  { id: 'legendary', name: 'Legendary', col: '#ffae3a', mul: 1.7, opts: 4, dust: 30 },   // 이름 앞에 보스의 이름표가 붙는다
  { id: 'mythic', name: 'Mythic', col: '#ff4f7a', mul: 2, opts: 5, dust: 100 },           // 직업별 고유 이름과 전용 이펙트
  { id: 'divine', name: 'Divine', col: '#d9c8ff', mul: 2.4, opts: 6, dust: 300 },        // 진주빛에 무지갯빛이 흐른다. DIVINE_LV부터의 장비에만 있다(장비만의 등급이라 페어리, 권능석, 칭호에는 없다)
];
export const MYTHIC = 5, DIVINE = 6;
export const STONES = GRADES.slice(0, DIVINE);   // 페어리와 권능석의 여섯 등급
// Divine: 장비 레벨이 DIVINE_LV 이상일 때 지역 보스와 레이드에서만 나온다. drop은 등급 비율(합 100)에 더하는 몫
export const DIVINE_LV = 200, DIVINE_DROP = { boss: 0.1, raid: 0.7 };
export const withDivine = (w, lv, p) => lv >= DIVINE_LV ? [...w, p] : w;
// 옵션, 특수 효과, 세트 효과는 장비 레벨이 높을수록 세진다. 저장에는 바탕 값만 있고 읽을 때마다 곱하니, 갖고 있던 장비도 함께 세진다
//  50레벨까지 그대로, at[1]레벨에 v[1]배, 그 뒤로 더 가파르게 올라 at[2]레벨에 v[2]배, 마지막 레벨부터는 그대로다(200레벨 1.43배, 240레벨 1.6배, 350레벨 1.9배). 재사용 시간과 공격 간격은 0에 가까워지지 않게 slow만큼만 오른다
export const GROWTH = { at: [50, 120, 240, 350], v: [1, 1.1, 1.6, 1.9], slow: 0.5 };
export const growAt = (lv, stat) => { const { at, v, slow } = GROWTH, i = lv < at[1] ? 0 : lv < at[2] ? 1 : 2, k = Math.min(1, Math.max(0, (lv - at[i]) / (at[i + 1] - at[i]))), n = v[i] + (v[i + 1] - v[i]) * k; return stat === 'cdr' || stat === 'aspd' ? 1 + (n - 1) * slow : n; };
// 강화치명타: 치명타 확률이 100%를 넘으면 넘친 만큼이 치명타가 한 번 더 세게 터질 확률이 된다. up: 그때 피해에 곱하는 배율
export const OVERCRIT = { up: 1.5 };
export const overCrit = (crit) => Math.min(1, Math.max(0, crit - 1));
export const critMean = (crit, cdmg) => 1 + Math.min(1, crit) * (cdmg - 1) + overCrit(crit) * cdmg * (OVERCRIT.up - 1);   // 한 대에 평균으로 곱해지는 배율
export const STAT_CAP = { cdr: 0.6, aspd: -0.65 };   // 재사용 시간 감소의 끝, 공격 간격이 줄어드는 비율의 끝
// 장비 합성(제작 탭): 같은 등급 n개로 한 등급 위의 장비 하나. top: 만들 수 있는 가장 높은 등급(Legendary). Mythic부터는 보스와 레이드에서만 얻는다
// gold[재료 등급]: 드는 골드(만들어질 레벨의 몬스터 몇 마리 몫인지). 지역 보스의 드롭을 모두 합성하면 Legendary가 두 배쯤 된다
export const FUSE = { n: 5, top: 4, gold: [20, 60, 200, 600] };
// 옵션 다시 뽑기(제작 탭): 골드와 강화석으로 장비의 옵션과 특수 효과를 새로 뽑는다. 범위는 떨어질 때와 같아서 드롭으로 얻을 수 없는 값은 나오지 않는다
// gold[등급]: 장비 레벨의 몬스터 몇 마리 몫인지, stone[등급]: 강화석, lock[잠근 옵션 수]: 둘 다에 곱하는 배율
// Lv.143 Mythic이 한 번에 20만 G쯤(켜 놓고 사냥하면 한 시간에 400만 G 안팎)이다. 잠가 가며 11칸을 모두 원하는 종류의 90% 넘는 값으로 맞추는 데 220번, 1억 5천만 G, 강화석 7,000개쯤 든다
export const REROLL = { gold: [0, 40, 80, 160, 320, 700, 1000], stone: [0, 1, 2, 4, 6, 10, 15], lock: [1, 1.5, 2, 3, 4, 5.5] };
// 장비 기본 수치(Normal 기준). k: 직업별 배율. 상점 장비와 비슷한 선에 맞춘다.
export const GEAR = {
  weapon: { base: (lv) => ({ atk: 3 + 1.4 * lv }), k: { warrior: 1, thief: 0.93, mage: 1.15, cleric: 0.9 } },
  armor: { base: (lv) => ({ def: 1.5 + 0.7 * lv, hp: 12 + 8 * lv }) },
  // 아래 부위는 수가 많아 하나하나는 작게 준다. opt: 추가 옵션 크기 배율(무기와 갑옷은 1)
  helm: { base: (lv) => ({ def: 1 + 0.12 * lv, hp: 4 + 1.2 * lv }), opt: 0.4 },
  glove: { base: (lv) => ({ atk: 1 + 0.06 * lv, def: 1 + 0.06 * lv }), opt: 0.4 },
  legs: { base: (lv) => ({ def: 1 + 0.12 * lv, hp: 4 + 1.2 * lv }), opt: 0.4 },
  boots: { base: (lv) => ({ def: 1 + 0.08 * lv, hp: 3 + 0.8 * lv }), opt: 0.4 },
  ring: { base: (lv) => ({ hp: 4 + 1.8 * lv, mp: 1 + 0.3 * lv }), opt: 0.5 },   // 반지와 귀걸이: 기본 수치는 작고 옵션이 중심이다
  ear: { base: (lv) => ({ hp: 2 + 0.7 * lv, mp: 2 + 0.8 * lv }), opt: 0.5 },
  off: { opt: 0.4 },   // 왼손의 기본 수치는 종류마다 다르다(OFF_BASE)
  bagMax: 60,
};
// 장비 부위. 반지와 귀걸이는 칸이 둘이라 장비 칸(PLACES)은 모두 11개다. 장비 칸의 이름이 G.eq와 G.enh의 열쇠다
export const PLACES = [
  ['weapon', 'weapon', '오른손'], ['off', 'off', '왼손'], ['helm', 'helm', '투구'], ['armor', 'armor', '갑옷'], ['glove', 'glove', '장갑'], ['legs', 'legs', '각반'], ['boots', 'boots', '신발'],
  ['ring1', 'ring', '반지 1'], ['ring2', 'ring', '반지 2'], ['ear1', 'ear', '귀걸이 1'], ['ear2', 'ear', '귀걸이 2'],
].map(([id, slot, name]) => ({ id, slot, name }));
export const SLOT_NAME = { weapon: '오른손', off: '왼손', helm: '투구', armor: '갑옷', glove: '장갑', legs: '각반', boots: '신발', ring: '반지', ear: '귀걸이' };
// 장비 칸 강화. 장비가 아니라 칸에 쌓여서 장비를 바꿔도 남는다. 실패는 없다.
//  per: 한 단계마다 그 칸에 낀 장비의 기본 수치(공격력, 방어력, 체력, 마나)가 느는 비율 / cap: 캐릭터 레벨에 따른 한도 / cost: n단계로 올릴 때 드는 강화석
export const ENH = { per: 0.02, every: 5, cap: (lv) => Math.floor(lv / 5), cost: (n) => n };
// 장비 분해: 등급마다 가루(GRADES의 dust)가 나오고 per개가 모이면 저절로 강화석 하나가 된다. 세트 장비는 가루 대신 레이드 조각이 된다(RAID.melt)
// Lv.128 기준 한 시간: 사냥터를 올라가면 강화석 20개쯤, 지역 보스만 되풀이해 잡으면 340개쯤(강화석 던전은 하루 40개 안팎). 칸 강화의 한도가 레벨에 묶여 있어 모은 만큼 세지지는 않는다
export const DUST = { per: 10 };
export const GEAR_NAME = {
  warrior: { weapon: '대검', helm: '투구', armor: '판금 갑옷', glove: '건틀릿', legs: '판금 각반', boots: '철갑 장화', myth: { weapon: '여명을 가른 대검', armor: '무너지지 않는 성벽' } },
  thief: { weapon: '단검', helm: '두건', armor: '가죽 갑옷', glove: '가죽 장갑', legs: '가죽 각반', boots: '소리 없는 장화', myth: { weapon: '달 없는 밤의 송곳니', armor: '그늘을 입은 자' } },
  mage: { weapon: '지팡이', helm: '고깔모자', armor: '로브', glove: '비단 장갑', legs: '비단 각반', boots: '비단신', myth: { weapon: '별의 심장', armor: '일곱 하늘의 로브' } },
  cleric: { weapon: '철퇴', helm: '성관', armor: '제의', glove: '축복의 장갑', legs: '은실 각반', boots: '순례자의 신', myth: { weapon: '첫 기도의 종', armor: '꺼지지 않는 성의' } },
};
export const ACC_NAME = { ring: ['반지', '인장 반지', '고리'], ear: ['귀걸이', '귀고리', '귀찌'] };
// 직업에 상관없는 부위의 Mythic 이름
export const MYTH_NAME = { helm: '새벽을 머리에 인 관', glove: '하늘을 움켜쥔 손', legs: '천 개의 고개를 넘은 각반', boots: '땅에 닿지 않는 걸음', ring: '맹세를 새긴 반지', ear: '이름 없는 왕의 귀걸이' };
// Divine 이름. arms와 off는 2차 갈래 순서. 여기에 없으면(새 직업, 전직 전) Mythic 이름 앞에 PRE가 붙는다
export const DIVINE_NAME = {
  pre: '하늘이 내린', all: { helm: '별들이 씌운 관', glove: '빛을 빚는 손', legs: '은하를 건넌 각반', boots: '구름 위의 발자국', ring: '하늘과 맺은 반지', ear: '첫 별의 메아리' },
  warrior: { arms: ['하늘에 바친 맹세', '해를 쪼갠 대검'], off: ['신들이 기댄 방패', '하늘을 묶은 사슬'], armor: '별이 벼린 갑주' },
  thief: { arms: ['새벽이 잊은 칼날', '별똥을 쏘는 활'], off: ['거울 속의 새벽', '유성이 담긴 화살통'], armor: '빛마저 놓친 옷' },
  mage: { arms: ['태초의 불씨를 쥔 지팡이', '정령들의 첫 나무'], off: ['세상이 태어난 구슬', '모든 이름의 첫 장'], armor: '은하를 두른 로브' },
  cleric: { arms: ['하늘 문을 여는 홀', '천둥을 담은 망치'], off: ['하늘의 눈물을 받은 성배', '아침이 머무는 방패'], armor: '빛으로 짠 성의' },
  fighter: { arms: ['별을 부순 쇄권', '숨결이 된 고리'], off: ['하늘의 대답', '별을 꿴 염주'], armor: '구름을 두른 도복' },
  painter: { arms: ['무지개를 찍은 붓', '하늘을 그린 먹붓'], off: ['세상의 첫 물감', '은하를 간 벼루'], armor: '첫 노을을 입은 옷' },
  bard: { arms: ['천둥을 노래하는 현', '별들이 켜는 하프'], off: ['아침을 부르는 나팔', '별빛이 맺힌 방울'], armor: '합창이 깃든 예복' },
};
// 왼손에 드는 것. 직업마다 [이름, 기본 수치 종류, Mythic 이름]이고 jobs는 2차 갈래 순서. 전직하면 가진 것도 바뀐다
export const OFF_BASE = {
  guard: (lv) => ({ def: 1 + 0.2 * lv, hp: 4 + 1.6 * lv }),   // 방패: 버티는 힘
  strike: (lv) => ({ atk: 1 + 0.12 * lv }),                    // 보조 무기: 공격력
  tome: (lv) => ({ atk: 1 + 0.08 * lv, mp: 3 + 0.8 * lv }),    // 책과 보주: 공격력과 마나
};
export const OFFHAND = {
  warrior: { base: ['방패', 'guard', '물러서지 않는 벽'], jobs: [['문장 방패', 'guard', '마지막 성문'], ['사슬 완갑', 'strike', '산을 끌던 사슬']] },
  thief: { base: ['왼손 단검', 'strike', '달그림자 송곳니'], jobs: [['왼손 암살검', 'strike', '그믐의 다른 얼굴'], ['화살통', 'strike', '비지 않는 화살통']] },
  mage: { base: ['마도서', 'tome', '끝나지 않는 책'], jobs: [['원소 보주', 'tome', '세 폭풍의 눈'], ['정령의 서', 'tome', '네 이름이 적힌 책']] },
  cleric: { base: ['기도서', 'tome', '첫 새벽의 기도서'], jobs: [['성배', 'tome', '마르지 않는 성배'], ['축성 방패', 'guard', '새벽을 지킨 방패']] },
};
// 2차 직업의 무기 종류(CLASSES의 jobs와 같은 순서). 전직하면 갖고 있던 무기도 이 종류로 바뀌고, 그 뒤로는 이 무기만 나온다.
// k: 공격력 배율, mods: 등급과 상관없이 늘 붙는 고유 성능, myth: Mythic 이름
export const JOB_WEAPON = {
  warrior: [
    { name: '기사검', myth: '무너지지 않는 맹세', k: 0.92, mods: [['def', 'pct', 0.3]] },
    { name: '양손대검', myth: '여명을 삼킨 대검', k: 1.18, mods: [['aspd', 'pct', 0.08]] },
  ],
  thief: [
    { name: '암살검', myth: '달 없는 밤의 쌍둥이', k: 1, mods: [['cdmg', 'flat', 0.12]] },
    { name: '활', myth: '바람보다 먼저 닿는 활', k: 1, mods: [['range', 'flat', 0.4]] },
  ],
  mage: [
    { name: '원소 지팡이', myth: '세 폭풍의 심장', k: 1, mods: [['sdmg', 'flat', 0.08]] },
    { name: '정령 지팡이', myth: '네 왕이 맺은 약속', k: 1, mods: [['pet', 'flat', 0.2]] },
  ],
  cleric: [
    { name: '홀', myth: '첫 기도의 홀', k: 1, mods: [['heal', 'pct', 0.12]] },
    { name: '전투 망치', myth: '새벽을 여는 망치', k: 1, mods: [['def', 'pct', 0.2]] },
  ],
};
// 추가 옵션: [수치 이름, 표시, 최소, 최대, 방식]. 같은 옵션은 한 장비에 한 번만 붙는다.
export const OPTS = [
  ['atk', '공격력', 0.03, 0.06, 'pct'], ['def', '방어력', 0.04, 0.09, 'pct'], ['hp', '최대 체력', 0.04, 0.08, 'pct'],
  ['mp', '최대 마나', 0.05, 0.12, 'pct'], ['crit', '치명타 확률', 0.01, 0.03, 'flat'], ['aspd', '공격 간격', -0.05, -0.02, 'pct'],
];
// 반지와 귀걸이 옵션. 치명타 확률과 공격 간격은 다른 장비와 같은 수치를 쓴다
export const ACC_OPTS = [
  ...OPTS.filter(o => o[0] === 'crit' || o[0] === 'aspd'),
  ['cdmg', '치명타 피해', 0.05, 0.1, 'flat'], ['sdmg', '스킬 피해', 0.03, 0.06, 'flat'], ['cdr', '재사용 시간 감소', 0.02, 0.04, 'flat'],
  ['mpr', '마나 회복', 0.08, 0.15, 'pct'], ['gold', '골드 획득', 0.08, 0.15, 'flat'], ['exp', '경험치 획득', 0.05, 0.1, 'flat'],
];
// 무기 특수 효과. 옵션 개수는 GRADES.opts대로 등급마다 하나씩 늘고, 무기는 첫 옵션(basic개)만 기본 옵션, 나머지는 특수 효과다.
// 그래서 Epic 1개, Elite 2개, Legendary 3개, Mythic 4개, Divine 5개. k: 등급별 세기 배율(Normal → Divine)
//  mod  : 능력치로 더한다 / proc: 공격이나 스킬이 맞을 때 값(확률)만큼 발동한다. gap초에 한 번까지만
//  score: 장비 비교 점수에 반영하는 비중
export const SPECIAL = { basic: 1, k: [0, 0, 1, 1.1, 1.2, 1.4, 1.6], gap: 0.5 };
export const EFFECTS = {
  ls: { name: '흡혈', lo: 0.02, hi: 0.03, mod: true, score: 2.5, text: '준 피해의 #만큼 체력 회복' },
  cdmg: { name: '치명', lo: 0.2, hi: 0.3, mod: true, score: 0.25, text: '치명타 피해 +#' },
  sdmg: { name: '마력', lo: 0.1, hi: 0.15, mod: true, score: 0.5, text: '스킬 피해 +#' },
  cdr: { name: '신속', lo: 0.05, hi: 0.08, mod: true, score: 0.6, text: '스킬 재사용 시간 −#' },
  bolt: { name: '번개', lo: 0.1, hi: 0.15, proc: true, mul: 0.8, hits: 3, r: 3, col: '#fff27a', score: 0.7, text: '# 확률로 적 3명에게 번개, 80% 피해' },
  burn: { name: '화염', lo: 0.12, hi: 0.18, proc: true, mul: 0.3, dur: 3, col: '#ff8a3a', score: 0.6, text: '# 확률로 3초 동안 불태워 매초 30% 피해' },
  frost: { name: '서리', lo: 0.1, hi: 0.15, proc: true, dur: 2, col: '#bfe8ff', score: 0.4, text: '# 확률로 2초 동안 느리게 만듦' },
};
export const DROP_SLOT = { weapon: 0.16, off: 0.1, helm: 0.08, armor: 0.12, glove: 0.08, legs: 0.08, boots: 0.08, ring: 0.15, ear: 0.15 };   // 떨어지는 장비의 부위 비율
// 드롭: chance 확률로 하나가 나오고, 등급은 weights 비율(Normal → Mythic)로 정한다.
export const DROPS = {
  mini: { chance: 0.45, weights: [50, 33, 13, 3.4, 0.5, 0.1] },   // 매 단계 보스
  boss: { chance: 1, weights: [0, 58, 27, 11, 3.4, 0.6] },    // 5단계마다 나오는 지역 보스
};
export const BOSS_EVERY = 5;
// 보스·지역 보스 배율. hit: 근접 공격이 닿는 거리(칸), size: 그림 크기
export const BOSS_STAT = {
  mini: { hp: 8, atk: 1.7, exp: 6, gold: 10, hit: 1.5, size: 2 },
  boss: { hp: 12, atk: 1.5, exp: 12, gold: 25, hit: 1.9, size: 3 },
};
// 지역 보스(REGIONS와 같은 순서). skills는 번갈아 쓴다. 바닥에 표시된 원을 벗어나면 피해를 받지 않는다.
//  slam: 자기 주변 내려찍기 / leap: 내 자리로 뛰어들기 / rain: 내 주변 n곳에 떨어뜨리기 / summon: 부하 n마리
export const BOSSES = [
  { name: '늪을 삼킨 왕슬라임', tag: '늪왕의', kind: 'slime', tint: '#3fbf8a', col: '#6ae8a8', cd: 5, skills: [{ t: 'slam', r: 2.6, wait: 1.2, mul: 1.6 }, { t: 'summon', n: 2 }] },
  { name: '숲그늘 대족장', tag: '숲그늘의', kind: 'goblin', tint: '#9a5ad0', col: '#c88aff', cd: 4.5, skills: [{ t: 'leap', r: 1.8, wait: 1.0, mul: 1.6 }, { t: 'slam', r: 2.4, wait: 1.1, mul: 1.5 }] },
  { name: '잿불 날개', tag: '잿불의', kind: 'bat', fire: true, tint: '#e0482a', col: '#ff8a3a', cd: 4.5, skills: [{ t: 'rain', n: 4, r: 1.3, wait: 1.1, mul: 1.5 }, { t: 'leap', r: 1.6, wait: 0.9, mul: 1.6 }] },
  { name: '서리 군주', tag: '서리왕의', kind: 'goblin', art: 'frost', tint: '#8ad8f0', col: '#bfe8ff', cd: 4, skills: [{ t: 'rain', n: 5, r: 1.3, wait: 1.1, mul: 1.5 }, { t: 'slam', r: 2.8, wait: 1.2, mul: 1.7 }, { t: 'summon', n: 2 }] },
  { name: '묘지기 해골왕', tag: '해골왕의', kind: 'skel', tint: '#6affb0', col: '#6affb0', cd: 4, skills: [{ t: 'summon', n: 2 }, { t: 'slam', r: 2.6, wait: 1.1, mul: 1.6 }, { t: 'rain', n: 4, r: 1.3, wait: 1.1, mul: 1.5 }] },
  { name: '늪그물 여왕', tag: '거미여왕의', kind: 'bogspider', tint: '#9ae05a', col: '#b0f060', cd: 4, skills: [{ t: 'leap', r: 1.9, wait: 0.9, mul: 1.6 }, { t: 'rain', n: 5, r: 1.2, wait: 1.1, mul: 1.4 }, { t: 'summon', n: 2 }] },
  { name: '수정심장 거신', tag: '거신의', kind: 'golem', tint: '#d070f0', col: '#e0a0ff', cd: 4.2, skills: [{ t: 'slam', r: 3.0, wait: 1.3, mul: 1.8 }, { t: 'rain', n: 6, r: 1.2, wait: 1.1, mul: 1.4 }] },
  { name: '화구의 마왕', tag: '마왕의', kind: 'imp', fire: true, tint: '#ff7a3a', col: '#ff8a3a', cd: 3.8, skills: [{ t: 'rain', n: 6, r: 1.3, wait: 1.1, mul: 1.5 }, { t: 'leap', r: 1.9, wait: 0.9, mul: 1.6 }, { t: 'summon', n: 2 }] },
  { name: '천년 고목왕', tag: '고목왕의', kind: 'treant', tint: '#8af0f8', col: '#8af0f8', cd: 4, skills: [{ t: 'slam', r: 3.0, wait: 1.2, mul: 1.7 }, { t: 'summon', n: 3 }, { t: 'rain', n: 5, r: 1.3, wait: 1.1, mul: 1.5 }] },
  { name: '검은 성의 기사단장', tag: '기사단장의', kind: 'knight', tint: '#d070ff', col: '#c88aff', cd: 3.6, skills: [{ t: 'leap', r: 2.0, wait: 0.9, mul: 1.7 }, { t: 'slam', r: 2.8, wait: 1.0, mul: 1.7 }, { t: 'summon', n: 2 }] },
  { name: '빙벽의 늑대왕', tag: '늑대왕의', kind: 'icewolf', tint: '#7ac0f0', col: '#bfe8ff', cd: 3.4, skills: [{ t: 'leap', r: 1.8, wait: 0.8, mul: 1.6 }, { t: 'leap', r: 1.8, wait: 0.8, mul: 1.6 }, { t: 'summon', n: 2 }, { t: 'rain', n: 6, r: 1.2, wait: 1.0, mul: 1.5 }] },
  { name: '심연의 고룡', tag: '고룡의', kind: 'drake', fire: true, tint: '#ff4a5a', col: '#ff6a4a', cd: 3.5, skills: [{ t: 'rain', n: 7, r: 1.3, wait: 1.0, mul: 1.6 }, { t: 'slam', r: 3.2, wait: 1.2, mul: 1.8 }, { t: 'leap', r: 2.0, wait: 0.9, mul: 1.7 }] },
  { name: '산호성 집게왕', tag: '집게왕의', kind: 'crab', tint: '#c8503a', col: '#ff9a80', cd: 3.6, skills: [{ t: 'slam', r: 2.8, wait: 1.1, mul: 1.7 }, { t: 'rain', n: 6, r: 1.3, wait: 1.0, mul: 1.5 }, { t: 'summon', n: 2 }] },
  { name: '잠들지 않는 태양왕', tag: '태양왕의', kind: 'mummy', tint: '#c8b488', col: '#ffd860', cd: 3.6, skills: [{ t: 'summon', n: 3 }, { t: 'leap', r: 2.0, wait: 0.9, mul: 1.7 }, { t: 'rain', n: 6, r: 1.3, wait: 1.0, mul: 1.5 }] },
  { name: '폭풍을 부르는 매왕', tag: '폭풍매의', kind: 'hawk', tint: '#4a6ac8', col: '#8ac8ff', cd: 3.3, skills: [{ t: 'leap', r: 1.9, wait: 0.8, mul: 1.6 }, { t: 'rain', n: 7, r: 1.2, wait: 1.0, mul: 1.5 }, { t: 'leap', r: 1.9, wait: 0.8, mul: 1.6 }] },
  { name: '정원을 삼킨 여왕꽃', tag: '여왕꽃의', kind: 'mawbloom', tint: '#8a2a6a', col: '#c0f060', cd: 3.5, skills: [{ t: 'rain', n: 7, r: 1.3, wait: 1.1, mul: 1.5 }, { t: 'summon', n: 3 }, { t: 'slam', r: 3.0, wait: 1.1, mul: 1.7 }] },
  { name: '미궁의 주인', tag: '미궁왕의', kind: 'bullman', tint: '#7a4238', col: '#ffb060', cd: 3.3, skills: [{ t: 'leap', r: 2.1, wait: 0.8, mul: 1.7 }, { t: 'slam', r: 3.1, wait: 1.1, mul: 1.8 }, { t: 'leap', r: 2.1, wait: 0.8, mul: 1.7 }] },
  { name: '멈추지 않는 공방장', tag: '공방장의', kind: 'clockman', tint: '#b8763a', col: '#ffb870', cd: 3.4, skills: [{ t: 'summon', n: 3 }, { t: 'rain', n: 7, r: 1.2, wait: 0.9, mul: 1.5 }, { t: 'slam', r: 3.0, wait: 1.1, mul: 1.8 }] },
  { name: '피의 대사제', tag: '대사제의', kind: 'bloodlich', tint: '#8a1f3a', col: '#ff6a7a', cd: 3.2, skills: [{ t: 'rain', n: 8, r: 1.3, wait: 1.0, mul: 1.6 }, { t: 'summon', n: 3 }, { t: 'slam', r: 2.8, wait: 1.0, mul: 1.7 }] },
  { name: '천공의 심판자', tag: '심판자의', kind: 'seraph', tint: '#e8d8a0', col: '#fff0a0', cd: 3.2, skills: [{ t: 'leap', r: 2.0, wait: 0.8, mul: 1.7 }, { t: 'rain', n: 8, r: 1.2, wait: 1.0, mul: 1.6 }, { t: 'slam', r: 3.1, wait: 1.1, mul: 1.8 }] },
  { name: '심해를 두른 바다뱀', tag: '바다뱀의', kind: 'waveserp', tint: '#2a6a9a', col: '#6af0e0', cd: 3.2, skills: [{ t: 'slam', r: 3.2, wait: 1.1, mul: 1.8 }, { t: 'rain', n: 8, r: 1.3, wait: 1.0, mul: 1.5 }, { t: 'summon', n: 3 }] },
  { name: '잠을 먹는 눈', tag: '악몽의', kind: 'nighteye', tint: '#4a3a6a', col: '#c08aff', cd: 3.1, skills: [{ t: 'rain', n: 9, r: 1.2, wait: 1.0, mul: 1.5 }, { t: 'summon', n: 3 }, { t: 'slam', r: 3.0, wait: 1.0, mul: 1.8 }] },
  { name: '별을 먹는 석상', tag: '별지기의', kind: 'cliffgarg', tint: '#3c4676', col: '#8af0ff', cd: 3.1, skills: [{ t: 'leap', r: 2.2, wait: 0.8, mul: 1.7 }, { t: 'rain', n: 9, r: 1.2, wait: 0.9, mul: 1.6 }, { t: 'slam', r: 3.2, wait: 1.1, mul: 1.8 }] },
  { name: '세계를 닫는 자', tag: '종말의', kind: 'fallen', art: 'end', fire: true, tint: '#4a1648', col: '#ff5a9a', cd: 3, skills: [{ t: 'rain', n: 9, r: 1.3, wait: 0.9, mul: 1.6 }, { t: 'leap', r: 2.2, wait: 0.8, mul: 1.8 }, { t: 'summon', n: 3 }, { t: 'slam', r: 3.4, wait: 1.1, mul: 1.9 }] },
];
// 이 단계의 지역에 필요한 그림 이름(js/sheets.js)
export const artOf = (stage) => { const R = regionOf(stage), B = bossOf(stage); return ['map:' + REGIONS.indexOf(R), ...(lapOf(stage) ? [...R.mons, R.more] : R.mons).flatMap(k => ['mon:' + MONSTERS[k].art, `mon:${MONSTERS[k].art}:mini`]), `mon:${B.art || MONSTERS[B.kind].art}:boss`]; };
// 사냥터 밖의 전투(js/game.js의 G.run)에 필요한 그림 이름
export const artOfRun = (R) => { const B = typeof R.boss === 'object' ? R.boss : bossOf(R.lv); return [...(R.region.path ? ['map:deeps'] : []), ...(R.region.path?.spire ? ['map:' + R.region.path.spire] : []), ...(R.region.lawn ? ['map:' + R.region.trees_] : []), 'map:' + R.region.art, ...R.mons.flatMap(k => ['mon:' + MONSTERS[k].art, `mon:${MONSTERS[k].art}:mini`]), ...[B, ...(R.bosses || [])].filter(Boolean).map(B => `mon:${B.art || MONSTERS[B.kind].art}:boss`)]; };
/* ===== 무한의 탑 ===== */
// 층마다 몬스터 레벨이 1씩 오른다. 보상은 층마다 처음 깰 때 한 번만 준다(되풀이해서 벌 수 없게).
export const TOWER = {
  lv: 50,                         // 열리는 레벨. 1층 몬스터의 레벨이기도 하다
  count: 12, limit: 60,           // 보통 층: 이만큼을 제한 시간(초) 안에 모두 잡는다
  mini: 5, big: 10, bossLimit: 90, guards: 4,   // 5층마다 보스, 10층마다 지역 보스. 부하 수
  hp: 1.3, atk: 1.15, grow: 0.25,   // 같은 레벨 사냥터 몬스터에 곱하는 배율. 층이 오를수록 √층에 비례해 더 세진다(towerPow)
  late: 0.05, lateAt: 90,   // lateAt층을 넘으면 한 층마다 배율에 late를 더 더한다. 120레벨이 두 배 높은 몬스터까지 이기지 않게
  heal: 0.4,                      // 층을 깨면 회복하는 체력과 마나
  gold: 30, exp: 15, expCap: 0.05,   // 보상: 그 층 몬스터 n마리 몫. 경험치는 레벨업에 필요한 양의 expCap을 넘지 않는다
  gem: { mini: 5, big: 2, grade: (f) => Math.min(ELEM.grades, 2 + Math.floor((f - 1) / 20)) },   // 속성석: 보스 층은 한 속성(불부터 차례로)으로 n개, 지역 보스 층은 여섯 속성 모두 n개씩. 20층마다 등급이 오른다
  stoneK: { mini: 1, big: 2 },    // 강화석: 같은 레벨 강화석 던전 한 번 몫의 배율
  retry: 0.05, again: 30,   // 자동 도전: 막힌 뒤 레벨이 오르거나, 전투력이 retry만큼 늘거나, again분이 지나면 다시 도전한다
  bossK: 2,                       // 보스 층과 지역 보스 층의 골드·경험치 배율
  frag: { mini: 1, big: 3 },      // 각인석 조각과 권능석 조각을 저마다 이만큼
  gear: { mini: [0, 70, 24, 5, 0.9, 0.1], big: [0, 0, 70, 23, 6, 1] },   // 보스 층과 지역 보스 층의 장비 등급 비율(Normal → Mythic). 반드시 하나 나온다
};
// 탑의 바닥: 허공에 뜬 둥근 돌바닥. 10층마다 색이 바뀐다. art: 바위 그림을 빌려 올 지역 번호
const towerFloor = (g, stone, edge, sky, mark = 'star', trim = '') => ({ name: '무한의 탑', floor: 'arena', mark, trim, disc: 9.5, art: 'arena', g1: g, g2: g, sp: g, dirt: stone, stone, water: edge, edge, sky, flowers: [stone], leaf: [edge, edge, stone, stone], trees: 0, rocks: 0, water_: 0 });
const TOWER_FLOORS = [towerFloor('#3e3a4e', '#8c879c', '#2c2838', '#0b0a14', 'star', '#a08a5a'), towerFloor('#2e4450', '#7d9aa8', '#1e303a', '#060e14', 'wave', '#4a8a9a'), towerFloor('#50383a', '#a48680', '#3a2426', '#140808', 'flame', '#74524a'), towerFloor('#46402c', '#aa9c74', '#322c1c', '#100d06', 'eye', '#a87e3a')];
export const towerLv = (f) => TOWER.lv + f - 1;
export const towerBoss = (f) => f % TOWER.big === 0 ? 2 : f % TOWER.mini === 0 ? 1 : 0;   // 0 없음, 1 보스, 2 지역 보스
export const towerPow = (f) => 1 + TOWER.grow * Math.sqrt(f - 1) + TOWER.late * Math.max(0, f - TOWER.lateAt);
export const towerZone = (f) => Math.floor((f - 1) / 10);
export const towerRegion = (f) => TOWER_FLOORS[towerZone(f) % TOWER_FLOORS.length];
export const towerGear = (f) => [null, TOWER.gear.mini, TOWER.gear.big][towerBoss(f)];   // 장비 등급 비율. 보통 층은 null
export function towerMats(f) {   // 보스 층과 지역 보스 층의 재료 { stone 강화석, g 속성석 등급, gem { 속성: 개수 }, frag 각인석 조각과 권능석 조각 }. 보통 층은 null
  const b = towerBoss(f), k = b === 2 ? 'big' : 'mini', E = Object.keys(ELEMENTS); if (!b) return null;
  return { stone: DUNGEON.stone(towerLv(f)) * TOWER.stoneK[k], g: TOWER.gem.grade(f), gem: Object.fromEntries((b === 2 ? E : [E[Math.floor(f / TOWER.big) % E.length]]).map(e => [e, TOWER.gem[k]])), frag: TOWER.frag[k] };
}
export const towerFrags = (f) => Math.floor(f / TOWER.big) * TOWER.frag.big + (Math.floor(f / TOWER.mini) - Math.floor(f / TOWER.big)) * TOWER.frag.mini;   // f층까지 모두 깼을 때의 조각
export function giveMats(s, m) { if (!m) return; s.bag.stone = (s.bag.stone || 0) + m.stone; for (const e in m.gem) s.gem[e][m.g - 1] += m.gem[e]; if (m.frag && s.rune && s.pow) { s.rune.frag += m.frag; s.pow.frag += m.frag; } }   // s: G 또는 저장된 캐릭터
export function towerReward(f, lv) {   // lv: 내 레벨. 층의 레벨이 더 높아도 내 레벨까지만 쳐 준다
  const b = towerBoss(f), k = b ? TOWER.bossK : 1, m = monStat(Math.min(towerLv(f), lv));
  return { gold: Math.round(m.gold * TOWER.gold * k), exp: Math.round(Math.min(m.exp * TOWER.exp, expNeed(lv) * TOWER.expCap) * k) * expUp(lv), gear: towerGear(f), mats: towerMats(f) };
}
export const isBossStage = (stage) => stage % BOSS_EVERY === 0;
export const bossOf = (stage) => { const B = BOSSES[Math.floor((stage - 1) / 5) % BOSSES.length]; return { ...B, name: lapName(B.name, stage) }; };

/* ===== 속성과 요일 던전 ===== */
// 속성마다 약점(weak)이 하나씩 있다. 물 > 불 > 바람 > 땅 > 물, 빛과 어둠은 서로 약하다
export const ELEMENTS = {
  fire: { name: '불', col: '#ff8a4a', weak: 'water' }, water: { name: '물', col: '#6ab4ff', weak: 'earth' }, wind: { name: '바람', col: '#8af0b0', weak: 'fire' },
  earth: { name: '땅', col: '#dcae66', weak: 'wind' }, light: { name: '빛', col: '#fff0a0', weak: 'dark' }, dark: { name: '어둠', col: '#c08aff', weak: 'light' },
};
// 지역의 속성. 그 지역 몬스터와 보스가 모두 이 속성이다. 새 지역을 더하면 여기에도 적는다
export const REGION_EL = {
  '바람 초원': 'wind', '속삭이는 숲': 'earth', '붉은 황무지': 'earth', '서리 설원': 'water', '잊힌 묘지': 'dark', '독안개 늪': 'water',
  '수정 갱도': 'earth', '잿불 화산': 'fire', '달빛 고목숲': 'light', '망령의 성채': 'dark', '얼음 협곡': 'wind', '용의 둥지': 'fire',
  '산호 해안': 'water', '모래 왕릉': 'light', '하늘 절벽': 'wind', '식인 정원': 'earth', '거인의 미궁': 'earth', '태엽 공방': 'fire',
  '핏빛 사원': 'dark', '무너진 천공섬': 'light', '심해 궁전': 'water', '악몽의 서재': 'dark', '별무덤': 'light', '세계의 끝': 'dark',
};
export const elOf = (region) => region.el || REGION_EL[region.name];   // 없으면 undefined(약점 없음)
// 속성 힘: 속성석으로 올린다. 그 속성에 약한 몬스터에게 주는 피해가 단계마다 up만큼 는다
// 속성석은 1~5등급. 속성 힘은 per단계마다 한 등급 높은 속성석이 든다(1~2단계 1등급, …, 9~10단계 5등급). 낮은 등급 merge개는 위 등급 1개와 같다
export const ELEM = { max: 10, up: 0.02, grades: 5, per: 2, merge: 3, grade: (next) => Math.ceil(next / ELEM.per), cost: (next) => next % 2 ? 10 : 20 };
// 전투력(js/game.js의 might): 공격과 버티는 힘을 하나로 합친 수. 화면에 보이는 값과 탑에 다시 도전할 때 견주는 값이 같다
// out·live: 공격·생존 쪽에 수치만큼 곱해 주는 능력치와 그 비중(치명타, 공격 간격, 스킬 피해, 회피는 식에서 바로 센다). skill: 배운 액티브 1레벨마다. mana: 마나와 마나 회복을 곱한 값의 지수. k: 보기 좋은 크기로 키우는 배율
export const MIGHT = { k: 6, chain: 0.016, byDef: 0.6, paint: 0.35, skill: 0.01, mana: 0.1, shield: 0.4, soak: 0.2, out: { cdr: 0.6, venom: 0.5, dotUp: 0.3, pet: 0.3, thorns: 0.2, link: 0.19, song: 0.2, giant: 0.5, echo: 0.6, blast: 0.08, keep: 0.2, trait: 0.15 }, live: { ls: 2.5, regen: 4, heal: 0.3, aid: 0.15, hold: 0.05, killHp: 2, revive: 0.25 }, rune: 4 };   // rune: 낀 각인 스킬 하나를 스킬 레벨 몇 개로 칠지(각인석 레벨은 따로 더한다)
/* ===== 무기 속성 =====
   속성석으로 무기에 속성을 입히면 기본 공격에만 그 속성의 효과가 붙는다. 단계는 속성마다 캐릭터에 쌓이고(G.inf) 무기를 바꿔도 남으며, 입힐 속성은 언제든 바꾼다. 규칙은 js/game.js의 INFUSE_HIT, 단계 올리기는 js/dungeon.js, 화면은 js/infuseui.js
   속성 힘(약점 피해), 권능석(가끔 터짐), 페어리와 겹치지 않게 늘 붙는 작은 효과로 둔다
   per단계마다 한 등급 높은 속성석이 든다. worth: 전투력에서 공격이나 버티는 힘(guard: true)이 느는 비율 [1단계, 끝] */
export const INFUSE = { max: 20, per: 4, grade: (n) => Math.ceil(n / INFUSE.per), cost: (n) => 10 + (n - 1) % INFUSE.per * 5, worth: [0.01, 0.07] };
// [1단계, 끝 단계]는 그 사이를 고르게 오른다. text의 {이름}에 %로 들어간다(t, n은 그대로)
export const INFUSES = {
  fire: { role: '한 적을 오래', text: '{t}초 동안 매초 공격력의 {dot}% 화상. {n}번까지 겹침', dot: [0.15, 0.6], n: 3, t: 4 },
  water: { role: '버티기', guard: true, text: '{t}초 동안 이동이 느려지고 공격 간격이 {cut}% 길어짐. 보스는 절반', cut: [0.1, 0.4], t: 2.5 },
  wind: { role: '여러 적', text: '칼바람이 맞은 적과 그 주변에 공격력의 {mul}% 피해', mul: [0.08, 0.3], r: 1.6 },
  earth: { role: '단단한 적', text: '{t}초 동안 적의 방어력 {cut}% 감소. 동료의 공격에도 적용', cut: [0.1, 0.35], t: 4 },
  light: { role: '회복', guard: true, text: '최대 체력의 {hp}%와 최대 마나의 {mp}% 회복. {t}초에 한 번', hp: [0.005, 0.025], mp: [0.005, 0.02], t: 1 },
  dark: { role: '마무리', text: '잃은 체력이 많은 적일수록 큰 어둠 피해. 최대 공격력의 {mul}%', mul: [0.2, 0.7] },
};
export const infuseAt = (id, n) => { const k = (n - 1) / (INFUSE.max - 1); return Object.fromEntries(Object.entries(INFUSES[id]).map(([a, v]) => [a, Array.isArray(v) ? v[0] + (v[1] - v[0]) * k : v])); };
export const infuseStep = (n) => Math.ceil(n / INFUSE.per);   // 무기에 보이는 빛의 단계(1~5)
export const infuseText = (id, n) => { const v = infuseAt(id, n); return v.text.replace(/\{(\w+)\}/g, (_, k) => k === 't' || k === 'n' ? v[k] : +(v[k] * 100).toFixed(1)); };
export const newInfuse = () => ({ on: '', lv: Object.fromEntries(Object.keys(ELEMENTS).map(k => [k, 0])) });   // on: 입힌 속성(없으면 ''), lv: 속성마다의 단계
export const newGems = () => Object.fromEntries(Object.keys(ELEMENTS).map(k => [k, Array(ELEM.grades).fill(0)]));
// 던전: 깨야 횟수가 줄어든다.  tries: 하루 횟수(월~토의 그날 속성 던전, 일요일의 던전마다, 강화석 던전). exp·gold는 같은 레벨 몬스터 몇 마리분인지로 적는다. 경험치는 레벨업에 필요한 양의 expCap을 넘지 않는다
// 단계: 1단계 몬스터가 lv레벨이고 한 단계마다 stepLv씩 오른다. hp·atk는 같은 레벨 사냥터 몬스터에 곱하는 배율
export const DUNGEON = { lv: 20, stepLv: 5, hp: 1.3, atk: 1.1, tries: { day: 3, sun: 1, stone: 2 }, count: 20, limit: 180, exp: 20, expCap: 0.1, gold: 40, gem: (step) => 5 + (step - 1) % 4, gemGrade: (step) => Math.min(ELEM.grades, 1 + Math.floor((step - 1) / 4)), stone: (lv) => 8 + Math.floor(lv / 10) };
Object.assign(MONSTERS, {
  dFire1: { name: '불꽃 정령', art: 'wisp', tint: '#ff8a3a', hp: 0.85, atk: 0.9, spd: 1.8, fly: 6, shot: { r: 3.6, col: '#ffb060' } },
  dFire2: { name: '화로 임프', art: 'imp', tint: '#d8402a', hp: 1.0, atk: 1.1, spd: 2.2 },
  dWater1: { name: '물방울 슬라임', art: 'slime', tint: '#4a9af0', hp: 1.1, atk: 0.9, spd: 1.6, chill: 1 },
  dWater2: { name: '여울비늘 파수병', art: 'lizard', tint: '#3a80c8', hp: 1.1, atk: 1.1, spd: 2.1 },
  dWind1: { name: '돌개 정령', art: 'wisp', tint: '#7ae0a8', hp: 0.85, atk: 0.9, spd: 2.0, fly: 6, shot: { r: 3.6, col: '#b0ffd0' } },
  dWind2: { name: '바람갈기 늑대', art: 'wolf', tint: '#5aa87a', hp: 0.95, atk: 1.1, spd: 2.7, charge: 1 },
  dEarth1: { name: '땅굴 멧돼지', art: 'boar', tint: '#a07a48', hp: 1.1, atk: 1.0, spd: 1.8, charge: 1 },
  dEarth2: { name: '진흙 골렘', art: 'golem', tint: '#a87c50', hp: 1.15, atk: 1.2, spd: 1.3, def: 1.4 },
  dLight1: { name: '빛무리 정령', art: 'wisp', tint: '#f8e07a', hp: 0.85, atk: 0.9, spd: 1.8, fly: 6, shot: { r: 3.6, col: '#fff0a0' } },
  dLight2: { name: '회랑의 수호기사', art: 'knight', tint: '#d8c078', hp: 1.1, atk: 1.1, spd: 1.7, def: 1.4 },
  dDark1: { name: '그믐 해골병', art: 'skel', tint: '#6a4a90', hp: 1.0, atk: 1.1, spd: 2.0 },
  dDark2: { name: '밤그림자', art: 'ghost', tint: '#6a4ab0', hp: 0.9, atk: 0.9, spd: 1.8, fly: 5, shot: { r: 3.6, col: '#c08aff' } },
  dStone1: { name: '광맥 도둑', art: 'goblin', tint: '#b0a060', hp: 1.0, atk: 1.1, spd: 2.1 },
  dStone2: { name: '별쇠 골렘', art: 'golem', tint: '#6a88b8', hp: 1.15, atk: 1.2, spd: 1.3, def: 1.4 },
});
// day: 여는 요일(0 일요일). 일요일에는 속성 던전이 모두 열리고, day가 없으면 매일 열린다
// base: 바탕이 되는 지역 번호(나무·바위 그림을 함께 쓴다), look: 그 지역에서 바꾸는 색, boss: BOSSES와 같은 모양 + hue(보스 그림의 색 바꾸기, CSS filter)
export const DUNGEONS = [
  { id: 'dark', day: 1, name: '달 없는 무덤', base: 4, look: { g1: '#443e5c', g2: '#4c4664', sp: '#342e4a', sky: '#08060f' }, mons: ['dDark1', 'dDark2'],
    boss: { name: '그믐의 묘왕', tag: '묘왕의', kind: 'dDark1', tint: '#8a5ad0', hue: 'hue-rotate(235deg) saturate(1.7)', col: '#c08aff', cd: 4, skills: [{ t: 'slam', r: 2.6, wait: 1.1, mul: 1.6 }, { t: 'rain', n: 5, r: 1.3, wait: 1.1, mul: 1.5 }, { t: 'summon', n: 2 }] } },
  { id: 'fire', day: 2, name: '타오르는 제단', base: 7, look: {}, mons: ['dFire1', 'dFire2'],
    boss: { name: '제단의 불지기', tag: '불지기의', kind: 'dFire2', fire: true, tint: '#ff5a2a', hue: '', col: '#ff8a3a', cd: 4, skills: [{ t: 'rain', n: 5, r: 1.3, wait: 1.1, mul: 1.5 }, { t: 'leap', r: 1.8, wait: 1, mul: 1.6 }] } },
  { id: 'water', day: 3, name: '가라앉은 신전', base: 10, look: { floor: 'sunken', art: 'sunken', g1: '#5a9ab8', g2: '#64a4c0', sp: '#4684a4', dirt: '#b8a880', stone: '#a8b4c0', water: '#2a6ac0', sky: '#081a2c', water_: 0.3 }, mons: ['dWater1', 'dWater2'],
    boss: { name: '신전을 채운 물살', tag: '물살의', kind: 'dWater1', tint: '#3a8af0', hue: 'hue-rotate(50deg)', col: '#6ab4ff', cd: 4.5, skills: [{ t: 'slam', r: 2.8, wait: 1.2, mul: 1.6 }, { t: 'summon', n: 2 }] } },
  { id: 'wind', day: 4, name: '하늘마루 벼랑', base: 0, look: { g1: '#7ab88a', g2: '#84c294', sp: '#649f78', sky: '#7ab0d8', edge: '#6a6a78' }, mons: ['dWind1', 'dWind2'],
    boss: { name: '폭풍을 탄 갈기', tag: '폭풍의', kind: 'dWind2', tint: '#4ad08a', hue: 'hue-rotate(-70deg)', col: '#8af0b0', cd: 3.8, skills: [{ t: 'leap', r: 1.8, wait: 0.9, mul: 1.6 }, { t: 'rain', n: 4, r: 1.3, wait: 1.1, mul: 1.5 }] } },
  { id: 'light', day: 5, name: '새벽빛 회랑', base: 3, look: { floor: 'hall', art: 'hall', g1: '#e8dcb8', g2: '#f0e6c6', sp: '#d0c098', dirt: '#c8a868', stone: '#c8bc98', water: '#8ac8e8', sky: '#4a3a30' }, mons: ['dLight1', 'dLight2'],
    boss: { name: '새벽의 심판관', tag: '심판관의', kind: 'dLight2', tint: '#ffe08a', hue: 'hue-rotate(140deg) brightness(1.3)', col: '#fff0a0', cd: 4, skills: [{ t: 'slam', r: 2.8, wait: 1.1, mul: 1.6 }, { t: 'rain', n: 5, r: 1.3, wait: 1.1, mul: 1.5 }] } },
  { id: 'earth', day: 6, name: '뿌리 깊은 땅굴', base: 2, look: { floor: 'burrow', art: 'burrow', g1: '#8a6a48', g2: '#927250', sp: '#70543a', dirt: '#6a4c34', water: '#4a7a6a', sky: '#140c08', lava: false }, mons: ['dEarth1', 'dEarth2'],
    boss: { name: '땅굴의 늙은 뿌리', tag: '늙은뿌리의', kind: 'dEarth2', art: 'treant', tint: '#c08a4a', hue: 'hue-rotate(-170deg) saturate(.8)', col: '#dcae66', cd: 4.2, skills: [{ t: 'slam', r: 3, wait: 1.2, mul: 1.7 }, { t: 'summon', n: 2 }] } },
  { id: 'stone', name: '별쇠 광산', base: 6, look: { g1: '#565e78', g2: '#5e6680', sp: '#444a62', sky: '#0a0c18' }, mons: ['dStone1', 'dStone2'],
    boss: { name: '별쇠를 먹는 거신', tag: '별쇠의', kind: 'dStone2', tint: '#8ab0ff', hue: 'hue-rotate(-60deg)', col: '#a8c8ff', cd: 4.2, skills: [{ t: 'slam', r: 3, wait: 1.3, mul: 1.7 }, { t: 'rain', n: 5, r: 1.2, wait: 1.1, mul: 1.4 }] } },
];
/* ===== 시공의 틈 ===== */
// 휴대폰 시각으로 짝수 시마다 open분 동안 열린다. 열릴 때마다 RIFTS를 차례로 돌고, 한 번 열릴 때 한 번 깬다. 못 깨면 열려 있는 동안 다시 들어갈 수 있다
// 하루 day번 몫의 각인석이 쌓이고(최대 max번), 깰 때 몫을 use번까지 한꺼번에 쓴다. 그래서 하루에 두 번만 깨도 그날 몫을 다 받고, 며칠 쉬어도 밀리지 않는다. 틈이 닫혀 있어도 하루 force번은 열 수 있다
// 깊이: 1단계 몬스터가 lv레벨이고 한 단계마다 stepLv씩 오른다. hp·atk는 같은 레벨 사냥터 몬스터에 곱하는 배율. 고치면 node tools/rift.mjs로 본다
export const RIFT = {
  lv: 50, every: 120, open: 30,   // 열리는 레벨, 간격(분), 열려 있는 시간(분)
  day: 3, max: 9, use: 2, force: 1,
  stepLv: 5, hp: 3.5, atk: 2.2, grow: 0.1, count: 14, limit: 180,   // hp, atk: 같은 레벨 몬스터에 곱하는 배율. 한 깊이마다 grow만큼 더한다(riftPow)
  frag: 3,                       // 깰 때마다 각인석 조각
  per: 2, luck: (step) => Math.min(1, 0.4 + 0.04 * (step - 1)),   // 각인석: 몫 하나마다 per개, 몫이 없어도 luck의 확률로 1개 더
  gold: 60, exp: 30, expCap: 0.1,   // 같은 레벨 몬스터 몇 마리분인지. 경험치는 레벨업에 필요한 양의 expCap을 넘지 않는다
};
Object.assign(MONSTERS, {
  rClock1: { name: '되감긴 병정', art: 'clockwork', tint: '#6a78c0', hp: 1.05, atk: 1.1, spd: 1.9, def: 1.3 },
  rClock2: { name: '멎은 초의 조각', art: 'shard', tint: '#e0b850', hp: 0.9, atk: 0.9, spd: 1.8, fly: 5, shot: { r: 3.8, col: '#ffe08a' } },
  rGrove1: { name: '뿌리 뽑힌 고목', art: 'treant', tint: '#9a5ac8', hp: 1.2, atk: 1.1, spd: 1.4, chill: 1 },
  rGrove2: { name: '거꾸로 뜬 해파리', art: 'jelly', tint: '#5ac8a0', hp: 0.95, atk: 0.9, spd: 1.8, fly: 4, venom: 1, shot: { r: 3.8, col: '#a0ffd0' } },
  rStar1: { name: '떨어진 별의 조각', art: 'shard', tint: '#7a5ae0', hp: 1.0, atk: 1.0, spd: 2.2, fly: 5, charge: 1 },
  rStar2: { name: '밤을 두른 비룡', art: 'drake', tint: '#3a5ac0', hp: 1.05, atk: 1.1, spd: 2.2, shot: { r: 4, col: '#8ac0ff' } },
});
// 모양은 DUNGEONS와 같다. el: 몬스터와 수호자의 속성, col: 화면에서 쓰는 색
export const RIFTS = [
  { id: 'clock', name: '멈춘 시계탑', el: 'light', col: '#ffd87a', base: 17, look: { floor: 'clock', g1: '#4e4a78', g2: '#565284', sp: '#3e3a62', dirt: '#8a7a5a', stone: '#8c88a8', water: '#5a4ac0', edge: '#2a2448', sky: '#0c0820', flowers: ['#ffd87a', '#b0a0ff'] }, mons: ['rClock1', 'rClock2'],
    boss: { name: '멈춘 시간의 파수꾼', tag: '파수꾼의', kind: 'rClock1', art: 'dial', tint: '#4a5a80', col: '#8af0ff', cd: 3.8, skills: [{ t: 'slam', r: 3, wait: 1.1, mul: 1.6 }, { t: 'leap', r: 2, wait: 0.9, mul: 1.6 }, { t: 'rain', n: 6, r: 1.2, wait: 1, mul: 1.4 }] } },
  { id: 'grove', name: '거꾸로 자란 숲', el: 'earth', col: '#b88aff', base: 8, look: { g1: '#3a4a6a', g2: '#425474', sp: '#2e3c58', dirt: '#6a4a78', stone: '#7a7498', water: '#8a3ab0', edge: '#241a38', sky: '#0a0618', flowers: ['#e08aff', '#8affd0'] }, mons: ['rGrove1', 'rGrove2'],
    boss: { name: '틈에 뿌리내린 눈', tag: '틈새눈의', kind: 'rGrove2', art: 'eyeball', tint: '#4a3a6a', hue: 'hue-rotate(70deg) saturate(1.5)', col: '#e08aff', cd: 4, skills: [{ t: 'rain', n: 7, r: 1.2, wait: 1.1, mul: 1.4 }, { t: 'summon', n: 2 }, { t: 'slam', r: 2.8, wait: 1.1, mul: 1.6 }] } },
  { id: 'star', name: '별이 새는 벼랑', el: 'dark', col: '#8ab4ff', base: 22, look: { g1: '#2e3464', g2: '#363c70', sp: '#242a52', dirt: '#5a4a88', stone: '#6a6e9a', water: '#2a90d0', edge: '#1a1636', sky: '#04040f', flowers: ['#fff0a0', '#8af0ff'] }, mons: ['rStar1', 'rStar2'],
    boss: { name: '깨진 별의 심장', tag: '별심장의', kind: 'rStar1', art: 'shard', tint: '#5a4ac8', col: '#7af0ff', cd: 3.8, skills: [{ t: 'rain', n: 7, r: 1.3, wait: 1, mul: 1.5 }, { t: 'leap', r: 1.9, wait: 0.9, mul: 1.6 }, { t: 'summon', n: 2 }] } },
];
export const riftLv = (step) => RIFT.lv + (step - 1) * RIFT.stepLv;
export const riftPow = (step) => 1 + RIFT.grow * (step - 1);
export const newRift = () => ({ auto: true, no: 0, day: 0, have: RIFT.day, use: 0, best: 0 });   // 자동 진행, 마지막으로 깬 틈의 번호, 몫을 채운 날, 남은 몫, 닫힌 틈을 연 날, 깬 최고 깊이

/* ===== 보스 연속전 ===== */
// 이미 잡은 지역 보스를 처음 지역부터 쉬지 않고 이어서 잡는다. 다 잡으면 처음 보스부터 다시 나온다. 보스는 내 레벨에 맞춰지고 하나 잡을 때마다 세진다
// 기록과 보상은 캐릭터마다 따로다(G.rush, js/rush.js). 보상은 잡은 순서마다 한 주에 한 번(gold, stone)과, 처음으로 mile의 배수까지 잡았을 때 한 번(rushFirst)
export const RUSH = {
  need: 5,                        // 열리는 데 필요한, 잡은 지역 보스의 수
  limit: 300, heal: 0.3,          // 모두 합친 제한 시간(초), 하나 잡을 때마다 회복하는 체력과 마나. 물약은 쓸 수 없다
  hp: 3.5, atk: 1, grow: 0.15,     // 같은 레벨 지역 보스에 곱하는 배율. 하나 잡을 때마다 grow만큼 더한다(rushPow)
  retry: 0.05, again: 30,         // 자동으로 돌다 새 기록 없이 지면 레벨이 오르거나, 전투력이 retry만큼 늘거나, again분이 지난 뒤 다시 간다
  week: 40,                       // 매주 보상을 받는 수. 그 뒤로는 기록과 첫 보상만 오른다
  gold: 10, stone: (lv) => 1 + Math.floor(lv / 40),   // 한 주에 한 번, 잡은 보스마다: 골드(내 레벨 몬스터 n마리 몫), 강화석
  mile: 5, gem: 2, frag: 5, gear: { low: [0, 70, 24, 5, 0.9, 0.1], high: [0, 0, 70, 23, 6, 1], from: 10 },   // 첫 기록 보상: 여섯 속성의 속성석 n개씩, 각인석 조각과 권능석 조각 frag개씩, 장비 등급 비율(from명부터 high)
};
export const newRush = () => ({ auto: true, stuck: null, best: 0, week: 0, wk: 0 });   // 자동 진행, 마지막으로 새 기록 없이 진 때({ lv, p 전투력, t 시각 }), 가장 많이 잡은 수, 마지막으로 보상을 받은 주, 그 주에 보상을 받은 수
export const rushFrom = (best) => Math.floor(Math.max(0, best - 1) / RUSH.mile) * RUSH.mile + 1;   // 몇 번째 보스부터 시작하는지: 최고 기록이 든 묶음(mile명)의 첫 보스. 잡아 본 보스라 새 주의 보상이 막히지 않는다
export const rushPow = (n) => 1 + RUSH.grow * (n - 1);   // n: 몇 번째 보스인지
export const rushList = (best) => Array.from({ length: Math.min(BOSSES.length, Math.floor((best - 1) / BOSS_EVERY)) }, (_, i) => i);   // 이미 잡은 지역 보스의 번호. best: 가장 멀리 간 단계
export const rushFloor = (i) => ({ ...TOWER_FLOORS[i % TOWER_FLOORS.length], name: '보스 연속전', el: REGION_EL[REGIONS[i].name] });   // 바닥은 투기장이지만 속성은 그 보스의 지역을 따른다
export const rushWeekly = (lv) => ({ gold: Math.round(monStat(lv).gold * RUSH.gold), stone: RUSH.stone(lv) });
export const rushGear = (n) => n % RUSH.mile ? null : n < RUSH.gear.from ? RUSH.gear.low : RUSH.gear.high;
export const rushFirst = (n, lv) => n % RUSH.mile ? null : { stone: DUNGEON.stone(lv), g: Math.min(ELEM.grades, Math.ceil(n / RUSH.mile)), gem: Object.fromEntries(Object.keys(ELEMENTS).map(e => [e, RUSH.gem])), frag: RUSH.frag };   // giveMats의 재료

/* ===== 봉인된 신전 ===== */
// 내 레벨에 맞춰진 봉인 셋을 차례로 풀고, 그때까지의 점수로 등급(S~D)이 정해진다. 등급마다 깨어나는 마지막 보스가 다르고, 잡으면 등급에 맞는 권능석이 하나 나온다. 규칙은 js/temple.js
// 점수: 봉인 셋을 fast초 안에 풀면 time점, 늦을수록 줄어 limit초면 0점 / 바닥의 봉인 조각(shards개씩)을 밟을 때마다 shard점 / 피하기는 trap점에서 시작해 바닥 공격에 맞을 때마다 hit점씩 줄어든다
// 자동으로 싸우면 바닥 공격을 피하지 않고 봉인 조각도 찾아가지 않아서, 직접 움직일 때 더 높은 등급이 나온다
export const TEMPLE = {
  lv: 60, tries: 2,               // 열리는 레벨, 하루 횟수. 마지막 보스를 잡았을 때만 줄어든다
  rooms: ['첫째 봉인', '둘째 봉인', '셋째 봉인'], count: 10, hp: 6, atk: 1.35, heal: 0.25,   // 봉인마다의 몬스터 수, 같은 레벨 사냥터 몬스터에 곱하는 배율, 봉인을 풀 때마다 회복하는 양
  limit: 180, bossLimit: 90,      // 봉인 셋을 푸는 시간과 마지막 보스를 잡는 시간(초)
  score: { time: 50, fast: 45, shard: 5, shards: 2, trap: 20, hit: 2 },
  fall: { every: 4, r: 1.5, wait: 1.2, mul: 1.3 },   // 발밑에 떨어지는 바닥 공격: 간격(초), 반경, 터지기까지, 몬스터 공격력의 배율
  // at: 이 점수부터, boss: TEMPLE_BOSSES의 번호, w: 권능석의 등급 비율(Normal → Mythic), frag: 함께 나오는 권능석 조각, gold·exp: 내 레벨 몬스터 n마리 몫(경험치는 레벨업에 필요한 양의 expCap까지)
  grades: [
    { id: 'S', at: 85, col: '#ff7a9a', boss: 2, w: [0, 0, 45, 37, 15, 3], frag: 5, gold: 150, exp: 40 },
    { id: 'A', at: 68, col: '#ffc24a', boss: 1, w: [0, 25, 48, 22, 4.5, 0.5], frag: 4, gold: 110, exp: 32 },
    { id: 'B', at: 50, col: '#c79aff', boss: 1, w: [10, 50, 32, 7, 1, 0], frag: 3, gold: 80, exp: 25 },
    { id: 'C', at: 30, col: '#7ab8ff', boss: 0, w: [45, 42, 12, 1, 0, 0], frag: 2, gold: 60, exp: 20 },
    { id: 'D', at: 0, col: '#b8b2a4', boss: 0, w: [80, 20, 0, 0, 0, 0], frag: 1, gold: 40, exp: 15 },
  ], expCap: 0.08,
  retry: 0.05, again: 30,         // 자동으로 돌다 지면 레벨이 오르거나, 전투력이 retry만큼 늘거나, again분이 지난 뒤 다시 간다
};
Object.assign(MONSTERS, {
  sGarg: { name: '봉인 석상', art: 'gargoyle', tint: '#7a8a9a', hp: 1.1, atk: 1.1, spd: 1.8, def: 1.3 },
  sPriest: { name: '빛바랜 신관', art: 'lich', tint: '#8a7ab0', hp: 0.9, atk: 0.9, spd: 1.7, shot: { r: 3.8, col: '#d0b0ff' } },
  sGuard: { name: '이름 없는 파수병', art: 'knight', tint: '#a89468', hp: 1.05, atk: 1.2, spd: 2.0, charge: 1 },
});
// 봉인된 옛 신의 세 모습. 봉인을 잘 풀수록 온전히 깨어난다. 도감에는 하나로 센다. hp·atk: 지역 보스에 곱하는 배율
export const TEMPLE_BOSSES = [
  { name: '잠결에 뒤척이는 옛 신', tag: '옛신의', kind: 'sGarg', art: 'seraph', tint: '#8a94a8', hue: 'saturate(.35) brightness(.8)', col: '#b8c4d8', size: 0.9, hp: 7, atk: 1, cd: 4.4, skills: [{ t: 'slam', r: 2.6, wait: 1.3, mul: 1.5 }, { t: 'summon', n: 2 }] },
  { name: '한쪽 눈을 뜬 옛 신', tag: '옛신의', kind: 'sGarg', art: 'seraph', tint: '#9a7ae0', hue: 'hue-rotate(215deg) saturate(1.3)', col: '#c79aff', size: 1, hp: 8.5, atk: 1.05, cd: 3.8, skills: [{ t: 'rain', n: 6, r: 1.3, wait: 1.1, mul: 1.5 }, { t: 'slam', r: 2.9, wait: 1.2, mul: 1.6 }, { t: 'summon', n: 2 }] },
  { name: '봉인을 부순 옛 신', tag: '옛신의', kind: 'sGarg', art: 'seraph', fire: true, tint: '#ff7a5a', hue: 'hue-rotate(-40deg) saturate(1.9)', col: '#ff8a6a', size: 1.15, hp: 10, atk: 1.1, cd: 3.2, skills: [{ t: 'leap', r: 2.1, wait: 0.9, mul: 1.7 }, { t: 'rain', n: 8, r: 1.3, wait: 1, mul: 1.6 }, { t: 'slam', r: 3.2, wait: 1.1, mul: 1.7 }] },
];
export const TEMPLE_FLOORS = [towerFloor('#3c4648', '#8a9c98', '#263032', '#080e10', 'seal', '#5a8a7a'), towerFloor('#443c52', '#988ab0', '#2c2638', '#0c0814', 'seal', '#7a5aa0'), towerFloor('#4e4430', '#b8a070', '#342c1c', '#120c06', 'seal', '#a8803a')].map(F => ({ ...F, name: '봉인된 신전', disc: 10 }));
export const templeGrade = (score) => TEMPLE.grades.find(g => score >= g.at);
export function templePay(g, lv) { const m = monStat(lv); return { gold: Math.round(m.gold * g.gold), exp: Math.round(Math.min(m.exp * g.exp, expNeed(lv) * TEMPLE.expCap)) * expUp(lv) }; }

/* ===== 각인석 조각과 권능석 조각 ===== */
// 곳곳에서 모아 need개마다 같은 종류의 돌 하나를 무작위로 뽑는다(제작 탭). 뽑기는 js/rune.js의 drawRunes와 js/pow.js의 drawPows
// boss: 사냥터의 지역 보스에서 하나 나올 확률(각인석이 나오는 조건과 같다. js/rune.js의 fragChance). 나머지는 RIFT·TEMPLE·TOWER·DEEP·RUSH의 frag
// grade: 뽑은 권능석의 등급 비율(Normal → Mythic). 신전의 B등급보다 조금 낮다
export const SHARD = { need: 10, boss: { rune: 0.1, pow: 0.03 }, grade: [50, 33, 13, 3.3, 0.6, 0.1] };

/* ===== 권능석 ===== */
// 오른손 칸에 끼우는 돌. 무기를 바꿔도 남고 언제든 바꿔 낄 수 있다. 공격이나 스킬이 맞을 때 chance 확률로 터지고, 돌마다 gap초에 한 번까지만 터진다. 같은 종류를 둘 끼울 수는 없다
// at: 자리가 열리는 레벨, merge: 이만큼 합치면 한 등급 위의 돌 하나, worth[등급]: 전투력에서 공격이나 버티는 힘(guard: true)이 느는 비율
export const POW = { at: [60, 100], chance: 0.12, gap: 2, merge: 3, worth: [0.04, 0.055, 0.075, 0.095, 0.12, 0.15] };
// 배열은 등급마다의 값(Normal → Mythic). text의 {이름}에 %로 들어간다(초와 개수는 그대로). 규칙은 js/game.js의 POWER, 모양은 js/fine/extra.js의 같은 이름, 그림은 js/icons.js의 powIcon
// 무기의 특수 효과(번개는 셋에게 튐, 화염은 한 명에게 화상, 서리는 느려짐)나 페어리의 큰 기술과 겹치지 않게 만든다
export const POWERS = {
  thunder: { name: '천벌', col: '#ffe45a', text: '하늘에서 벼락이 내리꽂혀 한 명에게 {mul}% 피해, {stun}초 기절', mul: [1.2, 1.55, 2, 2.5, 3.1, 3.8], stun: [0.4, 0.5, 0.6, 0.7, 0.8, 1] },
  ice: { name: '빙결', col: '#8ad8ff', text: '적을 얼려 {stun}초 동안 묶었다가 얼음이 터지며 주변에 {mul}% 피해', mul: [0.75, 0.95, 1.2, 1.5, 1.85, 2.3], stun: [0.5, 0.55, 0.6, 0.7, 0.8, 1], r: 2.2 },
  rift: { name: '균열', col: '#ff8a4a', text: '땅이 갈라져 {n}초 동안 그 위의 적에게 매초 {mul}% 피해', mul: [0.3, 0.38, 0.48, 0.6, 0.75, 0.95], n: 4, r: 1.9 },
  blades: { name: '잔영', col: '#b79aff', text: '그림자 칼 {n}자루가 가까운 적에게 날아가 {mul}%씩 피해. 치명타 확률 +{crit}%', mul: [0.3, 0.38, 0.48, 0.6, 0.75, 0.95], n: 4, crit: 0.2 },
  awe: { name: '위압', col: '#ff6a9a', guard: true, text: '주변 적이 {dur}초 동안 겁에 질려 주는 피해가 {cut}% 감소. 보스는 절반', cut: [0.14, 0.18, 0.22, 0.27, 0.33, 0.4], dur: 5, r: 3 },
  ward: { name: '가호', col: '#8af0b0', guard: true, text: '{dur}초 동안 최대 체력의 {pct}%만큼 피해를 막음. 보호막 스킬과 따로 막음', pct: [0.05, 0.065, 0.08, 0.1, 0.12, 0.15], dur: 5 },
};
const RAW = ['stun', 'n', 'dur'];
export const powAt = (id, g) => Object.fromEntries(Object.entries(POWERS[id]).map(([k, v]) => [k, Array.isArray(v) ? v[g] : v]));
export const powText = (id, g) => { const v = powAt(id, g); return v.text.replace(/\{(\w+)\}/g, (_, k) => RAW.includes(k) ? v[k] : +(v[k] * 100).toFixed(1)); };
export const powName = (id) => `${POWERS[id].name}의 권능석`;
// 날개: 원정 던전에서만 나오는 장비(2027-01-02에 사용자가 정함: 레이드 장비처럼). 장비 레벨(10 단위), 등급(Legendary → Mythic → Divine), 옵션이 있고 종류마다 고유 효과가 다르다. 개수를 모으는 세트 효과는 없다
// 130레벨부터 강화된, 240레벨부터 타락한 날개(RAID_FORMS). 규칙은 js/wing.js, 장비로 만들고 계산하는 것은 js/items.js의 makeWing·wingItemMods. 보이는 모습은 능력과 따로 고른다
// mid: 중간 보스 하나의 깃털, last: 마지막 보스에서 날개가 나오지 않았을 때의 깃털, chance: 그 종류를 이미 가졌을 때 날개가 나올 확률(처음에는 꼭), main: 나온 날개가 그 던전의 종류일 몫(나머지는 다른 다섯 종류에서 고르게)
// make: 원하는 날개를 만드는 깃털, up: 그 등급으로 올리는 깃털, melt: 분해하면 돌려받는 몫(1보다 작아야 한다), k: 일반·강화된·타락한 날개에서 깃털을 받고 쓰는 수에 곱하는 값
// lines: 등급마다의 옵션 수, mods: 어느 날개든 등급마다 주는 능력치. 공격력과 체력은 장비 레벨이 높을수록 더 세진다(growAt)
export const WING = { mid: 3, last: 8, chance: 0.3, main: 0.7, make: 80, up: { 5: 150, 6: 300 }, melt: 0.6, k: [1, 2, 3], lines: { 4: 2, 5: 3, 6: 4 },
  mods: [['atk', 'pct', { 4: 0.05, 5: 0.08, 6: 0.11 }], ['hp', 'pct', { 4: 0.05, 5: 0.08, 6: 0.11 }], ['spd', 'pct', { 4: 0.05, 5: 0.08, 6: 0.1 }]] };
export const WING_OPTS = ['atk', 'def', 'hp', 'crit', 'aspd', 'cdmg', 'sdmg', 'cdr', 'mpr'];   // 날개에 붙는 옵션. 범위는 다른 장비와 같다(OPTS, ACC_OPTS)
export const wingK = (lv) => WING.k[raidForm(lv).more];
// 그림은 tools/sprites/wings.mjs의 wing-모양-단계. 종류를 더하면 둘 다에 같은 id로 적는다. col: 흩날리는 빛 조각, fx: 고유 효과. 첫째는 처음부터, 둘째는 Mythic에서 열린다(값은 등급마다)
export const WINGS = {
  night: { name: '밤하늘 날개', what: '급소', col: ['#70e0ff', '#3cc4ff', '#9a78d8'], fx: [['crit', 'flat', { 4: 0.04, 5: 0.05, 6: 0.06 }], ['cdmg', 'flat', { 5: 0.15, 6: 0.2 }]] },
  dawn: { name: '연보라 날개', what: '마법', col: ['#ffffff', '#d0c8fc', '#9480ec'], fx: [['cdr', 'flat', { 4: 0.04, 5: 0.05, 6: 0.06 }], ['mpr', 'pct', { 5: 0.2, 6: 0.3 }]] },
  gold: { name: '황금 날개', what: '방어', col: ['#fff6c8', '#ffe07a', '#f6c244'], fx: [['def', 'pct', { 4: 0.1, 5: 0.13, 6: 0.17 }], ['dodge', 'flat', { 5: 0.03, 6: 0.04 }]] },
  flame: { name: '불꽃 날개', what: '공격', col: ['#ffee88', '#ff9428', '#f05c24'], fx: [['atk', 'pct', { 4: 0.05, 5: 0.065, 6: 0.08 }], ['aspd', 'pct', { 5: -0.04, 6: -0.06 }]] },
  twin: { name: '두 빛 날개', what: '스킬', col: ['#ee5050', '#64d6d4', '#ffffff'], fx: [['sdmg', 'flat', { 4: 0.06, 5: 0.08, 6: 0.1 }], ['ls', 'flat', { 5: 0.01, 6: 0.015 }]] },
  light: { name: '빛무늬 날개', what: '생명', col: ['#ffffff', '#fff0b0', '#8ae0b4'], fx: [['hp', 'pct', { 4: 0.08, 5: 0.1, 6: 0.13 }], ['heal', 'pct', { 5: 0.15, 6: 0.2 }]] },
};
export const wingLabel = (id, lv) => `${raidForm(lv).pre} ${WINGS[id].name}`.trim();
const wingAt = (l, g, lv) => l.filter(([, , v]) => v[g]).map(([k, kind, v]) => [k, kind, Math.round(v[g] * (k === 'spd' ? 1 : growAt(lv, k)) * 1e4) / 1e4]);
export const wingBase = (g, lv) => wingAt(WING.mods, g, lv), wingFx = (id, g, lv) => wingAt(WINGS[id].fx, g, lv);   // 등급의 능력치와 고유 효과 [[수치, 방식, 값]]
export const newWing = () => ({ eq: null, bag: [], f: 0, own: [], on: '', hide: false, form: -1 });   // eq: 단 날개, bag: 가진 날개(몇 개든), f: 깃털, own: 얻은 모양, on: 보이는 모양, hide: 모습만 숨김, form: 지금까지 얻은 가장 높은 종류(0 일반, 1 강화된, 2 타락한. 없으면 -1)
export const newPow = () => ({ on: POW.at.map(() => null), own: Object.fromEntries(Object.keys(POWERS).map(k => [k, Array(STONES.length).fill(0)])), frag: 0 });   // frag: 권능석 조각, on: 끼운 돌 [종류, 등급], own: 끼우지 않은 돌의 종류 → 등급마다의 개수
export const newTemple = () => ({ day: '', n: 0, best: null, auto: false, stuck: null });   // 날짜, 오늘 깬 횟수, 가장 높은 점수, 자동 진행, 뒤에서 졌을 때의 { lv, p 전투력, t 시각 }

/* ===== 주간 레이드 ===== */
export const PARTY_SHARE = 0.5;   // 함께 싸울 때 치유, 보호막, 강화 스킬이 동료에게 가는 비율
// [레벨, 값]의 목록에서 그 레벨의 값. 사이는 고르게 잇고 바깥은 끝의 값이다
export const stepUp = (L, lv) => { const i = L.findIndex(([l]) => lv <= l); if (i <= 0) return L[i < 0 ? L.length - 1 : 0][1]; const [a, x] = L[i - 1], [b, y] = L[i]; return x + (y - x) * (lv - a) / (b - a); };
// 저장된 캐릭터를 불러 모아 싸운다. 보스는 월요일마다 RAID_BOSSES 순서로 바뀌고, 캐릭터마다 한 주에 한 번 이길 수 있다. 지는 것은 횟수에 들지 않는다
export const RAID = {
  lv: 50, min: 2, max: 4,         // 참가할 수 있는 레벨과 가장 적은 인원, 가장 많은 인원
  step: 10, tiers: Array.from({ length: 31 }, (_, i) => 50 + i * 10),   // 고를 수 있는 난이도 = 보스 레벨(50~350). 레이드에서 나오는 장비의 레벨도 step씩만 오른다(raidGearLv). 130부터 강화된, 240부터 타락한 레이드다(RAID_FORMS)
  limit: 180, hp: (lv) => (lv <= 120 ? 135 + (lv - 50) * 2.1 + (lv - 50) ** 2 * 0.013 : 372 + (lv - 120) * 4 - (lv - 120) ** 2 * 0.0085) * (lv < POW.at[0] ? 1.1 : 1.21) * (1 + Math.min(0.16, (lv - 50) * 0.008)) * (1 + Math.min(0.15, Math.max(0, lv - 80) * 0.0075)) * (RAID.fresh.includes(lv) ? 1.04 : 0.95) * stepUp(RAID.grow, lv), fresh: [50, 60, 80, 120], atk: (lv) => Math.min(9.5, 4 + (lv - 50) * 0.11),   // 제한 시간(초), 지역 보스에 곱하는 배율. 권능석을 끼울 수 있는 레벨부터 체력 10% 더, 갈래의 특성만큼 모두 10% 더, 각인석만큼 70레벨까지 차츰 16% 더. 연계가 저절로 이어져 남는 칸만큼 80레벨부터 100레벨까지 차츰 15% 더. 120레벨 다음은 4차까지의 세기에 맞춘 다른 식을 쓴다. fresh: 새 전직 스킬을 막 배워 캐릭터가 앞서는 레벨이라 4% 더, 나머지는 5% 덜
  grow: [[50, 1.05], [60, 1.08], [80, 1.13], [100, 1.16], [120, 1.23], [130, 1.37], [140, 1.60], [170, 1.64], [180, 2.08], [200, 2.20], [210, 2.63], [220, 2.92], [230, 2.96], [240, 3.52], [250, 3.91], [260, 4.59], [350, 4.72]],   // 80레벨 위의 보스 체력에 더 곱하는 배율 [레벨, 배율]. 사이는 고르게 잇는다. 강화치명타(OVERCRIT)의 몫이 120레벨에 5%, 그 뒤로 7%쯤 들어 있다. 130~140은 4차 스킬을 모두 배운 만큼, 180은 5차, 210~220은 6차, 250~260은 7차 스킬을 모두 배운 만큼이다. 연계가 차수를 넘어 이어지면서 세진 만큼(50~230레벨 5~20%, 240부터 40~60%)도 들어 있다. 차수를 더하면 여기에 더한다
  tries: 3, again: 30, retry: 0.05, turn: 180,   // 자동 반복: 이만큼 이어서 지면 쉬고, 쉬는 시간(분), 파티 전투력이 이만큼 늘면 바로 다시. turn: 탑도 자동이면 레이드 한 판마다 탑이 이 시간(초)만큼 오른다
  gold: 60, stone: (lv) => 30 + (lv - 50),   // 참가한 캐릭터마다: 골드(보스 레벨 몬스터 n마리 몫), 강화석. 자기 직업 장비 하나의 등급 비율은 RAID_FORMS의 gear
  chance: (lv) => lv <= 120 ? 0.3 + (lv - 50) * 0.005 : 0.65 + (lv - 120) * 0.001,   // 세트 장비가 나올 확률(Lv.50 30% → Lv.120 65% → Lv.350 88%)
  frag: (lv) => Math.min(9, 5 + Math.floor((lv - 50) / 20)), swap: 10, up: (slot) => slot === 'weapon' || slot === 'off' ? 5 : 10,   // 안 나왔을 때 받는 조각과, 원하는 세트 장비로 바꾸는 데 드는 조각. up: 세트 장비 하나를 Mythic으로 올리는 데 드는 조각(양손은 반씩)
  divine: (slot) => slot === 'weapon' || slot === 'off' ? 8 : 15,   // DIVINE_LV 이상의 Mythic 세트 장비 하나를 Divine으로 올리는 데 드는 조각
  melt: 0.6,   // 세트 장비를 분해하면 돌려받는 몫. 바꾸는 데 드는 조각(Mythic은 올릴 때 쓴 것까지)에 곱한다: Legendary 6, Mythic 12, Divine 21, 양손은 반씩. 1보다 작아야 분해와 교환을 되풀이해도 조각이 늘지 않는다
};
export const raidGearLv = (lv) => Math.max(1, Math.floor(lv / RAID.step) * RAID.step);   // 레이드 장비의 레벨. 127레벨이면 120
// 보스 레벨이 오르면 같은 보스가 더 강한 모습으로 나온다. 이름 앞의 말과 색은 사냥터와 같은 LAPS의 것이다
// at: 이 보스 레벨부터, piece·key: 이 레이드에서 나오는 조각의 이름과 저장하는 칸(그 레벨의 세트 장비를 만들고 올릴 때만 쓴다), atk: 보스 공격력에 곱한다, cd: 기술 간격에 곱한다, more: RAID_BOSSES의 more에서 더 쓰는 기술의 수, gear: 참가한 캐릭터마다 받는 장비의 등급 비율
export const RAID_FORMS = [
  { at: 50, name: '레이드', pre: '', lap: '', piece: '레이드 조각', key: 'frag', atk: 1, cd: 1, more: 0, gear: [0, 0, 50, 32, 15, 3] },
  { at: 130, name: '강화된 레이드', pre: LAPS[0].pre, lap: LAPS[0].col, piece: '강화된 조각', key: 'frag1', atk: 1.3, cd: 0.9, more: 1, gear: [0, 0, 35, 38, 22, 5] },
  { at: 240, name: '타락한 레이드', pre: LAPS[1].pre, lap: LAPS[1].col, piece: '타락한 조각', key: 'frag2', atk: 1.6, cd: 0.8, more: 2, gear: [0, 0, 20, 40, 32, 8] },
];
export const raidForm = (lv) => RAID_FORMS.findLast(F => lv >= F.at) || RAID_FORMS[0];
// 세트 장비의 이름에 적는 세트: 그 장비 레벨의 조각과 같은 말이 앞에 붙는다(Lv.130부터 강화된, 240부터 타락한)
export const setLabel = (id, lv) => `${raidForm(lv).pre} ${SETS[id].name}`.trim();
export const formTiers = (F) => RAID.tiers.filter(t => raidForm(t) === F);
const raidFloor = (g, stone, edge, sky, mark, trim) => ({ ...towerFloor(g, stone, edge, sky, mark, trim), name: '주간 레이드', disc: 10.5 });
//  more: 강화된 레이드는 첫째까지, 타락한 레이드는 둘째까지 더 쓰는 기술 / size: 지역 보스보다 큰 정도 / hp: (lv) 이 보스만의 체력 배율(없으면 1) / share: 한 명에게 떨어지는 큰 기술. 원 안의 사람 수만큼 피해를 나눈다 / spread: 모두의 발밑에 떨어진다
//  grow: 보스 레벨이 RAID_GROW(80, 110)에 닿을 때마다 하나씩 더 쓰는 기술. 그 뒤로는 계속 쓰고, 보스마다 나오는 차례가 다르다. 두 가지 모두 레이드에만 있다
//    ring: 보스 곁(hole 안)만 안전한 고리 / arms: 보스에게서 뻗는 n갈래(너비의 절반이 w). 한 번 터지면 사이로 돌아가 한 번 더 온다
export const RAID_GROW = [80, 110];
const RING = (name) => ({ t: 'ring', name, r: 6, hole: 2, wait: 2, mul: 1.6 }), ARMS = (name) => ({ t: 'arms', name, n: 4, r: 6.4, w: 0.6, wait: 1.5, again: 1.1, mul: 1.2 });
const GROWN = (lv) => lv >= RAID_GROW[0] ? 1.07 : 1;   // 새 기술을 쓰는 동안 부하 소환 같은 다른 기술이 줄어 쉬워지는 만큼 체력을 더한다(여제룡은 그대로여서 넣지 않는다)
// 기술의 이름과 피하는 법. 레이드 창에 보인다
const RAID_TIP = { ring: ['', '보스 곁으로 들어가기'], arms: ['', '갈래 사이로, 두 번'], slam: ['내려찍기', '보스에게서 떨어지기'], rain: ['쏟아지는 파편', '원 밖으로'], leap: ['도약', '떨어질 자리 비우기'], spread: ['흩뿌리기', '서로 흩어지기'], summon: ['부하 소환', '먼저 쓰러뜨리기'] };
export const RAID_BOSSES = [
  { name: '만년설의 파수거인', set: 'glacier', kind: 'golem', tint: '#7ac0f0', col: '#9ad8ff', size: 1.25, hp: (lv) => 0.93 * GROWN(lv), cd: 4, floor: raidFloor('#2e4450', '#8fb4c4', '#1e303a', '#060e14', 'snow', '#5a9ac0'), mons: ['iceslime', 'snowisp', 'icewolf'],
    skills: [{ t: 'slam', r: 3.4, wait: 1.4, mul: 1.7 }, { t: 'share', r: 2.2, wait: 2.4, mul: 4 }, { t: 'summon', n: 2 }, { t: 'spread', r: 1.5, wait: 1.3, mul: 1.5 }],
    grow: [RING('눈보라 고리'), ARMS('얼음 갈래')],
    more: [{ t: 'rain', n: 8, r: 1.3, wait: 1.2, mul: 1.5 }, { t: 'leap', r: 2.2, wait: 1.1, mul: 1.8 }] },
  { name: '재를 두른 여제룡', set: 'ember', kind: 'drake', fire: true, tint: '#ff6a3a', col: '#ff8a4a', size: 1.15, hp: (lv) => 1.46 - (lv - 50) * 0.0014, cd: 3.8, floor: raidFloor('#50302a', '#a87a62', '#3a1c18', '#140806', 'flame', '#7a4a3c'), mons: ['imp', 'lavascorp'],
    skills: [{ t: 'spread', r: 1.6, wait: 1.3, mul: 1.5 }, { t: 'rain', n: 8, r: 1.3, wait: 1.1, mul: 1.5 }, { t: 'share', r: 2.2, wait: 2.4, mul: 4 }, { t: 'leap', r: 2.2, wait: 1.1, mul: 1.8 }],
    grow: [ARMS('불타는 발톱'), RING('재의 폭풍')],
    more: [{ t: 'slam', r: 3.3, wait: 1.3, mul: 1.7 }, { t: 'summon', n: 2 }] },
  { name: '검은 맹세의 기사왕', set: 'oath', kind: 'knight', tint: '#6a5a8a', col: '#b08aff', size: 1.2, hp: (lv) => GROWN(lv), cd: 3.5, floor: raidFloor('#3a3448', '#8c80a4', '#262032', '#0b0812', 'sword', '#6a5a9a'), mons: ['guard', 'wraith'],
    skills: [{ t: 'leap', r: 2, wait: 1, mul: 1.7 }, { t: 'leap', r: 2, wait: 1, mul: 1.7 }, { t: 'share', r: 2.2, wait: 2.4, mul: 4 }, { t: 'slam', r: 3.2, wait: 1.3, mul: 1.7 }, { t: 'summon', n: 2 }],
    grow: [ARMS('십자 검격'), RING('맹세의 고리')],
    more: [{ t: 'spread', r: 1.5, wait: 1.3, mul: 1.5 }, { t: 'rain', n: 8, r: 1.3, wait: 1.1, mul: 1.5 }] },
  { name: '별을 삼킨 고목', set: 'star', kind: 'treant', tint: '#5a7ad0', col: '#ffe08a', size: 1.15, hp: (lv) => GROWN(lv), cd: 4, floor: raidFloor('#2c3a34', '#8a9a72', '#1c2822', '#060c0a', 'tree', '#b09a50'), mons: ['moonwisp', 'moonwolf'],
    skills: [{ t: 'rain', n: 9, r: 1.3, wait: 1.2, mul: 1.5 }, { t: 'spread', r: 1.6, wait: 1.3, mul: 1.5 }, { t: 'summon', n: 2 }, { t: 'share', r: 2.2, wait: 2.4, mul: 4 }],
    grow: [RING('별무리 고리'), ARMS('별빛 뿌리')],
    more: [{ t: 'slam', r: 3.3, wait: 1.4, mul: 1.7 }, { t: 'leap', r: 2.1, wait: 1, mul: 1.8 }] },
];
// 경험치 행사(사용자가 정함): until까지, lv레벨까지의 캐릭터만 mul배이고, 그 뒤에는 새로 올리지 않아도 저절로 1배다. 사냥과 던전, 틈, 탑, 신전에 곱하고 자리를 비운 보상에는 곱하지 않는다
export const EXP_EVENT = { mul: 20, lv: 140, until: Date.parse('2027-01-03T00:00:00+09:00') };
export const expLeft = (now = Date.now()) => Math.max(0, EXP_EVENT.until - now) / 1000;   // 남은 시간(초)
export const expUp = (lv, now) => lv <= EXP_EVENT.lv && expLeft(now) > 0 ? EXP_EVENT.mul : 1;   // lv: 받는 캐릭터의 레벨
export const raidWeek = (d = new Date()) => Math.floor((Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5) + 3) / 7);   // 휴대폰 시각으로 월요일 0시마다 1씩 는다
export const freeWeek = (week = raidWeek()) => week === 2974;   // 횟수 제한 없이 몇 번이든 이길 수 있는 주. 2974는 2026-12-28(월) ~ 2027-01-03(일)이고, 그 뒤에는 저절로 주 1회로 돌아간다
// 그 주의 보스. 보스 레벨(lv)에 맞는 모습으로 이름, 색(lap), 기술이 바뀐다
export const raidBoss = (week, lv = 0) => {
  const B = RAID_BOSSES[week % RAID_BOSSES.length], F = raidForm(lv), skills = [...B.skills, ...B.more.slice(0, F.more)];
  B.grow.forEach((s, i) => { if (lv >= RAID_GROW[i]) skills.splice(1 + i * 2, 0, s); });   // 새 기술이 빨리 보이게 앞쪽에 끼운다
  return F.pre ? { ...B, name: `${F.pre} ${B.name}`, pre: F.pre, lap: F.lap, cd: B.cd * F.cd, skills } : { ...B, skills };
};
// 그 주의 보스가 레벨이 오르며 더 쓰는 기술 [{ at 이 보스 레벨부터, name, tip 피하는 법 }]
export const raidNew = (week) => { const B = RAID_BOSSES[week % RAID_BOSSES.length], row = (s, at) => ({ at, name: s.name || RAID_TIP[s.t][0], tip: RAID_TIP[s.t][1] }); return [...B.grow.map((s, i) => row(s, RAID_GROW[i])), ...RAID_FORMS.slice(1).map((F, i) => row(B.more[i], F.at))]; };

/* ----- 세트 장비: 레이드에서만 나온다. Legendary와 같은 수치에 세트 효과가 붙는다 -----
   11칸 중 오른손과 왼손은 둘 다 갖춰야 1개로 쳐서 모두 10개. SET_AT개를 낄 때마다 fx가 하나씩 더해진다
   개수는 Legendary와 Mythic을 합쳐 센다. Mythic 이상만으로 그 개수를 채운 단계는 효과가 SET_UP[등급]배가 되고, 그 개수를 채운 장비의 레벨만큼 더 세진다(growAt)
   10개를 모두 갖추면 모든 칸이 Mythic인 것과 비슷하다(공격은 조금 높고 체력은 조금 낮다). 섞어 껴도 손해가 없게 맞춘다
   세트마다 맞는 역할(part)이 하나씩 있다. 어느 직업이든 낄 수는 있다. 고치면 node tools/raid.mjs gear=2 set=fit으로 본다 */
export const NEAR = 2.5;   // near와 far를 가르는 거리(칸)
export const SET_GRADE = 4, SET_UP = [1, 1, 1, 1, 1, 1.2, 1.45], SET_AT = [2, 4, 6, 8, 10];
export const SET_KINDS = ['weapon', 'helm', 'armor', 'glove', 'legs', 'boots', 'ring', 'ring', 'ear', 'ear'];   // 나오는 부위. weapon은 오른손과 왼손 한 묶음
export const PARTS = { tank: { name: '탱커', short: '탱커' }, melee: { name: '근접 딜러', short: '근접' }, ranged: { name: '마법 · 원거리 딜러', short: '마법·원거리' }, aid: { name: '보조', short: '보조' } };
// 2차 갈래마다의 역할. 새 직업을 더하면 여기에도 적는다(빠지면 tools/balance.mjs가 알려 준다)
export const PART_OF = { warrior: ['tank', 'melee'], thief: ['melee', 'ranged'], mage: ['ranged', 'ranged'], cleric: ['aid', 'tank'], fighter: ['melee', 'ranged'], painter: ['ranged', 'ranged'], bard: ['aid', 'aid'] };
export const partOf = (cls, job) => PART_OF[cls]?.[job] || '';   // 2차 전직 전이면 빈 문자열
export const partJobs = (part) => CLASS_IDS.flatMap(c => CLASSES[c].jobs.filter((_, j) => partOf(c, j) === part).map(J => J.name));   // 이 역할의 갈래 이름들
export const fitSet = (cls, job) => Object.keys(SETS).find(id => SETS[id].part === partOf(cls, job)) || '';   // 이 갈래에 맞는 세트
export const SETS = {
  glacier: { name: '만년설', part: 'tank', what: '방어와 도발', col: '#9ad8ff', fx: [[['hp', 'pct', 0.06]], [['def', 'pct', 0.1], ['hold', 'flat', 0.25]], [['regen', 'flat', 0.006], ['atk', 'pct', 0.05]], [['hp', 'pct', 0.1], ['def', 'pct', 0.1]], [['atk', 'pct', 0.16], ['hp', 'pct', 0.08], ['thorns', 'flat', 0.5], ['heal', 'pct', 0.2]]] },
  ember: { name: '잿불 여제', part: 'aid', what: '치유와 동료 강화', col: '#ff8a4a', fx: [[['heal', 'pct', 0.1]], [['aid', 'flat', 0.15]], [['atk', 'pct', 0.05], ['cdr', 'flat', 0.04]], [['hp', 'pct', 0.08], ['mpr', 'pct', 0.2]], [['aid', 'flat', 0.35], ['atk', 'pct', 0.1], ['sdmg', 'flat', 0.1], ['hp', 'pct', 0.18]]] },
  oath: { name: '검은 맹세', part: 'melee', what: '치명타와 공격 속도', col: '#b08aff', fx: [[['crit', 'flat', 0.03]], [['aspd', 'pct', -0.05]], [['cdmg', 'flat', 0.15]], [['hp', 'pct', 0.08], ['dodge', 'flat', 0.03]], [['crit', 'flat', 0.05], ['cdmg', 'flat', 0.2], ['near', 'flat', 0.12], ['hp', 'pct', 0.2]]] },
  star: { name: '별빛', part: 'ranged', what: '스킬과 마나', col: '#ffe08a', fx: [[['mp', 'pct', 0.12]], [['sdmg', 'flat', 0.06], ['dotUp', 'flat', 0.1]], [['cdr', 'flat', 0.06]], [['hp', 'pct', 0.08], ['mpr', 'pct', 0.2]], [['sdmg', 'flat', 0.17], ['far', 'flat', 0.2], ['hp', 'pct', 0.22]]] },
};

/* ===== 길드 연구소 ===== */
// 골드로 올리는 영구 능력. 캐릭터가 아니라 길드의 것이라 모든 캐릭터가 함께 받는다(저장: js/guild.js)
// up: 단계마다 오르는 값, kind: 능력치에 더하는 방식(derive의 수치 이름 stat). 비용은 cost(다음 단계)
export const LAB = {
  max: 30, cost: (n) => round2(60 * n ** 2.95),
  list: [
    { id: 'atk', name: '무기 연구', text: '공격력', stat: 'atk', kind: 'pct', up: 0.01 },
    { id: 'def', name: '방어구 연구', text: '방어력', stat: 'def', kind: 'pct', up: 0.01 },
    { id: 'hp', name: '체력 단련', text: '최대 체력', stat: 'hp', kind: 'pct', up: 0.01 },
    { id: 'cdmg', name: '급소 연구', text: '치명타 피해', stat: 'cdmg', kind: 'flat', up: 0.01 },
    { id: 'gold', name: '상단 계약', text: '골드', stat: 'gold', kind: 'flat', up: 0.015 },
    { id: 'exp', name: '전투 교본', text: '경험치', stat: 'exp', kind: 'flat', up: 0.005 },
  ],
};
function round2(v) { const u = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 1); return Math.round(v / u) * u; }   // 앞 두 자리만 남긴 값

/* ===== 페어리 ===== */
// 속성마다 하나씩 부르고, 한 번에 하나를 데리고 다닌다. 레벨은 골드로, 등급(GRADES와 같은 6단계)은 같은 속성의 속성석과 골드로 올린다. 그림: tools/sprites/fairies.mjs
// call: 부르는 값, perG: 등급마다 늘어나는 레벨 한도, cd: 공격 간격(초), range: 공격 거리(칸)
// 공격 한 번 = 내 공격력 × hit[등급] × (1 + hitLv × (레벨 - 1)). 약점 속성의 몬스터에게는 weakHit배
// weak[등급]: 데리고 다니는 동안, 그 속성에 약한 몬스터에게 내가 주는 모든 피해가 느는 비율(속성 힘과 더한다)
// 등급마다 새 것이 하나씩 열린다(at: 열리는 등급): bless 축복, two 둘째 기술, wake 큰 기술의 각성, bless2 둘째 축복, ult 필살기
// big: 큰 기술. two: 둘째 기술. ult: 필살기(큰 기술을 every번 쓸 때마다 wait초 뒤에 이어서). cd: 간격(초), first: 처음 쓰기까지, late: 알맞은 때를 기다리는 가장 긴 시간(초), worth: 전투력에서 평소 공격 몇 번으로 치는지(여섯 속성이 같다), wake: 각성한 큰 기술의 worth에 곱한다
// up: 등급 올리기. g+1등급(Rare는 1등급)의 속성석 gem[g]개와 골드 gold[g]
export const FAIRY = {
  lv: 10, call: 1000, perG: 20, cd: 2, range: 6, hit: [0.5, 0.65, 0.8, 0.95, 1.1, 1.3], hitLv: 0.01, weakHit: 1.5,
  weak: [0.02, 0.04, 0.06, 0.08, 0.1, 0.12], cost: (next) => round2(4 * next ** 1.95),
  at: { bless: 1, two: 2, wake: 3, bless2: 4, ult: 5 },
  big: { cd: 25, first: 6, late: 8, worth: 6, wake: 1.3 }, two: { cd: 11, first: 3, worth: 3 }, ult: { every: 2, wait: 2.2, worth: 9 },
  up: { gem: [5, 8, 10, 12, 15], gold: [3000, 20000, 80000, 300000, 1200000] },
};
// 속성마다의 기술. 배열은 등급마다의 값, text의 {이름}에 값이 들어간다(mul은 공격력의 %). 규칙은 js/fairy.js의 BIG·TWO·ULT, 모양은 js/fine/fairies.js의 같은 이름
// text, v: 평소 공격에 붙는 도움. bless: 데리고 다니는 동안 주인의 능력치가 오른다 [능력치, 방식, 페어리 레벨 1마다의 값, 이름]. 둘째는 at.bless2 등급부터
// mul: 평소 공격 피해의 몇 배, r: 범위(칸), n: 맞는 횟수나 수, wake: 각성하면 더해지는 것(값은 big의 w로 시작하는 이름)
export const FAIRIES = {
  fire: { text: '3초 동안 초당 #% 화상', v: [0.08, 0.11, 0.14, 0.17, 0.2, 0.25], names: ['불씨', '등불', '화롯불', '들불', '용암', '태양을 품은'],
    bless: { name: '타오르는 마음', list: [['atk', 'pct', 0.0015, '공격력'], ['dotUp', 'flat', 0.002, '지속 피해']] },
    big: { name: '유성 낙하', text: '유성이 떨어져 공격력의 {mul}% 피해, {dotT}초 동안 초당 {dot}% 화상', mul: 5, r: 2.6, dot: [0.2, 0.25, 0.3, 0.36, 0.43, 0.52], dotT: 5, wn: 2, wmul: 2, wr: 1.9, wake: '작은 유성 {wn}개가 뒤따라 공격력의 {wmul}% 피해' },
    two: { name: '도깨비불', text: '푸른 불 {n}개가 적을 쫓아가 저마다 공격력의 {mul}% 피해', mul: 0.9, n: [3, 3, 3, 4, 4, 5], r: 1.1 },
    ult: { name: '태양 강림', text: '작은 태양이 내려와 공격력의 {mul}% 피해를 {n}번', mul: 2.2, n: 4, r: 3.2, gap: 0.4 } },
  water: { text: '공격할 때마다 체력 #% 회복', v: [0.006, 0.009, 0.011, 0.014, 0.016, 0.02], names: ['이슬', '시냇물', '소나기', '여울', '파도', '심해를 품은'],
    bless: { name: '마르지 않는 샘', list: [['hp', 'pct', 0.002, '최대 체력'], ['heal', 'pct', 0.0015, '회복량']] },
    big: { name: '치유의 비', text: '체력 {heal}% 회복(레이드에서는 그 {raid}%), 중독과 둔화를 없앰', heal: [0.18, 0.21, 0.24, 0.28, 0.32, 0.38], below: 0.65, raid: 0.4, wn: 5, wheal: 0.02, wake: '비가 그친 뒤 {wn}초 동안 초당 체력 {wheal}% 회복' },
    two: { name: '물방울 방패', text: '최대 체력의 {pct}%를 막는 보호막을 {t}초 동안 두름', pct: [0.08, 0.08, 0.08, 0.1, 0.12, 0.15], t: 8 },
    ult: { name: '심해의 해일', text: '해일이 덮쳐 공격력의 {mul}% 피해, {weakT}초 동안 적이 주는 피해 {weak}% 감소', mul: 6, r: 3.8, weak: 0.2, weakT: 6, lag: 0.3 } },
  wind: { text: '적 #명을 함께 공격', v: [2, 2, 3, 3, 4, 5], names: ['산들바람', '민들레', '돌개바람', '하늬바람', '폭풍', '하늘을 품은'],
    bless: { name: '등을 미는 바람', list: [['aspd', 'pct', -0.002, '공격 간격'], ['dodge', 'flat', 0.0004, '회피 확률']] },
    big: { name: '회오리', text: '적을 모으며 공격력의 {mul}% 피해를 {n}번. 보스는 끌려오지 않음', mul: 1.3, n: 3, r: [3.4, 3.7, 4, 4.3, 4.6, 5], pull: 3.2, wn: 2, wake: '더 오래 돌며 {wn}번 더 피해' },
    two: { name: '칼바람', text: '바람의 칼날이 둘레를 돌며 공격력의 {mul}% 피해를 {n}번', mul: 0.6, n: [2, 2, 2, 2, 3, 3], r: 2.8, gap: 0.22 },
    ult: { name: '하늘 제비 떼', text: '바람 제비들이 몰아쳐 공격력의 {mul}% 피해를 {n}번', mul: 1.1, n: 6, r: 3.6, gap: 0.2 } },
  earth: { text: '#초 기절', v: [0.3, 0.4, 0.5, 0.6, 0.7, 0.9], names: ['새싹', '조약돌', '이끼', '수정', '산맥', '대지를 품은'],
    bless: { name: '굳건한 뿌리', list: [['def', 'pct', 0.0025, '방어력'], ['hp', 'pct', 0.001, '최대 체력']] },
    big: { name: '바위 갑옷', text: '{dur}초 동안 받는 피해 {cut}% 감소, 주변 적을 {stun}초 기절시키고 공격력의 {mul}% 피해', mul: 1.5, r: 3, cut: [0.15, 0.18, 0.21, 0.24, 0.27, 0.32], dur: 8, stun: [1, 1.1, 1.2, 1.4, 1.6, 2], wmul: 3, wake: '갑옷이 벗겨질 때 바위가 터져 공격력의 {wmul}% 피해' },
    two: { name: '가시 바위', text: '땅에서 바위 가시가 솟아 공격력의 {mul}% 피해, {stun}초 기절', mul: 2.2, r: 1.8, stun: [0.6, 0.6, 0.6, 0.7, 0.8, 1] },
    ult: { name: '대지의 주먹', text: '거대한 돌주먹이 내리찍어 공격력의 {mul}% 피해, {stun}초 기절', mul: 8, r: 3, stun: 1.5 } },
  light: { text: '공격할 때마다 마나 #% 회복', v: [0.01, 0.012, 0.015, 0.018, 0.021, 0.026], names: ['반딧불', '별빛', '달무리', '무지개', '새벽빛', '은하를 품은'],
    bless: { name: '별의 인도', list: [['sdmg', 'flat', 0.0018, '스킬 피해'], ['mpr', 'pct', 0.002, '마나 회복']] },
    big: { name: '별의 축복', text: '마나 {mp}% 회복, 남은 재사용 시간 {cool}% 감소', mp: [0.1, 0.12, 0.14, 0.17, 0.2, 0.24], cool: [0.3, 0.34, 0.38, 0.43, 0.5, 0.6], wt: 10, wup: 0.1, wake: '{wt}초 동안 스킬 피해 {wup}% 증가' },
    two: { name: '별의 창', text: '가장 강한 적에게 별의 창을 떨어뜨려 공격력의 {mul}% 피해', mul: 3.2, r: 1.2 },
    ult: { name: '쏟아지는 은하수', text: '별이 쏟아져 공격력의 {mul}% 피해를 {n}번, 마나 {mp}% 회복', mul: 1.6, n: 5, r: 3.2, gap: 0.22, mp: 0.1 } },
  dark: { text: '4초 동안 받는 피해 #% 증가', v: [0.04, 0.05, 0.06, 0.08, 0.1, 0.13], names: ['그늘', '땅거미', '초승달', '그믐', '월식', '밤을 품은'],
    bless: { name: '어둠의 귀띔', list: [['cdmg', 'flat', 0.004, '치명타 피해'], ['giant', 'flat', 0.001, '보스 피해']] },
    big: { name: '그믐의 낫', text: '공격력의 {mul}% 피해, 체력이 적은 적에게 최대 {fin}배. 준 피해만큼 회복(체력의 {cap}%까지)', mul: 3.5, fin: 3, cap: [0.1, 0.12, 0.14, 0.16, 0.18, 0.22], r: 1.7, wr: 2.4, wpart: 0.6, wake: '곁의 적도 함께 베어 {wpart}%의 피해' },
    two: { name: '밤의 손아귀', text: '밤의 손아귀가 적 {n}명을 붙잡아 공격력의 {mul}% 피해, {weakT}초 동안 적이 주는 피해 {weak}% 감소', mul: 1.2, n: [3, 3, 3, 4, 4, 5], r: 1, weak: 0.12, weakT: 5 },
    ult: { name: '개기월식', text: '달이 해를 삼켜 공격력의 {mul}% 피해, 체력이 적은 적에게 최대 {fin}배', mul: 5, fin: 2, r: 3.8, lag: 0.5 } },
};
export const fairyName = (id, g) => FAIRIES[id].names[g] + ' 페어리';
export const fairyRate = (g) => 1 / FAIRY.cd + FAIRY.big.worth * (g >= FAIRY.at.wake ? FAIRY.big.wake : 1) / FAIRY.big.cd + (g >= FAIRY.at.two ? FAIRY.two.worth / FAIRY.two.cd : 0) + (g >= FAIRY.at.ult ? FAIRY.ult.worth / FAIRY.ult.every / FAIRY.big.cd : 0);   // 전투력에서 1초에 평소 공격 몇 번으로 치는지
export const fairyMul = (g, lv) => FAIRY.hit[g] * (1 + FAIRY.hitLv * (lv - 1));
export const artAt = (id, kind, g) => Object.fromEntries(Object.entries(FAIRIES[id][kind]).map(([k, v]) => [k, Array.isArray(v) ? v[g] : v]));   // 그 등급의 기술(kind: big, two, ult)
// 축복: 데리고 다니는 페어리가 주인에게 주는 능력치
export const blessOf = (id, g, lv) => FAIRIES[id].bless.list.filter((_, i) => g >= (i ? FAIRY.at.bless2 : FAIRY.at.bless)).map(([stat, kind, up]) => ({ stat, kind, value: up * lv }));
export const newFairy = () => ({ on: '', own: {} });   // on: 데리고 다니는 속성, own: 속성 → [등급, 레벨]

/* ===== 원정 던전 ===== */
// 캐릭터 몇 명이 길을 따라 나아가는 던전(js/deep.js). 문지기(gate)를 잡으면 막보로 가는 길이 열리고, 갈림길의 중간 보스(side)는 건너뛸 수 있다. 많이 잡을수록 보상이 크다
// need: 함께 가는 캐릭터 수, limit: 제한 시간(초), lives: 모두 쓰러졌을 때 다시 일어나는 횟수, path: 맵(js/world.js의 carve), packs: 길목의 몬스터 [x, y, 수, 어느 방으로 가는 길인지]
// bosses: 방 이름 at, hpK·atkK 이 보스만의 배율, low: 체력이 이 비율 아래면 기술 목록이 바뀐다 [{ at, skills, seal 발판을 밟아야 풀리는 방패 }]
// front: 앞을 막는 방패. 등 뒤에서만 제대로 맞는다(FRONT) / extra: 길목이 아니라 보스가 부르는 몬스터 / hp: 사람이 많은 만큼 모두의 체력에 곱한다
// 하늘성의 기술: bash 앞을 길게 내리친다 / stars 별이 보스에게 흘러든다(한 사람이 하나씩 막는다) / halves 해와 달의 표식, 같은 빛의 반쪽으로 / cage 한 사람을 수정에 가둔다 / toll 종소리가 고리로 번진다(rings 고리의 반지름, order 울리는 차례) / eclipse 바위 뒤에 숨는다
// 기술: charge 일직선 돌진(기둥에 부딪치면 기절) / eggs 알 낳기(hatch초 안에 못 깨면 부화) / pool 남는 독웅덩이 / dark 등불 둘레만 안전한 어둠 / sweep 도는 빛줄기 / 나머지는 지역 보스와 같다
Object.assign(MONSTERS, {
  wChain: { name: '녹슨 사슬병', art: 'skel', tint: '#5f8a86', hp: 1.0, atk: 1.0, spd: 1.9 },
  wMoth: { name: '우물 나방박쥐', art: 'bat', tint: '#58a8b8', hp: 0.8, atk: 1.0, spd: 2.5, fly: 9 },
  wWisp: { name: '물그림자', art: 'ghost', tint: '#5ac0b0', hp: 0.85, atk: 0.9, spd: 1.7, fly: 5, shot: { r: 3.6, col: '#8affe0' } },
  wBrood: { name: '갓 깬 거미', art: 'spider', tint: '#8ab04a', hp: 0.35, atk: 0.4, spd: 2.8 },
  wEgg: { name: '거미알', art: 'egg', tint: '#b8d878', hp: 0.2, atk: 0, spd: 0 },
  sWatch: { name: '빛바랜 성지기', art: 'knight', tint: '#c8b078', hp: 1.1, atk: 1.0, spd: 1.8 },
  sWing: { name: '노을 깃새', art: 'bird', tint: '#d87a5a', hp: 0.8, atk: 1.0, spd: 2.5, fly: 9 },
  sLight: { name: '떠도는 햇무리', art: 'wisp', tint: '#ffd060', hp: 0.85, atk: 0.9, spd: 1.7, fly: 5, shot: { r: 3.6, col: '#ffe08a' } },
  sGem: { name: '가두는 수정', art: 'shard', tint: '#b078f0', hp: 0.5, atk: 0, spd: 0 },
  skykeeper: { name: '등 돌리지 않는 문지기', art: 'skykeeper', tint: '#d8b860', hp: 1, atk: 1, spd: 1.5 },
  stareater: { name: '별을 먹는 짐승', art: 'stareater', tint: '#5a5ac8', hp: 1, atk: 1, spd: 1.9 },
  halfpriest: { name: '반쪽 얼굴의 신관', art: 'halfpriest', tint: '#e8d8a0', hp: 1, atk: 1, spd: 1.6 },
  gemwitch: { name: '수정 가꾸는 마녀', art: 'gemwitch', tint: '#b078f0', hp: 1, atk: 1, spd: 1.7 },
  bellringer: { name: '금 간 종지기', art: 'bellringer', tint: '#c89048', hp: 1, atk: 1, spd: 1.5 },
  sunqueen: { name: '해를 삼킨 여왕 이르', art: 'sunqueen', tint: '#e8b040', hp: 1, atk: 1, spd: 1.6 },
});
Object.assign(MONSTERS, {   // 3인 "겨울이 잠든 강"과 4인 "잠들지 않는 분화구"
  fWolf: { name: '얼음강 늑대', art: 'wolf', tint: '#8fb4d8', hp: 0.9, atk: 1.05, spd: 2.5 },
  fHorn: { name: '고드름 새끼곰', art: 'bear', tint: '#8adcf8', hp: 1.2, atk: 1.0, spd: 1.7 },
  fSnow: { name: '눈보라 도깨비불', art: 'wisp', tint: '#bfe6ff', hp: 0.8, atk: 0.9, spd: 1.8, fly: 5, shot: { r: 3.6, col: '#d8f4ff' } },
  cImp: { name: '숯덩이 임프', art: 'imp', tint: '#8a4a44', hp: 0.85, atk: 1.05, spd: 2.3 },
  cRock: { name: '식지 않은 돌덩이', art: 'golem', tint: '#6a5258', hp: 1.3, atk: 1.0, spd: 1.5 },
  cFly: { name: '불똥 전갈', art: 'scorpion', tint: '#b0523a', hp: 0.95, atk: 1.0, spd: 2.1, shot: { r: 3.4, col: '#ff9a4a' } },
  snowtusk: { name: '눈사태를 부르는 어금니', art: 'snowtusk', tint: '#9ab4d0', hp: 1, atk: 1, spd: 1.6 },
  icejaw: { name: '얼음 밑의 이빨', art: 'icejaw', tint: '#4a8ab8', hp: 1, atk: 1, spd: 1.7 },
  chaincrone: { name: '고드름 잇는 할멈', art: 'chaincrone', tint: '#a8c8e8', hp: 1, atk: 1, spd: 1.6 },
  winterowl: { name: '눈을 뜬 겨울 우르', art: 'winterowl', tint: '#dceaf8', hp: 1, atk: 1, spd: 1.7 },
  ironcook: { name: '쇠판을 달구는 거인', art: 'ironcook', tint: '#8a5a50', hp: 1, atk: 1, spd: 1.5 },
  embernewt: { name: '불씨를 뱉는 도롱뇽', art: 'embernewt', tint: '#d86a3a', hp: 1, atk: 1, spd: 1.8 },
  twinrock: { name: '머리 둘 달린 바위지기', art: 'twinrock', tint: '#7a6a70', hp: 1, atk: 1, spd: 1.4 },
  chimneytoad: { name: '굴뚝을 진 두꺼비', art: 'chimneytoad', tint: '#8a7a4a', hp: 1, atk: 1, spd: 1.6 },
  craterheart: { name: '잠들지 않는 불 카르둔', art: 'craterheart', tint: '#e0602a', hp: 1, atk: 1, spd: 1.6 },
});
// lv·min: 들어갈 수 있는 레벨, day: 하루에 받는 보상 횟수(모든 캐릭터가 함께 센다), hp·atk: 보스 레벨마다의 배율
// 보상은 막보를 잡았을 때 한 번에 받고, 그때까지 잡은 중간 보스의 수(n)가 몫을 정한다: gear 장비 등급 비율(0마리부터 차례로. 모두 잡으면 마지막 줄), share 골드·강화석·속성석·조각에 곱하는 몫
// 캐릭터마다 세는 입장 횟수: raid 마지막으로 레이드를 이긴 주(raidWeek), deep 원정 던전의 보상을 받은 날과 그날 받은 횟수
export const newEntry = () => ({ raid: 0, deep: { day: '', n: 0 } });
export const DEEP = {
  lv: 50, day: 2, tiers: RAID.tiers,
  hp: (lv) => RAID.hp(lv) * 0.21, atk: (lv) => RAID.atk(lv) * raidForm(lv).atk * (1.1 + Math.min(0.5, Math.max(0, lv - 80) * 0.0125)), bite: 0.11, mob: 0.35,   // bite: 기술에 맞으면 아무리 단단해도 최대 체력의 (bite × mul)만큼은 준다, mob: 길목의 몬스터의 체력에 더 곱한다
  gold: 60, stone: (lv) => 20 + Math.floor((lv - 50) / 2), gem: 2, frag: 4,   // frag: 각인석 조각과 권능석 조각. 모두 잡으면 저마다 10개라 하나씩 뽑을 수 있다
  share: (k) => 1 + k * 1.5, gear: [[0, 45, 40, 12, 2.8, 0.2], [0, 15, 50, 27, 7, 1], [0, 0, 45, 38, 15, 2], [0, 0, 25, 43, 28, 4], [0, 0, 12, 43, 37, 8], [0, 0, 4, 38, 46, 12]],
};
// k: 잡은 중간 보스의 몫(0~1), D: 던전. pay는 골드와 재료에 곱하는 값, up은 장비 등급 비율을 몇 줄 위의 것으로 쓰는지(큰 던전일수록 오래 걸린다)
export const deepPay = (lv, k, D = DEEPS[0]) => { const mul = DEEP.share(k) * (D.pay || 1); return { gold: Math.round(monStat(lv).gold * DEEP.gold * mul), mats: { stone: Math.round(DEEP.stone(lv) * mul), g: Math.min(ELEM.grades, 1 + Math.floor((lv - 50) / 20)), gem: Object.fromEntries(Object.keys(ELEMENTS).map(e => [e, Math.round(DEEP.gem * mul)])), frag: Math.round(DEEP.frag * mul) }, gear: DEEP.gear[Math.round(k * 2) + (D.up || 0) + raidForm(lv).more] }; };
const PILLARS = [[2.7, 2.7], [-2.7, 2.7], [2.7, -2.7], [-2.7, -2.7]];
export const DEEPS = [
  { id: 'well', name: '바닥 없는 우물', wing: 'night', need: 2, extra: ['wBrood', 'wEgg'], limit: 600, lives: 2, seed: 1101,
    region: { ...towerFloor('#3c5a58', '#8aa09a', '#20343a', '#050b12', 'wave', '#4a8a96'), name: '바닥 없는 우물', disc: 0, art: 'sunken', dirt: '#7a6a50', g1: '#3c5a58', g2: '#466864', sp: '#2c4648', path: { size: 52,
      rooms: [{ id: 'start', x: 6, y: 46, r: 3.2 }, { id: 'gate', x: 16, y: 36, r: 5.8, rim: 1, posts: PILLARS }, { id: 'hub', x: 26, y: 26, r: 3.6 }, { id: 'nest', x: 13, y: 13, r: 5.8, rim: 1 }, { id: 'lamp', x: 39, y: 39, r: 5.8, rim: 1 }, { id: 'deep', x: 41, y: 11, r: 7.2, rim: 1 }],
      links: [['start', 'gate', 1.3, 'gate'], ['hub', 'gate', 1.3, 'out'], ['hub', 'nest', 1.2, 'nest'], ['hub', 'lamp', 1.2, 'lamp'], ['hub', 'deep', 1.6, 'deep']] } },
    mons: ['wChain', 'wMoth', 'wWisp'], packs: [[10.5, 41.5, 3, 'gate'], [21, 31, 3, 'hub'], [26, 26, 4, 'hub'], [19.5, 19.5, 3, 'nest'], [32.5, 32.5, 3, 'lamp'], [33, 19, 4, 'deep']],
    bosses: [
      { at: 'gate', role: '문지기', kind: 'bullman', tag: 'deep-wBull', name: '사슬 끄는 문지기', tint: '#6a7a80', hue: 'hue-rotate(150deg) saturate(.7)', col: '#ffb45a', size: 1.15, hpK: 0.8, cd: 4.2, tip: '돌진을 기둥으로 유인하면 기절합니다',
        more: [{ t: 'draw', r: 3.6, wait: 1.7, mul: 1.8, tip: '사슬로 끌어당기면 바로 달아나세요' },
          { t: 'rake', gap: 2.4, w: 0.6, wait: 1.5, again: 1.1, mul: 1.5, tip: '줄 사이에 섰다가 반대로 옮기세요' }],
        skills: [{ t: 'charge', w: 0.8, wait: 1.3, mul: 2 }, { t: 'slam', r: 2.6, wait: 1.3, mul: 1.5 }], low: [{ at: 0.5, say: '사슬이 끊어졌다!', skills: [{ t: 'charge', w: 0.8, wait: 1.1, mul: 2, more: 2 }, { t: 'slam', r: 2.9, wait: 1.2, mul: 1.6 }] }] },
      { at: 'nest', role: '중간 보스', kind: 'bogspider', tag: 'deep-wMother', name: '알 품은 그물어미', tint: '#8ab04a', hue: 'hue-rotate(-170deg) saturate(1.1)', col: '#a8e04a', size: 1.35, cd: 4, tip: '알이 깨어나기 전에 모두 부수세요',
        more: [{ t: 'chase', n: 7, every: 0.55, r: 1.3, wait: 0.9, mul: 1.1, tip: '쫓아오는 독을 이끌고 계속 움직이세요' },
          { t: 'share', r: 2.2, wait: 2.4, mul: 3, tip: '초록 원 안에 모여 피해를 나누세요' }],
        skills: [{ t: 'eggs', n: 4, hatch: 9 }, { t: 'pool', n: 2, r: 1.5, wait: 1.2, hold: 7, every: 0.6, mul: 0.5 }, { t: 'leap', r: 2, wait: 1, mul: 1.6 }] },
      { at: 'lamp', role: '중간 보스', kind: 'watcheye', tag: 'deep-wEye', name: '등불 삼킨 눈', tint: '#d08a3a', hue: 'hue-rotate(60deg) saturate(1.4)', col: '#ffc24a', size: 1.35, cd: 4.5, tip: '어둠이 좁혀 오면 켜진 등불 곁으로 가세요',
        lamps: [[3.3, -0.6], [-2.2, 2.8], [-1.4, -3.1]], more: [{ t: 'rake', gap: 2.4, w: 0.6, wait: 1.5, again: 1.1, mul: 1.5, tip: '눈빛 줄기 사이로, 두 번 피하세요' },
          { t: 'cross', r: 5, w: 0.55, wait: 2, mul: 1.5, tip: '십자가 겹치지 않게 흩어지세요' }],
        skills: [{ t: 'dark', r: 11, from: 8, to: 1.7, wait: 1.6, hold: 4.5, every: 0.6, mul: 0.8 }, { t: 'spread', r: 1.5, wait: 1.3, mul: 1.5 }] },
      { at: 'deep', role: '마지막 보스', kind: 'waveserp', tag: 'deep-wKing', name: '우물 밑의 왕 누르', tint: '#3a5a8a', hue: 'hue-rotate(40deg) saturate(1.2)', col: '#7ab8ff', size: 1.9, hpK: 2, atkK: 1.1, cd: 3.8, tip: '방패를 두르면 두 사람이 발판을 하나씩 밟아 깨뜨리세요',
        lamps: [[4.4, 0], [-2.2, 3.8], [-2.2, -3.8]], more: [{ t: 'chase', n: 8, every: 0.5, r: 1.4, wait: 0.9, mul: 1.2, tip: '쫓아오는 물기둥을 피해 계속 움직이세요' },
          { t: 'draw', r: 4, wait: 1.7, mul: 2, tip: '소용돌이에 끌려가면 바로 달아나세요' }],
        skills: [{ t: 'sweep', n: 2, r: 7.2, w: 0.55, wait: 1.5, hold: 5, every: 0.45, spin: 0.55, mul: 0.8 }, { t: 'slam', r: 3, wait: 1.3, mul: 1.6 }],
        low: [{ at: 0.66, seal: 1, skills: [{ t: 'charge', w: 0.9, wait: 1.2, mul: 2 }, { t: 'pool', n: 3, r: 1.5, wait: 1.2, hold: 7, every: 0.6, mul: 0.5 }, { t: 'sweep', n: 2, r: 7.2, w: 0.55, wait: 1.4, hold: 5, every: 0.45, spin: -0.6, mul: 0.8 }] },
          { at: 0.33, seal: 1, skills: [{ t: 'dark', r: 14, from: 9, to: 1.8, wait: 1.5, hold: 4.5, every: 0.6, mul: 0.9 }, { t: 'eggs', n: 3, hatch: 9 }, { t: 'sweep', n: 3, r: 7.2, w: 0.55, wait: 1.4, hold: 5.5, every: 0.45, spin: 0.6, mul: 0.8 }] }] },
    ] },
  { id: 'river', name: '겨울이 잠든 강', wing: 'light', need: 3, hp: 2.1, atk: 1.4, bite: 1.65, pay: 1.15, extra: [], limit: 720, lives: 2, seed: 3313,
    region: { name: '겨울이 잠든 강', floor: 'snow', art: 3, g1: '#dfe9f2', g2: '#e9f1f8', sp: '#b9cbdd', dirt: '#8fb4d2', stone: '#8c9cb0', water: '#6ab0e8', edge: '#5a6a80', sky: '#dfe9f2', flowers: ['#8ad8f8', '#ffffff'], leaf: ['#2a5a5a', '#3a7272', '#e9f1f8', '#ffffff'], bar: [10, 0, 2], barCol: '#8ae0ff', path: { size: 72, wild: 1, around: 'woods', bank: 1.5, spire: 10,
      rooms: [{ id: 'start', x: 61, y: 61, r: 3 }, { id: 'gate', x: 53.5, y: 45.5, r: 6.2 }, { id: 'bite', x: 25.4, y: 46.6, r: 6.6 }, { id: 'crone', x: 37.4, y: 16.6, r: 6.6 }, { id: 'owl', x: 12.5, y: 12.5, r: 8.6 }],
      roads: [{ half: 3, pts: [[61, 61], [58.5, 53.5], [53.5, 45.5]] }, { half: 3, pts: [[53.5, 45.5], [42, 44], [32, 42], [29, 33], [31.0, 22.0], [25, 17], [17.5, 17.5], [12.5, 12.5]] }], out: { room: 'gate', way: 0 } } },
    mons: ['fWolf', 'fHorn', 'fSnow'], packs: [[58.9, 54.1, 4, 'gate'], [42, 44, 4, 'hub'], [32.7, 42.3, 3, 'bite'], [29, 33, 4, 'crone'], [30.5, 22.5, 4, 'crone'], [21, 17, 5, 'owl']],
    bosses: [
      { at: 'gate', role: '문지기', kind: 'snowtusk', tag: 'deep-rTusk', name: '눈사태를 부르는 어금니', tint: '#9ab4d0', col: '#bfe6ff', hpK: 0.7, cd: 4, tip: '눈사태가 줄지어 쏟아집니다. 줄 사이의 빈 곳에 서세요',
        more: [{ t: 'ring', r: 7.4, hole: 2.3, wait: 1.9, mul: 1.8, tip: '눈보라가 밖에서 몰아칩니다. 보스 곁으로 들어가세요' }, { t: 'sweep', n: 2, r: 6.6, w: 0.6, wait: 1.5, hold: 4.5, every: 0.45, spin: 0.5, mul: 0.8, tip: '어금니가 크게 돕니다. 도는 쪽으로 함께 도세요' }],
        skills: [{ t: 'lanes', w: 2.3, wait: 1.7, more: 1, mul: 1.8 }, { t: 'slam', r: 2.6, wait: 1.3, mul: 1.5 }], low: [{ at: 0.5, say: '산이 무너진다!', skills: [{ t: 'lanes', w: 2.1, wait: 1.5, more: 2, mul: 1.8 }, { t: 'charge', w: 1, wait: 1.2, mul: 2 }, { t: 'slam', r: 2.9, wait: 1.3, mul: 1.5 }] }] },
      { at: 'bite', role: '중간 보스', kind: 'icejaw', tag: 'deep-rJaw', name: '얼음 밑의 이빨', tint: '#4a8ab8', col: '#7ad0ff', cd: 4.2, tip: '얼음이 차례로 깨집니다. 남은 얼음 위로 옮겨 가세요',
        more: [{ t: 'wave', hue: 'ice', n: 2, gap: 1.9, v: 2.1, open: 0.62, mul: 1.8, tip: '물결의 고리가 번져 옵니다. 끊긴 틈으로 빠져나가세요' }, { t: 'lanes', w: 2.2, wait: 1.5, more: 2, mul: 1.8, tip: '물기둥이 줄지어 솟습니다. 줄 사이로 번갈아 옮겨 가세요' }],
        skills: [{ t: 'shatter', n: 3, take: 2, gap: 1.3, wait: 1.5, hold: 6, every: 0.6, mul: 0.9 }, { t: 'leap', r: 2.3, wait: 1.1, mul: 1.7 }, { t: 'spread', r: 1.4, wait: 1.3, mul: 1.4 }], low: [{ at: 0.5, say: '얼음이 얇아진다!', skills: [{ t: 'shatter', n: 5, take: 4, gap: 1, wait: 1.4, hold: 6, every: 0.6, mul: 0.9 }, { t: 'leap', r: 2.4, wait: 1, mul: 1.7 }, { t: 'rain', n: 6, r: 1.3, wait: 1.2, mul: 1.4 }] }] },
      { at: 'crone', role: '중간 보스', kind: 'chaincrone', tag: 'deep-rCrone', name: '고드름 잇는 할멈', tint: '#a8c8e8', col: '#c0d8ff', cd: 4.2, tip: '얼음 사슬로 이어진 두 사람은 서로 멀리 떨어져 끊으세요',
        more: [{ t: 'shatter', n: 4, take: 2, gap: 1.2, wait: 1.5, hold: 5, every: 0.6, mul: 0.9, tip: '얼음이 차례로 깨집니다. 남은 얼음 위로 가세요' }, { t: 'duo', hue: 'ice', r: 1.7, wait: 2.8, mul: 3, tip: '고드름 둘이 떨어집니다. 저마다 한 사람 넘게 들어가 받으세요' }],
        skills: [{ t: 'chain', n: 1, far: 7.5, time: 6, mul: 3 }, { t: 'pool', n: 3, r: 1.4, wait: 1.2, hold: 7, every: 0.6, mul: 0.5 }, { t: 'slam', r: 2.8, wait: 1.3, mul: 1.5 }], low: [{ at: 0.5, say: '다 엮어 버리마!', skills: [{ t: 'chain', n: 1, far: 8.6, time: 5.5, mul: 3 }, { t: 'arms', n: 4, r: 6.6, w: 0.6, wait: 1.3, again: 1, mul: 1.5 }, { t: 'pool', n: 4, r: 1.4, wait: 1.2, hold: 7, every: 0.6, mul: 0.5 }] }] },
      { at: 'owl', role: '마지막 보스', kind: 'winterowl', tag: 'deep-rOwl', name: '눈을 뜬 겨울 우르', tint: '#dceaf8', col: '#9ae0ff', hpK: 1.9, atkK: 1.1, cd: 3.8, tip: '부엉이가 눈을 뜨면 그 자리에 멈추세요. 움직이면 얼어붙습니다',
        more: [{ t: 'wave', hue: 'ice', n: 3, gap: 1.8, v: 2.5, open: 0.58, mul: 1.9, tip: '날갯짓이 고리로 번져 옵니다. 끊긴 틈으로 지나가세요' }, { t: 'ebb', hue: 'ice', hole: 3.3, wait: 2.3, hold: 4.5, every: 0.6, mul: 0.9, tip: '호수가 밖에서부터 얼어붙습니다. 보스 곁으로 모이세요' }],
        skills: [{ t: 'still', wait: 1.8, watch: 2.4, mul: 1.6 }, { t: 'lanes', w: 2.5, wait: 1.6, more: 1, mul: 1.8 }, { t: 'slam', r: 3.2, wait: 1.3, mul: 1.6 }],
        low: [{ at: 0.66, seal: 1, skills: [{ t: 'still', wait: 1.6, watch: 2.6, mul: 1.6 }, { t: 'chain', n: 1, far: 9, time: 6, mul: 3 }, { t: 'sweep', n: 2, r: 8.6, w: 0.6, wait: 1.5, hold: 5, every: 0.45, spin: 0.5, mul: 0.8 }] },
          { at: 0.33, seal: 1, skills: [{ t: 'shatter', n: 5, take: 3, gap: 1.1, wait: 1.5, hold: 5, every: 0.6, mul: 0.9 }, { t: 'still', wait: 1.4, watch: 2.6, mul: 1.7 }, { t: 'lanes', w: 2.3, wait: 1.4, more: 2, mul: 1.9 }, { t: 'spread', r: 1.5, wait: 1.3, mul: 1.5 }] }] },
    ] },
  { id: 'crater', name: '잠들지 않는 분화구', wing: 'flame', need: 4, hp: 3.2, atk: 1.7, bite: 1.87, pay: 1.3, up: 1, extra: [], limit: 840, lives: 2, seed: 4421,
    region: { name: '잠들지 않는 분화구', floor: 'basalt', art: 7, lava: true, g1: '#5e4a4c', g2: '#665052', sp: '#48383e', dirt: '#6e4a42', stone: '#6e5a60', water: '#d8542a', edge: '#33201f', sky: '#3a1410', flowers: ['#ff8a3a', '#ffc050'], leaf: ['#3a2a2e', '#4c363a', '#5e4448', '#725458'], bar: [7, 0], barCol: '#ff9a4a', path: { size: 76, wild: 1, around: 'lava', bank: 1.1,
      rooms: [{ id: 'start', x: 61.3, y: 61.3, r: 3 }, { id: 'forge', x: 53.6, y: 53.6, r: 6.4 }, { id: 'newt', x: 22.4, y: 53.6, r: 6.4 }, { id: 'twin', x: 22.4, y: 22.4, r: 6.6 }, { id: 'toad', x: 50.6, y: 20.0, r: 6.4 }, { id: 'core', x: 38.0, y: 38.0, r: 9 }],
      roads: [{ half: 2, pts: [[61.3, 61.3], [53.6, 53.6]] }, { half: 2, pts: [[53.6, 53.6], [46.6, 58.3], [38.0, 60.0], [29.8, 58.4], [22.4, 53.6], [17.7, 46.6], [16.0, 38.0], [17.6, 29.8], [22.4, 22.4], [29.4, 17.7], [38.0, 16.0], [46.2, 17.6], [51.5, 20.7], [52.9, 24.6], [49.5, 28.4], [44.6, 33.4]] }, { half: 2, pts: [[53.6, 53.6], [43.7, 43.7]] }], out: { room: 'forge', way: 0 } } },
    mons: ['cImp', 'cRock', 'cFly'], packs: [[58.9, 58.9, 4, 'forge'], [46.8, 46.8, 4, 'core'], [43.7, 59.3, 4, 'newt'], [32.3, 59.3, 4, 'newt'], [16.7, 43.7, 4, 'twin'], [16.7, 32.3, 4, 'twin'], [30.5, 17.3, 4, 'toad'], [41.8, 16.3, 4, 'toad'], [48.0, 29.6, 5, 'core']],
    bosses: [
      { at: 'forge', role: '문지기', kind: 'ironcook', tag: 'deep-cCook', name: '쇠판을 달구는 거인', tint: '#8a5a50', col: '#ff8a3a', hpK: 0.7, cd: 4, tip: '달아오르는 칸에서 벗어나 식은 칸으로 옮겨 가세요',
        more: [{ t: 'ring', r: 7.4, hole: 2.3, wait: 1.9, mul: 1.8, tip: '불길이 밖을 에워쌉니다. 보스 곁으로 들어가세요' }, { t: 'wave', n: 2, gap: 1.8, v: 2.2, open: 0.6, mul: 1.9, tip: '망치의 불길이 번져 옵니다. 끊긴 틈으로 지나가세요' }],
        skills: [{ t: 'checker', c: 2.6, wait: 1.7, more: 1, mul: 1.8 }, { t: 'slam', r: 2.6, wait: 1.3, mul: 1.5 }], low: [{ at: 0.5, say: '더 뜨겁게!', skills: [{ t: 'checker', c: 2.4, wait: 1.5, more: 3, mul: 1.8 }, { t: 'bash', n: 2, r: 6, w: 1.1, wait: 1.3, mul: 1.9 }, { t: 'slam', r: 2.9, wait: 1.3, mul: 1.5 }] }] },
      { at: 'newt', role: '중간 보스', kind: 'embernewt', tag: 'deep-cNewt', name: '불씨를 뱉는 도롱뇽', tint: '#d86a3a', col: '#ffb04a', cd: 4.2, tip: '불씨가 붙으면 터지기 전에 동료에게 넘기세요. 끝까지 넘기면 보스에게 돌아갑니다',
        more: [{ t: 'wave', n: 2, gap: 1.9, v: 2.1, open: 0.62, mul: 1.9, tip: '꼬리의 불길이 번져 옵니다. 끊긴 틈으로 지나가세요' }, { t: 'duo', r: 1.7, wait: 2.8, mul: 3, tip: '달군 바위 둘이 떨어집니다. 두 사람씩 짝지어 받으세요' }],
        skills: [{ t: 'relay', pass: 4, keep: 3.6, stun: 3.5, mul: 2.8 }, { t: 'leap', r: 2.2, wait: 1.1, mul: 1.6 }, { t: 'pool', n: 4, r: 1.3, wait: 1.2, hold: 6, every: 0.6, mul: 0.5 }], low: [{ at: 0.5, say: '더 빨리 넘겨 봐!', skills: [{ t: 'relay', pass: 6, keep: 3, stun: 3.5, mul: 2.8 }, { t: 'charge', w: 1, wait: 1.2, mul: 1.9 }, { t: 'rain', n: 6, r: 1.3, wait: 1.2, mul: 1.4 }] }] },
      { at: 'twin', role: '중간 보스', kind: 'twinrock', tag: 'deep-cTwin', name: '머리 둘 달린 바위지기', tint: '#7a6a70', col: '#ffa070', cd: 4.2, tip: '두 바위가 떨어집니다. 두 사람씩 짝을 지어 함께 받으세요',
        more: [{ t: 'sweep', n: 2, r: 6.8, w: 0.6, wait: 1.5, hold: 4.5, every: 0.45, spin: 0.5, mul: 0.8, tip: '두 머리가 불길을 뿜으며 돕니다. 도는 쪽으로 함께 도세요' }, { t: 'checker', c: 2.5, wait: 1.5, more: 2, mul: 1.8, tip: '땅이 한 칸 걸러 달아오릅니다. 식은 칸으로 옮겨 가세요' }],
        skills: [{ t: 'duo', r: 1.7, wait: 3, mul: 3 }, { t: 'arms', n: 4, r: 6.6, w: 0.6, wait: 1.3, again: 1, mul: 1.5 }, { t: 'slam', r: 2.8, wait: 1.3, mul: 1.5 }], low: [{ at: 0.5, say: '둘 다 막아 보아라!', skills: [{ t: 'duo', r: 1.6, wait: 2.5, more: 1, mul: 3 }, { t: 'spread', r: 1.5, wait: 1.3, mul: 1.5 }, { t: 'bash', n: 2, r: 6.6, w: 1.1, wait: 1.2, mul: 1.9 }] }] },
      { at: 'toad', role: '중간 보스', kind: 'chimneytoad', tag: 'deep-cToad', name: '굴뚝을 진 두꺼비', tint: '#8a7a4a', col: '#ffc06a', cd: 4, tip: '불길의 고리가 번져 옵니다. 고리가 끊긴 틈으로 빠져나가세요',
        more: [{ t: 'relay', pass: 4, keep: 3.4, stun: 3, mul: 2.8, tip: '굴뚝의 불씨가 붙습니다. 터지기 전에 동료에게 넘기세요' }, { t: 'ebb', hole: 2.8, wait: 2.2, hold: 4, every: 0.6, mul: 0.9, tip: '용암이 차오릅니다. 보스 곁의 마른 땅으로 모이세요' }],
        skills: [{ t: 'wave', n: 2, gap: 1.8, v: 2.1, open: 0.62, mul: 1.9 }, { t: 'leap', r: 2.4, wait: 1.1, mul: 1.7 }, { t: 'spread', r: 1.4, wait: 1.3, mul: 1.4 }], low: [{ at: 0.5, say: '꾸르르르!', skills: [{ t: 'wave', n: 4, gap: 1.7, v: 2.2, open: 0.56, mul: 1.9 }, { t: 'slam', r: 3, wait: 1.3, mul: 1.6 }, { t: 'pool', n: 4, r: 1.3, wait: 1.2, hold: 6, every: 0.6, mul: 0.5 }] }] },
      { at: 'core', role: '마지막 보스', kind: 'craterheart', tag: 'deep-cHeart', name: '잠들지 않는 불 카르둔', tint: '#e0602a', col: '#ff7a2a', hpK: 1.9, atkK: 1.1, cd: 3.8, tip: '용암이 차오르면 보스 곁의 마른 땅으로 모이세요',
        more: [{ t: 'lanes', hue: 'fire', w: 2.7, wait: 1.8, more: 1, mul: 1.3, tip: '불길이 줄지어 쏟아집니다. 줄 사이로 번갈아 옮겨 가세요' }, { t: 'shatter', hue: 'fire', n: 5, take: 3, gap: 1.1, wait: 1.5, hold: 5, every: 0.6, mul: 0.9, tip: '땅이 차례로 갈라져 용암이 드러납니다. 남은 땅으로 가세요' }],
        skills: [{ t: 'checker', c: 2.8, wait: 1.6, more: 1, mul: 1.8 }, { t: 'ebb', r: 9.6, hole: 3.6, wait: 2.4, hold: 4.5, every: 0.6, mul: 0.9 }, { t: 'slam', r: 3.2, wait: 1.3, mul: 1.6 }],
        low: [{ at: 0.7, seal: 1, skills: [{ t: 'duo', r: 1.9, wait: 3.2, mul: 2.6 }, { t: 'wave', n: 3, gap: 1.8, v: 2.4, open: 0.58, mul: 1.9 }, { t: 'sweep', n: 2, r: 9, w: 0.6, wait: 1.5, hold: 5, every: 0.45, spin: 0.5, mul: 0.8 }] },
          { at: 0.35, seal: 1, skills: [{ t: 'relay', pass: 5, keep: 3.2, stun: 3, mul: 2.8 }, { t: 'checker', c: 2.6, wait: 1.4, more: 3, mul: 1.9 }, { t: 'ebb', r: 9.6, hole: 3.2, wait: 2.2, hold: 5, every: 0.6, mul: 0.9 }, { t: 'duo', r: 1.8, wait: 2.8, more: 1, mul: 2.6 }] }] },
    ] },
  { id: 'sky', name: '해가 멈춘 하늘성', wing: 'twin', need: 5, hp: 5, atk: 2.1, bite: 1.5, pay: 1.5, up: 1, extra: ['sGem'], limit: 720, lives: 2, seed: 2207,
    region: { ...towerFloor('#6a6288', '#cfc4b4', '#5a4a70', '#2a2448', 'star', '#c89a4a'), name: '해가 멈춘 하늘성', disc: 0, art: 'hall', gate: 1, clouds: ['#54477c', '#7a6296', '#b8849a'], dirt: '#b09068', g1: '#6a6288', g2: '#746c94', sp: '#5a5278', lawn: '#7a9468', trees_: 0, path: { size: 68, lands: [{ a: [24.0, 44.0], b: [45.3, 22.7], half: 14.5 }],
      rooms: [{ id: 'start', x: 5.3, y: 62.7, r: 3.6 }, { id: 'gate', x: 14.5, y: 53.5, r: 6.4, rim: 1, mark: 'tree' }, { id: 'hub', x: 21.9, y: 46.1, r: 0 }, { id: 'star', x: 20.4, y: 36.8, r: 6.4, rim: 1, mark: 'star', open: 1 }, { id: 'half', x: 37.5, y: 41.2, r: 6.4, rim: 1, mark: 'eye', open: 1 }, { id: 'gem', x: 33.2, y: 24.1, r: 6.4, rim: 1, mark: 'snow', open: 1 }, { id: 'bell', x: 50.1, y: 28.3, r: 6.6, rim: 1, mark: 'wave', open: 1 }, { id: 'brow', x: 48.4, y: 19.6, r: 0 }, { id: 'sun', x: 57.6, y: 10.4, r: 8.6, rim: 1, mark: 'flame' }],
      links: [['start', 'gate', 1.8, 'gate'], ['hub', 'gate', 2.2, 'out'], ['hub', 'brow', 2.2], ['brow', 'sun', 2.4, 'sun']] } },
    mons: ['sWatch', 'sWing', 'sLight'], packs: [[9.2, 58.8, 4, 'gate'], [21.6, 46.4, 4, 'hub'], [28.3, 42.5, 4, 'star'], [31.1, 35.5, 4, 'half'], [38.2, 31.2, 4, 'gem'], [42.1, 23.8, 4, 'bell'], [48.1, 19.9, 5, 'sun']],
    bosses: [
      { at: 'gate', role: '문지기', kind: 'skykeeper', tag: 'deep-sKeeper', name: '등 돌리지 않는 문지기', tint: '#d8b860', col: '#ffcf5a', front: 1, hpK: 0.7, cd: 4.2, tip: '방패가 앞을 막습니다. 등 뒤의 빛나는 심장을 치세요',
        more: [{ t: 'rake', gap: 2.6, w: 0.65, wait: 1.5, again: 1.1, mul: 1.5, tip: '줄 사이에 섰다가 반대로 옮기세요' },
          { t: 'draw', r: 3.8, wait: 1.7, mul: 1.8, tip: '방패 앞으로 끌려가면 바로 달아나세요' }],
        skills: [{ t: 'bash', n: 1, r: 6, w: 1.5, wait: 1.3, mul: 1.9 }, { t: 'slam', r: 2.5, wait: 1.4, mul: 1.4 }], low: [{ at: 0.5, say: '빈틈을 막아라!', skills: [{ t: 'bash', n: 2, r: 6, w: 1.1, wait: 1.3, mul: 1.9 }, { t: 'charge', w: 1, wait: 1.2, mul: 2 }, { t: 'slam', r: 2.9, wait: 1.3, mul: 1.5 }] }] },
      { at: 'star', role: '중간 보스', kind: 'stareater', tag: 'deep-sStar', name: '별을 먹는 짐승', tint: '#5a5ac8', col: '#8ab0ff', cd: 4.4, tip: '별이 짐승에게 닿기 전에 한 사람이 하나씩 몸으로 막으세요',
        more: [{ t: 'cross', r: 5.5, w: 0.5, wait: 2, mul: 1.4, tip: '별빛 십자가 겹치지 않게 흩어지세요' },
          { t: 'ring', r: 6.4, hole: 2, wait: 2, mul: 1.6, tip: '짐승 곁으로 파고드세요' }],
        skills: [{ t: 'stars', time: 7.5, heal: 0.04, up: 0.08, keep: 5, stun: 3.5, mul: 1.2 }, { t: 'leap', r: 2.2, wait: 1.1, mul: 1.6 }, { t: 'spread', r: 1.4, wait: 1.3, mul: 1.4 }] },
      { at: 'half', role: '중간 보스', kind: 'halfpriest', tag: 'deep-sHalf', name: '반쪽 얼굴의 신관', tint: '#e8d8a0', col: '#ffd06a', cd: 4, tip: '머리 위의 표식과 같은 빛의 땅으로 가세요',
        more: [{ t: 'chase', n: 7, every: 0.55, r: 1.3, wait: 0.9, mul: 1.1, tip: '쫓아오는 빛을 이끌고 계속 움직이세요' },
          { t: 'share', r: 2.2, wait: 2.4, mul: 4, tip: '초록 원 안에 모여 피해를 나누세요' }],
        skills: [{ t: 'halves', wait: 3, more: 1, mul: 2.2 }, { t: 'rain', n: 6, r: 1.3, wait: 1.2, mul: 1.4 }], low: [{ at: 0.5, say: '해와 달이 뒤집힌다!', skills: [{ t: 'halves', wait: 2.6, more: 2, mul: 2.2 }, { t: 'arms', n: 4, r: 6.4, w: 0.6, wait: 1.3, again: 1, mul: 1.5 }] }] },
      { at: 'gem', role: '중간 보스', kind: 'gemwitch', tag: 'deep-sGem', name: '수정 가꾸는 마녀', tint: '#b078f0', col: '#c89aff', cd: 4.2, tip: '수정에 갇힌 동료를 먼저 꺼내세요',
        more: [{ t: 'rake', gap: 2.6, w: 0.65, wait: 1.5, again: 1.1, mul: 1.5, tip: '수정 줄 사이로, 두 번 피하세요' },
          { t: 'cross', r: 5.5, w: 0.5, wait: 2, mul: 1.4, tip: '수정 십자가 겹치지 않게 흩어지세요' }],
        skills: [{ t: 'cage', n: 1, time: 12, mul: 3 }, { t: 'pool', n: 3, r: 1.4, wait: 1.2, hold: 7, every: 0.6, mul: 0.5 }, { t: 'slam', r: 2.8, wait: 1.3, mul: 1.5 }], low: [{ at: 0.45, say: '둘이면 더 예쁘겠지!', skills: [{ t: 'cage', n: 2, time: 12, mul: 3 }, { t: 'pool', n: 4, r: 1.4, wait: 1.2, hold: 7, every: 0.6, mul: 0.5 }, { t: 'leap', r: 2, wait: 1, mul: 1.6 }] }] },
      { at: 'bell', role: '중간 보스', kind: 'bellringer', tag: 'deep-sBell', name: '금 간 종지기', tint: '#c89048', col: '#ffb870', cd: 4, tip: '종소리는 차례로 번집니다. 울리고 지나간 고리 안으로 들어가세요',
        more: [{ t: 'draw', r: 4, wait: 1.7, mul: 1.9, tip: '울림에 끌려가면 바로 달아나세요' },
          { t: 'rake', gap: 2.6, w: 0.65, wait: 1.4, again: 1, mul: 1.5, tip: '줄 사이에 섰다가 반대로 옮기세요' }],
        skills: [{ t: 'toll', rings: [0, 2.5, 4.6, 7], order: [0, 1, 2], gap: 1.1, wait: 1.3, mul: 1.8 }, { t: 'slam', r: 2.8, wait: 1.2, mul: 1.5 }], low: [{ at: 0.5, say: '더 크게 울려라!', skills: [{ t: 'toll', rings: [0, 2.5, 4.6, 7], order: [2, 1, 0, 1, 2], gap: 1.1, wait: 1.3, mul: 1.8 }, { t: 'charge', w: 1, wait: 1.2, mul: 1.9 }] }] },
      { at: 'sun', role: '마지막 보스', kind: 'sunqueen', tag: 'deep-sQueen', name: '해를 삼킨 여왕 이르', tint: '#e8b040', col: '#ffc24a', hpK: 1.9, atkK: 1.1, cd: 3.8, tip: '하늘이 어두워지면 떨어진 바위 뒤로 숨으세요',
        more: [{ t: 'cross', r: 7, w: 0.55, wait: 2, mul: 1.5, tip: '햇살 십자가 겹치지 않게 흩어지세요' },
          { t: 'chase', n: 9, every: 0.5, r: 1.5, wait: 0.9, mul: 1.2, tip: '쫓아오는 불꽃을 이끌고 계속 움직이세요' }],
        skills: [{ t: 'halves', wait: 3, more: 1, mul: 2.2 }, { t: 'sweep', n: 2, r: 8.6, w: 0.6, wait: 1.5, hold: 5, every: 0.45, spin: 0.5, mul: 0.8 }, { t: 'slam', r: 3.2, wait: 1.3, mul: 1.6 }],
        low: [{ at: 0.7, seal: 1, skills: [{ t: 'eclipse', n: 4, wait: 4.2, mul: 4 }, { t: 'stars', time: 8, heal: 0.03, up: 0.06, keep: 5, stun: 3, mul: 1.2 }, { t: 'halves', wait: 2.8, more: 1, mul: 2.2 }] },
          { at: 0.35, seal: 1, skills: [{ t: 'eclipse', n: 3, wait: 3.8, mul: 4 }, { t: 'halves', wait: 2.6, more: 2, mul: 2.2 }, { t: 'toll', rings: [0, 3, 5.6, 8.6], order: [0, 1, 2, 1, 0], gap: 1.1, wait: 1.3, mul: 1.8 }, { t: 'spread', r: 1.5, wait: 1.3, mul: 1.5 }] }] },
    ] },
];
// 보스 레벨 130부터 강화된, 240부터 타락한 원정 던전(사용자가 정함). 레벨과 이름 앞의 말, 색, 기술 간격은 레이드의 RAID_FORMS를 함께 쓴다
// more: 보스마다 더 쓰는 기술. 강화된은 첫째, 타락한은 둘째까지 모든 단계에 더한다. tip은 던전 창에 보인다
export const deepOf = (D, lv) => {
  const F = raidForm(lv); if (D.form) D = DEEPS.find(X => X.id === D.id); if (!F.more) return D;   // 이미 입힌 것을 넘겨도 한 번만 입힌다
  const mix = (B, l) => { const n = [...l]; (B.more || []).slice(0, F.more).forEach((s, i) => n.splice(1 + i * 2, 0, s)); return n; };
  return { ...D, name: `${F.pre} ${D.name}`, form: F, bosses: D.bosses.map(B => ({ ...B, name: `${F.pre} ${B.name}`, pre: F.pre, lap: F.lap, cd: B.cd * F.cd, skills: mix(B, B.skills), low: B.low?.map(L => ({ ...L, skills: mix(B, L.skills) })) })) };
};
// 앞을 막는 방패(front): 바라보는 쪽에서 맞으면 피해가 cut배, cos보다 앞이면 앞이다. turn: 1초에 도는 각도
export const FRONT = { cut: 0.15, cos: 0.1, turn: 0.9 };

/* ===== 몬스터 도감 ===== */
// 많이 잡을수록 단계가 오르고, 단계마다 능력이 조금씩 영구히 오른다. 모든 캐릭터가 함께 쌓고 함께 받는다(저장: js/codex.js)
// at: 종류마다 단계가 오르는 처치 수. 셋째부터 던전과 시공의 틈의 몬스터, 보스, 레이드 보스 / gain: 자리마다 한 단계에 오르는 능력 [수치 이름, 더하는 방식, 값, 이름]
// 모두 채우면 공격력 16%, 체력 19.5%, 방어력과 치명타 피해 12%, 골드 15%, 경험치 6.5%. 길드 연구소(30%)의 절반쯤이다. 고치면 tools/balance.mjs와 tools/raid.mjs로 본다
// 걸리는 시간: 이미 센 캐릭터가 한 지역에서 자동 사냥하면 몬스터 셋을 끝까지 채우는 데 1시간쯤, 보스는 20분쯤
// away: 자리를 비운 동안 6초에 한 마리씩 잡은 것으로 치고 그중 도감에 세는 비율(경험치와 골드는 AWAY). seed: 도감이 생기기 전에 지나온 지역마다 몬스터 종류별로 쳐 주는 처치 수(보스는 1)
export const CODEX = {
  away: 0.5, seed: 10,
  at: { mon: [10, 50, 200, 800, 2500], more: [10, 50, 200, 800, 2500], boss: [1, 5, 20, 60, 150], dmon: [10, 30, 80, 160, 300], dboss: [1, 3, 8, 16, 30], raid: [1, 2, 3, 4, 5] },
  gain: { mon: [['atk', 'pct', 0.001, '공격력'], ['hp', 'pct', 0.001, '체력'], ['def', 'pct', 0.001, '방어력']],
    more: [['atk', 'pct', 0.0005, '공격력'], ['hp', 'pct', 0.0005, '체력'], ['def', 'pct', 0.0005, '방어력']],   // 121레벨부터 나오는 것
    boss: [['cdmg', 'flat', 0.001, '치명타 피해']],
    dmon: [['gold', 'flat', 0.002, '골드'], ['exp', 'flat', 0.001, '경험치']], dboss: [['hp', 'pct', 0.001, '체력']], raid: [['atk', 'pct', 0.002, '공격력']] },
};
// 도감의 쪽: 지역, 던전, 레이드. 지역과 던전을 새로 더하면 저절로 들어온다. list의 id가 처치 수를 저장하는 이름이라 순서를 바꾸면 기록이 섞인다(보스는 'b지역 번호')
const inBook = (id, type, i, o, B) => ({ id, type, gain: CODEX.gain[type][i % CODEX.gain[type].length], name: o.name, art: `mon:${B ? `${B.art || MONSTERS[B.kind].art}:boss` : o.art}`, tint: o.hue || o.tint });
export const CODEX_PAGES = [
  ...REGIONS.map((R, i) => ({ id: 'z' + i, tab: 'z' + Math.floor(i / 6), name: R.name, lv: i * BOSS_EVERY + 1, boss: (i + 1) * BOSS_EVERY, list: [...R.mons.map((k, n) => inBook(k, 'mon', n, MONSTERS[k])), inBook(R.more, 'more', i, MONSTERS[R.more]), inBook('b' + i, 'boss', 0, BOSSES[i], BOSSES[i])] })),
  ...DUNGEONS.map(D => ({ id: D.id, tab: 'Dungeon', name: D.name, list: [...D.mons.map((k, n) => inBook(k, 'dmon', n, MONSTERS[k])), inBook('d-' + D.id, 'dboss', 0, D.boss, D.boss)] })),
  ...RIFTS.map(D => ({ id: 'rift-' + D.id, tab: 'Rift', name: D.name, list: [...D.mons.map((k, n) => inBook(k, 'dmon', n, MONSTERS[k])), inBook('t-' + D.id, 'dboss', 0, D.boss, D.boss)] })),
  { id: 'temple', tab: 'Dungeon', name: '봉인된 신전', list: [...['sGarg', 'sPriest', 'sGuard'].map((k, n) => inBook(k, 'dmon', n, MONSTERS[k])), inBook('d-temple', 'dboss', 0, { ...TEMPLE_BOSSES[1], name: '봉인된 옛 신' }, TEMPLE_BOSSES[1])] },
  ...DEEPS.map(D => ({ id: 'deep-' + D.id, tab: 'Dungeon', name: D.name, list: [...D.mons, ...D.extra].map((k, n) => inBook(k, 'dmon', n, MONSTERS[k])).concat(D.bosses.map(B => inBook(B.tag, 'dboss', 0, B, B))) })),
  { id: 'raid', tab: 'Raid', name: '주간 레이드', list: RAID_BOSSES.map(B => inBook('r-' + B.set, 'raid', 0, B, B)) },
];
const BOSS_ID = Object.fromEntries([...DEEPS.flatMap(D => D.bosses.map(B => [B.tag, B.tag])), ...BOSSES.map((B, i) => [B.tag, 'b' + i]), ...DUNGEONS.map(D => [D.boss.tag, 'd-' + D.id]), [TEMPLE_BOSSES[0].tag, 'd-temple'], ...RIFTS.map(D => [D.boss.tag, 't-' + D.id]), ...RAID_BOSSES.map(B => [B.set, 'r-' + B.set])]);
export const codexId = (m) => m.def2 ? BOSS_ID[m.def2.set || m.def2.tag] : m.kind;   // 잡은 몬스터의 도감 이름. 보스는 그 종류로 센다

/* ===== 나중에 더한 직업 ===== */
// 직업마다의 자료(js/jobs/)를 위의 표에 나눠 넣는다
for (const J of JOBS) {
  SHOP.weapon[J.id] = J.shop.base; SHOP.jobWeapon[J.id] = J.shop.jobs; GEAR.weapon.k[J.id] = J.weaponK;
  GEAR_NAME[J.id] = J.gear; OFFHAND[J.id] = J.off; JOB_WEAPON[J.id] = J.arms; Object.assign(BUFF_SHORT, J.buffs);
}

/* ===== 일일 임무와 업적 ===== */
// 보상 r: gold 내 레벨 몬스터 n마리 몫의 골드, stone 강화석, hp·mp 물약, frag 레이드 조각(모든 캐릭터 공용이라 한 번만 준다)
// 일일 임무: 캐릭터마다 따로, 휴대폰 시각 자정에 새로 시작한다. n: 목표, lv: 열리는 레벨. id는 game.js의 tally가 세는 이름이다
// 하루에 모두 받는 강화석(15개)은 강화석 던전 하루 몫의 절반쯤으로 맞췄다
export const DAILY = {
  list: [
    { id: 'kill', name: '몬스터 사냥', text: '몬스터 #마리 처치', n: 1000, r: { gold: 40, stone: 2 } },
    { id: 'boss', name: '우두머리 토벌', text: '보스 #마리 처치', n: 10, r: { stone: 3 } },
    { id: 'skill', name: '기술 연마', text: '스킬 #번 사용', n: 300, r: { hp: 5, mp: 5 } },
    { id: 'scroll', name: '주문의 힘', text: '주문서 #장 사용', n: 1, r: { gold: 30 } },
    { id: 'dungeon', name: '던전 탐험', text: '요일 던전 #번 완료', n: 3, lv: DUNGEON.lv, r: { stone: 3 } },
    { id: 'tower', name: '탑의 도전자', text: '무한의 탑 #번 도전', n: 1, lv: TOWER.lv, r: { stone: 2 } },
  ],
  all: { gold: 80, stone: 5 },   // 열린 임무를 모두 끝내면
};
// 업적: 모든 캐릭터가 함께 쌓고, 강화석과 골드는 받을 때 있는 캐릭터 모두에게 준다. at: 단계마다의 목표
// 가장 높은 기록은 js/quest.js의 look·check가 record로, 센 수는 tally가 적는다(js/feats.js). at은 뒤에만 더한다(앞의 값과 차례를 바꾸면 받은 단계와 칭호가 어긋난다). 단계 보상은 FEAT.stone이나 FEAT.gold의 같은 순서 값이고, frag가 있으면 레이드 조각을 더 준다
// 새 종류의 보상(의상 등)은 featPrize에 값을 더하고, 주는 방법을 js/quest.js의 ONCE에, 적는 글을 js/questui.js의 prizeText에 더한다. 일일 임무의 r과 all에도 같은 종류를 쓸 수 있다
export const FEAT = {
  stone: [3, 5, 8, 12, 15, 20, 25, 30], gold: [50, 100, 200, 300, 500, 700, 900, 1200],
  every: 10, up: [['atk', 0.01], ['hp', 0.01]], full: 10, late: 0.5,   // 보상을 받은 단계가 every개 모일 때마다 모든 캐릭터가 영구히 받는 능력(비율). full번 받은 뒤로는 late배씩 오른다
  tabs: { grow: '성장', fight: '사냥', trial: '도전', book: '수집' },   // 업적 창의 묶음(tab)
  list: [
    { id: 'lv', tab: 'grow', name: '성장의 길', text: '레벨 # 달성', at: [20, 50, 80, 120, 150, 200, 250, 300], r: 'stone' },
    { id: 'tier', tab: 'grow', name: '새로운 이름', text: '#차 전직', at: [1, 2, 3, 4, 5, 6, 7], r: 'stone' },
    { id: 'might', tab: 'grow', name: '힘의 증명', text: '전투력 # 달성', at: [1e4, 5e5, 5e6, 5e7, 2e8, 1e9, 4e9, 1e10], word: (n) => mightText(n), r: 'gold' },
    { id: 'enh', tab: 'grow', name: '장인의 손길', text: '한 캐릭터의 장비 칸 강화 합계 +#', at: [10, 40, 90, 150, 220, 320, 430, 550], r: 'gold' },
    { id: 'elem', tab: 'grow', name: '여섯 빛깔', text: '한 캐릭터의 속성 힘 합계 #단계', at: [5, 15, 30, 45, 60], r: 'stone' },
    { id: 'infuse', tab: 'grow', name: '빛을 머금은 무기', text: '한 캐릭터의 무기 속성 합계 #단계', at: [5, 20, 45, 80, 120], r: 'stone' },
    { id: 'fairy', tab: 'grow', name: '페어리의 벗', text: '# 페어리 키우기', at: [2, 3, 4, 5, 6], word: (n) => GRADES[n - 1].name, r: 'gold' },   // 등급 번호 + 1. 0은 아직 없음
    { id: 'fairyLv', tab: 'grow', name: '함께 자란 날개', text: '페어리 레벨 # 달성', at: [20, 40, 60, 90, 120], r: 'gold' },
    { id: 'rune', tab: 'grow', name: '새겨진 힘', text: '한 캐릭터의 각인석 레벨 합계 #', at: [5, 12, 20, 30, 40], r: 'stone' },
    { id: 'wing', tab: 'grow', name: '하늘을 나는 법', text: '날개 #종류 모으기', at: [1, 2, 3, 4, 5, 6], r: 'gold' },
    { id: 'lab', tab: 'grow', name: '학자의 등불', text: '길드 연구 합계 #단계', at: [5, 20, 50, 100, 180], r: 'gold' },
    { id: 'crew', tab: 'grow', name: '네 개의 깃발', text: `레벨 ${RAID.lv} 이상 캐릭터 #명`, at: [1, 2, 3, 4], r: 'gold', frag: [0, 2, 3, 5] },
    { id: 'jobs', tab: 'grow', name: '일곱 갈래의 길', text: `레벨 ${RAID.lv} 이상인 직업 #가지`, at: [2, 3, 5, 7], r: 'gold' },
    { id: 'kill', tab: 'fight', name: '사냥꾼', text: '몬스터 #마리 처치', at: [1000, 5000, 20000, 60000, 150000, 400000, 1000000, 2500000], r: 'stone' },
    { id: 'boss', tab: 'fight', name: '우두머리 사냥꾼', text: '보스 #마리 처치', at: [20, 100, 300, 800, 2000, 5000, 12000, 30000], r: 'stone' },
    { id: 'stage', tab: 'fight', name: '개척자', text: '사냥터 #단계 돌파', at: [10, 40, 80, 120, 180, 240, 300], r: 'stone' },
    { id: 'skill', tab: 'fight', name: '끝없는 수련', text: '스킬 #번 사용', at: [1000, 10000, 50000, 200000, 1000000], r: 'gold' },
    { id: 'scroll', tab: 'fight', name: '주문을 읊는 자', text: '주문서 #장 사용', at: [5, 30, 100, 300, 1000], r: 'gold' },
    { id: 'fall', tab: 'fight', name: '오뚝이', text: '쓰러졌다가 #번 일어나기', at: [1, 10, 50, 150], r: 'gold' },
    { id: 'daily', tab: 'fight', name: '성실한 모험가', text: '하루 임무를 모두 끝낸 날 #일', at: [1, 7, 30, 60, 100, 200, 365], r: 'stone' },
    { id: 'dungeon', tab: 'trial', name: '던전의 주인', text: '요일 던전 #번 완료', at: [5, 30, 100, 250, 500, 1000, 2000], r: 'stone' },
    { id: 'tower', tab: 'trial', name: '탑을 오르는 자', text: '무한의 탑 #층 돌파', at: [10, 20, 35, 50, 70, 100, 130, 160], r: 'stone' },
    { id: 'rift', tab: 'trial', name: '틈을 닫는 자', text: '시공의 틈 #번 닫기', at: [3, 15, 50, 120, 250, 500, 1000], r: 'stone' },
    { id: 'temple', tab: 'trial', name: '봉인을 살피는 자', text: '봉인된 신전 #번 완료', at: [2, 15, 50, 120, 250, 500], r: 'stone' },
    { id: 'templeS', tab: 'trial', name: '흠 없는 해방', text: '봉인된 신전 S등급 #번', at: [1, 5, 15, 40, 80], r: 'gold' },
    { id: 'rush', tab: 'trial', name: '쉬지 않는 칼', text: '보스 연속전 #명 처치', at: [5, 10, 15, 25, 40], r: 'gold' },
    { id: 'deep', tab: 'trial', name: '깊은 곳을 걷는 자', text: '원정 던전 #번 정복', at: [1, 5, 20, 60, 150], r: 'gold' },
    { id: 'deepAll', tab: 'trial', name: '남김없이', text: '원정 던전의 모든 보스를 잡고 #번 정복', at: [1, 5, 15, 40, 100], r: 'gold' },
    { id: 'deepSky', tab: 'trial', name: '해를 다시 돌린 자들', text: '해가 멈춘 하늘성 #번 정복', at: [1, 5, 15, 40, 100], r: 'gold' },
    { id: 'deepRiver', tab: 'trial', name: '얼음 위를 걷는 자들', text: '겨울이 잠든 강 #번 정복', at: [1, 5, 15, 40, 100], r: 'gold' },
    { id: 'deepCrater', tab: 'trial', name: '불씨를 나눈 자들', text: '잠들지 않는 분화구 #번 정복', at: [1, 5, 15, 40, 100], r: 'gold' },
    { id: 'raid', tab: 'trial', name: '함께 싸우는 자들', text: '주간 레이드 #번 승리', at: [1, 3, 8, 15, 30, 60, 100], r: 'gold', frag: [2, 3, 5, 5, 10, 10, 15] },
    { id: 'raid1', tab: 'trial', name: '더 단단한 벽', text: '강화된 레이드 #번 승리', at: [1, 5, 15, 30], r: 'gold' },
    { id: 'raid2', tab: 'trial', name: '무너진 왕좌', text: '타락한 레이드 #번 승리', at: [1, 5, 15, 30], r: 'gold' },
    { id: 'codex', tab: 'book', name: '걸어 다니는 도감', text: '몬스터 도감 단계 합계 #', at: [20, 80, 180, 320, 500, 620, 700], r: 'gold' },
    { id: 'gearBook', tab: 'book', name: '무기고의 주인', text: '장비 도감에 #가지 등록', at: [20, 60, 120, 200, 280, 360], r: 'stone' },
    { id: 'itemBook', tab: 'book', name: '진기한 것들', text: '수집 도감에 #가지 등록', at: [10, 30, 60, 90, 130], r: 'stone' },
    { id: 'legend', tab: 'book', name: '전설 수집가', text: 'Legendary 이상 장비 #개 얻기', at: [1, 5, 20, 50, 120, 300, 700, 1500], r: 'gold' },
    { id: 'mythic', tab: 'book', name: '신화를 두른 자', text: 'Mythic 이상 장비 #칸 착용', at: [1, 3, 6, 9, 11], r: 'gold' },
    { id: 'divine', tab: 'book', name: '신에게 닿은 자', text: 'Divine 장비 #칸 착용', at: [1, 3, 6, 9, 11], r: 'gold' },
    { id: 'set', tab: 'book', name: '하나로 이어진 것', text: '같은 세트 장비 #개 착용', at: [2, 4, 6, 8, 10], r: 'gold' },
    { id: 'pow', tab: 'book', name: '권능을 쥔 손', text: '# 권능석 얻기', at: [2, 3, 4, 5, 6], word: (n) => GRADES[n - 1].name, r: 'stone' },   // 등급 번호 + 1
    { id: 'fits', tab: 'book', name: '옷장의 주인', text: '의상 #가지 얻기', at: [1, 3, 5, 7, 9], r: 'gold' },
    { id: 'fuse', tab: 'book', name: '대장간의 단골', text: '장비 #번 합성', at: [3, 20, 60, 150, 400], r: 'stone' },
    { id: 'roll', tab: 'book', name: '운을 시험하는 자', text: '장비 옵션 #번 뽑기', at: [5, 30, 100, 300, 800], r: 'stone' },
    { id: 'salvage', tab: 'book', name: '쇳가루 장수', text: '장비 #개 분해', at: [50, 500, 2000, 8000, 25000], r: 'gold' },
  ],
};
// 칭호: id, 목표가 되는 업적의 id와 단계, 이름, 등급(GRADES의 번호), 얻으면 오르는 능력. 캐릭터마다 자기가 이룬 것만 얻고(2027-01-03에 사용자가 정함), 얻은 것의 능력은 달지 않아도 모두 더해 그 캐릭터가 받는다. 머리 위에 다는 것은 하나를 골라 이름만 보인다(모양은 js/plate.js)
// 모두 더해지니 새 칭호의 능력은 하나하나 작게 둔다. 모두 얻었을 때의 합은 tools/balance.mjs가 알려 준다
// 목표는 업적과 같지만 업적 보상과 상관없이 캐릭터마다 따로 세고, 이루면 저절로 얻는다(js/quest.js의 earn). 저장에는 id가 남으니 바꾸지 않는다
// TITLE_ALL: 연구, 도감처럼 모든 캐릭터가 함께 쌓는 것이라 한 캐릭터의 몫을 나눌 수 없는 목표. 이런 칭호는 모든 캐릭터가 얻는다
export const TITLE_ALL = ['lab', 'crew', 'jobs', 'codex', 'gearBook', 'itemBook', 'fits'];
export const newTitles = () => ({ own: {}, n: {} });   // own: 얻은 칭호의 id, n: 이 캐릭터가 센 수(업적의 id마다). off: 직접 해제해서 새 칭호를 저절로 달지 않는다
export const TITLES = [
  { id: 'lv1', feat: 'lv', at: 1, name: '갓 길을 나선 자', g: 0, mods: [['atk', 'pct', 0.01]] },
  { id: 'kill1', feat: 'kill', at: 1, name: '첫 사냥을 마친 자', g: 0, mods: [['hp', 'pct', 0.01]] },
  { id: 'boss1', feat: 'boss', at: 1, name: '겁 없는 신참', g: 0, mods: [['cdmg', 'flat', 0.02]] },
  { id: 'lv', feat: 'lv', at: 3, name: '역전의 용사', g: 1, mods: [['atk', 'pct', 0.02]] },
  { id: 'stage', feat: 'stage', at: 3, name: '길을 여는 자', g: 1, mods: [['hp', 'pct', 0.03]] },
  { id: 'kill', feat: 'kill', at: 3, name: '들판의 사냥꾼', g: 1, mods: [['crit', 'flat', 0.02]] },
  { id: 'daily', feat: 'daily', at: 2, name: '성실한 모험가', g: 1, mods: [['hp', 'pct', 0.03]] },
  { id: 'enh', feat: 'enh', at: 3, name: '무쇠를 다루는 손', g: 2, mods: [['def', 'pct', 0.05]] },
  { id: 'lab', feat: 'lab', at: 3, name: '꺼지지 않는 등불', g: 2, mods: [['cdmg', 'flat', 0.05]] },
  { id: 'fairy', feat: 'fairy', at: 3, name: '페어리의 벗', g: 2, mods: [['mpr', 'flat', 0.1]] },
  { id: 'boss', feat: 'boss', at: 3, name: '우두머리의 천적', g: 2, mods: [['cdmg', 'flat', 0.06]] },
  { id: 'dungeon', feat: 'dungeon', at: 3, name: '던전을 비추는 자', g: 2, mods: [['cdr', 'flat', 0.02]] },
  { id: 'temple', feat: 'temple', at: 3, name: '신전의 순례자', g: 2, mods: [['def', 'pct', 0.05]] },
  { id: 'tier', feat: 'tier', at: 4, name: '이름을 새긴 자', g: 3, mods: [['atk', 'pct', 0.03]] },
  { id: 'tower', feat: 'tower', at: 3, name: '구름 위의 도전자', g: 3, mods: [['sdmg', 'flat', 0.04]] },
  { id: 'codex', feat: 'codex', at: 3, name: '모든 것을 본 눈', g: 3, mods: [['crit', 'flat', 0.02]] },
  { id: 'crew', feat: 'crew', at: 4, name: '네 깃발의 주인', g: 3, mods: [['hp', 'pct', 0.05]] },
  { id: 'rift', feat: 'rift', at: 3, name: '시간을 꿰맨 자', g: 3, mods: [['cdr', 'flat', 0.02]] },
  { id: 'raid', feat: 'raid', at: 3, name: '굳센 맹우', g: 3, mods: [['dodge', 'flat', 0.02]] },
  { id: 'templeS', feat: 'templeS', at: 3, name: '봉인을 부순 자', g: 3, mods: [['sdmg', 'flat', 0.05]] },
  { id: 'legend', feat: 'legend', at: 3, name: '전설을 모으는 자', g: 3, mods: [['atk', 'pct', 0.03]] },
  { id: 'lv5', feat: 'lv', at: 5, name: '끝없이 오르는 별', g: 4, mods: [['atk', 'pct', 0.04]] },
  { id: 'stage5', feat: 'stage', at: 5, name: '세상의 끝을 본 자', g: 4, mods: [['hp', 'pct', 0.06]] },
  { id: 'boss5', feat: 'boss', at: 5, name: '왕들의 악몽', g: 4, mods: [['cdmg', 'flat', 0.08]] },
  { id: 'raid5', feat: 'raid', at: 5, name: '무너지지 않는 깃발', g: 4, mods: [['def', 'pct', 0.08]] },
  { id: 'legend5', feat: 'legend', at: 5, name: '전설을 거느린 자', g: 4, mods: [['sdmg', 'flat', 0.06]] },
  { id: 'codex5', feat: 'codex', at: 5, name: '만물을 꿰뚫은 눈', g: 5, mods: [['crit', 'flat', 0.03], ['atk', 'pct', 0.03]] },
  { id: 'templeS5', feat: 'templeS', at: 5, name: '신화를 다시 쓴 자', g: 5, mods: [['sdmg', 'flat', 0.06], ['hp', 'pct', 0.05]] },
  { id: 'fall1', feat: 'fall', at: 1, name: '흙먼지를 턴 자', g: 0, mods: [['hp', 'pct', 0.01]] },
  { id: 'scroll1', feat: 'scroll', at: 1, name: '주문을 처음 읊은 자', g: 0, mods: [['mp', 'pct', 0.01]] },
  { id: 'salvage1', feat: 'salvage', at: 1, name: '쇳가루 묻은 손', g: 0, mods: [['def', 'pct', 0.01]] },
  { id: 'skill1', feat: 'skill', at: 2, name: '수련을 거듭한 자', g: 1, mods: [['mpr', 'flat', 0.03]] },
  { id: 'fuse1', feat: 'fuse', at: 2, name: '대장간의 단골', g: 1, mods: [['def', 'pct', 0.01]] },
  { id: 'gearBook1', feat: 'gearBook', at: 2, name: '무기고지기', g: 1, mods: [['atk', 'pct', 0.01]] },
  { id: 'fall', feat: 'fall', at: 3, name: '쓰러지지 않는 오뚝이', g: 1, mods: [['regen', 'flat', 0.001]] },
  { id: 'roll', feat: 'roll', at: 3, name: '운명의 주사위', g: 2, mods: [['gold', 'flat', 0.03]] },
  { id: 'salvage', feat: 'salvage', at: 3, name: '쇳가루 장수', g: 2, mods: [['gold', 'flat', 0.03]] },
  { id: 'elem', feat: 'elem', at: 3, name: '여섯 빛깔의 제자', g: 2, mods: [['sdmg', 'flat', 0.01]] },
  { id: 'infuse', feat: 'infuse', at: 3, name: '빛을 벼린 자', g: 2, mods: [['atk', 'pct', 0.01]] },
  { id: 'rune', feat: 'rune', at: 3, name: '돌에 새긴 이름', g: 2, mods: [['cdmg', 'flat', 0.02]] },
  { id: 'itemBook', feat: 'itemBook', at: 3, name: '진기한 것의 주인', g: 2, mods: [['gold', 'flat', 0.04]] },
  { id: 'jobs', feat: 'jobs', at: 3, name: '여러 길을 걷는 자', g: 2, mods: [['exp', 'flat', 0.03]] },
  { id: 'rush', feat: 'rush', at: 3, name: '숨 돌리지 않는 칼', g: 3, mods: [['cdmg', 'flat', 0.03]] },
  { id: 'wing', feat: 'wing', at: 3, name: '구름을 밟는 자', g: 3, mods: [['spd', 'pct', 0.02]] },
  { id: 'deep', feat: 'deep', at: 3, name: '깊은 곳의 등불', g: 3, mods: [['hp', 'pct', 0.02]] },
  { id: 'raid1', feat: 'raid1', at: 3, name: '강철 벽을 넘은 자', g: 3, mods: [['def', 'pct', 0.02]] },
  { id: 'set', feat: 'set', at: 5, name: '하나로 이어진 자', g: 3, mods: [['hp', 'pct', 0.02]] },
  { id: 'fits', feat: 'fits', at: 4, name: '천의 얼굴', g: 3, mods: [['exp', 'flat', 0.03]] },
  { id: 'fairyLv', feat: 'fairyLv', at: 4, name: '페어리가 따르는 이', g: 3, mods: [['mpr', 'flat', 0.05]] },
  { id: 'gearBook', feat: 'gearBook', at: 5, name: '만병의 주인', g: 4, mods: [['atk', 'pct', 0.02]] },
  { id: 'deepAll', feat: 'deepAll', at: 4, name: '우물 밑을 비운 자', g: 4, mods: [['cdmg', 'flat', 0.03]] },
  { id: 'deepSky', feat: 'deepSky', at: 3, name: '하늘성의 새 주인', g: 4, mods: [['mp', 'pct', 0.02]] },
  { id: 'tier7', feat: 'tier', at: 7, name: '진실된 이름', g: 4, mods: [['sdmg', 'flat', 0.02]] },
  { id: 'tower8', feat: 'tower', at: 8, name: '하늘에 닿은 자', g: 4, mods: [['crit', 'flat', 0.01]] },
  { id: 'raid2', feat: 'raid2', at: 3, name: '타락을 거둔 자', g: 4, mods: [['atk', 'pct', 0.02]] },
  { id: 'mythic', feat: 'mythic', at: 5, name: '신화를 두른 자', g: 4, mods: [['hp', 'pct', 0.02]] },
  { id: 'kill8', feat: 'kill', at: 8, name: '백만의 그림자', g: 5, mods: [['atk', 'pct', 0.02], ['cdmg', 'flat', 0.02]] },
  { id: 'lv8', feat: 'lv', at: 8, name: '별이 된 이름', g: 5, mods: [['atk', 'pct', 0.02], ['hp', 'pct', 0.02]] },
  { id: 'divine', feat: 'divine', at: 5, name: '신에게 닿은 자', g: 5, mods: [['sdmg', 'flat', 0.02], ['def', 'pct', 0.02]] },
];
export const questText = (Q, n) => Q.text.replace('#', Q.word ? Q.word(n) : n.toLocaleString());
export const featPrize = (F, i) => ({ [F.r]: FEAT[F.r][i], ...(F.frag?.[i] ? { frag: F.frag[i] } : {}) });   // 업적 F의 i번째 단계 보상
export const newDay = () => ({ d: '', n: {}, got: {} });   // 일일 임무: 날짜, 임무마다 센 수, 보상을 받은 임무


/* ===== 의상 ===== */
// 능력치 없이 겉모습만 바꾸는 옷. 얻은 의상은 모든 캐릭터가 함께 쓰고(js/fit.js), 입는 것은 캐릭터마다 고른다(G.fit)
// who: 2차 갈래마다의 이름. 그림은 tools/sprites/outfits.mjs(fit-의상-직업-갈래). price: 상점 값(G). 값이 없는 것은 js/fit.js의 GOAL을 채우면 얻는다
export const FITS = {
  white: { name: '화이트', arm: '#e4ecfa', who: { 'warrior:0': '은빛 기사', 'warrior:1': '흰 늑대', 'thief:0': '눈길의 그림자', 'thief:1': '백조 깃털', 'mage:0': '얼음 여왕', 'mage:1': '눈꽃 사슴', 'cleric:0': '천사', 'cleric:1': '빛의 성기사', 'fighter:0': '백호 도복', 'fighter:1': '구름 신선', 'painter:0': '흰 꽃의 화가', 'painter:1': '두루미', 'bard:0': '은빛 군악대장', 'bard:1': '달빛 나비' } },
  black: { name: '블랙', arm: '#5a5678', who: { 'warrior:0': '흑기사', 'warrior:1': '검은 뿔', 'thief:0': '닌자', 'thief:1': '까마귀', 'mage:0': '검은 마녀', 'mage:1': '밤숲의 주인', 'cleric:0': '검은 천사', 'cleric:1': '검은 태양', 'fighter:0': '검은 표범', 'fighter:1': '검은 용의 도사', 'painter:0': '검은 장미', 'painter:1': '먹구름 갓', 'bard:0': '밤의 록 스타', 'bard:1': '검은 나비' } },
  hanbok: { name: '한복', arm: '#e8b45a', who: { 'warrior:0': '무관', 'warrior:1': '장사', 'thief:0': '삿갓 자객', 'thief:1': '호랑이 사냥꾼', 'mage:0': '색동저고리', 'mage:1': '선비', 'cleric:0': '당의와 족두리', 'cleric:1': '곤룡포', 'fighter:0': '택견꾼', 'fighter:1': '연꽃 도인', 'painter:0': '전모 쓴 아씨', 'painter:1': '정자관 화원', 'bard:0': '상모꾼', 'bard:1': '소리꾼' } },
  suit: { name: '정장', arm: '#c4ccdc', who: { 'warrior:0': '예복', 'warrior:1': '선글라스 보스', 'thief:0': '중절모 요원', 'thief:1': '빵모자 신사', 'mage:0': '마술사', 'mage:1': '초록 신사', 'cleric:0': '베레모', 'cleric:1': '흰 턱시도', 'fighter:0': '걷어 올린 소매', 'fighter:1': '긴 예복과 안경', 'painter:0': '챙 넓은 모자', 'painter:1': '목도리와 긴 코트', 'bard:0': '재즈 밴드', 'bard:1': '연주회 드레스' } },
  love: { name: '발렌타인', arm: '#ff8cb4', price: 200000, who: { 'warrior:0': '초콜릿 기사', 'warrior:1': '딸기 광전사', 'thief:0': '하트 두건', 'thief:1': '큐피드', 'mage:0': '딸기 케이크', 'mage:1': '초코 사슴', 'cleric:0': '리본 드레스', 'cleric:1': '장미 기사', 'fighter:0': '챔피언', 'fighter:1': '솜사탕 도사', 'painter:0': '장미 꽃다발', 'painter:1': '연애편지 배달부', 'bard:0': '세레나데', 'bard:1': '사탕 요정' } },
  // 레이드 세트의 의상: id가 SETS와 같고, 그 세트의 역할(PART_OF)을 맡는 갈래만 한 벌씩 있다
  glacier: { name: '만년설', arm: '#8ad4ff', who: { 'warrior:0': '얼음 성채의 수호자', 'cleric:1': '눈보라의 날개' } },
  oath: { name: '검은 맹세', arm: '#8a58d8', who: { 'warrior:1': '혼검의 기사왕', 'thief:0': '그림자 집행자', 'fighter:0': '타오르는 혼불' } },
  star: { name: '별빛', arm: '#7a9cff', who: { 'thief:1': '별사슴 사냥꾼', 'mage:0': '성좌의 대마법사', 'mage:1': '네 정령의 소환사', 'fighter:1': '은하의 도사', 'painter:0': '별똥별 화가', 'painter:1': '초승달 묵객' } },
  ember: { name: '잿불 여제', arm: '#ff8a3a', who: { 'cleric:0': '용의 여제', 'bard:0': '불꽃 군악대장', 'bard:1': '불새의 노래' } },
};
// 손에 든 무기의 색: 갈래마다 2차부터 7차까지의 옷에 맞춘다(1차까지는 디자인의 색 그대로). 의상을 입으면 FITS의 arm
export const ARM_COL = {
  warrior: [['#9cc0ee', '#b8c4ec', '#ffd884', '#dfe9fb', '#ffe08a', '#e4f0ff'], ['#e8705a', '#f05048', '#ff4a3a', '#c8404a', '#ff7a3a', '#ff5a2a']],
  thief: [['#9a86c8', '#a078f0', '#8a6af0', '#e05070', '#b09af0', '#b48cff'], ['#8ac060', '#5ad0a0', '#58b8f0', '#a8e0ff', '#5a90ff', '#ffd060']],
  mage: [['#ff9a4a', '#ff5a4a', '#8a8af8', '#f0d890', '#b088ff', '#c060f0'], ['#6ad08a', '#7ae0a0', '#ffd878', '#80d868', '#ff9ab8', '#ffb0d0']],
  cleric: [['#e8f0ff', '#ffd878', '#fff0c0', '#ffe49a', '#ffd060', '#ffffff'], ['#d8c890', '#ffd060', '#ffe8a0', '#f0c878', '#ffb840', '#ff8a3a']],
  fighter: [['#d08a50', '#f06048', '#ffc850', '#ffb030', '#50c8b0', '#ffa848'], ['#e8f0f8', '#b8c8f0', '#a0e8f0', '#70d8c0', '#ff9ac8', '#fff0c0']],
  painter: [['#ff7aa8', '#ff8ab0', '#ffc860', '#a888f0', '#ffd060', '#ff80a0'], ['#8088b0', '#a0a8c8', '#c04050', '#d08a50', '#70b0b8', '#ff6a6a']],
  bard: [['#f06060', '#e8505a', '#d84858', '#5a80f0', '#a070e0', '#ffd060'], ['#90d8f0', '#c8b8ff', '#ffe090', '#a8e0ff', '#70d0d8', '#b890ff']],
};
const FIT_JOB = { warrior: 1 };   // 2차 전직 전에 입는 갈래의 옷. 적지 않으면 0. 드는 무기가 같은 쪽으로 고른다
export const fitJob = (s) => `${s.cls}:${s.job >= 0 ? s.job : FIT_JOB[s.cls] || 0}`;

/* ===== 각인석 =====
   끼우면 스킬이나 특별한 효과가 생기는 돌. 직업 계열마다 8자리를 캐릭터마다 모으고, 같은 자리라도 2차 갈래마다 다른 돌이 된다. 돌의 자료는 js/runes.js, 규칙은 js/rune.js */
export const RUNE = {
  at: [50, 70, 90, 110],           // 칸이 하나씩 열리는 레벨
  max: 5, need: (lv) => lv,        // 레벨 상한, lv에서 다음 레벨로 올릴 때 드는 같은 돌의 수(끝까지 모두 11개)
  trade: 3,                        // 원하는 각인석 하나로 바꾸는 데 드는 가루. 남는 돌 하나가 가루 하나가 되고, 칸이 열릴 때마다 이만큼 준다
  revive: 120,                     // 되살아나는 효과가 다시 준비되는 시간(초)
  boss: { stage: 50, chance: 0.03, gap: 20 },   // 지역 보스: 이 단계부터, 내 레벨보다 gap 넘게 낮지 않으면 이 확률로 하나
};
export { RUNES };
export const runeOf = (id, job) => RUNES[id].of[job === 1 ? 1 : 0];   // 이 갈래에게 이 돌이 무엇인지. 2차 전직 전(-1)에는 첫째 갈래의 것
export const runesOf = (cls) => Object.keys(RUNES).filter(id => RUNES[id].cls === cls);   // 이 계열이 모으고 낄 수 있는 각인석
export const newRune = () => ({ own: {}, on: RUNE.at.map(() => null), dust: 0, frag: 0, seen: 0, swap: [] });   // own: id → [레벨, 남는 돌], on: 칸마다 낀 id, dust: 가루(원하는 돌로 바꾼다), frag: 조각(무작위로 뽑는다, SHARD), seen: 가루를 준 칸 수, swap: 모든 직업이 같은 돌을 쓰던 때의 돌에서 바뀌어, 한 번 다른 돌과 맞바꿀 수 있는 것
export const runeKey = (id) => 'x:' + id;   // 각인 스킬의 스킬 id
export const runeSkill = (id, job, lv = 1) => runeOf(id, job).skill && { ...runeOf(id, job).skill, name: runeOf(id, job).name, id: runeKey(id), kind: 'a', rune: id, rank: lv, prev: null };
export const runeMods = (id, job, lv) => (runeOf(id, job).mods || []).map(([stat, kind, v, up]) => ({ stat, kind, value: Math.round((v + up * (lv - 1)) * 1000) / 1000 }));
export const runeText = (id, job, lv) => { const s = runeSkill(id, job, lv), m = runeMods(id, job, lv); return s ? describe(s, lv) : runeOf(id, job).text.replace(/\{(\d)\}/g, (_, i) => Math.abs(Math.round(m[i].value * 1000) / 10)); };

/* ===== 장비 도감과 수집 도감 ===== */
// 한 번이라도 얻은 것이 등록된다. 쪽마다 절반을 모으면 효과의 절반, 모두 모으면 전부를 모든 캐릭터가 영구히 받는다. 저장과 규칙은 js/book.js, 화면은 js/bookui.js
// 장비는 등급마다 생김새가 다르니 직업, 부위, 등급으로 한 가지를 센다(레벨과 갈래는 가리지 않는다). 세트 장비는 그 직업의 장비로도, 세트의 것으로도 등록된다
// gear: 등급마다의 효과. 직업과 등급에 따라 공격력, 체력, 방어력이 돌아간다. 모두 채우면 tools/balance.mjs가 적는 만큼 오른다
// 등록되는 이름(id)은 저장에 남으니 바꾸지 않는다
export const BOOK = { gear: [0.002, 0.002, 0.003, 0.004, 0.005, 0.006, 0.008] };
const BODY = ['weapon', 'off', 'helm', 'armor', 'glove', 'legs', 'boots'], ACCS = ['ring', 'ear'], TRIO = [['atk', 'pct'], ['hp', 'pct'], ['def', 'pct']];
export const gearBookId = (cls, it) => ACCS.includes(it.slot) ? `g:${it.slot}:${it.g}` : `g:${cls}:${it.slot}:${it.g}`;   // 반지와 귀걸이는 모든 직업이 함께 쓴다
export const BOOK_PAGES = [
  ...CLASS_IDS.flatMap((c, ci) => GRADES.map((Gr, g) => ({ id: `gear-${c}-${g}`, tab: 'gear', part: c, name: Gr.name, col: Gr.col, gain: [...TRIO[(ci + g) % 3], BOOK.gear[g]], list: BODY.map(slot => ({ id: gearBookId(c, { slot, g }), name: SLOT_NAME[slot], slot, g, cls: c })) }))),
  ...ACCS.map((slot, i) => ({ id: 'gear-' + slot, tab: 'gear', part: 'acc', name: SLOT_NAME[slot], gain: [...TRIO[i], 0.01], list: GRADES.map((Gr, g) => ({ id: gearBookId('', { slot, g }), name: Gr.name, slot, g })) })),
  ...Object.keys(SETS).map((id) => ({ id: 'set-' + id, tab: 'gear', part: 'set', name: `${SETS[id].name} 세트`, col: SETS[id].col, gain: { glacier: ['def', 'pct', 0.02], ember: ['hp', 'pct', 0.02], oath: ['cdmg', 'flat', 0.02], star: ['sdmg', 'flat', 0.01] }[id], list: [...BODY, ...ACCS].map(slot => ({ id: `s:${id}:${slot}`, name: SLOT_NAME[slot], slot, g: SET_GRADE })) })),
  ...Object.keys(ELEMENTS).map((el, i) => ({ id: 'fairy-' + el, tab: 'item', part: 'fairy', name: `${ELEMENTS[el].name} 페어리`, col: ELEMENTS[el].col, gain: [...TRIO[i % 2], 0.01], list: STONES.map((Gr, g) => ({ id: `f:${el}:${g}`, name: Gr.name, art: `fairy:${el}:${g}` })) })),
  ...CLASS_IDS.map(c => ({ id: 'rune-' + c, tab: 'item', part: 'rune', name: `${CLASSES[c].name} 각인석`, gain: ['cdmg', 'flat', 0.01], list: runesOf(c).map(id => ({ id: 'r:' + id, name: '', rune: id })) })),
  ...Object.keys(POWERS).map(id => ({ id: 'pow-' + id, tab: 'item', part: 'pow', name: powName(id), col: POWERS[id].col, gain: ['def', 'pct', 0.01], list: STONES.map((Gr, g) => ({ id: `p:${id}:${g}`, name: Gr.name, pow: id, g })) })),
  { id: 'fits', tab: 'item', part: 'look', name: '의상', gain: ['gold', 'flat', 0.05], list: Object.keys(FITS).map(id => ({ id: 'c:' + id, name: FITS[id].name, fit: id })) },
  { id: 'wings', tab: 'item', part: 'look', name: '날개', gain: ['exp', 'flat', 0.03], list: Object.keys(WINGS).map(id => ({ id: 'w:' + id, name: WINGS[id].name.replace(' 날개', ''), art: `wing:${id}:0` })) },
];
