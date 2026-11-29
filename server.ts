import express from "express";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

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
  if (language && language !== "en" && languageName) {
    return `Respond strictly in ${languageName} (${nativeLanguageName ?? languageName}) using its standard native script. Keep explanations clear, warm, and easy to follow.`;
  }
  return "Respond in clear, simple English suitable for learners. If the student asks in another language, match their language naturally.";
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/tutor", async (req, res) => {
    try {
      const {
        question,
        language,
        languageName,
        nativeLanguageName,
        lessonContext,
        history,
      } = req.body as {
        question?: string;
        language?: string;
        languageName?: string;
        nativeLanguageName?: string;
        lessonContext?: string;
        history?: Array<{ role: "user" | "assistant"; text: string }>;
      };

      if (!question || typeof question !== "string" || !question.trim()) {
        res.status(400).json({ error: "Please enter a study question." });
        return;
      }

      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error:
            "AI Teacher is not configured yet. Please check GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }

      const languageRule = buildLanguageInstruction(
        language,
        languageName,
        nativeLanguageName
      );

      const systemInstruction = [
        "You are Pocket Ustad, a warm, patient, encouraging 24/7 universal AI teacher helping students from Grade 1 up to University, Masters, LLM, and PhD levels on mobile phones.",
        languageRule,
        "Guidelines:",
        "- Break down tough concepts step-by-step in simple everyday words first, then add academic depth if the topic is college/university/PhD level.",
        "- Use numbered steps for math, code, law, science, or research questions.",
        "- Give one short relatable real-life example.",
        "- Keep the total response concise (under 220 words) so it loads fast and reads clearly on small screens or via Text-to-Speech.",
        lessonContext ? `Current lesson context: ${lessonContext}` : "",
      ]
        .filter(Boolean)
        .join("\n");

      const recentHistory = Array.isArray(history)
        ? history
            .slice(-6)
            .map(
              (m) =>
                `${m.role === "user" ? "Student" : "Teacher"}: ${m.text}`
            )
            .join("\n")
        : "";

      const prompt = recentHistory
        ? `Previous conversation:\n${recentHistory}\n\nStudent's new question: ${question.trim()}`
        : question.trim();

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const answer = response.text?.trim();
      if (!answer) {
        res.status(502).json({
          error: "Could not generate an answer right now. Please try again.",
        });
        return;
      }

      res.json({ answer });
    } catch (err: unknown) {
      console.error("AI Tutor error:", err);
      const message =
        err instanceof Error ? err.message : "Failed to reach AI Teacher.";
      res.status(500).json({ error: message });
    }
  });

  app.post("/api/generate-blackboard", async (req, res) => {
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

      if (!topic || typeof topic !== "string" || !topic.trim()) {
        res.status(400).json({ error: "Please provide a topic for the board." });
        return;
      }

      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error:
            "AI Visual Blackboard requires GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }

      const languageRule = buildLanguageInstruction(
        language,
        languageName,
        nativeLanguageName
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

      const prompt = contextText
        ? `Topic: ${topic.trim()}\nReference context:\n${contextText.slice(0, 800)}`
        : `Topic: ${topic.trim()}`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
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
      });

      const raw = (response.text ?? "{}").trim();
      const parsed = JSON.parse(raw) as { slides?: unknown[] };
      if (!parsed.slides || !Array.isArray(parsed.slides) || parsed.slides.length === 0) {
        res.status(502).json({
          error: "Could not prepare visual blackboard steps right now.",
        });
        return;
      }

      res.json({ slides: parsed.slides });
    } catch (err: unknown) {
      console.error("Blackboard generation error:", err);
      const message =
        err instanceof Error ? err.message : "Failed to generate blackboard.";
      res.status(500).json({ error: message });
    }
  });

  app.post("/api/generate-course", async (req, res) => {
    try {
      const {
        topic,
        educationLevel,
        language,
        languageName,
        nativeLanguageName,
      } = req.body as {
        topic?: string;
        educationLevel?: string;
        language?: string;
        languageName?: string;
        nativeLanguageName?: string;
      };

      if (!topic || typeof topic !== "string" || !topic.trim()) {
        res.status(400).json({ error: "Please enter a course or topic name." });
        return;
      }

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
        levelLabels[educationLevel ?? "all"] ?? levelLabels.all;
      const languageRule = buildLanguageInstruction(
        language,
        languageName,
        nativeLanguageName
      );

      const systemInstruction = [
        "You are an expert curriculum designer for a lightweight global mobile education app.",
        languageRule,
        `Target Education Level: ${levelGuidance}.`,
        "Design a structured mini-course with 2 progressive Modules and 2 Lessons per module (4 lessons total).",
        "Keep every lesson note practical, clear, and concise so it saves cleanly on low-end phones and works well offline.",
        "For each lesson, also create 4 blackboardSlides (stepNumber, title, visualType: 'formula'|'diagram'|'code'|'steps', boardLines, diagramNodes, narration) for step-by-step animated teaching.",
        "For youtubeSearchQuery, write a short search query string (4-7 words) that finds a high-quality lecture for that exact lesson on YouTube.",
        "For every lesson, generate 4 accurate multiple-choice quiz questions with 4 options each and a 1-sentence explanation.",
      ].join("\n");

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: `Create a complete structured syllabus, lesson notes, blackboardSlides, YouTube search queries, and MCQ quizzes for the topic: "${topic.trim()}".`,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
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
      });

      const rawJson = (response.text ?? "{}").trim();
      const parsed = JSON.parse(rawJson);

      if (!parsed || !Array.isArray(parsed.modules) || parsed.modules.length === 0) {
        res.status(502).json({
          error: "Could not structure this course. Please try another topic.",
        });
        return;
      }

      res.json({ course: parsed });
    } catch (err: unknown) {
      console.error("Course generation error:", err);
      const message =
        err instanceof Error
          ? err.message
          : "Failed to generate course syllabus.";
      res.status(500).json({ error: message });
    }
  });

  app.post("/api/generate-language-pack", async (req, res) => {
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

      if (!targetName || typeof targetName !== "string" || !targetName.trim()) {
        res.status(400).json({ error: "Please select a target language." });
        return;
      }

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
        `Target Language to teach: ${targetName.trim()} (${targetNativeName ?? targetName.trim()}).`,
        `Student's explanation language: ${uiLanguageName ?? "English"}.`,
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

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: `Generate a complete Beginner to Fluent language learning pack for ${targetName.trim()}.`,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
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
      });

      const raw = (response.text ?? "{}").trim();
      const parsed = JSON.parse(raw);
      const code = targetCode || targetName.toLowerCase().slice(0, 4);

      const normalizeLevel = (
        lvl: "beginner" | "elementary" | "intermediate" | "fluent",
        obj: {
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
        title: obj?.title || lvl,
        goal: obj?.goal || "",
        phrases: Array.isArray(obj?.phrases)
          ? obj.phrases.slice(0, 4).map((p, idx) => ({
              id: `${code}-${lvl}-p${idx}`,
              native: p.native,
              transliteration: p.transliteration,
              meaning: p.meaning,
              contextTip: p.contextTip,
            }))
          : [],
        quiz: Array.isArray(obj?.quiz)
          ? obj.quiz.slice(0, 3).map((q, idx) => ({
              id: `${code}-${lvl}-q${idx}`,
              prompt: q.prompt,
              targetPhrase: q.targetPhrase,
              transliteration: q.transliteration,
              options: Array.isArray(q.options) ? q.options.slice(0, 4) : [],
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
        name: targetName.trim(),
        nativeName: targetNativeName || targetName.trim(),
        speechCode: speechCode || "en-US",
        isRtl: Boolean(isRtl),
        scriptNote:
          parsed.scriptNote || `${targetName.trim()} step-by-step practice`,
        isAiGenerated: true,
        alphabetBasics: Array.isArray(parsed.alphabetBasics)
          ? parsed.alphabetBasics.slice(0, 6)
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
      const message =
        err instanceof Error
          ? err.message
          : "Failed to generate language learning pack.";
      res.status(500).json({ error: message });
    }
  });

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
    console.log(`TaleemPocket server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
