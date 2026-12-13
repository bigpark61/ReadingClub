import { requireSupabase } from './supabase';

// Supabase 응답의 error 를 throw 로 바꿔, 훅에서 try/catch 하나로 처리
const unwrap = ({ data, error }) => {
  if (error) throw new Error(toKoreanMessage(error));
  return data;
};

const toKoreanMessage = (error) => {
  const msg = error.message ?? '';
  if (error.code === 'PGRST116') return '해당 독서나누기를 찾을 수 없습니다.';
  if (error.code === '42501' || /row-level security/i.test(msg)) return '권한이 없습니다. 로그인 상태를 확인하세요.';
  if (/Failed to fetch|NetworkError/i.test(msg)) return '네트워크 연결을 확인하세요.';
  return msg || '알 수 없는 오류가 발생했습니다.';
};

export const fetchSharings = async ({ month, limit } = {}) => {
  let query = requireSupabase()
    .from('sharings')
    .select('id, month, book_title, keywords, impression, essay, author_name, created_at')
    .order('created_at', { ascending: false });
  if (month) query = query.eq('month', month);
  if (limit) query = query.limit(limit);
  return unwrap(await query);
};

// 없는 id 이거나 숫자가 아니면 null → 화면은 '빈 상태(찾을 수 없음)'
export const fetchSharing = async (id) => {
  if (!/^\d+$/.test(id)) return null;
  return unwrap(await requireSupabase().from('sharings').select('*').eq('id', id).maybeSingle());
};

export const createSharing = async (values) =>
  unwrap(await requireSupabase().from('sharings').insert(values).select('id').single());

export const updateSharing = async (id, values) =>
  unwrap(await requireSupabase().from('sharings').update(values).eq('id', id).select('id').single());

export const deleteSharing = async (id) => {
  unwrap(await requireSupabase().from('sharings').delete().eq('id', id));
};

export const fetchMonthlyBook = async (month) =>
  unwrap(await requireSupabase().from('monthly_books').select('*').eq('month', month).maybeSingle());
