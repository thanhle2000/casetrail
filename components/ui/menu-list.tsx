'use client'

import * as React from "react"
import { Highlight, HighlightItem } from "@animate-ui/react/primitives/effects/highlight"
import { cn } from "cn"

/*
 * Danh sách chọn trong popover/menu: nền hover trượt giữa các dòng bằng Highlight của Animate UI
 * (cùng spring 350/35 với menu tài khoản), thay cho hover tô nền từng dòng.
 */

function MenuList({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <Highlight mode="parent" hover controlledItems className="rounded-md bg-hover" transition={{ type: "spring", stiffness: 350, damping: 35 }}>
      <div className={cn("flex flex-col gap-0.5", className)}>{children}</div>
    </Highlight>
  )
}

function MenuRow({ value, className, ...props }: { value: string } & React.ComponentProps<"button">) {
  return (
    <HighlightItem value={value}>
      <button
        type="button"
        className={cn("flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left text-[13px] text-neutral-800 outline-hidden focus-visible:bg-hover", className)}
        {...props}
      />
    </HighlightItem>
  )
}

export { MenuList, MenuRow }
