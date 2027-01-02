import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'dungeonrise:reduce-animations';
const listeners = new Set<() => void>();
let reduceAnimations = false;
let initialized = false;

function readPreference(): boolean {
  try { return window.localStorage.getItem(STORAGE_KEY) === 'true'; }
  catch { return false; }
}

function applyPreference(): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.reduceAnimations = reduceAnimations ? 'true' : 'false';
}

function notify(): void { for (const listener of listeners) listener(); }

export function initializeAppearancePreferences(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;
  reduceAnimations = readPreference();
  applyPreference();
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY) return;
    reduceAnimations = event.newValue === 'true';
    applyPreference();
    notify();
  });
}

export function setReduceAnimationsPreference(value: boolean): void {
  reduceAnimations = value;
  initialized = true;
  try { window.localStorage.setItem(STORAGE_KEY, String(value)); } catch { /* The in-memory preference still works for this session. */ }
  applyPreference();
  notify();
}

export function subscribeAppearancePreference(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getReduceAnimationsPreference(): boolean { return reduceAnimations; }

export function useReduceAnimationsPreference(): boolean {
  return useSyncExternalStore(subscribeAppearancePreference, getReduceAnimationsPreference, () => false);
}
