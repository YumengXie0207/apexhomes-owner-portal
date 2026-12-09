import type {
  Milestone,
  TicketCategory,
  TicketPriority,
  TicketStage,
  TicketStatus,
} from "./types";

/**
 * The first-response commitment, as shown to owners.
 *
 * A window rather than a single number: a hard "24 hours" reads as a promise
 * that gets broken on a Friday afternoon, and the honest figure spans a
 * business day either side.
 */
export const RESPONSE_WINDOW = "24–36 hours";

/**
 * Which milestones belong to which stage.
 *
 * The owner never picks this. The stage is stamped from whichever milestone is
 * in progress when the ticket is raised, so a question about framing is filed
 * under Construction without anyone having to know that.
 */
const STAGE_BY_MILESTONE_ORDER: { upTo: number; stage: TicketStage }[] = [
  { upTo: 1, stage: "PRE_DESIGN" },
  { upTo: 3, stage: "DESIGN" },
  { upTo: 6, stage: "PRE_CONSTRUCTION" },
  { upTo: 16, stage: "CONSTRUCTION" },
];

export function stageForMilestone(milestone: Milestone | undefined): TicketStage {
  if (!milestone) return "PRE_DESIGN";
  const band = STAGE_BY_MILESTONE_ORDER.find((b) => milestone.order <= b.upTo);
  return band?.stage ?? "CONSTRUCTION";
}

export const STAGE_LABEL: Record<TicketStage, string> = {
  PRE_DESIGN: "Pre-Design",
  DESIGN: "Design",
  PRE_CONSTRUCTION: "Pre-Construction",
  CONSTRUCTION: "Construction",
};

export const STATUS_LABEL: Record<TicketStatus, string> = {
  SUBMITTED: "Submitted",
  IN_PROGRESS: "In Progress",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
};

/** Badge colours, reusing the portal's existing tokens — no new palette. */
export const STATUS_BADGE: Record<TicketStatus, string> = {
  SUBMITTED: "border-line bg-surface2 text-ink-2",
  IN_PROGRESS: "border-gold/40 bg-gold/[0.08] text-gold-deep",
  RESOLVED: "border-good/40 bg-cream text-good",
  CLOSED: "border-line bg-surface2 text-ink-3",
};

export const PRIORITY_LABEL: Record<TicketPriority, string> = {
  NORMAL: "Normal",
  URGENT: "Urgent",
};

/**
 * Category copy. `hint` is what the owner reads when choosing, and is the main
 * lever for steering people away from raising a ticket for nothing.
 */
export const CATEGORIES: {
  value: TicketCategory;
  label: string;
  hint: string;
  covers: string;
}[] = [
  {
    value: "BILLING",
    label: "Billing & Payments",
    hint: "Money in or out, and the paperwork behind it.",
    covers: "Invoices · Draws · Refunds · Receipts",
  },
  {
    value: "DOCUMENTS",
    label: "Documents",
    hint: "The agreements that define what we are building.",
    covers: "Contracts · Change orders · Amendments",
  },
  {
    value: "DESIGN_PERMITS",
    label: "Design & Permits",
    hint: "What the build is meant to be, and the city's sign-off on it.",
    covers: "Drawings · Specifications · City submissions · Approvals",
  },
  {
    value: "CONSTRUCTION",
    label: "Construction",
    hint: "Anything about the work itself, on site.",
    covers:
      "Schedule & progress · Site condition · Labor · Workmanship & defects · Inspections",
  },
  {
    value: "OTHER",
    label: "Something else",
    hint: "Use this only when nothing above fits.",
    covers: "",
  },
];

export const CATEGORY_LABEL = Object.fromEntries(
  CATEGORIES.map((c) => [c.value, c.label]),
) as Record<TicketCategory, string>;

/** Open means still ours to act on; the list defaults to this view. */
export function isOpen(status: TicketStatus): boolean {
  return status === "SUBMITTED" || status === "IN_PROGRESS";
}
