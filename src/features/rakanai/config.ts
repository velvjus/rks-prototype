export type RakanAIPanelMode = 'slideout' | 'floating';

/**
 * Single source of truth for the default RakanAI panel presentation mode.
 * Switch between:
 * - 'slideout' : Right-side docked push panel (>=1280px), right overlay (768–1279px), full-screen (<768px)
 * - 'floating' : Overlapping draggable floating chatbox (>=768px), full-screen (<768px)
 *
 * Users can also switch live via the panel's ⋯ menu or `?rakanai=slideout` / `?rakanai=floating`.
 */
export const DEFAULT_PANEL_MODE: RakanAIPanelMode = 'floating';
