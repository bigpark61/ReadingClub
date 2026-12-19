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

  // 의존성 [fetcher, reloadKey] : 마운트 때 + 조회 조건(month·id 등)이 바뀌어 fetcher 가 새로 만들어질 때
  // + reload() 로 reloadKey 가 바뀔 때 다시 실행 (fetcher 는 호출하는 쪽에서 useCallback 으로 고정)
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
