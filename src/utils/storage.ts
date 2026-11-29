import {
  CertificateRecord,
  Course,
  Language,
  LanguageLearningPack,
  LanguageProficiencyLevel,
  OfflineSavedLesson,
  TutorMessage,
} from "../types/education";

const KEYS = {
  LANGUAGE: "taleempocket_lang_v1",
  OFFLINE_NOTES: "taleempocket_offline_notes_v1",
  GENERATED_COURSES: "taleempocket_generated_courses_v1",
  QUIZ_SCORES: "taleempocket_quiz_scores_v1",
  CERTIFICATES: "taleempocket_certificates_v1",
  TUTOR_HISTORY: "taleempocket_tutor_chat_v1",
  CUSTOM_LANG_PACKS: "taleempocket_custom_lang_packs_v1",
  LANG_PROGRESS: "taleempocket_lang_progress_v1",
  GUEST_MODE: "taleempocket_guest_mode_v1",
};

export function loadGuestMode(): boolean {
  try {
    return localStorage.getItem(KEYS.GUEST_MODE) === "1";
  } catch {
    return false;
  }
}

export function saveGuestMode(isGuest: boolean): void {
  try {
    if (isGuest) {
      localStorage.setItem(KEYS.GUEST_MODE, "1");
    } else {
      localStorage.removeItem(KEYS.GUEST_MODE);
    }
  } catch {
    // ignore storage errors
  }
}

export function loadLanguage(): Language {
  try {
    const val = localStorage.getItem(KEYS.LANGUAGE);
    if (val && typeof val === "string" && val.length <= 10) {
      return val;
    }
  } catch {
    // ignore storage errors on restricted browsers
  }
  return "en";
}

export function saveLanguage(lang: Language): void {
  try {
    localStorage.setItem(KEYS.LANGUAGE, lang);
  } catch {
    // ignore
  }
}

export function loadOfflineNotes(): OfflineSavedLesson[] {
  try {
    const raw = localStorage.getItem(KEYS.OFFLINE_NOTES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveOfflineNotes(notes: OfflineSavedLesson[]): void {
  try {
    localStorage.setItem(KEYS.OFFLINE_NOTES, JSON.stringify(notes));
  } catch {
    // ignore quota errors
  }
}

export function loadGeneratedCourses(): Course[] {
  try {
    const raw = localStorage.getItem(KEYS.GENERATED_COURSES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveGeneratedCourses(courses: Course[]): void {
  try {
    localStorage.setItem(
      KEYS.GENERATED_COURSES,
      JSON.stringify(courses.slice(0, 15))
    );
  } catch {
    // ignore quota errors
  }
}

export function loadQuizScores(): Record<string, number> {
  try {
    const raw = localStorage.getItem(KEYS.QUIZ_SCORES);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function saveQuizScore(
  lessonId: string,
  percent: number
): Record<string, number> {
  const current = loadQuizScores();
  const prev = current[lessonId] ?? 0;
  const updated = { ...current, [lessonId]: Math.max(prev, percent) };
  try {
    localStorage.setItem(KEYS.QUIZ_SCORES, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
}

export function loadCertificates(): CertificateRecord[] {
  try {
    const raw = localStorage.getItem(KEYS.CERTIFICATES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCertificates(certs: CertificateRecord[]): void {
  try {
    localStorage.setItem(KEYS.CERTIFICATES, JSON.stringify(certs));
  } catch {
    // ignore
  }
}

export function loadTutorHistory(): TutorMessage[] {
  try {
    const raw = localStorage.getItem(KEYS.TUTOR_HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveTutorHistory(messages: TutorMessage[]): void {
  try {
    localStorage.setItem(
      KEYS.TUTOR_HISTORY,
      JSON.stringify(messages.slice(-20))
    );
  } catch {
    // ignore
  }
}

export function getOfflineStorageKb(): number {
  try {
    const notesRaw = localStorage.getItem(KEYS.OFFLINE_NOTES) ?? "";
    const certsRaw = localStorage.getItem(KEYS.CERTIFICATES) ?? "";
    const customRaw = localStorage.getItem(KEYS.GENERATED_COURSES) ?? "";
    const langRaw = localStorage.getItem(KEYS.CUSTOM_LANG_PACKS) ?? "";
    const bytes =
      (notesRaw.length + certsRaw.length + customRaw.length + langRaw.length) *
      2;
    return Math.max(1, Math.round(bytes / 1024));
  } catch {
    return 0;
  }
}

export function loadCustomLanguagePacks(): LanguageLearningPack[] {
  try {
    const raw = localStorage.getItem(KEYS.CUSTOM_LANG_PACKS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomLanguagePacks(packs: LanguageLearningPack[]): void {
  try {
    localStorage.setItem(
      KEYS.CUSTOM_LANG_PACKS,
      JSON.stringify(packs.slice(0, 12))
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
    const raw = localStorage.getItem(KEYS.LANG_PROGRESS);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function saveLanguageLevelCompleted(
  langCode: string,
  level: LanguageProficiencyLevel
): Record<string, LanguageProficiencyLevel[]> {
  const current = loadLanguageProgress();
  const prev = Array.isArray(current[langCode]) ? current[langCode] : [];
  const next = prev.includes(level) ? prev : [...prev, level];
  const updated = { ...current, [langCode]: next };
  try {
    localStorage.setItem(KEYS.LANG_PROGRESS, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
}
