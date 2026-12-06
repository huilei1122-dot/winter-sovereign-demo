import { DRAMAS_DEF } from '../data/chapters.js';
import { getFunnelStage } from '../data/monetization.js';
import { pick, t } from '../i18n.js';
import { store } from '../state.js';
import { sfx } from '../audio/sfx.js';

export class DramaPlayer {
  constructor(callbacks) {
    this.callbacks = callbacks;
    this.overlay = document.getElementById('drama-overlay');
    this.timer = null;
    this.currentEp = null;
    this.showingChoices = false;
  }

  clearTimer() { if (this.timer) { clearTimeout(this.timer); this.timer = null; } }

  resolveShotImage(shot) {
    const slotKey = shot.preferredImage?.replace(/\.\w+$/, '') || '';
    return store.resolveImage(slotKey, shot.preferredImage, shot.fallbackImage);
  }

  play(epId) {
    const ep = DRAMAS_DEF.find((d) => d.id === epId) || DRAMAS_DEF[0];
    this.currentEp = ep;
    this.showingChoices = false;
    this.renderShell();
  }

  renderShell() {
    this.clearTimer();
    const ep = this.currentEp;
    const qa = store.state.qa;
    const customVideoUrl = ep.id === 'ep1' ? store.resolveVideo('drama_ep1', 'drama_ep1.mp4') : null;
    const firstImg = this.resolveShotImage(ep.shots[0]);

    this.overlay.classList.remove('hidden');
    this.overlay.innerHTML = `
      <div class="cinema-stage ${qa.verticalPreview ? 'vertical-9-16' : ''}" id="drama-stage">
        ${
          customVideoUrl
            ? `<video id="drama-video" class="cinema-media" src="${customVideoUrl}" autoplay playsinline></video>`
            : `<img id="drama-img" class="cinema-media" src="${firstImg}" alt="${pick(ep.title)}" />`
        }
        <div id="drama-alarm" class="cinema-alarm-wash"></div>
        <div id="drama-shield" class="cinema-shield-glow"></div>
        <div class="cinema-vignette"></div>

        <div class="cinema-top-bar">
          <div class="cinema-pill-group"><span class="cinema-btn active">🎬 ${pick(ep.title)}</span></div>
          <div class="cinema-pill-group">
            <button id="drama-btn-safezone" class="cinema-btn ${qa.safeZoneOverlay ? 'active' : ''}">${t('drama_safezone')}</button>
            <button id="drama-btn-mobile" class="cinema-btn ${qa.verticalPreview ? 'active' : ''}">${t('drama_mobile')}</button>
            <button id="drama-btn-replay" class="cinema-btn">${t('drama_replay')}</button>
            <button id="drama-btn-skip" class="cinema-btn">${t('drama_skip')}</button>
          </div>
        </div>

        <div id="drama-safezone-layer" class="safezone-overlay ${qa.safeZoneOverlay ? '' : 'hidden'}">
          <div class="sz-top">${pick({ en: 'TOP 10% · SKIP & HUD SAFE ZONE', zh: '顶部 10% · 跳过与顶栏安全区' })}</div>
          <div class="sz-golden">${pick({ en: 'GOLDEN EYE / ACTION ZONE (Y 25%–68%)', zh: '黄金视觉区 · 人物与核心动作（Y 25%–68%）' })}</div>
          <div class="sz-bottom">${pick({ en: 'BOTTOM 22% · SUBTITLE & CHOICE BOX SAFE ZONE', zh: '底部 22% · 字幕与交互按钮安全区' })}</div>
        </div>

        <div class="cinema-bottom-zone" id="drama-bottom-zone">
          <div class="cinema-shot-progress" id="drama-progress"></div>
          <div class="cinema-subtitle-box" id="drama-sub-box">
            <div class="cinema-speaker" id="drama-speaker"></div>
            <div class="cinema-line" id="drama-line"></div>
          </div>
          <div id="drama-choices-wrap" class="cliffhanger-choices hidden"></div>
        </div>
      </div>
    `;

    document.getElementById('drama-btn-safezone').addEventListener('click', (e) => {
      sfx.playClick();
      store.state.qa.safeZoneOverlay = !store.state.qa.safeZoneOverlay;
      store.emit();
      e.target.classList.toggle('active', store.state.qa.safeZoneOverlay);
      document.getElementById('drama-safezone-layer').classList.toggle('hidden', !store.state.qa.safeZoneOverlay);
    });
    document.getElementById('drama-btn-mobile').addEventListener('click', (e) => {
      sfx.playClick();
      store.state.qa.verticalPreview = !store.state.qa.verticalPreview;
      store.emit();
      e.target.classList.toggle('active', store.state.qa.verticalPreview);
      document.getElementById('drama-stage').classList.toggle('vertical-9-16', store.state.qa.verticalPreview);
    });
    document.getElementById('drama-btn-replay').addEventListener('click', () => { sfx.playClick(); this.play(ep.id); });
    document.getElementById('drama-btn-skip').addEventListener('click', () => { sfx.playClick(); this.showChoices(); });

    if (customVideoUrl) {
      const vid = document.getElementById('drama-video');
      document.getElementById('drama-speaker').textContent = pick({ en: 'CUSTOM AI VIDEO ACTIVE', zh: '已加载自定义 AI 视频' });
      document.getElementById('drama-line').textContent = pick(ep.subtitle);
      vid.addEventListener('ended', () => this.showChoices());
      return;
    }

    this.renderShot(0);
  }

  renderShot(idx) {
    this.clearTimer();
    const ep = this.currentEp;
    if (idx >= ep.shots.length) { this.showChoices(); return; }
    const shot = ep.shots[idx];
    const imgEl = document.getElementById('drama-img');
    if (imgEl) {
      imgEl.src = this.resolveShotImage(shot);
      imgEl.className = 'cinema-media';
      void imgEl.offsetWidth;
      if (shot.cameraClass) imgEl.classList.add(shot.cameraClass);
    }

    document.getElementById('drama-alarm')?.classList.toggle('active', Boolean(shot.alarm));
    document.getElementById('drama-shield')?.classList.toggle('active', Boolean(shot.shieldGlow));

    if (shot.sfx === 'heartbeat') sfx.playHeartbeat();
    else if (shot.sfx === 'alarm') sfx.playAlarm();
    else if (shot.sfx === 'shield') sfx.playShieldBoom();
    else if (shot.sfx === 'rain') sfx.playRainCue();
    else sfx.playClick();

    const progEl = document.getElementById('drama-progress');
    if (progEl) {
      progEl.innerHTML = ep.shots.map((_, i) => `<div class="shot-seg ${i < idx ? 'done' : i === idx ? 'active' : ''}"></div>`).join('');
    }
    document.getElementById('drama-speaker').textContent = pick(shot.speaker);
    document.getElementById('drama-line').textContent = pick(shot.line);

    this.timer = setTimeout(() => this.renderShot(idx + 1), shot.durationMs);
  }

  showChoices() {
    this.clearTimer();
    if (this.showingChoices) return;
    this.showingChoices = true;

    const ep = this.currentEp;
    const lastShot = ep.shots[ep.shots.length - 1];
    const imgEl = document.getElementById('drama-img');
    if (imgEl && lastShot) imgEl.src = this.resolveShotImage(lastShot);
    document.getElementById('drama-alarm')?.classList.remove('active');
    document.getElementById('drama-shield')?.classList.add('active');
    document.getElementById('drama-speaker').textContent = pick(lastShot.speaker);
    document.getElementById('drama-line').textContent = pick(lastShot.line);

    const wrap = document.getElementById('drama-choices-wrap');
    wrap.classList.remove('hidden');
    wrap.style.gridTemplateColumns = ep.choices.length >= 3 ? 'repeat(3, 1fr)' : 'repeat(2, 1fr)';
    wrap.innerHTML = ep.choices.map((c, i) => `
      <button class="choice-btn ${c.isCommercial ? 'choice-commercial' : ''}" data-choice-idx="${i}">
        <span class="choice-tag">${pick(c.tag)}</span>
        <span class="choice-text">${pick(c.text)}</span>
        <span class="choice-sub">${pick(c.sub)}</span>
      </button>
    `).join('');

    wrap.querySelectorAll('[data-choice-idx]').forEach((btn) => {
      btn.addEventListener('click', () => this.applyChoice(ep.choices[Number(btn.dataset.choiceIdx)]));
    });
  }

  applyChoice(choice) {
    sfx.playVictory();
    const ep = this.currentEp;
    if (!store.state.completedDramas.includes(ep.id)) store.state.completedDramas.push(ep.id);
    if (choice.reward) store.grantRewards(choice.reward);
    if (choice.buff) {
      store.state.nextBattleShieldBuff = true;
      this.callbacks.toast(t('toast_saved_buff'));
    }
    if (choice.bondHero) store.boostAffection(choice.bondHero, choice.bondAmount || 25);
    if (choice.unlockHero && store.state.heroes[choice.unlockHero]) {
      const h = store.state.heroes[choice.unlockHero];
      if (!h.unlocked) {
        h.unlocked = true;
        const empty = store.state.squad.indexOf(null);
        if (empty !== -1) store.state.squad[empty] = choice.unlockHero;
      } else h.shards += 30;
    }
    store.emit();

    this.overlay.classList.add('hidden');
    this.overlay.innerHTML = '';

    if (choice.isCommercial && choice.funnelStageId) {
      const res = store.purchaseFunnelStage(choice.funnelStageId);
      const st = res?.stage || getFunnelStage(choice.funnelStageId);
      if (st) {
        this.callbacks.toast(pick({ en: `Demo First Top-Up Unlocked (Live ¥${st.priceRmb})`, zh: `演示免费解锁成功（正式版 ¥${st.priceRmb}）` }));
        this.callbacks.playCommercialCg({
          heroId: st.heroId,
          title: pick(st.cgData.title),
          badgeText: pick(st.cgData.badgeText),
          beforeSpeaker: pick(st.cgData.beforeSpeaker),
          beforeLine: pick(st.cgData.beforeLine),
          proofStamp: pick(st.cgData.proofStamp),
          afterSpeaker: pick(st.cgData.afterSpeaker),
          afterLine: pick(st.cgData.afterLine),
          priceRmb: st.priceRmb,
        });
        return;
      }
    }

    if (choice.route) {
      const [type, id] = choice.route.split(':');
      this.callbacks.routeAction(type, id);
    }
  }
}
