'use client'

import { Toggle as TogglePrimitive } from "@animate-ui/react/primitives/base-ui/toggle"
import { cn } from "cn"

/** Nút bật/tắt của Animate UI (co nhẹ khi nhấn); màu bật/tắt do className (data-pressed). */
function Toggle({ className, ...props }: TogglePrimitive.Props) {
  return (
    <TogglePrimitive
      data-slot="toggle"
      className={cn("inline-flex items-center justify-center outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50", className)}
      {...props}
    />
  )
}

export { Toggle }
