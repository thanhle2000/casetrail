import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = { title: "Privacy" };

/* Chỉ ghi điều app đang làm thật. Thêm AI hay cơ sở dữ liệu thì sửa trang này trong cùng commit. */
const SECTIONS: { title: string; body: string[] }[] = [
  { title: "What the app reads", body: [
    "This app has one shared account, with no sign-in. Whatever is connected to it, including emails, can be seen by anyone who opens the app, until it is disconnected. Use test accounts only.",
    "You choose which tools to connect. With Gmail connected, the app reads your address and the email threads in your inbox, to show customer emails as tickets, and can send the replies you write. It asks to read and send email.",
    "With HubSpot, Slack or Jira connected, pressing Investigate makes the app read recent records there (tickets, notes, public channel messages, issues) and other emails in the inbox, and show the ones that look related. Those records, the ticket's emails and recent Jira issues are then sent to an AI model through OpenRouter, only to providers that do not keep or train on the data.",
    "When you ask the assistant a question, the question and the saved findings and quotes go to the same kind of AI provider. When you ask it to find something, your words are searched for in the connected tools and the records found are sent with the question. The chat is not saved.",
    "It never edits or deletes anything in those tools. The only thing it sends is an email reply, when someone writes it and presses Send. Because the app has no sign-in, anyone who opens it can send email from the connected mailbox, with attachments, and copy any address. The AI never sends anything.",
  ] },
  { title: "What is kept", body: [
    "Emails are read when you open them and are not stored by this app. Gmail tells the app through Google Cloud Pub/Sub that the inbox changed, so an open page can read it again; that signal carries no email content or address.",
    "Internal notes and their attachments are saved until you use Delete my data. Files attached to an email are held only while it is being sent, then removed. The app counts emails sent each day.",
    "When a ticket is closed, its thread ID and the mailbox address are kept for 7 days, so it stays closed until the customer writes again. No email content is saved.",
    "An investigation's result is saved: the findings, the reply draft, and each quoted sentence with its author, date and link. The full records are not saved. Saved results do not expire and anyone using the app can read them. Disconnecting a tool does not remove them; use Delete this investigation or Delete my data.",
    "The app also keeps daily totals: how many searches, AI runs and questions, and what they cost.",
    "A feedback message you send is saved, without your name or address, so the people who run this app can read it. To limit each person to 3 a day, a daily scrambled code made from the network address is counted.",
    "A connection stays until someone disconnects it. There is no password.",
  ] },
  { title: "Who else handles it", body: [
    "Composio handles the sign-in to each tool, keeps the access token and passes the app's requests to the tool. The app is hosted on Vercel and keeps its small amount of data in Supabase.",
    "Your data is not sold, used for advertising or used to train AI models.",
    `${BRAND.name}'s use and transfer of information received from Google APIs adheres to the Google API Services User Data Policy, including the Limited Use requirements.`,
  ] },
  { title: "Removing access", body: [
    "Disconnect a tool on the Sources page, or use Delete my data in the account menu to disconnect everything. Anyone using the app can do this. You can also remove access from your Google Account under Security, third-party connections.",
    "Questions go to the support email shown on Google's permission screen.",
  ] },
];

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-[680px] px-5 py-10">
      <Link href="/" className="flex items-center gap-2 font-semibold text-[#0f1d3a]"><Logo className="size-6" />{BRAND.name}</Link>
      <h1 className="mt-6 text-[26px] font-semibold text-[#0f1d3a]">Privacy policy</h1>
      <p className="mt-1 text-[13px] text-neutral-600">Last updated 2 January 2027</p>
      {SECTIONS.map((s) => (
        <section key={s.title} className="mt-7">
          <h2 className="text-[16px] font-semibold text-[#0f1d3a]">{s.title}</h2>
          {s.body.map((p) => <p key={p} className="mt-2 leading-relaxed">{p}</p>)}
        </section>
      ))}
    </main>
  );
}
