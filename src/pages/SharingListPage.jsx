import { useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import BookBanner from '../components/BookBanner';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import MonthPicker from '../components/MonthPicker';
import SharingList from '../components/SharingList';
import StatusView from '../components/StatusView';
import { useMonthlyBook } from '../hooks/useMonthlyBook';
import { useSharings } from '../hooks/useSharings';
import { MONTH_REGEX, getCurrentMonth } from '../lib/date';

const SharingListPage = () => {
  // 월·키워드 필터를 URL(?month=2026-12&keyword=자유)에 저장 → 새로고침·공유해도 유지
  const [searchParams, setSearchParams] = useSearchParams();
  const monthParam = searchParams.get('month');
  const month = MONTH_REGEX.test(monthParam ?? '') ? monthParam : getCurrentMonth();
  const keyword = searchParams.get('keyword') ?? '';

  const book = useMonthlyBook(month);
  const { data, status, error, reload } = useSharings({ month });

  // 보너스 2: useMemo → data 나 keyword 가 바뀔 때만 다시 거름
  const filtered = useMemo(
    () => (keyword ? (data ?? []).filter((s) => s.keywords.includes(keyword)) : data ?? []),
    [data, keyword],
  );

  const changeMonth = (next) => setSearchParams({ month: next }); // 월을 바꾸면 키워드 필터는 초기화

  // 보너스 2: useCallback → 함수가 매번 새로 만들어지지 않아 SharingCard(memo)가 불필요하게 다시 그려지지 않음
  const selectKeyword = useCallback(
    (next) =>
      setSearchParams((prev) => {
        const params = new URLSearchParams(prev);
        if (next) params.set('keyword', next);
        else params.delete('keyword');
        return params;
      }),
    [setSearchParams],
  );

  return (
    <div className="page">
      <div className="section-head">
        <h1>독서나누기</h1>
        <MonthPicker month={month} onChange={changeMonth} />
      </div>

      <StatusView status={book.status} error={book.error} onRetry={book.reload} loadingMessage="이달의 책을 불러오는 중..." emptyMessage="이 달의 책이 등록되지 않았습니다.">
        {book.data && <BookBanner book={book.data} />}
      </StatusView>

      {keyword && (
        <div className="filter-bar">
          <span>
            <strong>#{keyword}</strong> 키워드 나누기 {filtered.length}건
          </span>
          <Button variant="ghost" size="sm" onClick={() => selectKeyword('')}>
            필터 해제 ✕
          </Button>
        </div>
      )}

      <StatusView
        status={status}
        error={error}
        onRetry={reload}
        loadingMessage="독서나누기를 불러오는 중..."
        emptyMessage="표시할 데이터가 없습니다."
        emptyAction={<Link to="/sharings/new" className="btn btn-primary btn-md">이 달의 첫 나누기 쓰기</Link>}
      >
        {filtered.length > 0 ? (
          <SharingList sharings={filtered} activeKeyword={keyword} onKeywordSelect={selectKeyword} />
        ) : (
          <EmptyState message={`#${keyword} 키워드의 나누기가 없습니다.`} />
        )}
      </StatusView>
    </div>
  );
};

export default SharingListPage;
