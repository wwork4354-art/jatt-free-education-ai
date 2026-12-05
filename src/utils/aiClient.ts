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

const OPENROUTER_ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_MODELS = [
  "meta-llama/llama-3.3-70b-instruct:free",
  "google/gemini-2.0-flash-exp:free",
  "openrouter/free",
] as const;
const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODELS = ["openai/gpt-oss-120b", "llama-3.1-8b-instant"] as const;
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

export function getSelectedLanguageLabel(
  language: string | undefined,
  languageName: string | undefined,
  nativeLanguageName: string | undefined
): string {
  if (language === "ur") return "Urdu (اردو)";
  if (language === "roman") return "Roman Urdu";
  if (!language || language === "en") return "English";
  if (nativeLanguageName && languageName && nativeLanguageName !== languageName) {
    return `${languageName} (${nativeLanguageName})`;
  }
  return languageName || nativeLanguageName || language;
}

export function buildStrictLanguageRule(
  language: string | undefined,
  languageName: string | undefined,
  nativeLanguageName: string | undefined
): string {
  const selectedLanguage = getSelectedLanguageLabel(
    language,
    languageName,
    nativeLanguageName
  );
  return `CRITICAL RULE: You MUST write 100% of your response (headings, explanations, step-by-step notes, practical exercises, and quiz) strictly in ${selectedLanguage}. If Urdu is selected, write in pure Urdu script (اردو). If Roman Urdu is selected, write in Roman Urdu. Do NOT output English sentences unless English is selected.`;
}

function containsUrduScript(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

function passesStrictLanguageValidation(
  language: string | undefined,
  payload: unknown
): boolean {
  if (language === "ur") {
    try {
      const serialized =
        typeof payload === "string" ? payload : JSON.stringify(payload);
      return containsUrduScript(serialized);
    } catch {
      return false;
    }
  }
  return true;
}

export function buildLanguageInstruction(
  language: string | undefined,
  languageName: string | undefined,
  nativeLanguageName: string | undefined
): string {
  const strictRule = buildStrictLanguageRule(
    language,
    languageName,
    nativeLanguageName
  );
  if (language === "ur") {
    return `${strictRule} Respond exclusively in clear, simple Urdu script (اردو). Do NOT write English sentences.`;
  }
  if (language === "roman") {
    return `${strictRule} Respond exclusively in friendly, easy-to-read Roman Urdu (everyday Urdu written in English letters). Do NOT write English sentences.`;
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
    return `${strictRule} ${regionalHints[language]} Keep explanations warm, student-friendly, and concise for mobile reading & Text-to-Speech.`;
  }
  if (language && language !== "en" && languageName) {
    return `${strictRule} Respond strictly in ${languageName} (${nativeLanguageName ?? languageName}) using its standard native script. Keep explanations clear, warm, and easy to follow for mobile reading & Text-to-Speech.`;
  }
  return `${strictRule} Respond in clear, simple English suitable for learners.`;
}

function buildBilingualTeacherRule(
  language: string | undefined,
  languageName: string | undefined,
  nativeLanguageName: string | undefined
): string {
  const strictRule = buildStrictLanguageRule(
    language,
    languageName,
    nativeLanguageName
  );
  if (!language || language === "en") {
    return `${strictRule} PURE ENGLISH MODE: Teach and write EVERY heading, paragraph, summary, step-by-step note, practical exercise, pro tip, Q&A, vocabulary item, blackboard step, and quiz purely in clear, academic English. Do NOT mix Urdu/Hindi translations.`;
  }
  const selectedLanguage = getSelectedLanguageLabel(
    language,
    languageName,
    nativeLanguageName
  );

  return `${strictRule} STRICT ${selectedLanguage} ONLY MODE: Write 100% of courseTitle, moduleTitle, lesson title, summary, overview, ALL step-by-step keyPoints, diagram labels (diagramNodes), boardLines, narration, exampleTitle, exampleBody (practical exercise), proTips, textbook sections, shortQuestions, revisionSummary, and ALL quiz questions/options/explanations strictly in ${selectedLanguage}. Do NOT output English sentences anywhere in the response.`;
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

async function streamOpenAiCompatibleChat(params: {
  endpoint: string;
  apiKey: string;
  models: readonly string[];
  extraHeaders?: Record<string, string>;
  systemPrompt: string;
  userPrompt: string;
  history?: Array<{ role: "user" | "assistant"; text: string }>;
  timeoutMs?: number;
  providerLabel: string;
  onChunk?: (partialText: string) => void;
}): Promise<string> {
  if (!params.onChunk) {
    return callOpenAiCompatibleChat({
      endpoint: params.endpoint,
      apiKey: params.apiKey,
      models: params.models,
      extraHeaders: params.extraHeaders,
      systemPrompt: params.systemPrompt,
      userPrompt: params.userPrompt,
      history: params.history,
      expectJson: false,
      timeoutMs: params.timeoutMs,
      providerLabel: params.providerLabel,
    });
  }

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
    try {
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
            max_tokens: 900,
            stream: true,
          }),
        },
        params.timeoutMs ?? 20_000
      );

      if (!res.ok) {
        const rawErr = await res.text();
        const err = new Error(
          rawErr.slice(0, 300) || `${params.providerLabel} HTTP ${res.status}`
        ) as Error & { status?: number };
        err.status = res.status;
        throw err;
      }

      if (!res.body || typeof res.body.getReader !== "function") {
        const fallbackJson = safeParseJsonText<{
          choices?: Array<{ message?: { content?: string } }>;
        }>(await res.text());
        const text = fallbackJson?.choices?.[0]?.message?.content?.trim();
        if (text) {
          params.onChunk(text);
          return text;
        }
        throw new Error(`Empty stream body from ${params.providerLabel}.`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buffer = "";
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line.startsWith("data:")) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === "[DONE]") continue;
          const chunk = safeParseJsonText<{
            choices?: Array<{ delta?: { content?: string } }>;
          }>(payload);
          const token = chunk?.choices?.[0]?.delta?.content;
          if (typeof token === "string" && token.length > 0) {
            fullText += token;
            params.onChunk(fullText);
          }
        }
      }

      const trimmed = fullText.trim();
      if (trimmed) {
        return trimmed;
      }
      throw new Error(`Empty stream from ${params.providerLabel}.`);
    } catch (err: unknown) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      if (status === 401 || status === 403) {
        throw err;
      }
    }
  }

  throw lastError ?? new Error(`${params.providerLabel} stream failed.`);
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
  models?: readonly string[];
  onChunk?: (partialText: string) => void;
}): Promise<string> {
  const openRouterKey = getOpenRouterApiKey();
  if (!openRouterKey) {
    throw new Error("NO_OPENROUTER_KEY");
  }
  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://free-educational-complex-ai.app";
  if (params.onChunk && !params.expectJson) {
    return streamOpenAiCompatibleChat({
      endpoint: OPENROUTER_ENDPOINT,
      apiKey: openRouterKey,
      models: params.models ?? OPENROUTER_MODELS,
      extraHeaders: {
        "HTTP-Referer": origin,
        "X-Title": "Free Educational Complex AI",
      },
      systemPrompt: params.systemPrompt,
      userPrompt: params.userPrompt,
      history: params.history,
      timeoutMs: params.timeoutMs,
      providerLabel: "OpenRouter",
      onChunk: params.onChunk,
    });
  }
  return callOpenAiCompatibleChat({
    endpoint: OPENROUTER_ENDPOINT,
    apiKey: openRouterKey,
    models: params.models ?? OPENROUTER_MODELS,
    extraHeaders: {
      "HTTP-Referer": origin,
      "X-Title": "Free Educational Complex AI",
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
  validateText?: (text: string) => boolean;
  onChunk?: (partialText: string) => void;
}): Promise<string> {
  let lastError: unknown;
  let fallbackResult = "";

  // 1. Primary: Frontend OpenRouter key (import.meta.env.VITE_OPENROUTER_API_KEY)
  if (getOpenRouterApiKey()) {
    for (const orModel of OPENROUTER_MODELS) {
      try {
        const resText = await callOpenRouterText({
          ...params,
          models: [orModel],
        });
        if (!params.validateText || params.validateText(resText)) {
          return resText;
        }
        if (!fallbackResult) fallbackResult = resText;
        lastError = new Error(`LANGUAGE_MISMATCH_OPENROUTER:${orModel}`);
      } catch (err: unknown) {
        lastError = err;
        const status = (err as { status?: number })?.status;
        if (status === 401 || status === 403) {
          break;
        }
      }
    }
  }

  // 2. Fallback: Groq (import.meta.env.VITE_GROQ_API_KEY)
  if (getGroqApiKey()) {
    for (const groqModel of GROQ_MODELS) {
      try {
        const resText = await callGroqText({
          ...params,
          models: [groqModel],
        });
        if (!params.validateText || params.validateText(resText)) {
          return resText;
        }
        if (!fallbackResult) fallbackResult = resText;
        lastError = new Error(`LANGUAGE_MISMATCH_GROQ:${groqModel}`);
      } catch (err: unknown) {
        lastError = err;
        const status = (err as { status?: number })?.status;
        if (status === 401 || status === 403) {
          break;
        }
      }
    }
  }

  // 3. Fallback: Gemini (import.meta.env.VITE_GEMINI_API_KEY)
  if (getGeminiApiKey()) {
    try {
      const resText = await callGeminiText(params);
      if (!params.validateText || params.validateText(resText)) {
        return resText;
      }
      if (!fallbackResult) fallbackResult = resText;
      lastError = new Error("LANGUAGE_MISMATCH_GEMINI");
    } catch (err) {
      lastError = err;
    }
  }

  if (fallbackResult) return fallbackResult;
  throw lastError ?? new Error("NO_CLIENT_KEYS");
}

async function runDirectJsonAi<T>(params: {
  systemPrompt: string;
  userPrompt: string;
  validate: (obj: unknown) => obj is T;
  timeoutMs?: number;
}): Promise<T> {
  let lastError: unknown;

  // 1. Primary: Frontend OpenRouter key (import.meta.env.VITE_OPENROUTER_API_KEY)
  if (getOpenRouterApiKey()) {
    for (const orModel of OPENROUTER_MODELS) {
      try {
        const rawOr = await callOpenRouterText({
          systemPrompt: params.systemPrompt,
          userPrompt: params.userPrompt,
          expectJson: true,
          timeoutMs: params.timeoutMs,
          models: [orModel],
        });
        const parsedOr = safeParseJsonText<unknown>(rawOr);
        if (parsedOr && params.validate(parsedOr)) {
          return parsedOr;
        }
        lastError = new Error(`INVALID_OPENROUTER_JSON:${orModel}`);
      } catch (err: unknown) {
        lastError = err;
        const status = (err as { status?: number })?.status;
        if (status === 401 || status === 403) {
          break;
        }
      }
    }
  }

  // 2. Fallback: Groq (import.meta.env.VITE_GROQ_API_KEY)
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

  // 3. Fallback: Gemini (import.meta.env.VITE_GEMINI_API_KEY)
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

function buildCourseJsonSchemaPrompt(selectedLanguage: string): string {
  return `Return ONLY valid JSON matching this exact structure (no markdown fences, no commentary outside JSON). Every string field MUST be written strictly in ${selectedLanguage}:
{
  "courseTitle": "course title in ${selectedLanguage}",
  "subjectTag": "subject tag in ${selectedLanguage}",
  "description": "short course description in ${selectedLanguage}",
  "categoryType": "school | english | coding | skills",
  "syllabusOutline": ["Chapter 1 title in ${selectedLanguage}", "Chapter 2 title in ${selectedLanguage}"],
  "modules": [
    {
      "moduleTitle": "module title in ${selectedLanguage}",
      "lessons": [
        {
          "title": "lesson title in ${selectedLanguage}",
          "summary": "short lesson summary in ${selectedLanguage}",
          "durationMin": 8,
          "youtubeSearchQuery": "4-7 word YouTube lecture search query in ${selectedLanguage}",
          "youtubeSearchQueryLocal": "4-7 word YouTube lecture search query in ${selectedLanguage}",
          "overview": "detailed easy-to-read explanation in ${selectedLanguage}",
          "keyPoints": ["Step 1 ... in ${selectedLanguage}", "Step 2 ... in ${selectedLanguage}", "Step 3 ... in ${selectedLanguage}", "Step 4 ... in ${selectedLanguage}"],
          "exampleTitle": "Practical Exercise title in ${selectedLanguage}",
          "exampleBody": "Real-world hands-on practical exercise steps in ${selectedLanguage}",
          "proTips": ["pro tip 1 in ${selectedLanguage}", "pro tip 2 in ${selectedLanguage}"],
          "blackboardSlides": [
            {
              "stepNumber": 1,
              "title": "step title in ${selectedLanguage}",
              "visualType": "formula | diagram | code | steps | exercise",
              "boardLines": ["chalk line 1 in ${selectedLanguage}", "chalk line 2 in ${selectedLanguage}"],
              "diagramNodes": ["diagram label 1 in ${selectedLanguage}", "diagram label 2 in ${selectedLanguage}"],
              "narration": "1-2 spoken sentences in ${selectedLanguage}",
              "practicePrompt": {
                "question": "optional interactive exercise question on final step in ${selectedLanguage}",
                "options": ["option A in ${selectedLanguage}", "option B in ${selectedLanguage}", "option C in ${selectedLanguage}", "option D in ${selectedLanguage}"],
                "correctIndex": 0,
                "explanation": "1-sentence explanation in ${selectedLanguage}"
              }
            }
          ],
          "quiz": [
            {
              "question": "quiz question in ${selectedLanguage}",
              "options": ["option A in ${selectedLanguage}", "option B in ${selectedLanguage}", "option C in ${selectedLanguage}", "option D in ${selectedLanguage}"],
              "correctIndex": 0,
              "explanation": "1-sentence explanation in ${selectedLanguage}"
            }
          ]
        }
      ]
    }
  ]
}`;
}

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
  const selectedLanguage = getSelectedLanguageLabel(
    params.language,
    params.languageName,
    params.nativeLanguageName
  );
  const strictRule = buildStrictLanguageRule(
    params.language,
    params.languageName,
    params.nativeLanguageName
  );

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
            `- Official Chapter Outline (translate/write into syllabusOutline in ${selectedLanguage}): ${boardRef.syllabusOutline.join(" | ")}`,
            `- Curriculum Facts (explain strictly in ${selectedLanguage}): ${boardRef.authoritativeContext}`,
            `- Make Lesson 1 strictly focus on the exact chapter/topic requested above and write ALL content strictly in ${selectedLanguage}.`,
          ]
            .filter(Boolean)
            .join("\n")
        : "";

      const systemPrompt = [
        "You are an expert curriculum designer for Pakistani & global students.",
        `Selected Language: ${selectedLanguage}`,
        strictRule,
        languageRule,
        bilingualRule,
        `Target Education Level: ${levelGuidance}.`,
        boardGroundingLines,
        isBoardQuery
          ? [
              "BOARD & TEXTBOOK SYLLABUS ACCURACY RULES:",
              "- Strictly identify the REAL official textbook chapters, authors, and SLOs from Punjab Textbook Board (PCTB), Federal Board (FBISE), Sindh Board (STBB), KPK Board (KPTBB), or SNC Pakistan. NEVER invent generic or wrong chapter names (for example: Class 11 / 1st Year English Chapter 1 is 'Button, Button' by Richard Matheson; Class 12 / 2nd Year English Chapter 1 is 'The Dying Sun' by Sir James Jeans; Class 9 English Unit 1 is 'The Saviour of Mankind'; Class 7 Urdu Lesson 1 is 'Hamd').",
              `- Write all board-exam-focused lessons (Complete Summary, Important Short Questions & Answers, Vocabulary/MCQs, and Moral/Theme) strictly in ${selectedLanguage}.`,
              "- Build 2 progressive Modules with 2 Lessons per module (4 detailed lessons total; Lesson 1 MUST be the exact requested chapter if a chapter was specified).",
            ].join("\n")
          : "Design a structured mini-course with 2 progressive Modules and 2 Lessons per module (4 lessons total) and list the chapter/unit sequence in syllabusOutline.",
        `For each lesson create 3-4 blackboardSlides (including 1 interactive 'exercise' slide at the end with practicePrompt) and 3 accurate 4-option MCQ quiz questions, all written strictly in ${selectedLanguage}.`,
        buildCourseJsonSchemaPrompt(selectedLanguage),
      ]
        .filter(Boolean)
        .join("\n");

      const userPrompt = boardRef
        ? `Selected Language: ${selectedLanguage}\n${strictRule}\nCreate the official Pakistani Board syllabus and chapter lessons strictly in ${selectedLanguage} JSON for "${cleanTopic}". Verified match: ${boardRef.matchedChapterHint || boardRef.subjectLabel}.`
        : isBoardQuery
          ? `Selected Language: ${selectedLanguage}\n${strictRule}\nCreate an accurate official board chapter-by-chapter syllabus, step-by-step easy lesson notes, practical steps, diagram labels, blackboardSlides with interactive exercise, YouTube lecture queries, and board-pattern MCQ quizzes strictly in ${selectedLanguage} JSON for: "${cleanTopic}".`
          : `Selected Language: ${selectedLanguage}\n${strictRule}\nCreate a complete structured syllabus, step-by-step easy lesson notes, practical steps, diagram labels, blackboardSlides with interactive exercise, YouTube lecture queries, and MCQ quizzes strictly in ${selectedLanguage} JSON for the topic: "${cleanTopic}".`;

      const course = await runDirectJsonAi<GeneratedCoursePayload>({
        systemPrompt,
        userPrompt,
        validate: (obj): obj is GeneratedCoursePayload =>
          isValidCoursePayload(obj) &&
          passesStrictLanguageValidation(params.language, obj),
        timeoutMs: 32_000,
      });

      // Preserve official syllabus outline only in English mode; non-English uses generated localized outline
      if (
        params.language === "en" &&
        boardRef &&
        (!course.syllabusOutline || course.syllabusOutline.length < 3)
      ) {
        course.syllabusOutline = boardRef.syllabusOutline;
      }

      return { ok: true, course };
    } catch (err: unknown) {
      console.warn(
        "[aiClient] Direct client generateCourseClient failed, trying /api fallback:",
        err
      );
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
      const selectedLanguage = getSelectedLanguageLabel(
        params.language,
        params.languageName,
        params.nativeLanguageName
      );
      const strictRule = buildStrictLanguageRule(
        params.language,
        params.languageName,
        params.nativeLanguageName
      );
      const languageRule = buildLanguageInstruction(
        params.language,
        params.languageName,
        params.nativeLanguageName
      );
      const systemPrompt = [
        "You are an expert curriculum builder converting a student's uploaded Government Syllabus or Textbook notes into a structured mobile course.",
        `Selected Language: ${selectedLanguage}`,
        strictRule,
        languageRule,
        `Education Level: ${params.educationLevel}.`,
        "Strictly base all lessons, notes, visual blackboard steps, practical exercises, and MCQ quizzes on the uploaded textbook/syllabus content provided.",
        "Design 2 progressive Modules and 2 Lessons per module (4 lessons total), with 3-4 blackboardSlides and 3-4 MCQ questions per lesson.",
        buildCourseJsonSchemaPrompt(selectedLanguage),
      ].join("\n");

      const userPrompt = `Selected Language: ${selectedLanguage}\n${strictRule}\nBook/Syllabus Title: "${cleanTitle}"\n\nUploaded Content:\n${cleanBookText}\n\nConvert this into valid JSON strictly in ${selectedLanguage}.`;

      const course = await runDirectJsonAi<GeneratedCoursePayload>({
        systemPrompt,
        userPrompt,
        validate: (obj): obj is GeneratedCoursePayload =>
          isValidCoursePayload(obj) &&
          passesStrictLanguageValidation(params.language, obj),
        timeoutMs: 30_000,
      });
      return { ok: true, course };
    } catch (err: unknown) {
      console.warn(
        "[aiClient] Direct client generateCourseFromBookClient failed, trying /api fallback:",
        err
      );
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
  onChunk?: (partialText: string) => void;
}): Promise<{ ok: boolean; answer?: string; error?: string }> {
  const cleanQuestion = sanitizeTextInput(params.question, 450);
  if (!cleanQuestion) {
    return { ok: false, error: params.fallbackError };
  }

  if (hasClientAiKeys()) {
    try {
      const selectedLanguage = getSelectedLanguageLabel(
        params.language,
        params.languageName,
        params.nativeLanguageName
      );
      const strictRule = buildStrictLanguageRule(
        params.language,
        params.languageName,
        params.nativeLanguageName
      );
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
        `Selected Language: ${selectedLanguage}`,
        strictRule,
        languageRule,
        "Guidelines:",
        `- Reply 100% in ${selectedLanguage}. Break down tough concepts step-by-step in simple everyday words first, then add academic depth if the topic is college/university/PhD level.`,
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

      const userPromptWithLang = `[Selected Language: ${selectedLanguage}]\n${strictRule}\n\nStudent Question: ${cleanQuestion}`;

      const rawAnswer = await runDirectTextAi({
        systemPrompt,
        userPrompt: userPromptWithLang,
        history: params.history,
        expectJson: false,
        timeoutMs: 20_000,
        validateText: (txt) =>
          passesStrictLanguageValidation(params.language, txt),
        onChunk: params.onChunk
          ? (partial) => {
              const safePartial = sanitizeTutorOutput(partial, 2500);
              if (safePartial) params.onChunk?.(safePartial);
            }
          : undefined,
      });

      const safeAnswer = sanitizeTutorOutput(rawAnswer, 2500);
      if (!safeAnswer) {
        return { ok: false, error: params.fallbackError };
      }
      return { ok: true, answer: safeAnswer };
    } catch (err: unknown) {
      console.warn(
        "[aiClient] Direct client askTutorClient failed, trying /api fallback:",
        err
      );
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
      const selectedLanguage = getSelectedLanguageLabel(
        params.language,
        params.languageName,
        params.nativeLanguageName
      );
      const strictRule = buildStrictLanguageRule(
        params.language,
        params.languageName,
        params.nativeLanguageName
      );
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
        `Selected Language: ${selectedLanguage}`,
        strictRule,
        languageRule,
        `Break the topic into 4 to 6 clear sequential steps. Every title, boardLine, diagramNodes label, and narration MUST be written strictly in ${selectedLanguage}.`,
        "Return ONLY valid JSON matching this exact structure (no markdown fences):",
        `{
  "slides": [
    {
      "stepNumber": 1,
      "title": "short 3-7 word step header in ${selectedLanguage}",
      "visualType": "formula | diagram | code | steps",
      "boardLines": ["2 to 4 crisp chalkboard lines in ${selectedLanguage}"],
      "diagramNodes": ["2 to 3 short node labels in ${selectedLanguage} if visualType is diagram"],
      "narration": "1-2 warm spoken sentences in ${selectedLanguage} for Text-to-Speech"
    }
  ]
}`,
      ].join("\n");

      const userPrompt = cleanContext
        ? `Selected Language: ${selectedLanguage}\n${strictRule}\nTopic: ${cleanTopic}\nReference context:\n${cleanContext}\n\nGenerate JSON slides strictly in ${selectedLanguage}.`
        : `Selected Language: ${selectedLanguage}\n${strictRule}\nTopic: ${cleanTopic}\n\nGenerate JSON slides strictly in ${selectedLanguage}.`;

      const parsed = await runDirectJsonAi<{ slides: BlackboardSlide[] }>({
        systemPrompt,
        userPrompt,
        validate: (obj): obj is { slides: BlackboardSlide[] } =>
          Boolean(
            obj &&
              typeof obj === "object" &&
              Array.isArray((obj as { slides?: unknown }).slides) &&
              ((obj as { slides: unknown[] }).slides.length ?? 0) > 0 &&
              passesStrictLanguageValidation(params.language, obj)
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
      console.warn(
        "[aiClient] Direct client generateBlackboardClient failed, trying /api fallback:",
        err
      );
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
      const uiLangLabel = params.uiLanguageName || "English";
      const strictUiRule = `CRITICAL RULE: You MUST write 100% of your explanations (scriptNote, level titles, goals, meanings, contextTips, and quiz prompts) strictly in ${uiLangLabel}. Only keep 'native' and 'targetPhrase' in ${cleanTargetName} (${cleanTargetNative}). Do NOT output English sentences unless ${uiLangLabel} is English.`;
      const systemPrompt = [
        "You are an expert language teacher building a lightweight mobile-first Beginner-to-Fluent language course.",
        `Target Language to teach: ${cleanTargetName} (${cleanTargetNative}).`,
        `Student's Selected Language: ${uiLangLabel}.`,
        strictUiRule,
        "Return ONLY valid JSON (no markdown fences) with this exact structure:",
        `{
  "scriptNote": "short note about writing system in ${uiLangLabel}",
  "alphabetBasics": [
    { "symbol": "letter/character", "sound": "phonetic sound", "sample": "short example word" }
  ],
  "beginner": {
    "title": "3-5 word topic title in ${uiLangLabel}",
    "goal": "1 short goal sentence in ${uiLangLabel}",
    "phrases": [
      { "native": "sentence in ${cleanTargetName} native script", "transliteration": "Latin reading guide", "meaning": "meaning strictly in ${uiLangLabel}", "contextTip": "short usage tip strictly in ${uiLangLabel}" }
    ],
    "quiz": [
      { "prompt": "short question strictly in ${uiLangLabel}", "targetPhrase": "exact target phrase in ${cleanTargetName}", "transliteration": "pronunciation", "options": ["opt1", "opt2", "opt3", "opt4"], "correctIndex": 0 }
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
        userPrompt: `Selected Language: ${uiLangLabel}\n${strictUiRule}\nGenerate a complete Beginner to Fluent JSON language learning pack for ${cleanTargetName}.`,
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
      console.warn(
        "[aiClient] Direct client generateLanguagePackClient failed, trying /api fallback:",
        err
      );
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
  targetLanguage: string
): TextbookChapter {
  const isEnglishMode = targetLanguage === "en";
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
          englishText: undefined,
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

  const shortQuestions = Array.isArray(raw.shortQuestions)
    ? raw.shortQuestions
        .slice(0, 6)
        .map((sq) => ({
          questionEnglish: undefined,
          question: sanitizeTutorOutput(sq?.question || "", 280),
          answerEnglish: undefined,
          answer: sanitizeTutorOutput(sq?.answer || "", 600),
        }))
        .filter((sq) => sq.question && sq.answer)
    : undefined;

  const synonymsAndVocab = Array.isArray(raw.synonymsAndVocab)
    ? raw.synonymsAndVocab
        .slice(0, 8)
        .map((sv) => ({
          word: sanitizeTutorOutput(sv?.word || "", 80),
          englishMeaning: isEnglishMode
            ? sanitizeTutorOutput(sv?.englishMeaning || "", 160)
            : "",
          targetTranslation: sanitizeTutorOutput(
            sv?.targetTranslation || sv?.englishMeaning || "",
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
    teachingMode: isEnglishMode ? "english" : "bilingual",
    learningObjectives,
    sections,
    translationPassages: undefined,
    realLifeExamplesTitle:
      sanitizeTutorOutput(raw.realLifeExamplesTitle || chapterTitle, 160) ||
      chapterTitle,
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

  const boardRef = findPakistaniBoardReference(`${cleanCourse} ${cleanLesson}`);
  const selectedLanguage = getSelectedLanguageLabel(
    params.language,
    params.languageName,
    params.nativeLanguageName
  );
  const strictRule = buildStrictLanguageRule(
    params.language,
    params.languageName,
    params.nativeLanguageName
  );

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
        ? `OFFICIAL BOARD SYLLABUS MATCH (explain strictly in ${selectedLanguage}): ${boardRef.boardLabel} (${boardRef.classLabel} - ${boardRef.subjectLabel}). ${boardRef.matchedChapterHint || boardRef.authoritativeContext}`
        : "";

      const systemPrompt = [
        "You are an award-winning Pakistani & international textbook author writing a complete, board-exam-accurate textbook chapter.",
        `Selected Language: ${selectedLanguage}`,
        strictRule,
        languageRule,
        bilingualRule,
        `Education Level: ${levelGuidance}.`,
        boardHint,
        `Write an authentic, thorough textbook chapter (around 850 to 1200 words total) written 100% strictly in ${selectedLanguage} with:`,
        `- chapterTitle & authorOrSource in ${selectedLanguage}`,
        `- learningObjectives: 3 to 4 objectives in ${selectedLanguage}`,
        `- sections: 3-4 rich concept sections ('heading', 'body', 3-4 'bullets') written strictly in ${selectedLanguage}.`,
        `- realLifeExamplesTitle & realLifeExamplesBody: solved board numerical, character walkthrough, or practical examples strictly in ${selectedLanguage}.`,
        `- shortQuestions: 4 important Board-Pattern Short Questions & Answers strictly in ${selectedLanguage}.`,
        `- synonymsAndVocab: 5 key board-exam vocabulary items with meanings strictly in ${selectedLanguage}.`,
        `- keyFormulasAndDefinitions: 4 key terms/rules/formulas strictly in ${selectedLanguage}.`,
        `- moralOrTheme: clear Moral & Central Theme paragraph strictly in ${selectedLanguage}.`,
        `- revisionSummary: crisp 80-100 word quick revision paragraph strictly in ${selectedLanguage}.`,
        `- practiceQuestions: 3 exam practice prompts with answerHint strictly in ${selectedLanguage}.`,
        `Return ONLY valid JSON matching this structure (no markdown fences):
{
  "chapterTitle": "string in ${selectedLanguage}",
  "authorOrSource": "string in ${selectedLanguage}",
  "learningObjectives": ["objective 1 in ${selectedLanguage}", "objective 2 in ${selectedLanguage}"],
  "sections": [
    {
      "heading": "heading in ${selectedLanguage}",
      "body": "detailed explanation in ${selectedLanguage}",
      "bullets": ["bullet 1 in ${selectedLanguage}", "bullet 2 in ${selectedLanguage}"]
    }
  ],
  "realLifeExamplesTitle": "string in ${selectedLanguage}",
  "realLifeExamplesBody": "string in ${selectedLanguage}",
  "shortQuestions": [
    { "question": "question in ${selectedLanguage}", "answer": "answer in ${selectedLanguage}" }
  ],
  "synonymsAndVocab": [
    { "word": "key term", "targetTranslation": "meaning in ${selectedLanguage}" }
  ],
  "keyFormulasAndDefinitions": [
    { "term": "term in ${selectedLanguage}", "detail": "detail in ${selectedLanguage}" }
  ],
  "moralOrTheme": "string in ${selectedLanguage}",
  "revisionSummary": "string in ${selectedLanguage}",
  "practiceQuestions": [
    { "question": "string in ${selectedLanguage}", "answerHint": "string in ${selectedLanguage}" }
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

      const userPrompt = `Selected Language: ${selectedLanguage}\n${strictRule}\nCourse: "${cleanCourse}"\nChapter/Lesson: "${cleanLesson}"\nSummary: ${cleanSummary}\nNotes Overview: ${cleanOverview}\nKey Points: ${cleanPoints}\n\nWrite the complete board-exam textbook chapter in JSON strictly in ${selectedLanguage}.`;

      const raw = await runDirectJsonAi<RawTextbookPayload>({
        systemPrompt,
        userPrompt,
        validate: (obj): obj is RawTextbookPayload =>
          Boolean(
            obj &&
              typeof obj === "object" &&
              Array.isArray((obj as { sections?: unknown }).sections) &&
              ((obj as { sections: unknown[] }).sections.length ?? 0) > 0 &&
              passesStrictLanguageValidation(params.language, obj)
          ),
        timeoutMs: 34_000,
      });

      const chapter = normalizeTextbookChapter(raw, cleanLesson, params.language);
      if (chapter.sections.length === 0) {
        return { ok: false, error: params.fallbackError };
      }
      return { ok: true, chapter };
    } catch (err: unknown) {
      console.warn(
        "[aiClient] Direct client generateTextbookChapterClient failed, trying /api fallback:",
        err
      );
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
    params.language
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
  const boardRef = findPakistaniBoardReference(
    `${params.courseTitle} ${params.lessonTitle}`
  );
  const selectedLanguage = getSelectedLanguageLabel(
    params.targetLanguage,
    params.targetLanguageName,
    params.targetNativeName
  );
  const strictRule = buildStrictLanguageRule(
    params.targetLanguage,
    params.targetLanguageName,
    params.targetNativeName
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
        `Selected Language: ${selectedLanguage}`,
        strictRule,
        languageRule,
        bilingualRule,
        boardRef
          ? `PRESERVE OFFICIAL BOARD FACTS (written strictly in ${selectedLanguage}): ${boardRef.matchedChapterHint || boardRef.authoritativeContext}`
          : "",
        `STRICT TRANSLATION RULE: Translate 100% of headings, courseTitle, subjectTag, lessonTitle, lessonSummary, notes.overview, notes.keyPoints (step-by-step from Step 1 onwards), notes.exampleTitle, notes.exampleBody (practical hands-on exercise), notes.proTips (2-3 pro tips), blackboardSlides (titles, boardLines, diagramNodes, narration, and practicePrompt), quiz MCQs (question, options, explanation), AND textbookChapter into ${selectedLanguage}. Do NOT output English sentences unless English is selected.`,
        `Return ONLY valid JSON matching this exact structure (no markdown fences):
{
  "courseTitle": "string in ${selectedLanguage}",
  "subjectTag": "string in ${selectedLanguage}",
  "lessonTitle": "string in ${selectedLanguage}",
  "lessonSummary": "string in ${selectedLanguage}",
  "notes": {
    "overview": "translated overview strictly in ${selectedLanguage}",
    "keyPoints": ["point 1 in ${selectedLanguage}", "point 2 in ${selectedLanguage}", "point 3 in ${selectedLanguage}", "point 4 in ${selectedLanguage}"],
    "exampleTitle": "string in ${selectedLanguage}",
    "exampleBody": "practical hands-on steps strictly in ${selectedLanguage}",
    "proTips": ["pro tip 1 in ${selectedLanguage}", "pro tip 2 in ${selectedLanguage}"]
  },
  "blackboardSlides": [
    {
      "stepNumber": 1,
      "title": "string in ${selectedLanguage}",
      "visualType": "diagram | steps | formula | code | exercise",
      "boardLines": ["line 1 in ${selectedLanguage}", "line 2 in ${selectedLanguage}"],
      "diagramNodes": ["node 1 in ${selectedLanguage}", "node 2 in ${selectedLanguage}"],
      "narration": "spoken explanation strictly in ${selectedLanguage}",
      "practicePrompt": {
        "question": "exercise question on final step in ${selectedLanguage}",
        "options": ["opt1 in ${selectedLanguage}", "opt2 in ${selectedLanguage}", "opt3 in ${selectedLanguage}", "opt4 in ${selectedLanguage}"],
        "correctIndex": 0,
        "explanation": "string in ${selectedLanguage}"
      }
    }
  ],
  "quiz": [
    {
      "id": "same id as input",
      "question": "string in ${selectedLanguage}",
      "options": ["opt1 in ${selectedLanguage}", "opt2 in ${selectedLanguage}", "opt3 in ${selectedLanguage}", "opt4 in ${selectedLanguage}"],
      "correctIndex": 0,
      "explanation": "string in ${selectedLanguage}"
    }
  ],
  "textbookChapter": {
    "chapterTitle": "string in ${selectedLanguage}",
    "authorOrSource": "string in ${selectedLanguage}",
    "learningObjectives": ["obj 1 in ${selectedLanguage}", "obj 2 in ${selectedLanguage}"],
    "sections": [
      { "heading": "string in ${selectedLanguage}", "body": "explanation in ${selectedLanguage}", "bullets": ["b1 in ${selectedLanguage}", "b2 in ${selectedLanguage}"] }
    ],
    "realLifeExamplesTitle": "string in ${selectedLanguage}",
    "realLifeExamplesBody": "string in ${selectedLanguage}",
    "shortQuestions": [
      { "question": "string in ${selectedLanguage}", "answer": "string in ${selectedLanguage}" }
    ],
    "synonymsAndVocab": [
      { "word": "key term", "targetTranslation": "meaning in ${selectedLanguage}" }
    ],
    "keyFormulasAndDefinitions": [{ "term": "string in ${selectedLanguage}", "detail": "string in ${selectedLanguage}" }],
    "moralOrTheme": "string in ${selectedLanguage}",
    "revisionSummary": "string in ${selectedLanguage}",
    "practiceQuestions": [{ "question": "string in ${selectedLanguage}", "answerHint": "string in ${selectedLanguage}" }]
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
        userPrompt: `Selected Language: ${selectedLanguage}\n${strictRule}\nAdapt this entire lesson completely into ${selectedLanguage} (do NOT return English sentences if ${selectedLanguage} is not English):\n${JSON.stringify(
          sourcePayload
        )}`,
        validate: (obj): obj is RawTranslatedLessonBundle =>
          Boolean(
            obj &&
              typeof obj === "object" &&
              typeof (obj as { lessonTitle?: unknown }).lessonTitle === "string" &&
              (obj as { notes?: unknown }).notes &&
              passesStrictLanguageValidation(params.targetLanguage, obj)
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
            englishLine: undefined,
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
            params.targetLanguage
          )
        : undefined;

      const resolvedOverview = sanitizeTutorOutput(
        raw.notes?.overview || raw.lessonSummary || params.notesOverview,
        1500
      );
      const resolvedKeyPoints = Array.isArray(raw.notes?.keyPoints)
        ? raw.notes.keyPoints
            .slice(0, 6)
            .map((p) => sanitizeTutorOutput(String(p), 240))
            .filter(Boolean)
        : params.keyPoints;
      const resolvedExampleTitle = sanitizeTutorOutput(
        raw.notes?.exampleTitle || params.exampleTitle,
        140
      );
      const resolvedExampleBody = sanitizeTutorOutput(
        raw.notes?.exampleBody || params.exampleBody,
        1200
      );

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
          overview: resolvedOverview,
          englishOverview: undefined,
          keyPoints: resolvedKeyPoints,
          exampleTitle: resolvedExampleTitle,
          exampleBody: resolvedExampleBody,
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
                teachingMode:
                  params.targetLanguage === "en" ? "english" : "bilingual",
                learningObjectives: resolvedKeyPoints.slice(0, 3),
                sections: [
                  {
                    heading: sanitizeTutorOutput(
                      raw.lessonTitle || params.lessonTitle,
                      140
                    ),
                    englishText: undefined,
                    body: resolvedOverview,
                  },
                ],
                realLifeExamplesTitle: resolvedExampleTitle,
                realLifeExamplesBody: resolvedExampleBody,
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
      console.warn(
        "[aiClient] Direct client translateLessonBundleClient failed, trying /api fallback:",
        err
      );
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

/**
 * Translates non-English lesson steps or topics into exact English Wikimedia keywords
 * directly from the browser using OpenRouter (with Groq/Gemini fallback) when running without a backend.
 */
export async function translateVisualKeywordsWithClientAi(
  lessonTitle: string,
  subjectTag: string,
  items: Array<{ id: string; text: string }>
): Promise<Record<string, string>> {
  if (!hasClientAiKeys() || items.length === 0) {
    return {};
  }

  try {
    const promptItems = items
      .slice(0, 12)
      .map((item, idx) => `${idx + 1}. [${item.id}] ${item.text}`)
      .join("\n");

    const parsed = await runDirectJsonAi<Record<string, unknown>>({
      systemPrompt:
        "You translate multilingual educational lesson steps into exact, safe 2-3 word English Wikimedia image search keywords. Return ONLY a JSON object mapping each item id to a concise English search query.",
      userPrompt: [
        `Lesson Context: "${lessonTitle}" (Subject: "${subjectTag || "General"}")`,
        "Convert each item below into 2-3 concrete English Wikimedia search words matching the exact physical object or topic (never output vague single words like 'cone', 'tip', 'organ', 'body', 'step', or 'lesson').",
        promptItems,
      ].join("\n"),
      validate: (obj): obj is Record<string, unknown> =>
        Boolean(obj && typeof obj === "object" && !Array.isArray(obj)),
      timeoutMs: 4500,
    });

    const out: Record<string, string> = {};
    for (const item of items) {
      const val = parsed[item.id];
      if (typeof val === "string") {
        const clean = val
          .replace(/[^a-zA-Z0-9\s-]/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 60);
        if (clean.length >= 3) {
          out[item.id] = clean;
        }
      }
    }
    return out;
  } catch {
    return {};
  }
}
