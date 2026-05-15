require('dotenv').config();
const express = require('express');
const path = require('path');
const analyzeHandler = require('./api/analyze');

const app = express();
const port = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 실제 api/analyze.js 핸들러 연결
app.post('/api/analyze', analyzeHandler);

app.listen(port, () => {
    console.log(`================================================`);
    console.log(`🌟 실제 API 연동 서버가 시작되었습니다!`);
    console.log(`🔗 접속 주소: http://localhost:${port}`);
    console.log(`================================================`);
});
