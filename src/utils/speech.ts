let activeCancelToken = 0;
let cachedVoices: SpeechSynthesisVoice[] = [];
let listenersBound = false;

export function isSpeechSynthesisSupported(): boolean {
  try {
    return (
      typeof window !== "undefined" &&
      "speechSynthesis" in window &&
      Boolean(window.speechSynthesis) &&
      typeof SpeechSynthesisUtterance !== "undefined"
    );
  } catch {
    return false;
  }
}

function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSynthesisSupported()) {
    return [];
  }
  const synth = window.speechSynthesis;
  if (!listenersBound) {
    listenersBound = true;
    try {
      synth.addEventListener?.("voiceschanged", () => {
        try {
          const loaded = synth.getVoices?.() ?? [];
          if (loaded.length > 0) cachedVoices = loaded;
        } catch {
          // ignore voice reload errors
        }
      });
    } catch {
      // ignore older browsers without addEventListener on speechSynthesis
    }
  }
  try {
    const live = synth.getVoices?.() ?? [];
    if (live.length > 0) {
      cachedVoices = live;
    }
  } catch {
    // ignore getVoices errors
  }
  return cachedVoices;
}

export function stopSpeaking(): void {
  activeCancelToken++;
  if (isSpeechSynthesisSupported()) {
    try {
      if (typeof window.speechSynthesis.cancel === "function") {
        window.speechSynthesis.cancel();
      }
    } catch {
      // ignore browser cancel errors
    }
  }
}

export function pauseSpeaking(): boolean {
  if (isSpeechSynthesisSupported()) {
    try {
      if (typeof window.speechSynthesis.pause === "function") {
        window.speechSynthesis.pause();
        return true;
      }
    } catch {
      return false;
    }
  }
  return false;
}

export function resumeSpeaking(): boolean {
  if (isSpeechSynthesisSupported()) {
    try {
      if (typeof window.speechSynthesis.resume === "function") {
        window.speechSynthesis.resume();
        return true;
      }
    } catch {
      return false;
    }
  }
  return false;
}

const LOCALE_PRIORITY_CHAIN: Record<string, string[]> = {
  "en-pk": ["en-pk", "en-in", "en-gb", "en-us"],
  "ur-pk": ["ur-pk", "ur-in", "ur", "hi-in", "hi"],
  "pa-in": ["pa-in", "pa-pk", "ur-pk", "hi-in"],
  "sd-pk": ["sd-pk", "ur-pk", "hi-in"],
  "ps-af": ["ps-af", "ur-pk", "fa-ir", "ar-sa"],
  "skr-pk": ["skr-pk", "ur-pk", "hi-in"],
  "hno-pk": ["hno-pk", "ur-pk", "hi-in"],
  "bal-pk": ["bal-pk", "ur-pk", "fa-ir"],
  "ks-in": ["ks-in", "ur-pk", "hi-in"],
};

function findSingleVoice(
  voices: SpeechSynthesisVoice[],
  code: string
): SpeechSynthesisVoice | undefined {
  const lower = code.toLowerCase();
  const prefix = lower.split("-")[0];
  return (
    voices.find((v) => v.lang.toLowerCase() === lower) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(`${prefix}-`)) ??
    voices.find((v) => v.lang.toLowerCase() === prefix)
  );
}

function resolveVoiceAndLang(
  voices: SpeechSynthesisVoice[],
  targetCode: string,
  fallbackSpeechCode?: string
): { voice?: SpeechSynthesisVoice; lang: string } {
  const candidates = [
    ...(LOCALE_PRIORITY_CHAIN[targetCode.toLowerCase()] ?? [targetCode]),
    ...(fallbackSpeechCode ? [fallbackSpeechCode] : []),
  ];

  for (const candidate of candidates) {
    const match = findSingleVoice(voices, candidate);
    if (match) {
      return { voice: match, lang: match.lang };
    }
  }

  return { lang: targetCode || fallbackSpeechCode || "en-US" };
}

/**
 * Splits long text into ~175-char sentence chunks so mobile Chrome
 * window.speechSynthesis never silently truncates or stalls on long chapters.
 */
function splitIntoSpeechChunks(text: string, maxLen = 175): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const sentences = clean.split(/(?<=[.!?۔؟\n])\s+/);
  const chunks: string[] = [];
  let buffer = "";

  for (const sentence of sentences) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;

    if (trimmed.length > maxLen) {
      if (buffer) {
        chunks.push(buffer);
        buffer = "";
      }
      const words = trimmed.split(/\s+/);
      let sub = "";
      for (const word of words) {
        if (sub.length + word.length + 1 > maxLen) {
          if (sub) chunks.push(sub);
          sub = word;
        } else {
          sub = sub ? `${sub} ${word}` : word;
        }
      }
      if (sub) chunks.push(sub);
    } else if (buffer.length + trimmed.length + 1 > maxLen) {
      if (buffer) chunks.push(buffer);
      buffer = trimmed;
    } else {
      buffer = buffer ? `${buffer} ${trimmed}` : trimmed;
    }
  }

  if (buffer) chunks.push(buffer);
  return chunks;
}

export function speakText(
  text: string,
  speechCode: string,
  onEnd?: () => void,
  rate = 0.95,
  fallbackSpeechCode?: string
): boolean {
  if (!isSpeechSynthesisSupported()) {
    return false;
  }

  const chunks = splitIntoSpeechChunks(text, 175);
  if (chunks.length === 0) return false;

  activeCancelToken++;
  const myToken = activeCancelToken;
  try {
    if (typeof window.speechSynthesis.cancel === "function") {
      window.speechSynthesis.cancel();
    }
  } catch {
    // ignore cancel errors
  }

  let index = 0;

  const speakNext = () => {
    if (myToken !== activeCancelToken || !isSpeechSynthesisSupported()) return;
    if (index >= chunks.length) {
      onEnd?.();
      return;
    }

    try {
      const voices = getAvailableVoices();
      const { voice: selectedVoice, lang: resolvedLang } = resolveVoiceAndLang(
        voices,
        speechCode,
        fallbackSpeechCode
      );

      const utterance = new SpeechSynthesisUtterance(chunks[index]);
      utterance.lang = resolvedLang;
      utterance.rate = Math.max(0.6, Math.min(1.6, rate));
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }

      utterance.onend = () => {
        if (myToken !== activeCancelToken) return;
        index += 1;
        speakNext();
      };
      utterance.onerror = (ev) => {
        if (myToken !== activeCancelToken) return;
        if (ev.error === "canceled" || ev.error === "interrupted") {
          onEnd?.();
          return;
        }
        // Try next chunk gracefully if one utterance fails
        index += 1;
        if (index < chunks.length) {
          speakNext();
        } else {
          onEnd?.();
        }
      };

      if (typeof window.speechSynthesis.speak === "function") {
        window.speechSynthesis.speak(utterance);
      } else {
        onEnd?.();
      }
    } catch {
      onEnd?.();
    }
  };

  speakNext();
  return true;
}

export interface BilingualSpeechSegment {
  text: string;
  speechCode: string;
  fallbackSpeechCode?: string;
}

/**
 * Speaks a sequence of segments using per-segment voice matching so the AI Voice Teacher
 * can read in Urdu/Roman Urdu/Hindi/English with natural locale voice selection.
 */
export function speakBilingualSegments(
  segments: BilingualSpeechSegment[],
  onEnd?: () => void,
  rate = 0.95
): boolean {
  if (!isSpeechSynthesisSupported()) {
    return false;
  }

  const queue: Array<{
    text: string;
    speechCode: string;
    fallbackSpeechCode?: string;
  }> = [];

  for (const seg of segments) {
    const chunks = splitIntoSpeechChunks(seg.text, 175);
    for (const chunk of chunks) {
      queue.push({
        text: chunk,
        speechCode: seg.speechCode,
        fallbackSpeechCode: seg.fallbackSpeechCode,
      });
    }
  }

  if (queue.length === 0) return false;

  activeCancelToken++;
  const myToken = activeCancelToken;
  try {
    if (typeof window.speechSynthesis.cancel === "function") {
      window.speechSynthesis.cancel();
    }
  } catch {
    // ignore cancel errors
  }

  const clampedRate = Math.max(0.6, Math.min(1.6, rate));
  let index = 0;

  const speakNext = () => {
    if (myToken !== activeCancelToken || !isSpeechSynthesisSupported()) return;
    if (index >= queue.length) {
      onEnd?.();
      return;
    }

    try {
      const item = queue[index];
      const voices = getAvailableVoices();
      const { voice: selectedVoice, lang: resolvedLang } = resolveVoiceAndLang(
        voices,
        item.speechCode,
        item.fallbackSpeechCode
      );

      const utterance = new SpeechSynthesisUtterance(item.text);
      utterance.lang = resolvedLang;
      utterance.rate = clampedRate;
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }

      utterance.onend = () => {
        if (myToken !== activeCancelToken) return;
        index += 1;
        speakNext();
      };
      utterance.onerror = (ev) => {
        if (myToken !== activeCancelToken) return;
        if (ev.error === "canceled" || ev.error === "interrupted") {
          onEnd?.();
          return;
        }
        index += 1;
        if (index < queue.length) {
          speakNext();
        } else {
          onEnd?.();
        }
      };

      if (typeof window.speechSynthesis.speak === "function") {
        window.speechSynthesis.speak(utterance);
      } else {
        onEnd?.();
      }
    } catch {
      onEnd?.();
    }
  };

  speakNext();
  return true;
}
