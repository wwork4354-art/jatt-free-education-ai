import {
  Course,
  Language,
  Lesson,
  TextbookChapter,
} from "../types/education";
import { getLessonNotes, getText } from "./localize";

export function buildFallbackTextbookChapter(
  lesson: Lesson,
  course: Course,
  language: Language
): TextbookChapter {
  const lessonTitle = getText(lesson.title, language);
  const courseTitle = getText(course.title, language);
  const summary = getText(lesson.summary, language);
  const notes = getLessonNotes(lesson.notes, language);

  const learningObjectives = [
    summary || lessonTitle,
    ...notes.keyPoints.slice(0, 3),
  ].filter(Boolean);

  const introParagraph = [
    notes.overview,
    summary && !notes.overview.includes(summary) ? summary : "",
  ]
    .filter(Boolean)
    .join(" ");

  const conceptSections = [
    {
      heading:
        language === "ur"
          ? "بنیادی تصور اور تفصیلی وضاحت"
          : language === "roman"
            ? "Buniyadi Tasawwur aur Tafseeli Wazahat"
            : "Core Concept & Detailed Explanation",
      body: introParagraph,
      bullets: notes.keyPoints.slice(0, 4),
    },
  ];

  if (notes.keyPoints.length > 0) {
    conceptSections.push({
      heading:
        language === "ur"
          ? "اہم نکات کا تجزیہ"
          : language === "roman"
            ? "Ahem Nukaat ki Tafseel"
            : "Step-by-Step Breakdown of Key Principles",
      body: notes.keyPoints
        .map((pt, idx) => `${idx + 1}. ${pt}`)
        .join("\n"),
      bullets: notes.keyPoints,
    });
  }

  const keyFormulasAndDefinitions = notes.keyPoints.slice(0, 4).map((pt, i) => {
    const colonIdx = pt.indexOf(":");
    if (colonIdx > 2 && colonIdx < 48) {
      return {
        term: pt.slice(0, colonIdx).trim(),
        detail: pt.slice(colonIdx + 1).trim(),
      };
    }
    return {
      term:
        language === "ur"
          ? `اہم نکتہ ${i + 1}`
          : language === "roman"
            ? `Ahem Nuktah ${i + 1}`
            : `Key Principle ${i + 1}`,
      detail: pt,
    };
  });

  const practiceQuestions = (lesson.quiz ?? []).slice(0, 3).map((q) => ({
    question: getText(q.question, language),
    answerHint: getText(q.explanation, language),
  }));

  while (practiceQuestions.length < 3) {
    const idx = practiceQuestions.length + 1;
    practiceQuestions.push({
      question:
        language === "ur"
          ? `سوال ${idx}: "${lessonTitle}" کا بنیادی اصول اپنی مثال سے واضح کریں۔`
          : language === "roman"
            ? `Sawal ${idx}: "${lessonTitle}" ka buniyadi usool apni misaal se wazeh karein.`
            : `Question ${idx}: Explain the main principle of "${lessonTitle}" in your own words with one practical example.`,
      answerHint:
        notes.keyPoints[idx - 1] ?? notes.exampleBody ?? notes.overview,
    });
  }

  const revisionSummary =
    language === "ur"
      ? `اس سبق (${courseTitle}) میں ہم نے "${lessonTitle}" کے بنیادی تصورات، اہم نکات اور عملی مثال کا جائزہ لیا۔ امتحان اور عملی استعمال کے لیے اوپر دیے گئے اہم اصول اور مثالیں دہرائیں۔`
      : language === "roman"
        ? `Is chapter (${courseTitle}) mein hum ne "${lessonTitle}" ke buniyadi tasawwurat, ahem nukaat aur amli misaal ko samjha. Imtehan aur rozmarra istemal ke liye key definitions aur misaal zaroor dohraein.`
        : `In this chapter from ${courseTitle}, you studied the core principles of "${lessonTitle}", walked through practical worked examples, and reviewed key definitions for quick exam and real-world revision.`;

  return {
    chapterTitle: lessonTitle,
    learningObjectives: learningObjectives.slice(0, 4),
    sections: conceptSections,
    realLifeExamplesTitle: notes.exampleTitle || lessonTitle,
    realLifeExamplesBody: notes.exampleBody || notes.overview,
    keyFormulasAndDefinitions,
    revisionSummary,
    practiceQuestions,
    isAiGenerated: false,
  };
}
