import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// API route: analyze user sentence using the Gemini API
app.post("/api/analyze-sentence", async (req, res) => {
  const { sentence, targetWord, wordDefinition } = req.body;

  if (!sentence || !targetWord) {
    return res.status(400).json({ error: "Missing sentence or targetWord parameters" });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    // Graceful fallback when the key is not set yet in Settings > Secrets
    // This allows the app to be fully interactive and demonstrate all layout features even without the secret!
    console.warn("GEMINI_API_KEY is not configured. Falling back to mock grammar check.");

    // Generate a smart mock correction based on standard patterns
    let score = 85;
    let feedbackTitle = "Almost perfect!";
    let feedbackMessage = `Great use of '${targetWord}'! Your grammar is correct, but there is a slight stylistic suggestion.`;
    let suggestedCorrection = sentence;
    let notes = [
      {
        title: "Gemini API Sandbox",
        description: "To experience real-time, AI-driven sentence parsing, add your GEMINI_API_KEY in the Settings > Secrets panel of the AI Studio UI."
      }
    ];

    const lowerSentence = sentence.toLowerCase().trim();
    if (targetWord.toLowerCase() === "undaunted") {
      if (lowerSentence.includes("team were")) {
        score = 75;
        feedbackTitle = "Good effort!";
        feedbackMessage = "Great vocabulary, but watch out for subject-verb agreement and tense consistency.";
        suggestedCorrection = sentence
          .replace(/\bwere\b/g, '<span class="bg-error-container text-on-error-container px-1 rounded line-through decoration-error">were</span> <span class="bg-secondary-container text-on-secondary-container px-1 rounded font-medium">was</span>')
          .replace(/\bcontinuing\b/g, '<span class="bg-error-container text-on-error-container px-1 rounded line-through decoration-error">continuing</span> <span class="bg-secondary-container text-on-secondary-container px-1 rounded font-medium">continued</span>');
        
        notes = [
          {
            title: "Subject-Verb Agreement",
            description: "'Team' is generally treated as a singular collective noun, so it takes the singular verb 'was' rather than 'were'."
          },
          {
            title: "Parallel Structure",
            description: "To maintain parallel structure after 'was undaunted', the following verb should also be in the past tense ('continued') rather than the present participle ('continuing')."
          }
        ];
      }
    } else if (targetWord.toLowerCase() === "resilient") {
      if (lowerSentence.includes("is fragile")) {
        score = 60;
        feedbackTitle = "Review sentence meaning";
        feedbackMessage = "The sentence suggests fragility, which is the opposite of resilient.";
        notes = [
          {
            title: "Semantic Conflict",
            description: "Resilient implies bouncing back or strength, contrasting directly with fragile."
          }
        ];
      }
    }

    return res.json({ score, feedbackTitle, feedbackMessage, suggestedCorrection, notes, isMock: true });
  }

  try {
    // Lazy-initialize Gemini client inside the API call to prevent startup crash
    const ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const systemInstruction = `You are an elite ESL and language instructor AI tutor.
The user is learning advanced English vocabulary.
Analyze their sentence which tries to practice using a target word: "${targetWord}" (definition: "${wordDefinition || ""}").
Evaluate:
1. Did they use the target word correctly?
2. Are there any grammar, spelling, or punctuation errors?
3. Is there a more natural, native phrasing?

Provide:
1. A numerical score from 0 to 100 based on grammatical correctness and vocabulary accuracy.
2. A short encouraging title (e.g., "Good effort!", "Excellent!", "Perfect phrasing!").
3. A detailed encouraging message summarizing what is good and what needs correcting.
4. A suggested correction string containing html markups of edits:
   - Wrap any deleted or incorrect words in: <span class="bg-error-container text-on-error-container px-1 rounded line-through decoration-error">deleted_word</span>
   - Wrap the replacement or correct word in: <span class="bg-secondary-container text-on-secondary-container px-1 rounded font-medium">corrected_word</span>
   - If the sentence is perfect, return the original sentence.
5. Detailed notes listing each grammatical or stylistic correction, with a 'title' and 'description'.`;

    const prompt = `Target Word: "${targetWord}"
User's Sentence: "${sentence}"

Analyze this sentence and output the exact JSON response according to the schema.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.2,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: {
              type: Type.INTEGER,
              description: "Grammar score from 0 to 100."
            },
            feedbackTitle: {
              type: Type.STRING,
              description: "A short, friendly title feedback."
            },
            feedbackMessage: {
              type: Type.STRING,
              description: "A concise feedback message explaining the grammar or choice of words."
            },
            suggestedCorrection: {
              type: Type.STRING,
              description: "The complete corrected sentence where corrections are wrapped in specific HTML tags."
            },
            notes: {
              type: Type.ARRAY,
              description: "List of explanation items.",
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "Grammar concept or issue name" },
                  description: { type: Type.STRING, description: "Detailed explanation of why it was changed and how to fix it." }
                },
                required: ["title", "description"]
              }
            }
          },
          required: ["score", "feedbackTitle", "feedbackMessage", "suggestedCorrection", "notes"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from Gemini");
    }

    const data = JSON.parse(text);
    return res.json({ ...data, isMock: false });
  } catch (error: any) {
    console.error("Gemini API call failed:", error);
    return res.status(500).json({
      error: "AI analysis failed",
      details: error.message || String(error)
    });
  }
});

// Configure Vite middleware or production static serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware mounted.");
  } else {
    // Production mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production static build serving from dist/.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`LingoFlow server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
