export type Language = string;

export type CategoryId = "school" | "english" | "coding" | "skills";

export type EducationLevel =
  | "all"
  | "school"
  | "college"
  | "bachelors"
  | "masters"
  | "phd"
  | "vocational";

export type NavTab = "home" | "offline" | "tutor" | "certificates";

export interface LocalizedText {
  en: string;
  roman?: string;
  ur?: string;
  /** Used when a course/lesson is generated dynamically in any world language */
  dynamic?: string;
}

export interface LessonNoteContent {
  overview: string;
  keyPoints: string[];
  exampleTitle: string;
  exampleBody: string;
}

export interface QuizQuestion {
  id: string;
  question: LocalizedText;
  options: {
    en: string[];
    roman?: string[];
    ur?: string[];
    dynamic?: string[];
  };
  correctIndex: number;
  explanation: LocalizedText;
}

export interface Lesson {
  id: string;
  courseId: string;
  moduleTitle?: LocalizedText;
  order: number;
  durationMin: number;
  youtubeId?: string;
  youtubeSearchQuery?: string;
  title: LocalizedText;
  summary: LocalizedText;
  notes: {
    en: LessonNoteContent;
    roman?: LessonNoteContent;
    ur?: LessonNoteContent;
    dynamic?: LessonNoteContent;
  };
  quiz: QuizQuestion[];
}

export interface Course {
  id: string;
  categoryId: CategoryId;
  educationLevel: Exclude<EducationLevel, "all">;
  gradeBand?: "1-5" | "6-8" | "9-10";
  isAiGenerated?: boolean;
  generatedLanguageCode?: string;
  subjectTag: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  lessons: Lesson[];
}

export interface CategoryMeta {
  id: CategoryId;
  imagePath: string;
  title: LocalizedText;
  subtitle: LocalizedText;
}

export interface OfflineSavedLesson {
  lessonId: string;
  courseId: string;
  categoryId: CategoryId;
  savedAt: string;
  courseTitle: LocalizedText;
  lesson: Lesson;
}

export interface CertificateRecord {
  id: string;
  studentName: string;
  lessonId: string;
  courseTitle: LocalizedText;
  lessonTitle: LocalizedText;
  categoryTitle: LocalizedText;
  scorePercent: number;
  issuedAt: string;
  verificationCode: string;
}

export interface TutorMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
}
