import { BUILDINGS_DEF, getBuildingDef } from './data/buildings.js';
import { HEROES_DEF, getHeroDef } from './data/heroes.js';
import { CHAPTERS_DEF, TACTICAL_QUESTS_DEF } from './data/chapters.js';
import { STAGE_ENEMY_BIAS, getTroopPresetDef, getTroopTypeDef } from './data/troops.js';
import { FUNNEL_STAGES, getFunnelStage } from './data/monetization.js';

const SAVE_KEY = 'whiteout_slg_demo_v5';

function createInitialState() {
  return {
    version: 4,
    started: false,
    overdrive: false,
    commander: { level: 1, exp: 35 },
    troopsByType: { shield: 15, lancer: 10, marksman: 10 },
    troops: 35,
    troopPreset: 'balanced',
    troopsTrainedCount: 0,
    claimedTacticalQuests: [],
    woundedTroops: 0,
    monetization: {
      totalRmb: 0,
      vipLevel: 0,
      purchasedStages: [],
      unlockedHeroCgTiers: {},
      paradeActive: false,
      paradeHeroId: 'evelyn',
      powerMilestonesSeen: [],
    },
    sovereignHeroId: null,
    nextBattleShieldBuff: false,
    resources: {
      wood: 250,
      coal: 180,
      food: 200,
      steel: 90,
      chips: 400,
    },
    harvestBuffer: {
      sawmill: 22,
      coalmine: 16,
      cookhouse: 14,
      foundry: 8,
    },
    buildings: {
      furnace: { level: 1, workers: 0, upgradeEndAt: 0 },
      sawmill: { level: 1, workers: 2, upgradeEndAt: 0 },
      coalmine: { level: 1, workers: 2, upgradeEndAt: 0 },
      cookhouse: { level: 1, workers: 1, upgradeEndAt: 0 },
      foundry: { level: 1, workers: 1, upgradeEndAt: 0 },
      barracks: { level: 1, workers: 0, upgradeEndAt: 0 },
      safehouse: { level: 1, workers: 0, upgradeEndAt: 0 },
      watchtower: { level: 1, workers: 0, upgradeEndAt: 0 },
    },
    heroes: {
      evelyn: { unlocked: true, level: 3, stars: 2, shards: 15, affection: 25 },
      helena: { unlocked: true, level: 2, stars: 1, shards: 10, affection: 15 },
      hannah: { unlocked: true, level: 2, stars: 1, shards: 10, affection: 15 },
      vivian: { unlocked: false, level: 1, stars: 1, shards: 10, affection: 0 },
      victoria: { unlocked: false, level: 1, stars: 1, shards: 10, affection: 0 },
      carmen: { unlocked: false, level: 1, stars: 1, shards: 10, affection: 0 },
      mia: { unlocked: false, level: 1, stars: 1, shards: 10, affection: 0 },
      chloe: { unlocked: false, level: 1, stars: 1, shards: 10, affection: 0 },
      luna: { unlocked: false, level: 1, stars: 1, shards: 10, affection: 0 },
    },
    squad: ['evelyn', 'hannah', 'helena', null],
    chapterIndex: 0,
    completedDramas: [],
    clearedStages: [],
    capturedNodes: ['sector07'],
    ralliesCompleted: 0,
    selectedBuildingId: null,
    activeQuestHighlight: null,
    qa: {
      safeZoneOverlay: false,
      beatHudOverlay: true,
      verticalPreview: false,
      skipSkillCg: false,
      fullscreenCombatUlt: false,
    },
  };
}

class GameStore {
  constructor() {
    this.state = this.load();
    this.listeners = new Set();
    this.diskAssets = { images: new Set(), videos: new Set() };
    this.runtimeMedia = {
      camp_furnace_bg: null,
      frost_world_4x_map: null,
      battle_snowfield_bg: null,
      enemy_boss_krieg: null,
      enemy_raider: null,
      enemy_sniper: null,
      drama_ep1: null,
      bond_evelyn: null,
      portrait_evelyn: null,
      portrait_helena: null,
      portrait_hannah: null,
      portrait_vivian: null,
      portrait_victoria: null,
      portrait_carmen: null,
      portrait_mia: null,
      portrait_chloe: null,
      portrait_luna: null,
      skill_evelyn: null,
      skill_helena: null,
      skill_hannah: null,
      skill_vivian: null,
      skill_victoria: null,
      skill_carmen: null,
      skill_mia: null,
      skill_chloe: null,
      skill_luna: null,
    };
  }

  async discoverDiskAssets() {
    try {
      let resp = await fetch('/api/assets');
      if (!resp.ok) {
        resp = await fetch('./assets/assets.json');
      }
      if (resp.ok) {
        const data = await resp.json();
        this.diskAssets.images = new Set(data.images || []);
        this.diskAssets.videos = new Set(data.videos || []);
        this.listeners.forEach((fn) => fn(this.state));
      }
    } catch {
      try {
        const resp = await fetch('./assets/assets.json');
        if (resp.ok) {
          const data = await resp.json();
          this.diskAssets.images = new Set(data.images || []);
          this.diskAssets.videos = new Set(data.videos || []);
          this.listeners.forEach((fn) => fn(this.state));
        }
      } catch {
        // ignore
      }
    }
  }

  resolveImage(slotKey, preferredFile, fallbackPath) {
    if (this.runtimeMedia[slotKey]) return this.runtimeMedia[slotKey];
    if (preferredFile && this.diskAssets.images.has(preferredFile)) {
      return `./assets/images/${preferredFile}`;
    }
    return fallbackPath;
  }

  resolveVideo(slotKey, preferredVideoFile) {
    if (this.runtimeMedia[slotKey]) return this.runtimeMedia[slotKey];
    if (preferredVideoFile && this.diskAssets.videos.has(preferredVideoFile)) {
      return `./assets/videos/${preferredVideoFile}`;
    }
    return null;
  }

  getHeroPortraitSrc(heroId) {
    const def = getHeroDef(heroId);
    if (!def) return '';
    return this.resolveImage(`portrait_${heroId}`, def.preferredPortrait, def.fallbackPortrait);
  }

  getHeroCutInSrc(heroId) {
    const def = getHeroDef(heroId);
    if (!def) return '';
    return this.resolveImage(`cutin_${heroId}`, def.preferredCutIn, this.getHeroPortraitSrc(heroId));
  }

  getEnemyPortraitSrc(enemy) {
    if (enemy?.isBoss || enemy?.role === 'boss') {
      return this.resolveImage('enemy_boss_krieg', 'enemy_boss_krieg.jpg', './assets/images/enemy_boss_krieg.jpg');
    }
    if (enemy?.role === 'sniper' || enemy?.role === 'scout') {
      return this.resolveImage('enemy_sniper', 'enemy_sniper.jpg', './assets/images/enemy_sniper.jpg');
    }
    return this.resolveImage('enemy_raider', 'enemy_raider.jpg', './assets/images/enemy_raider.jpg');
  }

  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      const base = createInitialState();
      const troopsByType = { ...base.troopsByType, ...(parsed.troopsByType || {}) };
      const sumTroops = Object.values(troopsByType).reduce((a, b) => a + (b || 0), 0);
      return {
        ...base,
        ...parsed,
        commander: { ...base.commander, ...(parsed.commander || {}) },
        troopsByType,
        troops: sumTroops,
        claimedTacticalQuests: Array.isArray(parsed.claimedTacticalQuests) ? parsed.claimedTacticalQuests : [],
        monetization: {
          ...base.monetization,
          ...(parsed.monetization || {}),
          purchasedStages: Array.isArray(parsed.monetization?.purchasedStages) ? parsed.monetization.purchasedStages : [],
          unlockedHeroCgTiers: { ...(parsed.monetization?.unlockedHeroCgTiers || {}) },
          powerMilestonesSeen: Array.isArray(parsed.monetization?.powerMilestonesSeen) ? parsed.monetization.powerMilestonesSeen : [],
        },
        resources: { ...base.resources, ...(parsed.resources || {}) },
        harvestBuffer: { ...base.harvestBuffer, ...(parsed.harvestBuffer || {}) },
        buildings: { ...base.buildings, ...(parsed.buildings || {}) },
        heroes: { ...base.heroes, ...(parsed.heroes || {}) },
        qa: { ...base.qa, ...(parsed.qa || {}) },
      };
    } catch {
      return createInitialState();
    }
  }

  save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.state)); } catch { /* ignore */ }
  }

  resetSave() {
    localStorage.removeItem(SAVE_KEY);
    this.state = createInitialState();
    this.emit();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    this.save();
    this.listeners.forEach((fn) => fn(this.state));
  }

  getTotalPop() {
    const fDef = getBuildingDef('furnace');
    return fDef.popByLevel[this.state.buildings.furnace.level - 1] || 14;
  }

  getAssignedPop() {
    return Object.values(this.state.buildings).reduce((sum, b) => sum + (b.workers || 0), 0);
  }

  getTemperature() {
    const fDef = getBuildingDef('furnace');
    let temp = fDef.tempByLevel[this.state.buildings.furnace.level - 1] ?? -38;
    if (this.state.overdrive && this.state.resources.coal > 0) temp += 14;
    return temp;
  }

  getTotalTroops() {
    const t = this.state.troopsByType || { shield: 0, lancer: 0, marksman: 0 };
    const total = (t.shield || 0) + (t.lancer || 0) + (t.marksman || 0);
    this.state.troops = total;
    return total;
  }

  getCommanderNextExp() {
    return 100 + (this.state.commander.level - 1) * 60;
  }

  addCommanderExp(amt) {
    if (!amt || amt <= 0) return { leveledUp: false, level: this.state.commander.level };
    const cmd = this.state.commander;
    let leveledUp = false;
    cmd.exp += amt;
    while (cmd.level < 10 && cmd.exp >= this.getCommanderNextExp()) {
      cmd.exp -= this.getCommanderNextExp();
      cmd.level += 1;
      leveledUp = true;
    }
    if (cmd.level >= 10) cmd.exp = 0;
    return { leveledUp, level: cmd.level };
  }

  getCommanderBonuses() {
    const lv = this.state.commander?.level || 1;
    return {
      yieldPct: (lv - 1) * 5,
      combatPct: (lv - 1) * 6,
    };
  }

  setTroopPreset(presetId) {
    this.state.troopPreset = presetId;
    this.emit();
  }

  getFormationAnalysis(stageId = 1) {
    const preset = getTroopPresetDef(this.state.troopPreset);
    const enemyBias = STAGE_ENEMY_BIAS[stageId] || 'lancer';
    const domDef = getTroopTypeDef(preset.dominant);
    const counterActive = domDef?.counters === enemyBias;

    const deployed = this.state.squad
      .map((hid, idx) => (hid && this.state.heroes[hid]?.unlocked ? { def: getHeroDef(hid), idx } : null))
      .filter(Boolean);
    const hasFrontShield = deployed.some((d) => d.idx < 2 && d.def.role === 'shield');
    const hasBackDps = deployed.some((d) => d.idx >= 2 || d.def.role === 'control' || d.def.role === 'assassin' || d.def.role === 'sniper');
    const heroSynergy = hasFrontShield && hasBackDps && deployed.length >= 2;
    const specialtyMatch = deployed.some((d) => d.def.troopSpecialty === preset.dominant) || preset.id === 'balanced';

    let hpMult = preset.hpMult;
    let atkMult = preset.atkMult;
    const rageMult = preset.rageMult;
    if (heroSynergy) {
      hpMult += 0.08;
      atkMult += 0.08;
    }
    if (specialtyMatch) atkMult += 0.08;
    if (counterActive) atkMult += 0.15;

    const powerMult = (hpMult * 0.4 + atkMult * 0.6);
    const tags = [];
    if (counterActive) {
      const biasDef = getTroopTypeDef(enemyBias);
      tags.push({
        type: 'counter',
        en: `Counter Active (${domDef.name.en} > ${biasDef.name.en}) +15% ATK`,
        zh: `兵种克制生效（${domDef.name.zh}克制${biasDef.name.zh}）攻击 +15%`,
      });
    }
    if (heroSynergy) {
      tags.push({
        type: 'synergy',
        en: 'Squad Synergy (Shield + DPS) +8% All Stats',
        zh: '阵容搭配加成（前排抗伤 + 后排输出）全属性 +8%',
      });
    }
    if (specialtyMatch) {
      tags.push({
        type: 'match',
        en: 'Hero-Troop Specialty Bonus +8% ATK',
        zh: '将领带兵专精契合 · 全军攻击 +8%',
      });
    }
    return { preset, enemyBias, counterActive, heroSynergy, specialtyMatch, hpMult, atkMult, rageMult, powerMult, tags };
  }

  getBuildingRatePerSec(buildingId) {
    const def = getBuildingDef(buildingId);
    const b = this.state.buildings[buildingId];
    if (!def?.produces || !b || b.workers <= 0) return 0;
    const base = (def.baseRatePerMin / 60) * (1 + (b.level - 1) * 0.45);
    const workerFactor = 0.45 + b.workers * 0.45;
    let mult = 1 + this.getCommanderBonuses().yieldPct / 100;
    if (this.state.overdrive && this.state.resources.coal > 0) mult += 0.4;
    if (this.state.heroes.victoria?.unlocked) mult += 0.16;
    if (this.state.heroes.helena?.unlocked && buildingId === 'foundry') mult += 0.2;
    if (this.state.heroes.hannah?.unlocked && buildingId === 'cookhouse') mult += 0.18;
    if (this.state.heroes.carmen?.unlocked && buildingId === 'coalmine') mult += 0.2;
    if (this.state.heroes.mia?.unlocked && buildingId === 'sawmill') mult += 0.18;
    if (this.state.heroes.chloe?.unlocked && buildingId === 'cookhouse') mult += 0.15;
    if (this.state.capturedNodes.includes('north_relay')) mult += 0.15;
    return base * workerFactor * mult;
  }

  getNetRatePerMin(resKey) {
    let perSec = 0;
    for (const def of BUILDINGS_DEF) {
      if (def.produces === resKey) perSec += this.getBuildingRatePerSec(def.id);
    }
    if (resKey === 'coal' && this.state.overdrive) perSec -= 0.45;
    return Math.round(perSec * 60);
  }

  getHeroStats(heroId) {
    const def = getHeroDef(heroId);
    const h = this.state.heroes[heroId];
    if (!def || !h) return null;
    const lvMult = 1 + (h.level - 1) * 0.18;
    const starMult = 1 + (h.stars - 1) * 0.25;
    const bondMult = 1 + Math.floor(h.affection / 25) * 0.06;
    const scale = lvMult * starMult * bondMult;
    return {
      hp: Math.round(def.baseHp * scale),
      atk: Math.round(def.baseAtk * scale),
      def: Math.round(def.baseDef * scale),
      power: Math.round((def.baseHp * 0.35 + def.baseAtk * 2.4 + def.baseDef * 1.6) * scale),
    };
  }

  getSquadPower(stageId = null) {
    const t = this.state.troopsByType || { shield: 15, lancer: 10, marksman: 10 };
    let power = (t.shield || 0) * 18 + (t.lancer || 0) * 20 + (t.marksman || 0) * 20;
    this.state.troops = (t.shield || 0) + (t.lancer || 0) + (t.marksman || 0);
    for (const hid of this.state.squad) {
      if (hid && this.state.heroes[hid]?.unlocked) power += this.getHeroStats(hid)?.power || 0;
    }
    if (this.state.heroes.vivian?.unlocked) power = Math.round(power * 1.15);
    if (this.state.heroes.helena?.unlocked) power = Math.round(power * 1.1);
    if (this.state.sovereignHeroId) power = Math.round(power * 1.12);
    power = Math.round(power * (1 + this.getCommanderBonuses().combatPct / 100));
    if (stageId) {
      const analysis = this.getFormationAnalysis(stageId);
      power = Math.round(power * analysis.powerMult);
    }
    return power;
  }

  getTotalCampPower() {
    let sum = this.getTotalTroops() * 19;
    for (const def of HEROES_DEF) {
      if (this.state.heroes[def.id]?.unlocked) sum += this.getHeroStats(def.id).power;
    }
    for (const b of Object.values(this.state.buildings)) sum += b.level * 125;
    sum = Math.round(sum * (1 + this.getCommanderBonuses().combatPct / 100));
    return sum;
  }

  tickSecond() {
    const now = Date.now();
    let changed = false;

    for (const def of BUILDINGS_DEF) {
      const b = this.state.buildings[def.id];
      if (b.upgradeEndAt > 0 && now >= b.upgradeEndAt) {
        b.upgradeEndAt = 0;
        b.level = Math.min(def.maxLevel, b.level + 1);
        this.addCommanderExp(30);
        changed = true;
      }
      if (def.produces) {
        const gain = this.getBuildingRatePerSec(def.id);
        if (gain > 0) {
          this.state.harvestBuffer[def.id] = Math.min(500, (this.state.harvestBuffer[def.id] || 0) + gain);
          this.state.resources[def.produces] += gain * 0.35;
          changed = true;
        }
      }
    }

    if (this.state.overdrive) {
      if (this.state.resources.coal > 0.5) {
        this.state.resources.coal = Math.max(0, this.state.resources.coal - 0.45);
      } else {
        this.state.overdrive = false;
      }
      changed = true;
    }

    if (changed) this.emit();
  }

  collectBuilding(buildingId) {
    const def = getBuildingDef(buildingId);
    if (!def?.produces) return 0;
    const amt = Math.floor(this.state.harvestBuffer[buildingId] || 0);
    if (amt <= 0) return 0;
    this.state.resources[def.produces] += amt;
    this.state.harvestBuffer[buildingId] -= amt;
    this.emit();
    return amt;
  }

  collectAll() {
    let total = 0;
    for (const id of Object.keys(this.state.harvestBuffer)) total += this.collectBuilding(id);
    return total;
  }

  canAfford(cost) {
    if (!cost) return false;
    return Object.entries(cost).every(([k, v]) => (this.state.resources[k] || 0) >= v);
  }

  spend(cost) {
    if (!this.canAfford(cost)) return false;
    for (const [k, v] of Object.entries(cost)) this.state.resources[k] -= v;
    return true;
  }

  grantRewards(reward) {
    if (!reward) return;
    for (const [k, v] of Object.entries(reward)) {
      if (k in this.state.resources) this.state.resources[k] += v;
    }
    if (reward.unlockHero && this.state.heroes[reward.unlockHero]) {
      const h = this.state.heroes[reward.unlockHero];
      if (!h.unlocked) {
        h.unlocked = true;
        const emptyIdx = this.state.squad.indexOf(null);
        if (emptyIdx !== -1) this.state.squad[emptyIdx] = reward.unlockHero;
      } else h.shards += 20;
    }
    this.addCommanderExp(25);
    this.emit();
  }

  startUpgrade(buildingId) {
    const def = getBuildingDef(buildingId);
    const b = this.state.buildings[buildingId];
    if (!def || !b || b.level >= def.maxLevel || b.upgradeEndAt > 0) return false;
    const cost = def.costs[b.level];
    if (!this.spend(cost)) return false;
    b.upgradeEndAt = Date.now() + (def.upgradeTimes[b.level] || 5) * 1000;
    this.emit();
    return true;
  }

  speedupBuilding(buildingId) {
    const def = getBuildingDef(buildingId);
    const b = this.state.buildings[buildingId];
    if (!def || !b || b.upgradeEndAt <= 0) return false;
    b.upgradeEndAt = 0;
    b.level = Math.min(def.maxLevel, b.level + 1);
    this.addCommanderExp(35);
    this.emit();
    return true;
  }

  adjustWorkers(buildingId, delta) {
    const def = getBuildingDef(buildingId);
    const b = this.state.buildings[buildingId];
    if (!def?.canAssignWorkers || !b) return false;
    if (delta > 0) {
      if (b.workers >= def.maxWorkers || this.getAssignedPop() >= this.getTotalPop()) return false;
      b.workers += 1;
    } else if (delta < 0) {
      if (b.workers <= 0) return false;
      b.workers -= 1;
    }
    this.emit();
    return true;
  }

  trainTroopType(typeId) {
    const def = getTroopTypeDef(typeId);
    if (!def || !this.spend(def.cost)) return false;
    this.state.troopsByType[typeId] = (this.state.troopsByType[typeId] || 0) + def.batch;
    this.state.troopsTrainedCount = (this.state.troopsTrainedCount || 0) + 1;
    this.getTotalTroops();
    this.addCommanderExp(25);
    this.emit();
    return true;
  }

  trainTroops() {
    return this.trainTroopType('shield');
  }

  healWounded() {
    if (this.state.woundedTroops <= 0) return false;
    const foodCost = Math.max(20, this.state.woundedTroops * 3);
    if (!this.spend({ food: foodCost })) return false;
    this.state.troopsByType.shield = (this.state.troopsByType.shield || 0) + this.state.woundedTroops;
    this.state.woundedTroops = 0;
    this.getTotalTroops();
    this.addCommanderExp(20);
    this.emit();
    return true;
  }

  levelUpHero(heroId) {
    const h = this.state.heroes[heroId];
    if (!h?.unlocked) return false;
    const cost = { food: 45 + h.level * 25 };
    if (!this.spend(cost)) return false;
    h.level += 1;
    this.addCommanderExp(22);
    this.emit();
    return true;
  }

  ascendHero(heroId) {
    const h = this.state.heroes[heroId];
    if (!h?.unlocked || h.stars >= 5) return false;
    const needed = 10 + h.stars * 10;
    if (h.shards < needed) return false;
    h.shards -= needed;
    h.stars += 1;
    this.addCommanderExp(40);
    this.emit();
    return true;
  }

  boostAffection(heroId, amount, cost = null) {
    const h = this.state.heroes[heroId];
    if (!h?.unlocked) return false;
    if (cost && !this.spend(cost)) return false;
    h.affection = Math.min(100, h.affection + amount);
    this.addCommanderExp(20);
    this.emit();
    return true;
  }

  getCurrentChapter() { return CHAPTERS_DEF[this.state.chapterIndex] || null; }

  claimCurrentChapter() {
    const ch = this.getCurrentChapter();
    if (!ch || ch.progress(this.state) < ch.target) return false;
    this.grantRewards(ch.reward);
    this.addCommanderExp(65);
    if (this.state.chapterIndex < CHAPTERS_DEF.length) this.state.chapterIndex += 1;
    this.emit();
    return true;
  }

  claimTacticalQuest(questId) {
    const q = TACTICAL_QUESTS_DEF.find((item) => item.id === questId);
    if (!q || this.state.claimedTacticalQuests.includes(questId)) return false;
    if (q.progress(this.state) < q.target) return false;
    this.state.claimedTacticalQuests.push(questId);
    this.grantRewards(q.reward);
    this.addCommanderExp(q.expReward || 50);
    this.emit();
    return true;
  }

  calcVipLevel(totalRmb) {
    if (totalRmb >= 648) return 6;
    if (totalRmb >= 328) return 5;
    if (totalRmb >= 198) return 4;
    if (totalRmb >= 98) return 3;
    if (totalRmb >= 30) return 2;
    if (totalRmb >= 6) return 1;
    return 0;
  }

  _grantHeroUnlockOrShards(heroId, shardsIfOwned = 25) {
    const h = this.state.heroes[heroId];
    if (!h) return;
    if (!h.unlocked) {
      h.unlocked = true;
      const emptyIdx = this.state.squad.indexOf(null);
      if (emptyIdx !== -1) this.state.squad[emptyIdx] = heroId;
    } else {
      h.shards += shardsIfOwned;
    }
  }

  purchaseFunnelStage(stageId) {
    const stage = getFunnelStage(stageId);
    if (!stage) return null;
    const m = this.state.monetization;
    const alreadyOwned = m.purchasedStages.includes(stageId);
    if (!alreadyOwned) {
      m.purchasedStages.push(stageId);
      m.totalRmb += stage.priceRmb;
      m.vipLevel = this.calcVipLevel(m.totalRmb);
      if (stage.rewards) this.grantRewards(stage.rewards);
      if (stage.extraUnlockHero) this._grantHeroUnlockOrShards(stage.extraUnlockHero, 30);
      if (stage.heroId) {
        const list = m.unlockedHeroCgTiers[stage.heroId] || [];
        if (!list.includes(stage.tierNum)) list.push(stage.tierNum);
        m.unlockedHeroCgTiers[stage.heroId] = list;
        this.boostAffection(stage.heroId, 25);
      }
      if (stage.id === 'stage4_sovereign_vip') {
        m.paradeActive = true;
        this.state.sovereignHeroId = m.paradeHeroId || 'evelyn';
      }
      this.addCommanderExp(60);
      this.emit();
    }
    return { alreadyOwned, stage };
  }

  unlockHeroCgTier(heroId, tierNum, priceRmb = 0) {
    const h = this.state.heroes[heroId];
    if (!h) return false;
    const m = this.state.monetization;
    const list = m.unlockedHeroCgTiers[heroId] || [];
    const already = this.isHeroCgTierUnlocked(heroId, tierNum);
    if (!already) {
      list.push(tierNum);
      m.unlockedHeroCgTiers[heroId] = list;
      if (priceRmb > 0) {
        m.totalRmb += priceRmb;
        m.vipLevel = this.calcVipLevel(m.totalRmb);
      }
      if (!h.unlocked) this._grantHeroUnlockOrShards(heroId, 20);
      h.stars = Math.min(5, h.stars + 1);
      h.affection = Math.min(100, h.affection + 25);
      if (tierNum === 4) {
        m.paradeActive = true;
        m.paradeHeroId = heroId;
        this.state.sovereignHeroId = heroId;
      }
      this.addCommanderExp(35);
      this.emit();
    }
    return !already;
  }

  isHeroCgTierUnlocked(heroId, tierNum) {
    const m = this.state.monetization;
    if ((m.unlockedHeroCgTiers[heroId] || []).includes(tierNum)) return true;
    const matchingStage = FUNNEL_STAGES.find((s) => s.tierNum === tierNum);
    return Boolean(matchingStage && m.purchasedStages.includes(matchingStage.id));
  }

  setParadeHero(heroId) {
    if (!this.state.heroes[heroId]?.unlocked) return;
    this.state.monetization.paradeHeroId = heroId;
    this.state.sovereignHeroId = heroId;
    this.emit();
  }

  toggleParade(active) {
    this.state.monetization.paradeActive = Boolean(active);
    this.emit();
  }

  consumePowerValidationMilestone() {
    const m = this.state.monetization;
    if (this.state.buildings.furnace.level >= 2 && !m.powerMilestonesSeen.includes('furnace_lv2')) {
      m.powerMilestonesSeen.push('furnace_lv2');
      this.emit();
      return FUNNEL_STAGES[1];
    }
    if (this.state.ralliesCompleted >= 1 && !m.powerMilestonesSeen.includes('rally_win')) {
      m.powerMilestonesSeen.push('rally_win');
      this.emit();
      return FUNNEL_STAGES[2];
    }
    return null;
  }

  setRuntimeMedia(slotKey, file) {
    if (this.runtimeMedia[slotKey]) URL.revokeObjectURL(this.runtimeMedia[slotKey]);
    this.runtimeMedia[slotKey] = file ? URL.createObjectURL(file) : null;
    this.emit();
  }
}

export const store = new GameStore();
