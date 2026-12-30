"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MenuList, MenuRow } from "@/components/ui/menu-list";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { MoreHorizontal } from "@/components/icons";

/** Menu ba chấm của ticket chưa điều tra: hỏi trợ lý (màn hẹp) và đóng / mở lại. `onToggle` trống khi chưa đọc được trạng thái đóng. */
export function TicketMenu({ closed, saving, onToggle, onAsk }: { closed: boolean; saving: boolean; onToggle?: () => void; onAsk: () => void }) {
  const [open, setOpen] = useState(false);
  const pick = (run: () => void) => () => { setOpen(false); run(); };
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button variant="outline" size="icon" aria-label="More actions" className={`bg-white ${onToggle ? "" : "xl:hidden"}`} />}><MoreHorizontal /></PopoverTrigger>
      <PopoverContent align="end" className="w-60 bg-white p-1.5">
        <MenuList>
          <MenuRow value="ask" className="xl:hidden" onClick={pick(onAsk)}>Ask AI</MenuRow>
          {onToggle && <MenuRow value="close" disabled={saving} className="disabled:opacity-50" onClick={pick(onToggle)}>{closed ? "Reopen" : "Close ticket"}</MenuRow>}
        </MenuList>
      </PopoverContent>
    </Popover>
  );
}
