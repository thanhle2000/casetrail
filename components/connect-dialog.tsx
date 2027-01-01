"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Loader2 } from "@/components/icons";
import { SourceIcon } from "@/components/source-icon";
import { startConnect } from "@/app/(app)/sources/actions";
import { SOURCES, type SourceId } from "@/lib/sample/types";

export const READS: Record<SourceId, { why: string; reads: string }> = {
  gmail: { why: "Turns customer emails into tickets and finds what was promised", reads: "Emails and replies from customers. It also sends the replies you write" },
  hubspot: { why: "Finds earlier tickets from the customer and what was said on them", reads: "Tickets, comments and requester details" },
  slack: { why: "Finds what the team knew and decided", reads: "Messages in the channels you allow" },
  jira: { why: "Finds the technical cause and whether the fix is live", reads: "Issues, comments and status changes" },
};

/** Hộp nói rõ app đọc gì, rồi chuyển sang trang cấp quyền của nền tảng. */
export function ConnectDialog({ id, onClose }: { id: SourceId; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const name = SOURCES[id].name;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const r = await startConnect(id).catch(() => ({ ok: false as const }));
    if (r.ok) return window.location.assign(r.url);
    setBusy(false);
    setErr(`The ${name} sign-in page couldn't be opened. Try again in a moment.`);
  };
  return (
    <Dialog open onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent className="bg-white sm:max-w-[440px]" showCloseButton={!busy}>
        <DialogTitle className="flex items-center gap-2"><SourceIcon source={id} size={18} />Connect {name}</DialogTitle>
        <DialogDescription>You&apos;ll sign in on a secure page run by Composio, then come back here.</DialogDescription>
        <form onSubmit={submit} className="flex flex-col gap-4 text-[14px]">
          <dl className="grid grid-cols-[88px_1fr] gap-x-3 gap-y-2">
            <dt className="text-neutral-600">Reads</dt><dd>{READS[id].reads}</dd>
            <dt className="text-neutral-600">Never does</dt><dd>Send, edit or delete</dd>
            <dt className="text-neutral-600">Passes through</dt><dd>Composio, then an AI provider that doesn&apos;t store it</dd>
          </dl>
          <p className="rounded-lg bg-[#fdf0dc] px-3 py-2 text-[13px] text-[#6b3a00]">This app has one shared account. Until you disconnect, anyone who opens this link can see what you connect. Use a test account.</p>
          {err && <p role="alert" className="text-[13px] text-[#b42318]">{err}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={busy}>{busy && <Loader2 className="animate-spin motion-reduce:animate-none" />}{busy ? "Connecting" : `Continue to ${name}`}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
