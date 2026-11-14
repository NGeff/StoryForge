/**
 * StoryForge - Narrative Engine
 * Manages story state, transitions, choice logic, and effects
 */

import { storage } from './storage.js';
import { CONFIG, getConfig } from './config.js';

/**
 * Evaluates a condition against current game state
 * @param {Object} condition - Condition object { stat: 'strength', op: '>=', value: 5 }
 * @param {Object} state - Current game state { flags, stats, inventory }
 * @returns {boolean}
 */
function evaluateCondition(condition, state) {
  if (!condition) return true;

  const { stat, flag, op = '>=', value, hasItem } = condition;

  if (stat !== undefined) {
    const statValue = state.stats?.[stat] ?? 0;
    switch (op) {
      case '>=': return statValue >= value;
      case '<=': return statValue <= value;
      case '>': return statValue > value;
      case '<': return statValue < value;
      case '==': return statValue === value;
      case '!=': return statValue !== value;
      default: return true;
    }
  }

  if (flag !== undefined) {
    const flagValue = state.flags?.[flag] ?? false;
    if (typeof value === 'boolean') return flagValue === value;
    return !!flagValue;
  }

  if (hasItem !== undefined) {
    return state.inventory?.includes(hasItem) ?? false;
  }

  return true;
}

/**
 * Applies effects to game state
 * @param {Object} effects - Effects object { stats: { strength: 2 }, flags: { metWizard: true }, inventory: ['sword'] }
 * @param {Object} state - Current game state (mutated)
 * @returns {Object} Summary of changes for UI
 */
function applyEffects(effects, state) {
  const changes = { stats: {}, flags: {}, inventory: [] };

  if (effects?.stats) {
    Object.entries(effects.stats).forEach(([stat, delta]) => {
      const current = state.stats[stat] ?? 0;
      const next = Math.max(0, current + delta);
      state.stats[stat] = next;
      changes.stats[stat] = { from: current, to: next, delta };
    });
  }

  if (effects?.flags) {
    Object.entries(effects.flags).forEach(([flag, value]) => {
      const prev = state.flags[flag];
      state.flags[flag] = value;
      changes.flags[flag] = { from: prev, to: value };
    });
  }

  if (effects?.inventory) {
    effects.inventory.forEach(item => {
      if (!state.inventory.includes(item)) {
        state.inventory.push(item);
        changes.inventory.push({ item, action: 'add' });
      }
    });
  }

  if (effects?.removeInventory) {
    effects.removeInventory.forEach(item => {
      const idx = state.inventory.indexOf(item);
      if (idx !== -1) {
        state.inventory.splice(idx, 1);
        changes.inventory.push({ item, action: 'remove' });
      }
    });
  }

  return changes;
}

/**
 * Formats effect summary for UI display
 * @param {Object} effects
 * @returns {string}
 */
function formatEffectSummary(effects) {
  const parts = [];

  if (effects?.stats) {
    Object.entries(effects.stats).forEach(([stat, delta]) => {
      const sign = delta > 0 ? '+' : '';
      const label = stat.charAt(0).toUpperCase() + stat.slice(1);
      parts.push(`${sign}${delta} ${label}`);
    });
  }

  if (effects?.flags) {
    Object.entries(effects.flags).forEach(([flag, value]) => {
      if (value === true) parts.push(`Desbloqueia: ${flag}`);
      else if (value === false) parts.push(`Remove: ${flag}`);
    });
  }

  if (effects?.inventory?.length) {
    effects.inventory.forEach(item => parts.push(`+ ${item}`));
  }

  if (effects?.removeInventory?.length) {
    effects.removeInventory.forEach(item => parts.push(`- ${item}`));
  }

  return parts.join(' · ');
}

export class StoryEngine {
  #storyData;
  #characterId;
  #currentNodeId;
  #history;
  #state;
  #listeners;
  #saveTimer;

  constructor(storyData, characterId) {
    this.#storyData = storyData;
    this.#characterId = characterId;
    this.#currentNodeId = 'start';
    this.#history = [];
    this.#state = {
      flags: {},
      stats: { ...storyData.characters?.[characterId]?.stats },
      inventory: []
    };
    this.#listeners = new Map();
    this.#saveTimer = null;
  }

  /**
   * Get current narrative node
   * @returns {Object|null}
   */
  getCurrentNode() {
    const characterStory = this.#storyData.nodes?.[this.#characterId];
    return characterStory?.[this.#currentNodeId] || null;
  }

  /**
   * Get current game state (read-only copy)
   * @returns {Object}
   */
  getState() {
    return {
      flags: { ...this.#state.flags },
      stats: { ...this.#state.stats },
      inventory: [...this.#state.inventory],
      character: this.#characterId,
      currentNode: this.#currentNodeId,
      history: [...this.#history]
    };
  }

  /**
   * Get full history
   * @returns {Array}
   */
  getHistory() {
    return [...this.#history];
  }

  /**
   * Check if a choice is available (conditions met)
   * @param {Object} choice
   * @returns {boolean}
   */
  isChoiceAvailable(choice) {
    return evaluateCondition(choice.condition, this.#state);
  }

  /**
   * Get available choices for current node
   * @returns {Array}
   */
  getAvailableChoices() {
    const node = this.getCurrentNode();
    if (!node?.choices) return [];

    return node.choices
      .map((choice, index) => ({ ...choice, index }))
      .filter(choice => this.isChoiceAvailable(choice));
  }

  /**
   * Process a player choice
   * @param {number} choiceIndex - Index in the original choices array
   * @returns {Object|null} Result { node, effects, changes, isEnding }
   */
  choose(choiceIndex) {
    const node = this.getCurrentNode();
    if (!node?.choices?.[choiceIndex]) return null;

    const choice = node.choices[choiceIndex];

    // Check condition
    if (!this.isChoiceAvailable(choice)) return null;

    // Record history entry BEFORE applying effects
    const historyEntry = {
      nodeId: this.#currentNodeId,
      nodeTitle: node.title || 'Início',
      choiceText: choice.text,
      choiceIndex,
      timestamp: Date.now(),
      stateSnapshot: { ...this.#state.stats }
    };
    this.#history.push(historyEntry);

    // Apply effects
    const changes = applyEffects(choice.effects, this.#state);

    // Transition to next node
    const nextNodeId = choice.next;
    this.#currentNodeId = nextNodeId;

    const nextNode = this.getCurrentNode();
    const isEnding = nextNode?.ending === true;

    // Auto-save
    this.#scheduleSave();

    // Notify listeners
    this.#emit('change', {
      node: nextNode,
      choice,
      changes,
      isEnding,
      state: this.getState()
    });

    return {
      node: nextNode,
      choice,
      changes,
      isEnding,
      effectSummary: formatEffectSummary(choice.effects)
    };
  }

  /**
   * Restart with same character
   */
  restart() {
    this.#currentNodeId = 'start';
    this.#history = [];
    this.#state = {
      flags: {},
      stats: { ...this.#storyData.characters?.[this.#characterId]?.stats },
      inventory: []
    };
    this.#scheduleSave();
    this.#emit('restart', this.getState());
  }

  /**
   * Change character (full reset)
   * @param {string} characterId
   */
  setCharacter(characterId) {
    this.#characterId = characterId;
    this.restart();
    this.#emit('characterChange', characterId);
  }

  /**
   * Load saved game
   * @param {Object} savedState
   */
  loadState(savedState) {
    if (!savedState) return false;

    this.#characterId = savedState.character || this.#characterId;
    this.#currentNodeId = savedState.currentNode || 'start';
    this.#history = savedState.history || [];
    this.#state = {
      flags: savedState.flags || {},
      stats: savedState.stats || { ...this.#storyData.characters?.[this.#characterId]?.stats },
      inventory: savedState.inventory || []
    };
    this.#scheduleSave();
    this.#emit('load', this.getState());
    return true;
  }

  /**
   * Event listener system
   */
  on(event, callback) {
    if (!this.#listeners.has(event)) this.#listeners.set(event, new Set());
    this.#listeners.get(event).add(callback);
    return () => this.off(event, callback);
  }

  off(event, callback) {
    this.#listeners.get(event)?.delete(callback);
  }

  #emit(event, data) {
    this.#listeners.get(event)?.forEach(cb => {
      try { cb(data); } catch (e) { console.error(`[Engine] Listener error (${event}):`, e); }
    });
  }

  #scheduleSave() {
    if (!getConfig('autoSave')) return;
    clearTimeout(this.#saveTimer);
    this.#saveTimer = setTimeout(() => {
      storage.set('game', this.getState(), true); // debounced
    }, getConfig('autoSaveDebounce'));
  }

  /**
   * Force immediate save
   */
  saveNow() {
    clearTimeout(this.#saveTimer);
    storage.set('game', this.getState(), false);
  }

  /**
   * Get character data
   */
  getCharacter() {
    return this.#storyData.characters?.[this.#characterId];
  }

  /**
   * Get all endings reached
   */
  getEndingsReached() {
    return this.#history
      .filter(h => {
        const node = this.#storyData.nodes?.[this.#characterId]?.[h.nodeId];
        return node?.ending === true;
      })
      .map(h => h.nodeId);
  }
}

export { evaluateCondition, applyEffects, formatEffectSummary };