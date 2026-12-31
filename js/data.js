// 게임 데이터: 직업, 스킬, 몬스터, 지역. 수치만 고치면 밸런스가 바뀐다.

// 스킬 효과(fx.type)
//  hit   : 대상 한 명 타격 (n회, mul 배율, crit 치명타 확률 추가)
//  aoe   : 범위 타격 (at: 'self' 내 주변 / 'target' 대상 위치, r 반경(칸))
//  dash  : 대상에게 순간 접근 후 타격
//  proj  : 투사체 한 발
//  chain : 대상에서 주변 n명에게 번짐
//  heal  : 최대 체력의 pct 회복
//  buff  : dur초 동안 능력치 상승 (atk/def/crit/aspd/ls), stealth초 동안 몬스터가 나를 찾지 못함
//  shield: 최대 체력의 pct만큼 피해를 막는 보호막 (dur초)
//  trap  : 대상 앞에 덫을 놓고, 밟으면 반경 r 폭발
//  summon: dur초 동안 함께 싸우는 해골 n마리 (mul: 한 대의 피해)
// 타격 스킬 공통 덧붙임: stun 기절(초) / slow 느려짐(초) / dot 초당 피해 배율 + dotT(초)
//  / vuln 받는 피해 증가 + vulnT(초) / ls 준 피해의 일부를 체력으로 / aoe의 n, gap: 여러 번 터짐 / aoe의 pct: 시전하면 체력 회복
//  / guard 방어력 상승 + guardT(초): 치유와 보호막에 덧붙는다
// up: 스킬이 UP_AT(3, 5)레벨이 될 때 fx에 더해지는 값. 설명은 upText가 만든다
// 설명(desc)의 {mul} 같은 칸에는 스킬 레벨이 반영된 값이 들어간다.
// link: 바로 앞 스킬을 쓴 뒤 LINK_T초 안에 쓰면 더해지는 값(연계). mul은 피해 증가 비율. 3차부터 쓴다
// skills 액티브 / passives 패시브(mods: [능력치, 방식, 스킬 레벨당 값]) / jobs 2차 전직의 두 갈래(bonus: 전직 즉시 받는 능력치) / next 3차부터 이어지는 전직(갈래 없음)
export const CLASSES = {
  warrior: {
    name: '전사', role: '근접 · 방어', desc: '높은 체력과 방어력으로 적 한가운데서 버티며 싸운다.',
    pal: { h: '#a9b3c4', c: '#b8403c', d: '#7c2424', b: '#4a3424' }, fx: '#ffd27a',
    base: { hp: 240, mp: 60, atk: 16, def: 7, range: 1.15, aspd: 0.75, spd: 3.3, crit: 0.08 },
    attr: { str: 10, con: 9, dex: 5, int: 2, wis: 3 }, atkBy: { str: 1, dex: 0.2 }, rec: { str: 3, con: 1, dex: 1 },
    skills: [
      { name: '강타', lv: 1, cd: 3, mp: 6, desc: '강하게 내리쳐 {mul}% 피해', fx: { type: 'hit', mul: 2.2 }, up: [{ vuln: 0.1, vulnT: 4 }, { stun: 1 }] },
      { name: '회전베기', lv: 3, cd: 6, mp: 12, desc: '주변 모든 적에게 {mul}% 피해', fx: { type: 'aoe', at: 'self', r: 1.8, mul: 1.5 }, up: [{ r: 0.4 }, { dot: 0.2, dotT: 3 }] },
      { name: '돌진', lv: 6, cd: 8, mp: 12, desc: '적에게 돌진해 {mul}% 피해, {stun}초 기절', fx: { type: 'dash', mul: 1.8, stun: 1.5 }, up: [{ stun: 0.5 }, { vuln: 0.12, vulnT: 4 }] },
      { name: '전투함성', lv: 10, cd: 20, mp: 18, desc: '{dur}초 동안 공격력 {atk}%, 방어력 {def}% 상승', fx: { type: 'buff', dur: 10, atk: 0.3, def: 0.3 }, up: [{ dur: 3 }, { crit: 0.1 }] },
    ],
    passives: [
      { name: '단련된 몸', lv: 2, mods: [['hp', 'pct', 0.04]] },
      { name: '무기 숙련', lv: 5, mods: [['atk', 'pct', 0.03]] },
      { name: '갑옷 숙련', lv: 8, mods: [['def', 'pct', 0.05]] },
      { name: '전투 호흡', lv: 12, mods: [['regen', 'flat', 0.002], ['mpr', 'pct', 0.05]] },
    ],
    jobs: [
      { name: '기사', role: '방어 · 반격', desc: '단단한 방패로 버티며, 맞을 때마다 되받아친다.', pal: { h: '#dfe6f0', c: '#3f66b0', d: '#28417a' }, fx: '#9ac4ff',
        bonus: [['hp', 'pct', 0.12], ['def', 'pct', 0.2]],
        skills: [
          { name: '방패 강타', lv: 20, cd: 6, mp: 16, desc: '{mul}% 피해, {stun}초 기절', fx: { type: 'hit', mul: 2.8, stun: 2 }, up: [{ vuln: 0.1, vulnT: 4 }, { stun: 0.5 }] },
          { name: '수호의 방패', lv: 24, cd: 18, mp: 24, desc: '{dur}초 동안 최대 체력의 {pct}%만큼 피해를 막는 보호막', fx: { type: 'shield', pct: 0.25, dur: 8 }, up: [{ dur: 2 }, { guard: 0.2, guardT: 8 }] },
          { name: '응징의 일격', lv: 30, cd: 12, mp: 30, desc: '주변 모든 적에게 {mul}% 피해, {stun}초 기절', fx: { type: 'aoe', at: 'self', r: 2.4, mul: 3.4, stun: 1 }, up: [{ r: 0.4 }, { slow: 3 }] },
        ],
        passives: [
          { name: '철벽', lv: 20, mods: [['def', 'pct', 0.05]] },
          { name: '반격', lv: 23, mods: [['thorns', 'flat', 0.15]] },
          { name: '불굴', lv: 27, mods: [['hp', 'pct', 0.04], ['regen', 'flat', 0.001]] },
        ],
        next: [{ name: '성벽지기', role: '방어 · 제압', desc: '돌진으로 적을 묶고 성벽처럼 버티며 주변을 무너뜨린다.', fx: '#bcd8ff',
          bonus: [['hp', 'pct', 0.1], ['def', 'pct', 0.15]],
          skills: [
            { name: '방벽 돌진', lv: 40, cd: 12, mp: 20, desc: '적에게 돌진해 {mul}% 피해, {stun}초 기절', fx: { type: 'dash', mul: 3.6, stun: 1.5 }, up: [{ vuln: 0.1, vulnT: 4 }, { stun: 0.5 }] },
            { name: '무쇠 파동', lv: 44, cd: 12, mp: 24, desc: '주변 모든 적에게 {mul}% 피해, {slow}초 동안 느려짐', fx: { type: 'aoe', at: 'self', r: 2.6, mul: 3.2, slow: 3 }, up: [{ r: 0.4 }, { guard: 0.2, guardT: 6 }], link: [{ mul: 0.4 }, { stun: 1 }] },
            { name: '성채의 심판', lv: 50, cd: 14, mp: 32, desc: '넓은 주변에 {mul}% 피해', fx: { type: 'aoe', at: 'self', r: 3, mul: 4.8 }, up: [{ r: 0.4 }, { slow: 3 }], link: [{ mul: 0.5 }, { vuln: 0.15, vulnT: 6 }] },
          ],
          passives: [
            { name: '성벽 체질', lv: 40, mods: [['def', 'pct', 0.04], ['hp', 'pct', 0.03]] },
            { name: '되받는 방패', lv: 43, mods: [['thorns', 'flat', 0.1]] },
            { name: '전열 유지', lv: 47, mods: [['link', 'flat', 0.06]] },
          ] }] },
      { name: '광전사', role: '광역 · 흡혈', desc: '방어를 버리고 휘몰아치며, 준 피해로 체력을 채운다.', pal: { h: '#7a2a2a', c: '#8a3a2a', d: '#4a1c18' }, fx: '#ff7a5a',
        bonus: [['atk', 'pct', 0.08], ['ls', 'flat', 0.02]],
        skills: [
          { name: '피의 일격', lv: 20, cd: 5, mp: 16, desc: '{mul}% 피해, 준 피해의 {ls}%만큼 체력 회복', fx: { type: 'hit', mul: 3.2, ls: 0.25 }, up: [{ crit: 0.15 }, { ls: 0.1 }] },
          { name: '대지 가르기', lv: 24, cd: 8, mp: 24, desc: '넓은 주변에 {mul}% 피해, {slow}초 동안 느려짐', fx: { type: 'aoe', at: 'self', r: 2.8, mul: 2.6, slow: 3 }, up: [{ r: 0.4 }, { dot: 0.25, dotT: 3 }] },
          { name: '광폭화', lv: 30, cd: 24, mp: 30, desc: '{dur}초 동안 공격력 {atk}%, 공격 속도 {aspd}% 상승', fx: { type: 'buff', dur: 12, atk: 0.3, aspd: 0.2 }, up: [{ dur: 3 }, { ls: 0.03 }] },
        ],
        passives: [
          { name: '분노', lv: 20, mods: [['atk', 'pct', 0.03]] },
          { name: '피의 갈증', lv: 23, mods: [['ls', 'flat', 0.008]] },
          { name: '난폭함', lv: 27, mods: [['sdmg', 'flat', 0.04]] },
        ],
        next: [{ name: '혈투사', role: '광역 · 폭주', desc: '상처를 벌리고 피의 소용돌이로 무리를 삼킨다.', fx: '#ff5a4a',
          bonus: [['atk', 'pct', 0.05], ['ls', 'flat', 0.01]],
          skills: [
            { name: '상처 벌리기', lv: 40, cd: 12, mp: 20, desc: '{mul}% 피해로 {n}번 연속 공격, {dotT}초 동안 초당 {dot}% 출혈', fx: { type: 'hit', mul: 1.3, n: 3, dot: 0.3, dotT: 4 }, up: [{ n: 1 }, { vuln: 0.1, vulnT: 4 }] },
            { name: '피의 소용돌이', lv: 44, cd: 12, mp: 24, desc: '따라다니는 소용돌이가 주변에 {mul}% 피해를 {n}번 준다', fx: { type: 'aoe', at: 'self', r: 2.6, mul: 0.95, n: 4, gap: 0.35 }, up: [{ r: 0.4 }, { slow: 2 }], link: [{ n: 2 }, { ls: 0.04 }] },
            { name: '붉은 종말', lv: 50, cd: 14, mp: 32, desc: '넓은 주변에 {mul}% 피해', fx: { type: 'aoe', at: 'self', r: 3.2, mul: 5.4 }, up: [{ crit: 0.15 }, { dot: 0.4, dotT: 4 }], link: [{ mul: 0.5 }, { ls: 0.06 }] },
          ],
          passives: [
            { name: '끓는 피', lv: 40, mods: [['atk', 'pct', 0.03]] },
            { name: '전장의 굶주림', lv: 43, mods: [['killHp', 'flat', 0.008], ['killMp', 'flat', 0.008]] },
            { name: '광란의 흐름', lv: 47, mods: [['link', 'flat', 0.06]] },
          ] }] },
    ],
  },
  thief: {
    name: '도적', role: '근접 · 치명타', desc: '빠른 공격과 높은 치명타로 적을 순식간에 쓰러뜨린다.',
    pal: { h: '#2f5a44', c: '#444a5a', d: '#272b36', b: '#2a2a2a' }, fx: '#b6f27a',
    base: { hp: 170, mp: 70, atk: 15, def: 4, range: 1.1, aspd: 0.5, spd: 3.9, crit: 0.25 },
    attr: { str: 6, con: 5, dex: 11, int: 3, wis: 4 }, atkBy: { dex: 0.8, str: 0.4 }, rec: { dex: 3, str: 1, con: 1 },
    skills: [
      { name: '급소찌르기', lv: 1, cd: 3, mp: 6, desc: '{mul}% 피해, 치명타 확률 +{crit}%', fx: { type: 'hit', mul: 2.6, crit: 0.4 }, up: [{ dot: 0.25, dotT: 3 }, { crit: 0.2 }] },
      { name: '연속베기', lv: 3, cd: 5, mp: 10, desc: '{mul}% 피해로 {n}번 연속 공격', fx: { type: 'hit', mul: 0.7, n: 4 }, up: [{ n: 1 }, { slow: 2 }] },
      { name: '그림자걸음', lv: 6, cd: 7, mp: 12, desc: '적 곁으로 순간이동해 {mul}% 피해', fx: { type: 'dash', mul: 2.2 }, up: [{ crit: 0.1 }, { vuln: 0.1, vulnT: 4 }] },
      { name: '칼날폭풍', lv: 10, cd: 12, mp: 20, desc: '주변 모든 적에게 {mul}% 피해', fx: { type: 'aoe', at: 'self', r: 2.2, mul: 2.4 }, up: [{ r: 0.4 }, { slow: 2 }] },
    ],
    passives: [
      { name: '예리한 감각', lv: 2, mods: [['crit', 'flat', 0.015]] },
      { name: '단검 숙련', lv: 5, mods: [['atk', 'pct', 0.03]] },
      { name: '가벼운 발', lv: 8, mods: [['dodge', 'flat', 0.02], ['spd', 'pct', 0.02]] },
      { name: '재빠른 손', lv: 12, mods: [['aspd', 'pct', -0.02]] },
    ],
    jobs: [
      { name: '암살자', role: '치명타 · 은신', desc: '모습을 감추고 급소만 노려 큰 피해를 준다.', pal: { h: '#3a2a4a', c: '#2e2638', d: '#1c1626' }, fx: '#d08aff',
        bonus: [['crit', 'flat', 0.05], ['cdmg', 'flat', 0.1], ['hp', 'pct', 0.15], ['dodge', 'flat', 0.1]],
        skills: [
          { name: '그림자 베기', lv: 20, cd: 6, mp: 18, desc: '적 곁으로 파고들어 {mul}% 피해, 치명타 확률 +{crit}%', fx: { type: 'dash', mul: 3.4, crit: 0.3 }, up: [{ vuln: 0.1, vulnT: 4 }, { crit: 0.2 }] },
          { name: '은신', lv: 24, cd: 20, mp: 20, desc: '{stealth}초 동안 모습을 감추고, {dur}초 동안 치명타 확률 {crit}% 상승', fx: { type: 'buff', dur: 8, crit: 0.2, stealth: 4 }, up: [{ stealth: 1 }, { crit: 0.1 }] },
          { name: '천 개의 칼날', lv: 30, cd: 12, mp: 32, desc: '{mul}% 피해로 {n}번 연속 공격', fx: { type: 'hit', mul: 0.75, n: 8 }, up: [{ n: 1 }, { dot: 0.3, dotT: 4 }] },
        ],
        passives: [
          { name: '치명적인 급소', lv: 20, mods: [['cdmg', 'flat', 0.06]] },
          { name: '독 바른 칼', lv: 23, mods: [['venom', 'flat', 0.05]] },
          { name: '암살 본능', lv: 27, mods: [['crit', 'flat', 0.01], ['spd', 'pct', 0.02]] },
        ],
        next: [{ name: '밤그림자', role: '치명타 · 연격', desc: '어둠에서 파고들어 숨 쉴 틈 없이 급소를 벤다.', fx: '#b07aff',
          bonus: [['crit', 'flat', 0.02], ['cdmg', 'flat', 0.05], ['hp', 'pct', 0.08]],
          skills: [
            { name: '어둠 찌르기', lv: 40, cd: 11, mp: 20, desc: '적 곁으로 파고들어 {mul}% 피해, 치명타 확률 +{crit}%', fx: { type: 'dash', mul: 4.0, crit: 0.3 }, up: [{ vuln: 0.1, vulnT: 4 }, { stun: 1 }] },
            { name: '그믐 난무', lv: 44, cd: 12, mp: 26, desc: '{mul}% 피해로 {n}번 연속 공격', fx: { type: 'hit', mul: 0.8, n: 7 }, up: [{ n: 1 }, { dot: 0.3, dotT: 4 }], link: [{ n: 2 }, { crit: 0.2 }] },
            { name: '달을 삼킨 칼', lv: 50, cd: 14, mp: 34, desc: '대상 주변에 {mul}% 피해, 치명타 확률 +{crit}%', fx: { type: 'aoe', at: 'target', r: 1.8, mul: 5.0, crit: 0.2 }, up: [{ r: 0.4 }, { slow: 3 }], link: [{ mul: 0.5 }, { crit: 0.3 }] },
          ],
          passives: [
            { name: '밤의 눈', lv: 40, mods: [['crit', 'flat', 0.01], ['dodge', 'flat', 0.01]] },
            { name: '깊은 상처', lv: 43, mods: [['cdmg', 'flat', 0.04]] },
            { name: '그림자 이음', lv: 47, mods: [['link', 'flat', 0.06]] },
          ] }] },
      { name: '레인저', role: '원거리 · 덫', desc: '활을 들고 멀리서 싸우며 덫으로 적을 묶는다.', weapon: 'ranger', pal: { h: '#4a7a3a', c: '#6a5a34', d: '#46391f' }, fx: '#d6f08a',
        bonus: [['range', 'flat', 2.9]],
        skills: [
          { name: '강철 화살', lv: 20, cd: 4, mp: 14, desc: '{mul}% 피해, {slow}초 동안 느려짐', fx: { type: 'proj', mul: 2.5, slow: 1.5 }, up: [{ vuln: 0.1, vulnT: 4 }, { dot: 0.15, dotT: 3 }] },
          { name: '폭발 덫', lv: 24, cd: 9, mp: 22, desc: '적 앞에 덫을 놓는다. 밟으면 범위 {mul}% 피해, {stun}초 기절', fx: { type: 'trap', r: 1.6, mul: 2.2, stun: 1 }, up: [{ r: 0.4 }, { stun: 0.5 }] },
          { name: '화살비', lv: 30, cd: 13, mp: 34, desc: '넓은 범위에 {mul}% 피해가 {n}번 쏟아진다', fx: { type: 'aoe', at: 'target', r: 2.1, mul: 0.7, n: 4, gap: 0.3 }, up: [{ n: 1 }, { slow: 2 }] },
        ],
        passives: [
          { name: '활 숙련', lv: 20, mods: [['atk', 'pct', 0.03]] },
          { name: '매의 눈', lv: 23, mods: [['range', 'flat', 0.15], ['crit', 'flat', 0.01]] },
          { name: '속사', lv: 27, mods: [['aspd', 'pct', -0.025]] },
        ],
        next: [{ name: '바람추적자', role: '원거리 · 폭풍', desc: '바람을 실은 화살로 적을 몰아 폭풍 속에 가둔다.', fx: '#a8f0c0',
          bonus: [['atk', 'pct', 0.03], ['spd', 'pct', 0.05], ['hp', 'pct', 0.08]],
          skills: [
            { name: '회오리 화살', lv: 40, cd: 11, mp: 20, desc: '{mul}% 피해, {slow}초 동안 느려짐', fx: { type: 'proj', mul: 3.8, slow: 2 }, up: [{ vuln: 0.1, vulnT: 4 }, { stun: 0.7 }] },
            { name: '바람길 사격', lv: 44, cd: 12, mp: 26, desc: '최대 {n}명에게 번지는 {mul}% 피해', fx: { type: 'chain', n: 5, mul: 3.2 }, up: [{ crit: 0.1 }, { dot: 0.25, dotT: 4 }], link: [{ mul: 0.4 }, { n: 2 }] },
            { name: '폭풍의 눈', lv: 50, cd: 14, mp: 34, desc: '넓은 범위에 {mul}% 피해가 {n}번 몰아친다', fx: { type: 'aoe', at: 'target', r: 2.4, mul: 0.85, n: 6, gap: 0.25 }, up: [{ r: 0.4 }, { slow: 2 }], link: [{ mul: 0.5 }, { stun: 0.5 }] },
          ],
          passives: [
            { name: '바람 읽기', lv: 40, mods: [['crit', 'flat', 0.01], ['range', 'flat', 0.1]] },
            { name: '폭풍 활시위', lv: 43, mods: [['atk', 'pct', 0.03]] },
            { name: '순풍', lv: 47, mods: [['link', 'flat', 0.06]] },
          ] }] },
    ],
  },
  mage: {
    name: '마법사', role: '원거리 · 광역', desc: '체력은 약하지만 멀리서 강력한 광역 마법을 쓴다.',
    pal: { h: '#6a48c0', c: '#4c3aa6', d: '#30246e', b: '#3a2a4a' }, fx: '#7ad0ff',
    base: { hp: 130, mp: 140, atk: 19, def: 3, range: 4.6, aspd: 0.9, spd: 3.1, crit: 0.1 },
    attr: { str: 2, con: 4, dex: 5, int: 12, wis: 6 }, atkBy: { int: 1.1, wis: 0.1 }, rec: { int: 3, wis: 1, con: 1 },
    skills: [
      { name: '화염구', lv: 1, cd: 3, mp: 10, desc: '폭발하는 불덩이, 범위 {mul}% 피해', fx: { type: 'aoe', at: 'target', proj: true, r: 1.4, mul: 2.0, col: '#ff9a4a' }, up: [{ r: 0.3 }, { dot: 0.2, dotT: 3 }] },
      { name: '얼음창', lv: 3, cd: 5, mp: 12, desc: '{mul}% 피해, {slow}초 동안 느려짐', fx: { type: 'proj', mul: 2.8, slow: 3, col: '#bfe8ff' }, up: [{ slow: 1 }, { vuln: 0.1, vulnT: 4 }] },
      { name: '연쇄번개', lv: 6, cd: 7, mp: 16, desc: '최대 {n}명에게 번지는 {mul}% 피해', fx: { type: 'chain', n: 5, mul: 1.7, col: '#fff27a' }, up: [{ n: 1 }, { stun: 0.5 }] },
      { name: '운석', lv: 10, cd: 14, mp: 28, desc: '넓은 범위에 {mul}% 피해', fx: { type: 'aoe', at: 'target', r: 2.4, mul: 3.6, col: '#ff6a3a' }, up: [{ r: 0.4 }, { dot: 0.3, dotT: 4 }] },
    ],
    passives: [
      { name: '마력 확장', lv: 2, mods: [['mp', 'pct', 0.05]] },
      { name: '지팡이 숙련', lv: 5, mods: [['atk', 'pct', 0.03]] },
      { name: '명상', lv: 8, mods: [['mpr', 'pct', 0.1]] },
      { name: '마법 갑옷', lv: 12, mods: [['def', 'pct', 0.05], ['hp', 'pct', 0.03]] },
    ],
    jobs: [
      { name: '원소술사', role: '광역 원소 마법', desc: '불과 얼음, 번개를 넓게 퍼부어 무리를 쓸어 낸다.', pal: { h: '#c85a30', c: '#a84a2a', d: '#6a2c1c' }, fx: '#ffb25a',
        bonus: [['atk', 'pct', 0.05], ['sdmg', 'flat', 0.08]],
        skills: [
          { name: '용암 분출', lv: 20, cd: 7, mp: 24, desc: '범위 {mul}% 피해, {dotT}초 동안 초당 {dot}% 화상', fx: { type: 'aoe', at: 'target', r: 1.9, mul: 2.6, dot: 0.4, dotT: 4, col: '#ff7a3a' }, up: [{ r: 0.3 }, { dotT: 2 }] },
          { name: '빙하 폭풍', lv: 24, cd: 12, mp: 30, desc: '범위에 {mul}% 피해가 {n}번, 맞은 적은 느려짐', fx: { type: 'aoe', at: 'target', r: 2.3, mul: 0.75, n: 5, gap: 0.35, slow: 2, col: '#bfe8ff' }, up: [{ n: 1 }, { vuln: 0.1, vulnT: 4 }] },
          { name: '천둥 사슬', lv: 30, cd: 13, mp: 38, desc: '최대 {n}명에게 번지는 {mul}% 피해, {stun}초 기절', fx: { type: 'chain', n: 8, mul: 3.4, stun: 1, col: '#fff27a' }, up: [{ n: 2 }, { stun: 0.5 }] },
        ],
        passives: [
          { name: '원소 친화', lv: 20, mods: [['sdmg', 'flat', 0.04]] },
          { name: '마력 순환', lv: 23, mods: [['mp', 'pct', 0.04], ['mpr', 'pct', 0.05]] },
          { name: '빠른 영창', lv: 27, mods: [['cdr', 'flat', 0.025]] },
        ],
        next: [{ name: '원소현자', role: '광역 · 원소 순환', desc: '불, 얼음, 번개를 차례로 이어 원소의 힘을 끌어올린다.', fx: '#ffd27a',
          bonus: [['atk', 'pct', 0.04], ['mp', 'pct', 0.1]],
          skills: [
            { name: '타오르는 숨결', lv: 40, cd: 11, mp: 34, desc: '범위 {mul}% 피해, {dotT}초 동안 초당 {dot}% 화상', fx: { type: 'aoe', at: 'target', proj: true, r: 1.9, mul: 3.0, dot: 0.4, dotT: 4, col: '#ff7a3a' }, up: [{ r: 0.3 }, { dotT: 2 }] },
            { name: '서리 결박', lv: 44, cd: 12, mp: 38, desc: '범위 {mul}% 피해, {slow}초 동안 느려짐', fx: { type: 'aoe', at: 'target', r: 2.2, mul: 3.2, slow: 3, col: '#bfe8ff' }, up: [{ r: 0.4 }, { slow: 2 }], link: [{ vuln: 0.2, vulnT: 6 }, { stun: 1 }] },
            { name: '하늘 벼락', lv: 50, cd: 14, mp: 46, desc: '최대 {n}명에게 번지는 {mul}% 피해', fx: { type: 'chain', n: 8, mul: 4.8, col: '#fff27a' }, up: [{ crit: 0.15 }, { stun: 1 }], link: [{ mul: 0.5 }, { n: 2 }] },
          ],
          passives: [
            { name: '불의 인장', lv: 40, mods: [['sdmg', 'flat', 0.04]] },
            { name: '서리의 인장', lv: 43, mods: [['mp', 'pct', 0.04], ['mpr', 'pct', 0.05]] },
            { name: '원소 순환', lv: 47, mods: [['link', 'flat', 0.06]] },
          ] }] },
      { name: '흑마법사', role: '저주 · 소환', desc: '저주로 적을 약하게 만들고 해골을 불러 함께 싸운다.', pal: { h: '#2a2438', c: '#3a2a52', d: '#201630' }, fx: '#b06aff',
        bonus: [['atk', 'pct', 0.05], ['hp', 'pct', 0.1]],
        skills: [
          { name: '쇠약의 저주', lv: 20, cd: 9, mp: 22, desc: '범위 {mul}% 피해, {vulnT}초 동안 받는 피해 {vuln}% 증가, 초당 {dot}% 피해', fx: { type: 'aoe', at: 'target', r: 2.0, mul: 0.8, vuln: 0.15, vulnT: 6, dot: 0.35, dotT: 6, col: '#b06aff' }, up: [{ r: 0.4 }, { slow: 3 }] },
          { name: '해골 소환', lv: 24, cd: 24, mp: 36, desc: '{dur}초 동안 {mul}% 피해로 싸우는 해골 {n}마리를 부른다', fx: { type: 'summon', n: 2, dur: 20, mul: 0.7 }, up: [{ dur: 4 }, { slow: 1 }] },
          { name: '영혼 착취', lv: 30, cd: 12, mp: 34, desc: '최대 {n}명에게 {mul}% 피해, 준 피해의 {ls}%만큼 체력 회복', fx: { type: 'chain', n: 6, mul: 2.8, ls: 0.08, col: '#d08aff' }, up: [{ n: 2 }, { vuln: 0.1, vulnT: 4 }] },
        ],
        passives: [
          { name: '어둠의 힘', lv: 20, mods: [['atk', 'pct', 0.03]] },
          { name: '영혼 수확', lv: 23, mods: [['killHp', 'flat', 0.006], ['killMp', 'flat', 0.006]] },
          { name: '깊은 저주', lv: 27, mods: [['dotUp', 'flat', 0.1]] },
        ],
        next: [{ name: '망령술사', role: '저주 · 원혼', desc: '망자의 손으로 적을 붙들고 원혼의 문을 연다.', fx: '#9a5aff',
          bonus: [['atk', 'pct', 0.04], ['hp', 'pct', 0.08]],
          skills: [
            { name: '망자의 손아귀', lv: 40, cd: 11, mp: 34, desc: '범위 {mul}% 피해, {slow}초 동안 느려짐', fx: { type: 'aoe', at: 'target', r: 2.0, mul: 3.0, slow: 3, col: '#8a6ad0' }, up: [{ vuln: 0.12, vulnT: 5 }, { stun: 1 }] },
            { name: '원혼 폭풍', lv: 44, cd: 12, mp: 38, desc: '범위에 {mul}% 피해가 {n}번 휘몰아친다', fx: { type: 'aoe', at: 'target', r: 2.4, mul: 0.75, n: 5, gap: 0.35, col: '#c79aff' }, up: [{ n: 1 }, { dot: 0.3, dotT: 4 }], link: [{ mul: 0.4 }, { ls: 0.03 }] },
            { name: '저승의 문', lv: 50, cd: 14, mp: 46, desc: '넓은 범위에 {mul}% 피해, {dotT}초 동안 초당 {dot}% 피해', fx: { type: 'aoe', at: 'target', r: 2.7, mul: 4.2, dot: 0.4, dotT: 5, col: '#b06aff' }, up: [{ r: 0.3 }, { slow: 3 }], link: [{ mul: 0.5 }, { dotT: 3 }] },
          ],
          passives: [
            { name: '망령의 힘', lv: 40, mods: [['atk', 'pct', 0.03]] },
            { name: '영혼의 그릇', lv: 43, mods: [['hp', 'pct', 0.03], ['killMp', 'flat', 0.006]] },
            { name: '끝없는 원한', lv: 47, mods: [['link', 'flat', 0.06]] },
          ] }] },
    ],
  },
  cleric: {
    name: '성직자', role: '원거리 · 회복', desc: '스스로 치유하고 축복을 걸어 오래 버티며 싸운다.',
    pal: { h: '#e8c85a', c: '#ece8dc', d: '#b9b39a', b: '#7a6a4a' }, fx: '#fff2a8',
    base: { hp: 180, mp: 120, atk: 15, def: 5, range: 4.0, aspd: 0.85, spd: 3.1, crit: 0.08 },
    attr: { str: 4, con: 6, dex: 4, int: 7, wis: 10 }, atkBy: { wis: 0.75, int: 0.35 }, rec: { wis: 3, con: 1, int: 1 },
    skills: [
      { name: '신성타격', lv: 1, cd: 3, mp: 8, desc: '빛의 일격으로 {mul}% 피해', fx: { type: 'proj', mul: 2.3, col: '#fff2a8' }, up: [{ slow: 2 }, { vuln: 0.1, vulnT: 4 }] },
      { name: '치유', lv: 3, cd: 8, mp: 16, desc: '최대 체력의 {pct}% 회복', fx: { type: 'heal', pct: 0.35 }, up: [{ guard: 0.15, guardT: 5 }, { pct: 0.1 }] },
      { name: '축복', lv: 6, cd: 20, mp: 18, desc: '{dur}초 동안 공격력 {atk}%, 방어력 {def}% 상승', fx: { type: 'buff', dur: 12, atk: 0.25, def: 0.4 }, up: [{ dur: 3 }, { crit: 0.1 }] },
      { name: '심판', lv: 10, cd: 12, mp: 24, desc: '대상 주변에 빛을 내려 {mul}% 피해', fx: { type: 'aoe', at: 'target', r: 2.0, mul: 2.8, col: '#fff2a8' }, up: [{ r: 0.4 }, { stun: 0.7 }] },
    ],
    passives: [
      { name: '기도', lv: 2, mods: [['mpr', 'pct', 0.08]] },
      { name: '철퇴 숙련', lv: 5, mods: [['atk', 'pct', 0.03]] },
      { name: '신앙의 힘', lv: 8, mods: [['heal', 'pct', 0.05]] },
      { name: '굳은 믿음', lv: 12, mods: [['hp', 'pct', 0.03], ['def', 'pct', 0.03]] },
    ],
    jobs: [
      { name: '사제', role: '치유 · 보호막', desc: '보호막과 치유로 쓰러지지 않고 빛으로 심판한다.', pal: { h: '#f4f0ff', c: '#dfe4ff', d: '#a0a8d8' }, fx: '#cfe0ff',
        bonus: [['heal', 'pct', 0.15], ['mp', 'pct', 0.15]],
        skills: [
          { name: '빛의 장막', lv: 20, cd: 16, mp: 24, desc: '{dur}초 동안 최대 체력의 {pct}%만큼 피해를 막는 보호막', fx: { type: 'shield', pct: 0.25, dur: 8 }, up: [{ dur: 2 }, { guard: 0.2, guardT: 8 }] },
          { name: '성스러운 파동', lv: 24, cd: 9, mp: 28, desc: '주변에 {mul}% 피해를 주고 최대 체력의 {pct}% 회복', fx: { type: 'aoe', at: 'self', r: 2.8, mul: 2.4, pct: 0.1 }, up: [{ r: 0.4 }, { pct: 0.05 }] },
          { name: '천상의 빛', lv: 30, cd: 13, mp: 38, desc: '넓은 범위에 {mul}% 피해, {stun}초 기절', fx: { type: 'aoe', at: 'target', r: 2.5, mul: 3.8, stun: 1, col: '#ffffff' }, up: [{ r: 0.3 }, { vuln: 0.1, vulnT: 4 }] },
        ],
        passives: [
          { name: '자비', lv: 20, mods: [['heal', 'pct', 0.05]] },
          { name: '신성 집중', lv: 23, mods: [['sdmg', 'flat', 0.04], ['atk', 'pct', 0.02]] },
          { name: '신의 가호', lv: 27, mods: [['hp', 'pct', 0.03], ['def', 'pct', 0.04]] },
        ],
        next: [{ name: '새벽사제', role: '치유 · 광휘', desc: '새벽빛으로 상처를 씻고 어둠을 몰아낸다.', fx: '#e8f0ff',
          bonus: [['heal', 'pct', 0.1], ['atk', 'pct', 0.05], ['mp', 'pct', 0.1]],
          skills: [
            { name: '여명의 빛', lv: 40, cd: 11, mp: 30, desc: '범위 {mul}% 피해', fx: { type: 'aoe', at: 'target', r: 2.2, mul: 3.4, col: '#fff2c8' }, up: [{ slow: 2 }, { vuln: 0.1, vulnT: 4 }] },
            { name: '은총의 비', lv: 44, cd: 12, mp: 34, desc: '범위에 {mul}% 피해가 {n}번, 쓰면 최대 체력의 {pct}% 회복', fx: { type: 'aoe', at: 'target', r: 2.4, mul: 0.85, n: 4, gap: 0.35, pct: 0.1, col: '#cfe0ff' }, up: [{ n: 1 }, { pct: 0.05 }], link: [{ mul: 0.4 }, { pct: 0.1 }] },
            { name: '첫 새벽', lv: 50, cd: 14, mp: 42, desc: '넓은 범위에 {mul}% 피해, {stun}초 기절', fx: { type: 'aoe', at: 'target', r: 2.8, mul: 4.8, stun: 1, col: '#ffffff' }, up: [{ r: 0.3 }, { dot: 0.4, dotT: 4 }], link: [{ mul: 0.5 }, { guard: 0.3, guardT: 8 }] },
          ],
          passives: [
            { name: '따스한 손길', lv: 40, mods: [['heal', 'pct', 0.05], ['atk', 'pct', 0.02]] },
            { name: '빛의 샘', lv: 43, mods: [['mpr', 'pct', 0.06], ['mp', 'pct', 0.04]] },
            { name: '새벽 찬가', lv: 47, mods: [['link', 'flat', 0.06]] },
          ] }] },
      { name: '성기사', role: '근접 · 신성', desc: '갑옷을 입고 앞에 나서 신성한 힘으로 내리친다.', pal: { h: '#f0c24b', c: '#c8ccd8', d: '#8a7a3a' }, fx: '#ffe07a',
        bonus: [['range', 'flat', -2.75], ['atk', 'pct', 0.12], ['hp', 'pct', 0.12], ['def', 'pct', 0.2]],
        skills: [
          { name: '성스러운 강타', lv: 20, cd: 5, mp: 16, desc: '{mul}% 피해, {stun}초 기절', fx: { type: 'hit', mul: 3.2, stun: 1 }, up: [{ vuln: 0.1, vulnT: 4 }, { stun: 0.5 }] },
          { name: '신성 지대', lv: 24, cd: 11, mp: 28, desc: '따라다니는 빛이 주변에 {mul}% 피해를 {n}번 준다', fx: { type: 'aoe', at: 'self', r: 2.2, mul: 0.8, n: 5, gap: 0.6 }, up: [{ n: 1 }, { slow: 1.5 }] },
          { name: '빛의 돌격', lv: 30, cd: 11, mp: 32, desc: '적에게 돌격해 {mul}% 피해, {stun}초 기절', fx: { type: 'dash', mul: 4.4, stun: 1.5 }, up: [{ stun: 0.5 }, { vuln: 0.12, vulnT: 4 }] },
        ],
        passives: [
          { name: '성검', lv: 20, mods: [['atk', 'pct', 0.03]] },
          { name: '신성한 갑옷', lv: 23, mods: [['def', 'pct', 0.05]] },
          { name: '빛의 보답', lv: 27, mods: [['ls', 'flat', 0.006], ['hp', 'pct', 0.02]] },
        ],
        next: [{ name: '서광기사', role: '근접 · 광휘', desc: '빛을 두르고 뛰어들어 태양처럼 내리친다.', fx: '#ffd65a',
          bonus: [['atk', 'pct', 0.04], ['hp', 'pct', 0.08], ['def', 'pct', 0.08]],
          skills: [
            { name: '서광 돌파', lv: 40, cd: 11, mp: 26, desc: '적에게 돌격해 {mul}% 피해, {stun}초 기절', fx: { type: 'dash', mul: 4.2, stun: 1 }, up: [{ stun: 0.5 }, { vuln: 0.12, vulnT: 4 }] },
            { name: '빛의 고리', lv: 44, cd: 12, mp: 30, desc: '따라다니는 고리가 주변에 {mul}% 피해를 {n}번 준다', fx: { type: 'aoe', at: 'self', r: 2.6, mul: 0.9, n: 4, gap: 0.4 }, up: [{ n: 1 }, { slow: 1.5 }], link: [{ mul: 0.4 }, { pct: 0.1 }] },
            { name: '태양 내리치기', lv: 50, cd: 14, mp: 38, desc: '주변 모든 적에게 {mul}% 피해, {stun}초 기절', fx: { type: 'aoe', at: 'self', r: 2.8, mul: 5.0, stun: 1 }, up: [{ r: 0.4 }, { dot: 0.4, dotT: 4 }], link: [{ mul: 0.5 }, { vuln: 0.15, vulnT: 6 }] },
          ],
          passives: [
            { name: '서광의 검', lv: 40, mods: [['atk', 'pct', 0.03]] },
            { name: '빛나는 갑주', lv: 43, mods: [['def', 'pct', 0.04], ['hp', 'pct', 0.02]] },
            { name: '맹세의 고리', lv: 47, mods: [['link', 'flat', 0.06]] },
          ] }] },
    ],
  },
};
export const CLASS_IDS = Object.keys(CLASSES);
export const JOB_LV = 20;            // 2차 전직 레벨. 갈래는 여기서 한 번만 나뉘고 3차부터는 일직선이다
export const NEXT_LV = [40];         // 3차부터의 전직 레벨. jobs의 next와 같은 순서
export const LINK_T = 6;             // 연계를 이어 쓸 수 있는 시간(초)
// 지금 직업 정보. adv: 2차 뒤로 전직한 횟수(1이면 3차)
export const jobOf = (cls, job, adv = 0) => { const j = CLASSES[cls].jobs[job]; return j ? adv ? { ...j, ...j.next[adv - 1] } : j : CLASSES[cls]; };

/* ----- 스킬트리 -----
   스킬 id = 차수 + a(액티브)/p(패시브) + 순번. 예) '1a0' 1차 첫 액티브, '2p2' 2차 셋째 패시브, '3a0' 3차 첫 액티브 */
export const SKILL_MAX = 5;          // 스킬 레벨 상한
export const SP_PER_LV = 1;          // 레벨업마다 받는 스킬포인트
export const SP_JOB = 3;             // 전직할 때 받는 스킬포인트
export const SLOTS = 6;              // 화면에 올리는 액티브 칸 수
export const UP_AT = [3, 5];          // 추가 효과(up)가 열리는 스킬 레벨
const RANK_UP = 0.12;                // 스킬 레벨 1당 효과 증가(1레벨 대비)
const PREV_NEED = { 1: [0, 1, 2, 3], 2: [0, 2, 3], 3: [0, 2, 3] };   // 배우는 데 필요한 바로 앞 스킬의 레벨
const SCALED = ['mul', 'pct', 'atk', 'def', 'aspd', 'dot', 'vuln'];   // 스킬 레벨에 따라 커지는 값
const PERCENT = [...SCALED, 'crit', 'ls'];

// 한 차수의 스킬 목록. 2차부터는 고른 갈래(job)의 것
export function tierSkills(cls, job, tier) {
  const j = CLASSES[cls].jobs[job], src = tier === 1 ? CLASSES[cls] : tier === 2 ? j : j?.next[tier - 3]; if (!src) return [];
  const list = (kind, arr) => arr.map((s, i) => ({ ...s, id: tier + kind + i, kind, tier, need: PREV_NEED[tier][i], prev: i ? tier + kind + (i - 1) : null }));
  return [...list('a', src.skills), ...list('p', src.passives)];
}
export const allSkills = (cls, job, adv = 0) => Array.from({ length: 2 + adv }, (_, i) => tierSkills(cls, job, i + 1)).flat();
export function fxAt(s, rank, linked) {   // 스킬 레벨을 반영한 효과. linked: 연계로 이어 쓴 경우
  const f = { ...s.fx }, k = 1 + RANK_UP * (Math.max(1, rank) - 1);
  for (const n of SCALED) if (f[n]) f[n] *= k;
  if (f.type === 'buff' && f.crit) f.crit *= k;
  const add = (u) => { for (const n in u) f[n] = n === 'mul' ? f.mul * (1 + u.mul) : Math.round(((f[n] || 0) + u[n]) * 1000) / 1000; };
  (s.up || []).forEach((u, i) => { if (rank >= UP_AT[i]) add(u); });
  if (linked) (s.link || []).forEach(add);
  return f;
}
// 추가 효과 설명. 원래 있던 효과면 늘어나는 양을, 없던 효과면 새로 생기는 효과를 적는다
export const upText = (s, i) => plusText(s.up[i], s.fx);
export const linkText = (s) => s.link.map(u => plusText(u, s.fx)).join(', ');
function plusText(u, f) {
  const p = (v) => Math.round(v * 100), more = (k, name, unit) => f[k] ? `${name} +${u[k]}${unit}` : '';
  if (u.mul) return `피해 +${p(u.mul)}%`;
  if (u.dot) return `${u.dotT}초 동안 초당 ${p(u.dot)}% 피해`;
  if (u.dotT) return `지속 피해 시간 +${u.dotT}초`;
  if (u.vuln) return `${u.vulnT}초 동안 적이 받는 피해 ${p(u.vuln)}% 증가`;
  if (u.guard) return `${u.guardT}초 동안 방어력 ${p(u.guard)}% 상승`;
  if (u.stun) return more('stun', '기절 시간', '초') || `${u.stun}초 기절`;
  if (u.slow) return more('slow', '느려지는 시간', '초') || (f.type === 'summon' ? `해골에게 맞은 적이 ${u.slow}초 동안 느려짐` : `${u.slow}초 동안 느려짐`);
  if (u.n) return f.type === 'chain' ? `대상 +${u.n}명` : `공격 횟수 +${u.n}번`;
  if (u.r) return `범위 +${u.r}칸`;
  if (u.dur) return `지속 시간 +${u.dur}초`;
  if (u.stealth) return `모습을 감추는 시간 +${u.stealth}초`;
  if (u.crit) return `치명타 확률 +${p(u.crit)}%`;
  if (u.ls) return f.ls ? `체력 흡수 +${p(u.ls)}%` : `준 피해의 ${p(u.ls)}%만큼 체력 회복`;
  if (u.pct) return `체력 회복 +${p(u.pct)}%`;
  return '';
}
export function passiveMods(cls, job, sk, adv = 0) {   // 전직 보너스와 배운 패시브를 능력치 수정 목록으로
  const out = [CLASSES[cls].jobs[job], ...(CLASSES[cls].jobs[job]?.next.slice(0, adv) || [])].flatMap(j => j?.bonus || []).map(([stat, kind, value]) => ({ stat, kind, value }));
  for (const s of allSkills(cls, job, adv)) if (s.kind === 'p' && sk[s.id]) for (const [stat, kind, v] of s.mods) out.push({ stat, kind, value: v * sk[s.id] });
  return out;
}
const STAT_TEXT = {
  atk: '공격력 +#%', def: '방어력 +#%', hp: '최대 체력 +#%', mp: '최대 마나 +#%', crit: '치명타 확률 +#%', cdmg: '치명타 피해 +#%', aspd: '공격 간격 #%', spd: '이동 속도 +#%',
  mpr: '마나 회복 +#%', heal: '회복량 +#%', regen: '초당 체력 회복 +#%', dodge: '회피 확률 +#%', ls: '준 피해의 #%만큼 체력 회복', sdmg: '스킬 피해 +#%', cdr: '재사용 시간 -#%',
  thorns: '맞으면 공격력의 #%로 반격', venom: '기본 공격에 3초 동안 초당 공격력 #% 독', killHp: '처치하면 체력 #% 회복', killMp: '처치하면 마나 #% 회복', dotUp: '지속 피해 +#%', link: '연계로 쓴 스킬 피해 +#%',
};
const pc = (v) => String(Math.round(v * 1000) / 10);
export const modText = (mods, rank = 1) => mods.map(([k, , v]) => k === 'range' ? `사거리 ${v > 0 ? '+' : ''}${Math.round(v * rank * 100) / 100}칸` : STAT_TEXT[k].replace('#', (k === 'aspd' && v > 0 ? '+' : '') + pc(v * rank))).join(', ');
export function describe(s, rank) {
  if (s.kind === 'p') return modText(s.mods, Math.max(1, rank));
  const f = fxAt(s, rank); return s.desc.replace(/\{(\w+)\}/g, (_, k) => PERCENT.includes(k) ? Math.round(f[k] * 100) : f[k]);
}
export const KILLS_PER_STAGE = 10;   // 보스가 나오는 처치 수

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
};
export const SHOT_CD = 1.9;   // 멀리서 쏘는 몬스터의 공격 간격(초). 가까이서 때리는 몬스터는 1.2초
export const AILMENT = { venom: 0.12, venomT: 3, chill: 0.35, chillT: 1.6 };   // 중독: 1초마다 공격력의 비율, 둔화: 이동 속도 감소. 중독만으로는 쓰러지지 않는다
export const CHARGE = { cd: 5, min: 1.8, max: 4.5, wait: 0.55, t: 0.5, spd: 7, mul: 1.4 };   // 돌진: min~max칸 떨어졌을 때 wait초 웅크렸다가 달려든다
export const monStat = (lv) => ({
  hp: Math.round((40 + 16 * lv) * (1 + Math.min(0.3, Math.max(0, lv - 60) / 200))),   // 60레벨부터 120레벨까지 1.3배로 서서히 단단해진다
  atk: Math.round(5 + 3.2 * lv),
  def: Math.round(lv * 0.6),
  exp: 6 + 3 * lv,
  gold: 4 + 2 * lv,
});
// 다음 레벨까지 필요한 경험치. LV_FAST까지는 자동 사냥으로 30분 안쪽, 그 뒤로 점차 느려진다. LV_SLOW부터는 더 가파르게 늘지 않는다(걸리는 시간은 tools/pace.cjs로 잰다)
export const LV_FAST = 50, LV_SLOW = 120;
export const expNeed = (lv) => Math.round(22 * Math.pow(lv, 1.3) * Math.pow(Math.max(1, Math.min(lv, LV_SLOW) / LV_FAST), 5) * Math.max(1, lv / LV_SLOW));
// 레벨 차이: 몬스터가 나보다 free레벨 넘게 높으면 1레벨마다 내가 주는 피해는 give씩 줄고(최소 min) 받는 피해는 take씩 는다. 단계만 앞서 나가는 것을 막는다
export const LV_GAP = { free: 2, give: 0.04, take: 0.18, min: 0.2 };
export const gapOf = (heroLv, monLv) => Math.max(0, monLv - heroLv - LV_GAP.free);

// 능력치 다섯 가지. 레벨이 오를 때마다 POINTS_PER_LV만큼 받아 직접 찍는다.
export const ATTRS = [
  ['str', 'STR', '힘', '물리 공격력'],
  ['con', 'CON', '체질', '체력, 방어력'],
  ['dex', 'DEX', '민첩', '치명타, 공격 속도'],
  ['int', 'INT', '지능', '마법 공격력, 마나'],
  ['wis', 'WIS', '지혜', '마나, 마나 회복, 회복량'],
];
export const POINTS_PER_LV = 5;
// 찍은 포인트(a)와 레벨에서 실제 전투 수치를 계산한다. 직업마다 공격력에 반영되는 능력치(atkBy)가 다르다.
export function derive(cls, lv, a) {
  const c = CLASSES[cls], b = c.base; let atk = b.atk;
  for (const k in c.atkBy) atk += c.atkBy[k] * a[k];
  return {
    atk, hp: b.hp + 14 * a.con + 6 * (lv - 1), mp: b.mp + 5 * a.wis + 3 * a.int + 2 * (lv - 1),
    def: b.def + 0.6 * a.con + 0.2 * (lv - 1), crit: Math.min(0.6, b.crit + 0.004 * a.dex),
    aspd: b.aspd / (1 + 0.008 * a.dex), heal: 1 + 0.01 * a.wis, mpr: 1 + 0.02 * a.wis, range: b.range, spd: b.spd,
    regen: 0.012, cdmg: 1.8, dodge: 0, ls: 0, sdmg: 0, cdr: 0, thorns: 0, venom: 0, gold: 0, exp: 0, killHp: 0, killMp: 0, dotUp: 0, link: 0,   // 패시브로 올리는 수치
  };
}

// 지역은 5단계(몬스터 레벨 5)마다 바뀌고 121단계부터는 처음 지역부터 다시 돈다(그때마다 LAPS의 색과 이름이 붙는다). 그림은 cast.mjs의 map-번호와 같은 순서
// mons: 첫째는 1단계부터, 둘째는 2단계부터, 셋째는 4단계부터 나온다(monsOf)
export const REGIONS = [
  { name: '바람 초원', g1: '#4f9a4a', g2: '#57a652', sp: '#3f8440', dirt: '#b99a62', stone: '#8f9098', water: '#3f7fd0', edge: '#5a4030', sky: '#1b2a44', flowers: ['#f0d850', '#f4f4fa', '#f090b0'],
    leaf: ['#1f6a3a', '#2a7f45', '#37954f', '#49ab5c'], trees: 0.035, rocks: 0.01, water_: 0.2, mons: ['slime', 'mush', 'bat'] },
  { name: '속삭이는 숲', g1: '#356f42', g2: '#3c7a48', sp: '#28583a', dirt: '#7d6a48', stone: '#6f7a70', water: '#2f6a9a', edge: '#3a2c22', sky: '#101c1c', flowers: ['#b890f0', '#e8e8f0', '#6ac0d8'],
    leaf: ['#17492e', '#1f5c38', '#2a7044', '#3a8a52'], trees: 0.1, rocks: 0.015, water_: 0.16, mons: ['goblin', 'boar', 'spider'] },
  { name: '붉은 황무지', g1: '#c49a5c', g2: '#cca466', sp: '#a87e48', dirt: '#a8683c', stone: '#8a6a5a', water: '#c8552a', edge: '#5a3020', sky: '#2a1414', lava: true, flowers: ['#e8703a', '#f0d8a0'],
    leaf: ['#6a5a2a', '#84702e', '#9a8638', '#b09a48'], trees: 0.012, rocks: 0.05, water_: 0.14, mons: ['scorpion', 'lizard', 'duskbat'] },
  { name: '서리 설원', g1: '#dfe9f2', g2: '#e9f1f8', sp: '#bfd0e0', dirt: '#a9bccf', stone: '#8c9cb0', water: '#6ab0e8', edge: '#5a6a80', sky: '#141c30', flowers: ['#8ad8f8', '#ffffff'],
    leaf: ['#2a5a5a', '#3a7272', '#e9f1f8', '#ffffff'], trees: 0.05, rocks: 0.03, water_: 0.2, mons: ['iceslime', 'wolf', 'snowisp'] },
  { name: '잊힌 묘지', g1: '#56705a', g2: '#5e7860', sp: '#465c50', dirt: '#6e6068', stone: '#8a8aa2', water: '#3a4a6a', edge: '#33293a', sky: '#12121e', flowers: ['#e8e4f0', '#a07ae0'],
    leaf: ['#33443a', '#3f5446', '#4d6654', '#5a7a62'], trees: 0.055, rocks: 0.012, water_: 0.12, mons: ['skel', 'ghost', 'bloodbat'] },
  { name: '독안개 늪', g1: '#5c7038', g2: '#66793e', sp: '#46582e', dirt: '#6a5a38', stone: '#6a7458', water: '#5a7a3a', edge: '#33301e', sky: '#121a12', flowers: ['#c060e0', '#c8e060'],
    leaf: ['#33441e', '#445826', '#566e2e', '#6a8438'], trees: 0.07, rocks: 0.012, water_: 0.24, mons: ['toxmush', 'boglizard', 'bogspider'] },
  { name: '수정 갱도', g1: '#6e6478', g2: '#766c80', sp: '#584e64', dirt: '#8a6c54', stone: '#9088a4', water: '#3a6aa0', edge: '#352a40', sky: '#120e1c', flowers: ['#c070f0', '#60d0f0'],
    leaf: ['#5a3a7a', '#744a98', '#9060b8', '#b080d8'], trees: 0.04, rocks: 0.045, water_: 0.12, mons: ['miner', 'gemwisp', 'golem'] },
  { name: '잿불 화산', g1: '#5e4a4c', g2: '#665052', sp: '#48383e', dirt: '#7c4a3a', stone: '#6e5a60', water: '#d8542a', edge: '#33201f', sky: '#200c0c', lava: true, flowers: ['#ff8a3a', '#ffc050'],
    leaf: ['#3a2a2e', '#4c363a', '#5e4448', '#725458'], trees: 0.03, rocks: 0.04, water_: 0.2, mons: ['imp', 'lavascorp', 'lavagolem'] },
  { name: '달빛 고목숲', g1: '#3a6078', g2: '#416880', sp: '#2c4c66', dirt: '#6a5e78', stone: '#7480a8', water: '#4a7ae0', edge: '#262440', sky: '#0c1024', flowers: ['#8af0f8', '#d8a8ff', '#ffffff'],
    leaf: ['#26387a', '#304a98', '#3e5eb8', '#5a7ad0'], trees: 0.09, rocks: 0.012, water_: 0.17, mons: ['moonwolf', 'moonwisp', 'treant'] },
  { name: '망령의 성채', g1: '#625e70', g2: '#6a6678', sp: '#4e4a5e', dirt: '#6e5450', stone: '#8c889c', water: '#4a2a4a', edge: '#2a2434', sky: '#100c18', flowers: ['#c03a5a', '#e0c070'],
    leaf: ['#3a3844', '#4a4856', '#5c5a68', '#706e7c'], trees: 0.045, rocks: 0.025, water_: 0.12, mons: ['guard', 'wraith', 'knight'] },
  { name: '얼음 협곡', g1: '#a8cce8', g2: '#b2d4ee', sp: '#8ab2d6', dirt: '#8aa0c4', stone: '#7aa0cc', water: '#3a7ac8', edge: '#38507c', sky: '#0e1830', flowers: ['#8ae4ff', '#c0b0ff'],
    leaf: ['#3a7aa8', '#5a9ac8', '#8ac8e8', '#d0f0ff'], trees: 0.05, rocks: 0.035, water_: 0.22, mons: ['icewolf', 'whelp', 'icegolem'] },
  { name: '용의 둥지', g1: '#6e4650', g2: '#764c56', sp: '#563640', dirt: '#8a5a48', stone: '#6a5678', water: '#e0482a', edge: '#2e1a26', sky: '#1a0a14', lava: true, flowers: ['#ff5a6a', '#ffb060'],
    leaf: ['#3a2434', '#4c3044', '#603e54', '#785068'], trees: 0.035, rocks: 0.035, water_: 0.18, mons: ['abyssimp', 'dragoon', 'drake'] },
  { name: '산호 해안', g1: '#e0cc98', g2: '#e8d4a2', sp: '#c8b07e', dirt: '#c8a878', stone: '#c89a90', water: '#3ab0d0', edge: '#8a6a50', sky: '#0e2a3a', flowers: ['#ff8a7a', '#ffffff', '#7ae0e0'],
    leaf: ['#2a7a5a', '#389468', '#4cae78', '#6ac88e'], trees: 0.04, rocks: 0.03, water_: 0.27, mons: ['crab', 'lampjelly', 'waveserp'] },
  { name: '모래 왕릉', g1: '#d0a860', g2: '#d8b26a', sp: '#b48c48', dirt: '#a87848', stone: '#b89868', water: '#4a8a9a', edge: '#6a4828', sky: '#24180e', flowers: ['#f0d060', '#4ac0b0'],
    leaf: ['#5a7a3a', '#6e9046', '#84a452', '#9ab862'], trees: 0.035, rocks: 0.04, water_: 0.1, mons: ['scarab', 'mummy', 'tombserp'] },
  { name: '하늘 절벽', g1: '#88b08a', g2: '#92ba92', sp: '#6e9a7a', dirt: '#a8a090', stone: '#a0a8b8', water: '#a8d8f8', edge: '#5a6a88', sky: '#3a5a8a', flowers: ['#ffffff', '#ffe070', '#8ab8ff'],
    leaf: ['#3a7a6a', '#4c9480', '#64ac94', '#84c8ac'], trees: 0.04, rocks: 0.045, water_: 0.24, mons: ['hawk', 'cloudwisp', 'cliffgarg'] },
  { name: '식인 정원', g1: '#4a7a3e', g2: '#528446', sp: '#3a6434', dirt: '#7a5a4a', stone: '#7a8068', water: '#7a3a7a', edge: '#33251e', sky: '#1a1020', flowers: ['#ff6aa0', '#ffd060', '#c080ff'],
    leaf: ['#2a5a2e', '#38703a', '#4a8848', '#64a45a'], trees: 0.1, rocks: 0.01, water_: 0.18, mons: ['pollen', 'thornbug', 'mawbloom'] },
  { name: '거인의 미궁', g1: '#7c7660', g2: '#847e68', sp: '#66604c', dirt: '#8a7454', stone: '#a09478', water: '#4a6a5a', edge: '#38301f', sky: '#16140c', flowers: ['#c0d060', '#e8e0c0'],
    leaf: ['#46542e', '#58683a', '#6c7e46', '#829656'], trees: 0.075, rocks: 0.04, water_: 0.1, mons: ['watcheye', 'mazegarg', 'bullman'] },
  { name: '태엽 공방', g1: '#6a5c54', g2: '#72645c', sp: '#564a44', dirt: '#94683c', stone: '#8a7a70', water: '#3a4a4e', edge: '#2e221c', sky: '#181008', flowers: ['#f0b850', '#7af0e0'],
    leaf: ['#5a4632', '#70583c', '#886c48', '#a48658'], trees: 0.06, rocks: 0.035, water_: 0.12, mons: ['gearspider', 'clockman', 'steamgolem'] },
  { name: '핏빛 사원', g1: '#6a3e42', g2: '#724448', sp: '#542e34', dirt: '#8a5a4e', stone: '#8a6468', water: '#a01a2a', edge: '#2e1418', sky: '#1c060a', lava: true, flowers: ['#ff4a5a', '#f0c080'],
    leaf: ['#4a1a22', '#62242e', '#7c303a', '#98404a'], trees: 0.055, rocks: 0.025, water_: 0.16, mons: ['gorebat', 'bloodlich', 'ogre'] },
  { name: '무너진 천공섬', g1: '#b0c4a8', g2: '#bacdb2', sp: '#94ac90', dirt: '#c8b88a', stone: '#d0ccc0', water: '#8ac0f0', edge: '#7a7488', sky: '#4a6aa8', flowers: ['#fff0a0', '#ffffff', '#a0c0ff'],
    leaf: ['#6a8a5a', '#80a26a', '#98ba7c', '#b4d094'], trees: 0.045, rocks: 0.04, water_: 0.26, mons: ['starhawk', 'skygolem', 'seraph'] },
  { name: '심해 궁전', g1: '#2e5a74', g2: '#34627c', sp: '#24485e', dirt: '#4a6a7a', stone: '#5a86a0', water: '#123a6a', edge: '#142838', sky: '#04101e', flowers: ['#6af0e0', '#b080ff', '#ff90b0'],
    leaf: ['#1a5a62', '#247078', '#328a8e', '#48a8a6'], trees: 0.06, rocks: 0.025, water_: 0.2, mons: ['deepjelly', 'pearlcrab', 'deeplizard'] },
  { name: '악몽의 서재', g1: '#4e4058', g2: '#564660', sp: '#3e3248', dirt: '#7a5840', stone: '#6e6078', water: '#2a2040', edge: '#221a2a', sky: '#0e0814', flowers: ['#f0d890', '#9a7aff'],
    leaf: ['#3e2a4a', '#50385e', '#644874', '#7c5c8e'], trees: 0.07, rocks: 0.02, water_: 0.12, mons: ['bookghost', 'nighteye', 'inklich'] },
  { name: '별무덤', g1: '#3a3c62', g2: '#40426a', sp: '#2e3052', dirt: '#5a4a72', stone: '#6a6a94', water: '#2a5ac8', edge: '#1a1a34', sky: '#060614', flowers: ['#ffe890', '#a0c0ff', '#ff9ac0'],
    leaf: ['#2a2a5a', '#383a72', '#4a4c8c', '#6264aa'], trees: 0.045, rocks: 0.04, water_: 0.16, mons: ['meteor', 'starknight', 'stardrake'] },
  { name: '세계의 끝', g1: '#3e2e44', g2: '#44334a', sp: '#302236', dirt: '#5e3850', stone: '#5a4a66', water: '#c02a7a', edge: '#180e1e', sky: '#0a0410', lava: true, flowers: ['#ff5a9a', '#c0a0ff'],
    leaf: ['#2e1a34', '#3e2646', '#50345a', '#684674'], trees: 0.045, rocks: 0.035, water_: 0.2, mons: ['fallen', 'voiddrake', 'doomogre'] },
];
export const regionOf = (stage) => REGIONS[Math.floor((stage - 1) / 5) % REGIONS.length];
export const monsOf = (stage) => { const n = (stage - 1) % 5; return regionOf(stage).mons.slice(0, n < 1 ? 1 : n < 3 ? 2 : 3); };   // 이 단계에 나오는 몬스터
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
    warrior: [['낡은 검', 1, 4, 150], ['강철 검', 8, 12, 900], ['기사의 대검', 16, 26, 3500]],
    thief: [['녹슨 단검', 1, 4, 150], ['강철 단검', 8, 11, 900], ['그림자 칼날', 16, 24, 3500]],
    mage: [['나무 지팡이', 1, 5, 150], ['수정 지팡이', 8, 14, 900], ['별빛 지팡이', 16, 30, 3500]],
    cleric: [['나무 철퇴', 1, 4, 150], ['은 철퇴', 8, 11, 900], ['새벽의 철퇴', 16, 23, 3500]],
  },
  // 2차 전직 뒤에는 위 목록 대신 직업 무기를 판다. 순서는 CLASSES의 jobs와 같다
  jobWeapon: {
    warrior: [[['파수꾼의 검과 방패', 20, 28, 6000], ['성문지기의 검과 방패', 28, 38, 12000]], [['핏빛 양손대검', 20, 36, 6000], ['산을 가르는 양손대검', 28, 49, 12000]]],
    thief: [[['그믐 쌍단검', 20, 28, 6000], ['까마귀 쌍단검', 28, 38, 12000]], [['사냥꾼의 활', 20, 28, 6000], ['매깃 장궁', 28, 38, 12000]]],
    mage: [[['불씨 지팡이', 20, 35, 6000], ['폭풍눈 지팡이', 28, 47, 12000]], [['금 간 해골 지팡이', 20, 35, 6000], ['속삭이는 해골 지팡이', 28, 47, 12000]]],
    cleric: [[['순례자의 홀', 20, 27, 6000], ['은종 홀', 28, 37, 12000]], [['수련 기사의 망치와 방패', 20, 27, 6000], ['백은 망치와 방패', 28, 37, 12000]]],
  },
  armor: [['천 옷', 1, 2, 20, 120], ['가죽 갑옷', 8, 6, 60, 800], ['사슬 갑옷', 16, 13, 140, 3200]],
  use: {
    hp: { name: '체력 물약', desc: '체력 40% 회복', price: 15 },
    mp: { name: '마나 물약', desc: '마나 40% 회복', price: 15 },
    atkS: { name: '힘의 주문서', desc: '60초 동안 공격력 20% 상승', price: 80, buff: { atk: 0.2 } },
    defS: { name: '수호의 주문서', desc: '60초 동안 방어력 40% 상승', price: 80, buff: { def: 0.4 } },
  },
};

/* ===== 장비 등급, 보스, 드롭 ===== */
// mul: 기본 수치 배율, opts: 추가 옵션 개수, sell: 판매가 배율
export const GRADES = [
  { id: 'normal', name: 'Normal', col: '#cfc9ba', mul: 1, opts: 0, sell: 1, pre: '평범한' },
  { id: 'rare', name: 'Rare', col: '#5fb0ff', mul: 1.15, opts: 1, sell: 2, pre: '빛나는' },
  { id: 'epic', name: 'Epic', col: '#bd84ff', mul: 1.3, opts: 2, sell: 4, pre: '영웅의' },
  { id: 'elite', name: 'Elite', col: '#3fe0a8', mul: 1.5, opts: 3, sell: 8, pre: '맹세의' },
  { id: 'legendary', name: 'Legendary', col: '#ffae3a', mul: 1.7, opts: 4, sell: 20 },   // 이름 앞에 보스의 이름표가 붙는다
  { id: 'mythic', name: 'Mythic', col: '#ff4f7a', mul: 2, opts: 5, sell: 60 },           // 직업별 고유 이름과 전용 이펙트
];
export const MYTHIC = 5;
// 장비 기본 수치(Normal 기준). 상점 장비와 비슷한 선에 맞춘다.
export const GEAR = {
  weapon: { base: (lv) => ({ atk: 3 + 1.4 * lv }), k: { warrior: 1, thief: 0.93, mage: 1.15, cleric: 0.9 } },
  armor: { base: (lv) => ({ def: 1.5 + 0.7 * lv, hp: 12 + 8 * lv }) },
  acc: { base: (lv) => ({ hp: 6 + 4 * lv, mp: 4 + 2 * lv }) },   // 장신구: 기본 수치는 작고 옵션이 중심이다
  sell: (lv) => 10 + 4 * lv,
  bagMax: 30,
};
export const GEAR_NAME = {
  warrior: { weapon: '대검', armor: '판금 갑옷', myth: ['여명을 가른 대검', '무너지지 않는 성벽', '맹세를 새긴 반지'] },
  thief: { weapon: '단검', armor: '가죽 갑옷', myth: ['달 없는 밤의 송곳니', '그늘을 입은 자', '이름 없는 왕의 귀걸이'] },
  mage: { weapon: '지팡이', armor: '로브', myth: ['별의 심장', '일곱 하늘의 로브', '멈춘 시간의 고리'] },
  cleric: { weapon: '철퇴', armor: '제의', myth: ['첫 기도의 종', '꺼지지 않는 성의', '새벽별 목걸이'] },
};
export const ACC_NAME = ['반지', '목걸이', '팔찌', '귀걸이'];
// 2차 직업의 무기 종류(CLASSES의 jobs와 같은 순서). 전직하면 갖고 있던 무기도 이 종류로 바뀌고, 그 뒤로는 이 무기만 나온다.
// k: 공격력 배율, mods: 등급과 상관없이 늘 붙는 고유 성능, myth: Mythic 이름
export const JOB_WEAPON = {
  warrior: [
    { name: '검과 방패', myth: '무너지지 않는 맹세', k: 0.92, mods: [['def', 'pct', 0.3]] },
    { name: '양손대검', myth: '여명을 삼킨 대검', k: 1.18, mods: [['aspd', 'pct', 0.08]] },
  ],
  thief: [
    { name: '쌍단검', myth: '달 없는 밤의 쌍둥이', k: 1, mods: [['cdmg', 'flat', 0.12]] },
    { name: '활', myth: '바람보다 먼저 닿는 활', k: 1, mods: [['range', 'flat', 0.4]] },
  ],
  mage: [
    { name: '원소 지팡이', myth: '세 폭풍의 심장', k: 1, mods: [['sdmg', 'flat', 0.08]] },
    { name: '해골 지팡이', myth: '마지막 왕의 두개골', k: 1, mods: [['dotUp', 'flat', 0.2]] },
  ],
  cleric: [
    { name: '홀', myth: '첫 기도의 홀', k: 1, mods: [['heal', 'pct', 0.12]] },
    { name: '망치와 방패', myth: '새벽을 여는 망치', k: 1, mods: [['def', 'pct', 0.2]] },
  ],
};
// 추가 옵션: [수치 이름, 표시, 최소, 최대, 방식]. 같은 옵션은 한 장비에 한 번만 붙는다.
export const OPTS = [
  ['atk', '공격력', 0.03, 0.06, 'pct'], ['def', '방어력', 0.04, 0.09, 'pct'], ['hp', '최대 체력', 0.04, 0.08, 'pct'],
  ['mp', '최대 마나', 0.05, 0.12, 'pct'], ['crit', '치명타 확률', 0.01, 0.03, 'flat'], ['aspd', '공격 간격', -0.05, -0.02, 'pct'],
];
// 장신구 옵션. 치명타 확률과 공격 간격은 다른 장비와 같은 수치를 쓴다
export const ACC_OPTS = [
  ...OPTS.filter(o => o[0] === 'crit' || o[0] === 'aspd'),
  ['cdmg', '치명타 피해', 0.05, 0.1, 'flat'], ['sdmg', '스킬 피해', 0.03, 0.06, 'flat'], ['cdr', '재사용 시간 감소', 0.02, 0.04, 'flat'],
  ['mpr', '마나 회복', 0.08, 0.15, 'pct'], ['gold', '골드 획득', 0.08, 0.15, 'flat'], ['exp', '경험치 획득', 0.05, 0.1, 'flat'],
];
// 무기 특수 효과. 옵션 개수는 GRADES.opts대로 등급마다 하나씩 늘고, 무기는 첫 옵션(basic개)만 기본 옵션, 나머지는 특수 효과다.
// 그래서 Epic 1개, Elite 2개, Legendary 3개, Mythic 4개. k: 등급별 세기 배율(Normal → Mythic)
//  mod  : 능력치로 더한다 / proc: 공격이나 스킬이 맞을 때 값(확률)만큼 발동한다. gap초에 한 번까지만
//  score: 장비 비교 점수에 반영하는 비중
export const SPECIAL = { basic: 1, k: [0, 0, 1, 1.1, 1.2, 1.4], gap: 0.5 };
export const EFFECTS = {
  ls: { name: '흡혈', lo: 0.02, hi: 0.03, mod: true, score: 2.5, text: '준 피해의 #만큼 체력 회복' },
  cdmg: { name: '치명', lo: 0.2, hi: 0.3, mod: true, score: 0.25, text: '치명타 피해 +#' },
  sdmg: { name: '마력', lo: 0.1, hi: 0.15, mod: true, score: 0.5, text: '스킬 피해 +#' },
  cdr: { name: '신속', lo: 0.05, hi: 0.08, mod: true, score: 0.6, text: '스킬 재사용 시간 −#' },
  bolt: { name: '번개', lo: 0.1, hi: 0.15, proc: true, mul: 0.8, hits: 3, r: 3, col: '#fff27a', score: 0.7, text: '# 확률로 적 3명에게 번개, 80% 피해' },
  burn: { name: '화염', lo: 0.12, hi: 0.18, proc: true, mul: 0.3, dur: 3, col: '#ff8a3a', score: 0.6, text: '# 확률로 3초 동안 불태워 매초 30% 피해' },
  frost: { name: '서리', lo: 0.1, hi: 0.15, proc: true, dur: 2, col: '#bfe8ff', score: 0.4, text: '# 확률로 2초 동안 느리게 만듦' },
};
export const DROP_SLOT = { weapon: 0.4, armor: 0.35, acc: 0.25 };   // 떨어지는 장비의 부위 비율
// 드롭: chance 확률로 하나가 나오고, 등급은 weights 비율(Normal → Mythic)로 정한다.
export const DROPS = {
  mini: { chance: 0.3, weights: [50, 33, 13, 3.4, 0.5, 0.1] },   // 매 단계 두목
  boss: { chance: 0.75, weights: [0, 58, 27, 11, 3.4, 0.6] },    // 5단계마다 나오는 지역 보스
};
export const BOSS_EVERY = 5;
// 두목·보스 배율. hit: 근접 공격이 닿는 거리(칸), size: 그림 크기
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
export const artOf = (stage) => { const R = regionOf(stage), B = bossOf(stage); return ['map:' + REGIONS.indexOf(R), ...R.mons.flatMap(k => ['mon:' + MONSTERS[k].art, `mon:${MONSTERS[k].art}:mini`]), `mon:${B.art || MONSTERS[B.kind].art}:boss`]; };
export const isBossStage = (stage) => stage % BOSS_EVERY === 0;
export const bossOf = (stage) => { const B = BOSSES[Math.floor((stage - 1) / 5) % BOSSES.length]; return { ...B, name: lapName(B.name, stage) }; };
