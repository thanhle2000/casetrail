import type { Case } from "./types";
import { MORE_CASES } from "./more-cases";

/* Dữ liệu hư cấu. "Tidewire" là công ty phần mềm đồng bộ đơn hàng của đội CS đang dùng app. */

const pellworth: Case = {
  id: "pellworth",
  platform: "gmail",
  customer: "Pellworth Foods",
  contact: "Henrik Voss, COO",
  title: "Orders missing from the warehouse for the third time",
  opened: "2026-12-28T09:05",
  status: "ready",
  short: "The fix shipped but was never switched on for them",
  causeFound: true,
  headline: "The permanent fix shipped on 22 December, but nobody switched it on for Pellworth.",
  cause: [
    { text: "Pellworth needs a higher order limit than the default. Every Tidewire release resets it to 60 orders a minute, and their peak is about 140.", cites: ["p2", "p4"] },
    { text: "Support raised the limit by hand after the first two failures. Releases 5.2 and 5.3 reset it, and orders went missing again.", cites: ["p3", "p7", "p9", "p13"] },
    { text: "The fix is in release 5.3, switched off by default. It was still off for Pellworth on 23 December.", cites: ["p12", "p13"] },
  ],
  inference: { text: "Pellworth will probably lose orders again after the next release unless the setting is turned on first.", cites: ["p12", "p13"] },
  conflict: {
    about: "Is the fix done?",
    sides: [
      { text: "Jira says SYNC-318 is Done.", cites: ["p11"] },
      { text: "Slack says it is still off for Pellworth.", cites: ["p13"] },
    ],
    reading: "Both are true. The code is finished, the customer does not have it yet.",
  },
  unknowns: [
    { question: "Have the 305 orders from 23 December been resent?", ask: "Priya Raman", why: "No ticket or message confirms it." },
    { question: "Was Marta told that the 11 December date had slipped?", ask: "Daniel Okafor", why: "He planned to call on 15 December. There is no note or email after that." },
  ],
  incidents: [
    { at: "2026-12-01T08:00", label: "212 orders" },
    { at: "2026-12-14T07:00", label: "148 orders" },
    { at: "2026-12-23T08:00", label: "305 orders" },
  ],
  promises: [
    { what: "Ship a permanent fix", by: "Daniel Okafor", to: "Marta Lindqvist", due: "11 Dec", state: "missed", outcome: "Merged on 18 December, still off for Pellworth on the 23rd.", made: "p5", proof: ["p11", "p13"] },
    { what: "Send a written incident report", by: "Daniel Okafor", to: "Marta Lindqvist", due: "7 Dec", state: "no-record", outcome: "No report in email or on any ticket.", made: "p5", proof: [] },
    { what: "Resend all 148 orders", by: "Leo Farrant", to: "Marta Lindqvist", due: "15 Dec, 12:00", state: "kept", outcome: "Confirmed at 10:20 on 15 December.", made: "p9", proof: ["p10b"] },
    { what: "Call Marta about the delay", by: "Daniel Okafor", to: "The support team", due: "15 Dec", state: "no-record", outcome: "No call note or follow-up email.", made: "p10", proof: [], internal: true },
  ],
  reply: `Hi Henrik,

You're right to escalate this, and you should have heard it from us sooner.

Your account needs a higher order limit than our default. Each time we released an update, that limit was reset, and orders above it did not reach your warehouse. This happened on 1, 14 and 23 December.

We told Marta a permanent fix would be in place by 11 December. We missed that date. The fix has now been released, but it has not yet been switched on for your account.

Before the end of today we will:
1. Switch the fix on for your account and confirm it in writing.
2. Confirm the status of all 305 orders from 23 December.
3. Send the incident report we promised on 3 December.

I'm available for a call with you and Marta this afternoon if that helps.

Kind regards,`,
  replyClaims: [
    { text: "The limit was reset by releases", cites: ["p4", "p7"] },
    { text: "Orders failed on 1, 14 and 23 December", cites: ["p1", "p8", "p14"] },
    { text: "The 11 December date was promised", cites: ["p5"] },
    { text: "The fix is released but switched off", cites: ["p12", "p13"] },
  ],
  leftOut: [
    "The fix was delayed to make room for the billing migration",
    "The planned call to Marta that has no record",
    "Names of the engineers involved",
  ],
  searches: [
    { source: "hubspot", query: "Tickets from @pellworth.example.com since 28 Nov", found: 9 },
    { source: "gmail", query: "Emails with @pellworth.example.com since 28 Nov", found: 11 },
    { source: "slack", query: "“Pellworth” and SYNC-318 in 4 channels", found: 17 },
    { source: "jira", query: "Issues linked to HS-4790, HS-4806, HS-4821", found: 3 },
  ],
  records: [
    { id: "p1", source: "hubspot", ref: "HS-4790", author: "Marta Lindqvist", role: "Operations lead, Pellworth", at: "2026-12-01T08:42", internal: false, event: "Pellworth reports 212 missing orders", key: true,
      body: "Good morning,\n\nWe're missing orders from last night. Our shop shows them as paid, but 212 orders never reached the warehouse. The team is standing still.\n\nCan you look at this right away?\n\nMarta", quote: "212 orders never reached the warehouse" },
    { id: "p2", source: "slack", ref: "#support-eng", author: "Priya Raman", role: "Engineer", at: "2026-12-01T10:15", internal: true, event: "Engineering finds the order limit",
      body: "Found it. Pellworth's connector is capped at 60 orders a minute since the last release, they peak around 140. Anything above that gets dropped. I can raise it by hand for now.", quote: "capped at 60 orders a minute since the last release, they peak around 140" },
    { id: "p3", source: "hubspot", ref: "HS-4790", author: "Leo Farrant", role: "Support", at: "2026-12-02T09:30", internal: false, event: "Support raises the limit by hand and resends the orders",
      body: "Hi Marta,\n\nAll 212 orders have been resent and your warehouse has confirmed them. We've raised the order limit on your account, so this should be sorted.\n\nI'll close this ticket, just reply if anything looks off.\n\nLeo", quote: "We've raised the order limit on your account, so this should be sorted." },
    { id: "p4", source: "jira", ref: "SYNC-318", author: "Priya Raman", role: "Engineer", at: "2026-12-02T11:05", internal: true, event: "The real bug is logged", key: true,
      body: "Custom order limits are lost on release\n\nEvery release resets customer order limits to the default of 60 a minute. Any limit we raise by hand is gone after the next deploy.\n\nPriority: Medium\nSprint: 24", quote: "Every release resets customer order limits to the default of 60 a minute." },
    { id: "p5", source: "gmail", ref: "Follow-up on Tuesday's missing orders", author: "Daniel Okafor", role: "Customer success", at: "2026-12-03T16:20", internal: false, event: "We promise a permanent fix by 11 December", key: true,
      body: "Hi Marta,\n\nThanks for your patience this week. I've spoken with engineering. A permanent fix will be live by Friday 11 December, and I'll send you a written incident report by Monday the 7th.\n\nBest,\nDaniel", quote: "A permanent fix will be live by Friday 11 December, and I'll send you a written incident report by Monday the 7th." },
    { id: "p6", source: "jira", ref: "SYNC-318", author: "Tom Beck", role: "Engineering manager", at: "2026-12-09T17:48", internal: true, event: "The fix slips to the next sprint", key: true,
      body: "Moving this to sprint 25. The billing migration needs the capacity this week. There is a manual workaround, so this can wait.", quote: "Moving this to sprint 25. The billing migration needs the capacity this week." },
    { id: "p7", source: "slack", ref: "#releases", author: "Release bot", role: "Automated", at: "2026-12-10T15:00", internal: true, event: "Release 5.2 goes out and resets the limit",
      body: "Release 5.2 is live for all customers. Connector settings were redeployed from defaults.", quote: "Connector settings were redeployed from defaults." },
    { id: "p8", source: "hubspot", ref: "HS-4806", author: "Marta Lindqvist", role: "Operations lead, Pellworth", at: "2026-12-14T07:55", internal: false, event: "Second failure, 148 orders missing", key: true,
      body: "Hello,\n\nIt has happened again. 148 orders are missing in the warehouse this morning. Daniel told me this would be fixed for good last Friday.\n\nWhat is going on?\n\nMarta", quote: "148 orders are missing in the warehouse this morning" },
    { id: "p9", source: "hubspot", ref: "HS-4806", author: "Leo Farrant", role: "Support", at: "2026-12-14T12:10", internal: false, event: "Support raises the limit by hand again",
      body: "Hi Marta,\n\nI'm sorry about this. It is the same limit as last time and I've raised it again. We'll resend all 148 orders before noon tomorrow.\n\nLeo", quote: "We'll resend all 148 orders before noon tomorrow." },
    { id: "p10", source: "slack", ref: "#cs-accounts", author: "Daniel Okafor", role: "Customer success", at: "2026-12-15T09:05", internal: true, event: "Customer success plans to tell Marta about the delay",
      body: "Just saw that 318 moved sprints, nobody told me. I'll call Marta today and explain that the 11 December date slipped.", quote: "I'll call Marta today and explain that the 11 December date slipped." },
    { id: "p10b", source: "hubspot", ref: "HS-4806", author: "Leo Farrant", role: "Support", at: "2026-12-15T10:20", internal: false, event: "The 148 orders arrive",
      body: "Hi Marta,\n\nAll 148 orders are in your warehouse as of 10:20 this morning.\n\nLeo", quote: "All 148 orders are in your warehouse as of 10:20 this morning." },
    { id: "p11", source: "jira", ref: "SYNC-318", author: "Priya Raman", role: "Engineer", at: "2026-12-18T14:32", internal: true, event: "The fix is marked Done",
      body: "Status changed from In review to Done.\n\nMerged. Goes out with release 5.3.", quote: "Status changed from In review to Done." },
    { id: "p12", source: "slack", ref: "#releases", author: "Release bot", role: "Automated", at: "2026-12-22T15:00", internal: true, event: "Release 5.3 ships the fix, switched off", key: true,
      body: "Release 5.3 is live for all customers. Includes SYNC-318 (keep custom limits). It is off by default, turn it on per customer.", quote: "It is off by default, turn it on per customer." },
    { id: "p14", source: "hubspot", ref: "HS-4821", author: "Marta Lindqvist", role: "Operations lead, Pellworth", at: "2026-12-23T08:20", internal: false, event: "Third failure, 305 orders missing", key: true,
      body: "This is the third time this month. 305 orders are missing, two days before Christmas. I have run out of ways to explain this to my director.\n\nMarta", quote: "305 orders are missing, two days before Christmas" },
    { id: "p13", source: "slack", ref: "#support-eng", author: "Priya Raman", role: "Engineer", at: "2026-12-23T10:40", internal: true, event: "Engineering sees the fix is off for Pellworth", key: true,
      body: "Same thing. The new setting is still off for Pellworth, so 5.3 put them back to 60. Who turns these on, us or CS?", quote: "The new setting is still off for Pellworth, so 5.3 put them back to 60." },
    { id: "p15", source: "gmail", ref: "Orders missing from the warehouse for the third time", author: "Henrik Voss", role: "COO, Pellworth", at: "2026-12-28T09:05", internal: false, event: "Pellworth's COO escalates", key: true,
      body: "To whom it concerns,\n\nWe were told in writing that this would be fixed by 11 December. It was not, and nobody informed us.\n\nI expect a written explanation by the end of today. Until then we are pausing the rollout to our second warehouse.\n\nHenrik Voss\nCOO, Pellworth Foods", quote: "I expect a written explanation by the end of today." },
  ],
};

const kestrel: Case = {
  id: "kestrel",
  platform: "gmail",
  customer: "Kestrel Dental Supplies",
  contact: "Ruth Adeyemi, Finance",
  title: "Invoiced for 40 seats after agreeing on 25",
  opened: "2026-12-24T11:18",
  status: "new",
  short: "The agreed seat cap never reached billing",
  causeFound: true,
  headline: "Sales agreed to 25 seats by email, but billing never entered it on the account.",
  cause: [
    { text: "Nadia agreed in writing to hold Kestrel at 25 seats until the March review.", cites: ["k1"] },
    { text: "She asked billing in Slack. Billing needed a Jira ticket first, and no ticket was found.", cites: ["k2", "k3"] },
    { text: "The December invoice used the active seat count, and support confirmed it without seeing the agreement.", cites: ["k4", "k5"] },
  ],
  inference: { text: "The January invoice will probably repeat the error, because nothing on the account has changed.", cites: ["k3"] },
  unknowns: [{ question: "Did anyone else approve the 25 seat cap?", ask: "Nadia Ferro", why: "Only her email mentions it." }],
  incidents: [{ at: "2026-12-01T09:00", label: "Wrong invoice" }],
  promises: [
    { what: "Hold the price at 25 seats until March", by: "Nadia Ferro", to: "Ruth Adeyemi", due: "From 1 Dec", state: "missed", outcome: "The December invoice charged 40 seats.", made: "k1", proof: ["k4"] },
  ],
  reply: `Hi Ruth,

You're right, and I'm sorry for the back and forth.

Nadia agreed on 12 November to keep you at 25 seats until the March review. That agreement was not added to your account, so the December invoice was calculated on 40 active seats. Our earlier answer that the invoice was correct was wrong.

I've asked our billing team to correct it, and I'll confirm with you in writing before 31 December.

Kind regards,`,
  replyClaims: [
    { text: "25 seats were agreed until March", cites: ["k1"] },
    { text: "The invoice used 40 active seats", cites: ["k4", "k5"] },
  ],
  leftOut: ["The Slack exchange between sales and billing"],
  searches: [
    { source: "hubspot", query: "Tickets from @kestrel.example.com since 1 Nov", found: 4 },
    { source: "gmail", query: "Emails with @kestrel.example.com since 1 Nov", found: 7 },
    { source: "slack", query: "“Kestrel” in 4 channels", found: 5 },
    { source: "jira", query: "Issues mentioning Kestrel", found: 0 },
  ],
  records: [
    { id: "k1", source: "gmail", ref: "Your renewal", author: "Nadia Ferro", role: "Account executive", at: "2026-11-12T10:02", internal: false, event: "Sales agrees to 25 seats", key: true,
      body: "Hi Ruth,\n\nHappy to confirm: we'll keep you at 25 seats until the March review, whatever the active count says.\n\nNadia", quote: "we'll keep you at 25 seats until the March review, whatever the active count says" },
    { id: "k2", source: "slack", ref: "#deal-desk", author: "Nadia Ferro", role: "Account executive", at: "2026-11-12T10:20", internal: true, event: "Sales asks billing to add the cap",
      body: "Kestrel renewal: hold at 25 seats until March please. Can someone put this on the account?", quote: "hold at 25 seats until March please" },
    { id: "k3", source: "slack", ref: "#deal-desk", author: "Owen Hale", role: "Billing", at: "2026-11-13T09:11", internal: true, event: "Billing asks for a Jira ticket", key: true,
      body: "I can't change an account from Slack. Open a Jira ticket and I'll do it the same day.", quote: "Open a Jira ticket and I'll do it the same day." },
    { id: "k4", source: "hubspot", ref: "HS-4797", author: "Ruth Adeyemi", role: "Finance, Kestrel", at: "2026-12-02T14:25", internal: false, event: "Kestrel questions the invoice", key: true,
      body: "Hello,\n\nWe've been invoiced for 40 seats. We agreed on 25. Please correct the invoice.\n\nRuth", quote: "We've been invoiced for 40 seats. We agreed on 25." },
    { id: "k5", source: "hubspot", ref: "HS-4797", author: "Leo Farrant", role: "Support", at: "2026-12-04T09:40", internal: false, event: "Support says the invoice is correct",
      body: "Hi Ruth,\n\nI checked your account. The invoice matches your 40 active seats, so it is correct.\n\nLeo", quote: "The invoice matches your 40 active seats, so it is correct." },
    { id: "k6", source: "gmail", ref: "Invoiced for 40 seats after agreeing on 25", author: "Ruth Adeyemi", role: "Finance, Kestrel", at: "2026-12-24T11:18", internal: false, event: "Kestrel escalates", key: true,
      body: "I have this in writing from Nadia. We will not pay for 40 seats. Please send a corrected invoice by 31 December.\n\nRuth", quote: "Please send a corrected invoice by 31 December." },
  ],
};

const oakhaven: Case = {
  id: "oakhaven",
  platform: "gmail",
  customer: "Oakhaven Schools",
  contact: "Imogen Tate, Facilities",
  title: "Delivery labels still print the wrong school",
  opened: "2026-12-21T13:47",
  status: "ready",
  short: "The fix only covers new imports",
  causeFound: true,
  headline: "The fix only works for new imports. Oakhaven's existing records still use the old match.",
  cause: [
    { text: "Two schools share the name Oakhaven Primary, and the import matched on name.", cites: ["o2"] },
    { text: "Matching on school code went live on 16 December, for new imports only. Existing records keep the old match until they are imported again.", cites: ["o4"] },
  ],
  unknowns: [{ question: "Has anyone planned the second import?", ask: "Daniel Okafor", why: "Slack could not be read, so internal plans may be missing here." }],
  incidents: [{ at: "2026-12-08T09:00", label: "Wrong labels" }],
  promises: [
    { what: "Match deliveries on school code", by: "Daniel Okafor", to: "Imogen Tate", due: "14 Dec", state: "late", outcome: "Live on 16 December, two days late.", made: "o3", proof: ["o4"] },
  ],
  reply: `Hi Imogen,

Thank you for flagging this again. We changed how schools are matched on 16 December, but that change only applies to new imports. Your existing records still use the old matching, which is why the labels are still wrong.

To fix it, your school list needs to be imported again. I'll confirm the time with you by tomorrow at noon.

Kind regards,`,
  replyClaims: [{ text: "The change covers new imports only", cites: ["o4"] }],
  leftOut: ["The internal issue number"],
  searches: [
    { source: "hubspot", query: "Tickets from @oakhaven.example.com since 1 Dec", found: 3 },
    { source: "gmail", query: "Emails with @oakhaven.example.com since 1 Dec", found: 5 },
    { source: "slack", query: "“Oakhaven” in 4 channels", found: 0, failed: "Slack did not answer in time" },
    { source: "jira", query: "Issues linked to HS-4801", found: 2 },
  ],
  records: [
    { id: "o1", source: "hubspot", ref: "HS-4801", author: "Imogen Tate", role: "Facilities, Oakhaven", at: "2026-12-08T10:12", internal: false, event: "Oakhaven reports wrong labels", key: true,
      body: "Hi,\n\nBoxes for our north site have been labelled for the south site since last week.\n\nImogen", quote: "Boxes for our north site have been labelled for the south site" },
    { id: "o2", source: "jira", ref: "LABEL-77", author: "Priya Raman", role: "Engineer", at: "2026-12-09T15:30", internal: true, event: "Engineering finds two schools with one name", key: true,
      body: "Two schools are both called Oakhaven Primary. The import matches on name, so the first one wins every time.", quote: "The import matches on name, so the first one wins every time." },
    { id: "o3", source: "gmail", ref: "Labels for the north site", author: "Daniel Okafor", role: "Customer success", at: "2026-12-10T11:00", internal: false, event: "We promise a fix by 14 December", key: true,
      body: "Hi Imogen,\n\nWe found the cause. From Monday 14 December we'll match deliveries on school code instead of name.\n\nDaniel", quote: "From Monday 14 December we'll match deliveries on school code instead of name." },
    { id: "o4", source: "jira", ref: "LABEL-77", author: "Priya Raman", role: "Engineer", at: "2026-12-16T16:05", internal: true, event: "The fix goes live for new imports only", key: true,
      body: "Matching on school code is live for new imports. Existing records keep the old match until they are imported again.", quote: "Existing records keep the old match until they are imported again." },
    { id: "o5", source: "gmail", ref: "Delivery labels still print the wrong school", author: "Imogen Tate", role: "Facilities, Oakhaven", at: "2026-12-21T13:47", internal: false, event: "Oakhaven escalates", key: true,
      body: "The labels are still wrong. You told us this was fixed last Monday. I'd like to speak to a manager.\n\nImogen", quote: "The labels are still wrong." },
  ],
};

const brackwater: Case = {
  id: "brackwater",
  platform: "gmail",
  customer: "Brackwater Hotels",
  contact: "Joan Pryce, General manager",
  title: "“This is not what we agreed in October”",
  opened: "2026-12-28T11:30",
  status: "ready",
  short: "Not enough on record to name a cause",
  causeFound: false,
  headline: "There is not enough on record to say what went wrong.",
  cause: [
    { text: "Joan refers to an agreement made in October.", cites: ["b2"] },
    { text: "Nadia spoke with her on 6 October and said a summary would follow. No summary was found.", cites: ["b1"] },
  ],
  unknowns: [
    { question: "What was agreed on the call on 6 October?", ask: "Nadia Ferro", why: "The call has no notes and no summary." },
    { question: "What is Joan unhappy about today?", ask: "Joan Pryce", why: "Her email does not name a problem." },
  ],
  incidents: [],
  promises: [
    { what: "Send a summary of the call", by: "Nadia Ferro", to: "Joan Pryce", due: "7 Oct", state: "no-record", outcome: "No summary in email or on any ticket.", made: "b1", proof: [] },
  ],
  reply: `Hi Joan,

Thank you for writing. You spoke with Nadia on 6 October, and I can't find the written summary she said she would send. That is on us.

I'd like to call you today so I can hear what you were expecting and what you're seeing instead. Which time suits you?

Kind regards,`,
  replyClaims: [{ text: "A summary was promised on 6 October", cites: ["b1"] }],
  leftOut: [],
  searches: [
    { source: "hubspot", query: "Tickets from @brackwater.example.com since 1 Oct", found: 0 },
    { source: "gmail", query: "Emails with @brackwater.example.com since 1 Oct", found: 2 },
    { source: "slack", query: "“Brackwater” in 4 channels", found: 0 },
    { source: "jira", query: "Issues mentioning Brackwater", found: 0 },
  ],
  records: [
    { id: "b1", source: "gmail", ref: "Good to talk today", author: "Nadia Ferro", role: "Account executive", at: "2026-10-06T16:44", internal: false, event: "Sales promises a call summary", key: true,
      body: "Hi Joan,\n\nGood to talk today. I'll send you a summary of what we agreed tomorrow.\n\nNadia", quote: "I'll send you a summary of what we agreed tomorrow." },
    { id: "b2", source: "gmail", ref: "“This is not what we agreed in October”", author: "Joan Pryce", role: "General manager, Brackwater", at: "2026-12-28T11:30", internal: false, event: "Brackwater escalates", key: true,
      body: "This is not what we agreed with your team in October. Someone needs to call me.\n\nJoan Pryce", quote: "This is not what we agreed with your team in October." },
  ],
};

export const CASES: Case[] = [pellworth, brackwater, oakhaven, kestrel, ...MORE_CASES];
export const getCase = (id: string) => CASES.find((c) => c.id.toLowerCase() === id.toLowerCase());

/* Dữ liệu phải tự khớp: câu trích có trong bản gốc, mã trích dẫn có thật, bản ghi theo thứ tự thời gian. */
if (process.env.NODE_ENV !== "production") {
  for (const c of CASES) {
    const ids = new Set(c.records.map((r) => r.id));
    for (const r of c.records) console.assert(r.body.includes(r.quote), `${c.id} ${r.id}: quote not in body`);
    const cites = [...c.cause, ...c.replyClaims, ...(c.inference ? [c.inference] : []), ...(c.conflict?.sides ?? [])].flatMap((x) => x.cites)
      .concat(c.promises.flatMap((p) => [p.made, ...p.proof]));
    for (const id of cites) console.assert(ids.has(id), `${c.id}: unknown record ${id}`);
    console.assert(c.records.every((r, i) => !i || c.records[i - 1].at <= r.at), `${c.id}: records out of order`);
    for (const s of c.searches) console.assert(s.failed || s.found >= c.records.filter((r) => r.source === s.source).length, `${c.id}: ${s.source} found too few`);
  }
}
