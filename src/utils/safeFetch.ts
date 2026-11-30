export function stripMarkdownFencesAndExtractJson(raw: string): string {
  let cleaned = raw
    .replace(/^\uFEFF/, "")
    .trim();

  // Remove leading/trailing markdown code fences such as ```json ... ``` or ``` ... ```
  cleaned = cleaned
    .replace(/^```(?:json|JSON|javascript|js)?\s*\n?/i, "")
    .replace(/\n?```\s*$/i, "")
    .trim();

  // If multiple fenced blocks or surrounding prose exist, extract content inside first fence if valid
  const fencedMatch = cleaned.match(/```(?:json|JSON)?\s*([\s\S]*?)\s*```/);
  if (fencedMatch?.[1]) {
    cleaned = fencedMatch[1].trim();
  }

  // Locate outermost JSON object {...} or array [...]
  const firstObj = cleaned.indexOf("{");
  const firstArr = cleaned.indexOf("[");

  let start = -1;
  let openChar = "";
  let closeChar = "";

  if (firstObj !== -1 && (firstArr === -1 || firstObj < firstArr)) {
    start = firstObj;
    openChar = "{";
    closeChar = "}";
  } else if (firstArr !== -1) {
    start = firstArr;
    openChar = "[";
    closeChar = "]";
  }

  if (start === -1) {
    return cleaned;
  }

  // Walk string-aware to find matching closing bracket/brace
  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === "\\" && inString) {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (!inString) {
      if (ch === openChar) depth++;
      else if (ch === closeChar) {
        depth--;
        if (depth === 0) {
          return cleaned.slice(start, i + 1).trim();
        }
      }
    }
  }

  const lastClose = cleaned.lastIndexOf(closeChar);
  if (lastClose > start) {
    return cleaned.slice(start, lastClose + 1).trim();
  }

  return cleaned.slice(start).trim();
}

export function safeParseJsonText<T = unknown>(raw: string): T | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  try {
    return JSON.parse(trimmed) as T;
  } catch {
    try {
      const extracted = stripMarkdownFencesAndExtractJson(trimmed);
      if (!extracted) return null;
      return JSON.parse(extracted) as T;
    } catch {
      return null;
    }
  }
}

function isOpaqueHtmlOrSyntaxError(text: string): boolean {
  const lower = text.trim().toLowerCase();
  return (
    lower.startsWith("<!doctype") ||
    lower.startsWith("<html") ||
    lower.includes("<body") ||
    lower.includes("unexpected token") ||
    lower.includes("is not valid json") ||
    lower.includes("page could not be found")
  );
}

export interface SafeFetchResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  error: string | null;
}

export async function safeFetchJson<T>(
  url: string,
  init: RequestInit,
  fallbackError: string
): Promise<SafeFetchResult<T>> {
  try {
    const res = await fetch(url, init);
    const rawText = await res.text();
    const parsed = safeParseJsonText<T & { error?: unknown }>(rawText);

    if (!res.ok) {
      const serverErr =
        parsed && typeof parsed.error === "string" ? parsed.error.trim() : "";
      if (serverErr && !isOpaqueHtmlOrSyntaxError(serverErr)) {
        return {
          ok: false,
          status: res.status,
          data: parsed,
          error: serverErr,
        };
      }
      return {
        ok: false,
        status: res.status,
        data: null,
        error: fallbackError,
      };
    }

    if (!parsed) {
      return {
        ok: false,
        status: res.status,
        data: null,
        error: fallbackError,
      };
    }

    return {
      ok: true,
      status: res.status,
      data: parsed,
      error: null,
    };
  } catch {
    return {
      ok: false,
      status: 0,
      data: null,
      error: fallbackError,
    };
  }
}
