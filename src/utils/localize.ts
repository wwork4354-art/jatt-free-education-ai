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
  if (field.dynamic) return field.dynamic;
  if (language === "roman" && field.roman) return field.roman;
  if (language === "ur" && field.ur) return field.ur;
  return field.en;
}

export function getLessonNotes(
  notes: Lesson["notes"],
  language: Language
): LessonNoteContent {
  if (notes.dynamic) return notes.dynamic;
  if (language === "roman" && notes.roman) return notes.roman;
  if (language === "ur" && notes.ur) return notes.ur;
  return notes.en;
}

export function getQuizOptions(
  options: QuizQuestion["options"],
  language: Language
): string[] {
  if (options.dynamic) return options.dynamic;
  if (language === "roman" && options.roman) return options.roman;
  if (language === "ur" && options.ur) return options.ur;
  return options.en;
}

export function getLessonTextbookChapter(
  textbookChapter: Lesson["textbookChapter"],
  language: Language
): TextbookChapter | undefined {
  if (!textbookChapter) return undefined;
  if (textbookChapter.dynamic) return textbookChapter.dynamic;
  if (language === "roman" && textbookChapter.roman) {
    return textbookChapter.roman;
  }
  if (language === "ur" && textbookChapter.ur) {
    return textbookChapter.ur;
  }
  return textbookChapter.en;
}
