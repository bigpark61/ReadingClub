import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import Input from '../components/Input';
import Loading from '../components/Loading';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

const PASSWORD_MIN = 6;

// 재설정 링크가 만료·사용됨이면 Supabase 가 주소 뒤에 error_code 를 붙여 돌려보냄
const readLinkError = () => {
  const params = new URLSearchParams(window.location.hash.slice(1) || window.location.search);
  return params.get('error_code') || params.get('error') || '';
};

// 비밀번호 찾기 2단계: 메일 링크로 들어와 새 비밀번호 설정
const ResetPasswordPage = () => {
  const { user, isAuthLoading, updatePassword } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();

  // 첫 렌더 때 1회만 읽음 (Supabase 가 처리 후 주소의 해시를 지우기 때문)
  const [linkError] = useState(readLinkError);
  const [values, setValues] = useState({ password: '', passwordConfirm: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthLoading) return <Loading message="재설정 링크를 확인하는 중..." />;

  if (!user) {
    return (
      <div className="page page-auth">
        <EmptyState message={linkError ? '재설정 링크가 만료되었거나 이미 사용되었습니다.' : '유효한 재설정 링크로 접속해 주세요.'}>
          <p className="muted">비밀번호 찾기를 다시 진행해 새 메일을 받으세요.</p>
          <Link to="/forgot-password" className="btn btn-primary btn-md">비밀번호 찾기</Link>
        </EmptyState>
      </div>
    );
  }

  const handleChange = (e) => setValues((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (values.password.length < PASSWORD_MIN) nextErrors.password = `비밀번호는 ${PASSWORD_MIN}자 이상이어야 합니다.`;
    if (values.password !== values.passwordConfirm) nextErrors.passwordConfirm = '비밀번호가 일치하지 않습니다.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    setSubmitError('');
    try {
      await updatePassword(values.password);
      showToast('비밀번호가 변경되었습니다.');
      navigate('/sharings', { replace: true });
    } catch (err) {
      setSubmitError(err.message);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page page-auth">
      <h1>새 비밀번호 설정</h1>
      <p className="muted">{user.email} 계정의 새 비밀번호를 입력하세요.</p>
      <form className="form" onSubmit={handleSubmit} noValidate>
        {submitError && <div className="form-alert" role="alert">{submitError}</div>}
        <Input id="password" name="password" type="password" label="새 비밀번호" autoComplete="new-password" value={values.password} onChange={handleChange} error={errors.password} />
        <Input id="passwordConfirm" name="passwordConfirm" type="password" label="새 비밀번호 확인" autoComplete="new-password" value={values.passwordConfirm} onChange={handleChange} error={errors.passwordConfirm} />
        <Button type="submit" isLoading={isSubmitting}>{isSubmitting ? '저장 중...' : '비밀번호 변경'}</Button>
      </form>
    </div>
  );
};

export default ResetPasswordPage;
