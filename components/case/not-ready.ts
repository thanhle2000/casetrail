import { notify } from "@/components/ui/toast";

/* Chủ dự án chốt 31/12/2026: hiện đủ nút của thiết kế, phần chưa làm thì bấm vào báo lỗi.
 * Trước khi nộp, mọi nút còn gọi hàm này phải chạy thật hoặc được gỡ. */
export const notReady = (feature: string) => notify.error(`${feature} isn't available yet`, "This part is designed but doesn't work yet. Nothing was changed.");
