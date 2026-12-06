import { BUILDINGS_DEF, getBuildingDef } from '../data/buildings.js';
import { getHeroDef } from '../data/heroes.js';
import { PARADE_WORLD_CHAT } from '../data/monetization.js';
import { TROOP_TYPES } from '../data/troops.js';
import { pick, t } from '../i18n.js';
import { store } from '../state.js';
import { sfx } from '../audio/sfx.js';
import { iconSvg } from '../icons.js';

const RES_META = [
  { key: 'wood', labelKey: 'res_wood' },
  { key: 'coal', labelKey: 'res_coal' },
  { key: 'food', labelKey: 'res_food' },
  { key: 'steel', labelKey: 'res_steel' },
  { key: 'chips', labelKey: 'res_chips' },
];

export class CampView {
  constructor(callbacks) {
    this.callbacks = callbacks;
    this.hudResEl = document.getElementById('hud-resources');
    this.buildingsLayer = document.getElementById('camp-buildings-layer');
    this.fxLayer = document.getElementById('camp-fx-layer');
    this.drawer = document.getElementById('building-drawer');
    this.drawerTitle = document.getElementById('drawer-title');
    this.drawerTag = document.getElementById('drawer-tag');
    this.drawerBody = document.getElementById('drawer-body');
    this.collectAllBtn = document.getElementById('btn-collect-all');

    document.getElementById('btn-close-drawer').addEventListener('click', () => {
      sfx.playClick();
      store.state.selectedBuildingId = null;
      this.render();
    });

    this.collectAllBtn.addEventListener('click', () => {
      const gained = store.collectAll();
      if (gained > 0) {
        sfx.playCollect();
        this.callbacks.toast(`${t('toast_collected')} (+${gained})`);
      }
      this.render();
    });

    document.getElementById('btn-quest-go').addEventListener('click', () => {
      sfx.playClick();
      const ch = store.getCurrentChapter();
      if (ch) this.callbacks.routeAction(ch.actionType, ch.actionId);
    });

    document.getElementById('btn-quest-claim').addEventListener('click', () => {
      if (store.claimCurrentChapter()) {
        sfx.playVictory();
        this.callbacks.toast(t('toast_quest_claimed'));
        this.render();
      }
    });

    document.getElementById('commander-widget')?.addEventListener('click', () => {
      sfx.playClick();
      this.callbacks.openQuests();
    });

    document.getElementById('vip-widget')?.addEventListener('click', () => {
      sfx.playClick();
      this.callbacks.openCommerce();
    });

    document.getElementById('btn-open-quest-center')?.addEventListener('click', () => {
      sfx.playClick();
      this.callbacks.openQuests();
    });
  }

  spawnFloatingGain(xPct, yPct, text) {
    const el = document.createElement('div');
    el.className = 'floating-gain';
    el.style.left = `${xPct}%`;
    el.style.top = `${yPct - 4}%`;
    el.textContent = text;
    this.fxLayer.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }

  render() {
    this.renderHud();
    this.renderStatusBanner();
    this.renderSovereignParade();
    this.renderQuestCard();
    this.renderBuildings();
    this.renderDrawer();
    this.checkPowerMilestoneTrigger();
  }

  checkPowerMilestoneTrigger() {
    if (!document.getElementById('modal-backdrop')?.classList.contains('hidden')) return;
    if (!document.getElementById('drama-overlay')?.classList.contains('hidden')) return;
    if (!document.getElementById('skill-cg-overlay')?.classList.contains('hidden')) return;
    const ms = store.consumePowerValidationMilestone();
    if (ms?.cgData) {
      const cg = ms.cgData;
      this.callbacks.playCommercialCg({
        heroId: ms.heroId,
        title: pick(cg.title),
        badgeText: pick(cg.badgeText),
        beforeSpeaker: pick(cg.beforeSpeaker),
        beforeLine: pick(cg.beforeLine),
        proofStamp: pick(cg.proofStamp),
        afterSpeaker: pick(cg.afterSpeaker),
        afterLine: pick(cg.afterLine),
        priceRmb: ms.priceRmb,
      });
    }
  }

  renderSovereignParade() {
    const bar = document.getElementById('sovereign-parade-bar');
    if (!bar) return;
    const m = store.state.monetization;
    if (!m?.paradeActive) {
      bar.classList.add('hidden');
      return;
    }
    const hero = getHeroDef(m.paradeHeroId || 'evelyn');
    const chatIdx = Math.floor(Date.now() / 5000) % PARADE_WORLD_CHAT.length;
    const chat = PARADE_WORLD_CHAT[chatIdx];
    bar.classList.remove('hidden');
    bar.innerHTML = `
      <img src="${store.getHeroPortraitSrc(hero.id)}" alt="${pick(hero.name)}" />
      <div style="min-width:0">
        <div style="font-size:11px;font-weight:900;color:var(--amber-bright);white-space:nowrap">${t('parade_badge')} · ${pick(hero.name)}</div>
        <div style="font-size:11px;color:#e2e8f0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:440px">
          <strong style="color:var(--frost)">[${pick(chat.house)}]</strong> ${pick(chat.text)}
        </div>
      </div>
    `;
  }

  renderStatusBanner() {
    const el = document.getElementById('status-banner-pill');
    if (!el) return;
    const s = store.state;
    const temp = store.getTemperature();
    const vig = document.getElementById('frost-vignette');
    vig?.classList.remove('warm', 'freezing');
    if (temp >= 0) vig?.classList.add('warm');
    else if (temp < -25) vig?.classList.add('freezing');

    const buffTxt = s.capturedNodes.includes('north_relay') ? t('status_buff_active') : t('status_buff_none');
    el.innerHTML = `
      <span>🔥 ${t('status_furnace')} Lv.${s.buildings.furnace.level}</span>
      <span>· 🏴 ${buffTxt}</span>
      ${s.woundedTroops > 0 ? `<span style="color:#fca5a5">· 🏥 ${t('status_wounded')}: ${s.woundedTroops}</span>` : ''}
    `;
  }

  renderHud() {
    const s = store.state;
    const temp = store.getTemperature();
    const tempWidget = document.getElementById('temp-widget');
    const tempVal = document.getElementById('hud-temp-val');
    const tempStatus = document.getElementById('hud-temp-status');

    tempVal.textContent = `${temp > 0 ? '+' : ''}${temp}°C`;
    tempWidget.classList.remove('warm', 'cold', 'freezing');
    if (temp >= 0) { tempWidget.classList.add('warm'); tempStatus.textContent = t('temp_warm'); }
    else if (temp >= -25) { tempWidget.classList.add('cold'); tempStatus.textContent = t('temp_chilly'); }
    else { tempWidget.classList.add('freezing'); tempStatus.textContent = t('temp_freezing'); }

    document.getElementById('hud-power-val').textContent = store.getTotalCampPower().toLocaleString();
    document.getElementById('hud-pop-val').textContent = `${store.getAssignedPop()} / ${store.getTotalPop()}`;

    const cmdLvEl = document.getElementById('hud-cmd-lv');
    const cmdExpEl = document.getElementById('hud-cmd-exp');
    if (cmdLvEl && cmdExpEl) {
      const cmd = store.state.commander;
      const pct = cmd.level >= 10 ? 100 : Math.min(100, Math.round((cmd.exp / store.getCommanderNextExp()) * 100));
      cmdLvEl.textContent = `${t('cmd_rank_prefix')} Lv.${cmd.level}`;
      cmdExpEl.style.width = `${pct}%`;
    }

    const vipValEl = document.getElementById('hud-vip-val');
    const vipRmbEl = document.getElementById('hud-vip-rmb');
    if (vipValEl && vipRmbEl) {
      const m = store.state.monetization;
      vipValEl.textContent = `VIP ${m.vipLevel}`;
      vipRmbEl.textContent = `¥${m.totalRmb}`;
    }

    this.hudResEl.innerHTML = RES_META.map((r) => {
      const val = Math.floor(s.resources[r.key] || 0);
      const rate = r.key === 'chips' ? 0 : store.getNetRatePerMin(r.key);
      const rateHtml = r.key === 'chips'
        ? `<span class="res-rate" style="color:var(--frost)">${t(r.labelKey)}</span>`
        : `<span class="res-rate ${rate < 0 ? 'neg' : ''}">${rate >= 0 ? '+' : ''}${rate}${t('unit_per_min')}</span>`;
      return `
        <div class="res-pill" title="${t(r.labelKey)}">
          <span class="res-icon">${iconSvg(r.key, 15)}</span>
          <div class="res-info">
            <span class="res-val">${val}</span>
            ${rateHtml}
          </div>
        </div>
      `;
    }).join('');
  }

  renderQuestCard() {
    const ch = store.getCurrentChapter();
    const card = document.getElementById('quest-card');
    if (!ch) { card.classList.add('hidden'); return; }
    card.classList.remove('hidden');
    const cur = ch.progress(store.state);
    const done = cur >= ch.target;
    document.getElementById('quest-chapter-tag').textContent = pick(ch.tag);
    document.getElementById('quest-reward-chip').innerHTML = `${iconSvg('chips', 12)} ${pick(ch.rewardText)}`;
    document.getElementById('quest-title').textContent = pick(ch.title);
    document.getElementById('quest-desc').textContent = pick(ch.desc);
    document.getElementById('quest-progress-fill').style.width = `${Math.min(100, (cur / ch.target) * 100)}%`;
    document.getElementById('quest-progress-text').textContent = `${cur} / ${ch.target}`;
    document.getElementById('btn-quest-go').classList.toggle('hidden', done);
    document.getElementById('btn-quest-claim').classList.toggle('hidden', !done);
  }

  renderBuildings() {
    const s = store.state;
    const ch = store.getCurrentChapter();
    const now = Date.now();
    let hasHarvest = false;

    this.buildingsLayer.innerHTML = '';
    for (const def of BUILDINGS_DEF) {
      const b = s.buildings[def.id];
      const buf = Math.floor(s.harvestBuffer[def.id] || 0);
      if (buf >= 5) hasHarvest = true;

      const pin = document.createElement('div');
      pin.className = 'building-pin';
      if (def.id === 'furnace') pin.classList.add('is-furnace');
      if (s.selectedBuildingId === def.id) pin.classList.add('selected');
      if (s.activeQuestHighlight === def.id || (ch?.actionType === 'building' && ch.actionId === def.id)) {
        pin.classList.add('quest-target');
      }

      pin.style.left = `${def.x}%`;
      pin.style.top = `${def.y}%`;

      const remSec = b.upgradeEndAt > now ? Math.ceil((b.upgradeEndAt - now) / 1000) : 0;
      const resIconHtml = def.produces ? iconSvg(def.produces, 12) : '';

      pin.innerHTML = `
        ${buf >= 5 ? `<div class="harvest-bubble" data-harvest="${def.id}">${resIconHtml} +${buf}</div>` : ''}
        <div class="building-pill-tag">
          <span>${def.icon}</span>
          <span style="font-size:11px;font-weight:800">${pick(def.name)}</span>
          <span class="building-lv-chip">Lv.${b.level}</span>
        </div>
        ${remSec > 0 ? `<div class="building-timer-pill">⏳ ${remSec}${t('unit_sec')}</div>` : ''}
      `;

      pin.addEventListener('click', (e) => {
        const harvestTarget = e.target.closest('[data-harvest]');
        if (harvestTarget) {
          e.stopPropagation();
          const amt = store.collectBuilding(def.id);
          if (amt > 0) {
            sfx.playCollect();
            this.spawnFloatingGain(def.x, def.y, `+${amt}`);
            this.render();
          }
          return;
        }
        sfx.playClick();
        if (buf >= 5) {
          const amt = store.collectBuilding(def.id);
          if (amt > 0) {
            sfx.playCollect();
            this.spawnFloatingGain(def.x, def.y, `+${amt}`);
          }
        }
        store.state.selectedBuildingId = def.id;
        store.state.activeQuestHighlight = null;
        this.render();
      });

      this.buildingsLayer.appendChild(pin);
    }

    this.collectAllBtn.classList.toggle('hidden', !hasHarvest);
  }

  renderDrawer() {
    const id = store.state.selectedBuildingId;
    if (!id) { this.drawer.classList.add('hidden'); return; }
    const def = getBuildingDef(id);
    const b = store.state.buildings[id];
    if (!def || !b) return;

    this.drawer.classList.remove('hidden');
    this.drawerTag.textContent = `${pick(def.tag)} · ${t('drawer_level')} ${b.level}/${def.maxLevel}`;
    this.drawerTitle.textContent = `${def.icon} ${pick(def.name)}`;

    const now = Date.now();
    const isUpgrading = b.upgradeEndAt > now;
    const remSec = isUpgrading ? Math.ceil((b.upgradeEndAt - now) / 1000) : 0;
    const nextCost = b.level < def.maxLevel ? def.costs[b.level] : null;
    const canAfford = nextCost ? store.canAfford(nextCost) : false;
    const rateMin = def.produces ? Math.round(store.getBuildingRatePerSec(id) * 60) : 0;

    let specialHtml = '';
    if (id === 'furnace') {
      specialHtml = `
        <div class="drawer-card">
          <h4>${t('drawer_overdrive')}</h4>
          <p style="font-size:12px;color:var(--text-muted);margin:0 0 10px">${t('drawer_overdrive_sub')}</p>
          <button id="btn-toggle-overdrive" class="btn-action ${store.state.overdrive ? 'btn-action-danger' : ''}">
            ${store.state.overdrive ? t('drawer_overdrive_on') : t('drawer_overdrive_off')}
          </button>
        </div>
      `;
    } else if (id === 'barracks') {
      const healCost = Math.max(20, store.state.woundedTroops * 3);
      const tCounts = store.state.troopsByType || { shield: 15, lancer: 10, marksman: 10 };
      specialHtml = `
        <div class="drawer-card">
          <h4>${t('drawer_troops_owned')}: ${store.getTotalTroops()}</h4>
          <div style="font-size:10px;color:var(--frost);margin-bottom:8px;line-height:1.4">${t('troop_triangle')}</div>
          <div class="troop-grid-3">
            ${TROOP_TYPES.map((tp) => {
              const canTrain = store.canAfford(tp.cost);
              const costHtml = Object.entries(tp.cost).map(([k, v]) => {
                const miss = (store.state.resources[k] || 0) < v;
                return `<span class="cost-chip ${miss ? 'missing' : ''}" style="padding:2px 6px;font-size:10px">${iconSvg(k, 11)} ${v}</span>`;
              }).join('');
              return `
                <div class="troop-unit-row">
                  <div class="troop-unit-top">
                    <div>
                      <div style="font-size:12px;font-weight:800">${tp.icon} ${pick(tp.name)} <strong style="color:${tp.color}">×${tCounts[tp.id] || 0}</strong></div>
                      <div style="font-size:10px;color:var(--text-muted)">${pick(tp.roleTag)}</div>
                    </div>
                    <button class="btn-action btn-action-cyan" data-train-type="${tp.id}" style="width:auto;padding:6px 10px;font-size:11px" ${!canTrain ? 'disabled' : ''}>
                      ${t('troop_train_btn')}
                    </button>
                  </div>
                  <div style="display:flex;gap:5px;flex-wrap:wrap">${costHtml}</div>
                </div>
              `;
            }).join('')}
          </div>
          ${
            store.state.woundedTroops > 0
              ? `<button id="btn-heal-wounded" class="btn-action" style="margin-top:9px" ${store.state.resources.food < healCost ? 'disabled' : ''}>
                  🏥 ${t('drawer_heal_wounded')} (${store.state.woundedTroops} · ${iconSvg('food', 13)} ${healCost})
                </button>`
              : ''
          }
        </div>
      `;
    } else if (id === 'safehouse') {
      specialHtml = `<div class="drawer-card"><button id="btn-drawer-safehouse" class="btn-action btn-action-cyan">🕯️ ${t('drawer_open_safehouse')}</button></div>`;
    } else if (id === 'watchtower') {
      specialHtml = `<div class="drawer-card"><button id="btn-drawer-world" class="btn-action">🗺️ ${t('drawer_open_world')}</button></div>`;
    }

    const workersHtml = def.canAssignWorkers
      ? `
        <div class="drawer-card">
          <h4>${t('drawer_workers')}</h4>
          <div class="drawer-stat-row">
            <span>${t('drawer_output')}</span>
            <strong style="color:var(--emerald)">+${rateMin}${t('unit_per_min')}</strong>
          </div>
          <div class="worker-controls" style="margin-top:8px">
            <span>👷 ${b.workers} / ${def.maxWorkers}</span>
            <div class="worker-btn-group">
              <button id="btn-wk-minus" class="btn-square" ${b.workers <= 0 ? 'disabled' : ''}>-</button>
              <button id="btn-wk-plus" class="btn-square" ${b.workers >= def.maxWorkers || store.getAssignedPop() >= store.getTotalPop() ? 'disabled' : ''}>+</button>
            </div>
          </div>
        </div>
      `
      : '';

    const costHtml = nextCost
      ? Object.entries(nextCost).map(([k, v]) => {
          const missing = (store.state.resources[k] || 0) < v;
          return `<span class="cost-chip ${missing ? 'missing' : ''}">${iconSvg(k, 13)} ${v}</span>`;
        }).join('')
      : '';

    this.drawerBody.innerHTML = `
      <div class="drawer-card"><p style="margin:0;font-size:13px;line-height:1.5;color:#cbd5e1">${pick(def.desc)}</p></div>
      ${workersHtml}
      ${specialHtml}
      <div class="drawer-card">
        <h4>${b.level >= def.maxLevel ? t('drawer_max') : `${t('drawer_upgrade')} → Lv.${b.level + 1}`}</h4>
        ${
          b.level >= def.maxLevel
            ? `<div style="font-size:12px;color:var(--amber-bright)">★ ${t('drawer_max')}</div>`
            : isUpgrading
              ? `<div style="font-size:13px;margin-bottom:10px;color:var(--amber-bright)">⏳ ${t('drawer_upgrading')} (${remSec}${t('unit_sec')})</div>
                 <button id="btn-speedup-building" class="btn-action btn-action-cyan">⚡ ${t('drawer_speedup')}</button>`
              : `<div class="cost-grid">${costHtml}</div>
                 <button id="btn-upgrade-building" class="btn-action" ${!canAfford ? 'disabled' : ''}>🔨 ${t('drawer_upgrade')} (${def.upgradeTimes[b.level]}${t('unit_sec')})</button>`
        }
      </div>
    `;

    document.getElementById('btn-wk-minus')?.addEventListener('click', () => { sfx.playClick(); store.adjustWorkers(id, -1); this.render(); });
    document.getElementById('btn-wk-plus')?.addEventListener('click', () => { sfx.playClick(); if (!store.adjustWorkers(id, 1)) this.callbacks.toast(t('toast_no_workers')); this.render(); });
    document.getElementById('btn-upgrade-building')?.addEventListener('click', () => { if (store.startUpgrade(id)) { sfx.playBuild(); this.render(); } else this.callbacks.toast(t('toast_insufficient')); });
    document.getElementById('btn-speedup-building')?.addEventListener('click', () => {
      if (store.speedupBuilding(id)) {
        sfx.playVictory();
        this.callbacks.toast(t('toast_upgraded'));
        this.render();
      }
    });
    document.getElementById('btn-toggle-overdrive')?.addEventListener('click', () => { sfx.playClick(); store.state.overdrive = !store.state.overdrive; store.emit(); this.render(); });
    this.drawerBody.querySelectorAll('[data-train-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (store.trainTroopType(btn.dataset.trainType)) {
          sfx.playBuild();
          this.render();
        }
      });
    });
    document.getElementById('btn-heal-wounded')?.addEventListener('click', () => { if (store.healWounded()) { sfx.playCollect(); this.callbacks.toast(t('drawer_heal_wounded')); this.render(); } });
    document.getElementById('btn-drawer-safehouse')?.addEventListener('click', () => { sfx.playClick(); this.callbacks.openHeroes('evelyn'); });
    document.getElementById('btn-drawer-world')?.addEventListener('click', () => { sfx.playClick(); this.callbacks.openWorld(); });
  }
}
