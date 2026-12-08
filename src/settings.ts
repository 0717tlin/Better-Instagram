export const defaults = {
  enabled: true,
  hideReels: true,
  hideExplore: true,
  hideStories: true,
  hideLikes: true,
  sessionMinutes: 10,
};
export type Settings = typeof defaults;
export const storageKey = 'betterInstagramSettings';

export function normalizeSettings(value: unknown): Settings {
  const settings = { ...defaults };
  if (!value || typeof value !== 'object') return settings;
  for (const key of ['enabled', 'hideReels', 'hideExplore', 'hideStories', 'hideLikes'] as const) {
    if (key in value && typeof value[key as keyof typeof value] === 'boolean') {
      settings[key] = (value as Settings)[key];
    }
  }
  const minutes = (value as Settings).sessionMinutes;
  if (Number.isInteger(minutes) && minutes >= 1 && minutes <= 60) settings.sessionMinutes = minutes;
  return settings;
}

type StorageChange = Record<string, { newValue?: unknown }>;
type ExtensionAPI = {
  storage: {
    local: { get(key: string): Promise<Record<string, unknown>>; set(value: Record<string, unknown>): Promise<void> };
    onChanged: { addListener(callback: (changes: StorageChange, area: string) => void): void };
  };
};
const environment = globalThis as typeof globalThis & { browser?: ExtensionAPI; chrome?: ExtensionAPI };
export const extension = environment.browser?.storage ? environment.browser : environment.chrome?.storage ? environment.chrome : undefined;

export async function readSettings(): Promise<Settings> {
  if (extension) return normalizeSettings((await extension.storage.local.get(storageKey))[storageKey]);
  try { return normalizeSettings(JSON.parse(localStorage.getItem(storageKey) ?? 'null')); }
  catch { return { ...defaults }; }
}
export async function writeSettings(settings: Settings) {
  if (extension) await extension.storage.local.set({ [storageKey]: settings });
  else localStorage.setItem(storageKey, JSON.stringify(settings));
}
