import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';

const NotFoundPage = () => (
  <div className="page">
    <EmptyState message="404 · 페이지를 찾을 수 없습니다.">
      <Link to="/" className="btn btn-primary btn-md">홈으로</Link>
    </EmptyState>
  </div>
);

export default NotFoundPage;
