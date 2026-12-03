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

export type BlackboardVisualType =
  | "formula"
  | "diagram"
  | "code"
  | "steps"
  | "exercise";

export interface BlackboardPracticePrompt {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface BlackboardSlide {
  stepNumber: number;
  title: string;
  visualType: BlackboardVisualType;
  englishLine?: string;
  boardLines: string[];
  diagramNodes?: string[];
  narration: string;
  practicePrompt?: BlackboardPracticePrompt;
}

export interface LocalizedText {
  en: string;
  roman?: string;
  ur?: string;
  dynamic?: string;
}

export interface LessonNoteContent {
  overview: string;
  englishOverview?: string;
  keyPoints: string[];
  exampleTitle: string;
  exampleBody: string;
  proTips?: string[];
}

export interface BilingualPair {
  english: string;
  translation: string;
}

export interface BoardShortQuestion {
  questionEnglish?: string;
  question: string;
  answerEnglish?: string;
  answer: string;
}

export interface BoardSynonymItem {
  word: string;
  englishMeaning: string;
  targetTranslation: string;
}

export interface TextbookSection {
  heading: string;
  englishText?: string;
  body: string;
  bullets?: string[];
}

export interface TextbookPracticeQuestion {
  question: string;
  answerHint: string;
}

export interface TextbookChapter {
  chapterTitle: string;
  authorOrSource?: string;
  teachingMode?: "english" | "bilingual";
  learningObjectives: string[];
  sections: TextbookSection[];
  translationPassages?: BilingualPair[];
  realLifeExamplesTitle: string;
  realLifeExamplesBody: string;
  shortQuestions?: BoardShortQuestion[];
  synonymsAndVocab?: BoardSynonymItem[];
  keyFormulasAndDefinitions: Array<{ term: string; detail: string }>;
  moralOrTheme?: string;
  revisionSummary: string;
  practiceQuestions: TextbookPracticeQuestion[];
  isAiGenerated?: boolean;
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
  youtubeSearchQueryLocal?: string;
  title: LocalizedText;
  summary: LocalizedText;
  notes: {
    en: LessonNoteContent;
    roman?: LessonNoteContent;
    ur?: LessonNoteContent;
    dynamic?: LessonNoteContent;
  };
  blackboard?: {
    en: BlackboardSlide[];
    roman?: BlackboardSlide[];
    ur?: BlackboardSlide[];
    dynamic?: BlackboardSlide[];
  };
  textbookChapter?: {
    en?: TextbookChapter;
    roman?: TextbookChapter;
    ur?: TextbookChapter;
    dynamic?: TextbookChapter;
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
  syllabusOutline?: string[];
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
  generatedLanguageCode?: string;
  courseTitle: LocalizedText;
  lesson: Lesson;
}

export interface CertificateRecord {
  id: string;
  studentName: string;
  fatherName?: string;
  gradeLabel?: string;
  certificateType?: "diploma" | "lesson";
  lessonId: string;
  courseTitle: LocalizedText;
  lessonTitle: LocalizedText;
  categoryTitle: LocalizedText;
  scorePercent: number;
  issuedAt: string;
  verificationCode: string;
}

export interface UploadedBookRecord {
  id: string;
  title: string;
  subjectTag: string;
  educationLevel: Exclude<EducationLevel, "all">;
  sourceType: "file" | "pasted";
  fileName?: string;
  content: string;
  charCount: number;
  addedAt: string;
  courseId: string;
}

export interface TutorMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
}

export type LanguageProficiencyLevel =
  | "beginner"
  | "elementary"
  | "intermediate"
  | "fluent";

export interface LanguagePhrase {
  id: string;
  native: string;
  transliteration: string;
  meaning: string;
  romanMeaning?: string;
  urduMeaning?: string;
  contextTip: string;
}

export interface LanguageSpeakingQuizItem {
  id: string;
  prompt: string;
  targetPhrase: string;
  transliteration: string;
  options: string[];
  correctIndex: number;
}

export interface LanguageLevelContent {
  level: LanguageProficiencyLevel;
  title: string;
  goal: string;
  phrases: LanguagePhrase[];
  quiz: LanguageSpeakingQuizItem[];
}

export interface AlphabetItem {
  symbol: string;
  sound: string;
  sample: string;
}

export interface LanguageLearningPack {
  code: string;
  name: string;
  nativeName: string;
  speechCode: string;
  isRtl?: boolean;
  scriptNote: string;
  isAiGenerated?: boolean;
  alphabetBasics?: AlphabetItem[];
  levels: Record<LanguageProficiencyLevel, LanguageLevelContent>;
}
