"use client"

import type { ReactNode } from "react"
import { Button as PressButton } from "@animate-ui/react/primitives/buttons/button"
import { Toast } from "@animate-ui/react/primitives/base-ui/toast"
import { Check, X } from "@/components/icons"

/*
 * Toast chung của ứng dụng (dựa trên toast của animate-ui). Gọi `notify.error`, `notify.success`, `notify.undo`
 * từ bất kỳ đâu ở trình duyệt; <Toaster /> gắn một lần trong khung ứng dụng sau đăng nhập.
 * Đặt giữa phía trên để không che ô nhập và nút gửi ở đáy các trang, cũng không che nút của canvas ở hai góc.
 */

const ERROR_MS = 10_000
const SUCCESS_MS = 4_000
const UNDO_MS = 15_000

const manager = Toast.createToastManager()

export const notify = {
  /** Lỗi: ở lại lâu hơn và được trình đọc màn hình đọc ngay. */
  error(title: string, description?: ReactNode) {
    return manager.add({ type: "error", title, description, timeout: ERROR_MS, priority: "high" })
  },
  success(title: string, description?: ReactNode) {
    return manager.add({ type: "success", title, description, timeout: SUCCESS_MS })
  },
  /**
   * Thông báo kèm Hoàn tác. `onExpire` chạy khi toast đóng (hết giờ hoặc bấm đóng) mà không bấm Hoàn tác:
   * việc không làm lại được (ví dụ xóa thật khỏi kho) đặt ở đó. Rời hẳn trang trước đó thì `onExpire` không chạy.
   */
  undo({ title, description, onUndo, onExpire, timeout = UNDO_MS }: { title: string; description?: ReactNode; onUndo: () => void; onExpire?: () => void; timeout?: number }) {
    let undone = false
    const id: string = manager.add({
      type: "undo", title, description, timeout,
      actionProps: { children: "Undo", onClick: () => { if (undone) return; undone = true; onUndo(); manager.close(id) } },
      onClose: () => { if (!undone) onExpire?.() },
    })
    return id
  },
}

function ToastList() {
  const { toasts } = Toast.useToastManager()
  return toasts.map((t) => (
    <Toast.Root key={t.id} toast={t} swipeDirection={["up", "right"]}
      className="absolute top-0 right-0 z-[calc(100-var(--toast-index))] h-(--toast-frontmost-height,var(--toast-height)) w-full overflow-hidden rounded-xl border border-neutral-200 bg-white text-[#202020] shadow-[0_6px_24px_rgba(15,29,58,0.16)] data-[expanded]:h-(--toast-height) data-[type=error]:border-red-200">
      <Toast.Content className="flex items-start gap-2.5 py-2.5 pr-2 pl-3 data-[behind]:opacity-0 data-[expanded]:opacity-100">
        {t.type === "error" && <span aria-hidden className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-red-600 text-[11px] font-bold text-white">!</span>}
        {t.type === "success" && <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-[#0077d6]" />}
        <div className="min-w-0 flex-1">
          <Toast.Title className="text-[13px] leading-snug font-medium break-words" />
          <Toast.Description render={<div />} className="mt-0.5 text-[12.5px] leading-snug break-words text-neutral-600" />
        </div>
        <Toast.Action render={<PressButton type="button" />} className="shrink-0 rounded-md px-2 py-0.5 text-[12.5px] font-medium text-[#0077d6] underline outline-none hover:bg-[#f4f8fd] focus-visible:ring-2 focus-visible:ring-[#0091ff] max-lg:py-1.5" />
        <Toast.Close render={<PressButton type="button" />} aria-label="Close notification" className="grid size-6 shrink-0 place-items-center rounded-md text-neutral-500 outline-none hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-[#0091ff] max-lg:size-8"><X className="size-3.5" /></Toast.Close>
      </Toast.Content>
    </Toast.Root>
  ))
}

export function Toaster() {
  return (
    <Toast.Provider toastManager={manager} limit={3}>
      <Toast.Portal>
        <Toast.Viewport aria-label="Notifications" className="fixed top-12 left-1/2 z-[100] w-[min(380px,calc(100vw-24px))] -translate-x-1/2 outline-none">
          <ToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  )
}
