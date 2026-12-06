import { DRAMAS_DEF } from '../data/chapters.js';
import { HEROES_DEF } from '../data/heroes.js';
import { pick, t } from '../i18n.js';
import { sfx } from '../audio/sfx.js';
import { store } from '../state.js';

export class TheaterModal {
  constructor(callbacks) { this.callbacks = callbacks; }
  open() { this.render(); }

  render() {
    const backdrop = document.getElementById('modal-backdrop');
    const container = document.getElementById('modal-container');
    backdrop.classList.remove('hidden');

    container.innerHTML = `
      <div class="modal-header">
        <h2 class="modal-title">🎬 <span>${t('theater_title')}</span></h2>
        <button id="modal-close-btn" class="icon-close-btn">✕</button>
      </div>
      <div class="modal-body" style="flex-direction:column;overflow-y:auto">
        <div class="theater-grid">
          ${DRAMAS_DEF.map((ep) => {
            const done = store.state.completedDramas.includes(ep.id);
            const coverSrc = store.resolveImage(ep.preferredCover.replace(/\.\w+$/, ''), ep.preferredCover, ep.fallbackCover);
            return `
              <div class="episode-card">
                <img class="episode-cover" src="${coverSrc}" alt="${pick(ep.title)}" />
                <div class="episode-body">
                  <div>
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
                      <span class="rarity-tag rarity-SSR">${done ? t('badge_completed') : t('badge_story')}</span>
                    </div>
                    <h3 style="margin:0 0 4px;font-size:15px">${pick(ep.title)}</h3>
                    <p style="margin:0;font-size:12px;color:var(--text-muted)">${pick(ep.subtitle)}</p>
                  </div>
                  <button class="btn-action" data-watch-ep="${ep.id}">▶ ${t('theater_watch')}</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div style="padding:0 18px 20px">
          <h3 style="margin:0 0 10px;font-size:14px;color:var(--frost);letter-spacing:0.08em">⚡ ${t('ult_showcase_hdr')} (${HEROES_DEF.length})</h3>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:11px">
            ${HEROES_DEF.map((h) => {
              const hasBondVideo = Boolean(store.resolveVideo(`bond_${h.id}`, `bond_${h.id}.mp4`));
              return `
              <div class="drawer-card" style="display:flex;flex-direction:column;gap:8px;justify-content:space-between">
                <div style="display:flex;align-items:center;gap:9px">
                  <img src="${store.getHeroPortraitSrc(h.id)}" style="width:46px;height:58px;object-fit:cover;object-position:center 12%;border-radius:6px;border:1px solid ${h.color}" />
                  <div style="min-width:0">
                    <div style="font-size:12px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${pick(h.name).split(' ')[0]}</div>
                    <div style="font-size:10px;color:${h.color};font-weight:700">${pick(h.skill.name)}</div>
                  </div>
                </div>
                <div style="display:grid;grid-template-columns:${hasBondVideo ? '1fr 1fr 1fr' : '1fr 1fr'};gap:6px">
                  <button class="btn-action btn-action-cyan" style="padding:7px 6px;font-size:11px" data-play-cg="${h.id}">⚡ ${t('theater_cg')}</button>
                  <button class="btn-action" style="padding:7px 6px;font-size:11px" data-play-entry="${h.id}">🎬 ${t('hero_entry_cg')}</button>
                  ${hasBondVideo ? `<button class="btn-action" style="padding:7px 6px;font-size:11px;border-color:#f472b6" data-play-bond="${h.id}">🕯️ ${pick({ en: 'Bond Video', zh: '升温视频' })}</button>` : ''}
                </div>
              </div>
            `;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    document.getElementById('modal-close-btn').addEventListener('click', () => { sfx.playClick(); this.callbacks.closeModal(); });
    container.querySelectorAll('[data-watch-ep]').forEach((btn) => {
      btn.addEventListener('click', () => { sfx.playClick(); this.callbacks.closeModal(); this.callbacks.playDrama(btn.dataset.watchEp); });
    });
    container.querySelectorAll('[data-play-cg]').forEach((btn) => {
      btn.addEventListener('click', () => { sfx.playClick(); this.callbacks.playSkillCg(btn.dataset.playCg, { mode: 'preview' }); });
    });
    container.querySelectorAll('[data-play-entry]').forEach((btn) => {
      btn.addEventListener('click', () => { sfx.playClick(); this.callbacks.playEntryCg(btn.dataset.playEntry); });
    });
    container.querySelectorAll('[data-play-bond]').forEach((btn) => {
      btn.addEventListener('click', () => { sfx.playClick(); this.callbacks.playBondEscalation(btn.dataset.playBond, 1); });
    });
  }
}
