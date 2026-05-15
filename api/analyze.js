/* 
  05. 백엔드 API 구현 (api/analyze.js)
  사용자가 보낸 텍스트를 OpenAI API로 분석하고 결과를 반환합니다.
  Vercel 서버리스 함수 규격에 맞춰 작성되었습니다.
*/

const { OpenAI } = require("openai");
const { createClient } = require("@supabase/supabase-js");

// 환경 변수 로드
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const supabase = createClient(
  process.env.SUPABASE_URL || "",
  process.env.SUPABASE_SERVICE_ROLE_KEY || ""
);

// 감성 영문 -> 한글 변환 맵
const sentimentLabelMap = {
  positive: "긍정",
  negative: "부정",
  neutral: "중립"
};

module.exports = async (req, res) => {
  // POST 요청만 허용
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, message: "Method Not Allowed" });
  }

  const { text } = req.body;

  // [1] 입력값 검증
  if (!text || text.trim().length === 0) {
    return res.status(400).json({ success: false, message: "분석할 텍스트를 입력해주세요." });
  }

  if (text.length > 1000) {
    return res.status(400).json({ success: false, message: "텍스트는 최대 1,000자까지 입력할 수 있습니다." });
  }

  try {
    // [2] OpenAI API 호출
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo", // 또는 gpt-4o
      messages: [
        {
          role: "system",
          content: `당신은 한국어 텍스트의 감성을 분석하는 AI입니다. 
          입력 문장을 positive, negative, neutral 중 하나로 분류하세요. 
          반드시 JSON 형식으로만 응답하세요. 
          confidence는 0부터 100 사이의 정수입니다. 
          reason은 한국어 2~3문장으로 작성하세요.`
        },
        {
          role: "user",
          content: `다음 텍스트의 감성을 분석하세요.\n\n텍스트:\n${text}\n\n응답 형식:\n{\n  "sentiment": "positive | negative | neutral",\n  "confidence": 0-100,\n  "reason": "분석 이유 2~3문장"\n}`
        }
      ],
      response_format: { type: "json_object" }
    });

    // AI 응답 파싱
    const aiResponse = JSON.parse(response.choices[0].message.content);
    const { sentiment, confidence, reason } = aiResponse;

    // 응답 데이터 정규화
    const sentimentLabel = sentimentLabelMap[sentiment] || "중립";
    
    const resultData = {
      sentiment,
      sentimentLabel,
      confidence,
      reason
    };

    // [3] Supabase 저장 (비동기로 실행, 실패해도 사용자 응답은 보냄)
    saveToSupabase(text, resultData).catch(err => {
      console.error("Supabase Save Error:", err);
    });

    // [4] 최종 응답 반환
    return res.status(200).json({
      success: true,
      data: resultData
    });

  } catch (error) {
    console.error("OpenAI API Error:", error);
    
    // API 키 누락 등 설정 오류 처리
    if (error.status === 401) {
      return res.status(500).json({ success: false, message: "서버 설정(API Key)에 문제가 있습니다." });
    }

    return res.status(500).json({
      success: false,
      message: "감성 분석 중 문제가 발생했습니다. 잠시 후 다시 시도해주세요."
    });
  }
};

/**
 * Supabase에 분석 결과를 저장하는 함수
 */
async function saveToSupabase(inputText, result) {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.warn("Supabase 환경 변수가 설정되지 않아 저장을 건너뜁니다.");
    return;
  }

  const { error } = await supabase
    .from("sentiment_analyses")
    .insert([
      {
        input_text: inputText,
        sentiment: result.sentiment,
        sentiment_label: result.sentimentLabel,
        confidence: result.confidence,
        reason: result.reason
      }
    ]);

  if (error) throw error;
}
