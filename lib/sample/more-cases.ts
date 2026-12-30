import type { Case } from "./types";

/* Email thường ngày, để danh sách có đủ dòng cho phần tải thêm. Chỉ có đúng một bản ghi là chính email đó. */

type Simple = {
  id: string; customer: string; domain: string; contact: string; role: string; title: string; opened: string;
  event: string; body: string; quote: string;
  /** Khách đang nói gì, viết lại bằng một câu */
  gist: string;
  unknown: { question: string; ask: string; why: string };
  reply: string;
};

const single = (t: Simple): Case => ({
  id: t.id, platform: "gmail", customer: t.customer, contact: `${t.contact}, ${t.role}`, title: t.title, opened: t.opened, status: "new",
  short: "Nothing on record before this email",
  causeFound: false,
  headline: "This email is the only record found, so the cause is still open.",
  cause: [{ text: t.gist, cites: [`${t.id}-1`] }],
  unknowns: [t.unknown],
  incidents: [], promises: [], leftOut: [],
  reply: `Hi ${t.contact.split(" ")[0]},\n\n${t.reply}\n\nKind regards,`,
  replyClaims: [{ text: t.gist, cites: [`${t.id}-1`] }],
  searches: [
    { source: "gmail", query: `Emails with @${t.domain} since 28 Nov`, found: 1 },
    { source: "hubspot", query: `Tickets from @${t.domain} since 28 Nov`, found: 0 },
    { source: "slack", query: `“${t.customer}” in 4 channels`, found: 0 },
    { source: "jira", query: `Issues mentioning ${t.customer}`, found: 0 },
  ],
  records: [{ id: `${t.id}-1`, source: "gmail", ref: t.title, author: t.contact, role: `${t.role}, ${t.customer}`, at: t.opened, internal: false, event: t.event, key: true, body: `${t.body}\n\n${t.contact.split(" ")[0]}`, quote: t.quote }],
});

export const MORE_CASES: Case[] = [
  single({ id: "calloway", customer: "Calloway Print", domain: "calloway.example.com", contact: "Tessa Lowry", role: "Office manager", title: "Two orders show the same tracking number", opened: "2026-12-28T10:12",
    event: "Calloway reports a shared tracking number", body: "Hello,\n\nOrders 7719 and 7720 went to different customers but show the same tracking number. Which one is right?", quote: "show the same tracking number",
    gist: "Orders 7719 and 7720 show the same tracking number.", unknown: { question: "Which order does the tracking number belong to?", ask: "Leo Farrant", why: "The email does not include the number." },
    reply: "Thank you for the order numbers. We're checking which of 7719 and 7720 the tracking number belongs to. Could you send us the number you see on both?" }),
  single({ id: "merrow", customer: "Merrow Cycles", domain: "merrow.example.com", contact: "Finn Abara", role: "Owner", title: "Stock count is off by one after returns", opened: "2026-12-24T15:36",
    event: "Merrow reports a stock count that is off", body: "Hi,\n\nEvery time a customer returns a bike the stock goes up by two instead of one. I fix it by hand for now.", quote: "the stock goes up by two instead of one",
    gist: "Each return adds two to the stock count instead of one.", unknown: { question: "When did the double count start?", ask: "Finn Abara", why: "The email gives no date." },
    reply: "Thank you for the clear description. So we can trace it, could you tell us when you first saw a return add two, and send one order number where it happened?" }),
  single({ id: "fenwick", customer: "Fenwick Tools", domain: "fenwick.example.com", contact: "Gail Mercer", role: "Purchasing", title: "Can we add a second warehouse?", opened: "2026-12-28T12:40",
    event: "Fenwick asks about a second warehouse", body: "Hello,\n\nWe open a second warehouse in February. Can orders be split between the two?", quote: "Can orders be split between the two?",
    gist: "Fenwick opens a second warehouse in February and wants to split orders.", unknown: { question: "How should orders be split?", ask: "Gail Mercer", why: "The email does not say if it is by region or by stock." },
    reply: "Congratulations on the new warehouse. To give you a correct answer, could you tell us how you'd like to split the orders, for example by region or by stock?" }),
  single({ id: "larkspur", customer: "Larkspur Florists", domain: "larkspur.example.com", contact: "Noor Haddad", role: "Shop manager", title: "Morning report arrives twice", opened: "2026-12-27T07:50",
    event: "Larkspur gets the report twice", body: "Hi team,\n\nThe morning report has been landing in my inbox twice since Friday.", quote: "landing in my inbox twice since Friday",
    gist: "The morning report has been arriving twice since Friday.", unknown: { question: "Is the report scheduled twice?", ask: "Leo Farrant", why: "The schedule is not in any record found." },
    reply: "Thank you for letting us know. We're checking whether the report is scheduled twice on your account. Do both copies arrive at the same time?" }),
  single({ id: "sable", customer: "Sable Coffee Roasters", domain: "sable.example.com", contact: "Ivo Brandt", role: "Operations", title: "Export leaves out the postcode", opened: "2026-12-23T16:05",
    event: "Sable reports a missing column", body: "Hello,\n\nThe order export has no postcode column any more. Our courier needs it.", quote: "The order export has no postcode column any more.",
    gist: "The order export no longer has a postcode column.", unknown: { question: "Was the column removed on purpose?", ask: "Priya Raman", why: "No issue mentions the export." },
    reply: "Thank you for reporting this. We're checking why the postcode column is missing from the export. When did you last have an export that included it?" }),
  single({ id: "thornbury", customer: "Thornbury Museum", domain: "thornbury.example.com", contact: "Elsie Crane", role: "Shop lead", title: "New colleague can't see orders", opened: "2026-12-22T09:28",
    event: "Thornbury asks for access", body: "Hi,\n\nOur new colleague can sign in but the order list is empty for her.", quote: "can sign in but the order list is empty",
    gist: "A new colleague can sign in but sees an empty order list.", unknown: { question: "Which role does the new account have?", ask: "Leo Farrant", why: "The email does not name the account." },
    reply: "Thank you for writing. This may come down to the role on the new account. Could you tell us which email address your colleague signs in with?" }),
  single({ id: "averill", customer: "Averill Books", domain: "averill.example.com", contact: "Colm Reyes", role: "Finance", title: "Change the billing address", opened: "2026-12-18T14:11",
    event: "Averill asks for a new billing address", body: "Hello,\n\nWe have moved. Please change our billing address before the January invoice.", quote: "Please change our billing address before the January invoice.",
    gist: "Averill has moved and needs a new billing address before the January invoice.", unknown: { question: "What is the new address?", ask: "Colm Reyes", why: "The email does not include it." },
    reply: "Thank you for telling us about the move. Please send us the full new address and we'll come back to you about the January invoice." }),
  single({ id: "quayside", customer: "Quayside Rentals", domain: "quayside.example.com", contact: "Petra Lindholm", role: "Bookings", title: "Order emails end up in spam", opened: "2026-12-11T11:02",
    event: "Quayside reports emails in spam", body: "Hi,\n\nSome of our customers say the order confirmation ends up in their spam folder.", quote: "the order confirmation ends up in their spam folder",
    gist: "Some customers find the order confirmation in their spam folder.", unknown: { question: "Which email providers are affected?", ask: "Petra Lindholm", why: "The email does not say." },
    reply: "Thank you for passing this on. Do you know which email providers those customers use? One forwarded example would help us find the reason." }),
];
