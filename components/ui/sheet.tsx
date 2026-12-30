'use client'

import * as React from "react"
import { Dialog } from "@base-ui/react/dialog"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { XIcon } from "@/components/icons"

/* Bảng trượt ra từ mép phải. Cùng nền mờ với Dialog; trượt bằng transition của CSS, tắt khi người dùng giảm chuyển động. */
function Sheet({ open, onOpenChange, className, children }: { open: boolean; onOpenChange: (open: boolean) => void; className?: string; children: React.ReactNode }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/10 transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0 supports-backdrop-filter:backdrop-blur-xs motion-reduce:transition-none" />
        <Dialog.Popup className={cn("fixed inset-y-0 right-0 z-50 w-full max-w-[400px] shadow-2xl outline-none transition-transform duration-300 ease-out data-ending-style:translate-x-full data-starting-style:translate-x-full motion-reduce:transition-none", className)}>
          {children}
          <Dialog.Close render={<Button variant="ghost" size="icon-sm" className="absolute top-2 right-2" />}>
            <XIcon />
            <span className="sr-only">Close</span>
          </Dialog.Close>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

const SheetTitle = Dialog.Title

export { Sheet, SheetTitle }
