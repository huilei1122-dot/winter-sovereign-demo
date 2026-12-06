import { getHeroDef, HEROES_DEF } from '../data/heroes.js';
import { DEMO_PAYWALL_NOTE, FUNNEL_STAGES } from '../data/monetization.js';
import { pick, t } from '../i18n.js';
import { store } from '../state.js';
import { sfx } from '../audio/sfx.js';

export class CommerceModal {
  constructor(callbacks) {
    this.callbacks = callbacks;
  }

  open() {
    this.render();
  }

  playStageCg(stage) {
    const cg = stage.cgData;
    this.callbacks.playCommercialCg({
      heroId: stage.heroId,
      title: pick(cg.title),
      badgeText: pick(cg.badgeText),
      beforeSpeaker: pick(cg.beforeSpeaker),
      beforeLine: pick(cg.beforeLine),
      proofStamp: pick(cg.proofStamp),
      afterSpeaker: pick(cg.afterSpeaker),
      afterLine: pick(cg.afterLine),
      priceRmb: stage.priceRmb,
      onComplete: () => this.render(),
    });
  }

  render() {
    const backdrop = document.getElementById('modal-backdrop');
    const container = document.getElementById('modal-container');
    backdrop.classList.remove('hidden');

    const m = store.state.monetization;
    const unlockedHeroes = HEROES_DEF.filter((h) => store.state.heroes[h.id]?.unlocked);

    container.innerHTML = `
      <div class="modal-header">
        <h2 class="modal-title">👑 <span>${t('commerce_title')}</span></h2>
        <button id="modal-close-btn" class="icon-close-btn">✕</button>
      </div>
      <div class="modal-body">
        <div class="quest-modal-layout" style="gap:11px;padding:14px 18px">
          <!-- Simulated Recharge VIP Header + Explicit Reviewer Disclaimer -->
          <div class="commander-banner" style="padding:11px 16px">
            <div style="display:flex;align-items:center;gap:12px">
              <div style="width:46px;height:46px;border-radius:9px;background:linear-gradient(180deg,#fef08a,#b45309);border:2px solid #fffbeb;display:flex;align-items:center;justify-content:center;font-size:22px;color:#160c02;font-weight:900;box-shadow:0 4px 0 #5c2806">
                👑
              </div>
              <div>
                <div style="font-size:11px;font-weight:900;letter-spacing:0.12em;color:var(--amber-bright)">
                  VIP ${m.vipLevel} · ${pick({ en: `Simulated Spend ¥${m.totalRmb}`, zh: `模拟累充 ¥${m.totalRmb}` })}
                </div>
                <div style="font-size:14px;font-weight:900;margin:2px 0">
                  ${pick({ en: 'Free Hook (Underdog Reversal) → Paid Reward (Submission CGs)', zh: '免费铺垫“憋屈翻盘” → 付费解锁“专属臣服 CG”' })}
                </div>
              </div>
            </div>
            <div style="text-align:right;font-size:11px;color:var(--frost);font-weight:800">
              ${m.paradeActive ? `✨ ${t('parade_badge')}` : pick({ en: 'Unlock Stage 4 to Activate World Parade', zh: '解锁第 4 阶段激活【主城黄金巡游】' })}
            </div>
          </div>

          <div class="demo-paywall-note">
            <span>💎</span>
            <span>${pick(DEMO_PAYWALL_NOTE)}</span>
          </div>

          <!-- 4-Stage Commercial Funnel Grid -->
          <div class="funnel-grid-4">
            ${FUNNEL_STAGES.map((st) => {
              const owned = m.purchasedStages.includes(st.id);
              const hero = getHeroDef(st.heroId);
              return `
                <div class="funnel-card ${owned ? 'owned' : ''}">
                  <div style="display:flex;gap:10px;align-items:flex-start">
                    <img src="${store.getHeroPortraitSrc(st.heroId)}" alt="${pick(hero.name)}" style="width:52px;height:68px;object-fit:cover;object-position:center 12%;border-radius:7px;border:1.5px solid ${hero.color};flex-shrink:0" />
                    <div style="min-width:0;flex:1">
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
                        <span style="font-size:11px;font-weight:900;color:var(--amber-bright)">${pick(st.phaseLabel)}</span>
                        <span class="rmb-price-pill">${pick({ en: `Live ¥${st.priceRmb}`, zh: `正式版 ¥${st.priceRmb}` })}</span>
                      </div>
                      <div style="font-size:12px;font-weight:900;color:#fff;margin-top:2px">${pick(st.rhythmLabel)}</div>
                      <div style="font-size:11px;color:#cbd5e1;margin-top:3px;line-height:1.38">${pick(st.slgNode)}</div>
                    </div>
                  </div>

                  <div style="font-size:11px;color:var(--frost);background:rgba(4,12,24,0.68);padding:6px 8px;border-radius:6px;border:1px solid rgba(125,211,252,0.24);line-height:1.38">
                    ${pick(st.cgHook)}
                  </div>

                  <div style="display:flex;gap:8px;align-items:center">
                    ${
                      owned
                        ? `<button class="btn-action btn-action-cyan" data-replay-funnel="${st.id}" style="padding:7px 10px;font-size:12px">🎬 ${t('btn_replay_stage_cg')}</button>`
                        : `<button class="btn-action" data-buy-funnel="${st.id}" style="padding:7px 10px;font-size:12px">💎 ¥${st.priceRmb} ${t('btn_demo_unlock_rmb')}</button>`
                    }
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <!-- Stage 4 Sovereign Parade Control -->
          <div class="drawer-card" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:9px 12px">
            <div style="font-size:12px;font-weight:800;color:var(--amber-bright)">
              👑 ${pick({ en: 'World-Visible Royal Parade Escort:', zh: '全服可见 · 主城霸主巡游伴驾英雄：' })}
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <select id="parade-hero-select" class="cinema-btn" style="padding:5px 10px">
                ${unlockedHeroes.map((h) => `<option value="${h.id}" ${m.paradeHeroId === h.id ? 'selected' : ''}>${pick(h.name)}</option>`).join('')}
              </select>
              <button id="btn-toggle-parade" class="btn-action ${m.paradeActive ? 'btn-action-cyan' : ''}" style="width:auto;padding:6px 12px;font-size:11px">
                ${m.paradeActive ? pick({ en: '✨ Parade Active (On Camp)', zh: '✨ 巡游展示中（主城可见）' }) : pick({ en: 'Preview Parade (Demo)', zh: '启用主城巡游预览' })}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('modal-close-btn').addEventListener('click', () => {
      sfx.playClick();
      this.callbacks.closeModal();
    });

    container.querySelectorAll('[data-buy-funnel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = store.purchaseFunnelStage(btn.dataset.buyFunnel);
        if (!res) return;
        sfx.playVictory();
        this.callbacks.toast(pick({ en: `Demo Unlocked (Live ¥${res.stage.priceRmb})`, zh: `演示免费解锁成功（正式版 ¥${res.stage.priceRmb}）` }));
        this.playStageCg(res.stage);
      });
    });

    container.querySelectorAll('[data-replay-funnel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stage = FUNNEL_STAGES.find((s) => s.id === btn.dataset.replayFunnel);
        if (stage) {
          sfx.playClick();
          this.playStageCg(stage);
        }
      });
    });

    document.getElementById('parade-hero-select')?.addEventListener('change', (e) => {
      sfx.playClick();
      store.setParadeHero(e.target.value);
      this.render();
    });

    document.getElementById('btn-toggle-parade')?.addEventListener('click', () => {
      sfx.playShieldBoom();
      store.toggleParade(!store.state.monetization.paradeActive);
      this.render();
    });
  }
}
