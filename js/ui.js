/**
 * StoryForge - UI Module
 * DOM manipulation, rendering, and user interaction handling
 */

import { CONFIG, getConfig } from './config.js';
import { storage } from './storage.js';

/**
 * Creates an element with attributes and children
 * @param {string} tag
 * @param {Object} attrs
 * @param {string|Node|Array} children
 * @returns {HTMLElement}
 */
export function createElement(tag, attrs = {}, children = null) {
  const el = document.createElement(tag);
  Object.entries(attrs).forEach(([key, value]) => {
    if (key === 'class') el.className = value;
    else if (key === 'dataset') Object.entries(value).forEach(([k, v]) => el.dataset[k] = v);
    else if (key.startsWith('on') && typeof value === 'function') el.addEventListener(key.slice(2).toLowerCase(), value);
    else if (key === 'style' && typeof value === 'object') Object.assign(el.style, value);
    else el.setAttribute(key, value);
  });
  if (children !== null) {
    (Array.isArray(children) ? children : [children]).forEach(child => {
      if (child instanceof Node) el.appendChild(child);
      else el.appendChild(document.createTextNode(String(child)));
    });
  }
  return el;
}

// Ensure dataset is properly set for elements created without explicit dataset in attrs
export function setDataset(el, dataset) {
  if (dataset && typeof dataset === 'object') {
    Object.entries(dataset).forEach(([k, v]) => el.dataset[k] = v);
  }
  return el;
}

/**
 * Safe query selector with optional caching
 */
export class UI {
  constructor() {
    this.cache = new Map();
    this.typingTimers = new Map();
  }

  $(selector, root = document) {
    if (!this.cache.has(selector)) {
      this.cache.set(selector, root.querySelector(selector));
    }
    return this.cache.get(selector);
  }

  $$(selector, root = document) {
    return root.querySelectorAll(selector);
  }

  clearCache(selector = null) {
    if (selector) this.cache.delete(selector);
    else this.cache.clear();
  }

  /**
   * Show a screen, hide others
   * @param {string} screenId - Screen element ID
   */
  showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => {
      s.hidden = true;
      s.classList.remove('active');
    });
    const screen = this.$(screenId);
    if (screen) {
      screen.hidden = false;
      requestAnimationFrame(() => screen.classList.add('active'));
    }
  }

  /**
   * Render character selection grid
   * @param {Object} characters - Character data from stories.js
   * @param {string} selectedId - Currently selected character ID
   * @param {Function} onSelect - Callback(characterId)
   */
  renderCharacters(characters, selectedId, onSelect) {
    const container = this.$(getConfig('selectors.characterGrid'));
    if (!container) return;

    container.innerHTML = '';
    Object.entries(characters).forEach(([id, char]) => {
      const card = createElement('button', {
        class: `character-card ${id === selectedId ? 'selected' : ''}`,
        type: 'button',
        onClick: () => onSelect(id)
      }, [
        createElement('div', { class: 'character-icon' }, [
          createElementNS('svg', { viewBox: '0 0 24 24', width: '56', height: '56', 'aria-hidden': 'true' }, [
            createElementNS('path', { fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', d: char.iconPath })
          ])
        ]),
        createElement('h4', { class: 'character-name type-h3' }, char.name),
        createElement('p', { class: 'character-desc type-sm' }, char.description),
        createElement('div', { class: 'character-stats' }, Object.entries(char.stats).map(([stat, value]) =>
          createElement('div', { class: 'stat' }, [
            createElement('span', { class: 'stat-label type-xs' }, stat.charAt(0).toUpperCase() + stat.slice(1)),
            createElement('span', { class: 'stat-value type-sm' }, value)
          ])
        ))
      ]);
      setDataset(card, { character: id });
      container.appendChild(card);
    });
  }

  /**
   * Render theme options
   * @param {Object} themes - Theme data
   * @param {string} selectedId - Current theme
   * @param {Function} onSelect - Callback(themeId)
   */
  renderThemes(themes, selectedId, onSelect) {
    const container = this.$(getConfig('selectors.themeGrid'));
    if (!container) return;

    const themePreviews = {
      fantasy: 'linear-gradient(135deg, #1e1245, #0f0a1e)',
      dark: 'linear-gradient(135deg, #1c1c22, #09090b)',
      celestial: 'linear-gradient(135deg, #134e4a, #042f2e)'
    };

    container.innerHTML = '';
    Object.entries(themes).forEach(([id, theme]) => {
      const btn = createElement('button', {
        class: `theme-option ${id === selectedId ? 'selected' : ''}`,
        dataset: { theme: id },
        type: 'button',
        onClick: () => onSelect(id),
        style: { background: themePreviews[id] || themePreviews.fantasy }
      }, [
        createElement('span', { class: 'theme-label type-sm' }, theme.name)
      ]);
      container.appendChild(btn);
    });
  }

  /**
   * Render narrative node with typing effect
   * @param {Object} node - Story node
   * @param {Object} options - { speed, onComplete }
   */
  renderNode(node, options = {}) {
    const container = this.$(getConfig('selectors.narrativeText'));
    if (!container || !node) return;

    const { speed = getConfig('textSpeed.normal'), onComplete } = options;
    const text = node.text || '';

    // Clear previous typing
    this.stopTyping();

    container.innerHTML = '';
    container.classList.add('type-body');

    if (speed === 0 || speed === getConfig('textSpeed.instant')) {
      container.textContent = text;
      onComplete?.();
      return;
    }

    // Typing effect
    let charIndex = 0;
    const typeNext = () => {
      if (charIndex < text.length) {
        container.textContent = text.slice(0, charIndex + 1);
        container.appendChild(createElement('span', { class: 'typing-cursor', 'aria-hidden': 'true' }));
        charIndex++;
        this.typingTimers.set('main', setTimeout(typeNext, speed));
      } else {
        container.textContent = text;
        container.classList.remove('typing');
        onComplete?.();
      }
    };

    container.classList.add('typing');
    typeNext();
  }

  stopTyping() {
    this.typingTimers.forEach(timer => clearTimeout(timer));
    this.typingTimers.clear();
    const container = this.$(getConfig('selectors.narrativeText'));
    if (container) container.classList.remove('typing');
  }

  /**
   * Render available choices
   * @param {Array} choices - Array of choice objects
   * @param {Function} onChoose - Callback(choiceIndex)
   */
  renderChoices(choices, onChoose) {
    const container = this.$(getConfig('selectors.choicesContainer'));
    if (!container) return;

    container.innerHTML = '';

    if (!choices.length) {
      // No choices = ending or dead end
      container.appendChild(createElement('p', { class: 'type-body text-center text-muted', style: 'padding:var(--space-6);' }, 'Não há escolhas disponíveis.'));
      return;
    }

    choices.forEach((choice, i) => {
      const btn = createElement('button', {
        class: 'choice-btn',
        type: 'button',
        dataset: { index: choice.index },
        onClick: () => onChoose(choice.index)
      }, [
        createElement('span', { class: 'choice-text type-body' }, choice.text),
        choice.effects && formatEffectSummary(choice.effects) && createElement('span', { class: 'choice-effect effect-text' }, formatEffectSummary(choice.effects)),
        createElement('span', { class: 'choice-arrow', 'aria-hidden': 'true' }, [
          createElementNS('svg', { viewBox: '0 0 24 24', width: '24', height: '24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [
            createElementNS('line', { x1: '5', y1: '12', x2: '19', y2: '12' }),
            createElementNS('polyline', { points: '12 5 19 12 12 19' })
          ])
        ])
      ]);
      container.appendChild(btn);
    });
  }

  /**
   * Update history panel
   * @param {Array} history - History entries
   */
  renderHistory(history) {
    const container = this.$(getConfig('selectors.historyList'));
    if (!container) return;

    if (!history.length) {
      container.innerHTML = '<p class="type-sm text-center text-muted" style="padding:var(--space-6);">Sua jornada começa aqui.<br>As escolhas aparecerão conforme você avança.</p>';
      return;
    }

    container.innerHTML = '';
    history.slice().reverse().forEach((entry, idx) => {
      const el = createElement('div', { class: 'history-entry' }, [
        createElement('div', { class: 'history-node type-sm' }, entry.nodeTitle),
        createElement('div', { class: 'history-choice type-sm' }, `⟶ ${entry.choiceText}`),
        createElement('time', { class: 'history-time type-xs', datetime: new Date(entry.timestamp).toISOString() }, new Date(entry.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }))
      ]);
      container.appendChild(el);
    });
  }

  /**
   * Show ending screen
   * @param {Object} endingData - { title, text }
   */
  showEnding(endingData) {
    const screen = this.$(getConfig('selectors.endingScreen'));
    const seal = this.$(getConfig('selectors.endingSeal'));
    const title = this.$(getConfig('selectors.endingTitle'));
    const text = this.$(getConfig('selectors.endingText'));

    if (!screen) return;

    // Update seal text
    const sealText = seal?.querySelector('#seal-text');
    if (sealText) sealText.textContent = endingData.title?.toUpperCase() || 'FIM';

    title.textContent = endingData.title || 'Fim da Jornada';
    text.textContent = endingData.text || 'Sua história chegou ao fim.';

    screen.hidden = false;
    requestAnimationFrame(() => screen.classList.add('visible'));
  }

  hideEnding() {
    const screen = this.$(getConfig('selectors.endingScreen'));
    if (!screen) return;
    screen.classList.remove('visible');
    setTimeout(() => screen.hidden = true, getConfig('duration.slower') || 500);
  }

  /**
   * Show transition overlay
   * @param {string} message
   */
  showTransition(message = 'Carregando...') {
    const overlay = this.$(getConfig('selectors.transitionOverlay'));
    const text = this.$(getConfig('selectors.transitionText'));
    if (!overlay) return;
    if (text) text.textContent = message;
    overlay.hidden = false;
    requestAnimationFrame(() => overlay.classList.add('active'));
  }

  hideTransition() {
    const overlay = this.$(getConfig('selectors.transitionOverlay'));
    if (!overlay) return;
    overlay.classList.remove('active');
    setTimeout(() => overlay.hidden = true, getConfig('duration.normal') || 200);
  }

  /**
   * Show toast notification
   * @param {string} message
   * @param {string} type - 'info' | 'success' | 'warning' | 'error' | 'achievement'
   * @param {number} duration
   */
  showToast(message, type = 'info', duration = getConfig('toastDuration')) {
    const container = this.$(getConfig('selectors.toastContainer'));
    if (!container) return;

    const icons = {
      info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>',
      success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>',
      warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>',
      error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>',
      achievement: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"></path></svg>'
    };

    const toast = createElement('div', { class: `toast toast-${type}` }, [
      createElement('span', { class: 'toast-icon', innerHTML: icons[type] || icons.info }),
      createElement('span', { class: 'toast-message type-sm' }, message),
      createElement('button', { class: 'toast-close', 'aria-label': 'Fechar', onClick: () => removeToast(toast) }, [
        createElementNS('svg', { viewBox: '0 0 24 24', width: '16', height: '16', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
          createElementNS('line', { x1: '18', y1: '6', x2: '6', y2: '18' }),
          createElementNS('line', { x1: '6', y1: '6', x2: '18', y2: '18' })
        ])
      ])
    ]);

    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('visible'));

    const timeout = setTimeout(() => removeToast(toast), duration);
    toast.dataset.timeout = timeout;

    function removeToast(el) {
      clearTimeout(el.dataset.timeout);
      el.classList.add('exiting');
      el.addEventListener('animationend', () => el.remove(), { once: true });
    }
  }

  /**
   * Render achievements list
   * @param {Array} achievements
   * @param {Set} unlocked
   */
  renderAchievements(achievements, unlocked) {
    const container = this.$(getConfig('selectors.achievementsList'));
    const progressEl = this.$(getConfig('selectors.achievementProgress'));
    if (!container) return;

    const unlockedCount = unlocked.size;
    const totalCount = achievements.length;
    if (progressEl) progressEl.textContent = `${unlockedCount} / ${totalCount}`;

    container.innerHTML = '';
    achievements.forEach(ach => {
      const isUnlocked = unlocked.has(ach.id);
      const card = createElement('div', { class: `card ${isUnlocked ? '' : 'opacity-50'}`, style: 'margin-bottom:var(--space-3);' }, [
        createElement('div', { class: 'card-body', style: 'display:flex; align-items:flex-start; gap:var(--space-4); padding:var(--space-4);' }, [
          createElement('div', { class: 'badge badge-accent', style: 'font-size:1.5rem; flex-shrink:0;', 'aria-hidden': 'true' }, ach.icon || '✦'),
          createElement('div', { style: 'flex:1; min-width:0;' }, [
            createElement('h4', { class: 'type-h3', style: 'margin-bottom:var(--space-1);' }, ach.name),
            createElement('p', { class: 'type-sm', style: 'color:var(--text-muted);' }, ach.description),
            isUnlocked && createElement('span', { class: 'badge badge-success', style: 'margin-top:var(--space-2); display:inline-block;' }, 'Desbloqueada')
          ])
        ])
      ]);
      container.appendChild(card);
    });
  }

  /**
   * Update character-specific CSS variables
   * @param {string} characterId
   */
  setCharacterTheme(characterId) {
    document.documentElement.dataset.character = characterId;
  }

  /**
   * Update theme
   * @param {string} themeId
   */
  setTheme(themeId) {
    document.documentElement.dataset.theme = themeId;
    const toggle = this.$(getConfig('selectors.themeToggle'));
    if (toggle) {
      const isDark = themeId === 'dark';
      toggle.querySelector('.icon-sun')?.style.setProperty('display', isDark ? 'block' : 'none');
      toggle.querySelector('.icon-moon')?.style.setProperty('display', isDark ? 'none' : 'block');
    }
  }

  /**
   * Toggle history panel
   * @param {boolean} open
   */
  toggleHistory(open) {
    const panel = this.$(getConfig('selectors.historyPanel'));
    if (panel) panel.classList.toggle('open', open);
  }

  /**
   * Initialize particle canvas
   * @returns {Object} { canvas, ctx, particles, animate, stop }
   */
  initParticles() {
    const canvas = this.$(getConfig('selectors.particles'));
    if (!canvas) return null;

    const ctx = canvas.getContext('2d');
    let particles = [];
    let animationId = null;
    const isMobile = window.innerWidth < 640;
    const count = isMobile ? getConfig('particleCount.mobile') : getConfig('particleCount.desktop');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    function createParticle() {
      const charAccent = getComputedStyle(document.documentElement).getPropertyValue('--char-accent').trim();
      return {
        x: Math.random() * canvas.width,
        y: canvas.height + Math.random() * 100,
        size: Math.random() * 2 + 1,
        speed: Math.random() * 0.5 + 0.2,
        drift: (Math.random() - 0.5) * 0.3,
        opacity: Math.random() * 0.5 + 0.1,
        color: charAccent || '#fbbf24',
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.01
      };
    }

    function init() {
      resize();
      particles = Array.from({ length: count }, createParticle);
    }

    function draw() {
      if (prefersReduced) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        // Draw small diamond/shape
        ctx.moveTo(0, -p.size);
        ctx.lineTo(p.size, 0);
        ctx.lineTo(0, p.size);
        ctx.lineTo(-p.size, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });
    }

    function update() {
      particles.forEach(p => {
        p.y -= p.speed;
        p.x += p.drift;
        p.rotation += p.rotationSpeed;
        if (p.y < -20) {
          p.y = canvas.height + 20;
          p.x = Math.random() * canvas.width;
        }
      });
    }

    function loop() {
      draw();
      update();
      animationId = requestAnimationFrame(loop);
    }

    function start() {
      if (prefersReduced) return;
      init();
      loop();
      window.addEventListener('resize', resize);
    }

    function stop() {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    }

    // Theme change handler
    const observer = new MutationObserver(() => {
      if (!prefersReduced) {
        particles.forEach(p => p.color = getComputedStyle(document.documentElement).getPropertyValue('--char-accent').trim() || '#fbbf24');
      }
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-character'] });

    return { canvas, ctx, start, stop, resize };
  }
}

/**
 * SVG element creation helper
 */
function createElementNS(tag, attrs, children) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
  if (children) {
    (Array.isArray(children) ? children : [children]).forEach(child => {
      if (child instanceof Node) el.appendChild(child);
      else el.appendChild(document.createTextNode(String(child)));
    });
  }
  return el;
}

/**
 * Format effect summary for choice buttons
 */
function formatEffectSummary(effects) {
  if (!effects) return '';
  const parts = [];
  if (effects.stats) {
    Object.entries(effects.stats).forEach(([stat, delta]) => {
      const sign = delta > 0 ? '+' : '';
      parts.push(`${sign}${delta} ${stat.charAt(0).toUpperCase() + stat.slice(1)}`);
    });
  }
  if (effects.flags) {
    Object.entries(effects.flags).forEach(([flag, value]) => {
      if (value === true) parts.push(`🔓 ${flag}`);
    });
  }
  if (effects.inventory?.length) parts.push(`📦 +${effects.inventory.length}`);
  return parts.join(' · ');
}

export const ui = new UI();
export default ui;