import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  Loader2,
  Mic,
  MicOff,
  MonitorPlay,
  RotateCcw,
  Send,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  BlackboardSlide,
  Language,
  TutorMessage,
} from "../types/education";
import { getStarterQuestions, getUiCopy } from "../data/translations";
import { getWorldLanguage } from "../data/languages";
import { speakText, stopSpeaking } from "../utils/speech";
import { buildOfflineBlackboardFromText } from "../utils/blackboardBuilder";
import { searchUploadedBookAnswer } from "../utils/bookParser";
import {
  checkClientCooldown,
  hasSuspiciousPayload,
  sanitizeTextInput,
  sanitizeTutorOutput,
} from "../utils/security";
import { askTutorClient, generateBlackboardClient } from "../utils/aiClient";

const VisualBlackboard = lazy(() =>
  import("./VisualBlackboard").then((m) => ({ default: m.VisualBlackboard }))
);

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionResultEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionResultEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface WindowWithSpeech extends Window {
  SpeechRecognition?: new () => SpeechRecognitionInstance;
  webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
}

interface AiTutorViewProps {
  language: Language;
  messages: TutorMessage[];
  onMessagesChange: (messages: TutorMessage[]) => void;
  lessonContext: string | null;
  bookContext?: { title: string; content: string } | null;
  autoExplainRequest: { id: number; prompt: string } | null;
  onClearAutoExplain: () => void;
  onClearContext: () => void;
  onClearBookContext?: () => void;
}

export function AiTutorView({
  language,
  messages,
  onMessagesChange,
  lessonContext,
  bookContext,
  autoExplainRequest,
  onClearAutoExplain,
  onClearContext,
  onClearBookContext,
}: AiTutorViewProps) {
  const copy = getUiCopy(language);
  const langMeta = getWorldLanguage(language);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [voiceLang, setVoiceLang] = useState<string>(langMeta.speechCode);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);

  const [boardLoading, setBoardLoading] = useState(false);
  const [activeBoard, setActiveBoard] = useState<{
    topic: string;
    slides: BlackboardSlide[];
  } | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const lastHandledExplainId = useRef<number | null>(null);

  useEffect(() => {
    setVoiceLang(langMeta.speechCode);
  }, [langMeta.speechCode]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, loading]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      stopSpeaking();
    };
  }, []);

  const askTutor = async (questionText: string) => {
    if (loading) return;
    if (hasSuspiciousPayload(questionText)) {
      setErrorMsg(copy.unsafeInputWarning);
      return;
    }

    const trimmed = sanitizeTextInput(questionText, 400);
    if (!trimmed) {
      setErrorMsg(copy.unsafeInputWarning);
      return;
    }

    const cooldown = checkClientCooldown("ai_tutor", 2500, 10);
    if (!cooldown.allowed) {
      setErrorMsg(`${copy.rateLimitWaitMsg} (${cooldown.waitSeconds}s)`);
      return;
    }

    setErrorMsg(null);
    const userMsg: TutorMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    const nextMessages = [...messages, userMsg];
    onMessagesChange(nextMessages);
    setInput("");

    // Offline uploaded-book Q&A fallback when student has no internet
    if (
      bookContext &&
      typeof navigator !== "undefined" &&
      !navigator.onLine
    ) {
      const offlineAns = searchUploadedBookAnswer(
        bookContext.title,
        bookContext.content,
        trimmed
      );
      const aiMsg: TutorMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        text: sanitizeTutorOutput(offlineAns, 2500),
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      onMessagesChange([...nextMessages, aiMsg]);
      return;
    }

    setLoading(true);
    setStreamingText("");

    try {
      const result = await askTutorClient({
        question: trimmed,
        language,
        languageName: langMeta.name,
        nativeLanguageName: langMeta.nativeName,
        lessonContext: lessonContext
          ? sanitizeTextInput(lessonContext, 160)
          : undefined,
        bookExcerpt: bookContext
          ? sanitizeTutorOutput(bookContext.content, 3200)
          : undefined,
        history: nextMessages.slice(-6).map((m) => ({
          role: m.role,
          text: sanitizeTutorOutput(m.text, 350),
        })),
        fallbackError: copy.apiNetworkFriendlyError,
        onChunk: (partial) => setStreamingText(partial),
      });

      if (!result.ok || !result.answer) {
        throw new Error(result.error || copy.apiNetworkFriendlyError);
      }

      const safeAnswer = sanitizeTutorOutput(result.answer, 2500);
      const aiMsg: TutorMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        text: safeAnswer,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      onMessagesChange([...nextMessages, aiMsg]);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : copy.apiNetworkFriendlyError
      );
    } finally {
      setStreamingText("");
      setLoading(false);
    }
  };

  const openVisualBlackboard = async (
    topicText: string,
    contextText?: string
  ) => {
    const cleanTopic =
      sanitizeTextInput(topicText, 120) ||
      sanitizeTextInput(lessonContext ?? "", 120) ||
      sanitizeTextInput(messages[messages.length - 1]?.text ?? "", 80) ||
      "Step-by-Step Study Concept";

    if (boardLoading) return;
    setErrorMsg(null);

    const safeContext = contextText
      ? sanitizeTextInput(contextText, 600)
      : bookContext
        ? sanitizeTutorOutput(bookContext.content, 600)
        : undefined;

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      const offlineSlides = buildOfflineBlackboardFromText(
        cleanTopic,
        safeContext || cleanTopic
      );
      setActiveBoard({ topic: cleanTopic, slides: offlineSlides });
      return;
    }

    const cooldown = checkClientCooldown("ai_board", 3000, 8);
    if (!cooldown.allowed) {
      const fallbackSlides = buildOfflineBlackboardFromText(
        cleanTopic,
        safeContext || cleanTopic
      );
      setActiveBoard({ topic: cleanTopic, slides: fallbackSlides });
      return;
    }

    setBoardLoading(true);
    try {
      const result = await generateBlackboardClient({
        topic: cleanTopic,
        contextText: safeContext,
        language,
        languageName: langMeta.name,
        nativeLanguageName: langMeta.nativeName,
        fallbackError: copy.apiNetworkFriendlyError,
      });
      if (!result.ok || !result.slides?.length) {
        throw new Error(result.error || copy.apiNetworkFriendlyError);
      }
      setActiveBoard({ topic: cleanTopic, slides: result.slides });
    } catch {
      const fallbackSlides = buildOfflineBlackboardFromText(
        cleanTopic,
        safeContext || cleanTopic
      );
      setActiveBoard({ topic: cleanTopic, slides: fallbackSlides });
    } finally {
      setBoardLoading(false);
    }
  };

  useEffect(() => {
    if (
      autoExplainRequest &&
      autoExplainRequest.id !== lastHandledExplainId.current
    ) {
      lastHandledExplainId.current = autoExplainRequest.id;
      void askTutor(autoExplainRequest.prompt);
      onClearAutoExplain();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoExplainRequest]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void askTutor(input);
  };

  const toggleVoiceInput = () => {
    if (listening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore stop errors
      }
      setListening(false);
      return;
    }

    if (typeof window === "undefined") {
      setErrorMsg(copy.tutorVoiceUnsupported);
      return;
    }

    const win = window as WindowWithSpeech;
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setErrorMsg(copy.tutorVoiceUnsupported);
      return;
    }

    setErrorMsg(null);
    const recognition = new SpeechRec();
    recognition.lang = voiceLang;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript ?? "";
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
      setListening(false);
    };

    recognition.onerror = () => {
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    try {
      recognitionRef.current = recognition;
      setListening(true);
      recognition.start();
    } catch {
      setListening(false);
      setErrorMsg(copy.tutorVoiceUnsupported);
    }
  };

  const toggleReadAloud = (msg: TutorMessage) => {
    if (speakingMsgId === msg.id) {
      stopSpeaking();
      setSpeakingMsgId(null);
      return;
    }

    const started = speakText(
      msg.text,
      langMeta.speechCode,
      () => setSpeakingMsgId(null),
      0.95,
      langMeta.fallbackSpeechCode
    );
    if (started) {
      setSpeakingMsgId(msg.id);
    }
  };

  const handleClearChat = () => {
    stopSpeaking();
    setSpeakingMsgId(null);
    setErrorMsg(null);
    setActiveBoard(null);
    onMessagesChange([]);
  };

  const starterQuestions = getStarterQuestions(language, langMeta.name);

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-4">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0f2942]">
            {copy.tutorTitle}
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            {copy.tutorSubtitle} ({langMeta.name})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={boardLoading}
            onClick={() =>
              void openVisualBlackboard(
                input.trim() ||
                  lessonContext ||
                  messages[messages.length - 1]?.text.slice(0, 70) ||
                  starterQuestions[0],
                messages[messages.length - 1]?.text
              )
            }
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#0d261f] hover:bg-[#143a2f] text-amber-200 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
          >
            {boardLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <MonitorPlay className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{copy.practicalBoardBtn}</span>
          </button>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleClearChat}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{copy.tutorClearChat}</span>
            </button>
          )}
        </div>
      </header>

      {boardLoading && (
        <div className="rounded-2xl bg-[#0d261f] text-emerald-200 p-5 text-sm flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          <span>{copy.generatingBoardMsg}</span>
        </div>
      )}

      {activeBoard && (
        <Suspense
          fallback={
            <div className="rounded-2xl bg-[#0d261f] text-emerald-200 p-6 text-center text-sm">
              {copy.generatingBoardMsg}
            </div>
          }
        >
          <VisualBlackboard
            language={language}
            slides={activeBoard.slides}
            topicTitle={activeBoard.topic}
            onClose={() => setActiveBoard(null)}
          />
        </Suspense>
      )}

      {bookContext && (
        <div className="rounded-xl bg-[#0f2942] text-white px-4 py-3 space-y-2 text-xs sm:text-sm">
          <div className="flex items-center justify-between gap-3">
            <span className="truncate font-semibold text-emerald-300">
              {copy.govtBookSavedListTitle}: {bookContext.title}
            </span>
            {onClearBookContext && (
              <button
                type="button"
                onClick={onClearBookContext}
                className="inline-flex items-center gap-1 font-semibold text-slate-200 hover:text-white whitespace-nowrap shrink-0 min-h-[32px] px-2"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.tutorClearContext}</span>
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() =>
                void askTutor(
                  `Summarize key chapters and important exam questions from "${bookContext.title}".`
                )
              }
              className="min-h-[34px] px-3 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors"
            >
              {copy.tutorQuickExplainAction}
            </button>
            <button
              type="button"
              disabled={boardLoading}
              onClick={() =>
                void openVisualBlackboard(
                  bookContext.title,
                  bookContext.content.slice(0, 600)
                )
              }
              className="min-h-[34px] px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
            >
              {copy.practicalBoardBtn}
            </button>
          </div>
        </div>
      )}

      {lessonContext && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 space-y-2 text-xs sm:text-sm text-emerald-950">
          <div className="flex items-center justify-between gap-3">
            <span className="truncate">
              <strong className="me-1">{copy.tutorContextBanner}</strong>
              {lessonContext}
            </span>
            <button
              type="button"
              onClick={onClearContext}
              className="inline-flex items-center gap-1 font-semibold text-emerald-800 hover:text-emerald-950 whitespace-nowrap shrink-0 min-h-[32px] px-2"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{copy.tutorClearContext}</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() =>
                void askTutor(
                  `${copy.tutorQuickExplainAction}: ${lessonContext}`
                )
              }
              className="min-h-[34px] px-3 py-1 rounded-lg bg-white border border-emerald-300 text-emerald-900 text-xs font-semibold hover:bg-emerald-100 transition-colors"
            >
              {copy.tutorQuickExplainAction}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() =>
                void askTutor(
                  `${copy.tutorQuickExampleAction}: ${lessonContext}`
                )
              }
              className="min-h-[34px] px-3 py-1 rounded-lg bg-white border border-emerald-300 text-emerald-900 text-xs font-semibold hover:bg-emerald-100 transition-colors"
            >
              {copy.tutorQuickExampleAction}
            </button>
          </div>
        </div>
      )}

      {/* Conversation Area */}
      <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 sm:p-5 min-h-[280px] max-h-[48vh] overflow-y-auto space-y-4">
        {messages.length === 0 ? (
          <div className="space-y-4 py-2">
            <p className="text-xs font-bold text-slate-500">
              {copy.tutorStarterTitle}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {starterQuestions.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => void askTutor(q)}
                  className="text-start rounded-xl bg-white border border-slate-200 hover:border-emerald-600 p-3.5 text-sm font-medium text-[#0f2942] leading-snug transition-colors min-h-[48px]"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.role === "user" ? "items-end" : "items-start"
              }`}
            >
              <div
                className={`max-w-[92%] sm:max-w-[84%] rounded-2xl px-4 py-3 text-sm sm:text-base leading-relaxed whitespace-pre-line ${
                  msg.role === "user"
                    ? "bg-[#0f2942] text-white"
                    : "bg-white border border-slate-200 text-slate-900"
                }`}
              >
                <p>{msg.text}</p>
                <div
                  className={`flex flex-wrap items-center justify-between gap-2 mt-2 pt-1.5 border-t text-[11px] ${
                    msg.role === "user"
                      ? "border-white/15 text-slate-300"
                      : "border-slate-100 text-slate-500"
                  }`}
                >
                  <span className="tabular-nums">{msg.timestamp}</span>
                  {msg.role === "assistant" && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleReadAloud(msg)}
                        className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:text-emerald-900 min-h-[32px] px-2 rounded-lg bg-emerald-50"
                      >
                        {speakingMsgId === msg.id ? (
                          <>
                            <VolumeX
                              className="w-3.5 h-3.5"
                              aria-hidden="true"
                            />
                            <span>{copy.tutorStopReading}</span>
                          </>
                        ) : (
                          <>
                            <Volume2
                              className="w-3.5 h-3.5"
                              aria-hidden="true"
                            />
                            <span>{copy.tutorReadAloud}</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={boardLoading}
                        onClick={() =>
                          void openVisualBlackboard(
                            lessonContext || msg.text.slice(0, 60),
                            msg.text
                          )
                        }
                        className="inline-flex items-center gap-1 font-semibold text-[#0d261f] hover:bg-amber-200 min-h-[32px] px-2 rounded-lg bg-amber-100"
                      >
                        <MonitorPlay
                          className="w-3.5 h-3.5"
                          aria-hidden="true"
                        />
                        <span>{copy.practicalBoardBtn}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}

        {loading && (
          <div className="flex items-start">
            {streamingText ? (
              <div className="max-w-[92%] sm:max-w-[84%] rounded-2xl bg-white border border-emerald-200 px-4 py-3 text-sm sm:text-base text-slate-900 leading-relaxed whitespace-pre-line">
                <p>{streamingText}</p>
                <span className="inline-block mt-1 text-[11px] font-semibold text-emerald-700 animate-pulse">
                  {copy.tutorThinking}
                </span>
              </div>
            ) : (
              <div className="w-full max-w-[80%] rounded-2xl bg-white border border-slate-200 px-4 py-3 space-y-2">
                <p className="text-xs font-semibold text-emerald-700 animate-pulse">
                  {copy.tutorThinking}
                </p>
                <div className="h-3 w-4/5 rounded bg-slate-200 animate-pulse" />
                <div className="h-3 w-3/5 rounded bg-slate-100 animate-pulse" />
              </div>
            )}
          </div>
        )}

        <div ref={endRef} />
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 border border-rose-300 px-4 py-3 text-sm text-rose-900"
        >
          {errorMsg}
        </div>
      )}

      {/* Voice Language Selector + Input Bar */}
      <form onSubmit={handleFormSubmit} className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-600 font-medium">
              {copy.tutorVoiceLangLabel}
            </span>
            <div
              role="group"
              aria-label="Voice input language"
              dir="ltr"
              className="inline-flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200"
            >
              <button
                type="button"
                onClick={() => setVoiceLang(langMeta.speechCode)}
                className={`px-2.5 min-h-[30px] rounded-md font-semibold transition-colors ${
                  voiceLang === langMeta.speechCode
                    ? "bg-white text-[#0f2942] border border-slate-200"
                    : "text-slate-600"
                }`}
              >
                {langMeta.name}
              </button>
              {langMeta.speechCode !== "ur-PK" && (
                <button
                  type="button"
                  onClick={() => setVoiceLang("ur-PK")}
                  className={`px-2.5 min-h-[30px] rounded-md font-semibold transition-colors ${
                    voiceLang === "ur-PK"
                      ? "bg-white text-[#0f2942] border border-slate-200"
                      : "text-slate-600"
                  }`}
                >
                  اردو
                </button>
              )}
              {langMeta.speechCode !== "en-US" && (
                <button
                  type="button"
                  onClick={() => setVoiceLang("en-US")}
                  className={`px-2.5 min-h-[30px] rounded-md font-semibold transition-colors ${
                    voiceLang === "en-US"
                      ? "bg-white text-[#0f2942] border border-slate-200"
                      : "text-slate-600"
                  }`}
                >
                  English
                </button>
              )}
            </div>
          </div>
          {listening && (
            <span className="font-semibold text-emerald-700">
              {copy.tutorListening}
            </span>
          )}
        </div>

        <div className="flex items-stretch gap-2">
          <button
            type="button"
            onClick={toggleVoiceInput}
            aria-label={listening ? copy.tutorVoiceStop : copy.tutorVoiceStart}
            title={listening ? copy.tutorVoiceStop : copy.tutorVoiceStart}
            className={`min-h-[48px] min-w-[48px] px-3 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
              listening
                ? "bg-rose-600 border-rose-600 text-white"
                : "bg-white border-slate-300 text-[#0f2942] hover:border-emerald-600"
            }`}
          >
            {listening ? (
              <MicOff className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Mic className="w-5 h-5" aria-hidden="true" />
            )}
          </button>

          <input
            type="text"
            maxLength={400}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={copy.tutorPlaceholder}
            aria-label={copy.tutorPlaceholder}
            className="flex-1 min-w-0 min-h-[48px] px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-base text-slate-900 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
          />

          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="min-h-[48px] px-4 sm:px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-500 text-white font-semibold text-sm inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">{copy.tutorSendBtn}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
