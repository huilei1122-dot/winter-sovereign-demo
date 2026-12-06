import { HEROES_DEF } from '../data/heroes.js';
import { pick, t } from '../i18n.js';
import { store } from '../state.js';
import { sfx } from '../audio/sfx.js';
import { iconSvg } from '../icons.js';

const MEDIA_SLOTS = [
  { key: 'drama_ep1', diskFile: 'drama_ep1.mp4', label: { en: 'Drama Ep.1 (Evelyn MP4)', zh: '第 1 幕开场短剧 (MP4)' }, accept: 'video/mp4,video/webm', isVideo: true },
  { key: 'bond_evelyn', diskFile: 'bond_evelyn.mp4', label: { en: 'Evelyn Bond Escalation Video (MP4)', zh: '伊芙琳感情升温视频 (MP4)' }, accept: 'video/mp4,video/webm', isVideo: true },
  { key: 'skill_evelyn', diskFile: 'ult_evelyn.mp4', label: { en: 'Evelyn Ultimate Video (MP4)', zh: '伊芙琳大招视频 (MP4)' }, accept: 'video/mp4,video/webm', isVideo: true },
  { key: 'frost_world_4x_map', diskFile: 'frost_world_4x_map.jpg', label: { en: 'World Map Background (16:9 JPG)', zh: '大地图底图 (16:9 JPG)' }, accept: 'image/*' },
  { key: 'battle_snowfield_bg', diskFile: 'battle_snowfield_bg.jpg', label: { en: 'Battlefield Snow Ruins BG (16:9 JPG)', zh: '战斗雪地战场背景 (16:9 JPG)' }, accept: 'image/*' },
  { key: 'portrait_evelyn', diskFile: 'evelyn_portrait.jpg', label: { en: 'Evelyn Portrait (3:4 JPG)', zh: '伊芙琳立绘 (3:4 JPG)' }, accept: 'image/*' },
  { key: 'camp_furnace_bg', diskFile: 'camp_furnace_bg.jpg', label: { en: 'Camp Furnace Map (16:9 JPG)', zh: '主城全景地图 (16:9 JPG)' }, accept: 'image/*' },
];

export class DirectorModal {
  constructor(callbacks) { this.callbacks = callbacks; }
  open() { this.render(); }

  render() {
    const backdrop = document.getElementById('modal-backdrop');
    const container = document.getElementById('modal-container');
    backdrop.classList.remove('hidden');

    const qa = store.state.qa;

    container.innerHTML = `
      <div class="modal-header">
        <h2 class="modal-title">🎬 <span>${t('director_title')}</span></h2>
        <button id="modal-close-btn" class="icon-close-btn">✕</button>
      </div>
      <div class="modal-body">
        <div class="director-grid">
          <div class="director-section">
            <h3 style="margin:0;font-size:13px;color:var(--amber-bright)">🎞️ ${pick({ en: 'Local Video & Image Override Slots', zh: '本地视频与图片热替换' })}</h3>
            <p style="margin:0;font-size:11px;color:var(--text-muted);line-height:1.45">
              ${pick({
                en: 'Drop generated MP4s or images here (or into assets/images & assets/videos) to test in-game immediately.',
                zh: '把生成好的视频或图片拖进这里，游戏画面立马生效，不用重启。',
              })}
            </p>
            ${MEDIA_SLOTS.map((slot) => {
              const runtimeActive = Boolean(store.runtimeMedia[slot.key]);
              const diskActive = slot.isVideo
                ? store.diskAssets.videos.has(slot.diskFile)
                : store.diskAssets.images.has(slot.diskFile);
              const statusText = runtimeActive
                ? pick({ en: '● Custom Upload Active', zh: '● 已加载自定义素材' })
                : diskActive
                  ? pick({ en: `● Built-in Disk Asset (${slot.diskFile})`, zh: `● 已读取本地贴图 (${slot.diskFile})` })
                  : pick({ en: '○ Built-in Fallback Mode', zh: '○ 当前使用默认内置渲染' });
              const statusColor = runtimeActive || diskActive ? 'var(--emerald)' : 'var(--text-muted)';
              return `
                <div class="upload-slot">
                  <div>
                    <div style="font-size:11px;font-weight:800">${pick(slot.label)}</div>
                    <div style="font-size:10px;color:${statusColor}">${statusText}</div>
                  </div>
                  <div style="display:flex;gap:6px;align-items:center">
                    <label class="cinema-btn" style="cursor:pointer">
                      ${pick({ en: 'Upload', zh: '上传' })}
                      <input type="file" accept="${slot.accept}" data-upload-slot="${slot.key}" style="display:none" />
                    </label>
                    ${runtimeActive ? `<button class="cinema-btn" data-reset-slot="${slot.key}">${pick({ en: 'Reset', zh: '还原' })}</button>` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <div style="display:flex;flex-direction:column;gap:12px">
            <div class="director-section">
              <h3 style="margin:0;font-size:13px;color:var(--frost)">📐 ${pick({ en: 'Implementation QA Overlays', zh: '实装验收辅助开关' })}</h3>
              ${[
                { key: 'safeZoneOverlay', label: { en: 'UI Safe-Zone Grid (Top 10% / Golden / Bottom 22%)', zh: '显示 UI 安全区网格（顶部 / 视觉主区 / 底部字幕区）' } },
                { key: 'beatHudOverlay', label: { en: '4-Beat Ultimate Timeline HUD', zh: '显示大招 4 拍节奏条（鉴赏预览用）' } },
                { key: 'fullscreenCombatUlt', label: { en: 'Fullscreen Ultimate in Combat (Off = Non-blocking Banner)', zh: '战斗时全屏播大招（关闭则以不挡视野的横幅演出）' } },
                { key: 'verticalPreview', label: { en: '9:16 Mobile Frame Preview', zh: '开启 9:16 竖屏手机画面框' } },
                { key: 'skipSkillCg', label: { en: 'Skip Ultimate Cut-in during Combat', zh: '战斗中直接跳过大招特写' } },
              ].map((item) => `
                <label class="qa-toggle-row" style="cursor:pointer">
                  <span>${pick(item.label)}</span>
                  <input type="checkbox" data-qa-toggle="${item.key}" ${qa[item.key] ? 'checked' : ''} />
                </label>
              `).join('')}
            </div>

            <div class="director-section">
              <h3 style="margin:0;font-size:13px;color:var(--amber-bright)">⚡ ${pick({ en: 'Quick Demo Shortcuts', zh: '演示快捷跳转栏' })}</h3>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
                <button id="dir-play-ep1" class="btn-action">🎬 ${pick({ en: 'Play Ep.1 Drama', zh: '播第 1 幕短剧' })}</button>
                <button id="dir-play-bond" class="btn-action btn-action-cyan">🕯️ ${pick({ en: 'Evelyn Bond Video', zh: '看伊芙琳升温视频' })}</button>
                <button id="dir-play-ult" class="btn-action btn-action-cyan">🛡️ ${pick({ en: 'Preview Evelyn Ult', zh: '看伊芙琳大招' })}</button>
                <button id="dir-open-4x" class="btn-action btn-action-cyan">🗺️ ${pick({ en: 'Open World Rally', zh: '进大地图集结' })}</button>
                <button id="dir-grant-res" class="btn-action">${iconSvg('chips', 13)} ${pick({ en: '+3000 Res & +1500 Chips', zh: '+3000 物资 / +1500 芯片' })}</button>
                <button id="dir-unlock-all" class="btn-action">🔓 ${pick({ en: 'Unlock All 9 Heroines', zh: '解锁全部 9 位英雄' })}</button>
                <button id="dir-reset-save" class="btn-action btn-action-danger">🗑️ ${pick({ en: 'Reset Save', zh: '清空存档重来' })}</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('modal-close-btn').addEventListener('click', () => { sfx.playClick(); this.callbacks.closeModal(); });
    container.querySelectorAll('[data-upload-slot]').forEach((input) => {
      input.addEventListener('change', () => {
        const file = input.files?.[0];
        if (!file) return;
        store.setRuntimeMedia(input.dataset.uploadSlot, file);
        sfx.playVictory();
        this.callbacks.toast(`${pick({ en: 'Loaded', zh: '已加载' })}: ${file.name}`);
        this.render();
      });
    });
    container.querySelectorAll('[data-reset-slot]').forEach((btn) => {
      btn.addEventListener('click', () => { store.setRuntimeMedia(btn.dataset.resetSlot, null); sfx.playClick(); this.render(); });
    });
    container.querySelectorAll('[data-qa-toggle]').forEach((chk) => {
      chk.addEventListener('change', () => { store.state.qa[chk.dataset.qaToggle] = chk.checked; store.emit(); sfx.playClick(); });
    });
    document.getElementById('dir-play-ep1').addEventListener('click', () => { this.callbacks.closeModal(); this.callbacks.playDrama('ep1'); });
    document.getElementById('dir-play-bond')?.addEventListener('click', () => { this.callbacks.playBondEscalation('evelyn', 1); });
    document.getElementById('dir-play-ult').addEventListener('click', () => { this.callbacks.playSkillCg('evelyn', { mode: 'preview' }); });
    document.getElementById('dir-open-4x').addEventListener('click', () => { this.callbacks.openWorld('raider_depot'); });
    document.getElementById('dir-grant-res').addEventListener('click', () => {
      store.grantRewards({ wood: 3000, coal: 3000, food: 3000, steel: 2000, chips: 1500 });
      sfx.playVictory();
      this.callbacks.toast(pick({ en: 'Granted +3000 Resources & +1500 Chips!', zh: '已发放 +3000 全资源与 +1500 情报芯片！' }));
    });
    document.getElementById('dir-unlock-all').addEventListener('click', () => {
      HEROES_DEF.forEach((h, idx) => {
        store.state.heroes[h.id].unlocked = true;
        if (idx < 4 && !store.state.squad.includes(h.id)) {
          const empty = store.state.squad.indexOf(null);
          if (empty !== -1) store.state.squad[empty] = h.id;
        }
      });
      store.emit();
      sfx.playVictory();
      this.callbacks.toast(pick({ en: 'All 9 Heroines unlocked!', zh: '全部 9 位英雄已解锁！' }));
    });
    document.getElementById('dir-reset-save').addEventListener('click', () => {
      store.resetSave();
      sfx.playClick();
      this.callbacks.closeModal();
      this.callbacks.toast(pick({ en: 'Save reset!', zh: '存档已重置！' }));
    });
  }
}
