"use client";

import { useState } from "react";
import { AnimateIcon } from "@animate-ui/react/icons";
import { Highlight, HighlightItem } from "@animate-ui/react/primitives/effects/highlight";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { UserRound } from "@/components/animate-ui/icons/hugeicons/user-round";
import { Search01 } from "@/components/animate-ui/icons/hugeicons/search-01";
import { MessageSquareHeart } from "@/components/animate-ui/icons/hugeicons/message-square-heart";
import { RotateCcw } from "@/components/animate-ui/icons/hugeicons/rotate-ccw";
import { Delete02Icon, SecurityCheckIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useTickets } from "@/components/tickets-store";
import { AccountDialogs, type AccountPanel } from "./account-dialogs";
import { WipeDialog } from "./wipe-dialog";

const PrivacyIcon = ({ className }: { className?: string }) => <HugeiconsIcon icon={SecurityCheckIcon} className={className} />;

const Avatar = ({ size, letter }: { size: number; letter: string }) => (
  <span aria-hidden className="grid shrink-0 place-items-center rounded-full bg-[#0091ff] font-semibold text-white" style={{ width: size, height: size, fontSize: size * 0.39 }}>{letter}</span>
);

/** Menu avatar theo ai-office: nằm ở đáy rail, mở sang phải (điện thoại: cuối thanh dưới). */
export function AccountMenu({ onSearch }: { onSearch: () => void }) {
  const [open, setOpen] = useState(false);
  const [panel, setPanel] = useState<AccountPanel | null>(null);
  const [wipe, setWipe] = useState(false);
  const { mailbox } = useTickets();
  const who = mailbox ?? "No mailbox connected";
  const letter = (mailbox ?? "Admin")[0].toUpperCase();
  const run = (fn: () => void) => () => { setOpen(false); fn(); };
  const items: { id: string; label: string; icon: React.ElementType; hint?: string; onClick: () => void }[] = [
    { id: "account", label: "Account", icon: UserRound, onClick: run(() => setPanel("account")) },
    { id: "privacy", label: "Privacy", icon: PrivacyIcon, onClick: run(() => setPanel("privacy")) },
    { id: "search", label: "Search", icon: Search01, hint: "Ctrl K", onClick: run(onSearch) },
    { id: "feedback", label: "Help & feedback", icon: MessageSquareHeart, onClick: run(() => setPanel("feedback")) },
    { id: "intro", label: "Show the intro again", icon: RotateCcw, onClick: run(() => setPanel("intro")) },
  ];

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger render={<button aria-label={`Account: ${who}`} className="group grid w-[48px] place-items-center py-1 outline-hidden md:mt-auto" />}>
          <span className="rounded-full ring-2 ring-white/30 transition-shadow group-hover:ring-white/60 group-focus-visible:ring-white group-data-popup-open:ring-white"><Avatar size={30} letter={letter} /></span>
        </PopoverTrigger>
        <PopoverContent side="right" align="end" sideOffset={12} className="w-[284px] gap-0 rounded-2xl bg-white p-0 text-[#202020]">
          <div className="flex items-center gap-3 px-4 pt-4 pb-3">
            <Avatar size={40} letter={letter} />
            <div className="min-w-0">
              <p className="truncate text-[14px] font-semibold">Admin</p>
              <p className="truncate text-[12px] text-neutral-600">{who}</p>
            </div>
          </div>
          <div className="border-t border-neutral-100 p-1.5">
            <Highlight mode="parent" hover controlledItems className="rounded-lg bg-hover" transition={{ type: "spring", stiffness: 350, damping: 35 }}>
              <ul>
                {items.map((it) => (
                  <HighlightItem key={it.id} as="li" value={it.id}>
                    <AnimateIcon animateOnHover asChild>
                      <button onClick={it.onClick} className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] outline-hidden focus-visible:bg-hover">
                        <it.icon className="size-4 text-neutral-500" />
                        <span className="flex-1">{it.label}</span>
                        {it.hint && <kbd className="font-sans text-[11px] text-neutral-500">{it.hint}</kbd>}
                      </button>
                    </AnimateIcon>
                  </HighlightItem>
                ))}
              </ul>
            </Highlight>
          </div>
          <div className="border-t border-neutral-100 p-1.5">
            <button onClick={run(() => setWipe(true))} className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] text-red-600 outline-hidden transition-colors hover:bg-red-50 focus-visible:bg-red-50">
              <HugeiconsIcon icon={Delete02Icon} className="size-4" />Delete my data
            </button>
          </div>
        </PopoverContent>
      </Popover>
      <AccountDialogs panel={panel} onClose={() => setPanel(null)} />
      <WipeDialog open={wipe} onOpenChange={setWipe} />
    </>
  );
}
