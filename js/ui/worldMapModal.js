import { WORLD_NODES } from '../data/worldMap.js';
import { getFunnelStage } from '../data/monetization.js';
import { pick, t } from '../i18n.js';
import { store } from '../state.js';
import { sfx } from '../audio/sfx.js';
import { mapNodeArtSvg } from '../icons.js';

export class WorldMapModal {
  constructor(callbacks) {
    this.callbacks = callbacks;
    this.selectedNodeId = 'raider_depot';
    this.rallyState = null;
    this.marches = [];
    this.rafId = 0;
    this.bgImg = null;
    this.bgSrc = null;
  }

  open(focusNodeId = null) {
    if (focusNodeId) this.selectedNodeId = focusNodeId;
    this.render();
  }

  close() {
    if (this.rallyState?.timerId) clearInterval(this.rallyState.timerId);
    this.rallyState = null;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = 0;
  }

  syncMapBg() {
    const src = store.resolveImage('frost_world_4x_map', 'frost_world_4x_map.jpg', null);
    if (src !== this.bgSrc) {
      this.bgSrc = src;
      if (src) {
        const img = new Image();
        img.onload = () => { this.bgImg = img; };
        img.src = src;
      } else this.bgImg = null;
    }
  }

  getNodeVisualHtml(node) {
    const customImg = store.resolveImage(`node_${node.id}`, node.thumbFile, null);
    if (customImg) return `<img src="${customImg}" alt="${pick(node.name)}" />`;
    return mapNodeArtSvg(node.svgType);
  }

  render() {
    const backdrop = document.getElementById('modal-backdrop');
    const container = document.getElementById('modal-container');
    backdrop.classList.remove('hidden');

    const node = WORLD_NODES.find((n) => n.id === this.selectedNodeId) || WORLD_NODES[0];
    const sqPower = store.getSquadPower();
    const captured = store.state.capturedNodes.includes(node.id);

    container.innerHTML = `
      <div class="modal-header">
        <h2 class="modal-title">🗺️ <span>${t('world_title')}</span></h2>
        <div style="display:flex;align-items:center;gap:12px">
          <span style="font-size:12px;color:var(--amber-bright);font-weight:700">⚔️ ${t('lbl_squad_power')}: ${sqPower} · 🏥 ${t('status_wounded')}: ${store.state.woundedTroops}</span>
          <button id="modal-close-btn" class="icon-close-btn">✕</button>
        </div>
      </div>
      <div class="modal-body">
        <div class="world4x-layout">
          <div class="world4x-map-wrap">
            <canvas id="world4x-canvas"></canvas>
            <div class="world4x-nodes-layer" id="world4x-nodes"></div>
          </div>

          <aside class="world4x-sidebar">
            <div class="drawer-card">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
                <span class="map-node-badge ${node.actionType === 'rally' ? 'rally' : ''}">${pick(node.pillarLabel)}</span>
                <span style="font-size:11px;color:${captured ? 'var(--emerald)' : 'var(--text-muted)'}">${captured ? `✓ ${t('lbl_controlled')}` : `${t('lbl_rec_power')}: ${node.recPower}`}</span>
              </div>
              <h3 style="margin:0 0 6px;font-size:17px">${pick(node.name)}</h3>
              <p style="margin:0;font-size:12px;line-height:1.5;color:#cbd5e1">${pick(node.desc)}</p>
            </div>

            ${node.rewardText ? `<div class="drawer-card"><h4>${t('lbl_rewards')}</h4><div style="font-size:12px;color:var(--amber-bright)">${pick(node.rewardText)}</div></div>` : ''}

            ${this.renderNodeActionPanel(node)}
          </aside>
        </div>
      </div>
    `;

    document.getElementById('modal-close-btn').addEventListener('click', () => {
      sfx.playClick();
      this.close();
      this.callbacks.closeModal();
    });

    this.renderPins();
    this.bindActionHandlers(node);
    this.startMapLoop();
  }

  renderNodeActionPanel(node) {
    if (node.actionType === 'home') {
      return `
        <div class="drawer-card">
          <h4>${t('drawer_troops_owned')}: ${store.state.troops} · ${t('status_wounded')}: ${store.state.woundedTroops}</h4>
          <button id="btn-4x-back-camp" class="btn-action btn-action-cyan">🔥 ${t('lbl_world_home_btn')}</button>
        </div>
      `;
    }

    if (node.actionType !== 'rally') {
      const btnLbl = node.actionType === 'scout' ? `📡 ${t('lbl_world_scout')}`
        : node.actionType === 'gather' ? `⛏️ ${t('lbl_world_gather')}`
        : `🏴 ${t('lbl_world_capture')}`;
      return `<div class="drawer-card"><button id="btn-4x-march" class="btn-action">${btnLbl}</button></div>`;
    }

    if (this.rallyState && this.rallyState.node.id === node.id) {
      const rs = this.rallyState;
      const totalTroops = store.state.troops + rs.joinedKnights;
      return `
        <div class="drawer-card" style="border-color:var(--crimson);background:rgba(127,29,29,0.22)">
          <h4>🎺 ${t('lbl_rally_cd')}: ${rs.secondsLeft}${t('unit_sec')}</h4>
          <div style="font-size:12px;margin-bottom:6px">${t('lbl_rally_force')}: <strong>${totalTroops}</strong></div>
          <div class="rally-chat-feed">
            ${rs.logs.map((l) => `<div><strong style="color:var(--amber-bright)">[${pick(l.house)}]</strong> ${pick(l.text)}</div>`).join('')}
          </div>
          <button id="btn-4x-march-now" class="btn-action" style="margin-top:10px">⚡ ${t('lbl_rally_strike')}</button>
        </div>
      `;
    }

    const captured = store.state.capturedNodes.includes(node.id);
    return `
      <div class="drawer-card" style="border-color:var(--border-amber)">
        <h4>${t('lbl_rally_panel')}</h4>
        <div style="font-size:12px;color:#cbd5e1;margin-bottom:10px">${t('lbl_rally_desc')}</div>
        <button id="btn-4x-start-rally" class="btn-action">
          🎺 ${captured ? t('lbl_rally_rerun') : t('lbl_rally_start')}
        </button>
      </div>
    `;
  }

  renderPins() {
    const layer = document.getElementById('world4x-nodes');
    if (!layer) return;
    layer.innerHTML = '';
    for (const node of WORLD_NODES) {
      const pin = document.createElement('div');
      pin.className = `map-node-pin ${node.id === this.selectedNodeId ? 'selected' : ''}`;
      pin.style.left = `${node.x}%`;
      pin.style.top = `${node.y}%`;
      const captured = store.state.capturedNodes.includes(node.id);
      pin.innerHTML = `
        <span class="map-node-badge ${node.actionType === 'rally' ? 'rally' : ''}">${pick(node.pillarLabel)}</span>
        <div class="map-node-orb">${this.getNodeVisualHtml(node)}</div>
        <div class="map-node-name">${captured && node.id !== 'sector07' ? '✓ ' : ''}${pick(node.name)}</div>
      `;
      pin.addEventListener('click', () => {
        sfx.playClick();
        this.selectedNodeId = node.id;
        this.render();
      });
      layer.appendChild(pin);
    }
  }

  bindActionHandlers(node) {
    document.getElementById('btn-4x-back-camp')?.addEventListener('click', () => { this.close(); this.callbacks.closeModal(); });

    document.getElementById('btn-4x-march')?.addEventListener('click', () => {
      sfx.playShieldBoom();
      const home = WORLD_NODES[0];
      this.marches.push({ fromX: home.x, fromY: home.y, toX: node.x, toY: node.y, color: '#38bdf8', progress: 0 });
      setTimeout(() => {
        if (!store.state.capturedNodes.includes(node.id)) store.state.capturedNodes.push(node.id);
        store.grantRewards(node.rewards);
        sfx.playVictory();
        this.callbacks.toast(`${pick(node.name)} · ${pick(node.rewardText)}`);
        this.render();
      }, 900);
    });

    document.getElementById('btn-4x-start-rally')?.addEventListener('click', () => { sfx.playAlarm(); this.startRallyCountdown(node); });
    document.getElementById('btn-4x-march-now')?.addEventListener('click', () => { this.executeRallyStrike(node); });
  }

  startRallyCountdown(node) {
    if (this.rallyState?.timerId) clearInterval(this.rallyState.timerId);
    const rs = {
      node,
      secondsLeft: 5,
      joinedKnights: 0,
      logs: [{ house: { en: 'CAMP 07', zh: '7号大本营' }, text: { en: 'Rally signal sent! Waiting for allied squads to join...', zh: '集结信号已发出，等待盟友派兵增援……' } }],
      timerId: null,
    };
    this.rallyState = rs;
    this.render();

    rs.timerId = setInterval(() => {
      rs.secondsLeft -= 1;
      const allyIdx = 4 - rs.secondsLeft;
      const ally = node.allyHouses?.[allyIdx];
      if (ally) {
        rs.joinedKnights += ally.knights;
        rs.logs.push({ house: ally.house, text: ally.msg });
        sfx.playClick();
      }
      if (rs.secondsLeft <= 0) this.executeRallyStrike(node);
      else this.render();
    }, 1000);
  }

  executeRallyStrike(node) {
    if (this.rallyState?.timerId) clearInterval(this.rallyState.timerId);
    const alliesJoined = this.rallyState?.joinedKnights || 150;
    this.rallyState = null;

    const origins = [
      { x: 24, y: 38, c: '#f59e0b' },
      { x: 14, y: 18, c: '#7dd3fc' },
      { x: 44, y: 22, c: '#34d399' },
      { x: 22, y: 66, c: '#f87171' },
    ];
    origins.forEach((o) => this.marches.push({ fromX: o.x, fromY: o.y, toX: node.x, toY: node.y, color: o.c, progress: 0 }));
    sfx.playShieldBoom();

    setTimeout(() => {
      const sqPower = store.getSquadPower();
      const rallyTotalPower = sqPower + alliesJoined * 10;
      const won = rallyTotalPower >= node.recPower * 0.72;
      const lost = Math.min(store.state.troops, won ? 5 : 10);
      store.state.troops = Math.max(4, store.state.troops - lost);
      store.state.woundedTroops += lost;

      if (won) {
        sfx.playVictory();
        store.state.ralliesCompleted += 1;
        if (!store.state.capturedNodes.includes(node.id)) store.state.capturedNodes.push(node.id);
        store.grantRewards(node.rewards);
        if (node.isCapital) store.state.sovereignHeroId = 'evelyn';
        this.showRallyReport(node, true, rallyTotalPower, lost);
      } else {
        sfx.playAlarm();
        store.emit();
        this.showRallyReport(node, false, rallyTotalPower, lost);
      }
    }, 1150);
  }

  showRallyReport(node, won, rallyTotalPower, wounded) {
    const container = document.getElementById('modal-container');
    container.innerHTML = `
      <div class="modal-header">
        <h2 class="modal-title">${won ? `🏆 ${t('lbl_rally_win')}` : `⚠️ ${t('lbl_rally_loss')}`}</h2>
        <button id="modal-close-btn" class="icon-close-btn">✕</button>
      </div>
      <div class="modal-body" style="flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:30px;text-align:center">
        <div style="font-size:52px">${node.isCapital && won ? '👑' : won ? '⚔️' : '🛡️'}</div>
        <h3 style="margin:0;font-size:25px;color:${won ? 'var(--amber-bright)' : '#fca5a5'}">
          ${node.isCapital && won ? t('lbl_cap_win') : won ? `${pick(node.name)} · ${t('lbl_controlled')}` : t('lbl_rally_loss')}
        </h3>
        <p style="margin:0;max-width:540px;font-size:14px;line-height:1.6;color:#cbd5e1">
          ${t('lbl_rally_power')}: <strong>${rallyTotalPower}</strong> · ${t('lbl_rally_wounded')}: <strong style="color:#fca5a5">${wounded}</strong>
          ${won ? `<br/><span style="color:var(--amber-bright)">${t('lbl_rewards_won')}: ${pick(node.rewardText)}</span>` : `<br/>${t('lbl_defeat_tip')}`}
        </p>
        ${
          won
            ? `<button id="btn-rally-submission-cg" class="btn-action btn-action-cyan" style="width:280px">
                💎 ${pick({ en: 'Watch Rival Surrender CG (Demo)', zh: '🎬 观看对手破防臣服 CG（演示）' })}
              </button>`
            : ''
        }
        <button id="btn-rally-ok" class="btn-action" style="width:240px">${t('lbl_rally_back')}</button>
      </div>
    `;
    document.getElementById('modal-close-btn').addEventListener('click', () => { this.close(); this.callbacks.closeModal(); });
    document.getElementById('btn-rally-ok').addEventListener('click', () => { sfx.playClick(); this.render(); });
    document.getElementById('btn-rally-submission-cg')?.addEventListener('click', () => {
      const stageData = getFunnelStage(node.isCapital ? 'stage4_sovereign_vip' : 'stage3_alliance_crush');
      if (stageData) {
        const res = store.purchaseFunnelStage(stageData.id);
        const cg = (res?.stage || stageData).cgData;
        this.callbacks.playCommercialCg({
          heroId: stageData.heroId,
          title: pick(cg.title),
          badgeText: pick(cg.badgeText),
          beforeSpeaker: pick(cg.beforeSpeaker),
          beforeLine: pick(cg.beforeLine),
          proofStamp: pick(cg.proofStamp),
          afterSpeaker: pick(cg.afterSpeaker),
          afterLine: pick(cg.afterLine),
          priceRmb: stageData.priceRmb,
        });
      }
    });
  }

  startMapLoop() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.syncMapBg();
    const loop = () => {
      const canvas = document.getElementById('world4x-canvas');
      if (!canvas) return;
      const rect = canvas.parentElement.getBoundingClientRect();
      if (canvas.width !== Math.floor(rect.width) || canvas.height !== Math.floor(rect.height)) {
        canvas.width = Math.max(1, Math.floor(rect.width));
        canvas.height = Math.max(1, Math.floor(rect.height));
      }
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;

      if (this.bgImg) {
        const scale = Math.max(w / this.bgImg.naturalWidth, h / this.bgImg.naturalHeight);
        const dw = this.bgImg.naturalWidth * scale;
        const dh = this.bgImg.naturalHeight * scale;
        ctx.drawImage(this.bgImg, (w - dw) / 2, (h - dh) / 2, dw, dh);
      } else {
        this.drawIllustratedTundra(ctx, w, h);
      }

      for (let i = this.marches.length - 1; i >= 0; i--) {
        const m = this.marches[i];
        m.progress += 0.026;
        const x1 = (m.fromX / 100) * w;
        const y1 = (m.fromY / 100) * h;
        const x2 = (m.toX / 100) * w;
        const y2 = (m.toY / 100) * h;
        const cx = x1 + (x2 - x1) * Math.min(1, m.progress);
        const cy = y1 + (y2 - y1) * Math.min(1, m.progress);

        ctx.strokeStyle = m.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(cx, cy);
        ctx.stroke();

        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(cx, cy, 5, 0, Math.PI * 2);
        ctx.fill();

        if (m.progress >= 1.25) this.marches.splice(i, 1);
      }

      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  drawIllustratedTundra(ctx, w, h) {
    // Rich Polar Wasteland Terrain (Glacial Ridges, Frozen River, Thermal Zones, Supply Roads)
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#0c192b');
    g.addColorStop(0.5, '#13243b');
    g.addColorStop(1, '#091321');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Snowdrifts & contours
    ctx.fillStyle = 'rgba(186, 230, 253, 0.05)';
    ctx.beginPath();
    ctx.ellipse(w * 0.35, h * 0.4, w * 0.3, h * 0.22, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(w * 0.72, h * 0.65, w * 0.28, h * 0.25, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Frozen Glacial River meandering across tundra
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.55);
    ctx.bezierCurveTo(w * 0.3, h * 0.48, w * 0.52, h * 0.68, w, h * 0.45);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.16)';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Jagged Ice Mountain Ridges (North & East)
    const peaks = [[0.1, 0.12], [0.22, 0.09], [0.58, 0.13], [0.88, 0.15], [0.92, 0.45], [0.12, 0.86]];
    peaks.forEach(([px, py]) => {
      const x = px * w; const y = py * h;
      ctx.fillStyle = '#0f2036';
      ctx.beginPath();
      ctx.moveTo(x, y - 34); ctx.lineTo(x - 36, y + 18); ctx.lineTo(x + 36, y + 18); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(224, 242, 254, 0.24)';
      ctx.beginPath();
      ctx.moveTo(x, y - 34); ctx.lineTo(x - 12, y - 6); ctx.lineTo(x + 16, y - 4); ctx.closePath();
      ctx.fill();
    });

    // Warm Thermal Territory Aura around Sector 07
    const hg = ctx.createRadialGradient(w * 0.24, h * 0.38, 12, w * 0.24, h * 0.38, 130);
    hg.addColorStop(0, 'rgba(245, 158, 11, 0.25)');
    hg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.arc(w * 0.24, h * 0.38, 130, 0, Math.PI * 2); ctx.fill();

    // Supply Routes connecting map nodes
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.28)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    const edges = [
      [0.24, 0.38, 0.44, 0.22],
      [0.24, 0.38, 0.22, 0.66],
      [0.24, 0.38, 0.61, 0.38],
      [0.61, 0.38, 0.78, 0.2],
      [0.61, 0.38, 0.69, 0.77],
    ];
    edges.forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath(); ctx.moveTo(x1 * w, y1 * h); ctx.lineTo(x2 * w, y2 * h); ctx.stroke();
    });
    ctx.setLineDash([]);
  }
}
