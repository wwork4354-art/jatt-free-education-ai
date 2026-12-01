import {
  BlackboardSlide,
  LanguageLearningPack,
  LanguagePhrase,
  LanguageSpeakingQuizItem,
  TextbookChapter,
} from "../types/education";
import { safeFetchJson, safeParseJsonText } from "./safeFetch";
import { sanitizeTextInput, sanitizeTutorOutput } from "./security";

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
      overview: string;
      keyPoints: string[];
      exampleTitle: string;
      exampleBody: string;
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

function isBoardCurriculumQuery(topic: string): boolean {
  return /\b(board|punjab|pctb|federal|fbise|sindh|stbb|biek|kpk|kptbb|balochistan|btbb|ajk|cbse|ncert|icse|matric|fsc|ics|icom|class\s*\d+|grade\s*\d+|(one|two|three|four|five|six|seven|eight|nine|ten|fifth|sixth|seventh|eighth|ninth|tenth)\s*(class|grade)|1st|2nd|3rd|4th|5th|6th|7th|8th|9th|10th|11th|12th|o[\s-]*level|a[\s-]*level|igcse|gcse|cambridge|syllabus|curriculum|textbook|book|css|pms|mdcat|ecat|neet|jee)\b/i.test(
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
          "youtubeSearchQuery": "4-7 word YouTube lecture search query",
          "overview": "detailed easy-to-read explanation paragraphs",
          "keyPoints": ["point 1", "point 2", "point 3", "point 4"],
          "exampleTitle": "string",
          "exampleBody": "string",
          "blackboardSlides": [
            {
              "stepNumber": 1,
              "title": "string",
              "visualType": "formula | diagram | code | steps",
              "boardLines": ["chalk line 1", "chalk line 2"],
              "diagramNodes": ["node 1", "node 2"],
              "narration": "1-2 spoken sentences"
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

  if (hasClientAiKeys()) {
    try {
      const levelGuidance =
        LEVEL_GUIDANCE_MAP[params.educationLevel] ?? LEVEL_GUIDANCE_MAP.all;
      const languageRule = buildLanguageInstruction(
        params.language,
        params.languageName,
        params.nativeLanguageName
      );
      const isBoardQuery = isBoardCurriculumQuery(cleanTopic);

      const systemPrompt = [
        "You are an expert curriculum designer for a lightweight global mobile education app.",
        languageRule,
        params.language === "en"
          ? "If the user's search query explicitly writes or asks in another language (such as Urdu script, Roman Urdu, Hindi, Punjabi, Arabic, etc.), write the entire course in that exact requested language; otherwise follow the target language rule above."
          : "Write EVERY field (courseTitle, subjectTag, description, syllabusOutline, moduleTitle, lesson titles, summaries, notes, blackboardSlides, and quiz questions/options/explanations) in the target language above.",
        `Target Education Level: ${levelGuidance}.`,
        isBoardQuery
          ? [
              "BOARD & TEXTBOOK SYLLABUS MODE:",
              "- Automatically provide the latest official chapter-by-chapter textbook outline in syllabusOutline (list all official chapters 1..N for the requested board/country curriculum such as Punjab/PCTB, Federal/FBISE, Sindh/STBB, KPK, Balochistan, CBSE/NCERT, or Cambridge O/A-Level).",
              "- Build 2 progressive Chapter Modules with 2 Lessons per module (4 detailed chapter lessons covering core chapters) so it loads fast on 2GB RAM phones.",
              "- Include concise, easy-to-read textbook notes, a board-style solved numerical/worked example, 3 concise blackboardSlides per lesson, and 3 board-pattern MCQ questions per lesson.",
            ].join("\n")
          : "Design a structured mini-course with 2 progressive Modules and 2 Lessons per module (4 lessons total) and list the chapter/unit sequence in syllabusOutline.",
        "Keep every lesson note practical, clear, and concise so it saves cleanly on 2GB RAM phones and works offline.",
        "For each lesson create 3 blackboardSlides and 3 accurate 4-option MCQ quiz questions.",
        COURSE_JSON_SCHEMA_PROMPT,
      ].join("\n");

      const userPrompt = isBoardQuery
        ? `Create a complete official chapter-by-chapter syllabus, easy-to-read textbook notes, blackboardSlides, YouTube search queries, and board-pattern MCQ quizzes in JSON for: "${cleanTopic}".`
        : `Create a complete structured syllabus, lesson notes, blackboardSlides, YouTube search queries, and MCQ quizzes in JSON for the topic: "${cleanTopic}".`;

      const course = await runDirectJsonAi<GeneratedCoursePayload>({
        systemPrompt,
        userPrompt,
        validate: isValidCoursePayload,
        timeoutMs: 30_000,
      });
      return { ok: true, course };
    } catch (err: unknown) {
      console.error("[aiClient] generateCourseClient failed:", err);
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
      }),
    },
    params.fallbackError
  );

  if (!result.ok || !result.data?.course) {
    console.error(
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
      console.error("[aiClient] generateCourseFromBookClient failed:", err);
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
    console.error(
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
      console.error("[aiClient] askTutorClient failed:", err);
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
    console.error(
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
      console.error("[aiClient] generateBlackboardClient failed:", err);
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
    console.error(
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
      console.error("[aiClient] generateLanguagePackClient failed:", err);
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
    console.error(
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
      console.error("[aiClient] extractPdfTextClient failed:", err);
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
    console.error(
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
  learningObjectives?: unknown[];
  sections?: Array<{
    heading?: string;
    body?: string;
    bullets?: unknown[];
  }>;
  realLifeExamplesTitle?: string;
  realLifeExamplesBody?: string;
  keyFormulasAndDefinitions?: Array<{
    term?: string;
    detail?: string;
  }>;
  revisionSummary?: string;
  practiceQuestions?: Array<{
    question?: string;
    answerHint?: string;
  }>;
}

function normalizeTextbookChapter(
  raw: RawTextbookPayload,
  fallbackTitle: string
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
    learningObjectives,
    sections,
    realLifeExamplesTitle:
      sanitizeTutorOutput(raw.realLifeExamplesTitle || "Worked Example", 160) ||
      "Worked Example",
    realLifeExamplesBody: sanitizeTutorOutput(
      raw.realLifeExamplesBody || "",
      2000
    ),
    keyFormulasAndDefinitions,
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

  if (hasClientAiKeys()) {
    try {
      const languageRule = buildLanguageInstruction(
        params.language,
        params.languageName,
        params.nativeLanguageName
      );
      const levelGuidance =
        LEVEL_GUIDANCE_MAP[params.educationLevel] ?? LEVEL_GUIDANCE_MAP.all;

      const systemPrompt = [
        "You are an award-winning textbook author writing a complete, crystal-clear written chapter for students on mobile phones.",
        languageRule,
        `Education Level: ${levelGuidance}.`,
        "Write an engaging, comprehensive textbook-style chapter (around 800 to 1200 words total across all sections) formatted like a real printed book.",
        "Include:",
        "- chapterTitle: full chapter title",
        "- learningObjectives: 3 to 4 clear student learning objectives",
        "- sections: 3 to 4 detailed concept sections, each with a clear heading, rich multi-paragraph body explanation (150-250 words per section), and 3-4 concise bullet points",
        "- realLifeExamplesTitle & realLifeExamplesBody: step-by-step solved numerical, practical walkthrough, or relatable real-world examples",
        "- keyFormulasAndDefinitions: 4 to 5 important formulas, definitions, or rules as { term, detail } pairs",
        "- revisionSummary: a crisp 100-word quick revision summary paragraph",
        "- practiceQuestions: 3 exam-style short practice questions with clear answerHint explanations",
        `Return ONLY valid JSON matching this exact structure (no markdown fences):
{
  "chapterTitle": "string",
  "learningObjectives": ["objective 1", "objective 2", "objective 3"],
  "sections": [
    {
      "heading": "string",
      "body": "detailed paragraphs",
      "bullets": ["bullet 1", "bullet 2", "bullet 3"]
    }
  ],
  "realLifeExamplesTitle": "string",
  "realLifeExamplesBody": "step-by-step worked example or real-life scenarios",
  "keyFormulasAndDefinitions": [
    { "term": "string", "detail": "string" }
  ],
  "revisionSummary": "string",
  "practiceQuestions": [
    { "question": "string", "answerHint": "string" }
  ]
}`,
      ].join("\n");

      const cleanOverview = sanitizeTextInput(params.overview, 600);
      const cleanSummary = sanitizeTextInput(params.summary, 280);
      const cleanPoints = params.keyPoints
        .slice(0, 6)
        .map((p) => sanitizeTextInput(p, 160))
        .filter(Boolean)
        .join("; ");

      const userPrompt = `Course: "${cleanCourse}"\nChapter/Lesson: "${cleanLesson}"\nSummary: ${cleanSummary}\nNotes Overview: ${cleanOverview}\nKey Points: ${cleanPoints}\n\nWrite the full 800-1200 word textbook chapter in JSON.`;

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
        timeoutMs: 32_000,
      });

      const chapter = normalizeTextbookChapter(raw, cleanLesson);
      if (chapter.sections.length === 0) {
        return { ok: false, error: params.fallbackError };
      }
      return { ok: true, chapter };
    } catch (err: unknown) {
      console.error("[aiClient] generateTextbookChapterClient failed:", err);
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
      }),
    },
    params.fallbackError
  );

  if (!result.ok || !result.data?.chapter) {
    return { ok: false, error: result.error || params.fallbackError };
  }
  const chapter = normalizeTextbookChapter(result.data.chapter, cleanLesson);
  if (chapter.sections.length === 0) {
    return { ok: false, error: params.fallbackError };
  }
  return { ok: true, chapter };
}
