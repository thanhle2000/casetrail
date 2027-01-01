"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AnimateIcon } from "@animate-ui/react/icons";
import { BellRing } from "@/components/animate-ui/icons/hugeicons/bell-ring";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { SourceIcon } from "@/components/source-icon";
import { clock, shortDate, useTickets } from "@/components/tickets-store";

/* Mục đã xem nhớ trong trình duyệt, theo mã ticket kèm giờ thư cuối: khách viết thêm thì lại là mới. */
const KEY = "casetrail.seen";
const listeners = new Set<() => void>();
const subscribe = (f: () => void) => { listeners.add(f); window.addEventListener("storage", f); return () => { listeners.delete(f); window.removeEventListener("storage", f); }; };
const stored = () => { try { return localStorage.getItem(KEY) ?? ""; } catch { return ""; } };
const remember = (keys: string[]) => {
  try { localStorage.setItem(KEY, [...new Set([...keys, ...stored().split(" ")])].filter(Boolean).slice(0, 100).join(" ")); } catch {}
  listeners.forEach((f) => f());
};

/** Ba ticket khách vừa viết gần nhất. Mở chuông là coi như đã xem. */
export function Notifications() {
  const { tickets, closed } = useTickets();
  const [open, setOpen] = useState(false);
  const seen = useSyncExternalStore(subscribe, stored, () => "").split(" ");
  const key = (t: { id: string; latest: string }) => `${t.id}@${t.latest}`;
  const items = tickets.filter((t) => !closed?.includes(t.id)).sort((a, b) => b.latest.localeCompare(a.latest)).slice(0, 3);
  const unread = items.filter((c) => !seen.includes(key(c))).length;
  // Đóng bảng rồi mới đánh dấu đã xem, để lúc đang mở vẫn thấy mục nào mới.
  const change = (o: boolean) => { setOpen(o); if (!o) remember(items.map(key)); };
  return (
    <Popover open={open} onOpenChange={change}>
      <AnimateIcon animateOnHover asChild>
        <PopoverTrigger render={<Button variant="ghost" size="icon" aria-label={unread ? `Notifications, ${unread} new` : "Notifications"} className="relative text-neutral-600" />}>
          <BellRing className="size-4" />
          {unread > 0 && <span aria-hidden className="absolute top-1.5 right-1.5 size-2 rounded-full bg-[#b42318] ring-2 ring-[#eef3f9]" />}
        </PopoverTrigger>
      </AnimateIcon>
      <PopoverContent align="end" className="w-80 gap-0 bg-white p-0">
        <h2 className="px-3 pt-3 pb-2 text-[14px] font-semibold text-[#0f1d3a]">Notifications</h2>
        <ul className="border-t border-[#e3eaf2] p-1.5">
          {items.map((c) => (
            <li key={c.id}>
              <Link href={`/case/${c.id}`} onClick={() => change(false)} className="flex gap-2.5 rounded-md px-2 py-2 outline-none hover:bg-[#f4f8fd] focus-visible:ring-3">
                <SourceIcon source="gmail" size={14} className="mt-0.5" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium">{c.latest === c.opened ? `New ticket from ${c.contact}` : `${c.contact} replied`}</span>
                  <span className="block truncate text-[12.5px] text-neutral-600">{c.subject}</span>
                  <span className="block text-[12px] text-neutral-600">Gmail, {shortDate(c.latest)} at {clock(c.latest)}</span>
                </span>
                {!seen.includes(key(c)) && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-[#0091ff]"><span className="sr-only">New</span></span>}
              </Link>
            </li>
          ))}
          {!items.length && <li className="px-2 py-6 text-center text-[13px] text-neutral-600">Nothing new.</li>}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
