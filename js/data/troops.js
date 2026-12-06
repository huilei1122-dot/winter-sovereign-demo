export const TROOP_TYPES = [
  {
    id: 'shield',
    icon: '🛡️',
    name: { en: 'Shieldbearers', zh: '重盾卫士' },
    roleTag: { en: 'Frontline Tank · Counters Lancers', zh: '前排抗伤 · 克制矛兵' },
    counters: 'lancer',
    powerPerUnit: 18,
    batch: 5,
    cost: { wood: 35, food: 35 },
    color: '#f59e0b',
  },
  {
    id: 'lancer',
    icon: '🔱',
    name: { en: 'Frost Lancers', zh: '破冰矛兵' },
    roleTag: { en: 'Armor Breaker · Counters Marksmen', zh: '冲锋破甲 · 克制射手' },
    counters: 'marksman',
    powerPerUnit: 20,
    batch: 5,
    cost: { wood: 30, food: 40, steel: 10 },
    color: '#ef4444',
  },
  {
    id: 'marksman',
    icon: '🎯',
    name: { en: 'Snow Marksmen', zh: '雪原射手' },
    roleTag: { en: 'Ranged Burst · Counters Shields', zh: '远程点杀 · 克制重盾' },
    counters: 'shield',
    powerPerUnit: 20,
    batch: 5,
    cost: { wood: 40, food: 35, steel: 10 },
    color: '#38bdf8',
  },
];

export const TROOP_PRESETS = [
  {
    id: 'balanced',
    name: { en: 'Balanced Line (40/30/30)', zh: '均衡阵 (40/30/30)' },
    ratios: { shield: 40, lancer: 30, marksman: 30 },
    dominant: 'shield',
    hpMult: 1.05,
    atkMult: 1.05,
    rageMult: 1.05,
    desc: { en: '+5% HP / ATK / Energy', zh: '生命、攻击与回怒 +5%' },
  },
  {
    id: 'fortress',
    name: { en: 'Iron Wall (60/20/20)', zh: '铁壁盾阵 (60/20/20)' },
    ratios: { shield: 60, lancer: 20, marksman: 20 },
    dominant: 'shield',
    hpMult: 1.22,
    atkMult: 0.96,
    rageMult: 1.0,
    desc: { en: '+22% Frontline HP', zh: '前排坦度直接 +22%' },
  },
  {
    id: 'assault',
    name: { en: 'Blitz Volley (20/30/50)', zh: '极速强攻阵 (20/30/50)' },
    ratios: { shield: 20, lancer: 30, marksman: 50 },
    dominant: 'marksman',
    hpMult: 0.94,
    atkMult: 1.2,
    rageMult: 1.18,
    desc: { en: '+20% ATK & +18% Energy', zh: '全军攻击 +20% · 回怒 +18%' },
  },
];

export const STAGE_ENEMY_BIAS = {
  1: 'lancer',
  2: 'shield',
  3: 'marksman',
  4: 'lancer',
};

export function getTroopTypeDef(id) {
  return TROOP_TYPES.find((t) => t.id === id);
}

export function getTroopPresetDef(id) {
  return TROOP_PRESETS.find((p) => p.id === id) || TROOP_PRESETS[0];
}
