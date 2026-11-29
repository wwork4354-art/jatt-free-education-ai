import {
  BlackboardSlide,
  BlackboardVisualType,
  Language,
  Lesson,
} from "../types/education";
import { getLessonNotes, getText } from "./localize";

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
  if (lesson.blackboard) {
    if (lesson.blackboard.dynamic && lesson.blackboard.dynamic.length > 0) {
      return lesson.blackboard.dynamic;
    }
    if (language === "roman" && lesson.blackboard.roman?.length) {
      return lesson.blackboard.roman;
    }
    if (language === "ur" && lesson.blackboard.ur?.length) {
      return lesson.blackboard.ur;
    }
    if (lesson.blackboard.en?.length) {
      return lesson.blackboard.en;
    }
  }

  const title = getText(lesson.title, language);
  const notes = getLessonNotes(lesson.notes, language);

  const slides: BlackboardSlide[] = [
    {
      stepNumber: 1,
      title,
      visualType: "diagram",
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
    boardLines: splitToBoardLines(notes.exampleBody, 4),
    narration: `${notes.exampleTitle}. ${notes.exampleBody}`,
  });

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
