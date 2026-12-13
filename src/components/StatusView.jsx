import EmptyState from './EmptyState';
import ErrorState from './ErrorState';
import Loading from './Loading';

/**
 * 로딩/에러/빈 상태를 모든 화면에서 같은 방식으로 처리하는 컴포넌트
 * status 가 'success' 일 때만 children 을 그린다.
 */
const StatusView = ({ status, error, onRetry, loadingMessage, emptyMessage, emptyAction, children }) => {
  if (status === 'loading') return <Loading message={loadingMessage} />;
  if (status === 'error') return <ErrorState message={error} onRetry={onRetry} />;
  if (status === 'empty') return <EmptyState message={emptyMessage}>{emptyAction}</EmptyState>;
  return children;
};

export default StatusView;
