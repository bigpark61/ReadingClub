import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import NotFoundPage from './pages/NotFoundPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import SharingDetailPage from './pages/SharingDetailPage';
import SharingEditPage from './pages/SharingEditPage';
import SharingListPage from './pages/SharingListPage';
import SharingNewPage from './pages/SharingNewPage';
import SignupPage from './pages/SignupPage';

const App = () => (
  <Routes>
    <Route element={<Layout />}>
      <Route path="/" element={<HomePage />} />
      <Route path="/sharings" element={<SharingListPage />} />
      <Route path="/sharings/:id" element={<SharingDetailPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      {/* 로그인한 회원만 접근 (보호 라우트) */}
      <Route element={<ProtectedRoute />}>
        <Route path="/sharings/new" element={<SharingNewPage />} />
        <Route path="/sharings/:id/edit" element={<SharingEditPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Route>
  </Routes>
);

export default App;
