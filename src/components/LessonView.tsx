import { lazy, Suspense, useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  EyeOff,
  Languages,
  Loader2,
  MessageSquareText,
  MonitorPlay,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
  XCircle,
  Youtube,
} from "lucide-react";
import {
  CertificateRecord,
  Course,
  Language,
  Lesson,
  TextbookChapter,
} from "../types/education";
import { CATEGORIES } from "../data/curriculum";
import { getUiCopy } from "../data/translations";
import { getWorldLanguage } from "../data/languages";
import {
  getLessonNotes,
  getLessonTextbookChapter,
  getQuizOptions,
  getText,
} from "../utils/localize";
import {
  BilingualSpeechSegment,
  pauseSpeaking,
  resumeSpeaking,
  speakBilingualSegments,
  speakText,
  stopSpeaking,
} from "../utils/speech";
import { getLessonBlackboardSlides } from "../utils/blackboardBuilder";
import { buildFallbackTextbookChapter } from "../utils/textbookBuilder";
import {
  loadCachedLessonTranslation,
  loadCachedTextbookChapter,
  saveCachedLessonTranslation,
  saveCachedTextbookChapter,
  TranslatedLessonBundle,
} from "../utils/storage";
import {
  generateTextbookChapterClient,
  translateLessonBundleClient,
} from "../utils/aiClient";
import {
  getSafeYouTubeEmbedUrl,
  getSafeYouTubeSearchUrl,
  getSafeYouTubeThumbUrl,
  sanitizeDisplayName,
} from "../utils/security";
import { LessonVisualDiagrams } from "./LessonVisualDiagrams";
import { LessonTextbookSection } from "./LessonTextbookSection";

const VisualBlackboard = lazy(() =>
  import("./VisualBlackboard").then((m) => ({ default: m.VisualBlackboard }))
);

interface LessonViewProps {
  language: Language;
  course: Course;
  lesson: Lesson;
  isSavedOffline: boolean;
  onToggleSaveOffline: (
    activeChapter?: TextbookChapter,
    activeTranslatedBundle?: TranslatedLessonBundle | null
  ) => void;
  onBack: () => void;
  onAskTutorWithContext: (contextTitle: string, notesSummary: string) => void;
  bestScore?: number;
  onQuizCompleted: (lessonId: string, percent: number) => void;
  onCreateCertificate: (
    studentName: string,
    scorePercent: number
  ) => CertificateRecord;
  onViewCertificates: () => void;
  onSelectLesson?: (lesson: Lesson) => void;
  offlineReaderMode?: boolean;
}

export function LessonView({
  language,
  course,
  lesson,
  isSavedOffline,
  onToggleSaveOffline,
  onBack,
  onAskTutorWithContext,
  bestScore,
  onQuizCompleted,
  onCreateCertificate,
  onViewCertificates,
  onSelectLesson,
  offlineReaderMode = false,
}: LessonViewProps) {
  const copy = getUiCopy(language);
  const langMeta = getWorldLanguage(language);
  const isRtl = Boolean(langMeta.isRtl);
  const isBilingual = language !== "en";
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const [mediaMode, setMediaMode] = useState<"blackboard" | "video">(
    offlineReaderMode ? "blackboard" : "video"
  );
  const [videoLangTab, setVideoLangTab] = useState<"local" | "en">(
    language !== "en" ? "local" : "en"
  );
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);
  const [readingNotes, setReadingNotes] = useState(false);

  // AI Voice Teacher ("AI Bol Kar Samjhaye") controls
  const [voiceState, setVoiceState] = useState<"idle" | "playing" | "paused">(
    "idle"
  );
  const [voiceSpeed, setVoiceSpeed] = useState<0.8 | 1 | 1.2>(1);

  // Dynamic Lesson Translation Overlay when user switches top language selector
  const [translatedBundle, setTranslatedBundle] =
    useState<TranslatedLessonBundle | null>(() =>
      loadCachedLessonTranslation(lesson.id, language)
    );
  const [isTranslatingLesson, setIsTranslatingLesson] = useState(false);

  // Full Written Textbook Chapter state
  const [textbookChapter, setTextbookChapter] = useState<TextbookChapter>(() => {
    const cachedTranslated = loadCachedLessonTranslation(lesson.id, language);
    if (cachedTranslated?.textbookChapter) return cachedTranslated.textbookChapter;
    const preStored = getLessonTextbookChapter(lesson.textbookChapter, language);
    if (preStored) return preStored;
    const cached = loadCachedTextbookChapter(lesson.id, language);
    if (cached) return cached;
    return buildFallbackTextbookChapter(lesson, course, language);
  });
  const [isGeneratingTextbook, setIsGeneratingTextbook] = useState(false);

  // Quiz state
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [studentName, setStudentName] = useState("");
  const [generatedCert, setGeneratedCert] = useState<CertificateRecord | null>(
    null
  );

  const needsDynamicTranslation = Boolean(
    (course.generatedLanguageCode && course.generatedLanguageCode !== language) ||
      (!course.generatedLanguageCode &&
        language !== "en" &&
        language !== "roman" &&
        language !== "ur")
  );

  const sourceLangCode = course.generatedLanguageCode ?? "en";
  const baseCourseTitle = getText(course.title, sourceLangCode);
  const baseSubjectTag = getText(course.subjectTag, sourceLangCode);
  const baseLessonTitle = getText(lesson.title, sourceLangCode);
  const baseLessonSummary = getText(lesson.summary, sourceLangCode);
  const baseNotes = getLessonNotes(lesson.notes, sourceLangCode);

  const categoryMeta = CATEGORIES.find((c) => c.id === course.categoryId);

  const courseTitle = translatedBundle?.courseTitle ?? getText(course.title, language);
  const subjectTag = translatedBundle?.subjectTag ?? getText(course.subjectTag, language);
  const lessonTitle = translatedBundle?.lessonTitle ?? getText(lesson.title, language);
  const lessonSummary = translatedBundle?.lessonSummary ?? getText(lesson.summary, language);
  const notes = translatedBundle?.notes ?? getLessonNotes(lesson.notes, language);
  const blackboardSlides =
    translatedBundle?.blackboardSlides &&
    translatedBundle.blackboardSlides.length > 0
      ? translatedBundle.blackboardSlides
      : getLessonBlackboardSlides(lesson, language);

  const displayQuiz = lesson.quiz.map((q) => {
    const translatedQ = translatedBundle?.quiz?.find((tq) => tq.id === q.id);
    return {
      id: q.id,
      questionText: translatedQ?.question ?? getText(q.question, language),
      options:
        translatedQ?.options && translatedQ.options.length >= 2
          ? translatedQ.options
          : getQuizOptions(q.options, language),
      correctIndex: q.correctIndex,
      explanationText:
        translatedQ?.explanation ?? getText(q.explanation, language),
    };
  });

  const isOfflineCuratedFallback =
    !translatedBundle &&
    !course.generatedLanguageCode &&
    language !== "en" &&
    language !== "roman" &&
    language !== "ur";

  const effectiveLangMeta = isOfflineCuratedFallback
    ? getWorldLanguage("en")
    : translatedBundle
      ? langMeta
      : course.generatedLanguageCode &&
          course.generatedLanguageCode === language
        ? getWorldLanguage(course.generatedLanguageCode)
        : course.generatedLanguageCode && !translatedBundle
          ? getWorldLanguage(course.generatedLanguageCode)
          : langMeta;

  const effectiveSpeechCode = effectiveLangMeta.speechCode;
  const effectiveFallbackSpeechCode = effectiveLangMeta.fallbackSpeechCode;

  useEffect(() => {
    setVideoLangTab(language !== "en" ? "local" : "en");
  }, [language]);

  useEffect(() => {
    setMediaMode(offlineReaderMode ? "blackboard" : "video");
    setVideoLoaded(false);
    setThumbFailed(false);
    setAnswers({});
    setSubmitted(false);
    setGeneratedCert(null);
    setStudentName("");
    setReadingNotes(false);
    setVoiceState("idle");
    stopSpeaking();
    return () => stopSpeaking();
  }, [lesson.id, offlineReaderMode]);

  // Dynamic translation effect when switching language selector on any lesson
  useEffect(() => {
    let cancelled = false;

    if (!needsDynamicTranslation) {
      setTranslatedBundle(null);
      setIsTranslatingLesson(false);
      return;
    }

    const cached = loadCachedLessonTranslation(lesson.id, language);
    if (cached) {
      setTranslatedBundle(cached);
      if (cached.textbookChapter) {
        setTextbookChapter(cached.textbookChapter);
      }
      setIsTranslatingLesson(false);
      return;
    }

    setTranslatedBundle(null);
    const canFetchOnline =
      !offlineReaderMode &&
      (typeof navigator === "undefined" || navigator.onLine);

    if (!canFetchOnline) {
      setIsTranslatingLesson(false);
      return;
    }

    setIsTranslatingLesson(true);
    void translateLessonBundleClient({
      courseTitle: baseCourseTitle,
      subjectTag: baseSubjectTag,
      lessonTitle: baseLessonTitle,
      lessonSummary: baseLessonSummary,
      notesOverview: baseNotes.overview,
      keyPoints: baseNotes.keyPoints,
      exampleTitle: baseNotes.exampleTitle,
      exampleBody: baseNotes.exampleBody,
      quiz: lesson.quiz.map((q) => ({
        id: q.id,
        question: getText(q.question, sourceLangCode),
        options: getQuizOptions(q.options, sourceLangCode),
        correctIndex: q.correctIndex,
        explanation: getText(q.explanation, sourceLangCode),
      })),
      targetLanguage: language,
      targetLanguageName: langMeta.name,
      targetNativeName: langMeta.nativeName,
      fallbackError: copy.apiNetworkFriendlyError,
    })
      .then((res) => {
        if (cancelled) return;
        if (res.ok && res.bundle) {
          saveCachedLessonTranslation(lesson.id, language, res.bundle);
          setTranslatedBundle(res.bundle);
          if (res.bundle.textbookChapter) {
            setTextbookChapter(res.bundle.textbookChapter);
            saveCachedTextbookChapter(
              lesson.id,
              language,
              res.bundle.textbookChapter
            );
          }
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsTranslatingLesson(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    lesson.id,
    course.id,
    course.generatedLanguageCode,
    language,
    needsDynamicTranslation,
    offlineReaderMode,
    baseCourseTitle,
    baseSubjectTag,
    baseLessonTitle,
    baseLessonSummary,
    baseNotes.overview,
    baseNotes.keyPoints,
    baseNotes.exampleTitle,
    baseNotes.exampleBody,
    sourceLangCode,
    langMeta.name,
    langMeta.nativeName,
    copy.apiNetworkFriendlyError,
    lesson.quiz,
  ]);

  // Textbook generation effect (when no dynamic translation bundle already handles it)
  useEffect(() => {
    let cancelled = false;

    const cachedTranslated = needsDynamicTranslation
      ? loadCachedLessonTranslation(lesson.id, language)
      : null;
    if (cachedTranslated?.textbookChapter) {
      setTextbookChapter(cachedTranslated.textbookChapter);
      setIsGeneratingTextbook(false);
      return;
    }

    const preStored = getLessonTextbookChapter(lesson.textbookChapter, language);
    if (preStored) {
      setTextbookChapter(preStored);
      setIsGeneratingTextbook(false);
      return;
    }

    const cached = loadCachedTextbookChapter(lesson.id, language);
    if (cached) {
      setTextbookChapter(cached);
      setIsGeneratingTextbook(false);
      return;
    }

    const fallbackChapter = buildFallbackTextbookChapter(lesson, course, language);
    setTextbookChapter(fallbackChapter);

    const canFetchOnline =
      !offlineReaderMode &&
      !needsDynamicTranslation &&
      (typeof navigator === "undefined" || navigator.onLine);

    if (!canFetchOnline) {
      setIsGeneratingTextbook(false);
      return;
    }

    setIsGeneratingTextbook(true);
    void generateTextbookChapterClient({
      courseTitle,
      lessonTitle,
      summary: lessonSummary,
      overview: notes.overview,
      keyPoints: notes.keyPoints,
      educationLevel: course.educationLevel,
      language,
      languageName: effectiveLangMeta.name,
      nativeLanguageName: effectiveLangMeta.nativeName,
      fallbackError: copy.apiNetworkFriendlyError,
    })
      .then((res) => {
        if (cancelled) return;
        if (res.ok && res.chapter) {
          setTextbookChapter(res.chapter);
          saveCachedTextbookChapter(lesson.id, language, res.chapter);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsGeneratingTextbook(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    lesson,
    course,
    language,
    needsDynamicTranslation,
    offlineReaderMode,
    courseTitle,
    lessonTitle,
    lessonSummary,
    notes.overview,
    notes.keyPoints,
    effectiveLangMeta.name,
    effectiveLangMeta.nativeName,
    copy.apiNetworkFriendlyError,
  ]);

  const totalQuestions = displayQuiz.length;
  const answeredCount = Object.keys(answers).length;
  const correctCount = displayQuiz.reduce((acc, q) => {
    return answers[q.id] === q.correctIndex ? acc + 1 : acc;
  }, 0);
  const scorePercent =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const passed = submitted && scorePercent >= 60;

  const handleSubmitQuiz = () => {
    if (answeredCount < totalQuestions) return;
    setSubmitted(true);
    onQuizCompleted(lesson.id, scorePercent);
  };

  const handleRetake = () => {
    setAnswers({});
    setSubmitted(false);
    setGeneratedCert(null);
  };

  const handleCreateCert = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = sanitizeDisplayName(studentName);
    if (!cleanName) return;
    setStudentName(cleanName);
    const cert = onCreateCertificate(cleanName, scorePercent);
    setGeneratedCert(cert);
  };

  const buildBilingualTeacherSegments = (): BilingualSpeechSegment[] => {
    const segments: BilingualSpeechSegment[] = [];

    if (!isBilingual) {
      const englishText = [
        textbookChapter.chapterTitle || lessonTitle,
        notes.overview,
        textbookChapter.learningObjectives.join(". "),
        ...textbookChapter.sections.map((s) => `${s.heading}. ${s.body}`),
        `${textbookChapter.realLifeExamplesTitle}: ${textbookChapter.realLifeExamplesBody}`,
        ...(textbookChapter.shortQuestions ?? []).map(
          (sq) => `${sq.question} ${sq.answer}`
        ),
        textbookChapter.moralOrTheme || "",
        textbookChapter.revisionSummary,
      ]
        .filter(Boolean)
        .join(". ");

      return [{ text: englishText, speechCode: "en-US" }];
    }

    // Teacher-style classroom mode: English first, then selected-language explanation
    if (notes.englishOverview) {
      segments.push({ text: notes.englishOverview, speechCode: "en-US" });
    }
    segments.push({
      text: `${textbookChapter.chapterTitle || lessonTitle}. ${notes.overview}`,
      speechCode: effectiveSpeechCode,
      fallbackSpeechCode: effectiveFallbackSpeechCode,
    });

    textbookChapter.sections.forEach((sec) => {
      if (sec.englishText) {
        segments.push({
          text: sec.englishText,
          speechCode: "en-US",
        });
      }
      segments.push({
        text: `${sec.heading}. ${sec.body}`,
        speechCode: effectiveSpeechCode,
        fallbackSpeechCode: effectiveFallbackSpeechCode,
      });
    });

    (textbookChapter.translationPassages ?? []).forEach((p) => {
      segments.push({ text: p.english, speechCode: "en-US" });
      segments.push({
        text: p.translation,
        speechCode: effectiveSpeechCode,
        fallbackSpeechCode: effectiveFallbackSpeechCode,
      });
    });

    (textbookChapter.shortQuestions ?? []).forEach((sq) => {
      if (sq.questionEnglish) {
        segments.push({
          text: `${sq.questionEnglish} ${sq.answerEnglish || ""}`.trim(),
          speechCode: "en-US",
        });
      }
      segments.push({
        text: `${sq.question} ${sq.answer}`.trim(),
        speechCode: effectiveSpeechCode,
        fallbackSpeechCode: effectiveFallbackSpeechCode,
      });
    });

    if (textbookChapter.moralOrTheme || textbookChapter.revisionSummary) {
      segments.push({
        text: [textbookChapter.moralOrTheme, textbookChapter.revisionSummary]
          .filter(Boolean)
          .join(". "),
        speechCode: effectiveSpeechCode,
        fallbackSpeechCode: effectiveFallbackSpeechCode,
      });
    }

    return segments;
  };

  const startVoiceTeacher = (rateOverride?: 0.8 | 1 | 1.2) => {
    const rate = rateOverride ?? voiceSpeed;
    const segments = buildBilingualTeacherSegments();
    setReadingNotes(false);

    const started = speakBilingualSegments(
      segments,
      () => setVoiceState("idle"),
      rate
    );
    if (started) {
      setVoiceState("playing");
    }
  };

  const handleVoicePlayPause = () => {
    if (voiceState === "playing") {
      pauseSpeaking();
      setVoiceState("paused");
      return;
    }
    if (voiceState === "paused") {
      resumeSpeaking();
      setVoiceState("playing");
      return;
    }
    startVoiceTeacher();
  };

  const handleVoiceStop = () => {
    stopSpeaking();
    setVoiceState("idle");
    setReadingNotes(false);
  };

  const handleVoiceSpeedChange = (newSpeed: 0.8 | 1 | 1.2) => {
    setVoiceSpeed(newSpeed);
    if (voiceState === "playing") {
      startVoiceTeacher(newSpeed);
    }
  };

  const handleToggleListenNotes = () => {
    if (readingNotes) {
      stopSpeaking();
      setReadingNotes(false);
      return;
    }

    setVoiceState("idle");

    if (isBilingual && notes.englishOverview) {
      const started = speakBilingualSegments(
        [
          { text: notes.englishOverview, speechCode: "en-US" },
          {
            text: [
              lessonTitle,
              notes.overview,
              notes.keyPoints.join(". "),
              `${notes.exampleTitle}: ${notes.exampleBody}`,
            ].join(". "),
            speechCode: effectiveSpeechCode,
            fallbackSpeechCode: effectiveFallbackSpeechCode,
          },
        ],
        () => setReadingNotes(false),
        voiceSpeed
      );
      if (started) setReadingNotes(true);
      return;
    }

    const fullText = [
      lessonTitle,
      notes.overview,
      notes.keyPoints.join(". "),
      `${notes.exampleTitle}: ${notes.exampleBody}`,
    ].join(". ");

    const started = speakText(
      fullText,
      effectiveSpeechCode,
      () => setReadingNotes(false),
      voiceSpeed,
      effectiveFallbackSpeechCode
    );
    if (started) {
      setReadingNotes(true);
    }
  };

  const fallbackCover = categoryMeta?.imagePath ?? "";
  const safeYoutubeEmbedUrl = getSafeYouTubeEmbedUrl(lesson.youtubeId);
  const safeYoutubeThumbUrl = getSafeYouTubeThumbUrl(lesson.youtubeId);

  const englishQueryText =
    lesson.youtubeSearchQuery || `${lesson.title.en || lessonTitle} lecture in English`;
  const youtubeSearchUrlEn = getSafeYouTubeSearchUrl(englishQueryText);

  const localLangLabel =
    language === "en" ? "Urdu / Hindi" : langMeta.nativeName;
  const localQueryText =
    lesson.youtubeSearchQueryLocal ||
    `${lesson.title.en || lessonTitle} ${
      language === "en" || language === "roman" || language === "ur"
        ? "Urdu Hindi"
        : langMeta.name
    } lecture`;
  const youtubeSearchUrlLocal = getSafeYouTubeSearchUrl(localQueryText);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-lg text-sm font-semibold text-[#0f2942] hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
        >
          <BackIcon className="w-4 h-4" aria-hidden="true" />
          <span>{copy.backToCourses}</span>
        </button>

        <div className="flex items-center gap-2">
          {isTranslatingLesson && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              <span>{copy.translatingLessonMsg}</span>
            </span>
          )}
          <span className="text-xs font-semibold text-slate-500">
            {subjectTag}
          </span>
        </div>
      </div>

      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          {lesson.moduleTitle && (
            <p className="text-xs font-bold text-emerald-700">
              {getText(lesson.moduleTitle, language)}
            </p>
          )}
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-[#0f2942] text-[11px] font-bold">
            <Languages className="w-3 h-3 text-emerald-700" aria-hidden="true" />
            <span>
              {isBilingual ? copy.bilingualModeBadge : copy.englishOnlyModeBadge}
            </span>
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0f2942] leading-snug text-balance">
          {lessonTitle}
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          {lessonSummary}
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 pt-1">
          <span>{courseTitle}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {lesson.durationMin} {copy.minutesShort}
          </span>
          {typeof bestScore === "number" && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-700 font-semibold tabular-nums">
                {copy.quizScoreLabel}: {bestScore}%
              </span>
            </>
          )}
        </div>
      </header>

      {/* Course Syllabus Switcher when course has multiple lessons */}
      {(course.lessons.length > 1 ||
        (course.syllabusOutline && course.syllabusOutline.length > 0)) &&
        onSelectLesson && (
          <section
            aria-label={copy.syllabusHeading}
            className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0f2942]">
                <BookOpen
                  className="w-3.5 h-3.5 text-emerald-700"
                  aria-hidden="true"
                />
                <span>{copy.syllabusHeading}</span>
              </span>
              <span className="text-xs text-slate-500 tabular-nums">
                {course.lessons.length} {copy.lessonsCountLabel}
              </span>
            </div>
            {course.syllabusOutline && course.syllabusOutline.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {course.syllabusOutline.map((chapter, idx) => (
                  <span
                    key={`${idx}-${chapter}`}
                    className="text-[11px] font-medium px-2 py-1 rounded-md bg-white border border-slate-200 text-slate-700"
                  >
                    {chapter}
                  </span>
                ))}
              </div>
            )}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {course.lessons.map((item) => {
                const isCurrent = item.id === lesson.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (!isCurrent) onSelectLesson(item);
                    }}
                    aria-current={isCurrent ? "step" : undefined}
                    className={`min-h-[40px] px-3 py-1.5 rounded-lg border text-start text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      isCurrent
                        ? "bg-[#0f2942] border-[#0f2942] text-white"
                        : "bg-white border-slate-200 text-[#0f2942] hover:border-emerald-600"
                    }`}
                  >
                    <span className="tabular-nums me-1">{item.order}.</span>
                    <span>
                      {isCurrent
                        ? lessonTitle
                        : getText(item.title, language)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

      {/* AI Voice Teacher ("AI Bol Kar Samjhaye" - Bilingual & Pure EN Listen Mode) */}
      <section
        aria-label={copy.aiVoiceTeacherHeading}
        className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div className="space-y-0.5">
          <div className="inline-flex items-center gap-2 text-emerald-900">
            <Volume2
              className="w-4 h-4 text-emerald-700 shrink-0"
              aria-hidden="true"
            />
            <span className="text-sm font-bold">
              {copy.aiVoiceTeacherHeading}
            </span>
          </div>
          <p className="text-xs text-emerald-800">
            {isBilingual
              ? `English + ${effectiveLangMeta.nativeName}`
              : effectiveLangMeta.nativeName}{" "}
            · {lessonTitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleVoicePlayPause}
            className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs sm:text-sm transition-colors"
          >
            {voiceState === "playing" ? (
              <>
                <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{copy.voiceTeacherPauseBtn}</span>
              </>
            ) : voiceState === "paused" ? (
              <>
                <Play
                  className="w-4 h-4 shrink-0 fill-current"
                  aria-hidden="true"
                />
                <span>{copy.voiceTeacherResumeBtn}</span>
              </>
            ) : (
              <>
                <Play
                  className="w-4 h-4 shrink-0 fill-current"
                  aria-hidden="true"
                />
                <span>{copy.voiceTeacherListenBtn}</span>
              </>
            )}
          </button>

          {voiceState !== "idle" && (
            <button
              type="button"
              onClick={handleVoiceStop}
              aria-label={copy.voiceTeacherStopBtn}
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 rounded-xl bg-white border border-rose-200 text-rose-700 hover:bg-rose-50 font-semibold text-xs sm:text-sm transition-colors"
            >
              <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              <span>{copy.voiceTeacherStopBtn}</span>
            </button>
          )}

          <div
            role="group"
            aria-label={copy.voiceSpeedLabel}
            className="inline-flex items-center rounded-xl bg-white border border-emerald-200 p-0.5"
          >
            {([0.8, 1, 1.2] as const).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => handleVoiceSpeedChange(spd)}
                className={`min-h-[34px] px-2.5 rounded-lg text-xs font-bold tabular-nums transition-colors ${
                  voiceSpeed === spd
                    ? "bg-[#0f2942] text-white"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Mode Switcher: Watch YouTube Video vs AI Step-by-Step Practical Board */}
      <div
        role="group"
        aria-label={copy.videoSectionLabel}
        className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-1.5 bg-slate-100 rounded-2xl border border-slate-200"
      >
        <button
          type="button"
          onClick={() => {
            stopSpeaking();
            setMediaMode("blackboard");
          }}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
            mediaMode === "blackboard"
              ? "bg-[#0d261f] text-amber-200"
              : "text-slate-700 hover:text-[#0f2942]"
          }`}
        >
          <MonitorPlay className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{copy.practicalBoardOption}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            stopSpeaking();
            setMediaMode("video");
          }}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
            mediaMode === "video"
              ? "bg-[#0f2942] text-white"
              : "text-slate-700 hover:text-[#0f2942]"
          }`}
        >
          <Youtube className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{copy.videoSectionLabel}</span>
        </button>
      </div>

      {/* Interactive Visual Stage: Blackboard OR Dual-Language YouTube Video Lectures */}
      {mediaMode === "blackboard" ? (
        <Suspense
          fallback={
            <div className="rounded-2xl bg-[#0d261f] text-emerald-200 p-8 text-center text-sm">
              {copy.generatingBoardMsg}
            </div>
          }
        >
          <VisualBlackboard
            language={language}
            slides={blackboardSlides}
            topicTitle={lessonTitle}
            speechCodeOverride={effectiveSpeechCode}
            fallbackSpeechCodeOverride={effectiveFallbackSpeechCode}
          />
        </Suspense>
      ) : (
        <section
          aria-label="Lesson Video Lectures"
          className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-900"
        >
          {/* Dual-Language Video Tabs: English Lecture vs Selected Language Lecture */}
          <div className="bg-slate-950 px-3 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label="Video lecture language"
              className="flex flex-wrap items-center gap-1.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={videoLangTab === "local"}
                onClick={() => setVideoLangTab("local")}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                  videoLangTab === "local"
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-800 text-slate-300 hover:text-white"
                }`}
              >
                {copy.videoSelectedLangTab} ({localLangLabel})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={videoLangTab === "en"}
                onClick={() => setVideoLangTab("en")}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                  videoLangTab === "en"
                    ? "bg-amber-400 text-[#0f2942]"
                    : "bg-slate-800 text-slate-300 hover:text-white"
                }`}
              >
                {copy.videoEnglishTab}
              </button>
            </div>
            <span className="text-[11px] text-emerald-300 font-medium">
              {copy.safeEduLinkNote}
            </span>
          </div>

          {videoLangTab === "en" && safeYoutubeEmbedUrl ? (
            !videoLoaded ? (
              <div className="relative aspect-video w-full bg-[#0f2942] flex flex-col items-center justify-center">
                {!thumbFailed && safeYoutubeThumbUrl && (
                  <img
                    src={safeYoutubeThumbUrl}
                    alt={lessonTitle}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setThumbFailed(true)}
                    className="absolute inset-0 w-full h-full object-cover opacity-50"
                  />
                )}
                {(thumbFailed || !safeYoutubeThumbUrl) && fallbackCover && (
                  <img
                    src={fallbackCover}
                    alt={lessonTitle}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-35"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-slate-950/35"
                />
                <div className="relative z-10 px-4 text-center max-w-md space-y-3">
                  <p className="text-xs font-semibold text-emerald-300">
                    {copy.videoDataSaverTitle} · {copy.videoEnglishTab}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    {copy.videoDataSaverDesc}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setVideoLoaded(true)}
                      className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-colors"
                    >
                      <Play
                        className="w-4 h-4 fill-current"
                        aria-hidden="true"
                      />
                      <span>{copy.loadVideoBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setMediaMode("blackboard")}
                      className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-xl bg-[#0d261f] hover:bg-[#143a2f] text-amber-200 border border-emerald-500/40 font-semibold text-sm transition-colors"
                    >
                      <MonitorPlay className="w-4 h-4" aria-hidden="true" />
                      <span>{copy.practicalBoardBtn}</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div className="aspect-video w-full bg-black">
                  <iframe
                    className="w-full h-full"
                    src={safeYoutubeEmbedUrl}
                    title={lessonTitle}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>
                <div className="bg-slate-950 px-4 py-2 flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-300 truncate">
                    {lessonTitle}
                  </span>
                  <button
                    type="button"
                    onClick={() => setVideoLoaded(false)}
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{copy.hideVideoBtn}</span>
                  </button>
                </div>
              </div>
            )
          ) : (
            <div className="relative py-8 px-5 bg-[#0f2942] text-center space-y-3">
              <p className="text-xs font-semibold text-emerald-300">
                {videoLangTab === "en"
                  ? `${copy.videoEnglishTab} · ${englishQueryText}`
                  : `${copy.videoSelectedLangTab} (${localLangLabel}) · ${localQueryText}`}
              </p>
              <p className="text-xs sm:text-sm text-slate-200 max-w-md mx-auto leading-relaxed">
                {copy.videoSearchDesc}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {(videoLangTab === "en"
                  ? youtubeSearchUrlEn
                  : youtubeSearchUrlLocal) && (
                  <a
                    href={
                      (videoLangTab === "en"
                        ? youtubeSearchUrlEn
                        : youtubeSearchUrlLocal) ?? "#"
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-colors"
                  >
                    <Play
                      className="w-4 h-4 fill-current"
                      aria-hidden="true"
                    />
                    <span>
                      {videoLangTab === "en"
                        ? copy.videoSearchEnglishBtn
                        : `${copy.videoSearchLocalBtn} (${localLangLabel})`}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setMediaMode("blackboard")}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-xl bg-[#0d261f] hover:bg-[#143a2f] text-amber-200 border border-emerald-500/40 font-semibold text-sm transition-colors"
                >
                  <MonitorPlay className="w-4 h-4" aria-hidden="true" />
                  <span>{copy.practicalBoardBtn}</span>
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Prominent Save Full Lesson Offline + Practical / Visual + Ask AI */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => onToggleSaveOffline(textbookChapter, translatedBundle)}
          className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 rounded-xl font-semibold text-sm transition-colors focus-visible:outline-2 focus-visible:outline-emerald-600 ${
            isSavedOffline
              ? "bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100"
              : "bg-emerald-600 text-white hover:bg-emerald-700"
          }`}
        >
          {isSavedOffline ? (
            <>
              <BookmarkCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="truncate">{copy.savedOfflineBtn}</span>
            </>
          ) : (
            <>
              <Bookmark className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="truncate">{copy.saveOfflineBtn}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => setMediaMode("blackboard")}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 rounded-xl bg-[#0d261f] hover:bg-[#143a2f] text-amber-200 font-semibold text-sm transition-colors focus-visible:outline-2 focus-visible:outline-emerald-600"
        >
          <MonitorPlay className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{copy.practicalBoardBtn}</span>
        </button>

        <button
          type="button"
          onClick={() =>
            onAskTutorWithContext(
              `${courseTitle} — ${lessonTitle}`,
              notes.overview
            )
          }
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 rounded-xl bg-[#0f2942] hover:bg-slate-800 text-white font-semibold text-sm transition-colors focus-visible:outline-2 focus-visible:outline-emerald-600"
        >
          <MessageSquareText className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{copy.explainToMeBtn}</span>
        </button>
      </div>

      {/* Offline-friendly Easy Lesson Notes */}
      <section
        aria-labelledby="lesson-notes-heading"
        className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="lesson-notes-heading"
            className="text-xl font-bold text-[#0f2942]"
          >
            {copy.offlineNotesHeading}
          </h2>

          <button
            type="button"
            onClick={handleToggleListenNotes}
            className={`inline-flex items-center gap-2 min-h-[40px] px-3.5 py-1.5 rounded-xl border text-xs sm:text-sm font-semibold transition-colors ${
              readingNotes
                ? "bg-emerald-600 border-emerald-600 text-white"
                : "bg-slate-50 border-slate-300 text-[#0f2942] hover:border-emerald-600"
            }`}
          >
            {readingNotes ? (
              <>
                <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{copy.stopReadingNotesBtn}</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{copy.readNotesAloudBtn}</span>
              </>
            )}
          </button>
        </div>

        {isBilingual && notes.englishOverview && (
          <div
            dir="ltr"
            className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 sm:p-4 space-y-1 text-left"
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {copy.bilingualOriginalEnglishLabel}
            </p>
            <p className="text-sm sm:text-base text-slate-900 font-medium leading-relaxed">
              {notes.englishOverview}
            </p>
          </div>
        )}

        <div className="space-y-1">
          {isBilingual && notes.englishOverview && (
            <p className="text-[11px] font-bold text-emerald-700">
              {copy.bilingualTeacherExplainLabel}
            </p>
          )}
          <p className="text-base sm:text-[17px] text-slate-800 leading-relaxed">
            {notes.overview}
          </p>
        </div>

        <div className="space-y-3 pt-2 border-t border-slate-100">
          <h3 className="text-sm font-bold text-emerald-800">
            {copy.keyTakeaways}
          </h3>
          <ul className="space-y-2.5">
            {notes.keyPoints.map((point, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 text-base text-slate-800 leading-relaxed"
              >
                <span className="w-6 h-6 rounded-md bg-emerald-50 text-emerald-700 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                  {idx + 1}
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 sm:p-5 space-y-2">
          <p className="text-xs font-bold text-[#0f2942]">
            {copy.workedExample} · {notes.exampleTitle}
          </p>
          <p className="text-sm sm:text-base text-slate-800 leading-relaxed whitespace-pre-line font-medium">
            {notes.exampleBody}
          </p>
        </div>
      </section>

      {/* Visual Learning: Educational Diagrams & Concept Illustrations */}
      <LessonVisualDiagrams
        language={language}
        lessonTitle={lessonTitle}
        subjectTag={subjectTag}
        categoryId={course.categoryId}
        keyPoints={notes.keyPoints}
        blackboardSlides={blackboardSlides}
        speechCode={effectiveSpeechCode}
        fallbackSpeechCode={effectiveFallbackSpeechCode}
      />

      {/* Full Written Textbook ("Kitaab Ki Tarah Likha Hua Chapter") */}
      <LessonTextbookSection
        language={language}
        chapter={textbookChapter}
        isGenerating={isGeneratingTextbook || isTranslatingLesson}
        isSavedOffline={isSavedOffline}
        onToggleSaveOffline={() =>
          onToggleSaveOffline(textbookChapter, translatedBundle)
        }
      />

      {/* Practice Quiz & Certificate Section */}
      <section
        aria-labelledby="practice-quiz-heading"
        className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-6"
      >
        <div className="space-y-1 border-b border-slate-100 pb-4">
          <h2
            id="practice-quiz-heading"
            className="text-xl font-bold text-[#0f2942]"
          >
            {copy.quizHeading}
          </h2>
          <p className="text-sm text-slate-600">{copy.quizSubheading}</p>
        </div>

        <div className="space-y-6">
          {displayQuiz.map((q, qIdx) => {
            const selectedOpt = answers[q.id];
            const isCorrect = selectedOpt === q.correctIndex;

            return (
              <fieldset key={q.id} className="space-y-3">
                <legend className="text-base font-bold text-[#0f2942] leading-snug">
                  <span className="tabular-nums me-1.5">{qIdx + 1}.</span>
                  {q.questionText}
                </legend>
                <div className="grid grid-cols-1 gap-2">
                  {q.options.map((optText, optIdx) => {
                    const isSelected = selectedOpt === optIdx;
                    const isRightOption = optIdx === q.correctIndex;

                    let stateStyle =
                      "bg-white border-slate-200 text-slate-800 hover:border-[#0f2942]";
                    if (!submitted && isSelected) {
                      stateStyle =
                        "bg-slate-50 border-[#0f2942] text-[#0f2942] font-semibold ring-1 ring-[#0f2942]";
                    } else if (submitted) {
                      if (isRightOption) {
                        stateStyle =
                          "bg-emerald-50 border-emerald-600 text-emerald-950 font-semibold";
                      } else if (isSelected && !isRightOption) {
                        stateStyle =
                          "bg-rose-50 border-rose-500 text-rose-950";
                      } else {
                        stateStyle = "bg-white border-slate-200 text-slate-500";
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={submitted}
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                        }
                        className={`w-full min-h-[48px] px-4 py-2.5 rounded-xl border text-start text-sm sm:text-base transition-colors flex items-center justify-between gap-3 ${stateStyle}`}
                      >
                        <span>{optText}</span>
                        {submitted && isRightOption && (
                          <CheckCircle2
                            className="w-5 h-5 text-emerald-600 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        {submitted && isSelected && !isRightOption && (
                          <XCircle
                            className="w-5 h-5 text-rose-600 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <p
                    className={`text-xs sm:text-sm leading-relaxed pt-1 ${
                      isCorrect ? "text-emerald-700" : "text-slate-700"
                    }`}
                  >
                    <span className="font-bold me-1">
                      {isCorrect ? copy.correctLabel : copy.incorrectLabel}:
                    </span>
                    {q.explanationText}
                  </p>
                )}
              </fieldset>
            );
          })}
        </div>

        {!submitted ? (
          <button
            type="button"
            disabled={answeredCount < totalQuestions}
            onClick={handleSubmitQuiz}
            className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-[#0f2942] hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-500 text-white font-semibold text-base transition-colors"
          >
            {copy.submitQuizBtn} ({answeredCount}/{totalQuestions})
          </button>
        ) : (
          <div className="space-y-5 pt-2 border-t border-slate-200">
            <div
              className={`rounded-xl p-4 sm:p-5 border ${
                passed
                  ? "bg-emerald-50 border-emerald-300 text-emerald-950"
                  : "bg-amber-50 border-amber-300 text-amber-950"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-base font-bold">
                  {copy.quizScoreLabel}:{" "}
                  <span className="tabular-nums">
                    {correctCount}/{totalQuestions} ({scorePercent}%)
                  </span>
                </p>
                <button
                  type="button"
                  onClick={handleRetake}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{copy.retakeQuizBtn}</span>
                </button>
              </div>
              <p className="text-sm mt-1.5 leading-relaxed">
                {passed ? copy.quizPassMsg : copy.quizFailMsg}
              </p>
            </div>

            {passed && !generatedCert && (
              <form
                onSubmit={handleCreateCert}
                className="rounded-xl bg-slate-50 border border-slate-200 p-5 space-y-3"
              >
                <div className="flex items-center gap-2 text-[#0f2942]">
                  <Award
                    className="w-5 h-5 text-emerald-600 shrink-0"
                    aria-hidden="true"
                  />
                  <h3 className="text-base font-bold">
                    {copy.certificateUnlockTitle}
                  </h3>
                </div>
                <label
                  htmlFor="cert-student-name"
                  className="block text-sm font-medium text-slate-700"
                >
                  {copy.enterFullName}
                </label>
                <input
                  id="cert-student-name"
                  type="text"
                  required
                  maxLength={80}
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder={copy.fullNamePlaceholder}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-base text-slate-900 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
                />
                <button
                  type="submit"
                  className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-base transition-colors"
                >
                  {copy.generateCertificateBtn}
                </button>
              </form>
            )}

            {generatedCert && (
              <div className="rounded-xl bg-white border-2 border-emerald-600 p-5 space-y-3">
                <div className="flex items-center gap-2 text-emerald-800">
                  <CheckCircle2
                    className="w-5 h-5 shrink-0"
                    aria-hidden="true"
                  />
                  <p className="text-base font-bold">
                    {copy.certificateFormalHeading} —{" "}
                    {generatedCert.studentName}
                  </p>
                </div>
                <p className="text-sm text-slate-600">
                  {getText(generatedCert.courseTitle, language)} ·{" "}
                  {generatedCert.scorePercent}%
                </p>
                <button
                  type="button"
                  onClick={onViewCertificates}
                  className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#0f2942] hover:bg-slate-800 text-white font-semibold text-sm transition-colors"
                >
                  {copy.viewCertificatesBtn}
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
