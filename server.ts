import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = "gemini-4-hydrogen";

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey === "YOUR_GEMINI_API_KEY_HERE") {
    throw new Error("MISSING_API_KEY");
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

function handleApiError(res: Response, err: unknown, fallbackMessage: string) {
  const message = err instanceof Error ? err.message : String(err);
  if (message === "MISSING_API_KEY") {
    return res.status(503).json({
      error:
        "Gemini API key is not configured on the server. Add GEMINI_API_KEY to your environment secrets or local .env file.",
    });
  }
  if (message.includes("API_KEY_INVALID") || message.includes("PERMISSION_DENIED") || message.includes("403")) {
    return res.status(403).json({
      error: "The configured server Gemini API key was rejected. Please verify GEMINI_API_KEY in your environment settings.",
    });
  }
  if (message.includes("RESOURCE_EXHAUSTED") || message.includes("429")) {
    return res.status(429).json({
      error: "Rate limit reached on the Gemini API. Please wait a moment and try again.",
    });
  }
  console.error("EduBridge API error:", message);
  return res.status(500).json({ error: fallbackMessage });
}

function clampString(val: unknown, maxLen: number): string {
  if (typeof val !== "string") return "";
  return val.trim().slice(0, maxLen);
}

const app = express();
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ ok: true, service: "EduBridge AI" });
});

app.post("/api/bridge", async (req: Request, res: Response) => {
  try {
    const topic = clampString(req.body?.topic, 300);
    const sourceText = clampString(req.body?.sourceText, 6000);
    const targetLevel = clampString(req.body?.targetLevel, 60) || "High School";
    const language = clampString(req.body?.language, 60) || "English";
    const focus = clampString(req.body?.focus, 60) || "Conceptual Clarity";

    if (!topic && !sourceText) {
      return res.status(400).json({ error: "Please enter a topic or paste study material to bridge." });
    }

    const ai = getAiClient();
    const prompt = [
      `Create an inclusive, structured learning bridge in ${language} tailored to a ${targetLevel} learner.`,
      `Primary learning focus: ${focus}.`,
      topic ? `Topic: ${topic}` : "",
      sourceText ? `Reference study material:\n${sourceText}` : "",
      "Bridge any prerequisite gaps first, explain the core idea in progressive steps, provide a relatable real-world analogy, define essential vocabulary, and include one active-recall check question.",
    ]
      .filter(Boolean)
      .join("\n\n");

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction:
          "You are EduBridge AI, an inclusive curriculum designer and patient educator. Write clearly, accurately, and encourage active understanding. Always respond in the requested language and adapt depth strictly to the requested grade/reading level.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Clear title for this study bridge" },
            summary: { type: Type.STRING, description: "Concise 2-3 sentence overview tailored to the target level" },
            prerequisiteBridge: {
              type: Type.ARRAY,
              description: "2-3 foundational concepts that bridge into this topic",
              items: {
                type: Type.OBJECT,
                properties: {
                  concept: { type: Type.STRING },
                  whyItMatters: { type: Type.STRING },
                  quickRefresher: { type: Type.STRING },
                },
                required: ["concept", "whyItMatters", "quickRefresher"],
              },
            },
            steps: {
              type: Type.ARRAY,
              description: "3-5 progressive learning steps from simple intuition to core mechanism",
              items: {
                type: Type.OBJECT,
                properties: {
                  stepNumber: { type: Type.INTEGER },
                  heading: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  example: { type: Type.STRING },
                },
                required: ["stepNumber", "heading", "explanation", "example"],
              },
            },
            realWorldAnalogy: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                analogy: { type: Type.STRING },
                connection: { type: Type.STRING },
              },
              required: ["title", "analogy", "connection"],
            },
            keyTerms: {
              type: Type.ARRAY,
              description: "4-6 essential vocabulary terms",
              items: {
                type: Type.OBJECT,
                properties: {
                  term: { type: Type.STRING },
                  definition: { type: Type.STRING },
                  simpleUsage: { type: Type.STRING },
                },
                required: ["term", "definition", "simpleUsage"],
              },
            },
            checkQuestion: {
              type: Type.OBJECT,
              properties: {
                prompt: { type: Type.STRING },
                hint: { type: Type.STRING },
                sampleAnswer: { type: Type.STRING },
              },
              required: ["prompt", "hint", "sampleAnswer"],
            },
          },
          required: [
            "title",
            "summary",
            "prerequisiteBridge",
            "steps",
            "realWorldAnalogy",
            "keyTerms",
            "checkQuestion",
          ],
        },
      },
    });

    const rawText = (response.text ?? "").trim();
    if (!rawText) {
      return res.status(502).json({ error: "Received an empty response from Gemini. Please try again." });
    }
    const parsed = JSON.parse(rawText);
    return res.json(parsed);
  } catch (err) {
    return handleApiError(res, err, "Unable to generate the study bridge right now. Please try again.");
  }
});

app.post("/api/quiz", async (req: Request, res: Response) => {
  try {
    const topic = clampString(req.body?.topic, 300);
    const contextSummary = clampString(req.body?.contextSummary, 3000);
    const targetLevel = clampString(req.body?.targetLevel, 60) || "High School";
    const language = clampString(req.body?.language, 60) || "English";
    const requestedCount = Number(req.body?.questionCount);
    const questionCount = Number.isFinite(requestedCount)
      ? Math.min(8, Math.max(3, Math.round(requestedCount)))
      : 4;

    if (!topic && !contextSummary) {
      return res.status(400).json({ error: "A topic or study guide summary is required to build a quiz." });
    }

    const ai = getAiClient();
    const prompt = [
      `Generate ${questionCount} multiple-choice diagnostic questions in ${language} for a ${targetLevel} learner.`,
      topic ? `Topic: ${topic}` : "",
      contextSummary ? `Study Context:\n${contextSummary}` : "",
      "Each question must have exactly 4 distinct answer choices, one unambiguous correctIndex (0-3), a helpful explanation that clarifies why the right answer works and addresses common misconceptions, and a short conceptTag.",
    ]
      .filter(Boolean)
      .join("\n\n");

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction:
          "You are EduBridge AI's assessment designer. Create fair, diagnostic multiple-choice questions that test true understanding rather than rote trivia.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            quizTitle: { type: Type.STRING },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                  conceptTag: { type: Type.STRING },
                },
                required: ["id", "question", "options", "correctIndex", "explanation", "conceptTag"],
              },
            },
          },
          required: ["quizTitle", "questions"],
        },
      },
    });

    const rawText = (response.text ?? "").trim();
    if (!rawText) {
      return res.status(502).json({ error: "Received an empty quiz response. Please try again." });
    }
    const parsed = JSON.parse(rawText);
    return res.json(parsed);
  } catch (err) {
    return handleApiError(res, err, "Unable to generate the practice quiz right now. Please try again.");
  }
});

app.post("/api/tutor", async (req: Request, res: Response) => {
  try {
    const topic = clampString(req.body?.topic, 300) || "General Study Topic";
    const contextSummary = clampString(req.body?.contextSummary, 3000);
    const targetLevel = clampString(req.body?.targetLevel, 60) || "High School";
    const language = clampString(req.body?.language, 60) || "English";
    const mode = clampString(req.body?.mode, 30) || "socratic";
    const rawMessages = Array.isArray(req.body?.messages) ? req.body.messages : [];

    const cleanMessages = rawMessages
      .slice(-12)
      .map((m: { role?: unknown; content?: unknown }) => ({
        role: m?.role === "assistant" ? "model" : "user",
        text: clampString(m?.content, 2000),
      }))
      .filter((m: { role: string; text: string }) => m.text.length > 0);

    if (cleanMessages.length === 0) {
      return res.status(400).json({ error: "Please enter a question for the tutor." });
    }

    const modeGuidance =
      mode === "socratic"
        ? "Guide the student step-by-step using hints and gentle follow-up questions before revealing full solutions."
        : mode === "example"
          ? "Teach using concrete worked examples and visual step-by-step walkthroughs."
          : "Provide a clear, direct, structured explanation tailored to their level.";

    const ai = getAiClient();
    const systemInstruction = [
      `You are EduBridge AI's interactive tutor teaching in ${language} for a ${targetLevel} student.`,
      `Active topic: ${topic}.`,
      contextSummary ? `Study context: ${contextSummary}` : "",
      modeGuidance,
      "Keep responses concise, well-formatted with short paragraphs or bullet points, and encouraging.",
    ]
      .filter(Boolean)
      .join("\n");

    const contents = cleanMessages.map((m: { role: string; text: string }) => ({
      role: m.role,
      parts: [{ text: m.text }],
    }));

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents,
      config: {
        systemInstruction,
      },
    });

    const reply = (response.text ?? "").trim();
    if (!reply) {
      return res.status(502).json({ error: "Tutor returned an empty response. Please try again." });
    }
    return res.json({ reply });
  } catch (err) {
    return handleApiError(res, err, "Tutor is temporarily unavailable. Please try again.");
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("/{*splat}", (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`EduBridge AI server listening on http://localhost:${PORT}`);
  });
}

startServer();
