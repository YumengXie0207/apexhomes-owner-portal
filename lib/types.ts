export type Role = "CUSTOMER" | "PROJECT_MANAGER" | "ADMIN";

export type MilestoneStatus =
  | "UPCOMING"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "BLOCKED";

export type PaymentStatus = "UPCOMING" | "PENDING_APPROVAL" | "PAID";

export type DocStatus = "AVAILABLE" | "PENDING" | "SIGNED";

/** The five document groups shown on the customer Documents page, in order. */
export type DocCategory =
  | "AGREEMENTS"
  | "DESIGN"
  | "PERMITS"
  | "OWNER"
  | "CONSULTANT";

export type ReferralStatus = "INVITED" | "BUILDING" | "REWARDED";

export type ScheduleKind = "MAIN" | "CHANGE_ORDER";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  /** Password is stored in plain text on purpose: this is a mock, offline demo. */
  password: string;
}

export interface Milestone {
  id: string;
  order: number;
  name: string;
  description: string;
  status: MilestoneStatus;
  /** ISO date the phase completed or started, when it has. */
  date?: string;
  /** ISO date the phase is forecast to start, for upcoming phases. */
  estDate?: string;
  /** Percentage of the contract released at this phase, when one is tied to it. */
  drawPercent?: number;
  /** Short status line pinned under the milestone. */
  note?: string;
}

export interface Payment {
  id: string;
  scheduleId: string;
  draw: number;
  milestone: string;
  amount: number;
  percent: number;
  dueDate: string;
  status: PaymentStatus;
}

export interface Schedule {
  id: string;
  kind: ScheduleKind;
  name: string;
  total: number;
}

export interface Doc {
  id: string;
  name: string;
  date: string;
  by: string;
  status: DocStatus;
  category: DocCategory;
  /** Ordinal of the build phase the document belongs to, e.g. "8th". */
  milestone?: string;
}

export interface Message {
  id: string;
  body: string;
  /** Staff-authored messages sit on the right for staff, left for the customer. */
  fromStaff: boolean;
  authorName: string;
  /** ISO timestamp. */
  at: string;
}

export interface Floorplan {
  id: string;
  name: string;
  tag: string;
  beds: number;
  baths: number;
  sqft: number;
  priceFrom: number;
  image: string;
}

export interface Referral {
  id: string;
  name: string;
  email: string;
  invitedAt: string;
  status: ReferralStatus;
  reward?: number;
}

export interface Update {
  id: string;
  date: string;
  text: string;
}

export interface Project {
  id: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  spec: string;
  scopeTitle: string;
  scope: string[];
  scopeNote: string;
  basePlanImage: string;
  contractValue: number;
  contractSignedAt: string;
  estCompletionAt: string;
  /** Anchor date for "Updated …" and the remaining-days countdown. */
  updatedAt: string;
  active: boolean;
  customerId: string;
  pmId: string;
}

/* ------------------------------------------------------------------ *
 * Tickets
 *
 * Replaces the old free-form chat. Reaching out now costs a short form,
 * which is the point: a ticket carries a category, the build stage it was
 * raised under, and an owner, so it can be triaged instead of answered ad hoc.
 * ------------------------------------------------------------------ */

/** Assignment is tracked separately, so these describe work, not ownership. */
export type TicketStatus = "SUBMITTED" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";

export type TicketPriority = "NORMAL" | "URGENT";

/** The four stages a build moves through; derived, never picked by hand. */
export type TicketStage =
  | "PRE_DESIGN"
  | "DESIGN"
  | "PRE_CONSTRUCTION"
  | "CONSTRUCTION";

/**
 * Starter set, pending the operations team's own list. Deliberately spans both
 * "something is wrong" and "I just want to know" — a progress question is a
 * legitimate ticket, and giving it nowhere to go pushes people back to chat.
 */
export type TicketCategory =
  | "SCHEDULE"
  | "SCOPE_CHANGE"
  | "DESIGN_QUESTION"
  | "PERMIT"
  | "SITE_ACCESS"
  | "WORKMANSHIP"
  | "BILLING"
  | "DOCUMENT"
  | "OTHER";

export interface TicketPhoto {
  id: string;
  name: string;
}

export interface TicketComment {
  id: string;
  ticketId: string;
  body: string;
  fromStaff: boolean;
  authorName: string;
  /** ISO timestamp. */
  at: string;
}

export interface Ticket {
  id: string;
  /** Human-facing reference, shown as #104. */
  number: number;
  subject: string;
  details: string;
  category: TicketCategory;
  /** Stamped from the milestone in progress when the ticket was raised. */
  stage: TicketStage;
  /** Snapshot of that milestone's name, so later progress doesn't rewrite it. */
  milestoneName: string;
  priority: TicketPriority;
  status: TicketStatus;
  /** Whether crew may enter without the owner present. */
  entryOk: boolean;
  photos: TicketPhoto[];
  /** ISO timestamp. */
  raisedAt: string;
  assigneeId?: string;
  /** ISO timestamp of the first staff reply, once there is one. */
  firstRespondedAt?: string;
  resolvedAt?: string;
}
