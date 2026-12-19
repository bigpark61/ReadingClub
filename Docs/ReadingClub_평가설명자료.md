# ReadingClub(책잇다) 과제 설명 자료

> **대상:** 피평가자 (코드를 보며 차례대로 이해하고, 자기 말로 설명할 수 있게 하는 자료)
> **과제:** 버튼 누르면 화면이 스르륵 바뀌는 요즘 웹사이트 만들기 (React SPA)
> **저장소:** https://github.com/bigpark61/ReadingClub
> **배포:** https://reading-club-phi.vercel.app/
> **기준:** 커밋 `b0078b1` (2026-12-19) · **작성일:** 2026-12-20

각 장은 **쉬운 설명 → 코드 → 말로 할 답변** 순서입니다. 1장부터 차례대로 읽으면 앞의 내용이 뒤의 바탕이 됩니다.

## 설명 순서

1. [무엇을 만들었나](#1-무엇을-만들었나)
2. [스르륵 바뀌는 웹사이트란](#2-스르륵-바뀌는-웹사이트란)
3. [전체 구조와 파일 연관성](#3-전체-구조와-파일-연관성)
4. [컴포넌트](#4-컴포넌트)
5. [props와 state](#5-props와-state)
6. [useEffect와 데이터 요청](#6-useeffect와-데이터-요청)
7. [로딩·성공·실패·빈 상태](#7-로딩성공실패빈-상태)
8. [하나의 기능이 연결되는 흐름](#8-하나의-기능이-연결되는-흐름)
9. [보너스 과제](#9-보너스-과제)
10. [RLS: 사용자별 접근 권한](#10-rls-사용자별-접근-권한)
11. [실행 절차](#11-실행-절차)
12. [요구사항과 코드 대응표](#12-요구사항과-코드-대응표)
13. [틀리기 쉬운 부분과 예상 질문](#13-틀리기-쉬운-부분과-예상-질문)
14. [시연 순서와 마지막 점검](#14-시연-순서와-마지막-점검)

---

## 1. 무엇을 만들었나

독서회 회원이 매달 읽은 책의 **키워드 3개, 느낀점, 질문, 미니에세이(선택)** 를 기록하고 공유하는 웹사이트입니다.

| 부분 | 사용 기술 | 맡은 일 |
|---|---|---|
| 화면 | React 18, React Router 6, Vite 5 | 보여 주고 입력받기 |
| 로그인과 DB | Supabase (Auth, PostgreSQL) | 회원 확인, 글 저장, 권한 검사 |
| 배포 | Vercel | 인터넷에 공개 |

직접 만든 서버는 없고, 브라우저가 Supabase에 바로 요청합니다.

---

## 2. 스르륵 바뀌는 웹사이트란

### 쉬운 설명
"스르륵"은 애니메이션이 아니라 **새로고침 없이 필요한 부분만 바뀌는 것**을 뜻합니다. 이런 방식을 SPA(Single Page Application)라고 합니다.

- **일반 홈페이지(MPA)**: 장면이 바뀔 때마다 무대 전체를 새로 짓습니다.
- **이 과제(SPA)**: 무대는 그대로 두고 배우와 소품만 바꿉니다.

```mermaid
flowchart LR
  subgraph MPA["일반 홈페이지 (MPA)"]
    A1["링크 클릭"] --> A2["새 HTML 요청"] --> A3["전체 다시 그리기"]
  end
  subgraph SPA["이 과제 (SPA)"]
    B1["Link 클릭"] --> B2["주소만 변경"] --> B3["가운데 화면만 교체"] --> B4["필요한 데이터만 요청"]
  end
```

### 기술 차이

| 구분 | 일반 홈페이지 (MPA) | 이 과제 (SPA) |
|---|---|---|
| HTML 파일 | 화면마다 하나씩 | `index.html` 하나 |
| 이동 방법 | `<a href="list.html">` | `<Link to="/sharings">` |
| 이동할 때 받는 것 | 새 HTML 문서 | 필요한 데이터(JSON)만 |
| 화면 갱신 | 전체를 다시 그림 | 바뀐 부분만 갱신 |
| 이동 후 JS 상태 | 초기화됨 | 유지됨 (로그인 정보, 알림) |
| 첫 접속 | 대체로 빠름 | JS를 먼저 받아야 해서 느릴 수 있음 |
| 검색 노출 | 유리함 | 불리할 수 있음 |

### 이 과제에서 반영된 곳

| 누르는 것 | 바뀌는 것 | 코드 |
|---|---|---|
| 메뉴, 카드 제목 | 헤더·푸터는 그대로, 가운데만 교체 | `App.jsx`, `Layout.jsx`의 `<Outlet />` |
| 월 이동 ‹ › | 이달의 책과 목록 | `SharingListPage.jsx` |
| 키워드 칩 | 서버 요청 없이 목록만 걸러짐 | `SharingListPage.jsx`의 `useMemo` |
| 등록 버튼 | "저장 중..." → 알림 → 상세 화면 | `SharingForm.jsx` |
| 삭제 버튼 | "정말 삭제할까요?" | `SharingDetailPage.jsx` |

**직접 확인하기**: F12 → Network → Doc 필터를 켜고 메뉴를 누릅니다. 문서가 처음 한 번만 잡혀야 합니다.

### 말로 할 답변
> 일반 홈페이지는 이동할 때마다 새 HTML을 받아 전체를 다시 그립니다. 이 과제는 HTML 하나만 받고, React Router가 주소에 맞는 컴포넌트로 `Outlet` 자리만 바꿉니다. 데이터도 필요한 것만 받아 오므로 새로고침 없이 화면이 이어집니다.

---

## 3. 전체 구조와 파일 연관성

### 쉬운 설명
회사 조직과 비슷합니다. 안내 데스크(`App`)가 손님을 담당 부서(`pages`)로 보내고, 부서는 도구(`components`)와 자료 담당자(`hooks`)를 쓰며, 외부 연락은 한 창구(`lib`)로만 합니다.

```mermaid
flowchart TD
  M["main.jsx<br/>앱 시작"] --> A["App.jsx<br/>주소별 화면 선택"]
  A --> P["pages/ 8개<br/>조회·저장·이동 지휘"]
  P --> C["components/ 18개<br/>화면 조각"]
  P --> X["contexts/ 2개<br/>로그인·알림 공유"]
  P --> H["hooks/ 4개<br/>조회와 상태 관리"]
  P --> L["lib/ 5개<br/>API·검증·변환"]
  C --> L
  X --> L
  H --> L
  L --> S[("Supabase<br/>Auth + DB + RLS")]
```

### 화면별 연결

| 주소 | 화면 | 데이터 | 주요 컴포넌트 |
|---|---|---|---|
| `/` | `HomePage` | `useMonthlyBook`, `useSharings` | `BookBanner`, `SharingList` |
| `/sharings` | `SharingListPage` | `useMonthlyBook`, `useSharings` | `MonthPicker`, `SharingList` |
| `/sharings/:id` | `SharingDetailPage` | `useSharingDetail`, `deleteSharing` | `KeywordChips`, `ShareButton` |
| `/sharings/new` 🔒 | `SharingNewPage` | `createSharing` | `SharingForm` |
| `/sharings/:id/edit` 🔒 | `SharingEditPage` | `useSharingDetail`, `updateSharing` | `SharingForm` |
| `/login` | `LoginPage` | `signIn` | `Input`, `Button` |
| `/signup` | `SignupPage` | `signUp` | `Input`, `Button` |
| `*` | `NotFoundPage` | 없음 | `EmptyState` |

🔒 로그인해야 들어갈 수 있는 화면

### 꼭 알아야 할 파일 네 개

| 파일 | 중요한 이유 |
|---|---|
| `hooks/useAsyncData.js` | 모든 조회의 로딩·성공·실패·빈 상태를 정함 |
| `components/StatusView.jsx` | 그 상태에 맞는 화면을 그림 |
| `components/SharingForm.jsx` | 등록과 수정이 함께 쓰는 폼 |
| `lib/sharingsApi.js` | 테이블 조회·저장이 모두 지나가는 창구 |

### 말로 할 답변
> 주소가 화면을 정하고, 화면은 훅으로 데이터를 가져와 컴포넌트에 넘깁니다. 테이블 요청은 모두 `lib/sharingsApi.js`를 거치므로 오류 처리를 한곳에서 합니다.

---

## 4. 컴포넌트

### 쉬운 설명
컴포넌트는 **레고 블록**입니다. 한 번 만들어 여러 곳에 쓰고, 블록 하나를 고치면 쓰인 곳이 모두 바뀝니다.

### 나눈 기준

| 기준 | 예 |
|---|---|
| 역할이 다르면 나눈다 | `pages/`는 지휘, `components/`는 주로 그리기 |
| 두 번 이상 쓰면 뺀다 | `SharingForm`을 등록과 수정에서 함께 사용 |
| 반복되는 패턴은 통일한다 | 로딩·에러·빈 화면은 `StatusView` 하나로 |

### 코드
```jsx
// SharingNewPage.jsx 23: 빈 폼 (onCancel 생략)
<SharingForm onSubmit={handleSubmit} submitLabel="등록" />

// SharingEditPage.jsx 31: 기존 글을 채운 폼 (key, onCancel 생략)
<SharingForm initialValues={toFormValues(sharing)} onSubmit={handleSubmit} submitLabel="수정 완료" />
```
폼은 하나이고, 넘기는 props만 다릅니다.

### 말로 할 답변
> 같은 화면 조각을 다시 쓰고, 한 곳만 고쳐도 전체에 반영되게 하려고 컴포넌트를 씁니다. 저는 역할이 다른 것, 두 번 이상 쓰는 것, 반복되는 패턴을 기준으로 나눴습니다. 예를 들어 등록과 수정은 `SharingForm` 하나를 같이 씁니다.

---

## 5. props와 state

### 쉬운 설명
- **state**: 내 지갑 속 돈. 내가 바꿀 수 있습니다.
- **props**: 부모님이 적어 준 심부름 쪽지. 읽기만 하고, 바꾸고 싶으면 부모님께 말씀드립니다.

```mermaid
flowchart TD
  P["부모: SharingForm<br/>state: values.keywords"] -->|"하향: props로 값 전달"| K["자식: KeywordInput<br/>state: draft"]
  K -->|"상향: onChange로 변경 요청"| P
```

### 코드
```jsx
// SharingForm.jsx 17: 부모가 state를 가짐 (초기값 생략)
const [values, setValues] = useState(...);

// SharingForm.jsx 64: 값은 내려 주고, 요청은 onChange로 받음 (일부 생략)
<KeywordInput keywords={values.keywords} onChange={(next) => setField('keywords', next)} />

// KeywordInput.jsx 19: 자식은 부모에게 알리기만 함
onChange([...keywords, keyword]);
```

### 상태를 둔 위치
원칙: 그 값이 필요한 컴포넌트들의 **가장 가까운 공통 부모**에 둡니다.

| 상태 | 둔 곳 | 이유 |
|---|---|---|
| 입력 중인 글자 `draft` | `KeywordInput` | 다른 곳에서는 필요 없음 |
| 키워드 배열 | `SharingForm` | 입력칸, 미리보기, 검증이 함께 씀 |
| 월·키워드 필터 | URL | 새로고침하거나 링크를 공유해도 유지 |
| 로그인 사용자, 알림 | Context (전역) | 여러 화면이 함께 씀 |

### 말로 할 답변
> state는 컴포넌트가 직접 바꾸는 값이고, props는 부모가 내려 주는 읽기 전용 값입니다. 키워드는 미리보기와 검증에도 필요해서 부모인 `SharingForm`에 두었습니다. 값은 props로 내려가고, 변경 요청은 `onChange`로 올라옵니다.

---

## 6. useEffect와 데이터 요청

### 쉬운 설명
식당에서 **먼저 자리에 앉고(화면 그리기), 그다음 주문합니다(데이터 요청)**. 메뉴를 바꾸면(의존성 변경) 다시 주문합니다.

### 코드
```js
// useSharings.js 7: month가 바뀌면 fetcher가 새로 만들어짐
const fetcher = useCallback(() => fetchSharings({ month, limit }), [month, limit]);

// useAsyncData.js 18~40
useEffect(() => {
  let ignore = false;
  // ... fetcher()로 요청하고, ignore가 true면 결과를 버림
  return () => { ignore = true; };   // 정리(cleanup)
}, [fetcher, reloadKey]);            // 의존성 배열
```

```mermaid
flowchart LR
  A["월 변경"] --> B["fetcher 새로 생성"] --> C["useEffect 다시 실행"] --> D["Supabase 요청"] --> E["화면 갱신"]
```

| 질문 | 답 |
|---|---|
| 언제 실행되나 | 처음 그려진 뒤, 그리고 의존성 값이 바뀌어 다시 그려진 뒤 |
| `reloadKey`는 언제 바뀌나 | "다시 시도"를 누를 때 |
| `ignore`는 왜 있나 | 늦게 온 11월 응답이 12월 화면을 덮어쓰지 않게 하려고 |

### 말로 할 답변
> `useEffect`는 화면이 그려진 뒤 실행되고, 의존성 배열의 값이 바뀌면 다시 실행됩니다. 데이터 요청은 그리는 도중에 하면 안 되므로 여기서 합니다. 월을 바꾸면 `fetcher`가 새로 만들어지고, 그래서 `useEffect`가 다시 실행되어 그 달의 데이터를 요청합니다.

---

## 7. 로딩·성공·실패·빈 상태

### 쉬운 설명
택배 조회처럼 항상 네 가지 중 하나입니다. 훅이 상태를 **정하고**, `StatusView`가 **그립니다**.

| `status` | 택배 비유 | 화면 |
|---|---|---|
| `loading` | 배송 중 | 스피너 |
| `success` | 도착 | 실제 내용 |
| `error` | 배송 실패 | 실패 문구와 "다시 시도" 버튼 |
| `empty` | 물건 없음 | "표시할 데이터가 없습니다." 등 |

### 코드
```js
// useAsyncData.js: 상태 정하기
setStatus('loading');                                   // 22: 요청 시작
setStatus(isEmptyData(result) ? 'empty' : 'success');   // 28: 요청 성공
setStatus('error');                                     // 32: 요청 실패
```
```jsx
// StatusView.jsx 10~13: 상태에 맞게 그리기 (props 생략)
if (status === 'loading') return <Loading />;
if (status === 'error') return <ErrorState />;
if (status === 'empty') return <EmptyState />;
return children;   // success
```

### 말로 할 답변
> `status`를 네 값 중 하나로 관리합니다. 훅이 요청 결과에 따라 값을 정하면 `StatusView`가 맞는 화면을 그립니다. 실패와 빈 상태를 나눈 이유는, 실패는 다시 시도하면 되지만 빈 상태는 글을 써야 하기 때문입니다.

---

## 8. 하나의 기능이 연결되는 흐름

### 글 등록을 코드로 따라가기

| 순서 | 무슨 일이 일어나나 | 코드 |
|---|---|---|
| ① 라우팅 | `/sharings/new` 화면 선택, 로그인 확인 | `App.jsx` 24, `ProtectedRoute.jsx` |
| ② 컴포넌트 | 글쓰기 화면이 폼을 그림 | `SharingNewPage.jsx` 23 |
| ③ 상태 | 입력값을 `values`에 보관 | `SharingForm.jsx` 17 |
| ④ 이벤트 | 입력과 등록 버튼 클릭 | `SharingForm.jsx` 30, 50 |
| ⑤ 렌더링 | 미리보기 변경, 버튼이 "저장 중..." | `SharingForm.jsx` 104 |
| 저장·이동 | DB에 저장하고 상세 주소로 이동 | `SharingNewPage.jsx` 15~17 |

```mermaid
flowchart TD
  A["글쓰기 클릭"] --> B{"로그인했나?"}
  B -->|"아니요"| L["로그인 화면<br/>끝나면 원래 화면으로"]
  L --> C
  B -->|"예"| C["SharingForm 입력"]
  C --> D{"validateSharing<br/>검증 통과?"}
  D -->|"아니요"| E["입력칸 아래 에러"]
  D -->|"예"| F["toDbValues로 변환<br/>createSharing 요청"]
  F --> G{"DB 검사 통과?"}
  G -->|"아니요"| H["폼 위에 실패 문구<br/>입력값은 유지"]
  G -->|"예"| I["알림 표시 후 상세 화면"]
```

### 말로 할 답변
> 주소가 화면을 정하고, 화면이 컴포넌트를 그리고, 컴포넌트가 상태를 가집니다. 사용자의 이벤트가 상태를 바꾸면 React가 화면을 다시 그립니다. 글 등록도 `/sharings/new`에서 폼을 열고, 입력이 `values`를 바꾸고, 저장이 끝나면 상세 주소로 이동합니다.

---

## 9. 보너스 과제

| 과제 | 요구 | 수행 결과 |
|---|---|---|
| 1. 전역 상태 | 로그인 사용자, 테마, 알림 중 하나 | 로그인 사용자와 알림 두 개 |
| 2. 성능 최적화 | 메모이제이션 1개 이상 | `React.memo`, `useMemo`, `useCallback` 모두 |
| 3. 인증 | 로그인 + 보호 라우트 | Supabase Auth + `ProtectedRoute` + RLS |

### 9-1. 전역 상태
**비유**: 건물 전체 방송입니다. 층마다 말을 전하지 않아도 필요한 곳에서 바로 듣습니다.

```jsx
const { user } = useAuth();       // 로그인 사용자
const showToast = useToast();     // 알림
```
> 여러 화면이 함께 쓰는 로그인 사용자와 알림을 Context로 관리했습니다. 로그아웃하면 전역 `user`가 바뀌어 헤더와 수정·삭제 버튼이 함께 바뀝니다.

### 9-2. 성능 최적화
**비유**: 이미 푼 문제의 답을 적어 두고, 조건이 같으면 다시 풀지 않습니다.

| 기법 | 기억하는 것 | 쓴 곳 |
|---|---|---|
| `React.memo` | 컴포넌트 | `SharingCard` |
| `useMemo` | 계산 결과 | 키워드 필터 결과 |
| `useCallback` | 함수 | 조회 함수 `fetcher`, 필터 함수 |

> 목록 카드는 `React.memo`, 필터 결과는 `useMemo`, 조회 함수는 `useCallback`으로 기억합니다. 특히 조회 함수를 기억해 두어서 월이 바뀔 때만 다시 요청합니다. 감싸지 않으면 요청이 무한 반복됩니다.

### 9-3. 인증과 보호 라우트
**비유**: 출입증을 확인하는 문지기입니다.

```jsx
// ProtectedRoute.jsx 10~12 (일부 생략)
if (isAuthLoading) return <Loading />;                // 확인 중이면 기다림
if (!user) return <Navigate to="/login" replace />;   // 비로그인이면 로그인 화면
return <Outlet />;                                    // 로그인했으면 통과
```
> 글쓰기와 수정 화면을 `ProtectedRoute`로 감쌌습니다. 로그인하지 않으면 로그인 화면으로 보내고, 로그인하면 원래 화면으로 돌아옵니다. 화면 차단은 우회할 수 있어서 실제 권한은 DB의 RLS로 막았습니다.

---

## 10. RLS: 사용자별 접근 권한

### 쉬운 설명
RLS(Row Level Security)는 **DB가 글 하나하나마다 "이 사람이 다뤄도 되는가"를 검사하는 기능**입니다. 접속용 anon key는 브라우저에 공개되므로, 버튼을 숨기는 것만으로는 안전하지 않습니다.

| 동작 | 비회원 | 다른 회원 | 작성자 |
|---|---|---|---|
| 조회 | ✅ | ✅ | ✅ |
| 등록 (본인 id로만) | ❌ | ✅ | ✅ |
| 수정 | ❌ | ❌ | ✅ |
| 삭제 | ❌ | ❌ | ✅ |

### 코드 (`supabase/schema.sql`)
```sql
create policy "sharings_update_own" on public.sharings
  for update to authenticated              -- 로그인한 회원만
  using (author_id = auth.uid())           -- 건드릴 수 있는 기존 행
  with check (author_id = auth.uid());     -- 저장될 새 값 검사
```

### 말로 할 답변
> anon key는 브라우저에 공개되므로 화면에서 버튼을 숨기는 것만으로는 안전하지 않습니다. 그래서 RLS로 조회는 누구나, 등록은 로그인 회원, 수정·삭제는 `author_id`가 `auth.uid()`와 같은 작성자만 할 수 있게 했습니다. 화면을 우회해 요청해도 DB가 막습니다.

---

## 11. 실행 절차

### 내 컴퓨터에서 실행
1. Supabase 프로젝트를 만들고 SQL Editor에서 `supabase/schema.sql`을 실행합니다. (처음 한 번)
2. 아래 명령을 차례로 실행합니다.

```bash
git clone https://github.com/bigpark61/ReadingClub.git
cd ReadingClub
npm install
cp .env.example .env      # Windows 명령 프롬프트: copy .env.example .env
# .env에 Supabase URL과 anon key 입력
npm run dev               # http://localhost:3000
```

### 배포
GitHub에 push → Vercel에 환경변수 2개 등록 → `npm run build` → 공개

환경변수는 **빌드할 때 코드에 들어가므로**, 값을 바꾸면 다시 배포해야 합니다.

### 브라우저에서 앱이 켜지는 순서
`index.html` → `main.jsx` → 로그인 세션 확인 → `App.jsx`가 화면 선택 → 훅이 데이터 요청 → 내용 표시

---

## 12. 요구사항과 코드 대응표

| 요구사항 | 코드 위치 |
|---|---|
| 라우트 5개 이상 (8개) | `App.jsx` 14~30 |
| 공통 레이아웃 | `App.jsx` 15, `Layout.jsx` 39 |
| 잘못된 주소 처리 | `App.jsx` 28 |
| 목록 조회 | `SharingListPage.jsx`, `useSharings.js` |
| 상세 조회 | `SharingDetailPage.jsx` 14 |
| 등록 | `SharingNewPage.jsx` 15~17 |
| 수정 | `SharingEditPage.jsx` 19~21, 31 |
| 삭제 | `SharingDetailPage.jsx` 31~33 |
| 폼 검증 | `validateSharing.js` 6, `SharingForm.jsx` 35 |
| 로딩·에러·빈 상태 통일 | `StatusView.jsx` 10~13 |
| 보너스: 전역 상태 | `AuthContext.jsx`, `ToastContext.jsx` |
| 보너스: 성능 최적화 | `SharingListPage.jsx` 24, 32, `SharingCard.jsx` 9 |
| 보너스: 보호 라우트 | `App.jsx` 23~26, `ProtectedRoute.jsx` |

---

## 13. 틀리기 쉬운 부분과 예상 질문

### 이렇게 말하면 틀립니다

| 틀린 설명 | 바른 설명 |
|---|---|
| "화면이 바뀔 때 애니메이션이 있다" | 새로고침이 없는 것이고, 페이지 전환 애니메이션은 없음. 버튼·카드·알림에만 효과가 있음 |
| "키워드를 눌러도 카드가 다시 그려지지 않는다" | 그때는 다시 그려짐. 이달의 책이 늦게 도착할 때처럼 카드에 넘기는 값이 그대로일 때 효과가 있음 |
| "속도가 몇 % 빨라졌다" | 측정한 수치가 없음 |
| "남의 글을 삭제하면 오류가 난다" | 오류 없이 끝나지만 글은 남음. 수정은 "찾을 수 없습니다" 오류가 남 |
| "보호 라우트가 보안을 책임진다" | 보호 라우트는 화면 안내용이고, 실제 보안은 RLS |

### 예상 질문

| 질문 | 핵심 답 |
|---|---|
| 필터를 왜 URL에 두었나 | 새로고침·뒤로가기·링크 공유에도 같은 화면이 나오게 하려고 |
| `key`는 왜 필요한가 | 목록에서 어떤 항목이 바뀌었는지 React가 구분하려고 |
| anon key가 보여도 되나 | 공개용 키라 괜찮음. 권한은 RLS가 막음 |
| 개발할 때 요청이 두 번 가는 이유 | StrictMode가 정리 누락을 찾으려고 effect를 한 번 더 실행함. 배포본에서는 한 번 |
| 새로고침해도 404가 안 나는 이유 | `vercel.json`이 모든 주소를 `index.html`로 보냄 |
| 왜 Supabase인가 | 별도 서버가 필요 없고, 로그인과 DB 권한 기능이 함께 있음 |

### 개선할 점을 물어보면
- 책 제목은 DB에서 100자까지만 받지만, 화면에는 길이 검사가 없습니다.
- 권한 없는 삭제도 수정처럼 오류로 알려 주면 좋습니다.
- 작성자 id는 RLS가 검사하지만, 닉네임은 브라우저가 보낸 값을 그대로 저장합니다.

---

## 14. 시연 순서와 마지막 점검

### 시연 순서

| 순서 | 보여 줄 것 | 함께 할 설명 |
|---|---|---|
| 1 | 홈에서 독서나누기 메뉴로 이동 | 2장: 헤더는 그대로, 가운데만 교체 |
| 2 | 월 이동 | 6장: `month` 변경 → 다시 요청 |
| 3 | 글이 없는 달로 이동 | 7장: 빈 상태 |
| 4 | 키워드 클릭 | 5장: 필터를 URL에 보관 |
| 5 | 로그아웃 상태로 글쓰기 클릭 | 9장: 보호 라우트 |
| 6 | 로그인 후 빈 폼으로 등록 | 8장: 검증 에러 |
| 7 | 정상 등록 → 수정 → 삭제 | 8장: 전체 흐름 |
| 8 | 다른 회원의 글 열기 | 10장: 수정·삭제 버튼이 없음 |

### 외울 것은 다섯 줄
1. **컴포넌트**: 다시 쓰려고 나눈 화면 조각
2. **props와 state**: 받은 값과 내가 바꾸는 값. 값은 아래로, 요청은 위로
3. **useEffect**: 화면을 그린 뒤 실행, 의존성이 바뀌면 다시 실행
4. **비동기 상태**: `status` 하나로 네 화면을 구분
5. **전체 연결**: 주소 → 화면 → 상태 → 이벤트 → 다시 그리기

### 스스로 점검
코드를 짚으며 막힘없이 말할 수 있으면 체크합니다.
- [ ] SPA와 일반 홈페이지의 차이
- [ ] 컴포넌트를 나눈 기준 세 가지
- [ ] 키워드 상태를 `SharingForm`에 둔 이유
- [ ] 월을 바꿨을 때 `useEffect`가 다시 실행되는 과정
- [ ] 네 가지 상태를 정하는 파일과 그리는 파일
- [ ] 글 등록의 처음부터 끝까지
- [ ] 보호 라우트와 RLS의 역할 차이
- [ ] 메모이제이션 세 가지가 기억하는 것
