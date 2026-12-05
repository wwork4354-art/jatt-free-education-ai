import express from "express";
import http from "http";
import path from "path";
import crypto from "crypto";
import fs from "fs/promises";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function isTransientAiError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? "");
  return /\b(429|503|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|overloaded|temporarily)\b/i.test(
    msg
  );
}

function isModelUnavailableError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? "");
  return /\b(404|NOT_FOUND)\b|is not found|not supported for generateContent/i.test(
    msg
  );
}

function formatFriendlyAiError(err: unknown, fallback: string): string {
  let raw = err instanceof Error ? err.message : String(err ?? "");

  if (raw.trim().startsWith("{")) {
    const parsedErr = extractAndParseAiJson<{
      error?: { code?: number; status?: string; message?: string };
    }>(raw);
    if (parsedErr?.error) {
      const code = parsedErr.error.code ?? "";
      const status = parsedErr.error.status ?? "";
      const msg = parsedErr.error.message ?? "";
      raw = `${code} ${status} ${msg}`.trim();
    }
  }

  if (
    /\b(API_KEY_INVALID|API key not valid|PERMISSION_DENIED|UNAUTHENTICATED|401|403)\b/i.test(
      raw
    )
  ) {
    return "Invalid or missing API key. Please check internet or API key and try again.";
  }
  if (/\b(503|UNAVAILABLE|high demand|overloaded)\b/i.test(raw)) {
    return "AI Teacher server is busy right now. Please tap again in a few seconds.";
  }
  if (/\b(429|RESOURCE_EXHAUSTED|quota)\b/i.test(raw)) {
    return "Too many AI requests right now. Please wait a moment and try again.";
  }
  if (
    !raw ||
    raw.startsWith("{") ||
    raw.trim().startsWith("<") ||
    /unexpected token|not valid json|PRIMARY_TIMEOUT/i.test(raw)
  ) {
    return fallback;
  }
  return raw;
}

function stripMarkdownFencesAndExtractJson(raw: string): string {
  let cleaned = raw.replace(/^\uFEFF/, "").trim();
  cleaned = cleaned
    .replace(/^```(?:json|JSON|javascript|js)?\s*\n?/i, "")
    .replace(/\n?```\s*$/i, "")
    .trim();

  const fencedMatch = cleaned.match(/```(?:json|JSON)?\s*([\s\S]*?)\s*```/);
  if (fencedMatch?.[1]) {
    cleaned = fencedMatch[1].trim();
  }

  const firstObj = cleaned.indexOf("{");
  const firstArr = cleaned.indexOf("[");

  let start = -1;
  let openChar = "";
  let closeChar = "";

  if (firstObj !== -1 && (firstArr === -1 || firstObj < firstArr)) {
    start = firstObj;
    openChar = "{";
    closeChar = "}";
  } else if (firstArr !== -1) {
    start = firstArr;
    openChar = "[";
    closeChar = "]";
  }

  if (start === -1) return cleaned;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === "\\" && inString) {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (!inString) {
      if (ch === openChar) depth++;
      else if (ch === closeChar) {
        depth--;
        if (depth === 0) {
          return cleaned.slice(start, i + 1).trim();
        }
      }
    }
  }

  const lastClose = cleaned.lastIndexOf(closeChar);
  if (lastClose > start) {
    return cleaned.slice(start, lastClose + 1).trim();
  }

  return cleaned.slice(start).trim();
}

function extractAndParseAiJson<T = Record<string, unknown>>(
  rawText: string | undefined
): T | null {
  if (typeof rawText !== "string") return null;
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  try {
    return JSON.parse(trimmed) as T;
  } catch {
    try {
      const extracted = stripMarkdownFencesAndExtractJson(trimmed);
      if (!extracted) return null;
      return JSON.parse(extracted) as T;
    } catch {
      return null;
    }
  }
}

async function generateWithBackoff<T>(
  fn: (modelName: string) => Promise<T>,
  models = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-3.1-flash-lite"]
): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i < models.length; i++) {
    const modelName = models[i];
    const isLast = i === models.length - 1;
    try {
      const callPromise = fn(modelName);
      if (isLast) {
        return await callPromise;
      }
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("PRIMARY_TIMEOUT")), 8_000)
      );
      return await Promise.race([callPromise, timeoutPromise]);
    } catch (err: unknown) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err ?? "");
      if (
        !isLast &&
        (msg === "PRIMARY_TIMEOUT" ||
          isTransientAiError(err) ||
          isModelUnavailableError(err))
      ) {
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

function getSelectedLanguageLabel(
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

function buildStrictLanguageRule(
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

function buildLanguageInstruction(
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
    return `${strictRule} PURE ENGLISH MODE: Teach and write EVERY heading, paragraph, summary, example, Q&A, vocabulary item, blackboard step, and quiz purely in clear, academic English. Do NOT mix Urdu/Hindi translations.`;
  }
  const selectedLanguage = getSelectedLanguageLabel(
    language,
    languageName,
    nativeLanguageName
  );

  return `${strictRule} STRICT ${selectedLanguage} ONLY MODE: Write 100% of courseTitle, moduleTitle, lesson title, summary, overview, ALL step-by-step keyPoints, diagram labels (diagramNodes), boardLines, narration, exampleTitle, exampleBody (practical exercise), textbook sections, shortQuestions, revisionSummary, and ALL quiz questions/options/explanations strictly in ${selectedLanguage}. Do NOT output English sentences anywhere in the response.`;
}

interface ServerBoardReference {
  boardLabel?: string;
  classLabel?: string;
  subjectLabel?: string;
  matchedChapterHint?: string;
  syllabusOutline?: string[];
  authoritativeContext?: string;
}

const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const SCRIPT_BLOCK_RE = /<script\b[\s\S]*?>[\s\S]*?<\/script>/gi;
const EVENT_HANDLER_RE = /\bon[a-z]+\s*=/gi;
const DANGEROUS_PROTO_RE = /(?:javascript|vbscript)\s*:|data\s*:\s*(?:text\/html|application\/)/gi;

function sanitizeServerText(raw: unknown, maxLength: number): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(CONTROL_CHARS_RE, "")
    .replace(SCRIPT_BLOCK_RE, " ")
    .replace(EVENT_HANDLER_RE, " ")
    .replace(DANGEROUS_PROTO_RE, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_AI_REQUESTS = 20;
const ipRateMap = new Map<string, number[]>();

function getClientIp(req: express.Request): string {
  const fwd = req.headers["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.length > 0) {
    return fwd.split(",")[0].trim();
  }
  return req.ip || req.socket.remoteAddress || "unknown";
}

function aiRateLimiter(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
): void {
  const ip = getClientIp(req);
  const now = Date.now();
  const cutoff = now - RATE_WINDOW_MS;

  if (ipRateMap.size > 1000) {
    for (const [key, list] of ipRateMap.entries()) {
      const fresh = list.filter((ts) => ts > cutoff);
      if (fresh.length === 0) ipRateMap.delete(key);
      else ipRateMap.set(key, fresh);
    }
  }

  const hits = (ipRateMap.get(ip) ?? []).filter((ts) => ts > cutoff);
  if (hits.length >= RATE_MAX_AI_REQUESTS) {
    const retrySec = Math.max(
      1,
      Math.ceil((hits[0] + RATE_WINDOW_MS - now) / 1000)
    );
    res.setHeader("Retry-After", String(retrySec));
    res.status(429).json({
      error: `Too many requests. Please wait ${retrySec} seconds and try again.`,
    });
    return;
  }

  hits.push(now);
  ipRateMap.set(ip, hits);
  next();
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.disable("x-powered-by");

  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), geolocation=()");
    res.setHeader(
      "Content-Security-Policy",
      "frame-ancestors 'self' https://aistudio.google.com https://*.aistudio.google.com https://*.googleusercontent.com https://*.run.app"
    );
    next();
  });

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  // Route-scoped 5mb limit strictly for PDF base64 extraction (<=3.5MB file)
  app.post(
    "/api/extract-pdf-text",
    express.json({ limit: "5mb" }),
    aiRateLimiter,
    async (req, res) => {
      try {
        const { fileName, pdfBase64 } = req.body as {
          fileName?: string;
          pdfBase64?: string;
        };

        if (
          typeof pdfBase64 !== "string" ||
          pdfBase64.length < 20 ||
          pdfBase64.length > 5_000_000 ||
          !/^[A-Za-z0-9+/=\s]+$/.test(pdfBase64)
        ) {
          res.status(400).json({ error: "Invalid PDF file payload." });
          return;
        }

        const ai = getAiClient();
        if (!ai) {
          res.status(503).json({
            error:
              "PDF text extraction requires GEMINI_API_KEY in Settings > Secrets, or paste text directly.",
          });
          return;
        }

        const cleanName = sanitizeServerText(fileName, 100) || "Govt Book";
        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: [
            {
              inlineData: {
                mimeType: "application/pdf",
                data: pdfBase64.replace(/\s+/g, ""),
              },
            },
            {
              text: `Extract all educational chapters, headings, key concepts, formulas, definitions, and study notes cleanly from this syllabus/textbook PDF ("${cleanName}") in plain readable text without HTML tags.`,
            },
          ],
        });

        const extracted = sanitizeServerText(response.text, 20_000);
        if (!extracted) {
          res.status(422).json({
            error:
              "Could not read text from this PDF. Please paste the syllabus text directly.",
          });
          return;
        }

        res.json({ text: extracted });
      } catch (err: unknown) {
        console.error("PDF extract error:", err);
        res.status(500).json({
          error:
            "Could not extract text from PDF right now. You can paste the chapter text directly.",
        });
      }
    }
  );

  app.use(express.json({ limit: "256kb" }));

  app.post("/api/tutor", aiRateLimiter, async (req, res) => {
    try {
      const {
        question,
        language,
        languageName,
        nativeLanguageName,
        lessonContext,
        bookExcerpt,
        history,
      } = req.body as {
        question?: string;
        language?: string;
        languageName?: string;
        nativeLanguageName?: string;
        lessonContext?: string;
        bookExcerpt?: string;
        history?: Array<{ role: "user" | "assistant"; text: string }>;
      };

      const cleanQuestion = sanitizeServerText(question, 450);
      if (!cleanQuestion) {
        res.status(400).json({ error: "Please enter a valid study question." });
        return;
      }

      const cleanContext = sanitizeServerText(lessonContext, 200);
      const cleanBookExcerpt = sanitizeServerText(bookExcerpt, 3500);
      const cleanLang = sanitizeServerText(language, 16);
      const cleanLangName = sanitizeServerText(languageName, 60);
      const cleanNativeLangName = sanitizeServerText(nativeLanguageName, 60);

      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error:
            "AI Teacher is not configured yet. Please check GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }

      const selectedLanguage = getSelectedLanguageLabel(
        cleanLang,
        cleanLangName,
        cleanNativeLangName
      );
      const strictRule = buildStrictLanguageRule(
        cleanLang,
        cleanLangName,
        cleanNativeLangName
      );
      const languageRule = buildLanguageInstruction(
        cleanLang,
        cleanLangName,
        cleanNativeLangName
      );

      const systemInstruction = [
        "You are Pocket Ustad, a warm, patient, encouraging 24/7 universal AI teacher helping students from Grade 1 up to University, Masters, LLM, and PhD levels on mobile phones.",
        `Selected Language: ${selectedLanguage}`,
        strictRule,
        languageRule,
        "Guidelines:",
        `- Write 100% of your answer strictly in ${selectedLanguage}. Break down tough concepts step-by-step in simple everyday words first, then add academic depth if the topic is college/university/PhD level.`,
        "- Use numbered steps for math, code, law, science, or research questions.",
        "- Give one short relatable real-life example.",
        "- Keep the total response concise (under 220 words) so it loads fast and reads clearly on small screens or via Text-to-Speech.",
        cleanContext ? `Current lesson context: ${cleanContext}` : "",
        cleanBookExcerpt
          ? `Student's Uploaded Govt Book / Syllabus Content (prioritize teaching directly from this):\n${cleanBookExcerpt}`
          : "",
      ]
        .filter(Boolean)
        .join("\n");

      const recentHistory = Array.isArray(history)
        ? history
            .slice(-6)
            .map((m) => {
              const roleLabel = m?.role === "user" ? "Student" : "Teacher";
              const msgText = sanitizeServerText(m?.text, 350);
              return msgText ? `${roleLabel}: ${msgText}` : "";
            })
            .filter(Boolean)
            .join("\n")
        : "";

      const prompt = recentHistory
        ? `Selected Language: ${selectedLanguage}\n${strictRule}\nPrevious conversation:\n${recentHistory}\n\nStudent's new question: ${cleanQuestion}`
        : `Selected Language: ${selectedLanguage}\n${strictRule}\nStudent's question: ${cleanQuestion}`;

      const response = await generateWithBackoff((modelName) =>
        ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            systemInstruction,
          },
        })
      );

      const answer = sanitizeServerText(response.text?.trim(), 2500);
      if (!answer) {
        res.status(502).json({
          error: "Could not generate an answer right now. Please try again.",
        });
        return;
      }

      res.json({ answer });
    } catch (err: unknown) {
      console.error("AI Tutor error:", err);
      const status = isTransientAiError(err) ? 503 : 500;
      const message = formatFriendlyAiError(
        err,
        "Failed to reach AI Teacher."
      );
      res.status(status).json({ error: message });
    }
  });

  app.post("/api/generate-blackboard", aiRateLimiter, async (req, res) => {
    try {
      const {
        topic,
        contextText,
        language,
        languageName,
        nativeLanguageName,
      } = req.body as {
        topic?: string;
        contextText?: string;
        language?: string;
        languageName?: string;
        nativeLanguageName?: string;
      };

      const cleanTopic = sanitizeServerText(topic, 150);
      if (!cleanTopic) {
        res.status(400).json({ error: "Please provide a valid topic for the board." });
        return;
      }

      const cleanContext = sanitizeServerText(contextText, 700);
      const cleanLang = sanitizeServerText(language, 16);
      const cleanLangName = sanitizeServerText(languageName, 60);
      const cleanNativeLangName = sanitizeServerText(nativeLanguageName, 60);

      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error:
            "AI Visual Blackboard requires GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }

      const selectedLanguage = getSelectedLanguageLabel(
        cleanLang,
        cleanLangName,
        cleanNativeLangName
      );
      const strictRule = buildStrictLanguageRule(
        cleanLang,
        cleanLangName,
        cleanNativeLangName
      );
      const languageRule = buildLanguageInstruction(
        cleanLang,
        cleanLangName,
        cleanNativeLangName
      );

      const systemInstruction = [
        "You are an interactive Blackboard Teacher creating a 5-step animated chalk lesson for low-RAM mobile screens.",
        `Selected Language: ${selectedLanguage}`,
        strictRule,
        languageRule,
        `Break the topic into 4 to 6 clear sequential steps written strictly in ${selectedLanguage}.`,
        "For each step provide:",
        "- stepNumber (1..6)",
        `- title (short 3-7 word step header in ${selectedLanguage})`,
        "- visualType: strictly one of 'formula', 'diagram', 'code', or 'steps'",
        `- boardLines: 2 to 4 crisp short lines in ${selectedLanguage} that look great written on a classroom chalkboard`,
        `- diagramNodes: if visualType is 'diagram', provide 2 to 3 short node labels in ${selectedLanguage} (under 24 chars each) showing cause/flow/comparison`,
        `- narration: 1 to 2 warm, crystal-clear spoken sentences in ${selectedLanguage} for Text-to-Speech.`,
      ].join("\n");

      const prompt = cleanContext
        ? `Selected Language: ${selectedLanguage}\n${strictRule}\nTopic: ${cleanTopic}\nReference context:\n${cleanContext}\n\nGenerate all blackboard slides strictly in ${selectedLanguage}.`
        : `Selected Language: ${selectedLanguage}\n${strictRule}\nTopic: ${cleanTopic}\n\nGenerate all blackboard slides strictly in ${selectedLanguage}.`;

      const response = await generateWithBackoff((modelName) =>
        ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                slides: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      stepNumber: { type: Type.INTEGER },
                      title: { type: Type.STRING },
                      visualType: { type: Type.STRING },
                      boardLines: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      diagramNodes: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      narration: { type: Type.STRING },
                    },
                    required: [
                      "stepNumber",
                      "title",
                      "visualType",
                      "boardLines",
                      "narration",
                    ],
                  },
                },
              },
              required: ["slides"],
            },
          },
        })
      );

      const parsed = extractAndParseAiJson<{ slides?: unknown[] }>(response.text);
      if (
        !parsed ||
        !parsed.slides ||
        !Array.isArray(parsed.slides) ||
        parsed.slides.length === 0
      ) {
        res.status(502).json({
          error:
            "Could not prepare visual blackboard steps right now. Please try again.",
        });
        return;
      }

      res.json({ slides: parsed.slides });
    } catch (err: unknown) {
      console.error("Blackboard generation error:", err);
      const status = isTransientAiError(err) ? 503 : 500;
      const message = formatFriendlyAiError(
        err,
        "Failed to generate blackboard."
      );
      res.status(status).json({ error: message });
    }
  });

  function isBoardCurriculumQuery(topic: string): boolean {
    return /\b(board|punjab|pctb|federal|fbise|sindh|stbb|biek|kpk|kptbb|balochistan|btbb|ajk|cbse|ncert|icse|matric|fsc|ics|icom|1st\s*year|2nd\s*year|first\s*year|second\s*year|button\s*button|dying\s*sun|saviour\s*of\s*mankind|class\s*\d+|grade\s*\d+|(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s*(class|grade)|1st|2nd|3rd|4th|5th|6th|7th|8th|9th|10th|11th|12th|o[\s-]*level|a[\s-]*level|igcse|gcse|cambridge|syllabus|curriculum|textbook|book|css|pms|mdcat|ecat|neet|jee)\b/i.test(
      topic
    );
  }

  app.post("/api/generate-course", aiRateLimiter, async (req, res) => {
    try {
      const {
        topic,
        educationLevel,
        language,
        languageName,
        nativeLanguageName,
        boardReference,
      } = req.body as {
        topic?: string;
        educationLevel?: string;
        language?: string;
        languageName?: string;
        nativeLanguageName?: string;
        boardReference?: ServerBoardReference;
      };

      const cleanTopic = sanitizeServerText(topic, 150);
      if (!cleanTopic) {
        res.status(400).json({ error: "Please enter a valid course or topic name." });
        return;
      }

      const cleanLevel = sanitizeServerText(educationLevel, 30) || "all";
      const cleanLang = sanitizeServerText(language, 16);
      const cleanLangName = sanitizeServerText(languageName, 60);
      const cleanNativeLangName = sanitizeServerText(nativeLanguageName, 60);

      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error:
            "AI Course Generator requires GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }

      const levelLabels: Record<string, string> = {
        all: "Appropriate academic or practical level for the topic",
        school: "Primary / High School (Grades 1 to 10) — clear foundational level",
        college: "College / Intermediate (Grades 11–12 / A-Levels)",
        bachelors: "University / Bachelor's Degree undergraduate level",
        masters: "Master's / LLM / Postgraduate level with analytical rigor",
        phd: "PhD / Doctoral Research level covering frameworks, methodology, and open problems",
        vocational: "Vocational / Practical Career & Earning Skills",
      };

      const levelGuidance =
        levelLabels[cleanLevel] ?? levelLabels.all;
      const selectedLanguage = getSelectedLanguageLabel(
        cleanLang,
        cleanLangName,
        cleanNativeLangName
      );
      const strictRule = buildStrictLanguageRule(
        cleanLang,
        cleanLangName,
        cleanNativeLangName
      );
      const languageRule = buildLanguageInstruction(
        cleanLang,
        cleanLangName,
        cleanNativeLangName
      );
      const bilingualRule = buildBilingualTeacherRule(
        cleanLang,
        cleanLangName,
        cleanNativeLangName
      );

      const isBoardQuery =
        isBoardCurriculumQuery(cleanTopic) || Boolean(boardReference);
      let groundedBoardOutline = "";

      if (boardReference?.syllabusOutline?.length) {
        groundedBoardOutline = [
          `Board & Class: ${sanitizeServerText(boardReference.boardLabel, 120)} — ${sanitizeServerText(boardReference.classLabel, 80)} (${sanitizeServerText(boardReference.subjectLabel, 80)})`,
          boardReference.matchedChapterHint
            ? `EXACT REQUESTED CHAPTER: ${sanitizeServerText(boardReference.matchedChapterHint, 500)}`
            : "",
          `Official Chapters (write/translate in ${selectedLanguage}): ${boardReference.syllabusOutline.slice(0, 16).map((s) => sanitizeServerText(s, 100)).join(" | ")}`,
          boardReference.authoritativeContext
            ? `Curriculum Facts (explain strictly in ${selectedLanguage}): ${sanitizeServerText(boardReference.authoritativeContext, 700)}`
            : "",
        ]
          .filter(Boolean)
          .join("\n");
      } else if (isBoardQuery) {
        try {
          const searchPromise = ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Find the latest official 2025/2026 chapter-by-chapter textbook table of contents, unit titles, key SLOs, and board exam MCQ/numerical pattern for: "${cleanTopic}". Return a concise plain-text chapter list.`,
            config: {
              tools: [{ googleSearch: {} }],
            },
          });
          const timeoutPromise = new Promise<null>((resolve) =>
            setTimeout(() => resolve(null), 2500)
          );
          const groundedRes = await Promise.race([searchPromise, timeoutPromise]);
          if (groundedRes && groundedRes.text) {
            groundedBoardOutline = sanitizeServerText(groundedRes.text, 2200);
          }
        } catch {
          // Graceful fallback to Gemini's built-in curriculum knowledge
        }
      }

      const systemInstruction = [
        "You are an expert curriculum designer for Pakistani & global mobile education.",
        `Selected Language: ${selectedLanguage}`,
        strictRule,
        languageRule,
        bilingualRule,
        `Target Education Level: ${levelGuidance}.`,
        isBoardQuery
          ? [
              "BOARD & TEXTBOOK SYLLABUS ACCURACY RULES:",
              "- Strictly identify the REAL official textbook chapters, authors, and SLOs from Punjab Textbook Board (PCTB), Federal Board (FBISE), Sindh Board (STBB), KPK Board (KPTBB), or SNC Pakistan. NEVER invent wrong chapter names (e.g., Class 11 / 1st Year English Chapter 1 is ALWAYS 'Button, Button' by Richard Matheson; Class 12 English Ch 1 is 'The Dying Sun'; Class 9 English Unit 1 is 'The Saviour of Mankind'; Class 7 Urdu Lesson 1 is 'Hamd').",
              "- Build 2 progressive Chapter Modules with 2 Lessons per module (4 lessons total; Lesson 1 MUST be the exact requested chapter if a specific chapter was requested).",
              `- Include board-exam-focused lessons written strictly in ${selectedLanguage}: Complete Summary, Important Short Questions & Answers, Vocabulary/MCQs, and Moral/Theme.`,
            ].join("\n")
          : `Design a structured mini-course with 2 progressive Modules and 2 Lessons per module (4 lessons total) and list the chapter/unit sequence in syllabusOutline strictly in ${selectedLanguage}.`,
        `For each lesson create 3-4 blackboardSlides (stepNumber, title, visualType: 'formula'|'diagram'|'code'|'steps'|'exercise', boardLines, diagramNodes, narration, and optional practicePrompt on final slide) and 3 accurate 4-option MCQ quiz questions, all written strictly in ${selectedLanguage}.`,
        `Provide youtubeSearchQuery and youtubeSearchQueryLocal tailored to ${selectedLanguage}.`,
      ].join("\n");

      const prompt = groundedBoardOutline
        ? `Selected Language: ${selectedLanguage}\n${strictRule}\nCreate the official chapter-by-chapter syllabus, step-by-step easy lesson notes, practical steps, diagram labels, blackboardSlides with interactive exercise, YouTube search queries, and board-pattern MCQ quizzes strictly in ${selectedLanguage} for: "${cleanTopic}".\n\nVerified Board Syllabus Reference:\n${groundedBoardOutline}`
        : `Selected Language: ${selectedLanguage}\n${strictRule}\nCreate a complete structured syllabus, step-by-step easy lesson notes, practical steps, diagram labels, blackboardSlides with interactive exercise, YouTube search queries, and MCQ quizzes strictly in ${selectedLanguage} for the topic: "${cleanTopic}".`;

      const response = await generateWithBackoff((modelName) =>
        ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                courseTitle: { type: Type.STRING },
                subjectTag: { type: Type.STRING },
                description: { type: Type.STRING },
                categoryType: {
                  type: Type.STRING,
                  description:
                    "Pick closest fit among: school, english, coding, skills",
                },
                syllabusOutline: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description:
                    `Complete official chapter-by-chapter textbook outline in ${selectedLanguage}`,
                },
                modules: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      moduleTitle: { type: Type.STRING },
                      lessons: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            title: { type: Type.STRING },
                            summary: { type: Type.STRING },
                            durationMin: { type: Type.INTEGER },
                            youtubeSearchQuery: { type: Type.STRING },
                            youtubeSearchQueryLocal: { type: Type.STRING },
                            overview: { type: Type.STRING },
                            keyPoints: {
                              type: Type.ARRAY,
                              items: { type: Type.STRING },
                            },
                            exampleTitle: { type: Type.STRING },
                            exampleBody: { type: Type.STRING },
                            blackboardSlides: {
                              type: Type.ARRAY,
                              items: {
                                type: Type.OBJECT,
                                properties: {
                                  stepNumber: { type: Type.INTEGER },
                                  title: { type: Type.STRING },
                                  visualType: { type: Type.STRING },
                                  boardLines: {
                                    type: Type.ARRAY,
                                    items: { type: Type.STRING },
                                  },
                                  diagramNodes: {
                                    type: Type.ARRAY,
                                    items: { type: Type.STRING },
                                  },
                                  narration: { type: Type.STRING },
                                  practicePrompt: {
                                    type: Type.OBJECT,
                                    properties: {
                                      question: { type: Type.STRING },
                                      options: {
                                        type: Type.ARRAY,
                                        items: { type: Type.STRING },
                                      },
                                      correctIndex: { type: Type.INTEGER },
                                      explanation: { type: Type.STRING },
                                    },
                                  },
                                },
                                required: [
                                  "stepNumber",
                                  "title",
                                  "visualType",
                                  "boardLines",
                                  "narration",
                                ],
                              },
                            },
                            quiz: {
                              type: Type.ARRAY,
                              items: {
                                type: Type.OBJECT,
                                properties: {
                                  question: { type: Type.STRING },
                                  options: {
                                    type: Type.ARRAY,
                                    items: { type: Type.STRING },
                                  },
                                  correctIndex: { type: Type.INTEGER },
                                  explanation: { type: Type.STRING },
                                },
                                required: [
                                  "question",
                                  "options",
                                  "correctIndex",
                                  "explanation",
                                ],
                              },
                            },
                          },
                          required: [
                            "title",
                            "summary",
                            "durationMin",
                            "youtubeSearchQuery",
                            "overview",
                            "keyPoints",
                            "exampleTitle",
                            "exampleBody",
                            "blackboardSlides",
                            "quiz",
                          ],
                        },
                      },
                    },
                    required: ["moduleTitle", "lessons"],
                  },
                },
              },
              required: [
                "courseTitle",
                "subjectTag",
                "description",
                "categoryType",
                "modules",
              ],
            },
          },
        })
      );

      const parsed = extractAndParseAiJson<{ modules?: unknown[] }>(
        response.text
      );

      if (!parsed || !Array.isArray(parsed.modules) || parsed.modules.length === 0) {
        res.status(502).json({
          error:
            "Could not structure this course right now. Please check internet or API key and try again.",
        });
        return;
      }

      res.json({ course: parsed });
    } catch (err: unknown) {
      console.error("Course generation error:", err);
      const status = isTransientAiError(err) ? 503 : 500;
      const message = formatFriendlyAiError(
        err,
        "Failed to generate course syllabus."
      );
      res.status(status).json({ error: message });
    }
  });

  app.post("/api/generate-language-pack", aiRateLimiter, async (req, res) => {
    try {
      const {
        targetCode,
        targetName,
        targetNativeName,
        speechCode,
        isRtl,
        uiLanguageName,
      } = req.body as {
        targetCode?: string;
        targetName?: string;
        targetNativeName?: string;
        speechCode?: string;
        isRtl?: boolean;
        uiLanguageName?: string;
      };

      const cleanTargetName = sanitizeServerText(targetName, 60);
      if (!cleanTargetName) {
        res.status(400).json({ error: "Please select a valid target language." });
        return;
      }

      const cleanTargetCode = sanitizeServerText(targetCode, 16);
      const cleanTargetNative =
        sanitizeServerText(targetNativeName, 60) || cleanTargetName;
      const cleanSpeechCode = sanitizeServerText(speechCode, 20) || "en-US";
      const cleanUiLangName = sanitizeServerText(uiLanguageName, 60) || "English";

      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error:
            "AI Language Pack Generator requires GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }

      const strictUiRule = `CRITICAL RULE: You MUST write 100% of your explanations (scriptNote, level titles, goals, meanings, contextTips, and quiz prompts) strictly in ${cleanUiLangName}. Only keep 'native' and 'targetPhrase' in ${cleanTargetName} (${cleanTargetNative}). Do NOT output English sentences unless ${cleanUiLangName} is English.`;

      const systemInstruction = [
        "You are an expert language teacher building a lightweight mobile-first Beginner-to-Fluent language course.",
        `Target Language to teach: ${cleanTargetName} (${cleanTargetNative}).`,
        `Student's Selected Language: ${cleanUiLangName}.`,
        strictUiRule,
        "Create 4 progressive levels: beginner, elementary, intermediate, fluent.",
        "Also include alphabetBasics: 5 key letters, vowels, or tones for beginners (each with symbol, sound, sample).",
        "For each level include:",
        "- level ('beginner'|'elementary'|'intermediate'|'fluent')",
        `- title (3-5 word topic title strictly in ${cleanUiLangName})`,
        `- goal (1 short sentence goal strictly in ${cleanUiLangName})`,
        "- phrases: 4 daily useful sentences in the target language, each with:",
        "  * native: natural sentence in the target language's native script",
        "  * transliteration: easy-to-read Latin pronunciation guide",
        `  * meaning: clear meaning strictly in ${cleanUiLangName}`,
        `  * contextTip: 1 crisp usage/pronunciation tip strictly in ${cleanUiLangName}`,
        "- quiz: 3 speaking & listening practice quiz items, each with:",
        `  * prompt: short question prompt strictly in ${cleanUiLangName}`,
        "  * targetPhrase: exact target language sentence from this level",
        "  * transliteration: pronunciation guide",
        "  * options: 4 short options (with 1 exact correct option)",
        "  * correctIndex: integer 0..3",
      ].join("\n");

      const levelSchema = {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          goal: { type: Type.STRING },
          phrases: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                native: { type: Type.STRING },
                transliteration: { type: Type.STRING },
                meaning: { type: Type.STRING },
                contextTip: { type: Type.STRING },
              },
              required: ["native", "transliteration", "meaning", "contextTip"],
            },
          },
          quiz: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                prompt: { type: Type.STRING },
                targetPhrase: { type: Type.STRING },
                transliteration: { type: Type.STRING },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                correctIndex: { type: Type.INTEGER },
              },
              required: [
                "prompt",
                "targetPhrase",
                "transliteration",
                "options",
                "correctIndex",
              ],
            },
          },
        },
        required: ["title", "goal", "phrases", "quiz"],
      };

      const response = await generateWithBackoff((modelName) =>
        ai.models.generateContent({
          model: modelName,
          contents: `Selected Language: ${cleanUiLangName}\n${strictUiRule}\nGenerate a complete Beginner to Fluent language learning pack for ${cleanTargetName}.`,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                scriptNote: { type: Type.STRING },
                alphabetBasics: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      symbol: { type: Type.STRING },
                      sound: { type: Type.STRING },
                      sample: { type: Type.STRING },
                    },
                    required: ["symbol", "sound", "sample"],
                  },
                },
                beginner: levelSchema,
                elementary: levelSchema,
                intermediate: levelSchema,
                fluent: levelSchema,
              },
              required: [
                "scriptNote",
                "alphabetBasics",
                "beginner",
                "elementary",
                "intermediate",
                "fluent",
              ],
            },
          },
        })
      );

      const parsed = extractAndParseAiJson<{
        scriptNote?: string;
        alphabetBasics?: Array<{ symbol?: string; sound?: string; sample?: string }>;
        beginner?: {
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
        };
        elementary?: {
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
        };
        intermediate?: {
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
        };
        fluent?: {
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
        };
      }>(response.text);
      if (!parsed || !parsed.beginner) {
        res.status(502).json({
          error:
            "Could not create this language pack right now. Please check internet or API key and try again.",
        });
        return;
      }
      const code = cleanTargetCode || cleanTargetName.toLowerCase().slice(0, 4);

      const normalizeLevel = (
        lvl: "beginner" | "elementary" | "intermediate" | "fluent",
        obj?: {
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
      ) => ({
        level: lvl,
        title: sanitizeServerText(obj?.title, 100) || lvl,
        goal: sanitizeServerText(obj?.goal, 200) || "",
        phrases: Array.isArray(obj?.phrases)
          ? obj.phrases.slice(0, 4).map((p, idx) => ({
              id: `${code}-${lvl}-p${idx}`,
              native: sanitizeServerText(p.native, 260),
              transliteration: sanitizeServerText(p.transliteration, 260),
              meaning: sanitizeServerText(p.meaning, 260),
              contextTip: sanitizeServerText(p.contextTip, 220),
            }))
          : [],
        quiz: Array.isArray(obj?.quiz)
          ? obj.quiz.slice(0, 3).map((q, idx) => ({
              id: `${code}-${lvl}-q${idx}`,
              prompt: sanitizeServerText(q.prompt, 200),
              targetPhrase: sanitizeServerText(q.targetPhrase, 240),
              transliteration: sanitizeServerText(q.transliteration, 240),
              options: Array.isArray(q.options)
                ? q.options.slice(0, 4).map((o) => sanitizeServerText(o, 160))
                : [],
              correctIndex:
                typeof q.correctIndex === "number" &&
                q.correctIndex >= 0 &&
                q.correctIndex < 4
                  ? q.correctIndex
                  : 0,
            }))
          : [],
      });

      const pack = {
        code,
        name: cleanTargetName,
        nativeName: cleanTargetNative,
        speechCode: cleanSpeechCode,
        isRtl: Boolean(isRtl),
        scriptNote:
          sanitizeServerText(parsed.scriptNote, 120) ||
          `${cleanTargetName} step-by-step practice`,
        isAiGenerated: true,
        alphabetBasics: Array.isArray(parsed.alphabetBasics)
          ? parsed.alphabetBasics.slice(0, 6).map((a: { symbol?: string; sound?: string; sample?: string }) => ({
              symbol: sanitizeServerText(a?.symbol, 24),
              sound: sanitizeServerText(a?.sound, 60),
              sample: sanitizeServerText(a?.sample, 80),
            }))
          : [],
        levels: {
          beginner: normalizeLevel("beginner", parsed.beginner),
          elementary: normalizeLevel("elementary", parsed.elementary),
          intermediate: normalizeLevel("intermediate", parsed.intermediate),
          fluent: normalizeLevel("fluent", parsed.fluent),
        },
      };

      res.json({ pack });
    } catch (err: unknown) {
      console.error("Language pack generation error:", err);
      const status = isTransientAiError(err) ? 503 : 500;
      const message = formatFriendlyAiError(
        err,
        "Failed to generate language learning pack."
      );
      res.status(status).json({ error: message });
    }
  });

  app.post("/api/generate-course-from-book", aiRateLimiter, async (req, res) => {
    try {
      const {
        title,
        bookText,
        educationLevel,
        language,
        languageName,
        nativeLanguageName,
      } = req.body as {
        title?: string;
        bookText?: string;
        educationLevel?: string;
        language?: string;
        languageName?: string;
        nativeLanguageName?: string;
      };

      const cleanTitle = sanitizeServerText(title, 140);
      const cleanBookText = sanitizeServerText(bookText, 12_000);
      if (!cleanTitle || cleanBookText.length < 25) {
        res.status(400).json({
          error: "Please provide both a book title and textbook/syllabus content.",
        });
        return;
      }

      const cleanLevel = sanitizeServerText(educationLevel, 30) || "school";
      const cleanLang = sanitizeServerText(language, 16);
      const cleanLangName = sanitizeServerText(languageName, 60);
      const cleanNativeLangName = sanitizeServerText(nativeLanguageName, 60);

      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error:
            "AI Book Course Generator requires GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }

      const selectedLanguage = getSelectedLanguageLabel(
        cleanLang,
        cleanLangName,
        cleanNativeLangName
      );
      const strictRule = buildStrictLanguageRule(
        cleanLang,
        cleanLangName,
        cleanNativeLangName
      );
      const languageRule = buildLanguageInstruction(
        cleanLang,
        cleanLangName,
        cleanNativeLangName
      );

      const systemInstruction = [
        "You are an expert curriculum builder converting a student's uploaded Government Syllabus or Textbook notes into a structured mobile course.",
        `Selected Language: ${selectedLanguage}`,
        strictRule,
        languageRule,
        `Education Level: ${cleanLevel}.`,
        `Strictly base all lessons, notes, visual blackboard steps, practical exercises, and MCQ quizzes on the uploaded textbook/syllabus content provided below, written 100% strictly in ${selectedLanguage}.`,
        "Design 2 progressive Modules and 2 Lessons per module (4 lessons total).",
        `For each lesson, create 4 blackboardSlides (stepNumber, title, visualType: 'formula'|'diagram'|'code'|'steps', boardLines, diagramNodes, narration) strictly in ${selectedLanguage}.`,
        `For each lesson, generate 4 accurate MCQ questions (question, options[4], correctIndex, explanation) directly testing the uploaded syllabus/book content strictly in ${selectedLanguage}.`,
      ].join("\n");

      const response = await generateWithBackoff((modelName) =>
        ai.models.generateContent({
          model: modelName,
          contents: `Selected Language: ${selectedLanguage}\n${strictRule}\nBook/Syllabus Title: "${cleanTitle}"\n\nUploaded Content:\n${cleanBookText}\n\nGenerate the entire JSON course strictly in ${selectedLanguage}.`,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                courseTitle: { type: Type.STRING },
                subjectTag: { type: Type.STRING },
                description: { type: Type.STRING },
                categoryType: { type: Type.STRING },
                modules: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      moduleTitle: { type: Type.STRING },
                      lessons: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            title: { type: Type.STRING },
                            summary: { type: Type.STRING },
                            durationMin: { type: Type.INTEGER },
                            youtubeSearchQuery: { type: Type.STRING },
                            overview: { type: Type.STRING },
                            keyPoints: {
                              type: Type.ARRAY,
                              items: { type: Type.STRING },
                            },
                            exampleTitle: { type: Type.STRING },
                            exampleBody: { type: Type.STRING },
                            blackboardSlides: {
                              type: Type.ARRAY,
                              items: {
                                type: Type.OBJECT,
                                properties: {
                                  stepNumber: { type: Type.INTEGER },
                                  title: { type: Type.STRING },
                                  visualType: { type: Type.STRING },
                                  boardLines: {
                                    type: Type.ARRAY,
                                    items: { type: Type.STRING },
                                  },
                                  diagramNodes: {
                                    type: Type.ARRAY,
                                    items: { type: Type.STRING },
                                  },
                                  narration: { type: Type.STRING },
                                },
                                required: [
                                  "stepNumber",
                                  "title",
                                  "visualType",
                                  "boardLines",
                                  "narration",
                                ],
                              },
                            },
                            quiz: {
                              type: Type.ARRAY,
                              items: {
                                type: Type.OBJECT,
                                properties: {
                                  question: { type: Type.STRING },
                                  options: {
                                    type: Type.ARRAY,
                                    items: { type: Type.STRING },
                                  },
                                  correctIndex: { type: Type.INTEGER },
                                  explanation: { type: Type.STRING },
                                },
                                required: [
                                  "question",
                                  "options",
                                  "correctIndex",
                                  "explanation",
                                ],
                              },
                            },
                          },
                          required: [
                            "title",
                            "summary",
                            "durationMin",
                            "youtubeSearchQuery",
                            "overview",
                            "keyPoints",
                            "exampleTitle",
                            "exampleBody",
                            "blackboardSlides",
                            "quiz",
                          ],
                        },
                      },
                    },
                    required: ["moduleTitle", "lessons"],
                  },
                },
              },
              required: [
                "courseTitle",
                "subjectTag",
                "description",
                "categoryType",
                "modules",
              ],
            },
          },
        })
      );

      const parsed = extractAndParseAiJson<{ modules?: unknown[] }>(
        response.text
      );
      if (!parsed || !Array.isArray(parsed.modules) || parsed.modules.length === 0) {
        res.status(502).json({
          error: "Could not structure lessons from uploaded book.",
        });
        return;
      }
      res.json({ course: parsed });
    } catch (err: unknown) {
      console.error("Generate course from book error:", err);
      const status = isTransientAiError(err) ? 503 : 500;
      const message = formatFriendlyAiError(
        err,
        "Failed to build AI course from uploaded book."
      );
      res.status(status).json({ error: message });
    }
  });

  app.post("/api/generate-textbook", aiRateLimiter, async (req, res) => {
    try {
      const {
        courseTitle,
        lessonTitle,
        summary,
        overview,
        keyPoints,
        educationLevel,
        language,
        languageName,
        nativeLanguageName,
        boardReference,
      } = req.body as {
        courseTitle?: string;
        lessonTitle?: string;
        summary?: string;
        overview?: string;
        keyPoints?: string[];
        educationLevel?: string;
        language?: string;
        languageName?: string;
        nativeLanguageName?: string;
        boardReference?: ServerBoardReference;
      };

      const cleanLesson = sanitizeServerText(lessonTitle, 160);
      const cleanCourse = sanitizeServerText(courseTitle, 160);
      if (!cleanLesson) {
        res.status(400).json({ error: "Lesson title is required." });
        return;
      }

      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error:
            "AI Textbook Generator requires GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }

      const cleanLang = sanitizeServerText(language, 16);
      const cleanLangName = sanitizeServerText(languageName, 60);
      const cleanNativeLangName = sanitizeServerText(nativeLanguageName, 60);

      const selectedLanguage = getSelectedLanguageLabel(
        cleanLang,
        cleanLangName,
        cleanNativeLangName
      );
      const strictRule = buildStrictLanguageRule(
        cleanLang,
        cleanLangName,
        cleanNativeLangName
      );
      const languageRule = buildLanguageInstruction(
        cleanLang,
        cleanLangName,
        cleanNativeLangName
      );
      const bilingualRule = buildBilingualTeacherRule(
        cleanLang,
        cleanLangName,
        cleanNativeLangName
      );

      const boardHint = boardReference
        ? `OFFICIAL BOARD MATCH (write strictly in ${selectedLanguage}): ${sanitizeServerText(boardReference.boardLabel, 120)} (${sanitizeServerText(boardReference.classLabel, 80)} - ${sanitizeServerText(boardReference.subjectLabel, 80)}). ${sanitizeServerText(boardReference.matchedChapterHint || boardReference.authoritativeContext, 600)}`
        : "";

      const systemInstruction = [
        "You are an award-winning Pakistani & international textbook author writing a complete, board-exam-accurate textbook chapter.",
        `Selected Language: ${selectedLanguage}`,
        strictRule,
        languageRule,
        bilingualRule,
        `Education Level: ${sanitizeServerText(educationLevel, 30) || "school"}.`,
        boardHint,
        `Write an engaging, comprehensive textbook chapter (around 850 to 1200 words total) written 100% strictly in ${selectedLanguage}.`,
        `Write every section heading, body, bullet, shortQuestion, keyFormulasAndDefinitions, moralOrTheme, revisionSummary, and practiceQuestions strictly in ${selectedLanguage}. Do NOT output English sentences unless English is selected.`,
      ]
        .filter(Boolean)
        .join("\n");

      const cleanPoints = Array.isArray(keyPoints)
        ? keyPoints
            .slice(0, 6)
            .map((p) => sanitizeServerText(p, 160))
            .filter(Boolean)
            .join("; ")
        : "";

      const prompt = `Selected Language: ${selectedLanguage}\n${strictRule}\nCourse: "${cleanCourse}"\nChapter/Lesson: "${cleanLesson}"\nSummary: ${sanitizeServerText(summary, 280)}\nOverview: ${sanitizeServerText(overview, 600)}\nKey Points: ${cleanPoints}\n\nWrite the full board-exam textbook chapter in JSON strictly in ${selectedLanguage}.`;

      const response = await generateWithBackoff((modelName) =>
        ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                chapterTitle: { type: Type.STRING },
                authorOrSource: { type: Type.STRING },
                learningObjectives: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                sections: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      heading: { type: Type.STRING },
                      body: { type: Type.STRING },
                      bullets: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                    },
                    required: ["heading", "body"],
                  },
                },
                realLifeExamplesTitle: { type: Type.STRING },
                realLifeExamplesBody: { type: Type.STRING },
                shortQuestions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      question: { type: Type.STRING },
                      answer: { type: Type.STRING },
                    },
                    required: ["question", "answer"],
                  },
                },
                synonymsAndVocab: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      word: { type: Type.STRING },
                      targetTranslation: { type: Type.STRING },
                    },
                    required: ["word", "targetTranslation"],
                  },
                },
                keyFormulasAndDefinitions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      term: { type: Type.STRING },
                      detail: { type: Type.STRING },
                    },
                    required: ["term", "detail"],
                  },
                },
                moralOrTheme: { type: Type.STRING },
                revisionSummary: { type: Type.STRING },
                practiceQuestions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      question: { type: Type.STRING },
                      answerHint: { type: Type.STRING },
                    },
                    required: ["question", "answerHint"],
                  },
                },
              },
              required: [
                "chapterTitle",
                "learningObjectives",
                "sections",
                "realLifeExamplesTitle",
                "realLifeExamplesBody",
                "keyFormulasAndDefinitions",
                "revisionSummary",
                "practiceQuestions",
              ],
            },
          },
        })
      );

      const parsed = extractAndParseAiJson<{ sections?: unknown[] }>(
        response.text
      );
      if (!parsed || !Array.isArray(parsed.sections) || parsed.sections.length === 0) {
        res.status(502).json({
          error: "Could not prepare written textbook chapter right now.",
        });
        return;
      }

      res.json({ chapter: parsed });
    } catch (err: unknown) {
      console.error("Textbook generation error:", err);
      const status = isTransientAiError(err) ? 503 : 500;
      const message = formatFriendlyAiError(
        err,
        "Failed to generate textbook chapter."
      );
      res.status(status).json({ error: message });
    }
  });

  app.post("/api/translate-lesson", aiRateLimiter, async (req, res) => {
    try {
      const {
        courseTitle,
        subjectTag,
        lessonTitle,
        lessonSummary,
        notesOverview,
        keyPoints,
        exampleTitle,
        exampleBody,
        quiz,
        targetLanguage,
        targetLanguageName,
        targetNativeName,
      } = req.body as {
        courseTitle?: string;
        subjectTag?: string;
        lessonTitle?: string;
        lessonSummary?: string;
        notesOverview?: string;
        keyPoints?: string[];
        exampleTitle?: string;
        exampleBody?: string;
        quiz?: Array<{
          id?: string;
          question?: string;
          options?: string[];
          correctIndex?: number;
          explanation?: string;
        }>;
        targetLanguage?: string;
        targetLanguageName?: string;
        targetNativeName?: string;
      };

      const cleanLessonTitle = sanitizeServerText(lessonTitle, 160);
      if (!cleanLessonTitle) {
        res.status(400).json({ error: "Lesson title is required." });
        return;
      }

      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error:
            "Lesson translation requires GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }

      const cleanLang = sanitizeServerText(targetLanguage, 16) || "en";
      const cleanLangName =
        sanitizeServerText(targetLanguageName, 60) || "English";
      const cleanNativeName =
        sanitizeServerText(targetNativeName, 60) || cleanLangName;

      const selectedLanguage = getSelectedLanguageLabel(
        cleanLang,
        cleanLangName,
        cleanNativeName
      );
      const strictRule = buildStrictLanguageRule(
        cleanLang,
        cleanLangName,
        cleanNativeName
      );
      const languageRule = buildLanguageInstruction(
        cleanLang,
        cleanLangName,
        cleanNativeName
      );
      const bilingualRule = buildBilingualTeacherRule(
        cleanLang,
        cleanLangName,
        cleanNativeName
      );

      const systemInstruction = [
        "You are translating and adapting a complete educational lesson into the student's newly selected language.",
        `Selected Language: ${selectedLanguage}`,
        strictRule,
        languageRule,
        bilingualRule,
        `Translate 100% of courseTitle, subjectTag, lessonTitle, lessonSummary, notes, blackboardSlides (with 1 interactive exercise slide using practicePrompt), quiz MCQs, AND textbookChapter strictly into ${selectedLanguage}. Do NOT output English sentences unless English is selected. Return ONLY valid JSON.`,
      ].join("\n");

      const sourcePayload = {
        courseTitle: sanitizeServerText(courseTitle, 140),
        subjectTag: sanitizeServerText(subjectTag, 80),
        lessonTitle: cleanLessonTitle,
        lessonSummary: sanitizeServerText(lessonSummary, 300),
        notesOverview: sanitizeServerText(notesOverview, 700),
        keyPoints: Array.isArray(keyPoints)
          ? keyPoints.slice(0, 5).map((p) => sanitizeServerText(p, 180))
          : [],
        exampleTitle: sanitizeServerText(exampleTitle, 120),
        exampleBody: sanitizeServerText(exampleBody, 500),
        quiz: Array.isArray(quiz)
          ? quiz.slice(0, 4).map((q) => ({
              id: sanitizeServerText(q?.id, 60),
              question: sanitizeServerText(q?.question, 220),
              options: Array.isArray(q?.options)
                ? q.options.slice(0, 4).map((o) => sanitizeServerText(o, 120))
                : [],
              correctIndex:
                typeof q?.correctIndex === "number" ? q.correctIndex : 0,
              explanation: sanitizeServerText(q?.explanation, 220),
            }))
          : [],
      };

      const response = await generateWithBackoff((modelName) =>
        ai.models.generateContent({
          model: modelName,
          contents: `Selected Language: ${selectedLanguage}\n${strictRule}\nAdapt this lesson completely into ${selectedLanguage} and return valid JSON with keys: courseTitle, subjectTag, lessonTitle, lessonSummary, notes, blackboardSlides, quiz, textbookChapter.\n\nSource:\n${JSON.stringify(
            sourcePayload
          )}`,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
          },
        })
      );

      const parsed = extractAndParseAiJson<{ lessonTitle?: string; notes?: unknown }>(
        response.text
      );
      if (!parsed || !parsed.lessonTitle || !parsed.notes) {
        res.status(502).json({
          error: "Could not translate lesson right now.",
        });
        return;
      }

      res.json({ bundle: parsed });
    } catch (err: unknown) {
      console.error("Translate lesson error:", err);
      const status = isTransientAiError(err) ? 503 : 500;
      const message = formatFriendlyAiError(
        err,
        "Failed to translate lesson."
      );
      res.status(status).json({ error: message });
    }
  });

  const TOPIC_IMAGE_CACHE = new Map<
    string,
    { ts: number; images: Array<{ url: string; caption: string }> }
  >();
  const TOPIC_IMAGE_TTL_MS = 30 * 60 * 1000;
  const VISUAL_KEYWORD_CACHE = new Map<string, { ts: number; keywords: string }>();

  // Unconditionally blocked across EVERY subject (NSFW, reproductive, explicit human body)
  const ALWAYS_BLOCKED_IMAGE_RE =
    /\b(reproductive|reproduction|pelvis|pelvic|vulva|vagina|vaginal|penis|penile|genital|genitalia|scrotum|testicle|testes|clitoris|phallus|pubic|uterus|uterine|ovary|ovaries|cervix|perineum|groin|nudity|nude|naked|nsfw|erotic|porn|pornography|fetish|sexual|sexuality|coitus|intercourse|breast|breasts|mammary|nipple|buttock|buttocks|anus|anal|rectum|prostate|fetus|embryo|placenta|gynecology|gynecological|urology|obstetric|circumcision|grays_anatomy|gray's_anatomy)\b/i;

  // Strictly blocked for ALL topics EXCEPT when user query or subject is explicitly Medical, Biology, or Anatomy
  const MEDICAL_ANATOMY_BLOCKED_RE =
    /\b(anatomy|anatomical|medical|medicine|organ|organs|surgery|surgical|clinical|pathology|pathological|cadaver|autopsy|corpse|skeleton|skeletal|dissection|radiograph|x-ray|ultrasound|lesion|wound|tumor|cancer|carcinoma|disease|syndrome|diagnosis|hospital|symptom|dermatology|cardiology|neurology|gastrointestinal|viscera|torso|abdomen|thorax|histology|obstetrics|patient|physician|human_body|human body|internal organ|endoscopy|biopsy|hemorrhage|fracture|vertebra|cranium|skull)\b/i;

  const EXPLICIT_BIO_MED_ANATOMY_RE =
    /\b(biology|biological|botany|zoology|medical|medicine|anatomy|anatomical|physiology|microbiology|genetics|cell\s*biology|photosynthesis|ecology|mbbs|nursing|pharmacy|healthcare|human\s*heart|human\s*brain|human\s*eye|human\s*body|digestive\s*system|respiratory\s*system|circulatory\s*system|nervous\s*system|skeletal\s*system|muscular\s*system|kidney|lungs|liver|stomach|blood\s*circulation|neuron|mitosis|meiosis|dna|chloroplast)\b|بائیولوجی|حیاتیات|نباتات|تشریح|میڈیکل|طب|انسانی\s*جسم|دل\s*اور\s*خون|پھیپھڑے|گردے/i;

  function isMedicalBioAnatomyContext(text: string): boolean {
    return EXPLICIT_BIO_MED_ANATOMY_RE.test(text);
  }

  // Note: NEVER use /g flag with .test() to avoid stateful lastIndex bugs
  const URDU_ROMAN_TOKEN_MAP: Array<[RegExp, string]> = [
    [/\b(cone|nok)\b|کون|نوک/i, "henna mehndi cone"],
    [/\b(mehndi|mehendi|henna|tikki|mandala|arabic\s*bel)\b|مہندی|حنا|منڈالا/i, "mehndi henna"],
    [/\b(bridal|dulhan|shadi)\b|دلہن|شادی/i, "bridal henna mehndi"],
    [/\b(eyeshadow|eye\s*makeup|eyeliner|mascara|kajal)\b|آئی\s*میک\s*اپ/i, "eyeshadow cosmetic makeup"],
    [/\b(lipstick|lip\s*gloss|lip\s*liner)\b|لپ\s*اسٹک/i, "lipstick cosmetics"],
    [/\b(foundation|base|primer|concealer|contour|blush|highlighter)\b|فاؤنڈیشن|بیس/i, "cosmetic makeup brush"],
    [/\b(makeup|parlor|parlour|shringar|beautician|cosmetic|facial|ctm|cleansing)\b|میک\s*اپ|پارلر|بیوٹی|فیشل/i, "cosmetics makeup"],
    [/\b(salon|hairstyle|haircut|hair\s*spa|manicure|pedicure)\b|بال|ہیئر|سلون/i, "hairdresser hair salon"],
    [/\b(silai|sewing|tailor|tailoring|stitching|stitch|kurti|kameez|shalwar|kapra|pattern\s*cutting)\b|سلائی|درزی|کٹنگ|کپڑا/i, "sewing machine tailoring"],
    [/\b(kadhai|embroidery)\b|کڑھائی/i, "embroidery needlework"],
    [/\b(cooking|baking|pakwan|recipe|kitchen|khana|masala|biryani|cake)\b|کھانا|کوکنگ|بیکنگ|باورچی/i, "cooking kitchen"],
    [/\b(keyboard)\b|کی\s*بورڈ/i, "computer keyboard"],
    [/\b(mouse|cursor)\b|ماؤس/i, "computer mouse"],
    [/\b(cpu|processor|motherboard|ram|memory|hard\s*disk|ssd)\b/i, "microprocessor computer hardware"],
    [/\b(monitor|screen|laptop|desktop|computer)\b|کمپیوٹر|لیپ\s*ٹاپ/i, "computer desktop"],
    [/\b(python|javascript|typescript|html|css|coding|programming|algorithm|software|database|loop|variable|web\s*development)\b|کوڈنگ|پروگرامنگ/i, "computer programming"],
    [/\b(freelancing|fiverr|upwork|graphic\s*design|photoshop|canva)\b|فری\s*لانسنگ|گرافک/i, "graphic design computer"],
    [/\b(ms\s*word|ms\s*excel|powerpoint|spreadsheet|typing)\b|ٹائپنگ/i, "spreadsheet computer"],
    [/\b(circuit|battery|voltage|current|ampere|resistor|bulb|switch|bijli)\b|بجلی|سرکٹ|بلب/i, "electrical circuit"],
    [/\b(magnet|magnetic|compass|electromagnet)\b|مقناطیس/i, "magnet physics"],
    [/\b(prism|optics|refraction|reflection|lens|mirror|light\s*wave)\b|روشنی|منشور/i, "optical prism"],
    [/\b(physics|newton|force|motion|gravity|acceleration|momentum|velocity|energy|quwat|harakat)\b|فزکس|قوت|حرکت/i, "physics experiment"],
    [/\b(periodic\s*table|atom|molecule|electron|proton|chemistry|acid|base|reaction|titration|kimiya|tezab)\b|کیمسٹری|ایٹم|تیزاب/i, "chemistry laboratory"],
    [/\b(photosynthesis|chlorophyll|leaf|leaves|plant|botany|stomata|pauda|poda)\b|پودا|پودے|پتا/i, "photosynthesis leaf"],
    [/\b(microscope|cell|mitosis|dna|bacteria|biology|khaliya)\b|بائیولوجی|خلیہ|خوردبین/i, "optical microscope"],
    [/\b(heart|cardiac|blood\s*circulation|dil)\b|دل/i, "human heart"],
    [/\b(brain|neuron|nervous\s*system|dimagh)\b|دماغ/i, "human brain"],
    [/\b(triangle|pythagoras|geometry|angle|circle|polygon|ruler|compass|trigonometry)\b|مثلث|زاویہ|جیومیٹری/i, "geometry triangle"],
    [/\b(algebra|equation|fraction|calculus|graph|matrix|mathematics|math|riyazi|hisab)\b|ریاضی|حساب|الجبر|کسور/i, "mathematics equations"],
    [/\b(solar\s*system|planet|earth|moon|sun|astronomy|galaxy)\b|نظام\s*شمسی|زمین|چاند/i, "solar system"],
    [/\b(button\s*button|richard\s*matheson|short\s*story|novel|poetry|poem|nazam|literature|essay|letter|grammar|sentence|tense|noun|verb)\b|انگریزی|اردو|شاعری|نظم|کہانی|کتاب|گرامر/i, "literature library book"],
    [/\b(tajweed|quran|islamiat|islamic\s*studies|history|pakistan\s*studies|geography|civics|law|constitution)\b|قرآن|تجوید|تاریخ|جغرافیہ|قانون/i, "library books"],
  ];

  const VISUAL_STOPWORDS = new Set([
    "cone", "tip", "tips", "organ", "body", "part", "parts", "step", "steps",
    "lesson", "lessons", "chapter", "chapters", "unit", "units", "class",
    "first", "second", "year", "guide", "overview", "practical", "exercise",
    "exercises", "example", "examples", "introduction", "intro", "basics",
    "basic", "complete", "easy", "simple", "learn", "learning", "course",
    "module", "how", "what", "why", "with", "from", "into", "about", "your",
    "this", "that", "these", "those", "using", "make", "making", "clean",
    "cleaning", "prepare", "preparing", "practice", "practicing",
    // Secondary generic descriptors that shouldn't bypass anchor matching
    "hand", "hands", "design", "art", "craft", "study", "school", "work",
    // Roman Urdu grammar & filler words that must never hit Wikipedia
    "ka", "ki", "ke", "ko", "se", "par", "pe", "mein", "main", "aur", "ya",
    "hai", "hain", "tha", "the", "thi", "kya", "kaise", "kyun", "kab", "kahan",
    "tarika", "tareeqa", "tariqa", "banane", "banana", "karne", "karna", "lagane",
    "lagana", "saaf", "seekhne", "seekhna", "samajhne", "samajhna", "dekhne",
    "dekhein", "khud", "karke", "pehla", "pehle", "doosra", "teesra", "chautha",
    "qadam", "marhala", "sab", "aik", "ek", "wala", "wali", "wale", "zaroori",
    "achha", "accha", "behtar", "asani", "aasan", "asan", "mukammal", "buniyaadi",
    "buniyadi", "rozana", "mashq", "amal", "amli", "haath", "hath", "chehra",
    "nok", "kaam", "cheez", "cheezein", "istimal", "istemaal", "shuru",
  ]);

  function normalizeVisualSearchQuery(
    rawQuery: string,
    rawSubject: string,
    fallbackContext = ""
  ): string {
    const cleanText = (val: string) =>
      val
        .replace(/[^\p{L}\p{N}\s-]/gu, " ")
        .replace(/\s+/g, " ")
        .trim();

    const primary = cleanText(rawQuery);
    const secondary = cleanText(`${rawSubject} ${fallbackContext}`);

    // 1. Check specific step/query text FIRST so step-level topics win
    for (const [pattern, mapped] of URDU_ROMAN_TOKEN_MAP) {
      if (pattern.test(primary)) {
        return mapped;
      }
    }

    // 2. Check clean English nouns directly present in the primary query
    const primaryAsciiWords = primary
      .split(/\s+/)
      .filter(
        (w) =>
          /^[a-zA-Z]{3,}$/.test(w) && !VISUAL_STOPWORDS.has(w.toLowerCase())
      )
      .slice(0, 4);

    if (primaryAsciiWords.length >= 1) {
      return primaryAsciiWords.join(" ");
    }

    // 3. Fall back to subject / lesson context mapping
    for (const [pattern, mapped] of URDU_ROMAN_TOKEN_MAP) {
      if (pattern.test(secondary)) {
        return mapped;
      }
    }

    const fallbackAsciiWords = secondary
      .split(/\s+/)
      .filter(
        (w) =>
          /^[a-zA-Z]{3,}$/.test(w) && !VISUAL_STOPWORDS.has(w.toLowerCase())
      )
      .slice(0, 4);

    if (fallbackAsciiWords.length >= 1) {
      return fallbackAsciiWords.join(" ");
    }

    return "classroom study books";
  }

  async function translateItemsToEnglishVisualKeywords(
    lessonTitle: string,
    subjectTag: string,
    items: Array<{ id: string; text: string }>
  ): Promise<Record<string, string>> {
    const resolved: Record<string, string> = {};
    const pendingForAi: Array<{ id: string; text: string; cacheKey: string }> = [];

    for (const item of items) {
      const ruleResult = normalizeVisualSearchQuery(
        item.text,
        subjectTag,
        lessonTitle
      );
      const cacheKey = `${lessonTitle}::${subjectTag}::${item.text}`.toLowerCase();
      const cached = VISUAL_KEYWORD_CACHE.get(cacheKey);
      if (cached && Date.now() - cached.ts < TOPIC_IMAGE_TTL_MS * 2) {
        resolved[item.id] = cached.keywords;
        continue;
      }

      const hasNonAscii = /[^\x00-\x7F]/.test(item.text);
      const isGenericFallback = ruleResult === "classroom study books";
      if (hasNonAscii || isGenericFallback || items.length > 1) {
        pendingForAi.push({ id: item.id, text: item.text, cacheKey });
      }
      resolved[item.id] = ruleResult;
    }

    const ai = getAiClient();
    if (!ai || pendingForAi.length === 0) {
      return resolved;
    }

    try {
      const promptItems = pendingForAi.map((p, idx) => `${idx + 1}. [${p.id}] ${p.text}`).join("\n");

      const aiPromise = ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          `Lesson Context: "${lessonTitle}" (Subject: "${subjectTag || "General"}")`,
          "Convert each numbered educational item below (which may be in Urdu, Roman Urdu, Hindi, Punjabi, Arabic, or English) into 2 to 3 exact, literal English Wikimedia search keywords matching the concrete physical subject, tool, object, or educational concept described.",
          "Rules:",
          "- For Mehndi/Henna steps, output phrases like 'Mehndi henna', 'Henna cone', 'Bridal mehndi'.",
          "- For Computer steps, output exact device/concept phrases like 'Personal computer', 'Computer CPU', 'Computer keyboard', 'Computer mouse', 'Random access memory'.",
          "- NEVER output vague words like 'cone', 'tip', 'organ', 'body', 'step', 'lesson', 'overview', or 'exercise' alone.",
          "- Return strictly valid JSON object mapping each id to its short English search string (2-3 words).",
          promptItems,
        ].join("\n"),
        config: {
          responseMimeType: "application/json",
        },
      });

      const response = await Promise.race([
        aiPromise,
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("KW_TIMEOUT")), 2400)
        ),
      ]);

      const parsed = extractAndParseAiJson<Record<string, unknown>>(
        response.text ?? ""
      );
      if (parsed && typeof parsed === "object") {
        for (const item of pendingForAi) {
          const val = parsed[item.id];
          if (typeof val === "string") {
            const cleanEng = val
              .replace(/[^a-zA-Z0-9\s-]/g, " ")
              .replace(/\s+/g, " ")
              .trim()
              .slice(0, 60);
            if (cleanEng.length >= 3 && !ALWAYS_BLOCKED_IMAGE_RE.test(cleanEng)) {
              resolved[item.id] = cleanEng;
              if (VISUAL_KEYWORD_CACHE.size > 300) {
                const firstKey = VISUAL_KEYWORD_CACHE.keys().next().value;
                if (firstKey) VISUAL_KEYWORD_CACHE.delete(firstKey);
              }
              VISUAL_KEYWORD_CACHE.set(item.cacheKey, {
                ts: Date.now(),
                keywords: cleanEng,
              });
            }
          }
        }
      }
    } catch {
      // Gracefully keep instant rule-based English keywords
    }

    return resolved;
  }

  function isWikimediaCdnUrl(url: string): boolean {
    return (
      url.startsWith("https://upload.wikimedia.org/") ||
      url.startsWith("https://thumb.wikimedia.org/")
    );
  }

  function isSafeWikimediaResult(
    url: string,
    title: string,
    categories: Array<{ title?: string }>,
    allowMedicalAnatomy: boolean,
    width?: number,
    height?: number
  ): boolean {
    if (!isWikimediaCdnUrl(url)) return false;
    if (typeof width === "number" && width < 200) return false;
    if (typeof height === "number" && height < 140) return false;

    const decodedUrl = (() => {
      try {
        return decodeURIComponent(url);
      } catch {
        return url;
      }
    })();

    const categoryText = categories.map((c) => c?.title ?? "").join(" ");
    const inspectText = `${title} ${decodedUrl} ${categoryText}`
      .replace(/[_-]+/g, " ")
      .toLowerCase();

    if (
      /\.(svg|tif|tiff|ogg|ogv|webm|pdf)(?:\?|$)/i.test(url) ||
      /(commons-logo|wiki-logo|ambox|crystal clear|question book|padlock|flag of|coat of arms|emblem of|disambig|stub|icon|wikidata|portal-|half adder|\.svg\.)/i.test(
        inspectText
      ) ||
      /\b(list of|disambiguation|logo|flag of)\b/i.test(title)
    ) {
      return false;
    }

    // Never allow explicit / reproductive / NSFW images even in Medical/Biology
    if (ALWAYS_BLOCKED_IMAGE_RE.test(inspectText)) {
      return false;
    }

    // Block all medical & human anatomy results UNLESS explicitly Medical, Biology, or Anatomy
    if (!allowMedicalAnatomy && MEDICAL_ANATOMY_BLOCKED_RE.test(inspectText)) {
      return false;
    }

    return true;
  }

  function isTopicRelevantResult(
    searchTerm: string,
    title: string,
    url: string,
    categories: Array<{ title?: string }>
  ): boolean {
    const keywords = searchTerm
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !VISUAL_STOPWORDS.has(w));
    if (keywords.length === 0) return true;

    const decodedUrl = (() => {
      try {
        return decodeURIComponent(url);
      } catch {
        return url;
      }
    })();
    const inspect = `${title} ${decodedUrl} ${categories
      .map((c) => c?.title ?? "")
      .join(" ")}`
      .replace(/[_-]+/g, " ")
      .toLowerCase();

    return keywords.some((kw) => inspect.includes(kw));
  }

  async function searchCommonsSafeImages(
    searchTerm: string,
    allowMedicalAnatomy: boolean,
    limit = 3
  ): Promise<Array<{ url: string; caption: string }>> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3200);
    try {
      const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
        `${searchTerm} filetype:bitmap`
      )}&gsrnamespace=6&gsrlimit=12&prop=imageinfo|categories&cllimit=25&iiprop=url|size&iiurlwidth=640&format=json&origin=*`;

      const resp = await fetch(apiUrl, {
        signal: controller.signal,
        headers: {
          "User-Agent": "FreeEducationalComplexAI/1.0 (Educational Study App)",
        },
      });
      clearTimeout(timeout);
      if (!resp.ok) return [];

      const data = (await resp.json()) as {
        query?: {
          pages?: Record<
            string,
            {
              index?: number;
              title?: string;
              categories?: Array<{ title?: string }>;
              imageinfo?: Array<{
                thumburl?: string;
                url?: string;
                thumbwidth?: number;
                thumbheight?: number;
                width?: number;
                height?: number;
              }>;
            }
          >;
        };
      };

      const pages = Object.values(data.query?.pages ?? {}).sort(
        (a, b) => (a.index ?? 99) - (b.index ?? 99)
      );

      const results: Array<{ url: string; caption: string }> = [];
      for (const page of pages) {
        const info = page.imageinfo?.[0];
        const src = info?.thumburl || info?.url;
        const w = info?.thumbwidth ?? info?.width;
        const h = info?.thumbheight ?? info?.height;
        const title = (page.title ?? "").replace(/^File:/i, "").replace(/\.[^.]+$/, "");
        const categories = Array.isArray(page.categories) ? page.categories : [];
        if (
          src &&
          isSafeWikimediaResult(src, title, categories, allowMedicalAnatomy, w, h) &&
          isTopicRelevantResult(searchTerm, title, src, categories)
        ) {
          results.push({
            url: src,
            caption: sanitizeServerText(title.replace(/[_-]+/g, " "), 60),
          });
        }
        if (results.length >= limit) break;
      }
      return results;
    } catch {
      return [];
    } finally {
      clearTimeout(timeout);
    }
  }

  async function searchSafeWikimediaImages(
    searchTerm: string,
    allowMedicalAnatomy: boolean,
    limit = 3
  ): Promise<Array<{ url: string; caption: string }>> {
    const cacheKey = `v6:${allowMedicalAnatomy ? "medbio" : "safe"}:${searchTerm.toLowerCase()}`;
    const cached = TOPIC_IMAGE_CACHE.get(cacheKey);
    if (cached && Date.now() - cached.ts < TOPIC_IMAGE_TTL_MS) {
      return cached.images.slice(0, limit);
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3200);

    try {
      const apiUrl = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
        searchTerm
      )}&gsrnamespace=0&gsrlimit=12&prop=pageimages|categories&cllimit=30&piprop=thumbnail&pithumbsize=640&format=json&origin=*`;

      const resp = await fetch(apiUrl, {
        signal: controller.signal,
        headers: {
          "User-Agent": "FreeEducationalComplexAI/1.0 (Educational Study App)",
        },
      });
      clearTimeout(timeout);

      const images: Array<{ url: string; caption: string }> = [];
      const seenUrls = new Set<string>();

      if (resp.ok) {
        const data = (await resp.json()) as {
          query?: {
            pages?: Record<
              string,
              {
                index?: number;
                title?: string;
                categories?: Array<{ title?: string }>;
                thumbnail?: { source?: string; width?: number; height?: number };
              }
            >;
          };
        };

        const pages = Object.values(data.query?.pages ?? {}).sort(
          (a, b) => (a.index ?? 99) - (b.index ?? 99)
        );

        for (const page of pages) {
          const src = page.thumbnail?.source;
          const title = page.title ?? "";
          const categories = Array.isArray(page.categories) ? page.categories : [];
          if (
            src &&
            !seenUrls.has(src) &&
            isSafeWikimediaResult(
              src,
              title,
              categories,
              allowMedicalAnatomy,
              page.thumbnail?.width,
              page.thumbnail?.height
            ) &&
            isTopicRelevantResult(searchTerm, title, src, categories)
          ) {
            seenUrls.add(src);
            images.push({
              url: src,
              caption: sanitizeServerText(title, 60),
            });
          }
          if (images.length >= Math.max(limit, 4)) break;
        }
      }

      // Supplement with Wikimedia Commons bitmap photos when Wikipedia returns < 2 photos
      if (images.length < 2) {
        const commonsPhotos = await searchCommonsSafeImages(
          searchTerm,
          allowMedicalAnatomy,
          Math.max(limit, 4)
        );
        for (const item of commonsPhotos) {
          if (!seenUrls.has(item.url)) {
            seenUrls.add(item.url);
            images.push(item);
          }
          if (images.length >= Math.max(limit, 4)) break;
        }
      }

      if (TOPIC_IMAGE_CACHE.size > 250) {
        const firstKey = TOPIC_IMAGE_CACHE.keys().next().value;
        if (firstKey) TOPIC_IMAGE_CACHE.delete(firstKey);
      }
      TOPIC_IMAGE_CACHE.set(cacheKey, { ts: Date.now(), images });
      return images.slice(0, limit);
    } catch {
      return [];
    } finally {
      clearTimeout(timeout);
    }
  }

  app.get("/api/topic-images", async (req, res) => {
    try {
      const rawTopic = sanitizeServerText(req.query.q, 140);
      const rawSubject = sanitizeServerText(req.query.subject, 80);
      if (!rawTopic && !rawSubject) {
        res.json({ images: [] });
        return;
      }

      const allowMedicalAnatomy = isMedicalBioAnatomyContext(
        `${rawTopic} ${rawSubject}`
      );
      const translatedMap = await translateItemsToEnglishVisualKeywords(
        rawTopic,
        rawSubject,
        [{ id: "topic", text: rawTopic || rawSubject }]
      );
      const searchTerm = translatedMap.topic || normalizeVisualSearchQuery(rawTopic, rawSubject);
      const images = await searchSafeWikimediaImages(
        searchTerm,
        allowMedicalAnatomy,
        3
      );
      res.json({ images, query: searchTerm });
    } catch {
      res.json({ images: [] });
    }
  });

  app.post("/api/step-images", async (req, res) => {
    try {
      const { lessonTitle, subjectTag, items } = req.body as {
        lessonTitle?: string;
        subjectTag?: string;
        items?: Array<{ id?: string; text?: string }>;
      };

      const cleanTitle = sanitizeServerText(lessonTitle, 140);
      const cleanSubject = sanitizeServerText(subjectTag, 80);
      const cleanItems = Array.isArray(items)
        ? items
            .slice(0, 12)
            .map((item, idx) => ({
              id: sanitizeServerText(item?.id, 40) || `item-${idx}`,
              text: sanitizeServerText(item?.text, 220),
            }))
            .filter((item) => item.text.length > 0)
        : [];

      if (cleanItems.length === 0) {
        res.json({ imagesById: {} });
        return;
      }

      const combinedContext = `${cleanTitle} ${cleanSubject} ${cleanItems
        .map((i) => i.text)
        .join(" ")}`;
      const allowMedicalAnatomy = isMedicalBioAnatomyContext(combinedContext);

      const keywordMap = await translateItemsToEnglishVisualKeywords(
        cleanTitle,
        cleanSubject,
        cleanItems
      );

      // Deduplicate identical Wikimedia queries within the same batch
      const uniqueQueries = Array.from(new Set(Object.values(keywordMap)));
      const queryResults = new Map<string, Array<{ url: string; caption: string }>>();

      await Promise.all(
        uniqueQueries.map(async (q) => {
          const found = await searchSafeWikimediaImages(q, allowMedicalAnatomy, 4);
          queryResults.set(q, found);
        })
      );

      const usedUrls = new Set<string>();
      const imagesById: Record<
        string,
        { url: string; caption: string; query: string } | null
      > = {};

      for (const item of cleanItems) {
        const kw = keywordMap[item.id] ?? "classroom study books";
        const candidates = queryResults.get(kw) ?? [];
        const uniqueCandidate =
          candidates.find((c) => !usedUrls.has(c.url)) ?? candidates[0] ?? null;

        if (uniqueCandidate) {
          usedUrls.add(uniqueCandidate.url);
          imagesById[item.id] = {
            url: uniqueCandidate.url,
            caption: uniqueCandidate.caption,
            query: kw,
          };
        } else {
          imagesById[item.id] = null;
        }
      }

      res.json({ imagesById });
    } catch {
      res.json({ imagesById: {} });
    }
  });

  // --- Persistent Joined Users Store & Stealth Admin Authentication ---
  const DATA_DIR = path.resolve(__dirname, ".data");
  const ADMIN_SESSION_SECRET =
    (process.env.ADMIN_SESSION_SECRET ?? "").trim() ||
    crypto.randomBytes(32).toString("hex");
  const ADMIN_TOKEN_TTL_MS = 2 * 60 * 60 * 1000;
  const MAX_STORED_USERS = 2000;

  interface JoinedUserRecord {
    id: string;
    visitorId: string;
    name: string;
    avatar: string;
    language: string;
    joinedAt: string;
    lastSeenAt: string;
  }

  interface StoredAdminCred {
    saltHex: string;
    hashHex: string;
    createdAt: string;
  }

  function resolveDataFilePath(fileName: string): string {
    const clean = path.basename(fileName);
    const resolved = path.resolve(DATA_DIR, clean);
    if (!resolved.startsWith(DATA_DIR + path.sep)) {
      throw new Error("Invalid storage path");
    }
    return resolved;
  }

  async function readJsonSafe<T>(fileName: string, fallback: T): Promise<T> {
    try {
      const target = resolveDataFilePath(fileName);
      const raw = await fs.readFile(target, "utf8");
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }

  async function writeJsonAtomic(fileName: string, data: unknown): Promise<void> {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const target = resolveDataFilePath(fileName);
    const tmp = `${target}.${crypto.randomBytes(6).toString("hex")}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(data, null, 2), {
      encoding: "utf8",
      mode: 0o600,
    });
    await fs.rename(tmp, target);
  }

  function getConfiguredAdminCodes(): string[] {
    const raw = (process.env.ADMIN_MASTER_CODE ?? "").trim();
    if (!raw || raw.startsWith("MY_")) return [];
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length >= 4);
  }

  function safeEqualDigest(a: string, b: string): boolean {
    const da = crypto.createHash("sha256").update(a, "utf8").digest();
    const db = crypto.createHash("sha256").update(b, "utf8").digest();
    return crypto.timingSafeEqual(da, db);
  }

  function hashAdminPasscode(passcode: string, saltHex: string): string {
    return crypto.scryptSync(passcode, saltHex, 64).toString("hex");
  }

  function issueAdminBearerToken(): { token: string; expiresAt: number } {
    const now = Date.now();
    const exp = now + ADMIN_TOKEN_TTL_MS;
    const payload = Buffer.from(
      JSON.stringify({ role: "admin", iat: now, exp }),
      "utf8"
    ).toString("base64url");
    const sig = crypto
      .createHmac("sha256", ADMIN_SESSION_SECRET)
      .update(payload)
      .digest("base64url");
    return { token: `${payload}.${sig}`, expiresAt: exp };
  }

  function verifyAdminBearerToken(authHeader: unknown): boolean {
    if (typeof authHeader !== "string" || !authHeader.startsWith("Bearer ")) {
      return false;
    }
    const token = authHeader.slice(7).trim();
    const dotIdx = token.indexOf(".");
    if (dotIdx <= 0) return false;
    const payloadB64 = token.slice(0, dotIdx);
    const sigB64 = token.slice(dotIdx + 1);
    if (!payloadB64 || !sigB64) return false;

    const expectedSig = crypto
      .createHmac("sha256", ADMIN_SESSION_SECRET)
      .update(payloadB64)
      .digest("base64url");

    const sigBuf = Buffer.from(sigB64, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");
    if (sigBuf.length !== expectedBuf.length) return false;
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

    try {
      const parsed = JSON.parse(
        Buffer.from(payloadB64, "base64url").toString("utf8")
      ) as { role?: string; exp?: number };
      return (
        parsed.role === "admin" &&
        typeof parsed.exp === "number" &&
        parsed.exp > Date.now()
      );
    } catch {
      return false;
    }
  }

  function requireAdminBearer(
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ): void {
    if (!verifyAdminBearerToken(req.headers.authorization)) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    next();
  }

  const adminAuthRateMap = new Map<string, number[]>();
  function adminAuthRateLimiter(
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ): void {
    const ip = getClientIp(req);
    const now = Date.now();
    const windowMs = 15 * 60_000;
    const cutoff = now - windowMs;
    const hits = (adminAuthRateMap.get(ip) ?? []).filter((ts) => ts > cutoff);
    if (hits.length >= 10) {
      const retrySec = Math.max(1, Math.ceil((hits[0] + windowMs - now) / 1000));
      res.setHeader("Retry-After", String(retrySec));
      res.status(429).json({
        error: `Too many passcode attempts. Try again in ${retrySec}s.`,
      });
      return;
    }
    hits.push(now);
    adminAuthRateMap.set(ip, hits);
    next();
  }

  function sanitizeUserAvatarInput(raw: unknown): string {
    if (typeof raw !== "string") return "";
    const trimmed = raw.trim();
    if (!trimmed) return "";
    if (/^preset:[a-z0-9-]{1,24}$/i.test(trimmed)) {
      return trimmed.toLowerCase();
    }
    if (
      /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]{16,120000}$/.test(
        trimmed
      )
    ) {
      return trimmed;
    }
    return "";
  }

  app.post("/api/users/join", aiRateLimiter, async (req, res) => {
    try {
      const { visitorId, name, avatar, language } = req.body as {
        visitorId?: string;
        name?: string;
        avatar?: string;
        language?: string;
      };

      const cleanVisitorId =
        typeof visitorId === "string" && /^[a-zA-Z0-9_-]{8,64}$/.test(visitorId)
          ? visitorId
          : `v-${crypto.randomBytes(8).toString("hex")}`;

      const cleanName = sanitizeServerText(name, 80) || "Guest Student";
      const cleanAvatar = sanitizeUserAvatarInput(avatar);
      const cleanLang = sanitizeServerText(language, 16) || "en";
      const nowIso = new Date().toISOString();

      const existing = await readJsonSafe<JoinedUserRecord[]>("users.json", []);
      const list = Array.isArray(existing) ? existing : [];
      const idx = list.findIndex((u) => u && u.visitorId === cleanVisitorId);

      let savedRecord: JoinedUserRecord;
      if (idx >= 0) {
        savedRecord = {
          ...list[idx],
          name: cleanName,
          avatar: cleanAvatar || list[idx].avatar,
          language: cleanLang,
          lastSeenAt: nowIso,
        };
        list[idx] = savedRecord;
      } else {
        savedRecord = {
          id: `usr-${crypto.randomBytes(6).toString("hex")}`,
          visitorId: cleanVisitorId,
          name: cleanName,
          avatar: cleanAvatar,
          language: cleanLang,
          joinedAt: nowIso,
          lastSeenAt: nowIso,
        };
        list.unshift(savedRecord);
      }

      await writeJsonAtomic("users.json", list.slice(0, MAX_STORED_USERS));
      res.json({
        ok: true,
        user: {
          visitorId: savedRecord.visitorId,
          name: savedRecord.name,
          avatar: savedRecord.avatar,
          language: savedRecord.language,
          joinedAt: savedRecord.joinedAt,
        },
      });
    } catch (err) {
      console.error("User join save error:", err);
      res.status(500).json({ error: "Could not record join info." });
    }
  });

  app.get("/api/admin/status", async (_req, res) => {
    const envCodes = getConfiguredAdminCodes();
    if (envCodes.length > 0) {
      res.json({ configured: true, needsSetup: false });
      return;
    }
    const stored = await readJsonSafe<StoredAdminCred | null>(
      "admin-cred.json",
      null
    );
    const hasCred = Boolean(stored && stored.saltHex && stored.hashHex);
    res.json({ configured: hasCred, needsSetup: !hasCred });
  });

  app.post("/api/admin/bootstrap", adminAuthRateLimiter, async (req, res) => {
    try {
      const envCodes = getConfiguredAdminCodes();
      if (envCodes.length > 0) {
        res.status(409).json({
          error: "Master admin code is already configured in server secrets.",
        });
        return;
      }
      const existing = await readJsonSafe<StoredAdminCred | null>(
        "admin-cred.json",
        null
      );
      if (existing && existing.hashHex) {
        res.status(409).json({
          error: "Master admin code has already been claimed.",
        });
        return;
      }

      const rawCode =
        typeof (req.body as { passcode?: unknown })?.passcode === "string"
          ? ((req.body as { passcode: string }).passcode ?? "").trim()
          : "";

      if (rawCode.length < 6 || rawCode.length > 100) {
        res.status(400).json({
          error: "Master code must be between 6 and 100 characters.",
        });
        return;
      }

      const saltHex = crypto.randomBytes(16).toString("hex");
      const hashHex = hashAdminPasscode(rawCode, saltHex);
      await writeJsonAtomic("admin-cred.json", {
        saltHex,
        hashHex,
        createdAt: new Date().toISOString(),
      } satisfies StoredAdminCred);

      const session = issueAdminBearerToken();
      res.json({ ok: true, token: session.token, expiresAt: session.expiresAt });
    } catch (err) {
      console.error("Admin bootstrap error:", err);
      res.status(500).json({ error: "Failed to configure admin access." });
    }
  });

  app.post("/api/admin/verify", adminAuthRateLimiter, async (req, res) => {
    try {
      const rawCode =
        typeof (req.body as { passcode?: unknown })?.passcode === "string"
          ? ((req.body as { passcode: string }).passcode ?? "").trim()
          : "";

      if (!rawCode || rawCode.length > 120) {
        res.status(401).json({ error: "Invalid passcode." });
        return;
      }

      const envCodes = getConfiguredAdminCodes();
      let verified = false;

      if (envCodes.length > 0) {
        for (const candidate of envCodes) {
          if (safeEqualDigest(rawCode, candidate)) {
            verified = true;
          }
        }
      } else {
        const stored = await readJsonSafe<StoredAdminCred | null>(
          "admin-cred.json",
          null
        );
        if (!stored || !stored.saltHex || !stored.hashHex) {
          res.status(409).json({
            error: "Admin access is not set up yet.",
            needsSetup: true,
          });
          return;
        }
        const derivedHex = hashAdminPasscode(rawCode, stored.saltHex);
        const derivedBuf = Buffer.from(derivedHex, "hex");
        const storedBuf = Buffer.from(stored.hashHex, "hex");
        if (
          derivedBuf.length === storedBuf.length &&
          crypto.timingSafeEqual(derivedBuf, storedBuf)
        ) {
          verified = true;
        }
      }

      if (!verified) {
        res.status(401).json({ error: "Incorrect Master Admin Code." });
        return;
      }

      const session = issueAdminBearerToken();
      res.json({ ok: true, token: session.token, expiresAt: session.expiresAt });
    } catch (err) {
      console.error("Admin verify error:", err);
      res.status(500).json({ error: "Could not verify passcode." });
    }
  });

  app.get("/api/admin/users", requireAdminBearer, async (_req, res) => {
    try {
      const list = await readJsonSafe<JoinedUserRecord[]>("users.json", []);
      const sorted = (Array.isArray(list) ? list : [])
        .filter((u) => u && typeof u.id === "string")
        .sort(
          (a, b) =>
            new Date(b.joinedAt || 0).getTime() -
            new Date(a.joinedAt || 0).getTime()
        )
        .map((u) => ({
          id: u.id,
          name: u.name,
          avatar: u.avatar,
          language: u.language,
          joinedAt: u.joinedAt,
          lastSeenAt: u.lastSeenAt,
        }));
      res.json({ users: sorted, total: sorted.length });
    } catch (err) {
      console.error("Admin users list error:", err);
      res.status(500).json({ error: "Failed to load joined users." });
    }
  });

  app.delete("/api/admin/users/:id", requireAdminBearer, async (req, res) => {
    try {
      const targetId = sanitizeServerText(req.params.id, 60);
      if (!targetId) {
        res.status(400).json({ error: "Invalid user id." });
        return;
      }
      const list = await readJsonSafe<JoinedUserRecord[]>("users.json", []);
      const filtered = (Array.isArray(list) ? list : []).filter(
        (u) => u && u.id !== targetId
      );
      await writeJsonAtomic("users.json", filtered);
      res.json({ ok: true, total: filtered.length });
    } catch (err) {
      console.error("Admin user delete error:", err);
      res.status(500).json({ error: "Failed to remove user." });
    }
  });

  // Ensure /api/* routes always return valid JSON (never HTML or raw text 404s)
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found." });
  });

  app.use(
    (
      err: unknown,
      req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (req.path.startsWith("/api")) {
        console.error("API middleware error:", err);
        res.status(400).json({
          error: "Invalid request or temporary connection issue. Please try again.",
        });
        return;
      }
      next(err);
    }
  );

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { server: httpServer },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(
      `Jatt Free Education AI server listening on http://0.0.0.0:${PORT}`
    );
  });
}

startServer();
