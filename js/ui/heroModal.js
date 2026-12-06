import { HEROES_DEF, getHeroDef } from '../data/heroes.js';
import { getTroopTypeDef } from '../data/troops.js';
import { DEMO_PAYWALL_NOTE, HERO_CG_TIERS } from '../data/monetization.js';
import { pick, t } from '../i18n.js';
import { store } from '../state.js';
import { sfx } from '../audio/sfx.js';
import { iconSvg } from '../icons.js';

export class HeroModal {
  constructor(callbacks) {
    this.callbacks = callbacks;
    this.selectedHeroId = 'evelyn';
    this.activeTab = 'prog';
    this.scenarioIdx = 0;
    this.lastReply = null;
  }

  open(heroId = null) {
    if (heroId) this.selectedHeroId = heroId;
    this.lastReply = null;
    this.render();
  }

  render() {
    const backdrop = document.getElementById('modal-backdrop');
    const container = document.getElementById('modal-container');
    backdrop.classList.remove('hidden');

    const def = getHeroDef(this.selectedHeroId) || HEROES_DEF[0];
    const h = store.state.heroes[def.id];
    const stats = store.getHeroStats(def.id);
    const bondTier = Math.min(3, Math.floor(h.affection / 25));
    const lvCost = 45 + h.level * 25;
    const ascendNeed = 10 + h.stars * 10;
    const scenarios = def.flirtScenarios || [];
    const curScenario = scenarios[this.scenarioIdx % Math.max(1, scenarios.length)];

    container.innerHTML = `
      <div class="modal-header">
        <h2 class="modal-title">🛡️ <span>${t('nav_heroes')} · ${HEROES_DEF.length}</span></h2>
        <button id="modal-close-btn" class="icon-close-btn">✕</button>
      </div>
      <div class="modal-body">
        <div class="hero-layout">
          <div class="hero-sidebar">
            ${HEROES_DEF.map((item) => {
              const st = store.state.heroes[item.id];
              return `
                <button class="hero-card-item ${item.id === def.id ? 'active' : ''} ${!st.unlocked ? 'locked' : ''}" data-pick-hero="${item.id}">
                  <img class="hero-thumb" src="${store.getHeroPortraitSrc(item.id)}" alt="${pick(item.name)}" />
                  <div class="hero-card-meta">
                    <div style="display:flex;align-items:center;gap:6px">
                      <span class="rarity-tag rarity-${item.rarity}">${item.rarity}</span>
                      <span style="font-size:10px;color:var(--amber-bright)">${'★'.repeat(st.stars)}</span>
                    </div>
                    <div class="hero-card-name">${pick(item.name)}</div>
                    <div class="hero-card-sub">${st.unlocked ? `Lv.${st.level} · ❤️ ${st.affection}%` : `🔒 ${t('lbl_locked')}`}</div>
                  </div>
                </button>
              `;
            }).join('')}
          </div>

          <div class="hero-stage">
            <div class="hero-portrait-frame" style="border-color:${def.color}">
              <img class="hero-portrait-img" src="${store.getHeroPortraitSrc(def.id)}" alt="${pick(def.name)}" />
              <div class="hero-portrait-caption">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px">
                  <span class="rarity-tag rarity-${def.rarity}">${def.rarity}</span>
                  <span style="font-size:11px;font-weight:700;color:${def.color}">${pick(def.roleLabel)}</span>
                  ${(() => {
                    const tp = getTroopTypeDef(def.troopSpecialty);
                    return tp ? `<span style="font-size:10px;padding:1px 6px;border-radius:4px;background:rgba(14,22,36,0.9);border:1px solid var(--border-steel);color:var(--frost)">${tp.icon} ${pick(tp.name)}</span>` : '';
                  })()}
                </div>
                <div style="font-size:19px;font-weight:900">${pick(def.name)}</div>
                <div style="font-size:11px;color:#cbd5e1;margin-top:2px">${pick(def.archetype)}</div>
              </div>
            </div>
            <div class="hero-stage-actions">
              <button id="btn-preview-skill-cg" class="btn-action" style="padding:9px 8px;font-size:12px">
                ⚡ ${t('hero_preview_cg')}
              </button>
              <button id="btn-preview-entry-cg" class="btn-action btn-action-cyan" style="padding:9px 8px;font-size:12px">
                🎬 ${t('hero_entry_cg')}
              </button>
            </div>
          </div>

          <div class="hero-details-panel">
            <div class="subtab-bar">
              <button class="subtab-btn ${this.activeTab === 'prog' ? 'active' : ''}" data-hero-tab="prog">⚔️ ${t('hero_tab_prog')}</button>
              <button class="subtab-btn ${this.activeTab === 'bond' ? 'active' : ''}" data-hero-tab="bond">🕯️ ${t('hero_tab_bond')}</button>
            </div>

            ${
              !h.unlocked
                ? `<div class="drawer-card" style="border-color:var(--amber)">
                    <p style="margin:0 0 10px;font-size:13px">${t('hero_locked')}</p>
                    <button id="btn-goto-recruit" class="btn-action btn-action-cyan">📡 ${t('nav_recruit')}</button>
                  </div>`
                : ''
            }

            ${
              this.activeTab === 'prog'
                ? `
                  <p style="margin:0;font-size:13px;line-height:1.5;color:#cbd5e1">${pick(def.lore)}</p>
                  <div class="stat-grid-2">
                    <div class="mini-stat-box"><div class="mini-stat-label">${t('lbl_power')}</div><div class="mini-stat-val" style="color:var(--amber-bright)">${stats.power}</div></div>
                    <div class="mini-stat-box"><div class="mini-stat-label">${t('lbl_hp')}</div><div class="mini-stat-val">${stats.hp}</div></div>
                    <div class="mini-stat-box"><div class="mini-stat-label">${t('lbl_atk')}</div><div class="mini-stat-val">${stats.atk}</div></div>
                    <div class="mini-stat-box"><div class="mini-stat-label">${t('lbl_def')}</div><div class="mini-stat-val">${stats.def}</div></div>
                  </div>
                  <div class="drawer-card">
                    <h4>${t('hero_skill')}: ${pick(def.skill.name)}</h4>
                    <p style="margin:0;font-size:12px;line-height:1.5;color:#cbd5e1">${pick(def.skill.desc)}</p>
                  </div>
                  <div class="drawer-card">
                    <h4>${t('hero_passive')}</h4>
                    <div style="font-size:12px;color:var(--emerald);font-weight:700">${pick(def.campBonus)}</div>
                  </div>
                  ${
                    h.unlocked
                      ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
                          <button id="btn-hero-levelup" class="btn-action" ${store.state.resources.food < lvCost ? 'disabled' : ''}>
                            ⬆️ ${t('hero_level_up')} (${iconSvg('food', 13)} ${lvCost})
                          </button>
                          <button id="btn-hero-ascend" class="btn-action btn-action-cyan" ${h.shards < ascendNeed || h.stars >= 5 ? 'disabled' : ''}>
                            ★ ${t('hero_ascend')} (${h.shards}/${ascendNeed})
                          </button>
                        </div>`
                      : ''
                  }
                `
                : `
                  <div class="drawer-card">
                    <h4>${t('lbl_bond_rel')} · ❤️ ${h.affection}/100</h4>
                    <div class="bond-stage-row">
                      ${def.bondStages.map((st, idx) => `
                        <div class="bond-pill ${idx <= bondTier && h.unlocked ? 'reached' : ''}">${pick(st)}</div>
                      `).join('')}
                    </div>
                    <div style="margin-top:8px;font-size:12px;color:#f472b6;font-weight:700">
                      ${t('hero_bond_bonus')}: +${Math.floor(h.affection / 25) * 6}% ${t('lbl_all_stats')}
                    </div>
                  </div>

                  ${curScenario ? `<div class="flirt-scene-box">${pick(curScenario.scene)}</div>` : ''}
                  ${this.lastReply ? `<div class="dialogue-box">${pick(this.lastReply)}</div>` : ''}

                  ${
                    h.unlocked && curScenario
                      ? `<div style="display:flex;flex-direction:column;gap:8px">
                          ${curScenario.choices.map((ch, idx) => `
                            <button class="flirt-choice-btn" data-flirt-choice="${idx}">
                              💬 ${pick(ch.label)} <span style="color:var(--amber-bright)">(+${ch.gain} ${t('lbl_bond_pts')})</span>
                            </button>
                          `).join('')}
                          <button id="btn-bond-gift" class="btn-action" ${store.state.resources.food < 40 ? 'disabled' : ''}>
                            🥃 ${t('hero_bond_gift')} (${iconSvg('food', 13)} 40)
                          </button>
                          <button id="btn-bond-cinema" class="btn-action btn-action-cyan">
                            🔥 ${t('hero_bond_cg')}
                          </button>
                        </div>`
                      : ''
                  }

                  <!-- 4-Tier Commercial Attitude Reversal CG Ladder -->
                  <div class="drawer-card" style="border-color:rgba(251,191,36,0.5)">
                    <h4>💎 ${t('hero_cg_ladder_hdr')}</h4>
                    <div style="font-size:10px;color:#fde68a;margin-bottom:8px;line-height:1.4">
                      ${pick(DEMO_PAYWALL_NOTE)}
                    </div>
                    <div class="cg-tier-grid">
                      ${HERO_CG_TIERS.map((gt) => {
                        const unlockedTier = store.isHeroCgTierUnlocked(def.id, gt.tier);
                        return `
                          <button class="preset-btn ${unlockedTier ? 'active' : ''}" data-cg-tier="${gt.tier}" data-cg-price="${gt.priceRmb}">
                            <div style="display:flex;justify-content:space-between;align-items:center;width:100%">
                              <span style="font-size:11px;font-weight:900;color:${unlockedTier ? 'var(--emerald)' : 'var(--amber-bright)'}">${pick(gt.name)}</span>
                              <span style="font-size:10px;font-weight:900;color:#fff;background:rgba(180,83,9,0.75);padding:1px 5px;border-radius:4px">¥${gt.priceRmb}</span>
                            </div>
                            <span style="font-size:10px;color:#cbd5e1">${pick(gt.hookVerb)}</span>
                            <span style="font-size:10px;font-weight:800;color:${unlockedTier ? 'var(--frost)' : '#fde047'}">
                              ${unlockedTier ? `▶ ${t('btn_replay_stage_cg')}` : `🔓 ${pick(gt.tag)}`}
                            </span>
                          </button>
                        `;
                      }).join('')}
                    </div>
                  </div>
                `
            }
          </div>
        </div>
      </div>
    `;

    document.getElementById('modal-close-btn').addEventListener('click', () => { sfx.playClick(); this.callbacks.closeModal(); });
    container.querySelectorAll('[data-pick-hero]').forEach((btn) => {
      btn.addEventListener('click', () => { sfx.playClick(); this.selectedHeroId = btn.dataset.pickHero; this.scenarioIdx = 0; this.lastReply = null; this.render(); });
    });
    container.querySelectorAll('[data-hero-tab]').forEach((btn) => {
      btn.addEventListener('click', () => { sfx.playClick(); this.activeTab = btn.dataset.heroTab; this.render(); });
    });
    document.getElementById('btn-preview-skill-cg')?.addEventListener('click', () => { sfx.playClick(); this.callbacks.playSkillCg(def.id, { mode: 'preview' }); });
    document.getElementById('btn-preview-entry-cg')?.addEventListener('click', () => { sfx.playClick(); this.callbacks.playEntryCg(def.id); });
    document.getElementById('btn-goto-recruit')?.addEventListener('click', () => { sfx.playClick(); this.callbacks.openRecruit(); });
    document.getElementById('btn-hero-levelup')?.addEventListener('click', () => { if (store.levelUpHero(def.id)) { sfx.playBuild(); this.render(); } });
    document.getElementById('btn-hero-ascend')?.addEventListener('click', () => { if (store.ascendHero(def.id)) { sfx.playVictory(); this.render(); } });

    const checkTierEscalation = (prevAffection) => {
      const nextTier = Math.min(3, Math.floor(store.state.heroes[def.id].affection / 25));
      const prevTier = Math.min(3, Math.floor(prevAffection / 25));
      if (nextTier > prevTier) {
        this.callbacks.playBondEscalation(def.id, nextTier, { onComplete: () => this.render() });
      }
    };

    container.querySelectorAll('[data-flirt-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ch = curScenario?.choices[Number(btn.dataset.flirtChoice)];
        if (!ch) return;
        const prevAff = store.state.heroes[def.id].affection;
        sfx.playHeartbeat();
        store.boostAffection(def.id, ch.gain);
        this.lastReply = ch.reply;
        if (scenarios.length > 1) this.scenarioIdx += 1;
        this.render();
        checkTierEscalation(prevAff);
      });
    });

    document.getElementById('btn-bond-gift')?.addEventListener('click', () => {
      const prevAff = store.state.heroes[def.id].affection;
      if (store.boostAffection(def.id, 25, { food: 40 })) {
        sfx.playCollect();
        this.lastReply = {
          en: '"Hot stew and private reserve in the middle of a blizzard… You sure know how to win someone over, Commander."',
          zh: '“暴雪夜里还有热饭和私藏好酒……长官，你可真会收买人心。”',
        };
        this.render();
        checkTierEscalation(prevAff);
      }
    });

    document.getElementById('btn-bond-cinema')?.addEventListener('click', () => {
      sfx.playClick();
      this.callbacks.playBondEscalation(def.id, bondTier, { onComplete: () => this.render() });
    });

    container.querySelectorAll('[data-cg-tier]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tierNum = Number(btn.dataset.cgTier);
        const priceRmb = Number(btn.dataset.cgPrice || 0);
        const tierMeta = HERO_CG_TIERS.find((item) => item.tier === tierNum);
        const newlyUnlocked = store.unlockHeroCgTier(def.id, tierNum, priceRmb);
        if (newlyUnlocked) {
          sfx.playVictory();
          this.callbacks.toast(`${pick(def.name)} · ${pick(tierMeta.name)} (${pick({ en: 'Demo Unlocked', zh: '演示解锁成功' })})`);
        } else {
          sfx.playClick();
        }
        const bc = def.bondCutscene;
        this.callbacks.playCommercialCg({
          heroId: def.id,
          title: `${pick(def.name)} · ${pick(tierMeta.name)}`,
          badgeText: `${pick(tierMeta.name)} · ¥${priceRmb}`,
          beforeSpeaker: bc?.shots?.[0] ? pick(bc.shots[0].speaker) : pick(def.name),
          beforeLine: bc?.shots?.[0] ? pick(bc.shots[0].line) : pick(def.lore),
          proofStamp: pick({
            en: `💎 ${pick(tierMeta.name)} · VIP ${store.state.monetization.vipLevel} Bond Unlocked`,
            zh: `💎 ${pick(tierMeta.name)} · VIP ${store.state.monetization.vipLevel} 专属逆转已解锁`,
          }),
          afterSpeaker: bc?.shots?.[1] ? pick(bc.shots[1].speaker) : pick(def.name),
          afterLine: bc?.shots?.[1] ? pick(bc.shots[1].line) : pick(def.entryCg?.oathLine),
          priceRmb,
          onComplete: () => this.render(),
        });
      });
    });
  }
}
