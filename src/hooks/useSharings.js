import { useCallback } from 'react';
import { fetchSharings } from '../lib/sharingsApi';
import { useAsyncData } from './useAsyncData';

// 독서나누기 목록: month 또는 limit 이 바뀌면 다시 조회
export const useSharings = ({ month, limit } = {}) => {
  const fetcher = useCallback(() => fetchSharings({ month, limit }), [month, limit]);
  return useAsyncData(fetcher);
};
