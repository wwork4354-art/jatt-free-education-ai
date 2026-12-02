import {
  Course,
  Language,
  Lesson,
  TextbookChapter,
} from "../types/education";
import { findPakistaniBoardReference } from "../data/pakistaniBoardsSyllabus";
import { getLessonNotes, getText } from "./localize";

export function buildFallbackTextbookChapter(
  lesson: Lesson,
  course: Course,
  language: Language
): TextbookChapter {
  const lessonTitle = getText(lesson.title, language);
  const lessonTitleEn = lesson.title.en || lessonTitle;
  const courseTitle = getText(course.title, language);
  const summary = getText(lesson.summary, language);
  const notes = getLessonNotes(lesson.notes, language);
  const notesEn = lesson.notes.en;
  const isBilingual = language !== "en";

  const boardRef = findPakistaniBoardReference(
    `${course.title.en} ${lessonTitleEn}`
  );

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
          ? "مکمل خلاصہ اور بنیادی وضاحت"
          : language === "roman"
            ? "Mukammal Khulasa aur Buniyadi Wazahat"
            : "Complete Summary & Core Explanation",
      englishText: isBilingual ? notesEn.overview : undefined,
      body: introParagraph,
      bullets: notes.keyPoints.slice(0, 4),
    },
  ];

  if (notes.keyPoints.length > 0) {
    conceptSections.push({
      heading:
        language === "ur"
          ? "اہم نکات کا مرحلہ وار تجزیہ"
          : language === "roman"
            ? "Ahem Nukaat ki Step-by-Step Wazahat"
            : "Step-by-Step Breakdown of Key Principles",
      englishText: isBilingual
        ? notesEn.keyPoints.slice(0, 3).join(" • ")
        : undefined,
      body: notes.keyPoints.map((pt, idx) => `${idx + 1}. ${pt}`).join("\n"),
      bullets: notes.keyPoints,
    });
  }

  const translationPassages = isBilingual
    ? [
        {
          english: notesEn.overview,
          translation: notes.overview,
        },
        ...(notesEn.exampleBody
          ? [
              {
                english: `${notesEn.exampleTitle}: ${notesEn.exampleBody}`,
                translation: `${notes.exampleTitle}: ${notes.exampleBody}`,
              },
            ]
          : []),
      ]
    : undefined;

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

  const shortQuestions = (lesson.quiz ?? []).slice(0, 3).map((q) => {
    const qText = getText(q.question, language);
    const aText = getText(q.explanation, language);
    return {
      questionEnglish: isBilingual ? q.question.en : undefined,
      question: qText,
      answerEnglish: isBilingual ? q.explanation.en : undefined,
      answer: aText,
    };
  });

  const synonymsAndVocab = notesEn.keyPoints.slice(0, 3).map((pt, idx) => {
    const term = pt.split(/[:.—-]/)[0]?.trim().slice(0, 36) || `Term ${idx + 1}`;
    return {
      word: term,
      englishMeaning: pt.slice(0, 90),
      targetTranslation: notes.keyPoints[idx] ?? pt,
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

  const moralOrTheme =
    language === "ur"
      ? `اس باب (${lessonTitle}) کا مرکزی خیال علم، دیانت داری اور بنیادی تصورات کو عملی زندگی میں درست انداز سے اپنانا ہے۔`
      : language === "roman"
        ? `Is chapter (${lessonTitle}) ka markazi khayal aur akhlaqi sabaq yeh hai ke buniyadi usoolon ko samajh kar rozmarra zindagi mein behtareen tareeqay se istemal kiya jaye.`
        : `Core Theme: "${lessonTitle}" highlights applying foundational principles thoughtfully, ethically, and effectively in exams and real life.`;

  const revisionSummary =
    language === "ur"
      ? `اس سبق (${courseTitle}) میں ہم نے "${lessonTitle}" کے بنیادی تصورات، اہم نکات اور عملی مثال کا جائزہ لیا۔ امتحان اور عملی استعمال کے لیے اوپر دیے گئے اہم اصول اور مثالیں دہرائیں۔`
      : language === "roman"
        ? `Is chapter (${courseTitle}) mein hum ne "${lessonTitle}" ke buniyadi tasawwurat, ahem nukaat aur amli misaal ko samjha. Imtehan aur rozmarra istemal ke liye key definitions aur misaal zaroor dohraein.`
        : `In this chapter from ${courseTitle}, you studied the core principles of "${lessonTitle}", walked through practical worked examples, and reviewed key definitions for quick exam and real-world revision.`;

  return {
    chapterTitle: lessonTitle,
    authorOrSource: boardRef
      ? `${boardRef.boardLabel} · ${boardRef.classLabel} (${boardRef.subjectLabel})`
      : courseTitle,
    teachingMode: isBilingual ? "bilingual" : "english",
    learningObjectives: learningObjectives.slice(0, 4),
    sections: conceptSections,
    translationPassages,
    realLifeExamplesTitle: notes.exampleTitle || lessonTitle,
    realLifeExamplesBody: notes.exampleBody || notes.overview,
    shortQuestions: shortQuestions.length > 0 ? shortQuestions : undefined,
    synonymsAndVocab: isBilingual ? synonymsAndVocab : undefined,
    keyFormulasAndDefinitions,
    moralOrTheme,
    revisionSummary,
    practiceQuestions,
    isAiGenerated: false,
  };
}
