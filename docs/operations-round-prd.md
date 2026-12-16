# Milestone sections, photo paste, and ticket triage — Product Requirements

**Status:** Implemented and deployed · Arc sync deliberately not built
**Owner:** ApexHomes product
**Applies to:** ApexHomes Owner Portal — `/admin/projects/[id]`, `/admin/tickets`, `/timeline`, `/payments`
**Last updated:** 2026-12-16
**Shipped as:** `fab8b14`, `4f7d98d`, `1d7c576`, `761cda2`, `54342c5`
**Live at:** <https://apexhomes-owner-portal.vercel.app>

---

## 1. Why this exists

[portal-handover.md](portal-handover.md) describes the portal as it stood on
14 December. Operations read it and came back with four things. This document
covers what they asked for, what was built, and what each one costs the person
who has to use it.

| # | What Operations said | What was built | Section |
| --- | --- | --- | --- |
| 1 | A project can carry more than one scope — AB 1033, SB 9 — and the PM needs to add milestones for it | Milestone sections, and an add-milestone form with every field a contract milestone has | §3, §4 |
| 2 | Inspection photos should go in by copy and paste | A paste target on every milestone, and on drag-and-drop | §5 |
| 3 | We may sync with Arc later — show what it would look like | A demonstration panel that writes nothing, and the three questions it would have to answer first | §6 |
| 4 | The ticket table does not say which project, and urgent does not stand out | Project column, filters, and urgent in red | §7 |

Everything else in [portal-handover.md](portal-handover.md) is unchanged.

---

## 2. The problem behind items 1 and 4

Both come from the same place: **the portal assumed one project is one
contract, and one coordinator is one project.**

Neither is true. A property can carry an ADU build *and* an AB 1033 condo
conversion — two scopes, two sets of approvals, two sets of money, one address.
And one coordinator covers several builds, so the ticket queue is a queue
across all of them; a row that does not say which house it belongs to is a row
that has to be opened before it can be triaged.

---

## 3. Milestone sections

### 3.1 What a section is

A project now holds one or more **milestone sections**. Every project is
created with one, called **Milestones**, holding the contract's nine. The PM
can add more — *AB 1033 Condo Conversion*, *SB 9 Lot Split* — each with its own
name and a one-line note the client reads.

In the data model a section is a `MilestoneTrack` with a `kind`:

| `kind` | Meaning | How many |
| --- | --- | --- |
| `CONTRACT` | The signed ADU contract's own nine | Exactly one, created with the project |
| `ADDITIONAL` | A separate scope on the same property | Any number, added by hand |

Every `Milestone` carries a required `trackId`.

### 3.2 The contract section cannot be touched

The nine contract milestones **cannot be deleted, and the contract section
cannot be removed.** A portal that can delete one of them is a portal that can
disagree with the contract — which is the one thing this build exists to stop.
`removeMilestoneTrack` refuses a `CONTRACT` track outright.

### 3.3 Nothing a section contains can move the contract's numbers

This is the rule the rest of the feature is built around.

**Progress, the current build stage, what comes next, and the contract value
read the `CONTRACT` section and nothing else.** `getMilestones()` returns the
contract's track and is what the client dashboard and the main timeline read.
`getAllMilestones()` returns every track, and is used only where every
milestone genuinely counts — the lookup by order number, and the record counts
on the Arc panel. A section's own rows come from `getTrackMilestones()`.

So an AB 1033 section with four milestones, none of them done, leaves the
client's dashboard reading *5 / 9* and 61% exactly as before. Verified: adding
a section and a milestone to it moved neither figure.

**One exception, and it is intentional.** A milestone added to the *contract*
section does count — the denominator becomes ten. If a PM says the contract
build has a tenth stage, progress should say so. Adding to a separate section
never does.

### 3.4 What the client sees

The timeline page shows the contract's nine as it always has, then each
additional section below it under its own heading, with its note and its own
1, 2, 3 numbering.

A milestone's own page says `AB 1033 Condo Conversion · step 2` instead of
`Milestone 2 of 9`, and **does not claim its work items are quoted from the
contract** — because they are not. That line appears only on contract
milestones.

---

## 4. Adding a milestone

### 4.1 The requirement

> "If you are adding a milestone, you should have the base configuration the
> original milestones have — status, expected date, actual date, the name, the
> draw, the files, the photos. The fields should correspond to what a preset
> milestone already carries."

The first cut asked for a name and nothing else. That is a card the PM has to
come back and finish, and **the half-finished one is what the client sees in
the meantime.**

### 4.2 What the form asks for now

| Field | Required | Notes |
| --- | --- | --- |
| Milestone name | Yes | What closes this stage |
| What it covers | No | One line the client reads |
| Status | Yes, defaults to Upcoming | Upcoming / In Progress / Completed / Blocked |
| Expected date | No | Feeds the on-time tracking |
| Actual date | No | Labelled **Started** while the status is In Progress |
| Work inside it | No | One per line; each becomes a tickable work item |
| Draw amount | No | Blank for a stage that releases no money |
| Draw percent | No | Blank means a fixed fee |
| Draw due date | No | |

Everything can be changed on the card afterwards. The same form appears at the
foot of every section, contract and additional alike.

### 4.3 What the card carries once it exists

The same card as any other milestone: status control, both dates, work items,
the draw, files and photos with the paste target, and the client-email block.

Two things are added by this round and apply to **every** milestone, preset
ones included:

**Work items.** A `+ Work item` button on every milestone. Items typed here are
marked `added: true` and carry an `×` to remove them. **A contract line has no
`×`** — the client is told those are quoted word for word, so they are not ours
to delete. `removeMilestoneTask` will only remove a task flagged `added`.

**Draws.** A milestone the PM added can have a draw attached, edited or
removed. The contract's own nine cannot — their amounts come from the signed
schedule.

### 4.4 Where an added draw is billed

The contract's nine need no link between milestone and draw: milestone order
*is* the draw number, so they match by construction. Anything added by hand has
no such guarantee, so the payment records a `milestoneId` outright.

Which schedule it joins depends on the section:

| Milestone is on… | Draw joins | Client sees it as |
| --- | --- | --- |
| The contract section | The contract's own schedule | Main Contract |
| An additional section | A schedule created for that section the first time it has money against it | **Separate Scope** |

An AB 1033 draw is neither a contract draw nor a change to the contract, and
filing it as either would misreport both.

**The schedule total moves with the draw.** Adding a $4,500 draw moves the
project's billed total from $321,000 to $325,500; removing it moves it back. A
draw that exists and a total that does not know about it would make Billing
disagree with itself.

### 4.5 The client email

The nine **Milestone Achieved** templates are written for the contract's nine
moments. A milestone added by hand has no template, so its card says so and
shows no button. Previously the button was rendered regardless and led to a
404.

Writing to the client about an added milestone is done from the coordinator's
own mailbox. Whether these deserve templates of their own is §9.

---

## 5. Inspection photos by paste

### 5.1 What changed

Every milestone's **Files & photos** row now has three controls:

1. **Add photos** — opens the file picker
2. **Click here, then paste** — a focusable target; click it, then press ⌘V
3. **Attach file** — paperwork

Pasting an image, or dropping one onto the target, uploads it as a milestone
photo. Several at once is fine.

### 5.2 Why the paste target is a separate control

The obvious design is to paste onto the Add-photos button. It cannot work:
**clicking that button opens the file picker, which takes the focus a paste
needs.** The user could never focus the thing they were meant to paste into.
So the paste target is its own box, and its label changes to confirm it is
listening — *Click here, then paste* → *Ready — press ⌘V* → *Drop to upload*.

### 5.3 What happens to the image

Same path as a picked file: shrunk in the browser to a 1600px longest edge at
JPEG quality 0.82 before it is sent. A 2000×1400 screenshot arrives as a 22 KB
file. A pasted image has no filename, so it is given one —
`pasted-2026-12-16-14-05-00.jpg` — rather than a tenth copy of `image.png`.

---

## 6. Arc sync — deliberately not built

The project page carries an **Arc sync** panel. It says it is a demonstration
in three places — the badge, the opening line, and the run record — and it
**writes no project data.** Pressing its button records that a demo sync was
run; nothing is sent or fetched.

It shows the four record sets a real sync would have to move, counted from the
actual project: milestones, draws, documents, tickets.

**It is a demonstration because the integration cannot be specified yet.**
Three things have to be decided before any of it is worth building:

1. **Which Arc record does a portal project pair with?** Until there is one
   answer to this, nothing else can be mapped.
2. **Which direction does each field travel?** A date that both systems can
   write is a date that will be wrong in one of them.
3. **Who is told when a sync fails, and what does the client see meanwhile?**
   A silent failure here means the portal shows the client a stale build.

Operations asked for it to stay a demo for now. It does.

---

## 7. The ticket queue

### 7.1 Project column

`/admin/tickets` lists every ticket across every project. It now has a
**Project** column, showing the address. Hidden below `md`, where the table
would not fit.

### 7.2 Filters

Top right of the queue, three filters: **project**, **category**, **priority**.
They sit beside the existing Open / Unassigned / All views, which are a
different question — those say which tickets are live, these say which of them
you want to look at.

**The filters live in the URL**, not in component state. A coordinator can keep
*urgent, 847 Elmwood* open in a tab, reload it, and send the link to whoever is
covering for them. A filter that only exists in a browser's memory cannot be
handed over.

Switching between Open, Unassigned and All **keeps the filters**. A count line
under the tabs reads *Showing 2 of 5 · 1 urgent*, so the size of what is being
hidden is always on screen.

### 7.3 Urgent

Urgent was a gold badge. Gold is also In Progress, the current milestone, and
every primary button in the portal — so urgent read as one more accent and
disappeared down the column.

It is now **red, in bold, with a red stripe down the side of the row.** Red is
used nowhere else in this portal except for something late or wrong, so it
carries the meaning already. The intent is that urgent is visible scanning the
column rather than reading it.

---

## 8. What a PM has to type, that they did not before

Added to the table in [portal-handover.md](portal-handover.md) §3.2:

| Input | Who | When | If it is missing |
| --- | --- | --- | --- |
| Section name and note | PM | A property takes on a second scope | The work is tracked in someone's head, or filed under the ADU contract where it misreports the contract |
| Added milestone: name, status, dates | PM | Creating it | The client sees a stage with no date and no status |
| Added milestone: work items | PM | Creating it, or later | The client's detail page shows the name and nothing under it |
| Added milestone: draw | PM | When that stage bills | The stage gets invoiced from memory; Billing understates the project |
| Removing a section | PM | A scope is cancelled | Its milestones and draws go with it — the total drops accordingly |

Nothing here is automatic, by design, and for the same reason as every other
date in this portal: a figure the system invented is a figure the client will
quote back.

---

## 9. Open questions

1. **Do added milestones deserve email templates?** Today a PM writes from
   their own mailbox. If AB 1033 recurs often enough to have standard moments,
   those moments want templates — which means Operations writing them.
2. **Should an added milestone be able to carry a draw in the contract
   schedule at all?** It currently can, and it raises the contract total. The
   alternative is forcing every added draw into a separate schedule, which is
   tidier but misreports a stage that genuinely is contract work.
3. **Who may add or remove a section?** Any staff account can today. If this
   should be a lead-PM action, say so and it becomes one.
4. **`Milestone.date` still carries two meanings** — the start date while a
   milestone is running, the completion date once it is done. Carried over
   from [portal-handover.md](portal-handover.md) §6; still unanswered.

Arc's three questions are in §6.

---

## 10. Not in this round

- The Arc integration itself (§6)
- `/guide` — the in-portal walkthrough, deferred until the product settles
- Ticket categories still await Operations sign-off
  ([questions-for-operations.md](questions-for-operations.md) §4.1)
- The demo setup-link block on the Portal access card, which must come out
  before production ([portal-invite-email.md](portal-invite-email.md) §8)
