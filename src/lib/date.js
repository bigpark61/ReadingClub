// 'YYYY-MM' 형식의 이번 달 (브라우저 현지 시간 기준)
export const getCurrentMonth = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

// '2026-12' → '2026년 12월'
export const formatMonth = (month) => {
  const [y, m] = month.split('-');
  return `${y}년 ${Number(m)}월`;
};

// '2026-12' 에서 delta 개월 이동
export const shiftMonth = (month, delta) => {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' });

export const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;
