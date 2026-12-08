import type { Settings } from './settings';

export function isMessages(path: string) { return /^\/direct(?:\/|$)/.test(path); }
export function blockedRoute(path: string, settings: Settings): string | null {
  if (!settings.enabled) return null;
  if (settings.hideReels && /^\/reels?(?:\/|$)/.test(path)) return 'Reels';
  if (settings.hideExplore && /^\/explore(?:\/|$)/.test(path)) return 'Explore';
  return null;
}

export function pageCSS(settings: Settings) {
  if (!settings.enabled) return '';
  const rules = [];
  if (settings.hideReels) rules.push('a[href="/reels/"], a[href="/reels"], a[href="/reel/"]');
  if (settings.hideExplore) rules.push('a[href="/explore/"], a[href="/explore"]');
  // Deliberately target named trays rather than guessing at surrounding feed containers.
  if (settings.hideStories) rules.push('[aria-label="Stories"], [aria-label="stories"]');
  if (settings.hideLikes) rules.push('a[href$="/liked_by/"], a[href$="/liked_by"]');
  return rules.length ? `${rules.join(',')} { display: none !important; }` : '';
}

export function elapsedSeconds(previous: number, now: number, visible: boolean, enabled: boolean, path: string) {
  // Large jumps (sleep / background throttling) do not count as viewing time.
  if (!visible || !enabled || isMessages(path)) return 0;
  return Math.max(0, Math.min((now - previous) / 1000, 2));
}
