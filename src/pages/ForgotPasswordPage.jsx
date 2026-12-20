import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import Input from '../components/Input';
import { useAuth } from '../contexts/AuthContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// 비밀번호 찾기 1단계: 가입한 이메일로 재설정 링크 발송
const ForgotPasswordPage = () => {
  const { requestPasswordReset } = useAuth();

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sentTo, setSentTo] = useState('');

  if (sentTo) {
    return (
      <div className="page page-auth">
        <EmptyState message={`${sentTo} 로 비밀번호 재설정 메일을 보냈습니다.`}>
          <p className="muted">메일의 링크를 눌러 새 비밀번호를 설정하세요. 메일이 보이지 않으면 스팸함을 확인하세요.</p>
          <Link to="/login" className="btn btn-primary btn-md">로그인하러 가기</Link>
        </EmptyState>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!EMAIL_REGEX.test(trimmed)) {
      setError('올바른 이메일 형식이 아닙니다.');
      return;
    }
    setError('');
    setIsSubmitting(true);
    setSubmitError('');
    try {
      await requestPasswordReset(trimmed);
      setSentTo(trimmed);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page page-auth">
      <h1>비밀번호 찾기</h1>
      <p className="muted">가입한 이메일을 입력하면 비밀번호 재설정 링크를 보내 드립니다.</p>
      <form className="form" onSubmit={handleSubmit} noValidate>
        {submitError && <div className="form-alert" role="alert">{submitError}</div>}
        <Input id="email" name="email" type="email" label="이메일" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={error} />
        <Button type="submit" isLoading={isSubmitting}>{isSubmitting ? '보내는 중...' : '재설정 메일 보내기'}</Button>
      </form>
      <p className="auth-switch">
        비밀번호가 기억나셨나요? <Link to="/login" className="text-link">로그인</Link>
      </p>
    </div>
  );
};

export default ForgotPasswordPage;
