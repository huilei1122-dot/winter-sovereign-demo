import { HEROES_DEF } from '../data/heroes.js';
import { pick, t } from '../i18n.js';
import { store } from '../state.js';
import { sfx } from '../audio/sfx.js';
import { iconSvg } from '../icons.js';

export class RecruitModal {
  constructor(callbacks) {
    this.callbacks = callbacks;
    this.lastResults = [];
  }

  open() { this.render(); }

  pull(count) {
    const cost = count === 5 ? 450 : 100;
    if (!store.spend({ chips: cost })) {
      this.callbacks.toast(t('toast_insufficient'));
      return;
    }
    sfx.playShieldBoom();

    const results = [];
    let firstUnlockedHeroId = null;
    for (let i = 0; i < count; i++) {
      const roll = Math.random();
      if (roll < 0.28) {
        const ssrPool = HEROES_DEF.filter((h) => h.rarity === 'SSR');
        const picked = ssrPool[Math.floor(Math.random() * ssrPool.length)];
        const st = store.state.heroes[picked.id];
        if (!st.unlocked) {
          st.unlocked = true;
          const empty = store.state.squad.indexOf(null);
          if (empty !== -1) store.state.squad[empty] = picked.id;
          if (!firstUnlockedHeroId) firstUnlockedHeroId = picked.id;
          results.push({ hero: picked, badge: t('recruit_new_ssr') });
        } else {
          st.shards += 15;
          results.push({ hero: picked, badge: '+15' });
        }
      } else if (roll < 0.65) {
        const srPool = HEROES_DEF.filter((h) => h.rarity === 'SR');
        const picked = srPool[Math.floor(Math.random() * srPool.length)];
        const st = store.state.heroes[picked.id];
        if (!st.unlocked) {
          st.unlocked = true;
          const empty = store.state.squad.indexOf(null);
          if (empty !== -1) store.state.squad[empty] = picked.id;
          if (!firstUnlockedHeroId) firstUnlockedHeroId = picked.id;
          results.push({ hero: picked, badge: t('recruit_new_sr') });
        } else {
          st.shards += 10;
          results.push({ hero: picked, badge: '+10' });
        }
      } else {
        const randHero = HEROES_DEF[Math.floor(Math.random() * HEROES_DEF.length)];
        store.state.heroes[randHero.id].shards += 5;
        store.state.resources.food += 60;
        results.push({ hero: randHero, badge: '+5 & 60' });
      }
    }

    store.addCommanderExp(count === 5 ? 35 : 10);
    store.emit();
    this.lastResults = results;
    this.render();
    if (firstUnlockedHeroId) {
      this.callbacks.playEntryCg(firstUnlockedHeroId);
    }
  }

  render() {
    const backdrop = document.getElementById('modal-backdrop');
    const container = document.getElementById('modal-container');
    backdrop.classList.remove('hidden');

    const chips = Math.floor(store.state.resources.chips);

    container.innerHTML = `
      <div class="modal-header">
        <h2 class="modal-title">📡 <span>${t('recruit_title')}</span></h2>
        <div style="display:flex;align-items:center;gap:14px">
          <span style="font-size:13px;font-weight:800;color:var(--frost)">${iconSvg('chips', 15)} ${chips}</span>
          <button id="modal-close-btn" class="icon-close-btn">✕</button>
        </div>
      </div>
      <div class="modal-body">
        <div class="recruit-layout">
          <div style="text-align:center"><div style="font-size:14px;color:#cbd5e1">${t('recruit_desc')}</div></div>
          <div class="recruit-cards-grid">
            ${
              this.lastResults.length === 0
                ? HEROES_DEF.slice(0, 5).map((h) => `
                  <div class="pull-card ${h.rarity === 'SSR' ? 'is-ssr' : ''}">
                    <span class="rarity-tag rarity-${h.rarity}">${h.rarity}</span>
                    <img src="${store.getHeroPortraitSrc(h.id)}" style="width:100%;height:150px;object-fit:cover;object-position:center 12%;border-radius:7px" alt="${pick(h.name)}" />
                    <div style="font-size:12px;font-weight:800">${pick(h.name).split(' ')[0]}</div>
                    <div style="font-size:10px;color:var(--text-muted)">${pick(h.roleLabel)}</div>
                  </div>
                `).join('')
                : this.lastResults.map((res) => `
                  <div class="pull-card ${res.hero.rarity === 'SSR' ? 'is-ssr' : ''}">
                    <span class="rarity-tag rarity-${res.hero.rarity}">${res.badge}</span>
                    <img src="${store.getHeroPortraitSrc(res.hero.id)}" style="width:100%;height:160px;object-fit:cover;object-position:center 12%;border-radius:7px" alt="${pick(res.hero.name)}" />
                    <div style="font-size:12px;font-weight:800">${pick(res.hero.name).split(' ')[0]}</div>
                  </div>
                `).join('')
            }
          </div>
          <div style="display:flex;justify-content:center;gap:16px">
            <button id="btn-pull-1" class="btn-action btn-action-cyan" style="width:220px" ${chips < 100 ? 'disabled' : ''}>📡 ${t('recruit_1x')} (${iconSvg('chips', 13)} 100)</button>
            <button id="btn-pull-5" class="btn-action" style="width:240px" ${chips < 450 ? 'disabled' : ''}>⚡ ${t('recruit_5x')} (${iconSvg('chips', 13)} 450)</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('modal-close-btn').addEventListener('click', () => { sfx.playClick(); this.callbacks.closeModal(); });
    document.getElementById('btn-pull-1').addEventListener('click', () => this.pull(1));
    document.getElementById('btn-pull-5').addEventListener('click', () => this.pull(5));
  }
}
