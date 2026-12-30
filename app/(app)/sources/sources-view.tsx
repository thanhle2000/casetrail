"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { notify } from "@/components/ui/toast";
import { Loader2 } from "@/components/icons";
import { SourceIcon } from "@/components/source-icon";
import { ConnectDialog, READS } from "@/components/connect-dialog";
import { shortDate, useTickets } from "@/components/tickets-store";
import { EVIDENCE, PLATFORMS, SOURCES, type SourceId } from "@/lib/sample/types";
import type { Connections } from "@/lib/sources";
import { disconnect } from "./actions";

const STATE = {
  connected: { label: "Connected", dot: "bg-[#008844]" },
  expired: { label: "Access ran out", dot: "bg-[#b42318]" },
  off: { label: "Not connected", dot: "bg-neutral-400" },
};

export function SourcesView({ connections, returned }: { connections: Connections; returned: SourceId | null }) {
  const router = useRouter();
  const tickets = useTickets();
  const [connecting, setConnecting] = useState<SourceId | null>(null);
  const [disconnecting, setDisconnecting] = useState<SourceId | null>(null);
  const [busy, setBusy] = useState(false);
  // Ngày theo múi giờ người xem; máy chủ chạy giờ UTC nên chỉ hiện ở trình duyệt.
  const inBrowser = useSyncExternalStore(() => () => {}, () => true, () => false);

  // Vừa quay về từ trang cấp quyền: báo kết quả một lần rồi bỏ tham số khỏi địa chỉ.
  useEffect(() => {
    if (!returned || !connections) return;
    const name = SOURCES[returned].name;
    if (connections[returned].state === "connected") notify.success(`${name} is connected`);
    else notify.error(`${name} wasn't connected`, "Try again and approve access on the sign-in page.");
    router.replace("/sources");
  }, [returned, connections, router]);

  const confirm = async () => {
    if (!disconnecting) return;
    setBusy(true);
    const r = await disconnect(disconnecting);
    setBusy(false);
    if (r.ok && disconnecting === "gmail") tickets.clear();
    if (!r.ok) notify.error(`${SOURCES[disconnecting].name} is still connected`, "Disconnecting didn't work. Try again in a moment.");
    setDisconnecting(null);
  };

  return (
    <div className="min-w-0 flex-1 overflow-y-auto">
      <div className="mx-auto max-w-[880px] px-4 pt-5 pb-10 sm:px-7 sm:pt-7">
        <h1 className="text-[20px] font-semibold text-[#0f1d3a]">Sources</h1>
        <p className="mt-1 text-neutral-700">Connect the mailbox your customers write to, then the tools where the evidence is.</p>

        {!connections && (
          <div role="alert" className="mt-6 rounded-lg bg-[#fdf0dc] px-4 py-3 text-[13px] text-[#6b3a00]">
            The connection service didn&apos;t answer. <button onClick={() => router.refresh()} className="font-medium underline underline-offset-4 outline-none focus-visible:ring-3">Try again</button>
          </div>
        )}

        {connections && ([["Where tickets come from", PLATFORMS], ["Where else the evidence is", EVIDENCE]] as const).map(([heading, ids]) => (
          <section key={heading} className="mt-6">
          <h2 className="text-[13px] font-semibold text-neutral-600">{heading}</h2>
          <ul className="mt-2 grid gap-3 sm:grid-cols-2">
            {ids.map((id) => {
              const c = connections[id];
              return (
                <li key={id} className="flex flex-col rounded-xl border border-[#dbe4ee] p-4">
                  <div className="flex items-center gap-2.5">
                    <SourceIcon source={id} size={20} />
                    <h3 className="text-[15px] font-semibold text-[#0f1d3a]">{SOURCES[id].name}</h3>
                  </div>
                  <p className="mt-2">{READS[id].why}</p>
                  {/* mt-auto: các thẻ cùng hàng có nút thẳng nhau dù mô tả dài ngắn khác nhau */}
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
                    <p className="flex items-center gap-2 text-[13px] font-medium"><span aria-hidden className={`size-2 rounded-full ${STATE[c.state].dot}`} />{STATE[c.state].label}{c.state === "connected" && inBrowser && <span className="font-normal text-neutral-600">since {shortDate(c.since)}</span>}</p>
                    <div className="flex gap-2">
                      {c.state !== "connected" && <Button size="sm" onClick={() => setConnecting(id)} aria-label={`${c.state === "expired" ? "Sign in again to" : "Connect"} ${SOURCES[id].name}`}>{c.state === "expired" ? "Sign in again" : "Connect"}</Button>}
                      {c.state !== "off" && <Button size="sm" variant="ghost" onClick={() => setDisconnecting(id)} aria-label={`Disconnect ${SOURCES[id].name}`}>Disconnect</Button>}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          </section>
        ))}
      </div>

      {connecting && <ConnectDialog id={connecting} onClose={() => setConnecting(null)} />}
      <Dialog open={!!disconnecting} onOpenChange={(o) => !o && !busy && setDisconnecting(null)}>
        <DialogContent className="bg-white sm:max-w-[420px]" showCloseButton={!busy}>
          <DialogTitle>Disconnect {disconnecting && SOURCES[disconnecting].name}?</DialogTitle>
          <DialogDescription>The app&apos;s access is removed for everyone who uses this app. Nothing in the account itself is changed.</DialogDescription>
          <div className="flex justify-end gap-2"><Button variant="outline" disabled={busy} onClick={() => setDisconnecting(null)}>Stay connected</Button><Button variant="destructive" disabled={busy} onClick={confirm}>{busy && <Loader2 className="animate-spin motion-reduce:animate-none" />}{busy ? "Disconnecting" : "Disconnect"}</Button></div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
