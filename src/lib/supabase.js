import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// 환경변수가 없으면 null: 각 요청 함수가 이를 확인해 화면에 에러를 보여 줌
export const supabase = url && anonKey ? createClient(url, anonKey) : null;

export const requireSupabase = () => {
  if (!supabase) {
    throw new Error(
      'Supabase 환경변수(VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)가 설정되지 않았습니다.',
    );
  }
  return supabase;
};
