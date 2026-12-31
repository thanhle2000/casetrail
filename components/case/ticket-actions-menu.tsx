"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { MenuList, MenuRow } from "@/components/ui/menu-list";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { MoreHorizontal } from "@/components/icons";

type Props = {
  status: "new" | "running" | "done";
  closed: boolean;
  saving: boolean;
  /** Trống khi chưa đọc được trạng thái đóng */
  onToggle?: () => void;
  onAsk: () => void;
  onRerun: () => void;
  onDelete: () => void;
};

/** Menu ba chấm: những việc không phải nút chính của ticket. */
export function TicketMenu({ status, closed, saving, onToggle, onAsk, onRerun, onDelete }: Props) {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const pick = (run: () => void) => () => { setOpen(false); run(); };
  const close = status === "new" ? onToggle : undefined;
  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger render={<Button variant="outline" size="icon" aria-label="More actions" className={`bg-white ${close || status === "done" ? "" : "xl:hidden"}`} />}><MoreHorizontal /></PopoverTrigger>
        <PopoverContent align="end" className="w-60 bg-white p-1.5">
          <MenuList>
            <MenuRow value="ask" className="xl:hidden" onClick={pick(onAsk)}>Ask AI</MenuRow>
            {close && <MenuRow value="close" disabled={saving} className="disabled:opacity-50" onClick={pick(close)}>{closed ? "Reopen" : "Close ticket"}</MenuRow>}
            {status === "done" && <MenuRow value="rerun" onClick={pick(onRerun)}>Investigate again</MenuRow>}
            {status === "done" && <MenuRow value="delete" onClick={pick(() => setConfirm(true))}><span className="text-[#b42318]">Delete this investigation</span></MenuRow>}
          </MenuList>
        </PopoverContent>
      </Popover>
      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent className="bg-white sm:max-w-[420px]">
          <DialogTitle>Delete this investigation?</DialogTitle>
          <DialogDescription>The results are removed. The ticket stays in your list, and nothing changes in your mailbox or any other source.</DialogDescription>
          <div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setConfirm(false)}>Keep it</Button><Button variant="destructive" onClick={() => { setConfirm(false); onDelete(); }}>Delete</Button></div>
        </DialogContent>
      </Dialog>
    </>
  );
}
