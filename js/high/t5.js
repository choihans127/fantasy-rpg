// 5차 전직(160레벨). 갈래마다 { tier: js/data.js의 갈래 next에 이어 붙일 한 차수, icons: 스킬 아이콘 }. 형식은 js/data.js와 js/icons.js와 같다
// 효과 그림은 js/fine/t5a.js와 t5b.js, 모습은 tools/sprites/cast.mjs와 tools/sprites/jobs/에 있다. 다른 모듈을 불러오지 않는 자료 파일로 둔다

// 직업 id → [첫째 갈래, 둘째 갈래]
export const tiers = {
  warrior: [
    { name: '각성 철옹성', role: '방어 · 하늘 성', desc: '구름 위에 성을 세우고, 그 성을 통째로 내려 싸움을 끝낸다.', fx: '#c8f0ff',
      bonus: [['hp', 'pct', 0.1], ['def', 'pct', 0.12], ['atk', 'pct', 0.04]],
      skills: [
        { name: '하늘 닻', lv: 160, cd: 12, mp: 36, desc: '구름을 뚫고 떨어진 닻이 주변 {pull}칸의 적까지 끌어모아 {mul}% 피해, {stun}초 기절, {taunt}초 동안 자신을 노리게 함', pose: 'down', fx: { type: 'aoe', at: 'target', r: 2.2, pull: 4.2, mul: 5.6, stun: 1, taunt: 12 }, up: [{ vuln: 0.14, vulnT: 5, ail: 'crush' }, { stun: 0.5 }] },
        { name: '구름 성벽', lv: 168, cd: 12, mp: 42, desc: '주변에 솟은 구름 벽이 {mul}% 피해를 {n}번 주고 {slow}초 동안 느려지게 함', pose: 'raise', fx: { type: 'aoe', at: 'self', r: 2.9, mul: 1.5, n: 4, gap: 0.35, slow: 3 }, up: [{ n: 1 }, { guard: 0.25, guardT: 8 }], link: [{ mul: 0.4 }, { stun: 0.7 }] },
        { name: '내려앉는 성', lv: 180, cd: 14, mp: 54, desc: '하늘의 성이 내려앉아 넓은 주변에 {mul}% 피해, {taunt}초 동안 자신을 노리게 함', pose: 'down', fx: { type: 'aoe', at: 'self', r: 3.6, mul: 8, taunt: 12 }, up: [{ r: 0.3 }, { vuln: 0.14, vulnT: 5, ail: 'crush' }], link: [{ mul: 0.5 }, { guard: 0.4, guardT: 8 }] },
      ],
      passives: [
        { name: '하늘 성벽', lv: 160, mods: [['hp', 'pct', 0.04], ['def', 'pct', 0.03]] },
        { name: '구름 갑옷', lv: 165, mods: [['thorns', 'flat', 0.1], ['regen', 'flat', 0.001]] },
        { name: '떠받치는 하늘', lv: 172, mods: [['cAfter', 0.7]] },
      ] },
    { name: '각성 수라', role: '광역 · 피바다', desc: '흘린 피가 바다가 되고, 그 바다가 적을 삼킨다.', fx: '#ff2a4a',
      bonus: [['atk', 'pct', 0.05], ['ls', 'flat', 0.02], ['hp', 'pct', 0.06]],
      skills: [
        { name: '피의 해일', lv: 160, cd: 12, mp: 30, desc: '말려 들어온 핏빛 파도가 범위를 덮쳐 {mul}% 피해, {dotT}초 동안 초당 {dot}% 출혈', pose: 'up', fx: { ail: 'bleed', type: 'aoe', at: 'target', r: 2.4, mul: 5.8, dot: 0.5, dotT: 4 }, up: [{ vuln: 0.14, vulnT: 5, ail: 'break' }, { dot: 0.3, ail: 'bleed' }] },
        { name: '피상어 떼', lv: 168, cd: 12, mp: 24, desc: '핏물에서 뛰어오르는 상어 떼가 주변에 {mul}% 피해를 {n}번 준다', pose: 'raise', fx: { type: 'aoe', at: 'self', r: 2.9, mul: 1.35, n: 5, gap: 0.3, blood: 0.08, bloodUp: 0.3 }, up: [{ n: 1 }, { dot: 0.5, dotT: 4, ail: 'bleed' }], link: [{ mul: 0.4 }, { ls: 0.03 }] },
        { name: '바다 삼키기', lv: 180, cd: 14, mp: 32, desc: '피바다에서 솟은 아가리가 넓은 주변에 {mul}% 피해', pose: 'raise', fx: { type: 'aoe', at: 'self', r: 3.6, mul: 8.6, blood: 0.12, bloodUp: 0.4 }, up: [{ crit: 0.15 }, { dot: 0.5, dotT: 4, ail: 'bleed' }], link: [{ mul: 0.5 }, { ls: 0.05 }] },
      ],
      passives: [
        { name: '마르지 않는 피', lv: 160, mods: [['atk', 'pct', 0.03]] },
        { name: '굳은 핏비늘', lv: 165, mods: [['ls', 'flat', 0.008], ['def', 'pct', 0.03]] },
        { name: '밀려오는 파도', lv: 172, mods: [['cExec']] },
      ] },
  ],
  thief: [
    { name: '각성 무영', role: '치명타 · 죽음', desc: '이름을 버린 그림자. 부르는 소리가 들리면 이미 늦었다.', fx: '#c8b8ff',
      bonus: [['crit', 'flat', 0.02], ['cdmg', 'flat', 0.06], ['hp', 'pct', 0.08]],
      skills: [
        { name: '이름 지우기', lv: 160, cd: 11, mp: 36, desc: '적 곁으로 파고들어 큰 낫으로 비석째 베어 {mul}% 피해, 치명타 확률 +{crit}%', pose: 'up', fx: { type: 'dash', mul: 6.6, crit: 0.3 }, up: [{ vuln: 0.14, vulnT: 5, ail: 'weakp' }, { weak: 0.07, weakT: 5, ail: 'fear' }] },
        { name: '천 겹 그림자', lv: 168, cd: 12, mp: 44, desc: '갈라진 그림자들이 {mul}% 피해로 {n}번 연속 공격', pose: 'flurry', fx: { type: 'hit', mul: 1.15, n: 9 }, up: [{ n: 1 }, { dot: 0.5, dotT: 4, ail: 'bleed' }], link: [{ n: 2 }, { crit: 0.2 }] },
        { name: '마지막 숨', lv: 180, cd: 14, mp: 56, desc: '사신이 나타나 큰 낫을 휘둘러 대상 주변에 {mul}% 피해, 치명타 확률 +{crit}%', pose: 'raise', fx: { type: 'aoe', at: 'target', r: 2.3, mul: 8.2, crit: 0.2 }, up: [{ r: 0.3 }, { dot: 0.5, dotT: 4, ail: 'curse' }], link: [{ mul: 0.5 }, { crit: 0.3 }] },
      ],
      passives: [
        { name: '이름 없는 칼', lv: 160, mods: [['crit', 'flat', 0.01], ['cdmg', 'flat', 0.02]] },
        { name: '잊힌 발자국', lv: 165, mods: [['dodge', 'flat', 0.01], ['hp', 'pct', 0.02]] },
        { name: '끝없는 밤길', lv: 172, mods: [['cExec', 1.8]] },
      ] },
    { name: '각성 천랑', role: '원거리 · 늑대 떼', desc: '하늘의 늑대와 함께 달리며 밤하늘째로 사냥감을 몬다.', fx: '#8ac8ff',
      bonus: [['atk', 'pct', 0.05], ['crit', 'flat', 0.02], ['hp', 'pct', 0.08]],
      skills: [
        { name: '천랑 화살', lv: 160, cd: 11, mp: 36, desc: '하늘의 늑대가 깃든 화살을 쏘아 {mul}% 피해, {stun}초 기절', pose: 'point', fx: { type: 'proj', mul: 6.4, stun: 0.7 }, up: [{ vuln: 0.14, vulnT: 5, ail: 'break' }, { dot: 0.5, dotT: 4, ail: 'bleed' }] },
        { name: '무리 사냥', lv: 168, cd: 12, mp: 44, desc: '늑대 떼가 최대 {n}명을 차례로 물어 {mul}% 피해', pose: 'raise', fx: { type: 'chain', n: 7, mul: 5.3 }, up: [{ n: 2 }, { dot: 0.5, dotT: 4, ail: 'bleed' }], link: [{ mul: 0.4 }, { dot: 0.5, dotT: 4 }] },
        { name: '밤하늘 몰이', lv: 180, cd: 14, mp: 56, desc: '넓은 범위에 별과 늑대가 {mul}% 피해로 {n}번 쏟아진다', pose: 'up', fx: { type: 'aoe', at: 'target', r: 2.9, mul: 1.2, n: 7, gap: 0.25 }, up: [{ r: 0.3 }, { vuln: 0.14, vulnT: 5, ail: 'brand' }], link: [{ mul: 0.5 }, { stun: 0.5 }] },
      ],
      passives: [
        { name: '늑대의 눈', lv: 160, mods: [['crit', 'flat', 0.01], ['range', 'flat', 0.08]] },
        { name: '겨울 가죽', lv: 165, mods: [['atk', 'pct', 0.02], ['hp', 'pct', 0.02]] },
        { name: '이어지는 울음', lv: 172, mods: [['cCrit']] },
      ] },
  ],
  mage: [
    { name: '각성 대마도사', role: '광역 · 뒤섞인 원소', desc: '원소가 나뉘기 전의 힘을 꺼내 세상의 순서를 뒤섞는다.', fx: '#ff9af0',
      bonus: [['atk', 'pct', 0.05], ['sdmg', 'flat', 0.04], ['mp', 'pct', 0.1]],
      skills: [
        { name: '푸른 냉기', lv: 160, cd: 11, mp: 54, desc: '땅에서 푸른 냉기와 얼음이 솟구쳐 범위에 {mul}% 피해, {dotT}초 동안 초당 {dot}% 동상', pose: 'point', fx: { ail: 'frost', el: 'ice', type: 'aoe', at: 'target', proj: true, r: 2.2, mul: 5.2, dot: 0.6, dotT: 4, col: '#7ad8ff' }, up: [{ r: 0.3 }, { stun: 1, ail: 'freeze' }] },
        { name: '뇌우 감옥', lv: 168, cd: 12, mp: 62, desc: '번개 창살에 가둬 범위에 {mul}% 피해를 {n}번 준다', pose: 'down', fx: { el: 'bolt', type: 'aoe', at: 'target', r: 2.6, mul: 1.1, n: 5, gap: 0.3, col: '#c8a8ff' }, up: [{ n: 1 }, { stun: 0.7, ail: 'shock' }], link: [{ vuln: 0.2, vulnT: 6 }, { slow: 2 }] },
        { name: '빛의 무덤', lv: 180, cd: 14, mp: 74, desc: '빛을 삼키는 구멍이 열려 주변 {pull}칸의 적까지 끌어모은 뒤 터져 넓은 범위에 {mul}% 피해', pose: 'raise', fx: { el: 'star', type: 'aoe', at: 'target', r: 3.1, pull: 4.5, mul: 8, col: '#ff9af0' }, up: [{ crit: 0.15 }, { vuln: 0.14, vulnT: 5, ail: 'crush' }], link: [{ mul: 0.5 }, { dot: 0.6, dotT: 4 }] },
      ],
      passives: [
        { name: '뒤섞인 이치', lv: 160, mods: [['sdmg', 'flat', 0.04]] },
        { name: '끝없는 샘', lv: 165, mods: [['mp', 'pct', 0.04], ['mpr', 'pct', 0.05]] },
        { name: '꼬리 무는 혼돈', lv: 172, mods: [['cWide', 1.5]] },
      ] },
    { name: '각성 정령왕', role: '소환 · 세계수', desc: '모든 정령이 돌아가는 나무를 지키며, 그 뿌리를 어디든 내린다.', fx: '#a8ff8a',
      bonus: [['atk', 'pct', 0.05], ['hp', 'pct', 0.08], ['pet', 'flat', 0.06]],
      skills: [
        { name: '세계수의 씨앗', lv: 160, cd: 11, mp: 54, desc: '씨앗이 깨지며 꽃과 덩굴이 피어나 범위에 {mul}% 피해, {slow}초 동안 느려짐', pose: 'point', fx: { type: 'aoe', at: 'target', proj: true, r: 2.2, mul: 5, slow: 3, col: '#c8f06a' }, up: [{ vuln: 0.14, vulnT: 5, ail: 'crack' }, { stun: 0.7, ail: 'bind' }] },
        { name: '네 계절의 춤', lv: 168, cd: 12, mp: 62, desc: '봄, 여름, 가을, 겨울이 차례로 지나며 범위에 {mul}% 피해를 {n}번 준다', pose: 'spin', fx: { type: 'aoe', at: 'target', r: 2.7, mul: 1.6, n: 4, gap: 0.4, col: '#a8ff8a' }, up: [{ r: 0.3 }, { stun: 0.7, ail: 'freeze' }], link: [{ mul: 0.65 }, { ls: 0.03 }] },
        { name: '세계수 강림', lv: 180, cd: 14, mp: 74, desc: '하늘까지 닿는 나무가 솟아 넓은 범위에 {mul}% 피해, {dotT}초 동안 초당 {dot}% 피해', pose: 'raise', fx: { type: 'aoe', at: 'target', r: 3.2, mul: 6.8, dot: 0.6, dotT: 5, col: '#a8ff8a' }, up: [{ r: 0.3 }, { vuln: 0.15, vulnT: 6, ail: 'crush' }], link: [{ mul: 0.75 }, { dotT: 3 }] },
      ],
      passives: [
        { name: '나무의 기억', lv: 160, mods: [['atk', 'pct', 0.02], ['pet', 'flat', 0.02]] },
        { name: '천 년 껍질', lv: 165, mods: [['hp', 'pct', 0.03], ['def', 'pct', 0.04]] },
        { name: '돌아오는 새싹', lv: 172, mods: [['cAfter']] },
      ] },
  ],
  cleric: [
    { name: '각성 성자', role: '치유 · 대성당', desc: '서 있는 자리가 곧 하늘의 성당이 된다.', fx: '#f0f4ff',
      bonus: [['heal', 'pct', 0.1], ['atk', 'pct', 0.06], ['mp', 'pct', 0.1]],
      skills: [
        { name: '하늘 종', lv: 160, cd: 11, mp: 50, desc: '큰 종이 떨어져 범위에 {mul}% 피해, {stun}초 기절', pose: 'down', fx: { type: 'aoe', at: 'target', r: 2.2, mul: 5.8, stun: 0.7, col: '#ffe8a8' }, up: [{ vuln: 0.14, vulnT: 5, ail: 'break' }, { weak: 0.07, weakT: 5, ail: 'deaf' }] },
        { name: '깃털 비', lv: 168, cd: 12, mp: 58, desc: '빛나는 깃털이 범위에 {n}번 내려 {mul}% 피해, 쓰면 최대 체력의 {pct}% 회복', pose: 'raise', fx: { type: 'aoe', at: 'target', r: 2.7, mul: 1.45, n: 4, gap: 0.35, pct: 0.1, col: '#e0ecff' }, up: [{ n: 1 }, { pct: 0.05 }], link: [{ mul: 0.4 }, { pct: 0.1 }] },
        { name: '장미창의 빛', lv: 180, cd: 14, mp: 70, desc: '대성당의 창으로 쏟아진 빛이 넓은 범위에 {mul}% 피해, {stun}초 기절', pose: 'raise', fx: { type: 'aoe', at: 'target', r: 3.2, mul: 8, stun: 1, col: '#ffffff' }, up: [{ r: 0.3 }, { dot: 0.5, dotT: 4, ail: 'holy' }], link: [{ mul: 0.5 }, { guard: 0.35, guardT: 8 }] },
      ],
      passives: [
        { name: '하늘의 강론', lv: 160, mods: [['heal', 'pct', 0.05], ['atk', 'pct', 0.02]] },
        { name: '은빛 향로', lv: 165, mods: [['mpr', 'pct', 0.06], ['hp', 'pct', 0.02]] },
        { name: '울려 퍼지는 종소리', lv: 172, mods: [['cWide']] },
      ] },
    { name: '각성 대행자', role: '근접 · 지지 않는 빛', desc: '밤이 오지 않는 땅의 기사. 그가 선 곳에는 그림자가 없다.', fx: '#fff0d0',
      bonus: [['atk', 'pct', 0.05], ['hp', 'pct', 0.08], ['def', 'pct', 0.08]],
      skills: [
        { name: '백야 돌격', lv: 160, cd: 11, mp: 44, desc: '빛의 창을 앞세워 {mul}% 피해, {stun}초 기절, {taunt}초 동안 자신을 노리게 함', pose: 'point', fx: { type: 'dash', mul: 6.6, stun: 1, taunt: 12 }, up: [{ stun: 0.5 }, { weak: 0.07, weakT: 5, ail: 'blind' }] },
        { name: '열두 검의 원', lv: 168, cd: 12, mp: 50, desc: '둘레를 도는 열두 검이 주변에 {mul}% 피해를 {n}번 준다', pose: 'raise', fx: { type: 'aoe', at: 'self', r: 2.9, mul: 1.25, n: 5, gap: 0.35 }, up: [{ n: 1 }, { dot: 0.5, dotT: 4, ail: 'bleed' }], link: [{ mul: 0.4 }, { pct: 0.1 }] },
        { name: '해의 수레바퀴', lv: 180, cd: 14, mp: 62, desc: '빛의 바퀴가 굴러 주변 모든 적에게 {mul}% 피해, {stun}초 기절, {taunt}초 동안 자신을 노리게 함', pose: 'spin', fx: { type: 'aoe', at: 'self', r: 3.4, mul: 8, stun: 1, taunt: 12 }, up: [{ r: 0.3 }, { dot: 0.5, dotT: 4, ail: 'burn' }], link: [{ mul: 0.5 }, { vuln: 0.15, vulnT: 6 }] },
      ],
      passives: [
        { name: '백야의 검', lv: 160, mods: [['atk', 'pct', 0.03]] },
        { name: '하얀 갑주', lv: 165, mods: [['def', 'pct', 0.04], ['hp', 'pct', 0.02]] },
        { name: '잠들지 않는 빛', lv: 172, mods: [['cFull']] },
      ] },
  ],
  fighter: [
    { name: '각성 권성', role: '연타 · 하늘 깨기', desc: '주먹이 하늘에 닿아, 마침내 하늘에 금이 간다.', fx: '#ffb040',
      bonus: [['atk', 'pct', 0.04], ['crit', 'flat', 0.02], ['hp', 'pct', 0.08]],
      skills: [
        { name: '하늘 밟기', lv: 160, cd: 11, mp: 36, desc: '허공을 딛고 올라 발끝으로 내리찍어 {mul}% 피해, {stun}초 기절', pose: 'stomp', fx: { type: 'dash', mul: 5.8, stun: 1 }, up: [{ crit: 0.15 }, { vuln: 0.14, vulnT: 5, ail: 'crush' }] },
        { name: '만 번의 주먹', lv: 168, cd: 12, mp: 44, desc: '등 뒤에 펼쳐진 수많은 금빛 주먹으로 {mul}% 피해로 {n}번 연속 공격', pose: 'flurry', fx: { type: 'hit', mul: 0.9, n: 9 }, up: [{ n: 1 }, { dot: 0.5, dotT: 4, ail: 'wound' }], link: [{ n: 2 }, { crit: 0.2 }] },
        { name: '하늘 깨기', lv: 180, cd: 14, mp: 56, desc: '하늘을 유리처럼 깨뜨리는 주먹으로 대상 주변에 {mul}% 피해. 쌓인 연타를 모두 써서 하나마다 피해 +{burst}%', pose: 'up', fx: { type: 'aoe', at: 'target', r: 2.3, mul: 4.7, burst: 0.04 }, up: [{ burst: 0.02 }, { vuln: 0.14, vulnT: 5, ail: 'crack' }], link: [{ mul: 0.4 }, { stun: 1 }] },
      ],
      passives: [
        { name: '성자의 주먹', lv: 160, mods: [['atk', 'pct', 0.03]] },
        { name: '부서지지 않는 뼈', lv: 165, mods: [['hp', 'pct', 0.02], ['ls', 'flat', 0.003]] },
        { name: '숨 쉴 틈 없이', lv: 172, mods: [['cCrit']] },
      ] },
    { name: '각성 선인', role: '원거리 · 음양', desc: '밝음과 어둠을 두 손에 쥐고 하나의 원으로 돌린다.', fx: '#c8fff0',
      bonus: [['atk', 'pct', 0.05], ['heal', 'pct', 0.08], ['hp', 'pct', 0.08]],
      skills: [
        { name: '음양탄', lv: 160, cd: 11, mp: 36, desc: '두 기운을 꼬아 쏘아 {mul}% 피해, {stun}초 기절', pose: 'point', fx: { type: 'proj', mul: 6.4, stun: 0.7 }, up: [{ vuln: 0.14, vulnT: 5, ail: 'break' }, { dot: 0.5, dotT: 4, ail: 'wound' }] },
        { name: '여덟 갈래', lv: 168, cd: 12, mp: 44, desc: '여덟 갈래의 기운이 최대 {n}명에게 번져 {mul}% 피해', pose: 'point', fx: { type: 'chain', n: 7, mul: 5.2 }, up: [{ n: 1 }, { dot: 0.5, dotT: 4, ail: 'wound' }], link: [{ mul: 0.4 }, { ls: 0.05 }] },
        { name: '태극의 원', lv: 180, cd: 14, mp: 56, desc: '커다란 태극이 떠서 돌며 체력을 {pct}% 회복하고 넓은 범위에 {mul}% 피해를 {n}번 준다', pose: 'raise', fx: { type: 'aoe', at: 'target', r: 2.9, mul: 1.25, n: 7, gap: 0.25, pct: 0.07 }, up: [{ r: 0.3 }, { weak: 0.07, weakT: 5, ail: 'seal' }], link: [{ mul: 0.5 }, { pct: 0.05 }] },
      ],
      passives: [
        { name: '두 기운', lv: 160, mods: [['atk', 'pct', 0.03]] },
        { name: '신선의 몸', lv: 165, mods: [['heal', 'pct', 0.03], ['hp', 'pct', 0.02]] },
        { name: '돌고 도는 원', lv: 172, mods: [['cHaste', 1.4]] },
      ] },
  ],
  painter: [
    { name: '각성 화백', role: '광역 · 꿈속 그림', desc: '꿈을 그리면 꿈이 걸어 나오고, 현실은 그림 속에 갇힌다.', fx: '#ff9ae8',
      bonus: [['atk', 'pct', 0.05], ['paint', 'flat', 0.1], ['hp', 'pct', 0.07]],
      skills: [
        { name: '꿈의 문', lv: 160, cd: 11, mp: 44, desc: '그림틀이 열려 주변 {pull}칸의 적까지 끌어모아 {mul}% 피해, {stun}초 수면, 색 {paint}번 쌓임', pose: 'raise', fx: { ail: 'sleep', type: 'aoe', at: 'target', r: 2.4, pull: 4.4, mul: 5, stun: 0.8, paint: 2 }, up: [{ r: 0.3 }, { stun: 0.5, ail: 'sleep' }] },
        { name: '종이 나비', lv: 168, cd: 12, mp: 50, desc: '종이로 접은 나비가 범위에 {n}번 날아들어 {mul}% 피해, 한 번마다 색 {paint}번 쌓임', pose: 'up', fx: { type: 'aoe', at: 'target', r: 2.7, mul: 1, n: 7, gap: 0.24, paint: 1 }, up: [{ n: 1 }, { dot: 0.5, dotT: 4, ail: 'bleed' }], link: [{ mul: 0.4 }, { dot: 0.5, dotT: 4 }] },
        { name: '뒤집힌 풍경', lv: 180, cd: 14, mp: 62, desc: '하늘에 거꾸로 매달린 산이 떨어져 넓은 범위에 {mul}% 피해, 색 {paint}번 쌓임', pose: 'down', fx: { type: 'aoe', at: 'target', r: 3.1, mul: 7.6, paint: 3 }, up: [{ crit: 0.15 }, { vuln: 0.14, vulnT: 5, ail: 'crush' }], link: [{ mul: 0.5 }, { stun: 0.7 }] },
      ],
      passives: [
        { name: '꿈꾸는 붓', lv: 160, mods: [['paint', 'flat', 0.06], ['mpr', 'pct', 0.04]] },
        { name: '구름 물감', lv: 165, mods: [['hp', 'pct', 0.03], ['atk', 'pct', 0.02]] },
        { name: '깨지 않는 꿈', lv: 172, mods: [['cWide']] },
      ] },
    { name: '각성 화룡점정', role: '단일 · 봉황', desc: '먹 한 방울에서 불새가 깨어나 종이 밖으로 날아오른다.', fx: '#ff8a5a',
      bonus: [['atk', 'pct', 0.05], ['cdmg', 'flat', 0.05], ['hp', 'pct', 0.08]],
      skills: [
        { name: '먹두루미', lv: 160, cd: 11, mp: 40, desc: '먹으로 그린 두루미가 내리꽂혀 {mul}% 피해, {stun}초 기절, 색 {paint}번 쌓임', pose: 'up', fx: { type: 'proj', mul: 6.2, stun: 0.8, paint: 2 }, up: [{ vuln: 0.14, vulnT: 5, ail: 'break' }, { dot: 0.5, dotT: 4, ail: 'bleed' }] },
        { name: '천 글자', lv: 168, cd: 12, mp: 46, desc: '허공에 쓴 글자가 {mul}% 피해로 {n}번 연속 공격, 한 번마다 색 {paint}번 쌓임', pose: 'flurry', fx: { type: 'hit', mul: 1, n: 9, paint: 1 }, up: [{ n: 1 }, { dot: 0.5, dotT: 4, ail: 'ink' }], link: [{ n: 2 }, { crit: 0.2 }] },
        { name: '봉황 그리기', lv: 180, cd: 14, mp: 58, desc: '불새가 날아올라 대상 주변에 {mul}% 피해, 그 뒤 {petT}초 동안 곁에서 함께 싸움', pose: 'up', fx: { type: 'aoe', at: 'target', r: 2.3, mul: 7.2, paint: 2, pet: 'inkphoenix', petT: 8, petK: 0.13 }, up: [{ petT: 2 }, { dot: 0.5, dotT: 4, ail: 'burn' }], link: [{ mul: 0.5 }, { crit: 0.3 }] },
      ],
      passives: [
        { name: '불새의 깃', lv: 160, mods: [['crit', 'flat', 0.01], ['cdmg', 'flat', 0.02]] },
        { name: '타지 않는 종이', lv: 165, mods: [['paint', 'flat', 0.05], ['hp', 'pct', 0.02]] },
        { name: '다시 피는 먹', lv: 172, mods: [['cCrit']] },
      ] },
  ],
  bard: [
    { name: '각성 마에스트로', role: '연주 · 신화', desc: '지휘봉이 오르면 하늘과 땅이 악기가 되어 답한다.', fx: '#ffd06a',
      bonus: [['atk', 'pct', 0.03], ['crit', 'flat', 0.02], ['hp', 'pct', 0.06]],
      skills: [
        { name: '승전가', lv: 160, cd: 13, mp: 50, desc: '월계관 아래 두 나팔이 울려 범위에 {mul}% 피해. 이어서 {songT}초 동안 연주: 준 피해의 {ls}%만큼 체력 회복, 초당 체력 {regen}% 회복', pose: 'shout', fx: { type: 'aoe', at: 'target', r: 2.4, mul: 3.6, song: 1, songT: 18, ls: 0.02, regen: 0.006 }, up: [{ r: 0.3 }, { ls: 0.01 }] },
        { name: '거인의 북', lv: 168, cd: 12, mp: 58, desc: '커다란 북을 두드려 범위에 {mul}% 피해를 {n}번 준다', pose: 'down', fx: { type: 'aoe', at: 'target', r: 2.7, mul: 1.1, n: 6, gap: 0.28 }, up: [{ n: 1 }, { stun: 0.5 }], link: [{ mul: 0.4 }, { slow: 2 }] },
        { name: '마지막 악장', lv: 180, cd: 14, mp: 70, desc: '커다란 오르간이 울려 넓은 범위에 {mul}% 피해', pose: 'shout', fx: { type: 'aoe', at: 'target', r: 3.1, mul: 7 }, up: [{ crit: 0.15 }, { dot: 0.5, dotT: 4, ail: 'echo' }], link: [{ mul: 0.5 }, { weak: 0.12, weakT: 8 }] },
      ],
      passives: [
        { name: '신화의 선율', lv: 160, mods: [['atk', 'pct', 0.03]] },
        { name: '하늘의 관현악', lv: 165, mods: [['song', 'flat', 0.02]] },
        { name: '멎지 않는 박수', lv: 172, mods: [['cSdmg']] },
      ] },
    { name: '각성 녹턴', role: '연주 · 오로라', desc: '얼어붙은 밤하늘의 빛을 뽑아 현으로 삼는다.', fx: '#8affc8',
      bonus: [['heal', 'pct', 0.08], ['atk', 'pct', 0.06], ['hp', 'pct', 0.06]],
      skills: [
        { name: '얼음 하프', lv: 160, cd: 11, mp: 50, desc: '얼음 하프가 솟아 범위에 {mul}% 피해, {slow}초 동안 느려짐', pose: 'raise', fx: { type: 'aoe', at: 'target', r: 2.3, mul: 5.6, slow: 3 }, up: [{ vuln: 0.14, vulnT: 5, ail: 'crack' }, { stun: 0.7, ail: 'freeze' }] },
        { name: '오로라 자장가', lv: 168, cd: 12, mp: 58, desc: '오로라가 범위에 {n}번 너울져 {mul}% 피해, 쓰면 최대 체력의 {pct}% 회복', pose: 'raise', fx: { type: 'aoe', at: 'target', r: 2.7, mul: 1.4, n: 5, gap: 0.3, pct: 0.08 }, up: [{ pct: 0.04 }, { stun: 0.5, ail: 'sleep' }], link: [{ mul: 0.4 }, { pct: 0.08 }] },
        { name: '하늘고래의 노래', lv: 180, cd: 14, mp: 70, desc: '밤하늘을 헤엄치던 고래가 뛰어들어 넓은 범위에 {mul}% 피해', pose: 'down', fx: { type: 'aoe', at: 'target', r: 3.2, mul: 8 }, up: [{ r: 0.3 }, { vuln: 0.14, vulnT: 5, ail: 'wet' }], link: [{ mul: 0.5 }, { weak: 0.12, weakT: 8 }] },
      ],
      passives: [
        { name: '극광의 현', lv: 160, mods: [['atk', 'pct', 0.03], ['heal', 'pct', 0.02]] },
        { name: '북쪽 별의 숨', lv: 165, mods: [['song', 'flat', 0.02], ['hp', 'pct', 0.02]] },
        { name: '메아리치는 얼음', lv: 172, mods: [['cFin', 0.6]] },
      ] },
  ],
};

// 때리면서 걸리는 강화의 두 글자 이름(js/data.js의 BUFF_SHORT)
export const buffs = { '구름 성벽': '구름', '내려앉는 성': '하늘', '장미창의 빛': '장미', 승전가: '승전' };

// 새 아이콘 조각(js/icons.js의 G)
export const glyphs = {
  anchor: (d, c = '#c8d4e4', l = '#ffffff') => { d.A(12, 4, 3, 0, 360, c, 1); d.R(11, 6, 3, 15, c); d.R(11, 7, 1, 13, l); d.R(7, 9, 11, 2, c); d.A(12, 11, 9, 20, 160, c, 3, 10); d.L(2, 16, 5, 12, c, 2); d.L(21, 16, 18, 12, c, 2); },
  cloud: (d, c = '#e8f4ff', l = '#ffffff') => { d.D(7, 15, 4.5, c); d.D(17, 15, 4.5, c); d.D(12, 11, 5.5, c); d.R(6, 14, 12, 6, c); d.D(10, 9, 2, l); d.D(6, 13, 1.5, l); },
  castle: (d, c = '#9ab4d8', l = '#e8f4ff') => { for (const x of [2, 17]) { d.R(x, 7, 5, 13, c); d.R(x, 7, 1, 12, l); d.R(x, 5, 1, 2, c); d.R(x + 2, 5, 1, 2, c); d.R(x + 4, 5, 1, 2, c); } d.R(7, 11, 10, 9, c); d.R(9, 4, 6, 8, c); d.R(9, 4, 1, 8, l); d.L(12, 0, 12, 4, '#8a5a30'); d.R(13, 0, 4, 2, '#e04a50'); d.R(10, 15, 4, 5, '#14101c'); d.R(4, 11, 1, 3, '#14101c'); d.R(19, 11, 1, 3, '#14101c'); },
  shark: (d, c = '#d02a3a', l = '#ff9a9a') => { d.M(['.......mm...', '......mmm...', '.....lmmm...', '....lmmmm...', '...lmmmmm...', '..lmmmmmmm..', '.lmmmmmmmm..', 'lmmmmmmmmmm.'], 6, 5, { m: c, l }); d.A(8, 16, 5, 10, 170, l, 1, 3); d.A(17, 16, 5, 10, 170, l, 1, 3); },
  maw: (d, c = '#b02030') => { d.D(12, 12, 10, c); d.D(12, 12, 7, '#14101c'); for (const a of [0, 45, 90, 135, 180, 225, 270, 315]) { const t = a * Math.PI / 180; d.L(12 + Math.cos(t) * 8, 12 + Math.sin(t) * 8, 12 + Math.cos(t) * 4.5, 12 + Math.sin(t) * 4.5, '#ffffff', 2); } },
  wolf: (d, c = '#5a8ad0', l = '#d8ecff') => { d.M(['m.........m.', 'mm.......mm.', 'mlm.....mlm.', 'mlmmmmmmmlm.', 'mmmmmmmmmmm.', 'mmwmmmmmwmm.', 'mmmmmmmmmmm.', '.mllmmmllm..', '..llmmmll...', '...lmkml....', '....lkl.....', '.....l......'], 6, 6, { m: c, l, w: '#ffe07a', k: '#14101c' }); },
  tree: (d, c = '#4a9a4a', l = '#b8f08a') => { d.R(10, 12, 4, 9, '#8a5a30'); d.L(10, 20, 5, 22, '#8a5a30', 2); d.L(13, 20, 18, 22, '#8a5a30', 2); d.D(12, 7, 6, c); d.D(6, 10, 4, c); d.D(18, 10, 4, c); d.D(10, 5, 2, l); d.D(5, 9, 1.4, l); d.D(17, 9, 1.4, l); },
  cage: (d, c = '#c8a8ff', l = '#ffffff') => { d.R(3, 3, 18, 2, c); d.R(3, 19, 18, 2, c); for (const x of [4, 9, 14, 19]) { d.R(x, 4, 2, 16, c); d.R(x, 5, 1, 13, l); } },
  hole: (d, c = '#ff9af0', l = '#ffffff') => { d.A(12, 12, 11, 0, 360, c, 2, 5); d.D(12, 12, 6, '#14101c'); d.A(12, 12, 7, 0, 360, l, 1); d.A(12, 12, 11, 20, 160, c, 2, 5); },
  bell: (d, c = '#e0b040', l = '#fff6c0') => { d.R(11, 1, 2, 3, c); d.D(12, 9, 6, c); d.R(6, 9, 13, 8, c); d.R(4, 16, 17, 3, c); d.R(8, 6, 2, 10, l); d.D(12, 20, 2, l); },
  plume: (d, c = '#ffffff', l = '#a8c0e8') => { for (let i = 0; i < 13; i++) { const w = Math.round(3.6 * Math.sin((i + 1) / 14 * Math.PI)); d.R(5 + i, 18 - i - w, 1, w * 2 + 1, c); } d.L(3, 21, 17, 6, l); },
  rose: (d, c = '#5a7ae0', l = '#ffe07a') => { d.A(12, 12, 11, 0, 360, '#e8e0d0', 2); for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4; d.D(12 + Math.cos(t) * 6, 12 + Math.sin(t) * 6, 2, i % 2 ? c : '#e05a7a'); } d.D(12, 12, 2.4, l); },
  lance: (d, c = '#ffe8b0', l = '#ffffff') => { d.L(3, 20, 8, 15, '#8a5a30', 2); d.L(6, 13, 11, 18, '#e0b040', 2); d.L(9, 13, 20, 2, c, 3); d.L(10, 13, 21, 2, l); },
  wheel: (d, c = '#ffb83a', l = '#fff6c0') => { d.A(12, 12, 9, 0, 360, c, 2); for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4; d.L(12, 12, 12 + Math.cos(t) * 11, 12 + Math.sin(t) * 11, i % 2 ? c : l); } d.D(12, 12, 2.6, l); },
  shatter: (d, c = '#8ad4ff', l = '#ffffff') => { d.R(2, 2, 20, 20, c); for (const [x, y] of [[2, 5], [8, 1], [19, 2], [22, 12], [16, 22], [5, 20]]) d.L(12, 12, x, y, '#14101c', 1); d.A(12, 12, 6, 20, 130, '#14101c', 1); d.L(4, 11, 8, 7, l); d.L(15, 5, 18, 8, l); d.D(12, 12, 1.6, l); },
  taiji: (d, c = '#f4fff8', l = '#20202c') => { d.D(12, 12, 10, c); for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++) if (x * x + y * y <= 100 && ((x < 0 && !(x * x + (y + 5) * (y + 5) <= 25)) || (x * x + (y - 5) * (y - 5) <= 25))) d.dot(12 + x, 12 + y, l); d.D(12, 7, 1.4, l); d.D(12, 17, 1.4, c); },
  frame: (d, c = '#e0b040', l = '#fff6c0') => { d.R(3, 2, 18, 20, c); d.R(4, 3, 16, 1, l); d.R(6, 5, 12, 14, '#6a4ac0'); d.D(12, 15, 5, '#ff9ae8', 3); d.D(14, 8, 1.6, '#fff6c0'); },
  moth: (d, c = '#ff9ae8', l = '#ffffff') => { for (const s of [0, 1]) { const X = (x) => s ? 23 - x : x; d.D(X(6), 8, 4.6, c); d.D(X(7), 16, 3.4, c); d.D(X(5), 7, 1.6, l); d.D(X(7), 16, 1.2, l); } d.R(11, 5, 2, 14, '#14101c'); },
  hangMount: (d, c = '#5a8a7a', l = '#d8fff0') => { for (let i = 0; i < 13; i++) d.R(5 + i / 2, 3 + i, 14 - i, 1, c); for (let i = 0; i < 6; i++) d.R(9 + i / 2, 10 + i, 6 - i, 1, l); d.R(2, 2, 20, 2, '#7ad06a'); d.L(3, 20, 8, 20, c); d.L(15, 21, 21, 21, c); },
  crane: (d, c = '#f4f4f8', l = '#20202c') => { d.L(13, 14, 17, 4, c, 2); d.L(18, 4, 22, 6, '#e0b040'); d.R(16, 2, 3, 2, '#e04a3a'); d.D(10, 14, 4, c, 3); d.L(10, 12, 3, 4, c, 3); d.L(2, 3, 4, 8, l, 2); d.L(6, 16, 1, 18, l, 2); d.L(10, 17, 8, 22, l); d.L(12, 17, 12, 22, l); },
  // 종이에 쓴 한자와 붉은 도장. script는 文(글월 문), thousand는 千(일천 천)
  script: (d, c = '#20202c', l = '#f4ecd8') => { d.R(3, 2, 18, 20, l); d.R(11, 4, 2, 3, c); d.R(5, 7, 14, 2, c); d.L(15, 9, 6, 18, c, 2); d.L(7, 9, 15, 17, c, 2); d.R(17, 18, 3, 3, '#e04a3a'); },
  thousand: (d, c = '#20202c', l = '#f4ecd8') => { d.R(3, 2, 18, 20, l); d.L(15, 4, 7, 6, c, 2); d.R(5, 10, 14, 2, c); d.R(11, 5, 2, 15, c); d.R(16, 17, 3, 3, '#e04a3a'); },
  phoenix: (d, c = '#ff7a2a', l = '#ffe07a') => { for (const s of [0, 1]) { const X = (x) => s ? 22 - x : x; d.L(X(10), 12, X(1), 4, c, 2); d.L(X(10), 13, X(2), 9, l, 2); d.L(X(10), 14, X(5), 14, c, 2); } d.D(12, 12, 3, c, 4); d.D(12, 6, 2, c); d.R(12, 2, 1, 3, l); d.L(12, 16, 7, 22, l); d.L(12, 16, 12, 23, c); d.L(12, 16, 17, 22, l); },
  baton: (d, c = '#fff6e0', l = '#ffd06a') => { d.L(6, 18, 19, 4, c, 2); d.D(5, 19, 2.6, '#8a3a30'); d.D(20, 3, 1.6, l); },
  drum: (d, c = '#b8443a', l = '#f4ecd8') => { d.R(4, 8, 16, 10, c); d.D(12, 18, 8, c, 3); d.D(12, 8, 8.4, l, 3); for (const x of [5, 10, 15]) { d.L(x, 11, x + 2, 18, '#e0b040'); d.L(x + 4, 11, x + 2, 18, '#e0b040'); } d.L(2, 1, 9, 6, '#c8a060', 2); d.L(21, 1, 15, 6, '#c8a060', 2); },
  organ: (d, c = '#e0b040', l = '#fff6c0') => { [9, 6, 3, 1, 3, 6, 9].forEach((y, i) => { d.R(2 + i * 3, y, 2, 19 - y, c); d.R(2 + i * 3, y, 1, 18 - y, l); d.R(2 + i * 3, 14, 2, 1, '#14101c'); }); d.R(1, 19, 22, 3, '#8a3a30'); },
  harp: (d, c = '#8ad8ff', l = '#ffffff') => { d.L(6, 3, 6, 21, c, 2); d.L(6, 20, 18, 14, c, 3); d.A(13, 9, 8, 190, 380, c, 2, 6); d.L(20, 8, 18, 15, c, 2); for (const x of [9, 12, 15]) d.L(x, 6, x, 18 - (x - 9) / 2, l); },
  aurora: (d, c = '#5affb0', l = '#c88aff') => { for (let x = 1; x < 23; x++) { const y = 7 + Math.sin(x * 0.5) * 3; d.R(x, y, 1, 11, c); d.R(x, y + 7, 1, 5, l); d.R(x, y, 1, 2, '#ffffff'); } },
  whale: (d, c = '#4a7ac8', l = '#d8f0ff') => { d.D(10, 13, 8, c, 5); d.L(16, 12, 20, 7, c, 3); d.L(20, 7, 17, 4, c, 2); d.L(20, 7, 23, 5, c, 2); d.D(9, 16, 6, l, 2); d.R(5, 12, 1, 1, '#ffffff'); d.L(8, 7, 7, 3, l); d.L(9, 7, 11, 3, l); },
  foot: (d, c = '#ffb040', l = '#fff0c0') => { d.D(12, 14, 4.4, c, 6.5); d.D(12, 18, 3.6, c, 3.6); for (const [x, y, r] of [[7, 7, 1.4], [10, 5, 1.6], [13, 4, 1.6], [16.5, 5.5, 1.9]]) d.D(x, y, r, c); d.D(11, 13, 1.6, l, 3); },
};

export const icons = {
  '하늘 닻': ['#24507a', ['cloud', '#a8d0f0'], ['anchor']], '구름 성벽': ['#3a6a9a', ['cloud'], ['wall', '#9ab4d8', '#e8f4ff']], '내려앉는 성': ['#1c3a6a', ['rays', '#c8f0ff'], ['castle']],
  '하늘 성벽': ['#2c5080', ['wall', '#8ab4e0', '#e8f4ff'], ['wings']], '구름 갑옷': ['#34608a', ['cloud'], ['armor', '#8ab4e0', '#ffffff']], '떠받치는 하늘': ['#24507a', ['waves', '#c8f0ff'], ['castle']],
  '피의 해일': ['#3a0810', ['waves', '#ff6a7a'], ['drop', '#d02a3a', '#ff9a9a', -2, 2]], '피상어 떼': ['#30060c', ['shark']], '바다 삼키기': ['#1c0408', ['maw']],
  '마르지 않는 피': ['#5a0c18', ['ring', '#ff4a5a'], ['drop']], '굳은 핏비늘': ['#3a0c14', ['armor', '#8a1828', '#ff6a7a'], ['shark', '#d02a3a', '#ffb0b0']], '밀려오는 파도': ['#4a0c18', ['skull'], ['waves', '#ff9aa4']],
  '이름 지우기': ['#1c1838', ['slash', '#c8b8ff'], ['scythe']], '천 겹 그림자': ['#14102c', ['hood', '#3a3460', '#c8b8ff'], ['claws', '#c8b8ff']], '마지막 숨': ['#100c20', ['skull', '#d8d0f0', '#c8b8ff'], ['scythe']],
  '이름 없는 칼': ['#24203c', ['target', '#c8b8ff'], ['dagger', '#a89ad0', '#ffffff']], '잊힌 발자국': ['#1c1a38', ['wind', '#8a80c0'], ['boot', '#4a4468', '#c8b8ff']], '끝없는 밤길': ['#14102c', ['skull'], ['scythe']],
  '천랑 화살': ['#1c3460', ['wolf'], ['arrow', '#ffffff']], '무리 사냥': ['#24406a', ['speed', '#8ac8ff'], ['wolf', '#7aa8e0', '#ffffff']], '밤하늘 몰이': ['#0c1838', ['rain', '#8ac8ff'], ['wolf', '#4a70b8', '#d8ecff']],
  '늑대의 눈': ['#1c3050', ['wolf', '#3a5a90', '#8ac8ff'], ['eye2', '#ffe07a']], '겨울 가죽': ['#34506a', ['snow'], ['armor', '#7a8aa0', '#e8f4ff']], '이어지는 울음': ['#1c3460', ['target', '#8ac8ff'], ['wolf']],
  '푸른 냉기': ['#102c5a', ['rays', '#7ad8ff'], ['icicles']], '뇌우 감옥': ['#241850', ['bolt'], ['cage']], '빛의 무덤': ['#1c0c2c', ['rays', '#ff9af0'], ['hole']],
  '뒤섞인 이치': ['#3a1c4a', ['swirl', '#ff9af0'], ['tri']], '끝없는 샘': ['#1c2c6a', ['ring', '#8ab4ff'], ['drop', '#4a8ae0', '#c8e4ff', 0, -3]], '꼬리 무는 혼돈': ['#3a1444', ['ring', '#ff9af0'], ['hole']],
  '세계수의 씨앗': ['#2c4a1c', ['rays', '#c8f06a'], ['lotus', '#ff9ac8', '#fff6c0']], '네 계절의 춤': ['#2c4438', ['swirl', '#a8ff8a'], ['orb4']], '세계수 강림': ['#1c3c1c', ['rays', '#a8ff8a'], ['tree']],
  '나무의 기억': ['#24401c', ['ring', '#a8ff8a'], ['tree']], '천 년 껍질': ['#3c2c1c', ['wall', '#8a6038', '#c89a60'], ['leafBig', '#6ab04a', '#c8f0a0']], '돌아오는 새싹': ['#1c4428', ['waves', '#a8ff8a'], ['leafBig', '#6ad88a', '#d0ffd8']],
  '하늘 종': ['#3a3a6a', ['rays', '#ffe8a8'], ['bell']], '깃털 비': ['#34508a', ['plume']], '장미창의 빛': ['#24305a', ['rose']],
  '하늘의 강론': ['#3a3a5a', ['halo'], ['book', '#8a90c8', '#4a5088']], '은빛 향로': ['#2c3c54', ['wind', '#e0ecff'], ['cup', '#b8c4d4', '#ffffff']], '울려 퍼지는 종소리': ['#3a3a6a', ['ring', '#f0f4ff'], ['bell']],
  '백야 돌격': ['#5a4a2c', ['speed', '#fff0d0'], ['lance']], '열두 검의 원': ['#4a4464', ['rays', '#fff0d0'], ['swordDown', '#ffe8b0']], '해의 수레바퀴': ['#6a3c14', ['wheel']],
  '백야의 검': ['#4a4430', ['halo', '#fff0d0'], ['sword', '#ffe8b0', '#ffffff']], '하얀 갑주': ['#5a5468', ['armor', '#e8e4dc', '#ffffff'], ['up', '#ffe07a']], '잠들지 않는 빛': ['#5a4824', ['halo', '#fff0d0'], ['wheel']],
  '하늘 밟기': ['#3a4a7a', ['ring', '#ffb040'], ['foot']], '만 번의 주먹': ['#5a2c14', ['swirl', '#ffb040'], ['fist']], '하늘 깨기': ['#1c2c50', ['shatter'], ['fist']],
  '성자의 주먹': ['#5a4420', ['rays', '#ffd27a'], ['fist']], '부서지지 않는 뼈': ['#4a3a2c', ['bones'], ['heart']], '숨 쉴 틈 없이': ['#5a3414', ['target', '#ffb040'], ['speed', '#ffe0a0']],
  '음양탄': ['#24504a', ['speed', '#c8fff0'], ['taiji']], '여덟 갈래': ['#1c443c', ['rays', '#c8fff0'], ['target', '#8affd8']], '태극의 원': ['#2c4a54', ['rays', '#ffe8b0'], ['taiji']],
  '두 기운': ['#24443c', ['swirl', '#f4fff8'], ['orb', '#30303c', '#c8fff0']], '신선의 몸': ['#2c5450', ['cloud', '#c8f0e8'], ['robe', '#f4fff8', '#a8d8d0']], '돌고 도는 원': ['#1c443c', ['hourglass', '#c8fff0'], ['taiji']],
  '꿈의 문': ['#3a1c54', ['rays', '#ff9ae8'], ['frame']], '종이 나비': ['#4a2450', ['moth']], '뒤집힌 풍경': ['#24385a', ['hangMount']],
  '꿈꾸는 붓': ['#44244a', ['cloud', '#ffc8f0'], ['brush', '#ff9ae8']], '구름 물감': ['#34446a', ['splat', '#ffb0e8'], ['cloud', '#e8f0ff']], '깨지 않는 꿈': ['#3a1c54', ['ring', '#ff9ae8'], ['moth', '#c89aff']],
  '먹두루미': ['#3a4a54', ['speed', '#e8e8f0'], ['crane']], '천 글자': ['#3a2c24', ['thousand']], '봉황 그리기': ['#3a1410', ['phoenix']],
  '불새의 깃': ['#4a2014', ['flame'], ['plume', '#ff8a5a', '#ffe07a']], '타지 않는 종이': ['#44342c', ['flame', '#c8401a', '#ff9a4a'], ['script']], '다시 피는 먹': ['#3a1c18', ['target', '#ff8a5a'], ['splat', '#20202c']],
  승전가: ['#6a3c14', ['rays', '#ffd06a'], ['horn']], '거인의 북': ['#4a2418', ['ring', '#ffd06a'], ['drum']], '마지막 악장': ['#3a1c1c', ['organ']],
  '신화의 선율': ['#54401c', ['waves', '#ffd06a'], ['baton']], '하늘의 관현악': ['#34345a', ['cloud', '#a8b8e0'], ['organ']], '멎지 않는 박수': ['#54341c', ['rays', '#ffd06a'], ['hands']],
  '얼음 하프': ['#143a5a', ['harp']], '오로라 자장가': ['#0c1c3c', ['aurora']], '하늘고래의 노래': ['#0c1838', ['rays', '#8affc8'], ['whale']],
  '극광의 현': ['#14343c', ['aurora'], ['harp', '#c8fff0']], '북쪽 별의 숨': ['#14284a', ['wind', '#8affc8'], ['star', '#8affc8', '#ffffff']], '메아리치는 얼음': ['#14384a', ['star', '#8affc8'], ['ice']],
};
