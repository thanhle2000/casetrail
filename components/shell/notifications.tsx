"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimateIcon } from "@animate-ui/react/icons";
import { BellRing } from "@/components/animate-ui/icons/hugeicons/bell-ring";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { SourceIcon } from "@/components/source-icon";
import { usePreview } from "@/components/preview-store";
import { day, time } from "@/lib/sample/format";
import { SOURCES } from "@/lib/sample/types";

/** Thông báo ở bản bấm thử: ba ticket mới nhất còn mở. Mở chuông là coi như đã xem. */
export function Notifications() {
  const { scene, tickets, cases } = usePreview();
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState<string[]>([]);
  const items = scene === "loading" || scene === "empty" ? [] : tickets.filter((c) => !cases[c.id].closed).slice(0, 3);
  const unread = items.filter((c) => !seen.includes(c.id)).length;
  // Đóng bảng rồi mới đánh dấu đã xem, để lúc đang mở vẫn thấy mục nào mới.
  const change = (o: boolean) => { setOpen(o); if (!o) setSeen(items.map((c) => c.id)); };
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
                <SourceIcon source={c.platform} size={14} className="mt-0.5" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium">New ticket from {c.customer}</span>
                  <span className="block truncate text-[12.5px] text-neutral-600">{c.title}</span>
                  <span className="block text-[12px] text-neutral-600">{SOURCES[c.platform].name}, {day(c.opened)} at {time(c.opened)}</span>
                </span>
                {!seen.includes(c.id) && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-[#0091ff]"><span className="sr-only">New</span></span>}
              </Link>
            </li>
          ))}
          {!items.length && <li className="px-2 py-6 text-center text-[13px] text-neutral-600">Nothing new.</li>}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
