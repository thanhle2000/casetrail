"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { notify } from "@/components/ui/toast";
import { usePreview } from "@/components/preview-store";
import { BRAND } from "@/lib/brand";
import { SOURCE_IDS } from "@/lib/sample/types";

export type AccountPanel = "account" | "feedback" | "intro" | "signout";
export const WORKSPACE = { name: "Tidewire", email: "cs@tidewire.example" };

const STEPS = [
  ["Connect your mailbox", "Every customer email in Gmail shows up as a ticket."],
  ["Pick a ticket", "The app searches your mail, Zendesk, Slack and Jira for that customer."],
  ["Check the evidence, then reply", "Each finding opens the original sentence. You edit the draft, copy it and send it from your mailbox."],
];

/** Các hộp thoại mở từ menu avatar. */
export function AccountDialogs({ panel, onClose, onDelete }: { panel: AccountPanel | null; onClose: () => void; onDelete: () => void }) {
  return (
    <Dialog open={!!panel} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="bg-white text-[14px] sm:max-w-[440px]">
        {panel === "account" && <Account onClose={onClose} onDelete={onDelete} />}
        {panel === "feedback" && <Feedback onClose={onClose} />}
        {panel === "intro" && <Intro onClose={onClose} />}
        {panel === "signout" && <SignOut onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}

function Account({ onClose, onDelete }: { onClose: () => void; onDelete: () => void }) {
  const { sources } = usePreview();
  const ready = SOURCE_IDS.filter((s) => sources[s] === "sample" || sources[s] === "connected").length;
  return (
    <>
      <DialogTitle>Account</DialogTitle>
      <DialogDescription>A sample workspace. There is no sign-in, and your session lives in this browser.</DialogDescription>
      <dl className="grid grid-cols-[96px_1fr] gap-x-3 gap-y-2">
        <dt className="text-neutral-600">Workspace</dt><dd>{WORKSPACE.name}</dd>
        <dt className="text-neutral-600">Email</dt><dd className="break-all">{WORKSPACE.email}</dd>
        <dt className="text-neutral-600">Sources</dt><dd>{ready} of {SOURCE_IDS.length} ready. <Link href="/sources" onClick={onClose} className="font-medium text-[#0b68cb] underline underline-offset-4">Manage</Link></dd>
      </dl>
      <div className="flex justify-between gap-2"><Button variant="ghost" className="text-[#b42318]" onClick={onDelete}>Delete my data</Button><Button variant="outline" onClick={onClose}>Close</Button></div>
    </>
  );
}

function Feedback({ onClose }: { onClose: () => void }) {
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  return (
    <>
      <DialogTitle>Help &amp; feedback</DialogTitle>
      <DialogDescription>What got in your way, or what would you like {BRAND.name} to do?</DialogDescription>
      {sent ? (
        <>
          <p role="status" className="rounded-lg bg-[#f4f8fd] p-4">Thank you. This is a design preview, so your message was not sent or saved.</p>
          <div className="flex justify-end"><Button variant="outline" onClick={onClose}>Close</Button></div>
        </>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) setSent(true); }} className="flex flex-col gap-3">
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} maxLength={2000} placeholder="Write your message" aria-label="Your message" className="resize-none rounded-lg border border-[#c3d2e2] bg-white px-3 py-2 outline-none focus-visible:ring-3" />
          <Button type="submit" disabled={!text.trim()} className="self-end">Send feedback</Button>
        </form>
      )}
    </>
  );
}

function Intro({ onClose }: { onClose: () => void }) {
  return (
    <>
      <DialogTitle>How {BRAND.name} works</DialogTitle>
      <DialogDescription>Find out what went wrong with a customer&apos;s ticket, with the evidence.</DialogDescription>
      <ol className="flex list-decimal flex-col gap-3 pl-5 marker:font-semibold marker:text-[#0077d6]">
        {STEPS.map(([title, text]) => <li key={title}><p className="font-medium text-[#0f1d3a]">{title}</p><p className="text-neutral-600">{text}</p></li>)}
      </ol>
      <div className="flex justify-end"><Button onClick={onClose}>Got it</Button></div>
    </>
  );
}

function SignOut({ onClose }: { onClose: () => void }) {
  const { reset } = usePreview();
  const router = useRouter();
  const signOut = () => { reset(); onClose(); router.push("/"); notify.success("You're signed out", "You're back in a fresh sample workspace."); };
  return (
    <>
      <DialogTitle>Sign out?</DialogTitle>
      <DialogDescription>Your accounts are disconnected and this session&apos;s investigations are removed. Your emails and tickets stay where they are.</DialogDescription>
      <div className="flex justify-end gap-2"><Button variant="outline" onClick={onClose}>Stay</Button><Button variant="destructive" onClick={signOut}>Sign out</Button></div>
    </>
  );
}
