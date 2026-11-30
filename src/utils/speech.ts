export function stopSpeaking(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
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

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = speechCode;
  utterance.rate = rate;
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();

  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    const primaryMatch = findBestVoice(voices, speechCode);
    if (primaryMatch) {
      utterance.voice = primaryMatch;
      utterance.lang = primaryMatch.lang;
    } else if (fallbackSpeechCode) {
      const fallbackMatch = findBestVoice(voices, fallbackSpeechCode);
      if (fallbackMatch) {
        utterance.voice = fallbackMatch;
        utterance.lang = fallbackMatch.lang;
      } else {
        utterance.lang = fallbackSpeechCode;
      }
    }
  }

  window.speechSynthesis.speak(utterance);
  return true;
}
