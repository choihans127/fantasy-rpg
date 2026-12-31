// 게임 데이터: 직업, 스킬, 몬스터, 지역. 수치만 고치면 밸런스가 바뀐다.

// 스킬 효과(fx.type)
//  hit   : 대상 한 명 타격 (n회, mul 배율, crit 치명타 확률 추가)
//  aoe   : 범위 타격 (at: 'self' 내 주변 / 'target' 대상 위치, r 반경(칸))
//  dash  : 대상에게 순간 접근 후 타격
//  proj  : 투사체 한 발
//  chain : 대상에서 주변 n명에게 번짐
//  heal  : 최대 체력의 pct 회복
//  buff  : dur초 동안 능력치 상승 (atk/def/crit)
export const CLASSES = {
  warrior: {
    name: '전사', role: '근접 · 방어', desc: '높은 체력과 방어력으로 적 한가운데서 버티며 싸운다.',
    pal: { h: '#a9b3c4', c: '#b8403c', d: '#7c2424', b: '#4a3424' }, fx: '#ffd27a',
    base: { hp: 240, mp: 60, atk: 16, def: 7, range: 1.15, aspd: 0.75, spd: 3.3, crit: 0.08 },
    attr: { str: 10, con: 9, dex: 5, int: 2, wis: 3 }, atkBy: { str: 1, dex: 0.2 }, rec: { str: 3, con: 1, dex: 1 },
    skills: [
      { name: '강타', lv: 1, cd: 3, mp: 6, desc: '강하게 내리쳐 220% 피해', fx: { type: 'hit', mul: 2.2 } },
      { name: '회전베기', lv: 3, cd: 6, mp: 12, desc: '주변 모든 적에게 150% 피해', fx: { type: 'aoe', at: 'self', r: 1.8, mul: 1.5 } },
      { name: '돌진', lv: 6, cd: 8, mp: 12, desc: '적에게 돌진해 180% 피해, 1.5초 기절', fx: { type: 'dash', mul: 1.8, stun: 1.5 } },
      { name: '전투함성', lv: 10, cd: 20, mp: 18, desc: '10초 동안 공격력 30%, 방어력 30% 상승', fx: { type: 'buff', dur: 10, atk: 0.3, def: 0.3 } },
    ],
    tree: [['기사', '방어 · 반격'], ['광전사', '광역 · 흡혈']],
  },
  thief: {
    name: '도적', role: '근접 · 치명타', desc: '빠른 공격과 높은 치명타로 적을 순식간에 쓰러뜨린다.',
    pal: { h: '#2f5a44', c: '#444a5a', d: '#272b36', b: '#2a2a2a' }, fx: '#b6f27a',
    base: { hp: 170, mp: 70, atk: 15, def: 4, range: 1.1, aspd: 0.5, spd: 3.9, crit: 0.25 },
    attr: { str: 6, con: 5, dex: 11, int: 3, wis: 4 }, atkBy: { dex: 0.8, str: 0.4 }, rec: { dex: 3, str: 1, con: 1 },
    skills: [
      { name: '급소찌르기', lv: 1, cd: 3, mp: 6, desc: '260% 피해, 치명타 확률 +40%', fx: { type: 'hit', mul: 2.6, crit: 0.4 } },
      { name: '연속베기', lv: 3, cd: 5, mp: 10, desc: '70% 피해로 4번 연속 공격', fx: { type: 'hit', mul: 0.7, n: 4 } },
      { name: '그림자걸음', lv: 6, cd: 7, mp: 12, desc: '적 곁으로 순간이동해 220% 피해', fx: { type: 'dash', mul: 2.2 } },
      { name: '칼날폭풍', lv: 10, cd: 12, mp: 20, desc: '주변 모든 적에게 240% 피해', fx: { type: 'aoe', at: 'self', r: 2.2, mul: 2.4 } },
    ],
    tree: [['암살자', '치명타 · 은신'], ['레인저', '원거리 · 덫']],
  },
  mage: {
    name: '마법사', role: '원거리 · 광역', desc: '체력은 약하지만 멀리서 강력한 광역 마법을 쓴다.',
    pal: { h: '#6a48c0', c: '#4c3aa6', d: '#30246e', b: '#3a2a4a' }, fx: '#7ad0ff',
    base: { hp: 130, mp: 140, atk: 19, def: 3, range: 4.6, aspd: 0.9, spd: 3.1, crit: 0.1 },
    attr: { str: 2, con: 4, dex: 5, int: 12, wis: 6 }, atkBy: { int: 1.1, wis: 0.1 }, rec: { int: 3, wis: 1, con: 1 },
    skills: [
      { name: '화염구', lv: 1, cd: 3, mp: 10, desc: '폭발하는 불덩이, 범위 200% 피해', fx: { type: 'aoe', at: 'target', proj: true, r: 1.4, mul: 2.0, col: '#ff9a4a' } },
      { name: '얼음창', lv: 3, cd: 5, mp: 12, desc: '280% 피해, 3초 동안 느려짐', fx: { type: 'proj', mul: 2.8, slow: 3, col: '#bfe8ff' } },
      { name: '연쇄번개', lv: 6, cd: 7, mp: 16, desc: '최대 5명에게 번지는 170% 피해', fx: { type: 'chain', n: 5, mul: 1.7, col: '#fff27a' } },
      { name: '운석', lv: 10, cd: 14, mp: 28, desc: '넓은 범위에 360% 피해', fx: { type: 'aoe', at: 'target', r: 2.4, mul: 3.6, col: '#ff6a3a' } },
    ],
    tree: [['원소술사', '광역 원소 마법'], ['흑마법사', '저주 · 소환']],
  },
  cleric: {
    name: '성직자', role: '원거리 · 회복', desc: '스스로 치유하고 축복을 걸어 오래 버티며 싸운다.',
    pal: { h: '#e8c85a', c: '#ece8dc', d: '#b9b39a', b: '#7a6a4a' }, fx: '#fff2a8',
    base: { hp: 180, mp: 120, atk: 15, def: 5, range: 4.0, aspd: 0.85, spd: 3.1, crit: 0.08 },
    attr: { str: 4, con: 6, dex: 4, int: 7, wis: 10 }, atkBy: { wis: 0.75, int: 0.35 }, rec: { wis: 3, con: 1, int: 1 },
    skills: [
      { name: '신성타격', lv: 1, cd: 3, mp: 8, desc: '빛의 일격으로 230% 피해', fx: { type: 'proj', mul: 2.3, col: '#fff2a8' } },
      { name: '치유', lv: 3, cd: 8, mp: 16, desc: '최대 체력의 35% 회복', fx: { type: 'heal', pct: 0.35 } },
      { name: '축복', lv: 6, cd: 20, mp: 18, desc: '12초 동안 공격력 25%, 방어력 40% 상승', fx: { type: 'buff', dur: 12, atk: 0.25, def: 0.4 } },
      { name: '심판', lv: 10, cd: 12, mp: 24, desc: '대상 주변에 빛을 내려 280% 피해', fx: { type: 'aoe', at: 'target', r: 2.0, mul: 2.8, col: '#fff2a8' } },
    ],
    tree: [['사제', '치유 · 보호막'], ['성기사', '근접 · 신성']],
  },
};
export const CLASS_IDS = Object.keys(CLASSES);
export const JOB_LV = 20;            // 2차 전직 레벨
export const KILLS_PER_STAGE = 10;   // 보스가 나오는 처치 수

export const MONSTERS = {
  slime: { name: '슬라임', hp: 1.0, atk: 0.9, spd: 1.5 },
  bat: { name: '박쥐', hp: 0.7, atk: 1.1, spd: 2.4, fly: 9 },
  goblin: { name: '고블린', hp: 1.3, atk: 1.2, spd: 2.0 },
};
export const monStat = (lv) => ({
  hp: 40 + 16 * lv,
  atk: Math.round(5 + 3.2 * lv),
  def: Math.round(lv * 0.6),
  exp: 6 + 3 * lv,
  gold: 4 + 2 * lv,
});
export const expNeed = (lv) => Math.round(24 * Math.pow(lv, 1.3));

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
  };
}

export const REGIONS = [
  { name: '바람 초원', g1: '#4f9a4a', g2: '#57a652', sp: '#3f8440', dirt: '#b99a62', stone: '#8f9098', water: '#3f7fd0', edge: '#5a4030', sky: '#1b2a44',
    leaf: ['#1f6a3a', '#2a7f45', '#37954f', '#49ab5c'], trees: 0.035, rocks: 0.01, water_: 0.2, mons: ['slime', 'slime', 'bat'], tint: ['#58c46a', '#4aa0e0'] },
  { name: '속삭이는 숲', g1: '#356f42', g2: '#3c7a48', sp: '#28583a', dirt: '#7d6a48', stone: '#6f7a70', water: '#2f6a9a', edge: '#3a2c22', sky: '#101c1c',
    leaf: ['#17492e', '#1f5c38', '#2a7044', '#3a8a52'], trees: 0.1, rocks: 0.015, water_: 0.16, mons: ['slime', 'goblin', 'goblin'], tint: ['#b06ad8', '#58c46a'] },
  { name: '붉은 황무지', g1: '#c49a5c', g2: '#cca466', sp: '#a87e48', dirt: '#a8683c', stone: '#8a6a5a', water: '#c8552a', edge: '#5a3020', sky: '#2a1414',
    leaf: ['#6a5a2a', '#84702e', '#9a8638', '#b09a48'], trees: 0.012, rocks: 0.05, water_: 0.14, mons: ['goblin', 'bat', 'slime'], tint: ['#e07a4a', '#e0c04a'] },
  { name: '서리 설원', g1: '#dfe9f2', g2: '#e9f1f8', sp: '#bfd0e0', dirt: '#a9bccf', stone: '#8c9cb0', water: '#6ab0e8', edge: '#5a6a80', sky: '#141c30',
    leaf: ['#2a5a5a', '#3a7272', '#e9f1f8', '#ffffff'], trees: 0.05, rocks: 0.03, water_: 0.2, mons: ['slime', 'bat', 'goblin'], tint: ['#8ad8f0', '#ffffff'] },
];
export const regionOf = (stage) => REGIONS[Math.floor((stage - 1) / 5) % REGIONS.length];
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
  armor: [['천 옷', 1, 2, 20, 120], ['가죽 갑옷', 8, 6, 60, 800], ['사슬 갑옷', 16, 13, 140, 3200]],
  use: {
    hp: { name: '체력 물약', desc: '체력 40% 회복', price: 15 },
    mp: { name: '마나 물약', desc: '마나 40% 회복', price: 15 },
    atkS: { name: '힘의 주문서', desc: '60초 동안 공격력 20% 상승', price: 80, buff: { atk: 0.2 } },
    defS: { name: '수호의 주문서', desc: '60초 동안 방어력 40% 상승', price: 80, buff: { def: 0.4 } },
  },
};
