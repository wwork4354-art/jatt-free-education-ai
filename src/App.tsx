import { useEffect, useMemo, useState } from "react";
import {
  CategoryId,
  CertificateRecord,
  Course,
  EducationLevel,
  Language,
  Lesson,
  NavTab,
  OfflineSavedLesson,
  TutorMessage,
} from "./types/education";
import { CATEGORIES, COURSES } from "./data/curriculum";
import { getWorldLanguage } from "./data/languages";
import { getUiCopy } from "./data/translations";
import {
  loadCertificates,
  loadGeneratedCourses,
  loadLanguage,
  loadOfflineNotes,
  loadQuizScores,
  loadTutorHistory,
  saveCertificates,
  saveGeneratedCourses,
  saveLanguage,
  saveOfflineNotes,
  saveQuizScore,
  saveTutorHistory,
} from "./utils/storage";
import { Header } from "./components/Header";
import { BottomNav } from "./components/BottomNav";
import { HomeView } from "./components/HomeView";
import { LessonView } from "./components/LessonView";
import { OfflineNotesView } from "./components/OfflineNotesView";
import { AiTutorView } from "./components/AiTutorView";
import { CertificatesView } from "./components/CertificatesView";

interface GeneratedCoursePayload {
  courseTitle: string;
  subjectTag: string;
  description: string;
  categoryType?: string;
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
  const [autoExplainRequest, setAutoExplainRequest] = useState<{
    id: number;
    prompt: string;
  } | null>(null);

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
    setGenerationError(null);
    setIsGeneratingCourse(true);

    try {
      const res = await fetch("/api/generate-course", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          educationLevel: level,
          language,
          languageName: langMeta.name,
          nativeLanguageName: langMeta.nativeName,
        }),
      });

      const data = (await res.json()) as {
        course?: GeneratedCoursePayload;
        error?: string;
      };

      if (!res.ok || !data.course) {
        throw new Error(
          data.error || "Could not generate syllabus. Please try again."
        );
      }

      const raw = data.course;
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

      raw.modules.forEach((mod, modIdx) => {
        mod.lessons.forEach((les, lesIdx) => {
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

          lessons.push({
            id: `${courseId}-lesson-${orderCounter}`,
            courseId,
            moduleTitle: { en: mod.moduleTitle, dynamic: mod.moduleTitle },
            order: orderCounter,
            durationMin: Math.max(3, Math.min(20, Number(les.durationMin) || 6)),
            youtubeSearchQuery:
              les.youtubeSearchQuery || `${topic} ${les.title}`,
            title: { en: les.title, dynamic: les.title },
            summary: { en: les.summary, dynamic: les.summary },
            notes: {
              en: noteBlock,
              dynamic: noteBlock,
            },
            quiz: safeQuiz,
          });
          orderCounter++;
        });
      });

      const resolvedLevel: Exclude<EducationLevel, "all"> =
        level === "all" ? "bachelors" : level;

      const newCourse: Course = {
        id: courseId,
        categoryId: mappedCategory,
        educationLevel: resolvedLevel,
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
      const newEntry: OfflineSavedLesson = {
        lessonId: lesson.id,
        courseId: course.id,
        categoryId: course.categoryId,
        savedAt: today,
        courseTitle: course.title,
        lesson,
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

    const cert: CertificateRecord = {
      id: `cert-${Date.now()}`,
      studentName,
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
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-24 lg:pb-12">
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
            onOpenTutor={() => handleTabChange("tutor")}
            savedLessonIds={savedLessonIds}
            quizScores={quizScores}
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
            autoExplainRequest={autoExplainRequest}
            onClearAutoExplain={() => setAutoExplainRequest(null)}
            onClearContext={() => setTutorContext(null)}
          />
        ) : (
          <CertificatesView
            language={language}
            certificates={certificates}
            onBrowseCourses={() => handleTabChange("home")}
          />
        )}
      </main>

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
