import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { supabase, requireSupabase } from '../lib/supabase';

const AuthContext = createContext(null);

// 보너스 1·3: 로그인 사용자를 전역 상태(Context)로 관리
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(Boolean(supabase));

  // 의존성 [] : 앱 시작(마운트) 때 1회만 세션 확인 + 구독, 언마운트 때 구독 해제
  // (supabase 는 모듈 상수, setUser·setIsAuthLoading 은 React 가 참조를 보장하므로 의존성 불필요)
  useEffect(() => {
    if (!supabase) return undefined;

    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setIsAuthLoading(false);
    });

    // 로그인·로그아웃·토큰 갱신이 일어나면 user 상태를 갱신
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const value = useMemo(() => {
    const signUp = async ({ email, password, nickname }) => {
      const { data, error } = await requireSupabase().auth.signUp({
        email,
        password,
        options: { data: { nickname } },
      });
      if (error) throw new Error(toAuthMessage(error));
      // 이메일 인증을 켠 프로젝트는 session 이 null → 인증 메일 확인 필요
      return { needsEmailConfirm: !data.session };
    };

    const signIn = async ({ email, password }) => {
      const { error } = await requireSupabase().auth.signInWithPassword({ email, password });
      if (error) throw new Error(toAuthMessage(error));
    };

    const signOut = async () => {
      await requireSupabase().auth.signOut();
    };

    // 비밀번호 찾기: 재설정 메일 발송. 메일 링크를 누르면 /reset-password 로 돌아오며 임시 세션이 생김
    // (redirectTo 주소는 Supabase 대시보드 > Authentication > URL Configuration > Redirect URLs 에 등록 필요)
    const requestPasswordReset = async (email) => {
      const { error } = await requireSupabase().auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw new Error(toAuthMessage(error));
    };

    // 새 비밀번호 저장 (재설정 링크로 들어온 세션 또는 로그인 상태에서만 동작)
    const updatePassword = async (password) => {
      const { error } = await requireSupabase().auth.updateUser({ password });
      if (error) throw new Error(toAuthMessage(error));
    };

    return {
      user,
      nickname: user?.user_metadata?.nickname ?? user?.email?.split('@')[0] ?? '',
      isAuthLoading,
      signUp,
      signIn,
      signOut,
      requestPasswordReset,
      updatePassword,
    };
  }, [user, isAuthLoading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

const toAuthMessage = (error) => {
  const msg = error.message ?? '';
  if (/Invalid login credentials/i.test(msg)) return '이메일 또는 비밀번호가 올바르지 않습니다.';
  if (/already registered/i.test(msg)) return '이미 가입된 이메일입니다.';
  if (/Email not confirmed/i.test(msg)) return '이메일 인증을 완료한 뒤 로그인하세요.';
  if (/Password should be/i.test(msg)) return '비밀번호는 6자 이상이어야 합니다.';
  if (/different from the old password/i.test(msg)) return '이전과 다른 비밀번호를 입력하세요.';
  if (/Auth session missing/i.test(msg)) return '재설정 링크가 만료되었습니다. 비밀번호 찾기를 다시 진행하세요.';
  if (/rate limit|security purposes/i.test(msg)) return '요청이 너무 많습니다. 잠시 후 다시 시도하세요.';
  return msg || '인증 요청에 실패했습니다.';
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth 는 AuthProvider 안에서만 사용할 수 있습니다.');
  return ctx;
};
