import type { SourceId } from "@/lib/sample/types";

export type Connection = { state: "off" } | { state: "expired" } | { state: "connected"; since: string };
/** `null`: chưa đọc được trạng thái từ máy chủ kết nối. */
export type Connections = Record<SourceId, Connection> | null;
