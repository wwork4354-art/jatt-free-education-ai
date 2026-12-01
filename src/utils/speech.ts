let activeCancelToken = 0;

export function stopSpeaking(): void {
  activeCancelToken++;
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export function pauseSpeaking(): boolean {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.pause();
    return true;
  }
  return false;
}

export function resumeSpeaking(): boolean {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.resume();
    return true;
  }
  return false;
}

function findBestVoice(
  voices: SpeechSynthesisVoice[],
  targetCode: string
): SpeechSynthesisVoice | undefined {
  const lower = targetCode.toLowerCase();
  const prefix = lower.split("-")[0];
  return (
    voices.find((v) => v.lang.toLowerCase() === lower) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(`${prefix}-`)) ??
    voices.find((v) => v.lang.toLowerCase() === prefix)
  );
}

/**
 * Splits long text into ~180-char sentence chunks so mobile Chrome
 * window.speechSynthesis never silently truncates or stalls on long chapters.
 */
function splitIntoSpeechChunks(text: string, maxLen = 180): string[] {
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
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return false;
  }

  const chunks = splitIntoSpeechChunks(text, 180);
  if (chunks.length === 0) return false;

  activeCancelToken++;
  const myToken = activeCancelToken;
  window.speechSynthesis.cancel();

  const voices = window.speechSynthesis.getVoices();
  let selectedVoice =
    voices.length > 0 ? findBestVoice(voices, speechCode) : undefined;
  let resolvedLang = selectedVoice?.lang ?? speechCode;

  if (!selectedVoice && fallbackSpeechCode && voices.length > 0) {
    const fallbackMatch = findBestVoice(voices, fallbackSpeechCode);
    if (fallbackMatch) {
      selectedVoice = fallbackMatch;
      resolvedLang = fallbackMatch.lang;
    } else {
      resolvedLang = fallbackSpeechCode;
    }
  }

  let index = 0;

  const speakNext = () => {
    if (myToken !== activeCancelToken) return;
    if (index >= chunks.length) {
      onEnd?.();
      return;
    }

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
    utterance.onerror = () => {
      if (myToken !== activeCancelToken) return;
      onEnd?.();
    };

    window.speechSynthesis.speak(utterance);
  };

  speakNext();
  return true;
}
