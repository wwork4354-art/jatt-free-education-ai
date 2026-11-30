const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const SCRIPT_BLOCK_RE = /<script\b[\s\S]*?>[\s\S]*?<\/script>/gi;
const EVENT_HANDLER_RE = /\bon[a-z]+\s*=/gi;
const DANGEROUS_PROTOCOL_RE = /(?:javascript|vbscript)\s*:|data\s*:\s*(?:text\/html|application\/)/gi;
const HTML_TAG_RE = /<[^>]*>/g;
const ANGLE_BRACKETS_RE = /[<>]/g;

export const ALLOWED_EDU_DOMAINS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
  "www.youtube-nocookie.com",
  "i.ytimg.com",
]);

export function hasSuspiciousPayload(raw: string): boolean {
  if (!raw || typeof raw !== "string") return false;
  return (
    /<script\b/i.test(raw) ||
    /\bon(?:error|load|click|mouseover|focus|submit)\s*=/i.test(raw) ||
    /(?:javascript|vbscript)\s*:/i.test(raw) ||
    /data\s*:\s*text\/html/i.test(raw) ||
    /<(?:iframe|object|embed|svg)\b/i.test(raw)
  );
}

export function sanitizeTextInput(raw: string, maxLength = 300): string {
  if (!raw || typeof raw !== "string") return "";
  const cleaned = raw
    .replace(CONTROL_CHARS_RE, "")
    .replace(SCRIPT_BLOCK_RE, " ")
    .replace(EVENT_HANDLER_RE, " ")
    .replace(DANGEROUS_PROTOCOL_RE, " ")
    .replace(HTML_TAG_RE, " ")
    .replace(ANGLE_BRACKETS_RE, "")
    .replace(/\s+/g, " ")
    .trim();

  return cleaned.slice(0, maxLength);
}

export function sanitizeDisplayName(raw: string): string {
  if (!raw || typeof raw !== "string") return "";
  const cleaned = sanitizeTextInput(raw, 80)
    .replace(/["'`\\]/g, "")
    .trim();
  return cleaned.slice(0, 80);
}

export function sanitizeTutorOutput(raw: string, maxLength = 3000): string {
  if (!raw || typeof raw !== "string") return "";
  const cleaned = raw
    .replace(CONTROL_CHARS_RE, "")
    .replace(SCRIPT_BLOCK_RE, "")
    .replace(EVENT_HANDLER_RE, "")
    .replace(DANGEROUS_PROTOCOL_RE, "")
    .replace(HTML_TAG_RE, "")
    .replace(ANGLE_BRACKETS_RE, "")
    .trim();

  return cleaned.slice(0, maxLength);
}

export function isAllowedEducationalUrl(rawUrl: string): boolean {
  if (!rawUrl || typeof rawUrl !== "string") return false;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 500) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return false;
    if (parsed.username || parsed.password) return false;
    const host = parsed.hostname.toLowerCase();
    return ALLOWED_EDU_DOMAINS.has(host);
  } catch {
    return false;
  }
}

export function sanitizeYouTubeId(id?: string): string | null {
  if (!id || typeof id !== "string") return null;
  const trimmed = id.trim();
  if (!/^[a-zA-Z0-9_-]{6,20}$/.test(trimmed)) {
    return null;
  }
  return trimmed;
}

export function getSafeYouTubeEmbedUrl(youtubeId?: string): string | null {
  const safeId = sanitizeYouTubeId(youtubeId);
  if (!safeId) return null;
  const url = `https://www.youtube-nocookie.com/embed/${safeId}?autoplay=1&rel=0`;
  return isAllowedEducationalUrl(url) ? url : null;
}

export function getSafeYouTubeThumbUrl(youtubeId?: string): string | null {
  const safeId = sanitizeYouTubeId(youtubeId);
  if (!safeId) return null;
  const url = `https://i.ytimg.com/vi/${safeId}/hqdefault.jpg`;
  return isAllowedEducationalUrl(url) ? url : null;
}

export function getSafeYouTubeSearchUrl(query?: string): string | null {
  const cleanQuery = sanitizeTextInput(query ?? "", 140);
  if (!cleanQuery) return null;
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    cleanQuery
  )}`;
  return isAllowedEducationalUrl(url) ? url : null;
}

// Lightweight client-side sliding-window rate limiter & cooldown guard
const clientBuckets = new Map<string, number[]>();

export function checkClientCooldown(
  bucketKey: string,
  cooldownMs: number,
  maxPerMinute: number
): { allowed: boolean; waitSeconds: number } {
  const now = Date.now();
  const oneMinuteAgo = now - 60_000;
  const prev = (clientBuckets.get(bucketKey) ?? []).filter(
    (ts) => ts > oneMinuteAgo
  );

  const last = prev[prev.length - 1];
  if (last && now - last < cooldownMs) {
    const waitSeconds = Math.max(1, Math.ceil((cooldownMs - (now - last)) / 1000));
    clientBuckets.set(bucketKey, prev);
    return { allowed: false, waitSeconds };
  }

  if (prev.length >= maxPerMinute) {
    const oldest = prev[0];
    const waitSeconds = Math.max(1, Math.ceil((oldest + 60_000 - now) / 1000));
    clientBuckets.set(bucketKey, prev);
    return { allowed: false, waitSeconds };
  }

  prev.push(now);
  clientBuckets.set(bucketKey, prev);
  return { allowed: true, waitSeconds: 0 };
}

function isTrustedFrameHost(originOrUrl: string): boolean {
  if (!originOrUrl) return true;
  try {
    const parsed = new URL(originOrUrl);
    if (
      typeof window !== "undefined" &&
      parsed.origin === window.location.origin
    ) {
      return true;
    }
    const host = parsed.hostname.toLowerCase();
    return (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "aistudio.google.com" ||
      host.endsWith(".aistudio.google.com") ||
      host.endsWith(".googleusercontent.com") ||
      host.endsWith(".run.app") ||
      host.endsWith(".google.com")
    );
  } catch {
    return false;
  }
}

export function enforceAntiClickjacking(): boolean {
  if (typeof window === "undefined") return true;
  if (window.self === window.top) return true;

  try {
    const loc = window.location as Location & {
      ancestorOrigins?: DOMStringList;
    };
    if (loc.ancestorOrigins && loc.ancestorOrigins.length > 0) {
      for (let i = 0; i < loc.ancestorOrigins.length; i++) {
        if (!isTrustedFrameHost(loc.ancestorOrigins[i])) {
          try {
            window.top?.location.replace(window.self.location.href);
          } catch {
            // cross-origin frame breakout blocked by sandbox; caller will block UI
          }
          return false;
        }
      }
      return true;
    }

    if (document.referrer && !isTrustedFrameHost(document.referrer)) {
      try {
        window.top?.location.replace(window.self.location.href);
      } catch {
        // ignore sandbox block
      }
      return false;
    }

    return true;
  } catch {
    return true;
  }
}
