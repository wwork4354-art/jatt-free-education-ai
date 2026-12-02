import express from "express";
import http from "http";
import path from "path";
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
  models = ["gemini-2.5-flash", "gemini-4-hydrogen", "gemini-3.1-flash-lite"]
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
        setTimeout(() => reject(new Error("PRIMARY_TIMEOUT")), 12_000)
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

function buildLanguageInstruction(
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
    return "PURE ENGLISH MODE: Teach and write EVERY heading, paragraph, summary, example, Q&A, vocabulary item, blackboard step, and quiz purely in clear, academic English. Do NOT mix Urdu/Hindi translations.";
  }
  const targetDesc =
    language === "ur"
      ? "Urdu script (اردو)"
      : language === "roman"
        ? "Roman Urdu (everyday Urdu in English letters + standard English terms)"
        : `${languageName || language} (${nativeLanguageName || languageName || language})`;

  return `TEACHER-STYLE BILINGUAL CLASSROOM MODE (${targetDesc}): Teach like a real Pakistani/South Asian classroom teacher ('Sir pehle English parhate hain, phir apni zuban mein samjhate hain'). For textbook sections, translation passages, short Q&A, and blackboard steps, provide the original English sentence/paragraph first (englishText / english / questionEnglish / englishLine) AND immediately provide a clear explanation & translation in ${targetDesc}. Write all quizzes and exercises in ${targetDesc}.`;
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

      const languageRule = buildLanguageInstruction(
        cleanLang,
        cleanLangName,
        cleanNativeLangName
      );

      const systemInstruction = [
        "You are Pocket Ustad, a warm, patient, encouraging 24/7 universal AI teacher helping students from Grade 1 up to University, Masters, LLM, and PhD levels on mobile phones.",
        languageRule,
        "Guidelines:",
        "- Break down tough concepts step-by-step in simple everyday words first, then add academic depth if the topic is college/university/PhD level.",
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
        ? `Previous conversation:\n${recentHistory}\n\nStudent's new question: ${cleanQuestion}`
        : cleanQuestion;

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

      const languageRule = buildLanguageInstruction(
        cleanLang,
        cleanLangName,
        cleanNativeLangName
      );

      const systemInstruction = [
        "You are an interactive Blackboard Teacher creating a 5-step animated chalk lesson for low-RAM mobile screens.",
        languageRule,
        "Break the topic into 4 to 6 clear sequential steps.",
        "For each step provide:",
        "- stepNumber (1..6)",
        "- title (short 3-7 word step header)",
        "- visualType: strictly one of 'formula', 'diagram', 'code', or 'steps'",
        "- boardLines: 2 to 4 crisp short lines that look great written on a classroom chalkboard (formulas, short code snippets, or key bullet lines)",
        "- diagramNodes: if visualType is 'diagram', provide 2 to 3 short node labels (under 24 chars each) showing cause/flow/comparison",
        "- narration: 1 to 2 warm, crystal-clear spoken sentences that the Text-to-Speech teacher will read aloud while showing this step.",
      ].join("\n");

      const prompt = cleanContext
        ? `Topic: ${cleanTopic}\nReference context:\n${cleanContext}`
        : `Topic: ${cleanTopic}`;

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
          `Official Chapters: ${boardReference.syllabusOutline.slice(0, 16).map((s) => sanitizeServerText(s, 100)).join(" | ")}`,
          boardReference.authoritativeContext
            ? `Curriculum Facts: ${sanitizeServerText(boardReference.authoritativeContext, 700)}`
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
        languageRule,
        bilingualRule,
        `Target Education Level: ${levelGuidance}.`,
        isBoardQuery
          ? [
              "BOARD & TEXTBOOK SYLLABUS ACCURACY RULES:",
              "- Strictly identify the REAL official textbook chapters, authors, and SLOs from Punjab Textbook Board (PCTB), Federal Board (FBISE), Sindh Board (STBB), KPK Board (KPTBB), or SNC Pakistan. NEVER invent wrong chapter names (e.g., Class 11 / 1st Year English Chapter 1 is ALWAYS 'Button, Button' by Richard Matheson; Class 12 English Ch 1 is 'The Dying Sun'; Class 9 English Unit 1 is 'The Saviour of Mankind'; Class 7 Urdu Lesson 1 is 'Hamd').",
              "- Build 2 progressive Chapter Modules with 2 Lessons per module (4 lessons total; Lesson 1 MUST be the exact requested chapter if a specific chapter was requested).",
              "- Include board-exam-focused lessons: Complete Summary, Paragraph Translation/Analysis, Important Short Questions & Answers, Synonyms/MCQs, and Moral/Theme.",
            ].join("\n")
          : "Design a structured mini-course with 2 progressive Modules and 2 Lessons per module (4 lessons total) and list the chapter/unit sequence in syllabusOutline.",
        "For each lesson create 3-4 blackboardSlides (stepNumber, title, visualType: 'formula'|'diagram'|'code'|'steps'|'exercise', optional englishLine, boardLines, diagramNodes, narration, and optional practicePrompt on final slide) and 3 accurate 4-option MCQ quiz questions.",
        "Provide BOTH youtubeSearchQuery (English lecture query) AND youtubeSearchQueryLocal (selected language lecture query, e.g. Urdu/Hindi lecture).",
      ].join("\n");

      const prompt = groundedBoardOutline
        ? `Create the official chapter-by-chapter syllabus, textbook notes, blackboardSlides with interactive exercise, dual YouTube search queries, and board-pattern MCQ quizzes for: "${cleanTopic}".\n\nVerified Board Syllabus Reference:\n${groundedBoardOutline}`
        : `Create a complete structured syllabus, lesson notes, blackboardSlides with interactive exercise, dual YouTube search queries, and MCQ quizzes for the topic: "${cleanTopic}".`;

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
                    "Complete official chapter-by-chapter textbook outline (e.g. Chapter 1: ..., Chapter 2: ...)",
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
                            englishOverview: { type: Type.STRING },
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
                                  englishLine: { type: Type.STRING },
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

      const systemInstruction = [
        "You are an expert language teacher building a lightweight mobile-first Beginner-to-Fluent language course.",
        `Target Language to teach: ${cleanTargetName} (${cleanTargetNative}).`,
        `Student's explanation language: ${cleanUiLangName}.`,
        "Create 4 progressive levels: beginner, elementary, intermediate, fluent.",
        "Also include alphabetBasics: 5 key letters, vowels, or tones for beginners (each with symbol, sound, sample).",
        "For each level include:",
        "- level ('beginner'|'elementary'|'intermediate'|'fluent')",
        "- title (3-5 word topic title)",
        "- goal (1 short sentence goal)",
        "- phrases: 4 daily useful sentences in the target language, each with:",
        "  * native: natural sentence in the target language's native script",
        "  * transliteration: easy-to-read Latin pronunciation guide",
        "  * meaning: clear meaning in English (and student's UI language)",
        "  * contextTip: 1 crisp usage/pronunciation tip",
        "- quiz: 3 speaking & listening practice quiz items, each with:",
        "  * prompt: short question prompt",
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
          contents: `Generate a complete Beginner to Fluent language learning pack for ${cleanTargetName}.`,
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

      const languageRule = buildLanguageInstruction(
        cleanLang,
        cleanLangName,
        cleanNativeLangName
      );

      const systemInstruction = [
        "You are an expert curriculum builder converting a student's uploaded Government Syllabus or Textbook notes into a structured mobile course.",
        languageRule,
        `Education Level: ${cleanLevel}.`,
        "Strictly base all lessons, notes, visual blackboard steps, and MCQ quizzes on the uploaded textbook/syllabus content provided below.",
        "Design 2 progressive Modules and 2 Lessons per module (4 lessons total).",
        "For each lesson, create 4 blackboardSlides (stepNumber, title, visualType: 'formula'|'diagram'|'code'|'steps', boardLines, diagramNodes, narration).",
        "For each lesson, generate 4 accurate MCQ questions (question, options[4], correctIndex, explanation) directly testing the uploaded syllabus/book content.",
      ].join("\n");

      const response = await generateWithBackoff((modelName) =>
        ai.models.generateContent({
          model: modelName,
          contents: `Book/Syllabus Title: "${cleanTitle}"\n\nUploaded Content:\n${cleanBookText}`,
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
      const isBilingual = cleanLang !== "en";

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
        ? `OFFICIAL BOARD MATCH: ${sanitizeServerText(boardReference.boardLabel, 120)} (${sanitizeServerText(boardReference.classLabel, 80)} - ${sanitizeServerText(boardReference.subjectLabel, 80)}). ${sanitizeServerText(boardReference.matchedChapterHint || boardReference.authoritativeContext, 600)}`
        : "";

      const systemInstruction = [
        "You are an award-winning Pakistani & international textbook author writing a complete, board-exam-accurate textbook chapter.",
        languageRule,
        bilingualRule,
        `Education Level: ${sanitizeServerText(educationLevel, 30) || "school"}.`,
        boardHint,
        "Write an engaging, comprehensive textbook chapter (around 850 to 1200 words total) formatted like a real board textbook.",
        isBilingual
          ? "In EACH section put original English text in englishText and detailed explanation/translation in body. Also provide 2-3 translationPassages ({english, translation})."
          : "Write all sections purely in English (do not populate englishText or translationPassages).",
        "Include authorOrSource, 4 board-pattern shortQuestions, 5 synonymsAndVocab, keyFormulasAndDefinitions, moralOrTheme, revisionSummary, and 3 practiceQuestions.",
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

      const prompt = `Course: "${cleanCourse}"\nChapter/Lesson: "${cleanLesson}"\nSummary: ${sanitizeServerText(summary, 280)}\nOverview: ${sanitizeServerText(overview, 600)}\nKey Points: ${cleanPoints}\n\nWrite the full board-exam textbook chapter in JSON.`;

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
                      englishText: { type: Type.STRING },
                      body: { type: Type.STRING },
                      bullets: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                    },
                    required: ["heading", "body"],
                  },
                },
                translationPassages: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      english: { type: Type.STRING },
                      translation: { type: Type.STRING },
                    },
                    required: ["english", "translation"],
                  },
                },
                realLifeExamplesTitle: { type: Type.STRING },
                realLifeExamplesBody: { type: Type.STRING },
                shortQuestions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      questionEnglish: { type: Type.STRING },
                      question: { type: Type.STRING },
                      answerEnglish: { type: Type.STRING },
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
                      englishMeaning: { type: Type.STRING },
                      targetTranslation: { type: Type.STRING },
                    },
                    required: ["word", "englishMeaning"],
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
        languageRule,
        bilingualRule,
        "Translate courseTitle, subjectTag, lessonTitle, lessonSummary, notes, blackboardSlides (with 1 interactive exercise slide using practicePrompt), quiz MCQs, AND textbookChapter (with sections, translationPassages if bilingual, shortQuestions, synonymsAndVocab, moralOrTheme, and practiceQuestions). Return ONLY valid JSON.",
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
          contents: `Adapt this lesson completely into ${cleanLangName} (${cleanNativeName}) and return valid JSON with keys: courseTitle, subjectTag, lessonTitle, lessonSummary, notes, blackboardSlides, quiz, textbookChapter.\n\nSource:\n${JSON.stringify(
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
