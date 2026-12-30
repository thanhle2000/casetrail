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
import { PreviewProvider, usePreview } from "@/components/preview-store";
import { SourceIcon } from "@/components/source-icon";
import { NAV } from "@/lib/brand";
import { AccountMenu } from "./account-menu";
import { AccountDialogs } from "./account-dialogs";
import { Notifications } from "./notifications";
import { MessageSquareHeart } from "@/components/animate-ui/icons/hugeicons/message-square-heart";
import { day } from "@/lib/sample/format";

const ICON: Record<string, React.ElementType> = { "/": Inbox, "/sources": Database };

export function AppShell({ children }: { children: React.ReactNode }) {
  return <PreviewProvider><Shell>{children}</Shell></PreviewProvider>;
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
          <svg aria-hidden viewBox="0 0 512 512" className="size-6 shrink-0"><rect width="512" height="512" rx="112" fill="#0091ff" /><g fill="none" stroke="#fff" strokeWidth="44" strokeLinecap="round"><circle cx="228" cy="228" r="112" /><path d="M312 312l92 92" /></g></svg>
          {/* Điện thoại hẹp thì xếp hai dòng để tên không bị cắt. */}
          <span className="flex min-w-0 flex-col leading-tight sm:flex-row sm:items-center sm:gap-2">
            <span className="truncate">Tidewire</span>
            <span className="shrink-0 text-[11px] font-normal text-neutral-600 sm:text-[12px]">Sample data</span>
          </span>
        </Link>
        <AnimateIcon animateOnHover asChild>
          <button onClick={() => setSearchOpen(true)} aria-label="Search cases and evidence" className="flex h-8 items-center gap-2 rounded-lg border border-[#d3deea] bg-white px-2.5 text-[13px] text-neutral-600 outline-none hover:border-[#a9bdd3] focus-visible:ring-3 md:w-[260px]">
            <Search01 className="size-4" /><span className="hidden flex-1 text-left md:inline">Search cases and evidence</span><kbd className="hidden font-sans text-[11px] text-neutral-500 md:inline">Ctrl K</kbd>
          </button>
        </AnimateIcon>
        <div className="flex items-center gap-2 justify-self-end">
          <AnimateIcon animateOnHover asChild>
            <Button variant="outline" onClick={() => setFeedback(true)} aria-label="Feedback" className="hidden gap-1.5 bg-white px-2.5 text-[13px] sm:inline-flex">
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
          <AccountMenu onSearch={() => setSearchOpen(true)} />
        </nav>
        <main className="flex min-h-0 min-w-0 flex-1 overflow-hidden rounded-lg border border-[#dbe4ee] bg-white">{children}</main>
      </div>

      <AccountDialogs panel={feedback ? "feedback" : null} onClose={() => setFeedback(false)} onDelete={() => setFeedback(false)} />
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
      <Toaster />
    </div>
  );
}

function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const router = useRouter();
  const { cases, tickets } = usePreview();
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();
  const hits = [
    ...tickets.filter((c) => `${c.customer} ${c.title} ${c.contact}`.toLowerCase().includes(term)).map((c) => ({ key: c.id, href: `/case/${c.id}`, title: c.customer, sub: c.title, source: null })),
    ...(term ? tickets.filter((c) => cases[c.id].status === "ready").flatMap((c) => c.records
      .filter((r) => `${r.ref} ${r.author} ${r.event} ${r.body}`.toLowerCase().includes(term))
      .map((r) => ({ key: r.id, href: `/case/${c.id}?record=${r.id}`, title: r.event, sub: `${c.customer}, ${day(r.at)}, ${r.author}`, source: r.source }))) : []),
  ].slice(0, 12);
  const go = (href: string) => { onOpenChange(false); setQ(""); router.push(href); };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="gap-0 overflow-hidden bg-white p-0 sm:max-w-[560px]">
        <DialogTitle className="sr-only">Search</DialogTitle>
        <DialogDescription className="sr-only">Search cases and evidence</DialogDescription>
        <div className="flex items-center gap-2 border-b px-3">
          <Search className="size-4 text-neutral-500" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Customer, person or phrase" aria-label="Search"
            onKeyDown={(e) => { if (e.key === "Enter" && hits[0]) go(hits[0].href); }} className="h-12 min-w-0 flex-1 bg-transparent text-[14px] outline-hidden" />
        </div>
        <div className="max-h-[50vh] overflow-auto p-1.5">
          <MenuList>
            {hits.map((h) => (
              <MenuRow key={h.key} value={h.key} onClick={() => go(h.href)}>
                <span className="grid size-5 shrink-0 place-items-center">{h.source ? <SourceIcon source={h.source} /> : <Inbox className="size-4 text-neutral-500" />}</span>
                <span className="min-w-0"><span className="block truncate font-medium">{h.title}</span><span className="block truncate text-neutral-600">{h.sub}</span></span>
              </MenuRow>
            ))}
          </MenuList>
          {!hits.length && <p className="px-3 py-8 text-center text-[13px] text-neutral-600">Nothing matches “{q}”.</p>}
        </div>
      </DialogContent>
    </Dialog>
  );
}
