import {
  Language,
  Lesson,
  LessonNoteContent,
  LocalizedText,
  QuizQuestion,
  TextbookChapter,
} from "../types/education";

export function getText(
  field: LocalizedText | undefined,
  language: Language
): string {
  if (!field) return "";
  if (language === "roman" && field.roman) return field.roman;
  if (language === "ur" && field.ur) return field.ur;
  if (language === "en" && field.en) return field.en;
  if (field.dynamic) return field.dynamic;
  return field.en;
}

export function getLessonNotes(
  notes: Lesson["notes"],
  language: Language
): LessonNoteContent {
  if (language === "roman" && notes.roman) return notes.roman;
  if (language === "ur" && notes.ur) return notes.ur;
  if (language === "en" && notes.en) return notes.en;
  if (notes.dynamic) return notes.dynamic;
  return notes.en;
}

export function getQuizOptions(
  options: QuizQuestion["options"],
  language: Language
): string[] {
  if (language === "roman" && options.roman) return options.roman;
  if (language === "ur" && options.ur) return options.ur;
  if (language === "en" && options.en) return options.en;
  if (options.dynamic) return options.dynamic;
  return options.en;
}

export function getLessonTextbookChapter(
  textbookChapter: Lesson["textbookChapter"],
  language: Language
): TextbookChapter | undefined {
  if (!textbookChapter) return undefined;
  if (language === "roman" && textbookChapter.roman) {
    return textbookChapter.roman;
  }
  if (language === "ur" && textbookChapter.ur) {
    return textbookChapter.ur;
  }
  if (language === "en" && textbookChapter.en) {
    return textbookChapter.en;
  }
  if (textbookChapter.dynamic) return textbookChapter.dynamic;
  return textbookChapter.en;
}
