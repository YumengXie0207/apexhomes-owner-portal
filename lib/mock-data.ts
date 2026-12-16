import { CONTRACT_MILESTONES } from "./contract-milestones";
import type {
  Doc,
  Floorplan,
  Message,
  Milestone,
  MilestoneStatus,
  MilestoneTrack,
  Payment,
  Project,
  Referral,
  Schedule,
  Ticket,
  TicketUpdate,
  Update,
  User,
} from "./types";

/**
 * Seed data for the ApexHomes Owner Portal demo.
 *
 * Everything here is fictional sample content for a single demo build. There is
 * no database: `lib/store.ts` loads this once and keeps it in memory.
 */

export const PROJECT_ID = "proj-847-elmwood";

export const users: User[] = [
  {
    id: "user-jordan",
    name: "Jordan Tran",
    email: "jordan@apexhomes.test",
    role: "CUSTOMER",
    phone: "(408) 555-0143",
    password: "password123",
  },
  {
    id: "user-marcus",
    name: "Marcus Rivera",
    email: "marcus@apexhomesadu.com",
    role: "PROJECT_MANAGER",
    phone: "(408) 555-0192",
    password: "password123",
  },
  {
    id: "user-avery",
    name: "Avery Brooks",
    email: "admin@apexhomes.test",
    role: "ADMIN",
    password: "password123",
  },
];

/** The three buttons under the sign-in form. */
export const demoAccounts = [
  { label: "Customer", email: "jordan@apexhomes.test" },
  { label: "Project Mgr", email: "marcus@apexhomesadu.com" },
  { label: "Admin", email: "admin@apexhomes.test" },
];

export const project: Project = {
  id: PROJECT_ID,
  address: "847 Elmwood Drive",
  city: "San Jose",
  state: "CA",
  zip: "95125",
  spec: "800 sq ft Detached 2BD/1BA",
  scopeTitle: "800 SF Detached ADU · 2BD / 1BA",
  scope: [
    "800 sq ft detached ADU · 2 bed / 1 bath",
    "Sewer line connection ($20,000 deposit)",
    "Electric panel upgrade (existing main house)",
    "ADU foundation — slab on grade",
    "Driveway & utility trenching",
  ],
  scopeNote:
    "Per client request: 2×6 exterior wall framing; upgraded R-21 insulation throughout.",
  basePlanImage: "https://picsum.photos/seed/apex-baseplan/720/460",
  contractValue: 312_000,
  contractSignedAt: "2025-03-03",
  estCompletionAt: "2025-11-15",
  // Drives both "Updated …" on the progress card and the "~96 days" countdown,
  // so the demo reads the same no matter when it is opened.
  updatedAt: "2025-08-11",
  active: true,
  customerId: "user-jordan",
  pmId: "user-marcus",
};

/**
 * The demo project sits exactly where its draws sit: five milestones closed and
 * paid, the sixth in flight. Billing and Milestones are two views of one
 * contract table, so they cannot show the client different progress.
 */
const MILESTONE_STATE: {
  status: MilestoneStatus;
  date?: string;
  estDate?: string;
  note?: string;
  /** How many of the milestone's work items are finished. */
  tasksDone?: number;
}[] = [
  // Both dates on the finished ones, so the on-time tracking has something
  // real to show: two hit, one slipped a week, the permit slipped a fortnight,
  // mobilization came in early.
  { status: "COMPLETED", estDate: "2025-03-03", date: "2025-03-03" },
  { status: "COMPLETED", estDate: "2025-04-04", date: "2025-04-11" },
  { status: "COMPLETED", estDate: "2025-05-02", date: "2025-05-02" },
  { status: "COMPLETED", estDate: "2025-06-13", date: "2025-06-27" },
  { status: "COMPLETED", estDate: "2025-07-25", date: "2025-07-18" },
  {
    status: "IN_PROGRESS",
    date: "2025-07-25",
    estDate: "2025-08-29",
    note: "Wall framing is up; roof framing and sheathing now underway. Framing inspection scheduled next.",
    tasksDone: 1,
  },
  { status: "UPCOMING", estDate: "2025-09-19" },
  { status: "UPCOMING", estDate: "2025-10-24" },
  { status: "UPCOMING", estDate: "2025-11-14" },
];

/** The id every seeded milestone hangs off. */
export const CONTRACT_TRACK_ID = "trk-contract";

export const milestoneTracks: MilestoneTrack[] = [
  { id: CONTRACT_TRACK_ID, name: "Contract milestones", kind: "CONTRACT" },
];

export const milestones: Milestone[] = CONTRACT_MILESTONES.map((def, index) => {
  const state = MILESTONE_STATE[index];
  const done =
    state.tasksDone ?? (state.status === "COMPLETED" ? def.tasks.length : 0);
  return {
    id: `ms-${String(def.order).padStart(2, "0")}`,
    trackId: CONTRACT_TRACK_ID,
    order: def.order,
    name: def.name,
    description: def.description,
    status: state.status,
    date: state.date,
    estDate: state.estDate,
    note: state.note,
    tasks: def.tasks.map((task, i) => ({ ...task, done: i < done })),
  };
});


/** Most recent first — the "Recent updates" rail on the dashboard. */
export const updates: Update[] = [
  {
    id: "up-1",
    date: "2025-07-28",
    text: "Roof framing underway · framing inspection scheduled Aug 15.",
  },
  { id: "up-2", date: "2025-07-25", text: "Passed inspection on the first visit." },
  {
    id: "up-3",
    date: "2025-07-03",
    text: "Pre-construction assessment complete — preparing to break ground.",
  },
  {
    id: "up-4",
    date: "2025-06-20",
    text: "Approved in 8 weeks — faster than the San Jose average.",
  },
];

export const schedules: Schedule[] = [
  // 312,000 contract + the 1,000 execution fee that sits outside the 100%.
  { id: "sch-main", kind: "MAIN", name: "Main Contract", total: 313_000 },
  {
    id: "sch-co-1",
    kind: "CHANGE_ORDER",
    name: "Change Order 1 — Skylight",
    total: 8_000,
  },
];

/**
 * The nine draws of the signed contract, on a $312,000 build.
 *
 * `milestone` is the contract's own wording for the event that releases the
 * money — an approval, not the work. These names deliberately do not match the
 * milestone list, because they are not the same thing: the City approving the
 * framing inspection is what bills, and framing being finished is what shows
 * up on the timeline weeks earlier.
 *
 * This project is mid-framing, so everything through mobilization is paid and
 * the first 25% is still waiting on an inspection scheduled for 15 August.
 */
export const payments: Payment[] = [
  {
    id: "pay-main-1",
    scheduleId: "sch-main",
    draw: 1,
    milestone: "Apex Homes Contract Execution",
    amount: 1_000,
    percent: 0,
    dueDate: "2025-03-03",
    status: "PAID",
  },
  {
    id: "pay-main-2",
    scheduleId: "sch-main",
    draw: 2,
    milestone: "Apex Homes Design Confirmation Letter Issuance",
    amount: 7_800,
    percent: 2.5,
    dueDate: "2025-04-11",
    status: "PAID",
  },
  {
    id: "pay-main-3",
    scheduleId: "sch-main",
    draw: 3,
    milestone: "Submission of Building Permit Application",
    amount: 7_800,
    percent: 2.5,
    dueDate: "2025-05-02",
    status: "PAID",
  },
  {
    id: "pay-main-4",
    scheduleId: "sch-main",
    draw: 4,
    milestone: "City Official Building Permit Approved",
    amount: 15_600,
    percent: 5,
    dueDate: "2025-06-27",
    status: "PAID",
  },
  {
    id: "pay-main-5",
    scheduleId: "sch-main",
    draw: 5,
    milestone: "Construction Mobilization — Pre-Construction Ready",
    amount: 31_200,
    percent: 10,
    dueDate: "2025-07-18",
    status: "PAID",
  },
  {
    id: "pay-main-6",
    scheduleId: "sch-main",
    draw: 6,
    milestone: "Building Inspection — Framing Approved",
    amount: 78_000,
    percent: 25,
    status: "UPCOMING",
  },
  {
    id: "pay-main-7",
    scheduleId: "sch-main",
    draw: 7,
    milestone: "Building Inspection — MEP Approved",
    amount: 78_000,
    percent: 25,
    status: "UPCOMING",
  },
  {
    id: "pay-main-8",
    scheduleId: "sch-main",
    draw: 8,
    milestone: "Interior Finishing Substantially Complete",
    amount: 78_000,
    percent: 25,
    status: "UPCOMING",
  },
  {
    id: "pay-main-9",
    scheduleId: "sch-main",
    draw: 9,
    milestone: "All Building Inspections Approved",
    amount: 15_600,
    percent: 5,
    status: "UPCOMING",
  },
  {
    id: "pay-co1-1",
    scheduleId: "sch-co-1",
    draw: 1,
    milestone: "Change order approval",
    amount: 4_000,
    percent: 50,
    dueDate: "2025-06-02",
    status: "PAID",
  },
  {
    id: "pay-co1-2",
    scheduleId: "sch-co-1",
    draw: 2,
    milestone: "Skylight installed",
    amount: 4_000,
    percent: 50,
    dueDate: "2025-09-22",
    status: "PENDING_APPROVAL",
  },
];

export const docs: Doc[] = [
  // Project Agreements
  {
    id: "doc-01",
    name: "Design Confirmation Letter",
    date: "2025-08-09",
    by: "Marcus Rivera",
    status: "SIGNED",
    category: "AGREEMENTS",
    milestoneOrder: 2,
  },
  {
    id: "doc-02",
    name: "Construction Staging Plan",
    date: "2025-06-23",
    by: "Marcus Rivera",
    status: "AVAILABLE",
    category: "AGREEMENTS",
    milestoneOrder: 6,
  },
  {
    id: "doc-03",
    name: "Change Order #1 — Skylight",
    date: "2025-06-02",
    by: "Marcus Rivera",
    status: "SIGNED",
    category: "AGREEMENTS",
    milestoneOrder: 5,
  },
  {
    id: "doc-04",
    name: "Material Standard Checklist",
    date: "2025-03-26",
    by: "Marcus Rivera",
    status: "AVAILABLE",
    category: "AGREEMENTS",
    milestoneOrder: 2,
  },
  {
    id: "doc-05",
    name: "Construction Contract",
    date: "2025-03-03",
    by: "Marcus Rivera",
    status: "SIGNED",
    category: "AGREEMENTS",
    milestoneOrder: 1,
  },

  // Design & Planning
  {
    id: "doc-06",
    name: "Structural & Title-24",
    date: "2025-04-18",
    by: "Marcus Rivera",
    status: "AVAILABLE",
    category: "DESIGN",
    milestoneOrder: 3,
  },
  {
    id: "doc-07",
    name: "Architectural Plans (Rev. 2)",
    date: "2025-03-28",
    by: "Marcus Rivera",
    status: "AVAILABLE",
    category: "DESIGN",
    milestoneOrder: 2,
  },
  {
    id: "doc-08",
    name: "Initial Design",
    date: "2025-03-12",
    by: "Marcus Rivera",
    status: "AVAILABLE",
    category: "DESIGN",
    milestoneOrder: 2,
  },

  // Permit & Agency Approvals
  {
    id: "doc-09",
    name: "Framing Inspection Report",
    date: "2025-08-15",
    by: "Marcus Rivera",
    status: "PENDING",
    category: "PERMITS",
    milestoneOrder: 8,
  },
  {
    id: "doc-10",
    name: "Utility Coordination File",
    date: "2025-08-07",
    by: "Marcus Rivera",
    status: "SIGNED",
    category: "PERMITS",
    milestoneOrder: 6,
  },
  {
    id: "doc-11",
    name: "Foundation Inspection Report",
    date: "2025-07-25",
    by: "Marcus Rivera",
    status: "AVAILABLE",
    category: "PERMITS",
    milestoneOrder: 7,
  },
  {
    id: "doc-12",
    name: "Permit Approval (City)",
    date: "2025-06-20",
    by: "Marcus Rivera",
    status: "AVAILABLE",
    category: "PERMITS",
    milestoneOrder: 5,
  },
  {
    id: "doc-13",
    name: "City Invoice — School Impact Fee",
    date: "2025-05-02",
    by: "Marcus Rivera",
    status: "AVAILABLE",
    category: "PERMITS",
    milestoneOrder: 4,
  },
  {
    id: "doc-14",
    name: "Permit Application",
    date: "2025-04-25",
    by: "Marcus Rivera",
    status: "AVAILABLE",
    category: "PERMITS",
    milestoneOrder: 4,
  },

  // Owner Documents
  {
    id: "doc-15",
    name: "Property Info Sheet",
    date: "2025-08-05",
    by: "Jordan Tran",
    status: "PENDING",
    category: "OWNER",
  },
  {
    id: "doc-16",
    name: "Title Report",
    date: "2025-03-01",
    by: "Jordan Tran",
    status: "AVAILABLE",
    category: "OWNER",
    milestoneOrder: 1,
  },

  // Consultant Coordination
  {
    id: "doc-17",
    name: "Solar Consultant Proposal",
    date: "2025-05-15",
    by: "Marcus Rivera",
    status: "AVAILABLE",
    category: "CONSULTANT",
  },
];

export const messages: Message[] = [
  {
    id: "msg-1",
    body: "Hi Jordan! Marcus here — I'll be your project manager from kickoff all the way to your keys. Congratulations on signing. I'll post updates and photos here at every milestone.",
    fromStaff: true,
    authorName: "Marcus Rivera",
    at: "2025-03-03T09:12:00",
  },
  {
    id: "msg-2",
    body: "Thank you Marcus! Really excited. Roughly how long until we hear back on the permit?",
    fromStaff: false,
    authorName: "Jordan Tran",
    at: "2025-03-03T09:40:00",
  },
  {
    id: "msg-3",
    body: "Plans are officially submitted to San Jose today 🎉 The city typically takes 4–12 weeks. I'll flag the moment they respond — no need to chase them, that's on us.",
    fromStaff: true,
    authorName: "Marcus Rivera",
    at: "2025-04-25T14:05:00",
  },
  {
    id: "msg-4",
    body: "Great news — foundation passed inspection on the first visit and Draw 3 is processed. We start framing Monday. This is the fun part where it really takes shape.",
    fromStaff: true,
    authorName: "Marcus Rivera",
    at: "2025-07-25T16:30:00",
  },
  {
    id: "msg-5",
    body: "Drove by today and the walls are up — it's surreal seeing it real! When's the framing inspection?",
    fromStaff: false,
    authorName: "Jordan Tran",
    at: "2025-08-06T18:18:00",
  },
  {
    id: "msg-6",
    body: "Isn't it amazing? Roof framing is going on now. I've got the city framing inspection booked for Aug 15 — once we pass, Draw 4 is due and we move into rough plumbing & electrical.",
    fromStaff: true,
    authorName: "Marcus Rivera",
    at: "2025-08-11T08:45:00",
  },
  // Left over from testing on the original deployment. Kept so the rebuild
  // matches it exactly; safe to delete (the admin "Messages" tile drops to 6).
  {
    id: "msg-7",
    body: "[PRD test] hello",
    fromStaff: false,
    authorName: "Jordan Tran",
    at: "2026-10-05T18:08:00",
  },
];

export const floorplans: Floorplan[] = [
  {
    id: "fp-laurel",
    name: "The Laurel",
    tag: "Modern Detached",
    beds: 2,
    baths: 1,
    sqft: 800,
    priceFrom: 295_000,
    image: "https://picsum.photos/seed/apex-laurel/640/420",
  },
  {
    id: "fp-cedar",
    name: "The Cedar",
    tag: "Contemporary Studio",
    beds: 1,
    baths: 1,
    sqft: 520,
    priceFrom: 218_000,
    image: "https://picsum.photos/seed/apex-cedar/640/420",
  },
  {
    id: "fp-sequoia",
    name: "The Sequoia",
    tag: "Two-Story Detached",
    beds: 3,
    baths: 2,
    sqft: 1_100,
    priceFrom: 372_000,
    image: "https://picsum.photos/seed/apex-sequoia/640/420",
  },
];

export const referralCode = "JORDAN-ADU";

export const referrals: Referral[] = [
  // Left over from testing on the original deployment, like msg-7 above.
  // Safe to delete; "Friends Invited" then reads 3.
  {
    id: "ref-0",
    name: "PRD Test",
    email: "prdtest@example.com",
    invitedAt: "2026-10-05",
    status: "INVITED",
  },
  {
    id: "ref-1",
    name: "Priya Shah",
    email: "priya@example.com",
    invitedAt: "2026-06-09",
    status: "REWARDED",
    reward: 2_000,
  },
  {
    id: "ref-2",
    name: "Diego Ramirez",
    email: "diego@example.com",
    invitedAt: "2026-06-09",
    status: "BUILDING",
  },
  {
    id: "ref-3",
    name: "Emma Clarke",
    email: "emma@example.com",
    invitedAt: "2026-06-09",
    status: "INVITED",
  },
];

/** Reward tiers on the Refer & Earn page. */
export const referralRewards = [
  { model: "495 SF", stories: "1-Story", earn: 1_000, fastClose: 1_250 },
  { model: "746 SF", stories: "1-Story", earn: 1_500, fastClose: 1_750 },
  { model: "749 SF", stories: "1-Story", earn: 1_500, fastClose: 1_750 },
  { model: "797 SF", stories: "2-Story", earn: 2_000, fastClose: 2_500 },
  { model: "983 SF", stories: "2-Story", earn: 3_000, fastClose: 3_500 },
  { model: "991 SF", stories: "1-Story", earn: 2_000, fastClose: 2_500 },
  { model: "1188 SF", stories: "2-Story", earn: 3_000, fastClose: 3_500 },
  { model: "1194 SF", stories: "1-Story", earn: 3_000, fastClose: 3_500 },
  { model: "1200 SF", stories: "1-Story", earn: 3_000, fastClose: 3_500 },
];

/** Owner-of-record details edited from Account Settings. */
export const ownerInfo = {
  ownerName: "Jordan Tran",
  mailingAddress: "",
};

/**
 * Tickets raised by the owner.
 *
 * Seeded across the four statuses and four of the five categories so the list,
 * the filters, the work log and the assignee column all have something to show.
 * Stages are historical: #101 was raised while permits were still out, which is
 * why it reads Pre-Construction even though the build is now framing.
 */
export const tickets: Ticket[] = [
  {
    id: "tkt-104",
    number: 104,
    subject: "Is the framing inspection still on for Aug 15?",
    details:
      "Saw the note on the timeline that inspection is booked. Wanted to confirm it is still Friday so I can let the neighbour know about the trucks.",
    category: "CONSTRUCTION",
    stage: "CONSTRUCTION",
    milestoneName: "Framing",
    priority: "NORMAL",
    status: "SUBMITTED",
    entryOk: true,
    photos: [],
    raisedAt: "2025-08-11T09:24:00",
  },
  {
    id: "tkt-103",
    number: 103,
    subject: "Gap along the north wall sheathing",
    details:
      "There is a visible gap where two sheets meet on the north elevation, roughly head height. Probably nothing, but it is the wall that faces the prevailing weather so I would rather ask.",
    category: "CONSTRUCTION",
    stage: "CONSTRUCTION",
    milestoneName: "Framing",
    priority: "URGENT",
    status: "IN_PROGRESS",
    entryOk: true,
    photos: [
      { id: "ph-1", name: "north-wall-gap.jpg" },
      { id: "ph-2", name: "north-wall-wide.jpg" },
    ],
    raisedAt: "2025-08-08T16:40:00",
    assigneeId: "user-marcus",
    firstUpdateAt: "2025-08-08T17:55:00",
  },
  {
    id: "tkt-102",
    number: 102,
    subject: "Can we add a second exterior hose bib?",
    details:
      "On the south side near the patio door. Happy for this to be a change order if it needs one.",
    category: "DOCUMENTS",
    stage: "CONSTRUCTION",
    milestoneName: "Foundation",
    priority: "NORMAL",
    status: "RESOLVED",
    entryOk: true,
    photos: [],
    raisedAt: "2025-07-22T11:05:00",
    assigneeId: "user-marcus",
    firstUpdateAt: "2025-07-22T14:12:00",
    resolvedAt: "2025-07-25T10:30:00",
  },
  {
    id: "tkt-101",
    number: 101,
    subject: "Copy of the approved Title-24 report",
    details:
      "My lender is asking for it. I could not find it under Documents.",
    category: "DESIGN_PERMITS",
    stage: "PRE_CONSTRUCTION",
    milestoneName: "City Official Building Permit Approved",
    priority: "NORMAL",
    status: "CLOSED",
    entryOk: false,
    photos: [],
    raisedAt: "2025-06-18T08:15:00",
    assigneeId: "user-marcus",
    firstUpdateAt: "2025-06-18T09:02:00",
    resolvedAt: "2025-06-18T15:40:00",
  },
  {
    id: "tkt-100",
    number: 100,
    subject: "What is the $4,000 line on the June statement?",
    details:
      "It does not match any draw I recognise from the schedule. Probably my misreading, but I would rather check before the next payment.",
    category: "BILLING",
    stage: "PRE_CONSTRUCTION",
    milestoneName: "City Official Building Permit Approved",
    priority: "NORMAL",
    status: "CLOSED",
    entryOk: false,
    photos: [],
    raisedAt: "2025-06-04T13:50:00",
    assigneeId: "user-avery",
    firstUpdateAt: "2025-06-04T16:20:00",
    resolvedAt: "2025-06-05T11:15:00",
  },
];

/**
 * Work log entries.
 *
 * Staff-authored progress records, not conversation — anything that needs a
 * back-and-forth happens over email. Each entry says what moved, so the log
 * still reads as an account of the work months later.
 */
export const ticketUpdates: TicketUpdate[] = [
  {
    id: "tu-1",
    ticketId: "tkt-103",
    body: "Acknowledged and sent photos to the framing lead. Emailed the owner to confirm we are looking at it before Friday's inspection.",
    authorName: "Marcus Rivera",
    at: "2025-08-08T17:55:00",
  },
  {
    id: "tu-2",
    ticketId: "tkt-103",
    body: "Inspected on site. The sheet was cut shy of the stud — it will be replaced rather than patched. Scheduled with the framing crew for Aug 12, ahead of inspection.",
    authorName: "Marcus Rivera",
    at: "2025-08-09T08:10:00",
  },
  {
    id: "tu-3",
    ticketId: "tkt-102",
    body: "Reviewed with the plumbing sub. The bib lands inside the existing run, so no change order is needed. Emailed the owner to confirm.",
    authorName: "Marcus Rivera",
    at: "2025-07-22T14:12:00",
  },
  {
    id: "tu-4",
    ticketId: "tkt-102",
    body: "Added to the rough MEP scope sheet. Will be installed with that phase.",
    authorName: "Marcus Rivera",
    at: "2025-07-25T10:30:00",
  },
  {
    id: "tu-5",
    ticketId: "tkt-101",
    body: "Rev. 2 stamped copy uploaded to Documents under Permits, and emailed to the owner for their lender.",
    authorName: "Marcus Rivera",
    at: "2025-06-18T09:02:00",
  },
  {
    id: "tu-6",
    ticketId: "tkt-100",
    body: "Traced the line to the change order approved in May, billed separately from the main schedule. Emailed the owner a marked-up statement.",
    authorName: "Avery Brooks",
    at: "2025-06-04T16:20:00",
  },
];
