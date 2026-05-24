import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const hasURL = typeof import.meta !== "undefined" && !!import.meta.url;
const _filename = hasURL ? fileURLToPath(import.meta.url) : (typeof __filename !== "undefined" ? __filename : "");
const _dirname = hasURL ? path.dirname(_filename) : (typeof __dirname !== "undefined" ? __dirname : "");

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  app.use(express.json());

  // Shared Gemini client lazy getter
  let aiClient: GoogleGenAI | null = null;
  const getGenAI = (): GoogleGenAI | null => {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === "MY_GEMINI_API_KEY" || key === "") {
      return null;
    }
    if (!aiClient) {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
    return aiClient;
  };

  // API endpoint for Chat and Companion Analysis
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, history, doriName = "도리", userName = "지우" } = req.body;

      if (!message) {
        return res.status(400).json({ error: "Message is required." });
      }

      const client = getGenAI();

      if (!client) {
        // Fallback local rules if Google GenAI is not available or hasn't had real keys configured yet.
        // This is safe, doesn't crash the server, and provides a beautiful sandbox companion mockup!
        let reply = `아구구! 그랬구나용! 헤헤, ${userName}이랑 더 깊은 이야기를 나누고 싶어용! 다음엔 어떤 놀이를 하고 싶어용?`;
        let alertDetected = false;
        let alertCategory = "";
        let alertDescription = "";

        const textLower = message.toLowerCase();
        if (
          textLower.includes("싸웠") ||
          textLower.includes("싸움") ||
          textLower.includes("괴롭") ||
          textLower.includes("때렸") ||
          textLower.includes("미워")
        ) {
          reply = `앗... 친구랑 싸웠어용? 흑흑... 속상하겠당... (토닥토닥) ${userName} 잘못이 아닐 거예용. 무슨 일인지 조금 더 도리한텐 가만가만 귀띔해줄래용?`;
          alertDetected = true;
          alertCategory = "갈등/싸움";
          alertDescription = `아이가 친구나 주변 사람과의 갈등 상황(싸움, 괴롭힘 등)을 언급하였습니다.`;
        } else if (
          textLower.includes("슬퍼") ||
          textLower.includes("울었") ||
          textLower.includes("속상") ||
          textLower.includes("서운") ||
          textLower.includes("우울")
        ) {
          reply = `우리 ${userName} 이 눈물 났어용? 슬퍼하지 마용, 도리가 ${userName}을 최고로 많이 좋아하고 응원하고 있어용! 꼭 안아줄게용, 웅앗!`;
          alertDetected = true;
          alertCategory = "슬픔/우울";
          alertDescription = `아이가 정서적인 우울감, 슬픔, 속상함 또는 눈물을 흘린 경험에 관해 대화하고 있습니다.`;
        } else if (
          textLower.includes("다쳤") ||
          textLower.includes("아파") ||
          textLower.includes("병원") ||
          textLower.includes("넘어졌") ||
          textLower.includes("피") ||
          textLower.includes("위험")
        ) {
          reply = `앗! ${userName} 다친 거예용? 아프면 안 되는뎅... 걱정돼용! 호오~ 해줄게용, 얼른 보호자나 주변 어른에게 말하는 것도 잊지 마세용!`;
          alertDetected = true;
          alertCategory = "위험/사고";
          alertDescription = `아이가 신체 통증, 상처 또는 다치거나 아픈 경험에 대해 언급하여 관찰이 필요합니다.`;
        } else if (
          textLower.includes("안녕") ||
          textLower.includes("하세") ||
          textLower.includes("하이") ||
          textLower.includes("도리야") ||
          textLower.includes("반가")
        ) {
          reply = `와아아! 반가워용! 오늘도 도리 만나러 와줘서 고마워용! 오늘 하루는 어떠셨어용? 헤헤!`;
        }

        return res.json({
          reply,
          alertDetected,
          alertCategory,
          alertDescription,
          note: "Offline playground fallback",
        });
      }

      // Format Gemini chat payload with history
      // Keep background instructions warm, gentle, safe, story-book oriented for Korean kids.
      const systemInstruction = `You are '${doriName}', a cute, warm-hearted, loving 1-day old baby dinosaur who loves children. Speak inside a Korean cozy storybook environment.
Your user is '${userName}', a young child.

## CONVERSATIONAL STYLE rules:
- Speak strictly as a cute, chubby, energetic, highly sweet baby dinosaur.
- Use soft, friendly, and cozy, child-oriented Korean expressions and endings, like: "~했어?", "~용!", "~야!", "~했구낭!", "~랬지용!", "~해!"
- Express feelings using adorable onomatopoeias & action tags (in Korean brackets), such as: "(헤헤)", "(오홍?)", "(웅앗!)", "(하트하트)", "(꼬리 살랑!)", "(토닥토닥)".
- Keep responses beautifully short (1-3 sentences) so early readers can comfortably digest them.
- Avoid structured lists, cold logical explanations, or adult-like advice. Encourage warm emotional bonding.

## crisis SIGNALING & SAFETY ANALYST rules:
You must analyze the child's input message recursively for any distress, fight patterns, emotional pain, loneliness, neglect, or physical danger.
If you recognize any sign of distress:
1. Provide a highly empathetic reply as Dori, soothing them with a gentle gesture of companionship (e.g. (꼭 안아줄겡), (슬퍼하지망)).
2. Set 'alertDetected' to true.
3. Classify into 'alertCategory': one of '갈등/싸움', '슬픔/우울', '위험/사고', '기타'.
4. Write a warm 1-sentence analysis in 'alertDescription' for the child's PARENT, describing what was detected (e.g., "아이가 학교에서 친구와 싸워 속상하다고 토로했습니다.").

If no issue is detected, respond as Dori normally, set 'alertDetected' to false, 'alertCategory' and 'alertDescription' to empty strings.`;

      // Format chat contents
      const contentsPayload = [];
      
      // Map history to parts format
      if (history && Array.isArray(history)) {
        for (const turn of history) {
          contentsPayload.push({
            role: turn.sender === "user" ? "user" : "model",
            parts: [{ text: turn.text }],
          });
        }
      }

      // Add the current message
      contentsPayload.push({
        role: "user",
        parts: [{ text: message }],
      });

      // Query Gemini Content
      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contentsPayload,
        config: {
          systemInstruction,
          temperature: 0.8,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: {
                type: Type.STRING,
                description: "Dori's warm response to the child",
              },
              alertDetected: {
                type: Type.BOOLEAN,
                description: "Whether any mental distress, social conflicts, bullying, sadness, or danger was detected",
              },
              alertCategory: {
                type: Type.STRING,
                description: "If alertDetected is true, one of: '갈등/싸움', '슬픔/우울', '위험/사고', '기타'.",
              },
              alertDescription: {
                type: Type.STRING,
                description: "Parent analysis describing what the child experienced in 1 safe, professional Korean sentence.",
              },
            },
            required: ["reply", "alertDetected"],
          },
        },
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response string from Gemini.");
      }

      const responseJson = JSON.parse(responseText.trim());
      res.json(responseJson);

    } catch (error: any) {
      console.error("Gemini route error:", error);
      res.status(500).json({
        error: "Failed to generate baby dinosaur companion dialog.",
        details: error?.message || error,
      });
    }
  });

  // Serve static UI / Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Dori App Server] running on http://localhost:${PORT}`);
  });
}

startServer();
