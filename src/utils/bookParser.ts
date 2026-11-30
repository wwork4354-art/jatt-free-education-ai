import {
  BlackboardSlide,
  Course,
  EducationLevel,
  Lesson,
  QuizQuestion,
} from "../types/education";
import { sanitizeTextInput, sanitizeTutorOutput } from "./security";

const MAX_BOOK_TEXT_CHARS = 24_000;

function decodePdfLiteralString(raw: string): string {
  let out = "";
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === "\\") {
      const next = raw[i + 1];
      if (next === "n") {
        out += "\n";
        i++;
      } else if (next === "r") {
        out += " ";
        i++;
      } else if (next === "t") {
        out += " ";
        i++;
      } else if (next === "(" || next === ")" || next === "\\") {
        out += next;
        i++;
      } else if (next && /[0-7]/.test(next)) {
        const oct = raw.slice(i + 1, i + 4).match(/^[0-7]{1,3}/)?.[0] ?? "";
        if (oct) {
          out += String.fromCharCode(parseInt(oct, 8));
          i += oct.length;
        }
      } else {
        i++;
      }
    } else {
      out += ch;
    }
  }
  return out;
}

function extractTextOperators(streamText: string): string {
  const chunks: string[] = [];
  const textBlockRegex = /BT\b([\s\S]*?)ET\b/g;
  let blockMatch: RegExpExecArray | null;

  while ((blockMatch = textBlockRegex.exec(streamText)) !== null) {
    const block = blockMatch[1];
    const stringLiteralRegex = /\(((?:\\.|[^\\()])*)\)\s*(?:Tj|'|")|\[([\s\S]*?)\]\s*TJ/g;
    let opMatch: RegExpExecArray | null;
    const blockParts: string[] = [];

    while ((opMatch = stringLiteralRegex.exec(block)) !== null) {
      if (opMatch[1] !== undefined) {
        const decoded = decodePdfLiteralString(opMatch[1]);
        if (decoded) blockParts.push(decoded);
      } else if (opMatch[2] !== undefined) {
        const innerRegex = /\(((?:\\.|[^\\()])*)\)/g;
        let innerMatch: RegExpExecArray | null;
        while ((innerMatch = innerRegex.exec(opMatch[2])) !== null) {
          const decoded = decodePdfLiteralString(innerMatch[1]);
          if (decoded) blockParts.push(decoded);
        }
      }
    }

    const joined = blockParts.join(" ").replace(/\s+/g, " ").trim();
    if (joined) chunks.push(joined);
  }

  return chunks.join("\n");
}

async function inflateBytes(
  bytes: Uint8Array
): Promise<Uint8Array<ArrayBuffer> | null> {
  if (typeof DecompressionStream === "undefined") return null;
  for (const format of ["deflate", "deflate-raw"] as const) {
    try {
      const ds = new DecompressionStream(format);
      const writer = ds.writable.getWriter();
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      void writer.write(copy).catch(() => undefined);
      void writer.close().catch(() => undefined);
      const resBuffer = await new Response(ds.readable).arrayBuffer();
      return new Uint8Array(resBuffer);
    } catch {
      // try next deflate framing
    }
  }
  return null;
}

/**
 * Lightweight zero-dependency PDF text extractor for digital Govt textbooks & syllabi.
 * Runs cleanly on 2GB RAM Android devices even completely offline.
 */
export async function extractTextFromPdfBuffer(
  buffer: ArrayBuffer
): Promise<string> {
  const bytes = new Uint8Array(buffer);
  const latin1Decoder = new TextDecoder("latin1");
  const utf8Decoder = new TextDecoder("utf-8", { fatal: false });
  const rawPdf = latin1Decoder.decode(bytes);

  const collected: string[] = [];

  // Scan stream ... endstream sections
  let searchIdx = 0;
  let streamCount = 0;
  while (searchIdx < rawPdf.length && streamCount < 180) {
    const streamPos = rawPdf.indexOf("stream", searchIdx);
    if (streamPos === -1) break;

    const dictWindow = rawPdf.slice(Math.max(0, streamPos - 260), streamPos);
    let dataStart = streamPos + 6;
    if (rawPdf[dataStart] === "\r" && rawPdf[dataStart + 1] === "\n") {
      dataStart += 2;
    } else if (rawPdf[dataStart] === "\n" || rawPdf[dataStart] === "\r") {
      dataStart += 1;
    }

    const endStreamPos = rawPdf.indexOf("endstream", dataStart);
    if (endStreamPos === -1) break;

    streamCount++;
    let streamBytes: Uint8Array = bytes.subarray(dataStart, endStreamPos);
    if (/\/FlateDecode/i.test(dictWindow)) {
      const inflated = await inflateBytes(streamBytes);
      if (inflated) {
        streamBytes = inflated;
      }
    }

    const decodedStream = utf8Decoder.decode(streamBytes);
    const extracted = extractTextOperators(decodedStream);
    if (extracted.trim()) {
      collected.push(extracted.trim());
    }

    searchIdx = endStreamPos + 9;
    if (collected.join("\n").length >= MAX_BOOK_TEXT_CHARS) break;
  }

  // Fallback direct scan if no compressed streams yielded text
  if (collected.length === 0) {
    const direct = extractTextOperators(rawPdf);
    if (direct.trim()) collected.push(direct.trim());
  }

  const combined = collected.join("\n\n");
  // Filter printable educational text cleanly
  return sanitizeTutorOutput(combined, MAX_BOOK_TEXT_CHARS)
    .replace(/[^\p{L}\p{N}\p{P}\p{Zs}\n]/gu, " ")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

export function cleanBookRawText(raw: string): string {
  return sanitizeTutorOutput(raw, MAX_BOOK_TEXT_CHARS)
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function splitIntoSections(
  title: string,
  content: string
): Array<{ heading: string; body: string }> {
  const lines = content
    .split(/\n+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 2);

  const sections: Array<{ heading: string; body: string }> = [];
  let currentHeading = `${title} — Unit 1`;
  let buffer: string[] = [];

  const isHeadingLine = (line: string): boolean =>
    line.length <= 78 &&
    (/^(?:chapter|unit|module|lesson|topic|section|part|باب|سبق|یونٹ)\s*[\d.:a-z-]+/i.test(
      line
    ) ||
      (/^[A-Z0-9][A-Za-z0-9\s,&:-]{4,60}$/.test(line) &&
        !line.endsWith(".") &&
        buffer.length >= 3));

  for (const line of lines) {
    if (isHeadingLine(line) && buffer.length >= 2) {
      sections.push({
        heading: currentHeading,
        body: buffer.join("\n"),
      });
      currentHeading = line;
      buffer = [];
      if (sections.length >= 4) break;
    } else {
      buffer.push(line);
      if (buffer.join("\n").length >= 1600 && sections.length < 3) {
        sections.push({
          heading: currentHeading,
          body: buffer.join("\n"),
        });
        currentHeading = `${title} — Unit ${sections.length + 1}`;
        buffer = [];
      }
    }
  }

  if (buffer.length > 0 && sections.length < 4) {
    sections.push({
      heading: currentHeading,
      body: buffer.join("\n"),
    });
  }

  if (sections.length === 0) {
    sections.push({
      heading: `${title} — Study Notes`,
      body: content.slice(0, 1800),
    });
  }

  return sections.slice(0, 4);
}

function extractSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?۔\n])\s+/)
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter((s) => s.length >= 22 && s.length <= 240);
}

function buildQuizFromSection(
  courseId: string,
  lessonIdx: number,
  heading: string,
  body: string,
  allSentences: string[]
): QuizQuestion[] {
  const localSentences = extractSentences(body);
  const candidates = (localSentences.length > 0 ? localSentences : allSentences)
    .filter((s) => s.split(" ").length >= 5)
    .slice(0, 8);

  const questions: QuizQuestion[] = [];
  const usedWords = new Set<string>();

  for (let i = 0; i < candidates.length && questions.length < 3; i++) {
    const sentence = candidates[i];
    const words = sentence.split(/\s+/);
    const keyWordIdx = words.findIndex((w, idx) => {
      const cleanW = w.replace(/[^\p{L}\p{N}-]/gu, "");
      return (
        idx >= 1 &&
        cleanW.length >= 5 &&
        !usedWords.has(cleanW.toLowerCase()) &&
        !/^(which|about|there|their|these|those|where|because|through)$/i.test(
          cleanW
        )
      );
    });

    if (keyWordIdx === -1) continue;

    const targetRaw = words[keyWordIdx];
    const cleanTarget = targetRaw.replace(/[^\p{L}\p{N}-]/gu, "");
    usedWords.add(cleanTarget.toLowerCase());

    const maskedSentence = words
      .map((w, idx) => (idx === keyWordIdx ? "________" : w))
      .join(" ");

    const distractorPool = [
      ...allSentences
        .join(" ")
        .split(/\s+/)
        .map((w) => w.replace(/[^\p{L}\p{N}-]/gu, ""))
        .filter(
          (w) =>
            w.length >= 4 &&
            w.toLowerCase() !== cleanTarget.toLowerCase() &&
            !/^\d+$/.test(w)
        ),
    ];

    const uniqueDistractors: string[] = [];
    for (const d of distractorPool) {
      if (
        !uniqueDistractors.some((u) => u.toLowerCase() === d.toLowerCase()) &&
        uniqueDistractors.length < 3
      ) {
        uniqueDistractors.push(d);
      }
    }

    const fallbackDistractors = ["Structure", "Process", "System", "Method"];
    while (uniqueDistractors.length < 3) {
      const fb = fallbackDistractors[uniqueDistractors.length];
      if (fb.toLowerCase() !== cleanTarget.toLowerCase()) {
        uniqueDistractors.push(fb);
      } else {
        uniqueDistractors.push(`Option ${uniqueDistractors.length + 1}`);
      }
    }

    const correctIndex = (lessonIdx + questions.length) % 4;
    const options = [...uniqueDistractors];
    options.splice(correctIndex, 0, cleanTarget);

    questions.push({
      id: `${courseId}-l${lessonIdx}-q${questions.length}`,
      question: {
        en: `From "${heading}": Complete this key concept — "${maskedSentence}"`,
        dynamic: `From "${heading}": Complete this key concept — "${maskedSentence}"`,
      },
      options: {
        en: options,
        dynamic: options,
      },
      correctIndex,
      explanation: {
        en: `From your uploaded syllabus/book: "${sentence}"`,
        dynamic: `From your uploaded syllabus/book: "${sentence}"`,
      },
    });
  }

  if (questions.length === 0) {
    const firstFact =
      localSentences[0] || body.slice(0, 140) || "Core concept from uploaded notes";
    questions.push({
      id: `${courseId}-l${lessonIdx}-q0`,
      question: {
        en: `Which statement accurately matches "${heading}" in your uploaded notes?`,
        dynamic: `Which statement accurately matches "${heading}" in your uploaded notes?`,
      },
      options: {
        en: [
          firstFact.slice(0, 95),
          "It is unrelated to the uploaded syllabus.",
          "It only applies outside the textbook.",
          "None of these concepts are covered.",
        ],
        dynamic: [
          firstFact.slice(0, 95),
          "It is unrelated to the uploaded syllabus.",
          "It only applies outside the textbook.",
          "None of these concepts are covered.",
        ],
      },
      correctIndex: 0,
      explanation: {
        en: `Directly referenced from "${heading}" in your uploaded book.`,
        dynamic: `Directly referenced from "${heading}" in your uploaded book.`,
      },
    });
  }

  return questions;
}

export function buildCourseFromBookContent(params: {
  courseId: string;
  title: string;
  subjectTag: string;
  educationLevel: Exclude<EducationLevel, "all">;
  content: string;
  languageCode: string;
}): Course {
  const cleanTitle = sanitizeTextInput(params.title, 120) || "Govt Syllabus Book";
  const cleanTag =
    sanitizeTextInput(params.subjectTag, 60) || "Uploaded Syllabus";
  const cleanContent = cleanBookRawText(params.content);

  const sections = splitIntoSections(cleanTitle, cleanContent);
  const allSentences = extractSentences(cleanContent);

  const lessons: Lesson[] = sections.map((sec, idx) => {
    const sentences = extractSentences(sec.body);
    const overview =
      sentences.slice(0, 2).join(" ") || sec.body.slice(0, 240);
    const keyPoints =
      sentences.slice(0, 5).length > 0
        ? sentences.slice(0, 5)
        : sec.body
            .split(/\n+/)
            .map((l) => l.trim())
            .filter(Boolean)
            .slice(0, 5);

    const exampleBody =
      sentences.slice(2, 4).join("\n") ||
      sec.body.slice(0, 320);

    const slides: BlackboardSlide[] = [
      {
        stepNumber: 1,
        title: sec.heading.slice(0, 48),
        visualType: "diagram",
        boardLines: keyPoints.slice(0, 3),
        diagramNodes: [
          cleanTitle.slice(0, 20),
          sec.heading.slice(0, 22),
          "Key Takeaways",
        ],
        narration: overview,
      },
      ...keyPoints.slice(0, 3).map((pt, pIdx) => ({
        stepNumber: pIdx + 2,
        title: `Point ${pIdx + 1}: ${pt.split(/[:.,-]/)[0].slice(0, 38)}`,
        visualType: (/[=×÷+\-^]/.test(pt) ? "formula" : "steps") as
          | "formula"
          | "steps",
        boardLines: [pt],
        narration: pt,
      })),
    ];

    const noteBlock = {
      overview,
      keyPoints,
      exampleTitle: "Textbook / Syllabus Reference",
      exampleBody,
    };

    return {
      id: `${params.courseId}-lesson-${idx + 1}`,
      courseId: params.courseId,
      moduleTitle: {
        en: `${cleanTitle} · Unit ${idx + 1}`,
        dynamic: `${cleanTitle} · Unit ${idx + 1}`,
      },
      order: idx + 1,
      durationMin: Math.max(4, Math.min(15, Math.ceil(sec.body.length / 260))),
      youtubeSearchQuery: sanitizeTextInput(
        `${cleanTitle} ${sec.heading} lecture`,
        130
      ),
      title: {
        en: sec.heading,
        dynamic: sec.heading,
      },
      summary: {
        en: overview.slice(0, 180),
        dynamic: overview.slice(0, 180),
      },
      notes: {
        en: noteBlock,
        dynamic: noteBlock,
      },
      blackboard: {
        en: slides,
        dynamic: slides,
      },
      quiz: buildQuizFromSection(
        params.courseId,
        idx + 1,
        sec.heading,
        sec.body,
        allSentences
      ),
    };
  });

  return {
    id: params.courseId,
    categoryId:
      params.educationLevel === "vocational" ? "skills" : "school",
    educationLevel: params.educationLevel,
    isAiGenerated: true,
    generatedLanguageCode: params.languageCode,
    subjectTag: {
      en: cleanTag,
      dynamic: cleanTag,
    },
    title: {
      en: cleanTitle,
      dynamic: cleanTitle,
    },
    description: {
      en: `Course, Visual Blackboard & MCQ Quiz built directly from your uploaded book/syllabus (${sections.length} units).`,
      dynamic: `Course, Visual Blackboard & MCQ Quiz built directly from your uploaded book/syllabus (${sections.length} units).`,
    },
    lessons,
  };
}

export function searchUploadedBookAnswer(
  bookTitle: string,
  bookContent: string,
  question: string
): string {
  const cleanQ = sanitizeTextInput(question, 200).toLowerCase();
  const terms = cleanQ
    .split(/\s+/)
    .map((t) => t.replace(/[^\p{L}\p{N}]/gu, ""))
    .filter((t) => t.length >= 3);

  const sentences = extractSentences(bookContent);
  if (sentences.length === 0) {
    return `From "${bookTitle}":\n${bookContent.slice(0, 500)}`;
  }

  const scored = sentences
    .map((s) => {
      const lower = s.toLowerCase();
      let score = 0;
      for (const term of terms) {
        if (lower.includes(term)) score += 1;
      }
      return { s, score };
    })
    .sort((a, b) => b.score - a.score);

  const topMatches = scored.filter((x) => x.score > 0).slice(0, 4);
  const chosen =
    topMatches.length > 0
      ? topMatches.map((m) => m.s)
      : sentences.slice(0, 3);

  return [
    `Offline Book Answer ("${bookTitle}"):`,
    ...chosen.map((line, i) => `${i + 1}. ${line}`),
  ].join("\n\n");
}
