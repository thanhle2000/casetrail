"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { SourceIcon } from "@/components/source-icon";
import { ConnectDialog, READS } from "@/components/connect-dialog";
import { WipeDialog } from "@/components/shell/wipe-dialog";
import { usePreview, type SourceState } from "@/components/preview-store";
import { EVIDENCE, PLATFORMS, SOURCES, SOURCE_IDS, type SourceId } from "@/lib/sample/types";

const STATE: Record<SourceState, { label: string; dot: string }> = {
  sample: { label: "Sample account", dot: "bg-[#0091ff]" },
  connected: { label: "Your account", dot: "bg-[#008844]" },
  expired: { label: "Sign in again", dot: "bg-[#b42318]" },
  off: { label: "Not connected", dot: "bg-neutral-400" },
};

export function SourcesView() {
  const { sources, setSource } = usePreview();
  const [connecting, setConnecting] = useState<SourceId | null>(null);
  const [disconnecting, setDisconnecting] = useState<SourceId | null>(null);
  const [wipe, setWipe] = useState(false);
  const on = SOURCE_IDS.filter((s) => sources[s] !== "off" && sources[s] !== "expired").length;

  return (
    <div className="min-w-0 flex-1 overflow-y-auto">
      <div className="mx-auto max-w-[880px] px-4 pt-5 pb-10 sm:px-7 sm:pt-7">
        <h1 className="text-[20px] font-semibold text-[#0f1d3a]">Sources</h1>
        <p className="mt-1 text-neutral-700">{on === SOURCE_IDS.length ? "All sources are ready." : on === 0 ? "Nothing to search yet. Start with the mailbox your customers write to." : `${on} of ${SOURCE_IDS.length} sources are ready. Investigations will skip the others and say so.`}</p>

        {([["Where tickets come from", PLATFORMS], ["Where else the evidence is", EVIDENCE]] as const).map(([heading, ids]) => (
        <section key={heading} className="mt-6">
        <h2 className="text-[13px] font-semibold text-neutral-600">{heading}</h2>
        <ul className="mt-2 divide-y divide-[#e3eaf2] border-y border-[#e3eaf2]">
          {ids.map((id) => {
            const state = sources[id];
            const idle = state === "off" || state === "expired";
            return (
              <li key={id} className="grid gap-x-6 gap-y-3 py-5 sm:grid-cols-[1fr_170px] lg:grid-cols-[1fr_180px_250px] sm:items-start">
                <div className="flex gap-3">
                  <SourceIcon source={id} size={20} className="mt-0.5" />
                  <div><h3 className="text-[15px] font-semibold text-[#0f1d3a]">{SOURCES[id].name}</h3><p className="mt-0.5">{READS[id].why}</p><p className="mt-0.5 text-[13px] text-neutral-600">Reads: {READS[id].reads.toLowerCase()}</p></div>
                </div>
                <div className="pl-8 sm:pl-0">
                  <p className="flex items-center gap-2 font-medium"><span aria-hidden className={`size-2 rounded-full ${STATE[state].dot}`} />{STATE[state].label}</p>
                  <p className="mt-0.5 text-[13px] break-words text-neutral-600">{state === "sample" ? READS[id].sample : state === "connected" ? "Preview only, nothing is linked" : state === "expired" ? "Access ran out" : "Skipped when searching"}</p>
                </div>
                <div className="flex flex-wrap gap-2 pl-8 lg:justify-end lg:pl-0">
                  {state === "off" && <Button variant="ghost" onClick={() => setSource(id, "sample")}>Use sample</Button>}
                  {state !== "connected" && <Button variant={idle ? "default" : "outline"} className={idle ? "" : "bg-white"} onClick={() => setConnecting(id)}>{state === "expired" ? "Sign in again" : state === "off" ? "Connect" : "Use my account"}</Button>}
                  {!idle && <Button variant="ghost" onClick={() => (state === "sample" ? setSource(id, "off") : setDisconnecting(id))}>{state === "sample" ? "Turn off" : "Disconnect"}</Button>}
                </div>
              </li>
            );
          })}
        </ul>
        </section>
        ))}

        <div className="mt-8 grid gap-8 sm:grid-cols-2">
          <section>
            <h2 className="text-[15px] font-semibold text-[#0f1d3a]">What happens to your data</h2>
            <ul className="mt-2 list-disc space-y-2 pl-4 marker:text-neutral-400">
              <li>The app only reads your tools. It never sends, edits or deletes anything.</li>
              <li>Composio handles the sign-in and passes the records on. An AI provider that doesn&apos;t store or train on them reads them.</li>
              <li>Only the quoted sentences are saved, not whole emails or chats.</li>
              <li>Everything is deleted 7 days after you last use the app.</li>
            </ul>
          </section>
          <section>
            <h2 className="text-[15px] font-semibold text-[#0f1d3a]">Delete everything now</h2>
            <p className="mt-2">Removes every investigation, quote and draft from this browser&apos;s session, and disconnects your accounts.</p>
            <Button variant="destructive" className="mt-3" onClick={() => setWipe(true)}>Delete my data</Button>
          </section>
        </div>
      </div>

      {connecting && <ConnectDialog id={connecting} onClose={() => setConnecting(null)} />}
      <Dialog open={!!disconnecting} onOpenChange={(o) => !o && setDisconnecting(null)}>
        <DialogContent className="bg-white sm:max-w-[420px]">
          <DialogTitle>Disconnect {disconnecting && SOURCES[disconnecting].name}?</DialogTitle>
          <DialogDescription>New investigations will skip it. Finished investigations keep their quotes until they are deleted.</DialogDescription>
          <div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setDisconnecting(null)}>Stay connected</Button><Button variant="destructive" onClick={() => { if (disconnecting) setSource(disconnecting, "off"); setDisconnecting(null); }}>Disconnect</Button></div>
        </DialogContent>
      </Dialog>
      <WipeDialog open={wipe} onOpenChange={setWipe} />
    </div>
  );
}
