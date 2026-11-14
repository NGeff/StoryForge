/**
 * StoryForge - Configuration
 * Centralized config for easy tweaking
 */

export const CONFIG = {
  // Story
  defaultStory: 'default',
  defaultCharacter: 'knight',
  defaultTheme: 'fantasy',

  // Text typing speeds (ms per character)
  textSpeed: {
    slow: 60,
    normal: 35,
    fast: 15,
    instant: 0
  },

  // Particles
  particleCount: {
    desktop: 30,
    mobile: 15
  },

  // Animations
  enableAnimations: true,
  autoSave: true,
  autoSaveDebounce: 500,

  // UI
  historyLimit: 100,
  toastDuration: 3500,
  achievementToastDuration: 5000,

  // Storage keys
  storagePrefix: 'storyforge',

  // Selectors (for UI module)
  selectors: {
    app: '#app',
    particles: '#particles',
    screens: {
      menu: '#screen-menu',
      story: '#screen-story',
      settings: '#screen-settings',
      achievements: '#screen-achievements'
    },
    narrativeText: '#narrative-text',
    choicesContainer: '#choices-container',
    characterGrid: '#character-grid',
    themeGrid: '#theme-grid',
    startBtn: '#start-btn',
    themeToggle: '#theme-toggle',
    settingsBtn: '#settings-btn',
    menuBtn: '#menu-btn',
    historyToggle: '#history-toggle',
    historyPanel: '#history-panel',
    historyClose: '#history-close',
    historyList: '#history-list',
    endingScreen: '#ending-screen',
    endingSeal: '#ending-seal',
    endingTitle: '#ending-title',
    endingText: '#ending-text',
    newAdventureBtn: '#new-adventure-btn',
    transitionOverlay: '#transition-overlay',
    transitionText: '#transition-text',
    toastContainer: '#toast-container',
    // Settings
    themeSelect: '#theme-select',
    textSpeedSelect: '#text-speed',
    animationsToggle: '#animations-toggle',
    autoSaveToggle: '#auto-save-toggle',
    exportBtn: '#export-btn',
    importBtn: '#import-btn',
    importFile: '#import-file',
    clearBtn: '#clear-btn',
    // Menu modal
    menuBackdrop: '#menu-backdrop',
    menuModal: '#menu-modal',
    modalClose: '#modal-close',
    modalImportFile: '#modal-import-file',
    // Achievements
    achievementsList: '#achievements-list',
    achievementProgress: '#achievement-progress'
  }
};

/**
 * Get config value with dot notation
 * @param {string} path - Dot notation path (e.g. 'textSpeed.normal')
 * @returns {*}
 */
export function getConfig(path) {
  return path.split('.').reduce((obj, key) => obj?.[key], CONFIG);
}