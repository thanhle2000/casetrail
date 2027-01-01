-- Góp ý gửi từ app. Chỉ máy chủ đọc ghi; không kèm thông tin người gửi.
create table public.feedback (
  id bigint generated always as identity primary key,
  message text not null check (char_length(message) <= 2000),
  created_at timestamptz not null default now()
);
alter table public.feedback enable row level security;
revoke all on public.feedback from anon, authenticated;
