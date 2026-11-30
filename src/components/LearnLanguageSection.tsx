import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Globe,
  Loader2,
  Mic,
  MicOff,
  Play,
  Square,
  Volume2,
  X,
} from "lucide-react";
import {
  Language,
  LanguageLearningPack,
  LanguagePhrase,
  LanguageProficiencyLevel,
} from "../types/education";
import {
  EXTRA_AI_LEARNABLE_LANGUAGES,
  FEATURED_LANGUAGE_PACKS,
  LANGUAGE_LEVEL_ORDER,
} from "../data/languageLearning";
import { getWorldLanguage } from "../data/languages";
import { getUiCopy } from "../data/translations";
import { speakText, stopSpeaking } from "../utils/speech";
import {
  loadCustomLanguagePacks,
  loadLanguageProgress,
  saveCustomLanguagePacks,
  saveLanguageLevelCompleted,
} from "../utils/storage";
import { checkClientCooldown } from "../utils/security";
import { safeFetchJson } from "../utils/safeFetch";

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface LearnLanguageSectionProps {
  language: Language;
}

function normalizeForMatch(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isPronunciationMatch(spoken: string, target: string): boolean {
  const a = normalizeForMatch(spoken);
  const b = normalizeForMatch(target);
  if (!a || !b) return false;
  if (b.includes(a) || a.includes(b)) return true;

  const wordsA = a.split(" ").filter(Boolean);
  const wordsB = b.split(" ").filter(Boolean);
  if (wordsA.length === 0 || wordsB.length === 0) return false;

  let overlap = 0;
  for (const w of wordsA) {
    if (wordsB.some((tb) => tb === w || (w.length >= 3 && tb.includes(w)))) {
      overlap++;
    }
  }
  return overlap >= Math.max(1, Math.floor(wordsB.length * 0.4));
}

export function LearnLanguageSection({ language }: LearnLanguageSectionProps) {
  const copy = getUiCopy(language);
  const uiLangMeta = getWorldLanguage(language);

  const [customPacks, setCustomPacks] = useState<LanguageLearningPack[]>(() =>
    loadCustomLanguagePacks()
  );
  const [progressMap, setProgressMap] = useState<
    Record<string, LanguageProficiencyLevel[]>
  >(() => loadLanguageProgress());

  const allPacks = useMemo(
    () => [...FEATURED_LANGUAGE_PACKS, ...customPacks],
    [customPacks]
  );

  // Start collapsed on Home for 2GB RAM speed; clicking any language pill opens its interactive lesson immediately
  const [selectedPackCode, setSelectedPackCode] = useState<string | null>(null);
  const [selectedLevel, setSelectedLevel] =
    useState<LanguageProficiencyLevel>("beginner");
  const [activeMode, setActiveMode] = useState<
    "alphabets" | "sentences" | "quiz"
  >("alphabets");

  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [isGeneratingPack, setIsGeneratingPack] = useState(false);
  const [packError, setPackError] = useState<string | null>(null);

  // Speaking practice state
  const [practicePhraseIndex, setPracticePhraseIndex] = useState(0);
  const [listeningPhraseId, setListeningPhraseId] = useState<string | null>(
    null
  );
  const [speechResults, setSpeechResults] = useState<
    Record<string, { heard: string; matched: boolean }>
  >({});
  const [micError, setMicError] = useState<string | null>(null);

  // Meaning quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const activePack = selectedPackCode
    ? allPacks.find((p) => p.code === selectedPackCode) ?? null
    : null;
  const alphabetBasics = activePack?.alphabetBasics ?? [];
  const levelContent = activePack?.levels?.[selectedLevel];
  const phrases = levelContent?.phrases ?? [];
  const quizQuestions = levelContent?.quiz ?? [];
  const completedLevels = activePack ? progressMap[activePack.code] ?? [] : [];

  useEffect(() => {
    return () => {
      stopSpeaking();
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore cleanup error
      }
    };
  }, []);

  useEffect(() => {
    setPracticePhraseIndex(0);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setMicError(null);
  }, [selectedPackCode, selectedLevel]);

  const openLanguageLesson = (pack: LanguageLearningPack) => {
    stopSpeaking();
    setSpeakingId(null);
    setSelectedPackCode(pack.code);
    setSelectedLevel("beginner");
    setActiveMode(
      (pack.alphabetBasics?.length ?? 0) > 0 ? "alphabets" : "sentences"
    );
  };

  const handleCloseLesson = () => {
    stopSpeaking();
    setSpeakingId(null);
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore stop error
    }
    setListeningPhraseId(null);
    setSelectedPackCode(null);
  };

  const handleSpeakPhrase = (
    id: string,
    text: string,
    rate = 0.95
  ) => {
    if (!activePack) return;
    if (speakingId === id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    setSpeakingId(id);
    const activeMeta = getWorldLanguage(activePack.code);
    const ok = speakText(
      text,
      activePack.speechCode,
      () => setSpeakingId(null),
      rate,
      activeMeta.fallbackSpeechCode
    );
    if (!ok) setSpeakingId(null);
  };

  const handleStartSpeechCheck = (phrase: LanguagePhrase) => {
    if (!activePack) return;
    setMicError(null);
    if (listeningPhraseId === phrase.id) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore stop error
      }
      setListeningPhraseId(null);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setMicError(copy.tutorVoiceUnsupported);
      return;
    }

    try {
      stopSpeaking();
      setSpeakingId(null);
      const rec = new SpeechRec();
      rec.lang = activePack.speechCode;
      rec.interimResults = false;
      rec.maxAlternatives = 1;

      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? "";
        const matched =
          isPronunciationMatch(transcript, phrase.native) ||
          isPronunciationMatch(transcript, phrase.transliteration);
        setSpeechResults((prev) => ({
          ...prev,
          [phrase.id]: { heard: transcript, matched },
        }));
      };

      rec.onerror = () => {
        setListeningPhraseId(null);
        setMicError(copy.pronunciationTryAgain);
      };

      rec.onend = () => {
        setListeningPhraseId(null);
      };

      recognitionRef.current = rec;
      setListeningPhraseId(phrase.id);
      rec.start();
    } catch {
      setListeningPhraseId(null);
      setMicError(copy.tutorVoiceUnsupported);
    }
  };

  const handlePickExtraLanguage = async (code: string) => {
    if (!code) return;
    setPackError(null);

    const existing = allPacks.find((p) => p.code === code);
    if (existing) {
      openLanguageLesson(existing);
      return;
    }

    const meta = EXTRA_AI_LEARNABLE_LANGUAGES.find((l) => l.code === code);
    if (!meta) return;

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setPackError(
        `Please connect briefly to generate the ${meta.name} lesson once; after that it stays saved offline.`
      );
      return;
    }

    const cooldown = checkClientCooldown("lang_pack", 4000, 5);
    if (!cooldown.allowed) {
      setPackError(`${copy.rateLimitWaitMsg} (${cooldown.waitSeconds}s)`);
      return;
    }

    setIsGeneratingPack(true);
    try {
      const result = await safeFetchJson<{
        pack?: LanguageLearningPack;
        error?: string;
      }>(
        "/api/generate-language-pack",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            targetCode: meta.code,
            targetName: meta.name,
            targetNativeName: meta.nativeName,
            speechCode: meta.speechCode,
            isRtl: meta.isRtl,
            uiLanguageName: uiLangMeta.name,
          }),
        },
        copy.apiNetworkFriendlyError
      );
      if (!result.ok || !result.data?.pack) {
        throw new Error(result.error || copy.apiNetworkFriendlyError);
      }

      const updated = [
        result.data.pack,
        ...customPacks.filter((p) => p.code !== code),
      ];
      setCustomPacks(updated);
      saveCustomLanguagePacks(updated);
      openLanguageLesson(result.data.pack);
    } catch (err: unknown) {
      setPackError(
        err instanceof Error && err.message
          ? err.message
          : copy.apiNetworkFriendlyError
      );
    } finally {
      setIsGeneratingPack(false);
    }
  };

  const levelCopyLabel = (lvl: LanguageProficiencyLevel): string => {
    switch (lvl) {
      case "beginner":
        return copy.levelBeginner;
      case "elementary":
        return copy.levelElementary;
      case "intermediate":
        return copy.levelIntermediate;
      case "fluent":
        return copy.levelFluent;
    }
  };

  const getPhraseMeaning = (phrase: LanguagePhrase): string => {
    if (language === "ur" && phrase.urduMeaning) return phrase.urduMeaning;
    if (language === "roman" && phrase.romanMeaning) return phrase.romanMeaning;
    return phrase.meaning;
  };

  const handleMarkLevelComplete = () => {
    if (!activePack) return;
    const updated = saveLanguageLevelCompleted(activePack.code, selectedLevel);
    setProgressMap(updated);
  };

  const correctQuizCount = quizQuestions.filter(
    (q) => quizAnswers[q.id] === q.correctIndex
  ).length;
  const currentPracticePhrase =
    phrases[practicePhraseIndex] ?? phrases[0] ?? null;

  return (
    <section
      aria-labelledby="learn-language-heading"
      className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="space-y-1 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
            <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {activePack
                ? `${activePack.name} · ${activePack.nativeName} · ${activePack.scriptNote}`
                : `${FEATURED_LANGUAGE_PACKS.length + EXTRA_AI_LEARNABLE_LANGUAGES.length}+ Languages · Zero to Fluent`}
            </span>
          </div>
          <h2
            id="learn-language-heading"
            className="text-lg sm:text-xl font-bold text-[#0f2942]"
          >
            {copy.learnLanguageHeading}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {copy.learnLanguageSubheading}
          </p>
        </div>

        <div className="shrink-0 flex items-center gap-2">
          <label htmlFor="more-ai-languages" className="sr-only">
            {copy.moreLanguagesBtn}
          </label>
          <select
            id="more-ai-languages"
            value=""
            disabled={isGeneratingPack}
            onChange={(e) => void handlePickExtraLanguage(e.target.value)}
            className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs sm:text-sm font-semibold text-[#0f2942] focus:outline-none focus:border-emerald-600"
          >
            <option value="">
              {isGeneratingPack
                ? copy.generatingLangPackBtn
                : copy.moreLanguagesBtn}
            </option>
            <optgroup label="South Asian & Regional Languages">
              {EXTRA_AI_LEARNABLE_LANGUAGES.filter(
                (l) => l.region === "south-asia"
              ).map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name} ({l.nativeName})
                </option>
              ))}
            </optgroup>
            <optgroup label="World Languages">
              {EXTRA_AI_LEARNABLE_LANGUAGES.filter(
                (l) => l.region !== "south-asia"
              ).map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name} ({l.nativeName})
                </option>
              ))}
            </optgroup>
          </select>
        </div>
      </div>

      {isGeneratingPack && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 flex items-center gap-2 text-sm font-medium text-emerald-900">
          <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
          <span>{copy.generatingLangPackBtn}</span>
        </div>
      )}

      {packError && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-900"
        >
          {packError}
        </div>
      )}

      {/* Quick-Start Popular Language Pills */}
      <div
        role="group"
        aria-label="Quick-start language selector"
        className="flex flex-wrap items-center gap-2"
      >
        {allPacks.map((pack) => {
          const isSelected = pack.code === activePack?.code;
          const doneCount = (progressMap[pack.code] ?? []).length;
          return (
            <button
              key={pack.code}
              type="button"
              onClick={() => openLanguageLesson(pack)}
              aria-pressed={isSelected}
              className={`inline-flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-xl border text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                isSelected
                  ? "bg-[#0f2942] border-[#0f2942] text-white"
                  : "bg-slate-50 border-slate-200 text-[#0f2942] hover:border-emerald-600 hover:bg-emerald-50/60"
              }`}
            >
              <span>{pack.name}</span>
              <span className={isSelected ? "text-emerald-300" : "text-slate-500"}>
                · {pack.nativeName}
              </span>
              {doneCount > 0 && (
                <CheckCircle2
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isSelected ? "text-emerald-300" : "text-emerald-600"
                  }`}
                  aria-label={`${doneCount} ${copy.levelCompletedLabel}`}
                />
              )}
            </button>
          );
        })}
      </div>

      {!activePack && (
        <p className="text-xs sm:text-sm text-slate-500 pt-1">
          {copy.tapAnyLanguageHint}
        </p>
      )}

      {/* Interactive Step-by-Step Language Lesson (Opened Immediately on Click) */}
      {activePack && levelContent && (
        <div className="pt-3 border-t border-slate-200 space-y-5">
          {/* Active Language Header + Close Button */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookOpen
                className="w-4 h-4 text-emerald-700 shrink-0"
                aria-hidden="true"
              />
              <span className="text-sm sm:text-base font-bold text-[#0f2942]">
                {activePack.name} ({activePack.nativeName})
              </span>
            </div>

            <button
              type="button"
              onClick={handleCloseLesson}
              className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{copy.closeLanguageLesson}</span>
            </button>
          </div>

          {/* Step-by-Step Beginner to Fluent Level Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {LANGUAGE_LEVEL_ORDER.map((lvl) => {
              const active = selectedLevel === lvl;
              const isDone = completedLevels.includes(lvl);
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    setSelectedLevel(lvl);
                    stopSpeaking();
                    setSpeakingId(null);
                    if (lvl !== "beginner" && activeMode === "alphabets") {
                      setActiveMode("sentences");
                    }
                  }}
                  aria-pressed={active}
                  className={`min-h-[46px] px-3 py-2 rounded-xl border text-start flex items-center justify-between gap-2 transition-colors ${
                    active
                      ? "bg-emerald-600 border-emerald-600 text-white"
                      : "bg-slate-50 border-slate-200 text-[#0f2942] hover:border-emerald-600"
                  }`}
                >
                  <span className="text-xs sm:text-sm font-bold whitespace-nowrap truncate">
                    {levelCopyLabel(lvl)}
                  </span>
                  {isDone && (
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        active ? "text-white" : "text-emerald-600"
                      }`}
                      aria-label={copy.levelCompletedLabel}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Level Goal + Mode Switch Tabs */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-50 rounded-xl p-3 border border-slate-200">
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-[#0f2942]">
                {levelContent.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                {levelContent.goal}
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Language practice mode"
              className="flex flex-wrap items-center gap-1 p-1 bg-white rounded-xl border border-slate-200 shrink-0"
            >
              {alphabetBasics.length > 0 && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeMode === "alphabets"}
                  onClick={() => setActiveMode("alphabets")}
                  className={`px-3 min-h-[38px] text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                    activeMode === "alphabets"
                      ? "bg-[#0f2942] text-white"
                      : "text-slate-600 hover:text-[#0f2942]"
                  }`}
                >
                  {copy.alphabetsTab}
                </button>
              )}
              <button
                type="button"
                role="tab"
                aria-selected={activeMode === "sentences"}
                onClick={() => setActiveMode("sentences")}
                className={`px-3 min-h-[38px] text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                  activeMode === "sentences"
                    ? "bg-[#0f2942] text-white"
                    : "text-slate-600 hover:text-[#0f2942]"
                }`}
              >
                {copy.dailySentencesTab}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeMode === "quiz"}
                onClick={() => setActiveMode("quiz")}
                className={`px-3 min-h-[38px] text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                  activeMode === "quiz"
                    ? "bg-emerald-600 text-white"
                    : "text-slate-600 hover:text-[#0f2942]"
                }`}
              >
                {copy.speakingQuizTab}
              </button>
            </div>
          </div>

          {activeMode === "alphabets" && alphabetBasics.length > 0 ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs sm:text-sm font-medium text-slate-600">
                  {copy.tapToHearLetter}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveMode("sentences")}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <span>{copy.nextSentencesBtn}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {alphabetBasics.map((item, idx) => {
                  const tileId = `alpha-${activePack.code}-${idx}`;
                  const isPlaying = speakingId === tileId;
                  const speakWord =
                    item.sample.split("(")[0].trim() || item.symbol;

                  return (
                    <button
                      key={tileId}
                      type="button"
                      onClick={() =>
                        handleSpeakPhrase(tileId, speakWord, 0.78)
                      }
                      className={`rounded-xl border p-3.5 text-start flex flex-col justify-between gap-2 min-h-[96px] transition-colors ${
                        isPlaying
                          ? "bg-[#0f2942] border-[#0f2942] text-white"
                          : "bg-slate-50 border-slate-200 text-[#0f2942] hover:border-emerald-600"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 w-full">
                        <span
                          dir={activePack.isRtl ? "rtl" : "ltr"}
                          className="text-xl sm:text-2xl font-bold leading-none"
                        >
                          {item.symbol}
                        </span>
                        <Volume2
                          className={`w-4 h-4 shrink-0 ${
                            isPlaying ? "text-emerald-300" : "text-emerald-700"
                          }`}
                          aria-hidden="true"
                        />
                      </div>
                      <div className="space-y-0.5">
                        <p
                          className={`text-xs font-mono font-semibold ${
                            isPlaying ? "text-emerald-200" : "text-emerald-800"
                          }`}
                        >
                          {item.sound}
                        </p>
                        <p
                          className={`text-xs leading-snug ${
                            isPlaying ? "text-slate-200" : "text-slate-600"
                          }`}
                        >
                          {item.sample}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : activeMode === "sentences" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {phrases.map((phrase) => {
                const isPlayingNormal = speakingId === `${phrase.id}-normal`;
                const isPlayingSlow = speakingId === `${phrase.id}-slow`;
                const isListening = listeningPhraseId === phrase.id;
                const speechEval = speechResults[phrase.id];

                return (
                  <div
                    key={phrase.id}
                    className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <p
                        dir={activePack.isRtl ? "rtl" : "ltr"}
                        className="text-base sm:text-lg font-bold text-[#0f2942] leading-snug"
                      >
                        {phrase.native}
                      </p>
                      <p className="text-xs sm:text-sm font-mono text-emerald-800">
                        {phrase.transliteration}
                      </p>
                      <p className="text-sm font-medium text-slate-800">
                        {getPhraseMeaning(phrase)}
                      </p>
                      <p className="text-xs text-slate-500">
                        {phrase.contextTip}
                      </p>
                    </div>

                    {speechEval && (
                      <p
                        className={`text-xs font-semibold ${
                          speechEval.matched
                            ? "text-emerald-700"
                            : "text-amber-700"
                        }`}
                      >
                        {speechEval.matched
                          ? copy.pronunciationMatched
                          : copy.pronunciationTryAgain}{" "}
                        <span className="font-normal text-slate-600">
                          (“{speechEval.heard}”)
                        </span>
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-200/80">
                      <button
                        type="button"
                        onClick={() =>
                          handleSpeakPhrase(
                            `${phrase.id}-normal`,
                            phrase.native,
                            0.95
                          )
                        }
                        className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                          isPlayingNormal
                            ? "bg-[#0f2942] border-[#0f2942] text-white"
                            : "bg-white border-slate-300 text-[#0f2942] hover:border-emerald-600"
                        }`}
                      >
                        {isPlayingNormal ? (
                          <Square className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>{copy.listenAudioBtn}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleSpeakPhrase(
                            `${phrase.id}-slow`,
                            phrase.native,
                            0.68
                          )
                        }
                        className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                          isPlayingSlow
                            ? "bg-[#0f2942] border-[#0f2942] text-white"
                            : "bg-white border-slate-300 text-slate-700 hover:border-emerald-600"
                        }`}
                      >
                        <Play className="w-3 h-3" aria-hidden="true" />
                        <span>{copy.slowAudioBtn} 0.7x</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStartSpeechCheck(phrase)}
                        className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                          isListening
                            ? "bg-rose-600 border-rose-600 text-white"
                            : "bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100"
                        }`}
                      >
                        {isListening ? (
                          <MicOff className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {isListening
                            ? copy.listeningNowBtn
                            : copy.speakNowBtn}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-5">
              {/* Interactive Speaking Drill */}
              {currentPracticePhrase && (
                <div className="rounded-xl bg-[#0f2942] text-white p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-emerald-300 tabular-nums">
                      {copy.speakNowBtn} · {practicePhraseIndex + 1}/
                      {phrases.length}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {phrases.map((p, idx) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setPracticePhraseIndex(idx)}
                          className={`w-7 h-7 rounded-md text-xs font-bold tabular-nums transition-colors ${
                            idx === practicePhraseIndex
                              ? "bg-emerald-500 text-white"
                              : "bg-white/15 text-slate-200 hover:bg-white/25"
                          }`}
                        >
                          {idx + 1}
                        </button>
                      ))}
                    </div>
                  </div>

                  <p
                    dir={activePack.isRtl ? "rtl" : "ltr"}
                    className="text-lg sm:text-xl font-bold leading-snug"
                  >
                    {currentPracticePhrase.native}
                  </p>
                  <p className="text-xs sm:text-sm font-mono text-emerald-200">
                    {currentPracticePhrase.transliteration}
                  </p>
                  <p className="text-sm text-slate-200">
                    {getPhraseMeaning(currentPracticePhrase)}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        handleSpeakPhrase(
                          `drill-${currentPracticePhrase.id}`,
                          currentPracticePhrase.native,
                          0.85
                        )
                      }
                      className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
                    >
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                      <span>{copy.listenAudioBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleStartSpeechCheck(currentPracticePhrase)
                      }
                      className={`inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        listeningPhraseId === currentPracticePhrase.id
                          ? "bg-rose-600 text-white"
                          : "bg-emerald-600 hover:bg-emerald-500 text-white"
                      }`}
                    >
                      <Mic className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {listeningPhraseId === currentPracticePhrase.id
                          ? copy.listeningNowBtn
                          : copy.speakNowBtn}
                      </span>
                    </button>
                  </div>

                  {speechResults[currentPracticePhrase.id] && (
                    <div className="rounded-lg bg-white/10 px-3 py-2 text-xs sm:text-sm">
                      {speechResults[currentPracticePhrase.id].matched ? (
                        <span className="text-emerald-300 font-semibold">
                          {copy.pronunciationMatched}
                        </span>
                      ) : (
                        <span className="text-amber-200 font-semibold">
                          {copy.pronunciationTryAgain}
                        </span>
                      )}{" "}
                      <span className="text-slate-200">
                        (“{speechResults[currentPracticePhrase.id].heard}”)
                      </span>
                    </div>
                  )}
                </div>
              )}

              {micError && (
                <p className="text-xs sm:text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5">
                  {micError}
                </p>
              )}

              {/* Listening & Meaning Quiz */}
              <div className="space-y-4">
                <h4 className="text-sm sm:text-base font-bold text-[#0f2942]">
                  {copy.checkMeaningQuizTitle}
                </h4>

                <div className="space-y-3">
                  {quizQuestions.map((q, qIdx) => {
                    const chosen = quizAnswers[q.id];
                    const isRight = chosen === q.correctIndex;
                    return (
                      <div
                        key={q.id}
                        className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-bold text-[#0f2942]">
                            {qIdx + 1}. {q.prompt}{" "}
                            <span className="font-mono text-emerald-800">
                              “{q.targetPhrase}”
                            </span>
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              handleSpeakPhrase(
                                `quiz-${q.id}`,
                                q.targetPhrase,
                                0.9
                              )
                            }
                            className="inline-flex items-center gap-1 min-h-[36px] px-3 py-1 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-[#0f2942] hover:border-emerald-600 whitespace-nowrap shrink-0"
                          >
                            <Volume2
                              className="w-3.5 h-3.5"
                              aria-hidden="true"
                            />
                            <span>{copy.playQuestionAudioBtn}</span>
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {(q.options ?? []).map((opt, oIdx) => {
                            const selected = chosen === oIdx;
                            let style =
                              "bg-white border-slate-200 text-slate-800 hover:border-emerald-600";
                            if (quizSubmitted) {
                              if (oIdx === q.correctIndex) {
                                style =
                                  "bg-emerald-50 border-emerald-600 text-emerald-950 font-semibold";
                              } else if (selected) {
                                style =
                                  "bg-rose-50 border-rose-500 text-rose-900";
                              }
                            } else if (selected) {
                              style =
                                "bg-[#0f2942] border-[#0f2942] text-white font-semibold";
                            }

                            return (
                              <button
                                key={`${q.id}-${oIdx}`}
                                type="button"
                                disabled={quizSubmitted}
                                onClick={() =>
                                  setQuizAnswers((prev) => ({
                                    ...prev,
                                    [q.id]: oIdx,
                                  }))
                                }
                                className={`min-h-[42px] px-3 py-2 rounded-lg border text-start text-xs sm:text-sm transition-colors ${style}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>

                        {quizSubmitted && (
                          <p
                            className={`text-xs font-semibold ${
                              isRight ? "text-emerald-700" : "text-rose-700"
                            }`}
                          >
                            {isRight ? copy.correctLabel : copy.incorrectLabel}{" "}
                            · {q.transliteration}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  {!quizSubmitted ? (
                    <button
                      type="button"
                      onClick={() => {
                        setQuizSubmitted(true);
                        const score = quizQuestions.filter(
                          (q) => quizAnswers[q.id] === q.correctIndex
                        ).length;
                        if (score >= 2) {
                          handleMarkLevelComplete();
                        }
                      }}
                      disabled={
                        Object.keys(quizAnswers).length < quizQuestions.length
                      }
                      className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:text-slate-600 text-white text-sm font-semibold whitespace-nowrap shrink-0"
                    >
                      {copy.submitQuizBtn}
                    </button>
                  ) : (
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-sm font-bold text-[#0f2942] tabular-nums">
                        {copy.quizScoreLabel}: {correctQuizCount}/
                        {quizQuestions.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setQuizAnswers({});
                          setQuizSubmitted(false);
                        }}
                        className="min-h-[40px] px-4 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-[#0f2942]"
                      >
                        {copy.retakeQuizBtn}
                      </button>
                    </div>
                  )}

                  {!completedLevels.includes(selectedLevel) && (
                    <button
                      type="button"
                      onClick={handleMarkLevelComplete}
                      className="min-h-[40px] px-4 py-1.5 rounded-xl border border-emerald-600 text-emerald-700 hover:bg-emerald-50 text-xs font-semibold whitespace-nowrap shrink-0"
                    >
                      {copy.markLevelDoneBtn}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
