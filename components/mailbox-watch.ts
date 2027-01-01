import { RealtimeClient } from "@supabase/realtime-js";
import { loadRealtime } from "@/app/(app)/ticket-actions";

/** Nhiều tin dồn nhau chỉ đọc lại một lần; hai lần đọc cách nhau ít nhất chừng này. */
const GAP = 3000;

/** Gọi `refresh` khi có tin báo hộp thư đổi, và khi người dùng quay lại tab (phòng khi mất kết nối). Trả về hàm dừng. */
export function watchMailbox(refresh: () => Promise<void>) {
  let client: RealtimeClient | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let last = 0, stopped = false;
  const ping = () => {
    if (timer || stopped) return;
    timer = setTimeout(() => {
      timer = undefined;
      last = Date.now();
      void refresh();
    }, Math.max(500, last + GAP - Date.now()));
  };
  const shown = () => { if (document.visibilityState === "visible" && Date.now() - last > 60_000) ping(); };
  last = Date.now();
  document.addEventListener("visibilitychange", shown);
  loadRealtime().then((config) => {
    if (!config || stopped) return;
    client = new RealtimeClient(`${config.url.replace(/^http/, "ws")}/realtime/v1`, { params: { apikey: config.key } });
    client.channel("mailbox").on("broadcast", { event: "changed" }, ping).subscribe();
  }, () => {});
  return () => {
    stopped = true;
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", shown);
    client?.disconnect();
  };
}
