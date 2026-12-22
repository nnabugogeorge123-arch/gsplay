const ALLOWED_PROTOCOLS = new Set(['http:', 'https:']);

/** Normalises user input to an absolute http(s) URL, rejecting scriptable schemes. */
export function safeUrl(raw: string): string {
  const value = (raw ?? '').trim();
  if (!value) return '';
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const parsed = new URL(withScheme);
    if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) return '';
    if (!parsed.hostname.includes('.')) return '';
    return parsed.toString();
  } catch {
    return '';
  }
}

/** Same guard as safeUrl, but also accepts locally stored data URLs. */
export function safeMediaUrl(raw: string): string {
  const value = (raw ?? '').trim();
  if (value.startsWith('data:image/')) return value;
  return safeUrl(value);
}

export function isFigmaUrl(raw: string): boolean {
  try {
    return new URL(raw).hostname.replace(/^www\./, '').endsWith('figma.com');
  } catch {
    return false;
  }
}

function figmaEmbedSrc(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.pathname.includes('/embed/') || parsed.searchParams.has('embed_host')) return url;
    if (!/\/(design|proto|file)\//.test(parsed.pathname)) return url;
    return `https://www.figma.com/embed?embed_host=gsplay&url=${encodeURIComponent(url)}`;
  } catch {
    return url;
  }
}

function driveEmbedSrc(url: string): string {
  try {
    const parsed = new URL(url);
    if (!parsed.hostname.includes('drive.google.com')) return url;
    const match = parsed.pathname.match(/\/(file|document|d)\//);
    if (!match) return url;
    return parsed.pathname.includes('/preview') ? url : url.replace(/\/(view|edit).*/, '/preview');
  } catch {
    return url;
  }
}

/** Best-effort frame-able URL for the hero live-preview stage. */
export function embedSrc(raw: string): string {
  const url = safeUrl(raw);
  if (!url) return '';
  if (isFigmaUrl(url)) return figmaEmbedSrc(url);
  if (url.includes('drive.google.com')) return driveEmbedSrc(url);
  return url;
}

const FRAME_REFUSING_HOSTS = [
  'github.com',
  'gitlab.com',
  'linkedin.com',
  'instagram.com',
  'x.com',
  'twitter.com',
  'notion.site',
  'cal.com',
  'stripe.com',
];

/** Hosts that send X-Frame-Options / CSP frame-ancestors and will render blank. */
export function likelyBlocksFraming(raw: string): boolean {
  try {
    const host = new URL(raw).hostname.replace(/^www\./, '');
    return FRAME_REFUSING_HOSTS.some((blocked) => host === blocked || host.endsWith(`.${blocked}`));
  } catch {
    return false;
  }
}
