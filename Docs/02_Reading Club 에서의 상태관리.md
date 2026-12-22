
현재 보고 계신 **`책잇다 · 독서회 독서나누기` 프로젝트의 실제 구조**에 맞춰, 어떤 데이터가 **어디에 배치되어야 하는지** 정리한 설계 예시입니다. [[1](https://github.com/bigpark61/ReadingClub)]

이 프로젝트는 별도 전역 상태 라이브러리(Zustand 등)나 서버 상태 라이브러리(React Query) 없이 **React 기본 훅 + Context API + 커스텀 훅(`useAsyncData`) + React Router**를 조합해 매우 정석적으로 상태를 분리해 두었습니다. [[1](https://github.com/bigpark61/ReadingClub)]

---

1. 상태 유형별 배치 설계도

|**상태 유형**|**구체적인 데이터 (이 프로젝트 기준)**|**배치 위치 및 구현 방식**|
|---|---|---|
|****1. 전역 공유 상태** (Global Client State)**|• 현재 로그인한 사용자 정보 (`user`, `session`)  <br>• 화면 우측 하단 알림 메시지 목록 (`toasts`)|**`src/contexts/` (Context API)**  <br>• `AuthContext.jsx`: 앱 최상단에서 로그인 세션을 구독해 헤더, 보호 라우트(`ProtectedRoute`), 작성자 확인 버튼 등에 공급  <br>• `ToastContext.jsx`: 등록/수정/삭제 성공 및 에러 알림을 어느 페이지에서든 띄울 수 있도록 전역 관리|
|****2. 서버 상태** (Server State)**|• 독서나누기 목록 (`sharings`)  <br>• 독서나누기 상세 내용 (`sharing`)  <br>• 이달의 책 정보 (`monthlyBook`)  <br>• 비동기 진행 상태 (`loading`, `success`, `empty`, `error`)|**`src/hooks/` (커스텀 훅)**  <br>• `useAsyncData.js`를 공통 엔진으로 두고, `useSharings`, `useSharingDetail`, `useMonthlyBook` 훅 내부에서 `useState`로 데이터와 로딩/에러 상태를 캡슐화하여 필요한 페이지에만 전달|
|****3. URL 상태** (URL State)**|• 목록 페이지의 선택된 월 (`?month=2026-12`)  <br>• 목록 페이지의 선택된 키워드 필터 (`?keyword=길들임`)  <br>• 상세/수정 페이지의 글 번호 (`/sharings/:id`)|**브라우저 주소창 (`React Router 6`)**  <br>• `useSearchParams()`와 `useParams()`로 관리. 새로고침하거나 링크를 공유해도 필터 조건과 보고 있던 글이 그대로 유지됨|
|****4. 지역 UI 상태** (Local State)**|• 등록/수정 폼 입력값 (`bookTitle`, `keywords`, `feeling` 등)  <br>• 미니에세이 입력창 열림/닫힘 토글 (`isEssayOpen`)  <br>• 삭제 확인 모달/단계 열림 여부 (`isConfirmingDelete`)|**각 페이지 및 컴포넌트 내부 (`useState`)**  <br>• 다른 페이지에서 알 필요가 없는 일회성 UI 상태이므로 해당 폼이나 상세 페이지 컴포넌트 내부에 국한|

---

2. 핵심 설계 포인트 (이 프로젝트에서 잘 적용된 점)

- **파생 데이터는 상태로 만들지 않음 (`useMemo` 활용):**
    - 목록 화면에서 키워드 칩을 눌렀을 때 걸러진 글 목록은 별도의 `filteredSharings` 상태로 저장하지 않습니다.
    - 대신 서버에서 받은 `sharings`와 URL의 `keyword`를 조합해 렌더링 시점에 `useMemo`로 즉시 계산하여 데이터 불일치 버그를 막았습니다. [[1](https://github.com/bigpark61/ReadingClub)]
- **폼 상태와 DB 전송 데이터의 분리 (`sharingMapper.js`):**
    - 글 작성/수정 화면에서 미니에세이 토글을 껐다 켤 때 사용자가 쓰던 글이 날아가지 않도록 **지역 state는 유지**하되, 저장 버튼을 누를 때만 매퍼(`toDbValues`)가 토글 상태를 확인해 `essay: null`로 변환하여 전송하도록 설계되었습니다. [[1](https://github.com/bigpark61/ReadingClub)]
- **비동기 상태의 표준화 (`useAsyncData.js`):**
    - 모든 API 조회마다 `isLoading`, `error` 상태를 페이지마다 중복으로 만들지 않고, 공통 커스텀 훅 한 곳에서 `status`(`loading` / `success` / `empty` / `error`)를 관리해 `StatusView` 컴포넌트로 일관되게 렌더링합니다. [[1](https://github.com/bigpark61/ReadingClub)]

이 프로젝트 코드를 직접 확장하거나 리팩토링하실 계획이라면, 다음 중 어떤 부분을 더 자세히 살펴볼까요?

**새 기능 추가 시 상태 배치** (예: 댓글 기능, 좋아요 버튼, 북마크 추가 등)`src/hooks/useAsyncData.js`**나** `src/pages/` **내부 코드**를 직접 리뷰하며 상태 흐름 점검**TanStack Query(React Query)**로 서버 상태를 전환할 때 바뀌는 구조 비교