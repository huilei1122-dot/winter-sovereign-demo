import { getHeroDef } from '../data/heroes.js';
import { pick, t } from '../i18n.js';
import { store } from '../state.js';
import { sfx } from '../audio/sfx.js';

export class SkillCgPlayer {
  constructor() {
    this.overlay = document.getElementById('skill-cg-overlay');
    this.cutinBanner = document.getElementById('combat-cutin-banner');
    this.rafId = 0;
    this.timers = [];
  }

  clearTimers() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.timers.forEach((id) => clearTimeout(id));
    this.timers = [];
  }

  play(heroId, { mode = 'preview', onImpactSync = null, onComplete = null } = {}) {
    this.clearTimers();
    const def = getHeroDef(heroId);
    if (!def) { onImpactSync?.(); onComplete?.(); return; }

    // Non-blocking Tactical Mid-Screen Cut-in Banner during live combat!
    if (mode === 'combat') {
      this.playCombatCutin(def, onImpactSync, onComplete);
      return;
    }

    const customVideoUrl = store.resolveVideo(`skill_${heroId}`, `ult_${heroId}.mp4`);
    const cutInArt = store.getHeroCutInSrc(heroId);
    const qa = store.state.qa;

    this.overlay.classList.remove('hidden');
    this.overlay.innerHTML = `
      <div class="cinema-stage ${qa.verticalPreview ? 'vertical-9-16' : ''}" id="cg-stage">
        <div class="starrail-letterbox-top"></div>
        <div class="starrail-letterbox-bot"></div>

        ${
          customVideoUrl
            ? `<video id="cg-video" class="cinema-media" src="${customVideoUrl}" autoplay playsinline></video>`
            : `<div class="starrail-slice" id="cg-slice">
                 <img id="cg-img" src="${cutInArt}" alt="${pick(def.skill.name)}" />
               </div>`
        }

        <canvas id="cg-vfx-canvas" class="skill-cg-canvas"></canvas>
        <div class="cinema-vignette"></div>

        <div class="cinema-top-bar">
          <div class="cinema-pill-group">
            <span class="cinema-btn active">⚡ ${t('hero_skill')} · ${pick(def.skill.name)}</span>
          </div>
          <div class="cinema-pill-group">
            <button id="cg-skip-btn" class="cinema-btn">${t('drama_skip')}</button>
          </div>
        </div>

        <div class="skill-cg-title-banner">
          <div class="skill-cg-hero-name">${pick(def.unitTag)} · ${pick(def.name)}</div>
          <div class="skill-cg-skill-name" style="color:${def.color}">${pick(def.skill.name)}</div>
          <div id="cg-callout" class="skill-cg-callout">"${pick(def.skill.preCallout)}"</div>
        </div>

        ${
          qa.safeZoneOverlay
            ? `<div class="safezone-overlay">
                <div class="sz-top">${pick({ en: 'TOP 10% · SKIP & HUD SAFE ZONE', zh: '顶部 10% · 跳过与顶栏安全区' })}</div>
                <div class="sz-golden">${pick({ en: 'GOLDEN ACTION & PORTRAIT ZONE (Y 25%–68%)', zh: '黄金视觉区 · 人物与核心动作（Y 25%–68%）' })}</div>
                <div class="sz-bottom">${pick({ en: 'BOTTOM 22% · SUBTITLE & UI SAFE ZONE', zh: '底部 22% · 字幕与交互按钮安全区' })}</div>
              </div>`
            : ''
        }

        ${
          qa.beatHudOverlay
            ? `<div class="beat-hud">
                ${def.skill.beats.map((b, i) => `<div class="beat-pill ${i === 0 ? 'active' : ''}" data-beat="${i}">${pick(b)}</div>`).join('')}
              </div>`
            : ''
        }
      </div>
    `;

    let finished = false;
    let impactFired = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      this.clearTimers();
      if (!impactFired) { impactFired = true; onImpactSync?.(); }
      this.overlay.classList.add('hidden');
      this.overlay.innerHTML = '';
      onComplete?.();
    };

    document.getElementById('cg-skip-btn').addEventListener('click', () => { sfx.playClick(); finish(); });

    if (customVideoUrl) {
      const vid = document.getElementById('cg-video');
      vid.addEventListener('ended', finish);
      vid.addEventListener('error', finish);
      this.timers.push(setTimeout(() => { if (!impactFired) { impactFired = true; onImpactSync?.(); } }, 2200));
      this.timers.push(setTimeout(finish, 16000));
      return;
    }

    const canvas = document.getElementById('cg-vfx-canvas');
    const ctx = canvas.getContext('2d');
    const imgEl = document.getElementById('cg-img');
    const calloutEl = document.getElementById('cg-callout');
    const stageEl = document.getElementById('cg-stage');

    const rect = stageEl.getBoundingClientRect();
    canvas.width = Math.max(1, rect.width);
    canvas.height = Math.max(1, rect.height);

    const startTime = performance.now();
    const setBeat = (idx) => {
      this.overlay.querySelectorAll('.beat-pill').forEach((el, i) => el.classList.toggle('active', i === idx));
    };

    sfx.playClick();
    this.timers.push(setTimeout(() => { setBeat(1); if (calloutEl) calloutEl.textContent = `"${pick(def.skill.callout)}"`; sfx.playShot(); }, 800));
    this.timers.push(setTimeout(() => {
      setBeat(2);
      if (imgEl) imgEl.style.filter = 'grayscale(100%) contrast(220%) brightness(1.4)';
      sfx.playHitStop();
      setTimeout(() => { if (imgEl) imgEl.style.filter = ''; sfx.playShieldBoom(); }, 115);
    }, 1700));
    this.timers.push(setTimeout(() => { if (!impactFired) { impactFired = true; onImpactSync?.(); } }, 2200));
    this.timers.push(setTimeout(() => setBeat(3), 2800));
    this.timers.push(setTimeout(finish, 3450));

    const sparks = Array.from({ length: 48 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: -4 - Math.random() * 10,
      vy: (Math.random() - 0.5) * 4,
      r: 1.5 + Math.random() * 3,
    }));

    const drawVfx = (now) => {
      const elapsed = (now - startTime) / 1000;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      ctx.fillStyle = def.color;
      for (const sp of sparks) {
        sp.x += sp.vx * (elapsed > 1.7 ? 2.4 : 1);
        sp.y += sp.vy;
        if (sp.x < -10) sp.x = w + 10;
        ctx.globalAlpha = elapsed > 1.7 ? 0.8 : 0.35;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (!finished) this.rafId = requestAnimationFrame(drawVfx);
    };
    this.rafId = requestAnimationFrame(drawVfx);
  }

  playCombatCutin(def, onImpactSync, onComplete) {
    const art = store.getHeroCutInSrc(def.id);
    this.cutinBanner.classList.remove('hidden');
    this.cutinBanner.style.borderColor = def.color;
    this.cutinBanner.innerHTML = `
      <div class="cutin-inner">
        <div class="cutin-portrait-slice" style="border-color:${def.color}">
          <img src="${art}" alt="${pick(def.name)}" />
        </div>
        <div class="cutin-text-block">
          <div class="cutin-tag">${pick(def.unitTag)} · ${pick(def.name)}</div>
          <div class="cutin-title" style="color:${def.color}">${pick(def.skill.name)}</div>
          <div class="cutin-quote">"${pick(def.skill.callout)}"</div>
        </div>
      </div>
    `;

    sfx.playHitStop();
    this.timers.push(setTimeout(() => {
      sfx.playShieldBoom();
      onImpactSync?.();
    }, 850));

    this.timers.push(setTimeout(() => {
      this.cutinBanner.classList.add('hidden');
      this.cutinBanner.innerHTML = '';
      onComplete?.();
    }, 1750));
  }

  playEntryCg(heroId, { onComplete = null } = {}) {
    this.clearTimers();
    const def = getHeroDef(heroId);
    if (!def) { onComplete?.(); return; }
    const portraitSrc = store.getHeroPortraitSrc(heroId);
    const entry = def.entryCg || {};

    this.overlay.classList.remove('hidden');
    this.overlay.innerHTML = `
      <div class="entry-cg-stage">
        <div class="starrail-letterbox-top"></div>
        <div class="starrail-letterbox-bot"></div>
        <img id="entry-portrait" class="entry-cg-portrait" src="${portraitSrc}" alt="${pick(def.name)}" />
        <div class="cinema-vignette"></div>

        <div class="cinema-top-bar">
          <div class="cinema-pill-group">
            <span class="cinema-btn active">🎬 ${t('hero_entry_cg')} · ${pick(def.name)}</span>
          </div>
          <div class="cinema-pill-group">
            <button id="entry-skip-btn" class="cinema-btn">${t('drama_skip')}</button>
          </div>
        </div>

        <div id="entry-prop" class="entry-cg-prop">
          <div style="font-size:11px;font-weight:900;letter-spacing:0.2em;color:var(--amber-bright);margin-bottom:6px">${pick(entry.propLabel)}</div>
          <div style="font-size:20px;font-weight:900;color:#fff">${pick(def.unitTag)} · ${def.rarity}</div>
        </div>

        <div id="entry-stamp" class="entry-cg-stamp">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
            <span class="rarity-tag rarity-${def.rarity}" style="font-size:12px;padding:3px 9px">${def.rarity}</span>
            <span style="font-size:12px;font-weight:900;letter-spacing:0.18em;color:${def.color}">${pick(entry.accentTag)}</span>
          </div>
          <div style="font-size:36px;font-weight:900;color:#fff;text-shadow:0 6px 24px #000">${pick(def.name)}</div>
          <div style="font-size:14px;font-weight:700;color:var(--frost);margin:4px 0 10px">${pick(def.archetype)}</div>
          <div style="font-size:16px;font-style:italic;font-weight:700;color:#f8fafc;line-height:1.5;text-shadow:0 2px 10px #000">${pick(entry.oathLine)}</div>
        </div>
      </div>
    `;

    let closed = false;
    const finish = () => {
      if (closed) return;
      closed = true;
      this.clearTimers();
      this.overlay.classList.add('hidden');
      this.overlay.innerHTML = '';
      onComplete?.();
    };

    document.getElementById('entry-skip-btn').addEventListener('click', () => { sfx.playClick(); finish(); });

    sfx.playHeartbeat();
    this.timers.push(setTimeout(() => {
      document.getElementById('entry-prop')?.classList.add('fade-out');
      document.getElementById('entry-portrait')?.classList.add('revealed');
      sfx.playShieldBoom();
    }, 1150));

    this.timers.push(setTimeout(() => {
      document.getElementById('entry-stamp')?.classList.add('visible');
      sfx.playVictory();
    }, 2000));

    this.timers.push(setTimeout(finish, 4800));
  }

  playBondEscalation(heroId, tierIdx = 1, { onComplete = null } = {}) {
    this.clearTimers();
    const def = getHeroDef(heroId);
    const bc = def?.bondCutscene;
    if (!def || !bc) { onComplete?.(); return; }

    const bondVideoUrl = store.resolveVideo(`bond_${heroId}`, `bond_${heroId}.mp4`);
    const imgFile = bc.image || def.preferredPortrait;
    const imgSrc = store.resolveImage(imgFile.replace(/\.\w+$/, ''), imgFile, store.getHeroPortraitSrc(heroId));
    const shots = bc.shots || [];
    const tierLabel = def.bondStages?.[Math.min(3, Math.max(0, tierIdx))];

    this.overlay.classList.remove('hidden');
    this.overlay.innerHTML = `
      <div class="cinema-stage" id="bond-cinema-stage">
        ${
          bondVideoUrl
            ? `<video id="bond-video" class="cinema-media" src="${bondVideoUrl}" autoplay playsinline></video>`
            : `<img id="bond-img" class="cinema-media shot-zoom-in" src="${imgSrc}" alt="${pick(def.name)}" />
               <div class="bond-cinema-warm-wash"></div>`
        }
        <div class="cinema-vignette"></div>

        <div class="cinema-top-bar">
          <div class="cinema-pill-group">
            <span class="cinema-btn active">🕯️ ${pick(bc.title)} ${tierLabel ? `· ${pick(tierLabel)}` : ''}</span>
          </div>
          <div class="cinema-pill-group">
            ${
              bondVideoUrl
                ? `<button id="bond-mute-btn" class="cinema-btn">🔊</button>
                   <button id="bond-replay-btn" class="cinema-btn">🔄 ${t('drama_replay')}</button>`
                : `<span class="cinema-btn">${pick(bc.setting)}</span>`
            }
            <button id="bond-skip-btn" class="cinema-btn">${t('drama_skip')}</button>
          </div>
        </div>

        <div class="cinema-bottom-zone">
          <div class="cinema-subtitle-box ${bondVideoUrl ? 'hidden' : ''}" id="bond-sub-box" style="border-color:rgba(244,114,182,0.45)">
            <div class="cinema-speaker" id="bond-speaker">${shots[0] ? pick(shots[0].speaker) : pick(def.name)}</div>
            <div class="cinema-line" id="bond-line">${shots[0] ? pick(shots[0].line) : ''}</div>
          </div>
          <div id="bond-choices-wrap" class="cliffhanger-choices hidden"></div>
        </div>
      </div>
    `;

    let closed = false;
    const finish = () => {
      if (closed) return;
      closed = true;
      this.clearTimers();
      sfx.setAmbientDuck(false);
      const vidEl = document.getElementById('bond-video');
      if (vidEl) {
        vidEl.pause();
        vidEl.removeAttribute('src');
      }
      this.overlay.classList.add('hidden');
      this.overlay.innerHTML = '';
      onComplete?.();
    };

    const showReactions = () => {
      const wrap = document.getElementById('bond-choices-wrap');
      if (!wrap || !wrap.classList.contains('hidden')) return;
      sfx.setAmbientDuck(false);
      const scenario = def.flirtScenarios?.[0];
      const opts = scenario?.choices || [];
      wrap.classList.remove('hidden');
      wrap.innerHTML = opts.map((c, idx) => `
        <button class="choice-btn" data-bond-react="${idx}">
          <span class="choice-tag">${pick(bc.choicePrompt)}</span>
          <span class="choice-text">${pick(c.label)}</span>
          <span class="choice-sub">+${c.gain} ${t('lbl_bond_pts')}</span>
        </button>
      `).join('');

      wrap.querySelectorAll('[data-bond-react]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const picked = opts[Number(btn.dataset.bondReact)];
          sfx.playVictory();
          if (picked) {
            store.boostAffection(heroId, picked.gain);
            const subBox = document.getElementById('bond-sub-box');
            subBox?.classList.remove('hidden');
            document.getElementById('bond-speaker').textContent = pick(def.name);
            document.getElementById('bond-line').textContent = pick(picked.reply);
          }
          wrap.classList.add('hidden');
          this.timers.push(setTimeout(finish, 2600));
        });
      });
    };

    document.getElementById('bond-skip-btn').addEventListener('click', () => {
      sfx.playClick();
      const wrap = document.getElementById('bond-choices-wrap');
      if (bondVideoUrl && wrap && wrap.classList.contains('hidden')) {
        const vidEl = document.getElementById('bond-video');
        if (vidEl) vidEl.pause();
        showReactions();
      } else {
        finish();
      }
    });

    if (bondVideoUrl) {
      const vid = document.getElementById('bond-video');
      const muteBtn = document.getElementById('bond-mute-btn');
      sfx.setAmbientDuck(true);

      const syncMuteIcon = () => {
        if (muteBtn && vid) muteBtn.textContent = vid.muted ? '🔇' : '🔊';
      };

      vid.play().catch(() => {
        vid.muted = true;
        syncMuteIcon();
        vid.play().catch(() => {});
      });

      muteBtn?.addEventListener('click', () => {
        vid.muted = !vid.muted;
        syncMuteIcon();
      });

      document.getElementById('bond-replay-btn')?.addEventListener('click', () => {
        sfx.setAmbientDuck(true);
        document.getElementById('bond-choices-wrap')?.classList.add('hidden');
        document.getElementById('bond-sub-box')?.classList.add('hidden');
        vid.currentTime = 0;
        vid.play().catch(() => {});
      });

      vid.addEventListener('ended', showReactions);
      vid.addEventListener('error', showReactions);
      this.timers.push(setTimeout(showReactions, 15000));
      return;
    }

    sfx.playHeartbeat();
    if (shots[1]) {
      this.timers.push(setTimeout(() => {
        const imgEl = document.getElementById('bond-img');
        if (imgEl) {
          imgEl.className = `cinema-media ${shots[1].cameraClass || 'shot-ecu'}`;
        }
        document.getElementById('bond-speaker').textContent = pick(shots[1].speaker);
        document.getElementById('bond-line').textContent = pick(shots[1].line);
        sfx.playHeartbeat();
      }, 3400));
    }

    this.timers.push(setTimeout(showReactions, 6600));
  }

  playCommercialCg({
    heroId,
    title,
    badgeText,
    beforeSpeaker,
    beforeLine,
    proofStamp,
    afterSpeaker,
    afterLine,
    priceRmb = 6,
    onComplete = null,
  }) {
    this.clearTimers();
    const def = getHeroDef(heroId);
    if (!def) { onComplete?.(); return; }
    const portraitSrc = store.getHeroPortraitSrc(heroId);
    const bondVideoUrl = store.resolveVideo(`bond_${heroId}`, `bond_${heroId}.mp4`);

    this.overlay.classList.remove('hidden');
    this.overlay.innerHTML = `
      <div class="cinema-stage" id="comm-cg-stage">
        <img id="comm-cg-img" class="cinema-media shot-zoom-in" style="filter:grayscale(65%) brightness(0.76)" src="${portraitSrc}" alt="${pick(def.name)}" />
        ${bondVideoUrl ? `<video id="comm-cg-video" class="cinema-media hidden" src="${bondVideoUrl}" playsinline></video>` : ''}
        <div id="comm-warm-bloom" class="commercial-warm-bloom"></div>
        <div class="cinema-vignette"></div>

        <div class="cinema-top-bar">
          <div class="cinema-pill-group">
            <span class="cinema-btn active">💎 ${badgeText}</span>
          </div>
          <div class="cinema-pill-group">
            <span class="cinema-btn" style="border-color:rgba(251,191,36,0.55);color:var(--amber-bright)">
              ${pick({ en: `Live ¥${priceRmb} Paywall · Demo Free`, zh: `正式版需 ¥${priceRmb} 解锁 · 当前演示免付` })}
            </span>
            <button id="comm-skip-btn" class="cinema-btn">${t('drama_skip')}</button>
          </div>
        </div>

        <div id="comm-proof-stamp" class="commercial-proof-stamp">${proofStamp}</div>

        <div class="cinema-bottom-zone">
          <div class="cinema-subtitle-box" id="comm-sub-box" style="border-color:rgba(251,191,36,0.55)">
            <div class="cinema-speaker" id="comm-speaker">${beforeSpeaker}</div>
            <div class="cinema-line" id="comm-line">${beforeLine}</div>
          </div>
          <div id="comm-done-wrap" class="hidden">
            <button id="comm-done-btn" class="btn-action" style="width:240px">✨ ${pick({ en: 'Claim & Continue', zh: '收下战果并返回' })}</button>
          </div>
        </div>
      </div>
    `;

    let closed = false;
    const finish = () => {
      if (closed) return;
      closed = true;
      this.clearTimers();
      sfx.setAmbientDuck(false);
      const vidEl = document.getElementById('comm-cg-video');
      if (vidEl) {
        vidEl.pause();
        vidEl.removeAttribute('src');
      }
      this.overlay.classList.add('hidden');
      this.overlay.innerHTML = '';
      onComplete?.();
    };

    document.getElementById('comm-skip-btn').addEventListener('click', () => { sfx.playClick(); finish(); });
    document.getElementById('comm-done-btn').addEventListener('click', () => { sfx.playVictory(); finish(); });

    sfx.playAlarm();

    // Beat 2: Visual Social Validation Stamp (Power Turn!)
    this.timers.push(setTimeout(() => {
      sfx.playHitStop();
      setTimeout(() => sfx.playShieldBoom(), 110);
      document.getElementById('comm-proof-stamp')?.classList.add('active');
    }, 2300));

    // Beat 3: Attitude Reversal Warm Rembrandt Reward (Video if available!)
    this.timers.push(setTimeout(() => {
      document.getElementById('comm-proof-stamp')?.classList.remove('active');
      const vidEl = document.getElementById('comm-cg-video');
      if (bondVideoUrl && vidEl) {
        document.getElementById('comm-cg-img')?.classList.add('hidden');
        document.getElementById('comm-sub-box')?.classList.add('hidden');
        vidEl.classList.remove('hidden');
        sfx.setAmbientDuck(true);
        vidEl.play().catch(() => {
          vidEl.muted = true;
          vidEl.play().catch(() => {});
        });
        const revealDone = () => {
          sfx.setAmbientDuck(false);
          document.getElementById('comm-done-wrap')?.classList.remove('hidden');
        };
        vidEl.addEventListener('ended', revealDone);
        vidEl.addEventListener('error', revealDone);
        this.timers.push(setTimeout(revealDone, 9500));
        this.timers.push(setTimeout(finish, 18000));
      } else {
        const imgEl = document.getElementById('comm-cg-img');
        if (imgEl) {
          imgEl.style.filter = 'contrast(108%) saturate(118%) brightness(1.04)';
          imgEl.className = 'cinema-media shot-ecu';
        }
        document.getElementById('comm-warm-bloom')?.classList.add('active');
        document.getElementById('comm-speaker').textContent = afterSpeaker;
        document.getElementById('comm-line').textContent = afterLine;
        document.getElementById('comm-done-wrap')?.classList.remove('hidden');
        sfx.playHeartbeat();
        this.timers.push(setTimeout(finish, 11500));
      }
    }, 4100));
  }
}
