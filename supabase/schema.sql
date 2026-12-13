-- =========================================================
-- 독서회 독서나누기 (ReadingClub) - Supabase 스키마
-- Supabase 대시보드 > SQL Editor 에 전체를 붙여넣고 Run
-- =========================================================

-- 1) 이달의 책 (조회 전용: 운영자가 대시보드에서 직접 입력)
create table if not exists public.monthly_books (
  month       text primary key check (month ~ '^\d{4}-(0[1-9]|1[0-2])$'),  -- 'YYYY-MM'
  title       text not null,
  author      text not null,
  description text,
  meeting_at  text                                               -- 모임 일시 안내 (자유 형식)
);

-- 2) 독서나누기 (핵심 CRUD 데이터, 미니에세이는 선택 필드)
create table if not exists public.sharings (
  id          bigint generated always as identity primary key,
  month       text not null check (month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  book_title  text not null check (char_length(book_title) between 1 and 100),
  keywords    text[] not null check (array_length(keywords, 1) = 3),
  impression  text not null check (char_length(impression) >= 1),   -- 느낀점
  question    text not null check (char_length(question) >= 1),     -- 나누고 싶은 질문
  essay       text,                                                 -- 미니에세이 (선택)
  author_id   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  author_name text not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists sharings_month_idx on public.sharings (month, created_at desc);

-- updated_at 자동 갱신
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists sharings_set_updated_at on public.sharings;
create trigger sharings_set_updated_at
  before update on public.sharings
  for each row execute function public.set_updated_at();

-- 3) RLS: 읽기는 누구나(공유 링크), 쓰기는 로그인 회원, 수정·삭제는 작성자만
alter table public.monthly_books enable row level security;
alter table public.sharings      enable row level security;

drop policy if exists "monthly_books_read_all" on public.monthly_books;
create policy "monthly_books_read_all" on public.monthly_books
  for select using (true);

drop policy if exists "sharings_read_all" on public.sharings;
create policy "sharings_read_all" on public.sharings
  for select using (true);

drop policy if exists "sharings_insert_own" on public.sharings;
create policy "sharings_insert_own" on public.sharings
  for insert to authenticated with check (author_id = auth.uid());

drop policy if exists "sharings_update_own" on public.sharings;
create policy "sharings_update_own" on public.sharings
  for update to authenticated using (author_id = auth.uid()) with check (author_id = auth.uid());

drop policy if exists "sharings_delete_own" on public.sharings;
create policy "sharings_delete_own" on public.sharings
  for delete to authenticated using (author_id = auth.uid());

-- 4) 샘플 데이터: 이달의 책 (가상의 일정, 필요에 맞게 수정)
insert into public.monthly_books (month, title, author, description, meeting_at) values
  ('2026-11', '데미안', '헤르만 헤세', '자기 자신에게 이르는 길에 관한 성장 소설', '11월 마지막 주 토요일 오전 10시'),
  ('2026-12', '이방인', '알베르 카뮈', '부조리한 세계 앞에 선 한 인간의 이야기', '12월 마지막 주 토요일 오전 10시'),
  ('2027-01', '어린 왕자', '앙투안 드 생텍쥐페리', '어른이 되어 다시 읽는 관계와 책임의 이야기', '1월 마지막 주 토요일 오전 10시')
on conflict (month) do nothing;

-- 독서나누기 샘플은 회원가입 후 앱 화면에서 직접 등록하세요.
-- (author_id 가 실제 회원 id 와 연결되어야 수정·삭제 권한이 동작합니다.)
