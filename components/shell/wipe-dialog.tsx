"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { notify } from "@/components/ui/toast";
import { usePreview } from "@/components/preview-store";

/** Xóa toàn bộ dữ liệu của phiên, có hỏi xác nhận. Dùng ở Sources và menu avatar. */
export function WipeDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { reset } = usePreview();
  const router = useRouter();
  const wipe = () => { reset(); onOpenChange(false); router.push("/"); notify.success("Your data was deleted", "The sample cases are back to how they started."); };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white sm:max-w-[420px]">
        <DialogTitle>Delete all your data?</DialogTitle>
        <DialogDescription>This can&apos;t be undone. Your tickets, emails, messages and issues stay where they are.</DialogDescription>
        <div className="flex justify-end gap-2"><Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button><Button variant="destructive" onClick={wipe}>Delete everything</Button></div>
      </DialogContent>
    </Dialog>
  );
}
