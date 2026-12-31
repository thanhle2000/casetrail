-- Ghi token và chi phí của một lượt AI vào dòng đếm trong ngày. Không có nội dung.
create function public.add_usage(p_scope text, p_tokens bigint, p_cost numeric) returns void
language sql security invoker set search_path = '' as $$
  update public.usage_counters set tokens = tokens + p_tokens, cost_usd = cost_usd + p_cost
  where day = (now() at time zone 'utc')::date and scope = p_scope;
$$;
revoke execute on function public.add_usage(text, bigint, numeric) from public, anon, authenticated;
grant execute on function public.add_usage(text, bigint, numeric) to service_role;
