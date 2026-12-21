import { DEFAULT_SETTINGS, STORAGE_KEY } from "./config.js";
import { normalizeSettings } from "./utils.js";

export function saveSettings(settings, storage = globalThis.localStorage) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (error) {
    // Privater Modus oder file:// kann localStorage blockieren.
  }
}

export function loadSettings(storage = globalThis.localStorage) {
  try {
    const saved = JSON.parse(storage.getItem(STORAGE_KEY) || "null");
    return normalizeSettings({ ...DEFAULT_SETTINGS, ...(saved || {}) });
  } catch (error) {
    return normalizeSettings(DEFAULT_SETTINGS);
  }
}
