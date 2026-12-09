# The portal email program — initial draft

What the portal sends a client, and what fires it. This is a first pass for the
operations team to mark up: where they already have a staged template or a
sample, that wins over anything drafted here.

The welcome email is already built (`lib/invite.ts`, `docs/portal-invite-email.md`).
Everything else below is unbuilt.

---

## 1. First: the schedule in the portal is not the schedule in the contract

The seed data in `lib/mock-data.ts` carries a placeholder draw schedule that
pre-dates the signed contract. It does not match.

| | Portal today | Signed contract |
|---|---|---|
| | Contract Signed 10% | Contract Execution $1,000 flat |
| | Permit Submission 15% | Design Confirmation Letter 2.5% |
| | Foundation 20% | Permit Application Submitted 2.5% |
| | Framing 20% | Permit Approved 5% |
| | Rough MEP 20% | Construction Mobilization 10% |
| | Certificate of Occupancy 15% | Framing Inspection Approved 25% |
| | | MEP Inspection Approved 25% |
| | | Interior Finishing Substantially Complete 25% |
| | | All Building Inspections Approved 5% |

Both total 100%, and that is the only thing they agree on.

**The difference that matters is not the numbers.** The contract attaches money
to an *approval event*. The portal attaches it to a *work phase*. Those are
different moments:

> Contract: **Building Inspection – Framing Approved** — 25%
> Portal: **Framing** — 20%

Framing being finished and the City signing off on framing can be weeks apart.
An invoice wired to "Framing complete" goes out weeks early and is not owed yet
under the contract. That is a demand for ~25% of the contract value that the
client is entitled to refuse, in writing, from us.

So before any invoice email can be built, the portal's milestone list has to
carry the contract's events. Concretely, these are missing as milestones:

- **Site Verification** — which is the trigger for the welcome email we already
  wrote. The email says site verification is complete; there is no phase in the
  portal that says so.
- **Building Inspection – Framing Approved**
- **Building Inspection – MEP Approved**
- **All Building Inspections Approved**

And the money has to move off the work phases onto those events.

### Proposed mapping

The contract groups work items (no %) with a trigger event (the %). The portal
should keep both, because the work item is what the client sees progress on and
the event is what bills.

| Contract | Work phases (progress only) | Draw event (bills) | % |
|---|---|---|---|
| 1st | Contract Execution | — | $1,000 flat |
| 1st | Site Verification | — | — |
| 2nd | Conceptual Design | Design Confirmation Letter issued | 2.5% |
| 3rd | Design Package Preparation | Permit Application submitted | 2.5% |
| 4th | Building Permit Services | City Permit Approved | 5% |
| 5th | Pre-Construction | Construction Mobilization ready | 10% |
| 6th | Foundation, Framing | Framing Inspection Approved | 25% |
| 7th | MEP Rough-In | MEP Inspection Approved | 25% |
| 8th | Interior Finishing | Interior Finishing Substantially Complete | 25% |
| 9th | Project Completion | All Building Inspections Approved | 5% |

Cumulative: 2.5 / 5 / 10 / 20 / 45 / 70 / 95 / 100.

**80% of the contract bills during construction, in three consecutive 25%
draws.** On a $284,000 job that is three invoices of ~$71,000 with weeks
between them. That shapes the whole program — see A4 below.

---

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
