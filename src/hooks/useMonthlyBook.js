import { useCallback } from 'react';
import { fetchMonthlyBook } from '../lib/sharingsApi';
import { useAsyncData } from './useAsyncData';

// 이달의 책: 등록되지 않은 달이면 status 'empty'
export const useMonthlyBook = (month) => {
  const fetcher = useCallback(() => fetchMonthlyBook(month), [month]);
  return useAsyncData(fetcher);
};
