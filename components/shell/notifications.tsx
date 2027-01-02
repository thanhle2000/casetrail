"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AnimateIcon } from "@animate-ui/react/icons";
import { BellRing } from "@/components/animate-ui/icons/hugeicons/bell-ring";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { SparkleIcon } from "@/components/icons";
import { SourceIcon } from "@/components/source-icon";
import { clock, shortDate, useTickets } from "@/components/tickets-store";

/* Mục đã xem nhớ trong trình duyệt, theo mã ticket kèm giờ: khách viết thêm hoặc điều tra lại thì lại là mới. */
const KEY = "casetrail.seen";
const listeners = new Set<() => void>();
const subscribe = (f: () => void) => { listeners.add(f); window.addEventListener("storage", f); return () => { listeners.delete(f); window.removeEventListener("storage", f); }; };
const stored = () => { try { return localStorage.getItem(KEY) ?? ""; } catch { return ""; } };
/* "Clear all" nhớ giờ của mục mới nhất đã xóa; chỉ mục mới hơn mới hiện lại. */
const CLEARED = "casetrail.cleared";
const cleared = () => { try { return Number(localStorage.getItem(CLEARED)) || 0; } catch { return 0; } };
const clear = (until: number) => {
  try { localStorage.setItem(CLEARED, String(until)); } catch {}
  listeners.forEach((f) => f());
};
const remember = (keys: string[]) => {
  try { localStorage.setItem(KEY, [...new Set([...keys, ...stored().split(" ")])].filter(Boolean).slice(0, 200).join(" ")); } catch {}
  listeners.forEach((f) => f());
};

/** Thư khách và kết quả điều tra của các ticket đang mở đã tải, mới nhất ở trên. Mở chuông là coi như đã xem. */
export function Notifications() {
  const { tickets, closed, investigatedAt } = useTickets();
  const [open, setOpen] = useState(false);
  const seen = useSyncExternalStore(subscribe, stored, () => "").split(" ");
  const since = useSyncExternalStore(subscribe, cleared, () => 0);
  const items = tickets.filter((t) => !closed?.includes(t.id)).flatMap((t) => {
    const mail = { key: `${t.id}@${t.latest}`, id: t.id, at: t.latest, title: t.latest === t.opened ? `New ticket from ${t.contact}` : `${t.contact} replied`, subject: t.subject, from: "Gmail" };
    const at = investigatedAt?.[t.id];
    return at ? [mail, { ...mail, key: `ai:${t.id}@${at}`, at, title: "Investigation finished", from: "AI findings" }] : [mail];
  }).filter((c) => Date.parse(c.at) > since).sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  const unread = items.filter((c) => !seen.includes(c.key)).length;
  // Đóng bảng rồi mới đánh dấu đã xem, để lúc đang mở vẫn thấy mục nào mới.
  const change = (o: boolean) => { setOpen(o); if (!o) remember(items.map((c) => c.key)); };
  return (
    <Popover open={open} onOpenChange={change}>
      <AnimateIcon animateOnHover asChild>
        <PopoverTrigger render={<Button variant="ghost" size="icon" aria-label={unread ? `Notifications, ${unread} new` : "Notifications"} className="relative text-neutral-600" />}>
          <BellRing className="size-4" />
          {unread > 0 && <span aria-hidden className="absolute top-1.5 right-1.5 size-2 rounded-full bg-[#b42318] ring-2 ring-[#eef3f9]" />}
        </PopoverTrigger>
      </AnimateIcon>
      <PopoverContent align="end" className="w-80 gap-0 bg-white p-0">
        <div className="flex min-h-11 items-center justify-between gap-2 px-3">
          <h2 className="text-[14px] font-semibold text-[#0f1d3a]">Notifications</h2>
          {items.length > 0 && <Button variant="ghost" size="sm" onClick={() => clear(Date.parse(items[0].at))} className="-mr-2 text-[#0077d6]">Clear all</Button>}
        </div>
        <ul className="max-h-[min(360px,60dvh)] overflow-y-auto overscroll-contain border-t border-[#e3eaf2] p-1.5">
          {items.map((c) => (
            <li key={c.key}>
              <Link href={`/case/${c.id}`} onClick={() => change(false)} className="flex gap-2.5 rounded-md px-2 py-2 outline-none hover:bg-[#f4f8fd] focus-visible:ring-3">
                {c.from === "Gmail" ? <SourceIcon source="gmail" size={14} className="mt-0.5" /> : <SparkleIcon className="mt-0.5 size-3.5 shrink-0 text-[#0b68cb]" />}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium">{c.title}</span>
                  <span className="block truncate text-[12.5px] text-neutral-600">{c.subject}</span>
                  <span className="block text-[12px] text-neutral-600">{c.from}, {shortDate(c.at)} at {clock(c.at)}</span>
                </span>
                {!seen.includes(c.key) && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-[#0091ff]"><span className="sr-only">New</span></span>}
              </Link>
            </li>
          ))}
          {!items.length && <li className="px-2 py-6 text-center text-[13px] text-neutral-600">No notifications.</li>}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
