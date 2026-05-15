require('dotenv').config();
const { OpenAI } = require("openai");
const { createClient } = require("@supabase/supabase-js");

async function runTest() {
    console.log("--- 실제 API 연동 테스트 시작 ---");

    // 1. OpenAI 테스트
    console.log("1. OpenAI API 호출 중...");
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    
    try {
        const completion = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [{ role: "user", content: "안녕하세요, 이 문장이 들린다면 '성공'이라고 답해주세요." }],
        });
        console.log("✅ OpenAI 응답:", completion.choices[0].message.content);
    } catch (err) {
        console.error("❌ OpenAI 에러:", err.message);
    }

    // 2. Supabase 테스트
    console.log("\n2. Supabase 연동 테스트 중...");
    const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
    
    try {
        const { data, error } = await supabase
            .from('sentiment_analyses')
            .insert([{
                input_text: "연동 테스트용 데이터",
                sentiment: "neutral",
                sentiment_label: "중립",
                confidence: 100,
                reason: "시스템 연동 테스트를 위해 자동 생성된 데이터입니다."
            }])
            .select();

        if (error) {
            if (error.code === 'PGRST116' || error.message.includes('relation "sentiment_analyses" does not exist')) {
                console.error("❌ Supabase 에러: 'sentiment_analyses' 테이블이 존재하지 않습니다. SQL 쿼리를 먼저 실행해주세요.");
            } else {
                console.error("❌ Supabase 에러:", error.message);
            }
        } else {
            console.log("✅ Supabase 데이터 저장 성공!");
            console.log("저장된 데이터 ID:", data[0].id);
        }
    } catch (err) {
        console.error("❌ Supabase 예외 발생:", err.message);
    }

    console.log("\n--- 테스트 종료 ---");
}

runTest();
