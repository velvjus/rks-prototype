import type { RakanAIPanelMode } from './config';
import type { RakanAIMessage } from './types';

// NOTE: In production, daily wave display (`waveShownOn`) and per-user preferences
// should be stored per user on the server so state syncs across devices/browsers.
export const STORAGE_KEYS = {
  waveShownOn: 'rks.rakanai.waveShownOn',
  openedOn: 'rks.rakanai.openedOn',
  panelWidth: 'rks.rakanai.panelWidth',
  panelMode: 'rks.rakanai.panelMode',
  floatingPos: 'rks.rakanai.floatingPos',
  launcherY: 'rks.rakanai.launcherY',
  launcherHidden: 'rks.rakanai.launcherHidden',
  session: 'rks.rakanai.session',
} as const;

export const PANEL_MIN_WIDTH = 340;
export const PANEL_MAX_WIDTH = 560;
export const PANEL_DEFAULT_WIDTH = 400;

export function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function safeGetLocal(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeSetLocal(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function safeRemoveLocal(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}

export interface PersistedSession {
  messages: RakanAIMessage[];
  consecutiveMisses: number;
  lastRoutePath: string;
}

export function loadSession(): PersistedSession | null {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEYS.session);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedSession;
    if (!Array.isArray(parsed.messages)) return null;
    return {
      messages: parsed.messages.map((m) => ({ ...m, isStreaming: false })),
      consecutiveMisses: typeof parsed.consecutiveMisses === 'number' ? parsed.consecutiveMisses : 0,
      lastRoutePath: typeof parsed.lastRoutePath === 'string' ? parsed.lastRoutePath : '',
    };
  } catch {
    return null;
  }
}

export function saveSession(session: PersistedSession): void {
  try {
    window.sessionStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
  } catch {
    // Ignore
  }
}

export function clearSession(): void {
  try {
    window.sessionStorage.removeItem(STORAGE_KEYS.session);
  } catch {
    // Ignore
  }
}

export function clampPanelWidth(width: number): number {
  if (!Number.isFinite(width)) return PANEL_DEFAULT_WIDTH;
  return Math.min(PANEL_MAX_WIDTH, Math.max(PANEL_MIN_WIDTH, Math.round(width)));
}

export function loadPanelWidth(): number {
  const raw = safeGetLocal(STORAGE_KEYS.panelWidth);
  if (!raw) return PANEL_DEFAULT_WIDTH;
  return clampPanelWidth(Number(raw));
}

export function loadLauncherY(): number | null {
  const raw = safeGetLocal(STORAGE_KEYS.launcherY);
  if (!raw) return null;
  const num = Number(raw);
  return Number.isFinite(num) ? num : null;
}

export function loadLauncherHidden(): boolean {
  return safeGetLocal(STORAGE_KEYS.launcherHidden) === 'true';
}

export function loadPanelMode(fallback: RakanAIPanelMode): RakanAIPanelMode {
  const raw = safeGetLocal(STORAGE_KEYS.panelMode);
  if (raw === 'slideout' || raw === 'floating') return raw;
  return fallback;
}

export interface FloatingPosition {
  x: number;
  y: number;
}

export function loadFloatingPos(): FloatingPosition | null {
  const raw = safeGetLocal(STORAGE_KEYS.floatingPos);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as FloatingPosition;
    if (Number.isFinite(parsed.x) && Number.isFinite(parsed.y)) {
      return { x: parsed.x, y: parsed.y };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveFloatingPos(pos: FloatingPosition): void {
  safeSetLocal(STORAGE_KEYS.floatingPos, JSON.stringify({ x: Math.round(pos.x), y: Math.round(pos.y) }));
}

export function clearAllRakanAIStorage(): void {
  safeRemoveLocal(STORAGE_KEYS.waveShownOn);
  safeRemoveLocal(STORAGE_KEYS.openedOn);
  safeRemoveLocal(STORAGE_KEYS.panelWidth);
  safeRemoveLocal(STORAGE_KEYS.panelMode);
  safeRemoveLocal(STORAGE_KEYS.floatingPos);
  safeRemoveLocal(STORAGE_KEYS.launcherY);
  safeRemoveLocal(STORAGE_KEYS.launcherHidden);
  clearSession();
}
