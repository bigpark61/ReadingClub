import { useCallback, useEffect, useState } from 'react';

const isEmptyData = (data) => data == null || (Array.isArray(data) && data.length === 0);

/**
 * 비동기 조회 공통 훅
 * - fetcher 가 바뀔 때마다(= useCallback 의존성이 바뀔 때) 다시 요청
 * - status: 'loading' | 'success' | 'empty' | 'error'
 */
export const useAsyncData = (fetcher) => {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false; // 이전 요청의 늦은 응답이 최신 화면을 덮어쓰지 않도록

    const run = async () => {
      setStatus('loading');
      setError('');
      try {
        const result = await fetcher();
        if (ignore) return;
        setData(result);
        setStatus(isEmptyData(result) ? 'empty' : 'success');
      } catch (err) {
        if (ignore) return;
        setError(err.message);
        setStatus('error');
      }
    };
    run();

    return () => {
      ignore = true; // cleanup: 의존성이 바뀌거나 컴포넌트가 사라질 때 실행
    };
  }, [fetcher, reloadKey]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  return { data, status, error, reload };
};
