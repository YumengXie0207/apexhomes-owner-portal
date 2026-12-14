# The portal email program — initial draft

What the portal sends a client, and what fires it. This is a first pass for the
operations team to mark up: where they already have a staged template or a
sample, that wins over anything drafted here.

The welcome email is already built (`lib/invite.ts`, `docs/portal-invite-email.md`).
Everything else below is unbuilt.

---

## 1. Billing now carries the contract; milestones do not

The draw schedule used to be *derived* from the milestone list — each phase
carried a `drawPercent` and the payments were generated from those. One list
was answering two questions, and it could not answer both.

It has been separated (`lib/billing-schedule.ts`):

- **Milestones** are progress. The delivery team will almost certainly want
  them finer-grained than the contract, and they are free to be. They carry no
  money at all now.
- **Draws** are money, fixed by the contract, in the contract's own wording.

That matters beyond tidiness, because the two lists disagree about *when*:

> Contract: **Building Inspection — Framing Approved** — 25%
> Milestone: **Framing**

Framing being finished and the City signing off on it can be weeks apart. The
old wiring hung the 25% on the work phase, so an invoice built from it would
have gone out weeks before the contract released the money — a demand for a
quarter of the contract value that the client could refuse in writing.

The nine draws, in contract order: contract execution ($1,000 flat), then
2.5 / 2.5 / 5 / 10 / 25 / 25 / 25 / 5 per cent. Cumulative: 2.5 / 5 / 10 / 20 /
45 / 70 / 95 / 100.

**80% of the contract bills during construction, in three consecutive 25%
draws.** On a $284,000 job that is three invoices of ~$71,000 with weeks
between them. That shapes the whole program — see A4 below.

### A draw has no due date until it is invoiced

Draw events are inspections and approvals. Nobody can promise a date for them,
so `Payment.dueDate` is optional and a new project's draws carry none. Billing
shows them as "—", and Pending Actions does not chase an undated draw, because
asking a client to pay before the triggering event is the same mistake as
invoicing before it.

Staff type it on the project page, in the box beside each draw. What that date
should be is question 2 below, and it is the one answer the whole of Track A
waits on.

The same applies to milestones. Delivery dates here are not predictable, so no
date is ever derived from a status change: each phase has its own box, holding
a forecast while it is upcoming and the real date once it has started or
finished. Marking a phase complete does not stamp today's date on it — the
person who knows when it actually happened types it.

### Change orders are a schedule of their own

**Assumed, not confirmed — see question 9.** A project has the contract's draw
schedule and, separately, one schedule per change order. They are kept apart
everywhere: two sections on the client's Billing page, two blocks on the staff
project page, each with its own total.

They have to be. Every schedule numbers its draws from 1, so a merged list
shows two rows called Draw 1 with nothing to tell them apart — and the two are
not the same kind of money. The contract draws are the schedule the client
signed. A change order is work they added afterwards, quoted and approved on
its own, and a client reading one blended total sees a contract that appears to
have changed size.

This also decides the emails: a change order invoice is A6, not A1, and it says
which change order it belongs to in the subject line.

### The nine draws are the nine milestone emails

Checked against the operations team's own *Milestone Achieved Template*
(Lark wiki, `K9ogwdo8liW7fzkn3D4lrDHDgl3`). All nine match, in order, with only
wording differences:

| # | Contract / portal | Template |
|---|---|---|
| 1 | Apex Homes Contract Execution | Contract Execution |
| 2 | Apex Homes Design Confirmation Letter Issuance | Design Confirmation Letter Issued |
| 3 | Submission of Building Permit Application | Submission of Building Permit Application |
| 4 | City Official Building Permit Approved | City Official Building Permit Approved |
| 5 | Construction Mobilization — Pre-Construction Ready | Construction Mobilization, Pre-Construction Ready |
| 6 | Building Inspection — Framing Approved | Building Inspection, Framing Approved |
| 7 | Building Inspection — MEP Approved | Building Inspection, MEP Approved |
| 8 | Interior Finishing Substantially Complete | Interior Finishing Substantially Complete |
| 9 | All Building Inspections Approved | Project Completion, All Building Inspections Approved |

So the staged templates become B1, and the two-track split above is not a
design choice — the team already works this way. Five of the nine say, in so
many words, that the invoice is a separate message: *"Our Billing Team will
send you the invoice for this milestone shortly."* The progress email never
carries the money.

Four of them say nothing about an invoice at all: 1, 3, 5 and 9 — and three of
those carry a draw (2.5%, 10% and 5%). That is question 10.

The templates also settle numbers the drafts above had to guess: the City's
first review round runs about 21 business days (M3), the design package takes
4–5 weeks (M2), and construction prep takes 2–3 weeks (M5).

## 2. Two tracks that never mix

**Money** — invoice, receipt, reminder. One action, no narrative.
**Progress** — what happened, what is next. No action, no amount.

An invoice that opens with "great news, framing is done!" is a worse invoice
*and* a worse update: the client reads the good news and files the email, and
the $71,000 goes unpaid for a week.

The contract already gives us the split for free. "Framing" is work with no
percentage; "Building Inspection – Framing Approved" carries the 25%. So:

- Work phase completes → **progress email**, no money mentioned.
- Approval event clears → **invoice**, one line stating the verified event as
  the basis for the charge.

---

## 3. The email catalogue

### Track A — Money

**A1 · Invoice due**
Fires when a draw event milestone is marked complete.
Must carry: the verified event and its date, the amount, the percentage, what
it covers, the due date, how to pay, a link to Billing. Nothing else.

**A2 · Payment received**
Fires when a payment is recorded. Immediate, short. A client who has just
wired $71,000 wants confirmation the same day, and a receipt is cheaper than
the phone call that replaces it.

**A3 · Payment overdue**
Fires on a schedule past the due date. First one automatic and neutral. Later
ones human-sent — by then it is a conversation, not a reminder.

**A4 · Draw forecast**
Fires when a phase that ends in a ≥25% draw *starts*. Not an invoice: a
heads-up with the expected amount and the event that will trigger it.

> Framing is underway. When the City approves the framing inspection, the next
> draw of $71,000 (25%) falls due. We will send the invoice then.

Three ~$71,000 invoices land back to back in this contract. People move that
kind of money from accounts that need notice, or draw it from a construction
loan that needs paperwork. One forecast email prevents more late payment than
any number of reminders after the fact.

**A5 · Change order quote — needs approval**
Unscheduled. The contract bills additional design revisions at $200/hour
beyond two rounds, and says major changes "require mutual agreement and may
incur additional charges." That is an invoice trigger with no milestone behind
it.

Nothing is ever invoiced that was not quoted and accepted first. A surprise
line item is the single most likely cause of a disputed invoice, and it is
entirely avoidable.

**A6 · Change order invoice**
Fires on acceptance of A5. Same shape as A1.

### Track B — Progress

**B1 · Phase complete**
Fires when a work phase is marked complete. Two or three sentences: what is
done, what is next, no date we cannot keep.

**B2 · Now waiting on the City**
Fires once, at permit submission. Sets the expectation and then stops.

Permit review is the longest silence in the project and the one we control
least. The instinct is to send regular "still waiting" updates; that is worse
than silence, because an email that repeatedly says nothing has happened trains
the client to stop opening them. Say once how long it typically takes, say
nothing is needed from them, and point at the portal for status.

**B3 · Taking longer than expected**
Fires only if a phase passes the window quoted in B2. This one is a real event
and deserves a real email — what is holding it up, what we are doing, what it
means for the schedule.

### Track C — Action required

**C1 · Design confirmation needed** — conceptual design delivered, client must
confirm before the Design Confirmation Letter issues (which bills 2.5%).
**C2 · Selection needed** — finishes, fixtures, anything with a deadline that
holds up the schedule.
**C3 · Signature needed** — change orders, documents.

All three should also appear in Pending Actions in the portal, and the email
should be the thin notification, not the content.

### Track D — Lifecycle

**D1 · Welcome + book the design call** — built. Fires when Site Verification
completes.
**D2 · Call confirmed** — fires when a slot is agreed. Date, time, who is on
it, what to have ready.
**D3 · Project complete** — fires at All Building Inspections Approved,
alongside the final 5% invoice. Warranty terms, where documents live, how to
reach us afterwards.

---

## 4. The timeline

| When | Email | Track | Auto? |
|---|---|---|---|
| Contract executed | *(see question 1 below)* | A | — |
| Site Verification complete | D1 Welcome + book design call | D | Manual |
| Call slot agreed | D2 Call confirmed | D | Auto |
| Conceptual Design delivered | C1 Confirm the design | C | Auto |
| Design Confirmation Letter issued | **A1 Invoice — 2.5%** | A | Drafted, released |
| Design Package prepared | B1 Phase complete | B | Auto |
| Permit Application submitted | **A1 Invoice — 2.5%** + B2 Waiting on the City | A+B | Drafted, released |
| *(if review exceeds the window)* | B3 Taking longer | B | Manual |
| City Permit Approved | **A1 Invoice — 5%** | A | Drafted, released |
| Pre-construction starts | B1 Phase complete | B | Auto |
| Construction Mobilization ready | **A1 Invoice — 10%** | A | Drafted, released |
| Foundation complete | B1 Phase complete | B | Auto |
| Framing starts | **A4 Forecast — 25% coming** | A | Auto |
| Framing complete | B1 Phase complete | B | Auto |
| **Framing Inspection Approved** | **A1 Invoice — 25%** | A | Drafted, released |
| MEP rough-in starts | **A4 Forecast — 25% coming** | A | Auto |
| MEP rough-in complete | B1 Phase complete | B | Auto |
| **MEP Inspection Approved** | **A1 Invoice — 25%** | A | Drafted, released |
| Interior finishing starts | **A4 Forecast — 25% coming** | A | Auto |
| **Interior Finishing Substantially Complete** | **A1 Invoice — 25%** | A | Drafted, released |
| **All Building Inspections Approved** | **A1 Invoice — 5%** + D3 Complete | A+D | Drafted, released |
| Any payment recorded | A2 Receipt | A | Auto |
| Any invoice past due | A3 Overdue | A | First auto, rest manual |
| Any change requested | A5 Quote → A6 Invoice | A | Manual |

Roughly **30 emails over a 9–12 month build**, about one every ten days. Worth
holding that number in mind: it is the budget. Anything added to the program
has to be worth more than the attention it takes from the eight invoices.

---

## 5. Rules for all of them

**Invoices are drafted automatically and released by a person.** Every other
email can fire on its own. The difference is reversibility: a progress email
sent on a mis-clicked status is an embarrassment, an invoice sent on one is a
demand for money that is not owed, and you cannot unsend it.

**Every email states the verified event, with its date.** "The City approved
the framing inspection on 14 March" is the basis for the charge and the
client's proof. "Framing is done!" is neither.

**No dates we do not control.** Permit approval and inspections belong to the
City. Ranges and "we will tell you the moment it moves," never a promised date.

**Reply-to is the coordinator, not a no-reply address.** The welcome email
already works this way. A no-reply address on an invoice means a client with a
question has nowhere to go but the phone.

### Payment instructions do not go in the email body

Bank details in an emailed invoice are the standard construction wire-fraud
attack: the thread is watched, a near-identical invoice arrives with altered
account numbers, and the client wires six figures to someone else. It happens
constantly in residential construction, and the money does not come back.

So:

- Payment instructions live in **Billing, behind login**. The email links to
  them.
- Every invoice email carries a fixed line: **we will never email you changed
  bank details, and any email that does is not from us — call your coordinator
  on the number in the portal before sending anything.**
- Bank details are never changed over email internally either.

This costs one extra click and removes the only failure in the whole program
that is measured in tens of thousands of dollars.

### The invoice PDF *is* attached

This runs against the decision not to attach the portal guide, so the reason
matters. The guide is explanatory content that only has to be read, and the
welcome email is the client's only way into their account, so it cannot afford
a deliverability hit. An invoice is different: it is an expected document the
client will file, forward to an accountant, or hand to a construction lender
for a draw request. A link alone makes them log in and export it before they
can do their job.

Attached **and** in Billing. The portal copy is the authoritative one.

---

## 6. For the operations team

Where a template already exists, it replaces the draft. Where these questions
have answers, they change the design above.

1. **The $1,000 at contract execution** — is it collected at signing, outside
   the portal? If so the portal never invoices it and the Billing page should
   still show it as received, or the client's first view of Billing will not
   reconcile with what they paid.
2. **Payment terms.** The contract table carries no due dates. Net 7? Net 14?
   Due on receipt? Everything in Track A depends on this.
3. **Late payment.** Is there a late fee, and is there a stop-work right? If
   work stops at some point, the client has to have been told before it
   happens, which makes it an A3 question.
4. **Who receives the emails.** One client account per project today. Couples
   buying an ADU are usually two people, and lender-financed builds often need
   the lender copied on draw invoices. Does an invoice need a CC list?
5. **The invoice itself.** Does accounting already issue these from QuickBooks
   or similar? If so the portal should link to that invoice rather than mint a
   second number for the same money.
6. **Permit review window.** What range should B2 quote for the cities we build
   in most? A real range beats "several weeks," and B3 needs a threshold.
7. **Inspection results.** Inspections fail. If a framing inspection is not
   approved on the first visit, what does the client hear, and when? This is
   not in the contract table but it is on the critical path of a 25% draw.
8. **Existing templates.** Anything already staged for invoices, receipts or
   overdue notices — those come with wording that has survived real clients,
   and they should drive the copy rather than the other way round.
9. **Change orders vs the contract schedule.** The portal currently treats them
   as two separate schedules, shown apart on both the client and staff pages,
   and never adds them into one contract figure. Is that how the business
   treats them? Specifically: does a change order get invoiced on its own, or
   is it folded into the next contract draw? Is it paid on its own terms? And
   does the client sign something per change order before it is billed? The
   answer decides whether the separation stands or the two merge.
10. **Four milestones with a draw but no invoice line.** Milestones 3, 5 and 9
   carry 2.5%, 10% and 5% in the contract, but their templates never mention an
   Apex invoice — unlike 2, 4, 6, 7 and 8, which all do. Milestone 1 mentions
   none either, which fits the theory that the $1,000 is collected at signing.
   Is the template incomplete, or are those draws billed another way?
11. **"Milestone" means two different things.** The templates number nine
   milestones; the portal's Milestones page lists sixteen construction phases.
   A client who reads "Milestone 6 complete" and opens the portal finds Framing
   sitting at phase 8. One of the two has to be renamed, or the portal has to
   show both numbers.
12. **City fees in the email body.** Milestone 4's template puts the City's
   payment instructions in the message. The rule in section 5 keeps payment
   instructions out of emails, but that rule is about Apex's own bank details.
   Confirm that City fees are the standing exception.
