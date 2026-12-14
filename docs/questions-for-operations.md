# Questions for the operations team

Everything the owner portal is still guessing at, in the order that unblocks
the most work. Each one says what is stuck behind it and what the build assumes
in the meantime, so an answer either confirms what is already there or names
the rework.

Sources folded in here: the draw schedule and email program
(`email-program.md`), the welcome email (`portal-invite-email.md`), and the
ticket categories (`tickets-prd.md`). Those documents now point here rather
than keeping their own lists.

---

## If there is only time for five

1. **Payment terms** — §1.1. Every invoice email is blocked on it.
2. **Who issues the invoice** — §1.2. Decides whether the portal mints invoice
   numbers at all.
3. **The $1,000 at signing** — §1.3. It is the first thing a new client sees in
   Billing.
4. **Change orders: separate or folded in** — §2.1. Built one way already;
   the other way is rework on both the client and staff pages.
5. **Milestones 3, 5 and 9 carry a draw but no invoice** — §2.2. Three draws
   worth 17.5% of the contract have no email that asks for the money.

---

## 1. Money — blocking

### 1.1 What are the payment terms?

The contract's draw table carries percentages and releasing events, but no due
dates. Net 7? Net 14? Due on receipt? Something per draw?

**Stuck behind it:** every invoice email, the overdue email, and the due date
the portal shows the client.

**Assumed meanwhile:** no terms at all. A draw has no due date until a staff
member types one, and Billing shows "—" until they do. That is honest but it
means nobody is ever told when to pay.

### 1.2 Does accounting already issue these invoices?

QuickBooks, or something like it. If there is already an invoice number for
this money, the portal should show that one and link to it.

**Stuck behind it:** whether the portal mints its own invoice numbers. If both
systems number the same payment, the client gets two references for one debt
and the first support ticket writes itself.

**Assumed meanwhile:** the portal does not invoice. It records status only, and
staff attach whatever accounting produced.

### 1.3 Is the $1,000 at contract execution collected at signing?

Outside the portal, before the client ever has a login?

**Stuck behind it:** a new client's first view of Billing. If it was already
paid and the portal shows it as upcoming, the first thing they see is a bill
they have settled.

**Assumed meanwhile:** it is a fixed fee that sits outside the 100% — the demo
shows it as paid on the contract date. The schedule total is contract value
plus $1,000, which is also worth confirming.

### 1.4 Is there a late fee, and is there a right to stop work?

**Stuck behind it:** the overdue email, and how hard it is allowed to push.

**Assumed meanwhile:** no overdue email is drafted beyond a neutral reminder.
If work can stop, the client has to have been told before it happens, which
changes the wording of every earlier invoice too.

---

## 2. The nine milestones

### 2.1 Are change orders billed separately from the contract draws?

Three parts to this:

- Does a change order get its own invoice, or is it folded into the next
  contract draw?
- Does it have its own payment terms?
- Does the client sign something per change order before it is billed?

**Stuck behind it:** the shape of Billing on both sides. The portal currently
keeps them completely apart — two sections, two totals, never added into one
contract figure.

**Assumed meanwhile:** fully separate. Done because every schedule numbers its
draws from 1, so a merged list shows two rows called Draw 1, and because a
blended total makes a $312,000 contract look like a $321,000 one. If the
business folds them in, both pages change.

### 2.2 Milestones 3, 5 and 9 carry a draw but no invoice line

Five of the nine Milestone Achieved templates say outright that the invoice
follows — 2, 4, 6, 7 and 8. Four do not mention one at all:

| Milestone | Draw | Template mentions an invoice |
|---|---|---|
| 1 Contract Execution | $1,000 | No — fits §1.3 |
| 3 Submission of Building Permit Application | 2.5% | No |
| 5 Construction Mobilization | 10% | No |
| 9 All Building Inspections Approved | 5% | No |

**Stuck behind it:** 17.5% of the contract has no email that asks for it.

**Assumed meanwhile:** the templates are simply incomplete and those three
behave like the other five.

### 2.3 What does the client hear when an inspection fails?

Inspections fail. Milestones 6, 7 and 9 all hang on one, and 6 and 7 are 25%
each.

**Stuck behind it:** there is no email for it. Today the milestone would just
sit in progress with nothing sent.

**Assumed meanwhile:** nothing. This is the largest gap in the program.

### 2.4 How long does City review really take?

The Milestone 3 template says about 21 business days for the first round of
comments. Is that the number to quote for the cities we build in most, and at
what point does a project count as genuinely delayed rather than normal?

**Stuck behind it:** the "still waiting on the City" email and the threshold
that triggers it.

**Assumed meanwhile:** 21 business days, taken from the template.

### 2.5 Are the nine milestone names final?

The portal now uses the contract's wording, which is also the templates'
wording, so a client reading "Milestone 6: Building Inspection, Framing
Approved" finds exactly that in the portal.

**Assumed meanwhile:** yes, final. Worth a confirmation because renaming later
means renaming in three places at once — contract, templates and portal.

---

## 3. Who receives what

### 3.1 Does an invoice need a CC list?

The portal has one client account per project. Couples buying an ADU are
usually two people, and a lender-financed build often needs the lender copied
on draw invoices.

**Assumed meanwhile:** one recipient. Everything goes to the single client
account on the project.

### 3.2 Does `project@apexhomes.us` exist, and is anyone watching it?

The welcome email is written to come from the coordinator and reply to them.
If there is a shared project address instead, it changes the From and Reply-To
on every email in the program.

**Assumed meanwhile:** the coordinator's own address, both ways.

### 3.3 Are City payment instructions allowed in the email body?

The Milestone 4 template puts them there. The program's own rule keeps payment
instructions out of emails — but that rule exists because wire details in an
emailed invoice is the standard fraud in residential construction, and it was
written about Apex's own bank details, not a public agency's.

**Assumed meanwhile:** City fees are the standing exception; Apex's own details
never appear.

---

## 4. Portal operations

### 4.1 Do the five ticket categories match how work is actually routed?

Billing & Payments · Documents · Design & Permits · Construction · Something
else.

**Stuck behind it:** nothing — they work. But a category nobody routes on is
dead weight on the form, and a missing one shows up as everything landing in
"Something else."

### 4.2 Who may send the welcome email?

Any staff member can send it on the coordinator's behalf today. Should it be
the coordinator or PM only?

### 4.3 Should re-sending the welcome email be restricted?

It warns and replaces the previous link today, so the old one stops working.
Free to re-send, or should it need a reason?

---

## Already settled — no need to raise

- **The nine milestones match the contract and the templates**, one to one, in
  order. Checked against both.
- **Progress mail and invoice mail are separate messages.** The templates
  already work this way; five of them say so in the text.
- **"Milestone" now means one thing.** The portal's sixteen invented phases are
  gone; it carries the contract's nine.
- **The welcome email sends a set-password link, not a password.**
