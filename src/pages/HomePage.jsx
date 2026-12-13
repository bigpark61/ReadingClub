import { Link } from 'react-router-dom';
import BookBanner from '../components/BookBanner';
import SharingList from '../components/SharingList';
import StatusView from '../components/StatusView';
import { useMonthlyBook } from '../hooks/useMonthlyBook';
import { useSharings } from '../hooks/useSharings';
import { getCurrentMonth } from '../lib/date';

const RECENT_LIMIT = 6;

const HomePage = () => {
  const month = getCurrentMonth();
  const book = useMonthlyBook(month);
  const recent = useSharings({ limit: RECENT_LIMIT });

  return (
    <div className="page">
      <StatusView
        status={book.status}
        error={book.error}
        onRetry={book.reload}
        loadingMessage="이달의 책을 불러오는 중..."
        emptyMessage="이달의 책이 아직 등록되지 않았습니다."
      >
        {book.data && <BookBanner book={book.data} />}
      </StatusView>

      <div className="section-head">
        <h2>최근 독서나누기</h2>
        <Link to="/sharings" className="text-link">전체 보기 →</Link>
      </div>

      <StatusView
        status={recent.status}
        error={recent.error}
        onRetry={recent.reload}
        emptyMessage="표시할 데이터가 없습니다."
        emptyAction={<Link to="/sharings/new" className="btn btn-primary btn-md">첫 나누기 쓰기</Link>}
      >
        <SharingList sharings={recent.data ?? []} />
      </StatusView>
    </div>
  );
};

export default HomePage;
