-- 001_create_sentiment_analyses_table.sql
-- 감성 분석 결과 저장을 위한 테이블 생성 쿼리

-- 1. 테이블 생성
CREATE TABLE IF NOT EXISTS sentiment_analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  input_text TEXT NOT NULL,
  sentiment TEXT NOT NULL CHECK (sentiment IN ('positive', 'negative', 'neutral')),
  sentiment_label TEXT NOT NULL CHECK (sentiment_label IN ('긍정', '부정', '중립')),
  confidence INTEGER NOT NULL CHECK (confidence >= 0 AND confidence <= 100),
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. 인덱스 생성 (검색 성능 최적화)
-- 생성일자 역순 정렬을 위한 인덱스
CREATE INDEX IF NOT EXISTS sentiment_analyses_created_at_idx ON sentiment_analyses (created_at DESC);
-- 감성 결과별 필터링을 위한 인덱스
CREATE INDEX IF NOT EXISTS sentiment_analyses_sentiment_idx ON sentiment_analyses (sentiment);

-- 3. 설명 추가
COMMENT ON TABLE sentiment_analyses IS 'AI 감성 분석 이력 데이터';
COMMENT ON COLUMN sentiment_analyses.input_text IS '사용자가 입력한 원문';
COMMENT ON COLUMN sentiment_analyses.sentiment IS '감성 결과 (영문: positive, negative, neutral)';
COMMENT ON COLUMN sentiment_analyses.sentiment_label IS '감성 결과 (한글: 긍정, 부정, 중립)';
COMMENT ON COLUMN sentiment_analyses.confidence IS 'AI 분석 신뢰도 (0~100)';
COMMENT ON COLUMN sentiment_analyses.reason IS 'AI가 분석한 상세 사유';
