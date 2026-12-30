"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { notify } from "@/components/ui/toast";
import { useTickets } from "@/components/tickets-store";
import { Loader2 } from "@/components/icons";
import { deleteMyData } from "@/app/(app)/sources/actions";

/** Ngắt mọi nguồn của tài khoản chung, có hỏi xác nhận. Mở từ menu avatar. */
export function WipeDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { clear } = useTickets();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const wipe = async () => {
    setBusy(true);
    const r = await deleteMyData().catch(() => ({ ok: false as const }));
    setBusy(false);
    if (!r.ok) return void notify.error("Your data wasn't deleted", "The sources are still connected. Try again in a moment.");
    clear();
    onOpenChange(false);
    router.push("/");
    notify.success("Your data was deleted", "All sources are disconnected.");
  };
  return (
    <Dialog open={open} onOpenChange={(o) => !busy && onOpenChange(o)}>
      <DialogContent className="bg-white sm:max-w-[420px]" showCloseButton={!busy}>
        <DialogTitle>Delete all your data?</DialogTitle>
        <DialogDescription>This disconnects every source for everyone who uses this app and forgets which tickets were closed. It can&apos;t be undone. Your tickets, emails, messages and issues stay where they are.</DialogDescription>
        <div className="flex justify-end gap-2"><Button variant="outline" disabled={busy} onClick={() => onOpenChange(false)}>Cancel</Button><Button variant="destructive" disabled={busy} onClick={wipe}>{busy && <Loader2 className="animate-spin motion-reduce:animate-none" />}{busy ? "Deleting" : "Delete everything"}</Button></div>
      </DialogContent>
    </Dialog>
  );
}
