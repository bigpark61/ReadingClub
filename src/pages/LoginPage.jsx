import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import Input from '../components/Input';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

const LoginPage = () => {
  const { user, signIn } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from ?? '/sharings';

  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user && !isSubmitting) return <Navigate to={from} replace />;

  const handleChange = (e) => setValues((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!values.email.trim()) nextErrors.email = '이메일을 입력하세요.';
    if (!values.password) nextErrors.password = '비밀번호를 입력하세요.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    setSubmitError('');
    try {
      await signIn({ email: values.email.trim(), password: values.password });
      showToast('로그인되었습니다.');
      navigate(from, { replace: true });
    } catch (err) {
      setSubmitError(err.message);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page page-auth">
      <h1>로그인</h1>
      {location.state?.from && <p className="muted">글쓰기·수정은 로그인 후 이용할 수 있습니다.</p>}
      <form className="form" onSubmit={handleSubmit} noValidate>
        {submitError && <div className="form-alert" role="alert">{submitError}</div>}
        <Input id="email" name="email" type="email" label="이메일" autoComplete="email" value={values.email} onChange={handleChange} error={errors.email} />
        <Input id="password" name="password" type="password" label="비밀번호" autoComplete="current-password" value={values.password} onChange={handleChange} error={errors.password} />
        <Button type="submit" isLoading={isSubmitting}>{isSubmitting ? '로그인 중...' : '로그인'}</Button>
      </form>
      <p className="auth-switch">
        비밀번호를 잊으셨나요? <Link to="/forgot-password" className="text-link">비밀번호 찾기</Link>
      </p>
      <p className="auth-switch">
        아직 회원이 아니신가요? <Link to="/signup" className="text-link">회원가입</Link>
      </p>
    </div>
  );
};

export default LoginPage;
