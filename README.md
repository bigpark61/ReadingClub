# 책잇다 · 독서회 독서나누기

독서회의 월간 독서나누기(키워드 3개, 느낀점, 질문, 미니에세이)를 기록하고 공유하는 React SPA입니다.

- **배포 URL:** https://reading-club-phi.vercel.app
- **GitHub:** https://github.com/bigpark61/ReadingClub

## 배포 실행 증빙 (CRUD)

배포 URL에서 회원가입 → 등록 → 조회 → 수정 → 삭제를 차례로 실행한 화면입니다. (2026-12-19, Vercel 배포본 + Supabase)

| 단계 | 화면 |
|---|---|
| 홈 (비로그인 조회) | ![홈](docs/screenshots/01-home.png) |
| **Create** – 등록 폼 입력 | ![등록 폼](docs/screenshots/02-create-form.png) |
| **Create** – 등록 완료, 상세로 이동 | ![등록 완료](docs/screenshots/03-create-done-detail.png) |
| **Read** – 목록에 새 글 표시 | ![목록 조회](docs/screenshots/04-read-list.png) |
| **Update** – 수정 폼 (느낀점 변경) | ![수정 폼](docs/screenshots/05-update-form.png) |
| **Update** – 수정 완료 ("수정됨" 표시) | ![수정 완료](docs/screenshots/06-update-done-detail.png) |
| **Delete** – 삭제 확인 단계 | ![삭제 확인](docs/screenshots/07-delete-confirm.png) |
| **Delete** – 삭제 완료 후 목록 | ![삭제 완료](docs/screenshots/08-delete-done-list.png) |

## 기술 스택

| 구분 | 사용 기술 |
|---|---|
| 프론트엔드 | React 18, React Router 6, Vite 5, JavaScript |
| 백엔드 | Supabase (PostgreSQL, Auth) |
| 스타일 | 순수 CSS (CSS 변수) |
| 배포 | Vercel |

## 백엔드로 Supabase 를 고른 이유

| 필요했던 것 | Supabase 에서 해결한 방법 |
|---|---|
| 서버 없이 프론트만 배포 | `supabase-js` 로 브라우저에서 DB를 바로 호출합니다. 그래서 Vercel 정적 배포 하나로 끝납니다. 별도 API 서버(Express 등)를 만들고 호스팅할 필요가 없습니다. |
| 회원가입·로그인 | Supabase Auth 가 기본으로 들어 있습니다. 세션 저장·토큰 갱신도 SDK 가 처리하므로 `AuthContext` 는 구독만 하면 됩니다. |
| "수정·삭제는 작성자만" 권한 | **RLS(Row Level Security)** 정책으로 DB 단에서 막습니다. anon key 는 브라우저에 그대로 노출되지만, 정책이 있어 남의 글은 API를 직접 호출해도 수정·삭제할 수 없습니다. |
| 월별 조회·정렬 같은 관계형 쿼리 | PostgreSQL 이므로 `where month = ? order by created_at` 과 인덱스를 그대로 쓸 수 있습니다. |
| 입력 검증을 서버에서도 한 번 더 | `check` 제약을 둡니다. 키워드는 정확히 3개, 월은 `YYYY-MM` 형식입니다. 프론트 검증을 우회한 요청도 DB에서 거부됩니다. |
| 비용 | 무료 플랜으로 과제 규모(회원 수십 명, 글 수백 개)를 충분히 감당합니다. |

**검토했던 대안**
- **Firebase:** Auth 는 비슷합니다. 다만 NoSQL 이라 "월별 + 최신순" 같은 조회를 하려면 복합 인덱스를 따로 설계해야 했습니다. 권한 규칙도 SQL 이 아니라 전용 문법으로 써야 했습니다.
- **직접 만든 Express + DB 서버:** 인증·세션·배포를 모두 직접 구현해야 해서, 과제 범위인 React 화면 구현에 쓸 시간이 줄어듭니다.

## Supabase 연동하며 겪은 문제와 해결

**1. 남의 글 수정이 에러 없이 "성공"하는 것처럼 보임 (RLS)**
- 증상: 권한이 없는 글을 `update` 해도 Supabase 는 에러를 주지 않습니다. 결과가 **0행**일 뿐이라, 응답만 보고 판단하면 화면은 "수정되었습니다"로 처리됩니다.
- 원인: RLS 는 정책에 맞지 않는 행을 에러가 아니라 *보이지 않는 행*으로 처리합니다.
- 해결: `update(...).eq('id', id).select('id').single()` 처럼 수정된 행을 돌려받게 했습니다. 0행이면 `PGRST116` 에러가 나고, 이를 한국어 메시지로 바꿔 보여 줍니다([sharingsApi.js](src/lib/sharingsApi.js)). 화면에서도 작성자가 아니면 수정·삭제 버튼을 숨깁니다.

**2. 글 등록 시 `new row violates row-level security policy`**
- 원인: insert 정책이 `author_id = auth.uid()` 를 요구하므로, insert 에 `author_id` 가 없거나 다른 값이면 거부됩니다.
- 해결: 컬럼 기본값을 `default auth.uid()` 로 두었습니다([schema.sql](supabase/schema.sql)). 그래서 프론트는 author_id 를 몰라도 되고, 값을 위조해서 보낼 수도 없습니다. 같은 이유로 독서나누기 샘플 데이터는 SQL 로 넣을 수 없습니다. 실제 회원 id 가 필요하기 때문에, 앱에서 가입한 뒤 직접 등록합니다.

**3. 없는 글 상세 페이지가 "에러" 화면으로 표시됨**
- 원인: `.single()` 은 결과가 0행이면 에러(`PGRST116`)를 던집니다. `/sharings/abc` 처럼 숫자가 아닌 id 는 bigint 변환 에러가 납니다.
- 해결: 상세 조회는 `.maybeSingle()` 로 바꿔 0행이면 `null` 을 받게 했습니다. id 는 숫자인지 먼저 확인합니다. 그래서 "찾을 수 없음" 빈 상태 화면이 나옵니다.

**4. 회원가입 직후 로그인이 안 됨 (이메일 인증)**
- 원인: Supabase 는 기본으로 이메일 인증을 켜 둡니다. 이때 `signUp` 응답의 `session` 이 `null` 이라 바로 로그인 상태가 되지 않습니다.
- 해결: `session` 이 없으면 "인증 메일을 확인하세요" 화면을 보여 줍니다([SignupPage.jsx](src/pages/SignupPage.jsx)). 영어로 오는 인증 에러 메시지(`Invalid login credentials` 등)는 한국어로 바꿔 보여 줍니다([AuthContext.jsx](src/contexts/AuthContext.jsx)).

**5. Vercel 배포본에서 데이터가 안 나옴 (환경변수)**
- 원인: Vite 는 `VITE_` 로 시작하는 변수만 브라우저 코드에 넣습니다. 그리고 그 값을 **빌드할 때** 코드에 박아 넣습니다. 그래서 Vercel 에 환경변수를 등록하기만 하고 다시 배포하지 않으면 값이 비어 있습니다.
- 해결: Vercel 에 같은 이름으로 등록한 뒤 **Redeploy** 해야 반영됩니다. 값이 없을 때 앱이 흰 화면으로 죽지 않도록 했습니다. 클라이언트를 `null` 로 두고 "환경변수가 설정되지 않았습니다" 에러를 화면에 표시합니다([supabase.js](src/lib/supabase.js)).

**6. DB 컬럼명과 폼 필드명 불일치**
- 원인: DB 는 `book_title` 같은 snake_case, React 폼은 `bookTitle` 같은 camelCase 입니다. 등록·수정 페이지마다 따로 변환하면 필드를 빠뜨리기 쉽습니다. 또 폼은 미니에세이 토글을 꺼도 입력한 글을 state 에 남겨 둡니다(다시 켜면 복원하기 위해서입니다). 그래서 값을 그대로 보내면 **숨긴 에세이가 저장되어** 상세 화면에 나타납니다.
- 해결: 변환을 [sharingMapper.js](src/lib/sharingMapper.js) 한 곳(`toDbValues` / `toFormValues`)에 모았습니다. `toDbValues` 는 토글이 꺼져 있으면 `essay: null` 로 보냅니다. `toFormValues` 는 반대로 `essay` 값이 있으면 토글을 켠 상태로 폼을 엽니다.

## 로컬 실행 방법

```bash
git clone https://github.com/bigpark61/ReadingClub.git
cd ReadingClub
npm install
cp .env.example .env        # Windows: copy .env.example .env
# .env 에 Supabase URL과 anon key 입력
npm run dev                 # http://localhost:3000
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

## useEffect 사용과 의존성 규칙

### 실행 시점

- `useEffect` 는 **렌더링 결과가 화면에 반영된 뒤** 실행됩니다. 렌더링 중에는 데이터 요청·구독·타이머 같은 부수 효과를 실행하지 않습니다.
- **마운트** 때 한 번 실행되고, 그 뒤에는 **의존성 배열의 값이 하나라도 바뀐 렌더링 이후**에만 다시 실행됩니다. 이전 값과의 비교는 `Object.is` 로 합니다.
- **cleanup 함수**(effect 가 반환하는 함수)는 effect 가 다시 실행되기 직전, 그리고 컴포넌트가 사라질 때(언마운트) 실행됩니다.
- 개발 모드에서는 `main.jsx` 의 `<StrictMode>` 때문에 마운트 직후 effect → cleanup → effect 가 한 번 더 실행됩니다. 모든 effect 에 cleanup 이 있어 두 번 실행되어도 결과는 같습니다. 배포 빌드에서는 한 번만 실행됩니다.

| 의존성 배열 | 실행 시점 |
|---|---|
| 생략 | 매 렌더링 후 (이 프로젝트에서는 사용하지 않음) |
| `[]` | 마운트 때 1회, cleanup 은 언마운트 때 |
| `[a, b]` | 마운트 때 + `a` 또는 `b` 가 바뀐 렌더링 후 |

### 프로젝트의 useEffect 목록

| 위치 | 의존성 | 하는 일 | cleanup |
|---|---|---|---|
| [useAsyncData.js](src/hooks/useAsyncData.js) | `[fetcher, reloadKey]` | 데이터 조회 후 `status` 를 loading → success / empty / error 로 갱신 | `ignore = true` : 이전 요청의 늦은 응답이 최신 화면을 덮어쓰지 않게 함 |
| [AuthContext.jsx](src/contexts/AuthContext.jsx) | `[]` | 앱 시작 시 저장된 세션 확인 + 로그인 상태 변경 구독 | 구독 해제 (`unsubscribe`) |
| [ToastContext.jsx](src/contexts/ToastContext.jsx) | `[]` | (effect 본문 없음) | 언마운트 시 남은 토스트 타이머 정리 |

### 조회 훅의 의존성 흐름

조회 훅(`useSharings`, `useSharingDetail`, `useMonthlyBook`)은 effect 를 직접 쓰지 않습니다. 요청 함수를 `useCallback` 으로 만들어 `useAsyncData` 에 넘기는 구조입니다.

```
URL ?month=2026-12 변경
  → useSharings({ month })          useCallback(..., [month, limit])
  → fetcher 함수가 새로 만들어짐
  → useAsyncData 의 useEffect([fetcher, reloadKey]) 재실행
  → 이전 요청 cleanup(ignore) 후 새 달 데이터 조회
```

| 훅 | useCallback 의존성 | 다시 조회하는 경우 |
|---|---|---|
| `useSharings` | `[month, limit]` | 목록에서 월을 이동할 때 |
| `useSharingDetail` | `[id]` | 다른 글의 상세 / 수정 페이지로 이동할 때 |
| `useMonthlyBook` | `[month]` | 이달의 책의 월이 바뀔 때 |
| `useAsyncData` 의 `reload` | `[]` | 에러 화면의 [다시 시도]가 `reloadKey` 를 올릴 때 |

### 이 프로젝트에서 지킨 규칙

1. **effect 안에서 쓰는 props·state·함수는 모두 의존성 배열에 넣는다.** 빠뜨리면 오래된 값으로 요청하는 버그가 생깁니다. 예: `month` 를 빠뜨리면 월을 바꿔도 이전 달 목록이 그대로 보입니다.
2. **함수를 의존성으로 쓸 때는 `useCallback` 으로 감싼다.** 그냥 선언한 함수는 렌더링마다 새로 만들어집니다. 그러면 effect 가 매번 실행되어 요청이 무한 반복됩니다.
3. **객체·배열 리터럴은 의존성에 넣지 않는다.** `useSharings({ month })` 처럼 객체로 받더라도 의존성에는 원시값(`month`, `limit`)만 넣습니다.
4. **`[]` 는 렌더링 값에 의존하지 않는 effect 에만 쓴다.** `AuthContext` 는 모듈 상수 `supabase` 와 state setter 만 씁니다. setter 는 React 가 같은 참조를 보장하므로 의존성이 필요 없습니다.
5. **구독·타이머·비동기 요청에는 반드시 cleanup 을 둔다.** 정리하지 않으면 메모리 누수가 생기거나, 사라진 화면의 state 를 갱신하게 됩니다.
6. **이벤트로 처리할 수 있는 일은 effect 로 처리하지 않는다.** 등록·수정·삭제 요청은 effect 가 아니라 제출·클릭 핸들러에서 실행합니다. 입력값 미리보기와 키워드 필터처럼 state 에서 바로 계산되는 값도 effect 대신 렌더링 중에 계산하거나 `useMemo` 로 처리합니다.

## 환경변수

| 이름 | 설명 |
|---|---|
| `VITE_SUPABASE_URL` | Supabase Project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon public key |

`.env` 는 `.gitignore` 에 포함되어 GitHub에 올라가지 않습니다. 배포할 때는 Vercel 대시보드의 Environment Variables 에 같은 이름으로 등록합니다.
