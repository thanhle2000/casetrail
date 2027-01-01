"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useTickets } from "@/components/tickets-store";
import { BRAND } from "@/lib/brand";
import { SOURCE_IDS } from "@/lib/sample/types";
import type { Connections } from "@/lib/sources";
import { sendFeedback } from "@/app/(app)/feedback-actions";
import { readConnections } from "@/app/(app)/sources/actions";

export type AccountPanel = "account" | "privacy" | "feedback" | "intro";

const STEPS = [
  ["Connect your mailbox", "Every customer email in Gmail shows up as a ticket."],
  ["Connect the other tools", "HubSpot, Slack and Jira hold the history behind a ticket."],
  ["Open a ticket", "Read the whole email thread here."],
];

/** Các hộp thoại mở từ menu avatar. */
export function AccountDialogs({ panel, onClose }: { panel: AccountPanel | null; onClose: () => void }) {
  return (
    <Dialog open={!!panel} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="bg-white text-[14px] sm:max-w-[440px]">
        {panel === "account" && <Account onClose={onClose} />}
        {panel === "privacy" && <Privacy onClose={onClose} />}
        {panel === "feedback" && <Feedback onClose={onClose} />}
        {panel === "intro" && <Intro onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}

function Account({ onClose }: { onClose: () => void }) {
  const [connections, setConnections] = useState<Connections | undefined>(undefined);
  useEffect(() => { readConnections().then(setConnections, () => setConnections(null)); }, []);
  const { mailbox } = useTickets();
  const connected = connections ? SOURCE_IDS.filter((s) => connections[s].state === "connected").length : 0;
  return (
    <>
      <DialogTitle>Account</DialogTitle>
      <DialogDescription>There is no sign-in. Everyone who opens this app shares this account.</DialogDescription>
      <dl className="grid grid-cols-[96px_1fr] gap-x-3 gap-y-2">
        <dt className="text-neutral-600">Mailbox</dt><dd className="break-all">{mailbox ?? "Not connected"}</dd>
        <dt className="text-neutral-600">Sources</dt><dd>{connections === undefined ? "Checking." : connections === null ? "Couldn't check." : `${connected} of ${SOURCE_IDS.length} connected.`} <Link href="/sources" onClick={onClose} className="font-medium text-[#0b68cb] underline underline-offset-4">Manage</Link></dd>
      </dl>
      <div className="flex justify-end"><Button variant="outline" onClick={onClose}>Close</Button></div>
    </>
  );
}

function Privacy({ onClose }: { onClose: () => void }) {
  return (
    <>
      <DialogTitle>Privacy</DialogTitle>
      <DialogDescription>What happens to your data when you connect a source.</DialogDescription>
      <ul className="flex list-disc flex-col gap-2 pl-4 marker:text-neutral-400">
        <li>The app reads your tools. It sends only the email replies someone writes and sends here, and never edits or deletes anything.</li>
        <li>Composio handles the sign-in and keeps the access. An AI provider that doesn&apos;t store or train on your records reads them.</li>
        <li>Findings and the sentences they quote are saved until someone deletes them; full emails and chats are not. For a closed ticket, its ID and your mailbox address are kept for 7 days.</li>
        <li>A source stays connected until you disconnect it, or use Delete my data in the account menu.</li>
      </ul>
      <Link href="/privacy" onClick={onClose} className="text-[13px] font-medium text-[#0b68cb] underline underline-offset-4">Read the privacy policy</Link>
      <div className="flex justify-end"><Button variant="outline" onClick={onClose}>Close</Button></div>
    </>
  );
}

function Feedback({ onClose }: { onClose: () => void }) {
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    setProblem("");
    const result = await sendFeedback(text).catch(() => "error" as const);
    setSending(false);
    if (result === "sent") return setSent(true);
    setProblem(result === "limit" ? "You've reached today's limit of 3 messages. Try again tomorrow." : "Your message wasn't sent. Try again in a moment.");
  };
  return (
    <>
      <DialogTitle>Help &amp; feedback</DialogTitle>
      <DialogDescription>What got in your way, or what would you like {BRAND.name} to do?</DialogDescription>
      {sent ? (
        <>
          <p role="status" className="rounded-lg bg-[#f4f8fd] p-4">Thank you. Your message was sent.</p>
          <div className="flex justify-end"><Button variant="outline" onClick={onClose}>Close</Button></div>
        </>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-3">
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} maxLength={2000} placeholder="Write your message" aria-label="Your message" className="resize-none rounded-lg border border-[#c3d2e2] bg-white px-3 py-2 outline-none focus-visible:ring-3" />
          {problem && <p role="alert" className="text-[13px] text-[#b42318]">{problem}</p>}
          <Button type="submit" disabled={!text.trim() || sending} className="self-end">{sending ? "Sending" : "Send feedback"}</Button>
        </form>
      )}
    </>
  );
}

function Intro({ onClose }: { onClose: () => void }) {
  return (
    <>
      <DialogTitle>How {BRAND.name} works</DialogTitle>
      <DialogDescription>Your customer emails and the tools behind them, in one place.</DialogDescription>
      <ol className="flex list-decimal flex-col gap-3 pl-5 marker:font-semibold marker:text-[#0077d6]">
        {STEPS.map(([title, text]) => <li key={title}><p className="font-medium text-[#0f1d3a]">{title}</p><p className="text-neutral-600">{text}</p></li>)}
      </ol>
      <div className="flex justify-end"><Button onClick={onClose}>Got it</Button></div>
    </>
  );
}
