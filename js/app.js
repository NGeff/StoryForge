/**
 * StoryForge - Main Application
 * Bootstraps the engine, UI, and handles all user interactions
 */

import { StoryEngine } from './engine.js';
import { ui } from './ui.js';
import { storage } from './storage.js';
import { CONFIG, getConfig } from './config.js';
import { STORIES, THEMES, CHARACTERS, ACHIEVEMENTS } from './data/stories.js';

class StoryForgeApp {
  constructor() {
    this.engine = null;
    this.particles = null;
    this.settings = this.loadSettings();
    this.selectedCharacter = this.settings.character || CONFIG.defaultCharacter;
    this.selectedTheme = this.settings.theme || CONFIG.defaultTheme;
    this.unlockedAchievements = new Set(this.settings.achievements || []);
    this.isInitialized = false;
  }

  async init() {
    // Apply saved settings
    this.applySettings();

    // Initialize particles
    this.particles = ui.initParticles();
    this.particles?.start();

    // Bind all events
    this.bindEvents();

    // Render initial UI (this sets the selected character card)
    ui.renderCharacters(CHARACTERS, this.selectedCharacter, this.handleCharacterSelect.bind(this));
    ui.renderThemes(THEMES, this.selectedTheme, this.handleThemeSelect.bind(this));

    // Check for saved game (now that character cards exist)
    this.checkSavedGame();

    // Start engine with default character
    this.startEngine(this.selectedCharacter);

    this.isInitialized = true;
    console.log('[StoryForge] Initialized');
  }

  /**
   * Load settings from storage
   */
  loadSettings() {
    return storage.get('settings', {
      theme: CONFIG.defaultTheme,
      textSpeed: 'normal',
      animations: true,
      autoSave: true,
      character: CONFIG.defaultCharacter,
      achievements: []
    });
  }

  /**
   * Save settings to storage
   */
  saveSettings() {
    storage.set('settings', {
      theme: this.selectedTheme,
      textSpeed: this.settings.textSpeed,
      animations: this.settings.animations,
      autoSave: this.settings.autoSave,
      character: this.selectedCharacter,
      achievements: Array.from(this.unlockedAchievements)
    });
  }

  /**
   * Apply settings to document/UI
   */
  applySettings() {
    ui.setTheme(this.selectedTheme);
    ui.setCharacterTheme(this.selectedCharacter);
    document.documentElement.style.setProperty('--typing-speed', `${getConfig(`textSpeed.${this.settings.textSpeed}`)}ms`);

    // Update form controls
    const themeSelect = ui.$(getConfig('selectors.themeSelect'));
    const speedSelect = ui.$(getConfig('selectors.textSpeedSelect'));
    const animToggle = ui.$(getConfig('selectors.animationsToggle'));
    const autoSaveToggle = ui.$(getConfig('selectors.autoSaveToggle'));

    if (themeSelect) themeSelect.value = this.selectedTheme;
    if (speedSelect) speedSelect.value = this.settings.textSpeed;
    if (animToggle) animToggle.checked = this.settings.animations;
    if (autoSaveToggle) autoSaveToggle.checked = this.settings.autoSave;
  }

  /**
   * Start/restart the narrative engine
   */
  startEngine(characterId) {
    this.selectedCharacter = characterId;
    this.engine = new StoryEngine(STORIES, characterId);
    ui.setCharacterTheme(characterId);

    // Load saved game if exists for this character
    const saved = storage.get('game');
    if (saved && saved.character === characterId) {
      this.engine.loadState(saved);
    }

    // Listen for engine events
    this.engine.on('change', this.onEngineChange.bind(this));
    this.engine.on('restart', this.onEngineRestart.bind(this));
    this.engine.on('load', this.onEngineLoad.bind(this));

    // Render current node
    this.renderCurrentNode();
  }

  /**
   * Handle engine state change (choice made)
   */
  onEngineChange({ node, choice, changes, isEnding, state, effectSummary }) {
    // Check achievements
    this.checkAchievements(state);

    // Show effect toast if there are changes
    if (effectSummary) {
      ui.showToast(effectSummary, 'info', 2500);
    }

    if (isEnding) {
      this.handleEnding(node);
    } else {
      this.renderCurrentNode();
    }

    // Update history
    ui.renderHistory(this.engine.getHistory());
  }

  onEngineRestart() {
    this.renderCurrentNode();
    ui.renderHistory([]);
    ui.showToast('Jornada reiniciada', 'info');
  }

  onEngineLoad() {
    this.renderCurrentNode();
    ui.renderHistory(this.engine.getHistory());
    ui.showToast('Jogo carregado', 'success');
  }

  /**
   * Render current narrative node and choices
   */
  renderCurrentNode() {
    const node = this.engine.getCurrentNode();
    if (!node) return;

    const speed = getConfig(`textSpeed.${this.settings.textSpeed}`);
    ui.renderNode(node, { speed, onComplete: () => {
      const choices = this.engine.getAvailableChoices();
      ui.renderChoices(choices, this.handleChoice.bind(this));
    }});
  }

  /**
   * Handle player choice
   */
  handleChoice(choiceIndex) {
    this.engine.choose(choiceIndex);
  }

  /**
   * Handle ending reached
   */
  handleEnding(node) {
    const endingTitle = node.title || 'Fim da Jornada';
    const endingText = node.text || 'Sua história chegou ao fim.';

    ui.showEnding({ title: endingTitle, text: endingText });

    // Check for ending-specific achievements
    this.checkEndingAchievements(node);
  }

  /**
   * Start new adventure (from ending screen)
   */
  newAdventure() {
    ui.hideEnding();
    this.engine.restart();
    this.renderCurrentNode();
    ui.renderHistory([]);
    ui.toggleHistory(false);
  }

  /**
   * Character selection handler
   */
  handleCharacterSelect(characterId) {
    if (characterId === this.selectedCharacter) return;

    this.selectedCharacter = characterId;
    this.startEngine(characterId);
    this.saveSettings();
    ui.showToast(`Personagem: ${CHARACTERS[characterId]?.name || characterId}`, 'info');

    // Enable start button
    const startBtn = ui.$(getConfig('selectors.startBtn'));
    if (startBtn) {
      startBtn.removeAttribute('disabled');
      startBtn.querySelector('span').textContent = 'Iniciar Aventura';
    }

    // Close menu if on mobile
    this.closeMenuModal();
  }

  /**
   * Theme selection handler
   */
  handleThemeSelect(themeId) {
    if (themeId === this.selectedTheme) return;

    this.selectedTheme = themeId;
    ui.setTheme(themeId);
    this.settings.theme = themeId;
    this.saveSettings();
    ui.showToast(`Tema: ${THEMES[themeId]?.name || themeId}`, 'info');
  }

  /**
   * Check and unlock achievements
   */
  checkAchievements(state) {
    ACHIEVEMENTS.forEach(ach => {
      if (this.unlockedAchievements.has(ach.id)) return;

      let unlocked = false;

      switch (ach.type) {
        case 'ending':
          if (state.currentNode === ach.nodeId) unlocked = true;
          break;
        case 'stat':
          if (state.stats[ach.stat] >= ach.value) unlocked = true;
          break;
        case 'flag':
          if (state.flags[ach.flag]) unlocked = true;
          break;
        case 'inventory':
          if (state.inventory.includes(ach.item)) unlocked = true;
          break;
        case 'count':
          if (state.history.length >= ach.value) unlocked = true;
          break;
      }

      if (unlocked) {
        this.unlockAchievement(ach);
      }
    });
  }

  checkEndingAchievements(node) {
    ACHIEVEMENTS.forEach(ach => {
      if (ach.type === 'ending' && ach.nodeId === node.id) {
        if (!this.unlockedAchievements.has(ach.id)) {
          this.unlockAchievement(ach);
        }
      }
    });
  }

  unlockAchievement(ach) {
    this.unlockedAchievements.add(ach.id);
    this.saveSettings();
    ui.showToast(`Conquista desbloqueada: ${ach.name}`, 'achievement', getConfig('achievementToastDuration'));
    ui.renderAchievements(ACHIEVEMENTS, this.unlockedAchievements);
  }

  /**
   * Check for saved game on startup and update start button state
   */
  checkSavedGame() {
    const saved = storage.get('game');
    const startBtn = ui.$(getConfig('selectors.startBtn'));
    const hasSelection = document.querySelector('.character-card.selected');

    console.log('[checkSavedGame] startBtn:', startBtn);
    console.log('[checkSavedGame] saved:', !!saved, 'hasSelection:', !!hasSelection);
    console.log('[checkSavedGame] startBtn has disabled attr:', startBtn?.hasAttribute('disabled'));
    console.log('[checkSavedGame] startBtn.disabled:', startBtn?.disabled);

    if (startBtn) {
      const shouldEnable = saved || hasSelection;
      console.log('[checkSavedGame] shouldEnable:', shouldEnable);
      if (shouldEnable) {
        startBtn.removeAttribute('disabled');
        console.log('[checkSavedGame] After remove - hasAttribute:', startBtn.hasAttribute('disabled'), 'disabled prop:', startBtn.disabled);
      } else {
        startBtn.setAttribute('disabled', '');
      }

      if (saved) {
        startBtn.querySelector('span').textContent = 'Continuar Aventura';
      } else if (hasSelection) {
        startBtn.querySelector('span').textContent = 'Iniciar Aventura';
      }
    }
  }

  /**
   * Start/continue game from menu
   */
  startGame() {
    ui.showScreen(getConfig('selectors.screens.story'));
    this.closeMenuModal();
    this.renderCurrentNode();
    ui.renderHistory(this.engine.getHistory());
  }

  /**
   * Export save data
   */
  exportSave() {
    const json = storage.exportAll();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `storyforge-save-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    ui.showToast('Save exportado', 'success');
  }

  /**
   * Import save data
   */
  importSave(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (storage.importAll(e.target.result)) {
        ui.showToast('Save importado com sucesso', 'success');
        setTimeout(() => location.reload(), 1000);
      } else {
        ui.showToast('Arquivo de save inválido', 'error');
      }
    };
    reader.readAsText(file);
  }

  /**
   * Clear all data
   */
  clearAllData() {
    if (confirm('Tem certeza? Isso apagará todo progresso, configurações e conquistas.')) {
      storage.clearAll();
      this.unlockedAchievements.clear();
      this.settings = this.loadSettings();
      this.applySettings();
      ui.showToast('Todos os dados limpos', 'warning');
      setTimeout(() => location.reload(), 1000);
    }
  }

  /**
   * Bind all DOM events
   */
  bindEvents() {
    // Start button
    ui.$(getConfig('selectors.startBtn'))?.addEventListener('click', () => this.startGame());

    // Theme toggle
    ui.$(getConfig('selectors.themeToggle'))?.addEventListener('click', () => {
      const themes = Object.keys(THEMES);
      const currentIdx = themes.indexOf(this.selectedTheme);
      const nextIdx = (currentIdx + 1) % themes.length;
      this.handleThemeSelect(themes[nextIdx]);
    });

    // Settings button
    ui.$(getConfig('selectors.settingsBtn'))?.addEventListener('click', () => {
      ui.showScreen(getConfig('selectors.screens.settings'));
      this.closeMenuModal();
    });

    // Menu button (mobile)
    ui.$(getConfig('selectors.menuBtn'))?.addEventListener('click', () => this.openMenuModal());

    // History toggle
    ui.$(getConfig('selectors.historyToggle'))?.addEventListener('click', () => {
      const panel = ui.$(getConfig('selectors.historyPanel'));
      const isOpen = panel?.classList.contains('open');
      ui.toggleHistory(!isOpen);
    });

    // History close
    ui.$(getConfig('selectors.historyClose'))?.addEventListener('click', () => ui.toggleHistory(false));

    // New adventure button (ending screen)
    ui.$(getConfig('selectors.newAdventureBtn'))?.addEventListener('click', () => this.newAdventure());

    // Settings form controls
    ui.$(getConfig('selectors.themeSelect'))?.addEventListener('change', (e) => this.handleThemeSelect(e.target.value));
    ui.$(getConfig('selectors.textSpeedSelect'))?.addEventListener('change', (e) => {
      this.settings.textSpeed = e.target.value;
      this.saveSettings();
      this.applySettings();
    });
    ui.$(getConfig('selectors.animationsToggle'))?.addEventListener('change', (e) => {
      this.settings.animations = e.target.checked;
      this.saveSettings();
      document.documentElement.style.setProperty('--duration-fast', e.target.checked ? '120ms' : '0ms');
      document.documentElement.style.setProperty('--duration-normal', e.target.checked ? '200ms' : '0ms');
      document.documentElement.style.setProperty('--duration-slow', e.target.checked ? '350ms' : '0ms');
    });
    ui.$(getConfig('selectors.autoSaveToggle'))?.addEventListener('change', (e) => {
      this.settings.autoSave = e.target.checked;
      this.saveSettings();
    });

    // Export/Import/Clear
    ui.$(getConfig('selectors.exportBtn'))?.addEventListener('click', () => this.exportSave());
    ui.$(getConfig('selectors.importBtn'))?.addEventListener('click', () => ui.$(getConfig('selectors.importFile'))?.click());
    ui.$(getConfig('selectors.importFile'))?.addEventListener('change', (e) => {
      if (e.target.files[0]) this.importSave(e.target.files[0]);
      e.target.value = '';
    });
    ui.$(getConfig('selectors.clearBtn'))?.addEventListener('click', () => this.clearAllData());

    // Menu modal
    ui.$(getConfig('selectors.modalClose'))?.addEventListener('click', () => this.closeMenuModal());
    ui.$(getConfig('selectors.menuBackdrop'))?.addEventListener('click', () => this.closeMenuModal());
    ui.$$(getConfig('selectors.menuModal') + ' [data-screen]')?.forEach(btn => {
      btn.addEventListener('click', () => {
        const screen = btn.dataset.screen;
        if (screen === 'menu') this.startGame();
        else ui.showScreen(getConfig(`selectors.screens.${screen}`));
        this.closeMenuModal();
      });
    });
    ui.$(getConfig('selectors.menuModal'))?.querySelector('#menu-export')?.addEventListener('click', () => this.exportSave());
    ui.$(getConfig('selectors.menuModal'))?.querySelector('#menu-import')?.addEventListener('click', () => ui.$(getConfig('selectors.modalImportFile'))?.click());
    ui.$(getConfig('selectors.modalImportFile'))?.addEventListener('change', (e) => {
      if (e.target.files[0]) this.importSave(e.target.files[0]);
      e.target.value = '';
    });
    ui.$(getConfig('selectors.menuModal'))?.querySelector('#menu-clear')?.addEventListener('click', () => this.clearAllData());

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      // ESC: close modals, back to menu, close history
      if (e.key === 'Escape') {
        if (ui.$(getConfig('selectors.historyPanel'))?.classList.contains('open')) {
          ui.toggleHistory(false);
        } else if (ui.$(getConfig('selectors.menuModal'))?.open) {
          this.closeMenuModal();
        } else if (ui.$(getConfig('selectors.endingScreen'))?.classList.contains('visible')) {
          // Don't close ending with ESC
        } else if (!ui.$(getConfig('selectors.screens.menu'))?.classList.contains('active')) {
          ui.showScreen(getConfig('selectors.screens.menu'));
        }
      }

      // H: toggle history
      if (e.key === 'h' || e.key === 'H') {
        if (!e.target.matches('input, select, textarea')) {
          e.preventDefault();
          const panel = ui.$(getConfig('selectors.historyPanel'));
          ui.toggleHistory(!panel?.classList.contains('open'));
        }
      }

      // M: open menu
      if (e.key === 'm' || e.key === 'M') {
        if (!e.target.matches('input, select, textarea')) {
          e.preventDefault();
          this.openMenuModal();
        }
      }

      // Number keys for choices (1-9)
      if (e.key >= '1' && e.key <= '9') {
        if (!e.target.matches('input, select, textarea') && ui.$(getConfig('selectors.screens.story'))?.classList.contains('active')) {
          const choices = this.engine.getAvailableChoices();
          const idx = parseInt(e.key) - 1;
          if (choices[idx]) this.handleChoice(choices[idx].index);
        }
      }
    });

    // Handle visibility change (pause particles when tab hidden)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.particles?.stop();
      else this.particles?.start();
    });
  }

  openMenuModal() {
    const modal = ui.$(getConfig('selectors.menuModal'));
    const backdrop = ui.$(getConfig('selectors.menuBackdrop'));
    if (modal && backdrop) {
      backdrop.hidden = false;
      requestAnimationFrame(() => {
        backdrop.classList.add('visible');
        modal.showModal();
      });
    }
  }

  closeMenuModal() {
    const modal = ui.$(getConfig('selectors.menuModal'));
    const backdrop = ui.$(getConfig('selectors.menuBackdrop'));
    if (modal && backdrop) {
      modal.close();
      backdrop.classList.remove('visible');
      setTimeout(() => backdrop.hidden = true, getConfig('duration.normal'));
    }
  }
}

// Initialize app when DOM ready
document.addEventListener('DOMContentLoaded', () => {
  const app = new StoryForgeApp();
  app.init();
  // Expose for debugging
  window.StoryForge = app;
});