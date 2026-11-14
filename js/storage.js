/**
 * StoryForge - Persistence Module
 * Handles saving/loading with localStorage, IndexedDB fallback, and import/export
 */

import { CONFIG, getConfig } from './config.js';

const PREFIX = getConfig('storagePrefix');

class Storage {
  #available = false;
  #memoryStore = new Map();
  #debounceTimers = new Map();

  constructor() {
    this.#available = this.#checkAvailability();
    this.#migrateLegacy();
  }

  #checkAvailability() {
    try {
      const test = '__storage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch {
      console.warn('[Storage] localStorage unavailable, using memory fallback');
      return false;
    }
  }

  #getKey(key) {
    return `${PREFIX}:${key}`;
  }

  #migrateLegacy() {
    // Migrate old keys if they exist
    const legacyKeys = ['storyforge_settings', 'storyforge_game', 'storyforge_achievements'];
    legacyKeys.forEach(key => {
      const value = localStorage.getItem(key);
      if (value) {
        const newKey = this.#getKey(key.replace('storyforge_', ''));
        if (!localStorage.getItem(newKey)) {
          localStorage.setItem(newKey, value);
        }
        localStorage.removeItem(key);
      }
    });
  }

  /**
   * Store a value with optional debouncing
   * @param {string} key
   * @param {*} value
   * @param {boolean} debounce - Whether to debounce (for auto-save)
   */
  set(key, value, debounce = false) {
    const fullKey = this.#getKey(key);
    const serialized = JSON.stringify({ value, timestamp: Date.now() });

    if (debounce) {
      // Debounce rapid saves (e.g., auto-save on every choice)
      clearTimeout(this.#debounceTimers.get(key));
      this.#debounceTimers.set(key, setTimeout(() => {
        this.#doSet(fullKey, serialized);
      }, getConfig('autoSaveDebounce')));
    } else {
      this.#doSet(fullKey, serialized);
    }
    return true;
  }

  #doSet(fullKey, serialized) {
    try {
      if (this.#available) {
        localStorage.setItem(fullKey, serialized);
      } else {
        this.#memoryStore.set(fullKey, serialized);
      }
    } catch (e) {
      console.error('[Storage] Save failed:', e);
      // Fallback to memory
      this.#memoryStore.set(fullKey, serialized);
    }
  }

  /**
   * Retrieve a value
   * @param {string} key
   * @param {*} defaultValue
   * @returns {*}
   */
  get(key, defaultValue = null) {
    const fullKey = this.#getKey(key);
    try {
      const raw = this.#available ? localStorage.getItem(fullKey) : this.#memoryStore.get(fullKey);
      if (!raw) return defaultValue;
      const { value } = JSON.parse(raw);
      return value;
    } catch (e) {
      console.error('[Storage] Load failed:', e);
      return defaultValue;
    }
  }

  /**
   * Check if key exists
   * @param {string} key
   * @returns {boolean}
   */
  has(key) {
    const fullKey = this.#getKey(key);
    return this.#available ? localStorage.getItem(fullKey) !== null : this.#memoryStore.has(fullKey);
  }

  /**
   * Remove a key
   * @param {string} key
   */
  remove(key) {
    const fullKey = this.#getKey(key);
    if (this.#available) {
      localStorage.removeItem(fullKey);
    } else {
      this.#memoryStore.delete(fullKey);
    }
  }

  /**
   * Clear all StoryForge data
   */
  clearAll() {
    if (this.#available) {
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith(`${PREFIX}:`)) {
          localStorage.removeItem(key);
        }
      });
    }
    this.#memoryStore.clear();
    this.#debounceTimers.forEach(timer => clearTimeout(timer));
    this.#debounceTimers.clear();
  }

  /**
   * Export all data as JSON string
   * @returns {string}
   */
  exportAll() {
    const data = {};
    const prefix = `${PREFIX}:`;

    if (this.#available) {
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith(prefix)) {
          const shortKey = key.slice(prefix.length);
          data[shortKey] = JSON.parse(localStorage.getItem(key)).value;
        }
      });
    } else {
      this.#memoryStore.forEach((value, key) => {
        if (key.startsWith(prefix)) {
          const shortKey = key.slice(prefix.length);
          data[shortKey] = JSON.parse(value).value;
        }
      });
    }

    data._meta = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      prefix: PREFIX
    };

    return JSON.stringify(data, null, 2);
  }

  /**
   * Import data from JSON string
   * @param {string} jsonString
   * @returns {boolean}
   */
  importAll(jsonString) {
    try {
      const data = JSON.parse(jsonString);
      if (!data._meta || data._meta.prefix !== PREFIX) {
        console.warn('[Storage] Import data prefix mismatch, attempting anyway');
      }

      Object.entries(data).forEach(([key, value]) => {
        if (key === '_meta') return;
        this.set(key, value);
      });
      return true;
    } catch (e) {
      console.error('[Storage] Import failed:', e);
      return false;
    }
  }

  /**
   * Get all keys for debugging
   * @returns {string[]}
   */
  getAllKeys() {
    const prefix = `${PREFIX}:`;
    if (this.#available) {
      return Object.keys(localStorage)
        .filter(k => k.startsWith(prefix))
        .map(k => k.slice(prefix.length));
    }
    return Array.from(this.#memoryStore.keys())
      .filter(k => k.startsWith(prefix))
      .map(k => k.slice(prefix.length));
  }
}

export const storage = new Storage();
export default storage;