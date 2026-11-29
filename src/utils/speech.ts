export function stopSpeaking(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakText(
  text: string,
  speechCode: string,
  onEnd?: () => void,
  rate = 0.95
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
    const langPrefix = speechCode.split("-")[0].toLowerCase();
    const matched =
      voices.find((v) => v.lang.toLowerCase() === speechCode.toLowerCase()) ??
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
    if (matched) {
      utterance.voice = matched;
    }
  }

  window.speechSynthesis.speak(utterance);
  return true;
}
