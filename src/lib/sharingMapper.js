import { getCurrentMonth } from './date';

// 폼은 camelCase, DB 는 snake_case → 변환을 한곳에 모아 둠

export const createEmptySharing = () => ({
  month: getCurrentMonth(),
  bookTitle: '',
  keywords: [],
  impression: '',
  question: '',
  hasEssay: false,
  essay: '',
});

export const toFormValues = (row) => ({
  month: row.month,
  bookTitle: row.book_title,
  keywords: row.keywords,
  impression: row.impression,
  question: row.question,
  hasEssay: Boolean(row.essay),
  essay: row.essay ?? '',
});

export const toDbValues = (values) => ({
  month: values.month,
  book_title: values.bookTitle.trim(),
  keywords: values.keywords,
  impression: values.impression.trim(),
  question: values.question.trim(),
  essay: values.hasEssay ? values.essay.trim() : null,
});
