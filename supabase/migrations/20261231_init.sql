-- Kết quả điều tra, ticket đã đóng và bộ đếm lượt AI. Chỉ máy chủ đọc ghi (khóa bí mật);
-- bật RLS, không có policy nào và thu hồi quyền của anon, authenticated.

create table public.investigations (
  id uuid primary key default gen_random_uuid(),
  account_id text not null,
  ticket_id text not null,
  status text not null default 'running' check (status in ('running', 'done', 'failed')),
  result jsonb,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days',
  unique (account_id, ticket_id),
  unique (id, account_id)
);

create table public.evidence (
  id bigint generated always as identity primary key,
  investigation_id uuid not null,
  account_id text not null,
  source text not null check (source in ('gmail', 'hubspot', 'slack', 'jira')),
  record_id text not null,
  url text,
  author text,
  at timestamptz,
  quote text not null check (char_length(quote) <= 2000),
  foreign key (investigation_id, account_id) references public.investigations (id, account_id) on delete cascade
);
create index evidence_investigation on public.evidence (investigation_id, account_id);

create table public.closed_tickets (
  account_id text not null,
  mailbox text not null,
  thread_id text not null,
  closed_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days',
  primary key (account_id, mailbox, thread_id)
);

create table public.usage_counters (
  day date not null,
  scope text not null,
  runs integer not null default 0,
  tokens bigint not null default 0,
  cost_usd numeric(12, 6) not null default 0,
  primary key (day, scope)
);

alter table public.investigations enable row level security;
alter table public.evidence enable row level security;
alter table public.closed_tickets enable row level security;
alter table public.usage_counters enable row level security;
revoke all on public.investigations, public.evidence, public.closed_tickets, public.usage_counters from anon, authenticated;

-- Trần lượt: kiểm và cộng trong một lệnh, nên gửi song song không vượt được.
create function public.take_run(p_scope text, p_limit integer) returns boolean
language plpgsql security invoker set search_path = '' as $$
begin
  if p_limit <= 0 then return false; end if;
  insert into public.usage_counters as u (day, scope, runs)
  values ((now() at time zone 'utc')::date, p_scope, 1)
  on conflict (day, scope) do update set runs = u.runs + 1 where u.runs < p_limit;
  return found;
end $$;
revoke execute on function public.take_run(text, integer) from public, anon, authenticated;
grant execute on function public.take_run(text, integer) to service_role;

-- Dọn dòng quá hạn mỗi ngày.
create extension if not exists pg_cron;
select cron.schedule('delete-expired', '0 20 * * *', $$
  delete from public.investigations where expires_at < now();
  delete from public.closed_tickets where expires_at < now();
$$);
