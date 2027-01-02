"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimateIcon } from "@animate-ui/react/icons";
import { Search01 } from "@/components/animate-ui/icons/hugeicons/search-01";
import { Database, Inbox, Search } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { MenuList, MenuRow } from "@/components/ui/menu-list";
import { Toaster } from "@/components/ui/toast";
import { TicketsProvider, shortDate, useTickets } from "@/components/tickets-store";
import { BRAND, NAV } from "@/lib/brand";
import { Logo } from "@/components/logo";
import { AccountMenu } from "./account-menu";
import { AccountDialogs } from "./account-dialogs";
import { Notifications } from "./notifications";
import { MessageSquareHeart } from "@/components/animate-ui/icons/hugeicons/message-square-heart";
import { SourceIcon } from "@/components/source-icon";
import { loadEvidence, searchMail } from "@/app/(app)/ticket-actions";
import type { Evidence } from "@/lib/investigation";
import type { Ticket } from "@/lib/tickets";
import { SOURCES } from "@/lib/sample/types";

const ICON: Record<string, React.ElementType> = { "/": Inbox, "/sources": Database };

export function AppShell({ children }: { children: React.ReactNode }) {
  return <TicketsProvider><Shell>{children}</Shell></TicketsProvider>;
}

/** Thanh trên và rail xanh bên trái. Trên điện thoại rail chuyển xuống đáy màn hình. */
function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [feedback, setFeedback] = useState(false);
  const active = (href: string) => (href === "/" ? pathname === "/" || pathname.startsWith("/case") : pathname.startsWith(href));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearchOpen(true); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex h-dvh flex-col bg-[#eef3f9] text-[14px] text-[#202020]">
      <header className="grid h-12 shrink-0 grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 px-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <Link href="/" className="flex min-w-0 items-center gap-2 rounded-md text-[14px] font-semibold text-[#0f1d3a]">
          <Logo className="size-6 shrink-0" />
          <span className="truncate">{BRAND.name}</span>
        </Link>
        <AnimateIcon animateOnHover asChild>
          <button onClick={() => setSearchOpen(true)} aria-label="Search tickets and evidence" className="flex h-8 items-center gap-2 rounded-lg border border-[#d3deea] bg-white px-2.5 text-[13px] text-neutral-600 outline-none hover:border-[#a9bdd3] focus-visible:ring-3 md:w-[260px]">
            <Search01 className="size-4" /><span className="hidden flex-1 text-left md:inline">Search tickets, evidence</span><kbd className="hidden font-sans text-[11px] text-neutral-500 md:inline">Ctrl K</kbd>
          </button>
        </AnimateIcon>
        <div className="flex items-center gap-2 justify-self-end">
          <AnimateIcon animateOnHover asChild>
            <Button variant="outline" onClick={() => setFeedback(true)} aria-label="Feedback" className="gap-1.5 bg-white px-2.5 text-[13px]">
              <MessageSquareHeart className="size-3.5" /><span className="hidden lg:inline">Feedback</span>
            </Button>
          </AnimateIcon>
          <Notifications />
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-2 px-2 pb-2 md:flex-row">
        <nav aria-label="Main" className="rail-bg order-last flex shrink-0 items-center justify-around rounded-lg p-1 text-white md:order-first md:w-[60px] md:flex-col md:justify-start md:gap-1 md:px-0 md:py-2">
          {NAV.map(({ href, label }) => {
            const I = ICON[href];
            const on = active(href);
            return (
              <Link key={href} href={href} aria-current={on ? "page" : undefined} className="group flex w-[72px] flex-col items-center gap-1 rounded-lg py-1 text-[11px] leading-tight font-medium outline-none focus-visible:ring-2 focus-visible:ring-white md:w-[54px]">
                <span className={`grid h-7 w-10 place-items-center rounded-lg transition-colors md:size-9 ${on ? "bg-white text-[#0b68cb]" : "group-hover:bg-white/15"}`}><I className="size-[18px]" /></span>
                {label}
              </Link>
            );
          })}
          <AccountMenu />
        </nav>
        <main className="flex min-h-0 min-w-0 flex-1 overflow-hidden rounded-lg border border-[#dbe4ee] bg-white">{children}</main>
      </div>

      <AccountDialogs panel={feedback ? "feedback" : null} onClose={() => setFeedback(false)} />
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
      <Toaster />
    </div>
  );
}

const KINDS = [["all", "All"], ["tickets", "Tickets"], ["evidence", "Evidence"]] as const;

function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const router = useRouter();
  const { tickets, setFocus } = useTickets();
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<(typeof KINDS)[number][0]>("all");
  /** `null` là đang đọc, `false` là không đọc được */
  const [evidence, setEvidence] = useState<Evidence[] | false | null>(null);
  // Mỗi lần mở đọc lại, để thấy cả kết quả vừa điều tra hay vừa xóa.
  useEffect(() => {
    if (!open) return;
    let alive = true;
    loadEvidence().then((e) => alive && setEvidence(e ?? false), () => alive && setEvidence(false));
    return () => { alive = false; };
  }, [open]);
  const term = q.trim().toLowerCase();
  /** Kết quả Gmail tìm trong nội dung thư, kèm câu đã tìm; `list: null` là không tìm được */
  const [mail, setMail] = useState<{ term: string; list: Ticket[] | null } | null>(null);
  const inMail = open && kind !== "evidence" && term.length > 1;
  // Đợi ngừng gõ rồi mới hỏi Gmail.
  useEffect(() => {
    if (!inMail) return;
    let alive = true;
    const timer = setTimeout(() => searchMail(term).then((list) => alive && setMail({ term, list }), () => alive && setMail({ term, list: null })), 500);
    return () => { alive = false; clearTimeout(timer); };
  }, [inMail, term]);
  const searching = inMail && mail?.term !== term;
  // Ticket đã tải khớp ngay theo người gửi và tiêu đề; Gmail bổ sung những ticket khớp theo nội dung.
  const named = tickets.filter((t) => `${t.contact} ${t.email} ${t.subject}`.toLowerCase().includes(term));
  const written = inMail && mail?.term === term ? (mail.list ?? []).filter((t) => !named.some((n) => n.id === t.id)) : [];
  const hits = kind === "evidence" ? [] : [...named, ...written].slice(0, 12);
  // Chưa gõ gì cũng liệt kê, mới lưu nhất trước.
  const found = evidence && kind !== "tickets" ? evidence.filter((e) => `${e.quote} ${e.ref} ${e.author} ${SOURCES[e.source].name}`.toLowerCase().includes(term)).slice(0, 12) : [];
  const go = (href: string) => { onOpenChange(false); setQ(""); router.push(href); };
  const show = (e: Evidence) => { setFocus({ ticket: e.ticket, rec: e.rec }); go(`/case/${e.ticket}`); };
  const subject = (id: string) => [...tickets, ...written].find((t) => t.id === id)?.subject ?? "Another ticket";
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="gap-0 overflow-hidden bg-white p-0 sm:max-w-[560px]">
        <DialogTitle className="sr-only">Search</DialogTitle>
        <DialogDescription className="sr-only">Search tickets and saved evidence</DialogDescription>
        <div className="flex items-center gap-2 border-b px-3">
          <Search className="size-4 text-neutral-500" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Sender, subject, email text or evidence" aria-label="Search"
            onKeyDown={(e) => { if (e.key !== "Enter") return; if (hits[0]) go(`/case/${hits[0].id}`); else if (found[0]) show(found[0]); }} className="h-12 min-w-0 flex-1 bg-transparent text-[14px] outline-hidden" />
        </div>
        <div role="group" aria-label="Show" className="flex gap-1 border-b px-2 py-1.5">
          {KINDS.map(([v, label]) => (
            <Button key={v} type="button" size="sm" variant="ghost" aria-pressed={kind === v} onClick={() => setKind(v)} className={kind === v ? "bg-[#e8f3ff] text-[#0077d6] hover:bg-[#e8f3ff]" : "text-neutral-600"}>{label}</Button>
          ))}
        </div>
        <div className="max-h-[50vh] overflow-auto p-1.5">
          {kind === "all" && hits.length > 0 && <h3 className="px-2 pt-1 pb-1 text-[12px] font-semibold text-neutral-600">Tickets</h3>}
          <MenuList>
            {hits.map((t) => (
              <MenuRow key={t.id} value={t.id} onClick={() => go(`/case/${t.id}`)}>
                <span className="grid size-5 shrink-0 place-items-center"><Inbox className="size-4 text-neutral-500" /></span>
                <span className="min-w-0"><span className="block truncate font-medium">{t.subject}</span><span className="block truncate text-neutral-600">{t.contact}, <SourceIcon source="gmail" size={13} className="mr-1 inline align-[-2px]" />{SOURCES.gmail.name}, {shortDate(t.opened)}</span></span>
              </MenuRow>
            ))}
          </MenuList>
          {found.length > 0 && (
            <>
              {kind === "all" && <h3 className="px-2 pt-2 pb-1 text-[12px] font-semibold text-neutral-600">Evidence</h3>}
              <MenuList>
                {found.map((e) => (
                  <MenuRow key={`${e.ticket}:${e.rec}`} value={`${e.ticket}:${e.rec}`} onClick={() => show(e)}>
                    <span className="grid size-5 shrink-0 place-items-center"><SourceIcon source={e.source} size={14} /></span>
                    <span className="min-w-0"><span className="block truncate font-medium">{e.quote}</span><span className="block truncate text-neutral-600">{SOURCES[e.source].name}, {e.author || e.ref}, {shortDate(e.at)} · {subject(e.ticket)}</span></span>
                  </MenuRow>
                ))}
              </MenuList>
            </>
          )}
          {searching && <p role="status" className="px-3 py-2 text-[13px] text-neutral-600">Searching inside emails…</p>}
          {inMail && mail?.term === term && mail.list === null && <p role="alert" className="px-3 py-2 text-[13px] text-[#b42318]">Gmail couldn&apos;t search inside your emails. Check the connection in Sources, then try again.</p>}
          {kind !== "tickets" && evidence === null && <p role="status" className="px-3 py-2 text-[13px] text-neutral-600">Searching saved evidence…</p>}
          {evidence === false && kind !== "tickets" && <p role="alert" className="px-3 py-2 text-[13px] text-[#b42318]">Saved evidence couldn&apos;t be read. Close this and try again.</p>}
          {!searching && !hits.length && !found.length && (evidence !== null || kind === "tickets") && !(evidence === false && kind === "evidence") && <p className="px-3 py-8 text-center text-[13px] text-neutral-600">{term ? `Nothing matches “${q}”.` : kind === "evidence" ? "No saved evidence yet. Investigate a ticket first." : "No tickets to search yet."}</p>}
        </div>
      </DialogContent>
    </Dialog>
  );
}
