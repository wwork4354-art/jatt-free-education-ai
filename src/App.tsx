import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import {
  BlackboardSlide,
  CategoryId,
  CertificateRecord,
  Course,
  EducationLevel,
  Language,
  Lesson,
  NavTab,
  OfflineSavedLesson,
  TutorMessage,
  UploadedBookRecord,
} from "./types/education";
import { CATEGORIES, COURSES } from "./data/curriculum";
import { GirlsVocationalSkillCard } from "./data/girlsVocational";
import { ShieldCheck } from "lucide-react";
import { getWorldLanguage } from "./data/languages";
import { getUiCopy } from "./data/translations";
import {
  checkClientCooldown,
  sanitizeDisplayName,
  sanitizeTextInput,
  sanitizeTutorOutput,
} from "./utils/security";
import {
  loadCertificates,
  loadGeneratedCourses,
  loadLanguage,
  loadOfflineNotes,
  loadQuizScores,
  loadTutorHistory,
  loadUploadedBooks,
  saveCertificates,
  saveGeneratedCourses,
  saveLanguage,
  saveOfflineNotes,
  saveQuizScore,
  saveTutorHistory,
  saveUploadedBooks,
} from "./utils/storage";
import { getLessonBlackboardSlides } from "./utils/blackboardBuilder";
import { buildCourseFromBookContent } from "./utils/bookParser";
import { safeFetchJson } from "./utils/safeFetch";
import { useOnlineStatus } from "./hooks/usePwaAndDevice";
import { Header } from "./components/Header";
import { PWAInstallBanner } from "./components/PWAInstallBanner";
import { BottomNav } from "./components/BottomNav";
import { HomeView } from "./components/HomeView";
import { DeveloperAvatar } from "./components/DeveloperAvatar";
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

interface GeneratedCoursePayload {
  courseTitle: string;
  subjectTag: string;
  description: string;
  categoryType?: string;
  syllabusOutline?: string[];
  modules: Array<{
    moduleTitle: string;
    lessons: Array<{
      title: string;
      summary: string;
      durationMin?: number;
      youtubeSearchQuery?: string;
      overview: string;
      keyPoints: string[];
      exampleTitle: string;
      exampleBody: string;
      blackboardSlides?: BlackboardSlide[];
      quiz: Array<{
        question: string;
        options: string[];
        correctIndex: number;
        explanation: string;
      }>;
    }>;
  }>;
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

  const isOnline = useOnlineStatus();
  const langMeta = getWorldLanguage(language);

  useEffect(() => {
    saveLanguage(language);
    document.documentElement.lang = langMeta.code;
    document.documentElement.dir = langMeta.isRtl ? "rtl" : "ltr";
  }, [language, langMeta.code, langMeta.isRtl]);

  const savedLessonIds = useMemo(
    () => new Set(offlineNotes.map((n) => n.lessonId)),
    [offlineNotes]
  );

  const handleTabChange = (tab: NavTab) => {
    setActiveTab(tab);
    setActiveCourseLesson(null);
    window.scrollTo({ top: 0 });
  };

  const handleOpenLesson = (
    course: Course,
    lesson: Lesson,
    offlineReaderMode = false
  ) => {
    setActiveCourseLesson({ course, lesson, offlineReaderMode });
    window.scrollTo({ top: 0 });
  };

  const handleGenerateCourse = async (
    topic: string,
    level: EducationLevel
  ) => {
    const copy = getUiCopy(language);
    const cleanTopic = sanitizeTextInput(topic, 140);
    if (!cleanTopic) {
      setGenerationError(copy.unsafeInputWarning);
      return;
    }

    const cleanNormalized = cleanTopic.toLowerCase();
    const cachedMatch = generatedCourses.find(
      (c) =>
        c.generatedLanguageCode === language &&
        c.title.en.toLowerCase().includes(cleanNormalized) &&
        c.lessons.length > 0
    );
    if (cachedMatch && typeof navigator !== "undefined" && !navigator.onLine) {
      handleOpenLesson(cachedMatch, cachedMatch.lessons[0], true);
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
      const result = await safeFetchJson<{
        course?: GeneratedCoursePayload;
        error?: string;
      }>(
        "/api/generate-course",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            topic: cleanTopic,
            educationLevel: level,
            language,
            languageName: langMeta.name,
            nativeLanguageName: langMeta.nativeName,
          }),
        },
        copy.apiNetworkFriendlyError
      );

      if (!result.ok || !result.data?.course) {
        throw new Error(result.error || copy.apiNetworkFriendlyError);
      }

      const raw = result.data.course;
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
      const lessons: Lesson[] = [];
      let orderCounter = 1;

      (Array.isArray(raw.modules) ? raw.modules : []).forEach(
        (mod, modIdx) => {
          (Array.isArray(mod.lessons) ? mod.lessons : []).forEach(
            (les, lesIdx) => {
              const safeQuiz = Array.isArray(les.quiz)
                ? les.quiz.slice(0, 5).map((q, qIdx) => ({
                    id: `${courseId}-m${modIdx}-l${lesIdx}-q${qIdx}`,
                    question: { en: q.question, dynamic: q.question },
                    options: {
                      en: q.options ?? [],
                      dynamic: q.options ?? [],
                    },
                    correctIndex:
                      typeof q.correctIndex === "number" &&
                      q.correctIndex >= 0 &&
                      q.correctIndex < (q.options?.length ?? 4)
                        ? q.correctIndex
                        : 0,
                    explanation: { en: q.explanation, dynamic: q.explanation },
                  }))
                : [];

              const noteBlock = {
                overview: les.overview || les.summary,
                keyPoints: Array.isArray(les.keyPoints) ? les.keyPoints : [],
                exampleTitle: les.exampleTitle || "Example",
                exampleBody: les.exampleBody || "",
              };

              const safeSlides: BlackboardSlide[] = Array.isArray(
                les.blackboardSlides
              )
                ? les.blackboardSlides.map((s, sIdx) => ({
                    stepNumber: s.stepNumber || sIdx + 1,
                    title: s.title,
                    visualType:
                      s.visualType === "formula" ||
                      s.visualType === "diagram" ||
                      s.visualType === "code" ||
                      s.visualType === "steps"
                        ? s.visualType
                        : "steps",
                    boardLines: Array.isArray(s.boardLines) ? s.boardLines : [],
                    diagramNodes: Array.isArray(s.diagramNodes)
                      ? s.diagramNodes
                      : undefined,
                    narration: s.narration || s.title,
                  }))
                : [];

              lessons.push({
                id: `${courseId}-lesson-${orderCounter}`,
                courseId,
                moduleTitle: {
                  en: sanitizeTutorOutput(mod.moduleTitle || "", 120),
                  dynamic: sanitizeTutorOutput(mod.moduleTitle || "", 120),
                },
                order: orderCounter,
                durationMin: Math.max(
                  3,
                  Math.min(20, Number(les.durationMin) || 6)
                ),
                youtubeSearchQuery: sanitizeTextInput(
                  les.youtubeSearchQuery || `${cleanTopic} ${les.title}`,
                  140
                ),
                title: {
                  en: sanitizeTutorOutput(les.title || "", 160),
                  dynamic: sanitizeTutorOutput(les.title || "", 160),
                },
                summary: {
                  en: sanitizeTutorOutput(les.summary || "", 400),
                  dynamic: sanitizeTutorOutput(les.summary || "", 400),
                },
                notes: {
                  en: noteBlock,
                  dynamic: noteBlock,
                },
                blackboard:
                  safeSlides.length > 0
                    ? { en: safeSlides, dynamic: safeSlides }
                    : undefined,
                quiz: safeQuiz,
              });
              orderCounter++;
            }
          );
        }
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
        if (/\b(fsc|ics|icom|inter|college|11th|12th|a[\s-]*level)\b/i.test(inputTopic))
          return "college";
        if (
          /\b(board|matric|class\s*\d+|grade\s*\d+|9th|10th|cbse|ncert|icse|o[\s-]*level|igcse|school)\b/i.test(
            inputTopic
          )
        )
          return "school";
        if (
          /\b(repairing|parlor|mehndi|silai|cooking|baking|stitching|vocational)\b/i.test(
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
            .slice(0, 14)
            .map((item) => sanitizeTutorOutput(String(item || ""), 120))
            .filter(Boolean)
        : undefined;

      const newCourse: Course = {
        id: courseId,
        categoryId: mappedCategory,
        educationLevel: resolvedLevel,
        isAiGenerated: true,
        generatedLanguageCode: language,
        subjectTag: { en: raw.subjectTag, dynamic: raw.subjectTag },
        title: { en: raw.courseTitle, dynamic: raw.courseTitle },
        description: { en: raw.description, dynamic: raw.description },
        syllabusOutline: safeOutline && safeOutline.length > 0 ? safeOutline : undefined,
        lessons,
      };

      const updated = [newCourse, ...generatedCourses];
      setGeneratedCourses(updated);
      saveGeneratedCourses(updated);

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
      handleOpenLesson(skill.fallbackCourse, skill.fallbackCourse.lessons[0], true);
      return;
    }

    const cooldown = checkClientCooldown("course_gen", 3000, 6);
    if (!cooldown.allowed) {
      handleOpenLesson(skill.fallbackCourse, skill.fallbackCourse.lessons[0], false);
      return;
    }

    setLoadingSkillId(skill.id);
    try {
      const copy = getUiCopy(language);
      const result = await safeFetchJson<{
        course?: GeneratedCoursePayload;
        error?: string;
      }>(
        "/api/generate-course",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            topic: skill.topicPrompt,
            educationLevel: "vocational",
            language,
            languageName: langMeta.name,
            nativeLanguageName: langMeta.nativeName,
          }),
        },
        copy.apiNetworkFriendlyError
      );

      if (
        !result.ok ||
        !result.data?.course ||
        !Array.isArray(result.data.course.modules)
      ) {
        handleOpenLesson(skill.fallbackCourse, skill.fallbackCourse.lessons[0], false);
        return;
      }

      const raw = result.data.course;
      const courseId = `ai-girl-${skill.id}-${Date.now()}`;
      const lessons: Lesson[] = [];
      let orderCounter = 1;

      raw.modules.forEach((mod, modIdx) => {
        (Array.isArray(mod.lessons) ? mod.lessons : []).forEach(
          (les, lesIdx) => {
            const safeQuiz = Array.isArray(les.quiz)
              ? les.quiz.slice(0, 5).map((q, qIdx) => ({
                  id: `${courseId}-m${modIdx}-l${lesIdx}-q${qIdx}`,
                  question: { en: q.question, dynamic: q.question },
                  options: {
                    en: q.options ?? [],
                    dynamic: q.options ?? [],
                  },
                  correctIndex:
                    typeof q.correctIndex === "number" &&
                    q.correctIndex >= 0 &&
                    q.correctIndex < (q.options?.length ?? 4)
                      ? q.correctIndex
                      : 0,
                  explanation: { en: q.explanation, dynamic: q.explanation },
                }))
              : [];

            const noteBlock = {
              overview: les.overview || les.summary,
              keyPoints: Array.isArray(les.keyPoints) ? les.keyPoints : [],
              exampleTitle: les.exampleTitle || "Example",
              exampleBody: les.exampleBody || "",
            };

            const safeSlides: BlackboardSlide[] = Array.isArray(
              les.blackboardSlides
            )
              ? les.blackboardSlides.map((s, sIdx) => ({
                  stepNumber: s.stepNumber || sIdx + 1,
                  title: s.title,
                  visualType:
                    s.visualType === "formula" ||
                    s.visualType === "diagram" ||
                    s.visualType === "code" ||
                    s.visualType === "steps"
                      ? s.visualType
                      : "steps",
                  boardLines: Array.isArray(s.boardLines) ? s.boardLines : [],
                  diagramNodes: Array.isArray(s.diagramNodes)
                    ? s.diagramNodes
                    : undefined,
                  narration: s.narration || s.title,
                }))
              : [];

            lessons.push({
              id: `${courseId}-lesson-${orderCounter}`,
              courseId,
              moduleTitle: { en: mod.moduleTitle, dynamic: mod.moduleTitle },
              order: orderCounter,
              durationMin: Math.max(
                3,
                Math.min(20, Number(les.durationMin) || 6)
              ),
              youtubeSearchQuery:
                les.youtubeSearchQuery || `${skill.title.en} ${les.title}`,
              title: { en: les.title, dynamic: les.title },
              summary: { en: les.summary, dynamic: les.summary },
              notes: {
                en: noteBlock,
                dynamic: noteBlock,
              },
              blackboard:
                safeSlides.length > 0
                  ? { en: safeSlides, dynamic: safeSlides }
                  : undefined,
              quiz: safeQuiz,
            });
            orderCounter++;
          }
        );
      });

      if (lessons.length === 0) {
        handleOpenLesson(skill.fallbackCourse, skill.fallbackCourse.lessons[0], false);
        return;
      }

      const newCourse: Course = {
        id: courseId,
        categoryId: "skills",
        educationLevel: "vocational",
        isAiGenerated: true,
        generatedLanguageCode: language,
        subjectTag: { en: raw.subjectTag, dynamic: raw.subjectTag },
        title: { en: raw.courseTitle, dynamic: raw.courseTitle },
        description: { en: raw.description, dynamic: raw.description },
        lessons,
      };

      const updated = [newCourse, ...generatedCourses];
      setGeneratedCourses(updated);
      saveGeneratedCourses(updated);
      handleOpenLesson(newCourse, newCourse.lessons[0], false);
    } catch {
      handleOpenLesson(skill.fallbackCourse, skill.fallbackCourse.lessons[0], false);
    } finally {
      setLoadingSkillId(null);
    }
  };

  const handleDeleteGeneratedCourse = (courseId: string) => {
    const updated = generatedCourses.filter((c) => c.id !== courseId);
    setGeneratedCourses(updated);
    saveGeneratedCourses(updated);
  };

  const handleToggleSaveOffline = (course: Course, lesson: Lesson) => {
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
      // Snapshot blackboard slides across languages so animated Visual Blackboard works 100% offline
      const fullLessonSnapshot: Lesson = {
        ...lesson,
        blackboard: lesson.blackboard ?? {
          en: getLessonBlackboardSlides(lesson, "en"),
          roman: getLessonBlackboardSlides(lesson, "roman"),
          ur: getLessonBlackboardSlides(lesson, "ur"),
        },
      };

      const newEntry: OfflineSavedLesson = {
        lessonId: lesson.id,
        courseId: course.id,
        categoryId: course.categoryId,
        savedAt: today,
        courseTitle: course.title,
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
      scorePercent: Math.max(60, Math.min(100, Number(draft.scorePercent) || 90)),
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
        const result = await safeFetchJson<{
          course?: GeneratedCoursePayload;
          error?: string;
        }>(
          "/api/generate-course-from-book",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: payload.title,
              bookText: payload.content.slice(0, 11_000),
              educationLevel: payload.educationLevel,
              language,
              languageName: langMeta.name,
              nativeLanguageName: langMeta.nativeName,
            }),
          },
          getUiCopy(language).apiNetworkFriendlyError
        );

        if (
          result.ok &&
          result.data?.course &&
          Array.isArray(result.data.course.modules)
        ) {
          const raw = result.data.course;
          const aiLessons: Lesson[] = [];
          let orderCounter = 1;

          raw.modules.forEach((mod, modIdx) => {
            (Array.isArray(mod.lessons) ? mod.lessons : []).forEach(
              (les, lesIdx) => {
                const safeQuiz = Array.isArray(les.quiz)
                  ? les.quiz.slice(0, 5).map((q, qIdx) => ({
                      id: `${courseId}-m${modIdx}-l${lesIdx}-q${qIdx}`,
                      question: { en: q.question, dynamic: q.question },
                      options: {
                        en: q.options ?? [],
                        dynamic: q.options ?? [],
                      },
                      correctIndex:
                        typeof q.correctIndex === "number" &&
                        q.correctIndex >= 0 &&
                        q.correctIndex < (q.options?.length ?? 4)
                          ? q.correctIndex
                          : 0,
                      explanation: {
                        en: q.explanation,
                        dynamic: q.explanation,
                      },
                    }))
                  : [];

                const noteBlock = {
                  overview: les.overview || les.summary,
                  keyPoints: Array.isArray(les.keyPoints) ? les.keyPoints : [],
                  exampleTitle: les.exampleTitle || "Textbook Example",
                  exampleBody: les.exampleBody || "",
                };

                const safeSlides: BlackboardSlide[] = Array.isArray(
                  les.blackboardSlides
                )
                  ? les.blackboardSlides.map((s, sIdx) => ({
                      stepNumber: s.stepNumber || sIdx + 1,
                      title: s.title,
                      visualType:
                        s.visualType === "formula" ||
                        s.visualType === "diagram" ||
                        s.visualType === "code" ||
                        s.visualType === "steps"
                          ? s.visualType
                          : "steps",
                      boardLines: Array.isArray(s.boardLines)
                        ? s.boardLines
                        : [],
                      diagramNodes: Array.isArray(s.diagramNodes)
                        ? s.diagramNodes
                        : undefined,
                      narration: s.narration || s.title,
                    }))
                  : [];

                aiLessons.push({
                  id: `${courseId}-lesson-${orderCounter}`,
                  courseId,
                  moduleTitle: {
                    en: sanitizeTutorOutput(mod.moduleTitle || "", 120),
                    dynamic: sanitizeTutorOutput(mod.moduleTitle || "", 120),
                  },
                  order: orderCounter,
                  durationMin: Math.max(
                    3,
                    Math.min(20, Number(les.durationMin) || 6)
                  ),
                  youtubeSearchQuery: sanitizeTextInput(
                    les.youtubeSearchQuery || `${payload.title} ${les.title}`,
                    140
                  ),
                  title: {
                    en: sanitizeTutorOutput(les.title || "", 160),
                    dynamic: sanitizeTutorOutput(les.title || "", 160),
                  },
                  summary: {
                    en: sanitizeTutorOutput(les.summary || "", 400),
                    dynamic: sanitizeTutorOutput(les.summary || "", 400),
                  },
                  notes: { en: noteBlock, dynamic: noteBlock },
                  blackboard:
                    safeSlides.length > 0
                      ? { en: safeSlides, dynamic: safeSlides }
                      : undefined,
                  quiz: safeQuiz,
                });
                orderCounter++;
              }
            );
          });

          if (aiLessons.length > 0) {
            finalCourse = {
              id: courseId,
              categoryId:
                payload.educationLevel === "vocational" ? "skills" : "school",
              educationLevel: payload.educationLevel,
              isAiGenerated: true,
              generatedLanguageCode: language,
              subjectTag: {
                en: sanitizeTextInput(raw.subjectTag || "Govt Syllabus", 60),
                dynamic: sanitizeTextInput(
                  raw.subjectTag || "Govt Syllabus",
                  60
                ),
              },
              title: {
                en: sanitizeTutorOutput(raw.courseTitle || payload.title, 140),
                dynamic: sanitizeTutorOutput(
                  raw.courseTitle || payload.title,
                  140
                ),
              },
              description: {
                en: sanitizeTutorOutput(raw.description || "", 320),
                dynamic: sanitizeTutorOutput(raw.description || "", 320),
              },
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
    window.scrollTo({ top: 0 });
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
    window.scrollTo({ top: 0 });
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
              onToggleSaveOffline={() =>
                handleToggleSaveOffline(
                  activeCourseLesson.course,
                  activeCourseLesson.lesson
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
                window.scrollTo({ top: 0 });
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
        className="no-print w-full max-w-6xl mx-auto px-4 sm:px-6 pt-2 pb-20 lg:pb-8 space-y-3"
      >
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
          <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200">
            <DeveloperAvatar sizeClass="w-7 h-7" px={28} />
            <span className="text-xs font-bold text-[#0f2942] leading-snug">
              {getUiCopy(language).createdByDeveloper}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            {getUiCopy(language).brandName} ·{" "}
            {getUiCopy(language).developerTagline}
          </p>
        </div>
      </footer>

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
