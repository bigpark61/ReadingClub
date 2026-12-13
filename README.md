# 책잇다 · 독서회 독서나누기

독서회의 월간 독서나누기(키워드 3개, 느낀점, 질문, 미니에세이)를 기록하고 공유하는 React SPA입니다.

- **배포 URL:** https://(배포 후 입력).vercel.app
- **GitHub:** https://github.com/bigpark61/ReadingClub

## 기술 스택

| 구분 | 사용 기술 |
|---|---|
| 프론트엔드 | React 18, React Router 6, Vite 5, JavaScript |
| 백엔드 | Supabase (PostgreSQL, Auth) |
| 스타일 | 순수 CSS (CSS 변수) |
| 배포 | Vercel |

## 로컬 실행 방법

```bash
git clone https://github.com/bigpark61/ReadingClub.git
cd ReadingClub
npm install
cp .env.example .env        # Windows: copy .env.example .env
# .env 에 Supabase URL과 anon key 입력
npm run dev                 # http://localhost:5173
```

Supabase 테이블은 `supabase/schema.sql` 을 Supabase SQL Editor에서 실행해 만듭니다.

## 주요 기능

- 회원가입 / 로그인 / 로그아웃 (Supabase Auth)
- 이달의 책 안내 (월별)
- 독서나누기 등록·조회·수정·삭제 (키워드 3개, 느낀점, 질문, 미니에세이 선택)
- 월 이동, 키워드 칩으로 필터
- 공유하기 (모바일 공유 시트 / 링크 복사)
- 로딩·에러·빈 상태를 모든 화면에서 같은 컴포넌트로 처리

## 라우트

| 경로 | 화면 | 접근 |
|---|---|---|
| `/` | 홈 (이달의 책 + 최근 나누기) | 누구나 |
| `/sharings` | 목록 (`?month=`, `?keyword=`) | 누구나 |
| `/sharings/:id` | 상세 | 누구나 (공유 링크) |
| `/sharings/new` | 등록 | 로그인 |
| `/sharings/:id/edit` | 수정 | 로그인 + 작성자 |
| `/login`, `/signup` | 로그인, 회원가입 | 누구나 |
| `*` | Not Found | 누구나 |

## 폴더 구조

```
src/
├─ pages/        라우트 단위 화면 (8개)
├─ components/   재사용 UI 컴포넌트 (Button, Input, StatusView, KeywordInput …)
├─ hooks/        데이터 조회 커스텀 훅 (useSharings, useSharingDetail, useMonthlyBook)
├─ contexts/     전역 상태 (AuthContext, ToastContext)
└─ lib/          Supabase 클라이언트, API 함수, 검증, 날짜 유틸
supabase/schema.sql   테이블 + RLS 정책 + 샘플 데이터
```

## 보너스 과제

- [x] 전역 상태: 로그인 사용자(AuthContext), 알림(ToastContext)
- [x] 성능 최적화: `React.memo`(SharingCard), `useMemo`(키워드 필터), `useCallback`(필터 핸들러)
- [x] 인증: Supabase Auth + 보호 라우트(ProtectedRoute)

## 환경변수

| 이름 | 설명 |
|---|---|
| `VITE_SUPABASE_URL` | Supabase Project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon public key |

`.env` 는 `.gitignore` 에 포함되어 GitHub에 올라가지 않습니다. 배포할 때는 Vercel 대시보드의 Environment Variables 에 같은 이름으로 등록합니다.
