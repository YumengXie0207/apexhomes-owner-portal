import * as seed from "./mock-data";
import { DRAW_SCHEDULE, drawAmount, scheduleTotalFor } from "./billing-schedule";
import { CONTRACT_MILESTONES } from "./contract-milestones";
import type {
  Doc,
  DocCategory,
  DocStatus,
  Message,
  Milestone,
  MilestoneStatus,
  MilestoneTrack,
  Payment,
  PaymentStatus,
  PortalInvite,
  PortalSetupToken,
  Project,
  Role,
  Schedule,
  Scoped,
  Ticket,
  TicketCategory,
  TicketUpdate,
  TicketPriority,
  TicketStatus,
  Update,
} from "./types";
import { stageForMilestone } from "./tickets";
import { SETUP_LINK_HOURS } from "./invite";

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
  projects: Project[];
  milestoneTracks: Scoped<MilestoneTrack>[];
  milestones: Scoped<Milestone>[];
  updates: Scoped<Update>[];
  schedules: Scoped<Schedule>[];
  payments: Scoped<Payment>[];
  docs: Scoped<Doc>[];
  messages: Message[];
  tickets: Scoped<Ticket>[];
  ticketUpdates: TicketUpdate[];
  invites: PortalInvite[];
  setupTokens: PortalSetupToken[];
  /**
   * Demo runs of the Arc sync. Nothing is sent or fetched — see
   * components/arc-sync-card.tsx. Kept as its own list rather than a field on
   * Project so that deleting the whole feature later touches nothing else.
   */
  arcSyncs: { projectId: string; at: string; by: string }[];
  /**
   * Floorplans, referrals and owner details hang off the customer rather than
   * the project, and the demo has one customer, so they stay unscoped. Worth
   * revisiting the day a client has two builds.
   */
  floorplans: typeof seed.floorplans;
  referrals: typeof seed.referrals;
  ownerInfo: typeof seed.ownerInfo;
};

/**
 * The date the sample project was written to be sitting on: mid-framing, five
 * draws paid, the framing inspection next.
 */
const SEED_TODAY = "2025-08-11";

const ISO_DATE = /^(\d{4}-\d{2}-\d{2})(T[\d:.]+Z?)?$/;

/**
 * Fixed seed dates age badly. A build forecast to finish in November 2025
 * reads as four hundred days late the moment it is 2026 — correct arithmetic,
 * useless demo, and the first thing anyone asks about. Every seeded date moves
 * by the same number of days instead, so the sample project always sits where
 * it was written to sit, however long afterwards it is opened, and every
 * interval inside it is preserved exactly.
 *
 * Only the seed is shifted. Anything staff enter is a real date.
 */
function shiftSeedDates<T>(node: T, days: number): T {
  if (days === 0) return node;
  if (typeof node === "string") {
    const match = ISO_DATE.exec(node);
    if (!match) return node;
    const moved = new Date(`${match[1]}T00:00:00`);
    moved.setDate(moved.getDate() + days);
    return `${moved.toISOString().slice(0, 10)}${match[2] ?? ""}` as unknown as T;
  }
  if (Array.isArray(node)) {
    return node.map((item) => shiftSeedDates(item, days)) as unknown as T;
  }
  if (node && typeof node === "object") {
    return Object.fromEntries(
      Object.entries(node).map(([key, value]) => [
        key,
        shiftSeedDates(value, days),
      ]),
    ) as T;
  }
  return node;
}

function seedDateShift(): number {
  const today = new Date(new Date().toISOString().slice(0, 10) + "T00:00:00");
  const base = new Date(`${SEED_TODAY}T00:00:00`);
  return Math.round((today.getTime() - base.getTime()) / 86_400_000);
}

function createStore(): Store {
  const tag = <T,>(rows: T[]): Scoped<T>[] =>
    rows.map((row) => ({ ...row, projectId: seed.project.id }));

  const shift = seedDateShift();
  const age = <T,>(value: T): T => shiftSeedDates(value, shift);

  // Deep-copy so a mutation never writes back into the seed module.
  return age(structuredClone({
    users: seed.users,
    projects: [seed.project],
    milestoneTracks: tag(seed.milestoneTracks),
    milestones: tag(seed.milestones),
    updates: tag(seed.updates),
    schedules: tag(seed.schedules),
    payments: tag(seed.payments),
    docs: tag(seed.docs),
    messages: seed.messages,
    tickets: tag(seed.tickets),
    ticketUpdates: seed.ticketUpdates,
    invites: [],
    setupTokens: [],
    arcSyncs: [],
    floorplans: seed.floorplans,
    referrals: seed.referrals,
    ownerInfo: seed.ownerInfo,
  })) as Store;
}

// Survives dev-server hot reloads, which otherwise re-evaluate this module.
const globalForStore = globalThis as unknown as { __apexStore?: Store };
export const db: Store = globalForStore.__apexStore ?? createStore();
globalForStore.__apexStore = db;

export const isStaff = (role: Role) => role !== "CUSTOMER";

const nowIso = () => new Date().toISOString().slice(0, 19);

/** Opaque, unguessable, and URL-safe. */
const newToken = () => crypto.randomUUID().replace(/-/g, "");

/* ------------------------------------------------------------------ reads */

export function getUserByEmail(email: string) {
  return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export function getUserById(id: string) {
  return db.users.find((u) => u.id === id);
}

export const getProjects = () => db.projects;

export const getProjectById = (id: string) =>
  db.projects.find((p) => p.id === id);

/** Each project has exactly one customer, so this is how the portal resolves. */
export const getProjectForCustomer = (customerId: string) =>
  db.projects.find((p) => p.customerId === customerId);

export const getMilestoneTracks = (projectId: string) =>
  db.milestoneTracks.filter((t) => t.projectId === projectId);

/** The track the contract, the money and the build stage all hang off. */
export const getContractTrack = (projectId: string) =>
  getMilestoneTracks(projectId).find((t) => t.kind === "CONTRACT");

/** Every milestone in the project, contract and additional scopes alike. */
export const getAllMilestones = (projectId: string) =>
  db.milestones
    .filter((m) => m.projectId === projectId)
    .sort((a, b) => a.order - b.order);

export const getTrackMilestones = (projectId: string, trackId: string) =>
  getAllMilestones(projectId).filter((m) => m.trackId === trackId);

/**
 * The contract's milestones, and only those.
 *
 * Everything derived — progress, the current build stage, what comes next —
 * reads this rather than every milestone in the project. A property that also
 * carries an AB 1033 conversion has milestones the ADU contract never
 * mentions, and letting those move the completion percentage shown beside the
 * contract value would make that figure mean nothing.
 */
export const getMilestones = (projectId: string) => {
  const contract = getContractTrack(projectId);
  if (!contract) return getAllMilestones(projectId);
  return getTrackMilestones(projectId, contract.id);
};

export const getCurrentMilestone = (projectId: string) =>
  getMilestones(projectId).find((m) => m.status === "IN_PROGRESS");

export function getNextMilestone(projectId: string) {
  const list = getMilestones(projectId);
  const current = list.findIndex((m) => m.status === "IN_PROGRESS");
  return current >= 0 ? list[current + 1] : list.find((m) => m.status === "UPCOMING");
}

export const getUpdates = (projectId: string) =>
  db.updates
    .filter((u) => u.projectId === projectId)
    .sort((a, b) => b.date.localeCompare(a.date));

export const getSchedules = (projectId: string) =>
  db.schedules.filter((s) => s.projectId === projectId);

export const getPayments = (projectId: string, scheduleId?: string) =>
  db.payments
    .filter((p) => p.projectId === projectId)
    .filter((p) => !scheduleId || p.scheduleId === scheduleId)
    .sort((a, b) => a.draw - b.draw);

export const getDocs = (projectId: string) =>
  db.docs
    .filter((d) => d.projectId === projectId)
    .sort((a, b) => b.date.localeCompare(a.date));

export const getDocsByCategory = (projectId: string, category: Doc["category"]) =>
  getDocs(projectId).filter((d) => d.category === category);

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
export const getMilestoneByOrder = (projectId: string, order: number) =>
  getAllMilestones(projectId).find((m) => m.order === order);

/**
 * The draw this milestone releases. Milestone order and main-contract draw
 * number are the same column of the same contract table, so they match by
 * construction rather than by a stored link.
 */
export function getMilestoneDraw(projectId: string, order: number) {
  const milestone = getMilestoneByOrder(projectId, order);
  if (milestone) {
    const linked = db.payments.find((p) => p.milestoneId === milestone.id);
    if (linked) return linked;
  }
  // The contract's own nine carry no link: order is the draw number.
  const contract = getContractTrack(projectId);
  if (milestone && contract && milestone.trackId !== contract.id) return undefined;
  const main = getSchedules(projectId).find((s) => s.kind === "MAIN");
  if (!main) return undefined;
  return getPayments(projectId, main.id).find(
    (p) => p.draw === order && !p.milestoneId,
  );
}

export function getProgress(projectId: string): number {
  const list = getMilestones(projectId);
  if (list.length === 0) return 0;
  const done = list.filter((m) => m.status === "COMPLETED").length;
  const running = list.filter((m) => m.status === "IN_PROGRESS").length;
  return Math.round(((done + running * 0.5) / list.length) * 100);
}

export function getPhaseCounts(projectId: string) {
  const list = getMilestones(projectId);
  return {
    done: list.filter((m) => m.status === "COMPLETED").length,
    total: list.length,
  };
}

export function getBilling(projectId: string) {
  const payments = getPayments(projectId);
  const total = getSchedules(projectId).reduce((sum, s) => sum + s.total, 0);
  const paid = payments
    .filter((p) => p.status === "PAID")
    .reduce((sum, p) => sum + p.amount, 0);
  return {
    total,
    paid,
    remaining: total - paid,
    // A project with no draw schedule yet would divide by zero.
    percent: total === 0 ? 0 : Math.round((paid / total) * 100),
  };
}

export function getScheduleTotals(projectId: string, scheduleId: string) {
  const rows = getPayments(projectId, scheduleId);
  const schedule = db.schedules.find((s) => s.id === scheduleId)!;
  return {
    paid: rows
      .filter((p) => p.status === "PAID")
      .reduce((sum, p) => sum + p.amount, 0),
    total: schedule.total,
  };
}

/** The draw the customer has submitted and is waiting on the PM to confirm. */
export function getAwaitingApproval(projectId: string) {
  const order = getSchedules(projectId).map((s) => s.id);
  return getPayments(projectId)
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
export function getPendingActions(projectId: string): PendingAction[] {
  const actions: PendingAction[] = [];

  for (const doc of getDocs(projectId).filter(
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

  // Only a dated draw is one we have actually invoiced. An undated one is
  // still waiting on its inspection or approval, and asking the client to pay
  // it is the same mistake as invoicing before the contract releases the money.
  const next = getPayments(projectId)
    .filter((p) => p.status === "UPCOMING" && p.dueDate)
    // Undated draws sort last: a dated one is always the nearer call to action.
    .sort((a, b) => (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"))[0];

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

export const getPendingCount = (projectId: string) =>
  getPendingActions(projectId).length;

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

/**
 * Draws are paid after the stage is delivered, and delivery dates are not
 * something anyone here controls, so no due date is ever computed — staff
 * type it in when they invoice. Clearing it puts the draw back to having no
 * date, which is what Billing and Pending Actions read as "not invoiced yet".
 */
export function updatePaymentDueDate(id: string, dueDate: string | undefined) {
  const payment = db.payments.find((p) => p.id === id);
  if (payment) payment.dueDate = dueDate || undefined;
}

/**
 * The forecast and the real date are two separate facts, so staff get two
 * boxes. Tying one box to the status, as this used to, meant the forecast
 * vanished from the page the moment the phase started — exactly when you want
 * to see how far off it was.
 */
export function updateMilestoneDate(
  id: string,
  field: "estDate" | "date",
  value: string | undefined,
) {
  const milestone = db.milestones.find((m) => m.id === id);
  if (milestone) milestone[field] = value || undefined;
}

/** Progress inside a milestone: which of the contract's work items are done. */
export function updateMilestoneTask(id: string, task: string, done: boolean) {
  const milestone = db.milestones.find((m) => m.id === id);
  const row = milestone?.tasks.find((t) => t.name === task);
  if (row) row.done = done;
}

export function updateMilestoneNote(id: string, note: string) {
  const milestone = db.milestones.find((m) => m.id === id);
  if (milestone) milestone.note = note.trim() || undefined;
}

export function addDoc(input: {
  projectId: string;
  name: string;
  milestoneOrder?: number;
  category?: DocCategory;
  status: DocStatus;
  by?: string;
  url?: string;
  mime?: string;
  size?: number;
}) {
  const doc: Scoped<Doc> = {
    id: `doc-${Date.now()}`,
    projectId: input.projectId,
    name: input.name,
    date: new Date().toISOString().slice(0, 10),
    by: input.by ?? "Marcus Rivera",
    status: input.status,
    category: input.category ?? "AGREEMENTS",
    milestoneOrder: input.milestoneOrder,
    url: input.url,
    mime: input.mime,
    size: input.size,
  };
  db.docs.push(doc);
  return doc;
}

/** Everything filed against one milestone — contract, invoice, record, photos. */
export const getMilestoneDocs = (projectId: string, order: number) =>
  getDocs(projectId).filter((d) => d.milestoneOrder === order);

/** A photo, rather than paperwork — shown rather than listed. */
export const isPhoto = (doc: Doc) => Boolean(doc.mime?.startsWith("image/"));

export function removeDoc(id: string) {
  db.docs = db.docs.filter((d) => d.id !== id);
}

/**
 * A second scope under the same project.
 *
 * Named by the PM, because the names are not ours to guess: "AB 1033 Condo
 * Conversion" and "SB 9 Lot Split" are the two we have been told about, and
 * the next one will be something else again.
 */
export function createMilestoneTrack(input: {
  projectId: string;
  name: string;
  note?: string;
}): MilestoneTrack {
  const track: Scoped<MilestoneTrack> = {
    id: `trk-${Date.now()}-${db.milestoneTracks.length + 1}`,
    projectId: input.projectId,
    name: input.name,
    kind: "ADDITIONAL",
    note: input.note?.trim() || undefined,
  };
  db.milestoneTracks.push(track);
  return track;
}

export function renameMilestoneTrack(id: string, name: string) {
  const track = db.milestoneTracks.find((t) => t.id === id);
  if (track && name.trim()) track.name = name.trim();
}

/** Removes a scope and everything in it. Never the contract's own. */
export function removeMilestoneTrack(id: string) {
  const track = db.milestoneTracks.find((t) => t.id === id);
  if (!track || track.kind === "CONTRACT") return;
  for (const milestone of db.milestones.filter((m) => m.trackId === id)) {
    removeMilestoneDraw(milestone.id);
  }
  db.schedules = db.schedules.filter((s) => s.trackId !== id);
  db.milestones = db.milestones.filter((m) => m.trackId !== id);
  db.milestoneTracks = db.milestoneTracks.filter((t) => t.id !== id);
}

/**
 * One more milestone, at the end of a track.
 *
 * The order continues the project's own numbering rather than restarting per
 * track, so `/timeline/8` still names exactly one milestone and a document
 * filed against a milestone still has somewhere unambiguous to point.
 */
export function addMilestone(input: {
  projectId: string;
  trackId: string;
  name: string;
  description?: string;
  status?: MilestoneStatus;
  estDate?: string;
  date?: string;
  tasks?: string[];
}): Milestone {
  const highest = getAllMilestones(input.projectId).reduce(
    (max, m) => Math.max(max, m.order),
    0,
  );
  const milestone: Scoped<Milestone> = {
    id: `ms-${Date.now()}-${highest + 1}`,
    projectId: input.projectId,
    trackId: input.trackId,
    order: highest + 1,
    name: input.name.trim(),
    description: input.description?.trim() || "",
    status: input.status ?? "UPCOMING",
    estDate: input.estDate || undefined,
    date: input.date || undefined,
    tasks: (input.tasks ?? [])
      .map((name) => name.trim())
      .filter(Boolean)
      .map((name) => ({ name, description: "", done: false, added: true })),
  };
  db.milestones.push(milestone);
  return milestone;
}

/* ------------------------------------------------- work inside a milestone */

export function addMilestoneTask(input: {
  milestoneId: string;
  name: string;
  description?: string;
}) {
  const milestone = db.milestones.find((m) => m.id === input.milestoneId);
  const name = input.name.trim();
  if (!milestone || !name) return;
  if (milestone.tasks.some((t) => t.name === name)) return;
  milestone.tasks.push({
    name,
    description: input.description?.trim() || "",
    done: false,
    added: true,
  });
}

/** Only a task someone typed. A contract line is not ours to delete. */
export function removeMilestoneTask(milestoneId: string, name: string) {
  const milestone = db.milestones.find((m) => m.id === milestoneId);
  if (!milestone) return;
  milestone.tasks = milestone.tasks.filter((t) => !(t.name === name && t.added));
}

/* ----------------------------------------------- draws attached by hand */

/**
 * The schedule an added draw belongs to.
 *
 * A milestone on the contract's own track bills through the contract's
 * schedule. A milestone on a separate scope bills through a schedule of its
 * own, created the first time that scope has money against it — an AB 1033
 * draw is neither a contract draw nor a change to the contract, and filing it
 * as either would misreport both.
 */
function scheduleForTrack(projectId: string, trackId: string): Scoped<Schedule> {
  const track = db.milestoneTracks.find((t) => t.id === trackId);
  if (track?.kind === "CONTRACT") {
    const main = db.schedules.find(
      (sch) => sch.projectId === projectId && sch.kind === "MAIN",
    );
    if (main) return main;
  }

  const existing = db.schedules.find(
    (sch) => sch.projectId === projectId && sch.trackId === trackId,
  );
  if (existing) return existing;

  const schedule: Scoped<Schedule> = {
    id: `sch-${Date.now()}-${db.schedules.length + 1}`,
    projectId,
    kind: "ADDITIONAL",
    name: track?.name ?? "Additional scope",
    total: 0,
    trackId,
  };
  db.schedules.push(schedule);
  return schedule;
}

/**
 * Creates or updates the draw a milestone releases.
 *
 * The schedule total moves with it. A schedule's total is what the client
 * will be invoiced through it, so a draw that exists and a total that does
 * not know about it would make Billing disagree with itself.
 */
export function setMilestoneDraw(input: {
  milestoneId: string;
  amount: number;
  percent?: number;
  dueDate?: string;
  status?: PaymentStatus;
  label?: string;
}) {
  const milestone = db.milestones.find((m) => m.id === input.milestoneId);
  if (!milestone) return;

  const existing = db.payments.find((p) => p.milestoneId === milestone.id);
  if (existing) {
    const schedule = db.schedules.find((s) => s.id === existing.scheduleId);
    if (schedule) schedule.total += input.amount - existing.amount;
    existing.amount = input.amount;
    existing.percent = input.percent ?? 0;
    existing.dueDate = input.dueDate || undefined;
    if (input.status) existing.status = input.status;
    if (input.label) existing.milestone = input.label;
    return;
  }

  const schedule = scheduleForTrack(milestone.projectId, milestone.trackId);
  const highest = db.payments
    .filter((p) => p.scheduleId === schedule.id)
    .reduce((max, p) => Math.max(max, p.draw), 0);

  db.payments.push({
    id: `pay-${Date.now()}-${highest + 1}`,
    projectId: milestone.projectId,
    scheduleId: schedule.id,
    milestoneId: milestone.id,
    draw: highest + 1,
    milestone: input.label || milestone.name,
    amount: input.amount,
    percent: input.percent ?? 0,
    dueDate: input.dueDate || undefined,
    status: input.status ?? "UPCOMING",
  });
  schedule.total += input.amount;
}

/** Only a draw attached by hand. The contract's nine are the contract. */
export function removeMilestoneDraw(milestoneId: string) {
  const payment = db.payments.find((p) => p.milestoneId === milestoneId);
  if (!payment) return;
  const schedule = db.schedules.find((s) => s.id === payment.scheduleId);
  if (schedule) schedule.total -= payment.amount;
  db.payments = db.payments.filter((p) => p.id !== payment.id);
}

/**
 * True for a milestone someone added by hand.
 *
 * The contract's own nine are fixed — they are the agreement, and a portal
 * that can delete one of them is a portal that can disagree with the
 * contract. Everything else a PM put there, so a PM can take it away.
 */
export function isAddedMilestone(milestone: Milestone): boolean {
  const track = db.milestoneTracks.find((t) => t.id === milestone.trackId);
  if (!track) return true;
  return track.kind !== "CONTRACT" || milestone.order > DRAW_SCHEDULE.length;
}

/** Removes a milestone the PM added. Never one of the contract's nine. */
export function removeMilestone(id: string): boolean {
  const milestone = db.milestones.find((m) => m.id === id);
  if (!milestone) return false;
  if (!isAddedMilestone(milestone)) return false;
  removeMilestoneDraw(id);
  db.milestones = db.milestones.filter((m) => m.id !== id);
  // Anything filed against it would otherwise point at nothing.
  db.docs = db.docs.map((d) =>
    d.milestoneOrder === milestone.order ? { ...d, milestoneOrder: undefined } : d,
  );
  return true;
}

/** The last demo run of the Arc sync, if there has been one. */
export const getArcSync = (projectId: string) =>
  db.arcSyncs.find((row) => row.projectId === projectId);

/**
 * Records that someone pressed the button. No connection exists, so this is
 * the whole of what it does: the panel needs somewhere to read "last run"
 * from, and inventing a fetched payload would be the one thing a
 * demonstration of an integration must not do.
 */
export function recordArcSync(projectId: string, by: string) {
  const at = new Date().toISOString();
  const existing = db.arcSyncs.find((row) => row.projectId === projectId);
  if (existing) {
    existing.at = at;
    existing.by = by;
  } else {
    db.arcSyncs.push({ projectId, at, by });
  }
}

export function recordMilestoneEmail(id: string, by: string) {
  const milestone = db.milestones.find((m) => m.id === id);
  if (!milestone) return;
  milestone.emailSentAt = new Date().toISOString();
  milestone.emailSentBy = by;
}

export type DeliveryState = "UNKNOWN" | "ON_TIME" | "LATE";

export interface DeliveryStatus {
  state: DeliveryState;
  /** Days past the forecast. Negative means ahead of it. */
  days: number;
  /** True once the milestone is finished — the number stops moving. */
  settled: boolean;
}

const DAY = 86_400_000;

/**
 * On time or late, measured against the date the team gave the client.
 *
 * A finished milestone is judged on when it actually landed; one still running
 * is judged on today, so a slip shows up while there is still time to tell
 * the client about it. With no forecast there is nothing to be late against,
 * and the honest answer is that we do not know.
 */
export function getDeliveryStatus(
  milestone: Milestone,
  now: Date = new Date(),
): DeliveryStatus {
  const settled = milestone.status === "COMPLETED";
  if (!milestone.estDate) return { state: "UNKNOWN", days: 0, settled };

  const forecast = new Date(`${milestone.estDate}T00:00:00`).getTime();
  const against = settled
    ? milestone.date
      ? new Date(`${milestone.date}T00:00:00`).getTime()
      : undefined
    : new Date(now.toISOString().slice(0, 10) + "T00:00:00").getTime();
  if (against === undefined) return { state: "UNKNOWN", days: 0, settled };

  const days = Math.round((against - forecast) / DAY);
  return { state: days > 0 ? "LATE" : "ON_TIME", days, settled };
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
export const getTickets = (projectId: string) =>
  db.tickets
    .filter((t) => t.projectId === projectId)
    .sort((a, b) => b.raisedAt.localeCompare(a.raisedAt));

/** The staff queue, which spans every project by design. */
export const getAllTickets = () =>
  [...db.tickets].sort((a, b) => b.raisedAt.localeCompare(a.raisedAt));

export const getTicketById = (id: string) =>
  db.tickets.find((t) => t.id === id);

export const getTicketUpdates = (ticketId: string) =>
  db.ticketUpdates
    .filter((u) => u.ticketId === ticketId)
    .sort((a, b) => a.at.localeCompare(b.at));

export function getTicketCounts(projectId?: string) {
  const all = projectId ? getTickets(projectId) : db.tickets;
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
  projectId: string;
  subject: string;
  details: string;
  category: TicketCategory;
  priority: TicketPriority;
  entryOk: boolean;
  photoNames: string[];
}): Ticket {
  // The stage is derived, never submitted: it comes from whatever milestone is
  // running right now, and is then frozen on the ticket.
  const milestone =
    getCurrentMilestone(input.projectId) ?? getNextMilestone(input.projectId);
  const next = db.tickets.reduce((max, t) => Math.max(max, t.number), 100) + 1;

  const ticket: Scoped<Ticket> = {
    id: `tkt-${next}`,
    projectId: input.projectId,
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
  coordinatorName: string;
  coordinatorEmail: string;
  slots: string[];
  sentById: string;
}): { invite: PortalInvite; token: string } {
  const project = db.projects.find((p) => p.id === input.projectId);
  const client = db.users.find((u) => u.id === project?.customerId);
  if (!client) throw new Error("That project has no client account.");

  client.email = input.loginEmail;

  // Re-sending supersedes: any link still outstanding for this client stops
  // working, so only the newest email is live.
  for (const t of db.setupTokens) {
    if (t.userId === client.id && !t.usedAt) t.expiresAt = nowIso();
  }

  const stamp = Date.now();
  const token = newToken();
  db.setupTokens.push({
    id: `tok-${stamp}`,
    token,
    userId: client.id,
    projectId: input.projectId,
    createdAt: nowIso(),
    expiresAt: new Date(stamp + SETUP_LINK_HOURS * 3600_000)
      .toISOString()
      .slice(0, 19),
  });

  const invite: PortalInvite = {
    id: `inv-${stamp}`,
    ...input,
    slots: input.slots.filter((s) => s.trim()),
    sentAt: nowIso(),
    tokenId: `tok-${stamp}`,
  };

  // One per project: re-sending replaces the record rather than stacking.
  db.invites = db.invites.filter((i) => i.projectId !== input.projectId);
  db.invites.push(invite);
  return { invite, token };
}

export type SetupLinkState =
  | { state: "VALID"; userId: string; email: string; name: string }
  | { state: "USED" }
  | { state: "EXPIRED" }
  | { state: "UNKNOWN" };

/**
 * Checks a setup link WITHOUT consuming it.
 *
 * Deliberately read-only: a mail gateway that follows the link to scan it must
 * not be able to burn the client's only way in.
 */
export function readSetupToken(token: string): SetupLinkState {
  const row = db.setupTokens.find((t) => t.token === token);
  if (!row) return { state: "UNKNOWN" };
  if (row.usedAt) return { state: "USED" };
  if (row.expiresAt <= nowIso()) return { state: "EXPIRED" };

  const user = db.users.find((u) => u.id === row.userId);
  if (!user) return { state: "UNKNOWN" };
  return { state: "VALID", userId: user.id, email: user.email, name: user.name };
}

/** Sets the password and burns the link. The only place that marks it used. */
export function usePortalSetupToken(
  token: string,
  password: string,
): { error?: string; userId?: string } {
  const check = readSetupToken(token);
  if (check.state === "USED") {
    return { error: "This link has already been used. Sign in instead." };
  }
  if (check.state === "EXPIRED") {
    return { error: "This link has expired. Ask your coordinator for a new one." };
  }
  if (check.state === "UNKNOWN") return { error: "That link is not valid." };
  if (password.length < 8) return { error: "Use at least 8 characters." };

  const row = db.setupTokens.find((t) => t.token === token)!;
  const user = db.users.find((u) => u.id === row.userId)!;
  user.password = password;
  row.usedAt = nowIso();
  return { userId: user.id };
}

export const getSetupTokenById = (id: string) =>
  db.setupTokens.find((t) => t.id === id);

/* --------------------------------------------------------------- projects */

/**
 * The phase list every ApexHomes ADU runs through.
 *
 * Taken from the seed project because the process is the same build to build —
 * only the dates differ. A new project gets the whole list as UPCOMING, which
 * is also what lets a ticket raised on day one derive a sensible build stage.
 */
function milestoneTemplate() {
  // Straight from the contract, not from the demo project's seed — a new
  // build gets the nine milestones the client actually signed, with the work
  // items the contract puts inside each one.
  return CONTRACT_MILESTONES.map((m) => ({
    order: m.order,
    name: m.name,
    description: m.description,
    tasks: m.tasks.map((task) => ({ ...task, done: false })),
  }));
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .split("-")
    .slice(0, 3)
    .join("-");
}

export function createProject(input: {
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
  pmId: string;
}): Project {
  const stamp = Date.now();
  let id = `proj-${slugify(input.address)}`;
  if (db.projects.some((p) => p.id === id)) id = `${id}-${stamp}`;

  // The client's account exists from the moment the contract is signed, but
  // nobody has told them about it yet: the welcome email is what sets a
  // password they can actually use. Until then this one is unusable on
  // purpose rather than guessable.
  const customerId = `user-${stamp}`;
  db.users.push({
    id: customerId,
    name: input.clientName,
    email: input.clientEmail,
    role: "CUSTOMER",
    password: `unset-${Math.random().toString(36).slice(2)}`,
  });

  const project: Project = {
    id,
    address: input.address,
    city: input.city,
    state: input.state,
    zip: input.zip,
    spec: input.spec,
    scopeTitle: input.spec,
    scope: [],
    scopeNote: "",
    basePlanImage: seed.project.basePlanImage,
    contractValue: input.contractValue,
    contractSignedAt: input.contractSignedAt,
    estCompletionAt: input.estCompletionAt,
    updatedAt: new Date().toISOString().slice(0, 10),
    active: true,
    customerId,
    pmId: input.pmId,
  };
  db.projects.push(project);

  const contractTrack: Scoped<MilestoneTrack> = {
    id: `trk-${stamp}-contract`,
    projectId: id,
    name: "Contract milestones",
    kind: "CONTRACT",
  };
  db.milestoneTracks.push(contractTrack);

  const template = milestoneTemplate();
  for (const [index, row] of template.entries()) {
    // The contract is signed before the project exists — that is what opens
    // it — so the first phase is already behind the client by the time they
    // ever see the portal. Seeding it as upcoming showed them a build that
    // had not started on the day they were invited into it.
    const signed = index === 0;
    db.milestones.push({
      id: `ms-${stamp}-${row.order}`,
      projectId: id,
      trackId: contractTrack.id,
      order: row.order,
      name: row.name,
      description: row.description,
      status: signed ? "COMPLETED" : "UPCOMING",
      date: signed ? input.contractSignedAt : undefined,
      tasks: row.tasks,
    });
  }

  // The draw schedule comes from the contract, not from the phase list. See
  // lib/billing-schedule.ts for why those are no longer the same thing.
  const scheduleId = `sch-${stamp}`;
  db.schedules.push({
    id: scheduleId,
    projectId: id,
    kind: "MAIN",
    name: "Main Contract",
    total: scheduleTotalFor(input.contractValue),
  });

  DRAW_SCHEDULE.forEach((row, index) => {
    db.payments.push({
      id: `pay-${stamp}-${index + 1}`,
      projectId: id,
      scheduleId,
      draw: index + 1,
      milestone: row.milestone,
      amount: drawAmount(row, input.contractValue),
      percent: row.percent,
      // No dueDate: these are inspections and approvals, and staff set the
      // date when the event is in sight. See the note on Payment.dueDate.
      status: "UPCOMING",
    });
  });

  return project;
}
