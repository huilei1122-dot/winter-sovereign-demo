import { BUILDINGS_DEF } from '../data/buildings.js';
import { store } from '../state.js';

export class CampCanvasRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.bgImg = null;
    this.bgSrc = null;

    this.flakes = Array.from({ length: 120 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1 + Math.random() * 2.2,
      sp: 0.045 + Math.random() * 0.09,
      drift: -0.025 - Math.random() * 0.03,
      alpha: 0.28 + Math.random() * 0.52,
    }));
    this.embers = Array.from({ length: 38 }, () => ({
      angle: Math.random() * Math.PI * 2,
      yOff: Math.random() * 105,
      sp: 20 + Math.random() * 26,
      alpha: 0.45 + Math.random() * 0.5,
    }));
    this.walkers = Array.from({ length: 6 }, (_, i) => ({
      targetIdx: (i % 4) + 1,
      t: Math.random(),
      dir: Math.random() > 0.5 ? 1 : -1,
    }));
    this.lastTs = performance.now();
    this.rafId = 0;
  }

  syncBg() {
    const src = store.resolveImage('camp_furnace_bg', 'camp_furnace_bg.jpg', './assets/images/camp_furnace_bg.jpg');
    if (src !== this.bgSrc) {
      this.bgSrc = src;
      const img = new Image();
      img.onload = () => { this.bgImg = img; };
      img.src = src;
    }
  }

  start() {
    const loop = (ts) => {
      const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
      this.lastTs = ts;
      this.syncBg();
      this.draw(ts / 1000, dt);
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    this.canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.w = rect.width;
    this.h = rect.height;
  }

  draw(timeSec, dt) {
    if (!this.w || !this.h) this.resize();
    const { ctx, w, h } = this;
    const state = store.state;
    const furnace = BUILDINGS_DEF[0];
    const fx = (furnace.x / 100) * w;
    const fy = (furnace.y / 100) * h;

    // 1. Photorealistic Whiteout Camp Image (cover fit)
    if (this.bgImg && this.bgImg.complete && this.bgImg.naturalWidth > 0) {
      const iw = this.bgImg.naturalWidth;
      const ih = this.bgImg.naturalHeight;
      const scale = Math.max(w / iw, h / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      ctx.drawImage(this.bgImg, (w - dw) / 2, (h - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = '#0a1320';
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Dynamic Molten Amber Heat Halo Pulsing Over Center Furnace
    const fLv = state.buildings.furnace.level;
    const pulse = 1 + Math.sin(timeSec * 3.4) * 0.05;
    const thawR = (105 + fLv * 34 + (state.overdrive ? 70 : 0)) * pulse;
    const heatGrad = ctx.createRadialGradient(fx, fy, 6, fx, fy, thawR);
    heatGrad.addColorStop(0, state.overdrive ? 'rgba(251, 146, 60, 0.45)' : 'rgba(245, 158, 11, 0.28)');
    heatGrad.addColorStop(0.5, 'rgba(234, 88, 12, 0.14)');
    heatGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = heatGrad;
    ctx.beginPath();
    ctx.arc(fx, fy, thawR, 0, Math.PI * 2);
    ctx.fill();

    // 3. Subtle Survivor Dots Walking Paths
    for (const wk of this.walkers) {
      wk.t += wk.dir * dt * 0.16;
      if (wk.t >= 1) { wk.t = 1; wk.dir = -1; }
      if (wk.t <= 0) { wk.t = 0; wk.dir = 1; }
      const target = BUILDINGS_DEF[wk.targetIdx];
      const bx = (target.x / 100) * w;
      const by = (target.y / 100) * h;
      const px = fx + (bx - fx) * wk.t;
      const py = fy + (by - fy) * wk.t;
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(px, py + 6, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Rising Furnace Embers
    for (const em of this.embers) {
      em.yOff += em.sp * dt;
      if (em.yOff > 105) {
        em.yOff = 0;
        em.angle = Math.random() * Math.PI * 2;
      }
      const ex = fx + Math.cos(em.angle + timeSec * 1.1) * (10 + em.yOff * 0.25);
      const ey = fy - em.yOff;
      ctx.fillStyle = `rgba(251, 191, 36, ${(1 - em.yOff / 105) * em.alpha})`;
      ctx.beginPath();
      ctx.arc(ex, ey, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Blizzard Snowfall
    for (const fl of this.flakes) {
      fl.y += fl.sp * dt;
      fl.x += fl.drift * dt;
      if (fl.y > 1) fl.y = -0.02;
      if (fl.x < 0) fl.x = 1.02;
      ctx.fillStyle = `rgba(226, 232, 240, ${fl.alpha})`;
      ctx.beginPath();
      ctx.arc(fl.x * w, fl.y * h, fl.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
