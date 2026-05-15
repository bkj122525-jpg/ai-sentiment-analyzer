const express = require('express');
const path = require('path');
const app = express();
const port = 3000;

app.use(express.json());
// public 폴더의 정적 파일 서빙
app.use(express.static(path.join(__dirname, 'public')));

// 감성 분석 API 모킹 (Mocking)
app.post('/api/analyze', (req, res) => {
    const { text } = req.body;
    
    // 유효성 검사 테스트를 위해 서버 측에서도 체크
    if (!text || text.trim().length === 0) {
        return res.status(400).json({ success: false, message: "분석할 텍스트를 입력해주세요." });
    }

    // AI 분석 결과를 모킹하여 반환 (실제 OpenAI 연동 없이 테스트 가능)
    setTimeout(() => {
        res.status(200).json({
            success: true,
            data: {
                sentiment: "positive",
                sentimentLabel: "긍정",
                confidence: 98,
                reason: "문장에서 '만족스러웠어요'와 같은 긍정적인 표현이 명확하게 나타납니다.\n전체적인 어조가 밝고 호의적입니다. (테스트 응답)"
            }
        });
    }, 1500); // 실제 AI 분석 시간과 유사하게 지연 시간 부여
});

app.listen(port, () => {
    console.log(`================================================`);
    console.log(`🚀 테스트 서버가 시작되었습니다!`);
    console.log(`🔗 접속 주소: http://localhost:${port}`);
    console.log(`================================================`);
});
