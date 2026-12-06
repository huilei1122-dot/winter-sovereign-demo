export const STAGES_DEF = [
  {
    id: 1,
    name: { en: 'Stage 1 · Snow Wall Defense', zh: '第一关 · 雪墙守卫战' },
    desc: {
      en: 'Frostwolf Raider vanguard is rushing the outer wall for your coal. Push them back into the storm!',
      zh: '霜狼匪帮的前锋正摸黑强攻外围雪墙抢煤！把他们全部赶回风雪里。',
    },
    recPower: 950,
    rewards: { wood: 160, coal: 120, chips: 240, unlockHero: 'vivian' },
    rewardLabel: { en: '+240 Intel Chips · Unlock SSR Vivian', zh: '+240 招募芯片 · 首通送 SSR 薇薇安' },
    enemies: [
      { name: { en: 'Raider Bruiser', zh: '匪帮打手' }, role: 'heavy', hp: 540, atk: 58, isBoss: false },
      { name: { en: 'Snow Scout', zh: '雪地哨兵' }, role: 'scout', hp: 410, atk: 68, isBoss: false },
      { name: { en: 'Rifle Looter', zh: '冷枪劫匪' }, role: 'sniper', hp: 390, atk: 70, isBoss: false },
    ],
  },
  {
    id: 2,
    name: { en: 'Stage 2 · Steel Convoy Ambush', zh: '第二关 · 伏击运钢车队' },
    desc: {
      en: 'Hit the armored Frostwolf supply column hauling stolen furnace coal and heavy steel.',
      zh: '半路截胡霜狼匪帮的雪地运钢车队，把被抢走的煤和精钢连本带利拿回来。',
    },
    recPower: 1550,
    rewards: { steel: 150, coal: 200, chips: 280 },
    rewardLabel: { en: '+280 Intel Chips · +150 Steel', zh: '+280 招募芯片 · +150 精钢' },
    enemies: [
      { name: { en: 'Armored Charger', zh: '重甲冲锋手' }, role: 'heavy', hp: 850, atk: 78, isBoss: false },
      { name: { en: 'Whiteout Sniper', zh: '雪地狙击手' }, role: 'sniper', hp: 560, atk: 98, isBoss: false },
      { name: { en: 'Mortar Gunner', zh: '迫击炮手' }, role: 'scout', hp: 620, atk: 92, isBoss: false },
    ],
  },
  {
    id: 3,
    name: { en: 'Stage 3 · Crimson Pass Clash', zh: '第三关 · 峡谷遭遇战' },
    desc: {
      en: 'Frostwolf elites hold the canyon choke point. Pop your shields right before their volley hits!',
      zh: '匪帮精锐卡死了峡谷通道，盯准对面抬枪的瞬间开护盾反打！',
    },
    recPower: 2200,
    rewards: { food: 280, steel: 200, chips: 360, unlockHero: 'carmen' },
    rewardLabel: { en: '+360 Intel Chips · Unlock SSR Carmen', zh: '+360 招募芯片 · 首通送 SSR 卡门' },
    enemies: [
      { name: { en: 'Iron Breacher', zh: '铁甲破门兵' }, role: 'heavy', hp: 1220, atk: 108, isBoss: false },
      { name: { en: 'Canyon Raider', zh: '峡谷突击兵' }, role: 'scout', hp: 880, atk: 126, isBoss: false },
      { name: { en: 'Raid Captain', zh: '匪帮大头目' }, role: 'boss', hp: 1300, atk: 120, isBoss: true },
    ],
  },
  {
    id: 4,
    name: { en: 'Stage 4 · Warlord Krieg', zh: '第四关 · 决战暴君克里格' },
    desc: {
      en: 'Settle the score with Warlord Krieg himself! Level up your heroines and train extra troops first.',
      zh: '跟当初上门羞辱你的雪原暴君克里格算总账！建议先给英雄升级、多带点兵再硬碰硬。',
    },
    recPower: 3100,
    rewards: { wood: 450, coal: 450, steel: 360, chips: 650 },
    rewardLabel: { en: '+650 Intel Chips · +360 Steel', zh: '+650 招募芯片 · +360 精钢' },
    enemies: [
      { name: { en: 'Guard Alpha', zh: '暴君亲卫左' }, role: 'heavy', hp: 1480, atk: 128, isBoss: false },
      { name: { en: 'WARLORD KRIEG', zh: '雪原暴君·克里格' }, role: 'boss', hp: 2700, atk: 168, isBoss: true },
      { name: { en: 'Guard Beta', zh: '暴君亲卫右' }, role: 'heavy', hp: 1400, atk: 132, isBoss: false },
    ],
  },
];
