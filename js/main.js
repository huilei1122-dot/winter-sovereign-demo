import { getLang, onLangChange, setLang } from './i18n.js';
import { store } from './state.js';
import { sfx } from './audio/sfx.js';
import { CampCanvasRenderer } from './render/campCanvas.js';
import { CampView } from './ui/campView.js';
import { WorldMapModal } from './ui/worldMapModal.js';
import { HeroModal } from './ui/heroModal.js';
import { RecruitModal } from './ui/recruitModal.js';
import { BattleModal } from './ui/battleModal.js';
import { SkillCgPlayer } from './ui/skillCgPlayer.js';
import { DramaPlayer } from './ui/dramaPlayer.js';
import { TheaterModal } from './ui/theaterModal.js';
import { DirectorModal } from './ui/directorModal.js';
import { QuestModal } from './ui/questModal.js';
import { CommerceModal } from './ui/commerceModal.js';

function showToast(msg) {
  const box = document.getElementById('toast-container');
  const item = document.createElement('div');
  item.className = 'toast-item';
  item.textContent = msg;
  box.appendChild(item);
  setTimeout(() => item.remove(), 2600);
}

const skillCgPlayer = new SkillCgPlayer();

const callbacks = {
  toast: showToast,
  closeModal: () => {
    battleModal.closeEngine();
    worldMapModal.close();
    document.getElementById('modal-backdrop').classList.add('hidden');
    document.getElementById('modal-container').innerHTML = '';
    setActiveDockTab('camp');
    campView.render();
  },
  openWorld: (nodeId = null) => {
    battleModal.closeEngine();
    setActiveDockTab('world');
    worldMapModal.open(nodeId);
  },
  openHeroes: (heroId = null) => {
    worldMapModal.close();
    battleModal.closeEngine();
    setActiveDockTab('heroes');
    heroModal.open(heroId);
  },
  openRecruit: () => {
    worldMapModal.close();
    battleModal.closeEngine();
    setActiveDockTab('recruit');
    recruitModal.open();
  },
  openBattle: (stageId = null) => {
    worldMapModal.close();
    setActiveDockTab('battle');
    battleModal.open(stageId);
  },
  openTheater: () => {
    worldMapModal.close();
    battleModal.closeEngine();
    setActiveDockTab('theater');
    theaterModal.open();
  },
  openDirector: () => {
    worldMapModal.close();
    battleModal.closeEngine();
    directorModal.open();
  },
  openQuests: () => {
    worldMapModal.close();
    battleModal.closeEngine();
    setActiveDockTab('quests');
    questModal.open();
  },
  openCommerce: () => {
    worldMapModal.close();
    battleModal.closeEngine();
    setActiveDockTab('commerce');
    commerceModal.open();
  },
  playDrama: (epId) => dramaPlayer.play(epId),
  playSkillCg: (heroId, opts = {}) => skillCgPlayer.play(heroId, opts),
  playEntryCg: (heroId, opts = {}) => skillCgPlayer.playEntryCg(heroId, opts),
  playBondEscalation: (heroId, tierIdx, opts = {}) => skillCgPlayer.playBondEscalation(heroId, tierIdx, opts),
  playCommercialCg: (opts) => skillCgPlayer.playCommercialCg(opts),
  routeAction: (type, id) => {
    if (type === 'drama') callbacks.playDrama(id || 'ep1');
    else if (type === 'building') {
      callbacks.closeModal();
      store.state.selectedBuildingId = id;
      store.state.activeQuestHighlight = id;
      campView.render();
    } else if (type === 'battle') callbacks.openBattle(Number(id) || 1);
    else if (type === 'world') callbacks.openWorld(id || 'raider_depot');
    else if (type === 'hero') callbacks.openHeroes(id || 'evelyn');
    else callbacks.closeModal();
  },
};

const campView = new CampView(callbacks);
const worldMapModal = new WorldMapModal(callbacks);
const heroModal = new HeroModal(callbacks);
const recruitModal = new RecruitModal(callbacks);
const battleModal = new BattleModal(callbacks);
const theaterModal = new TheaterModal(callbacks);
const directorModal = new DirectorModal(callbacks);
const questModal = new QuestModal(callbacks);
const commerceModal = new CommerceModal(callbacks);
const dramaPlayer = new DramaPlayer(callbacks);

function setActiveDockTab(tab) {
  document.querySelectorAll('.dock-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
}

const campCanvas = document.getElementById('camp-canvas');
const campRenderer = new CampCanvasRenderer(campCanvas);
window.addEventListener('resize', () => campRenderer.resize());
campRenderer.start();

document.querySelectorAll('.lang-pill').forEach((pill) => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('.lang-pill').forEach((p) => p.classList.remove('active'));
    pill.classList.add('active');
    setLang(pill.dataset.lang);
  });
});

document.getElementById('btn-enter-game').addEventListener('click', () => {
  sfx.unlock();
  sfx.playShieldBoom();
  const splash = document.getElementById('splash-screen');
  splash.style.opacity = '0';
  setTimeout(() => splash.classList.add('hidden'), 420);

  if (!store.state.started) {
    store.state.started = true;
    store.emit();
    dramaPlayer.play('ep1');
  }
});

document.getElementById('btn-lang-toggle').addEventListener('click', () => { sfx.playClick(); setLang(getLang() === 'en' ? 'zh' : 'en'); });
document.getElementById('btn-audio-toggle').addEventListener('click', (e) => { sfx.unlock(); e.target.textContent = sfx.toggleMute() ? '🔇' : '🔊'; });
document.getElementById('btn-director-studio').addEventListener('click', () => { sfx.playClick(); callbacks.openDirector(); });

document.querySelectorAll('.dock-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    sfx.playClick();
    const tab = btn.dataset.tab;
    if (tab === 'camp') callbacks.closeModal();
    else if (tab === 'world') callbacks.openWorld();
    else if (tab === 'heroes') callbacks.openHeroes();
    else if (tab === 'battle') callbacks.openBattle();
    else if (tab === 'theater') callbacks.openTheater();
    else if (tab === 'recruit') callbacks.openRecruit();
    else if (tab === 'quests') callbacks.openQuests();
    else if (tab === 'commerce') callbacks.openCommerce();
  });
});

document.getElementById('modal-backdrop').addEventListener('click', (e) => {
  if (e.target.id === 'modal-backdrop') callbacks.closeModal();
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !document.getElementById('modal-backdrop').classList.contains('hidden')) callbacks.closeModal();
});

onLangChange(() => {
  campView.render();
  if (!document.getElementById('modal-backdrop').classList.contains('hidden')) {
    const activeTab = document.querySelector('.dock-btn.active')?.dataset.tab;
    if (activeTab === 'world') worldMapModal.render();
    else if (activeTab === 'heroes') heroModal.render();
    else if (activeTab === 'battle' && !battleModal.engine) battleModal.renderPrep();
    else if (activeTab === 'theater') theaterModal.render();
    else if (activeTab === 'recruit') recruitModal.render();
    else if (activeTab === 'quests') questModal.render();
    else if (activeTab === 'commerce') commerceModal.render();
  }
});
store.subscribe(() => {
  campView.renderHud();
  campView.renderStatusBanner();
  campView.renderSovereignParade();
  campView.renderQuestCard();
  campView.renderBuildings();
});

setLang('zh');
campView.render();
store.discoverDiskAssets();
setInterval(() => {
  store.tickSecond();
  if (!document.getElementById('building-drawer').classList.contains('hidden')) campView.renderDrawer();
}, 1000);
