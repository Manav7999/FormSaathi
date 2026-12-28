const KEYS = {
  theme: 'formsaathi_theme',
  bookmarks: 'formsaathi_bookmarked_deadlines',
  recentPresets: 'formsaathi_recent_presets',
  customReminders: 'formsaathi_custom_reminders',
} as const;

export type ThemeMode = 'dark' | 'light';

export interface CustomReminder {
  id: string;
  title: string;
  date: string;
  note?: string;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function getStoredTheme(): ThemeMode {
  try {
    return localStorage.getItem(KEYS.theme) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function setStoredTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(KEYS.theme, theme);
  } catch {
    // Ignore
  }
}

export function getBookmarkedIds(): string[] {
  return readJson<string[]>(KEYS.bookmarks, []);
}

export function toggleBookmarkId(id: string): string[] {
  const current = getBookmarkedIds();
  const exists = current.includes(id);
  const next = exists ? current.filter((item) => item !== id) : [...current, id];
  writeJson(KEYS.bookmarks, next);
  return next;
}

export function getRecentPresetIds(): string[] {
  return readJson<string[]>(KEYS.recentPresets, []);
}

export function pushRecentPresetId(id: string): string[] {
  const current = getRecentPresetIds().filter((item) => item !== id);
  const next = [id, ...current].slice(0, 4);
  writeJson(KEYS.recentPresets, next);
  return next;
}

export function getCustomReminders(): CustomReminder[] {
  return readJson<CustomReminder[]>(KEYS.customReminders, []);
}

export function addCustomReminder(reminder: Omit<CustomReminder, 'id'>): CustomReminder[] {
  const next: CustomReminder[] = [
    ...getCustomReminders(),
    { ...reminder, id: `rem-${Date.now()}` },
  ];
  writeJson(KEYS.customReminders, next);
  return next;
}

export function removeCustomReminder(id: string): CustomReminder[] {
  const next = getCustomReminders().filter((r) => r.id !== id);
  writeJson(KEYS.customReminders, next);
  return next;
}
