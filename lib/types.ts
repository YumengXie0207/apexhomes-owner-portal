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
  // Invoices and receipts. Staff attach the invoice to the milestone that
  // releases the draw, and the client reads it next to the payment it is for.
  | "BILLING"
  // Site photos. They are not paperwork and nobody downloads them one by
  // one, so they are shown rather than listed.
  | "PHOTOS"
  | "DESIGN"
  | "PERMITS"
  | "OWNER"
  | "CONSULTANT";

export type ReferralStatus = "INVITED" | "BUILDING" | "REWARDED";

/**
 * MAIN is the signed contract's own draw schedule. CHANGE_ORDER is work added
 * after it, on its own paper. ADDITIONAL is a separate scope on the same
 * property — an AB 1033 conversion, an SB 9 lot split — which is neither the
 * contract nor a change to it.
 */
export type ScheduleKind = "MAIN" | "CHANGE_ORDER" | "ADDITIONAL";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  /** Password is stored in plain text on purpose: this is a mock, offline demo. */
  password: string;
}

/**
 * A stored row, tagged with the project it belongs to.
 *
 * The tag lives here rather than on the interfaces themselves so the seed data
 * in mock-data.ts stays as it was written — the store stamps every row as it
 * loads it. Reads take a projectId and it is deliberately NOT optional: a
 * default would mean a new project silently showing the seed project's
 * milestones, which is the one failure that would look like it worked.
 */
export type Scoped<T> = T & { projectId: string };

/** One "Service Provided" row of the contract, inside its milestone. */
export interface MilestoneTask {
  name: string;
  /** The contract's own wording for the work. */
  description: string;
  done: boolean;
  /**
   * Typed by a PM rather than taken from the contract. Only these can be
   * removed again — a contract line is not ours to delete, and the client is
   * told the rest are quoted word for word.
   */
  added?: boolean;
}

/**
 * A group of milestones inside one project.
 *
 * Most ADU builds are one scope and one track: the contract's nine. But a
 * single property can carry work the ADU contract says nothing about — an
 * AB 1033 condo conversion, an SB 9 lot split — running on its own approvals
 * and its own timeline. It is the same project to the owner and the same PM
 * doing it, so it belongs on the same page rather than in a second project
 * that duplicates the address, the client and the documents.
 *
 * The CONTRACT track is the one the money hangs off: progress, billing and a
 * ticket's build stage are all read from it alone, so adding an SB 9 track
 * cannot move the completion percentage or change which stage a ticket is
 * filed under.
 */
export type TrackKind = "CONTRACT" | "ADDITIONAL";

export interface MilestoneTrack {
  id: string;
  name: string;
  kind: TrackKind;
  /** One line saying what this scope is. Shown to the client. */
  note?: string;
}

export interface Milestone {
  id: string;
  /** The track this milestone belongs to. */
  trackId: string;
  /**
   * Position in the project, unique across tracks. For the contract's nine
   * this is also the draw number, which is how a milestone finds the draw it
   * releases. Milestones added by hand continue the numbering and match no
   * draw, which is correct: nothing in the contract pays for them.
   */
  order: number;
  name: string;
  description: string;
  status: MilestoneStatus;
  /** ISO date the phase completed or started, when it has. */
  date?: string;
  /** ISO date the phase is forecast to start, for upcoming phases. */
  estDate?: string;
  /** Short status line pinned under the milestone. */
  note?: string;
  /** When the Milestone Achieved email went out, if it has. */
  emailSentAt?: string;
  emailSentBy?: string;
  /** The work the contract puts inside this milestone. */
  tasks: MilestoneTask[];
}

export interface Payment {
  id: string;
  scheduleId: string;
  draw: number;
  milestone: string;
  amount: number;
  percent: number;
  /**
   * Set when the draw is actually invoiced. Draw events are inspections and
   * approvals, so a new project has no date anyone can promise for them —
   * seeding one made Billing tell the client nine payments were due on the
   * estimated completion date.
   */
  dueDate?: string;
  status: PaymentStatus;
  /**
   * Set when a draw was attached to a milestone by hand.
   *
   * The contract's own nine need no such link: milestone order and draw
   * number are the same column of the same table, so they match by
   * construction. Anything a PM adds has no such guarantee and says outright
   * which milestone it belongs to.
   */
  milestoneId?: string;
}

export interface Schedule {
  id: string;
  kind: ScheduleKind;
  name: string;
  total: number;
  /** Set on an ADDITIONAL schedule: the milestone section it bills for. */
  trackId?: string;
}

export interface Doc {
  id: string;
  name: string;
  date: string;
  by: string;
  status: DocStatus;
  category: DocCategory;
  /**
   * Which of the nine contract milestones this document belongs to. It used
   * to be an ordinal string ("8th") pointing at a sixteen-phase list that no
   * longer exists, and that could never be joined back to anything.
   */
  milestoneOrder?: number;
  /**
   * The file itself, as a data URL. There is no storage service behind this
   * prototype and adding one would be the first piece of real infrastructure
   * in a project that has none, so the bytes live in the same in-memory store
   * as everything else and go when the server restarts. Images are shrunk in
   * the browser before they get here; what reaches the store is already a
   * web-sized photo, not a 12-megapixel original.
   *
   * Seeded documents have no file — they stand for paperwork that exists
   * somewhere else — so this is optional and the UI says which is which.
   */
  url?: string;
  mime?: string;
  /** Bytes, for display. */
  size?: number;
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
 * Five buckets, deliberately coarse.
 *
 * A long list makes the owner classify the request before they can describe it,
 * which is a worse experience and produces worse routing: people pick wrong, or
 * pick "Other". Five is few enough to scan, and each maps to a team.
 */
export type TicketCategory =
  | "BILLING"
  | "DOCUMENTS"
  | "DESIGN_PERMITS"
  | "CONSTRUCTION"
  | "OTHER";

export interface TicketPhoto {
  id: string;
  name: string;
}

/**
 * One entry in a ticket's work log.
 *
 * Not a message: only staff write these, and the owner cannot reply. Discussion
 * that needs going back and forth happens over email, where it belongs — the
 * log is the record of what was actually done, readable months later.
 */
export interface TicketUpdate {
  id: string;
  ticketId: string;
  body: string;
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
  /** ISO timestamp of the first logged update, which stops the response clock. */
  firstUpdateAt?: string;
  resolvedAt?: string;
}

/**
 * A record that the portal welcome email went out.
 *
 * One per project. Its presence is what distinguishes "account exists" from
 * "client has been let in" — the coordinator decides when that happens, after
 * the feasibility review clears.
 */
export interface PortalInvite {
  id: string;
  projectId: string;
  /** Everything below was typed by the coordinator, bar the timestamps. */
  subject: string;
  loginEmail: string;
  coordinatorName: string;
  coordinatorEmail: string;
  slots: string[];
  sentAt: string;
  sentById: string;
  /** The setup link this email carried, so the card can report on it. */
  tokenId: string;
}

/**
 * A single-use link for choosing a portal password.
 *
 * Replaces emailing a temporary password: nothing usable is left sitting in
 * the client's mailbox once this expires.
 *
 * Note `usedAt` is set when a password is actually chosen, NOT on first
 * request of the page. Corporate mail gateways follow links to scan them, and
 * a token burned by a scanner would lock out the very client it was sent to.
 */
export interface PortalSetupToken {
  id: string;
  token: string;
  userId: string;
  projectId: string;
  createdAt: string;
  expiresAt: string;
  usedAt?: string;
}
