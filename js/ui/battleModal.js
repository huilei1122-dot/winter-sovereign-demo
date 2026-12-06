import { HEROES_DEF, getHeroDef } from '../data/heroes.js';
import { STAGES_DEF } from '../data/stages.js';
import { TROOP_PRESETS } from '../data/troops.js';
import { pick, t } from '../i18n.js';
import { store } from '../state.js';
import { sfx } from '../audio/sfx.js';
import { BattleEngine } from '../render/battleCanvas.js';
import { iconSvg } from '../icons.js';

export class BattleModal {
  constructor(callbacks) {
    this.callbacks = callbacks;
    this.selectedStageId = 1;
    this.engine = null;
  }

  open(stageId = null) {
    if (stageId) this.selectedStageId = stageId;
    this.renderPrep();
  }

  closeEngine() {
    if (this.engine) { this.engine.stop(); this.engine = null; }
  }

  renderPrep() {
    this.closeEngine();
    const backdrop = document.getElementById('modal-backdrop');
    const container = document.getElementById('modal-container');
    backdrop.classList.remove('hidden');

    const stage = STAGES_DEF.find((s) => s.id === this.selectedStageId) || STAGES_DEF[0];
    const sqPower = store.getSquadPower(stage.id);
    const formation = store.getFormationAnalysis(stage.id);
    const tCounts = store.state.troopsByType || { shield: 15, lancer: 10, marksman: 10 };

    container.innerHTML = `
      <div class="modal-header">
        <h2 class="modal-title">⚔️ <span>${t('battle_title')}</span></h2>
        <button id="modal-close-btn" class="icon-close-btn">✕</button>
      </div>
      <div class="modal-body">
        <div class="battle-layout">
          <div class="battle-prep-grid">
            <div class="stage-list">
              <div style="font-size:11px;font-weight:800;color:var(--frost);letter-spacing:0.08em">${t('battle_select_stage')}</div>
              ${STAGES_DEF.map((st) => {
                const cleared = store.state.clearedStages.includes(st.id);
                return `
                  <button class="stage-card ${st.id === stage.id ? 'active' : ''}" data-stage-id="${st.id}">
                    <div style="display:flex;justify-content:space-between;align-items:center">
                      <span style="font-size:13px;font-weight:800">${pick(st.name)}</span>
                      <span>${cleared ? '✅' : '⚔️'}</span>
                    </div>
                    <div style="font-size:11px;color:var(--amber-bright);margin-top:4px">${t('lbl_rec_power')}: ${st.recPower}</div>
                    <div style="font-size:11px;color:var(--text-muted);margin-top:2px">${iconSvg('chips', 12)} ${pick(st.rewardLabel)}</div>
                  </button>
                `;
              }).join('')}
            </div>

            <div class="formation-panel">
              <div>
                <h3 style="margin:0 0 4px;font-size:17px">${pick(stage.name)}</h3>
                <p style="margin:0 0 8px;font-size:12px;color:var(--text-muted)">${pick(stage.desc)}</p>

                <!-- Enemy Faction Intel Preview -->
                <div class="drawer-card" style="margin-bottom:9px;padding:8px 10px;border-color:rgba(239,68,68,0.45);background:rgba(127,29,29,0.16)">
                  <h4 style="color:#fca5a5;margin-bottom:6px">${t('lbl_enemy_intel')}</h4>
                  <div style="display:flex;gap:7px;flex-wrap:wrap">
                    ${stage.enemies.map((e) => `
                      <span style="display:inline-flex;align-items:center;gap:6px;font-size:11px;padding:3px 8px 3px 4px;border-radius:6px;background:rgba(9,13,20,0.88);border:1px solid ${e.isBoss ? '#f59e0b' : 'rgba(239,68,68,0.35)'}">
                        <img src="${store.getEnemyPortraitSrc(e)}" alt="${pick(e.name)}" style="width:26px;height:33px;object-fit:cover;object-position:top;border-radius:4px;border:1px solid ${e.isBoss ? '#f59e0b' : '#ef4444'}" />
                        <span>${e.isBoss ? '💀 ' : ''}${pick(e.name)} (${t('lbl_hp')} ${e.hp})</span>
                      </span>
                    `).join('')}
                  </div>
                </div>

                <!-- Troop Ratio & Counter Triangle -->
                <div class="drawer-card" style="margin-bottom:9px;padding:8px 10px">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                    <span style="font-size:11px;font-weight:900;color:var(--amber-bright)">${t('troop_preset_hdr')}</span>
                    <span style="font-size:11px;color:#cbd5e1">🛡️ ${tCounts.shield || 0} · 🔱 ${tCounts.lancer || 0} · 🎯 ${tCounts.marksman || 0}</span>
                  </div>
                  <div class="troop-preset-row">
                    ${TROOP_PRESETS.map((p) => `
                      <button class="preset-btn ${store.state.troopPreset === p.id ? 'active' : ''}" data-preset="${p.id}">
                        <span style="font-size:11px;font-weight:800;color:#f8fafc">${pick(p.name)}</span>
                        <span style="font-size:10px;color:var(--frost)">${pick(p.desc)}</span>
                      </button>
                    `).join('')}
                  </div>
                  ${
                    formation.tags.length
                      ? `<div class="synergy-bar">
                          ${formation.tags.map((tg) => `<span class="synergy-chip ${tg.type === 'counter' ? 'counter' : ''}">${pick(tg)}</span>`).join('')}
                        </div>`
                      : ''
                  }
                </div>

                <div style="display:flex;justify-content:space-between;align-items:center">
                  <span style="font-size:12px;font-weight:800;color:var(--frost)">${t('battle_squad')}</span>
                  <span style="font-size:12px;font-weight:800;color:${sqPower >= stage.recPower ? 'var(--emerald)' : 'var(--amber-bright)'}">
                    ${t('lbl_squad_power')}: ${sqPower} / ${stage.recPower}
                  </span>
                </div>

                ${
                  store.state.nextBattleShieldBuff
                    ? `<div style="margin-top:8px;padding:6px 10px;border-radius:7px;background:rgba(245,158,11,0.18);border:1px solid var(--amber);font-size:12px;color:var(--amber-bright)">
                        🛡️ ${t('toast_saved_buff')}
                      </div>`
                    : ''
                }

                <div class="squad-slots">
                  ${[0, 1, 2, 3].map((slotIdx) => {
                    const hid = store.state.squad[slotIdx];
                    const def = hid ? getHeroDef(hid) : null;
                    return `
                      <div class="squad-slot ${def ? 'filled' : ''}">
                        <span style="font-size:10px;font-weight:800;color:var(--text-muted)">${slotIdx < 2 ? t('lbl_frontline') : t('lbl_backline')}</span>
                        ${
                          def
                            ? `
                              <img src="${store.getHeroPortraitSrc(def.id)}" style="width:56px;height:66px;object-fit:cover;object-position:top;border-radius:8px;border:1px solid ${def.color}" />
                              <div style="font-size:12px;font-weight:800">${pick(def.name).split(' ')[0]}</div>
                              <button class="cinema-btn" data-remove-slot="${slotIdx}" style="font-size:10px;padding:3px 8px">${t('lbl_remove')}</button>
                            `
                            : `
                              <select class="cinema-btn" data-assign-slot="${slotIdx}" style="width:100%">
                                <option value="">${t('lbl_assign')}</option>
                                ${HEROES_DEF.filter((h) => store.state.heroes[h.id]?.unlocked && !store.state.squad.includes(h.id))
                                  .map((h) => `<option value="${h.id}">${pick(h.name)}</option>`)
                                  .join('')}
                              </select>
                            `
                        }
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>

              <button id="btn-deploy-squad" class="btn-action" style="padding:12px;font-size:15px" ${store.state.squad.every((x) => !x) ? 'disabled' : ''}>
                ⚔️ ${t('battle_deploy')}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('modal-close-btn').addEventListener('click', () => { sfx.playClick(); this.callbacks.closeModal(); });
    container.querySelectorAll('[data-stage-id]').forEach((btn) => {
      btn.addEventListener('click', () => { sfx.playClick(); this.selectedStageId = Number(btn.dataset.stageId); this.renderPrep(); });
    });
    container.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => { sfx.playClick(); store.setTroopPreset(btn.dataset.preset); this.renderPrep(); });
    });
    container.querySelectorAll('[data-remove-slot]').forEach((btn) => {
      btn.addEventListener('click', () => { sfx.playClick(); store.state.squad[Number(btn.dataset.removeSlot)] = null; store.emit(); this.renderPrep(); });
    });
    container.querySelectorAll('[data-assign-slot]').forEach((sel) => {
      sel.addEventListener('change', () => {
        if (!sel.value) return;
        sfx.playClick();
        store.state.squad[Number(sel.dataset.assignSlot)] = sel.value;
        store.emit();
        this.renderPrep();
      });
    });
    document.getElementById('btn-deploy-squad').addEventListener('click', () => { sfx.playShieldBoom(); this.startBattle(stage); });
  }

  startBattle(stage) {
    const container = document.getElementById('modal-container');
    const formation = store.getFormationAnalysis(stage.id);
    container.innerHTML = `
      <div class="modal-header">
        <div style="display:flex;align-items:center;gap:10px;min-width:0">
          <h2 class="modal-title">⚔️ <span>${pick(stage.name)}</span></h2>
          ${formation.counterActive ? `<span class="synergy-chip counter" style="font-size:10px;padding:2px 7px">${pick(formation.preset.name)} · +15%</span>` : ''}
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <button id="btn-battle-auto" class="cinema-btn active">${t('battle_auto')}: ${t('lbl_on')}</button>
          <button id="btn-battle-speed" class="cinema-btn">1${pick({ en: 'x', zh: '倍速' })}</button>
          <button id="btn-battle-retreat" class="cinema-btn">${t('battle_retreat')}</button>
        </div>
      </div>
      <div class="modal-body">
        <div class="battle-live-wrap">
          <canvas id="battle-canvas"></canvas>
          <div class="battle-hud-bottom">
            <div class="starrail-deck" id="battle-skill-cards"></div>
          </div>
        </div>
      </div>
    `;

    const canvas = document.getElementById('battle-canvas');
    const cardsRow = document.getElementById('battle-skill-cards');
    const circum = 2 * Math.PI * 23;

    const updateSkillCards = () => {
      if (!this.engine || !cardsRow) return;
      cardsRow.innerHTML = this.engine.allies.map((a) => {
        const def = getHeroDef(a.id);
        const pct = Math.min(100, Math.floor(a.rage));
        const ready = a.hp > 0 && pct >= 100;
        const offset = circum * (1 - pct / 100);
        return `
          <button class="sr-ult-btn ${ready ? 'ready' : ''} ${a.hp <= 0 ? 'dead' : ''}" data-cast="${a.id}">
            <div class="sr-ring-wrap">
              <svg class="sr-ring-svg" width="54" height="54" viewBox="0 0 54 54">
                <circle cx="27" cy="27" r="23" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="3.5" />
                <circle cx="27" cy="27" r="23" fill="none" stroke="${ready ? '#fde68a' : a.color}" stroke-width="4"
                  stroke-dasharray="${circum}" stroke-dashoffset="${offset}" stroke-linecap="round" />
              </svg>
              <img class="sr-ring-avatar" src="${store.getHeroPortraitSrc(a.id)}" alt="${a.name}" />
            </div>
            <div style="text-align:left">
              <div style="font-size:12px;font-weight:800;color:${ready ? '#fde68a' : '#f1f5f9'}">${a.name}</div>
              <div style="font-size:10px;color:${a.color};font-weight:700">${pick(def.skill.name)}</div>
              <div style="font-size:10px;color:var(--text-muted)">${ready ? `⚡ ${t('lbl_ult_ready')}` : `${pct}% ${t('lbl_energy')}`}</div>
            </div>
          </button>
        `;
      }).join('');

      cardsRow.querySelectorAll('[data-cast]').forEach((btn) => {
        btn.addEventListener('click', () => this.engine?.triggerHeroSkill(btn.dataset.cast));
      });
    };

    this.engine = new BattleEngine(canvas, stage, {
      formation,
      playSkillCg: this.callbacks.playSkillCg,
      onUpdate: updateSkillCards,
      onEnd: (victory) => {
        if (victory) {
          sfx.playVictory();
          const firstClear = !store.state.clearedStages.includes(stage.id);
          if (firstClear) { store.state.clearedStages.push(stage.id); store.grantRewards(stage.rewards); }
          else store.grantRewards({ chips: 90, wood: 70 });
          this.showOutcome(true, stage, firstClear);
        } else {
          sfx.playAlarm();
          this.showOutcome(false, stage, false);
        }
      },
    });

    document.getElementById('btn-battle-auto').addEventListener('click', (e) => {
      sfx.playClick();
      this.engine.autoSkill = !this.engine.autoSkill;
      e.target.classList.toggle('active', this.engine.autoSkill);
      e.target.textContent = `${t('battle_auto')}: ${this.engine.autoSkill ? t('lbl_on') : t('lbl_off')}`;
    });
    document.getElementById('btn-battle-speed').addEventListener('click', (e) => {
      sfx.playClick();
      this.engine.speedMult = this.engine.speedMult === 1 ? 2 : 1;
      e.target.textContent = `${this.engine.speedMult}${pick({ en: 'x', zh: '倍速' })}`;
    });
    document.getElementById('btn-battle-retreat').addEventListener('click', () => { sfx.playClick(); this.renderPrep(); });

    updateSkillCards();
    this.engine.start();
  }

  showOutcome(victory, stage, firstClear) {
    const container = document.getElementById('modal-container');
    container.innerHTML = `
      <div class="modal-header">
        <h2 class="modal-title">${victory ? '🏆' : '❄️'} ${victory ? t('battle_victory') : t('battle_defeat')}</h2>
        <button id="modal-close-btn" class="icon-close-btn">✕</button>
      </div>
      <div class="modal-body" style="flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:30px;text-align:center">
        <div style="font-size:48px">${victory ? '🛡️' : '⚠️'}</div>
        <h3 style="margin:0;font-size:26px;color:${victory ? 'var(--amber-bright)' : '#fca5a5'}">${victory ? t('battle_victory') : t('battle_defeat')}</h3>
        <p style="margin:0;max-width:480px;color:#cbd5e1;font-size:14px">
          ${
            victory
              ? firstClear
                ? `${t('lbl_first_clear')}: ${iconSvg('chips', 14)} ${pick(stage.rewardLabel)}`
                : t('lbl_repeat_clear')
              : t('lbl_defeat_tip')
          }
        </p>
        <button id="btn-battle-done" class="btn-action" style="width:240px">${t('battle_continue')}</button>
      </div>
    `;
    document.getElementById('modal-close-btn').addEventListener('click', () => this.callbacks.closeModal());
    document.getElementById('btn-battle-done').addEventListener('click', () => { sfx.playClick(); this.callbacks.closeModal(); });
  }
}
