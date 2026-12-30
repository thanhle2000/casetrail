import type { Metadata } from "next";
import { SOURCE_IDS } from "@/lib/sample/types";
import { connections } from "@/lib/server/connections";
import { SourcesView } from "./sources-view";

export const metadata: Metadata = { title: "Sources" };

export default async function SourcesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { source, status } = await searchParams;
  // Composio trả người dùng về kèm `status`; chỉ dùng để chọn thông báo, trạng thái thật đọc từ máy chủ.
  const returned = SOURCE_IDS.find((s) => s === source);
  return <SourcesView connections={await connections()} returned={returned && typeof status === "string" ? returned : null} />;
}
