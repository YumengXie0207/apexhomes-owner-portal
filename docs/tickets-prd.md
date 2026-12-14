# Tickets — Product Requirements

**Status:** Prototype implemented · categories pending Operations sign-off
([questions-for-operations.md](questions-for-operations.md) §4.1)
**Owner:** ApexHomes product
**Applies to:** ApexHomes Owner Portal, `/tickets` (owner) and `/admin/tickets` (staff)
**Last updated:** 2026-12-08

---

## 1. Why this exists

The portal previously had a **Messages** section: a chat window between the owner
and their project manager.

Chat made contact nearly free. Owners sent a message for anything, however
small, and every one of those messages became triage work for a PM — read it,
judge whether it matters, decide who owns it, remember to follow up. Nothing
about a chat thread records *what was decided* or *who is handling it*, so that
work had to be redone every time someone new looked at the thread.

**Tickets raise the cost of making contact, on purpose, and in exchange give
every contact a category, an owner, a status and a record.**

This is not a chat replacement with extra fields. The two differences that
matter are:

1. **Raising a ticket takes a short form**, which is enough friction to stop
   "quick question?" traffic without blocking anything real.
2. **The owner cannot reply inside the portal.** See §7.

### Non-goal

Reducing contact to zero. A ticket is not only a defect report — "when does
drywall start?" is a legitimate ticket. If owners have nowhere to ask that, they
will go back to phoning and emailing the PM directly, which is the problem we
started with. The categories and copy are tuned to *route* that traffic, not
suppress it.

---

## 2. Scope

**In scope**

- Owner raises, views and escalates tickets
- Staff triage: assign, set status, append to the work log
- Build-stage attribution, derived automatically
- A first-response commitment, stated to the owner

**Out of scope (deliberately)**

| Not building | Why |
|---|---|
| Owner replies inside a ticket | §7 — conversation belongs in email |
| In-portal notifications | Email is the notification channel |
| Ticket reassignment history / audit trail | Not needed before Operations defines routing |
| Multi-project ticket views | One build per owner today |
| SLA breach alerting | Needs the real routing rules first |

**Not yet decided — blocking nothing, but will change copy**

- The final category list is owned by Operations. The five below are a
  structural proposal, not a sign-off. See §5.1.
- Routing rules — which category reaches which team automatically.

---

## 3. Roles and permissions

| Action | Owner (`CUSTOMER`) | PM (`PROJECT_MANAGER`) | Admin (`ADMIN`) |
|---|---|---|---|
| Raise a ticket | ✅ | — | — |
| View own tickets | ✅ | ✅ | ✅ |
| Mark urgent | ✅ | ✅ | ✅ |
| Assign | — | ✅ | ✅ |
| Change status | — | ✅ | ✅ |
| Append to work log | **—** | ✅ | ✅ |

The owner write-path is exactly two actions: **create** and **escalate**.
Everything else they do is reading.

Enforcement is server-side, in the server actions (`app/actions.ts`):
`addTicketUpdate`, `assignTicket` and `setTicketStatus` all call `requireStaff()`
and throw for a customer session. Hiding the UI is not the control.

---

## 4. Routes

| Route | Who | What |
|---|---|---|
| `/tickets` | Owner | History + response-time overview + filters |
| `/tickets/new` | Owner | The raise form |
| `/tickets/[id]` | Owner | One ticket, read-only apart from escalation |
| `/admin/tickets` | Staff | Queue, filtered Open / Unassigned / All |
| `/admin/tickets/[id]` | Staff | One ticket + triage controls |
| `/messages` | Owner | 301 → `/tickets` (legacy links) |

---

## 5. Data model

### 5.1 `Ticket`

| Field | Type | Set by | Notes |
|---|---|---|---|
| `id` | string | system | `tkt-<number>` |
| `number` | int | system | Human reference, shown as `#104`. Monotonic, starts at 101 |
| `subject` | string | owner | One line. Max 120 chars. Required |
| `details` | string | owner | Free text. Required |
| `category` | enum | owner | See below. Required |
| `stage` | enum | **system** | Derived — §6. Never submitted by the client |
| `milestoneName` | string | **system** | Snapshot of the milestone at raise time |
| `priority` | `NORMAL` \| `URGENT` | owner | Owner sets at raise or escalates later |
| `status` | enum | system / staff | §8 |
| `entryOk` | bool | owner | May crew enter with the owner absent |
| `photos` | `TicketPhoto[]` | owner | Max 6 |
| `raisedAt` | ISO datetime | system | |
| `assigneeId` | string? | staff | Absent = unassigned |
| `firstUpdateAt` | ISO datetime? | **system** | Stamped by the first work-log entry. Write-once |
| `resolvedAt` | ISO datetime? | system | §8 |

**Categories** — five, deliberately coarse:

| Value | Label | Covers |
|---|---|---|
| `BILLING` | Billing & Payments | Invoices · Draws · Refunds · Receipts |
| `DOCUMENTS` | Documents | Contracts · Change orders · Amendments |
| `DESIGN_PERMITS` | Design & Permits | Drawings · Specifications · City submissions · Approvals |
| `CONSTRUCTION` | Construction | Schedule & progress · Site condition · Labor · Workmanship & defects · Inspections |
| `OTHER` | Something else | — |

> **Why five and not nine.** A long list makes the owner classify their request
> before they can describe it. That is a worse experience *and* worse data:
> people pick wrong, or pick "Other". Five is scannable in one glance, and each
> maps to a team. The `covers` strings carry the detail that would otherwise be
> extra options — they are displayed under each choice.
>
> **Change requests** ("can we add a hose bib?") file under `DOCUMENTS`, because
> the output of an approved scope change is a change order. If Operations finds
> owners reaching for `CONSTRUCTION` instead, move it — this is the one mapping
> most likely to need adjusting.

### 5.2 `TicketUpdate` — the work log

| Field | Type | Notes |
|---|---|---|
| `id` | string | |
| `ticketId` | string | |
| `body` | string | Required |
| `authorName` | string | Staff member who logged it |
| `at` | ISO datetime | |

**There is no `fromCustomer` / `fromStaff` flag, by design.** Every entry is
staff-authored. If a future change adds a customer-authored variant, that is a
reversal of §7 and needs a product decision, not a schema tweak.

### 5.3 `TicketPhoto`

`{ id, name }`. The prototype records filenames only — no bytes are stored or
uploaded. Production needs object storage, a size and type allowlist, and
virus scanning before this is more than a mock.

---

## 6. Build stage is derived, never asked

Every ticket carries the stage the build was in when it was raised.

**The owner is never asked for it.** They do not reliably know whether
"Submission of Building Permit Application" is Design or Pre-Construction, and
making them guess produces bad data and a worse form.

**Rule:** at creation, read the milestone currently `IN_PROGRESS` (falling back
to the next `UPCOMING` one), map it, and **freeze** the result on the ticket.

| Milestone order | Stage |
|---|---|
| 1 | `PRE_DESIGN` |
| 2–3 | `DESIGN` |
| 4–6 | `PRE_CONSTRUCTION` |
| 7–16 | `CONSTRUCTION` |

Freezing is the point. A ticket raised while permits were out must still read
**Pre-Construction** a year later, when the build is framing. Recomputing the
stage on read would silently rewrite history and destroy the reporting value —
"how many tickets do we get during permitting?" becomes unanswerable.

`milestoneName` is snapshotted alongside it for the same reason.

Implementation: `stageForMilestone()` in `lib/tickets.ts`, called by
`createTicket()` in `lib/store.ts`. The client never sends `stage`.

---

## 7. Activity is a work log, not a conversation

**This is the section most likely to be implemented wrong, because every
instinct says "thread".**

### The rule

- **Only staff write to a ticket's Activity.**
- **The owner has no reply affordance anywhere in the portal.** No text box, no
  "add a comment", no emoji reaction.
- Entries are **progress records**: what moved, what was decided, what happens
  next. Not "Thanks, I'll check!"
- The log is **append-only**. No editing, no deleting, no threading.

### Where conversation goes instead

**Email.** If a ticket needs back-and-forth — the PM needs a clarifying detail,
the owner wants to negotiate a date — that exchange happens in email, between
two people, in the inbox they already live in.

### Why

1. **A log and a thread serve different readers.** A thread serves the two
   people in it, right now. A log serves whoever opens the ticket in six
   months — a different PM, a dispute, a warranty claim. Mixing them produces a
   thread where the decisions are buried in pleasantries.
2. **Two-way chat in the portal re-creates the problem Tickets exists to
   solve.** A reply box is a chat window with extra steps; traffic returns, and
   the friction we deliberately added is undone from inside.
3. **Email is already where this happens.** PMs reply from their inbox today.
   Pretending otherwise produces a channel staff ignore and owners rely on.

### What the owner sees

The Activity section, read-only, labelled so the expectation is unambiguous:

> *Progress logged by your project manager. Replies to you come by email.*

And on the overview card:

> *Your project manager replies **by email**, to the address on your account —
> watch your inbox, not this page.*

### What staff see

The same log, plus one input, labelled **Work log**, placeholder *"What moved?"*,
with the standing reminder:

> *The owner sees this. Replies and discussion go by email, not here.*

### Consequence for the SLA

The first-response commitment (§9) is satisfied **by the email**, which the
portal cannot observe. `firstUpdateAt` is therefore the portal's *proxy*: the
moment a PM logged that they picked the ticket up. In practice a PM who emails
the owner also logs the action, and the demo seed data reflects this — note how
each entry mentions the email it accompanied.

If the gap between "emailed" and "logged" turns out to be large in real use,
the fix is an inbound email hook that writes a log entry automatically, not a
reply box.

---

## 8. Lifecycle

### Statuses

| Status | Meaning |
|---|---|
| `SUBMITTED` | Received. Nobody has picked it up |
| `IN_PROGRESS` | Someone owns it and is working it |
| `RESOLVED` | Done, pending the owner noticing |
| `CLOSED` | Finished |

`SUBMITTED` and `IN_PROGRESS` are **open**. The owner's list defaults to open;
the staff queue defaults to open and offers an **Unassigned** filter, because
unowned is the failure mode that hurts, and it is invisible in an Open count.

**Assignment is tracked separately from status.** A ticket can be
`IN_PROGRESS` and unassigned (someone started, nobody owns it) — that is a real
state worth being able to see, not a bug to model away.

### Automatic transitions

| Trigger | Effect | Why |
|---|---|---|
| Assign a `SUBMITTED` ticket | → `IN_PROGRESS` | Picking it up *is* starting. Requiring a second manual step guarantees stale `SUBMITTED` rows |
| First work-log entry | → `IN_PROGRESS` (if `SUBMITTED`), stamp `firstUpdateAt` | Same reasoning; also stops the response clock |
| → `RESOLVED` or `CLOSED` | Stamp `resolvedAt` if unset | |
| `RESOLVED`/`CLOSED` → open | **Clear** `resolvedAt` | A reopened ticket showing a resolution date is a lie |

`firstUpdateAt` is write-once (`??=`). Re-opening does not reset it: the clock
measures *first contact*, which happened.

### Owner-visible end state

Once closed, the ticket shows:

> *This ticket is closed. Raise a new one if something else comes up.*

Reopening is a staff action. The owner's path back is a new ticket — which keeps
one ticket to one issue, and keeps the log readable.

---

## 9. Response commitment

**24–36 hours**, by email, to the address on the owner's account.
Urgent tickets: same day.

Stated as a **window, not a single number**. "Within 24 hours" is a promise that
breaks every Friday afternoon; the honest figure spans a business day either
side. A commitment that is routinely missed teaches owners to escalate
everything, which costs more than the slower promise.

Constant: `RESPONSE_WINDOW` in `lib/tickets.ts`. Changing it updates the
overview card, the raise form, both detail pages and the empty states.

### Urgency

The owner can mark a ticket urgent at raise time or afterwards
(**Mark urgent** on an open ticket). The label is scoped in the copy:

> *Picked up the same day. Use it for anything unsafe, leaking, or stopping
> work — not to jump the queue.*

There is deliberately **no de-escalation by the owner**, and no priority levels
beyond two. Three or more levels collapse to "everything is high" within a
quarter.

---

## 10. Staff triage

`/admin/tickets` — queue, newest first, filters **Open** / **Unassigned** /
**All**, with the unassigned count on the tab.

`/admin/tickets/[id]` — the owner's words and photos, the work log, and:

- **Assigned to** — any PM or admin, or back to Unassigned
- **Status** — all four
- **Work log** — append an entry

Context panel: raised, category, build stage + originating milestone, first
update (or *"Owed within 24–36 hours"*, in gold while outstanding), entry
permission, resolution date, owner contact details.

The gold treatment on an outstanding first update is the only alarm state in the
UI. It is reserved for the one commitment made to the owner in writing.

---

## 11. Deferred — needs building before production

| Gap | Note |
|---|---|
| **Email** | Nothing is sent. The whole §7 model assumes an outbound path (raise confirmation, status change, log entry) and ideally an inbound hook |
| **Photo storage** | Filenames only. Needs object storage, allowlist, scanning |
| **Persistence** | In-memory (`globalThis.__apexStore`); resets on cold start. Accepted for the prototype |
| **Routing** | Assignment is manual. Auto-routing waits on Operations' category sign-off |
| **Ticket ↔ change order link** | A `DOCUMENTS` ticket that becomes a change order has no link to the resulting document |
| **Owner notification preferences** | No opt-out, no digest |

---

## 12. Open questions for Operations

1. **Confirm or replace the five categories** (§5.1). Specifically: does
   `DOCUMENTS` or `CONSTRUCTION` better fit a scope-change request?
2. **Who owns each category by default?** Billing probably is not the PM.
3. **Is 24–36 hours the right commitment** for every category, or should
   Billing differ from Construction?
4. **What should auto-close a ticket?** Nothing does today — resolved tickets
   stay resolved until a human closes them.
