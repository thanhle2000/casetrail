-- Kết quả điều tra không tự hết hạn (chủ dự án chốt 31/12/2026): chỉ mất khi người dùng xóa.
alter table public.investigations drop column expires_at;
select cron.schedule('delete-expired', '0 20 * * *', $$
  delete from public.closed_tickets where expires_at < now();
$$);
