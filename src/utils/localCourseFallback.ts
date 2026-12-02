import { COURSES } from "../data/curriculum";
import { PakistaniBoardSyllabusMatch } from "../data/pakistaniBoardsSyllabus";
import { getLessonNotes, getQuizOptions, getText } from "./localize";
import { getLessonBlackboardSlides } from "./blackboardBuilder";
import type { GeneratedCoursePayload } from "./aiClient";

function buildChapterFacts(
  boardRef: PakistaniBoardSyllabusMatch,
  language: string
): {
  lesson1Title: string;
  overview: string;
  englishOverview?: string;
  keyPoints: string[];
  exampleTitle: string;
  exampleBody: string;
} {
  const hint = boardRef.matchedChapterHint;
  const firstOutline = boardRef.syllabusOutline[0] || boardRef.subjectLabel;
  const lesson1Title = hint
    ? hint.split("—")[0].split(". Key Details:")[0].trim()
    : firstOutline;

  const factBody = hint || boardRef.authoritativeContext;
  const splitPoints = factBody
    .split(/[.۔]\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 12)
    .slice(0, 4);

  const keyPoints =
    splitPoints.length >= 2
      ? splitPoints
      : [
          `${boardRef.boardLabel} — ${boardRef.classLabel}`,
          `${boardRef.subjectLabel}: Official chapter-wise syllabus`,
          boardRef.syllabusOutline.slice(0, 3).join(" | "),
        ];

  if (language === "ur") {
    return {
      lesson1Title,
      englishOverview: factBody,
      overview: `یہ سبق ${boardRef.boardLabel} (${boardRef.classLabel}) کے مستند نصاب "${lesson1Title}" پر مبنی ہے۔ اہم نکات: ${factBody}`,
      keyPoints,
      exampleTitle: "بورڈ امتحان کے اہم نکات (Board Exam Focus)",
      exampleBody: `${boardRef.authoritativeContext} امتحان میں خلاصہ، اہم سوالات کے مختصر جوابات، اور معروضی سوالات (MCQs) ضرور تیار کریں۔`,
    };
  }

  if (language === "roman") {
    return {
      lesson1Title,
      englishOverview: factBody,
      overview: `Ye sabaq ${boardRef.boardLabel} (${boardRef.classLabel}) ke mustanad syllabus "${lesson1Title}" par mabni hai. Asal khulasa aur ahem baatein: ${factBody}`,
      keyPoints,
      exampleTitle: "Board Exam ke Ahem Nukaat",
      exampleBody: `${boardRef.authoritativeContext} Imtehan ke liye Summary, Short Questions aur MCQs achi tarah yaad karein.`,
    };
  }

  return {
    lesson1Title,
    overview: `${boardRef.boardLabel} (${boardRef.classLabel}) — ${lesson1Title}. ${factBody}`,
    keyPoints,
    exampleTitle: "Board Exam Focus & Key Details",
    exampleBody: boardRef.authoritativeContext,
  };
}

export function buildLocalBoardCourseFallback(
  topic: string,
  boardRef: PakistaniBoardSyllabusMatch | null,
  language: string
): GeneratedCoursePayload | null {
  if (boardRef) {
    const isBilingual = language !== "en";
    const facts = buildChapterFacts(boardRef, language);
    const ch2Title =
      boardRef.syllabusOutline[1] ||
      `${boardRef.subjectLabel} — Chapter 2 Core Concepts`;
    const ch3Title =
      boardRef.syllabusOutline[2] ||
      `${boardRef.subjectLabel} — Mid-Syllabus Units`;
    const ch4Title =
      language === "ur"
        ? `${boardRef.classLabel} — مکمل بورڈ امتحان دہرائی اور MCQs`
        : language === "roman"
          ? `${boardRef.classLabel} — Board Exam Revision & MCQs`
          : `${boardRef.classLabel} — Board Exam Revision & SLO Practice`;

    return {
      courseTitle: `${boardRef.subjectLabel} (${boardRef.classLabel})`,
      subjectTag: boardRef.boardLabel,
      description: `${boardRef.boardLabel} · ${boardRef.classLabel}: ${boardRef.authoritativeContext}`,
      categoryType: "school",
      syllabusOutline: boardRef.syllabusOutline,
      modules: [
        {
          moduleTitle:
            language === "ur"
              ? "حصہ اول: بنیادی نصاب اور پہلا باب"
              : language === "roman"
                ? "Hissa 1: Bunyadi Syllabus aur Pehla Sabaq"
                : "Module 1: Core Syllabus & Primary Chapter",
          lessons: [
            {
              title: facts.lesson1Title,
              summary: facts.overview.slice(0, 220),
              durationMin: 8,
              youtubeSearchQuery: boardRef.defaultYoutubeQueryEn,
              youtubeSearchQueryLocal: boardRef.defaultYoutubeQueryLocal,
              englishOverview: isBilingual ? facts.englishOverview : undefined,
              overview: facts.overview,
              keyPoints: facts.keyPoints,
              exampleTitle: facts.exampleTitle,
              exampleBody: facts.exampleBody,
              blackboardSlides: [
                {
                  stepNumber: 1,
                  title: facts.lesson1Title,
                  visualType: "diagram",
                  englishLine: isBilingual ? facts.lesson1Title : undefined,
                  boardLines: [
                    boardRef.boardLabel,
                    boardRef.classLabel,
                    facts.lesson1Title,
                  ],
                  diagramNodes: [
                    boardRef.classLabel.slice(0, 26),
                    facts.lesson1Title.slice(0, 26),
                    "Board Exam SLO",
                  ],
                  narration: facts.overview,
                },
                {
                  stepNumber: 2,
                  title:
                    language === "ur"
                      ? "اہم نکات اور مرکزی خیال"
                      : language === "roman"
                        ? "Ahem Nukaat aur Markazi Khayal"
                        : "Key Points & Core Theme",
                  visualType: "steps",
                  englishLine: isBilingual
                    ? facts.keyPoints[0]
                    : undefined,
                  boardLines: facts.keyPoints.slice(0, 3),
                  narration: facts.keyPoints.join(". "),
                },
                {
                  stepNumber: 3,
                  title: facts.exampleTitle,
                  visualType: "exercise",
                  englishLine: isBilingual
                    ? `Verify your understanding of ${facts.lesson1Title}`
                    : undefined,
                  boardLines: [
                    `Review: ${facts.lesson1Title}`,
                    `Board: ${boardRef.boardLabel}`,
                  ],
                  narration: facts.exampleBody,
                  practicePrompt: {
                    question:
                      language === "ur"
                        ? `"${facts.lesson1Title}" کس جماعت اور بورڈ کے نصاب کا حصہ ہے؟`
                        : language === "roman"
                          ? `"${facts.lesson1Title}" kis class aur board ke syllabus ka hissa hai?`
                          : `Which curriculum includes "${facts.lesson1Title}"?`,
                    options: [
                      `${boardRef.classLabel} — ${boardRef.subjectLabel}`,
                      "University PhD Research Track",
                      "Primary Grade 1 Counting",
                      "None of these",
                    ],
                    correctIndex: 0,
                    explanation: facts.exampleBody,
                  },
                },
              ],
              quiz: [
                {
                  question:
                    language === "ur"
                      ? `${facts.lesson1Title} کس بورڈ کے سرکاری نصاب میں شامل ہے؟`
                      : language === "roman"
                        ? `${facts.lesson1Title} kis board ke official syllabus mein shamil hai?`
                        : `Which board curriculum prescribes "${facts.lesson1Title}"?`,
                  options: [
                    boardRef.boardLabel,
                    "European Driving Manual",
                    "College Cooking Guide",
                    "None of the above",
                  ],
                  correctIndex: 0,
                  explanation: boardRef.authoritativeContext,
                },
                {
                  question:
                    language === "ur"
                      ? `اس کورس کا پہلا سرکاری باب یا یونٹ کون سا ہے؟`
                      : language === "roman"
                        ? `Is kitab ka pehla official chapter kaun sa hai?`
                        : `What is the opening official chapter/unit of ${boardRef.subjectLabel}?`,
                  options: [
                    boardRef.syllabusOutline[0] || facts.lesson1Title,
                    "Unrelated Appendix",
                    "Final Year Thesis",
                    "Basic Alphabet Tracing",
                  ],
                  correctIndex: 0,
                  explanation: `Official sequence starts with: ${boardRef.syllabusOutline.slice(0, 2).join(" -> ")}`,
                },
                {
                  question:
                    language === "ur"
                      ? `بورڈ امتحان کی تیاری کے لیے سب سے اہم چیز کیا ہے؟`
                      : language === "roman"
                        ? `Board imtehan ki tayari ke liye sab se ahem cheez kya hai?`
                        : `What should students prioritize for board exam preparation in ${boardRef.subjectLabel}?`,
                  options: [
                    "Chapter summary, key concepts, short Q&A, and MCQs",
                    "Skipping textbook chapters completely",
                    "Memorizing unrelated topics",
                    "Ignoring practice questions",
                  ],
                  correctIndex: 0,
                  explanation:
                    "Mastering textbook concepts, short questions, and MCQs aligns directly with board SLO marking.",
                },
              ],
            },
            {
              title: ch2Title,
              summary: `${boardRef.classLabel}: ${ch2Title} — Concepts, summary, and board questions.`,
              durationMin: 7,
              youtubeSearchQuery: `${boardRef.classLabel} ${ch2Title} lecture`,
              youtubeSearchQueryLocal: `${boardRef.classLabel} ${ch2Title} Urdu lecture`,
              englishOverview: isBilingual
                ? `${ch2Title} is the next official unit in ${boardRef.subjectLabel} (${boardRef.classLabel}).`
                : undefined,
              overview:
                language === "ur"
                  ? `${ch2Title} ${boardRef.subjectLabel} (${boardRef.classLabel}) کا اگلا اہم سرکاری باب ہے۔ مکمل خلاصہ، اہم نکات اور بورڈ سوالات یہاں پڑھیں۔`
                  : language === "roman"
                    ? `${ch2Title} ${boardRef.subjectLabel} (${boardRef.classLabel}) ka agla ahem sabaq hai. Is ka khulasa aur board questions neeche diye gaye hain.`
                    : `${ch2Title} is an official curriculum unit in ${boardRef.subjectLabel} (${boardRef.classLabel}).`,
              keyPoints: [
                `Unit: ${ch2Title}`,
                `Full Syllabus Scope: ${boardRef.syllabusOutline.slice(0, 4).join(", ")}`,
                boardRef.authoritativeContext,
              ],
              exampleTitle: "Chapter Study Checklist",
              exampleBody:
                "Read the chapter overview carefully, memorize key terms/definitions, practice 3 short questions, and review MCQs.",
              quiz: [
                {
                  question: `Which unit follows "${boardRef.syllabusOutline[0] || facts.lesson1Title}" in the official outline?`,
                  options: [
                    ch2Title,
                    "Random Essay",
                    "PhD Seminar",
                    "None of these",
                  ],
                  correctIndex: 0,
                  explanation: `The official textbook order places ${ch2Title} second.`,
                },
              ],
            },
          ],
        },
        {
          moduleTitle:
            language === "ur"
              ? "حصہ دوم: مکمل نصاب اور امتحانی مشق"
              : language === "roman"
                ? "Hissa 2: Mukammal Syllabus aur Imtehani Mashq"
                : "Module 2: Remaining Syllabus & Exam Practice",
          lessons: [
            {
              title: ch3Title,
              summary: `${ch3Title} & upcoming official chapters from ${boardRef.boardLabel}.`,
              durationMin: 7,
              youtubeSearchQuery: `${boardRef.classLabel} ${ch3Title} lecture`,
              youtubeSearchQueryLocal: `${boardRef.classLabel} ${ch3Title} Urdu lecture`,
              overview: `Key chapters covered in this track: ${boardRef.syllabusOutline.slice(2, 7).join(" · ")}.`,
              keyPoints: boardRef.syllabusOutline.slice(2, 6).length
                ? boardRef.syllabusOutline.slice(2, 6)
                : [ch3Title, boardRef.authoritativeContext],
              exampleTitle: "Official Chapter Sequence",
              exampleBody: boardRef.syllabusOutline.join("\n"),
              quiz: [
                {
                  question: `How is the ${boardRef.classLabel} ${boardRef.subjectLabel} syllabus organized?`,
                  options: [
                    "Progressive textbook chapters aligned with board SLOs",
                    "Random unnumbered notes",
                    "Only 1 single page",
                    "No practice questions",
                  ],
                  correctIndex: 0,
                  explanation: boardRef.authoritativeContext,
                },
              ],
            },
            {
              title: ch4Title,
              summary: `Complete SLO revision, short answers, and MCQ checklist for ${boardRef.classLabel}.`,
              durationMin: 6,
              youtubeSearchQuery: `${boardRef.classLabel} ${boardRef.subjectLabel} important MCQs`,
              youtubeSearchQueryLocal: `${boardRef.classLabel} ${boardRef.subjectLabel} guess paper Urdu`,
              overview: `${boardRef.authoritativeContext} Complete Syllabus Outline: ${boardRef.syllabusOutline.join(" | ")}`,
              keyPoints: [
                "Solve past board objective MCQs for each unit.",
                "Write concise 3–4 line answers for board short questions.",
                "Revise definitions, formulas, or key vocabulary meanings daily.",
              ],
              exampleTitle: "Board Exam Paper Pattern Tip",
              exampleBody:
                "Divide study time: 40% conceptual reading & translation, 35% short/long questions, 25% MCQ practice.",
              quiz: [
                {
                  question: `Which study strategy works best for ${boardRef.boardLabel} exams?`,
                  options: [
                    "Combining chapter concepts, short Q&As, and timed MCQs",
                    "Reading only the cover page",
                    "Skipping definitions and formulas",
                    "Never practicing sample questions",
                  ],
                  correctIndex: 0,
                  explanation:
                    "Balanced preparation across concepts, short questions, and MCQs maximizes board exam scores.",
                },
              ],
            },
          ],
        },
      ],
    };
  }

  // Fallback match against existing curated curriculum courses if user searched a curated subject
  const q = topic.trim().toLowerCase();
  const qTokens = q.split(/\s+/).filter((t) => t.length >= 3);
  if (qTokens.length === 0) return null;

  const matchedCourse = COURSES.find((c) => {
    const haystack = `${c.title.en} ${c.subjectTag.en} ${c.description.en}`.toLowerCase();
    return qTokens.every((tok) => haystack.includes(tok));
  });

  if (!matchedCourse) return null;

  const langKey =
    language === "ur" || language === "roman" ? language : "en";

  return {
    courseTitle: getText(matchedCourse.title, langKey),
    subjectTag: getText(matchedCourse.subjectTag, langKey),
    description: getText(matchedCourse.description, langKey),
    categoryType: matchedCourse.categoryId,
    syllabusOutline: matchedCourse.lessons.map((l) => getText(l.title, langKey)),
    modules: [
      {
        moduleTitle: getText(matchedCourse.title, langKey),
        lessons: matchedCourse.lessons.map((les) => {
          const n = getLessonNotes(les.notes, langKey);
          return {
            title: getText(les.title, langKey),
            summary: getText(les.summary, langKey),
            durationMin: les.durationMin,
            youtubeSearchQuery: les.youtubeSearchQuery,
            youtubeSearchQueryLocal: les.youtubeSearchQueryLocal,
            overview: n.overview,
            englishOverview: n.englishOverview,
            keyPoints: n.keyPoints,
            exampleTitle: n.exampleTitle,
            exampleBody: n.exampleBody,
            blackboardSlides: getLessonBlackboardSlides(les, langKey),
            quiz: les.quiz.map((qz) => ({
              question: getText(qz.question, langKey),
              options: getQuizOptions(qz.options, langKey),
              correctIndex: qz.correctIndex,
              explanation: getText(qz.explanation, langKey),
            })),
          };
        }),
      },
    ],
  };
}
