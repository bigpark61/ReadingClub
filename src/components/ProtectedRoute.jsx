import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Loading from './Loading';

// 보너스 3: 로그인하지 않으면 /login 으로 보내고, 로그인 후 원래 주소로 돌아오게 from 을 전달
const ProtectedRoute = () => {
  const { user, isAuthLoading } = useAuth();
  const location = useLocation();

  if (isAuthLoading) return <Loading message="로그인 상태를 확인하는 중..." />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
};

export default ProtectedRoute;
