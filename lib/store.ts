import * as seed from "./mock-data";
import type {
  Doc,
  DocStatus,
  Message,
  MilestoneStatus,
  PaymentStatus,
  PortalInvite,
  Role,
  Ticket,
  TicketCategory,
  TicketUpdate,
  TicketPriority,
  TicketStatus,
} from "./types";
import { stageForMilestone } from "./tickets";

/**
 * In-memory stand-in for a database.
 *
 * The demo has no backend, so server actions mutate this module-level object.
 * Changes survive navigation while the server process is alive and reset on
 * restart — and, on a serverless host, whenever a new instance is cold-started.
 * That is intentional: it keeps the prototype self-contained with nothing to
 * provision.
 */

type Store = {
  users: typeof seed.users;
  project: typeof seed.project;
  milestones: typeof seed.milestones;
  updates: typeof seed.updates;
  schedules: typeof seed.schedules;
  payments: typeof seed.payments;
  docs: Doc[];
  messages: Message[];
  tickets: Ticket[];
  ticketUpdates: TicketUpdate[];
  invites: PortalInvite[];
  floorplans: typeof seed.floorplans;
  referrals: typeof seed.referrals;
  ownerInfo: typeof seed.ownerInfo;
};

function createStore(): Store {
  // Deep-copy so a mutation never writes back into the seed module.
  return structuredClone({
    users: seed.users,
    project: seed.project,
    milestones: seed.milestones,
    updates: seed.updates,
    schedules: seed.schedules,
    payments: seed.payments,
    docs: seed.docs,
    messages: seed.messages,
    tickets: seed.tickets,
    ticketUpdates: seed.ticketUpdates,
    invites: [],
    floorplans: seed.floorplans,
    referrals: seed.referrals,
    ownerInfo: seed.ownerInfo,
  }) as Store;
}

// Survives dev-server hot reloads, which otherwise re-evaluate this module.
const globalForStore = globalThis as unknown as { __apexStore?: Store };
export const db: Store = globalForStore.__apexStore ?? createStore();
globalForStore.__apexStore = db;

export const isStaff = (role: Role) => role !== "CUSTOMER";

/* ------------------------------------------------------------------ reads */

export function getUserByEmail(email: string) {
  return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export function getUserById(id: string) {
  return db.users.find((u) => u.id === id);
}

export const getProject = () => db.project;

export const getMilestones = () =>
  [...db.milestones].sort((a, b) => a.order - b.order);

export const getCurrentMilestone = () =>
  getMilestones().find((m) => m.status === "IN_PROGRESS");

export function getNextMilestone() {
  const list = getMilestones();
  const current = list.findIndex((m) => m.status === "IN_PROGRESS");
  return current >= 0 ? list[current + 1] : list.find((m) => m.status === "UPCOMING");
}

export const getUpdates = () =>
  [...db.updates].sort((a, b) => b.date.localeCompare(a.date));

export const getSchedules = () => db.schedules;

export const getPayments = (scheduleId?: string) =>
  db.payments
    .filter((p) => !scheduleId || p.scheduleId === scheduleId)
    .sort((a, b) => a.draw - b.draw);

export const getDocs = () =>
  [...db.docs].sort((a, b) => b.date.localeCompare(a.date));

export const getDocsByCategory = (category: Doc["category"]) =>
  getDocs().filter((d) => d.category === category);

export const getMessages = () =>
  [...db.messages].sort((a, b) => a.at.localeCompare(b.at));

export const getFloorplans = () => db.floorplans;

export const getReferrals = () =>
  [...db.referrals].sort((a, b) => b.invitedAt.localeCompare(a.invitedAt));

export const getOwnerInfo = () => db.ownerInfo;

/* ---------------------------------------------------------------- derived */

/**
 * Overall completion. A phase in progress counts as half done, which is how the
 * original reaches 47% from 7 complete + 1 running out of 16.
 */
export function getProgress(): number {
  const list = getMilestones();
  const done = list.filter((m) => m.status === "COMPLETED").length;
  const running = list.filter((m) => m.status === "IN_PROGRESS").length;
  return Math.round(((done + running * 0.5) / list.length) * 100);
}

export function getPhaseCounts() {
  const list = getMilestones();
  return {
    done: list.filter((m) => m.status === "COMPLETED").length,
    total: list.length,
  };
}

export function getBilling() {
  const payments = db.payments;
  const total = db.schedules.reduce((sum, s) => sum + s.total, 0);
  const paid = payments
    .filter((p) => p.status === "PAID")
    .reduce((sum, p) => sum + p.amount, 0);
  return {
    total,
    paid,
    remaining: total - paid,
    percent: Math.round((paid / total) * 100),
  };
}

export function getScheduleTotals(scheduleId: string) {
  const rows = getPayments(scheduleId);
  const schedule = db.schedules.find((s) => s.id === scheduleId)!;
  return {
    paid: rows
      .filter((p) => p.status === "PAID")
      .reduce((sum, p) => sum + p.amount, 0),
    total: schedule.total,
  };
}

/** The draw the customer has submitted and is waiting on the PM to confirm. */
export function getAwaitingApproval() {
  const order = db.schedules.map((s) => s.id);
  return db.payments
    .filter((p) => p.status === "PENDING_APPROVAL")
    .sort(
      (a, b) =>
        order.indexOf(a.scheduleId) - order.indexOf(b.scheduleId) ||
        a.draw - b.draw,
    )[0];
}

export type PendingAction = {
  id: string;
  kind: "UPLOAD" | "PAYMENT";
  title: string;
  subtitle: string;
  href: string;
  cta: string;
};

/**
 * What the customer still owes us: documents they need to upload, plus the next
 * draw that is not already submitted.
 */
export function getPendingActions(): PendingAction[] {
  const actions: PendingAction[] = [];

  for (const doc of getDocs().filter(
    (d) => d.status === "PENDING" && d.category === "OWNER",
  )) {
    actions.push({
      id: doc.id,
      kind: "UPLOAD",
      title: `Upload: ${doc.name}`,
      subtitle: "We need this document from you",
      href: "/documents",
      cta: "Upload",
    });
  }

  const next = db.payments
    .filter((p) => p.status === "UPCOMING")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];

  if (next) {
    const schedule = db.schedules.find((s) => s.id === next.scheduleId);
    actions.push({
      id: next.id,
      kind: "PAYMENT",
      title: `Pay Draw ${next.draw} — ${schedule?.name ?? ""}`,
      subtitle: `$${next.amount.toLocaleString("en-US")} due`,
      href: "/payments",
      cta: "Pay now",
    });
  }

  return actions;
}

export const getPendingCount = () => getPendingActions().length;

export function getReferralStats() {
  const list = db.referrals;
  return {
    invited: list.length,
    building: list.filter((r) => r.status !== "INVITED").length,
    earned: list.reduce((sum, r) => sum + (r.reward ?? 0), 0),
  };
}

/* ----------------------------------------------------------------- writes */

export function addMessage(body: string, author: { name: string; role: Role }) {
  const message: Message = {
    id: `msg-${Date.now()}`,
    body,
    fromStaff: isStaff(author.role),
    authorName: author.name,
    at: new Date().toISOString().slice(0, 19),
  };
  db.messages.push(message);
  return message;
}

export function updateMilestoneStatus(id: string, status: MilestoneStatus) {
  const milestone = db.milestones.find((m) => m.id === id);
  if (milestone) milestone.status = status;
}

export function updatePaymentStatus(id: string, status: PaymentStatus) {
  const payment = db.payments.find((p) => p.id === id);
  if (payment) payment.status = status;
}

export function addDoc(input: {
  name: string;
  milestone?: string;
  status: DocStatus;
}) {
  const doc: Doc = {
    id: `doc-${Date.now()}`,
    name: input.name,
    date: new Date().toISOString().slice(0, 10),
    by: "Marcus Rivera",
    status: input.status,
    category: "AGREEMENTS",
    milestone: input.milestone,
  };
  db.docs.push(doc);
  return doc;
}

export function removeFloorplan(id: string) {
  db.floorplans = db.floorplans.filter((f) => f.id !== id);
}

export function updateProfile(userId: string, name: string, phone: string) {
  const user = db.users.find((u) => u.id === userId);
  if (!user) return;
  user.name = name;
  user.phone = phone;
}

export function updateOwnerInfo(ownerName: string, mailingAddress: string) {
  db.ownerInfo = { ownerName, mailingAddress };
}

export function addReferral(friendName: string, email: string) {
  db.referrals.push({
    id: `ref-${Date.now()}`,
    name: friendName,
    email,
    invitedAt: new Date().toISOString().slice(0, 10),
    status: "INVITED",
  });
}

/* ---------------------------------------------------------------- tickets */

/** Newest first — the list reads as a history, so recent work is on top. */
export const getTickets = () =>
  [...db.tickets].sort((a, b) => b.raisedAt.localeCompare(a.raisedAt));

export const getTicketById = (id: string) =>
  db.tickets.find((t) => t.id === id);

export const getTicketUpdates = (ticketId: string) =>
  db.ticketUpdates
    .filter((u) => u.ticketId === ticketId)
    .sort((a, b) => a.at.localeCompare(b.at));

export function getTicketCounts() {
  const all = db.tickets;
  return {
    total: all.length,
    submitted: all.filter((t) => t.status === "SUBMITTED").length,
    inProgress: all.filter((t) => t.status === "IN_PROGRESS").length,
    open: all.filter((t) => t.status === "SUBMITTED" || t.status === "IN_PROGRESS")
      .length,
    resolved: all.filter((t) => t.status === "RESOLVED").length,
    closed: all.filter((t) => t.status === "CLOSED").length,
  };
}

export function createTicket(input: {
  subject: string;
  details: string;
  category: TicketCategory;
  priority: TicketPriority;
  entryOk: boolean;
  photoNames: string[];
}): Ticket {
  // The stage is derived, never submitted: it comes from whatever milestone is
  // running right now, and is then frozen on the ticket.
  const milestone = getCurrentMilestone() ?? getNextMilestone();
  const next = db.tickets.reduce((max, t) => Math.max(max, t.number), 100) + 1;

  const ticket: Ticket = {
    id: `tkt-${next}`,
    number: next,
    subject: input.subject,
    details: input.details,
    category: input.category,
    stage: stageForMilestone(milestone),
    milestoneName: milestone?.name ?? "—",
    priority: input.priority,
    status: "SUBMITTED",
    entryOk: input.entryOk,
    photos: input.photoNames.map((name, i) => ({
      id: `ph-${next}-${i}`,
      name,
    })),
    raisedAt: new Date().toISOString().slice(0, 19),
  };
  db.tickets.push(ticket);
  return ticket;
}

/**
 * Appends to a ticket's work log. Staff only — see `TicketUpdate`.
 *
 * The caller is responsible for the permission check; this returns undefined
 * rather than throwing so a stale ticket id is not a crash.
 */
export function addTicketUpdate(
  ticketId: string,
  body: string,
  author: { name: string; role: Role },
) {
  const ticket = db.tickets.find((t) => t.id === ticketId);
  if (!ticket || !isStaff(author.role)) return undefined;

  const update: TicketUpdate = {
    id: `tu-${Date.now()}`,
    ticketId,
    body,
    authorName: author.name,
    at: new Date().toISOString().slice(0, 19),
  };
  db.ticketUpdates.push(update);

  // The first logged update is what stops the response clock and starts work.
  ticket.firstUpdateAt ??= update.at;
  if (ticket.status === "SUBMITTED") ticket.status = "IN_PROGRESS";
  return update;
}

export function escalateTicket(id: string) {
  const ticket = db.tickets.find((t) => t.id === id);
  if (ticket) ticket.priority = "URGENT";
}

/** Everyone who can own a ticket: project managers and admins. */
export const getAssignableUsers = () => db.users.filter((u) => isStaff(u.role));

/** Pass undefined to put a ticket back in the unassigned pile. */
export function assignTicket(id: string, assigneeId: string | undefined) {
  const ticket = db.tickets.find((t) => t.id === id);
  if (!ticket) return;
  ticket.assigneeId = assigneeId;
  // Picking something up is the same act as starting on it.
  if (assigneeId && ticket.status === "SUBMITTED") ticket.status = "IN_PROGRESS";
}

export function setTicketStatus(id: string, status: TicketStatus) {
  const ticket = db.tickets.find((t) => t.id === id);
  if (!ticket) return;
  ticket.status = status;
  if (status === "RESOLVED" || status === "CLOSED") {
    ticket.resolvedAt ??= new Date().toISOString().slice(0, 19);
  } else {
    // Reopening clears the resolution date rather than leaving a stale one.
    ticket.resolvedAt = undefined;
  }
}

/* ---------------------------------------------------------------- invites */

export const getInvite = (projectId: string) =>
  db.invites.find((i) => i.projectId === projectId);

/**
 * Records that the welcome email was sent. In the prototype nothing leaves the
 * machine — see docs/portal-invite-email.md for the real send.
 */
export function recordInvite(input: {
  projectId: string;
  subject: string;
  loginEmail: string;
  loginPassword: string;
  coordinatorName: string;
  coordinatorEmail: string;
  slots: string[];
  sentById: string;
}): PortalInvite {
  const invite: PortalInvite = {
    id: `inv-${Date.now()}`,
    ...input,
    slots: input.slots.filter((s) => s.trim()),
    sentAt: new Date().toISOString().slice(0, 19),
  };
  // One per project: re-sending replaces the record rather than stacking.
  db.invites = db.invites.filter((i) => i.projectId !== input.projectId);
  db.invites.push(invite);
  return invite;
}
