export const ESSAY_MIN = 100;
export const KEYWORD_COUNT = 3;
export const KEYWORD_MAX_LEN = 15;

// 폼 값 → { 필드명: 에러메시지 } (에러 없으면 빈 객체)
export const validateSharing = (values) => {
  const errors = {};
  if (!values.bookTitle.trim()) errors.bookTitle = '책 제목을 입력하세요.';
  if (values.keywords.length !== KEYWORD_COUNT) {
    errors.keywords = `키워드를 정확히 ${KEYWORD_COUNT}개 입력하세요. (현재 ${values.keywords.length}개)`;
  }
  if (!values.impression.trim()) errors.impression = '느낀점을 입력하세요.';
  if (!values.question.trim()) errors.question = '나누고 싶은 질문을 입력하세요.';
  if (values.hasEssay && values.essay.trim().length < ESSAY_MIN) {
    errors.essay = `미니에세이는 ${ESSAY_MIN}자 이상 써 주세요. (현재 ${values.essay.trim().length}자)`;
  }
  return errors;
};

// 키워드 한 개 추가 가능 여부 → 에러 메시지 또는 ''
export const validateKeyword = (keyword, keywords) => {
  if (!keyword) return '';
  if (keyword.length > KEYWORD_MAX_LEN) return `키워드는 ${KEYWORD_MAX_LEN}자 이내로 입력하세요.`;
  if (keywords.includes(keyword)) return '이미 추가한 키워드입니다.';
  if (keywords.length >= KEYWORD_COUNT) return `키워드는 ${KEYWORD_COUNT}개까지입니다.`;
  return '';
};
