-- Ghi chú nội bộ của ticket và kho tệp đính kèm. Chỉ máy chủ đọc ghi.
create table public.ticket_notes (
  id uuid primary key default gen_random_uuid(),
  account_id text not null,
  ticket_id text not null,
  body text not null check (length(body) <= 20000),
  files jsonb not null default '[]',
  created_at timestamptz not null default now()
);
create index ticket_notes_ticket on public.ticket_notes (account_id, ticket_id, created_at);
alter table public.ticket_notes enable row level security;
revoke all on public.ticket_notes from anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit) values ('attachments', 'attachments', false, 36700160)
on conflict (id) do nothing;
