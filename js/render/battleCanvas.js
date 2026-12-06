import { getHeroDef } from '../data/heroes.js';
import { pick, t } from '../i18n.js';
import { store } from '../state.js';
import { sfx } from '../audio/sfx.js';

export class BattleEngine {
  constructor(canvas, stageDef, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.stageDef = stageDef;
    this.callbacks = callbacks;
    this.paused = false;
    this.ended = false;
    this.autoSkill = true;
    this.speedMult = 1;
    this.rafId = 0;
    this.lastTs = performance.now();
    this.projectiles = [];
    this.popups = [];
    this.portraitImgs = {};
    this.enemyImgs = {};
    this.bgImg = null;
    this.bgSrc = null;
    this.snow = Array.from({ length: 65 }, () => ({
      x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2, sp: 0.08 + Math.random() * 0.12,
    }));
    this.initUnits();
  }

  syncBg() {
    const src = store.resolveImage('battle_snowfield_bg', 'battle_snowfield_bg.jpg', null);
    if (src !== this.bgSrc) {
      this.bgSrc = src;
      if (src) {
        const img = new Image();
        img.onload = () => { this.bgImg = img; };
        img.src = src;
      } else this.bgImg = null;
    }
  }

  initUnits() {
    const totalTroops = store.getTotalTroops();
    const troopBonusHp = totalTroops * 16;
    const hasBuff = store.state.nextBattleShieldBuff;
    store.state.nextBattleShieldBuff = false;
    const form = this.callbacks.formation || store.getFormationAnalysis(this.stageDef.id);
    const cmdMult = 1 + store.getCommanderBonuses().combatPct / 100;
    this.rageMult = form.rageMult || 1;

    const slots = [
      { x: 0.28, y: 0.37 },
      { x: 0.28, y: 0.67 },
      { x: 0.13, y: 0.37 },
      { x: 0.13, y: 0.67 },
    ];

    this.allies = [];
    store.state.squad.forEach((hid, idx) => {
      if (!hid || !store.state.heroes[hid]?.unlocked) return;
      const def = getHeroDef(hid);
      const st = store.getHeroStats(hid);

      const img = new Image();
      img.src = store.getHeroPortraitSrc(hid);
      this.portraitImgs[hid] = img;

      this.allies.push({
        id: hid,
        name: pick(def.name).split(' ')[0],
        color: def.color,
        x: slots[idx].x,
        y: slots[idx].y,
        hp: Math.round((st.hp + troopBonusHp) * (form.hpMult || 1) * cmdMult),
        maxHp: Math.round((st.hp + troopBonusHp) * (form.hpMult || 1) * cmdMult),
        shield: hasBuff ? Math.round(st.hp * 0.35) : 0,
        atk: Math.round(st.atk * (form.atkMult || 1) * cmdMult),
        def: st.def,
        rage: hid === 'evelyn' ? 76 : 42,
        cd: 0.4 + idx * 0.22,
      });
    });

    const eSlots = [
      { x: 0.72, y: 0.35 },
      { x: 0.79, y: 0.52 },
      { x: 0.72, y: 0.69 },
    ];
    this.enemies = this.stageDef.enemies.map((e, i) => {
      const id = `enemy_${i}`;
      const img = new Image();
      img.src = store.getEnemyPortraitSrc(e);
      this.enemyImgs[id] = img;
      return {
        id,
        name: pick(e.name),
        role: e.role || 'heavy',
        isBoss: e.isBoss,
        x: eSlots[i % eSlots.length].x,
        y: eSlots[i % eSlots.length].y,
        hp: e.hp,
        maxHp: e.hp,
        atk: e.atk,
        cd: 0.8 + i * 0.35,
      };
    });
  }

  start() {
    this.resize();
    this.syncBg();
    this.lastTs = performance.now();
    const loop = (ts) => {
      const dt = Math.min(0.05, (ts - this.lastTs) / 1000) * this.speedMult;
      this.lastTs = ts;
      if (!this.paused && !this.ended) this.update(dt);
      this.draw(dt);
      if (!this.ended) this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop() {
    this.ended = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    this.canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.w = rect.width;
    this.h = rect.height;
  }

  addPopup(x, y, text, color = '#fff') {
    this.popups.push({ x, y, text, color, life: 0.95 });
  }

  triggerHeroSkill(heroId) {
    const unit = this.allies.find((a) => a.id === heroId && a.hp > 0);
    if (!unit || unit.rage < 100 || this.paused || this.ended) return false;
    unit.rage = 0;

    const applySkillEffect = () => {
      const def = getHeroDef(heroId);
      const aliveEnemies = this.enemies.filter((e) => e.hp > 0);
      if (def.skill.type === 'team_shield') {
        const shieldAmt = Math.round(unit.maxHp * def.skill.shieldRatio);
        this.allies.forEach((a) => {
          if (a.hp > 0) {
            a.shield += shieldAmt;
            this.addPopup(a.x, a.y - 0.08, `🛡️ +${shieldAmt}`, '#fbbf24');
          }
        });
        aliveEnemies.forEach((e) => {
          const dmg = Math.round(unit.atk * def.skill.dmgMult);
          e.hp = Math.max(0, e.hp - dmg);
          this.addPopup(e.x, e.y - 0.06, `-${dmg}`, '#fbbf24');
        });
      } else if (def.skill.type === 'team_heal') {
        const shieldAmt = Math.round(unit.maxHp * 0.22);
        this.allies.forEach((a) => {
          if (a.hp > 0) {
            const healAmt = Math.round(a.maxHp * (def.skill.healRatio || 0.25));
            a.hp = Math.min(a.maxHp, a.hp + healAmt);
            a.shield += shieldAmt;
            this.addPopup(a.x, a.y - 0.08, `💚 +${healAmt}`, '#34d399');
          }
        });
        aliveEnemies.forEach((e) => {
          const dmg = Math.round(unit.atk * (def.skill.dmgMult || 0.85));
          e.hp = Math.max(0, e.hp - dmg);
          this.addPopup(e.x, e.y - 0.06, `-${dmg}`, '#34d399');
        });
      } else if (def.skill.type === 'aoe_strike') {
        aliveEnemies.forEach((e) => {
          const dmg = Math.round(unit.atk * def.skill.dmgMult);
          e.hp = Math.max(0, e.hp - dmg);
          this.addPopup(e.x, e.y - 0.06, `❄️ -${dmg}`, '#38bdf8');
        });
      } else {
        const target = aliveEnemies.sort((a, b) => b.hp - a.hp)[0];
        if (target) {
          const dmg = Math.round(unit.atk * def.skill.dmgMult);
          target.hp = Math.max(0, target.hp - dmg);
          this.addPopup(target.x, target.y - 0.06, `-${dmg}!`, def.color);
        }
      }
      this.callbacks.onUpdate();
    };

    if (store.state.qa.skipSkillCg) {
      sfx.playShieldBoom();
      applySkillEffect();
      return true;
    }

    // Default to non-blocking Mid-Screen Combat Cut-in unless QA Fullscreen mode is explicitly toggled
    const mode = store.state.qa.fullscreenCombatUlt ? 'preview' : 'combat';
    this.paused = true;
    this.callbacks.playSkillCg(heroId, {
      mode,
      onImpactSync: applySkillEffect,
      onComplete: () => {
        this.paused = false;
        this.lastTs = performance.now();
      },
    });
    return true;
  }

  update(dt) {
    const aliveAllies = this.allies.filter((a) => a.hp > 0);
    const aliveEnemies = this.enemies.filter((e) => e.hp > 0);

    if (aliveEnemies.length === 0) { this.ended = true; this.callbacks.onEnd(true); return; }
    if (aliveAllies.length === 0) { this.ended = true; this.callbacks.onEnd(false); return; }

    const lunaMult = store.state.heroes.luna?.unlocked ? 1.15 : 1;
    for (const a of aliveAllies) {
      a.cd -= dt;
      a.rage = Math.min(100, a.rage + dt * 16 * (this.rageMult || 1) * lunaMult);
      if (this.autoSkill && a.rage >= 100) {
        if (this.triggerHeroSkill(a.id)) return;
      }
      if (a.cd <= 0) {
        a.cd = 1.15;
        const target = aliveEnemies[0];
        const dmg = Math.round(a.atk * (0.9 + Math.random() * 0.25));
        this.projectiles.push({
          x: a.x, y: a.y, tx: target.x, ty: target.y, progress: 0, color: a.color,
          onHit: () => {
            if (target.hp > 0) {
              target.hp = Math.max(0, target.hp - dmg);
              this.addPopup(target.x, target.y - 0.04, `-${dmg}`, '#f8fafc');
              a.rage = Math.min(100, a.rage + 12);
            }
          },
        });
        sfx.playShot();
      }
    }

    for (const e of aliveEnemies) {
      e.cd -= dt;
      if (e.cd <= 0) {
        e.cd = 1.4;
        const target = aliveAllies[0];
        const raw = Math.round(e.atk * (0.9 + Math.random() * 0.2));
        const dmg = Math.max(12, raw - Math.round(target.def * 0.28));
        this.projectiles.push({
          x: e.x, y: e.y, tx: target.x, ty: target.y, progress: 0, color: '#ef4444',
          onHit: () => {
            if (target.hp <= 0) return;
            if (target.shield > 0) {
              const absorbed = Math.min(target.shield, dmg);
              target.shield -= absorbed;
              const rem = dmg - absorbed;
              target.hp = Math.max(0, target.hp - rem);
              this.addPopup(target.x, target.y - 0.05, rem > 0 ? `🛡️-${absorbed} / -${rem}` : `🛡️ ${t('lbl_blocked')}`, '#fbbf24');
            } else {
              target.hp = Math.max(0, target.hp - dmg);
              this.addPopup(target.x, target.y - 0.04, `-${dmg}`, '#fca5a5');
            }
          },
        });
      }
    }

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.progress += dt * 3.8;
      if (p.progress >= 1) { p.onHit(); this.projectiles.splice(i, 1); }
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].life -= dt;
      this.popups[i].y -= dt * 0.055;
      if (this.popups[i].life <= 0) this.popups.splice(i, 1);
    }

    this.callbacks.onUpdate();
  }

  drawCoverPortrait(ctx, img, x, y, w, h) {
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    if (!iw || !ih) return;
    const targetRatio = w / h;
    const imgRatio = iw / ih;
    let sx = 0;
    let sy = 0;
    let sw = iw;
    let sh = ih;
    if (imgRatio > targetRatio) {
      sw = ih * targetRatio;
      sx = (iw - sw) * 0.5;
    } else {
      sh = iw / targetRatio;
      sy = (ih - sh) * 0.15;
    }
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  draw(dt = 0.016) {
    if (!this.w || !this.h) this.resize();
    const { ctx, w, h } = this;

    // 1. Snowfield Battlefield Scene (Custom Image OR Illustrated Frozen Outpost Ruins)
    if (this.bgImg && this.bgImg.complete && this.bgImg.naturalWidth > 0) {
      const scale = Math.max(w / this.bgImg.naturalWidth, h / this.bgImg.naturalHeight);
      const dw = this.bgImg.naturalWidth * scale;
      const dh = this.bgImg.naturalHeight * scale;
      ctx.drawImage(this.bgImg, (w - dw) / 2, (h - dh) / 2, dw, dh);
      ctx.fillStyle = 'rgba(7, 12, 20, 0.35)';
      ctx.fillRect(0, 0, w, h);
    } else {
      this.drawSnowfieldScene(ctx, w, h);
    }

    // 2. Allied Photorealistic Portrait Combat Cards
    for (const a of this.allies) {
      const ux = a.x * w;
      const uy = a.y * h;
      const cw = 64;
      const ch = 82;
      ctx.save();
      ctx.globalAlpha = a.hp > 0 ? 1 : 0.25;

      // Ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath(); ctx.ellipse(ux, uy + ch * 0.54, 34, 9, 0, 0, Math.PI * 2); ctx.fill();

      if (a.shield > 0 && a.hp > 0) {
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 3;
        ctx.fillStyle = 'rgba(245, 158, 11, 0.16)';
        ctx.beginPath(); ctx.roundRect(ux - cw / 2 - 7, uy - ch / 2 - 7, cw + 14, ch + 14, 14); ctx.fill(); ctx.stroke();
      }

      const img = this.portraitImgs[a.id];
      ctx.beginPath(); ctx.roundRect(ux - cw / 2, uy - ch / 2, cw, ch, 10);
      ctx.save(); ctx.clip();
      if (img && img.complete && img.naturalWidth > 0) {
        this.drawCoverPortrait(ctx, img, ux - cw / 2, uy - ch / 2, cw, ch);
      } else {
        ctx.fillStyle = a.color;
        ctx.fillRect(ux - cw / 2, uy - ch / 2, cw, ch);
      }
      ctx.restore();

      ctx.strokeStyle = a.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(ux - cw / 2, uy - ch / 2, cw, ch, 10); ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(a.name, ux, uy + ch / 2 + 15);

      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.fillRect(ux - 32, uy - ch / 2 - 14, 64, 7);
      ctx.fillStyle = '#10b981';
      ctx.fillRect(ux - 32, uy - ch / 2 - 14, 64 * (a.hp / a.maxHp), 7);
      if (a.shield > 0) {
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(ux - 32, uy - ch / 2 - 19, Math.min(64, 64 * (a.shield / a.maxHp)), 4);
      }
      ctx.restore();
    }

    // 3. Frostbite Raider Enemy Photorealistic Cards
    for (const e of this.enemies) {
      const ux = e.x * w;
      const uy = e.y * h;
      const cw = e.isBoss ? 72 : 60;
      const ch = e.isBoss ? 92 : 76;
      ctx.save();
      ctx.globalAlpha = e.hp > 0 ? 1 : 0.2;

      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.beginPath(); ctx.ellipse(ux, uy + ch * 0.54, 34, 9, 0, 0, Math.PI * 2); ctx.fill();

      const eImg = this.enemyImgs[e.id];
      ctx.beginPath(); ctx.roundRect(ux - cw / 2, uy - ch / 2, cw, ch, 10);
      ctx.save(); ctx.clip();
      if (eImg && eImg.complete && eImg.naturalWidth > 0) {
        this.drawCoverPortrait(ctx, eImg, ux - cw / 2, uy - ch / 2, cw, ch);
      } else {
        const eg = ctx.createLinearGradient(ux, uy - ch / 2, ux, uy + ch / 2);
        eg.addColorStop(0, e.isBoss ? '#450a0a' : '#1e293b');
        eg.addColorStop(1, '#090d14');
        ctx.fillStyle = eg;
        ctx.fillRect(ux - cw / 2, uy - ch / 2, cw, ch);

        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(ux, uy - 4, cw * 0.28, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = e.isBoss ? '#ef4444' : '#fb923c';
        ctx.fillRect(ux - 13, uy - 7, 26, 6);
      }
      ctx.restore();

      ctx.strokeStyle = e.isBoss ? '#f59e0b' : '#ef4444';
      ctx.lineWidth = e.isBoss ? 2.8 : 2.2;
      ctx.beginPath(); ctx.roundRect(ux - cw / 2, uy - ch / 2, cw, ch, 10); ctx.stroke();

      ctx.fillStyle = '#fecaca';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(e.name, ux, uy + ch / 2 + 15);

      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.fillRect(ux - 32, uy - ch / 2 - 14, 64, 7);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(ux - 32, uy - ch / 2 - 14, 64 * (e.hp / e.maxHp), 7);
      ctx.restore();
    }

    // 4. Tracer Projectiles & Snow
    for (const p of this.projectiles) {
      const px = (p.x + (p.tx - p.x) * p.progress) * w;
      const py = (p.y + (p.ty - p.y) * p.progress) * h;
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill();
    }

    for (const fl of this.snow) {
      fl.y += fl.sp * dt;
      if (fl.y > 1) fl.y = 0;
      ctx.fillStyle = 'rgba(226, 232, 240, 0.35)';
      ctx.beginPath(); ctx.arc(fl.x * w, fl.y * h, fl.r, 0, Math.PI * 2); ctx.fill();
    }

    for (const pop of this.popups) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pop.life);
      ctx.fillStyle = pop.color;
      ctx.font = '900 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(pop.text, pop.x * w, pop.y * h);
      ctx.restore();
    }
  }

  drawSnowfieldScene(ctx, w, h) {
    // Horizon Sky + Frozen Tundra Floor + Concrete Sandbag Barriers + Barrel Fire
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#07101c');
    sky.addColorStop(0.28, '#13243b');
    sky.addColorStop(0.32, '#1b2c42');
    sky.addColorStop(1, '#0b1422');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Distant Arctic Mountains along horizon
    ctx.fillStyle = '#0d1a2c';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.28);
    ctx.lineTo(w * 0.16, h * 0.12); ctx.lineTo(w * 0.34, h * 0.26);
    ctx.lineTo(w * 0.52, h * 0.1); ctx.lineTo(w * 0.72, h * 0.25);
    ctx.lineTo(w * 0.88, h * 0.13); ctx.lineTo(w, h * 0.26);
    ctx.lineTo(w, h * 0.3); ctx.lineTo(0, h * 0.3); ctx.closePath();
    ctx.fill();

    // Snowdrifts & Concrete Jersey Barriers in middle trench
    ctx.fillStyle = 'rgba(203, 213, 225, 0.08)';
    ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.62, w * 0.45, h * 0.28, 0, 0, Math.PI * 2); ctx.fill();

    [0.32, 0.54, 0.74].forEach((by) => {
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.5;
      ctx.fillRect(w * 0.47, h * by, 28, 12);
      ctx.strokeRect(w * 0.47, h * by, 28, 12);
    });

    // Warm Fire Barrel near Allied Front
    const fg = ctx.createRadialGradient(w * 0.38, h * 0.5, 4, w * 0.38, h * 0.5, 90);
    fg.addColorStop(0, 'rgba(251, 146, 60, 0.28)');
    fg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.arc(w * 0.38, h * 0.5, 90, 0, Math.PI * 2); ctx.fill();
  }
}
