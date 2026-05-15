/* 
  05. Supabase 클라이언트 설정 (lib/supabase.js)
  서버 측에서 Supabase 데이터베이스에 접근하기 위한 클라이언트를 생성합니다.
*/

const { createClient } = require("@supabase/supabase-js");

// 환경 변수에서 URL과 Service Role Key를 가져옵니다.
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// 클라이언트 생성 (환경 변수가 없을 경우 null을 반환할 수 있으므로 API에서 체크 필요)
const supabase = (supabaseUrl && supabaseServiceRoleKey) 
    ? createClient(supabaseUrl, supabaseServiceRoleKey)
    : null;

module.exports = { supabase };
