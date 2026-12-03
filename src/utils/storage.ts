import {
  CertificateRecord,
  Course,
  Language,
  LanguageLearningPack,
  LanguageProficiencyLevel,
  OfflineSavedLesson,
  TextbookChapter,
  TutorMessage,
  UploadedBookRecord,
} from "../types/education";
import {
  sanitizeDisplayName,
  sanitizeTextInput,
  sanitizeTutorOutput,
  sanitizeYouTubeId,
} from "./security";

const KEYS = {
  LANGUAGE: "taleempocket_lang_v1",
  OFFLINE_NOTES: "taleempocket_offline_notes_v1",
  GENERATED_COURSES: "taleempocket_generated_courses_v1",
  QUIZ_SCORES: "taleempocket_quiz_scores_v1",
  CERTIFICATES: "taleempocket_certificates_v1",
  TUTOR_HISTORY: "taleempocket_tutor_chat_v1",
  CUSTOM_LANG_PACKS: "taleempocket_custom_lang_packs_v1",
  LANG_PROGRESS: "taleempocket_lang_progress_v1",
  UPLOADED_BOOKS: "taleempocket_uploaded_books_v1",
  TEXTBOOK_CACHE: "taleempocket_textbook_cache_v2",
};

function getSafeLocalStorage(): Storage | null {
  try {
    if (
      typeof window !== "undefined" &&
      typeof window.localStorage !== "undefined" &&
      window.localStorage !== null
    ) {
      return window.localStorage;
    }
  } catch {
    // ignore storage access errors in private mode or SSR
  }
  return null;
}

const VALID_LEVELS = new Set<LanguageProficiencyLevel>([
  "beginner",
  "elementary",
  "intermediate",
  "fluent",
]);

function safeParseJson<T>(raw: string | null): T | null {
  if (!raw || raw.length > 512_000) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function loadLanguage(): Language {
  try {
    const val = getSafeLocalStorage()?.getItem(KEYS.LANGUAGE);
    if (val && typeof val === "string" && /^[a-z]{2,10}$/i.test(val.trim())) {
      return val.trim();
    }
  } catch {
    // ignore storage errors on restricted browsers
  }
  return "en";
}

export function saveLanguage(lang: Language): void {
  try {
    const clean = sanitizeTextInput(lang, 10);
    if (clean) {
      getSafeLocalStorage()?.setItem(KEYS.LANGUAGE, clean);
    }
  } catch {
    // ignore
  }
}

export function loadOfflineNotes(): OfflineSavedLesson[] {
  try {
    const parsed = safeParseJson<unknown[]>(
      getSafeLocalStorage()?.getItem(KEYS.OFFLINE_NOTES) ?? null
    );
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is OfflineSavedLesson =>
          Boolean(item) &&
          typeof item === "object" &&
          typeof (item as OfflineSavedLesson).lessonId === "string" &&
          typeof (item as OfflineSavedLesson).courseId === "string" &&
          Boolean((item as OfflineSavedLesson).lesson) &&
          typeof (item as OfflineSavedLesson).lesson === "object"
      )
      .slice(0, 30)
      .map((item) => ({
        ...item,
        lessonId: sanitizeTextInput(item.lessonId, 100),
        courseId: sanitizeTextInput(item.courseId, 100),
        savedAt: sanitizeTextInput(item.savedAt || "", 40),
        generatedLanguageCode: item.generatedLanguageCode
          ? sanitizeTextInput(item.generatedLanguageCode, 16)
          : undefined,
        lesson: {
          ...item.lesson,
          youtubeId: sanitizeYouTubeId(item.lesson.youtubeId) ?? undefined,
          youtubeSearchQuery: item.lesson.youtubeSearchQuery
            ? sanitizeTextInput(item.lesson.youtubeSearchQuery, 140)
            : undefined,
        },
      }));
  } catch {
    return [];
  }
}

export function saveOfflineNotes(notes: OfflineSavedLesson[]): void {
  try {
    getSafeLocalStorage()?.setItem(
      KEYS.OFFLINE_NOTES,
      JSON.stringify(notes.slice(0, 30))
    );
  } catch {
    // ignore quota errors
  }
}

export function loadGeneratedCourses(): Course[] {
  try {
    const parsed = safeParseJson<unknown[]>(
      getSafeLocalStorage()?.getItem(KEYS.GENERATED_COURSES) ?? null
    );
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (c): c is Course =>
          Boolean(c) &&
          typeof c === "object" &&
          typeof (c as Course).id === "string" &&
          Array.isArray((c as Course).lessons) &&
          (c as Course).lessons.length > 0
      )
      .slice(0, 15)
      .map((c) => ({
        ...c,
        id: sanitizeTextInput(c.id, 100),
        lessons: c.lessons.slice(0, 12).map((l) => ({
          ...l,
          durationMin: Math.max(
            1,
            Math.min(60, Number(l.durationMin) || 6)
          ),
          youtubeId: sanitizeYouTubeId(l.youtubeId) ?? undefined,
          youtubeSearchQuery: l.youtubeSearchQuery
            ? sanitizeTextInput(l.youtubeSearchQuery, 140)
            : undefined,
        })),
      }));
  } catch {
    return [];
  }
}

export function saveGeneratedCourses(courses: Course[]): void {
  try {
    getSafeLocalStorage()?.setItem(
      KEYS.GENERATED_COURSES,
      JSON.stringify(courses.slice(0, 15))
    );
  } catch {
    // ignore quota errors
  }
}

export function loadQuizScores(): Record<string, number> {
  try {
    const parsed = safeParseJson<Record<string, unknown>>(
      getSafeLocalStorage()?.getItem(KEYS.QUIZ_SCORES) ?? null
    );
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    const clean: Record<string, number> = {};
    for (const [k, v] of Object.entries(parsed).slice(0, 100)) {
      const safeKey = sanitizeTextInput(k, 100);
      const num = Number(v);
      if (safeKey && Number.isFinite(num)) {
        clean[safeKey] = Math.max(0, Math.min(100, Math.round(num)));
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveQuizScore(
  lessonId: string,
  percent: number
): Record<string, number> {
  const safeId = sanitizeTextInput(lessonId, 100);
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const current = loadQuizScores();
  if (!safeId) return current;
  const prev = current[safeId] ?? 0;
  const updated = { ...current, [safeId]: Math.max(prev, clamped) };
  try {
    getSafeLocalStorage()?.setItem(KEYS.QUIZ_SCORES, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
}

export function loadCertificates(): CertificateRecord[] {
  try {
    const parsed = safeParseJson<unknown[]>(
      getSafeLocalStorage()?.getItem(KEYS.CERTIFICATES) ?? null
    );
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (c): c is CertificateRecord =>
          Boolean(c) &&
          typeof c === "object" &&
          typeof (c as CertificateRecord).id === "string" &&
          typeof (c as CertificateRecord).studentName === "string"
      )
      .slice(0, 50)
      .map((c) => ({
        ...c,
        id: sanitizeTextInput(c.id, 80),
        studentName: sanitizeDisplayName(c.studentName) || "Student",
        fatherName: c.fatherName
          ? sanitizeDisplayName(c.fatherName)
          : undefined,
        gradeLabel: c.gradeLabel
          ? sanitizeTextInput(c.gradeLabel, 30)
          : undefined,
        certificateType:
          c.certificateType === "diploma" ? "diploma" : "lesson",
        scorePercent: Math.max(
          0,
          Math.min(100, Math.round(Number(c.scorePercent) || 0))
        ),
        issuedAt: sanitizeTextInput(c.issuedAt || "", 40),
        verificationCode: sanitizeTextInput(c.verificationCode || "", 40),
      }));
  } catch {
    return [];
  }
}

export function saveCertificates(certs: CertificateRecord[]): void {
  try {
    getSafeLocalStorage()?.setItem(
      KEYS.CERTIFICATES,
      JSON.stringify(certs.slice(0, 50))
    );
  } catch {
    // ignore
  }
}

export function loadTutorHistory(): TutorMessage[] {
  try {
    const parsed = safeParseJson<unknown[]>(
      getSafeLocalStorage()?.getItem(KEYS.TUTOR_HISTORY) ?? null
    );
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (m): m is TutorMessage =>
          Boolean(m) &&
          typeof m === "object" &&
          ((m as TutorMessage).role === "user" ||
            (m as TutorMessage).role === "assistant") &&
          typeof (m as TutorMessage).text === "string"
      )
      .slice(-20)
      .map((m) => ({
        id: sanitizeTextInput(String(m.id || `m-${Date.now()}`), 60),
        role: m.role,
        text: sanitizeTutorOutput(m.text, 2500),
        timestamp: sanitizeTextInput(String(m.timestamp || ""), 20),
      }));
  } catch {
    return [];
  }
}

export function saveTutorHistory(messages: TutorMessage[]): void {
  try {
    getSafeLocalStorage()?.setItem(
      KEYS.TUTOR_HISTORY,
      JSON.stringify(messages.slice(-20))
    );
  } catch {
    // ignore
  }
}

export function getOfflineStorageKb(): number {
  try {
    const storage = getSafeLocalStorage();
    if (!storage) return 0;
    const notesRaw = storage.getItem(KEYS.OFFLINE_NOTES) ?? "";
    const certsRaw = storage.getItem(KEYS.CERTIFICATES) ?? "";
    const customRaw = storage.getItem(KEYS.GENERATED_COURSES) ?? "";
    const langRaw = storage.getItem(KEYS.CUSTOM_LANG_PACKS) ?? "";
    const booksRaw = storage.getItem(KEYS.UPLOADED_BOOKS) ?? "";
    const textbookRaw = storage.getItem(KEYS.TEXTBOOK_CACHE) ?? "";
    const bytes =
      (notesRaw.length +
        certsRaw.length +
        customRaw.length +
        langRaw.length +
        booksRaw.length +
        textbookRaw.length) *
      2;
    return Math.max(1, Math.round(bytes / 1024));
  } catch {
    return 0;
  }
}

export function loadUploadedBooks(): UploadedBookRecord[] {
  try {
    const parsed = safeParseJson<unknown[]>(
      getSafeLocalStorage()?.getItem(KEYS.UPLOADED_BOOKS) ?? null
    );
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (b): b is UploadedBookRecord =>
          Boolean(b) &&
          typeof b === "object" &&
          typeof (b as UploadedBookRecord).id === "string" &&
          typeof (b as UploadedBookRecord).title === "string" &&
          typeof (b as UploadedBookRecord).content === "string"
      )
      .slice(0, 8)
      .map((b) => ({
        ...b,
        id: sanitizeTextInput(b.id, 80),
        title: sanitizeTextInput(b.title, 120) || "Uploaded Syllabus",
        subjectTag: sanitizeTextInput(b.subjectTag || "", 60) || "Govt Book",
        sourceType: b.sourceType === "file" ? "file" : "pasted",
        fileName: b.fileName ? sanitizeTextInput(b.fileName, 120) : undefined,
        content: sanitizeTutorOutput(b.content, 24_000),
        charCount: Math.max(0, Number(b.charCount) || b.content.length),
        addedAt: sanitizeTextInput(b.addedAt || "", 40),
        courseId: sanitizeTextInput(b.courseId || "", 100),
      }));
  } catch {
    return [];
  }
}

export function saveUploadedBooks(books: UploadedBookRecord[]): void {
  try {
    getSafeLocalStorage()?.setItem(
      KEYS.UPLOADED_BOOKS,
      JSON.stringify(books.slice(0, 8))
    );
  } catch {
    // ignore quota errors
  }
}

export function loadCustomLanguagePacks(): LanguageLearningPack[] {
  try {
    const parsed = safeParseJson<unknown[]>(
      getSafeLocalStorage()?.getItem(KEYS.CUSTOM_LANG_PACKS) ?? null
    );
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (p): p is LanguageLearningPack =>
          Boolean(p) &&
          typeof p === "object" &&
          typeof (p as LanguageLearningPack).code === "string" &&
          typeof (p as LanguageLearningPack).name === "string" &&
          Boolean((p as LanguageLearningPack).levels)
      )
      .slice(0, 20);
  } catch {
    return [];
  }
}

export function saveCustomLanguagePacks(packs: LanguageLearningPack[]): void {
  try {
    getSafeLocalStorage()?.setItem(
      KEYS.CUSTOM_LANG_PACKS,
      JSON.stringify(packs.slice(0, 20))
    );
  } catch {
    // ignore quota errors
  }
}

export function loadLanguageProgress(): Record<
  string,
  LanguageProficiencyLevel[]
> {
  try {
    const parsed = safeParseJson<Record<string, unknown>>(
      getSafeLocalStorage()?.getItem(KEYS.LANG_PROGRESS) ?? null
    );
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    const clean: Record<string, LanguageProficiencyLevel[]> = {};
    for (const [code, levels] of Object.entries(parsed).slice(0, 70)) {
      const safeCode = sanitizeTextInput(code, 16);
      if (safeCode && Array.isArray(levels)) {
        clean[safeCode] = levels.filter((lvl): lvl is LanguageProficiencyLevel =>
          VALID_LEVELS.has(lvl as LanguageProficiencyLevel)
        );
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveLanguageLevelCompleted(
  langCode: string,
  level: LanguageProficiencyLevel
): Record<string, LanguageProficiencyLevel[]> {
  const safeCode = sanitizeTextInput(langCode, 16);
  const current = loadLanguageProgress();
  if (!safeCode || !VALID_LEVELS.has(level)) return current;
  const prev = Array.isArray(current[safeCode]) ? current[safeCode] : [];
  const next = prev.includes(level) ? prev : [...prev, level];
  const updated = { ...current, [safeCode]: next };
  try {
    getSafeLocalStorage()?.setItem(KEYS.LANG_PROGRESS, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
}

interface CachedTextbookEntry {
  cacheKey: string;
  chapter: TextbookChapter;
}

export function loadCachedTextbookChapter(
  lessonId: string,
  language: Language
): TextbookChapter | null {
  try {
    const safeId = sanitizeTextInput(lessonId, 100);
    const safeLang = sanitizeTextInput(language, 16);
    if (!safeId || !safeLang) return null;
    const cacheKey = `${safeId}::${safeLang}`;
    const parsed = safeParseJson<CachedTextbookEntry[]>(
      getSafeLocalStorage()?.getItem(KEYS.TEXTBOOK_CACHE) ?? null
    );
    if (!Array.isArray(parsed)) return null;
    const match = parsed.find(
      (entry) =>
        entry &&
        typeof entry === "object" &&
        entry.cacheKey === cacheKey &&
        entry.chapter &&
        typeof entry.chapter.chapterTitle === "string"
    );
    return match ? match.chapter : null;
  } catch {
    return null;
  }
}

export function saveCachedTextbookChapter(
  lessonId: string,
  language: Language,
  chapter: TextbookChapter
): void {
  try {
    const safeId = sanitizeTextInput(lessonId, 100);
    const safeLang = sanitizeTextInput(language, 16);
    if (!safeId || !safeLang) return;
    const cacheKey = `${safeId}::${safeLang}`;
    const storage = getSafeLocalStorage();
    if (!storage) return;
    const existing = safeParseJson<CachedTextbookEntry[]>(
      storage.getItem(KEYS.TEXTBOOK_CACHE)
    );
    const list = Array.isArray(existing)
      ? existing.filter(
          (entry) =>
            entry &&
            typeof entry === "object" &&
            typeof entry.cacheKey === "string" &&
            entry.cacheKey !== cacheKey
        )
      : [];
    const updated: CachedTextbookEntry[] = [
      { cacheKey, chapter },
      ...list,
    ].slice(0, 12);
    storage.setItem(KEYS.TEXTBOOK_CACHE, JSON.stringify(updated));
  } catch {
    // ignore storage quota errors on low-RAM phones
  }
}

export interface TranslatedLessonBundle {
  courseTitle: string;
  subjectTag: string;
  lessonTitle: string;
  lessonSummary: string;
  notes: import("../types/education").LessonNoteContent;
  blackboardSlides: import("../types/education").BlackboardSlide[];
  quiz: Array<{
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>;
  textbookChapter: TextbookChapter;
}

interface CachedTranslationEntry {
  cacheKey: string;
  bundle: TranslatedLessonBundle;
}

const TRANSLATION_CACHE_KEY = "taleempocket_lesson_translations_v2";

export function loadCachedLessonTranslation(
  lessonId: string,
  language: Language
): TranslatedLessonBundle | null {
  try {
    const safeId = sanitizeTextInput(lessonId, 100);
    const safeLang = sanitizeTextInput(language, 16);
    if (!safeId || !safeLang) return null;
    const cacheKey = `${safeId}::${safeLang}`;
    const parsed = safeParseJson<CachedTranslationEntry[]>(
      getSafeLocalStorage()?.getItem(TRANSLATION_CACHE_KEY) ?? null
    );
    if (!Array.isArray(parsed)) return null;
    const match = parsed.find(
      (entry) =>
        entry &&
        typeof entry === "object" &&
        entry.cacheKey === cacheKey &&
        entry.bundle &&
        typeof entry.bundle.lessonTitle === "string"
    );
    return match ? match.bundle : null;
  } catch {
    return null;
  }
}

export function saveCachedLessonTranslation(
  lessonId: string,
  language: Language,
  bundle: TranslatedLessonBundle
): void {
  try {
    const safeId = sanitizeTextInput(lessonId, 100);
    const safeLang = sanitizeTextInput(language, 16);
    if (!safeId || !safeLang) return;
    const cacheKey = `${safeId}::${safeLang}`;
    const storage = getSafeLocalStorage();
    if (!storage) return;
    const existing = safeParseJson<CachedTranslationEntry[]>(
      storage.getItem(TRANSLATION_CACHE_KEY)
    );
    const list = Array.isArray(existing)
      ? existing.filter(
          (entry) =>
            entry &&
            typeof entry === "object" &&
            typeof entry.cacheKey === "string" &&
            entry.cacheKey !== cacheKey
        )
      : [];
    const updated: CachedTranslationEntry[] = [
      { cacheKey, bundle },
      ...list,
    ].slice(0, 10);
    storage.setItem(TRANSLATION_CACHE_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage quota errors
  }
}
