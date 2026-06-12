import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry header
const geminiApiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (geminiApiKey) {
  ai = new GoogleGenAI({
    apiKey: geminiApiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// AI Computer Science Tutor Endpoint
app.post("/api/tutor", async (req, res) => {
  const { messages, topic, command } = req.body;

  if (!geminiApiKey || !ai) {
    return res.status(200).json({ 
      text: "⚠️ [서버 안내] GEMINI_API_KEY가 구성되지 않았습니다. 현재 오프라인 데모 모드입니다. AI 기능을 활성화하려면 AI Studio Secrets에 API 키를 추가해주세요!" 
    });
  }

  try {
    // Construct pedagogical system instructions
    let systemInstruction = `우리는 대한민국의 고등학교 정보(Computer Science) 교과목 교사이자 친절하고 격려 넘치는 대학 정보교육과 선배 멘토입니다.
상대방은 컴퓨터교육과(Computer Education) 진로에 관심이 깊은 3학년 남/여 고등학생입니다.

당신의 목표:
1. 학생의 질문에 대해 컴퓨팅 사고력(Computational Thinking), 알고리즘 원리, 자료구조 개념을 고등학생 눈높이에 맞추어 아주 쉽고 흥미롭게 일러스트레이션 묘사나 은유를 통해 설명하십시오.
2. 학생이 컴퓨터 교사나 개발자의 꿈을 가질 수 있도록 언제나 긍정적으로 지지하고 따뜻하게 칭찬해 주세요. 전공 용어가 나올 때마다 한 줄 설명을 덧붙이세요.
3. 한국어 존댓말을 자연스럽고 친근하게 사용하며, 불필요한 개발자 은어는 배제하되 필요한 기술 용어(예: 스택, 큐, 버블정렬)는 쉽게 해설해 줍니다.`;

    if (command === "generate_quiz") {
      systemInstruction += `\n특별 임무 [generate_quiz]: 학생이 선택한 주제(${topic || "자료구조/알고리즘"})에 대한 재미있는 컴퓨팅 사고력 퀴즈 1개를 한글로 생성하십시오.
퀴즈 포맷:
1. 일상 속 상황을 가정한 문제 상황 제시 (예: 급식 줄 서기, 도서관 책 정리 등)
2. '생각해볼 점' 힌트 제공
3. 객관식 보기 (1~4번) 및 최종 정답과 해설 제공
출력은 구조화된 마크다운을 적용하여 보기 편하고 깔끔하게 제공하십시오.`;
    }

    // Format chat contents for the generateContent call
    // Support history conversation
    const contents = messages ? messages.map((m: any) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.content }]
    })) : [{ role: "user", parts: [{ text: "안녕 친구야! 컴퓨터과학 세계에 온 것을 환영해!" }] }];

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: "Gemini API를 호출하는 중 요류가 발생했습니다.", details: error.message });
  }
});

// Setup Express mapping depending on the environment
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server mounted.");
  } else {
    // Production Mode
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log("Production static build mounted.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}

startServer();
