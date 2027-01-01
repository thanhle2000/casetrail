import "server-only";
import { SOURCE_IDS, type SourceId } from "@/lib/sample/types";
import type { FoundRecord, Saved, SearchEvent, SourceResult } from "@/lib/investigation";
import { accounts, read } from "./composio";
import { thread, kept } from "./gmail";
import { USER_ID } from "./session";
import { analyze } from "./analyze";
import { addUsage, saveInvestigation, takeRun } from "./db";

/*
 * Tìm lịch sử liên quan tới một ticket, chỉ bằng lệnh GET cố định. Chưa dùng AI: một bản ghi được giữ khi
 * nhắc tên khách, hoặc trùng ít nhất hai từ chính của thư. Không lưu và không ghi log nội dung nào.
 */
const PUBLIC = ["gmail.com", "googlemail.com", "outlook.com", "hotmail.com", "yahoo.com", "icloud.com"];
const MAX_TEXT = 2000;
const MAX_NAMED = 30;
const MAX_TOPIC = 8;
/** Trần lượt AI của cả app mỗi ngày (UTC). Số tạm. */
const DAILY_AI = 30;

const STOP = new Set(("about after again also been before being both call check correct could does done each email from good have hello here into just latest like make march april made more morning much need never next only other over please received review said same send sent show since some still stay such team than thank thanks that their them then there these they thing this those told today until very want week were what when where which while will with would your yours month year yesterday tomorrow regards best dear waiting hello thanks kind cheers").split(" "));

/** Từ thường gặp trong câu nhờ tìm, không giúp gì cho việc tìm. */
const ASKING = new Set("find look search show the and for was did any can you about that there record records message ticket issue email".split(" "));
const stem = (w: string) => (w.length > 4 && w.endsWith("s") ? w.slice(0, -1) : w);
const words = (text: string) => (text.toLowerCase().replace(/\b[a-z]+n['’]t\b/g, " ").match(/[a-z]{4,}/g) ?? []).filter((w) => !STOP.has(w)).map(stem);
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const clip = (s: string) => (s.length > MAX_TEXT ? `${s.slice(0, MAX_TEXT)}…` : s);
const company = (email: string) => {
  const domain = email.split("@")[1]?.toLowerCase();
  return !domain || PUBLIC.includes(domain) ? null : domain.split(".")[0];
};
const title = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

type Terms = { customer: string | null; topic: string[]; sender: string; query?: string };
type Candidate = Omit<FoundRecord, "why"> & { named?: boolean };
type Get = <T>(url: string) => Promise<T>;

/** Lọc các ứng viên: nhắc tên khách thì giữ hết, chỉ trùng từ thì lấy những bản trùng nhiều nhất. */
function related(list: Candidate[], t: Terms): FoundRecord[] {
  const name = t.customer ? new RegExp(`\\b${escape(t.customer)}`, "i") : null;
  const named: FoundRecord[] = [], topic: (FoundRecord & { score: number })[] = [];
  for (const { named: forced, ...c } of list) {
    const text = `${c.title} ${c.body}`;
    if (forced || name?.test(text)) { named.push({ ...c, why: `About ${title(t.customer ?? "")}` }); continue; }
    const have = new Set(words(text));
    const shared = t.topic.filter((w) => have.has(w));
    if (shared.length >= 2) topic.push({ ...c, why: `Shares the words ${shared.slice(0, 4).join(", ")}`, score: shared.length });
  }
  const best = topic.sort((a, b) => b.score - a.score).slice(0, MAX_TOPIC).map(({ score, ...r }) => (void score, r));
  return [...named.slice(0, MAX_NAMED), ...best].sort((a, b) => a.at.localeCompare(b.at));
}

const asFound = (list: Candidate[]): FoundRecord[] => list.map(({ named, ...c }) => (void named, { ...c, why: "Cited by the analysis" }));

type HsObject = { id: string; url?: string; properties: Record<string, string | null>; associations?: Record<string, { results: { id: string }[] }> };
async function hsList(get: Get, path: string) {
  const all: HsObject[] = [];
  for (let after = "", page = 0; page < 3; page++) {
    const r = await get<{ results: HsObject[]; paging?: { next?: { after: string } } }>(`https://api.hubapi.com/crm/v3/objects/${path}&limit=100${after}`);
    all.push(...r.results);
    if (!r.paging?.next) break;
    after = `&after=${encodeURIComponent(r.paging.next.after)}`;
  }
  return all;
}

async function hubspot(get: Get, t: Terms, contacts: Promise<HsObject[]>) {
  const [tickets, notes, people] = await Promise.all([
    hsList(get, "tickets?properties=subject,content,createdate&associations=contacts,notes"),
    hsList(get, "notes?properties=hs_note_body,hs_timestamp"),
    contacts,
  ]);
  const note = new Map(notes.map((n) => [n.id, n.properties]));
  const person = new Map(people.map((p) => [p.id, p.properties]));
  const list: Candidate[] = tickets.map((x) => {
    const who = person.get(x.associations?.contacts?.results[0]?.id ?? "");
    const replies = (x.associations?.notes?.results ?? []).map((n) => note.get(n.id)?.hs_note_body?.replace(/<[^>]+>/g, "")).filter(Boolean).map((n) => `Note on the ticket: ${n}`);
    return {
      id: `hubspot:${x.id}`, source: "hubspot", ref: `Ticket ${x.id}`,
      author: [who?.firstname, who?.lastname].filter(Boolean).join(" ") || who?.email || "Unknown",
      at: x.properties.createdate ?? "", title: x.properties.subject ?? "(no subject)",
      body: clip([x.properties.content, ...replies].filter(Boolean).join("\n\n")), url: x.url ?? "",
      named: !!t.customer && company(who?.email ?? "") === t.customer,
    };
  });
  return { checked: list.length, records: related(list, t), all: asFound(list) };
}

async function slack(get: Get, t: Terms) {
  type R = { ok: boolean; error?: string };
  const ok = <T extends R>(r: T) => { if (!r.ok) throw new Error(`slack ${r.error}`); return r; };
  const [who, chans] = await Promise.all([
    get<R & { url: string }>("https://slack.com/api/auth.test").then(ok),
    get<R & { channels: { id: string; name: string; is_member: boolean }[] }>("https://slack.com/api/conversations.list?types=public_channel&exclude_archived=true&limit=100").then(ok),
  ]);
  type Msg = { ts: string; text?: string; username?: string; user?: string; subtype?: string };
  const lists = await Promise.all(chans.channels.filter((c) => c.is_member).slice(0, 15).map(async (c) => {
    const { messages } = ok(await get<R & { messages: Msg[] }>(`https://slack.com/api/conversations.history?channel=${encodeURIComponent(c.id)}&limit=200`));
    return messages.filter((m) => m.text && m.subtype !== "channel_join").map((m): Candidate => ({
      id: `slack:${c.id}:${m.ts}`, source: "slack", ref: `#${c.name}`,
      author: (m.username ?? "A teammate").split("_").map(title).join(" "),
      at: new Date(Number(m.ts) * 1000).toISOString(), title: clip(m.text!).slice(0, 140), body: clip(m.text!),
      url: `${who.url}archives/${c.id}/p${m.ts.replace(".", "")}`,
    }));
  }));
  const list = lists.flat();
  return { checked: list.length, records: related(list, t), all: asFound(list) };
}

/** Chữ trong định dạng tài liệu của Jira. */
type Doc = { type?: string; text?: string; content?: Doc[] } | null | undefined;
const flat = (d: Doc): string => !d ? "" : d.text ?? (d.content ?? []).map(flat).join(d.type === "paragraph" ? "" : "\n");

async function jira(get: Get, t: Terms) {
  const [site] = await get<{ id: string; url: string }[]>("https://api.atlassian.com/oauth/token/accessible-resources");
  if (!site) throw new Error("jira has no site");
  type Issue = { key: string; fields: { summary: string; description: Doc; created: string; status: { name: string }; creator?: { displayName: string }; comment?: { comments: { body: Doc }[] } } };
  const q = new URLSearchParams({ jql: "created >= -400d order by created desc", maxResults: "100", fields: "summary,description,created,status,creator,comment" });
  const { issues } = await get<{ issues: Issue[] }>(`https://api.atlassian.com/ex/jira/${encodeURIComponent(site.id)}/rest/api/3/search/jql?${q}`);
  const list: Candidate[] = issues.map(({ key, fields: f }) => ({
    id: `jira:${key}`, source: "jira", ref: `${key}, ${f.status.name}`, author: f.creator?.displayName ?? "Unknown",
    at: new Date(f.created).toISOString(), title: f.summary,
    body: clip([flat(f.description), ...(f.comment?.comments ?? []).map((c) => flat(c.body))].filter(Boolean).join("\n\n")),
    url: `${site.url}/browse/${key}`,
  }));
  // `all`: issue hiếm khi ghi tên khách nên bước AI đọc mọi issue, không chỉ phần đã lọc.
  return { checked: list.length, records: related(list, t), all: asFound(list) };
}

type GmailPart = { mimeType?: string; headers?: { name: string; value: string }[] };
/** Thư cũ liên quan trong hộp thư, cộng chính chuỗi của ticket. */
async function gmail(get: Get, t: Terms, id: string, own: FoundRecord[]) {
  const q = new URLSearchParams({ q: t.query ?? (t.customer ? `"${t.customer}"` : `from:${t.sender.replace(/[^a-z0-9.@_+-]/gi, "")}`), maxResults: "10" });
  const API = "https://gmail.googleapis.com/gmail/v1/users/me";
  const found = await get<{ threads?: { id: string }[] }>(`${API}/threads?${q}`);
  type T = { id: string; messages: { labelIds?: string[]; id: string; internalDate: string; snippet?: string; payload?: GmailPart }[] };
  const others = await Promise.all((found.threads ?? []).filter((x) => x.id !== id).map((x) => get<T>(`${API}/threads/${encodeURIComponent(x.id)}?format=metadata&metadataHeaders=From&metadataHeaders=Subject`)));
  const list: Candidate[] = others.flatMap(({ id: tid, messages }) => {
    const m = kept(messages)[0];
    if (!m) return [];
    const h = (name: string) => m.payload?.headers?.find((x) => x.name.toLowerCase() === name)?.value ?? "";
    const text = (m.snippet ?? "").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
    return [{ id: `gmail:${m.id}`, source: "gmail", ref: "Email", author: h("from").replace(/<[^>]*>/, "").replace(/"/g, "").trim().slice(0, 120), at: new Date(Number(m.internalDate)).toISOString(), title: h("subject").slice(0, 300), body: clip(text), url: `https://mail.google.com/mail/u/0/#all/${tid}`, theirs: h("from").toLowerCase().includes(t.sender.toLowerCase()) && !!t.sender }];
  });
  return { checked: list.length + own.length, records: [...related(list, t), ...own].sort((a, b) => a.at.localeCompare(b.at)), all: asFound(list) };
}

/** Lệnh đọc của từng nguồn đang nối. */
async function connected() {
  const mine = await accounts(USER_ID);
  const link = (s: SourceId) => {
    const active = mine.find((a) => a.source === s && a.status === "ACTIVE");
    return active ? (<T,>(url: string) => read<T>(USER_ID, active.id, url)) as Get : null;
  };
  return { mine, get: Object.fromEntries(SOURCE_IDS.map((s) => [s, link(s)])) as Record<SourceId, Get | null> };
}

/** Tìm đúng các từ người dùng gõ ở bốn nguồn, trả về những bản ghi trùng nhiều từ nhất. */
export async function lookup(question: string): Promise<{ records: FoundRecord[]; failed: SourceId[] }> {
  const terms = [...new Set((question.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}-]{2,}/gu) ?? []).filter((w) => !STOP.has(w) && !ASKING.has(w)))].slice(0, 8);
  if (!terms.length) return { records: [], failed: [] };
  // Dấu ngoặc nhọn của Gmail nghĩa là "một trong các từ".
  const t: Terms = { customer: null, topic: [], sender: "", query: `{${terms.join(" ")}}` };
  const { get } = await connected();
  const run: Record<SourceId, (g: Get) => Promise<{ all: FoundRecord[] }>> = {
    gmail: (g) => gmail(g, t, "", []),
    hubspot: (g) => hubspot(g, t, hsList(g, "contacts?properties=email,firstname,lastname")),
    slack: (g) => slack(g, t),
    jira: (g) => jira(g, t),
  };
  const failed: SourceId[] = [];
  const all = await Promise.all(SOURCE_IDS.map(async (s) => {
    const g = get[s];
    if (!g) return failed.push(s), [];
    try {
      return (await run[s](g)).all;
    } catch (e) {
      console.error(`find: ${s} failed:`, e instanceof Error ? e.message : "unknown");
      return failed.push(s), [];
    }
  }));
  const scored = all.flat().map((r) => {
    const text = `${r.ref} ${r.title} ${r.body} ${r.author}`.toLowerCase();
    return { r, score: terms.filter((w) => text.includes(w)).length };
  }).filter((x) => x.score > 0);
  const records = scored.sort((a, b) => b.score - a.score || b.r.at.localeCompare(a.r.at)).slice(0, 8).map((x) => ({ ...x.r, why: "Has the words you asked for" }));
  return { records, failed };
}

/** Chạy tìm kiếm, gửi kết quả từng nguồn ngay khi xong. */
export async function search(id: string, send: (e: SearchEvent) => void, signal: AbortSignal, exclude: string[] = [], tz = 0) {
  const ticket = await thread(id);
  if (ticket.state !== "ready" || !ticket.mails.length) return send({ type: "error", reason: "ticket" });

  const { mine, get } = await connected();

  const contacts = get.hubspot ? hsList(get.hubspot, "contacts?properties=email,firstname,lastname") : Promise.resolve([]);
  const first = ticket.mails[0];
  const text = ticket.mails.map((m) => `${m.name} ${m.email} ${m.body}`).join(" ") + ` ${ticket.subject}`;
  // Người gửi từ hộp thư công cộng thì tìm tên khách (lấy từ danh bạ HubSpot) ngay trong thư.
  const known = (await contacts.catch(() => [] as HsObject[])).map((c) => company(c.properties.email ?? "")).filter((x): x is string => !!x && x.length > 2);
  const customer = company(first.email) ?? [...new Set(known)].find((k) => new RegExp(`\\b${escape(k)}`, "i").test(text))
    // Khách chưa có trong danh bạ: đọc tên công ty ở dòng chữ ký dạng "Joan, Brackwater".
    ?? ticket.mails.filter((m) => m.email === first.email).map((m) => m.body.match(/^[A-Z][\p{L}'-]+(?: [A-Z][\p{L}'-]+)?, ([A-Z][\p{L}&'-]{2,30})\s*$/mu)?.[1]).find(Boolean)?.toLowerCase()
    ?? null;
  const skip = new Set(words(`${first.name} ${customer ?? ""}`));
  const topic = [...new Set(words(`${ticket.subject} ${ticket.mails.filter((m) => m.email === first.email).map((m) => m.body).join(" ")}`))].filter((w) => !skip.has(w)).slice(0, 25);
  const t: Terms = { customer, topic, sender: first.email };

  const own: FoundRecord[] = ticket.mails.map((m) => ({ id: `gmail:${m.id}`, source: "gmail", ref: "This ticket", author: m.name, at: m.at, title: ticket.subject, body: clip(m.body), url: `https://mail.google.com/mail/u/0/#all/${id}`, why: "The email you're answering", theirs: m.email === first.email }));
  const about = customer ? `Mentions of ${title(customer)}` : `Email from ${first.email}`;
  const also = topic.length ? ` or of the words ${topic.slice(0, 5).join(", ")}` : "";
  const queries = { gmail: customer ? `${about} in other threads` : about, hubspot: `Tickets and notes: ${about.toLowerCase()}${also}`, slack: `Messages in public channels: ${about.toLowerCase()}${also}`, jira: `Issues and comments: ${about.toLowerCase()}${also}` };
  send({ type: "start", customer: customer && title(customer), queries });

  const results = {} as Record<SourceId, SourceResult>;
  let issues: FoundRecord[] = [];
  const run: Record<SourceId, (g: Get) => Promise<{ checked: number; records: FoundRecord[] }>> = {
    gmail: async (g) => { const { all, ...found } = await gmail(g, t, id, own); void all; return found; },
    hubspot: async (g) => { const { all, ...found } = await hubspot(g, t, contacts); void all; return found; },
    slack: async (g) => { const { all, ...found } = await slack(g, t); void all; return found; },
    jira: async (g) => {
      const { all, ...found } = await jira(g, t);
      issues = all;
      return found;
    },
  };
  await Promise.all(SOURCE_IDS.map(async (source) => {
    const g = get[source];
    let result: SourceResult;
    if (!g) result = { state: mine.some((a) => a.source === source && a.status === "EXPIRED") ? "expired" : "off", checked: 0, records: [] };
    else {
      try {
        result = { state: "done", ...(await run[source](g)) };
      } catch (e) {
        console.error(`search: ${source} failed:`, e instanceof Error ? e.message : "unknown");
        result = { state: "failed", checked: 0, records: [] };
      }
    }
    results[source] = result;
    send({ type: "source", source, result });
  }));

  const analysis = await conclude(results, own, issues, new Set(exclude), tz, send);
  // Người dùng đã bấm Stop thì không lưu.
  if (analysis && !signal.aborted) {
    const sources = Object.fromEntries(SOURCE_IDS.map((s) => [s, { state: results[s].state, checked: results[s].checked, related: results[s].records.length }])) as Saved["sources"];
    // Chỉ lưu câu được trích: nội dung đầy đủ của bản ghi ở lại nền tảng gốc.
    const kept = { ...analysis, records: analysis.records.map((r) => ({ ...r, body: r.quote })) };
    try {
      send({ type: "saved", at: await saveInvestigation(id, { customer: customer && title(customer), queries, sources, analysis: kept, excluded: exclude }) });
    } catch (e) {
      console.error("search: saving failed:", e instanceof Error ? e.message : "unknown");
      send({ type: "saved", at: null });
    }
  }
  send({ type: "done" });
}

async function conclude(results: Record<SourceId, SourceResult>, own: FoundRecord[], issues: FoundRecord[], out: Set<string>, tz: number, send: (e: SearchEvent) => void) {
  try {
    if (!(await takeRun("investigate", DAILY_AI))) return send({ type: "analysis-error", reason: "limit" });
    send({ type: "analysing" });
    // Thư của ticket đứng đầu, rồi bản ghi liên quan, rồi các issue còn lại: hết chỗ thì bỏ từ cuối.
    const found = SOURCE_IDS.flatMap((s) => results[s].records);
    const records = [...new Map([...own, ...found, ...issues].map((r) => [r.id, r] as const).reverse()).values()].reverse().filter((r) => !out.has(r.id));
    const { analysis, used } = await analyze(records, tz);
    await addUsage("investigate", used.tokens, used.cost).catch(() => {});
    const listed = new Set(results.jira.records.map((r) => r.id));
    const cited = new Set(analysis.records.map((r) => r.id));
    const extra = issues.filter((r) => cited.has(r.id) && !listed.has(r.id));
    if (extra.length) send({ type: "source", source: "jira", result: { ...results.jira, records: [...results.jira.records, ...extra].sort((a, b) => a.at.localeCompare(b.at)) } });
    send({ type: "analysis", analysis });
    return analysis;
  } catch (e) {
    const used = (e as { used?: { tokens: number; cost: number } }).used;
    if (used) await addUsage("investigate", used.tokens, used.cost).catch(() => {});
    console.error("analysis failed:", e instanceof Error ? e.message : "unknown");
    send({ type: "analysis-error", reason: "unavailable" });
  }
}
