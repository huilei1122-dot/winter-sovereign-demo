import { CHAPTERS_DEF, TACTICAL_QUESTS_DEF } from '../data/chapters.js';
import { pick, t } from '../i18n.js';
import { store } from '../state.js';
import { sfx } from '../audio/sfx.js';
import { iconSvg } from '../icons.js';

export class QuestModal {
  constructor(callbacks) {
    this.callbacks = callbacks;
  }

  open() {
    this.render();
  }

  render() {
    const backdrop = document.getElementById('modal-backdrop');
    const container = document.getElementById('modal-container');
    backdrop.classList.remove('hidden');

    const cmd = store.state.commander;
    const nextExp = store.getCommanderNextExp();
    const expPct = cmd.level >= 10 ? 100 : Math.min(100, Math.round((cmd.exp / nextExp) * 100));
    const bonuses = store.getCommanderBonuses();
    const curCh = store.getCurrentChapter();

    container.innerHTML = `
      <div class="modal-header">
        <h2 class="modal-title">📋 <span>${t('cmd_growth_title')}</span></h2>
        <button id="modal-close-btn" class="icon-close-btn">✕</button>
      </div>
      <div class="modal-body">
        <div class="quest-modal-layout">
          <!-- Commander Growth Banner -->
          <div class="commander-banner">
            <div style="display:flex;align-items:center;gap:14px">
              <div style="width:52px;height:52px;border-radius:8px;background:linear-gradient(180deg,#fcd34d,#b45309);border:2px solid #fef08a;display:flex;align-items:center;justify-content:center;font-size:24px;color:#160c02;font-weight:900;box-shadow:0 4px 0 #5c2806">
                🎖️
              </div>
              <div>
                <div style="font-size:11px;font-weight:900;letter-spacing:0.12em;color:var(--amber-bright)">
                  ${t('cmd_rank_prefix')} Lv.${cmd.level} / 10
                </div>
                <div style="font-size:16px;font-weight:900;margin:2px 0">
                  ${t('cmd_buff_label')}
                </div>
                <div style="font-size:12px;color:var(--emerald);font-weight:800">
                  +${bonuses.yieldPct}% ${t('cmd_yield_bonus')} · +${bonuses.combatPct}% ${t('cmd_combat_bonus')}
                </div>
              </div>
            </div>
            <div style="min-width:230px">
              <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:800;margin-bottom:5px;color:#cbd5e1">
                <span>${t('lbl_exp')}</span>
                <span>${cmd.level >= 10 ? t('lbl_max') : `${cmd.exp} / ${nextExp}`}</span>
              </div>
              <div class="quest-progress-bar" style="height:10px">
                <div class="quest-progress-fill" style="width:${expPct}%"></div>
              </div>
            </div>
          </div>

          <!-- Active Mainline Chapter Progression -->
          <div>
            <div style="font-size:11px;font-weight:900;letter-spacing:0.12em;color:var(--frost);margin-bottom:8px">
              ${t('quest_main_hdr')}
            </div>
            ${
              curCh
                ? (() => {
                    const cur = curCh.progress(store.state);
                    const ready = cur >= curCh.target;
                    return `
                      <div class="quest-row-card ${ready ? 'ready' : ''}">
                        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px">
                          <div>
                            <span class="rarity-tag rarity-SSR">${pick(curCh.tag)}</span>
                            <strong style="margin-left:8px;font-size:15px">${pick(curCh.title)}</strong>
                            <p style="margin:5px 0 0;font-size:12px;color:#cbd5e1">${pick(curCh.desc)}</p>
                          </div>
                          <div style="text-align:right;min-width:170px">
                            <div style="font-size:11px;color:var(--amber-bright);font-weight:800;margin-bottom:6px">${iconSvg('chips', 12)} ${pick(curCh.rewardText)}</div>
                            ${
                              ready
                                ? `<button id="qm-claim-chapter" class="btn-action" style="padding:7px 12px">${t('quest_claim')}</button>`
                                : `<button id="qm-go-chapter" class="btn-action btn-action-cyan" style="padding:7px 12px">${t('quest_go')} (${cur}/${curCh.target})</button>`
                            }
                          </div>
                        </div>
                      </div>
                    `;
                  })()
                : `<div class="quest-row-card"><strong style="color:var(--emerald)">🏆 ${t('lbl_cap_win')}</strong></div>`
            }
          </div>

          <!-- 6 Claimable Tactical Growth Quests -->
          <div>
            <div style="font-size:11px;font-weight:900;letter-spacing:0.12em;color:var(--frost);margin-bottom:8px">
              ${t('quest_milestones_hdr')}
            </div>
            <div class="quest-milestones-grid">
              ${TACTICAL_QUESTS_DEF.map((q) => {
                const cur = q.progress(store.state);
                const done = cur >= q.target;
                const claimed = store.state.claimedTacticalQuests.includes(q.id);
                return `
                  <div class="quest-row-card ${claimed ? 'claimed' : done ? 'ready' : ''}">
                    <div>
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
                        <strong style="font-size:13px">${pick(q.title)}</strong>
                        <span style="font-size:11px;font-weight:800;color:${done ? 'var(--emerald)' : 'var(--amber-bright)'}">${cur}/${q.target}</span>
                      </div>
                      <p style="margin:4px 0 6px;font-size:11px;color:var(--text-muted);line-height:1.4">${pick(q.desc)}</p>
                      <div style="font-size:11px;font-weight:700;color:var(--amber-bright)">${iconSvg('chips', 11)} ${pick(q.rewardText)}</div>
                    </div>
                    ${
                      claimed
                        ? `<div style="font-size:11px;font-weight:900;color:var(--emerald)">✓ ${t('quest_claimed')}</div>`
                        : done
                          ? `<button class="btn-action" data-claim-tq="${q.id}" style="padding:7px 10px">${t('quest_claim')}</button>`
                          : `<button class="btn-action btn-action-cyan" data-go-tq="${q.id}" style="padding:7px 10px">${t('quest_go')}</button>`
                    }
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('modal-close-btn').addEventListener('click', () => {
      sfx.playClick();
      this.callbacks.closeModal();
    });

    document.getElementById('qm-claim-chapter')?.addEventListener('click', () => {
      if (store.claimCurrentChapter()) {
        sfx.playVictory();
        this.callbacks.toast(t('toast_quest_claimed'));
        this.render();
      }
    });

    document.getElementById('qm-go-chapter')?.addEventListener('click', () => {
      sfx.playClick();
      if (curCh) this.callbacks.routeAction(curCh.actionType, curCh.actionId);
    });

    container.querySelectorAll('[data-claim-tq]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (store.claimTacticalQuest(btn.dataset.claimTq)) {
          sfx.playVictory();
          this.callbacks.toast(t('toast_quest_claimed'));
          this.render();
        }
      });
    });

    container.querySelectorAll('[data-go-tq]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sfx.playClick();
        const q = TACTICAL_QUESTS_DEF.find((item) => item.id === btn.dataset.goTq);
        if (q) this.callbacks.routeAction(q.actionType, q.actionId);
      });
    });
  }
}
