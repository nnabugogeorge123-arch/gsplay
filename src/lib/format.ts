export function createId(prefix = 'id'): string {
  const cryptoRef = globalThis.crypto;
  if (cryptoRef && 'randomUUID' in cryptoRef) {
    return `${prefix}_${cryptoRef.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function initialsOf(value: string, fallback = 'G'): string {
  const words = value.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return fallback;
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

export function formatMonth(value: string): string {
  if (!value) return 'Issued recently';
  const parsed = new Date(`${value}-01T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function formatRelative(value: string): string {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '';
  const diffDays = Math.round((Date.now() - parsed.getTime()) / 86_400_000);
  if (diffDays <= 0) return 'Just added';
  if (diffDays === 1) return 'Added yesterday';
  if (diffDays < 30) return `Added ${diffDays}d ago`;
  return `Added ${parsed.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`;
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export function currentMonthValue(): string {
  return new Date().toISOString().slice(0, 7);
}
