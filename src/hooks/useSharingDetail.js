import { useCallback } from 'react';
import { fetchSharing } from '../lib/sharingsApi';
import { useAsyncData } from './useAsyncData';

// 독서나누기 상세: 라우트 파라미터 id 가 바뀌면 다시 조회
export const useSharingDetail = (id) => {
  const fetcher = useCallback(() => fetchSharing(id), [id]);
  return useAsyncData(fetcher);
};
