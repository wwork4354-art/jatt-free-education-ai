import {
  BlackboardSlide,
  LanguageLearningPack,
  LanguagePhrase,
  LanguageSpeakingQuizItem,
  TextbookChapter,
} from "../types/education";
import { findPakistaniBoardReference } from "../data/pakistaniBoardsSyllabus";
import { buildLocalBoardCourseFallback } from "./localCourseFallback";
import { safeFetchJson, safeParseJsonText } from "./safeFetch";
import { sanitizeTextInput, sanitizeTutorOutput } from "./security";
import type { TranslatedLessonBundle } from "./storage";

export interface GeneratedCoursePayload {
  courseTitle: string;
  subjectTag: string;
  description: string;
  categoryType?: string;
  syllabusOutline?: string[];
  modules: Array<{
    moduleTitle: string;
    lessons: Array<{
      title: string;
      summary: string;
      durationMin?: number;
      youtubeSearchQuery?: string;
      youtubeSearchQueryLocal?: string;
      overview: string;
      englishOverview?: string;
      keyPoints: string[];
      exampleTitle: string;
      exampleBody: string;
      proTips?: string[];
      blackboardSlides?: BlackboardSlide[];
      quiz: Array<{
        question: string;
        options: string[];
        correctIndex: number;
        explanation: string;
      }>;
    }>;
  }>;
}

const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODELS = ["openai/gpt-oss-120b", "llama-3.1-8b-instant"] as const;
const OPENROUTER_ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_MODELS = [
  "meta-llama/llama-3.3-70b-instruct:free",
  "openrouter/free",
] as const;
const GEMINI_MODELS = ["gemini-2.5-flash", "gemini-3.1-flash-lite"] as const;

function normalizeEnvKey(raw: string | undefined, placeholders: string[]): string {
  const trimmed = (raw ?? "")
    .trim()
    .replace(/^["']|["']$/g, "")
    .trim();
  if (!trimmed || trimmed.startsWith("MY_") || placeholders.includes(trimmed)) {
    return "";
  }
  return trimmed;
}

function getGroqApiKey(): string {
  const raw = import.meta.env.VITE_GROQ_API_KEY as string | undefined;
  return normalizeEnvKey(raw, ["YOUR_GROQ_API_KEY"]);
}

function getOpenRouterApiKey(): string {
  const raw = import.meta.env.VITE_OPENROUTER_API_KEY as string | undefined;
  return normalizeEnvKey(raw, ["YOUR_OPENROUTER_API_KEY"]);
}

function getGeminiApiKey(): string {
  const raw = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
  return normalizeEnvKey(raw, ["YOUR_GEMINI_API_KEY"]);
}

export function hasClientAiKeys(): boolean {
  return Boolean(
    getGroqApiKey() || getOpenRouterApiKey() || getGeminiApiKey()
  );
}

export function buildLanguageInstruction(
  language: string | undefined,
  languageName: string | undefined,
  nativeLanguageName: string | undefined
): string {
  if (language === "ur") {
    return "Respond in clear, simple Urdu script (اردو). Keep sentences easy to understand and avoid overly complex jargon unless explaining a technical term with a simple meaning.";
  }
  if (language === "roman") {
    return "Respond in friendly, easy-to-read Roman Urdu (everyday Urdu written in English letters, mixed naturally with standard English study terms).";
  }
  const regionalHints: Record<string, string> = {
    skr: "Write strictly in authentic Saraiki using Perso-Arabic/Shahmukhi script (سرائیکی) with clear everyday Saraiki vocabulary.",
    hno: "Write strictly in authentic Hindko using Perso-Arabic script (ہندکو) with clear everyday Hindko vocabulary.",
    ks: "Write strictly in Kashmiri using Perso-Arabic script (کٲشُر) with clear simple words.",
    pa: "Write strictly in Punjabi (پنجابی / ਪੰਜਾਬੀ Shahmukhi or Gurmukhi) using clear everyday Punjabi.",
    sd: "Write strictly in Sindhi using Perso-Arabic Sindhi script (سنڌي).",
    ps: "Write strictly in Pashto using Pashto script (پښتو).",
    bal: "Write strictly in Balochi using Perso-Arabic script (بلوچی).",
    sa: "Write in clear Sanskrit (संस्कृतम् in Devanagari script) with simple everyday pedagogical phrasing so learners understand easily.",
    mr: "Write strictly in Marathi using Devanagari script (मराठी).",
    ne: "Write strictly in Nepali using Devanagari script (नेपाली).",
    hi: "Write strictly in Hindi using Devanagari script (हिन्दी).",
    gu: "Write strictly in Gujarati using Gujarati script (ગુજરાતી).",
    ta: "Write strictly in Tamil using Tamil script (தமிழ்).",
    te: "Write strictly in Telugu using Telugu script (తెలుగు).",
    kn: "Write strictly in Kannada using Kannada script (ಕನ್ನಡ).",
    ml: "Write strictly in Malayalam using Malayalam script (മലയാളം).",
    or: "Write strictly in Odia using Odia script (ଓଡ଼ିଆ).",
    as: "Write strictly in Assamese using Assamese script (অসমীয়া).",
    bn: "Write strictly in Bengali using Bengali script (বাংলা).",
    si: "Write strictly in Sinhala using Sinhala script (සිංහල).",
  };
  if (language && regionalHints[language]) {
    return `${regionalHints[language]} Keep explanations warm, student-friendly, and concise for mobile reading & Text-to-Speech.`;
  }
  if (language && language !== "en" && languageName) {
    return `Respond strictly in ${languageName} (${nativeLanguageName ?? languageName}) using its standard native script. Keep explanations clear, warm, and easy to follow for mobile reading & Text-to-Speech.`;
  }
  return "Respond in clear, simple English suitable for learners. If the student asks in another language, match their language naturally.";
}

function buildBilingualTeacherRule(
  language: string | undefined,
  languageName: string | undefined,
  nativeLanguageName: string | undefined
): string {
  if (!language || language === "en") {
    return "PURE ENGLISH MODE: Teach and write EVERY heading, paragraph, summary, step-by-step note, practical exercise, pro tip, Q&A, vocabulary item, blackboard step, and quiz purely in clear, academic English. Do NOT mix Urdu/Hindi translations.";
  }
  const targetDesc =
    language === "ur"
      ? "Urdu script (اردو)"
      : language === "roman"
        ? "Roman Urdu (everyday Urdu in English letters + standard English study terms)"
        : `${languageName || language} (${nativeLanguageName || languageName || language})`;

  return `STRICT TARGET LANGUAGE & BILINGUAL CLASSROOM MODE (${targetDesc}): Teach like a real local teacher. CRITICAL: Write 100% of courseTitle, moduleTitle, lesson title, summary, overview, ALL step-by-step keyPoints, exampleTitle, exampleBody (practical exercise), proTips, and ALL quiz questions/options/explanations completely in ${targetDesc}. NEVER leave Easy Lesson Notes, step lists, practical steps, or quizzes in raw English when ${targetDesc} is selected. For textbook sections, translation passages, and optional 'englishOverview' / 'englishText' / 'englishLine' fields only, keep the short original English line alongside full ${targetDesc} explanation.`;
}

function isBoardCurriculumQuery(topic: string): boolean {
  return /\b(board|punjab|pctb|federal|fbise|sindh|stbb|biek|kpk|kptbb|balochistan|btbb|ajk|cbse|ncert|icse|matric|fsc|ics|icom|1st\s*year|2nd\s*year|first\s*year|second\s*year|button\s*button|dying\s*sun|saviour\s*of\s*mankind|class\s*\d+|grade\s*\d+|(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth)\s*(class|grade)|1st|2nd|3rd|4th|5th|6th|7th|8th|9th|10th|11th|12th|o[\s-]*level|a[\s-]*level|igcse|gcse|cambridge|syllabus|curriculum|textbook|book|css|pms|mdcat|ecat|neet|jee)\b/i.test(
    topic
  );
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function callOpenAiCompatibleChat(params: {
  endpoint: string;
  apiKey: string;
  models: readonly string[];
  extraHeaders?: Record<string, string>;
  systemPrompt: string;
  userPrompt: string;
  history?: Array<{ role: "user" | "assistant"; text: string }>;
  expectJson: boolean;
  timeoutMs?: number;
  providerLabel: string;
}): Promise<string> {
  const messages: Array<{
    role: "system" | "user" | "assistant";
    content: string;
  }> = [{ role: "system", content: params.systemPrompt }];

  if (Array.isArray(params.history)) {
    for (const msg of params.history.slice(-6)) {
      if (msg?.text) {
        messages.push({
          role: msg.role === "assistant" ? "assistant" : "user",
          content: msg.text,
        });
      }
    }
  }

  messages.push({ role: "user", content: params.userPrompt });

  const cleanApiKey = params.apiKey.trim();
  let lastError: unknown;
  for (const model of params.models) {
    const executeRequest = async (useJsonObjectMode: boolean) => {
      const res = await fetchWithTimeout(
        params.endpoint,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${cleanApiKey}`,
            ...(params.extraHeaders ?? {}),
          },
          body: JSON.stringify({
            model,
            messages,
            temperature: 0.4,
            max_tokens: params.expectJson ? 4096 : 900,
            ...(useJsonObjectMode
              ? { response_format: { type: "json_object" } }
              : {}),
          }),
        },
        params.timeoutMs ?? (params.expectJson ? 25_000 : 16_000)
      );

      const rawText = await res.text();
      const parsed = safeParseJsonText<{
        choices?: Array<{ message?: { content?: string } }>;
        error?: { message?: string; code?: string };
      }>(rawText);

      if (!res.ok) {
        const errCode = parsed?.error?.code ?? "";
        const errMsg =
          parsed?.error?.message ??
          (rawText ? rawText.slice(0, 500) : `${params.providerLabel} HTTP ${res.status}`);
        console.error(
          `[${params.providerLabel}] API error (${res.status}) for model "${model}" at ${params.endpoint}:`,
          errMsg,
          rawText
        );
        const error = new Error(errMsg) as Error & {
          status?: number;
          code?: string;
        };
        error.status = res.status;
        error.code = errCode;
        throw error;
      }

      const content = parsed?.choices?.[0]?.message?.content?.trim();
      if (!content) {
        console.error(
          `[${params.providerLabel}] Empty completion payload for model "${model}":`,
          rawText
        );
        throw new Error(`Empty response from ${params.providerLabel}.`);
      }
      return content;
    };

    try {
      try {
        return await executeRequest(params.expectJson);
      } catch (err: unknown) {
        const status = (err as { status?: number })?.status;
        if (params.expectJson && status === 400) {
          // Retry once without strict json_object mode if provider rejected json_object
          return await executeRequest(false);
        }
        throw err;
      }
    } catch (err: unknown) {
      lastError = err;
      console.error(
        `[${params.providerLabel}] Request failed for model "${model}":`,
        err instanceof Error ? err.message : err
      );
      const status = (err as { status?: number })?.status;
      // Do not retry secondary model on invalid API key (401/403)
      if (status === 401 || status === 403) {
        throw err;
      }
    }
  }

  throw lastError ?? new Error(`${params.providerLabel} request failed.`);
}

async function callGroqText(params: {
  systemPrompt: string;
  userPrompt: string;
  history?: Array<{ role: "user" | "assistant"; text: string }>;
  expectJson: boolean;
  timeoutMs?: number;
  models?: readonly string[];
}): Promise<string> {
  const groqKey = getGroqApiKey();
  if (!groqKey) {
    throw new Error("NO_GROQ_KEY");
  }
  return callOpenAiCompatibleChat({
    endpoint: GROQ_ENDPOINT,
    apiKey: groqKey,
    models: params.models ?? GROQ_MODELS,
    systemPrompt: params.systemPrompt,
    userPrompt: params.userPrompt,
    history: params.history,
    expectJson: params.expectJson,
    timeoutMs: params.timeoutMs,
    providerLabel: "Groq",
  });
}

async function callOpenRouterText(params: {
  systemPrompt: string;
  userPrompt: string;
  history?: Array<{ role: "user" | "assistant"; text: string }>;
  expectJson: boolean;
  timeoutMs?: number;
}): Promise<string> {
  const openRouterKey = getOpenRouterApiKey();
  if (!openRouterKey) {
    throw new Error("NO_OPENROUTER_KEY");
  }
  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://jatt-free-education-ai.vercel.app";
  return callOpenAiCompatibleChat({
    endpoint: OPENROUTER_ENDPOINT,
    apiKey: openRouterKey,
    models: OPENROUTER_MODELS,
    extraHeaders: {
      "HTTP-Referer": origin,
      "X-Title": "Jatt Free Education AI",
    },
    systemPrompt: params.systemPrompt,
    userPrompt: params.userPrompt,
    history: params.history,
    expectJson: params.expectJson,
    timeoutMs: params.timeoutMs,
    providerLabel: "OpenRouter",
  });
}

async function callGeminiText(params: {
  systemPrompt: string;
  userPrompt: string;
  history?: Array<{ role: "user" | "assistant"; text: string }>;
  expectJson: boolean;
  pdfBase64?: string;
  timeoutMs?: number;
}): Promise<string> {
  const geminiKey = getGeminiApiKey();
  if (!geminiKey) {
    throw new Error("NO_GEMINI_KEY");
  }

  const contents: Array<{
    role: "user" | "model";
    parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }>;
  }> = [];

  if (Array.isArray(params.history)) {
    for (const msg of params.history.slice(-6)) {
      if (msg?.text) {
        contents.push({
          role: msg.role === "assistant" ? "model" : "user",
          parts: [{ text: msg.text }],
        });
      }
    }
  }

  const finalParts: Array<{
    text?: string;
    inlineData?: { mimeType: string; data: string };
  }> = [];

  if (params.pdfBase64) {
    finalParts.push({
      inlineData: {
        mimeType: "application/pdf",
        data: params.pdfBase64.replace(/\s+/g, ""),
      },
    });
  }
  finalParts.push({ text: params.userPrompt });
  contents.push({ role: "user", parts: finalParts });

  let lastError: unknown;
  for (const model of GEMINI_MODELS) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        geminiKey
      )}`;

      const res = await fetchWithTimeout(
        endpoint,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: params.systemPrompt }] },
            contents,
            generationConfig: {
              temperature: 0.4,
              ...(params.expectJson
                ? { responseMimeType: "application/json" }
                : {}),
            },
          }),
        },
        params.timeoutMs ?? (params.expectJson ? 28_000 : 18_000)
      );

      const rawText = await res.text();
      const parsed = safeParseJsonText<{
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
        error?: { message?: string; status?: string; code?: number };
      }>(rawText);

      if (!res.ok) {
        const msg =
          parsed?.error?.message ??
          (rawText ? rawText.slice(0, 500) : `Gemini HTTP ${res.status}`);
        console.error(
          `[Gemini] API error (${res.status}) for model "${model}":`,
          msg,
          rawText
        );
        const shouldFallback =
          res.status === 404 || res.status === 429 || res.status === 503;
        lastError = new Error(msg);
        if (shouldFallback) {
          continue;
        }
        throw lastError;
      }

      const text =
        parsed?.candidates?.[0]?.content?.parts
          ?.map((p) => p.text ?? "")
          .join("")
          .trim() ?? "";

      if (!text) {
        console.error(`[Gemini] Empty response for model "${model}":`, rawText);
        lastError = new Error("Empty response from Gemini.");
        continue;
      }
      return text;
    } catch (err: unknown) {
      lastError = err;
      console.error(
        `[Gemini] Request failed for model "${model}":`,
        err instanceof Error ? err.message : err
      );
    }
  }

  throw lastError ?? new Error("Gemini request failed.");
}

async function runDirectTextAi(params: {
  systemPrompt: string;
  userPrompt: string;
  history?: Array<{ role: "user" | "assistant"; text: string }>;
  expectJson: boolean;
  timeoutMs?: number;
}): Promise<string> {
  let lastError: unknown;

  if (getGroqApiKey()) {
    try {
      return await callGroqText(params);
    } catch (err) {
      lastError = err;
    }
  }

  if (getOpenRouterApiKey()) {
    try {
      return await callOpenRouterText(params);
    } catch (err) {
      lastError = err;
    }
  }

  if (getGeminiApiKey()) {
    try {
      return await callGeminiText(params);
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError ?? new Error("NO_CLIENT_KEYS");
}

async function runDirectJsonAi<T>(params: {
  systemPrompt: string;
  userPrompt: string;
  validate: (obj: unknown) => obj is T;
  timeoutMs?: number;
}): Promise<T> {
  let lastError: unknown;

  if (getGroqApiKey()) {
    for (const groqModel of GROQ_MODELS) {
      try {
        const rawGroq = await callGroqText({
          systemPrompt: params.systemPrompt,
          userPrompt: params.userPrompt,
          expectJson: true,
          timeoutMs: params.timeoutMs,
          models: [groqModel],
        });
        const parsedGroq = safeParseJsonText<unknown>(rawGroq);
        if (parsedGroq && params.validate(parsedGroq)) {
          return parsedGroq;
        }
        lastError = new Error(`INVALID_GROQ_JSON:${groqModel}`);
      } catch (err: unknown) {
        lastError = err;
        const status = (err as { status?: number })?.status;
        if (status === 401 || status === 403) {
          break;
        }
      }
    }
  }

  if (getOpenRouterApiKey()) {
    try {
      const rawOr = await callOpenRouterText({
        systemPrompt: params.systemPrompt,
        userPrompt: params.userPrompt,
        expectJson: true,
        timeoutMs: params.timeoutMs,
      });
      const parsedOr = safeParseJsonText<unknown>(rawOr);
      if (parsedOr && params.validate(parsedOr)) {
        return parsedOr;
      }
      lastError = new Error("INVALID_OPENROUTER_JSON");
    } catch (err) {
      lastError = err;
    }
  }

  if (getGeminiApiKey()) {
    try {
      const rawGemini = await callGeminiText({
        systemPrompt: params.systemPrompt,
        userPrompt: params.userPrompt,
        expectJson: true,
        timeoutMs: params.timeoutMs,
      });
      const parsedGemini = safeParseJsonText<unknown>(rawGemini);
      if (parsedGemini && params.validate(parsedGemini)) {
        return parsedGemini;
      }
      lastError = new Error("INVALID_GEMINI_JSON");
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError ?? new Error("NO_CLIENT_KEYS");
}

const LEVEL_GUIDANCE_MAP: Record<string, string> = {
  all: "Appropriate academic or practical level for the topic",
  school: "Primary / High School (Grades 1 to 10) — clear foundational level",
  college: "College / Intermediate (Grades 11–12 / A-Levels)",
  bachelors: "University / Bachelor's Degree undergraduate level",
  masters: "Master's / LLM / Postgraduate level with analytical rigor",
  phd: "PhD / Doctoral Research level covering frameworks, methodology, and open problems",
  vocational: "Vocational / Practical Career & Earning Skills",
};

const COURSE_JSON_SCHEMA_PROMPT = `Return ONLY valid JSON matching this exact structure (no markdown fences, no commentary outside JSON):
{
  "courseTitle": "string",
  "subjectTag": "string",
  "description": "string",
  "categoryType": "school | english | coding | skills",
  "syllabusOutline": ["Chapter 1: ...", "Chapter 2: ..."],
  "modules": [
    {
      "moduleTitle": "string",
      "lessons": [
        {
          "title": "string",
          "summary": "string",
          "durationMin": 8,
          "youtubeSearchQuery": "4-7 word YouTube lecture query in English",
          "youtubeSearchQueryLocal": "4-7 word YouTube lecture query in student's language (e.g. Urdu/Hindi)",
          "englishOverview": "original English concept overview paragraph",
          "overview": "detailed easy-to-read explanation in target language",
          "keyPoints": ["Step 1 ...", "Step 2 ...", "Step 3 ...", "Step 4 ..."],
          "exampleTitle": "Practical Exercise title in target language",
          "exampleBody": "Real-world hands-on practical exercise steps in target language",
          "proTips": ["pro tip 1 in target language", "pro tip 2 in target language"],
          "blackboardSlides": [
            {
              "stepNumber": 1,
              "title": "string",
              "visualType": "formula | diagram | code | steps | exercise",
              "englishLine": "short original English term/sentence if bilingual mode",
              "boardLines": ["chalk line 1", "chalk line 2"],
              "diagramNodes": ["node 1", "node 2"],
              "narration": "1-2 spoken sentences in target language",
              "practicePrompt": {
                "question": "optional interactive exercise question on final step",
                "options": ["option A", "option B", "option C", "option D"],
                "correctIndex": 0,
                "explanation": "1-sentence explanation"
              }
            }
          ],
          "quiz": [
            {
              "question": "string",
              "options": ["option A", "option B", "option C", "option D"],
              "correctIndex": 0,
              "explanation": "1-sentence explanation"
            }
          ]
        }
      ]
    }
  ]
}`;

function isValidCoursePayload(obj: unknown): obj is GeneratedCoursePayload {
  if (!obj || typeof obj !== "object") return false;
  const candidate = obj as { modules?: unknown };
  return Array.isArray(candidate.modules) && candidate.modules.length > 0;
}

export async function generateCourseClient(params: {
  topic: string;
  educationLevel: string;
  language: string;
  languageName: string;
  nativeLanguageName: string;
  fallbackError: string;
}): Promise<{ ok: boolean; course?: GeneratedCoursePayload; error?: string }> {
  const cleanTopic = sanitizeTextInput(params.topic, 150);
  if (!cleanTopic) {
    return { ok: false, error: params.fallbackError };
  }

  const boardRef = findPakistaniBoardReference(cleanTopic);

  if (hasClientAiKeys()) {
    try {
      const levelGuidance =
        LEVEL_GUIDANCE_MAP[params.educationLevel] ?? LEVEL_GUIDANCE_MAP.all;
      const languageRule = buildLanguageInstruction(
        params.language,
        params.languageName,
        params.nativeLanguageName
      );
      const bilingualRule = buildBilingualTeacherRule(
        params.language,
        params.languageName,
        params.nativeLanguageName
      );
      const isBoardQuery = isBoardCurriculumQuery(cleanTopic) || Boolean(boardRef);

      const boardGroundingLines = boardRef
        ? [
            "VERIFIED PAKISTANI BOARD TEXTBOOK REFERENCE (MUST FOLLOW STRICTLY):",
            `- Board & Class: ${boardRef.boardLabel} — ${boardRef.classLabel} (${boardRef.subjectLabel})`,
            boardRef.matchedChapterHint
              ? `- EXACT REQUESTED CHAPTER: ${boardRef.matchedChapterHint}`
              : "",
            `- Official Chapter Outline (copy/translate into syllabusOutline): ${boardRef.syllabusOutline.join(" | ")}`,
            `- Curriculum Facts: ${boardRef.authoritativeContext}`,
            "- Make Lesson 1 strictly focus on the exact chapter/topic requested above (with authentic author, summary, board-exam short Q&A, synonyms/MCQs, and moral/theme).",
          ]
            .filter(Boolean)
            .join("\n")
        : "";

      const systemPrompt = [
        "You are an expert curriculum designer for Pakistani & global students.",
        languageRule,
        bilingualRule,
        `Target Education Level: ${levelGuidance}.`,
        boardGroundingLines,
        isBoardQuery
          ? [
              "BOARD & TEXTBOOK SYLLABUS ACCURACY RULES:",
              "- Strictly identify the REAL official textbook chapters, authors, and SLOs from Punjab Textbook Board (PCTB), Federal Board (FBISE), Sindh Board (STBB), KPK Board (KPTBB), or SNC Pakistan. NEVER invent generic or wrong chapter names (for example: Class 11 / 1st Year English Chapter 1 is ALWAYS 'Button, Button' by Richard Matheson; Class 12 / 2nd Year English Chapter 1 is 'The Dying Sun' by Sir James Jeans; Class 9 English Unit 1 is 'The Saviour of Mankind'; Class 7 Urdu Lesson 1 is 'Hamd').",
              "- Include board-exam-focused lessons: Complete Summary, Paragraph Translation/Analysis, Important Short Questions & Answers, Synonyms/Vocabulary MCQs, and Moral/Theme.",
              "- Build 2 progressive Modules with 2 Lessons per module (4 detailed lessons total; Lesson 1 MUST be the exact requested chapter if a chapter was specified).",
            ].join("\n")
          : "Design a structured mini-course with 2 progressive Modules and 2 Lessons per module (4 lessons total) and list the chapter/unit sequence in syllabusOutline.",
        "For each lesson create 3-4 blackboardSlides (including 1 interactive 'exercise' slide at the end with practicePrompt) and 3 accurate 4-option MCQ quiz questions (include board synonyms/MCQs for English/Urdu chapters).",
        COURSE_JSON_SCHEMA_PROMPT,
      ]
        .filter(Boolean)
        .join("\n");

      const userPrompt = boardRef
        ? `Create the official Pakistani Board syllabus and chapter lessons in JSON for "${cleanTopic}". Verified match: ${boardRef.matchedChapterHint || boardRef.subjectLabel}.`
        : isBoardQuery
          ? `Create an accurate official board chapter-by-chapter syllabus, textbook notes, blackboardSlides with interactive exercise, dual YouTube lecture queries, and board-pattern MCQ quizzes in JSON for: "${cleanTopic}".`
          : `Create a complete structured syllabus, lesson notes, blackboardSlides with interactive exercise, dual YouTube lecture queries, and MCQ quizzes in JSON for the topic: "${cleanTopic}".`;

      const course = await runDirectJsonAi<GeneratedCoursePayload>({
        systemPrompt,
        userPrompt,
        validate: isValidCoursePayload,
        timeoutMs: 32_000,
      });

      // Ensure official syllabus outline is preserved when matched
      if (boardRef && (!course.syllabusOutline || course.syllabusOutline.length < 3)) {
        course.syllabusOutline = boardRef.syllabusOutline;
      }

      return { ok: true, course };
    } catch (err: unknown) {
      console.warn("[aiClient] generateCourseClient failed:", err);
      const localCourse = buildLocalBoardCourseFallback(
        cleanTopic,
        boardRef,
        params.language
      );
      if (localCourse) {
        return { ok: true, course: localCourse };
      }
      return { ok: false, error: params.fallbackError };
    }
  }

  // Fallback for local AI Studio Express preview when only server-side GEMINI_API_KEY is configured
  const result = await safeFetchJson<{
    course?: GeneratedCoursePayload;
    error?: string;
  }>(
    "/api/generate-course",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topic: cleanTopic,
        educationLevel: params.educationLevel,
        language: params.language,
        languageName: params.languageName,
        nativeLanguageName: params.nativeLanguageName,
        boardReference: boardRef ?? undefined,
      }),
    },
    params.fallbackError
  );

  if (!result.ok || !result.data?.course) {
    const localCourse = buildLocalBoardCourseFallback(
      cleanTopic,
      boardRef,
      params.language
    );
    if (localCourse) {
      return { ok: true, course: localCourse };
    }
    console.warn(
      "[aiClient] No client VITE_* API keys found and /api/generate-course fallback failed:",
      result.status,
      result.error
    );
    return { ok: false, error: result.error || params.fallbackError };
  }
  return { ok: true, course: result.data.course };
}

export async function generateCourseFromBookClient(params: {
  title: string;
  bookText: string;
  educationLevel: string;
  language: string;
  languageName: string;
  nativeLanguageName: string;
  fallbackError: string;
}): Promise<{ ok: boolean; course?: GeneratedCoursePayload; error?: string }> {
  const cleanTitle = sanitizeTextInput(params.title, 140);
  const cleanBookText = sanitizeTutorOutput(params.bookText, 11_000);
  if (!cleanTitle || cleanBookText.length < 25) {
    return { ok: false, error: params.fallbackError };
  }

  if (hasClientAiKeys()) {
    try {
      const languageRule = buildLanguageInstruction(
        params.language,
        params.languageName,
        params.nativeLanguageName
      );
      const systemPrompt = [
        "You are an expert curriculum builder converting a student's uploaded Government Syllabus or Textbook notes into a structured mobile course.",
        languageRule,
        `Education Level: ${params.educationLevel}.`,
        "Strictly base all lessons, notes, visual blackboard steps, and MCQ quizzes on the uploaded textbook/syllabus content provided.",
        "Design 2 progressive Modules and 2 Lessons per module (4 lessons total), with 3-4 blackboardSlides and 3-4 MCQ questions per lesson.",
        COURSE_JSON_SCHEMA_PROMPT,
      ].join("\n");

      const userPrompt = `Book/Syllabus Title: "${cleanTitle}"\n\nUploaded Content:\n${cleanBookText}\n\nConvert this into valid JSON.`;

      const course = await runDirectJsonAi<GeneratedCoursePayload>({
        systemPrompt,
        userPrompt,
        validate: isValidCoursePayload,
        timeoutMs: 30_000,
      });
      return { ok: true, course };
    } catch (err: unknown) {
      console.warn("[aiClient] generateCourseFromBookClient failed:", err);
      return { ok: false, error: params.fallbackError };
    }
  }

  const result = await safeFetchJson<{
    course?: GeneratedCoursePayload;
    error?: string;
  }>(
    "/api/generate-course-from-book",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: cleanTitle,
        bookText: cleanBookText,
        educationLevel: params.educationLevel,
        language: params.language,
        languageName: params.languageName,
        nativeLanguageName: params.nativeLanguageName,
      }),
    },
    params.fallbackError
  );

  if (!result.ok || !result.data?.course) {
    console.warn(
      "[aiClient] /api/generate-course-from-book fallback failed:",
      result.status,
      result.error
    );
    return { ok: false, error: result.error || params.fallbackError };
  }
  return { ok: true, course: result.data.course };
}

export async function askTutorClient(params: {
  question: string;
  language: string;
  languageName: string;
  nativeLanguageName: string;
  lessonContext?: string;
  bookExcerpt?: string;
  history?: Array<{ role: "user" | "assistant"; text: string }>;
  fallbackError: string;
}): Promise<{ ok: boolean; answer?: string; error?: string }> {
  const cleanQuestion = sanitizeTextInput(params.question, 450);
  if (!cleanQuestion) {
    return { ok: false, error: params.fallbackError };
  }

  if (hasClientAiKeys()) {
    try {
      const languageRule = buildLanguageInstruction(
        params.language,
        params.languageName,
        params.nativeLanguageName
      );

      const cleanContext = params.lessonContext
        ? sanitizeTextInput(params.lessonContext, 200)
        : "";
      const cleanBook = params.bookExcerpt
        ? sanitizeTutorOutput(params.bookExcerpt, 3500)
        : "";

      const systemPrompt = [
        "You are Pocket Ustad, a warm, patient, encouraging 24/7 universal AI teacher helping students from Grade 1 up to University, Masters, LLM, and PhD levels on mobile phones.",
        languageRule,
        "Guidelines:",
        "- Break down tough concepts step-by-step in simple everyday words first, then add academic depth if the topic is college/university/PhD level.",
        "- Use numbered steps for math, code, law, science, or research questions.",
        "- Give one short relatable real-life example.",
        "- Keep the total response concise (under 220 words) so it loads fast and reads clearly on small screens or via Text-to-Speech.",
        cleanContext ? `Current lesson context: ${cleanContext}` : "",
        cleanBook
          ? `Student's Uploaded Govt Book / Syllabus Content (prioritize teaching directly from this):\n${cleanBook}`
          : "",
      ]
        .filter(Boolean)
        .join("\n");

      const rawAnswer = await runDirectTextAi({
        systemPrompt,
        userPrompt: cleanQuestion,
        history: params.history,
        expectJson: false,
        timeoutMs: 20_000,
      });

      const safeAnswer = sanitizeTutorOutput(rawAnswer, 2500);
      if (!safeAnswer) {
        return { ok: false, error: params.fallbackError };
      }
      return { ok: true, answer: safeAnswer };
    } catch (err: unknown) {
      console.warn("[aiClient] askTutorClient failed:", err);
      const boardMatch = findPakistaniBoardReference(cleanQuestion);
      if (boardMatch) {
        return {
          ok: true,
          answer: `${boardMatch.boardLabel} (${boardMatch.classLabel} — ${boardMatch.subjectLabel}):\n${boardMatch.matchedChapterHint || boardMatch.authoritativeContext}`,
        };
      }
      return { ok: false, error: params.fallbackError };
    }
  }

  const result = await safeFetchJson<{ answer?: string; error?: string }>(
    "/api/tutor",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: cleanQuestion,
        language: params.language,
        languageName: params.languageName,
        nativeLanguageName: params.nativeLanguageName,
        lessonContext: params.lessonContext,
        bookExcerpt: params.bookExcerpt,
        history: params.history,
      }),
    },
    params.fallbackError
  );

  if (!result.ok || !result.data?.answer) {
    const boardMatch = findPakistaniBoardReference(cleanQuestion);
    if (boardMatch) {
      return {
        ok: true,
        answer: `${boardMatch.boardLabel} (${boardMatch.classLabel} — ${boardMatch.subjectLabel}):\n${boardMatch.matchedChapterHint || boardMatch.authoritativeContext}`,
      };
    }
    console.warn(
      "[aiClient] /api/tutor fallback failed:",
      result.status,
      result.error
    );
    return { ok: false, error: result.error || params.fallbackError };
  }
  return { ok: true, answer: sanitizeTutorOutput(result.data.answer, 2500) };
}

export async function generateBlackboardClient(params: {
  topic: string;
  contextText?: string;
  language: string;
  languageName: string;
  nativeLanguageName: string;
  fallbackError: string;
}): Promise<{ ok: boolean; slides?: BlackboardSlide[]; error?: string }> {
  const cleanTopic = sanitizeTextInput(params.topic, 150);
  if (!cleanTopic) {
    return { ok: false, error: params.fallbackError };
  }

  if (hasClientAiKeys()) {
    try {
      const languageRule = buildLanguageInstruction(
        params.language,
        params.languageName,
        params.nativeLanguageName
      );
      const cleanContext = params.contextText
        ? sanitizeTextInput(params.contextText, 700)
        : "";

      const systemPrompt = [
        "You are an interactive Blackboard Teacher creating a 5-step animated chalk lesson for low-RAM mobile screens.",
        languageRule,
        "Break the topic into 4 to 6 clear sequential steps.",
        "Return ONLY valid JSON matching this exact structure (no markdown fences):",
        `{
  "slides": [
    {
      "stepNumber": 1,
      "title": "short 3-7 word step header",
      "visualType": "formula | diagram | code | steps",
      "boardLines": ["2 to 4 crisp chalkboard lines"],
      "diagramNodes": ["2 to 3 short node labels if visualType is diagram"],
      "narration": "1-2 warm spoken sentences for Text-to-Speech"
    }
  ]
}`,
      ].join("\n");

      const userPrompt = cleanContext
        ? `Topic: ${cleanTopic}\nReference context:\n${cleanContext}\n\nGenerate JSON slides.`
        : `Topic: ${cleanTopic}\n\nGenerate JSON slides.`;

      const parsed = await runDirectJsonAi<{ slides: BlackboardSlide[] }>({
        systemPrompt,
        userPrompt,
        validate: (obj): obj is { slides: BlackboardSlide[] } =>
          Boolean(
            obj &&
              typeof obj === "object" &&
              Array.isArray((obj as { slides?: unknown }).slides) &&
              ((obj as { slides: unknown[] }).slides.length ?? 0) > 0
          ),
        timeoutMs: 22_000,
      });

      const safeSlides: BlackboardSlide[] = parsed.slides.map((s, idx) => ({
        stepNumber: s.stepNumber || idx + 1,
        title: sanitizeTutorOutput(s.title || `Step ${idx + 1}`, 120),
        visualType:
          s.visualType === "formula" ||
          s.visualType === "diagram" ||
          s.visualType === "code" ||
          s.visualType === "steps"
            ? s.visualType
            : "steps",
        boardLines: Array.isArray(s.boardLines)
          ? s.boardLines.map((l) => sanitizeTutorOutput(String(l), 180))
          : [],
        diagramNodes: Array.isArray(s.diagramNodes)
          ? s.diagramNodes.map((n) => sanitizeTutorOutput(String(n), 60))
          : undefined,
        narration: sanitizeTutorOutput(s.narration || s.title || "", 400),
      }));

      return { ok: true, slides: safeSlides };
    } catch (err: unknown) {
      console.warn("[aiClient] generateBlackboardClient failed:", err);
      return { ok: false, error: params.fallbackError };
    }
  }

  const result = await safeFetchJson<{
    slides?: BlackboardSlide[];
    error?: string;
  }>(
    "/api/generate-blackboard",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topic: cleanTopic,
        contextText: params.contextText,
        language: params.language,
        languageName: params.languageName,
        nativeLanguageName: params.nativeLanguageName,
      }),
    },
    params.fallbackError
  );

  if (!result.ok || !result.data?.slides?.length) {
    console.warn(
      "[aiClient] /api/generate-blackboard fallback failed:",
      result.status,
      result.error
    );
    return { ok: false, error: result.error || params.fallbackError };
  }
  return { ok: true, slides: result.data.slides };
}

interface RawLanguageLevelPayload {
  title?: string;
  goal?: string;
  phrases?: Array<{
    native: string;
    transliteration: string;
    meaning: string;
    contextTip: string;
  }>;
  quiz?: Array<{
    prompt: string;
    targetPhrase: string;
    transliteration: string;
    options: string[];
    correctIndex: number;
  }>;
}

interface RawLanguagePackPayload {
  scriptNote?: string;
  alphabetBasics?: Array<{ symbol?: string; sound?: string; sample?: string }>;
  beginner?: RawLanguageLevelPayload;
  elementary?: RawLanguageLevelPayload;
  intermediate?: RawLanguageLevelPayload;
  fluent?: RawLanguageLevelPayload;
}

export async function generateLanguagePackClient(params: {
  targetCode: string;
  targetName: string;
  targetNativeName: string;
  speechCode: string;
  isRtl: boolean;
  uiLanguageName: string;
  fallbackError: string;
}): Promise<{ ok: boolean; pack?: LanguageLearningPack; error?: string }> {
  const cleanTargetName = sanitizeTextInput(params.targetName, 60);
  if (!cleanTargetName) {
    return { ok: false, error: params.fallbackError };
  }

  if (hasClientAiKeys()) {
    try {
      const cleanTargetNative =
        sanitizeTextInput(params.targetNativeName, 60) || cleanTargetName;
      const systemPrompt = [
        "You are an expert language teacher building a lightweight mobile-first Beginner-to-Fluent language course.",
        `Target Language to teach: ${cleanTargetName} (${cleanTargetNative}).`,
        `Student's explanation language: ${params.uiLanguageName || "English"}.`,
        "Return ONLY valid JSON (no markdown fences) with this exact structure:",
        `{
  "scriptNote": "short note about writing system",
  "alphabetBasics": [
    { "symbol": "letter/character", "sound": "phonetic sound", "sample": "short example word" }
  ],
  "beginner": {
    "title": "3-5 word topic title",
    "goal": "1 short goal sentence",
    "phrases": [
      { "native": "sentence in target native script", "transliteration": "Latin reading guide", "meaning": "meaning in UI language", "contextTip": "short usage tip" }
    ],
    "quiz": [
      { "prompt": "short question", "targetPhrase": "exact target phrase", "transliteration": "pronunciation", "options": ["opt1", "opt2", "opt3", "opt4"], "correctIndex": 0 }
    ]
  },
  "elementary": { "title": "...", "goal": "...", "phrases": [...], "quiz": [...] },
  "intermediate": { "title": "...", "goal": "...", "phrases": [...], "quiz": [...] },
  "fluent": { "title": "...", "goal": "...", "phrases": [...], "quiz": [...] }
}`,
        "Include 5 alphabetBasics items, 4 phrases per level, and 3 quiz items per level.",
      ].join("\n");

      const parsed = await runDirectJsonAi<RawLanguagePackPayload>({
        systemPrompt,
        userPrompt: `Generate a complete Beginner to Fluent JSON language learning pack for ${cleanTargetName}.`,
        validate: (obj): obj is RawLanguagePackPayload =>
          Boolean(
            obj &&
              typeof obj === "object" &&
              (obj as { beginner?: unknown }).beginner
          ),
        timeoutMs: 30_000,
      });

      const code =
        sanitizeTextInput(params.targetCode, 16) ||
        cleanTargetName.toLowerCase().slice(0, 4);

      const normalizeLevel = (
        lvl: "beginner" | "elementary" | "intermediate" | "fluent",
        obj?: RawLanguageLevelPayload
      ) => ({
        level: lvl,
        title: sanitizeTutorOutput(obj?.title || lvl, 100) || lvl,
        goal: sanitizeTutorOutput(obj?.goal || "", 200) || "",
        phrases: (Array.isArray(obj?.phrases) ? obj.phrases : [])
          .slice(0, 4)
          .map((p, idx): LanguagePhrase => ({
            id: `${code}-${lvl}-p${idx}`,
            native: sanitizeTutorOutput(p?.native || "", 260),
            transliteration: sanitizeTutorOutput(p?.transliteration || "", 260),
            meaning: sanitizeTutorOutput(p?.meaning || "", 260),
            contextTip: sanitizeTutorOutput(p?.contextTip || "", 220),
          })),
        quiz: (Array.isArray(obj?.quiz) ? obj.quiz : [])
          .slice(0, 3)
          .map((q, idx): LanguageSpeakingQuizItem => ({
            id: `${code}-${lvl}-q${idx}`,
            prompt: sanitizeTutorOutput(q?.prompt || "", 200),
            targetPhrase: sanitizeTutorOutput(q?.targetPhrase || "", 240),
            transliteration: sanitizeTutorOutput(q?.transliteration || "", 240),
            options: Array.isArray(q?.options)
              ? q.options.slice(0, 4).map((o) => sanitizeTutorOutput(String(o), 160))
              : [],
            correctIndex:
              typeof q?.correctIndex === "number" &&
              q.correctIndex >= 0 &&
              q.correctIndex < 4
                ? q.correctIndex
                : 0,
          })),
      });

      const pack: LanguageLearningPack = {
        code,
        name: cleanTargetName,
        nativeName: cleanTargetNative,
        speechCode: sanitizeTextInput(params.speechCode, 20) || "en-US",
        isRtl: Boolean(params.isRtl),
        scriptNote:
          sanitizeTutorOutput(parsed.scriptNote || "", 120) ||
          `${cleanTargetName} step-by-step practice`,
        isAiGenerated: true,
        alphabetBasics: Array.isArray(parsed.alphabetBasics)
          ? parsed.alphabetBasics.slice(0, 6).map((a) => ({
              symbol: sanitizeTutorOutput(a?.symbol || "", 24),
              sound: sanitizeTutorOutput(a?.sound || "", 60),
              sample: sanitizeTutorOutput(a?.sample || "", 80),
            }))
          : [],
        levels: {
          beginner: normalizeLevel("beginner", parsed.beginner),
          elementary: normalizeLevel("elementary", parsed.elementary),
          intermediate: normalizeLevel("intermediate", parsed.intermediate),
          fluent: normalizeLevel("fluent", parsed.fluent),
        },
      };

      return { ok: true, pack };
    } catch (err: unknown) {
      console.warn("[aiClient] generateLanguagePackClient failed:", err);
      return { ok: false, error: params.fallbackError };
    }
  }

  const result = await safeFetchJson<{
    pack?: LanguageLearningPack;
    error?: string;
  }>(
    "/api/generate-language-pack",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetCode: params.targetCode,
        targetName: cleanTargetName,
        targetNativeName: params.targetNativeName,
        speechCode: params.speechCode,
        isRtl: params.isRtl,
        uiLanguageName: params.uiLanguageName,
      }),
    },
    params.fallbackError
  );

  if (!result.ok || !result.data?.pack) {
    console.warn(
      "[aiClient] /api/generate-language-pack fallback failed:",
      result.status,
      result.error
    );
    return { ok: false, error: result.error || params.fallbackError };
  }
  return { ok: true, pack: result.data.pack };
}

export async function extractPdfTextClient(params: {
  fileName: string;
  pdfBase64: string;
  fallbackError: string;
}): Promise<{ ok: boolean; text?: string; error?: string }> {
  const cleanName = sanitizeTextInput(params.fileName, 100) || "Govt Book";
  const geminiKey = getGeminiApiKey();

  if (geminiKey) {
    try {
      const extracted = await callGeminiText({
        systemPrompt:
          "Extract all educational chapters, headings, key concepts, formulas, definitions, and study notes cleanly from the PDF in plain readable text without HTML tags.",
        userPrompt: `Extract readable textbook/syllabus notes from "${cleanName}".`,
        expectJson: false,
        pdfBase64: params.pdfBase64,
        timeoutMs: 30_000,
      });
      const safeText = sanitizeTutorOutput(extracted, 20_000);
      if (safeText) {
        return { ok: true, text: safeText };
      }
      return { ok: false, error: params.fallbackError };
    } catch (err: unknown) {
      console.warn("[aiClient] extractPdfTextClient failed:", err);
      return { ok: false, error: params.fallbackError };
    }
  }

  if (getGroqApiKey() || getOpenRouterApiKey()) {
    // Text-only keys configured on static hosting; scanned PDFs need pasted text or Gemini key
    return { ok: false, error: params.fallbackError };
  }

  const result = await safeFetchJson<{ text?: string; error?: string }>(
    "/api/extract-pdf-text",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fileName: cleanName,
        pdfBase64: params.pdfBase64,
      }),
    },
    params.fallbackError
  );

  if (!result.ok || !result.data?.text) {
    console.warn(
      "[aiClient] /api/extract-pdf-text fallback failed:",
      result.status,
      result.error
    );
    return { ok: false, error: result.error || params.fallbackError };
  }
  return { ok: true, text: sanitizeTutorOutput(result.data.text, 20_000) };
}

interface RawTextbookPayload {
  chapterTitle?: string;
  authorOrSource?: string;
  teachingMode?: "english" | "bilingual";
  learningObjectives?: unknown[];
  sections?: Array<{
    heading?: string;
    englishText?: string;
    body?: string;
    bullets?: unknown[];
  }>;
  translationPassages?: Array<{
    english?: string;
    translation?: string;
  }>;
  realLifeExamplesTitle?: string;
  realLifeExamplesBody?: string;
  shortQuestions?: Array<{
    questionEnglish?: string;
    question?: string;
    answerEnglish?: string;
    answer?: string;
  }>;
  synonymsAndVocab?: Array<{
    word?: string;
    englishMeaning?: string;
    targetTranslation?: string;
  }>;
  keyFormulasAndDefinitions?: Array<{
    term?: string;
    detail?: string;
  }>;
  moralOrTheme?: string;
  revisionSummary?: string;
  practiceQuestions?: Array<{
    question?: string;
    answerHint?: string;
  }>;
}

function normalizeTextbookChapter(
  raw: RawTextbookPayload,
  fallbackTitle: string,
  isBilingual: boolean
): TextbookChapter {
  const chapterTitle =
    sanitizeTutorOutput(raw.chapterTitle || fallbackTitle, 180) || fallbackTitle;

  const learningObjectives = Array.isArray(raw.learningObjectives)
    ? raw.learningObjectives
        .slice(0, 5)
        .map((obj) => sanitizeTutorOutput(String(obj ?? ""), 240))
        .filter(Boolean)
    : [];

  const sections = Array.isArray(raw.sections)
    ? raw.sections
        .slice(0, 5)
        .map((sec) => ({
          heading: sanitizeTutorOutput(sec?.heading || "Concept", 160) || "Concept",
          englishText:
            isBilingual && sec?.englishText
              ? sanitizeTutorOutput(sec.englishText, 1200)
              : undefined,
          body: sanitizeTutorOutput(sec?.body || "", 2600),
          bullets: Array.isArray(sec?.bullets)
            ? sec.bullets
                .slice(0, 6)
                .map((b) => sanitizeTutorOutput(String(b ?? ""), 280))
                .filter(Boolean)
            : undefined,
        }))
        .filter((s) => s.body || (s.bullets && s.bullets.length > 0))
    : [];

  const translationPassages =
    isBilingual && Array.isArray(raw.translationPassages)
      ? raw.translationPassages
          .slice(0, 4)
          .map((p) => ({
            english: sanitizeTutorOutput(p?.english || "", 800),
            translation: sanitizeTutorOutput(p?.translation || "", 1000),
          }))
          .filter((p) => p.english && p.translation)
      : undefined;

  const shortQuestions = Array.isArray(raw.shortQuestions)
    ? raw.shortQuestions
        .slice(0, 6)
        .map((sq) => ({
          questionEnglish:
            isBilingual && sq?.questionEnglish
              ? sanitizeTutorOutput(sq.questionEnglish, 260)
              : undefined,
          question: sanitizeTutorOutput(sq?.question || "", 280),
          answerEnglish:
            isBilingual && sq?.answerEnglish
              ? sanitizeTutorOutput(sq.answerEnglish, 500)
              : undefined,
          answer: sanitizeTutorOutput(sq?.answer || "", 600),
        }))
        .filter((sq) => sq.question && sq.answer)
    : undefined;

  const synonymsAndVocab = Array.isArray(raw.synonymsAndVocab)
    ? raw.synonymsAndVocab
        .slice(0, 8)
        .map((sv) => ({
          word: sanitizeTutorOutput(sv?.word || "", 80),
          englishMeaning: sanitizeTutorOutput(sv?.englishMeaning || "", 160),
          targetTranslation: sanitizeTutorOutput(
            sv?.targetTranslation || "",
            160
          ),
        }))
        .filter((sv) => sv.word && (sv.englishMeaning || sv.targetTranslation))
    : undefined;

  const keyFormulasAndDefinitions = Array.isArray(raw.keyFormulasAndDefinitions)
    ? raw.keyFormulasAndDefinitions
        .slice(0, 6)
        .map((item) => ({
          term: sanitizeTutorOutput(item?.term || "", 120),
          detail: sanitizeTutorOutput(item?.detail || "", 320),
        }))
        .filter((item) => item.term && item.detail)
    : [];

  const practiceQuestions = Array.isArray(raw.practiceQuestions)
    ? raw.practiceQuestions
        .slice(0, 4)
        .map((pq) => ({
          question: sanitizeTutorOutput(pq?.question || "", 280),
          answerHint: sanitizeTutorOutput(pq?.answerHint || "", 500),
        }))
        .filter((pq) => pq.question && pq.answerHint)
    : [];

  return {
    chapterTitle,
    authorOrSource: raw.authorOrSource
      ? sanitizeTutorOutput(raw.authorOrSource, 180)
      : undefined,
    teachingMode: isBilingual ? "bilingual" : "english",
    learningObjectives,
    sections,
    translationPassages:
      translationPassages && translationPassages.length > 0
        ? translationPassages
        : undefined,
    realLifeExamplesTitle:
      sanitizeTutorOutput(raw.realLifeExamplesTitle || "Worked Example", 160) ||
      "Worked Example",
    realLifeExamplesBody: sanitizeTutorOutput(
      raw.realLifeExamplesBody || "",
      2000
    ),
    shortQuestions:
      shortQuestions && shortQuestions.length > 0 ? shortQuestions : undefined,
    synonymsAndVocab:
      synonymsAndVocab && synonymsAndVocab.length > 0
        ? synonymsAndVocab
        : undefined,
    keyFormulasAndDefinitions,
    moralOrTheme: raw.moralOrTheme
      ? sanitizeTutorOutput(raw.moralOrTheme, 700)
      : undefined,
    revisionSummary: sanitizeTutorOutput(raw.revisionSummary || "", 1000),
    practiceQuestions,
    isAiGenerated: true,
  };
}

export async function generateTextbookChapterClient(params: {
  courseTitle: string;
  lessonTitle: string;
  summary: string;
  overview: string;
  keyPoints: string[];
  educationLevel: string;
  language: string;
  languageName: string;
  nativeLanguageName: string;
  fallbackError: string;
}): Promise<{ ok: boolean; chapter?: TextbookChapter; error?: string }> {
  const cleanLesson = sanitizeTextInput(params.lessonTitle, 160);
  const cleanCourse = sanitizeTextInput(params.courseTitle, 160);
  if (!cleanLesson) {
    return { ok: false, error: params.fallbackError };
  }

  const isBilingual = params.language !== "en";
  const boardRef = findPakistaniBoardReference(`${cleanCourse} ${cleanLesson}`);

  if (hasClientAiKeys()) {
    try {
      const languageRule = buildLanguageInstruction(
        params.language,
        params.languageName,
        params.nativeLanguageName
      );
      const bilingualRule = buildBilingualTeacherRule(
        params.language,
        params.languageName,
        params.nativeLanguageName
      );
      const levelGuidance =
        LEVEL_GUIDANCE_MAP[params.educationLevel] ?? LEVEL_GUIDANCE_MAP.all;

      const boardHint = boardRef
        ? `OFFICIAL BOARD SYLLABUS MATCH: ${boardRef.boardLabel} (${boardRef.classLabel} - ${boardRef.subjectLabel}). ${boardRef.matchedChapterHint || boardRef.authoritativeContext}`
        : "";

      const systemPrompt = [
        "You are an award-winning Pakistani & international textbook author writing a complete, board-exam-accurate textbook chapter.",
        languageRule,
        bilingualRule,
        `Education Level: ${levelGuidance}.`,
        boardHint,
        "Write an authentic, thorough textbook chapter (around 850 to 1200 words total) with:",
        "- chapterTitle & authorOrSource (mention exact author & board if textbook chapter, e.g. 'Richard Matheson — Punjab Board Class 11 English Book I')",
        "- learningObjectives: 3 to 4 objectives",
        isBilingual
          ? "- sections: 3-4 rich concept sections. In EACH section, put the original English concept/summary paragraph in 'englishText', and write the detailed teacher-style explanation & translation in the student's selected language in 'body', plus 3-4 'bullets'."
          : "- sections: 3-4 rich concept sections purely in clear academic English ('body' + 3-4 'bullets'). Leave 'englishText' empty.",
        isBilingual
          ? "- translationPassages: 2 to 3 key textbook paragraphs/sentences with exact 'english' sentence/paragraph and its clear 'translation' in the selected language."
          : "- translationPassages: [] (empty array in pure English mode).",
        "- realLifeExamplesTitle & realLifeExamplesBody: solved board numerical, grammar/character walkthrough, or real-life examples.",
        "- shortQuestions: 4 important Board-Pattern Short Questions & Answers (with questionEnglish + question and answerEnglish + answer if bilingual).",
        "- synonymsAndVocab: 5 key board-exam synonyms or vocabulary terms ({ word, englishMeaning, targetTranslation }).",
        "- keyFormulasAndDefinitions: 4 key terms/rules/formulas ({ term, detail }).",
        "- moralOrTheme: clear Moral & Central Theme paragraph.",
        "- revisionSummary: crisp 80-100 word quick revision paragraph.",
        "- practiceQuestions: 3 exam practice prompts with answerHint.",
        `Return ONLY valid JSON matching this structure (no markdown fences):
{
  "chapterTitle": "string",
  "authorOrSource": "string",
  "learningObjectives": ["objective 1", "objective 2"],
  "sections": [
    {
      "heading": "string",
      "englishText": "original English concept/paragraph (only if bilingual)",
      "body": "detailed explanation in selected language",
      "bullets": ["bullet 1", "bullet 2"]
    }
  ],
  "translationPassages": [
    { "english": "key textbook line/paragraph", "translation": "translation & teacher note" }
  ],
  "realLifeExamplesTitle": "string",
  "realLifeExamplesBody": "string",
  "shortQuestions": [
    { "questionEnglish": "optional English Q", "question": "string", "answerEnglish": "optional English A", "answer": "string" }
  ],
  "synonymsAndVocab": [
    { "word": "string", "englishMeaning": "string", "targetTranslation": "string" }
  ],
  "keyFormulasAndDefinitions": [
    { "term": "string", "detail": "string" }
  ],
  "moralOrTheme": "string",
  "revisionSummary": "string",
  "practiceQuestions": [
    { "question": "string", "answerHint": "string" }
  ]
}`,
      ]
        .filter(Boolean)
        .join("\n");

      const cleanOverview = sanitizeTextInput(params.overview, 600);
      const cleanSummary = sanitizeTextInput(params.summary, 280);
      const cleanPoints = params.keyPoints
        .slice(0, 6)
        .map((p) => sanitizeTextInput(p, 160))
        .filter(Boolean)
        .join("; ");

      const userPrompt = `Course: "${cleanCourse}"\nChapter/Lesson: "${cleanLesson}"\nSummary: ${cleanSummary}\nNotes Overview: ${cleanOverview}\nKey Points: ${cleanPoints}\n\nWrite the complete board-exam textbook chapter in JSON.`;

      const raw = await runDirectJsonAi<RawTextbookPayload>({
        systemPrompt,
        userPrompt,
        validate: (obj): obj is RawTextbookPayload =>
          Boolean(
            obj &&
              typeof obj === "object" &&
              Array.isArray((obj as { sections?: unknown }).sections) &&
              ((obj as { sections: unknown[] }).sections.length ?? 0) > 0
          ),
        timeoutMs: 34_000,
      });

      const chapter = normalizeTextbookChapter(raw, cleanLesson, isBilingual);
      if (chapter.sections.length === 0) {
        return { ok: false, error: params.fallbackError };
      }
      return { ok: true, chapter };
    } catch (err: unknown) {
      console.warn("[aiClient] generateTextbookChapterClient failed:", err);
      return { ok: false, error: params.fallbackError };
    }
  }

  const result = await safeFetchJson<{
    chapter?: RawTextbookPayload;
    error?: string;
  }>(
    "/api/generate-textbook",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseTitle: cleanCourse,
        lessonTitle: cleanLesson,
        summary: params.summary,
        overview: params.overview,
        keyPoints: params.keyPoints,
        educationLevel: params.educationLevel,
        language: params.language,
        languageName: params.languageName,
        nativeLanguageName: params.nativeLanguageName,
        boardReference: boardRef ?? undefined,
      }),
    },
    params.fallbackError
  );

  if (!result.ok || !result.data?.chapter) {
    return { ok: false, error: result.error || params.fallbackError };
  }
  const chapter = normalizeTextbookChapter(
    result.data.chapter,
    cleanLesson,
    isBilingual
  );
  if (chapter.sections.length === 0) {
    return { ok: false, error: params.fallbackError };
  }
  return { ok: true, chapter };
}

interface RawTranslatedLessonBundle {
  courseTitle?: string;
  subjectTag?: string;
  lessonTitle?: string;
  lessonSummary?: string;
  notes?: {
    overview?: string;
    englishOverview?: string;
    keyPoints?: string[];
    exampleTitle?: string;
    exampleBody?: string;
    proTips?: string[];
  };
  blackboardSlides?: BlackboardSlide[];
  quiz?: Array<{
    id?: string;
    question?: string;
    options?: string[];
    correctIndex?: number;
    explanation?: string;
  }>;
  textbookChapter?: RawTextbookPayload;
}

export async function translateLessonBundleClient(params: {
  courseTitle: string;
  subjectTag: string;
  lessonTitle: string;
  lessonSummary: string;
  notesOverview: string;
  keyPoints: string[];
  exampleTitle: string;
  exampleBody: string;
  quiz: Array<{
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>;
  targetLanguage: string;
  targetLanguageName: string;
  targetNativeName: string;
  fallbackError: string;
}): Promise<{ ok: boolean; bundle?: TranslatedLessonBundle; error?: string }> {
  const isBilingual = params.targetLanguage !== "en";
  const boardRef = findPakistaniBoardReference(
    `${params.courseTitle} ${params.lessonTitle}`
  );

  if (hasClientAiKeys()) {
    try {
      const languageRule = buildLanguageInstruction(
        params.targetLanguage,
        params.targetLanguageName,
        params.targetNativeName
      );
      const bilingualRule = buildBilingualTeacherRule(
        params.targetLanguage,
        params.targetLanguageName,
        params.targetNativeName
      );

      const systemPrompt = [
        "You are translating and adapting a complete educational lesson into the student's newly selected language.",
        languageRule,
        bilingualRule,
        boardRef
          ? `PRESERVE OFFICIAL BOARD FACTS: ${boardRef.matchedChapterHint || boardRef.authoritativeContext}`
          : "",
        "STRICT TRANSLATION RULE: Translate 100% of headings, courseTitle, lessonTitle, lessonSummary, notes.overview, notes.keyPoints (step-by-step from Step 1 onwards), notes.exampleTitle, notes.exampleBody (practical hands-on exercise), notes.proTips (2-3 pro tips), blackboardSlides (with 1 interactive exercise slide using practicePrompt), quiz MCQs, AND textbookChapter into the target language. NEVER leave notes, steps, practical instructions, or quiz options in English when translating to Urdu, Roman Urdu, Hindi, Arabic, or any non-English language.",
        `Return ONLY valid JSON matching this exact structure (no markdown fences):
{
  "courseTitle": "string",
  "subjectTag": "string",
  "lessonTitle": "string",
  "lessonSummary": "string",
  "notes": {
    "englishOverview": "English overview if bilingual mode",
    "overview": "translated overview",
    "keyPoints": ["point 1", "point 2", "point 3", "point 4"],
    "exampleTitle": "string",
    "exampleBody": "string",
    "proTips": ["pro tip 1", "pro tip 2"]
  },
  "blackboardSlides": [
    {
      "stepNumber": 1,
      "title": "string",
      "visualType": "diagram | steps | formula | code | exercise",
      "englishLine": "English concept line if bilingual",
      "boardLines": ["line 1", "line 2"],
      "diagramNodes": ["node 1", "node 2"],
      "narration": "spoken explanation",
      "practicePrompt": {
        "question": "exercise question on final step",
        "options": ["opt1", "opt2", "opt3", "opt4"],
        "correctIndex": 0,
        "explanation": "string"
      }
    }
  ],
  "quiz": [
    {
      "id": "same id as input",
      "question": "string",
      "options": ["opt1", "opt2", "opt3", "opt4"],
      "correctIndex": 0,
      "explanation": "string"
    }
  ],
  "textbookChapter": {
    "chapterTitle": "string",
    "authorOrSource": "string",
    "learningObjectives": ["obj 1", "obj 2"],
    "sections": [
      { "heading": "string", "englishText": "English if bilingual", "body": "explanation", "bullets": ["b1", "b2"] }
    ],
    "translationPassages": [
      { "english": "English paragraph", "translation": "translated paragraph" }
    ],
    "realLifeExamplesTitle": "string",
    "realLifeExamplesBody": "string",
    "shortQuestions": [
      { "questionEnglish": "optional English Q", "question": "string", "answerEnglish": "optional English A", "answer": "string" }
    ],
    "synonymsAndVocab": [
      { "word": "string", "englishMeaning": "string", "targetTranslation": "string" }
    ],
    "keyFormulasAndDefinitions": [{ "term": "string", "detail": "string" }],
    "moralOrTheme": "string",
    "revisionSummary": "string",
    "practiceQuestions": [{ "question": "string", "answerHint": "string" }]
  }
}`,
      ]
        .filter(Boolean)
        .join("\n");

      const sourcePayload = {
        courseTitle: sanitizeTextInput(params.courseTitle, 140),
        subjectTag: sanitizeTextInput(params.subjectTag, 80),
        lessonTitle: sanitizeTextInput(params.lessonTitle, 140),
        lessonSummary: sanitizeTextInput(params.lessonSummary, 300),
        notesOverview: sanitizeTextInput(params.notesOverview, 700),
        keyPoints: params.keyPoints
          .slice(0, 5)
          .map((p) => sanitizeTextInput(p, 180)),
        exampleTitle: sanitizeTextInput(params.exampleTitle, 120),
        exampleBody: sanitizeTextInput(params.exampleBody, 500),
        quiz: params.quiz.slice(0, 4).map((q) => ({
          id: q.id,
          question: sanitizeTextInput(q.question, 220),
          options: q.options.slice(0, 4).map((o) => sanitizeTextInput(o, 120)),
          correctIndex: q.correctIndex,
          explanation: sanitizeTextInput(q.explanation, 220),
        })),
      };

      const raw = await runDirectJsonAi<RawTranslatedLessonBundle>({
        systemPrompt,
        userPrompt: `Adapt this lesson completely into ${params.targetLanguageName} (${params.targetNativeName}):\n${JSON.stringify(
          sourcePayload
        )}`,
        validate: (obj): obj is RawTranslatedLessonBundle =>
          Boolean(
            obj &&
              typeof obj === "object" &&
              typeof (obj as { lessonTitle?: unknown }).lessonTitle === "string" &&
              (obj as { notes?: unknown }).notes
          ),
        timeoutMs: 34_000,
      });

      const safeSlides: BlackboardSlide[] = Array.isArray(raw.blackboardSlides)
        ? raw.blackboardSlides.slice(0, 6).map((s, idx) => ({
            stepNumber: s.stepNumber || idx + 1,
            title: sanitizeTutorOutput(s.title || `Step ${idx + 1}`, 120),
            visualType:
              s.visualType === "formula" ||
              s.visualType === "diagram" ||
              s.visualType === "code" ||
              s.visualType === "steps" ||
              s.visualType === "exercise"
                ? s.visualType
                : "steps",
            englishLine:
              isBilingual && s.englishLine
                ? sanitizeTutorOutput(s.englishLine, 180)
                : undefined,
            boardLines: Array.isArray(s.boardLines)
              ? s.boardLines.map((l) => sanitizeTutorOutput(String(l), 200))
              : [],
            diagramNodes: Array.isArray(s.diagramNodes)
              ? s.diagramNodes.map((n) => sanitizeTutorOutput(String(n), 60))
              : undefined,
            narration: sanitizeTutorOutput(s.narration || s.title || "", 450),
            practicePrompt:
              s.practicePrompt &&
              typeof s.practicePrompt.question === "string" &&
              Array.isArray(s.practicePrompt.options)
                ? {
                    question: sanitizeTutorOutput(s.practicePrompt.question, 240),
                    options: s.practicePrompt.options
                      .slice(0, 4)
                      .map((o) => sanitizeTutorOutput(String(o), 140)),
                    correctIndex:
                      typeof s.practicePrompt.correctIndex === "number"
                        ? s.practicePrompt.correctIndex
                        : 0,
                    explanation: sanitizeTutorOutput(
                      s.practicePrompt.explanation || "",
                      300
                    ),
                  }
                : undefined,
          }))
        : [];

      const safeQuiz = params.quiz.map((orig, idx) => {
        const translatedQ = Array.isArray(raw.quiz) ? raw.quiz[idx] : undefined;
        return {
          id: orig.id,
          question: sanitizeTutorOutput(
            translatedQ?.question || orig.question,
            260
          ),
          options:
            Array.isArray(translatedQ?.options) &&
            translatedQ.options.length >= 2
              ? translatedQ.options
                  .slice(0, 4)
                  .map((o) => sanitizeTutorOutput(String(o), 160))
              : orig.options,
          correctIndex: orig.correctIndex,
          explanation: sanitizeTutorOutput(
            translatedQ?.explanation || orig.explanation,
            320
          ),
        };
      });

      const normalizedChapter = raw.textbookChapter
        ? normalizeTextbookChapter(
            raw.textbookChapter,
            raw.lessonTitle || params.lessonTitle,
            isBilingual
          )
        : undefined;

      const bundle: TranslatedLessonBundle = {
        courseTitle: sanitizeTutorOutput(
          raw.courseTitle || params.courseTitle,
          160
        ),
        subjectTag: sanitizeTutorOutput(
          raw.subjectTag || params.subjectTag,
          80
        ),
        lessonTitle: sanitizeTutorOutput(
          raw.lessonTitle || params.lessonTitle,
          160
        ),
        lessonSummary: sanitizeTutorOutput(
          raw.lessonSummary || params.lessonSummary,
          360
        ),
        notes: {
          overview: sanitizeTutorOutput(
            raw.notes?.overview || params.notesOverview,
            1500
          ),
          englishOverview:
            isBilingual && raw.notes?.englishOverview
              ? sanitizeTutorOutput(raw.notes.englishOverview, 1000)
              : undefined,
          keyPoints: Array.isArray(raw.notes?.keyPoints)
            ? raw.notes.keyPoints
                .slice(0, 6)
                .map((p) => sanitizeTutorOutput(String(p), 240))
            : params.keyPoints,
          exampleTitle: sanitizeTutorOutput(
            raw.notes?.exampleTitle || params.exampleTitle,
            140
          ),
          exampleBody: sanitizeTutorOutput(
            raw.notes?.exampleBody || params.exampleBody,
            1200
          ),
          proTips: Array.isArray(raw.notes?.proTips)
            ? raw.notes.proTips
                .slice(0, 4)
                .map((p) => sanitizeTutorOutput(String(p), 220))
                .filter(Boolean)
            : undefined,
        },
        blackboardSlides: safeSlides,
        quiz: safeQuiz,
        textbookChapter:
          normalizedChapter && normalizedChapter.sections.length > 0
            ? normalizedChapter
            : {
                chapterTitle: sanitizeTutorOutput(
                  raw.lessonTitle || params.lessonTitle,
                  160
                ),
                teachingMode: isBilingual ? "bilingual" : "english",
                learningObjectives: Array.isArray(raw.notes?.keyPoints)
                  ? raw.notes.keyPoints.slice(0, 3)
                  : params.keyPoints.slice(0, 3),
                sections: [
                  {
                    heading: sanitizeTutorOutput(
                      raw.lessonTitle || params.lessonTitle,
                      140
                    ),
                    englishText: isBilingual ? params.notesOverview : undefined,
                    body: sanitizeTutorOutput(
                      raw.notes?.overview || params.notesOverview,
                      1500
                    ),
                  },
                ],
                realLifeExamplesTitle: sanitizeTutorOutput(
                  raw.notes?.exampleTitle || params.exampleTitle,
                  140
                ),
                realLifeExamplesBody: sanitizeTutorOutput(
                  raw.notes?.exampleBody || params.exampleBody,
                  1200
                ),
                keyFormulasAndDefinitions: [],
                revisionSummary: sanitizeTutorOutput(
                  raw.lessonSummary || params.lessonSummary,
                  360
                ),
                practiceQuestions: safeQuiz.slice(0, 3).map((q) => ({
                  question: q.question,
                  answerHint: q.explanation,
                })),
                isAiGenerated: true,
              },
      };

      return { ok: true, bundle };
    } catch (err: unknown) {
      console.warn("[aiClient] translateLessonBundleClient failed:", err);
      return { ok: false, error: params.fallbackError };
    }
  }

  const result = await safeFetchJson<{
    bundle?: TranslatedLessonBundle;
    error?: string;
  }>(
    "/api/translate-lesson",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    },
    params.fallbackError
  );

  if (!result.ok || !result.data?.bundle) {
    return { ok: false, error: result.error || params.fallbackError };
  }
  return { ok: true, bundle: result.data.bundle };
}
