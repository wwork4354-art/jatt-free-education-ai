import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cpu,
  FileUp,
  GraduationCap,
  Loader2,
  Mic,
  MicOff,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  CategoryId,
  CategoryMeta,
  Course,
  EducationLevel,
  Language,
  Lesson,
  UploadedBookRecord,
} from "../types/education";
import { CATEGORIES, COURSES } from "../data/curriculum";
import {
  BOARD_SYLLABUS_EXAMPLES,
  COURSE_SEARCH_EXAMPLES,
  EDUCATION_LEVEL_OPTIONS,
  getUiCopy,
} from "../data/translations";
import { getWorldLanguage } from "../data/languages";
import { GirlsVocationalSkillCard } from "../data/girlsVocational";
import { getText } from "../utils/localize";
import { hasSuspiciousPayload, sanitizeTextInput } from "../utils/security";
import { useLiteRamMode } from "../hooks/usePwaAndDevice";

const LearnLanguageSection = lazy(() =>
  import("./LearnLanguageSection").then((m) => ({
    default: m.LearnLanguageSection,
  }))
);
const GirlsVocationalSection = lazy(() =>
  import("./GirlsVocationalSection").then((m) => ({
    default: m.GirlsVocationalSection,
  }))
);
const GovtSyllabusSection = lazy(() =>
  import("./GovtSyllabusSection").then((m) => ({
    default: m.GovtSyllabusSection,
  }))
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

interface HomeViewProps {
  language: Language;
  selectedCategory: CategoryId | "all";
  onSelectCategory: (cat: CategoryId | "all") => void;
  selectedLevel: EducationLevel;
  onSelectLevel: (level: EducationLevel) => void;
  generatedCourses: Course[];
  onGenerateCourse: (topic: string, level: EducationLevel) => Promise<void>;
  onDeleteGeneratedCourse: (courseId: string) => void;
  isGeneratingCourse: boolean;
  generationError: string | null;
  onOpenLesson: (course: Course, lesson: Lesson) => void;
  onOpenVocationalSkill: (skill: GirlsVocationalSkillCard) => Promise<void>;
  loadingSkillId: string | null;
  onOpenTutor: () => void;
  savedLessonIds: Set<string>;
  quizScores: Record<string, number>;
  uploadedBooks: UploadedBookRecord[];
  isProcessingBook: boolean;
  bookError: string | null;
  onSubmitBook: (payload: {
    title: string;
    educationLevel: Exclude<EducationLevel, "all">;
    content: string;
    sourceType: "file" | "pasted";
    fileName?: string;
  }) => Promise<void>;
  onOpenBookCourse: (book: UploadedBookRecord) => void;
  onAskTutorAboutBook: (book: UploadedBookRecord) => void;
  onDeleteBook: (bookId: string) => void;
}

function CategoryArt({ category }: { category: CategoryMeta }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return (
      <div className="w-full h-36 sm:h-40 bg-slate-100 flex items-center justify-center border-b border-slate-200">
        <GraduationCap
          className="w-10 h-10 text-[#0f2942]"
          aria-hidden="true"
        />
      </div>
    );
  }

  return (
    <div className="w-full h-36 sm:h-40 bg-slate-50 overflow-hidden border-b border-slate-200">
      <img
        src={category.imagePath}
        alt={category.title.en}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
}

export function HomeView({
  language,
  selectedCategory,
  onSelectCategory,
  selectedLevel,
  onSelectLevel,
  generatedCourses,
  onGenerateCourse,
  onDeleteGeneratedCourse,
  isGeneratingCourse,
  generationError,
  onOpenLesson,
  onOpenVocationalSkill,
  loadingSkillId,
  onOpenTutor,
  savedLessonIds,
  quizScores,
  uploadedBooks,
  isProcessingBook,
  bookError,
  onSubmitBook,
  onOpenBookCourse,
  onAskTutorAboutBook,
  onDeleteBook,
}: HomeViewProps) {
  const copy = getUiCopy(language);
  const langMeta = getWorldLanguage(language);
  const isRtl = Boolean(langMeta.isRtl);
  const { deviceMemoryGb } = useLiteRamMode();

  const [topicInput, setTopicInput] = useState("");
  const [debouncedTopic, setDebouncedTopic] = useState("");
  const [inputWarning, setInputWarning] = useState<string | null>(null);
  const [isListeningVoice, setIsListeningVoice] = useState(false);
  const [isBookUploaderOpen, setIsBookUploaderOpen] = useState(false);
  const [gradeFilter, setGradeFilter] = useState<
    "all" | "1-5" | "6-8" | "9-10"
  >("all");
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setDebouncedTopic(topicInput.trim().toLowerCase());
    }, 180);
    return () => window.clearTimeout(id);
  }, [topicInput]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore cleanup stop errors
      }
    };
  }, []);

  const handleToggleVoiceSearch = () => {
    if (isGeneratingCourse) return;

    if (isListeningVoice) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore stop errors
      }
      setIsListeningVoice(false);
      return;
    }

    if (typeof window === "undefined") {
      setInputWarning(copy.tutorVoiceUnsupported);
      return;
    }

    const speechWin = window as unknown as WindowWithSpeech;
    const SpeechRec =
      speechWin.SpeechRecognition ?? speechWin.webkitSpeechRecognition;

    if (!SpeechRec) {
      setInputWarning(copy.tutorVoiceUnsupported);
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = langMeta.speechCode || "en-US";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? "";
        setIsListeningVoice(false);
        if (!transcript) return;
        if (hasSuspiciousPayload(transcript)) {
          setInputWarning(copy.unsafeInputWarning);
          return;
        }
        const clean = sanitizeTextInput(transcript, 140);
        if (!clean) {
          setInputWarning(copy.unsafeInputWarning);
          return;
        }
        setInputWarning(null);
        setTopicInput(clean);
        void onGenerateCourse(clean, selectedLevel).then(() => {
          setTopicInput("");
        });
      };

      recognition.onerror = () => {
        setIsListeningVoice(false);
      };

      recognition.onend = () => {
        setIsListeningVoice(false);
      };

      recognitionRef.current = recognition;
      setInputWarning(null);
      setIsListeningVoice(true);
      recognition.start();
    } catch {
      setIsListeningVoice(false);
      setInputWarning(copy.tutorVoiceUnsupported);
    }
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isGeneratingCourse) return;
    if (hasSuspiciousPayload(topicInput)) {
      setInputWarning(copy.unsafeInputWarning);
      return;
    }
    const clean = sanitizeTextInput(topicInput, 140);
    if (!clean) {
      setInputWarning(copy.unsafeInputWarning);
      return;
    }
    setInputWarning(null);
    await onGenerateCourse(clean, selectedLevel);
    setTopicInput("");
  };

  const handleQuickTopic = async (topic: string) => {
    if (isGeneratingCourse) return;
    const clean = sanitizeTextInput(topic, 140);
    if (!clean) return;
    setInputWarning(null);
    setTopicInput(clean);
    await onGenerateCourse(clean, selectedLevel);
    setTopicInput("");
  };

  const filteredGenerated = generatedCourses.filter((course) => {
    if (selectedLevel !== "all" && course.educationLevel !== selectedLevel) {
      return false;
    }
    if (debouncedTopic.length >= 2) {
      const hay = `${course.title.en} ${getText(course.title, language)} ${getText(course.subjectTag, language)}`.toLowerCase();
      if (!hay.includes(debouncedTopic)) {
        return false;
      }
    }
    return true;
  });

  const filteredCurated = COURSES.filter((course) => {
    if (selectedCategory !== "all" && course.categoryId !== selectedCategory) {
      return false;
    }
    if (selectedLevel !== "all" && course.educationLevel !== selectedLevel) {
      return false;
    }
    if (
      selectedCategory === "school" &&
      gradeFilter !== "all" &&
      course.gradeBand !== gradeFilter
    ) {
      return false;
    }
    return true;
  });

  const activeCategoryMeta =
    selectedCategory === "all"
      ? null
      : CATEGORIES.find((c) => c.id === selectedCategory) ?? null;

  const ChevronIcon = isRtl ? ChevronLeft : ChevronRight;
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const renderCourseCard = (course: Course) => {
    let lastModule = "";

    return (
      <article
        key={course.id}
        className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col justify-between gap-4"
      >
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-semibold text-emerald-700">
              {getText(course.subjectTag, language)}
              {course.isAiGenerated && (
                <span className="text-slate-500 font-normal">
                  {" "}
                  · {copy.aiGeneratedTag}
                </span>
              )}
            </p>
            {course.isAiGenerated && (
              <button
                type="button"
                onClick={() => onDeleteGeneratedCourse(course.id)}
                aria-label={copy.deleteCourseLabel}
                title={copy.deleteCourseLabel}
                className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
          <h3 className="text-lg font-bold text-[#0f2942]">
            {getText(course.title, language)}
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            {getText(course.description, language)}
          </p>
        </div>

        <div className="divide-y divide-slate-100 border-t border-slate-100">
          {course.lessons.map((lesson) => {
            const isSaved = savedLessonIds.has(lesson.id);
            const bestScore = quizScores[lesson.id];
            const passed = typeof bestScore === "number" && bestScore >= 60;
            const modTitle = lesson.moduleTitle
              ? getText(lesson.moduleTitle, language)
              : "";
            const showModuleHeader = modTitle && modTitle !== lastModule;
            if (modTitle) lastModule = modTitle;

            return (
              <div key={lesson.id}>
                {showModuleHeader && (
                  <p className="pt-3 pb-1 text-xs font-bold text-slate-500">
                    {modTitle}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => onOpenLesson(course, lesson)}
                  className="w-full py-3 min-h-[56px] flex items-center justify-between gap-3 text-start hover:bg-slate-50 rounded-lg px-2 -mx-2 transition-colors focus-visible:outline-2 focus-visible:outline-emerald-600"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-lg bg-slate-100 text-[#0f2942] flex items-center justify-center shrink-0 mt-0.5">
                      <BookOpen className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm sm:text-base font-semibold text-[#0f2942] leading-snug">
                        {lesson.order}. {getText(lesson.title, language)}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 mt-1">
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          {lesson.durationMin} {copy.minutesShort}
                        </span>
                        {isSaved && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                              <BookmarkCheck
                                className="w-3.5 h-3.5"
                                aria-hidden="true"
                              />
                              {copy.savedOfflineBtn}
                            </span>
                          </>
                        )}
                        {passed && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 text-[#0f2942] font-semibold tabular-nums">
                              <CheckCircle2
                                className="w-3.5 h-3.5 text-emerald-600"
                                aria-hidden="true"
                              />
                              {bestScore}% {copy.passedBadge}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <ChevronIcon
                    className="w-4 h-4 text-slate-400 shrink-0"
                    aria-hidden="true"
                  />
                </button>
              </div>
            );
          })}
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-8">
      {selectedCategory === "all" ? (
        <>
          <section className="rounded-2xl bg-[#0f2942] text-white p-6 sm:p-8 space-y-5">
            <div className="max-w-2xl space-y-2.5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-medium text-emerald-300">
                <span>
                  {copy.dataSaverHint} · {langMeta.name}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-amber-200">
                  <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
                  {copy.liteBoostLabel}
                  {deviceMemoryGb ? ` (${deviceMemoryGb}GB)` : ""}
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-balance leading-snug">
                {copy.heroHeading}
              </h1>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                {copy.heroSubheading}
              </p>
            </div>

            <form
              onSubmit={handleSearchSubmit}
              className="rounded-2xl bg-white p-3 sm:p-4 text-slate-900 space-y-3"
            >
              <label
                htmlFor="universal-course-search"
                className="block text-sm font-bold text-[#0f2942]"
              >
                {copy.searchCourseHeading}
              </label>

              <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
                <div className="relative flex-1 min-w-0 flex items-center">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="universal-course-search"
                    type="text"
                    maxLength={140}
                    value={topicInput}
                    onChange={(e) => {
                      setTopicInput(e.target.value);
                      if (inputWarning) setInputWarning(null);
                    }}
                    placeholder={copy.searchCoursePlaceholder}
                    className="w-full min-h-[48px] ps-10 pe-14 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm sm:text-base text-slate-900 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
                  />
                  <button
                    type="button"
                    disabled={isGeneratingCourse}
                    onClick={handleToggleVoiceSearch}
                    aria-label={
                      isListeningVoice
                        ? copy.voiceSearchListening
                        : copy.voiceSearchBtn
                    }
                    title={
                      isListeningVoice
                        ? copy.voiceSearchListening
                        : `${copy.voiceSearchBtn} (${langMeta.nativeName})`
                    }
                    className={`absolute end-1.5 top-1/2 -translate-y-1/2 min-h-[38px] min-w-[38px] px-2.5 rounded-lg inline-flex items-center justify-center gap-1 text-xs font-semibold transition-colors ${
                      isListeningVoice
                        ? "bg-rose-600 text-white animate-pulse"
                        : "bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
                    }`}
                  >
                    {isListeningVoice ? (
                      <MicOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Mic className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={!topicInput.trim() || isGeneratingCourse}
                  className="min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:text-slate-600 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors"
                >
                  {isGeneratingCourse ? (
                    <>
                      <Loader2
                        className="w-4 h-4 animate-spin"
                        aria-hidden="true"
                      />
                      <span>{copy.generatingCourseBtn}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" aria-hidden="true" />
                      <span>{copy.generateCourseBtn}</span>
                    </>
                  )}
                </button>
              </div>

              {isListeningVoice && (
                <div
                  role="status"
                  className="flex items-center justify-between gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-800"
                >
                  <span className="inline-flex items-center gap-2">
                    <Mic className="w-4 h-4 animate-pulse" aria-hidden="true" />
                    <span>
                      {copy.voiceSearchListening} · {langMeta.nativeName}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={handleToggleVoiceSearch}
                    className="px-2.5 py-1 rounded-lg bg-white border border-rose-300 text-rose-800 hover:bg-rose-100"
                  >
                    {copy.voiceTeacherStopBtn}
                  </button>
                </div>
              )}

              <div
                role="group"
                aria-label="Education level filter"
                className="flex items-center gap-1.5 overflow-x-auto pb-1"
              >
                {EDUCATION_LEVEL_OPTIONS.map((lvl) => {
                  const active = selectedLevel === lvl.id;
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => onSelectLevel(lvl.id)}
                      className={`px-3 min-h-[38px] text-xs font-semibold rounded-lg border whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? "bg-[#0f2942] border-[#0f2942] text-white"
                          : "bg-slate-50 border-slate-200 text-slate-700 hover:border-[#0f2942]"
                      }`}
                    >
                      {copy[lvl.copyKey]}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2 pt-1">
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="font-bold text-[#0f2942]">
                    {copy.pakBoardQuickHeading}:
                  </span>
                  {[
                    {
                      label: "1st Year (11th) English Ch 1: Button, Button",
                      topic: "11th class English chapter 1 Button Button",
                    },
                    {
                      label: "Class 9 Physics (Punjab)",
                      topic: "Punjab Board Class 9 Physics",
                    },
                    {
                      label: "Class 10 English (Punjab)",
                      topic: "Class 10 English Punjab Board",
                    },
                    {
                      label: "2nd Year (12th) English",
                      topic: "2nd Year English Punjab Board",
                    },
                    {
                      label: "Class 7 Urdu Book",
                      topic: "7th Class Urdu Book",
                    },
                  ].map((item) => (
                    <button
                      key={item.topic}
                      type="button"
                      disabled={isGeneratingCourse}
                      onClick={() => void handleQuickTopic(item.topic)}
                      className="min-h-[34px] px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="font-semibold text-slate-600">
                    {copy.boardQuickChipsLabel}
                  </span>
                  {BOARD_SYLLABUS_EXAMPLES.map((boardTopic) => (
                    <button
                      key={boardTopic}
                      type="button"
                      disabled={isGeneratingCourse}
                      onClick={() => void handleQuickTopic(boardTopic)}
                      className="min-h-[34px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-100 border border-slate-200 hover:border-emerald-300 text-[#0f2942] font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      {boardTopic}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs">
                <span className="font-semibold text-slate-500">
                  {copy.suggestedTopicsLabel}
                </span>
                {COURSE_SEARCH_EXAMPLES.map((example) => (
                  <button
                    key={example}
                    type="button"
                    disabled={isGeneratingCourse}
                    onClick={() => void handleQuickTopic(example)}
                    className="min-h-[34px] px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </form>

            {(inputWarning || generationError) && (
              <div
                role="alert"
                className="rounded-xl bg-rose-50 border border-rose-300 px-4 py-3 text-sm text-rose-950"
              >
                {inputWarning || generationError}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenTutor}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white"
              >
                {copy.explainToMeBtn}
              </button>

              <button
                type="button"
                onClick={() => {
                  const nextOpen = !isBookUploaderOpen;
                  setIsBookUploaderOpen(nextOpen);
                  if (nextOpen && typeof window !== "undefined") {
                    window.setTimeout(() => {
                      if (typeof document !== "undefined") {
                        document
                          .getElementById("govt-syllabus-section")
                          ?.scrollIntoView({ behavior: "smooth" });
                      }
                    }, 60);
                  }
                }}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-100 font-medium text-xs border border-white/20 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white"
              >
                <FileUp className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.govtBookOpenBtn}</span>
              </button>
            </div>
          </section>

          {isGeneratingCourse && (
            <section
              aria-busy="true"
              aria-label={copy.generatingCourseBtn}
              className="rounded-2xl bg-white border border-emerald-200 p-5 space-y-4"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>{copy.generatingCourseBtn}</span>
              </div>
              <div className="space-y-2.5">
                <div className="h-5 w-2/3 rounded-lg bg-slate-200 animate-pulse" />
                <div className="h-3.5 w-4/5 rounded-lg bg-slate-100 animate-pulse" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                <div className="h-16 rounded-xl bg-slate-100 animate-pulse" />
                <div className="h-16 rounded-xl bg-slate-100 animate-pulse" />
              </div>
            </section>
          )}

          {(isBookUploaderOpen || uploadedBooks.length > 0) && (
            <Suspense
              fallback={
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6 text-sm text-slate-500">
                  Loading custom notes reader...
                </div>
              }
            >
              <GovtSyllabusSection
                language={language}
                uploadedBooks={uploadedBooks}
                isProcessingBook={isProcessingBook}
                bookError={bookError}
                isUploaderOpen={isBookUploaderOpen}
                onToggleUploader={setIsBookUploaderOpen}
                onSubmitBook={onSubmitBook}
                onOpenBookCourse={onOpenBookCourse}
                onAskTutorAboutBook={onAskTutorAboutBook}
                onDeleteBook={onDeleteBook}
              />
            </Suspense>
          )}

          {filteredGenerated.length > 0 && (
            <section aria-labelledby="ai-courses-heading" className="content-auto space-y-4">
              <div className="flex items-baseline justify-between gap-4">
                <h2
                  id="ai-courses-heading"
                  className="text-lg sm:text-xl font-bold text-[#0f2942]"
                >
                  {copy.aiCoursesHeading}
                </h2>
                <span className="text-xs text-slate-500 tabular-nums">
                  {filteredGenerated.length} {copy.coursesInCategory}
                </span>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredGenerated.map(renderCourseCard)}
              </div>
            </section>
          )}

          <Suspense
            fallback={
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6 text-sm text-slate-500">
                Loading language studio...
              </div>
            }
          >
            <LearnLanguageSection language={language} />
          </Suspense>

          <Suspense
            fallback={
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6 text-sm text-slate-500">
                Loading vocational skills...
              </div>
            }
          >
            <GirlsVocationalSection
              language={language}
              loadingSkillId={loadingSkillId}
              onOpenSkill={onOpenVocationalSkill}
            />
          </Suspense>
        </>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-200">
          <button
            type="button"
            onClick={() => {
              onSelectCategory("all");
              setGradeFilter("all");
            }}
            className="inline-flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-lg text-sm font-semibold text-[#0f2942] hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            <BackIcon className="w-4 h-4" aria-hidden="true" />
            <span>{copy.backToHome}</span>
          </button>
          {activeCategoryMeta && (
            <h1 className="text-xl sm:text-2xl font-bold text-[#0f2942]">
              {getText(activeCategoryMeta.title, language)}
            </h1>
          )}
        </div>
      )}

      {selectedCategory === "all" && (
        <section aria-labelledby="tracks-heading" className="space-y-4">
          <div className="flex items-baseline justify-between gap-4">
            <h2
              id="tracks-heading"
              className="text-lg sm:text-xl font-bold text-[#0f2942]"
            >
              {copy.browseCategories}
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {CATEGORIES.length} {copy.coursesInCategory}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {CATEGORIES.map((category) => {
              const catCourses = COURSES.filter(
                (c) => c.categoryId === category.id
              );
              const lessonTotal = catCourses.reduce(
                (acc, c) => acc + c.lessons.length,
                0
              );
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => onSelectCategory(category.id)}
                  className="text-start rounded-2xl bg-white border border-slate-200 hover:border-emerald-600 overflow-hidden transition-colors flex flex-col focus-visible:outline-2 focus-visible:outline-emerald-600"
                >
                  <CategoryArt category={category} />
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-2 w-full">
                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-[#0f2942]">
                        {getText(category.title, language)}
                      </h3>
                      <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                        {getText(category.subtitle, language)}
                      </p>
                    </div>
                    <div className="pt-2 flex items-center justify-between text-xs font-semibold text-emerald-700 border-t border-slate-100 w-full">
                      <span className="tabular-nums">
                        {lessonTotal} {copy.lessonsCountLabel}
                      </span>
                      <ChevronIcon className="w-4 h-4" aria-hidden="true" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {filteredCurated.length > 0 && (
        <section aria-labelledby="courses-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              id="courses-heading"
              className="text-lg sm:text-xl font-bold text-[#0f2942]"
            >
              {activeCategoryMeta
                ? getText(activeCategoryMeta.subtitle, language)
                : copy.coursesInCategory}
            </h2>

            {selectedCategory === "school" && (
              <div
                role="group"
                aria-label="Filter by school grade"
                className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
              >
                {(
                  [
                    { id: "all", label: copy.gradeFilterAll },
                    { id: "1-5", label: copy.gradeFilter15 },
                    { id: "6-8", label: copy.gradeFilter68 },
                    { id: "9-10", label: copy.gradeFilter910 },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setGradeFilter(tab.id)}
                    className={`px-3 min-h-[38px] text-xs font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors ${
                      gradeFilter === tab.id
                        ? "bg-white text-[#0f2942] border border-slate-200"
                        : "text-slate-600 hover:text-[#0f2942]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredCurated.map(renderCourseCard)}
          </div>
        </section>
      )}
    </div>
  );
}
