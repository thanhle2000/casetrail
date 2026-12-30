"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { notify } from "@/components/ui/toast";
import { Loader2 } from "@/components/icons";
import { SourceIcon } from "@/components/source-icon";
import { usePreview } from "@/components/preview-store";
import { SOURCES, type SourceId } from "@/lib/sample/types";

export const READS: Record<SourceId, { why: string; reads: string; sample: string }> = {
  gmail: { why: "Turns customer emails into tickets and finds what was promised", reads: "Emails and replies from customers", sample: "cs@tidewire.example" },
  zendesk: { why: "Finds earlier tickets from the customer and what was said on them", reads: "Tickets, comments and requester details", sample: "tidewire.zendesk.example" },
  slack: { why: "Finds what the team knew and decided", reads: "Messages in the channels you allow", sample: "Tidewire, 4 channels" },
  jira: { why: "Finds the technical cause and whether the fix is live", reads: "Issues, comments and status changes", sample: "tidewire.atlassian.example" },
};

/** Hộp nối một nguồn. Ở bản bấm thử chỉ đổi trạng thái, không mở trang đăng nhập nào. */
export function ConnectDialog({ id, onClose }: { id: SourceId; onClose: () => void }) {
  const { setSource } = usePreview();
  const [busy, setBusy] = useState(false);
  const [site, setSite] = useState("");
  const [err, setErr] = useState("");
  const name = SOURCES[id].name;
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (id === "zendesk" && !/^[a-z0-9-]+$/i.test(site.trim())) return setErr("Enter only the first part, for example tidewire.");
    setBusy(true);
    setTimeout(() => { setSource(id, "connected"); notify.success(`${name} shows as connected`, "Design preview. No real account was linked."); onClose(); }, 1200);
  };
  return (
    <Dialog open onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent className="bg-white sm:max-w-[440px]" showCloseButton={!busy}>
        <DialogTitle className="flex items-center gap-2"><SourceIcon source={id} size={18} />Connect {name}</DialogTitle>
        <DialogDescription>This is a design preview. No sign-in page opens and no account is linked.</DialogDescription>
        <form onSubmit={submit} className="flex flex-col gap-4 text-[14px]">
          <dl className="grid grid-cols-[88px_1fr] gap-x-3 gap-y-2">
            <dt className="text-neutral-600">Reads</dt><dd>{READS[id].reads}</dd>
            <dt className="text-neutral-600">Never does</dt><dd>Send, edit or delete</dd>
            <dt className="text-neutral-600">Passes through</dt><dd>Composio, then an AI provider that doesn&apos;t store it</dd>
          </dl>
          {id === "zendesk" && (
            <div>
              <label htmlFor="site" className="font-medium">Your Zendesk address</label>
              <div className="mt-1.5 flex h-9 items-center rounded-lg border border-[#c3d2e2] px-3 focus-within:ring-3">
                <input id="site" autoFocus value={site} onChange={(e) => { setSite(e.target.value); setErr(""); }} aria-invalid={!!err} aria-describedby={err ? "site-err" : undefined} placeholder="tidewire" className="min-w-0 flex-1 bg-transparent outline-none" /><span className="text-neutral-600">.zendesk.com</span>
              </div>
              {err && <p id="site-err" role="alert" className="mt-1.5 text-[13px] text-[#b42318]">{err}</p>}
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={busy}>{busy && <Loader2 className="animate-spin motion-reduce:animate-none" />}{busy ? "Connecting" : `Continue to ${name}`}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
