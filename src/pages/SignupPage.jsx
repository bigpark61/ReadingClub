import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import Input from '../components/Input';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_MIN = 6;

const validate = ({ nickname, email, password, passwordConfirm }) => {
  const errors = {};
  if (!nickname.trim()) errors.nickname = '닉네임을 입력하세요.';
  else if (nickname.trim().length > 10) errors.nickname = '닉네임은 10자 이내로 입력하세요.';
  if (!EMAIL_REGEX.test(email.trim())) errors.email = '올바른 이메일 형식이 아닙니다.';
  if (password.length < PASSWORD_MIN) errors.password = `비밀번호는 ${PASSWORD_MIN}자 이상이어야 합니다.`;
  if (password !== passwordConfirm) errors.passwordConfirm = '비밀번호가 일치하지 않습니다.';
  return errors;
};

const SignupPage = () => {
  const { user, signUp } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();

  const [values, setValues] = useState({ nickname: '', email: '', password: '', passwordConfirm: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [needsEmailConfirm, setNeedsEmailConfirm] = useState(false);

  if (user && !isSubmitting) return <Navigate to="/sharings" replace />;

  if (needsEmailConfirm) {
    return (
      <div className="page page-auth">
        <EmptyState message="인증 메일을 보냈습니다. 메일의 링크를 누른 뒤 로그인하세요.">
          <Link to="/login" className="btn btn-primary btn-md">로그인하러 가기</Link>
        </EmptyState>
      </div>
    );
  }

  const handleChange = (e) => setValues((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    setSubmitError('');
    try {
      const result = await signUp({ email: values.email.trim(), password: values.password, nickname: values.nickname.trim() });
      if (result.needsEmailConfirm) {
        setNeedsEmailConfirm(true);
        setIsSubmitting(false);
        return;
      }
      showToast('가입을 환영합니다!');
      navigate('/sharings', { replace: true });
    } catch (err) {
      setSubmitError(err.message);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page page-auth">
      <h1>회원가입</h1>
      <form className="form" onSubmit={handleSubmit} noValidate>
        {submitError && <div className="form-alert" role="alert">{submitError}</div>}
        <Input id="nickname" name="nickname" label="닉네임" hint="독서나누기에 작성자로 표시됩니다." value={values.nickname} onChange={handleChange} error={errors.nickname} />
        <Input id="email" name="email" type="email" label="이메일" autoComplete="email" value={values.email} onChange={handleChange} error={errors.email} />
        <Input id="password" name="password" type="password" label="비밀번호" autoComplete="new-password" value={values.password} onChange={handleChange} error={errors.password} />
        <Input id="passwordConfirm" name="passwordConfirm" type="password" label="비밀번호 확인" autoComplete="new-password" value={values.passwordConfirm} onChange={handleChange} error={errors.passwordConfirm} />
        <Button type="submit" isLoading={isSubmitting}>{isSubmitting ? '가입 중...' : '가입하기'}</Button>
      </form>
      <p className="auth-switch">
        이미 회원이신가요? <Link to="/login" className="text-link">로그인</Link>
      </p>
    </div>
  );
};

export default SignupPage;
