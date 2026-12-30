import "server-only";
import { connection } from "next/server";
import { SOURCE_IDS } from "@/lib/sample/types";
import type { Connection, Connections } from "@/lib/sources";
import { accounts } from "./composio";
import { USER_ID } from "./session";

/** Trạng thái bốn nguồn của tài khoản chung. */
export async function connections(): Promise<Connections> {
  try {
    // Đọc lại mỗi lần mở trang, không dựng sẵn lúc build.
    await connection();
    const list = await accounts(USER_ID);
    return Object.fromEntries(SOURCE_IDS.map((s) => {
      const mine = list.filter((a) => a.source === s);
      const active = mine.find((a) => a.status === "ACTIVE");
      const value: Connection = active ? { state: "connected", since: active.createdAt }
        : mine.some((a) => a.status === "EXPIRED") ? { state: "expired" } : { state: "off" };
      return [s, value];
    })) as Exclude<Connections, null>;
  } catch (e) {
    console.error("sources: read failed:", e instanceof Error ? e.message : "unknown");
    return null;
  }
}
