# Owner Portal — what changed, and what it needs next

Written against the build deployed at <https://apexhomes-owner-portal.vercel.app>
on 14 December 2026 (commit `0b6725a`).

**Baseline.** Everything in Parts 1 and 2 is a change on top of the original
prototype — the version the team saw before this work started. If something is
not listed here, it is unchanged.

**How to read this.** Part 1 is what the client sees. Part 2 is what the
project team sees. Part 3 is the one that needs your attention: it says who has
to type what, and when. Part 4 is the data model, Part 5 is what standing this
up on a real database involves, and Part 6 is the list of decisions still
waiting on Operations.

---

## At a glance

| Area | What changed | Who it affects |
| --- | --- | --- |
| Milestones | Sixteen invented phases replaced by the contract's nine | Both |
| Milestones | Each milestone is now one entry point: dates, work, draw, files, email | Project team |
| Milestones | Each milestone folds to one line; the one in progress opens itself | Project team |
| Milestones | Client-facing detail page per milestone, with photos and paperwork | Client |
| Billing | Draw schedule comes from the contract, not from the phase list | Both |
| Billing | Change orders kept in their own section | Both |
| Dates | Every date is typed by staff; nothing is forecast by the system | Both |
| Dates | On-time / late is tracked automatically against the forecast | Both |
| Documents | Invoices & Receipts and Site Photos are now their own groups | Client |
| Documents | Real file upload and download; photos shown as pictures | Both |
| Email | Nine Milestone Achieved templates, pre-filled, opt-in per milestone | Project team |
| Email | Welcome email sends a setup link, never a password | Client |
| Email | The welcome email goes out from the PM personally, not a shared mailbox | Client |
| Support | Tickets replaced the free-form chat | Both |

---

> **A second round of changes shipped on 16 December**, after Operations read
> this document: milestone sections for a second scope on the same property, a
> fuller add-milestone form, inspection photos by paste, a demonstration Arc
> panel, and a ticket queue that can be filtered by project and priority. They
> are specified in [operations-round-prd.md](operations-round-prd.md). Nothing
> below is contradicted by them.

---

## Part 1 — What the client sees

### 1.1 Milestones follow the contract

The portal used to show sixteen phases that existed nowhere but the portal.
It now shows the **nine milestones the contract names**, in the contract's own
wording:

1. Apex Homes Contract Execution
2. Apex Homes Design Confirmation Letter Issuance
3. Submission of Building Permit Application
4. City Official Building Permit Approved
5. Construction Mobilization — Pre-Construction Ready
6. Building Inspection — Framing Approved
7. Building Inspection — MEP Approved
8. Interior Finishing Substantially Complete
9. All Building Inspections Approved

This matters beyond tidiness: the client can now match what the portal says
against the agreement they signed, and an invoice can quote the same line.

### 1.2 A page per milestone

Each milestone opens into its own page carrying:

- the progress note the PM wrote
- **site photos** taken at that stage, shown as pictures
- **paperwork** filed against that stage, with a working download

Photos and paperwork are presented differently on purpose. A framing shot is
only useful as a picture; an invoice is only useful as a titled row.

### 1.3 Documents gained two groups

**Invoices & Receipts** and **Site Photos** now sit alongside Agreements,
Design, Permits and the rest. Both are filed against the milestone they belong
to, so the client finds an invoice next to the payment it is for.

Image documents show a thumbnail. Every row says honestly what it is: a file
that is really there reads `2.4 MB · ready` and downloads; a record of
paperwork that lives elsewhere reads `Sent separately` and offers no button.

### 1.4 Billing separates the contract from change orders

The contract's draw schedule and any change orders are no longer one list.
They are billed on different paper and on different timelines, and merging
them made both harder to read.

The schedule itself comes from the contract — nine draws, eight percentage
rows summing to 100%, plus the $1,000 fixed fee at contract execution.

### 1.5 No date the client cannot rely on

A new project used to show estimated dates for all sixteen phases, generated
by the system. Permit review and inspections belong to the City, so those
dates were guesses presented as commitments. **Every date is now typed by a
person or it is not shown at all.**

### 1.6 Tickets replaced the chat

Reaching out now costs a short form: a category, the detail, optionally
photos. That friction is the point — a ticket carries the build stage it was
raised under and an owner, so it can be routed and answered rather than
scrolled past. Five categories: Billing, Documents, Design & Permits,
Construction, Other.

The build stage is **derived** from the milestone in progress, never picked by
the client, and it is snapshotted so later progress does not rewrite history.

### 1.7 Getting in

The welcome email **comes from the project manager personally** —
`Marcus Rivera <marcus@apexhomes.us>`, not a shared team mailbox — and replies
land in that person's own inbox. This email asks the client to pick a meeting
time and set a password, and both are easier to act on when the name in the
From line is the person who will be building their house. A shared address is
also the first thing a cautious client checks before clicking a setup link.

The address has to be on the `apexhomes.us` domain for the mail to
authenticate, so every coordinator who sends this needs a mailbox there.

It carries a **single-use setup link, good for 24 hours**, not
a password. Nothing usable is left sitting in the client's mailbox after it
expires. The link is burned when a password is actually chosen — not when the
page is first requested, because corporate mail gateways follow links to scan
them and that would lock out the client it was sent to.

---

## Part 2 — What the project team sees

### 2.1 One entry point per milestone

This is the largest change on the staff side, and the one PM feedback was
about. A stage used to be handled in three places: a Milestones section, a
Draw Schedule section, and a Documents section, each sorting the same nine
moments a different way.

Now **everything that happens at a stage is in that stage's card**:

| In the card | What it does |
| --- | --- |
| Status | Upcoming / In Progress / Completed / Blocked |
| Expected date | The forecast the client is given |
| Actual / Started date | What really happened |
| Delivery badge | On time, N days late, N days early — calculated, not typed |
| Tasks | The contract's own "Services Provided" lines, as checkboxes |
| Progress note | The short line the client reads |
| Draw | Amount, percentage or fixed fee, due date, payment status |
| Files & photos | Attach the invoice, the contract, the inspection record, site photos |
| Client email | Prepare and send the Milestone Achieved email |

The order matches how the work actually happens: reach the stage → issue the
invoice → attach it → push the email.

"Main Contract" as a heading is gone. Contract documents now hang off the
milestone they belong to, which is where people looked for them anyway.

### 2.2 Milestones fold

Nine open cards made the project page one long strip. Each card now folds to a
single line carrying the order, the name, the draw and whether it is paid, how
many files are attached, whether the email went out, and the status and
delivery badges — enough to answer for a stage without opening it.

The stage in progress opens itself. **Expand all** and **Collapse all** are in
the top right. Open state survives an edit: ticking a task or changing a date
leaves the card where it was.

### 2.3 On-time tracking is automatic

Enter the expected date and the actual date; the system says the rest.

- A finished milestone reads `On the day`, `7 days late`, `7 days early`
- A running milestone reads `Due in 18 days`, `Due today`, `3 days overdue`

These are worded differently on purpose. "18 days ahead" on work still in
progress reads as beating the schedule when it only means the deadline has not
arrived yet.

### 2.4 Attachments are real files

Staff can now attach actual files, not just file names.

- **Add photos** takes a multi-select and uploads immediately — no title, no
  category, no status. Making someone title each of fifteen framing shots is
  how photos stop getting uploaded.
- **Attach file** keeps a short form, because an invoice wants a title the
  client can read.

Images are shrunk in the browser before upload (longest edge 1600px). A
3.6 MB phone photo arrives as about 41 KB with no visible loss at display size.

### 2.5 The nine Milestone Achieved emails are built in

Each milestone has a **Prepare email** button opening a draft already filled
with what the project knows — client first name, project type, address, city.
What is left in braces is exactly what the sender still has to answer, and
**the send is blocked until every blank is filled**, so no client ever
receives a raw `{{city_invoice_number}}`.

| Milestone | What the sender must supply |
| --- | --- |
| 1, 2, 3 | Nothing — send as is |
| 4 | City invoice number, amount, and the City's payment instructions |
| 5 | Three proposed times |
| 6, 7 | The inspection record |
| 8 | Which site photos were attached |
| 9 | Two proposed times |

Sending is **opt-in per milestone**. The portal records who sent it and when,
and the card then offers "Review email" rather than asking again.

### 2.6 Portal access is a deliberate act

A client's account exists from the moment the project is created, but it is
unusable until someone sends the welcome email. The Portal access card says
which state a project is in, and the email is sent by hand, after site
verification clears.

---

## Part 3 — The operating flow: who types what

This is the part to read closely. The portal does not invent data. Every
figure a client sees was typed by someone on this list.

### 3.1 Stage by stage

**① Contract signed → project created**

Entered once by the project team, on New Project:

| Field | Notes |
| --- | --- |
| Address, city, state, ZIP | Identifies the project everywhere |
| Spec | e.g. "800 sq ft Detached 2BD/1BA" |
| Contract value | Drives every draw amount |
| Contract signed date | Milestone 1 is stamped completed with this date |
| Estimated completion date | Shown on the client's Overview |
| Client name and email | Creates their account, unusable until invited |

The system then creates, with no further input: the nine milestones, the nine
draws with amounts calculated from the contract value, and a client account
with no usable password.

> **Input needed: project team.** Nothing else in the portal works until this
> is done, and the contract value cannot be changed casually afterwards —
> every draw is derived from it.

**② Site verification clears → welcome email**

| Field | Who supplies |
| --- | --- |
| Coordinator name and email | The person who will actually reply |
| Three to five proposed call times | Coordinator, from their own calendar |
| Client's sign-in email | Pre-filled; confirm it is the right address |

> **Input needed: the coordinator.** Who exactly is allowed to send this is
> still open — see Part 6.

**③ Each milestone is reached**

Four things happen, in this order:

1. **Accounting issues the invoice** — outside the portal, in whatever system
   issues it today.
2. **The PM attaches it** to that milestone, and attaches any contract,
   inspection record or site photos belonging to the stage.
3. **The PM sets the dates** — expected, and actual once it lands — and moves
   the status. The due date on the draw goes in when the event is in sight.
4. **The PM sends the Milestone Achieved email**, filling the blanks for that
   milestone from the table in §2.5.

> **Input needed: PM, every milestone, nine times per project.** This is the
> routine, and it is the only thing that keeps the client's view true.

**④ Payment arrives**

The PM moves the draw to Paid. The portal has no payment integration and does
not learn this on its own.

> **Input needed: whoever reconciles payments.** If this is Accounting rather
> than the PM, they need a staff login — see Part 6.

**⑤ The client raises a ticket**

Staff triage: assign an owner, set priority and status, and write work-log
entries. The log is staff-only; the client cannot reply into it. Discussion
that needs going back and forth happens over email.

> **Input needed: whoever is on ticket duty**, within the 24–36 hours the
> welcome email promises.

### 3.2 Every input, in one table

| What | Who | Where | If it is missing |
| --- | --- | --- | --- |
| Project details, contract value | Project team | New Project | No project exists |
| Welcome email + call times | Coordinator | Portal access card | Client can never sign in |
| Milestone status | PM | Milestone card | Client sees a stalled build |
| Expected date | PM | Milestone card | No on-time tracking, reads "No forecast set" |
| Actual date | PM | Milestone card | Milestone cannot be judged on time or late |
| Task checkboxes | PM | Milestone card | Client sees no detail inside the stage |
| Progress note | PM | Milestone card | Client gets a status with no explanation |
| Invoice file | Accounting → PM attaches | Milestone card | Client is asked to pay with nothing to read |
| Site photos | PM or site crew | Milestone card | Milestone page is text only |
| Draw due date | PM | Milestone card | Billing reads "no due date yet" |
| Draw status → Paid | PM or Accounting | Milestone card | Collected total is wrong |
| Milestone email blanks | PM | Prepare email | Send is blocked until filled |
| Ticket triage and log | Staff on duty | Tickets | The 24–36 hour promise is broken |

### 3.3 What the system does by itself

So nobody goes looking for a control that does not exist:

- Draw amounts, from the contract value
- Schedule total, as contract value plus the $1,000 fixed fee
- On time / late / overdue, from expected versus actual
- Collected-to-date and progress percentage
- A ticket's build stage, from the milestone in progress
- Email drafts, pre-filled with the project's own details

---

## Part 4 — The data model

Everything is scoped to a project. Reads take a project ID and it is
deliberately **not** optional — a default would mean a new project silently
showing another project's milestones, which is the one failure that would look
like it worked.

| Entity | Holds | Created by |
| --- | --- | --- |
| `Project` | Address, spec, contract value, dates, client, PM | New Project form |
| `User` | Name, email, role, password | Staff seeded; clients on project creation |
| `Milestone` | Order 1–9, status, expected date, actual date, note, tasks, email-sent record | Template, on project creation |
| `Payment` | Draw number, amount, percent, due date, status | Draw schedule, on project creation |
| `Schedule` | Main contract or change order, total | Main on creation; change orders by hand |
| `Doc` | Name, category, status, milestone, file bytes | Attached by staff |
| `Ticket` | Subject, detail, category, stage, priority, status, photos | Raised by client |
| `TicketUpdate` | Work-log entry | Staff only |
| `PortalInvite` | Record that the welcome email went out | Sending the welcome email |
| `PortalSetupToken` | Single-use password link with expiry | Minted with the invite |

Two notes worth carrying into the real build:

- **`Milestone.date` currently means two things** — the start date while the
  work is running, the completion date once it is done. It should probably be
  two fields. Flagged in Part 6.
- **`Doc.milestoneOrder` is a number**, joinable to the milestone. It used to
  be an ordinal string ("8th") that could never be joined back to anything.

---

## Part 5 — Putting this on a real database

This build is a prototype, and it is honest about which parts are prototype.
What follows is what production needs, and where each piece plugs in.

### 5.1 Where the seam is

**`lib/store.ts` is the only module that touches data.** Every page, every
form and every action goes through it. Pointing it at a database is a
module-level swap, not a rewrite — the read and write functions keep their
signatures and the UI does not change.

Today it holds a plain object in server memory. It survives code reloads and
does not survive a restart, which is why the live demo resets to seed data
when the server goes cold.

### 5.2 Schema

The entities in Part 4 map to tables one for one. The relationships:

```
project 1—1 user (client)      project 1—1 user (PM)
project 1—n milestone          milestone 1—0..1 payment   (by order = draw number)
project 1—n schedule           schedule  1—n payment
project 1—n doc                doc       n—1 milestone    (nullable)
project 1—n ticket             ticket    1—n ticket_update
project 1—1 portal_invite      invite    1—1 setup_token
```

Index on `project_id` everywhere; it is on the path of every read.

Milestone order and draw number are the same column of the same contract
table, which is why they match by construction rather than by a stored link.
Keep that property — a nullable foreign key here would drift.

### 5.3 Files

Document bytes currently live in the database row as a data URL. In
production they belong in object storage (S3, R2, Vercel Blob), with the row
holding a key and the app serving signed URLs.

The browser-side image shrinking in `lib/client-files.ts` should stay either
way — it is what keeps a 3.6 MB phone photo from becoming a 3.6 MB upload.

### 5.4 Email

Nothing is delivered today. Two call sites are already isolated and commented
with the exact line to add:

- `sendPortalInvite` in `app/actions.ts` — mints the token, builds the setup
  URL, records the send
- `sendMilestoneEmail` in `app/actions.ts` — records that the milestone email
  went out

A provider (Resend is what the docs assume) slots into both. The templates and
the HTML shell already exist in `lib/invite.ts` and `lib/milestone-emails.ts`.

The prerequisite is a **verified sending domain for `apexhomes.us`**. Because
the welcome email now goes out as the coordinator personally, that
verification has to cover their individual mailboxes too — which it does,
since they are on the same domain. A coordinator sending from a personal
Gmail address would fail SPF and DKIM and land in spam, so an `@apexhomes.us`
mailbox is a requirement for anyone who sends this email.

### 5.5 Authentication

The prototype stores passwords exactly as typed and says so in the code. That
is fine for a demo with three published logins and is **not** shippable:
production needs hashing (argon2 or bcrypt), and the session cookie needs a
real signing secret.

The setup-token flow — single use, 24-hour expiry, burned on password choice
rather than on first request — is already production-shaped and should carry
over as written.

### 5.6 Order of work

1. Database behind `lib/store.ts`, schema as above
2. Password hashing and a real session secret
3. Object storage for documents and photos
4. Email provider on the two call sites
5. Staff accounts and roles for whoever is not a PM (Accounting, coordinators)

Items 1 and 2 block a pilot with a real client. Items 3 to 5 can follow.

---

## Part 6 — Decisions we still need

The full list, with the assumption each one is currently running on, is in
[questions-for-operations.md](questions-for-operations.md). The ones that
block work:

1. **Payment terms** — how many days a draw is due in, and from what event
2. **Does Accounting already issue these invoices**, and in what system
3. **Is the $1,000 at contract execution inside or on top of the contract
   value** — the portal currently treats it as on top
4. **Are change orders billed separately from the contract draws**
5. **Are the nine milestone names final** — they are quoted verbatim to clients

Three more raised by this release:

6. **The nine email subject lines are not in the source document.** They were
   derived from the milestone names and nobody has approved them.
7. **`Milestone.date` carries two meanings** (start while running, completion
   once done). Should it be split into two fields? This affects what the
   client sees as much as the schema.
8. **Who may send the welcome email**, and may it be re-sent?
9. **Every coordinator who sends the welcome email needs an
   `@apexhomes.us` mailbox.** Now that it goes out from them personally, the
   From address has to sit on the verified domain or the mail fails SPF and
   DKIM. Confirm there is nobody on the sending rota without one. (The demo
   account shows a different domain; that is prototype seed data, not a real
   address.)

Also deferred by agreement: the client-facing **portal guide** page. It will
be written once the product settles, so that it describes what is actually
there rather than what was planned.
