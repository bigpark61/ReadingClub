React SPA(Single Page Application)는 크게 **==**① 라우팅으로 화면을 결정하고 → ② 상태와 비동기 데이터로 내용을 채운 뒤 → ③ 조립된 컴포넌트로 UI를 그리는** 순환 구조==**로 동작합니다.

각 영역의 핵심 역할과 전체적인 데이터 흐름을 체계적으로 정리해 드립니다.

---

1. 전체 동작 흐름 (한눈에 보는 파이프라인)

사용자가 특정 메뉴를 클릭하거나 링크로 접속했을 때 앱 내부에서 일어나는 순서입니다.

1. **라우팅 (URL 감지):** 주소창의 경로(`/sharings?month=2026-12`)가 바뀌면 라우터가 URL을 새로고침 없이 가로채어 알맞은 **페이지 컴포넌트**를 매칭합니다.
2. **비동기 데이터 처리 (데이터 요청):** 마운트된 페이지(또는 커스텀 훅)가 `useEffect`를 통해 백엔드(API/DB)에 필요한 데이터를 요청합니다.
3. **상태 관리 (결과 저장):** 요청 진행 중에는 `loading`, 응답이 오면 `success`와 함께 받아온 데이터를 **상태(State)**에 저장합니다.
4. **컴포넌트 렌더링 (UI 조립):** 변경된 상태를 감지한 React가 페이지 컴포넌트와 하위 UI 컴포넌트들을 새로운 데이터에 맞춰 화면에 그려냅니다.

---

2. 4대 핵심 영역별 설계 원칙

① 라우팅 (Routing) — "어떤 화면을 보여줄 것인가?"

- **역할:** 브라우저의 History API를 이용해 실제 페이지를 이동하지 않고 주소(URL)에 따라 다른 컴포넌트를 보여줍니다.
- **설계 기준:**
    - **URL도 하나의 상태:** 상세 페이지 ID(`/sharings/:id`)나 목록 필터(`?keyword=소설`)처럼 **새로고침하거나 링크를 공유했을 때 유지되어야 하는 값**은 일반 `useState`가 아닌 URL 파라미터로 관리합니다.
    - **접근 제어 (보호 라우트):** 로그인이 필요한 경로(`/sharings/new`)는 라우터 단에서 인증 상태를 먼저 확인해 비로그인 사용자를 로그인 페이지로 보냅니다.

② 비동기 데이터 처리 (Async Data) — "외부 데이터를 어떻게 가져올 것인가?"

- **역할:** 서버나 DB에서 데이터를 조회(GET)하거나 변경(POST/PUT/DELETE)합니다.
- **설계 기준:**
    - **화면과 통신의 분리:** 컴포넌트 안에 `fetch`나 API 호출 코드를 직접 쓰지 않고, `lib/api`로 통신 함수를 분리한 뒤 **커스텀 훅(**`useSharings` **등)**으로 감싸서 호출합니다.
    - **4가지 화면 상태 표준화:** 비동기 통신은 반드시 시간이 걸리므로 `로딩(Loading)` **→** `성공(Success)` **/** `빈 데이터(Empty)` / `에러(Error)`의 4가지 상태를 일관되게 처리해야 합니다.
    - **경쟁 상태(Race Condition) 방지:** 사용자가 빠르게 페이지를 넘길 때 이전 요청의 늦은 응답이 최신 화면을 덮어쓰지 않도록 `useEffect`의 cleanup 함수로 이전 요청을 무시하거나 취소합니다.

③ 상태 관리 (State Management) — "변하는 데이터를 어디에 둘 것인가?"

- **역할:** 사용자 입력, 로그인 여부, 서버 응답 등 시간에 따라 변하는 값을 보관하고 UI 갱신을 유발합니다.
- **설계 기준 (범위에 따른 배치):**
    - **지역 상태 (`useState`):** 폼 입력값, 모달 열림 여부 등 특정 컴포넌트 안에서만 쓰는 일회성 데이터.
    - **전역 상태 (`Context API`, `Zustand`):** 로그인 사용자 정보, 알림(Toast), 테마처럼 앱 전체에서 공통으로 참조하는 데이터.
    - **서버 상태 (커스텀 훅, `TanStack Query`):** DB에서 가져온 데이터와 그에 따른 로딩·에러·캐시 상태.
    - **파생 값 계산 (`useMemo`):** 기존 상태(전체 목록 + 검색어)로 계산할 수 있는 값은 별도 상태로 만들지 않고 렌더링 중에 계산합니다.

④ 컴포넌트 설계 (Component Architecture) — "화면을 어떻게 쪼갤 것인가?"

- **역할:** UI를 독립적이고 재사용 가능한 작은 조각으로 나누어 유지보수를 쉽게 만듭니다.
- **설계 기준 (계층 구조):**
    - **레이아웃 컴포넌트 (`Layout`, `Header`):** 모든 페이지에서 공통으로 유지되는 뼈대.
    - **페이지 컴포넌트 (`Pages`):** 라우트와 1:1로 매칭되며, 커스텀 훅을 호출해 데이터를 가져오고 하위 컴포넌트에 배분하는 **지휘자** 역할.
    - **도메인 컴포넌트 (`SharingCard`, `KeywordInput`):** 특정 기능의 규칙과 모양을 가진 중간 단위 블록.
    - **공통 UI 컴포넌트 (`Button`, `Input`, `StatusView`):** 비즈니스 로직 없이 오직 `props`로 받은 모양과 이벤트만 처리하는 순수 조립 부품.

---

3. 실전 상호작용 예시 (목록 필터링 시나리오)

사용자가 목록 화면에서 **특정 키워드 칩을 클릭**했을 때 4가지 요소가 맞물리는 과정입니다.

1. **[컴포넌트]** 사용자가 버튼을 클릭합니다.
2. **[라우팅]** 클릭 핸들러가 `useState`를 바꾸는 대신 URL 쿼리(`?keyword=성장`)를 업데이트합니다.
3. **[상태 관리]** URL 변경을 감지한 가 `useMemo`를 통해 기존 서버 데이터(`sharings`)에서 해당 키워드가 포함된 글만 걸러냅니다.
4. **[컴포넌트]** 걸러진 배열이 리스트에 `props`로 전달되어 화면이 즉시 갱신됩니다.

이 4가지 흐름을 실제 코드에 적용해 보기 위해, 다음 중 어떤 주제를 이어서 살펴볼까요?

- **새 기능 하나를 골라 4단계 설계 실습** (예: '댓글 작성 및 목록 조회' 기능을 라우팅·비동기·상태·컴포넌트로 쪼개기)
- **커스텀 훅으로 비동기 로직을 분리하는 구체적인 코드 패턴** 살펴보기
- **컴포넌트를 언제, 어떤 기준으로 분리해야 하는지** 실전 리팩토링 기준 확인
---
앞서 살펴본 **`책잇다 · 독서회 독서나누기`** 프로젝트의 설계 구조를 기준으로, 사용자가 **독서나눔 카드(**`SharingCard`**)**를 클릭했을 때 내부에서 일어나는 동작을 **6단계**로 나누어 설명해 드립니다.

---

독서나눔 카드 클릭 시 동작 흐름 (6단계)

1. **클릭 이벤트 감지 및 주소(URL) 변경 (컴포넌트 → 라우팅)**
    - 사용자가 화면의 컴포넌트를 클릭하면, 내부에 연결된 React Router의 또는 `navigate('/sharings/123')`가 동작합니다.
    - 브라우저가 서버에 새 HTML을 요청하지 않고(새로고침 없이), 주소창의 URL만 `/sharings/123` 형태로 바꿉니다.
2. **라우트 매칭 및 화면 교체 (라우팅)**
    - `React Router`가 바뀐 URL(`/sharings/:id`)을 감지하고, 기존 목록 페이지 컴포넌트를 화면에서 내린(언마운트) 뒤 **상세 페이지 컴포넌트(**`SharingDetailPage`)를 화면에 올립니다(마운트).
3. **URL 파라미터 추출 (URL 상태 읽기)**
    - 마운트된 `SharingDetailPage`가 `useParams()` 훅을 호출해 주소창에 적힌 글 번호(`id = "123"`)를 꺼냅니다.
    - 이때 `id`가 숫자가 아닌 잘못된 값(`/sharings/abc`)이라면 불필요한 DB 요청을 막고 즉시 "찾을 수 없음" 화면을 띄울 준비를 합니다.
4. **데이터 조회 요청 시작 (비동기 데이터 처리)**
    - 추출한 `id`를 `useSharingDetail(id)` 커스텀 훅에 넘깁니다.
    - 내부의 `useAsyncData` 훅이 `useEffect`를 실행하여 상태를 먼저 `loading`으로 바꾸고, `sharingsApi`를 통해 Supabase DB에 해당 `id`의 글 데이터를 요청합니다.
    - 이때 화면에는 `StatusView` 컴포넌트가 먼저 나타나 **로딩 스피너**를 보여줍니다.
5. **응답 수신 및 상태 업데이트 (상태 관리)**
    - Supabase에서 `id`가 일치하는 독서나누기 데이터(책 제목, 키워드 3개, 느낀점, 질문, 미니에세이, 작성자 ID 등)가 도착합니다.
    - 만약 `useEffect`의 cleanup(`ignore = true`)에 걸리지 않은 유효한 최신 요청이라면, 받아온 데이터를 `state`에 저장하고 상태를 `success`로 바꿉니다. _(글이 이미 삭제되어 0행이 돌아오면_ `empty` _상태로 처리됩니다.)_
6. **상세 UI 렌더링 및 권한 분기 (컴포넌트 렌더링)**
    - 상태가 `success`로 바뀌면 React가 `SharingDetailPage`를 다시 그립니다(리렌더링).
    - 받아온 책 제목, 키워드, 느낀점 등을 화면에 표시합니다.
    - 동시에 전역 상태인 `AuthContext`의 **현재 로그인 사용자 ID**와 글의 **작성자 ID(**`author_id`)를 비교하여, 본인이 쓴 글일 때만 **[수정]·[삭제] 버튼**을 화면에 함께 그려줍니다.

이 흐름과 연결해서 다음 중 어떤 부분을 더 깊이 살펴볼까요?

상세 화면에서 **[수정]이나 [삭제] 버튼을 눌렀을 때**의 상태 변화와 Supabase 처리 흐름`useSharingDetail`과 `useAsyncData` 내부에서 **비동기 요청과 cleanup이 동작하는 실제 코드 구조**목록에서 카드를 클릭할 때 **이미 불러온 데이터를 재사용하여 로딩 없이 바로 보여주는 최적화 기법**

요청하신 세 가지 주제를 **`책잇다 · 독서회 독서나누기`** 프로젝트의 실제 구조에 맞춰 단계별로 자세히 설명해 드립니다.

---

1. 상세 화면에서 [수정] / [삭제] 버튼 클릭 시 흐름

상세 화면(`SharingDetailPage`)의 수정과 삭제는 데이터를 단순히 읽어오는 것(Read)과 달리 **사용자 확인(UI 상태) → DB 변경(Supabase) → 전역 알림 및 화면 이동**의 순서로 진행됩니다.

① [수정] 버튼을 눌렀을 때

1. **라우팅 이동:** `[수정]` 버튼(`Link to="/sharings/123/edit"`)을 누르면 수정 페이지(`SharingEditPage`)로 이동합니다.
2. **기존 데이터 불러오기 & 폼 초기화:** `useSharingDetail(id)`로 기존 글을 조회한 뒤, 매퍼(`toFormValues`)를 거쳐 DB 형식(`book_title`, `essay`)을 폼 지역 상태(`bookTitle`, `isEssayOpen` 등)로 변환해 입력창에 채웁니다. _(이때 `essay` 값이 있으면 미니에세이 토글도 자동으로 켜집니다.)_
3. **제출 및 DB 업데이트:** 사용자가 내용을 고치고 `[저장]`을 누르면 이벤트 핸들러에서 `toDbValues`로 데이터를 정제한 뒤 Supabase의 `update(...).eq('id', id).select('id').single()`을 호출합니다.
    - **RLS 권한 검증:** 만약 다른 사람이 URL로 직접 접근해 수정을 시도했다면 Supabase RLS 정책에 의해 수정된 행이 0개가 되며, `.single()`이 `PGRST116` 에러를 발생시켜 권한 없음을 차단합니다.
4. **알림 및 상세 복귀:** 성공 시 `ToastContext`로 `"수정되었습니다"` 알림을 띄우고, 상세 페이지(`/sharings/123`)로 이동해 갱신된 내용을 보여줍니다.

② [삭제] 버튼을 눌렀을 때

1. **지역 UI 상태 변경 (확인 단계):** 실수로 바로 지워지는 것을 막기 위해 상세 페이지 내부의 지역 상태(예: `isConfirmingDelete = true`)를 바꾸어 삭제 확인 UI(또는 모달)를 띄웁니다.
2. **DB 삭제 요청:** 사용자가 `[삭제 확인]`을 누르면 클릭 핸들러에서 `sharingsApi.deleteSharing(id)`를 실행해 Supabase에 `delete` 요청을 보냅니다. (마찬가지로 RLS 정책에 의해 본인 글만 삭제됩니다.)
3. **알림 및 목록 이동:** 삭제가 완료되면 `ToastContext`로 `"삭제되었습니다"` 알림을 띄우고, 삭제된 상세 화면에 머무르지 않도록 목록 페이지(`/sharings`)로 이동(`navigate('/sharings', { replace: true })`)합니다.

---

2. `useSharingDetail`과 `useAsyncData`의 실제 코드 구조

이 프로젝트는 비동기 요청의 중복 코드를 없애기 위해 **요청 함수(**`fetcher`**)**와 **실행 엔진(**`useAsyncData`)을 분리해 두었습니다.

javascript

```
// 1. 공통 비동기 실행 엔진 (src/hooks/useAsyncData.js)
export function useAsyncData(fetcher) {
  const [state, setState] = useState({ status: 'loading', data: null, error: null });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false; // 경쟁 상태(Race Condition) 방지용 플래그

    setState((prev) => ({ ...prev, status: 'loading', error: null }));

    fetcher()
      .then((result) => {
        if (ignore) return; // 이미 언마운트되었거나 새 요청이 시작됐다면 결과 무시

        // 데이터가 없거나 빈 배열이면 'empty', 있으면 'success'
        const isEmpty = result === null || (Array.isArray(result) && result.length === 0);
        setState({
          status: isEmpty ? 'empty' : 'success',
          data: result,
          error: null,
        });
      })
      .catch((err) => {
        if (ignore) return;
        setState({ status: 'error', data: null, error: err });
      });

    // cleanup 함수: id가 바뀌어 effect가 재실행되거나 화면을 벗어날 때 실행
    return () => {
      ignore = true;
    };
  }, [fetcher, reloadKey]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  return { ...state, reload };
}
```

코드를 사용할 때는 주의가 필요합니다.

javascript

```
// 2. 상세 조회 전용 훅 (src/hooks/useSharingDetail.js)
export function useSharingDetail(id) {
  // id가 바뀔 때만 fetcher 함수를 새로 생성 (무한 루프 방지)
  const fetcher = useCallback(async () => {
    if (!id || Number.isNaN(Number(id))) return null; // 숫자가 아니면 DB 조회 생략
    return await getSharingById(id); // 내부에서 .maybeSingle() 사용 -> 0행이면 null 반환
  }, [id]);

  return useAsyncData(fetcher);
}
```

코드를 사용할 때는 주의가 필요합니다.

- **핵심 동작 원리:**
    1. `useCallback(..., [id])`로 `fetcher`를 감싸서 `id`가 그대로라면 리렌더링이 일어나도 `useEffect`가 다시 실행되지 않게 막습니다.
    2. 사용자가 `1번 글`을 눌렀다가 응답이 오기 전에 재빨리 `2번 글`로 이동하면, `1번 글`의 cleanup 함수가 실행되어 `ignore = true`가 됩니다. 덕분에 뒤늦게 도착한 `1번 글` 응답이 `2번 글` 화면을 덮어쓰는 버그를 완벽히 막아줍니다.

---

3. 카드 클릭 시 로딩 없이 바로 보여주는 최적화 기법

현재 구조에서는 목록(`/sharings`)에서 카드를 클릭해 상세(`/sharings/:id`)로 넘어가면, 상세 페이지가 새로 마운트되면서 DB에 다시 요청하므로 잠깐의 로딩(`loading`) 화면이 보입니다. 이미 목록을 불러올 때 해당 카드의 기본 데이터(제목, 작성자, 키워드 등)를 받아왔기 때문에 아래 두 가지 방법으로 체감 속도를 획기적으로 높일 수 있습니다.

방법 1: React Router의 `location.state`로 초기 데이터 넘겨주기 (간단한 구현)

목록에서 카드를 클릭할 때, 이미 가지고 있는 카드 객체를 라우터의 `state`에 실어 보내 상세 페이지의 **초기값(Placeholder)**으로 먼저 그려주는 방식입니다.

- **목록 카드(**`SharingCard.jsx`**):**
    
    jsx
    
    ```
    // Link의 state 속성에 현재 카드 데이터를 함께 전달
    <Link to={`/sharings/${sharing.id}`} state={{ prefetchedSharing: sharing }}>
      ...
    </Link>
    ```
    
    코드를 사용할 때는 주의가 필요합니다.
    
- **상세 페이지(**`SharingDetailPage.jsx`**):**
    
    jsx
    
    ```
    const location = useLocation();
    const prefetched = location.state?.prefetchedSharing; // 목록에서 넘겨받은 데이터
    
    // 백그라운드에서 최신 상세 데이터를 조회하되, 로딩 중일 때는 prefetched 데이터를 먼저 렌더링
    const { status, data } = useSharingDetail(id);
    const displayData = data || prefetched;
    ```
    
    코드를 사용할 때는 주의가 필요합니다.
    
- **장점:** 추가 라이브러리 없이 즉시 적용 가능하며, 사용자는 클릭하자마자 스피너 없이 글 내용을 바로 볼 수 있습니다. (단, URL을 복사해 새 창으로 직접 접속한 경우에는 `location.state`가 없으므로 기존처럼 로딩 후 조회합니다.)

방법 2: 서버 상태 캐싱 라이브러리 도입 (`TanStack Query`)

실무에서 가장 표준으로 사용하는 방식으로, 서버에서 받아온 데이터를 앱 메모리에 **쿼리 키(`['sharings', id]`)별로 캐싱**해 두는 기법입니다.

- 목록 조회 시 받아온 각 아이템을 캐시에 미리 심어두거나(`setQueryData`), `initialData` 옵션으로 목록 캐시에서 해당 `id`의 글을 찾아 즉시 화면에 띄웁니다.
- 동시에 백그라운드에서 최신 데이터를 조용히 다시 확인(Stale-While-Revalidate)하므로, **로딩 스피너 없는 즉각적인 화면 전환**과 **최신 데이터 유지**를 모두 달성할 수 있습니다.

이 세 가지 내용 중 실제 코드에 바로 적용해 보고 싶은 부분이 있다면 말씀해 주세요:

- **`location.state` 최적화**를 현재 `SharingCard`와 `useAsyncData` 코드에 맞게 수정한 예시 코드
- 현재 커스텀 훅(`useAsyncData`) 구조를 **`TanStack Query`로 리팩토링**한 전체 코드 비교
- `sharingsApi.js`에서 **Supabase RLS 에러(`PGRST116`)를 잡아 한국어 메시지로 변환**하는 예외 처리 코드