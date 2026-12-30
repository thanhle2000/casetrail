// Sinh tệp nhập dữ liệu demo (hư cấu) từ lib/sample/cases.ts vào seed/. Chạy: node scripts/seed.mjs
// Giờ trong dữ liệu mẫu được coi là UTC.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import ts from "typescript";
import { JIRA, MAIL_NOISE, PEOPLE, SLACK, HUBSPOT } from "./demo-data.mjs";

const load = (file, deps) => {
  const code = ts.transpileModule(readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const mod = { exports: {} };
  new Function("exports", "require", "module", code)(mod.exports, () => deps, mod);
  return mod.exports;
};
const cases = load("lib/sample/cases.ts", load("lib/sample/more-cases.ts", {})).CASES;

const date = (at) => new Date(`${at}:00Z`);
const handle = (name) => name.toLowerCase().replace(/[^a-z]+/g, ".");
const csv = (rows) => rows.map((r) => r.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(",")).join("\r\n") + "\r\n";
const isCustomer = (c, r) => r.role.includes(c.customer.split(" ")[0]);
const domain = (c) => `${c.customer.split(" ")[0].toLowerCase()}.example.com`;
const records = (source) => cases.flatMap((c) => c.records.filter((r) => r.source === source).map((r) => ({ ...r, c })));
const byRef = (list) => Object.entries(Object.groupBy(list, (r) => r.ref));
const out = (path, text) => writeFileSync(`seed/${path}`, text);
mkdirSync("seed/gmail", { recursive: true });

// Slack: Workspace settings > Import data > CSV/Text File (không có dòng tiêu đề)
const slack = [
  ...records("slack").map((r) => [r.at, r.ref.slice(1), r.author, r.body]),
  ...SLACK.map(([at, channel, who, text]) => [at, channel, PEOPLE[who], text]),
].sort((a, b) => a[0].localeCompare(b[0]));
out("slack.csv", csv(slack.map(([at, ...rest]) => [date(at) / 1000, ...rest])));

// Jira: Settings > System > External system import > JSON. Giữ được mã issue, ngày và bình luận
const jiraDate = (at) => date(at).toISOString().replace("Z", "+0000");
const SUMMARY = { "LABEL-77": "Two schools with one name get each other's labels" };
const PROJECT = { SYNC: "Order sync", LABEL: "Delivery labels", BILL: "Billing and accounts" };
const said = (name, role, body) => `${name} (${role}): ${body}`;
const ROLE = { priya: "Engineer", sam: "Engineer", tom: "Engineering manager", hana: "Product manager", leo: "Support", owen: "Billing" };
const issue = ({ key, status, created, updated, summary, description, comments }) => ({
  key, issueType: "Task", summary, description, status,
  created: jiraDate(created), updated: jiraDate(updated),
  comments: comments.map(([at, body]) => ({ body, created: jiraDate(at) })),
});
const fromCases = byRef(records("jira")).map(([key, [first, ...rest]]) => issue({
  key, status: "Done", created: first.at, updated: (rest.at(-1) ?? first).at,
  summary: SUMMARY[key] ?? first.body.split("\n")[0],
  description: said(first.author, first.role, first.body),
  comments: rest.map((r) => [r.at, said(r.author, r.role, r.body)]),
}));
const background = JIRA.map(([key, status, created, updated, who, summary, body, comments = []]) => issue({
  key, status, created, updated, summary,
  description: said(PEOPLE[who], ROLE[who], body),
  comments: comments.map(([at, by, text]) => [at, said(PEOPLE[by], ROLE[by], text)]),
}));
const jiraFile = (name, list) => out(name, JSON.stringify({
  projects: Object.entries(Object.groupBy(list, (i) => i.key.split("-")[0])).map(([key, issues]) => ({ name: PROJECT[key], key, issues })),
}, null, 2) + "\n");
jiraFile("jira.json", [...fromCases, ...background]);

// HubSpot: Import > Advanced, chọn Contacts + Tickets + Notes. Câu đầu là mô tả ticket, mỗi trả lời là một ghi chú;
// các dòng cùng dữ liệu ticket được gộp thành một ticket. Múi giờ nhập: UTC
const stamp = (at) => at.replace("T", " ");
const email = (c, r) => `${handle(r.author.split(" ")[0])}@${isCustomer(c, r) ? domain(c) : "tidewire.example.com"}`;
const agent = PEOPLE.leo;
const tickets = [
  ...byRef(records("hubspot")).map(([ref, list]) => {
    const asker = list.find((r) => isCustomer(r.c, r));
    return { ref, subject: list[0].event, name: asker.author, email: email(asker.c, asker), messages: list.map((r) => [r.at, r.author, r.body]) };
  }),
  ...HUBSPOT.map(([ref, at, name, mail, subject, ask, answer, answeredAt]) => (
    { ref, subject, name, email: mail, messages: [[at, name, ask], [answeredAt, agent, answer]] })),
].sort((a, b) => a.messages[0][0].localeCompare(b.messages[0][0]));
out("hubspot.csv", csv([
  ["Email", "First Name", "Last Name", "Ticket name", "Pipeline", "Ticket status", "Create date", "Ticket description", "Note body", "Activity date"],
  ...tickets.flatMap(({ subject, name, email: mail, messages: [[at, , ask], ...replies] }) => {
    const [first, ...last] = name.split(" ");
    // ticket chưa ai trả lời vẫn phải có một dòng, để trống ghi chú và để trạng thái đang mở
    const notes = replies.length ? replies.map(([when, who, body]) => [`${who}: ${body}`, stamp(when)]) : [["", ""]];
    return notes.map((note) => [mail, first, last.join(" "), subject, "Support Pipeline", replies.length ? "Closed" : "New", stamp(at), ask, ...note]);
  }),
]));

// Gmail: mỗi thư một tệp .eml, cùng chuỗi thì nối bằng In-Reply-To
const SUPPORT = "Tidewire Support <support@tidewire.example.com>";
const eml = (file, { from, to, at, subject, id, replyTo, body }) => out(`gmail/${file}.eml`, [
  `From: ${from}`, `To: ${to}`, `Date: ${date(at).toUTCString().replace("GMT", "+0000")}`,
  `Subject: ${subject}`, `Message-ID: ${id}`,
  ...(replyTo ? [`In-Reply-To: ${replyTo}`, `References: ${replyTo}`] : []),
  "MIME-Version: 1.0", 'Content-Type: text/plain; charset="utf-8"', "Content-Transfer-Encoding: 8bit", "", body, "",
].join("\r\n"));
for (const c of cases) {
  const last = {};
  for (const r of c.records.filter((x) => x.source === "gmail")) {
    const greeted = c.records.find((x) => isCustomer(c, x) && r.body.startsWith(`Hi ${x.author.split(" ")[0]},`));
    const id = `<${c.id}-${r.id}@seed.tidewire.example.com>`;
    eml(`${c.id}-${r.id}`, {
      from: `${r.author} <${email(c, r)}>`,
      to: isCustomer(c, r) ? SUPPORT : `${greeted.author} <${email(c, greeted)}>`,
      at: r.at, subject: r.ref.replace(/[“”]/g, ""), id, replyTo: last[r.ref], body: r.body,
    });
    last[r.ref] = id;
  }
}
MAIL_NOISE.forEach(([at, name, email, , subject, body], n) =>
  eml(`noise-${n + 1}`, { from: `${name} <${email}>`, to: SUPPORT, at, subject, id: `<noise-${n + 1}@seed.tidewire.example.com>`, body }));

const mails = records("gmail").length + MAIL_NOISE.length;
console.log(`slack ${slack.length} messages, jira ${fromCases.length + background.length} issues, hubspot ${tickets.length} tickets, gmail ${mails} emails`);
