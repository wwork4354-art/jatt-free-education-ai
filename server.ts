import express from "express";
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
        lessonContext
          ? `Current lesson context: ${lessonContext}`
          : "",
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
        "For youtubeSearchQuery, write a short English or local search query string (4-7 words) that finds a high-quality lecture for that exact lesson on YouTube.",
        "For every lesson, generate 4 accurate multiple-choice quiz questions with 4 options each and a 1-sentence explanation.",
      ].join("\n");

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: `Create a complete structured syllabus, lesson notes, YouTube search queries, and MCQ quizzes for the topic: "${topic.trim()}".`,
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

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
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

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`TaleemPocket server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
