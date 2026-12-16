"use server";

import { revalidatePath } from "next/cache";
import { PORTAL_URL } from "@/lib/invite";
import { getSessionUser } from "@/lib/auth";
import * as store from "@/lib/store";
import type {
  DocCategory,
  DocStatus,
  MilestoneStatus,
  PaymentStatus,
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from "@/lib/types";

/**
 * Demo mutations. Each one writes to the in-memory store in `lib/store.ts` and
 * revalidates the pages that show the result.
 */

function requireUser() {
  const user = getSessionUser();
  if (!user) throw new Error("Not signed in");
  return user;
}

function requireStaff() {
  const user = requireUser();
  if (!store.isStaff(user.role)) throw new Error("Staff only");
  return user;
}

export async function sendMessage(input: { body: string }) {
  const user = requireUser();
  store.addMessage(input.body, user);
  revalidatePath("/messages");
  revalidatePath("/admin", "layout");
}

/** Called when the chat mounts. No unread state in the demo, so it is a no-op. */
export async function markMessagesRead() {
  return;
}

export async function updateProfile(input: { name: string; phone: string }) {
  const user = requireUser();
  store.updateProfile(user.id, input.name, input.phone);
  revalidatePath("/account");
  revalidatePath("/", "layout");
}

export async function updateOwnerInfo(input: {
  ownerName: string;
  mailingAddress: string;
}) {
  requireUser();
  store.updateOwnerInfo(input.ownerName, input.mailingAddress);
  revalidatePath("/account");
}

export async function removeFloorplan(id: string) {
  requireUser();
  store.removeFloorplan(id);
  revalidatePath("/floorplans");
}

export async function sendInvite(input: { friendName: string; email: string }) {
  requireUser();
  if (!input.email.includes("@")) throw new Error("Invalid email");
  store.addReferral(input.friendName, input.email);
  revalidatePath("/referral");
}

export async function setMilestoneStatus(input: {
  milestoneId: string;
  status: MilestoneStatus;
}) {
  requireStaff();
  store.updateMilestoneStatus(input.milestoneId, input.status);
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

export async function setPaymentStatus(input: {
  paymentId: string;
  status: PaymentStatus;
}) {
  requireStaff();
  store.updatePaymentStatus(input.paymentId, input.status);
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

export async function setPaymentDueDate(input: {
  paymentId: string;
  dueDate: string | undefined;
}) {
  requireStaff();
  store.updatePaymentDueDate(input.paymentId, input.dueDate);
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

export async function setMilestoneDate(input: {
  milestoneId: string;
  field: "estDate" | "date";
  value: string | undefined;
}) {
  requireStaff();
  store.updateMilestoneDate(input.milestoneId, input.field, input.value);
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

export async function setMilestoneTask(input: {
  milestoneId: string;
  task: string;
  done: boolean;
}) {
  requireStaff();
  store.updateMilestoneTask(input.milestoneId, input.task, input.done);
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

export async function setMilestoneNote(input: {
  milestoneId: string;
  note: string;
}) {
  requireStaff();
  store.updateMilestoneNote(input.milestoneId, input.note);
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

export async function attachMilestoneDoc(input: {
  projectId: string;
  milestoneOrder: number;
  name: string;
  category: DocCategory;
  status: DocStatus;
  /** The file as a data URL, when one was picked. */
  url?: string;
  mime?: string;
  size?: number;
}) {
  const me = requireStaff();
  store.addDoc({
    projectId: input.projectId,
    name: input.name,
    milestoneOrder: input.milestoneOrder,
    category: input.category,
    status: input.status,
    by: me.name,
    url: input.url,
    mime: input.mime,
    size: input.size,
  });
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

export async function removeMilestoneDoc(input: { docId: string }) {
  requireStaff();
  store.removeDoc(input.docId);
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

export async function createMilestoneTrack(input: {
  projectId: string;
  name: string;
  note?: string;
}) {
  requireStaff();
  const track = store.createMilestoneTrack(input);
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
  return { id: track.id };
}

export async function removeMilestoneTrack(input: { trackId: string }) {
  requireStaff();
  store.removeMilestoneTrack(input.trackId);
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

export async function addMilestone(input: {
  projectId: string;
  trackId: string;
  name: string;
  description?: string;
  status?: MilestoneStatus;
  estDate?: string;
  date?: string;
  tasks?: string[];
  draw?: { amount: number; percent?: number; dueDate?: string };
}) {
  requireStaff();
  const milestone = store.addMilestone(input);
  // A milestone that releases money says so from the moment it exists, the
  // same as the contract's own nine do.
  if (input.draw && input.draw.amount > 0) {
    store.setMilestoneDraw({ milestoneId: milestone.id, ...input.draw });
  }
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
  return { id: milestone.id, order: milestone.order };
}

export async function addMilestoneTask(input: {
  milestoneId: string;
  name: string;
  description?: string;
}) {
  requireStaff();
  store.addMilestoneTask(input);
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

export async function removeMilestoneTask(input: {
  milestoneId: string;
  name: string;
}) {
  requireStaff();
  store.removeMilestoneTask(input.milestoneId, input.name);
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

export async function setMilestoneDraw(input: {
  milestoneId: string;
  amount: number;
  percent?: number;
  dueDate?: string;
  label?: string;
}) {
  requireStaff();
  store.setMilestoneDraw(input);
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

export async function removeMilestoneDraw(input: { milestoneId: string }) {
  requireStaff();
  store.removeMilestoneDraw(input.milestoneId);
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

export async function removeMilestone(input: { milestoneId: string }) {
  requireStaff();
  const removed = store.removeMilestone(input.milestoneId);
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
  return { removed };
}

/**
 * The Arc sync, as far as it goes today.
 *
 * There is no Arc connection: this records that the button was pressed so the
 * panel can show a last-run time. It deliberately does not write any project
 * data — a demo that quietly invented milestones or payments would be worse
 * than no demo at all.
 */
export async function runArcSync(input: { projectId: string }) {
  const me = requireStaff();
  store.recordArcSync(input.projectId, me.name);
  revalidatePath("/admin", "layout");
}

export async function sendMilestoneEmail(input: { milestoneId: string }) {
  const me = requireStaff();
  // The prototype sends nothing. It records that the email went out, the same
  // way the welcome invite does, so the page can stop offering to send it
  // twice without pretending mail was delivered.
  store.recordMilestoneEmail(input.milestoneId, me.name);
  revalidatePath("/admin", "layout");
}

export async function addDocument(input: {
  projectId: string;
  name: string;
  milestone?: string;
  status: DocStatus;
}) {
  requireStaff();
  store.addDoc(input);
  revalidatePath("/admin", "layout");
  revalidatePath("/documents");
}

/* ---------------------------------------------------------------- tickets */

export async function createTicket(input: {
  subject: string;
  details: string;
  category: TicketCategory;
  priority: TicketPriority;
  entryOk: boolean;
  photoNames: string[];
}) {
  const user = requireUser();
  // The project comes from who is signed in, never from the form: a customer
  // must not be able to file a ticket against somebody else's build.
  const project = store.getProjectForCustomer(user.id);
  if (!project) throw new Error("No project for this account.");
  const ticket = store.createTicket({ ...input, projectId: project.id });
  revalidatePath("/tickets");
  revalidatePath("/admin", "layout");
  // Hand the id back so the form can send the owner straight to the ticket.
  return { id: ticket.id, number: ticket.number };
}

/** Work-log entries are staff-only: owners read the log, they do not write to it. */
export async function addTicketUpdate(input: { ticketId: string; body: string }) {
  const user = requireStaff();
  store.addTicketUpdate(input.ticketId, input.body, user);
  revalidatePath(`/tickets/${input.ticketId}`);
  revalidatePath("/tickets");
  revalidatePath("/admin", "layout");
}

export async function escalateTicket(input: { ticketId: string }) {
  requireUser();
  store.escalateTicket(input.ticketId);
  revalidatePath(`/tickets/${input.ticketId}`);
  revalidatePath("/tickets");
}

export async function assignTicket(input: {
  ticketId: string;
  assigneeId: string | null;
}) {
  requireStaff();
  store.assignTicket(input.ticketId, input.assigneeId ?? undefined);
  revalidatePath("/admin", "layout");
  revalidatePath("/tickets", "layout");
}

export async function setTicketStatus(input: {
  ticketId: string;
  status: TicketStatus;
}) {
  requireStaff();
  store.setTicketStatus(input.ticketId, input.status);
  revalidatePath("/admin", "layout");
  revalidatePath("/tickets", "layout");
}

/* ---------------------------------------------------------------- invites */

/**
 * Sends the portal welcome email.
 *
 * The prototype only records it. Swapping in a real provider means one call in
 * this function — everything either side already works.
 */
export async function createProject(input: {
  address: string;
  city: string;
  state: string;
  zip: string;
  spec: string;
  contractValue: number;
  contractSignedAt: string;
  estCompletionAt: string;
  clientName: string;
  clientEmail: string;
}) {
  const user = requireStaff();
  const project = store.createProject({ ...input, pmId: user.id });
  revalidatePath("/admin", "layout");
  return { id: project.id };
}

export async function sendPortalInvite(input: {
  projectId: string;
  subject: string;
  loginEmail: string;
  coordinatorName: string;
  coordinatorEmail: string;
  slots: string[];
}) {
  const user = requireStaff();
  const { invite, token } = store.recordInvite({ ...input, sentById: user.id });

  // The token is minted here, never in the browser, and this is the one moment
  // it exists in the clear. Handing it to the mail provider is all that is
  // left to wire up:
  //
  //   await resend.emails.send(renderInvite({ ...input, setupUrl }))
  //
  // See docs/portal-invite-email.md §6.
  const setupUrl = `${PORTAL_URL}/set-password?token=${token}`;

  revalidatePath("/admin", "layout");
  // Returned so the demo can show the link that would have been emailed.
  return { setupUrl, sentAt: invite.sentAt };
}
