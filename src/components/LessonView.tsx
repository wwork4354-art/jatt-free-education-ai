import { lazy, Suspense, useEffect, useMemo, useState } from "react";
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
  Hammer,
  Image as ImageIcon,
  Languages,
  Lightbulb,
  Loader2,
  MessageSquareText,
  MonitorPlay,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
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
import { getUiCopy, UI_COPY } from "../data/translations";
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
import { buildLocalTranslatedLessonBundle } from "../utils/localCourseFallback";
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
import {
  fetchStepSpecificImages,
  resolveStepVisualAsset,
  StepVisualResult,
} from "../utils/topicImages";
import { SafeTopicImage } from "./SafeTopicImage";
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

function buildSynthesizedProTips(
  lessonTitle: string,
  language: Language
): string[] {
  if (language === "ur") {
    return [
      `روزانہ کم از کم 15 منٹ "${lessonTitle}" کی عملی مشق ضرور کریں تاکہ مہارت پختہ ہو۔`,
      "ہمیشہ مرحلہ 1 سے ترتیب کے ساتھ کام شروع کریں اور صفائی و توازن کا خاص خیال رکھیں۔",
      "ہر مشق کے بعد اپنے کام کا خود جائزہ لیں اور کسی بھی کمی کو فوری درست کریں۔",
    ];
  }
  if (language === "roman") {
    return [
      `Rozana 15 minute "${lessonTitle}" ki practical mashq zaroor karein taake haath saaf aur maharat pukhta ho.`,
      "Hamesha Step 1 se tarteeb ke sath kaam karein — jaldbazi se ghaltiyan hoti hain.",
      "Har practical ke baad apna result check karein aur choti ghaltiyon ko foran sudharein.",
    ];
  }
  return [
    `Practice "${lessonTitle}" hands-on for 15 minutes daily to build lasting confidence.`,
    "Follow Step 1 onwards in strict sequence and keep tools, workspace, and notes tidy.",
    "Inspect your completed output carefully and refine small details right away.",
  ];
}

function splitPracticalActionSteps(body: string): string[] {
  const clean = body.trim();
  if (!clean) return [];

  const lineParts = clean
    .split(/\r?\n+/)
    .map((line) => line.replace(/^\s*(?:step\s*\d+[:.)-]*|\d+[.)-])\s*/i, "").trim())
    .filter((line) => line.length >= 6);
  if (lineParts.length >= 2) {
    return lineParts.slice(0, 6);
  }

  const sentenceParts = clean
    .split(/(?<=[.!?۔؟])\s+/)
    .map((part) => part.replace(/^\s*(?:step\s*\d+[:.)-]*|\d+[.)-])\s*/i, "").trim())
    .filter((part) => part.length >= 8);
  if (sentenceParts.length >= 2) {
    return sentenceParts.slice(0, 6);
  }

  return [clean];
}

function scrollToStudioSection(sectionId: string): void {
  if (typeof document === "undefined") return;
  const el = document.getElementById(sectionId);
  if (el && typeof el.scrollIntoView === "function") {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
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

  const [showBlackboard, setShowBlackboard] = useState<boolean>(
    offlineReaderMode
  );
  const [videoLangTab, setVideoLangTab] = useState<"local" | "en">(
    language !== "en" ? "local" : "en"
  );
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);

  // Easy Lesson Notes Listen (Read Aloud) controls: Play, Pause, Resume, Stop
  const [notesVoiceState, setNotesVoiceState] = useState<
    "idle" | "playing" | "paused"
  >("idle");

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
  const [stepImagesById, setStepImagesById] = useState<
    Record<string, StepVisualResult | null>
  >({});

  const hasPrebuiltTargetNotes = Boolean(
    (language === "en" && lesson.notes?.en) ||
      (language === "roman" && lesson.notes?.roman) ||
      (language === "ur" && lesson.notes?.ur)
  );
  const needsDynamicTranslation = Boolean(
    (course.generatedLanguageCode &&
      course.generatedLanguageCode !== language) ||
      (!course.generatedLanguageCode && !hasPrebuiltTargetNotes)
  );

  const sourceLangCode = course.generatedLanguageCode ?? "en";
  const baseCourseTitle = getText(course.title, sourceLangCode);
  const baseSubjectTag = getText(course.subjectTag, sourceLangCode);
  const baseLessonTitle = getText(lesson.title, sourceLangCode);
  const baseLessonSummary = getText(lesson.summary, sourceLangCode);
  const baseNotes = getLessonNotes(lesson.notes, sourceLangCode);

  const categoryMeta = CATEGORIES.find((c) => c.id === course.categoryId);

  const courseTitle =
    translatedBundle?.courseTitle ?? getText(course.title, language);
  const subjectTag =
    translatedBundle?.subjectTag ?? getText(course.subjectTag, language);
  const lessonTitle =
    translatedBundle?.lessonTitle ?? getText(lesson.title, language);
  const lessonSummary =
    translatedBundle?.lessonSummary ?? getText(lesson.summary, language);
  const notes =
    translatedBundle?.notes ?? getLessonNotes(lesson.notes, language);

  const resolvedProTips = useMemo(
    () =>
      notes.proTips && notes.proTips.length > 0
        ? notes.proTips
        : buildSynthesizedProTips(lessonTitle, language),
    [notes.proTips, lessonTitle, language]
  );

  const practicalSteps = useMemo(
    () => splitPracticalActionSteps(notes.exampleBody),
    [notes.exampleBody]
  );

  const blackboardSlides = useMemo(
    () =>
      translatedBundle?.blackboardSlides &&
      translatedBundle.blackboardSlides.length > 0
        ? translatedBundle.blackboardSlides
        : getLessonBlackboardSlides(lesson, language),
    [translatedBundle, lesson, language]
  );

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

  const effectiveLangMeta = langMeta;
  const effectiveSpeechCode = effectiveLangMeta.speechCode;
  const effectiveFallbackSpeechCode = effectiveLangMeta.fallbackSpeechCode;

  useEffect(() => {
    setVideoLangTab(language !== "en" ? "local" : "en");
  }, [language]);

  useEffect(() => {
    setShowBlackboard(offlineReaderMode);
    setVideoLoaded(false);
    setThumbFailed(false);
    setAnswers({});
    setSubmitted(false);
    setGeneratedCert(null);
    setStudentName("");
    setNotesVoiceState("idle");
    setVoiceState("idle");
    stopSpeaking();
    return () => stopSpeaking();
  }, [lesson.id, offlineReaderMode]);

  // Dynamic translation effect when switching language selector on any lesson
  useEffect(() => {
    let cancelled = false;
    stopSpeaking();
    setNotesVoiceState("idle");
    setVoiceState("idle");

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

    // Apply instant localized fallback first so notes NEVER remain in raw English
    const localBundle = buildLocalTranslatedLessonBundle({
      courseId: course.id,
      lessonId: lesson.id,
      courseTitle: baseCourseTitle,
      subjectTag: baseSubjectTag,
      lessonTitle: baseLessonTitle,
      lessonSummary: baseLessonSummary,
      notesOverview: baseNotes.overview,
      keyPoints: baseNotes.keyPoints,
      exampleTitle: baseNotes.exampleTitle,
      exampleBody: baseNotes.exampleBody,
      proTips: baseNotes.proTips,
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
    });
    setTranslatedBundle(localBundle);
    setTextbookChapter(localBundle.textbookChapter);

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    lesson.id,
    course.id,
    course.generatedLanguageCode,
    language,
    needsDynamicTranslation,
    offlineReaderMode,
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

    if (!needsDynamicTranslation) {
      const fallbackChapter = buildFallbackTextbookChapter(
        lesson,
        course,
        language
      );
      setTextbookChapter(fallbackChapter);
    }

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    lesson.id,
    course.id,
    language,
    needsDynamicTranslation,
    offlineReaderMode,
  ]);

  const stepImageItems = useMemo(() => {
    const items: Array<{ id: string; text: string }> = [
      {
        id: "overview",
        text: `${lessonTitle}. ${notes.overview.slice(0, 130)}`,
      },
    ];
    notes.keyPoints.slice(0, 6).forEach((pt, idx) => {
      items.push({
        id: `step-${idx}`,
        text: pt.slice(0, 150),
      });
    });
    if (notes.exampleTitle || notes.exampleBody) {
      items.push({
        id: "practical",
        text: `${notes.exampleTitle}. ${notes.exampleBody.slice(0, 120)}`,
      });
    }
    textbookChapter.sections.slice(0, 3).forEach((sec, idx) => {
      items.push({
        id: `section-${idx}`,
        text: `${sec.heading}. ${sec.body.slice(0, 110)}`,
      });
    });
    return items.slice(0, 12);
  }, [
    lessonTitle,
    notes.overview,
    notes.keyPoints,
    notes.exampleTitle,
    notes.exampleBody,
    textbookChapter.sections,
  ]);

  const stepImagesSignature = useMemo(
    () =>
      `${lesson.id}::${language}::${subjectTag}::${stepImageItems
        .map((i) => `${i.id}=${i.text.slice(0, 48)}`)
        .join("|")}`,
    [lesson.id, language, subjectTag, stepImageItems]
  );

  useEffect(() => {
    let cancelled = false;
    setStepImagesById({});

    if (offlineReaderMode) {
      return;
    }

    void fetchStepSpecificImages(
      lessonTitle,
      subjectTag,
      stepImageItems,
      offlineReaderMode
    ).then((result) => {
      if (!cancelled) {
        setStepImagesById(result);
      }
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepImagesSignature, offlineReaderMode]);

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
        notes.keyPoints
          .map((pt, idx) => `${copy.stepLabel} ${idx + 1}: ${pt}`)
          .join(". "),
        `${notes.exampleTitle}: ${notes.exampleBody}`,
        ...textbookChapter.sections.map((s) => `${s.heading}. ${s.body}`),
        ...(textbookChapter.shortQuestions ?? []).map(
          (sq) => `${sq.question} ${sq.answer}`
        ),
        textbookChapter.revisionSummary,
      ]
        .filter(Boolean)
        .join(". ");

      return [{ text: englishText, speechCode: "en-US" }];
    }

    segments.push({
      text: [
        textbookChapter.chapterTitle || lessonTitle,
        notes.overview,
        notes.keyPoints
          .map((pt, idx) => `${copy.stepLabel} ${idx + 1}: ${pt}`)
          .join(". "),
        `${notes.exampleTitle}: ${notes.exampleBody}`,
        resolvedProTips.join(". "),
      ]
        .filter(Boolean)
        .join(". "),
      speechCode: effectiveSpeechCode,
      fallbackSpeechCode: effectiveFallbackSpeechCode,
    });

    textbookChapter.sections.forEach((sec) => {
      segments.push({
        text: `${sec.heading}. ${sec.body}`,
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
    setNotesVoiceState("idle");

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
    setNotesVoiceState("idle");
  };

  const handleVoiceSpeedChange = (newSpeed: 0.8 | 1 | 1.2) => {
    setVoiceSpeed(newSpeed);
    if (voiceState === "playing") {
      startVoiceTeacher(newSpeed);
    }
  };

  // Easy Lesson Notes Read Aloud (Play / Pause / Resume / Stop)
  const buildNotesSpeechText = () =>
    [
      lessonTitle,
      notes.overview,
      ...notes.keyPoints.map((pt, i) => `${copy.stepLabel} ${i + 1}: ${pt}`),
      `${notes.exampleTitle}: ${notes.exampleBody}`,
      resolvedProTips.join(". "),
    ]
      .filter(Boolean)
      .join(". ");

  const handleNotesPlayPause = () => {
    if (notesVoiceState === "playing") {
      pauseSpeaking();
      setNotesVoiceState("paused");
      return;
    }
    if (notesVoiceState === "paused") {
      resumeSpeaking();
      setNotesVoiceState("playing");
      return;
    }

    setVoiceState("idle");
    const started = speakText(
      buildNotesSpeechText(),
      effectiveSpeechCode,
      () => setNotesVoiceState("idle"),
      voiceSpeed,
      effectiveFallbackSpeechCode
    );
    if (started) {
      setNotesVoiceState("playing");
    }
  };

  const handleNotesStop = () => {
    stopSpeaking();
    setNotesVoiceState("idle");
    setVoiceState("idle");
  };

  const fallbackCover = categoryMeta?.imagePath ?? "";
  const safeYoutubeEmbedUrl = getSafeYouTubeEmbedUrl(lesson.youtubeId);
  const safeYoutubeThumbUrl = getSafeYouTubeThumbUrl(lesson.youtubeId);

  const englishQueryText =
    lesson.youtubeSearchQuery ||
    `${lesson.title.en || lessonTitle} lecture in English`;
  const youtubeSearchUrlEn = getSafeYouTubeSearchUrl(englishQueryText);

  const hasExplicitCopy = Boolean(UI_COPY[language]);
  const localLangLabel =
    language === "en" ? "Urdu / Hindi" : langMeta.nativeName;
  const videoSelectedTabText =
    language === "en" || hasExplicitCopy
      ? `${copy.videoSelectedLangTab} (${localLangLabel})`
      : `${langMeta.nativeName} Lecture`;
  const videoSelectedBtnText =
    language === "en" || hasExplicitCopy
      ? `${copy.videoSearchLocalBtn} (${localLangLabel})`
      : `${copy.watchOnYoutubeBtn} (${langMeta.nativeName})`;
  const bilingualBadgeText =
    language === "en"
      ? copy.englishOnlyModeBadge
      : hasExplicitCopy
        ? `${langMeta.nativeName} · ${copy.bilingualModeBadge}`
        : `${langMeta.nativeName} (${langMeta.name})`;

  const localQueryText =
    lesson.youtubeSearchQueryLocal ||
    `${lessonTitle || lesson.title.en} ${
      language === "en" || language === "roman" || language === "ur"
        ? "Urdu Hindi"
        : langMeta.name
    } lecture`;
  const youtubeSearchUrlLocal = getSafeYouTubeSearchUrl(localQueryText);

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className="max-w-3xl mx-auto space-y-6"
    >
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
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[#0f2942] text-[11px] font-bold">
            <Languages className="w-3 h-3 text-emerald-700" aria-hidden="true" />
            <span>{bilingualBadgeText}</span>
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

      {/* Course Syllabus Switcher */}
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

      {/* 5-in-1 Learning Studio Quick-Jump Navigation */}
      <nav
        aria-label="Lesson learning studio sections"
        className="flex items-center gap-1.5 overflow-x-auto pb-1"
      >
        <button
          type="button"
          onClick={() => scrollToStudioSection("studio-video")}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-xs font-semibold text-[#0f2942] whitespace-nowrap shrink-0 transition-colors"
        >
          <Youtube className="w-3.5 h-3.5 text-rose-600" aria-hidden="true" />
          <span>{copy.studioTabVideo}</span>
        </button>
        <button
          type="button"
          onClick={() => scrollToStudioSection("studio-visuals")}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-xs font-semibold text-[#0f2942] whitespace-nowrap shrink-0 transition-colors"
        >
          <ImageIcon className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
          <span>{copy.studioTabVisuals}</span>
        </button>
        <button
          type="button"
          onClick={() => scrollToStudioSection("studio-steps")}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-xs font-semibold text-[#0f2942] whitespace-nowrap shrink-0 transition-colors"
        >
          <BookOpen className="w-3.5 h-3.5 text-[#0f2942]" aria-hidden="true" />
          <span>{copy.studioTabSteps}</span>
        </button>
        <button
          type="button"
          onClick={() => scrollToStudioSection("studio-practical")}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-xs font-semibold text-[#0f2942] whitespace-nowrap shrink-0 transition-colors"
        >
          <Hammer className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
          <span>{copy.studioTabPractical}</span>
        </button>
        <button
          type="button"
          onClick={() => scrollToStudioSection("studio-voice")}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
        >
          <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{copy.studioTabVoice}</span>
        </button>
      </nav>

      {/* (a) Video Lecture Section AT THE TOP */}
      <section
        id="studio-video"
        aria-label={copy.videoSectionLabel}
        className="scroll-mt-20 rounded-2xl overflow-hidden border border-slate-200 bg-slate-900"
      >
        <div className="bg-slate-950 px-3.5 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white me-1">
              <Youtube className="w-4 h-4 text-rose-400 shrink-0" aria-hidden="true" />
              <span>{copy.videoSectionLabel}</span>
            </span>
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
                className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                  videoLangTab === "local"
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-800 text-slate-300 hover:text-white"
                }`}
              >
                {videoSelectedTabText}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={videoLangTab === "en"}
                onClick={() => setVideoLangTab("en")}
                className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                  videoLangTab === "en"
                    ? "bg-amber-400 text-[#0f2942]"
                    : "bg-slate-800 text-slate-300 hover:text-white"
                }`}
              >
                {copy.videoEnglishTab}
              </button>
            </div>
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
                  decoding="async"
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
                  decoding="async"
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
                    className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-colors"
                  >
                    <Play
                      className="w-4 h-4 fill-current"
                      aria-hidden="true"
                    />
                    <span>{copy.loadVideoBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowBlackboard((prev) => !prev)}
                    className="inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl bg-[#0d261f] hover:bg-[#143a2f] text-amber-200 border border-emerald-500/40 font-semibold text-sm transition-colors"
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
          <div className="relative py-7 px-5 bg-[#0f2942] text-center space-y-3">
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
                  className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-colors"
                >
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  <span>
                    {videoLangTab === "en"
                      ? copy.videoSearchEnglishBtn
                      : videoSelectedBtnText}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
              <button
                type="button"
                onClick={() => setShowBlackboard((prev) => !prev)}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl bg-[#0d261f] hover:bg-[#143a2f] text-amber-200 border border-emerald-500/40 font-semibold text-sm transition-colors"
              >
                <MonitorPlay className="w-4 h-4" aria-hidden="true" />
                <span>{copy.practicalBoardBtn}</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Expandable AI Interactive Blackboard when toggled */}
      {showBlackboard && (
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
            onClose={() => setShowBlackboard(false)}
          />
        </Suspense>
      )}

      {/* AI Voice Teacher Bar ("AI Samjhaye" / "AI Bol Kar Samjhaye" - Play, Pause, Resume, Stop + Speed) */}
      <section
        id="studio-voice"
        aria-label={copy.aiVoiceTeacherHeading}
        className="scroll-mt-20 rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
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
            {effectiveLangMeta.nativeName} ({effectiveSpeechCode}) · {lessonTitle}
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

      {/* Action Strip: Save Offline + Interactive Blackboard + Ask AI */}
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
          onClick={() => setShowBlackboard((prev) => !prev)}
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

      {/* (b) Real Images & Visual Design Studio (Topic Photo Gallery + Diagrams + Concept Map) */}
      <LessonVisualDiagrams
        language={language}
        lessonTitle={lessonTitle}
        subjectTag={subjectTag}
        categoryId={course.categoryId}
        keyPoints={notes.keyPoints}
        blackboardSlides={blackboardSlides}
        speechCode={effectiveSpeechCode}
        fallbackSpeechCode={effectiveFallbackSpeechCode}
        offlineReaderMode={offlineReaderMode}
        sectionId="studio-visuals"
        stepImagesById={stepImagesById}
      />

      {/* (c) Step-by-Step Easy Lesson Notes with Full Play/Pause/Resume/Stop Read Aloud */}
      <section
        id="studio-steps"
        aria-labelledby="lesson-notes-heading"
        className="scroll-mt-20 rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="lesson-notes-heading"
            className="text-xl font-bold text-[#0f2942]"
          >
            {copy.offlineNotesHeading}
          </h2>

          {/* Working AI Voice Read Aloud Controls: Play / Pause / Resume / Stop */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleNotesPlayPause}
              className={`inline-flex items-center gap-2 min-h-[40px] px-3.5 py-1.5 rounded-xl border text-xs sm:text-sm font-semibold transition-colors ${
                notesVoiceState !== "idle"
                  ? "bg-emerald-600 border-emerald-600 text-white"
                  : "bg-slate-50 border-slate-300 text-[#0f2942] hover:border-emerald-600"
              }`}
            >
              {notesVoiceState === "playing" ? (
                <>
                  <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{copy.pauseReadingNotesBtn}</span>
                </>
              ) : notesVoiceState === "paused" ? (
                <>
                  <Play className="w-4 h-4 fill-current shrink-0" aria-hidden="true" />
                  <span>{copy.resumeReadingNotesBtn}</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{copy.readNotesAloudBtn}</span>
                </>
              )}
            </button>

            {notesVoiceState !== "idle" && (
              <button
                type="button"
                onClick={handleNotesStop}
                aria-label={copy.stopReadingNotesBtn}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs sm:text-sm font-semibold transition-colors"
              >
                <Square className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
                <span>{copy.stopReadingNotesBtn}</span>
              </button>
            )}
          </div>
        </div>

        {/* Selected-language main explanation FIRST alongside a topic visual */}
        <div className="grid grid-cols-1 md:grid-cols-[1fr_210px] gap-4 items-center">
          <div className="space-y-1.5">
            {isBilingual && (
              <p className="text-[11px] font-bold text-emerald-700">
                {copy.bilingualTeacherExplainLabel}
              </p>
            )}
            {isTranslatingLesson && (
              <div className="space-y-1.5 py-1" aria-hidden="true">
                <div className="h-3 w-11/12 rounded bg-emerald-100 animate-pulse" />
                <div className="h-3 w-3/4 rounded bg-emerald-50 animate-pulse" />
              </div>
            )}
            <p className="text-base sm:text-[17px] text-slate-800 leading-relaxed">
              {notes.overview}
            </p>
          </div>
          {(() => {
            const overviewVisual = resolveStepVisualAsset(
              `${lessonTitle} ${notes.overview}`,
              lessonTitle,
              subjectTag,
              course.categoryId,
              0
            );
            return (
              <div className="aspect-[4/3] w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shadow-xs">
                <SafeTopicImage
                  src={stepImagesById.overview?.url || overviewVisual.src}
                  fallbackSrc={overviewVisual.fallbackSrc}
                  alt={
                    stepImagesById.overview?.caption ||
                    `${lessonTitle} — ${copy.offlineNotesHeading}`
                  }
                  fallbackLabel={lessonTitle}
                  className="w-full h-full object-cover"
                />
              </div>
            );
          })()}
        </div>

        {/* Optional compact English study reference when in bilingual mode */}
        {isBilingual && notes.englishOverview && (
          <div
            dir="ltr"
            className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1 text-left"
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {copy.bilingualOriginalEnglishLabel}
            </p>
            <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
              {notes.englishOverview}
            </p>
          </div>
        )}

        {/* Numbered Step 1 onwards guide in the selected language with step-aligned visuals */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <h3 className="text-sm sm:text-base font-bold text-emerald-800">
            {copy.stepGuideHeading}
          </h3>
          <ol className="space-y-3">
            {notes.keyPoints.map((point, idx) => {
              const stepVisual = resolveStepVisualAsset(
                point,
                lessonTitle,
                subjectTag,
                course.categoryId,
                idx
              );
              const liveStep = stepImagesById[`step-${idx}`];
              return (
                <li
                  key={idx}
                  className="rounded-xl bg-slate-50/80 border border-slate-200/80 p-3.5 flex flex-col sm:flex-row sm:items-start gap-3.5 text-base text-slate-800 leading-relaxed"
                >
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <span className="px-2.5 py-1 rounded-lg bg-[#0f2942] text-white text-xs font-bold shrink-0 mt-0.5 tabular-nums whitespace-nowrap">
                      {copy.stepLabel} {idx + 1}
                    </span>
                    <span className="flex-1 min-w-0">{point}</span>
                  </div>
                  <div className="w-full sm:w-36 aspect-[4/3] rounded-lg overflow-hidden border border-slate-200 bg-white shrink-0">
                    <SafeTopicImage
                      src={liveStep?.url || stepVisual.src}
                      fallbackSrc={stepVisual.fallbackSrc}
                      alt={
                        liveStep?.caption ||
                        `${copy.stepLabel} ${idx + 1} — ${lessonTitle}`
                      }
                      fallbackLabel={`${copy.stepLabel} ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* (d) Dedicated Practical Hands-On Section ("Ab Khud Karke Dekhein" + Pro Tips) */}
      <section
        id="studio-practical"
        aria-labelledby="practical-hands-on-heading"
        className="scroll-mt-20 rounded-2xl bg-emerald-50/60 border border-emerald-200 p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200/70 pb-3">
          <div className="space-y-0.5">
            <p className="text-[11px] font-bold text-emerald-700">
              {copy.practicalHandsOnKicker}
            </p>
            <div className="inline-flex items-center gap-2 text-[#0f2942]">
              <Hammer className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
              <h2
                id="practical-hands-on-heading"
                className="text-lg sm:text-xl font-bold"
              >
                {copy.practicalHandsOnHeading}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setVoiceState("idle");
              const ok = speakText(
                `${notes.exampleTitle}. ${notes.exampleBody}. ${resolvedProTips.join(". ")}`,
                effectiveSpeechCode,
                () => setNotesVoiceState("idle"),
                voiceSpeed,
                effectiveFallbackSpeechCode
              );
              if (ok) setNotesVoiceState("playing");
            }}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg bg-white border border-emerald-200 hover:border-emerald-600 text-xs font-semibold text-[#0f2942]"
          >
            <Volume2 className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
            <span>{copy.listenAudioBtn}</span>
          </button>
        </div>

        {/* Real-World Practical Exercise Card with Numbered Action Steps + Visual */}
        <div className="rounded-xl bg-white border border-emerald-200/90 p-4 sm:p-5 grid grid-cols-1 md:grid-cols-[210px_1fr] gap-4 items-start">
          {(() => {
            const practicalVisual = resolveStepVisualAsset(
              `${notes.exampleTitle} ${notes.exampleBody}`,
              lessonTitle,
              subjectTag,
              course.categoryId,
              1
            );
            return (
              <div className="aspect-[4/3] w-full rounded-xl overflow-hidden border border-emerald-200 bg-slate-100">
                <SafeTopicImage
                  src={stepImagesById.practical?.url || practicalVisual.src}
                  fallbackSrc={practicalVisual.fallbackSrc}
                  alt={
                    stepImagesById.practical?.caption ||
                    `${notes.exampleTitle} — ${lessonTitle}`
                  }
                  fallbackLabel={notes.exampleTitle}
                  className="w-full h-full object-cover"
                />
              </div>
            );
          })()}

          <div className="space-y-3 min-w-0">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
              <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" aria-hidden="true" />
              <span>
                {copy.practicalExerciseLabel} · {notes.exampleTitle}
              </span>
            </div>
            {practicalSteps.length > 1 ? (
              <ol className="space-y-2.5">
                {practicalSteps.map((stepText, pIdx) => (
                  <li
                    key={pIdx}
                    className="flex items-start gap-2.5 text-sm sm:text-base text-slate-800 leading-relaxed font-medium"
                  >
                    <span className="px-2 py-0.5 rounded-md bg-emerald-600 text-white text-xs font-bold shrink-0 mt-0.5 tabular-nums">
                      {pIdx + 1}
                    </span>
                    <span>{stepText}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm sm:text-base text-slate-800 leading-relaxed whitespace-pre-line font-medium">
                {notes.exampleBody}
              </p>
            )}
          </div>
        </div>

        {/* Pro Tips Card */}
        <div className="rounded-xl bg-[#0f2942] text-white p-4 sm:p-5 space-y-2.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{copy.practicalProTipsLabel}</span>
          </div>
          <ul className="space-y-2">
            {resolvedProTips.map((tip, tIdx) => (
              <li
                key={tIdx}
                className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-100 leading-relaxed"
              >
                <span className="w-5 h-5 rounded-md bg-emerald-600/80 text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                  {tIdx + 1}
                </span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Full Written Textbook ("Kitaab Ki Tarah Likha Hua Chapter") */}
      <LessonTextbookSection
        language={language}
        chapter={textbookChapter}
        subjectTag={subjectTag}
        categoryId={course.categoryId}
        stepImagesById={stepImagesById}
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
