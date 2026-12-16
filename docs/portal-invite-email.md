# Portal Welcome Email

**Status:** Template and trigger UI implemented · no mail is actually sent yet
**Owner:** ApexHomes product
**Applies to:** `/admin/projects/[id]/invite`
**Last updated:** 2026-12-09

---

## 1. Where this sits in the flow

```
Contract signed  →  Site verification  →  ★ Welcome email  →  Design design call
                    (report run, build
                     confirmed compliant)
```

A client's portal account exists from the moment the contract is signed. They
are **not told about it** until the site verification clears — if the build
turns out not to be viable, nobody has been handed a portal for a project that
is not going ahead.

**The coordinator decides when to send.** There is no automatic trigger, and
should not be: "site verification is complete" is a human judgement made from a report,
not a database state the portal can observe.

This email does three jobs at once, which is why it is one email and not three:

1. Hands over the portal and explains what it is for
2. Gives the client their sign-in
3. Gets the conceptual design call booked

---

## 2. Sender

| | |
|---|---|
| **From** | the coordinator, by name — `Marcus Rivera <marcus@apexhomes.us>` |
| **Reply-To** | the same address |
| **To** | the client's portal sign-in address |

**It goes out as a person, not as a team.** This email asks the client to
pick a meeting time and set a password, and both are easier to act on when
the name in the From line is the person who will be building their house.
The earlier design sent it from `project@apexhomes.us` with Reply-To set to
the coordinator; that worked, but a shared mailbox in the From line is the
first thing a cautious client checks before clicking a setup link.

Reply-To is kept and set to the same address. It costs nothing and keeps
replies pointed at the human if the From is ever changed back.

**The address must be on the verified domain.** Sending as
`someone@gmail.com` fails SPF and DKIM and lands in spam, so every
coordinator who sends this needs an `@apexhomes.us` mailbox. If a coordinator
has no address on file the code falls back to
`ApexHomes Project Team <project@apexhomes.us>`.

`project@apexhomes.us` should still be a **real, monitored mailbox**. A minority
of clients will mail it directly regardless, and mail to an address that bounces
damages the domain's sending reputation.

---

## 3. What is preset and what is typed

| Field | Source | Why |
|---|---|---|
| Subject | **Preset**, built from the address | It has to carry both jobs of the email every time. A line retyped per send is a line that eventually only mentions one of them. |
| Opening | **Preset** | Names the two jobs in the first three sentences. |
| Call times | Coordinator, 3–5 | Free text, not a date picker: real availability is written with qualifiers ("Tue 10am, or 2pm if that is easier") that a picker cannot express. |
| Client email | Coordinator, prefilled | Prefilled from the project's client record. |
| Password | **Nobody** | No password is ever sent. The email carries a single-use link; the client chooses their own. See §7. |
| Coordinator name + email | Coordinator, prefilled | Defaults to whoever is signed in. Becomes the `Reply-To`. |
| Portal tour | **Preset** | See §4. |

The split is deliberate: the parts that must be *right* are preset, the parts
that must be *current* are typed.

### The placeholders

Every variable in the template, and nothing else. Anything not on this list is
fixed copy and is identical in every send.

| Token | Filled from | Appears |
|---|---|---|
| `{Property Address}` | Project record | Subject, opening line |
| `{Client First Name}` | Project record | Greeting |
| `{Client Email}` | Coordinator, prefilled from the client record | Sign-in block, and the To: address |
| `{Option 1..5 — day, date, time}` | Coordinator, 3–5 of them | Step One |
| `{Coordinator Name}` | Coordinator, defaults to whoever is signed in | Tickets block, Your coordinator |
| `{Coordinator Email}` | Coordinator, defaults to whoever is signed in | Your coordinator, and the Reply-To header |
| `{SETUP_LINK}` | Minted server-side on send | The "Choose your password" button |

Review the template with the placeholders showing rather than a filled-in
sample — with real names in place there is no way to tell fixed copy from a
variable, which is exactly how a hardcoded name reaches a client.


## 4. The preset copy

### Order: the call comes first

The email is laid out as **Step One — book your conceptual design call**, then
**Step Two — your Apex Homes portal**.

The call is the thing with a deadline and the thing that holds up design. The
portal can be explored any time. Putting the portal first would bury the only
request the email actually makes under a block of credentials and an
orientation the client does not need yet.

The booking block says, in bold, **reply to this email** — and the `Reply-To`
header is the coordinator, so that works. It also offers an out: *if none of
them work, reply and say so.* Without that line, a client with no matching slot
has no scripted next move and tends to do nothing.

### The portal tour is an orientation, not a to-do list

An earlier draft listed three things to go and do, under the heading "Worth
doing first". That was wrong for this moment in the build. Site verification
has just cleared; Documents holds a contract, Milestones holds an unscheduled
phase list, and Billing and Tickets are empty. Sending someone to look at
nothing spends the goodwill of a first email.

Step Two is **two layers with a rule between them**: how to get in, then what
is in there. The rule and the "Inside the portal" heading are load-bearing —
without them the areas read as the bottom of the sign-in card and you cannot
tell the section has started talking about the portal at all. That heading is
13px semibold in `#37521E`, deliberately heavier and darker than the 12px
regular `#6C8B3D` used for "Step One" / "Step Two", so it reads as a tier
below Step Two rather than as a third step.

Within that:

- The sign-in box and the coordinator come first. Those are the two things a
  client will reopen this email to find; orientation they read once was
  burying them.
- **Overview, Milestones, Documents and Billing** are linked words and nothing
  more. The names say what they are, and a paragraph on each made the email
  long enough that the part which does need explaining stopped standing out.
  The paths live in `PORTAL_AREAS` in `lib/invite.ts`.
- **Tickets** gets the box, the two sentences and the screenshot.

**No screenshot of Overview.** It showed a sample build — $312,000, 47 per
cent, a November completion. A client opening their first portal email has no
way to know those are not their figures, and the one place you cannot afford
that confusion is the email that introduces their contract. A thin explanation
is a smaller problem than a client who believes their build is 47 per cent
done.

**The Tickets screenshot is captured from an empty project.** It is the Tickets
page of a build with nothing raised yet, which is exactly what the client sees
on the day this email arrives — no invented ticket subjects, no other client's
name, nothing that can be misread as theirs. Regenerate it the same way if the
page changes: open a new project, set its client's password, screenshot
`/tickets` at a 1680px viewport, and draw the two arrows into the empty bands
(the gutter left of the first card, and the tab row's right half).

**The explanation is HTML text, not part of the screenshot.** Gmail and Outlook
block remote images by default for unknown senders. If the only copy of the
guide were inside the image, a blocked image would delete the entire section.
The screenshot shows where to click; the text says what it is for, and the
direct `/tickets/new` URL sits underneath so a blocked image costs nothing.

It is served from the portal itself at `/email/raise-a-ticket.png` (165 KB,
palette-quantised PNG — flat UI compresses better that way than JPEG, and JPEG
rings badly around the red arrows). Move it to the WordPress uploads folder
alongside the other email assets if you would rather keep all of them in one
place.

### One line to leave alone

> Raise one for a question, something that needs fixing, a follow-up, or a
> change you are considering. [Coordinator] replies to your own email inbox
> within 24–36 hours.

The four reasons are the whole of it, and they are all things only we can
answer. Earlier drafts offered "a document you cannot find" and "a question
about the schedule" — both invite a ticket for something the client can read
off Documents or Milestones themselves. The portal's own *Before you raise
one* panel exists to send those the other way; the email must not contradict
it.

There is no "why not just email?" paragraph any more. It is a rule, and
arguing for a rule in a welcome email reads as apologising for it.

This sentence is load-bearing for the whole ticket model (`docs/tickets-prd.md`).
Delete it as wordy and clients will default to emailing the coordinator
directly, and the ticket queue will quietly empty.


## 5. The trigger

**Entry point: the staff console, on the project.**
`/admin/projects/[id]` → **Portal access** card.

The card is the gate, and shows one of two states:

| State | Shows |
|---|---|
| **Pending** | "{Name} has an account but has not been told about it." → **Send welcome email** |
| **Active** | Who it went to, when, by whom, how many slots were offered, and the reply address → **Send again** |

This lives on the project page rather than a separate "Emails" section because
that is where the coordinator already is when they finish the site
review. A separate section is one more thing to remember to visit.

The compose screen (`/admin/projects/[id]/invite`) carries the form on the left
and **a live preview of the actual email on the right**, rendered in an iframe
from the same function that produces what gets sent. The coordinator sees what
the client sees, including their own typing, before anything goes out. Sending
is two-click: the button changes to *"Confirm — send to {address}"*.

### Data recorded

`PortalInvite`, one per project — subject, login email, coordinator name and
email, the slots offered, sent-at, sent-by, and the id of the setup token the
email carried. **No password is stored**, because none is ever chosen on the
client's behalf.

Re-sending replaces the record rather than stacking, since the question being
answered is "has this client been let in?", not "how many emails have we
sent?". It also expires any link still outstanding, so only the newest email
works.

The card reports the link's state, which is the question a coordinator actually
has a week later — *did they ever get in?*

| Card says | Means |
|---|---|
| Not sent | The client has an account and has not been told |
| Link sent | Email is out, password not chosen yet |
| Signed in | Password set, with the timestamp |
| Link expired | 24 hours passed unused — send again |

---

## 6. How to actually send it

Nothing leaves the machine today. `sendPortalInvite` in `app/actions.ts`
records the invite and stops. `renderInvite()` already returns a complete,
provider-shaped payload — `{ from, to, replyTo, subject, html, text }`.

### Recommended: Resend

The simplest option for this stack by some distance, and the reasoning is not
subtle — it is built for transactional mail from a Next.js app on Vercel.

**Setup, once:**

1. Add `apexhomes.us` as a domain in Resend.
2. Add the DNS records it gives you — a DKIM record and an SPF record. Resend
   puts the Return-Path on a subdomain (`send.apexhomes.us`) by default, so
   **this does not touch the SPF record of your existing Google Workspace
   mail** and cannot break day-to-day email. The visible From is the
   coordinator's own `@apexhomes.us` address, which the same domain
   authentication covers.
3. Add a DMARC record if `apexhomes.us` does not have one. Start at `p=none`.
4. Put `RESEND_API_KEY` in Vercel's environment variables.

**The code change, in full:**

```ts
import { Resend } from "resend";
import { renderInvite } from "@/lib/invite";

const resend = new Resend(process.env.RESEND_API_KEY);

// inside sendPortalInvite, after validation:
const mail = renderInvite({ ...input, clientName, address });
await resend.emails.send({
  from: mail.from,
  to: mail.to,
  replyTo: mail.replyTo,
  subject: mail.subject,
  html: mail.html,
  text: mail.text,
});
```

That is the whole integration. Record the invite **after** the send resolves, so
a failed send does not leave the card reading "Active" for an email that never
arrived.

### The alternatives, and why not

| Option | Verdict |
|---|---|
| **Postmark** | Also good, arguably better deliverability reputation for transactional mail. Pricier, no free tier worth the name. Pick it if deliverability becomes a measured problem |
| **Google Workspace SMTP** (nodemailer) | No new vendor, but: app passwords to manage, ~2,000/day cap, worse deliverability from a shared pool, no delivery or open tracking, and SMTP from a serverless function is awkward (cold starts, connection reuse) |
| **Send by hand from Gmail** | Zero engineering, and genuinely fine for the first handful. But the portal keeps no record, the coordinator copy-pastes by hand, there is no setup link to mint, and there is no audit of who was invited when |

If the answer needs to be "nothing new this quarter", **send by hand from Gmail
and still fill in the compose screen** — the record and the preview are worth
having even when the sending is manual. Copy the preview, paste, send.

---

## 7. The password: a link, not a credential

**No password is ever sent.** The email carries a button to a single-use link,
and the client chooses their own password on the portal.

This was a deliberate change from an earlier draft that emailed a temporary
password. Email is stored unencrypted on machines nobody here controls, and a
password sitting in a mailbox stays usable from the moment it is sent until the
client first signs in — a window that can be an hour or a fortnight. A link
that expires closes it.

### How it works

| Step | Where |
|---|---|
| Coordinator sends | `sendPortalInvite` mints the token server-side. It exists in the clear exactly once, on its way into the email. |
| Token stored | `PortalSetupToken` — random, URL-safe, `expiresAt` 24 hours out. |
| Client opens the link | `readSetupToken` **reads without consuming**. |
| Client picks a password | `usePortalSetupToken` sets it, stamps `usedAt`, and signs them in. |
| Re-send | Any outstanding token for that client is expired on the spot. |

### The one detail worth not undoing

**The token is burned when a password is set, never on first visit of the
page.** Corporate mail security gateways follow links in incoming mail to scan
them. A token consumed on first GET would be dead before the client ever
clicked it — and the failure would look like the client's fault.

If you ever add a confirmation step or an analytics redirect in front of
`/set-password`, keep that read-only too.

### What the client sees when it does not work

Three distinct messages, because "it didn't work" is not actionable:

- **Used** — "Your password is already set. Sign in with it below."
- **Expired** — says how long links last, and to reply for a new one.
- **Unknown** — suggests the link was copied incompletely.

### Still true

`SETUP_LINK_HOURS` lives in `lib/invite.ts` and is both quoted in the email and
enforced by the store, so the number the client reads cannot drift from the one
the server applies.

The window is a judgement call, not a constraint: 24 hours is conventional, but
a client who opens post once a week will need a re-send. Lengthen it if that
turns out to be the common case.


## 8. Not built yet

- **Nothing is actually sent.** `sendPortalInvite` records the invite and mints
  the token, then returns the URL. Wiring Resend is the one call in §6.
- **The setup link is shown in the staff console.** A demo affordance, clearly
  labelled, because with no email there is no other way to walk the client's
  side. **Remove it when Resend is wired** — a live setup link visible to staff
  is a way for staff to take over a client's account.
- **No delivery state.** Sent, bounced, opened — the card reports on the link,
  not on the email.
- **No audit trail beyond one row.** Re-sending replaces rather than appends.
- **No reminder** when a client does not reply to the booking request.
- **No rate limit** on `/set-password`. Tokens are 128-bit random so guessing is
  not the worry, but a real deployment should throttle anyway.


## 9. Open questions

Moved to [questions-for-operations.md](questions-for-operations.md) — §3.2 for
the sending address, §4.2 and §4.3 for who may send and re-send.

Settled here already: the email carries a set-password link, never a password
(§7).
