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
