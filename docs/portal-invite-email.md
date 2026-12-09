# Portal Welcome Email

**Status:** Template and trigger UI implemented · no mail is actually sent yet
**Owner:** ApexHomes product
**Applies to:** `/admin/projects/[id]/invite`
**Last updated:** 2026-12-09

---

## 1. Where this sits in the flow

```
Contract signed  →  Feasibility review  →  ★ Welcome email  →  Design kickoff
                    (report run, build
                     confirmed compliant)
```

A client's portal account exists from the moment the contract is signed. They
are **not told about it** until the feasibility review clears — if the build
turns out not to be viable, nobody has been handed a portal for a project that
is not going ahead.

**The coordinator decides when to send.** There is no automatic trigger, and
should not be: "feasibility cleared" is a human judgement made from a report,
not a database state the portal can observe.

This email does three jobs at once, which is why it is one email and not three:

1. Hands over the portal and explains what it is for
2. Gives the client their sign-in
3. Gets the design kickoff booked

---

## 2. Sender

| | |
|---|---|
| **From** | `ApexHomes Project Team <project@apexhomes.us>` |
| **Reply-To** | the coordinator's own address, typed per send |
| **To** | the client's portal sign-in address |

**Reply-To matters more than it looks.** The body prints the coordinator's
email, but most clients will just hit Reply. Setting Reply-To means that lands
with the right person instead of a shared mailbox nobody owns.

`project@apexhomes.us` should still be a **real, monitored mailbox**. A minority
of clients will mail it directly regardless, and mail to an address that bounces
damages the domain's sending reputation.

---

## 3. What is preset and what is typed

| Field | Source | Notes |
|---|---|---|
| Subject | **Coordinator** | Pre-filled with a sensible default, editable |
| Client's first name | System | From the project record |
| Property address | System | From the project record |
| Portal walkthrough prose | **Preset** | Identical for every client — §4 |
| Sign-in email | **Coordinator** | Pre-filled from the client's account |
| Temporary password | **Coordinator** | Generator provided — §7 |
| Coordinator name & email | **Coordinator** | Pre-filled from their own account |
| Kickoff times (3–5) | **Coordinator** | Free text, written as the client should read them |

The walkthrough is preset deliberately: it is the part that has to be *right*,
not the part that has to be *personal*. Getting it right once beats every
coordinator rewriting it.

Kickoff times are free text rather than a date picker, because they are often
qualified in ways a picker cannot express — "Tue 16 Dec, 10:00 AM PT (or 2pm if
that is easier)". If this turns out to generate scheduling errors, a picker that
emits formatted strings is the fix.

---

## 4. The preset copy

Rendered by `lib/invite.ts`. Both an HTML and a plain-text version are produced
from the same inputs; every client gets both, and their mail client picks.

> **Hi {first name},**
>
> Your feasibility review is complete and your ADU at **{address}** is cleared
> to proceed. We are ready to start design.
>
> Two things to get you going.
>
> ---
>
> **STEP ONE — Your Owner Portal**
>
> Everything about your build in one place: your milestones and dates, every
> document and permit, your payment schedule, and anything you raise with us.
>
> > **Sign in**
> > Address · {portal URL}
> > Email · {login email}
> > Password · {temporary password}
> >
> > Please change your password after signing in for the first time, under
> > **Account Settings**.
>
> **Worth doing first**
>
> - **Open Documents** — Your contract and signed plans are already filed there.
> - **Open Milestones** — Your full schedule, from design through to handoff.
> - **Note how to reach us** — Anything you need from us goes through Tickets in
>   the portal, so it gets assigned and tracked. Your coordinator replies by
>   email within 24–36 hours.
>
> ---
>
> **STEP TWO — Your design kickoff**
>
> This is where we turn your scope into drawings. Allow about 90 minutes.
> Reply to this email with whichever of these suits you.
>
> - {slot 1}
> - {slot 2}
> - {slot 3}
>
> If none of them work, say so and we will find another time.
>
> ---
>
> **Your coordinator**
>
> **{coordinator name}** is your point of contact from here.
> {coordinator email}
>
> Replying to this email reaches them directly.

The third bullet is doing real work: it sets the expectation that **Tickets is
the channel and email is the reply**, which is the model `docs/tickets-prd.md`
depends on. If that line is cut, clients will default to emailing the
coordinator for everything and tickets will stay empty.

---

## 5. The trigger

**Entry point: the staff console, on the project.**
`/admin/projects/[id]` → **Portal access** card.

The card is the gate, and shows one of two states:

| State | Shows |
|---|---|
| **Pending** | "{Name} has an account but has not been told about it." → **Send welcome email** |
| **Active** | Who it went to, when, by whom, how many slots were offered, and the reply address → **Send again** |

This lives on the project page rather than a separate "Emails" section because
that is where the coordinator already is when they finish the feasibility
review. A separate section is one more thing to remember to visit.

The compose screen (`/admin/projects/[id]/invite`) carries the form on the left
and **a live preview of the actual email on the right**, rendered in an iframe
from the same function that produces what gets sent. The coordinator sees what
the client sees, including their own typing, before anything goes out. Sending
is two-click: the button changes to *"Confirm — send to {address}"*.

### Data recorded

`PortalInvite`, one per project — subject, login email, temporary password,
coordinator name and email, the slots offered, sent-at, sent-by. Re-sending
replaces the record rather than stacking, since the question being answered is
"has this client been let in?", not "how many emails have we sent?".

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
   mail** and cannot break day-to-day email. The visible From stays
   `project@apexhomes.us`.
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
| **Send by hand from Gmail** | Zero engineering, and genuinely fine for the first handful. But the portal keeps no record, the coordinator copy-pastes credentials by hand (the single likeliest source of a wrong password), and there is no audit of who was invited when |

If the answer needs to be "nothing new this quarter", **send by hand from Gmail
and still fill in the compose screen** — the record and the preview are worth
having even when the sending is manual. Copy the preview, paste, send.

---

## 7. The password, and the better pattern

**The email currently carries a temporary password in plain text. This is worth
changing before real clients receive it.**

Why it is a problem:

- Email is not encrypted end to end, and passes through servers you do not own
- It sits in the client's inbox indefinitely, and in any backup of it
- A client's email being compromised two years from now compromises their portal
- It teaches clients that credentials arriving by email are normal, which is
  precisely the habit phishing relies on

### The alternative

Send a **single-use set-password link** instead:

1. On send, generate a signed token tied to the user id, expiring in 7 days
2. The email carries `{PORTAL_URL}/set-password?token=…` and a button, not a
   password
3. The client sets their own password; the token is consumed
4. Expired or already-used links offer "send me a new one"

**What changes:** the password field and its generator come out of the compose
form, one route goes in, and the sign-in block of the template swaps a password
line for a button. The coordinator's job gets *shorter* — one less field — and
nothing else in §5 moves.

**What it also fixes:** the stored `PortalInvite.loginPassword`. Right now the
record keeps the password so the card can show what was sent; with a link there
is nothing sensitive to keep.

Until that is built, the mitigation is what the template already does: ask the
client to change the password on first sign-in, and generate one that is random
rather than patterned.

---

## 8. Not built yet

| Gap | Note |
|---|---|
| **Actual sending** | §6 |
| **Account provisioning** | The portal has no real auth — accounts are seed data. Production needs a real "create account at contract signature" step for this flow to be meaningful |
| **Set-password link** | §7 |
| **Delivery tracking** | No record of bounce, delivery or open. Resend webhooks would give the card a "delivered" state, which is the difference between "we sent it" and "they got it" |
| **Slot booking** | Clients reply in prose and a human reads it. A booking link is the obvious upgrade, and the obvious scope creep |
| **Reminders** | Nothing chases a client who never signs in |

---

## 9. Open questions

1. **Does `project@apexhomes.us` exist and is it monitored?** Required either
   way — see §2.
2. **Set-password link, or keep the temporary password?** §7.
3. **Should re-sending be allowed freely**, or warn harder? Today it warns and
   replaces the record.
4. **Who sends it when the coordinator is away** — is this a PM-only action, or
   can any admin send on their behalf? Currently any staff member can.
