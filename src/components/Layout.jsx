import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

const navClass = ({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`;

// 공통 레이아웃: 헤더(네비게이션) + 페이지 영역(Outlet) + 푸터
const Layout = () => {
  const { user, nickname, signOut } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    showToast('로그아웃되었습니다.');
    navigate('/');
  };

  return (
    <div className="app">
      <header className="header">
        <nav className="nav container">
          <NavLink to="/" className="logo">책잇다</NavLink>
          <div className="nav-links">
            <NavLink to="/sharings" end className={navClass}>독서나누기</NavLink>
            <NavLink to="/sharings/new" className={navClass}>글쓰기</NavLink>
            {user ? (
              <>
                <span className="nav-user">{nickname}님</span>
                <button type="button" className="nav-link nav-button" onClick={handleSignOut}>로그아웃</button>
              </>
            ) : (
              <NavLink to="/login" className={navClass}>로그인</NavLink>
            )}
          </div>
        </nav>
      </header>
      <main className="main container">
        <Outlet />
      </main>
      <footer className="footer">© 2026 독서회 독서나누기</footer>
    </div>
  );
};

export default Layout;
