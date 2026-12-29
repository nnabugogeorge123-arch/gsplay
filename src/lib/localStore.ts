export class StorageFullError extends Error {
  constructor() {
    super(
      'Browser storage is full. Remove a certificate upload or shrink the file, then try again.',
    );
    this.name = 'StorageFullError';
  }
}

export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    const name = (error as { name?: string })?.name ?? '';
    if (name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED') {
      throw new StorageFullError();
    }
    throw error;
  }
}

export function removeKey(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* storage disabled — nothing to clean up */
  }
}

const SHOWCASE_PREFIX = 'gsplay.v1.';
const CONNECTION_KEY = 'gsplay.v1.connection';

export function listShowcaseKeys(): string[] {
  try {
    return Object.keys(window.localStorage).filter(
      (key) => key.startsWith(SHOWCASE_PREFIX) && key !== CONNECTION_KEY,
    );
  } catch {
    return [];
  }
}

export function clearShowcase(): void {
  listShowcaseKeys().forEach(removeKey);
}

/** Portable snapshot so a local showcase can be replayed into Supabase later. */
export function exportSnapshot(): Record<string, unknown> {
  return listShowcaseKeys().reduce<Record<string, unknown>>((acc, key) => {
    try {
      acc[key.replace(SHOWCASE_PREFIX, '')] = JSON.parse(window.localStorage.getItem(key) ?? 'null');
    } catch {
      acc[key.replace(SHOWCASE_PREFIX, '')] = null;
    }
    return acc;
  }, {});
}
