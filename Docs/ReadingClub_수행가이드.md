# ReadingClub(독서나누기) React 과제 수행 가이드

> **과제:** AI/SW 도구학습 (AI/SW Basic) · 웹 기초와 프론트엔드 — 버튼 누르면 화면이 스르륵 바뀌는 요즘 웹사이트 만들기 (React SPA)
> **수행자:** 박경부 (이노베이션 아카데미 올인원 과정)
> **서비스:** 책잇다 · 독서회 월간 독서나누기 관리 (서비스명은 임시, 변경 가능)
> **저장소:** https://github.com/bigpark61/ReadingClub
> **배포:** https://reading-club-phi.vercel.app/ (Vercel, 2026-12-16 배포)
> **작성일:** 2026-12-13 · **최종 수정:** 2026-12-20 (커밋 `b0078b1` 기준)

---

## 목차

1. [과제 개요와 서비스 설계](#1-과제-개요와-서비스-설계)
2. [진행 현황](#2-진행-현황)
3. [단계별 수행 절차](#3-단계별-수행-절차)
4. [요구사항별 구현 위치](#4-요구사항별-구현-위치)
5. [보너스 과제](#5-보너스-과제)
6. [테스트 체크리스트](#6-테스트-체크리스트)
7. [평가 대비: 과제 목표 답변 정리](#7-평가-대비-과제-목표-답변-정리)
8. [용어 정리](#8-용어-정리)

---

## 1. 과제 개요와 서비스 설계

### 과제 핵심
- React로 SPA 1개: 라우트 5개 이상, 핵심 데이터 1종 CRUD, 폼 검증, 로딩/에러/빈 상태 통일, 배포
- 평가 기준은 백엔드가 아니라 **React 구조와 데이터 흐름**
- 백엔드는 Supabase 또는 Firebase 중 하나 → **Supabase** 선택

### 기능 배치 (단일 핵심 데이터 원칙)
| 기능 | 처리 방식 | 미션에서의 의미 |
|---|---|---|
| 독서나누기 | **핵심 CRUD 데이터** (`sharings` 테이블) | 필수 요구사항 전체 |
| 미니에세이 | 독서나누기의 선택 필드 `essay` | 별도 테이블 없음 |
| 이달의 책 | 조회 전용 (`monthly_books`, 대시보드에서 입력) | 목록 상단 표시 |
| 회원가입 | Supabase Auth, 닉네임은 `user_metadata` | 보너스 3 |
| 공유 | Web Share API / 클립보드 복사 | 백엔드 작업 없음 |

### 핵심 데이터 `sharings`
| 컬럼 | 내용 |
|---|---|
| `id` | 자동 증가 번호 |
| `month` | 나눔 월 `YYYY-MM` |
| `book_title` | 책 제목 |
| `keywords` | 키워드 배열, **정확히 3개** (DB에서도 검사) |
| `impression` | 느낀점 |
| `question` | 나누고 싶은 질문 |
| `essay` | 미니에세이 (선택, 없으면 `null`) |
| `author_id`, `author_name` | 작성자 id, 닉네임 |
| `created_at`, `updated_at` | 작성·수정 시각 (수정 시 트리거로 자동 갱신) |

### 권한 (RLS)
| 동작 | 허용 대상 |
|---|---|
| 조회 | 누구나 (공유 링크를 받은 비회원 포함) |
| 등록 | 로그인 회원 |
| 수정·삭제 | 작성자 본인 |

> 과제는 RLS가 필수가 아니지만, anon key는 브라우저에 공개되는 값이라 RLS가 없으면 누구나 남의 글을 지울 수 있습니다. 실제 독서회에서 쓸 것을 고려해 넣었습니다.

---

## 2. 진행 현황

### ✅ 완료
| 항목 | 내용 |
|---|---|
| 서비스 설계 | 기능 배치, 데이터 구조, 권한 |
| `supabase/schema.sql` | 테이블 2개, 트리거, RLS 정책, 이달의 책 샘플 3건 |
| React 코드 전체 | 페이지 8개, 재사용 컴포넌트 16개, 커스텀 훅 4개, Context 2개 |
| 빌드 확인 | `npm run build` 성공 |
| 동작 확인 | 가짜(mock) Supabase로 브라우저 자동 테스트 33개 항목 통과 (목록·필터·상세·로그인·등록·수정·공유·삭제·에러·재시도·404) |
| README.md | 실행 방법, 기술 스택, 라우트, 보너스, 배포 URL, CRUD 스크린샷 8장, Supabase 선택 이유·문제 해결, useEffect 의존성 규칙 (2026-12-19) |
| GitHub push | `main` 브랜치, 커밋 3개. `.env`와 Supabase 키가 커밋에 없음을 확인 (2026-12-20) |
| Supabase 연결 | 배포본에서 가입·저장이 동작하므로 프로젝트와 테이블 생성 완료 |
| Vercel 배포 | https://reading-club-phi.vercel.app/ (2026-12-16) |
| 배포 URL에서 CRUD 확인 | 등록 → 조회 → 수정 → 삭제 동작. 증빙: 저장소 `docs/screenshots/` 8장 (2026-12-19) |
| 개발 서버 포트 변경 | 5173 → **3000** (Windows가 5173을 예약해 사용 불가, `vite.config.js`) |

### ⏳ 남은 작업 (직접 수행)
| 항목 | 절차 |
|---|---|
| 배포 URL에서 CRUD 외 항목 확인 (폼 검증, 키워드 필터, 권한, 공유, 404, 새로고침) | 6-2 |
| 상태별 UI 확인 (로딩, 빈 상태, 에러, 제출 실패) | 6-3 |
| 남은 스크린샷 추가 | 6-4 |
| 시연용 글 정리 ("배포 시연용 독서나누기" 2건이 12월 19일 화면에 남아 있음) | 작성 계정(시연계정)으로 로그인해 삭제 |

### ❓ 완료 여부 미확인 (저장소만으로는 알 수 없음)
| 항목 | 확인 방법 |
|---|---|
| Supabase Site URL을 Vercel 주소로 변경 | 3-4의 5 |
| 로컬에서 `.env`로 실행 | 3-2 |

### ⚠️ 결정이 필요한 사항
| 항목 | 내용 | 기본값 |
|---|---|---|
| 이메일 인증 | Supabase 기본값은 가입 시 인증 메일 발송. 켜 두면 메일 링크를 눌러야 로그인 가능 | 테스트 중에는 끄는 것을 권장 (3-1) |
| 서비스명 | 헤더 로고·`<title>`이 "책잇다" | `Layout.jsx`, `index.html`에서 변경 |
| 공개 범위 | 비회원도 공유 링크로 글을 볼 수 있음 | 회원만 보게 하려면 RLS 조회 정책 변경 |
| 제출용 데이터 | 실제 회원의 글은 외부에 공개됨 | 제출 시에는 샘플 글 사용 |

### 🔧 알려진 개선점 (코드 미반영, 선택)
| 항목 | 내용 | 조치 |
|---|---|---|
| 책 제목 길이 검증 | DB는 100자까지만 허용하지만 화면은 빈 값만 검사. 넘기면 저장 단계에서 영어 오류가 보일 수 있음 | `validateSharing.js`에 100자 검사 추가 |
| 권한 없는 삭제 | RLS가 막아 글은 남지만 오류가 나지 않음 (0행 처리) | `deleteSharing`에도 `.select('id').single()` 추가 |
| 닉네임 위조 | `author_id`는 RLS가 검사하지만 `author_name`은 브라우저가 보낸 값을 그대로 저장 | DB 트리거로 닉네임을 채우기 |
| 화면 전환 효과 | 새로고침 없이 바뀌지만 페이지 전환 애니메이션은 없음 | `index.css`의 `.page`에 애니메이션 추가 |

---

## 3. 단계별 수행 절차

### 3-1. Supabase 설정
1. https://supabase.com 로그인 → **New project** (Region: Northeast Asia (Seoul) 권장) → DB 비밀번호 저장
2. 왼쪽 메뉴 **SQL Editor** → `supabase/schema.sql` 전체 붙여넣기 → **Run**
3. **Table Editor**에서 `monthly_books`(3행), `sharings`(0행) 확인
4. (권장) **Authentication → Sign In / Providers → Email**에서 **Confirm email** 끄기
   - 켜 둔 경우: 가입 후 "인증 메일을 보냈습니다" 화면이 나오고, 메일 링크를 눌러야 로그인 가능
5. **Project Settings → API**(또는 API Keys)에서 **Project URL**과 **anon public key** 복사
   - 새 형식의 `sb_publishable_...` 키도 같은 자리에 넣으면 동작함
   - `service_role`/`secret` 키는 절대 프론트엔드에 넣지 않음

> 대시보드 메뉴 이름은 Supabase 업데이트에 따라 조금씩 다를 수 있습니다.

### 3-2. 로컬 실행
```bash
cd ReadingClub
npm install
cp .env.example .env          # Windows: copy .env.example .env
```
`.env`
```
VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=복사한_anon_key
```
```bash
npm run dev                   # http://localhost:3000
```
- `.env`를 고친 뒤에는 `npm run dev`를 **다시 시작**해야 반영됨
- 포트는 `vite.config.js`에서 지정: 개발 서버 3000, 빌드 미리보기(`npm run preview`) 3001
- 환경변수가 없으면 화면에 "Supabase 환경변수가 설정되지 않았습니다" 에러가 표시됨 (의도된 동작)

### 3-3. GitHub
1. GitHub에서 `ReadingClub` 저장소 생성 (README 추가하지 않음)
2. 터미널:
```bash
git init
git add .
git status                    # .env 가 목록에 없는지 반드시 확인
git commit -m "init: React + Supabase 독서나누기 프로젝트"
git branch -M main
git remote add origin https://github.com/bigpark61/ReadingClub.git
git push -u origin main
```

**커밋을 나눠서 기록하고 싶다면 (예시)**
```bash
git commit -m "init: Vite React 프로젝트, 폴더 구조"
git commit -m "feat: Supabase 스키마와 클라이언트"
git commit -m "feat: 공통 레이아웃과 라우팅, NotFound"
git commit -m "feat: 재사용 컴포넌트와 StatusView"
git commit -m "feat: 독서나누기 목록·상세 + 커스텀 훅"
git commit -m "feat: 등록·수정 폼, 키워드 입력, 검증"
git commit -m "feat: 삭제, 공유, 토스트 알림"
git commit -m "feat: 회원가입·로그인, 보호 라우트"
git commit -m "docs: README"
```

### 3-4. Vercel 배포
1. https://vercel.com → GitHub로 로그인 → **Add New → Project** → `ReadingClub` Import
2. Framework Preset: **Vite** (자동 인식), Build Command `npm run build`, Output `dist`
3. **Environment Variables**에 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` 두 개 등록
4. **Deploy** → 발급된 URL 접속
5. Supabase **Authentication → URL Configuration**의 **Site URL**을 Vercel 주소로 변경 (인증 메일 링크가 배포 주소로 가도록)
6. 배포 URL에서 6장 체크리스트 다시 확인

**자주 생기는 문제**
| 증상 | 원인 | 해결 |
|---|---|---|
| 배포 후 "환경변수가 설정되지 않았습니다" | Vercel에 환경변수 미등록, 또는 등록 후 재배포 안 함 | 등록 후 **Deployments → Redeploy** |
| `/sharings/1`에서 새로고침하면 404 | SPA 경로를 서버가 모름 | `vercel.json`(포함됨)의 rewrites가 처리. Netlify는 `public/_redirects`(포함됨) |
| 등록 시 "권한이 없습니다" | 로그아웃 상태이거나 RLS 정책 누락 | 다시 로그인, `schema.sql` 재실행 |

### 3-5. README 마무리
- ✅ 배포 URL 입력
- ✅ CRUD 스크린샷 8장 추가 (`docs/screenshots/`)
- ⏳ 남은 스크린샷 추가 (6-4 목록)

---

## 4. 요구사항별 구현 위치

### 4-1. 프로젝트 기본 구성
```
ReadingClub/
├─ index.html
├─ vite.config.js         개발 서버 포트 3000
├─ docs/screenshots/      배포본 CRUD 증빙 8장
├─ vercel.json            SPA 새로고침 처리
├─ .env.example           환경변수 예시 (.env 는 .gitignore)
├─ supabase/schema.sql
├─ public/_redirects      (Netlify용)
└─ src/
   ├─ main.jsx            BrowserRouter + ToastProvider + AuthProvider
   ├─ App.jsx             라우트 정의
   ├─ index.css
   ├─ pages/              라우트 단위 화면
   ├─ components/         재사용 컴포넌트
   ├─ hooks/              커스텀 훅
   ├─ contexts/           전역 상태
   └─ lib/                Supabase, API, 검증, 날짜, 변환
```
- 공통 레이아웃: `components/Layout.jsx` (헤더 네비 + `<Outlet />` + 푸터)를 모든 라우트의 부모로 둠

### 4-2. 라우팅 (8개)
| 경로 | 페이지 | 비고 |
|---|---|---|
| `/` | `HomePage` | 이달의 책 + 최근 6건 |
| `/sharings` | `SharingListPage` | **목록**, `?month=` `?keyword=` |
| `/sharings/:id` | `SharingDetailPage` | **상세**, 공유 대상 |
| `/sharings/new` | `SharingNewPage` | 보호 라우트 |
| `/sharings/:id/edit` | `SharingEditPage` | 보호 라우트 + 작성자 확인 |
| `/login` | `LoginPage` | |
| `/signup` | `SignupPage` | |
| `*` | `NotFoundPage` | **잘못된 주소** |

### 4-3. 컴포넌트 설계 (재사용 16개, 모두 prop으로 동작이 달라짐)
| 컴포넌트 | 주요 prop | 역할 |
|---|---|---|
| `Button` | `variant`, `size`, `isLoading` | 진행 중이면 스피너 + 비활성화 |
| `Input` | `label`, `error`, `hint` | 입력칸 + 에러 표시 |
| `TextArea` | `showCount`, `minCount` | 글자 수 실시간 표시 |
| `Loading` | `message` | 스피너 |
| `ErrorState` | `message`, `onRetry` | 실패 문구 + 다시 시도 |
| `EmptyState` | `message`, `children` | 빈 상태 + 행동 버튼 |
| `StatusView` | `status`, `error`, `onRetry`, `emptyMessage` | **로딩/에러/빈 상태 통합** |
| `KeywordChips` | `keywords`, `onSelect`, `onRemove`, `activeKeyword` | 표시용 / 필터용 / 삭제용 칩 |
| `KeywordInput` | `keywords`, `onChange`, `error` | Enter로 추가, 3개면 비활성화 |
| `MonthPicker` | `month`, `onChange` | 이전·다음 달 |
| `BookBanner` | `book` | 이달의 책 |
| `ShareButton` | `title`, `text` | 공유 시트 / 링크 복사 |
| `Toast` | `message`, `type` | 알림 |
| `SharingCard` | `sharing`, `onKeywordSelect` | 목록 카드 (`React.memo`) |
| `SharingList` | `sharings` | 카드 그리드 |
| `SharingForm` | `initialValues`, `onSubmit`, `submitLabel` | **등록·수정 공용 폼** |

- 페이지 컴포넌트(`pages/`)는 데이터 조회·이동·저장만 담당, UI 컴포넌트(`components/`)는 props만 받아 그림
- 로딩/에러/빈 상태는 모든 페이지가 `StatusView` 하나로 처리 → 문구·모양이 항상 같음

### 4-4. 상태 관리
| 상태 | 위치 | 방식 |
|---|---|---|
| 폼 입력 | `SharingForm`의 `values` | controlled input, 객체 하나로 관리 |
| 폼 에러·제출 중·제출 실패 | `SharingForm`의 `errors`, `isSubmitting`, `submitError` | |
| 키워드 입력 중인 글자 | `KeywordInput`의 `draft` | 부모가 알 필요 없는 상태는 자식에 둠 |
| 목록·상세 데이터, 로딩/에러 | 커스텀 훅 `useAsyncData` | `data`, `status`, `error`, `reload` |
| 월·키워드 필터 | URL 쿼리 (`useSearchParams`) | 새로고침·공유해도 유지 |
| 삭제 확인 단계 | `SharingDetailPage`의 `isConfirming` | |
| 로그인 사용자 | `AuthContext` | 전역 |
| 알림 | `ToastContext` | 전역 |

**커스텀 훅 구조**
```
useAsyncData(fetcher)          공통: 요청 → loading → success / empty / error
 ├─ useSharings({ month })      목록
 ├─ useSharingDetail(id)        상세
 └─ useMonthlyBook(month)       이달의 책
```
```js
export const useSharings = ({ month, limit } = {}) => {
  const fetcher = useCallback(() => fetchSharings({ month, limit }), [month, limit]);
  return useAsyncData(fetcher);   // month 가 바뀌면 fetcher 가 바뀌고 → useEffect 가 다시 실행
};
```

### 4-5. CRUD 흐름
| 동작 | 흐름 | 파일 |
|---|---|---|
| 목록 | `useSharings({ month })` → `StatusView` → `SharingList` | `SharingListPage` |
| 상세 | `useParams()`의 `id` → `useSharingDetail(id)` | `SharingDetailPage` |
| 등록 | 폼 제출 → `createSharing` → 토스트 → `/sharings/:id`로 이동 | `SharingNewPage` |
| 수정 | 기존 값 조회 → `toFormValues` → 폼 → `updateSharing` → 상세로 이동 | `SharingEditPage` |
| 삭제 | [삭제] → [정말 삭제] → `deleteSharing` → 토스트 → 해당 월 목록으로 이동 | `SharingDetailPage` |

- DB(snake_case) ↔ 폼(camelCase) 변환은 `lib/sharingMapper.js` 한곳에 모음
- Supabase 오류는 `lib/sharingsApi.js`의 `unwrap()`이 한국어 메시지로 바꿔 `throw`
- 수정은 `.select('id').single()`로 수정된 행을 돌려받아, 권한이 없어 0행이면 오류로 처리. 삭제에는 이 처리가 없음 (2장 개선점)

### 4-6. 폼 UX
| 요구사항 | 구현 |
|---|---|
| 필수값 검증 | 책 제목, 키워드 3개, 느낀점, 질문 / 에세이를 켜면 100자 이상 (`lib/validateSharing.js`) |
| 키워드 개별 검증 | 15자 이내, 중복 불가, 3개 초과 불가 |
| 에러 표시 위치 | 각 입력칸 바로 아래 + 빨간 테두리 |
| 실시간 재검사 | 제출을 한 번 시도한 뒤에는 입력할 때마다 다시 검사 |
| 제출 중 표시 | 버튼에 스피너 + "저장 중..." + 비활성화 |
| 요청 실패 표시 | 폼 상단 빨간 박스 "저장에 실패했습니다: 원인", 입력값은 유지 |

### 4-7. 이벤트 → 상태 변경 → 렌더링 변화 (8곳)
| # | 이벤트 | 상태 변경 | 렌더링 변화 |
|---|---|---|---|
| 1 | 월 이동 버튼 클릭 | URL `month` | 이달의 책 + 목록이 그 달로 바뀜 |
| 2 | 키워드 칩 클릭 | URL `keyword` | 목록이 걸러지고, 필터 바 표시, 칩 강조 |
| 3 | 폼 입력 | `values` | 미리보기 카드가 즉시 바뀜 |
| 4 | 키워드 Enter | `values.keywords` | 칩 추가, 3개면 입력창 비활성화 |
| 5 | 에세이 체크 | `values.hasEssay` | 에세이 입력란 표시, 글자 수 표시 |
| 6 | 저장 성공 | 토스트 상태 | 알림 표시 후 상세로 이동 |
| 7 | 삭제 클릭 | `isConfirming` | 버튼 영역이 "정말 삭제할까요?"로 바뀜 |
| 8 | 로그인/로그아웃 | `AuthContext.user` | 헤더 메뉴, 수정·삭제 버튼 표시 여부 |

---

## 5. 보너스 과제

| 과제 | 요구 | 수행 결과 |
|---|---|---|
| 1. 전역 상태 | 로그인 사용자, 테마, 알림 중 **하나** | **두 개** 구현: 로그인 사용자, 알림 (테마는 하지 않음) |
| 2. 성능 최적화 | `useMemo`/`useCallback`/`React.memo` 중 **1개 이상** | **세 가지 모두** 적용 |
| 3. 인증 | Supabase/Firebase Auth 로그인 + 보호 라우트 | Supabase Auth + `ProtectedRoute`, DB의 RLS까지 적용 |

### 보너스 1: 전역 상태 ✅
**왜 필요한가**: 로그인 정보는 헤더, 상세, 글쓰기 등 여러 화면이 함께 씁니다. props로 한 단계씩 내리면 중간 컴포넌트가 쓰지도 않는 값을 전달해야 합니다. Context는 **건물 전체 방송**처럼, 필요한 컴포넌트가 바로 꺼내 쓰게 합니다.

| Context | 제공하는 값 | 쓰는 곳 |
|---|---|---|
| `AuthContext` | `user`, `nickname`, `isAuthLoading`, `signUp`, `signIn`, `signOut` | `Layout`, `ProtectedRoute`, 상세·등록·수정·로그인·회원가입 화면 |
| `ToastContext` | `showToast(message, type)` | `Layout`, `ShareButton`, 상세·등록·수정·로그인·회원가입 화면 |

```jsx
// main.jsx: 앱 전체를 감싸서 어디서든 쓸 수 있게 함
<ToastProvider>
  <AuthProvider>
    <App />
  </AuthProvider>
</ToastProvider>

// 쓰는 쪽: props 없이 바로 꺼냄
const { user } = useAuth();
const showToast = useToast();
```

**동작 예시 (로그아웃)**: 버튼 클릭 → `signOut()` → `onAuthStateChange`가 감지 → 전역 `user`가 `null` → 헤더가 "로그인"으로 바뀌고 수정·삭제 버튼이 사라짐

### 보너스 2: 성능 최적화 ✅
**왜 필요한가**: 부모가 다시 그려지면 자식도 기본적으로 모두 다시 그려집니다. 메모이제이션은 **이미 푼 문제의 답을 적어 두고**, 조건이 같으면 다시 풀지 않는 방법입니다.

| 기법 | 기억하는 것 | 위치 | 효과 |
|---|---|---|---|
| `React.memo` | 컴포넌트 | `SharingCard` | props가 같으면 카드를 다시 그리지 않음 |
| `useMemo` | 계산 결과 | `SharingListPage`의 `filtered`, `AuthContext`의 `value` | `data`나 `keyword`가 바뀔 때만 다시 거름 / 로그인 상태가 그대로면 같은 값을 유지 |
| `useCallback` | 함수 | 각 훅의 `fetcher`, `selectKeyword`, `showToast` | 조건이 같으면 같은 함수 유지 → `useEffect` 불필요한 재실행 방지 |

**세 기법이 함께 동작하는 경우**: 목록이 먼저 뜬 뒤 이달의 책이 늦게 도착하면 `SharingListPage`가 다시 그려집니다. 이때 `filtered`(`useMemo`)와 `selectKeyword`(`useCallback`)가 그대로라 `SharingCard`(`React.memo`)는 다시 그려지지 않습니다.

**가장 중요한 효과**: `fetcher`를 `useCallback`으로 감싸지 않으면 렌더링마다 새 함수가 되어 요청이 무한 반복됩니다. 또 키워드를 눌러도 `month`가 그대로라 서버에 다시 요청하지 않습니다.

> ⚠️ **정확히 알아 둘 점**: 키워드 칩을 **누르는 순간**에는 표시되는 카드가 다시 그려집니다. `activeKeyword`가 바뀌고, React Router 6의 `setSearchParams`도 URL이 바뀌면 새 함수가 되어 `selectKeyword`가 함께 바뀌기 때문입니다. 칩 강조 표시를 바꿔야 하므로 정상 동작입니다. 렌더링 횟수를 측정한 수치는 없으므로 "몇 % 빨라졌다"고 말하지 않습니다.

### 보너스 3: 인증 + 보호 라우트 ✅
**왜 필요한가**: 누가 쓴 글인지 알아야 본인 글만 고치게 할 수 있습니다. 보호 라우트는 **출입증을 확인하는 문지기**입니다.

| 흐름 | 동작 | 코드 |
|---|---|---|
| 회원가입 | 이메일·비밀번호·닉네임 저장. 이메일 인증이 켜져 있으면 안내 화면 표시 | `SignupPage` → `signUp` |
| 로그인 | 성공하면 알림을 띄우고 원래 가려던 화면으로 이동 | `LoginPage` → `signIn` |
| 로그인 유지 | 새로고침해도 저장된 세션을 확인해 로그인 유지 | `AuthContext`의 `getSession` |
| 로그아웃 | 알림 표시 후 홈으로 이동 | `Layout` → `signOut` |

**보호 라우트 적용 (`App.jsx`)**
```jsx
<Route element={<ProtectedRoute />}>
  <Route path="/sharings/new" element={<SharingNewPage />} />
  <Route path="/sharings/:id/edit" element={<SharingEditPage />} />
</Route>
```

**문지기의 판단 순서 (`ProtectedRoute.jsx`)**
```jsx
if (isAuthLoading) return <Loading message="로그인 상태를 확인하는 중..." />;             // 1. 확인 중이면 기다림
if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;  // 2. 비로그인이면 로그인 화면
return <Outlet />;                                                                      // 3. 로그인했으면 통과
```
- 1번이 없으면 로그인한 사람도 새로고침할 때 로그인 화면으로 튕길 수 있음
- 비로그인 → `/login`으로 이동하면서 원래 주소(`from`)를 전달 → 로그인 후 원래 화면으로 복귀
- 수정 화면은 작성자가 아니면 "본인이 쓴 글만 수정할 수 있습니다" 표시 (DB의 RLS로도 이중 차단)
- 보호 라우트는 화면 안내용이고, 실제 보안은 DB의 RLS가 담당

### 보너스 과제 평가 답변
**1. 전역 상태**
> 로그인 사용자와 알림을 Context로 관리했습니다. 여러 화면이 함께 쓰는 값이라 props로 단계마다 내리는 대신, `useAuth()`와 `useToast()`로 필요한 곳에서 바로 꺼내 씁니다. 로그아웃하면 전역 `user`가 바뀌어 헤더와 수정·삭제 버튼이 함께 바뀝니다.

**2. 성능 최적화**
> 세 가지를 적용했습니다. 목록 카드는 `React.memo`, 키워드 필터 결과는 `useMemo`, 조회 함수와 필터 함수는 `useCallback`으로 기억합니다. 특히 조회 함수를 `useCallback`으로 감싸서 월이 바뀔 때만 다시 요청합니다.

**3. 인증**
> Supabase Auth로 회원가입과 로그인을 만들고, 글쓰기와 수정 화면을 `ProtectedRoute`로 감쌌습니다. 로그인하지 않으면 로그인 화면으로 보내고, 로그인하면 원래 화면으로 돌아옵니다. 화면 차단은 우회할 수 있어서 실제 권한은 DB의 RLS로 막았습니다.

---

## 6. 테스트 체크리스트

### 6-1. 환경·보안
- [x] 커밋 기록에 `.env` 없음 (`.env.example`만 있음, 2026-12-20 확인)
- [x] GitHub 저장소 전체 커밋에서 Supabase 키 검색 → 결과 없음 (2026-12-20 확인)
- [ ] F12 Console에 빨간 에러 없음

### 6-2. 기능 (로컬 → 배포 URL에서 한 번 더)
> 배포 URL에서 스크린샷으로 확인된 항목(2026-12-19): **등록, 목록 표시, 상세, 수정, 삭제**. 나머지는 확인 필요.

| 기능 | 확인 방법 | 기대 결과 |
|---|---|---|
| 회원가입 | 빈 칸 / 짧은 비밀번호 / 불일치로 제출 | 칸별 에러 |
| 로그인 보호 | 로그아웃 상태로 글쓰기 클릭 | 로그인 화면 → 로그인 후 글쓰기로 복귀 |
| 등록 검증 | 빈 폼 등록 | 4개 칸 에러 |
| 키워드 | 같은 키워드 두 번, 4개째 입력 | 중복 에러 / 3개에서 입력창 비활성화 |
| 등록 | 정상 입력 후 등록 | "저장 중..." → 토스트 → 상세 |
| 목록 | 독서나누기 메뉴 | 카드 표시, 월 이동 시 바뀜 |
| 키워드 필터 | 카드의 키워드 클릭 | 해당 키워드만, 필터 해제 가능 |
| 상세 | 카드 제목 클릭 | `/sharings/번호` 상세 |
| 수정 | 본인 글 수정 | 기존 값 채워짐 → 저장 → 반영 + "(수정됨)" |
| 권한 | 다른 회원 글 상세 | 수정·삭제 버튼 없음 |
| 삭제 | 삭제 → 정말 삭제 | 토스트 → 목록, 글 사라짐 |
| 공유 | 공유하기 | PC: 링크 복사 토스트 / 휴대폰: 공유 시트 |
| 공유 링크 | 로그아웃 상태로 복사한 링크 열기 | 글이 보임 |
| 404 | `/abc`, `/sharings/99999` | Not Found / 찾을 수 없음 |
| 새로고침 | 배포 URL의 상세 페이지에서 F5 | 404 없이 그대로 |

### 6-3. 상태별 UI
| 상태 | 방법 | 기대 결과 |
|---|---|---|
| 로딩 | F12 → Network → Slow 3G → 새로고침 | 스피너 + "불러오는 중..." |
| 빈 상태 | 글이 없는 달로 이동 | "표시할 데이터가 없습니다." + 첫 나누기 쓰기 |
| 에러 | Network → Offline → 월 이동 | "요청에 실패했습니다. 다시 시도하세요." → 복구 후 다시 시도 |
| 제출 실패 | 등록 화면에서 Offline → 등록 | 폼 상단 실패 문구, 입력값 유지 |

### 6-4. 스크린샷 (README·제출용)
- [x] 홈 / 목록 / 상세(작성자 화면)
- [x] 등록 폼 미리보기 / 수정 폼 / 삭제 확인
- [ ] 목록에 키워드 필터 적용
- [ ] 등록 폼 에러 상태
- [ ] 로딩 / 빈 상태 / 에러 상태
- [ ] 모바일 화면

---

## 7. 평가 대비: 과제 목표 답변 정리

### 7-1. 컴포넌트가 왜 필요하고, 어떤 기준으로 나눴는가
> 같은 UI를 여러 곳에서 다시 쓰고, 한 곳만 고쳐도 전체에 반영되게 하려고 컴포넌트를 씁니다. 기준은 세 가지였습니다. 첫째, 라우트 단위 화면은 `pages/`, 화면 조각은 `components/`로 나눴습니다. 페이지는 데이터 조회·저장·이동을 맡고, UI 컴포넌트는 props만 받아 그립니다. 둘째, 두 번 이상 쓰이는 모양은 컴포넌트로 뺐습니다. 등록과 수정은 `SharingForm` 하나를 `initialValues`만 바꿔 씁니다. 셋째, 로딩/에러/빈 상태처럼 모든 화면에 반복되는 패턴은 `StatusView` 하나로 통일했습니다.

### 7-2. props와 state의 차이, 상태를 어디에 두었는가
> state는 컴포넌트가 스스로 가지고 바꾸는 값이고, props는 부모가 내려 주는 읽기 전용 값입니다. 상태는 **그 값을 필요로 하는 컴포넌트들의 가장 가까운 공통 부모**에 두었습니다. 키워드 배열은 미리보기와 검증에도 필요해서 `SharingForm`의 `values`에 두고 `KeywordInput`에는 props로 내려 줍니다(하향). `KeywordInput`은 값을 직접 바꾸지 않고 `onChange`로 부모에게 알립니다(상향). 반대로 입력 중인 글자 `draft`는 부모가 알 필요가 없어 `KeywordInput` 안에 두었습니다. 여러 페이지가 공유하는 로그인 사용자와 알림은 Context로 올렸습니다.

### 7-3. useEffect는 언제 실행되고, 데이터 요청과 어떤 관계인가
> useEffect는 렌더링이 화면에 반영된 **뒤에** 실행되고, 의존성 배열의 값이 바뀔 때마다 다시 실행됩니다. 데이터 요청은 렌더링 중에 하면 안 되는 부수 효과라 useEffect 안에서 합니다. `useAsyncData`는 `[fetcher, reloadKey]`를 의존성으로 두고, `fetcher`는 `useCallback`으로 `month`나 `id`가 바뀔 때만 새로 만들어집니다. 그래서 월을 바꾸면 → `fetcher` 변경 → useEffect 재실행 → 새 요청 흐름이 됩니다. cleanup 함수에서 `ignore = true`로 바꿔, 월을 빠르게 바꿀 때 늦게 도착한 이전 응답이 최신 화면을 덮어쓰지 않게 했습니다.

### 7-4. 로딩/성공/실패/빈 상태를 어떻게 표현했는가
> 훅이 `status`를 `'loading' | 'success' | 'empty' | 'error'` 네 값 중 하나로 관리합니다. 요청 직전에 `loading`, 성공하면 데이터가 비었는지 보고 `empty` 또는 `success`, 실패하면 `error`와 메시지를 저장합니다. 화면은 모든 페이지가 `StatusView`에 `status`를 넘기면 알아서 `Loading` / `ErrorState`(다시 시도 버튼은 `reload`) / `EmptyState` / 실제 내용 중 하나를 그립니다. 그래서 어느 화면이든 같은 모양, 같은 문구로 나옵니다.

### 7-5. 하나의 기능이 라우팅 → 컴포넌트 → 상태 → 이벤트 → 렌더링으로 연결되는 흐름 (등록 예시)
> ① 헤더의 "글쓰기" 링크가 `/sharings/new`로 이동하고, 라우터가 `ProtectedRoute`로 로그인을 확인한 뒤 `SharingNewPage`를 그립니다. ② 페이지는 `SharingForm`을 그리고 `onSubmit`을 props로 넘깁니다. ③ 폼은 입력값을 `values` state로 관리합니다. ④ 사용자가 입력하면 `onChange` 이벤트가 `values`를 바꾸고, 미리보기가 다시 그려집니다. 등록 버튼의 `submit` 이벤트에서 검증하고, 통과하면 `isSubmitting`을 true로 바꿔 버튼이 "저장 중..."으로 바뀝니다. ⑤ `onSubmit`이 Supabase에 저장하고 성공하면 토스트를 띄우고 상세 주소로 이동합니다. 실패하면 `submitError`가 바뀌어 폼 상단에 실패 문구가 그려집니다.

### 7-6. 자주 나올 수 있는 추가 질문
| 질문 | 핵심 답 |
|---|---|
| 필터를 왜 state가 아니라 URL에 두었나 | 새로고침·뒤로가기·링크 공유 시에도 같은 화면이 나오도록 |
| controlled input이란 | 입력값의 주인이 React state. `value={state}` + `onChange`로 바꿈 |
| `key`는 왜 필요한가 | 목록에서 어떤 항목이 바뀌었는지 React가 구분하려고. 수정 폼의 `key={sharing.id}`는 다른 글로 바뀌면 폼 상태를 새로 시작 |
| StrictMode에서 요청이 두 번 가는 이유 | 개발 모드에서 effect를 일부러 두 번 실행해 cleanup 누락을 찾음. `ignore` 처리로 결과는 한 번만 반영. 배포 빌드에서는 한 번 |
| anon key가 브라우저에 보여도 되나 | 공개용 키라 괜찮음. 대신 RLS로 "누가 무엇을 할 수 있는지"를 DB가 막음 |
| `.env`의 `VITE_` 접두사 | Vite는 `VITE_`로 시작하는 변수만 브라우저 코드에 넣음 |
| 삭제 확인을 왜 `window.confirm`이 아닌 상태로 | 상태 → 렌더링 흐름을 보여 주고, 화면 디자인과 맞추기 위해 |
| `React.memo`만 쓰면 되지 않나 | 부모가 매번 새 함수를 props로 넘기면 memo가 무력화됨 → `useCallback`과 함께 사용 |
| 키워드를 누를 때도 카드가 다시 그려지지 않나 | 그때는 다시 그려짐. `activeKeyword`와 `selectKeyword`가 바뀌기 때문. memo는 이달의 책이 늦게 도착할 때처럼 카드 props가 그대로인 경우에 효과 |
| 로그인 확인 중(`isAuthLoading`) 상태는 왜 있나 | 세션 확인 전에는 `user`가 `null`이라, 로그인한 사람도 새로고침 때 로그인 화면으로 튕길 수 있음 |
| 일반 홈페이지(MPA)와 무엇이 다른가 | MPA는 이동할 때마다 새 HTML을 받아 전체를 다시 그림. 이 앱은 HTML 하나만 받고 `<Outlet />` 자리만 교체하며 데이터만 요청 |
| RLS의 `using`과 `with check` 차이 | `using`은 건드릴 수 있는 기존 행을 고르고, `with check`는 저장될 새 값을 검사 |
| 남의 글을 수정·삭제 요청하면 | RLS가 그 행을 대상에서 빼서 0행 처리. 수정은 "찾을 수 없습니다" 오류, 삭제는 오류 없이 끝나지만 글은 남음 |
| 왜 Supabase인가 | 서버 없이 정적 배포 가능, Auth 내장, RLS로 DB에서 권한 제어, 월별·최신순 조회에 SQL 사용 |

---

## 8. 용어 정리

| 용어 | 뜻 |
|---|---|
| SPA | 페이지 이동 시 HTML 전체를 다시 받지 않고, JS가 화면만 바꾸는 웹앱 |
| 컴포넌트 | 화면을 이루는 재사용 가능한 조각 (함수가 JSX를 반환) |
| props / state | 부모가 주는 읽기 전용 값 / 컴포넌트가 가진 바꿀 수 있는 값 |
| 리렌더링 | state나 props가 바뀌어 컴포넌트 함수가 다시 실행되고 화면이 갱신되는 것 |
| 상향/하향 흐름 | 데이터는 props로 아래로, 변경 요청은 콜백(`onChange`)으로 위로 |
| 라우트 / 라우트 파라미터 | 주소와 화면의 연결 / `/sharings/:id`의 `id`처럼 주소 속 변수 |
| 보호 라우트 | 로그인한 사용자만 들어갈 수 있는 라우트 |
| useEffect / 의존성 배열 | 렌더링 후 실행할 부수 효과 / 다시 실행할 조건 |
| cleanup | effect가 다시 실행되거나 컴포넌트가 사라질 때 정리하는 함수 |
| 커스텀 훅 | `use`로 시작하는, 상태 로직을 재사용하려고 만든 함수 |
| Context | props를 여러 단계 내리지 않고 전역으로 값을 공유하는 방법 |
| 메모이제이션 | 같은 입력이면 이전 결과를 재사용 (`useMemo`, `useCallback`, `React.memo`) |
| Supabase | PostgreSQL DB, 인증 등을 제공하는 백엔드 서비스 |
| RLS | Row Level Security. 행 단위로 누가 읽고 쓸 수 있는지 DB가 검사 |
| anon key | 브라우저에 공개되는 Supabase 접속 키. 권한은 RLS가 결정 |
| 환경변수 | 코드 밖에 두는 설정값. 로컬은 `.env`, 배포는 Vercel 대시보드 |
| Vercel | GitHub 저장소를 연결하면 자동으로 빌드·배포해 주는 호스팅 |
| Web Share API | 휴대폰의 공유 시트를 여는 브라우저 기능 |
