"use client"

import { motion, useReducedMotion } from "motion/react"
import { cn } from "cn"

/*
 * Khối shimmer: vệt sáng chạy ngang qua một mảng màu ngọc nhạt, dùng làm chỗ giữ chỗ khi ảnh, video, bài đăng đang được tạo.
 * Tôn trọng prefers-reduced-motion (đứng yên, không chạy).
 */
function Shimmer({ className }: { className?: string }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      aria-hidden
      className={cn("bg-[length:250%_100%] bg-[linear-gradient(100deg,#e3ebe8_30%,#f5faf8_50%,#e3ebe8_70%)]", className)}
      animate={reduce ? undefined : { backgroundPosition: ["250% 0", "-150% 0"] }}
      transition={{ duration: 1.8, ease: "linear", repeat: Infinity }}
    />
  )
}

export { Shimmer }
