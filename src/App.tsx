import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import {
  BlackboardSlide,
  CategoryId,
  CertificateRecord,
  Course,
  EducationLevel,
  Language,
  Lesson,
  LessonNoteContent,
  LocalizedText,
  NavTab,
  OfflineSavedLesson,
  TextbookChapter,
  TutorMessage,
  UploadedBookRecord,
} from "./types/education";
import { CATEGORIES, COURSES } from "./data/curriculum";
import { GirlsVocationalSkillCard } from "./data/girlsVocational";
import { ShieldCheck } from "lucide-react";
import { getWorldLanguage } from "./data/languages";
import { getUiCopy } from "./data/translations";
import { getCreatorCopy } from "./data/creatorTranslations";
import {
  CreatorAppCard,
  loadCreatorApps,
  resolveCreatorAppsForLanguage,
} from "./data/creatorProfile";
import {
  checkClientCooldown,
  sanitizeDisplayName,
  sanitizeTextInput,
  sanitizeTutorOutput,
} from "./utils/security";
import {
  loadCachedSearchCourse,
  loadCertificates,
  loadGeneratedCourses,
  loadLanguage,
  loadOfflineNotes,
  loadQuizScores,
  loadTutorHistory,
  loadUploadedBooks,
  loadVisitorProfile,
  saveCachedSearchCourse,
  saveCertificates,
  saveGeneratedCourses,
  saveLanguage,
  saveOfflineNotes,
  saveQuizScore,
  saveTutorHistory,
  saveUploadedBooks,
  TranslatedLessonBundle,
} from "./utils/storage";
import { getText } from "./utils/localize";
import { detectSearchQueryLanguage } from "./utils/languageDetector";
import { getLessonBlackboardSlides } from "./utils/blackboardBuilder";
import { buildCourseFromBookContent } from "./utils/bookParser";
import {
  GeneratedCoursePayload,
  generateCourseClient,
  generateCourseFromBookClient,
} from "./utils/aiClient";
import { useOnlineStatus } from "./hooks/usePwaAndDevice";
import { Header } from "./components/Header";
import { PWAInstallBanner } from "./components/PWAInstallBanner";
import { BottomNav } from "./components/BottomNav";
import { HomeView } from "./components/HomeView";
import { DeveloperAvatar } from "./components/DeveloperAvatar";
import { CreatorProfileModal } from "./components/CreatorProfileModal";
import { JoinWelcomeModal } from "./components/JoinWelcomeModal";
import { MoreAppsFooterSection } from "./components/MoreAppsFooterSection";
import type { DiplomaDraftInput } from "./components/CertificatesView";

const LessonView = lazy(() =>
  import("./components/LessonView").then((m) => ({ default: m.LessonView }))
);
const OfflineNotesView = lazy(() =>
  import("./components/OfflineNotesView").then((m) => ({
    default: m.OfflineNotesView,
  }))
);
const AiTutorView = lazy(() =>
  import("./components/AiTutorView").then((m) => ({ default: m.AiTutorView }))
);
const CertificatesView = lazy(() =>
  import("./components/CertificatesView").then((m) => ({
    default: m.CertificatesView,
  }))
);
const AdminUsersMonitorModal = lazy(() =>
  import("./components/AdminUsersMonitorModal").then((m) => ({
    default: m.AdminUsersMonitorModal,
  }))
);

function scrollToTopSafe(): void {
  try {
    if (typeof window !== "undefined" && typeof window.scrollTo === "function") {
      window.scrollTo({ top: 0 });
    }
  } catch {
    // ignore scroll errors in restricted environments
  }
}

function makeLocalizedField(val: string, lang: Language): LocalizedText {
  if (lang === "ur") return { en: val, ur: val };
  if (lang === "roman") return { en: val, roman: val };
  if (lang === "en") return { en: val };
  return { en: val, dynamic: val };
}

function makeLocalizedNotes(
  noteBlock: LessonNoteContent,
  lang: Language
): Lesson["notes"] {
  if (lang === "ur") return { en: noteBlock, ur: noteBlock };
  if (lang === "roman") return { en: noteBlock, roman: noteBlock };
  if (lang === "en") return { en: noteBlock };
  return { en: noteBlock, dynamic: noteBlock };
}

function makeLocalizedSlides(
  slides: BlackboardSlide[],
  lang: Language
): NonNullable<Lesson["blackboard"]> {
  if (lang === "ur") return { en: slides, ur: slides };
  if (lang === "roman") return { en: slides, roman: slides };
  if (lang === "en") return { en: slides };
  return { en: slides, dynamic: slides };
}

function makeLocalizedOptions(
  opts: string[],
  lang: Language
): Lesson["quiz"][number]["options"] {
  if (lang === "ur") return { en: opts, ur: opts };
  if (lang === "roman") return { en: opts, roman: opts };
  if (lang === "en") return { en: opts };
  return { en: opts, dynamic: opts };
}

function mapPayloadModulesToLessons(
  raw: GeneratedCoursePayload,
  courseId: string,
  topicFallback: string,
  lang: Language
): Lesson[] {
  const lessons: Lesson[] = [];
  let orderCounter = 1;

  (Array.isArray(raw.modules) ? raw.modules : []).forEach((mod, modIdx) => {
    (Array.isArray(mod.lessons) ? mod.lessons : []).forEach((les, lesIdx) => {
      const safeQuiz = Array.isArray(les.quiz)
        ? les.quiz.slice(0, 5).map((q, qIdx) => ({
            id: `${courseId}-m${modIdx}-l${lesIdx}-q${qIdx}`,
            question: makeLocalizedField(q.question || "", lang),
            options: makeLocalizedOptions(q.options ?? [], lang),
            correctIndex:
              typeof q.correctIndex === "number" &&
              q.correctIndex >= 0 &&
              q.correctIndex < (q.options?.length ?? 4)
                ? q.correctIndex
                : 0,
            explanation: makeLocalizedField(q.explanation || "", lang),
          }))
        : [];

      const noteBlock: LessonNoteContent = {
        overview: les.overview || les.summary,
        englishOverview: undefined,
        keyPoints: Array.isArray(les.keyPoints) ? les.keyPoints : [],
        exampleTitle: les.exampleTitle || "Example",
        exampleBody: les.exampleBody || "",
        proTips: Array.isArray(les.proTips)
          ? les.proTips
              .slice(0, 4)
              .map((tip) => sanitizeTutorOutput(String(tip), 220))
              .filter(Boolean)
          : undefined,
      };

      const safeSlides: BlackboardSlide[] = Array.isArray(les.blackboardSlides)
        ? les.blackboardSlides.map((s, sIdx) => ({
            stepNumber: s.stepNumber || sIdx + 1,
            title: s.title,
            visualType:
              s.visualType === "formula" ||
              s.visualType === "diagram" ||
              s.visualType === "code" ||
              s.visualType === "steps" ||
              s.visualType === "exercise"
                ? s.visualType
                : "steps",
            englishLine: undefined,
            boardLines: Array.isArray(s.boardLines) ? s.boardLines : [],
            diagramNodes: Array.isArray(s.diagramNodes)
              ? s.diagramNodes
              : undefined,
            narration: s.narration || s.title,
            practicePrompt:
              s.practicePrompt &&
              typeof s.practicePrompt.question === "string" &&
              Array.isArray(s.practicePrompt.options) &&
              s.practicePrompt.options.length >= 2
                ? {
                    question: sanitizeTutorOutput(s.practicePrompt.question, 240),
                    options: s.practicePrompt.options
                      .slice(0, 4)
                      .map((o) => sanitizeTutorOutput(String(o), 140)),
                    correctIndex:
                      typeof s.practicePrompt.correctIndex === "number"
                        ? s.practicePrompt.correctIndex
                        : 0,
                    explanation: sanitizeTutorOutput(
                      s.practicePrompt.explanation || "",
                      300
                    ),
                  }
                : undefined,
          }))
        : [];

      lessons.push({
        id: `${courseId}-lesson-${orderCounter}`,
        courseId,
        moduleTitle: makeLocalizedField(
          sanitizeTutorOutput(mod.moduleTitle || "", 120),
          lang
        ),
        order: orderCounter,
        durationMin: Math.max(3, Math.min(20, Number(les.durationMin) || 6)),
        youtubeSearchQuery: sanitizeTextInput(
          les.youtubeSearchQuery || `${topicFallback} ${les.title}`,
          140
        ),
        youtubeSearchQueryLocal: les.youtubeSearchQueryLocal
          ? sanitizeTextInput(les.youtubeSearchQueryLocal, 140)
          : undefined,
        title: makeLocalizedField(
          sanitizeTutorOutput(les.title || "", 160),
          lang
        ),
        summary: makeLocalizedField(
          sanitizeTutorOutput(les.summary || "", 400),
          lang
        ),
        notes: makeLocalizedNotes(noteBlock, lang),
        blackboard:
          safeSlides.length > 0
            ? makeLocalizedSlides(safeSlides, lang)
            : undefined,
        quiz: safeQuiz,
      });
      orderCounter++;
    });
  });

  return lessons;
}

export default function App() {
  const [language, setLanguage] = useState<Language>(() => loadLanguage());
  const [activeTab, setActiveTab] = useState<NavTab>("home");
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | "all">(
    "all"
  );
  const [selectedLevel, setSelectedLevel] = useState<EducationLevel>("all");
  const [activeCourseLesson, setActiveCourseLesson] = useState<{
    course: Course;
    lesson: Lesson;
    offlineReaderMode?: boolean;
  } | null>(null);

  const [generatedCourses, setGeneratedCourses] = useState<Course[]>(() =>
    loadGeneratedCourses()
  );
  const [isGeneratingCourse, setIsGeneratingCourse] = useState(false);
  const [loadingSkillId, setLoadingSkillId] = useState<string | null>(null);
  const [generationError, setGenerationError] = useState<string | null>(null);

  const [offlineNotes, setOfflineNotes] = useState<OfflineSavedLesson[]>(() =>
    loadOfflineNotes()
  );
  const [quizScores, setQuizScores] = useState<Record<string, number>>(() =>
    loadQuizScores()
  );
  const [certificates, setCertificates] = useState<CertificateRecord[]>(() =>
    loadCertificates()
  );
  const [tutorMessages, setTutorMessages] = useState<TutorMessage[]>(() =>
    loadTutorHistory()
  );
  const [tutorContext, setTutorContext] = useState<string | null>(null);
  const [activeTutorBook, setActiveTutorBook] = useState<{
    title: string;
    content: string;
  } | null>(null);
  const [autoExplainRequest, setAutoExplainRequest] = useState<{
    id: number;
    prompt: string;
  } | null>(null);

  const [uploadedBooks, setUploadedBooks] = useState<UploadedBookRecord[]>(() =>
    loadUploadedBooks()
  );
  const [isProcessingBook, setIsProcessingBook] = useState(false);
  const [bookError, setBookError] = useState<string | null>(null);
  const [creatorApps, setCreatorApps] = useState<CreatorAppCard[]>(() =>
    loadCreatorApps(getCreatorCopy(loadLanguage()))
  );
  const [creatorModalOpen, setCreatorModalOpen] = useState(false);
  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [adminMonitorOpen, setAdminMonitorOpen] = useState(false);
  const footerTapTimesRef = useRef<number[]>([]);
  const footerSingleTapTimerRef = useRef<number | null>(null);

  const isOnline = useOnlineStatus();
  const langMeta = getWorldLanguage(language);
  const resolvedCreatorApps = useMemo(
    () => resolveCreatorAppsForLanguage(creatorApps, getCreatorCopy(language)),
    [creatorApps, language]
  );

  useEffect(() => {
    return () => {
      if (footerSingleTapTimerRef.current !== null) {
        window.clearTimeout(footerSingleTapTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const profile = loadVisitorProfile();
    if (!profile || !profile.completed) {
      const id = window.setTimeout(() => {
        setJoinModalOpen(true);
      }, 450);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, []);

  const handleOpenStealthAdmin = () => {
    setCreatorModalOpen(false);
    setAdminMonitorOpen(true);
  };

  const handleFooterCreatorTap = () => {
    const now = Date.now();
    const recent = footerTapTimesRef.current.filter((t) => now - t <= 3000);
    recent.push(now);
    footerTapTimesRef.current = recent;

    if (footerSingleTapTimerRef.current !== null) {
      window.clearTimeout(footerSingleTapTimerRef.current);
      footerSingleTapTimerRef.current = null;
    }

    if (recent.length >= 5) {
      footerTapTimesRef.current = [];
      handleOpenStealthAdmin();
      return;
    }

    footerSingleTapTimerRef.current = window.setTimeout(() => {
      footerSingleTapTimerRef.current = null;
      setCreatorModalOpen(true);
    }, 260);
  };

  useEffect(() => {
    saveLanguage(language);
    if (typeof document !== "undefined" && document.documentElement) {
      document.documentElement.lang = langMeta.code;
      document.documentElement.dir = langMeta.isRtl ? "rtl" : "ltr";
    }
  }, [language, langMeta.code, langMeta.isRtl]);

  const savedLessonIds = useMemo(
    () => new Set(offlineNotes.map((n) => n.lessonId)),
    [offlineNotes]
  );

  const handleTabChange = (tab: NavTab) => {
    setActiveTab(tab);
    setActiveCourseLesson(null);
    scrollToTopSafe();
  };

  const handleOpenLesson = (
    course: Course,
    lesson: Lesson,
    offlineReaderMode = false
  ) => {
    setActiveCourseLesson({ course, lesson, offlineReaderMode });
    scrollToTopSafe();
  };

  const handleGenerateCourse = async (
    topic: string,
    level: EducationLevel
  ) => {
    const cleanTopic = sanitizeTextInput(topic, 140);
    if (!cleanTopic) {
      setGenerationError(getUiCopy(language).unsafeInputWarning);
      return;
    }

    const detectedLang = detectSearchQueryLanguage(cleanTopic, language);
    const activeLang = detectedLang || language;
    const activeLangMeta = getWorldLanguage(activeLang);
    const copy = getUiCopy(activeLang);

    if (activeLang !== language) {
      setLanguage(activeLang);
    }

    const persistedCachedCourse = loadCachedSearchCourse(
      cleanTopic,
      activeLang,
      level
    );
    if (persistedCachedCourse && persistedCachedCourse.lessons.length > 0) {
      handleOpenLesson(
        persistedCachedCourse,
        persistedCachedCourse.lessons[0],
        typeof navigator !== "undefined" && !navigator.onLine
      );
      return;
    }

    const cleanNormalized = cleanTopic.toLowerCase();
    const cachedMatch = generatedCourses.find((c) => {
      const titleCandidate = `${c.title.en} ${getText(c.title, activeLang)}`.toLowerCase();
      return (
        c.generatedLanguageCode === activeLang &&
        (c.educationLevel === level || level === "all") &&
        titleCandidate === cleanNormalized &&
        c.lessons.length > 0
      );
    });
    if (cachedMatch) {
      handleOpenLesson(
        cachedMatch,
        cachedMatch.lessons[0],
        typeof navigator !== "undefined" && !navigator.onLine
      );
      return;
    }

    const cooldown = checkClientCooldown("course_gen", 4000, 6);
    if (!cooldown.allowed) {
      setGenerationError(`${copy.rateLimitWaitMsg} (${cooldown.waitSeconds}s)`);
      return;
    }

    setGenerationError(null);
    setIsGeneratingCourse(true);

    try {
      const result = await generateCourseClient({
        topic: cleanTopic,
        educationLevel: level,
        language: activeLang,
        languageName: activeLangMeta.name,
        nativeLanguageName: activeLangMeta.nativeName,
        fallbackError: copy.apiNetworkFriendlyError,
      });

      if (!result.ok || !result.course) {
        throw new Error(result.error || copy.apiNetworkFriendlyError);
      }

      const raw = result.course;
      const validCategories: CategoryId[] = [
        "school",
        "english",
        "coding",
        "skills",
      ];
      const mappedCategory: CategoryId = validCategories.includes(
        raw.categoryType as CategoryId
      )
        ? (raw.categoryType as CategoryId)
        : "school";

      const courseId = `ai-course-${Date.now()}`;
      const lessons = mapPayloadModulesToLessons(
        raw,
        courseId,
        cleanTopic,
        activeLang
      );

      if (lessons.length === 0) {
        throw new Error("Could not build lessons from generated syllabus.");
      }

      const inferLevel = (
        inputTopic: string
      ): Exclude<EducationLevel, "all"> => {
        if (/\b(phd|doctoral|doctorate)\b/i.test(inputTopic)) return "phd";
        if (/\b(llm|master|msc|ma\b|mba|mphil)\b/i.test(inputTopic))
          return "masters";
        if (
          /\b(fsc|ics|icom|inter|college|1st\s*year|2nd\s*year|11th|12th|a[\s-]*level)\b/i.test(
            inputTopic
          )
        )
          return "college";
        if (
          /\b(board|matric|class\s*\d+|grade\s*\d+|7th|8th|9th|10th|cbse|ncert|icse|o[\s-]*level|igcse|school)\b/i.test(
            inputTopic
          )
        )
          return "school";
        if (
          /(repairing|parlor|parlour|makeup|bridal|dulhan|mehndi|silai|cooking|baking|stitching|vocational|پارلر|مہندی|سلائی)/i.test(
            inputTopic
          )
        )
          return "vocational";
        return "bachelors";
      };

      const resolvedLevel: Exclude<EducationLevel, "all"> =
        level === "all" ? inferLevel(cleanTopic) : level;

      const safeOutline = Array.isArray(raw.syllabusOutline)
        ? raw.syllabusOutline
            .slice(0, 16)
            .map((item) => sanitizeTutorOutput(String(item || ""), 120))
            .filter(Boolean)
        : undefined;

      const newCourse: Course = {
        id: courseId,
        categoryId: mappedCategory,
        educationLevel: resolvedLevel,
        isAiGenerated: true,
        generatedLanguageCode: activeLang,
        subjectTag: makeLocalizedField(raw.subjectTag || "Course", activeLang),
        title: makeLocalizedField(raw.courseTitle || cleanTopic, activeLang),
        description: makeLocalizedField(raw.description || "", activeLang),
        syllabusOutline:
          safeOutline && safeOutline.length > 0 ? safeOutline : undefined,
        lessons,
      };

      const updated = [newCourse, ...generatedCourses];
      setGeneratedCourses(updated);
      saveGeneratedCourses(updated);
      saveCachedSearchCourse(cleanTopic, activeLang, level, newCourse);

      if (newCourse.lessons[0]) {
        handleOpenLesson(newCourse, newCourse.lessons[0], false);
      }
    } catch (err: unknown) {
      setGenerationError(
        err instanceof Error
          ? err.message
          : "Network error while creating course."
      );
    } finally {
      setIsGeneratingCourse(false);
    }
  };

  const handleOpenVocationalSkill = async (skill: GirlsVocationalSkillCard) => {
    if (loadingSkillId) return;
    setGenerationError(null);

    const existing = generatedCourses.find(
      (c) =>
        c.id.startsWith(`ai-girl-${skill.id}-`) &&
        c.generatedLanguageCode === language &&
        c.lessons.length > 0
    );
    if (existing) {
      handleOpenLesson(existing, existing.lessons[0], false);
      return;
    }

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      handleOpenLesson(
        skill.fallbackCourse,
        skill.fallbackCourse.lessons[0],
        true
      );
      return;
    }

    const cooldown = checkClientCooldown("course_gen", 3000, 6);
    if (!cooldown.allowed) {
      handleOpenLesson(
        skill.fallbackCourse,
        skill.fallbackCourse.lessons[0],
        false
      );
      return;
    }

    setLoadingSkillId(skill.id);
    try {
      const copy = getUiCopy(language);
      const result = await generateCourseClient({
        topic: skill.topicPrompt,
        educationLevel: "vocational",
        language,
        languageName: langMeta.name,
        nativeLanguageName: langMeta.nativeName,
        fallbackError: copy.apiNetworkFriendlyError,
      });

      if (
        !result.ok ||
        !result.course ||
        !Array.isArray(result.course.modules)
      ) {
        handleOpenLesson(
          skill.fallbackCourse,
          skill.fallbackCourse.lessons[0],
          false
        );
        return;
      }

      const raw = result.course;
      const courseId = `ai-girl-${skill.id}-${Date.now()}`;
      const lessons = mapPayloadModulesToLessons(
        raw,
        courseId,
        skill.title.en,
        language
      );

      if (lessons.length === 0) {
        handleOpenLesson(
          skill.fallbackCourse,
          skill.fallbackCourse.lessons[0],
          false
        );
        return;
      }

      const newCourse: Course = {
        id: courseId,
        categoryId: "skills",
        educationLevel: "vocational",
        isAiGenerated: true,
        generatedLanguageCode: language,
        subjectTag: makeLocalizedField(raw.subjectTag || "Skills", language),
        title: makeLocalizedField(raw.courseTitle || skill.title.en, language),
        description: makeLocalizedField(raw.description || "", language),
        lessons,
      };

      const updated = [newCourse, ...generatedCourses];
      setGeneratedCourses(updated);
      saveGeneratedCourses(updated);
      handleOpenLesson(newCourse, newCourse.lessons[0], false);
    } catch {
      handleOpenLesson(
        skill.fallbackCourse,
        skill.fallbackCourse.lessons[0],
        false
      );
    } finally {
      setLoadingSkillId(null);
    }
  };

  const handleDeleteGeneratedCourse = (courseId: string) => {
    const updated = generatedCourses.filter((c) => c.id !== courseId);
    setGeneratedCourses(updated);
    saveGeneratedCourses(updated);
  };

  const handleToggleSaveOffline = (
    course: Course,
    lesson: Lesson,
    activeChapter?: TextbookChapter,
    activeTranslatedBundle?: TranslatedLessonBundle | null
  ) => {
    const exists = offlineNotes.some((n) => n.lessonId === lesson.id);
    let updated: OfflineSavedLesson[];
    if (exists) {
      updated = offlineNotes.filter((n) => n.lessonId !== lesson.id);
    } else {
      const today = new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
      const savedTextbookSnapshot = activeChapter
        ? {
            ...(lesson.textbookChapter ?? {}),
            ...(language === "ur"
              ? { ur: activeChapter }
              : language === "roman"
                ? { roman: activeChapter }
                : language === "en"
                  ? { en: activeChapter }
                  : { dynamic: activeChapter }),
          }
        : lesson.textbookChapter;

      const mergeLocalizedText = (
        base: LocalizedText,
        val?: string
      ): LocalizedText => {
        if (!val) return base;
        if (language === "ur") return { ...base, ur: val };
        if (language === "roman") return { ...base, roman: val };
        if (language === "en") return { ...base, en: val };
        return { ...base, dynamic: val };
      };

      const fullLessonSnapshot: Lesson = {
        ...lesson,
        title: mergeLocalizedText(
          lesson.title,
          activeTranslatedBundle?.lessonTitle
        ),
        summary: mergeLocalizedText(
          lesson.summary,
          activeTranslatedBundle?.lessonSummary
        ),
        notes: activeTranslatedBundle?.notes
          ? {
              ...lesson.notes,
              ...(language === "ur"
                ? { ur: activeTranslatedBundle.notes }
                : language === "roman"
                  ? { roman: activeTranslatedBundle.notes }
                  : language === "en"
                    ? { en: activeTranslatedBundle.notes }
                    : { dynamic: activeTranslatedBundle.notes }),
            }
          : lesson.notes,
        blackboard: activeTranslatedBundle?.blackboardSlides?.length
          ? {
              ...(lesson.blackboard ?? { en: getLessonBlackboardSlides(lesson, "en") }),
              ...(language === "ur"
                ? { ur: activeTranslatedBundle.blackboardSlides }
                : language === "roman"
                  ? { roman: activeTranslatedBundle.blackboardSlides }
                  : language === "en"
                    ? { en: activeTranslatedBundle.blackboardSlides }
                    : { dynamic: activeTranslatedBundle.blackboardSlides }),
            }
          : lesson.blackboard ?? {
              en: getLessonBlackboardSlides(lesson, "en"),
              roman: getLessonBlackboardSlides(lesson, "roman"),
              ur: getLessonBlackboardSlides(lesson, "ur"),
            },
        textbookChapter: savedTextbookSnapshot,
      };

      const newEntry: OfflineSavedLesson = {
        lessonId: lesson.id,
        courseId: course.id,
        categoryId: course.categoryId,
        savedAt: today,
        generatedLanguageCode: course.generatedLanguageCode ?? language,
        courseTitle: mergeLocalizedText(
          course.title,
          activeTranslatedBundle?.courseTitle
        ),
        lesson: fullLessonSnapshot,
      };
      updated = [newEntry, ...offlineNotes];
    }
    setOfflineNotes(updated);
    saveOfflineNotes(updated);
  };

  const handleRemoveOffline = (lessonId: string) => {
    const updated = offlineNotes.filter((n) => n.lessonId !== lessonId);
    setOfflineNotes(updated);
    saveOfflineNotes(updated);
  };

  const handleOpenOfflineLesson = (item: OfflineSavedLesson) => {
    const matchingCourse =
      generatedCourses.find((c) => c.id === item.courseId) ??
      COURSES.find((c) => c.id === item.courseId) ??
      ({
        id: item.courseId,
        categoryId: item.categoryId,
        educationLevel: "school",
        generatedLanguageCode: item.generatedLanguageCode,
        subjectTag: item.courseTitle,
        title: item.courseTitle,
        description: item.lesson.summary,
        lessons: [item.lesson],
      } satisfies Course);

    handleOpenLesson(matchingCourse, item.lesson, true);
  };

  const handleQuizCompleted = (lessonId: string, percent: number) => {
    const updated = saveQuizScore(lessonId, percent);
    setQuizScores(updated);
  };

  const handleCreateCertificate = (
    course: Course,
    lesson: Lesson,
    studentName: string,
    scorePercent: number
  ): CertificateRecord => {
    const category = CATEGORIES.find((c) => c.id === course.categoryId);
    const issuedAt = new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    const code = `TP-${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}-${Date.now().toString().slice(-4)}`;

    const cleanStudentName = sanitizeDisplayName(studentName) || "Student";
    const cert: CertificateRecord = {
      id: `cert-${Date.now()}`,
      studentName: cleanStudentName,
      lessonId: lesson.id,
      courseTitle: course.title,
      lessonTitle: lesson.title,
      categoryTitle: course.isAiGenerated
        ? course.subjectTag
        : category?.title ?? course.subjectTag,
      scorePercent,
      issuedAt,
      verificationCode: code,
    };

    const updated = [cert, ...certificates];
    setCertificates(updated);
    saveCertificates(updated);

    return cert;
  };

  const handleCreateDiploma = (draft: DiplomaDraftInput): CertificateRecord => {
    const code = `JFE-${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}-${Date.now().toString().slice(-4)}`;

    const cleanStudent = sanitizeDisplayName(draft.studentName) || "Student";
    const cleanFather = sanitizeDisplayName(draft.fatherName);
    const cleanCourse =
      sanitizeTextInput(draft.courseTitle, 120) || "Diploma Course";
    const cleanGrade = sanitizeTextInput(draft.gradeLabel, 24) || "A+";

    const cert: CertificateRecord = {
      id: `diploma-${Date.now()}`,
      studentName: cleanStudent,
      fatherName: cleanFather || undefined,
      gradeLabel: cleanGrade,
      certificateType: "diploma",
      lessonId: `diploma-${Date.now()}`,
      courseTitle: { en: cleanCourse, dynamic: cleanCourse },
      lessonTitle: { en: cleanCourse, dynamic: cleanCourse },
      categoryTitle: {
        en: "Official Diploma / Completion",
        dynamic: "Official Diploma / Completion",
      },
      scorePercent: Math.max(
        60,
        Math.min(100, Number(draft.scorePercent) || 90)
      ),
      issuedAt: sanitizeTextInput(draft.issueDate, 32),
      verificationCode: code,
    };

    const updated = [cert, ...certificates];
    setCertificates(updated);
    saveCertificates(updated);
    return cert;
  };

  const handleSubmitBook = async (payload: {
    title: string;
    educationLevel: Exclude<EducationLevel, "all">;
    content: string;
    sourceType: "file" | "pasted";
    fileName?: string;
  }) => {
    setBookError(null);
    setIsProcessingBook(true);

    const bookId = `book-${Date.now()}`;
    const courseId = `govt-course-${Date.now()}`;
    const addedAt = new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    const fallbackCourse = buildCourseFromBookContent({
      courseId,
      title: payload.title,
      subjectTag: "Govt Syllabus / Book",
      educationLevel: payload.educationLevel,
      content: payload.content,
      languageCode: language,
    });

    let finalCourse: Course = fallbackCourse;

    try {
      const canTryOnline =
        typeof navigator === "undefined" || navigator.onLine;
      const cooldown = checkClientCooldown("book_course", 4000, 5);

      if (canTryOnline && cooldown.allowed) {
        const result = await generateCourseFromBookClient({
          title: payload.title,
          bookText: payload.content.slice(0, 11_000),
          educationLevel: payload.educationLevel,
          language,
          languageName: langMeta.name,
          nativeLanguageName: langMeta.nativeName,
          fallbackError: getUiCopy(language).apiNetworkFriendlyError,
        });

        if (
          result.ok &&
          result.course &&
          Array.isArray(result.course.modules)
        ) {
          const raw: GeneratedCoursePayload = result.course;
          const aiLessons = mapPayloadModulesToLessons(
            raw,
            courseId,
            payload.title,
            language
          );

          if (aiLessons.length > 0) {
            finalCourse = {
              id: courseId,
              categoryId:
                payload.educationLevel === "vocational" ? "skills" : "school",
              educationLevel: payload.educationLevel,
              isAiGenerated: true,
              generatedLanguageCode: language,
              subjectTag: makeLocalizedField(
                sanitizeTextInput(raw.subjectTag || "Govt Syllabus", 60),
                language
              ),
              title: makeLocalizedField(
                sanitizeTutorOutput(raw.courseTitle || payload.title, 140),
                language
              ),
              description: makeLocalizedField(
                sanitizeTutorOutput(raw.description || "", 320),
                language
              ),
              lessons: aiLessons,
            };
          }
        }
      }
    } catch {
      // keep instant offline fallback course built from the uploaded book
    } finally {
      const nextCourses = [finalCourse, ...generatedCourses];
      setGeneratedCourses(nextCourses);
      saveGeneratedCourses(nextCourses);

      const newBook: UploadedBookRecord = {
        id: bookId,
        title: payload.title,
        subjectTag: "Govt Syllabus / Book",
        educationLevel: payload.educationLevel,
        sourceType: payload.sourceType,
        fileName: payload.fileName,
        content: payload.content,
        charCount: payload.content.length,
        addedAt,
        courseId: finalCourse.id,
      };
      const nextBooks = [newBook, ...uploadedBooks];
      setUploadedBooks(nextBooks);
      saveUploadedBooks(nextBooks);

      setIsProcessingBook(false);
      if (finalCourse.lessons[0]) {
        handleOpenLesson(
          finalCourse,
          finalCourse.lessons[0],
          typeof navigator !== "undefined" && !navigator.onLine
        );
      }
    }
  };

  const handleOpenBookCourse = (book: UploadedBookRecord) => {
    const existing = generatedCourses.find((c) => c.id === book.courseId);
    const course =
      existing ??
      buildCourseFromBookContent({
        courseId: book.courseId || `govt-course-${Date.now()}`,
        title: book.title,
        subjectTag: book.subjectTag,
        educationLevel: book.educationLevel,
        content: book.content,
        languageCode: language,
      });

    if (course.lessons[0]) {
      handleOpenLesson(
        course,
        course.lessons[0],
        typeof navigator !== "undefined" && !navigator.onLine
      );
    }
  };

  const handleAskTutorAboutBook = (book: UploadedBookRecord) => {
    setActiveTutorBook({ title: book.title, content: book.content });
    setTutorContext(book.title);
    setActiveCourseLesson(null);
    setActiveTab("tutor");
    scrollToTopSafe();
  };

  const handleDeleteBook = (bookId: string) => {
    const updated = uploadedBooks.filter((b) => b.id !== bookId);
    setUploadedBooks(updated);
    saveUploadedBooks(updated);
  };

  const handleTutorMessagesChange = (msgs: TutorMessage[]) => {
    setTutorMessages(msgs);
    saveTutorHistory(msgs);
  };

  const handleAskTutorWithContext = (
    contextTitle: string,
    notesSummary: string
  ) => {
    const copy = getUiCopy(language);
    setTutorContext(contextTitle);
    setAutoExplainRequest({
      id: Date.now(),
      prompt: `${copy.tutorQuickExplainAction}: ${contextTitle}\n\nSummary: ${notesSummary}`,
    });
    setActiveCourseLesson(null);
    setActiveTab("tutor");
    scrollToTopSafe();
  };

  return (
    <div
      dir={langMeta.isRtl ? "rtl" : "ltr"}
      className="min-h-screen bg-white text-slate-900 flex flex-col"
    >
      <Header
        language={language}
        onLanguageChange={setLanguage}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        offlineCount={offlineNotes.length}
        certCount={certificates.length}
        isOnline={isOnline}
        creatorApps={resolvedCreatorApps}
        onOpenCreatorProfile={() => setCreatorModalOpen(true)}
        onCreatorSecretTrigger={handleOpenStealthAdmin}
      />

      <PWAInstallBanner language={language} />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-6">
        <Suspense
          fallback={
            <div className="py-12 text-center text-sm text-slate-500">
              Loading...
            </div>
          }
        >
          {activeCourseLesson ? (
            <LessonView
              language={language}
              course={activeCourseLesson.course}
              lesson={activeCourseLesson.lesson}
              offlineReaderMode={activeCourseLesson.offlineReaderMode}
              isSavedOffline={savedLessonIds.has(activeCourseLesson.lesson.id)}
              onToggleSaveOffline={(activeChapter, activeBundle) =>
                handleToggleSaveOffline(
                  activeCourseLesson.course,
                  activeCourseLesson.lesson,
                  activeChapter,
                  activeBundle
                )
              }
              onBack={() => setActiveCourseLesson(null)}
              onAskTutorWithContext={handleAskTutorWithContext}
              bestScore={quizScores[activeCourseLesson.lesson.id]}
              onQuizCompleted={handleQuizCompleted}
              onCreateCertificate={(studentName, scorePercent) =>
                handleCreateCertificate(
                  activeCourseLesson.course,
                  activeCourseLesson.lesson,
                  studentName,
                  scorePercent
                )
              }
              onSelectLesson={(nextLesson) =>
                handleOpenLesson(
                  activeCourseLesson.course,
                  nextLesson,
                  activeCourseLesson.offlineReaderMode
                )
              }
              onViewCertificates={() => {
                setActiveCourseLesson(null);
                setActiveTab("certificates");
                scrollToTopSafe();
              }}
            />
          ) : activeTab === "home" ? (
            <HomeView
              language={language}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              selectedLevel={selectedLevel}
              onSelectLevel={setSelectedLevel}
              generatedCourses={generatedCourses}
              onGenerateCourse={handleGenerateCourse}
              onDeleteGeneratedCourse={handleDeleteGeneratedCourse}
              isGeneratingCourse={isGeneratingCourse}
              generationError={generationError}
              onOpenLesson={(course, lesson) =>
                handleOpenLesson(course, lesson, false)
              }
              onOpenVocationalSkill={handleOpenVocationalSkill}
              loadingSkillId={loadingSkillId}
              onOpenTutor={() => handleTabChange("tutor")}
              savedLessonIds={savedLessonIds}
              quizScores={quizScores}
              uploadedBooks={uploadedBooks}
              isProcessingBook={isProcessingBook}
              bookError={bookError}
              onSubmitBook={handleSubmitBook}
              onOpenBookCourse={handleOpenBookCourse}
              onAskTutorAboutBook={handleAskTutorAboutBook}
              onDeleteBook={handleDeleteBook}
            />
          ) : activeTab === "offline" ? (
            <OfflineNotesView
              language={language}
              savedNotes={offlineNotes}
              onOpenOfflineLesson={handleOpenOfflineLesson}
              onRemoveOfflineLesson={handleRemoveOffline}
              onBrowseCourses={() => handleTabChange("home")}
            />
          ) : activeTab === "tutor" ? (
            <AiTutorView
              language={language}
              messages={tutorMessages}
              onMessagesChange={handleTutorMessagesChange}
              lessonContext={tutorContext}
              bookContext={activeTutorBook}
              autoExplainRequest={autoExplainRequest}
              onClearAutoExplain={() => setAutoExplainRequest(null)}
              onClearContext={() => setTutorContext(null)}
              onClearBookContext={() => setActiveTutorBook(null)}
            />
          ) : (
            <CertificatesView
              language={language}
              certificates={certificates}
              onCreateDiploma={handleCreateDiploma}
              onBrowseCourses={() => handleTabChange("home")}
            />
          )}
        </Suspense>
      </main>

      <footer
        id="developer-credit"
        className="no-print w-full max-w-6xl mx-auto px-4 sm:px-6 pt-2 pb-20 lg:pb-8 space-y-4"
      >
        {/* More Apps & Official Group by Salman Arshad Jatt */}
        <MoreAppsFooterSection
          language={language}
          creatorApps={resolvedCreatorApps}
          onOpenCreatorProfile={() => setCreatorModalOpen(true)}
        />

        {/* Zero-Auth & Anti-Scam Trust Strip */}
        <div
          role="note"
          className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-emerald-950"
        >
          <div className="flex items-start sm:items-center gap-2">
            <ShieldCheck
              className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5 sm:mt-0"
              aria-hidden="true"
            />
            <span className="font-semibold">
              {getUiCopy(language).zeroAuthBadge}
            </span>
          </div>
          <span className="font-bold text-[#0f2942] shrink-0">
            {getUiCopy(language).antiScamBanner}
          </span>
        </div>

        <div className="border-t border-slate-200 pt-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleFooterCreatorTap}
            className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 transition-colors text-start"
          >
            <DeveloperAvatar sizeClass="w-7 h-7" px={28} />
            <span className="text-xs font-bold text-[#0f2942] leading-snug">
              {getCreatorCopy(language).tagline}
            </span>
          </button>
          <p className="text-xs text-slate-500">
            {getUiCopy(language).brandName} ·{" "}
            {getUiCopy(language).developerTagline}
          </p>
        </div>
      </footer>

      <CreatorProfileModal
        isOpen={creatorModalOpen}
        onClose={() => setCreatorModalOpen(false)}
        language={language}
        onAppsChange={setCreatorApps}
        onCreatorSecretTrigger={handleOpenStealthAdmin}
      />

      <JoinWelcomeModal
        isOpen={joinModalOpen}
        language={language}
        onComplete={() => setJoinModalOpen(false)}
      />

      {adminMonitorOpen && (
        <Suspense fallback={null}>
          <AdminUsersMonitorModal
            isOpen={adminMonitorOpen}
            onClose={() => setAdminMonitorOpen(false)}
          />
        </Suspense>
      )}

      <BottomNav
        language={language}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        offlineCount={offlineNotes.length}
        certCount={certificates.length}
      />
    </div>
  );
}
