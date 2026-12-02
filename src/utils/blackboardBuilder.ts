import {
  BlackboardSlide,
  BlackboardVisualType,
  Language,
  Lesson,
} from "../types/education";
import { getLessonNotes, getQuizOptions, getText } from "./localize";

function detectVisualType(text: string): BlackboardVisualType {
  if (/[<{};]|print\(|def |for |range\(|Ctrl\s*\+|<h1>|<p>|<a /i.test(text)) {
    return "code";
  }
  if (/[=×÷+\-^]|SUM\(|AVERAGE\(|[0-9]+\/[0-9]+/i.test(text)) {
    return "formula";
  }
  if (/->|-->|Step|مرحلہ/i.test(text)) {
    return "diagram";
  }
  return "steps";
}

function splitToBoardLines(text: string, maxLines = 4): string[] {
  const byNewline = text
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (byNewline.length > 1) {
    return byNewline.slice(0, maxLines);
  }

  const bySentence = text
    .split(/(?<=[.!?۔])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  return (bySentence.length > 0 ? bySentence : [text]).slice(0, maxLines);
}

export function getLessonBlackboardSlides(
  lesson: Lesson,
  language: Language
): BlackboardSlide[] {
  const isBilingual = language !== "en";
  let baseSlides: BlackboardSlide[] | undefined;

  if (lesson.blackboard) {
    if (lesson.blackboard.dynamic && lesson.blackboard.dynamic.length > 0) {
      baseSlides = lesson.blackboard.dynamic;
    } else if (language === "roman" && lesson.blackboard.roman?.length) {
      baseSlides = lesson.blackboard.roman;
    } else if (language === "ur" && lesson.blackboard.ur?.length) {
      baseSlides = lesson.blackboard.ur;
    } else if (lesson.blackboard.en?.length) {
      baseSlides = lesson.blackboard.en;
    }
  }

  if (baseSlides && baseSlides.length > 0) {
    const hasExercise = baseSlides.some((s) => Boolean(s.practicePrompt));
    if (hasExercise || lesson.quiz.length === 0) {
      return baseSlides;
    }
    const firstQuiz = lesson.quiz[0];
    const exerciseSlide: BlackboardSlide = {
      stepNumber: baseSlides.length + 1,
      title:
        language === "ur"
          ? "انٹرایکٹو بورڈ مشق (Practice)"
          : language === "roman"
            ? "Interactive Board Mashq (Practice)"
            : "Interactive Board Exercise",
      visualType: "exercise",
      englishLine: isBilingual ? firstQuiz.question.en : undefined,
      boardLines: [getText(firstQuiz.question, language)],
      narration: getText(firstQuiz.question, language),
      practicePrompt: {
        question: getText(firstQuiz.question, language),
        options: getQuizOptions(firstQuiz.options, language),
        correctIndex: firstQuiz.correctIndex,
        explanation: getText(firstQuiz.explanation, language),
      },
    };
    return [...baseSlides, exerciseSlide];
  }

  const title = getText(lesson.title, language);
  const notes = getLessonNotes(lesson.notes, language);
  const notesEn = lesson.notes.en;

  const slides: BlackboardSlide[] = [
    {
      stepNumber: 1,
      title,
      visualType: "diagram",
      englishLine: isBilingual ? lesson.title.en : undefined,
      boardLines: splitToBoardLines(notes.overview, 3),
      diagramNodes: [
        title.slice(0, 26),
        notes.keyPoints[0]?.slice(0, 26) ?? "Concept",
        notes.exampleTitle.slice(0, 26),
      ],
      narration: notes.overview,
    },
  ];

  notes.keyPoints.slice(0, 3).forEach((point, idx) => {
    const vType = detectVisualType(point);
    slides.push({
      stepNumber: slides.length + 1,
      title: `${idx + 1}. ${point.split(/[:.—-]/)[0].trim().slice(0, 46)}`,
      visualType: vType,
      englishLine: isBilingual ? notesEn.keyPoints[idx] : undefined,
      boardLines: splitToBoardLines(point, 3),
      diagramNodes:
        vType === "diagram"
          ? point
              .split(/->|-->|:/)
              .map((p) => p.trim())
              .filter(Boolean)
              .slice(0, 3)
          : undefined,
      narration: point,
    });
  });

  slides.push({
    stepNumber: slides.length + 1,
    title: notes.exampleTitle,
    visualType: detectVisualType(notes.exampleBody),
    englishLine: isBilingual ? notesEn.exampleBody.slice(0, 140) : undefined,
    boardLines: splitToBoardLines(notes.exampleBody, 4),
    narration: `${notes.exampleTitle}. ${notes.exampleBody}`,
  });

  if (lesson.quiz.length > 0) {
    const q = lesson.quiz[0];
    slides.push({
      stepNumber: slides.length + 1,
      title:
        language === "ur"
          ? "بورڈ پریکٹس سوال"
          : language === "roman"
            ? "Interactive Board Practice"
            : "Quick Practice Check",
      visualType: "exercise",
      englishLine: isBilingual ? q.question.en : undefined,
      boardLines: [getText(q.question, language)],
      narration: getText(q.question, language),
      practicePrompt: {
        question: getText(q.question, language),
        options: getQuizOptions(q.options, language),
        correctIndex: q.correctIndex,
        explanation: getText(q.explanation, language),
      },
    });
  }

  return slides;
}

export function buildOfflineBlackboardFromText(
  topic: string,
  explanationText: string
): BlackboardSlide[] {
  const chunks = explanationText
    .split(/\n+/)
    .map((line) => line.replace(/^[-*•\d.)]+\s*/, "").trim())
    .filter(Boolean);

  const selected = chunks.slice(0, 5);
  if (selected.length === 0) {
    return [
      {
        stepNumber: 1,
        title: topic,
        visualType: "steps",
        boardLines: [explanationText.slice(0, 140)],
        narration: explanationText,
      },
    ];
  }

  return selected.map((chunk, idx) => {
    const vType = idx === 0 ? "diagram" : detectVisualType(chunk);
    return {
      stepNumber: idx + 1,
      title: `${topic.slice(0, 36)} — ${idx + 1}`,
      visualType: vType,
      boardLines: splitToBoardLines(chunk, 3),
      diagramNodes:
        vType === "diagram"
          ? [topic.slice(0, 22), chunk.slice(0, 28)]
          : undefined,
      narration: chunk,
    };
  });
}
